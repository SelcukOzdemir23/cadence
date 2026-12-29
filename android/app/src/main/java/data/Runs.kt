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
