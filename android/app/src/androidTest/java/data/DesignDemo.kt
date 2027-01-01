package data
import androidx.test.platform.app.InstrumentationRegistry
import java.time.LocalDate
import org.junit.Test
import org.junit.Before
import org.junit.Assume.assumeTrue

class DesignDemo {
    private val context = InstrumentationRegistry.getInstrumentation().targetContext

    @Before fun requireDemo() {
        assumeTrue(InstrumentationRegistry.getArguments().getString("demo") == "true")
        check(android.os.Build.MODEL.contains("sdk") && context.packageName == "dev.cadence.preview")
    }

    @Test fun seed() {
        check(!context.getDatabasePath("cadence.db").exists())
        Database(context).use { db ->
            val today = LocalDate.now()
            var date = today.minusDays(14)
            val repo = ChainRepository(db) { date }
            val a = repo.create("Kitap oku", "sayfa", "50")
            val b = repo.create("Gitar çalış", "dakika", "30")
            val c = repo.create("Yürüyüş")
            for (i in 14L downTo 0L) {
                date = today.minusDays(i)
                if (i != 0L && i != 13L) repo.mark(a,date.toString(),true)
                if (i != 4L) repo.mark(b,date.toString(),true)
                if (i in 3L..10L) repo.mark(c,date.toString(),true)
            }
            repo.saveEntry(a,date.toString(),"20","Üçüncü bölüm")
            repo.saveEntry(b,date.toString(),"35",null)
            repo.saveSettings(mapOf("accent:$b" to "clay", "accent:$c" to "iris"))
        }
    }
    @Test fun many() {
        Database(context).use { db ->
            val repo = ChainRepository(db)
            for (i in repo.read().chains.size+1..100) repo.create("Zincir $i")
        }
    }
}
