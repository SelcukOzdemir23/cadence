package com.cadencespike

import android.content.Context
import android.util.Log
import androidx.compose.runtime.collectAsState
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.update
import androidx.compose.ui.unit.dp
import androidx.glance.*
import androidx.glance.action.ActionParameters
import androidx.glance.action.actionParametersOf
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.action.ActionCallback
import androidx.glance.appwidget.action.actionRunCallback
import androidx.glance.appwidget.provideContent
import androidx.glance.appwidget.updateAll
import androidx.glance.layout.Column
import androidx.glance.layout.padding
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.Box
import androidx.glance.layout.Alignment
import androidx.glance.text.Text
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

// Glance may reuse a running composition on updateAll.
private val revisions = MutableStateFlow(0L)
private val dateKey = ActionParameters.Key<String>("displayedDay")
private val chainKey = ActionParameters.Key<String>("chain")
private val selectKey = ActionParameters.Key<Boolean>("select")
private fun Context.bindings() = getSharedPreferences("widgetBindings", Context.MODE_PRIVATE)

fun Context.clearWidgetBindings(id: String) {
    val bindings = bindings()
    val editor = bindings.edit()
    bindings.all.filterValues { it == id }.keys.forEach { editor.remove(it) }
    editor.apply()
}
private fun Context.key(id: GlanceId) = GlanceAppWidgetManager(this).getAppWidgetId(id).toString()

class DayReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget = DayWidget()
}

private data class Display(val day: String, val selected: data.Chain?, val next: data.Chain?)

private suspend fun load(context: Context, id: GlanceId) = withContext(Dispatchers.IO) {
    runCatching {
        val snapshot = context.chains.read()
        val selected = context.bindings().getString(context.key(id), null)
        val index = snapshot.chains.indexOfFirst { it.id == selected }
        val next = snapshot.chains.getOrNull(index + 1) ?: snapshot.chains.firstOrNull()
        Display(snapshot.today.toString(), snapshot.chains.getOrNull(index), next)
    }.getOrNull()
}

class DayWidget : GlanceAppWidget() {
    override suspend fun onDelete(context: Context, glanceId: GlanceId) {
        context.bindings().edit().remove(context.key(glanceId)).apply()
    }

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val states = revisions.map { load(context, id) }
        val initial = load(context, id)
        provideContent {
            val state = states.collectAsState(initial).value
            val chain = state?.selected
            val next = state?.next
            Column(GlanceModifier.fillMaxSize().background(GlanceTheme.colors.surface).padding(12.dp)) {
                if (chain != null) {
                    Text("${chain.name} · ${chain.current} gün", maxLines = 1)
                    Box(GlanceModifier.fillMaxWidth().height(52.dp), contentAlignment = Alignment.CenterStart) {
                        if (java.time.LocalDate.parse(state.day) in chain.recent) {
                            Text("Tamamlandı")
                        } else {
                            Button("Tamamla", actionRunCallback<CompleteDay>(
                                actionParametersOf(chainKey to chain.id, dateKey to state.day)),
                                modifier = GlanceModifier.fillMaxWidth().height(48.dp))
                        }
                    }
                } else {
                    Text(when {
                        state == null -> "Kayıt okunamadı"
                        next == null -> "Cadence’te zincir oluştur"
                        else -> "Zincir seç"
                    })
                }
                if (next != null && next.id != chain?.id) {
                    Button("Seç · ${next.name}", actionRunCallback<CompleteDay>(
                        actionParametersOf(chainKey to next.id, selectKey to true)),
                        modifier = GlanceModifier.fillMaxWidth().height(48.dp))
                }
            }
        }
    }
}

class CompleteDay : ActionCallback {
    override suspend fun onAction(context: Context, glanceId: GlanceId, parameters: ActionParameters) {
        if (glanceId !in GlanceAppWidgetManager(context).getGlanceIds(DayWidget::class.java)) return
        val id = parameters[chainKey] ?: return
        withContext(Dispatchers.IO) {
            runCatching {
                val key = context.key(glanceId)
                if (parameters[selectKey] == true) {
                    if (context.chains.read().chains.any { it.id == id }) {
                        context.bindings().edit().putString(key, id).apply()
                    }
                } else if (context.bindings().getString(key, null) == id) {
                    context.chains.mark(id, parameters[dateKey].orEmpty(), true)
                }
            }.onFailure { Log.w("Cadence", "Widget action failed") }
        }
        refreshWidgets(context)
    }
}

suspend fun refreshWidgets(context: Context) {
    runCatching {
        revisions.update { it + 1 }
        DayWidget().updateAll(context)
    }.onFailure { Log.w("Cadence", "Widget refresh failed") }
}
