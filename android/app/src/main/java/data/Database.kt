package data

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper

class Database(private val context: Context, private val name: String? = "cadence.db") :
    SQLiteOpenHelper(context, name, null, 5) {
    override fun onConfigure(db: SQLiteDatabase) {
        db.setForeignKeyConstraintsEnabled(true)
    }

    override fun onCreate(db: SQLiteDatabase) = onUpgrade(db, 0, 5)

    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) {
        require(newVersion <= 5)
        if (oldVersion < 1) {
            db.execSQL("""CREATE TABLE chains(
                id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 80),
                createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL, startDate TEXT NOT NULL,
                state TEXT NOT NULL CHECK(state IN ('active','archived')))""")
            db.execSQL("""CREATE TABLE records(
                id TEXT PRIMARY KEY NOT NULL, chainId TEXT NOT NULL REFERENCES chains(id) ON DELETE CASCADE,
                localDate TEXT NOT NULL, completed INTEGER NOT NULL CHECK(completed IN (0,1)),
                createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL, UNIQUE(chainId,localDate))""")
        }
        if (oldVersion < 2 && newVersion >= 2) {
            db.execSQL("""CREATE TABLE quantities(
                id TEXT PRIMARY KEY NOT NULL, chainId TEXT NOT NULL REFERENCES chains(id) ON DELETE CASCADE,
                effectiveFrom TEXT NOT NULL, unitLabel TEXT, target TEXT,
                UNIQUE(chainId,effectiveFrom))""")
            db.execSQL("ALTER TABLE chains ADD COLUMN currentQuantityConfigId TEXT REFERENCES quantities(id) ON DELETE SET NULL")
            for (field in listOf("amount", "unitLabelSnapshot", "targetSnapshot", "note")) {
                db.execSQL("ALTER TABLE records ADD COLUMN $field TEXT")
            }
        }
        if (oldVersion < 3 && newVersion >= 3) {
            db.execSQL("CREATE TABLE settings(key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)")
            if (oldVersion > 0 && name == "cadence.db") {
                val old = context.getSharedPreferences("appearance", Context.MODE_PRIVATE)
                for ((key, value) in old.all) {
                    if (value !is String) continue
                    val keep = when {
                        key == "theme" || key == "accent" -> true
                        key == "focusChainId" -> db.rawQuery(
                            "SELECT 1 FROM chains WHERE id=? AND state='active'", arrayOf(value)
                        ).use { it.moveToFirst() }
                        key.startsWith("accent:") -> db.rawQuery(
                            "SELECT 1 FROM chains WHERE id=?", arrayOf(key.removePrefix("accent:"))
                        ).use { it.moveToFirst() }
                        else -> false
                    }
                    if (keep) db.execSQL("INSERT INTO settings VALUES(?,?)", arrayOf(key, value))
                }
            }
        }
        if (oldVersion < 4 && newVersion >= 4) {
            db.execSQL("""CREATE TABLE reminders(
                chainId TEXT PRIMARY KEY NOT NULL REFERENCES chains(id) ON DELETE CASCADE,
                time TEXT NOT NULL, eligibleFrom TEXT NOT NULL, lastSent TEXT)""")
        }
        if (oldVersion < 5 && newVersion >= 5) {
            db.execSQL("ALTER TABLE chains ADD COLUMN position INTEGER NOT NULL DEFAULT 0")
            db.execSQL("ALTER TABLE chains ADD COLUMN icon TEXT")
            db.execSQL("UPDATE chains SET position=rowid")
        }
    }
}
