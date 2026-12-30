package widget

import android.content.Context
import android.util.Log
import androidx.glance.GlanceId
import androidx.glance.action.ActionParameters
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.action.ActionCallback
import com.cadencespike.DayWidget
import com.cadencespike.bindings
import com.cadencespike.chains
import com.cadencespike.key
import com.cadencespike.refreshWidgets
import data.ChainRepository
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import java.util.concurrent.ConcurrentHashMap

internal val chainKey = ActionParameters.Key<String>("chain")
internal val dateKey = ActionParameters.Key<String>("date")
internal val operation = ActionParameters.Key<String>("operation")
private val actions = Mutex()
internal val picking = ConcurrentHashMap.newKeySet<String>()
internal val failed = ConcurrentHashMap.newKeySet<String>()

internal fun forget(key: String) {
    picking.remove(key)
    failed.remove(key)
}

fun complete(repo: ChainRepository, bound: String?, id: String, day: String) {
    if (bound == id) repo.mark(id, day, true)
}

class Complete : ActionCallback {
    override suspend fun onAction(context: Context, glanceId: GlanceId, parameters: ActionParameters) {
        withContext(Dispatchers.IO) {
            actions.withLock {
                val manager = GlanceAppWidgetManager(context)
                if (glanceId !in manager.getGlanceIds(DayWidget::class.java)) return@withLock
                val key = context.key(glanceId)
                val prefs = context.bindings()
                val id = parameters[chainKey]
                failed.remove(key)
                runCatching {
                    when (parameters[operation]) {
                        "choose" -> picking.add(key)
                        "bind" -> if (id != null && context.chains.read().chains.any { it.id == id }) {
                            check(prefs.edit().putString(key, id).commit())
                            picking.remove(key)
                        }
                        "complete" -> if (id != null && key !in picking) {
                            complete(context.chains, prefs.getString(key, null), id, parameters[dateKey].orEmpty())
                        }
                    }
                }.onFailure {
                    failed.add(key)
                    Log.w("Cadence", "Widget action failed")
                }
            }
            refreshWidgets(context)
        }
    }
}
