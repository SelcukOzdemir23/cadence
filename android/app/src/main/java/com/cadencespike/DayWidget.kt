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
import androidx.glance.text.Text
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

// Glance may reuse a running composition on updateAll.
private val revisions = MutableStateFlow(0L)
private val dateKey = ActionParameters.Key<String>("displayedDay")

class DayReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget = DayWidget()
}

class DayWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val states = revisions.map {
            withContext(Dispatchers.IO) { runCatching { context.days.today() }.getOrNull() }
        }
        val initial = withContext(Dispatchers.IO) { runCatching { context.days.today() }.getOrNull() }
        provideContent {
            val day = states.collectAsState(initial).value
            Column(GlanceModifier.padding(8.dp)) {
                Text("Kitap oku · Örnek")
                Text(day?.date ?: "Kayıt okunamadı")
                if (day?.completed == true) {
                    Text("Tamamlandı")
                } else {
                    Button(
                        text = if (day == null) "Tekrar oku" else "Tamamla",
                        onClick = actionRunCallback<CompleteDay>(
                            actionParametersOf(dateKey to (day?.date ?: ""))
                        )
                    )
                }
            }
        }
    }
}

class CompleteDay : ActionCallback {
    override suspend fun onAction(context: Context, glanceId: GlanceId, parameters: ActionParameters) {
        if (glanceId !in GlanceAppWidgetManager(context).getGlanceIds(DayWidget::class.java)) return
        withContext(Dispatchers.IO) {
            runCatching { context.days.today(parameters[dateKey]) }
                .onFailure { Log.w("Cadence", "Widget save failed") }
        }
        refreshWidgets(context)
    }
}

suspend fun refreshWidgets(context: Context) {
    revisions.update { it + 1 }
    runCatching { DayWidget().updateAll(context) }
        .onFailure { Log.w("Cadence", "Widget refresh failed") }
}
