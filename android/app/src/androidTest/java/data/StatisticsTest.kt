package data

import androidx.test.platform.app.InstrumentationRegistry
import java.time.LocalDate
import org.junit.Assert.*
import org.junit.Test

class StatisticsTest {
    private val context = InstrumentationRegistry.getInstrumentation().targetContext

    @Test fun weeklyTotalsRespectUnitsAcrossYears() {
        Database(context, null).use { db ->
            var date = LocalDate.parse("2026-12-30")
            val repo = ChainRepository(db) { date }
            val id = repo.create("Oku", "sayfa", "10")
            repo.saveEntry(id, date.toString(), "0.1", "Özel")
            repo.mark(id, date.toString(), true)
            date = date.plusDays(1)
            repo.saveEntry(id, date.toString(), "0.2", null)
            repo.schedule(id, "dakika", "30")
            date = date.plusDays(1)
            repo.saveEntry(id, date.toString(), "0", null)
            val stats = repo.statistics(id, 2027)
            assertEquals(3, stats.week.tracked)
            assertEquals(1, stats.week.completed)
            assertEquals(mapOf("sayfa" to "0.3", "dakika" to "0"), stats.week.totals)
            assertEquals(1, stats.year.tracked)
            assertEquals(0, stats.year.completed)
            assertEquals('o', stats.months.first().states.first())
            assertTrue(stats.months[1].summary.totals.isEmpty())
            val previous = repo.statistics(id, 2026)
            assertEquals(stats.week, previous.week)
            assertEquals(2, previous.months.last().summary.tracked)
            assertEquals("0.3", previous.year.totals["sayfa"])
            assertTrue(runCatching { repo.statistics(id, 2028) }.isFailure)
        }
    }

    @Test fun leapDayAndCorrectionsStayLocal() {
        Database(context, null).use { db ->
            var date = LocalDate.parse("2024-02-22")
            val repo = ChainRepository(db) { date }
            val id = repo.create("Günlük")
            repo.mark(id, date.toString(), true)
            date = LocalDate.parse("2024-02-29")
            repo.saveEntry(id, date.toString(), "4.50", null)
            date = date.plusDays(1)
            val stats = repo.statistics(id, 2024)
            assertEquals(7, stats.week.tracked)
            assertEquals(0, stats.week.completed)
            assertEquals("4.5", stats.week.totals[null])
            val feb = stats.months[1]
            assertEquals(29, feb.states.length)
            assertEquals(8, feb.summary.tracked)
            assertEquals('m', feb.states.last())
            repo.confirm(repo.preview(id, date.minusDays(1)))
            val after = repo.statistics(id, 2024)
            assertEquals(1, after.week.completed)
            assertEquals(2, after.year.completed)
            assertEquals('c', after.months[1].states.last())
            assertEquals(stats.week.totals, after.week.totals)
            repo.setArchived(id, true)
            assertTrue(runCatching { repo.statistics(id, 2024) }.isFailure)
        }
    }
}
