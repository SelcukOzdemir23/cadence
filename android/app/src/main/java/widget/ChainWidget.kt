package widget

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.*
import androidx.glance.action.actionParametersOf
import androidx.glance.action.clickable
import androidx.glance.appwidget.action.actionRunCallback
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.lazy.LazyColumn
import androidx.glance.layout.*
import androidx.glance.semantics.contentDescription
import androidx.glance.semantics.semantics
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import androidx.glance.color.ColorProvider
import com.cadencespike.MainActivity
import com.cadencespike.bindings
import com.cadencespike.chains
import com.cadencespike.key
import data.Chain
import data.Snapshot
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.time.LocalDate

internal data class Display(val data: Snapshot, val selected: Chain?, val error: Boolean, val accent: String?)

internal suspend fun load(context: Context, id: GlanceId) = withContext(Dispatchers.IO) {
    runCatching {
        val data = context.chains.read()
        val key = context.key(id)
        val selected = context.bindings().getString(key, null)
        val prefs = context.getSharedPreferences("appearance", Context.MODE_PRIVATE)
        val accent = prefs.getString("accent:$selected", prefs.getString("accent", "pine"))
        Display(data, data.chains.find { it.id == selected && key !in picking }, key in failed, accent)
    }.getOrNull()
}

private val paper = Color(0xFFFCFCF7)
private val ink = Color(0xFF182722)
private val surface = ColorProvider(paper, ink)
private val foreground = ColorProvider(ink, paper)

private fun open(context: Context, id: String? = null) = actionStartActivity(
    Intent(context, MainActivity::class.java).apply {
        action = if (id == null) Intent.ACTION_MAIN else Intent.ACTION_VIEW
        if (id != null) data = Uri.parse("cadence://chain/$id")
    }
)

private fun action(name: String, id: String = "", day: String = "") =
    actionRunCallback<Complete>(actionParametersOf(operation to name, chainKey to id, dateKey to day))

@Composable
private fun label(text: String, color: ColorProvider, size: Int = 16) {
    Text(text, style = TextStyle(color = color, fontSize = size.sp, fontWeight = FontWeight.Medium), maxLines = 1)
}

private val target = GlanceModifier.fillMaxWidth().height(48.dp)

@Composable
internal fun ChainWidget(state: Display?) {
    val context = LocalContext.current
    val chain = state?.selected
    val accent = when (state?.accent) {
        "clay" -> ColorProvider(Color(0xFF93431E), Color(0xFFFFBE97))
        "iris" -> ColorProvider(Color(0xFF4E548D), Color(0xFFC7C6FF))
        else -> ColorProvider(Color(0xFF006A56), Color(0xFF87E4C1))
    }
    val height = LocalSize.current.height
    val tall = height >= 260.dp
    val short = height < 164.dp
    val padding = when {
        tall -> 16.dp
        height >= 120.dp -> 10.dp
        else -> 4.dp
    }
    Column(GlanceModifier.fillMaxSize().background(surface).cornerRadius(20.dp)
        .padding(horizontal = 12.dp, vertical = padding), verticalAlignment = Alignment.CenterVertically) {
        when {
            state == null -> Box(target.clickable(action("retry")), contentAlignment = Alignment.Center) {
                label("Tekrar dene", accent)
            }
            state.data.chains.isEmpty() -> Box(target.clickable(open(context)), contentAlignment = Alignment.Center) {
                label("Zincir oluştur", accent)
            }
            chain == null -> {
                label(if (state.error) "Tekrar dene" else "Zincir seç", foreground, 18)
                LazyColumn(GlanceModifier.fillMaxWidth().defaultWeight()) {
                    state.data.chains.forEach { choice ->
                        item {
                            Box(target.clickable(action("bind", choice.id)), contentAlignment = Alignment.CenterStart) {
                                Text(choice.name, style = TextStyle(color = accent, fontSize = 16.sp), maxLines = 2)
                            }
                        }
                    }
                }
            }
            else -> {
                val today = state.data.today
                val done = today in chain.recent
                val count = "${chain.current} gün"
                if (!short) {
                    Box(target.clickable(open(context, chain.id)), contentAlignment = Alignment.CenterStart) {
                        label(chain.name, foreground, if (tall) 22 else 18)
                    }
                }
                Row(target, verticalAlignment = Alignment.CenterVertically) {
                    if (short) {
                        Column(GlanceModifier.defaultWeight().height(48.dp).clickable(open(context, chain.id))) {
                            label(chain.name, foreground)
                            label(count, accent, 14)
                        }
                    } else {
                        Box(GlanceModifier.defaultWeight()) {
                            label(count, accent, if (tall && count.length < 8) 32 else 20)
                        }
                    }
                    Box(GlanceModifier.height(48.dp).width(68.dp).clickable(action("choose")),
                        contentAlignment = Alignment.CenterEnd) { label("Değiştir", foreground, 14) }
                }
                if (height >= 210.dp) {
                    Column(GlanceModifier.defaultWeight().fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        Week(chain, today, accent, tall)
                        val amount = chain.entry.amount
                        if (amount != null && (height >= 290.dp || (!tall && height >= 244.dp))) {
                            label(amount.replace('.', ',') + " " + chain.entry.goal.unit.orEmpty(), foreground)
                        }
                    }
                }
                val tap = if (done) open(context, chain.id) else action("complete", chain.id, today.toString())
                Box(target.background(if (done) surface else accent).cornerRadius(14.dp).clickable(tap),
                    contentAlignment = Alignment.Center) {
                    label(when {
                        state.error -> "Tekrar dene"
                        done -> "Tamamlandı"
                        else -> "Tamamla"
                    }, if (done) accent else surface)
                }
            }
        }
    }
}

@Composable
private fun Week(chain: Chain, today: LocalDate, accent: ColorProvider, tall: Boolean) {
    if (tall) {
        Row(GlanceModifier.fillMaxWidth()) {
            for (offset in 6L downTo 0L) {
                Box(GlanceModifier.defaultWeight(), contentAlignment = Alignment.Center) {
                    label(today.minusDays(offset).dayOfMonth.toString(), foreground, 14)
                }
            }
        }
    }
    Row(GlanceModifier.fillMaxWidth().height(44.dp), verticalAlignment = Alignment.CenterVertically) {
        for (offset in 6L downTo 0L) {
            val date = today.minusDays(offset)
            val done = date in chain.recent
            val mark = when {
                date < chain.start -> "·"
                done -> "✓"
                date == today -> "○"
                else -> "–"
            }
            val status = when {
                done -> "Tamamlandı"
                date < chain.start -> "Takip başlamadı"
                date == today -> "Açık"
                else -> "Kaçırıldı"
            }
            Box(GlanceModifier.defaultWeight().semantics { contentDescription = "$date, $status" }.height(28.dp).background(if (done) accent else surface)
                .cornerRadius(12.dp), contentAlignment = Alignment.Center) {
                label(mark, if (done) surface else foreground)
            }
        }
    }
}
