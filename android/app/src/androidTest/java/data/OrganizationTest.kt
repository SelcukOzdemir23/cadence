package data

import androidx.test.platform.app.InstrumentationRegistry
import java.io.StringWriter
import org.junit.Assert.*
import org.junit.Test

class OrganizationTest {
    private val context = InstrumentationRegistry.getInstrumentation().targetContext

    @Test fun upgradePreservesExistingOrderAndReminders() {
        android.database.sqlite.SQLiteDatabase.create(null).use { db ->
            val helper = Database(context, null)
            helper.onConfigure(db)
            helper.onUpgrade(db, 0, 4)
            for (id in listOf("z", "a")) {
                db.execSQL("INSERT INTO chains VALUES(?,'Oku','t','t','2026-01-01','active',NULL)", arrayOf(id))
            }
            db.execSQL("INSERT INTO reminders VALUES('z','10:00','2027-01-01',NULL)")
            helper.onUpgrade(db, 4, 5)
            db.rawQuery("SELECT id,icon,time FROM chains LEFT JOIN reminders ON chainId=id ORDER BY position", null).use {
                assertTrue(it.moveToFirst())
                assertEquals("z", it.getString(0))
                assertTrue(it.isNull(1))
                assertEquals("10:00", it.getString(2))
                assertTrue(it.moveToNext())
                assertEquals("a", it.getString(0))
            }
        }
    }

    @Test fun activeSlotsAndIconsSurviveBackup() {
        Database(context, null).use { db ->
            val repo = ChainRepository(db)
            val a = repo.create("Oku")
            val b = repo.create("Ara")
            val c = repo.create("Oku")
            repo.mark(a, repo.read().today.toString(), true)
            repo.setIcon(a, "book")
            repo.setArchived(b, true)
            assertTrue(runCatching { repo.reorder(listOf(c, b, a)) }.isFailure)
            assertTrue(runCatching { repo.reorder(listOf(a, a)) }.isFailure)
            assertTrue(runCatching { repo.setIcon(a, "unknown") }.isFailure)
            repo.reorder(listOf(c, a))
            repo.setArchived(b, false)
            val d = repo.create("Yeni")
            val snapshot = repo.read()
            assertEquals(listOf(c, b, a, d), snapshot.chains.map { it.id })
            assertEquals("book", snapshot.chains[2].icon)
            assertEquals(1, snapshot.chains[2].current)
            val json = StringWriter().also { repo.export(it) }.toString()
            assertTrue(runCatching { stage(context, json.replace("\"book\"", "\"bad\"").reader()).close() }.isFailure)
            repo.setIcon(a, null)
            repo.reorder(listOf(a, b, c, d))
            stage(context, json.reader()).use { repo.replace(it) }
            assertEquals(snapshot, repo.read())
            val old = json.replace("\"schemaVersion\":2", "\"schemaVersion\":1")
                .replace(",\"icon\":null", "").replace(",\"icon\":\"book\"", "")
            stage(context, old.reader()).use { repo.replace(it) }
            assertTrue(repo.read().chains.all { it.icon == null })
        }
    }
}
