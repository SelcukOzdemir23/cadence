package data
import androidx.test.platform.app.InstrumentationRegistry
import java.time.LocalDate
import org.junit.Test

class DesignDemo {
    @Test fun seed() {
        check(android.os.Build.MODEL.contains("sdk"))
        val context = InstrumentationRegistry.getInstrumentation().targetContext
        check(context.packageName == "dev.cadence.preview")
        Database(context).use { db ->
            val today = LocalDate.now()
            var date = today.minusDays(14)
            val repo = ChainRepository(db) { date }
            check(repo.read().chains.isEmpty())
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
        check(android.os.Build.MODEL.contains("sdk"))
        Database(InstrumentationRegistry.getInstrumentation().targetContext).use { db ->
            val repo = ChainRepository(db)
            for (i in repo.read().chains.size+1..100) repo.create("Zincir $i")
        }
    }
}
