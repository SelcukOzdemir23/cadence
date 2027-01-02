package data

import android.database.sqlite.SQLiteDatabase
import androidx.test.platform.app.InstrumentationRegistry
import java.time.LocalDate
import org.junit.Assert.*
import org.junit.Test

class EngineTest {
    private val context = InstrumentationRegistry.getInstrumentation().targetContext
    private val start = LocalDate.parse("2024-02-28")

    @Test fun summariesFollowEditsRestoreAndClockChanges() {
        Database(context, null).use { db ->
            var today = start
            val repo = ChainRepository(db) { today }
            val id = repo.create("Oku")
            fun current() = repo.read().chains.single().current
            assertEquals(0, current())
            assertTrue(repo.mark(id, start.toString(), true))
            assertFalse(repo.mark(id, start.toString(), true))
            assertEquals(1, current())
            val copy = java.io.StringWriter().also { repo.export(it) }.toString()
            today = start.plusDays(1)
            assertFalse(repo.mark(id, start.toString(), false))
            assertEquals(1, current())
            repo.confirm(repo.preview(id, start))
            assertEquals(0, current())
            stage(context, copy.reader()).use { repo.replace(it) }
            assertEquals(1, current())
            today = start.plusDays(2)
            assertEquals(0, current())
            today = start
            assertEquals(1, current())
        }
    }

    @Test fun widgetReplayAndStaleActions() {
        Database(context, null).use { db ->
            val repo = ChainRepository(db) { start }
            val a = repo.create("Oku", "sayfa", "50")
            val b = repo.create("Gitar")
            repo.saveEntry(a, start.toString(), "20", "Private")
            widget.complete(repo, b, a, start.toString())
            widget.complete(repo, a, a, start.minusDays(1).toString())
            assertTrue(repo.read().chains.all { it.current == 0 })
            repeat(2) { widget.complete(repo, a, a, start.toString()) }
            val chain = repo.read().chains.first()
            assertEquals(1, chain.current)
            assertEquals("Private", chain.entry.note)
            assertEquals("20", chain.entry.amount)
            assertEquals(0, repo.read().chains.last().current)
            db.readableDatabase.rawQuery("SELECT * FROM records", null).use { assertEquals(1, it.count) }
        }
    }

    @Test fun renameAndArchiveKeepIdentityAndHistory() {
        Database(context, null).use { helper ->
            var today = start
            val repo = ChainRepository(helper) { today }
            val first = repo.create("Oku")
            val second = repo.create("Oku")
            repo.mark(first, today.toString(), true)
            assertTrue(runCatching { repo.rename(first, " ") }.isFailure)
            repo.rename(first, "  Kitap  ")
            assertEquals(listOf("Kitap", "Oku"), repo.read().chains.map { it.name })
            repo.setArchived(first, true)
            today = start.plusDays(1)
            repo.mark(first, today.toString(), true)
            assertTrue(runCatching { repo.schedule(first, "sayfa", "10") }.isFailure)
            assertTrue(runCatching { repo.rename(first, "Değişti") }.isFailure)
            assertEquals(second, repo.read().chains.single().id)
            val archive = repo.read().archived.single()
            assertEquals(first, archive.id)
            assertEquals(1, archive.total)
            assertEquals(start.toString(), archive.last)
            repo.setArchived(first, false)
            val restored = repo.read().chains.first()
            assertEquals(first, restored.id)
            assertEquals(setOf(start), restored.recent)
        }
    }

    @Test fun deleteChecksNameAndOnlyCascadesSelectedIdentity() {
        Database(context, null).use { helper ->
            var today = start
            val repo = ChainRepository(helper) { today }
            val ids = List(2) { repo.create("Oku") }
            ids.forEach { repo.schedule(it, "sayfa", "50") }
            today = start.plusDays(1)
            ids.forEach { repo.mark(it, today.toString(), true) }
            assertEquals(2, repo.read().chains.size)
            assertTrue(runCatching { repo.deleteConfirmed(ids.first(), "Eski ad") }.isFailure)
            assertEquals(2, repo.read().chains.size)
            repo.setArchived(ids.first(), true)
            repo.deleteConfirmed(ids.first(), "Oku")
            assertTrue(repo.read().archived.isEmpty())
            assertEquals(ids.last(), repo.read().chains.single().id)
            for (table in listOf("records", "quantities")) {
                helper.readableDatabase.rawQuery("SELECT chainId FROM $table", null).use {
                    assertEquals(1, it.count)
                    assertTrue(it.moveToFirst())
                    assertEquals(ids.last(), it.getString(0))
                }
            }
        }
    }

