package data

import android.content.Context
import android.content.ContextWrapper
import android.database.sqlite.SQLiteDatabase
import androidx.test.platform.app.InstrumentationRegistry
import java.io.StringWriter
import org.junit.Assert.*
import org.junit.Test

class BackupTest {
    private val context = InstrumentationRegistry.getInstrumentation().targetContext

    private fun ChainRepository.json() = StringWriter().also { export(it) }.toString()

    @Test fun upgradeImportsOnlyExistingAppearanceReferences() {
        val legacy = context.getSharedPreferences("backup-test", Context.MODE_PRIVATE)
        val isolated = object : ContextWrapper(context) {
            override fun getSharedPreferences(name: String, mode: Int) = legacy
        }
        val expected = mapOf("theme" to "dark", "accent" to "pine", "accent:a" to "clay", "focusChainId" to "a")
        try {
            legacy.edit().apply {
                expected.forEach { (key, value) -> putString(key, value) }
                putString("accent:missing", "iris")
            }.commit()
            SQLiteDatabase.create(null).use { db ->
                val helper = Database(isolated)
                helper.onConfigure(db)
                helper.onUpgrade(db, 0, 2)
                db.execSQL("INSERT INTO chains VALUES('a','Oku','t','t','2026-01-01','active',NULL)")
                helper.onUpgrade(db, 2, 3)
                assertEquals(expected, db.readSettings())
            }
        } finally {
            legacy.edit().clear().commit()
        }
    }

    @Test fun organizationSurvivesArchiveAndBackup() {
        Database(context, null).use { db ->
            val repo = ChainRepository(db)
            val id = repo.create("Oku")
            val prefs = mapOf("category:$id" to "Kültür", "favorite:$id" to "1", "haptic" to "1")
            repo.saveSettings(prefs)
            repo.setArchived(id, true)
            val json = repo.json()
            for (bad in listOf(json.replace("Kültür", " "), json.replace("favorite:$id", "favorite:missing"),
                json.replace("haptic", "unknown"), json.replace("\"schemaVersion\":3", "\"schemaVersion\":2"))) {
                assertTrue(runCatching { stage(context, bad.reader()).close() }.isFailure)
            }
            stage(context, json.reader()).use { repo.replace(it) }
            repo.setArchived(id, false)
            assertEquals(prefs, repo.settings().filterKeys { it in prefs })
            repo.deleteConfirmed(id, "Oku")
            assertFalse(repo.settings().keys.any { it.endsWith(id) })
            assertEquals("1", repo.settings()["haptic"])
        }
    }

    @Test fun roundTripAndRollback() {
        Database(context, null).use { source ->
            val repo = ChainRepository(source)
            val a = repo.create("Kitap", "sayfa", "50")
            val b = repo.create("Arşiv")
            val today = repo.read().today.toString()
            repo.mark(a, today, true)
            repo.saveEntry(a, today, "20.5", "Özel not")
            repo.schedule(a, "bölüm", "1")
            repo.setArchived(b, true)
            repo.saveSettings(mapOf("theme" to "dark", "accent" to "iris", "focusChainId" to a, "accent:$a" to "clay"))
            val now = java.time.ZonedDateTime.now()
            repo.setReminder(a, "19:20", now)
            val original = repo.read()
            val json = repo.json()
            assertFalse(json.contains("reminders"))
            assertFalse(json.contains("widgetId"))
            assertFalse(json.contains("longest"))
            stage(context, json.reader()).use { preview ->
                assertEquals(2, preview.chains)
                assertEquals(1, preview.records)
                Database(context, null).use { dest ->
                    val other = ChainRepository(dest)
                    val previous = other.create("Eski")
                    other.setReminder(previous, "11:30", now)
                    other.replace(preview)
                    assertTrue(other.reminders(now.toLocalDate()).isEmpty())
                    assertEquals(original, other.read())
                    assertEquals(repo.settings(), other.settings())
                    other.rename(a, "Yeni ad")
                    other.saveSettings(mapOf("theme" to "light"))
                    other.setReminder(a, "12:30", now)
                    val prior = other.read()
                    dest.writableDatabase.execSQL("CREATE TRIGGER fail BEFORE INSERT ON records BEGIN SELECT RAISE(ABORT,'test'); END")
                    assertTrue(runCatching { other.replace(preview) }.isFailure)
                    assertEquals(prior, other.read())
                    assertEquals("12:30", other.reminders(now.toLocalDate()).single().time.toString())
                    assertEquals("light", other.settings()["theme"])
                }
            }
        }
    }

    @Test fun malformedBackupsNeverChangeLiveRecords() {
        Database(context, null).use { source ->
            val repo = ChainRepository(source)
            val id = repo.create("Oku", "sayfa", "5")
            repo.mark(id, repo.read().today.toString(), true)
            val before = repo.read()
            val json = repo.json()
            val record = json.substringAfter("\"dailyRecords\":[").substringBefore("]")
            val bad = listOf(json.dropLast(1), json + "{}", json.replace("\"schemaVersion\":2", "\"schemaVersion\":3"),
                json.replace("\"target\":\"5\"", "\"target\":\"-1\""),
                json.replace(record, "$record,$record"),
                json.replace("\"focusChainId\":null", "\"focusChainId\":\"missing\""),
                json.replace("\"theme\":\"system\"", "\"theme\":\"unknown\""),
                json.replace("\"format\":", "\"format\":\"cadence\",\"format\":"),
                json.replace("\"chainId\":\"$id\"", "\"chainId\":\"missing\""),
                json.replace(record, record.replace(id, "missing")),
                json.replace(record, record.replace(before.today.toString(), "9999-12-31")),
                json.replace("\"completed\":true", "\"completed\":1"))
            bad.forEachIndexed { i, value ->
                assertTrue("invalid case $i", runCatching { stage(context, value.reader()).close() }.isFailure)
            }
            assertEquals(before, repo.read())
        }
    }
}
