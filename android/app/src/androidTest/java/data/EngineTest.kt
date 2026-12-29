package data

import android.database.sqlite.SQLiteDatabase
import androidx.test.platform.app.InstrumentationRegistry
import java.time.LocalDate
import org.junit.Assert.*
import org.junit.Test

class EngineTest {
    private val context = InstrumentationRegistry.getInstrumentation().targetContext
    private val start = LocalDate.parse("2024-02-28")

    @Test fun migrationKeepsOldMarks() {
        SQLiteDatabase.create(null).use { db ->
            val helper = Database(context, null)
            helper.onConfigure(db)
            helper.onUpgrade(db, 0, 1)
            db.execSQL("INSERT INTO chains VALUES('a','Oku','t','t','2024-02-28','active')")
            db.execSQL("INSERT INTO records VALUES('r','a','2024-02-28',1,'t','t')")
            helper.onUpgrade(db, 1, 2)
            db.rawQuery("SELECT completed,note FROM records WHERE id='r'", null).use {
                assertTrue(it.moveToFirst())
                assertEquals(1, it.getInt(0))
                assertTrue(it.isNull(1))
            }
        }
    }

    @Test fun leapDayAndGaps() {
        val dates = (0L..9L).map { start.plusDays(it) }
        assertEquals(10, runs(dates, start.plusDays(10)).current)
        val broken = runs(dates, start.plusDays(11))
        assertEquals(0, broken.current)
        assertEquals(10, broken.longest)
        assertEquals(1, runs(dates + start.plusDays(11), start.plusDays(11)).current)
    }

    @Test fun writesAreIsolatedAndPreserveDetails() {
        Database(context, null).use { helper ->
            var today = start
            val repo = ChainRepository(helper) { today }
            val a = repo.create(" Oku ")
            val b = repo.create("Oku")
            val db = helper.writableDatabase
            repo.schedule(a, "sayfa", "50")
            today = start.plusDays(1)
            repo.mark(a, start.toString(), true)
            assertEquals(0, repo.read().chains.first().current)
            repo.mark(a, today.toString(), true)
            db.execSQL("UPDATE records SET amount='20.50', note='test'")
            for (value in listOf(true, false, true)) repo.mark(a, today.toString(), value)
            assertEquals(listOf(1, 0), repo.read().chains.map { it.current })
            db.rawQuery("SELECT amount,note,unitLabelSnapshot,targetSnapshot FROM records", null).use {
                assertEquals(1, it.count)
                it.moveToFirst()
                assertEquals(listOf("20.50", "test", "sayfa", "50"), (0..3).map(it::getString))
            }
            db.execSQL("UPDATE chains SET state='archived' WHERE id=?", arrayOf(b))
            repo.mark(b, today.toString(), true)
            assertEquals(1, repo.read().chains.size)
            assertTrue(runCatching { repo.create("  ") }.isFailure)
            assertTrue(runCatching { repo.create("📚".repeat(81)) }.isFailure)
        }
    }
}
