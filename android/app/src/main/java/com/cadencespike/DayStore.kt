package com.cadencespike

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import java.text.SimpleDateFormat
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
