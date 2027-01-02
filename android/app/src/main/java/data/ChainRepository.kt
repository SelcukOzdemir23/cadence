package data

import android.database.sqlite.SQLiteDatabase
import java.math.BigDecimal
import java.time.Instant
import java.time.LocalDate
import java.time.YearMonth
import java.util.UUID

data class Goal(val unit: String?, val target: String?)
data class Entry(val goal: Goal, val amount: String? = null, val note: String? = null)

data class Chain(val id: String, val name: String, val start: LocalDate,
                 val current: Int, val longest: Int, val recent: Set<LocalDate>,
                 val periods: List<Period>, val entry: Entry, val nextGoal: Goal?, val icon: String?)
data class Archived(val id: String, val name: String, val total: Int, val last: String?)
data class Snapshot(val today: LocalDate, val chains: List<Chain>, val archived: List<Archived>)

class ChainRepository(private val helper: Database, private val clock: () -> LocalDate = { LocalDate.now() }) {
    // The app shares one repository. Access only inside serialized SQLite write transactions.
    private data class Summary(val current: Int, val longest: Int, val recent: Set<LocalDate>, val periods: List<Period>)
    private val summaries = mutableMapOf<String, Summary>()
    private var summaryDay: LocalDate? = null

    internal fun clearSummaries() = summaries.clear()

    private fun SQLiteDatabase.summary(id: String, today: LocalDate): Summary {
        if (summaryDay != today) {
            clearSummaries()
            summaryDay = today
        }
        return summaries.getOrPut(id) {
            val dates = marks(id, today)
            val stats = runs(dates, today)
            Summary(stats.current, stats.longest, dates.takeLast(7).toSet(), stats.periods.takeLast(3).reversed())
        }
    }

    internal fun <T> transaction(block: SQLiteDatabase.(LocalDate) -> T): T {
        val db = helper.writableDatabase
        db.beginTransaction()
        try {
            val result = db.block(clock())
            db.setTransactionSuccessful()
            return result
        } finally {
            db.endTransaction()
        }
    }

    fun settings() = transaction { readSettings() }

    fun saveSettings(values: Map<String, String>) = transaction {
        delete("settings", null, null)
        for ((key, value) in values) execSQL("INSERT INTO settings VALUES(?,?)", arrayOf(key, value))
    }

    private fun validatedName(input: String): String {
        val name = input.trim()
        require(name.codePointCount(0, name.length) in 1..80 && '\u0000' !in name)
        return name
    }

    fun create(input: String, unit: String? = null, target: String? = null): String = transaction { today ->
        val name = validatedName(input)
        val id = UUID.randomUUID().toString()
        val now = Instant.now().toString()
        execSQL("INSERT INTO chains(id,name,createdAt,updatedAt,startDate,state,position) VALUES(?,?,?,?,?,'active',(SELECT COALESCE(MAX(position),0)+1 FROM chains))",
            arrayOf(id, name, now, now, today.toString()))
        if (unit != null || target != null) {
            putGoal(id, today.toString(), unit, target)
        }
        id
    }

    fun rename(id: String, input: String) = transaction {
        val values = android.content.ContentValues().apply {
            put("name", validatedName(input))
            put("updatedAt", Instant.now().toString())
        }
        check(update("chains", values, "id=? AND state='active'", arrayOf(id)) == 1)
    }

    fun setArchived(id: String, archived: Boolean) = transaction {
        summaries.remove(id)
        if (archived) delete("settings", "key='focusChainId' AND value=?", arrayOf(id))
        if (archived) delete("reminders", "chainId=?", arrayOf(id))
        val state = if (archived) "archived" else "active"
        val values = android.content.ContentValues().apply {
            put("state", state)
            put("updatedAt", Instant.now().toString())
        }
        check(update("chains", values, "id=? AND state<>?", arrayOf(id, state)) == 1)
    }

    fun deleteConfirmed(id: String, name: String) = transaction {
        summaries.remove(id)
        delete("settings", "(key='focusChainId' AND value=?) OR key IN (?,?,?)",
            arrayOf(id, "accent:$id", "favorite:$id", "category:$id"))
        check(delete("chains", "id=? AND name=?", arrayOf(id, name)) == 1)
    }

