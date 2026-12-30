package com.cadencespike

import android.app.AlertDialog
import com.facebook.react.BaseReactPackage
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider
import com.facebook.react.bridge.*
import kotlinx.coroutines.*
import java.time.LocalDate
import java.util.UUID
import java.util.concurrent.atomic.AtomicReference

class DayPackage : BaseReactPackage() {
    override fun getModule(name: String, reactContext: ReactApplicationContext) =
        if (name == "CadenceDay") DayModule(reactContext) else null

    override fun getReactModuleInfoProvider() = ReactModuleInfoProvider {
        mapOf("CadenceDay" to ReactModuleInfo(
            "CadenceDay", DayModule::class.java.name, false, false, false, false
        ))
    }
}

class DayModule(private val context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    override fun getName() = "CadenceDay"

    override fun invalidate() {
        scope.cancel()
        super.invalidate()
    }

    private val preferences by lazy {
        context.getSharedPreferences("appearance", android.content.Context.MODE_PRIVATE)
    }

    @ReactMethod
    fun loadPreferences(result: Promise) {
        scope.launch {
            try {
                result.resolve(Arguments.createMap().apply {
                    putString("theme", preferences.getString("theme", "system"))
                    putString("accent", preferences.getString("accent", "pine"))
                    putMap("accents", Arguments.createMap().apply {
                        for ((key, value) in preferences.all) {
                            if (key.startsWith("accent:") && value is String) {
                                putString(key.removePrefix("accent:"), value)
                            }
                        }
                    })
                    putString("focusChainId", preferences.getString("focusChainId", null))
                })
            } catch (error: Exception) {
                result.reject("PREFERENCES", error)
            }
        }
    }

    @ReactMethod
    fun savePreferences(theme: String, accent: String, focus: String?, accents: ReadableMap, result: Promise) {
        scope.launch {
            try {
                val editor = preferences.edit().putString("theme", theme)
                    .putString("accent", accent).putString("focusChainId", focus)
                for ((id, value) in accents.toHashMap()) {
                    if (value is String) editor.putString("accent:$id", value)
                }
                check(editor.commit())
                refreshWidgets(context)
                result.resolve(null)
            } catch (error: Exception) {
                result.reject("PREFERENCES", error)
            }
        }
    }

    // Reconcile after launcher/process restarts and local date changes, even without a write.
    private var lastWidgetDay: java.time.LocalDate? = null

    private fun data.Goal.toMap() = Arguments.createMap().apply {
        putString("unit", unit)
        putString("target", target)
    }

    private fun periods(items: List<data.Period>) = Arguments.createArray().apply {
        for (period in items) pushMap(Arguments.createMap().apply {
            putString("start", period.start.toString())
            putString("end", period.end.toString())
            putInt("length", period.length)
        })
    }

    @ReactMethod fun history(id: String, month: String, result: Promise) = command(result, false) {
        val history = context.chains.history(id, month)
        Arguments.createMap().apply {
            putArray("periods", periods(history.periods))
            putArray("days", Arguments.createArray().apply {
                for (day in history.days) pushMap(Arguments.createMap().apply {
                    putString("date", day.date.toString())
                    putBoolean("completed", day.completed)
                    putMap("goal", day.entry.goal.toMap())
                    putString("amount", day.entry.amount)
                    putString("note", day.entry.note)
                })
            })
        }
    }

    private val pending = AtomicReference<Pair<String, data.Correction>?>(null)

    private fun summary(stats: data.Runs) = Arguments.createMap().apply {
        putInt("current", stats.current)
        putInt("longest", stats.longest)
        putArray("periods", periods(stats.periods))
    }

    @ReactMethod fun preview(id: String, date: String, result: Promise) = command(result, false) {
        val change = context.chains.preview(id, LocalDate.parse(date))
        val token = UUID.randomUUID().toString()
        pending.set(token to change)
        Arguments.createMap().apply {
            putString("token", token)
            putString("date", date)
            putBoolean("completed", change.completed)
            putMap("before", summary(change.before))
            putMap("after", summary(change.after))
        }
    }

    @ReactMethod fun confirm(token: String, result: Promise) = command(result, true) {
        val item = checkNotNull(pending.get())
        check(item.first == token && pending.compareAndSet(item, null))
        context.chains.confirm(item.second)
        null
    }

    @ReactMethod fun read(result: Promise) = command(result, false) {
        val snapshot = context.chains.read()
        if (snapshot.today != lastWidgetDay) {
            lastWidgetDay = snapshot.today
            scope.launch { refreshWidgets(context) }
        }
        Arguments.createMap().apply {
            putString("today", snapshot.today.toString())
            putArray("archived", Arguments.createArray().apply {
                for (item in snapshot.archived) pushMap(Arguments.createMap().apply {
                    putString("id", item.id)
                    putString("name", item.name)
                    putInt("total", item.total)
                    putString("last", item.last)
                })
            })
            putArray("chains", Arguments.createArray().apply {
                for (chain in snapshot.chains) pushMap(Arguments.createMap().apply {
                    putString("id", chain.id)
                    putString("name", chain.name)
                    putMap("goal", chain.entry.goal.toMap())
                    putMap("nextGoal", chain.nextGoal?.toMap())
                    putString("amount", chain.entry.amount)
                    putString("note", chain.entry.note)
                    putInt("current", chain.current)
                    putInt("longest", chain.longest)
                    putString("start", chain.start.toString())
                    putArray("periods", periods(chain.periods))
                    putArray("days", Arguments.createArray().apply {
                        for (offset in 6L downTo 0L) {
                            val date = snapshot.today.minusDays(offset)
                            pushMap(Arguments.createMap().apply {
                                putString("date", date.toString())
                                putBoolean("tracked", date >= chain.start)
                                putBoolean("completed", date in chain.recent)
                            })
                        }
                    })
                })
            })
        }
    }

    @ReactMethod fun create(name: String, unit: String?, target: String?, result: Promise) = command(result, true) {
        context.chains.create(name, unit, target)
    }

    @ReactMethod fun saveEntry(id: String, date: String, amount: String?, note: String?, result: Promise) =
        command(result, true) {
            context.chains.saveEntry(id, date, amount, note)
            null
        }

    @ReactMethod fun schedule(id: String, date: String, unit: String?, target: String?, result: Promise) =
        command(result, true) {
            context.chains.schedule(id, unit, target, date)
            null
        }

    @ReactMethod fun rename(id: String, name: String, result: Promise) = command(result, true) {
        context.chains.rename(id, name)
        null
    }

    private fun clearSelections(id: String, deleted: Boolean) {
        val editor = preferences.edit()
        if (preferences.getString("focusChainId", null) == id) editor.remove("focusChainId")
        if (deleted) editor.remove("accent:$id")
        editor.apply()
        context.clearWidgetBindings(id)
    }

    @ReactMethod fun setArchived(id: String, archived: Boolean, result: Promise) =
        command(result, true) {
            context.chains.setArchived(id, archived)
            if (archived) clearSelections(id, deleted = false)
            null
        }

    @ReactMethod fun confirmDeletion(id: String, name: String, result: Promise) {
        context.runOnUiQueueThread {
            val activity = context.currentActivity
            if (activity == null || activity.isFinishing || activity.isDestroyed) {
                result.reject("NO_ACTIVITY", "Cannot show confirmation")
                return@runOnUiQueueThread
            }
            val dialog = AlertDialog.Builder(activity)
                .setTitle("Zinciri sil")
                .setMessage("“$name” ve tüm geçmişi silinsin mi? Bu işlem geri alınamaz.")
                .setNegativeButton("Vazgeç") { _, _ -> result.resolve(false) }
                .setOnCancelListener { result.resolve(false) }
                .setPositiveButton("Sil") { _, _ ->
                    command(result, true) {
                        context.chains.deleteConfirmed(id, name)
                        clearSelections(id, deleted = true)
                        true
                    }
                }.show()
            dialog.getButton(AlertDialog.BUTTON_POSITIVE).setAllCaps(false)
            dialog.getButton(AlertDialog.BUTTON_NEGATIVE).apply {
                setAllCaps(false)
                requestFocusFromTouch()
            }
        }
    }

    @ReactMethod fun mark(id: String, date: String, completed: Boolean, result: Promise) =
        command(result, true) {
            context.chains.mark(id, date, completed)
            null
        }

    private fun command(result: Promise, write: Boolean, action: () -> Any?) {
        scope.launch {
            try {
                result.resolve(action())
            } catch (error: Exception) {
                result.reject("STORAGE", error)
                return@launch
            }
            if (write) refreshWidgets(context)
        }
    }
}

val android.content.Context.chains get() = (applicationContext as MainApplication).chains
