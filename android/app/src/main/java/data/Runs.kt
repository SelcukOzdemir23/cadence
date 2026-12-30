package data

import java.time.LocalDate

data class Period(val start: LocalDate, val end: LocalDate, val length: Int)
data class Runs(val current: Int, val longest: Int, val periods: List<Period>)

// Input is unique and ascending, guaranteed by the records index and repository query.
fun runs(days: List<LocalDate>, today: LocalDate): Runs {
    val periods = mutableListOf<Period>()
    for (day in days) {
        val last = periods.lastOrNull()
        if (last != null && last.end.plusDays(1) == day) {
            periods[periods.lastIndex] = Period(last.start, day, last.length + 1)
        } else {
            periods.add(Period(day, day, 1))
        }
    }
    val current = periods.lastOrNull()?.takeIf { it.end >= today.minusDays(1) }
    return Runs(current?.length ?: 0, periods.maxOfOrNull { it.length } ?: 0, periods)
}

data class HistoryDay(val date: LocalDate, val completed: Boolean, val entry: Entry)
data class History(val days: List<HistoryDay>, val periods: List<Period>)
data class Correction(val id: String, val date: LocalDate, val today: LocalDate,
                      val completed: Boolean, val before: Runs, val after: Runs)

fun correction(id: String, date: LocalDate, today: LocalDate, marks: List<LocalDate>): Correction {
    val add = date !in marks
    val changed = if (add) (marks + date).sorted() else marks - date
    fun affected(days: List<LocalDate>): Runs {
        val stats = runs(days, today)
        return stats.copy(periods = stats.periods.filter {
            it.start <= date.plusDays(1) && it.end >= date.minusDays(1)
        })
    }
    return Correction(id, date, today, add, affected(marks), affected(changed))
}
