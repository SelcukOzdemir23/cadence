package data

import android.database.sqlite.SQLiteDatabase
import java.math.BigDecimal
import java.time.Instant
import java.time.LocalDate
import java.util.UUID

data class Chain(val id: String, val name: String, val start: LocalDate,
                 val current: Int, val longest: Int, val recent: Set<LocalDate>,
                 val periods: List<Period>)
data class Archived(val id: String, val name: String, val total: Int, val last: String?)
data class Snapshot(val today: LocalDate, val chains: List<Chain>, val archived: List<Archived>)

class ChainRepository(private val helper: Database, private val clock: () -> LocalDate = { LocalDate.now() }) {
    private fun <T> transaction(block: SQLiteDatabase.(LocalDate) -> T): T {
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

    private fun validatedName(input: String): String {
        val name = input.trim()
        require(name.codePointCount(0, name.length) in 1..80 && '\u0000' !in name)
        return name
    }

    fun create(input: String): String = transaction { today ->
        val name = validatedName(input)
        val id = UUID.randomUUID().toString()
        val now = Instant.now().toString()
        execSQL("INSERT INTO chains(id,name,createdAt,updatedAt,startDate,state) VALUES(?,?,?,?,?,'active')",
            arrayOf(id, name, now, now, today.toString()))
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
        val state = if (archived) "archived" else "active"
        val values = android.content.ContentValues().apply {
            put("state", state)
            put("updatedAt", Instant.now().toString())
        }
        check(update("chains", values, "id=? AND state<>?", arrayOf(id, state)) == 1)
    }

    fun deleteConfirmed(id: String, name: String) = transaction {
        check(delete("chains", "id=? AND name=?", arrayOf(id, name)) == 1)
    }

    private fun SQLiteDatabase.active(id: String, date: String) =
        rawQuery("SELECT 1 FROM chains WHERE id=? AND state='active' AND startDate<=?",
            arrayOf(id, date)).use { it.moveToFirst() }

    fun schedule(id: String, unit: String?, target: String?) = transaction { today ->
        require(active(id, today.toString()))
        require(unit == null || unit.isNotBlank())
        val amount = target?.let { BigDecimal(it).also { n -> require(n.signum() >= 0) }.toPlainString() }
        val tomorrow = today.plusDays(1).toString()
        execSQL("""INSERT OR IGNORE INTO quantities(id,chainId,effectiveFrom) VALUES(?,?,?)""",
            arrayOf(UUID.randomUUID().toString(), id, tomorrow))
        execSQL("UPDATE quantities SET unitLabel=?, target=? WHERE chainId=? AND effectiveFrom=?",
            arrayOf(unit?.trim(), amount, id, tomorrow))
        execSQL("UPDATE chains SET updatedAt=? WHERE id=?", arrayOf(Instant.now().toString(), id))
    }

    fun mark(id: String, date: String, completed: Boolean) = transaction { today ->
        if (date != today.toString() || !active(id, date)) return@transaction
        val now = Instant.now().toString()
        if (completed) {
            execSQL("""INSERT OR IGNORE INTO records
                (id,chainId,localDate,completed,createdAt,updatedAt,unitLabelSnapshot,targetSnapshot)
                SELECT ?,?,?,1,?,?,q.unitLabel,q.target FROM (SELECT 1)
                LEFT JOIN quantities q ON q.chainId=? AND q.effectiveFrom<=?
                ORDER BY q.effectiveFrom DESC LIMIT 1""",
                arrayOf(UUID.randomUUID().toString(), id, date, now, now, id, date))
        }
        val value = if (completed) 1 else 0
        execSQL("UPDATE records SET completed=?, updatedAt=? WHERE chainId=? AND localDate=? AND completed<>?",
            arrayOf<Any>(value, now, id, date, value))
    }

    fun read(): Snapshot = transaction { today ->
        val date = today.toString()
        val current = "(SELECT id FROM quantities WHERE chainId=chains.id AND effectiveFrom<=? ORDER BY effectiveFrom DESC LIMIT 1)"
        execSQL("UPDATE chains SET currentQuantityConfigId=$current WHERE currentQuantityConfigId IS NOT $current",
            arrayOf(date, date))
        val chains = mutableListOf<Chain>()
        rawQuery("SELECT id,name,startDate FROM chains WHERE state='active' ORDER BY rowid", null).use { rows ->
            while (rows.moveToNext()) {
                val id = rows.getString(0)
                val dates = mutableListOf<LocalDate>()
                rawQuery("SELECT localDate FROM records WHERE chainId=? AND completed=1 AND localDate<=? ORDER BY localDate",
                    arrayOf(id, date)).use { marks ->
                    while (marks.moveToNext()) dates.add(LocalDate.parse(marks.getString(0)))
                }
                val stats = runs(dates, today)
                chains.add(Chain(id, rows.getString(1), LocalDate.parse(rows.getString(2)),
                    stats.current, stats.longest, dates.takeLast(7).toSet(), stats.periods.takeLast(3).reversed()))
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
