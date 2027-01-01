package data

import androidx.test.platform.app.InstrumentationRegistry
import java.time.ZonedDateTime
import java.time.LocalDate
import java.time.LocalTime
import org.junit.Assert.*
import org.junit.Test

class ReminderTest {
    private val context = InstrumentationRegistry.getInstrumentation().targetContext
    private val morning = LocalDate.parse("2027-01-01").atTime(LocalTime.parse("08:30")).atZone(ZonedDateTime.now().zone)

    @Test fun deliveryChecksLiveCompletionAndDate() {
        Database(context, null).use { db ->
            var now = morning
            val repo = ChainRepository(db) { now.toLocalDate() }
            val id = repo.create("Kitap")
            val day = now.toLocalDate()
            repo.setReminder(id, "09:30", now)
            val rule = repo.reminders(day).single()
            assertFalse(repo.claimReminder(rule, now))
            repo.mark(id, day.toString(), true)
            now = day.atTime(LocalTime.parse("09:30")).atZone(morning.zone)
            assertFalse(repo.claimReminder(rule, now))
            assertEquals(day.plusDays(1), repo.reminders(day).single().next(now).toLocalDate())
            now = day.plusDays(1).atTime(rule.time).atZone(morning.zone)
            val next = repo.reminders(now.toLocalDate()).single()
            assertTrue(repo.claimReminder(next, now))
            assertFalse(repo.claimReminder(next, now))
            repo.setReminder(id, "14:00", now)
            assertEquals(day.plusDays(2), repo.reminders(now.toLocalDate()).single().next(now).toLocalDate())
        }
    }

    @Test fun rulesFollowActiveChainsOnly() {
        Database(context, null).use { db ->
            val today = morning.toLocalDate()
            val repo = ChainRepository(db) { today }
            val id = repo.create("Yürü")
            repo.setReminder(id, "07:00", morning)
            assertEquals(today.plusDays(1), repo.reminders(today).single().next(morning).toLocalDate())
            repo.setReminder(id, null, morning)
            assertTrue(repo.reminders(today).isEmpty())
            repo.setReminder(id, "10:00", morning)
            repo.setArchived(id, true)
            assertTrue(runCatching { repo.setReminder(id, "11:00", morning) }.isFailure)
            repo.setArchived(id, false)
            assertTrue(repo.reminders(today).isEmpty())
            repo.setReminder(id, "10:00", morning)
            repo.deleteConfirmed(id, "Yürü")
            assertTrue(repo.reminders(today).isEmpty())
        }
    }
}
