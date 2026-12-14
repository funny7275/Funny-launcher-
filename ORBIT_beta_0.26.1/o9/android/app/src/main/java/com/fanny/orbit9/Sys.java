package com.fanny.orbit9;

import android.accessibilityservice.AccessibilityService;
import android.app.AlarmManager;
import android.app.NotificationManager;
import android.content.ComponentName;
import android.content.ContentUris;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.session.MediaController;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
import android.net.Uri;
import android.os.BatteryManager;
import android.os.Build;
import android.provider.CalendarContract;
import android.provider.Settings;
import android.text.TextUtils;
import android.webkit.WebResourceResponse;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.InputStream;
import java.util.List;

/** ホーム（MainActivity）と幕（ShadeService）の両方から使う、端末まわりの小さな機能 */
final class Sys {
    static final String ORIGIN = "https://appassets.androidplatform.net";
    static final String PREF = "orbit";

    /** WebView の中の住所への読み込みに、APK の中のファイルで答える */
    static WebResourceResponse asset(Context c, Uri u) {
        String p = u.getPath() == null ? "/" : u.getPath();
        try {
            if (p.equals("/") || p.isEmpty()) p = "/index.html";
            if (p.contains("..")) return null;
            InputStream in = c.getAssets().open("web" + p);
            String mime = p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".css") ? "text/css" : p.endsWith(".png") ? "image/png" : p.endsWith(".svg") ? "image/svg+xml" : p.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
            return new WebResourceResponse(mime, "utf-8", in);
        } catch (Exception e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "not found", new java.util.HashMap<>(), null);
        }
    }

    static String battery(Context c) {
        try {
            Intent b = c.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
            int lv = b.getIntExtra(BatteryManager.EXTRA_LEVEL, -1), sc = b.getIntExtra(BatteryManager.EXTRA_SCALE, 100), st = b.getIntExtra(BatteryManager.EXTRA_STATUS, -1), tp = b.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0);
            JSONObject o = new JSONObject();
            o.put("level", sc > 0 ? lv * 100 / sc : -1);
            o.put("charging", st == BatteryManager.BATTERY_STATUS_CHARGING || st == BatteryManager.BATTERY_STATUS_FULL);
            o.put("temp", tp / 10.0);
            return o.toString();
        } catch (Exception e) { return "{}"; }
    }

    static boolean torch(Context c, boolean on) {
        try {
            android.hardware.camera2.CameraManager cm = (android.hardware.camera2.CameraManager) c.getSystemService(Context.CAMERA_SERVICE);
            for (String id : cm.getCameraIdList()) {
                Boolean f = cm.getCameraCharacteristics(id).get(android.hardware.camera2.CameraCharacteristics.FLASH_INFO_AVAILABLE);
                if (f != null && f) { cm.setTorchMode(id, on); c.getSharedPreferences(PREF, 0).edit().putBoolean("torch", on).apply(); return true; }
            }
        } catch (Exception ignored) { }
        return false;
    }

    /* ---- 明るさ・回転（「システム設定の変更」を許可した時だけ） ---- */
    static boolean canWrite(Context c) { return Settings.System.canWrite(c); }

    static int brightness(Context c) { try { return Settings.System.getInt(c.getContentResolver(), Settings.System.SCREEN_BRIGHTNESS); } catch (Exception e) { return -1; } }

    /** v は 0〜100。端末の明るさの刻み（多くは 0〜255。機種によりもっと大きい）に合わせる */
    static boolean setBrightness(Context c, int v) {
        if (!canWrite(c)) return false;
        try {
            int max = 255;
            try { int id = c.getResources().getIdentifier("config_screenBrightnessSettingMaximum", "integer", "android"); if (id != 0) max = Math.max(255, c.getResources().getInteger(id)); } catch (Exception ignored) { }
            Settings.System.putInt(c.getContentResolver(), Settings.System.SCREEN_BRIGHTNESS_MODE, Settings.System.SCREEN_BRIGHTNESS_MODE_MANUAL);
            Settings.System.putInt(c.getContentResolver(), Settings.System.SCREEN_BRIGHTNESS, Math.max(1, Math.round(max * Math.max(0, Math.min(100, v)) / 100f)));
            return true;
        } catch (Exception e) { return false; }
    }

    static int brightnessPct(Context c) {
        int max = 255;
        try { int id = c.getResources().getIdentifier("config_screenBrightnessSettingMaximum", "integer", "android"); if (id != 0) max = Math.max(255, c.getResources().getInteger(id)); } catch (Exception ignored) { }
        int b = brightness(c);
        return b < 0 ? -1 : Math.min(100, Math.round(b * 100f / max));
    }

    static boolean autoRotate(Context c) { return Settings.System.getInt(c.getContentResolver(), Settings.System.ACCELEROMETER_ROTATION, 0) == 1; }

    static boolean setAutoRotate(Context c, boolean on) {
        if (!canWrite(c)) return false;
        try { Settings.System.putInt(c.getContentResolver(), Settings.System.ACCELEROMETER_ROTATION, on ? 1 : 0); return true; } catch (Exception e) { return false; }
    }

    /* ---- 音 ---- */
    static int volume(Context c) { AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE); int mx = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC); return mx > 0 ? am.getStreamVolume(AudioManager.STREAM_MUSIC) * 100 / mx : 0; }

    static void setVolume(Context c, int v) { try { AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE); int mx = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC); am.setStreamVolume(AudioManager.STREAM_MUSIC, Math.round(mx * Math.max(0, Math.min(100, v)) / 100f), 0); } catch (Exception ignored) { } }

    /** 0=音あり 1=バイブ 2=消音 */
    static int ringer(Context c) { int m = ((AudioManager) c.getSystemService(Context.AUDIO_SERVICE)).getRingerMode(); return m == AudioManager.RINGER_MODE_NORMAL ? 0 : m == AudioManager.RINGER_MODE_VIBRATE ? 1 : 2; }

    static boolean setRinger(Context c, int m) {
        try { ((AudioManager) c.getSystemService(Context.AUDIO_SERVICE)).setRingerMode(m == 0 ? AudioManager.RINGER_MODE_NORMAL : m == 1 ? AudioManager.RINGER_MODE_VIBRATE : AudioManager.RINGER_MODE_SILENT); return true; } catch (Exception e) { return false; }
    }

    /* ---- おやすみ（通知へのアクセスを許可していると切り替えられる） ---- */
    static boolean dnd(Context c) { try { return ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).getCurrentInterruptionFilter() != NotificationManager.INTERRUPTION_FILTER_ALL; } catch (Exception e) { return false; } }

    static boolean setDnd(Context c, boolean on) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm.isNotificationPolicyAccessGranted()) { nm.setInterruptionFilter(on ? NotificationManager.INTERRUPTION_FILTER_PRIORITY : NotificationManager.INTERRUPTION_FILTER_ALL); return true; }
            NotifService n = NotifService.on;
            if (n != null) { n.requestInterruptionFilter(on ? android.service.notification.NotificationListenerService.INTERRUPTION_FILTER_PRIORITY : android.service.notification.NotificationListenerService.INTERRUPTION_FILTER_ALL); return true; }
        } catch (Exception ignored) { }
        return false;
    }

    /* ---- 再生中の曲（通知へのアクセスを許可していると読める・操作できる） ---- */
    /* 一時停止中は「再生中」のセッションが無い。前は先頭（順番が変わる）を返していたので、
       Spotify と別のアプリの間で行ったり来たりしてチカチカした → 最後に再生していたアプリを覚えて、それを選び続ける */
    static volatile String lastPkg = null;
    static MediaController media(Context c) { return media(c, null); }
    static MediaController media(Context c, String want) {
        try {
            if (!NotifService.granted(c)) return null;
            MediaSessionManager m = (MediaSessionManager) c.getSystemService(Context.MEDIA_SESSION_SERVICE);
            List<MediaController> L = m.getActiveSessions(new ComponentName(c, NotifService.class));
            if (L == null || L.isEmpty()) return null;
            if (want != null) for (MediaController mc : L) if (want.equals(mc.getPackageName())) return mc;
            MediaController play = null;
            for (MediaController mc : L) { PlaybackState ps = mc.getPlaybackState(); if (ps != null && ps.getState() == PlaybackState.STATE_PLAYING) { if (play == null || mc.getPackageName().equals(lastPkg)) play = mc; } }
            if (play != null) { lastPkg = play.getPackageName(); return play; }
            if (lastPkg != null) for (MediaController mc : L) if (lastPkg.equals(mc.getPackageName())) return mc;
            MediaController best = null; long bt = Long.MIN_VALUE;
            for (MediaController mc : L) { PlaybackState ps = mc.getPlaybackState(); long t = ps == null ? Long.MIN_VALUE + 1 : ps.getLastPositionUpdateTime(); if (best == null || t > bt) { best = mc; bt = t; } }
            if (best != null) lastPkg = best.getPackageName();
            return best;
        } catch (Exception e) { return null; }
    }

    /* ジャケット絵の見分け札。前は getGenerationId() を入れていたが、アプリが同じ絵を送り直すたびに変わり、
       絵を読み直してチカチカした → 曲名・歌手・大きさと、絵の数か所の色で作る（同じ絵なら同じ札） */
    static String artKey(String pkg, MediaMetadata md, android.graphics.Bitmap b) {
        String ti = md.getString(MediaMetadata.METADATA_KEY_TITLE), ar = md.getString(MediaMetadata.METADATA_KEY_ARTIST), al = md.getString(MediaMetadata.METADATA_KEY_ALBUM);
        int h = (String.valueOf(ti) + "\u0001" + ar + "\u0001" + al).hashCode() * 31 + b.getWidth() * 7 + b.getHeight();
        try {
            if (b.getConfig() != android.graphics.Bitmap.Config.HARDWARE) {
                int w = b.getWidth(), hh = b.getHeight();
                for (int i = 1; i <= 3; i++) for (int j = 1; j <= 3; j++) h = h * 31 + b.getPixel(Math.min(w - 1, w * i / 4), Math.min(hh - 1, hh * j / 4));
            }
        } catch (Exception ignored) { }
        return pkg + "~" + Integer.toHexString(h);
    }

    static String mediaInfo(Context c) {
        try {
            MediaController mc = media(c);
            if (mc == null) return "{\"on\":false}";
            JSONObject o = new JSONObject(); o.put("on", true); o.put("pkg", mc.getPackageName());
            MediaMetadata md = mc.getMetadata();
            if (md != null) {
                String ti = md.getString(MediaMetadata.METADATA_KEY_TITLE); if (ti == null) ti = md.getString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE);
                o.put("title", ti == null ? "" : ti);
                String ar = md.getString(MediaMetadata.METADATA_KEY_ARTIST); if (ar == null) ar = md.getString(MediaMetadata.METADATA_KEY_ALBUM_ARTIST);
                o.put("artist", ar == null ? "" : ar);
                long du = md.getLong(MediaMetadata.METADATA_KEY_DURATION); if (du > 0) o.put("dur", du);
                android.graphics.Bitmap b = artOf(md); if (b != null) o.put("art", artKey(mc.getPackageName(), md, b));
            }
            try { PackageManager pm = c.getPackageManager(); o.put("app", String.valueOf(pm.getApplicationLabel(pm.getApplicationInfo(mc.getPackageName(), 0)))); } catch (Exception ignored) { }
            PlaybackState ps = mc.getPlaybackState();
            o.put("playing", playingish(ps));
            if (ps != null && ps.getPosition() >= 0) { o.put("pos", ps.getPosition()); o.put("spd", ps.getPlaybackSpeed()); o.put("at", ps.getLastPositionUpdateTime()); o.put("now", android.os.SystemClock.elapsedRealtime()); }
            return o.toString();
        } catch (Exception e) { return "{\"on\":false}"; }
    }

    static android.graphics.Bitmap artOf(MediaMetadata md) {
        android.graphics.Bitmap b = md.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART);
        if (b == null) b = md.getBitmap(MediaMetadata.METADATA_KEY_ART);
        if (b == null) b = md.getBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON);
        return b;
    }

    /** 再生中の曲のジャケット絵（PNG、長い辺 320 まで）。無ければ null */
    static byte[] mediaArt(Context c) { return mediaArt(c, null); }
    /** k＝見分け札（「パッケージ~…」）。そのアプリのセッションの絵を返す（別のアプリの絵に入れ替わらない） */
    static byte[] mediaArt(Context c, String k) {
        try {
            String want = k != null && k.indexOf('~') > 0 ? k.substring(0, k.indexOf('~')) : null;
            MediaController mc = media(c, want);
            if (mc == null || mc.getMetadata() == null) return null;
            android.graphics.Bitmap b = artOf(mc.getMetadata());
            if (b == null) return null;
            int w = b.getWidth(), h = b.getHeight(), m = Math.max(w, h);
            if (m > 320) b = android.graphics.Bitmap.createScaledBitmap(b, Math.max(1, w * 320 / m), Math.max(1, h * 320 / m), true);
            java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream();
            b.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, o);
            return o.toByteArray();
        } catch (Exception e) { return null; }
    }

    static final android.os.Handler MH = new android.os.Handler(android.os.Looper.getMainLooper());
    static boolean playingish(PlaybackState p) { if (p == null) return false; int s = p.getState(); return s == PlaybackState.STATE_PLAYING || s == PlaybackState.STATE_BUFFERING || s == PlaybackState.STATE_CONNECTING; }
    static String titleOf(MediaController mc) { MediaMetadata m = mc.getMetadata(); return m == null ? "" : String.valueOf(m.getString(MediaMetadata.METADATA_KEY_TITLE)); }

    /** 再生・一時停止・次・前。まず普通の操作で頼み、0.8 秒たっても変わらなければメディアボタンで送り直す（届かないアプリがあるため） */
    static boolean mediaCmd(Context c, String cmd) {
        try {
            MediaController mc = media(c);
            if (mc == null || cmd == null) return false;
            MediaController.TransportControls t = mc.getTransportControls();
            PlaybackState ps = mc.getPlaybackState();
            final boolean was = playingish(ps);
            final String t0 = titleOf(mc);
            final long q0 = ps == null ? -1 : ps.getActiveQueueItemId(), p0 = ps == null ? -1 : ps.getPosition(), u0 = ps == null ? -1 : ps.getLastPositionUpdateTime();
            final int s0 = ps == null ? -1 : ps.getState();
            final int key;
            switch (cmd) {
                case "toggle": if (was) t.pause(); else t.play(); key = was ? android.view.KeyEvent.KEYCODE_MEDIA_PAUSE : android.view.KeyEvent.KEYCODE_MEDIA_PLAY; break;
                case "next": t.skipToNext(); key = android.view.KeyEvent.KEYCODE_MEDIA_NEXT; break;
                case "prev": t.skipToPrevious(); key = android.view.KeyEvent.KEYCODE_MEDIA_PREVIOUS; break;
                default: return false;
            }
            final Context ac = c.getApplicationContext();
            MH.postDelayed(() -> {
                try {
                    PlaybackState p2 = mc.getPlaybackState();
                    boolean ok;
                    // アプリが少しでも反応していれば（状態・位置の更新・曲が変わった）送り直さない。送り直すと二重に切り替わってチカチカする
                    boolean moved = p2 != null && (p2.getState() != s0 || p2.getLastPositionUpdateTime() != u0 || p2.getActiveQueueItemId() != q0);
                    if ("toggle".equals(cmd)) ok = playingish(p2) != was || moved;
                    else ok = moved || !t0.equals(titleOf(mc)) || (p2 != null && "prev".equals(cmd) && p0 > 4000 && p2.getPosition() < 3000);
                    if (!ok) sendKey(ac, key);
                } catch (Exception e) { sendKey(ac, key); }
                MH.postDelayed(() -> { MainActivity m = MainActivity.live; if (m != null) m.emit("media", null); }, 500);
            }, 1300);
            return true;
        } catch (Exception e) { return false; }
    }

    static void sendKey(Context c, int code) {
        try {
            AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            long now = android.os.SystemClock.uptimeMillis();
            am.dispatchMediaKeyEvent(new android.view.KeyEvent(now, now, android.view.KeyEvent.ACTION_DOWN, code, 0));
            am.dispatchMediaKeyEvent(new android.view.KeyEvent(now, now, android.view.KeyEvent.ACTION_UP, code, 0));
        } catch (Exception ignored) { }
    }

    /* ---- 予定（カレンダーの許可がある時だけ）。今から days 日ぶんの先頭 n 件 ---- */
    static boolean calGranted(Context c) { return c.checkSelfPermission(android.Manifest.permission.READ_CALENDAR) == PackageManager.PERMISSION_GRANTED; }

    /** 予定を言葉で探す（前 30 日〜先 120 日、終日も含む）。押すとカレンダーで開けるよう id を付ける */
    static String eventsFind(Context c, String q, int n) {
        JSONArray out = new JSONArray();
        if (!calGranted(c) || q == null || q.trim().isEmpty()) return out.toString();
        long now = System.currentTimeMillis();
        Uri.Builder b = CalendarContract.Instances.CONTENT_URI.buildUpon();
        ContentUris.appendId(b, now - 30 * 86400000L); ContentUris.appendId(b, now + 120 * 86400000L);
        try (Cursor cur = c.getContentResolver().query(b.build(), new String[]{CalendarContract.Instances.TITLE, CalendarContract.Instances.BEGIN, CalendarContract.Instances.ALL_DAY, CalendarContract.Instances.EVENT_ID, CalendarContract.Instances.EVENT_LOCATION},
                CalendarContract.Instances.TITLE + " LIKE ?", new String[]{"%" + q.trim() + "%"}, CalendarContract.Instances.BEGIN + " ASC")) {
            if (cur != null) while (cur.moveToNext() && out.length() < n) {
                JSONObject o = new JSONObject();
                o.put("title", cur.getString(0) == null ? "" : cur.getString(0)); o.put("t", cur.getLong(1)); o.put("allDay", cur.getInt(2) == 1); o.put("id", cur.getLong(3)); o.put("where", cur.getString(4) == null ? "" : cur.getString(4));
                out.put(o);
            }
        } catch (Exception ignored) { }
        return out.toString();
    }

    static boolean openEvent(Context c, long id) {
        try { Intent i = new Intent(Intent.ACTION_VIEW, ContentUris.withAppendedId(CalendarContract.Events.CONTENT_URI, id)); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); c.startActivity(i); return true; } catch (Exception e) { return false; }
    }

    static boolean contactsGranted(Context c) { return c.checkSelfPermission(android.Manifest.permission.READ_CONTACTS) == android.content.pm.PackageManager.PERMISSION_GRANTED; }

    /** 連絡先を名前で探す（許可がある時だけ）。電話番号は最初の1つ */
    static String contacts(Context c, String q, int n) {
        if (!contactsGranted(c)) return "null";
        JSONArray out = new JSONArray();
        if (q == null || q.trim().isEmpty()) return out.toString();
        Uri u = Uri.withAppendedPath(android.provider.ContactsContract.Contacts.CONTENT_FILTER_URI, Uri.encode(q.trim()));
        try (Cursor cur = c.getContentResolver().query(u, new String[]{android.provider.ContactsContract.Contacts._ID, android.provider.ContactsContract.Contacts.LOOKUP_KEY, android.provider.ContactsContract.Contacts.DISPLAY_NAME_PRIMARY, android.provider.ContactsContract.Contacts.HAS_PHONE_NUMBER}, null, null, null)) {
            if (cur != null) while (cur.moveToNext() && out.length() < n) {
                JSONObject o = new JSONObject();
                long id = cur.getLong(0);
                o.put("id", id); o.put("key", cur.getString(1)); o.put("name", cur.getString(2) == null ? "" : cur.getString(2));
                if (cur.getInt(3) > 0) {
                    try (Cursor p = c.getContentResolver().query(android.provider.ContactsContract.CommonDataKinds.Phone.CONTENT_URI, new String[]{android.provider.ContactsContract.CommonDataKinds.Phone.NUMBER},
                            android.provider.ContactsContract.CommonDataKinds.Phone.CONTACT_ID + "=?", new String[]{String.valueOf(id)}, null)) {
                        if (p != null && p.moveToFirst()) o.put("tel", p.getString(0));
                    } catch (Exception ignored) { }
                }
                out.put(o);
            }
        } catch (Exception ignored) { }
        return out.toString();
    }

    static boolean openContact(Context c, long id, String key) {
        try { Intent i = new Intent(Intent.ACTION_VIEW, android.provider.ContactsContract.Contacts.getLookupUri(id, key)); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); c.startActivity(i); return true; } catch (Exception e) { return false; }
    }

    /** 電話をかける画面を開くだけ（かけるのはユーザー。CALL_PHONE の許可は使わない） */
    static boolean dial(Context c, String tel) {
        try { Intent i = new Intent(Intent.ACTION_DIAL, Uri.parse("tel:" + Uri.encode(tel))); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); c.startActivity(i); return true; } catch (Exception e) { return false; }
    }

    /** つながり：イヤホン（有線・Bluetooth・USB）、Bluetooth の音の出口、Wi‑Fi。どれも許可は要らない（Wi‑Fi の名前は読まない） */
    static String conn(Context c) {
        JSONObject o = new JSONObject();
        try {
            AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            boolean head = false, bt = false;
            for (android.media.AudioDeviceInfo d : am.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) {
                int t = d.getType();
                if (t == android.media.AudioDeviceInfo.TYPE_BLUETOOTH_A2DP || t == android.media.AudioDeviceInfo.TYPE_BLUETOOTH_SCO || (Build.VERSION.SDK_INT >= 31 && (t == android.media.AudioDeviceInfo.TYPE_BLE_HEADSET || t == android.media.AudioDeviceInfo.TYPE_BLE_SPEAKER))) bt = true;
                if (t == android.media.AudioDeviceInfo.TYPE_WIRED_HEADPHONES || t == android.media.AudioDeviceInfo.TYPE_WIRED_HEADSET || t == android.media.AudioDeviceInfo.TYPE_USB_HEADSET || t == android.media.AudioDeviceInfo.TYPE_BLUETOOTH_A2DP || (Build.VERSION.SDK_INT >= 31 && t == android.media.AudioDeviceInfo.TYPE_BLE_HEADSET)) head = true;
            }
            o.put("head", head); o.put("bt", bt);
            android.net.ConnectivityManager cm = (android.net.ConnectivityManager) c.getSystemService(Context.CONNECTIVITY_SERVICE);
            android.net.NetworkCapabilities nc = cm.getNetworkCapabilities(cm.getActiveNetwork());
            o.put("wifi", nc != null && nc.hasTransport(android.net.NetworkCapabilities.TRANSPORT_WIFI));
        } catch (Exception ignored) { }
        return o.toString();
    }

    /** いま最中の予定があるか（始まっていて、まだ終わっていない。終日は数えない） */
    static String eventNow(Context c) {
        if (!calGranted(c)) return "null";
        long now = System.currentTimeMillis();
        Uri.Builder b = CalendarContract.Instances.CONTENT_URI.buildUpon();
        ContentUris.appendId(b, now - 86400000L); ContentUris.appendId(b, now + 60000L);
        try (Cursor cur = c.getContentResolver().query(b.build(), new String[]{CalendarContract.Instances.TITLE, CalendarContract.Instances.BEGIN, CalendarContract.Instances.END, CalendarContract.Instances.ALL_DAY}, null, null, null)) {
            if (cur != null) while (cur.moveToNext()) { if (cur.getInt(3) == 1) continue; if (cur.getLong(1) <= now && cur.getLong(2) > now) { JSONObject o = new JSONObject(); o.put("title", cur.getString(0) == null ? "" : cur.getString(0)); o.put("end", cur.getLong(2)); return o.toString(); } }
        } catch (Exception ignored) { }
        return "{}";
    }

    static String events(Context c, int days, int n) {
        JSONArray out = new JSONArray();
        if (!calGranted(c)) return out.toString();
        long now = System.currentTimeMillis();
        Uri.Builder b = CalendarContract.Instances.CONTENT_URI.buildUpon();
        ContentUris.appendId(b, now); ContentUris.appendId(b, now + Math.max(1, Math.min(14, days)) * 86400000L);
        try (Cursor cur = c.getContentResolver().query(b.build(), new String[]{CalendarContract.Instances.TITLE, CalendarContract.Instances.BEGIN, CalendarContract.Instances.END, CalendarContract.Instances.ALL_DAY, CalendarContract.Instances.EVENT_LOCATION}, null, null, CalendarContract.Instances.BEGIN + " ASC")) {
            if (cur != null) while (cur.moveToNext() && out.length() < n) {
                if (cur.getInt(3) == 1) continue; // 終日の予定は「次の予定」には出さない
                if (cur.getLong(1) < now - 60000) continue;
                JSONObject o = new JSONObject();
                o.put("title", cur.getString(0) == null ? "" : cur.getString(0)); o.put("t", cur.getLong(1)); o.put("end", cur.getLong(2)); o.put("where", cur.getString(4) == null ? "" : cur.getString(4));
                out.put(o);
            }
        } catch (Exception ignored) { }
        return out.toString();
    }

    static long nextAlarm(Context c) { try { AlarmManager.AlarmClockInfo i = ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).getNextAlarmClock(); return i == null ? 0 : i.getTriggerTime(); } catch (Exception e) { return 0; } }

    /* ---- ORBIT の幕（ユーザー補助）が入っているか ---- */
    static boolean a11yOn(Context c) {
        String s = Settings.Secure.getString(c.getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
        return !TextUtils.isEmpty(s) && s.contains(new ComponentName(c, ShadeService.class).flattenToString());
    }

    /** 画面を消す・最近のアプリ・端末の幕 など（ORBIT の幕が入っている時だけ） */
    static boolean global(String what) {
        ShadeService s = ShadeService.on;
        if (s == null || what == null) return false;
        int a;
        switch (what) {
            case "lock": a = AccessibilityService.GLOBAL_ACTION_LOCK_SCREEN; break;
            case "recents": a = AccessibilityService.GLOBAL_ACTION_RECENTS; break;
            case "notifications": a = AccessibilityService.GLOBAL_ACTION_NOTIFICATIONS; break;
            case "quick": a = AccessibilityService.GLOBAL_ACTION_QUICK_SETTINGS; break;
            case "shot": a = AccessibilityService.GLOBAL_ACTION_TAKE_SCREENSHOT; break;
            case "power": a = AccessibilityService.GLOBAL_ACTION_POWER_DIALOG; break;
            default: return false;
        }
        try { return s.performGlobalAction(a); } catch (Exception e) { return false; }
    }

    /** 開ける設定画面は決めた名前だけ */
    static Intent settingsIntent(Context c, String key) {
        if (key == null) return null;
        String pkg = c.getPackageName();
        Intent i;
        switch (key) {
            case "home": i = new Intent(Settings.ACTION_HOME_SETTINGS); break;
            case "notif-access": i = new Intent(Build.VERSION.SDK_INT >= 30 ? Settings.ACTION_NOTIFICATION_LISTENER_DETAIL_SETTINGS : Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS);
                if (Build.VERSION.SDK_INT >= 30) i.putExtra(Settings.EXTRA_NOTIFICATION_LISTENER_COMPONENT_NAME, new ComponentName(c, NotifService.class).flattenToString()); break;
            case "usage": i = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS); if (Build.VERSION.SDK_INT >= 29) i.setData(Uri.parse("package:" + pkg)); break;
            case "accessibility": i = new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS); break;
            case "write-settings": i = new Intent(Settings.ACTION_MANAGE_WRITE_SETTINGS, Uri.parse("package:" + pkg)); break;
            case "wifi": i = new Intent(Build.VERSION.SDK_INT >= 29 ? Settings.Panel.ACTION_WIFI : Settings.ACTION_WIFI_SETTINGS); break;
            case "internet": i = new Intent(Build.VERSION.SDK_INT >= 29 ? Settings.Panel.ACTION_INTERNET_CONNECTIVITY : Settings.ACTION_WIRELESS_SETTINGS); break;
            case "volume": i = new Intent(Build.VERSION.SDK_INT >= 29 ? Settings.Panel.ACTION_VOLUME : Settings.ACTION_SOUND_SETTINGS); break;
            case "nfc": i = new Intent(Build.VERSION.SDK_INT >= 29 ? Settings.Panel.ACTION_NFC : Settings.ACTION_NFC_SETTINGS); break;
            case "bt": i = new Intent(Settings.ACTION_BLUETOOTH_SETTINGS); break;
            case "display": i = new Intent(Settings.ACTION_DISPLAY_SETTINGS); break;
            case "sound": i = new Intent(Settings.ACTION_SOUND_SETTINGS); break;
            case "battery": i = new Intent(Intent.ACTION_POWER_USAGE_SUMMARY); break;
            case "battery-opt": i = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS); break;
            case "location": i = new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS); break;
            case "airplane": i = new Intent(Settings.ACTION_AIRPLANE_MODE_SETTINGS); break;
            case "data": i = new Intent(Settings.ACTION_DATA_ROAMING_SETTINGS); break;
            case "dnd": i = new Intent(Settings.ACTION_ZEN_MODE_PRIORITY_SETTINGS); break;
            case "datetime": i = new Intent(Settings.ACTION_DATE_SETTINGS); break;
            case "wallpaper": i = Intent.createChooser(new Intent(Intent.ACTION_SET_WALLPAPER), "壁紙"); break;
            case "main": i = new Intent(Settings.ACTION_SETTINGS); break;
            case "orbit": i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + pkg)); break;
            default:
                if (key.startsWith("app-notif:") && key.length() < 300) {
                    String p = key.substring(10);
                    if (!p.matches("^[A-Za-z0-9_.]+$")) return null;
                    i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, p);
                } else return null;
        }
        return i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    }

    /** 許可の状態（名前で）。設定画面から戻る合図にも使う */
    static boolean granted(Context c, String key) {
        switch (key) {
            case "notif-access": return NotifService.granted(c);
            case "accessibility": return a11yOn(c);
            case "write-settings": return canWrite(c);
            case "usage": try {
                android.app.AppOpsManager ao = (android.app.AppOpsManager) c.getSystemService(Context.APP_OPS_SERVICE);
                int m = Build.VERSION.SDK_INT >= 29 ? ao.unsafeCheckOpNoThrow(android.app.AppOpsManager.OPSTR_GET_USAGE_STATS, android.os.Process.myUid(), c.getPackageName()) : ao.checkOpNoThrow(android.app.AppOpsManager.OPSTR_GET_USAGE_STATS, android.os.Process.myUid(), c.getPackageName());
                return m == android.app.AppOpsManager.MODE_ALLOWED;
            } catch (Exception e) { return false; }
            case "battery-opt": try { return ((android.os.PowerManager) c.getSystemService(Context.POWER_SERVICE)).isIgnoringBatteryOptimizations(c.getPackageName()); } catch (Exception e) { return false; }
            case "calendar": return calGranted(c);
        }
        return false;
    }

    /** 落ちた時の記録（端末の中だけ。外へは送らない）。何が・どこで、だけを残し、画面の文字や個人の情報は入れない */
    static void installCrashLog(final Context c) {
        final Thread.UncaughtExceptionHandler prev = Thread.getDefaultUncaughtExceptionHandler();
        if (prev != null && prev.getClass().getName().startsWith("com.fanny.orbit9")) return;
        final Context app = c.getApplicationContext();
        Thread.setDefaultUncaughtExceptionHandler(new Thread.UncaughtExceptionHandler() {
            @Override public void uncaughtException(Thread t, Throwable e) {
                try {
                    StringBuilder b = new StringBuilder();
                    b.append(System.currentTimeMillis()).append('\n').append(BuildConfigLite.VERSION).append('\n').append(e.getClass().getName());
                    StackTraceElement[] st = e.getStackTrace();
                    for (int i = 0; i < Math.min(8, st.length); i++) b.append('\n').append(st[i].getClassName()).append('.').append(st[i].getMethodName()).append(':').append(st[i].getLineNumber());
                    Throwable cause = e.getCause(); if (cause != null) b.append("\ncause ").append(cause.getClass().getName());
                    app.getSharedPreferences("orbit", Context.MODE_PRIVATE).edit().putString("crash", b.toString()).commit();
                } catch (Throwable ignore) { }
                if (prev != null) prev.uncaughtException(t, e);
            }
        });
    }
    static String crash(Context c) { return c.getSharedPreferences("orbit", Context.MODE_PRIVATE).getString("crash", ""); }
    static void clearCrash(Context c) { c.getSharedPreferences("orbit", Context.MODE_PRIVATE).edit().remove("crash").apply(); }
    static final java.util.Set<String> OPEN_OK = new java.util.HashSet<>(java.util.Arrays.asList("settings", "signal", "control", "shade"));
}
