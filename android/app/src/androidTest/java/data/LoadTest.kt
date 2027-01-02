package data

import android.util.Log
import androidx.test.platform.app.InstrumentationRegistry
import java.time.LocalDate
import java.util.UUID
import kotlin.system.measureNanoTime
import org.junit.Assume.assumeTrue
import org.junit.Test

class LoadTest {
    @Test fun tenYears() {
        assumeTrue(InstrumentationRegistry.getArguments().getString("load") == "true")
        val context = InstrumentationRegistry.getInstrumentation().targetContext
        val name = "load-${UUID.randomUUID()}.db"
        try {
            Database(context, name).use { db ->
                var day = LocalDate.parse("2017-01-01")
                val repo = ChainRepository(db) { day }
                val ids = List(100) { repo.create("Chain $it") }
                db.writableDatabase.execSQL("""WITH RECURSIVE dates(d) AS (
                    VALUES('2017-01-01') UNION ALL SELECT date(d,'+1 day') FROM dates WHERE d<'2027-01-01')
                    INSERT INTO records(id,chainId,localDate,completed,createdAt,updatedAt)
                    SELECT id||d,id,d,CASE WHEN strftime('%w',d)='0' THEN 0 ELSE 1 END,d,d FROM chains CROSS JOIN dates""")
                day = LocalDate.parse("2027-01-01")
                fun sample(i: Int) {
                    val done = i % 2 == 0
                    val elapsed = measureNanoTime {
                        repo.mark(ids.first(), day.toString(), done)
                        val rows = repo.read().chains
                        check(rows.size == 100 && (day in rows.first().recent) == done)
                    }
                    val history = measureNanoTime { check(repo.history(ids.first(), "2026-12").days.size == 31) }
                    Log.i("CadenceLoad", "$i ${elapsed / 1000} ${history / 1000}")
                }
                sample(-1)
                repeat(30) { sample(it) }
            }
        } finally {
            context.deleteDatabase(name)
        }
    }
}
