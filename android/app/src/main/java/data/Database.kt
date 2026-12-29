package data

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper

class Database(context: Context, name: String? = "cadence.db") :
    SQLiteOpenHelper(context, name, null, 2) {
    override fun onConfigure(db: SQLiteDatabase) {
        db.setForeignKeyConstraintsEnabled(true)
    }

    override fun onCreate(db: SQLiteDatabase) = onUpgrade(db, 0, 2)

    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) {
        require(newVersion <= 2)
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
    }
}
