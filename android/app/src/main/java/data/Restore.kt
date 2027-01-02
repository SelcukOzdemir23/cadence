package data

import android.content.ContentValues
import android.content.Context
import android.database.DatabaseUtils
import android.database.sqlite.SQLiteDatabase
import android.util.JsonReader
import android.util.JsonToken
import java.io.Closeable
import java.io.Reader
import java.time.Instant
import java.time.LocalDate
import java.time.OffsetDateTime

class UnsupportedBackup : Exception()

class Preview internal constructor(internal val db: Database, val exportedAt: String) : Closeable {
    val chains = DatabaseUtils.queryNumEntries(db.readableDatabase, "chains").toInt()
    val records = DatabaseUtils.queryNumEntries(db.readableDatabase, "records").toInt()
    override fun close() = db.close()
}

private fun JsonReader.fields(expected: Collection<String>? = null, optionalKey: String? = null, handle: (String) -> Unit) {
    val seen = mutableSetOf<String>()
    beginObject()
    while (hasNext()) {
        val key = nextName()
        require(seen.add(key) && (expected == null || key in expected))
        handle(key)
    }
    endObject()
    require(expected == null || expected.all { it == optionalKey || it in seen })
}

private fun JsonReader.text(): String {
    require(peek() == JsonToken.STRING)
    return nextString().also { require('\u0000' !in it && it.toByteArray().decodeToString() == it) }
}

private fun JsonReader.optional(): String? {
    if (peek() != JsonToken.NULL) return text()
    nextNull()
    return null
}

private val decimal = Regex("[0-9]+([.][0-9]+)?")
private val accents = setOf("pine", "clay", "iris")
private fun String.identifier() = also { require(isNotBlank() && length <= 128 && '\u0000' !in this) }

private fun JsonReader.row(columns: List<String>, nested: (() -> Unit)? = null): ContentValues {
    val values = ContentValues()
    fields(if (nested == null) columns else columns + "quantityConfigs", if (nested != null) "icon" else null) { key ->
        when (key) {
            "quantityConfigs" -> checkNotNull(nested).invoke()
            "completed" -> values.put(key, nextBoolean())
            "id", "chainId" -> values.put(key, text().identifier())
            "name" -> values.put(key, text().also { require(it == it.trim() && it.codePointCount(0, it.length) in 1..80) })
            "icon" -> values.put(key, optional()?.also { require(it in chainIcons) })
            "state" -> values.put(key, text().also { require(it == "active" || it == "archived") })
            "startDate", "effectiveFrom", "localDate" -> values.put(key, text().also {
                require(it.length == 10 && LocalDate.parse(it).toString() == it)
            })
            "createdAt", "updatedAt" -> values.put(key, text().also { Instant.parse(it) })
            "amount", "target", "targetSnapshot" -> values.put(key, optional()?.also { require(decimal.matches(it)) })
            "unitLabel", "unitLabelSnapshot" -> values.put(key, optional()?.also { require(it.isNotBlank()) })
            else -> values.put(key, optional())
        }
    }
    return values
}

private fun JsonReader.settings(db: SQLiteDatabase): Boolean {
    var organized = false
    fun put(key: String, value: String) = db.execSQL("INSERT INTO settings VALUES(?,?)", arrayOf(key, value))
    fields(listOf("theme", "accent", "focusChainId", "accents", "organization"), "organization") { key ->
        when (key) {
            "theme" -> put(key, text().also { require(it in setOf("light", "dark", "system")) })
            "accent" -> put(key, text().also { require(it in accents) })
            "focusChainId" -> optional()?.let { put(key, it.identifier()) }
            "organization" -> {
                organized = true
                fields { name ->
                    val value = text()
                    validateOrganization(name, value)
                    if (name != "haptic") name.substringAfter(':').identifier()
                    put(name, value)
                }
            }
            "accents" -> fields { id -> put("accent:${id.identifier()}", text().also { require(it in accents) }) }
        }
    }
    return organized
}

