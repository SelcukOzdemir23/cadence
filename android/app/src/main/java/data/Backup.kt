package data

import android.database.sqlite.SQLiteDatabase
import android.util.JsonWriter
import java.io.Writer
import java.time.OffsetDateTime
import java.time.format.DateTimeFormatter

internal val chainFields = listOf("id", "name", "createdAt", "updatedAt", "startDate", "state", "currentQuantityConfigId", "icon")
internal val configFields = listOf("id", "chainId", "effectiveFrom", "unitLabel", "target")
internal val recordFields = listOf("id", "chainId", "localDate", "completed", "amount", "unitLabelSnapshot",
    "targetSnapshot", "note", "createdAt", "updatedAt")

internal fun SQLiteDatabase.readSettings() = buildMap {
    rawQuery("SELECT key,value FROM settings", null).use {
        while (it.moveToNext()) put(it.getString(0), it.getString(1))
    }
}

private fun SQLiteDatabase.writeRows(out: JsonWriter, table: String, fields: List<String>, owner: String? = null) {
    val filter = if (owner == null) "" else " WHERE chainId=?"
    val order = if (table == "chains") "position,rowid" else "rowid"
    val sql = "SELECT ${fields.joinToString()} FROM $table$filter ORDER BY $order"
    out.beginArray()
    rawQuery(sql, owner?.let { arrayOf(it) }).use { rows ->
        while (rows.moveToNext()) {
            out.beginObject()
            fields.forEachIndexed { index, field ->
                out.name(field)
                if (field == "completed") out.value(rows.getInt(index) == 1)
                else out.value(rows.getString(index))
            }
            if (table == "chains") {
                out.name("quantityConfigs")
                writeRows(out, "quantities", configFields, rows.getString(0))
            }
            out.endObject()
        }
    }
    out.endArray()
}

fun ChainRepository.export(writer: Writer) = transaction {
    val out = JsonWriter(writer)
    val settings = readSettings()
    val organization = settings.filterKeys { it.isOrganizationKey() }
    out.beginObject().name("format").value("cadence").name("schemaVersion").value(if (organization.isEmpty()) 2L else 3L)
    out.name("exportedAt").value(OffsetDateTime.now().format(DateTimeFormatter.ISO_OFFSET_DATE_TIME))
    writeRows(out.name("chains"), "chains", chainFields)
    writeRows(out.name("dailyRecords"), "records", recordFields)
    out.name("settings").beginObject()
        .name("theme").value(settings["theme"] ?: "system")
        .name("accent").value(settings["accent"] ?: "pine")
        .name("focusChainId").value(settings["focusChainId"])
        .name("accents").beginObject()
    for ((key, value) in settings) {
        if (key.startsWith("accent:")) out.name(key.removePrefix("accent:")).value(value)
    }
    out.endObject()
    if (organization.isNotEmpty()) {
        out.name("organization").beginObject()
        for ((key, value) in organization) out.name(key).value(value)
        out.endObject()
    }
    out.endObject().endObject()
    out.flush()
}
