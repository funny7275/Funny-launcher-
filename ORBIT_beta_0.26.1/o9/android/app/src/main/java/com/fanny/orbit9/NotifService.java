package com.fanny.orbit9;

import android.app.ActivityOptions;
import android.app.Notification;
import android.app.PendingIntent;
import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.UserManager;
import android.provider.Settings;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * 通知へのアクセス（SIGNAL・PEEK・数）。ユーザーが Android の設定で許可した時だけ Android がこれを動かす。
 * 中身は端末の中で HTML に渡すだけで、外へは送らない。
 */
public class NotifService extends NotificationListenerService {
    static NotifService on;
    final Handler h = new Handler(Looper.getMainLooper());
    final Runnable tell = () -> { MainActivity m = MainActivity.live; if (m != null) m.emit("notif", null); ShadeService sh = ShadeService.on; if (sh != null) sh.tell(); };

    @Override public void onListenerConnected() { on = this; poke(); MainActivity m = MainActivity.live; if (m != null) m.emit("perm", null); }
    @Override public void onListenerDisconnected() { if (on == this) on = null; poke(); }
    @Override public void onNotificationPosted(StatusBarNotification sbn) { poke(); }
    @Override public void onNotificationRemoved(StatusBarNotification sbn) { poke(); }
    @Override public void onDestroy() { if (on == this) on = null; super.onDestroy(); }

    /** 続けて来た時は 0.3 秒まとめて1回だけ知らせる */
    void poke() { h.removeCallbacks(tell); h.postDelayed(tell, 300); }

    static boolean granted(Context c) {
        String s = Settings.Secure.getString(c.getContentResolver(), "enabled_notification_listeners");
        return s != null && s.contains(new ComponentName(c, NotifService.class).flattenToString());
    }

    static String list(Context c) {
        JSONArray out = new JSONArray();
        NotifService n = on;
        if (n == null) return out.toString();
        try {
            StatusBarNotification[] A = n.getActiveNotifications();
            if (A == null) return out.toString();
            PackageManager pm = c.getPackageManager();
            UserManager um = (UserManager) c.getSystemService(Context.USER_SERVICE);
            for (StatusBarNotification s : A) {
                Notification no = s.getNotification();
                if (no == null || s.getPackageName().equals(c.getPackageName())) continue;
                if ((no.flags & Notification.FLAG_GROUP_SUMMARY) != 0) continue;
                Bundle x = no.extras;
                CharSequence title = x.getCharSequence(Notification.EXTRA_TITLE);
                CharSequence text = x.getCharSequence(Notification.EXTRA_BIG_TEXT);
                if (text == null) text = x.getCharSequence(Notification.EXTRA_TEXT);
                if (title == null && text == null) continue;
                JSONObject o = new JSONObject();
                o.put("key", s.getKey());
                o.put("pkg", s.getPackageName());
                o.put("user", um.getSerialNumberForUser(s.getUser()));
                String app;
                try { app = String.valueOf(pm.getApplicationLabel(pm.getApplicationInfo(s.getPackageName(), 0))); } catch (Exception e) { app = s.getPackageName(); }
                o.put("app", app);
                o.put("title", title == null ? "" : title.toString());
                o.put("text", text == null ? "" : text.toString());
                o.put("t", s.getPostTime());
                o.put("ongoing", s.isOngoing());
                o.put("clear", s.isClearable());
                o.put("cat", no.category == null ? "" : no.category);
                o.put("open", no.contentIntent != null);
                out.put(o);
            }
        } catch (Exception ignored) { }
        return out.toString();
    }

    static void clearAll() { NotifService n = on; if (n != null) try { n.cancelAllNotifications(); } catch (Exception ignored) { } }

    static boolean dismiss(String key) {
        NotifService n = on;
        if (n == null || key == null) return false;
        try { n.cancelNotification(key); return true; } catch (Exception e) { return false; }
    }

    /** 通知を押した時と同じ動き（そのアプリのその場面を開く） */
    static boolean open(String key) {
        NotifService n = on;
        if (n == null || key == null) return false;
        try {
            for (StatusBarNotification s : n.getActiveNotifications(new String[]{key})) {
                PendingIntent pi = s.getNotification().contentIntent;
                if (pi == null) return false;
                if (Build.VERSION.SDK_INT >= 34) {
                    ActivityOptions o = ActivityOptions.makeBasic();
                    o.setPendingIntentBackgroundActivityStartMode(ActivityOptions.MODE_BACKGROUND_ACTIVITY_START_ALLOWED);
                    pi.send(n, 0, null, null, null, null, o.toBundle());
                } else pi.send();
                if ((s.getNotification().flags & Notification.FLAG_AUTO_CANCEL) != 0) n.cancelNotification(key);
                return true;
            }
        } catch (Exception ignored) { }
        return false;
    }
}
