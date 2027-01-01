package com.cadencespike

import android.content.Context
import android.content.Intent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.util.Log
import androidx.compose.runtime.collectAsState
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.update
import androidx.glance.GlanceId
import androidx.glance.appwidget.SizeMode
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.provideContent
import androidx.glance.appwidget.updateAll

// Glance may reuse a running composition on updateAll.
private val revisions = MutableStateFlow(0L)
internal fun Context.bindings() = getSharedPreferences("widgetBindings", Context.MODE_PRIVATE)

fun Context.clearWidgetBindings(id: String) {
    val bindings = bindings()
    val editor = bindings.edit()
    bindings.all.filterValues { it == id }.keys.forEach { editor.remove(it) }
    editor.apply()
}
internal fun Context.key(id: GlanceId) = GlanceAppWidgetManager(this).getAppWidgetId(id).toString()

class DayReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget = DayWidget()

    override fun onReceive(context: Context, intent: Intent) {
        when (intent.action) {
            Intent.ACTION_DATE_CHANGED, Intent.ACTION_TIMEZONE_CHANGED, Intent.ACTION_TIME_CHANGED -> {
                val manager = AppWidgetManager.getInstance(context)
                onUpdate(context, manager, manager.getAppWidgetIds(ComponentName(context, DayReceiver::class.java)))
            }
            else -> super.onReceive(context, intent)
        }
    }
}

class DayWidget : GlanceAppWidget() {
    override val sizeMode = SizeMode.Exact

    override suspend fun onDelete(context: Context, glanceId: GlanceId) {
        context.bindings().edit().remove(context.key(glanceId)).apply()
        widget.forget(context.key(glanceId))
    }

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val states = revisions.map { widget.load(context, id) }
        val initial = widget.load(context, id)
        provideContent {
            widget.ChainWidget(states.collectAsState(initial).value)
        }
    }
}

suspend fun refreshWidgets(context: Context) {
    Reminders.refresh(context)
    runCatching {
        revisions.update { it + 1 }
        DayWidget().updateAll(context)
    }.onFailure { Log.w("Cadence", "Widget refresh failed") }
}
