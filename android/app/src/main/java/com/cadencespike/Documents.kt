package com.cadencespike

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.util.MalformedJsonException
import java.io.IOException
import java.nio.charset.CharacterCodingException
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.BaseActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import data.Preview
import data.UnsupportedBackup
import data.export
import data.replace
import data.stage
import java.io.InputStreamReader
import java.time.LocalDate
import java.util.UUID
import java.util.concurrent.atomic.AtomicReference
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch

private const val CREATE = 6231
private const val OPEN = 6232

class Documents(private val context: ReactApplicationContext, private val scope: CoroutineScope) :
    BaseActivityEventListener() {
    private var waiting: Promise? = null
    private val pending = AtomicReference<Pair<String, Preview>?>(null)

    init { context.addActivityEventListener(this) }

    fun close() {
        context.removeActivityEventListener(this)
        discard()
    }

    fun discard() {
        pending.getAndSet(null)?.second?.close()
    }

    fun choose(export: Boolean, result: Promise) {
        context.runOnUiQueueThread {
            if (waiting != null) {
                result.reject("FILE", "Busy")
                return@runOnUiQueueThread
            }
            val intent = Intent(if (export) Intent.ACTION_CREATE_DOCUMENT else Intent.ACTION_OPEN_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE).setType("application/json")
            if (export) intent.putExtra(Intent.EXTRA_TITLE, "Cadence-${LocalDate.now()}.json")
            else discard()
            waiting = result
            try {
                checkNotNull(context.currentActivity).startActivityForResult(intent, if (export) CREATE else OPEN)
            } catch (_: Exception) {
                waiting = null
                result.reject("FILE", "Picker unavailable")
            }
        }
    }

    override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
        if (requestCode != OPEN && requestCode != CREATE) return
        val result = waiting ?: return
        waiting = null
        if (resultCode != Activity.RESULT_OK) {
            result.resolve(null)
            return
        }
        scope.launch {
            try {
                val uri = checkNotNull(data?.data)
                require(uri.scheme == "content")
                if (requestCode == CREATE) {
                    checkNotNull(context.contentResolver.openOutputStream(uri, "wt")).bufferedWriter().use {
                        context.chains.export(it)
                    }
                    result.resolve(true)
                } else {
                    preview(uri, result)
                }
            } catch (_: MalformedJsonException) {
                result.reject("INVALID", "Invalid document")
            } catch (_: CharacterCodingException) {
                result.reject("INVALID", "Invalid encoding")
            } catch (_: IOException) {
                result.reject("FILE", "Document unavailable")
            } catch (_: SecurityException) {
                result.reject("FILE", "Access denied")
            } catch (_: UnsupportedBackup) {
                result.reject("VERSION", "Unsupported version")
            } catch (_: Exception) {
                result.reject(if (requestCode == OPEN) "INVALID" else "FILE", "Document unavailable")
            }
        }
    }

    private fun preview(uri: Uri, result: Promise) {
        val stream = checkNotNull(context.contentResolver.openInputStream(uri))
        val copy = InputStreamReader(stream, Charsets.UTF_8.newDecoder()).buffered().use { stage(context, it) }
        val token = UUID.randomUUID().toString()
        pending.getAndSet(token to copy)?.second?.close()
        result.resolve(Arguments.createMap().apply {
            putString("token", token)
            putString("date", copy.exportedAt.take(10))
            putInt("chains", copy.chains)
            putInt("records", copy.records)
        })
    }

    fun restore(token: String, result: Promise) {
        scope.launch {
            try {
                val item = checkNotNull(pending.get())
                check(item.first == token && pending.compareAndSet(item, null))
                item.second.use { context.chains.replace(it) }
            } catch (_: Exception) {
                result.reject("RESTORE", "Replacement failed")
                return@launch
            }
            runCatching {
                val active = context.chains.read().chains.map { it.id }.toSet()
                val bindings = context.bindings()
                val editor = bindings.edit()
                bindings.all.filterValues { it !in active }.keys.forEach { editor.remove(it) }
                editor.apply()
            }
            refreshWidgets(context)
            result.resolve(null)
        }
    }
}