private fun SQLiteDatabase.validate(day: LocalDate) {
    fun reject(sql: String, vararg args: String) {
        rawQuery(sql, args).use { require(!it.moveToFirst()) }
    }
    reject("PRAGMA foreign_key_check")
    reject("""SELECT 1 FROM records r JOIN chains c ON r.chainId=c.id
        WHERE r.localDate<c.startDate OR r.localDate>? LIMIT 1""", day.toString())
    reject("""SELECT 1 FROM quantities q JOIN chains c ON q.chainId=c.id
        WHERE q.effectiveFrom<c.startDate LIMIT 1""")
    reject("""SELECT 1 FROM chains c JOIN quantities q ON c.currentQuantityConfigId=q.id
        WHERE c.id<>q.chainId LIMIT 1""")
    reject("""SELECT 1 FROM settings WHERE
        (key='focusChainId' AND value NOT IN (SELECT id FROM chains WHERE state='active'))
        OR ((key LIKE 'favorite:%' OR key LIKE 'category:%') AND substr(key,10) NOT IN (SELECT id FROM chains))
        OR (key LIKE 'accent:%' AND substr(key,8) NOT IN (SELECT id FROM chains))""")
}

private fun JsonReader.readBackup(db: SQLiteDatabase): String {
    var stamp = ""
    var organized = false
    var version = ""
    var positions = 0
    var iconFields = 0
    fields(listOf("format", "schemaVersion", "exportedAt", "chains", "dailyRecords", "settings")) { key ->
        when (key) {
            "format" -> require(text() == "cadence")
            "schemaVersion" -> {
                if (peek() != JsonToken.NUMBER) throw UnsupportedBackup()
                version = nextString()
                if (version != "1" && version != "2" && version != "3") throw UnsupportedBackup()
            }
            "exportedAt" -> stamp = text()
            "chains" -> {
                beginArray()
                while (hasNext()) {
                    var owner: String? = null
                    val chain = row(chainFields) {
                        beginArray()
                        while (hasNext()) {
                            val config = row(configFields)
                            val id = config.getAsString("chainId")
                            require(owner == null || owner == id)
                            owner = id
                            db.insertOrThrow("quantities", null, config)
                        }
                        endArray()
                    }
                    require(owner == null || owner == chain.getAsString("id"))
                    if (chain.containsKey("icon")) iconFields++
                    chain.put("position", ++positions)
                    db.insertOrThrow("chains", null, chain)
                }
                endArray()
            }
            "dailyRecords" -> {
                beginArray()
                while (hasNext()) db.insertOrThrow("records", null, row(recordFields))
                endArray()
            }
            "settings" -> organized = settings(db)
        }
    }
    require(peek() == JsonToken.END_DOCUMENT && stamp.length >= 20 && stamp[10] == 'T')
    require(organized == (version == "3"))
    require(iconFields == if (version != "1") positions else 0)
    db.validate(OffsetDateTime.parse(stamp).toLocalDate())
    return stamp
}

// Deferred references allow arbitrary JSON key order and the chain/configuration cycle.
fun stage(context: Context, reader: Reader): Preview {
    val isolated = Database(context, null)
    try {
        val stamp = ChainRepository(isolated).transaction {
            execSQL("PRAGMA defer_foreign_keys=ON")
            JsonReader(reader).readBackup(this)
        }
        return Preview(isolated, stamp)
    } catch (error: Exception) {
        isolated.close()
        throw error
    }
}

fun ChainRepository.replace(preview: Preview) = transaction {
    clearSummaries()
    execSQL("PRAGMA defer_foreign_keys=ON")
    delete("chains", null, null)
    delete("settings", null, null)
    for (table in listOf("settings", "chains", "quantities", "records")) {
        preview.db.readableDatabase.rawQuery("SELECT * FROM $table ORDER BY rowid", null).use { cursor ->
            val values = ContentValues()
            while (cursor.moveToNext()) {
                values.clear()
                DatabaseUtils.cursorRowToContentValues(cursor, values)
                insertOrThrow(table, null, values)
            }
        }
    }
}