    @Test fun entryKeepsCompletionSeparateAndPreservesSnapshots() {
        Database(context, null).use { helper ->
            var day = start
            val repo = ChainRepository(helper) { day }
            val id = repo.create("Oku", "sayfa", "50")
            fun chain() = repo.read().chains.single()
            repo.saveEntry(id, day.toString(), "60", null)
            assertEquals(0, chain().current)
            repo.mark(id, day.toString(), true)
            repo.saveEntry(id, day.toString(), "20.50", "Bölüm 1")
            assertEquals(1, chain().current)
            repo.mark(id, day.toString(), false)
            assertEquals("20.50", chain().entry.amount)
            assertEquals("Bölüm 1", chain().entry.note)
            repo.schedule(id, "saat", "2")
            repo.schedule(id, "dakika", "15")
            assertEquals("50", chain().entry.goal.target)
            assertEquals("15", chain().nextGoal?.target)
            day = day.plusDays(1)
            assertEquals(Goal("dakika", "15"), chain().entry.goal)
            assertTrue(runCatching { repo.saveEntry(id, start.toString(), "1", null) }.isFailure)
            assertTrue(runCatching { repo.saveEntry(id, day.toString(), "-1", null) }.isFailure)
            assertNull(chain().entry.amount)
            repo.saveEntry(id, day.toString(), "0", null)
            assertEquals("0", chain().entry.amount)
            repo.saveEntry(id, day.toString(), null, null)
            assertNull(chain().entry.amount)
            assertEquals(Goal("sayfa", "50"), repo.goalAt(id, start))
            repo.setArchived(id, true)
            assertTrue(runCatching { repo.saveEntry(id, day.toString(), "1", null) }.isFailure)
        }
    }

    @Test fun previewJoinsAndSplitsWithoutChangingSnapshots() {
        Database(context, null).use { helper ->
            var day = start
            val repo = ChainRepository(helper) { day }
            val id = repo.create("Oku", "sayfa", "50")
            val gap = start.plusDays(3)
            repeat(6) {
                if (day == gap) repo.saveEntry(id, day.toString(), "20", "Not")
                else repo.mark(id, day.toString(), true)
                day = day.plusDays(1)
            }
            val preview = repo.preview(id, gap)
            assertEquals(listOf(3, 2), preview.before.periods.map { it.length })
            assertEquals(6, preview.after.current)
            assertEquals(2, repo.read().chains.single().current)
            assertEquals(3, repo.history(id, "2024-02").periods.single().length)
            repo.confirm(preview)
            assertTrue(runCatching { repo.confirm(preview) }.isFailure)
            val history = repo.history(id, "2024-03")
            assertEquals(6, history.periods.single().length)
            assertEquals("Not", history.days.single { it.date == gap }.entry.note)
            val split = repo.preview(id, gap)
            assertEquals(2, split.after.current)
            repo.confirm(split)
            assertEquals("20", repo.history(id, "2024-03").days.single { it.date == gap }.entry.amount)
            val stale = repo.preview(id, gap)
            day = day.plusDays(1)
            assertTrue(runCatching { repo.confirm(stale) }.isFailure)
            assertTrue(runCatching { repo.preview(id, day) }.isFailure)
            assertTrue(runCatching { repo.preview(id, start.minusDays(1)) }.isFailure)
            assertEquals(0, repo.read().chains.single().current)
            repo.mark(id, day.toString(), true)
            assertEquals(1, repo.read().chains.single().current)
            assertFalse(repo.history(id, "2024-03").days.single { it.date == gap }.completed)
            repo.setArchived(id, true)
            assertTrue(runCatching { repo.preview(id, gap) }.isFailure)
        }
    }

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
