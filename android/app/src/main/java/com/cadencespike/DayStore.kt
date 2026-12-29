package com.cadencespike

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

data class Day(val date: String, val completed: Boolean)

class DayStore(context: Context) : SQLiteOpenHelper(context, "sample.db", null, 1) {
    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("CREATE TABLE completion(day TEXT PRIMARY KEY NOT NULL)")
    }

    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) {
        error("Missing migration from $oldVersion to $newVersion")
    }

    fun recent(today: Day): List<Day> {
        val format = SimpleDateFormat("yyyy-MM-dd", Locale.US)
        val calendar = Calendar.getInstance().apply {
            time = requireNotNull(format.parse(today.date))
            add(Calendar.DAY_OF_MONTH, -6)
        }
        val dates = List(7) {
            format.format(calendar.time).also { calendar.add(Calendar.DAY_OF_MONTH, 1) }
        }
        val marked = mutableSetOf<String>()
        readableDatabase.rawQuery(
            "SELECT day FROM completion WHERE day BETWEEN ? AND ?",
            arrayOf(dates.first(), today.date)
        ).use { rows ->
            while (rows.moveToNext()) marked.add(rows.getString(0))
        }
        return dates.map { Day(it, it in marked) }
    }

    fun today(displayedDay: String? = null): Day {
        val db = writableDatabase
        val date = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
        if (displayedDay == date) {
            val values = ContentValues().apply { put("day", date) }
            db.insertWithOnConflict("completion", null, values, SQLiteDatabase.CONFLICT_IGNORE)
        }
        val completed = db.rawQuery("SELECT 1 FROM completion WHERE day=?", arrayOf(date))
            .use { it.moveToFirst() }
        return Day(date, completed)
    }
}

val Context.days get() = (applicationContext as MainApplication).days