    private fun SQLiteDatabase.active(id: String, date: String) =
        rawQuery("SELECT 1 FROM chains WHERE id=? AND state='active' AND startDate<=?",
            arrayOf(id, date)).use { it.moveToFirst() }

    private fun decimal(input: String?): String? = input?.let {
        require(it.matches(Regex("[0-9]+([.][0-9]+)?")))
        BigDecimal(it).toPlainString()
    }

    fun schedule(id: String, unit: String?, target: String?, displayed: String? = null) = transaction { today ->
        require(displayed == null || displayed == today.toString())
        require(active(id, today.toString()))
        putGoal(id, today.plusDays(1).toString(), unit, target)
    }

    private fun SQLiteDatabase.putGoal(id: String, date: String, unit: String?, target: String?) {
        require(unit == null || unit.isNotBlank())
        val amount = decimal(target)
        execSQL("""INSERT OR IGNORE INTO quantities(id,chainId,effectiveFrom) VALUES(?,?,?)""",
            arrayOf(UUID.randomUUID().toString(), id, date))
        execSQL("UPDATE quantities SET unitLabel=?, target=? WHERE chainId=? AND effectiveFrom=?",
            arrayOf(unit?.trim(), amount, id, date))
        execSQL("UPDATE chains SET updatedAt=? WHERE id=?", arrayOf(Instant.now().toString(), id))
    }

    private fun SQLiteDatabase.goal(id: String, date: LocalDate): Goal? {
        return rawQuery("""SELECT unitLabel,target FROM quantities WHERE chainId=? AND effectiveFrom<=?
            ORDER BY effectiveFrom DESC LIMIT 1""", arrayOf(id, date.toString())).use {
            if (it.moveToFirst()) Goal(it.getString(0), it.getString(1)) else null
        }
    }

    fun goalAt(id: String, date: LocalDate) = helper.readableDatabase.goal(id, date)

    private fun SQLiteDatabase.entry(id: String, today: LocalDate): Entry =
        rawQuery("""SELECT unitLabelSnapshot,targetSnapshot,amount,note FROM records
            WHERE chainId=? AND localDate=?""", arrayOf(id, today.toString())).use {
            if (it.moveToFirst()) Entry(Goal(it.getString(0), it.getString(1)), it.getString(2), it.getString(3))
            else Entry(goal(id, today) ?: Goal(null, null))
        }

    fun saveEntry(id: String, date: String, amount: String?, note: String?) = transaction { today ->
        require(date == today.toString() && active(id, date))
        val value = decimal(amount)
        val now = Instant.now().toString()
        ensureRecord(id, date, now)
        execSQL("UPDATE records SET amount=?, note=?, updatedAt=? WHERE chainId=? AND localDate=?",
            arrayOf(value, note, now, id, date))
    }

    private fun SQLiteDatabase.ensureRecord(id: String, date: String, now: String) {
        val config = goal(id, LocalDate.parse(date))
        execSQL("""INSERT OR IGNORE INTO records
            (id,chainId,localDate,completed,createdAt,updatedAt,unitLabelSnapshot,targetSnapshot)
            VALUES(?,?,?,0,?,?,?,?)""",
            arrayOf(UUID.randomUUID().toString(), id, date, now, now, config?.unit, config?.target))
    }

    fun mark(id: String, date: String, completed: Boolean) = transaction { today ->
        if (date != today.toString() || !active(id, date)) return@transaction false
        val now = Instant.now().toString()
        if (completed) ensureRecord(id, date, now)
        val value = if (completed) 1 else 0
        val row = android.content.ContentValues().apply {
            put("completed", value)
            put("updatedAt", now)
        }
        val changed = update("records", row, "chainId=? AND localDate=? AND completed<>?",
            arrayOf(id, date, value.toString())) == 1
        if (changed) summaries.remove(id)
        changed
    }

    private fun SQLiteDatabase.marks(id: String, today: LocalDate): List<LocalDate> {
        val dates = mutableListOf<LocalDate>()
        rawQuery("SELECT localDate FROM records WHERE chainId=? AND completed=1 AND localDate<=? ORDER BY localDate",
            arrayOf(id, today.toString())).use { rows ->
            while (rows.moveToNext()) dates.add(LocalDate.parse(rows.getString(0)))
        }
        return dates
    }

