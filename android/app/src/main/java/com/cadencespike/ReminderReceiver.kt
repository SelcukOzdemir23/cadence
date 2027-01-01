package com.cadencespike

import android.app.*
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.util.Log
import androidx.core.app.NotificationCompat
import data.Reminder
import data.claimReminder
import data.reminders
import data.setReminder
import java.time.ZonedDateTime
import kotlinx.coroutines.*

class ReminderReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val pending = goAsync()
        CoroutineScope(Dispatchers.IO).launch {
            try { Reminders.refresh(context) } finally { pending.finish() }
        }
    }
}

internal object Reminders {
    private const val CHANNEL = "daily"
    private const val NOTICE = 1601
    private const val FLAGS = PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT

    fun allowed(context: Context): Boolean {
        val manager = context.getSystemService(NotificationManager::class.java)
        return manager.areNotificationsEnabled() && (Build.VERSION.SDK_INT < 26 ||
            manager.getNotificationChannel(CHANNEL)?.importance != NotificationManager.IMPORTANCE_NONE)
    }

    @Synchronized fun configure(context: Context, id: String, time: String?) {
        if (time != null) check(allowed(context))
        context.chains.setReminder(id, time, ZonedDateTime.now())
        context.getSystemService(NotificationManager::class.java).cancel(id, NOTICE)
        reconcile(context)
    }

    @Synchronized fun refresh(context: Context) {
        runCatching { reconcile(context) }.onFailure { Log.w("Cadence", "Reminder refresh failed") }
    }

    private fun reconcile(context: Context) {
        val now = ZonedDateTime.now()
        val today = now.toLocalDate()
        val rules = context.chains.reminders(today)
        val manager = context.getSystemService(NotificationManager::class.java)
        val visible = rules.filter { !it.completed && it.lastSent == today }.map { it.id }.toSet()
        manager.activeNotifications.filter { it.id == NOTICE && it.tag !in visible }
            .forEach { manager.cancel(it.tag, NOTICE) }

        val alarms = context.getSystemService(AlarmManager::class.java)
        val wake = PendingIntent.getBroadcast(context, 0, Intent(context, ReminderReceiver::class.java), FLAGS)
        if (rules.isEmpty() || !allowed(context)) {
            alarms.cancel(wake)
            return
        }
        if (Build.VERSION.SDK_INT >= 26 && manager.getNotificationChannel(CHANNEL) == null) {
            manager.createNotificationChannel(NotificationChannel(CHANNEL, "Günlük hatırlatmalar",
                NotificationManager.IMPORTANCE_DEFAULT))
        }

        val due = rules.filter { it.next(now) <= now }
        val next = rules.minOf { rule ->
            val candidate = rule.next(now)
            if (candidate > now) candidate else today.plusDays(1).atTime(rule.time).atZone(now.zone)
        }
        alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next.toInstant().toEpochMilli(), wake)
        for (rule in due) {
            if (context.chains.claimReminder(rule, now)) post(context, manager, rule, now)
        }
    }

    private fun post(context: Context, manager: NotificationManager, rule: Reminder, now: ZonedDateTime) {
        val open = Intent(context, MainActivity::class.java).apply {
            action = Intent.ACTION_VIEW
            data = Uri.parse("cadence://chain/${rule.id}")
        }
        val midnight = now.toLocalDate().plusDays(1).atStartOfDay(now.zone)
        val notification = NotificationCompat.Builder(context, CHANNEL)
            .setSmallIcon(R.drawable.reminder)
            .setContentTitle(rule.name)
            .setContentText("Bugünkü kaydını aç")
            .setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
            .setTimeoutAfter(midnight.toInstant().toEpochMilli() - now.toInstant().toEpochMilli())
            .setContentIntent(PendingIntent.getActivity(context, 0, open, FLAGS))
            .setAutoCancel(true).build()
        manager.notify(rule.id, NOTICE, notification)
    }
}
