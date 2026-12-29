package com.cadencespike

import com.facebook.react.BaseReactPackage
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider
import com.facebook.react.bridge.*
import kotlinx.coroutines.*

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
        context.getSharedPreferences("sampleAppearance", android.content.Context.MODE_PRIVATE)
    }

    @ReactMethod
    fun loadPreferences(result: Promise) {
        scope.launch {
            try {
                result.resolve(Arguments.createMap().apply {
                    putString("theme", preferences.getString("theme", "system"))
                    putString("accent", preferences.getString("accent", "pine"))
                    putString("focusChainId", preferences.getString("focusChainId", null))
                })
            } catch (error: Exception) {
                result.reject("PREFERENCES", error)
            }
        }
    }

    @ReactMethod
    fun savePreferences(theme: String, accent: String, focus: String?, result: Promise) {
        scope.launch {
            try {
                check(preferences.edit().putString("theme", theme)
                    .putString("accent", accent).putString("focusChainId", focus).commit())
                result.resolve(null)
            } catch (error: Exception) {
                result.reject("PREFERENCES", error)
            }
        }
    }

    @ReactMethod fun read(result: Promise) = runCommand(null, result)
    @ReactMethod fun complete(date: String, result: Promise) = runCommand(date, result)

    private fun runCommand(date: String?, result: Promise) {
        scope.launch {
            val week = try {
                context.days.recent(context.days.today(date))
            } catch (error: Exception) {
                result.reject("STORAGE", error)
                return@launch
            }
            result.resolve(Arguments.createArray().apply {
                for (day in week) pushMap(Arguments.createMap().apply {
                    putString("date", day.date)
                    putBoolean("completed", day.completed)
                })
            })
            if (date != null) refreshWidgets(context)
        }
    }
}
