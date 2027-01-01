package data

import java.math.BigDecimal
import java.time.LocalDate
import java.time.YearMonth

internal data class Counts(val tracked: Int, val completed: Int, val totals: Map<String?, String>)
internal data class MonthStats(val summary: Counts, val states: String, val offset: Int)
internal data class Statistics(val week: Counts, val year: Counts, val months: List<MonthStats>)

private class Accumulator {
    private var tracked = 0
    private var completed = 0
    private val totals = linkedMapOf<String?, BigDecimal>()

    fun add(done: Boolean, unit: String?, amount: BigDecimal?) {
        tracked++
        if (done) completed++
        if (amount != null) totals[unit] = (totals[unit] ?: BigDecimal.ZERO) + amount
    }

    fun summary() = Counts(tracked, completed, totals.mapValues { it.value.stripTrailingZeros().toPlainString() })
}

private data class Record(val done: Boolean, val unit: String?, val amount: BigDecimal?)

internal fun ChainRepository.statistics(id: String, year: Int) = transaction { today ->
    val start = rawQuery("SELECT startDate FROM chains WHERE id=? AND state='active'", arrayOf(id)).use {
        require(it.moveToFirst())
        LocalDate.parse(it.getString(0))
    }
    require(start <= today && year in start.year..today.year)
    val weekStart = maxOf(start, today.minusDays(6))
    val records = mutableMapOf<LocalDate, Record>()
    fun load(from: LocalDate, to: LocalDate) {
        rawQuery("""SELECT localDate,completed,unitLabelSnapshot,amount FROM records
            WHERE chainId=? AND localDate BETWEEN ? AND ?""",
            arrayOf(id, from.toString(), to.toString())).use {
            while (it.moveToNext()) {
                records[LocalDate.parse(it.getString(0))] =
                    Record(it.getInt(1) == 1, it.getString(2), it.getString(3)?.let(::BigDecimal))
            }
        }
    }
    load(maxOf(start, LocalDate.of(year, 1, 1)), minOf(today, LocalDate.of(year, 12, 31)))
    if (weekStart.year != year || today.year != year) load(weekStart, today)

    val week = Accumulator()
    for (i in 6L downTo 0L) {
        val day = today.minusDays(i)
        if (day < weekStart) continue
        val record = records[day]
        week.add(record?.done == true, record?.unit, record?.amount)
    }
    val annual = Accumulator()
    val months = (1..12).map { number ->
        val month = YearMonth.of(year, number)
        val monthly = Accumulator()
        val states = buildString {
            for (i in 1..month.lengthOfMonth()) {
                val day = month.atDay(i)
                if (day < start || day > today) {
                    append('-')
                    continue
                }
                val record = records[day]
                val done = record?.done == true
                monthly.add(done, record?.unit, record?.amount)
                annual.add(done, record?.unit, record?.amount)
                append(if (done) 'c' else if (day == today) 'o' else 'm')
            }
        }
        MonthStats(monthly.summary(), states, month.atDay(1).dayOfWeek.value - 1)
    }
    Statistics(week.summary(), annual.summary(), months)
}
