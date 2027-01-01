package data

import java.time.LocalDate
import java.time.LocalTime
import java.time.ZonedDateTime

internal data class Reminder(
    val id: String, val name: String, val time: LocalTime, val eligible: LocalDate,
    val lastSent: LocalDate?, val completed: Boolean
) {
    fun next(now: ZonedDateTime): ZonedDateTime {
        val today = now.toLocalDate()
        val excluded = completed || lastSent == today
        val date = maxOf(eligible, if (excluded) today.plusDays(1) else today)
        return date.atTime(time).atZone(now.zone)
    }
}

internal fun ChainRepository.setReminder(id: String, value: String?, now: ZonedDateTime) = transaction {
    if (value == null) {
        delete("reminders", "chainId=?", arrayOf(id))
    } else {
        val time = LocalTime.parse(value)
        require(time.toString() == value && value.length == 5)
        val today = now.toLocalDate()
        val first = if (time > now.toLocalTime()) today else today.plusDays(1)
        rawQuery("SELECT 1 FROM chains WHERE id=? AND state='active'", arrayOf(id)).use {
            check(it.moveToFirst())
        }
        execSQL("INSERT OR IGNORE INTO reminders(chainId,time,eligibleFrom) VALUES(?,?,?)",
            arrayOf(id, value, first.toString()))
        execSQL("UPDATE reminders SET time=?, eligibleFrom=? WHERE chainId=?",
            arrayOf(value, first.toString(), id))
    }
    Unit
}

internal fun ChainRepository.reminders(date: LocalDate) = transaction {
    val result = mutableListOf<Reminder>()
    rawQuery("""SELECT c.id,c.name,r.time,MAX(c.startDate,r.eligibleFrom),r.lastSent,d.completed
        FROM reminders r JOIN chains c ON c.id=r.chainId
        LEFT JOIN records d ON d.chainId=c.id AND d.localDate=?
        WHERE c.state='active'""", arrayOf(date.toString())).use {
        while (it.moveToNext()) result.add(Reminder(it.getString(0), it.getString(1),
            LocalTime.parse(it.getString(2)), LocalDate.parse(it.getString(3)),
            it.getString(4)?.let(LocalDate::parse), it.getInt(5) == 1))
    }
    result
}

internal fun ChainRepository.claimReminder(rule: Reminder, now: ZonedDateTime): Boolean = transaction { today ->
    if (today != now.toLocalDate() || rule.next(now) > now) return@transaction false
    val date = today.toString()
    val values = android.content.ContentValues().apply { put("lastSent", date) }
    update("reminders", values, """chainId=? AND time=? AND eligibleFrom<=?
        AND (lastSent IS NULL OR lastSent<>?)
        AND NOT EXISTS(SELECT 1 FROM records WHERE chainId=? AND localDate=? AND completed=1)""",
        arrayOf(rule.id, rule.time.toString(), date, date, rule.id, date)) == 1
}