    fun history(id: String, month: String): History = transaction { today ->
        val start = rawQuery("SELECT startDate FROM chains WHERE id=? AND state='active'", arrayOf(id)).use {
            require(it.moveToFirst())
            LocalDate.parse(it.getString(0))
        }
        val window = YearMonth.parse(month)
        val first = maxOf(window.atDay(1), start)
        val last = minOf(window.atEndOfMonth(), today)
        require(first <= last)
        val dates = marks(id, today)
        val periods = runs(dates, today).periods.filter { it.start <= last && it.end >= first }
        val days = (first.dayOfMonth..last.dayOfMonth).map {
            val day = window.atDay(it)
            HistoryDay(day, dates.binarySearch(day) >= 0, entry(id, day))
        }
        History(days, periods)
    }

    private fun SQLiteDatabase.project(id: String, date: LocalDate, today: LocalDate): Correction {
        require(date < today && active(id, date.toString()))
        return correction(id, date, today, marks(id, today))
    }

    fun preview(id: String, date: LocalDate) = transaction { today -> project(id, date, today) }

    fun confirm(change: Correction) = transaction { today ->
        val (id, date) = change
        check(project(id, date, today) == change)
        summaries.remove(id)
        val now = Instant.now().toString()
        ensureRecord(id, date.toString(), now)
        execSQL("UPDATE records SET completed=?, updatedAt=? WHERE chainId=? AND localDate=?",
            arrayOf<Any>(if (change.completed) 1 else 0, now, id, date.toString()))
    }

    fun read(): Snapshot = transaction { today ->
        val date = today.toString()
        val current = "(SELECT id FROM quantities WHERE chainId=chains.id AND effectiveFrom<=? ORDER BY effectiveFrom DESC LIMIT 1)"
        execSQL("UPDATE chains SET currentQuantityConfigId=$current WHERE currentQuantityConfigId IS NOT $current",
            arrayOf(date, date))
        val chains = mutableListOf<Chain>()
        // A record with null snapshot fields must not inherit a later goal.
        rawQuery("""SELECT c.id,c.name,c.startDate,c.icon,
                CASE WHEN r.id IS NULL THEN q.unitLabel ELSE r.unitLabelSnapshot END,
                CASE WHEN r.id IS NULL THEN q.target ELSE r.targetSnapshot END,
                r.amount,r.note,n.id,n.unitLabel,n.target
            FROM chains c
            LEFT JOIN records r ON r.chainId=c.id AND r.localDate=?
            LEFT JOIN quantities q ON q.id=c.currentQuantityConfigId
            LEFT JOIN quantities n ON n.chainId=c.id AND n.effectiveFrom=?
            WHERE c.state='active' ORDER BY c.position,c.rowid""",
            arrayOf(date, today.plusDays(1).toString())).use { rows ->
            while (rows.moveToNext()) {
                val id = rows.getString(0)
                val stats = summary(id, today)
                val entry = Entry(Goal(rows.getString(4), rows.getString(5)), rows.getString(6), rows.getString(7))
                val next = if (rows.isNull(8)) null else Goal(rows.getString(9), rows.getString(10))
                chains.add(Chain(id, rows.getString(1), LocalDate.parse(rows.getString(2)),
                    stats.current, stats.longest, stats.recent, stats.periods, entry, next, rows.getString(3)))
            }
        }
        val archived = mutableListOf<Archived>()
        rawQuery("""SELECT c.id, c.name, COUNT(r.id), MAX(r.localDate)
            FROM chains c LEFT JOIN records r ON c.id=r.chainId AND r.completed=1
            WHERE c.state='archived' GROUP BY c.id ORDER BY c.updatedAt DESC""", null).use { rows ->
            while (rows.moveToNext()) {
                archived.add(Archived(rows.getString(0), rows.getString(1), rows.getInt(2), rows.getString(3)))
            }
        }
        Snapshot(today, chains, archived)
    }
}
