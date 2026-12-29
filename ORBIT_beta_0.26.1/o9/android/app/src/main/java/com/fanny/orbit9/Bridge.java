package com.fanny.orbit9;

import android.app.AppOpsManager;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.graphics.Rect;
import android.net.Uri;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Process;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.Settings;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;
import java.util.List;
import java.util.Map;

/**
 * HTML から呼べるネイティブの機能（これだけ）。
 * 引数は全部ここで確かめる。任意のインテント・任意のファイル・任意のコマンドは受け付けない。
 */
class Bridge {
    final MainActivity a;
    Bridge(MainActivity a) { this.a = a; }

    private void ui(Runnable r) { a.ui.post(r); }
    private static boolean okId(String id) { return id != null && id.length() < 400 && id.matches("^\\d+:[A-Za-z0-9_.]+/[A-Za-z0-9_.$]+$"); }

    /* ---- 端末とORBITの状態 ---- */
    @JavascriptInterface public String info() {
        try {
            JSONObject o = new JSONObject();
            o.put("app", BuildConfigLite.VERSION);
            o.put("debug", (a.getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0);
            o.put("sdk", Build.VERSION.SDK_INT);
            o.put("android", Build.VERSION.RELEASE);
            o.put("maker", Build.MANUFACTURER);
            o.put("model", Build.MODEL);
            o.put("os", Build.DISPLAY);
            o.put("density", a.getResources().getDisplayMetrics().density);
            return o.toString();
        } catch (Exception e) { return "{}"; }
    }

    String stateJson() {
        try {
            JSONObject o = new JSONObject();
            o.put("home", homeRole());
            o.put("notif", NotifService.granted(a));
            o.put("notifOn", NotifService.on != null);
            o.put("usage", usageGranted());
            o.put("cal", Sys.calGranted(a)); o.put("write", Sys.canWrite(a)); o.put("a11y", Sys.a11yOn(a)); o.put("a11yOn", ShadeService.on != null);
            o.put("batopt", Sys.granted(a, "battery-opt")); o.put("shade", a.getSharedPreferences(Sys.PREF, 0).getBoolean("shade", true));
            o.put("shortcuts", ((android.content.pm.LauncherApps) a.getSystemService(Context.LAUNCHER_APPS_SERVICE)).hasShortcutHostPermission());
            return o.toString();
        } catch (Exception e) { return "{}"; }
    }

    @JavascriptInterface public String state() { return stateJson(); }
    /** 落ちた時の記録（端末の中だけ） */
    @JavascriptInterface public String lastCrash() { return Sys.crash(a); }
    /** 「動きの軽さを測る」用：端末・画面・このアプリの CPU 時間とメモリ・電池の電流（取れる端末だけ） */
    @JavascriptInterface public String perfInfo() {
        try {
            JSONObject o = new JSONObject();
            android.os.Debug.MemoryInfo mi = new android.os.Debug.MemoryInfo(); android.os.Debug.getMemoryInfo(mi);
            o.put("pssMB", Math.round(mi.getTotalPss() / 102.4) / 10.0);
            o.put("cpuMs", Process.getElapsedCpuTime());
            BatteryManager bm = (BatteryManager) a.getSystemService(Context.BATTERY_SERVICE);
            if (bm != null) { o.put("curUA", bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CURRENT_NOW)); o.put("charging", bm.isCharging()); o.put("level", bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)); }
            android.view.Display d = a.getWindowManager().getDefaultDisplay();
            o.put("hz", Math.round(d.getRefreshRate() * 10) / 10.0);
            android.util.DisplayMetrics dm = new android.util.DisplayMetrics(); d.getRealMetrics(dm);
            o.put("w", dm.widthPixels); o.put("h", dm.heightPixels);
            o.put("model", Build.MANUFACTURER + " " + Build.MODEL); o.put("android", Build.VERSION.RELEASE); o.put("sdk", Build.VERSION.SDK_INT);
            o.put("app", BuildConfigLite.VERSION);
            try { android.content.pm.PackageInfo wv = android.webkit.WebView.getCurrentWebViewPackage(); if (wv != null) o.put("webview", wv.versionName); } catch (Exception ignored) { }
            return o.toString();
        } catch (Exception e) { return "{}"; }
    }
    @JavascriptInterface public void clearCrash() { Sys.clearCrash(a); }

    /** ホームの状態：orbit（ORBIT がホーム）／other（ほかのランチャー）／none（決まっていない＝毎回聞かれる） */
    @JavascriptInterface public String homeRole() {
        if (a.isDefaultHome()) return "orbit";
        try {
            android.content.pm.ResolveInfo r = a.getPackageManager().resolveActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), android.content.pm.PackageManager.MATCH_DEFAULT_ONLY);
            if (r == null || r.activityInfo == null || "android".equals(r.activityInfo.packageName) || r.activityInfo.packageName.contains("resolver")) return "none";
            return "other";
        } catch (Exception e) { return "unknown"; }
    }

    @JavascriptInterface public void requestHome() { ui(a::askHomeRole); }

    /* ---- アプリ ---- */
    @JavascriptInterface public String apps() { return Apps.list(a); }

    /** 押した所（CSS の px）から開く */
    @JavascriptInterface public boolean launch(String id, double x, double y, double w, double h) { return launchAs(id, x, y, w, h, "icon"); }

    /** 0.30：開き方を選べる（icon＝アイコンから広がる／fade＝ふわっと／sys＝端末の標準） */
    @JavascriptInterface public boolean launchAs(String id, double x, double y, double w, double h, String fx) {
        if (!okId(id)) return false;
        final float d = a.getResources().getDisplayMetrics().density;
        ui(() -> {
            int[] off = new int[2];
            if (a.web != null) a.web.getLocationOnScreen(off);
            Rect r = new Rect((int) (x * d) + off[0], (int) (y * d) + off[1], (int) ((x + w) * d) + off[0], (int) ((y + h) * d) + off[1]);
            if (!Apps.launch(a, id, r, fx)) a.emit("launch-failed", "{\"id\":" + JSONObject.quote(id) + "}");
        });
        return true;
    }

    @JavascriptInterface public boolean appInfo(String id) { if (!okId(id)) return false; ui(() -> Apps.info(a, id)); return true; }
    @JavascriptInterface public boolean uninstall(String id) { if (!okId(id)) return false; ui(() -> { if (!Apps.uninstall(a, id)) a.emit("uninstall-no", "{\"id\":" + JSONObject.quote(id) + "}"); }); return true; }
    @JavascriptInterface public String shortcuts(String id) { return okId(id) ? Apps.shortcuts(a, id) : "[]"; }
    @JavascriptInterface public boolean shortcut(String id, String sid) { if (!okId(id) || sid == null || sid.length() > 300) return false; ui(() -> Apps.startShortcut(a, id, sid)); return true; }

    /* ---- 通知 ---- */
    @JavascriptInterface public boolean notifGranted() { return NotifService.granted(a); }
    @JavascriptInterface public String notifs() { return NotifService.list(a); }
    @JavascriptInterface public boolean notifDismiss(String key) { return key != null && key.length() < 600 && NotifService.dismiss(key); }
    @JavascriptInterface public boolean notifOpen(String key) { if (key == null || key.length() > 600) return false; ui(() -> { if (!NotifService.open(key)) a.emit("notif-open-no", null); }); return true; }

    /* ---- 使用状況 ---- */
    boolean usageGranted() {
        try {
            AppOpsManager ao = (AppOpsManager) a.getSystemService(Context.APP_OPS_SERVICE);
            int m = Build.VERSION.SDK_INT >= 29 ? ao.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), a.getPackageName()) : ao.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), a.getPackageName());
            return m == AppOpsManager.MODE_ALLOWED;
        } catch (Exception e) { return false; }
    }

    @JavascriptInterface public boolean usageGrantedJs() { return usageGranted(); }

    /** この days 日の、日ごとのアプリごとの前に出ていた時間（ミリ秒）と最後に使った時刻 */
    @JavascriptInterface public String usage(int days) {
        JSONObject out = new JSONObject();
        if (!usageGranted()) return "{\"granted\":false}";
        days = Math.max(1, Math.min(14, days));
        try {
            UsageStatsManager um = (UsageStatsManager) a.getSystemService(Context.USAGE_STATS_SERVICE);
            JSONArray per = new JSONArray();
            JSONObject last = new JSONObject();
            Calendar c = Calendar.getInstance();
            c.set(Calendar.HOUR_OF_DAY, 0); c.set(Calendar.MINUTE, 0); c.set(Calendar.SECOND, 0); c.set(Calendar.MILLISECOND, 0);
            long day0 = c.getTimeInMillis();
            for (int i = days - 1; i >= 0; i--) {
                long b = day0 - i * 86400000L, e = i == 0 ? System.currentTimeMillis() : b + 86400000L;
                Map<String, UsageStats> m = um.queryAndAggregateUsageStats(b, e);
                JSONObject d = new JSONObject();
                for (Map.Entry<String, UsageStats> en : m.entrySet()) {
                    long t = en.getValue().getTotalTimeInForeground();
                    if (t > 0) d.put(en.getKey(), t);
                    long lu = en.getValue().getLastTimeUsed();
                    if (lu > last.optLong(en.getKey(), 0)) last.put(en.getKey(), lu);
                }
                per.put(d);
            }
            out.put("granted", true); out.put("days", per); out.put("last", last);
        } catch (Exception e) { return "{\"granted\":true,\"error\":true}"; }
        return out.toString();
    }

    /* ---- 端末 ---- */
    @JavascriptInterface public String battery() {
        try {
            Intent b = a.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
            int lv = b.getIntExtra(BatteryManager.EXTRA_LEVEL, -1), sc = b.getIntExtra(BatteryManager.EXTRA_SCALE, 100), st = b.getIntExtra(BatteryManager.EXTRA_STATUS, -1), tp = b.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0);
            JSONObject o = new JSONObject();
            o.put("level", sc > 0 ? lv * 100 / sc : -1);
            o.put("charging", st == BatteryManager.BATTERY_STATUS_CHARGING || st == BatteryManager.BATTERY_STATUS_FULL);
            o.put("temp", tp / 10.0);
            return o.toString();
        } catch (Exception e) { return "{}"; }
    }

    @JavascriptInterface public void vibrate(int ms) {
        ms = Math.max(1, Math.min(200, ms));
        try {
            Vibrator v = (Vibrator) a.getSystemService(Context.VIBRATOR_SERVICE);
            if (v != null && v.hasVibrator()) v.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE));
        } catch (Exception ignored) { }
    }

    @JavascriptInterface public void keepScreen(boolean on) { ui(() -> { if (on) a.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else a.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }); }

    @JavascriptInterface public boolean copy(String text) {
        if (text == null || text.length() > 200000) return false;
        ui(() -> { try { ((ClipboardManager) a.getSystemService(Context.CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("ORBIT", text)); } catch (Exception ignored) { } });
        return true;
    }

    /** 端末の通知の幕を開く（上から引く動作に割り当てた時）。使えない機種もある */
    @JavascriptInterface public boolean expandShade() {
        try {
            Object sb = a.getSystemService("statusbar");
            Class.forName("android.app.StatusBarManager").getMethod("expandNotificationsPanel").invoke(sb);
            return true;
        } catch (Exception e) { return false; }
    }

    /** 端末の通知パネル：ユーザー補助が入っていれば「通知」を開く命令、無ければ従来の呼び方。どちらを使ったかを返す */
    @JavascriptInterface public String openNotifPanel() {
        if (Sys.global("notifications")) return "a11y";
        return expandShade() ? "sb" : "no";
    }
    @JavascriptInterface public void notifClear() { ui(NotifService::clearAll); }

    /** システム情報（端末の中で読めるものだけ）：保存領域・メモリ・電池の温度・Android の版・機種 */
    @JavascriptInterface public String sysInfo() {
        try {
            JSONObject o = new JSONObject();
            android.os.StatFs fs = new android.os.StatFs(android.os.Environment.getDataDirectory().getPath());
            o.put("stTotal", fs.getTotalBytes()); o.put("stFree", fs.getAvailableBytes());
            android.app.ActivityManager am = (android.app.ActivityManager) a.getSystemService(Context.ACTIVITY_SERVICE);
            android.app.ActivityManager.MemoryInfo mi = new android.app.ActivityManager.MemoryInfo(); am.getMemoryInfo(mi);
            o.put("memTotal", mi.totalMem); o.put("memFree", mi.availMem);
            Intent b = a.registerReceiver(null, new android.content.IntentFilter(Intent.ACTION_BATTERY_CHANGED));
            if (b != null) o.put("temp", b.getIntExtra(android.os.BatteryManager.EXTRA_TEMPERATURE, -1000) / 10.0);
            o.put("android", Build.VERSION.RELEASE); o.put("model", Build.MODEL);
            o.put("up", android.os.SystemClock.elapsedRealtime());
            return o.toString();
        } catch (Exception e) { return "{}"; }
    }

    /** 端末の壁紙を ORBIT の後ろに見せる */
    @JavascriptInterface public void showWallpaper(boolean on) {
        if (!a.isHome()) return; // Studio は透かさない
        ui(() -> {
            if (on) { a.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WALLPAPER); a.web.setBackgroundColor(0); a.root.setBackgroundColor(0); a.getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(0)); }
            else { a.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SHOW_WALLPAPER); a.web.setBackgroundColor(0xFF000000); a.root.setBackgroundColor(0xFF000000); }
        });
    }

    /** 開ける設定画面は決めた物だけ */
    @JavascriptInterface public boolean openSettings(String key) {
        final Intent go = Sys.settingsIntent(a, key);
        if (go == null) return false;
        final String k = key;
        ui(() -> {
            try { a.startActivity(go); } catch (Exception e) { try { a.startActivity(new Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception ignored) { } }
            if (k.equals("notif-access") || k.equals("usage") || k.equals("accessibility") || k.equals("write-settings") || k.equals("battery-opt")) a.watchGrant(k);
        });
        return true;
    }

    /* ---- ファイル（書き出し・読み込み）：ユーザーが選んだ場所だけ ---- */
    @JavascriptInterface public void saveText(String name, String text) {
        if (name == null || text == null || text.length() > 40_000_000) return;
        final String n = name.replaceAll("[^A-Za-z0-9_.\\-ぁ-んァ-ヶ一-龠]", "_");
        ui(() -> a.saveDoc(n, text));
    }

    @JavascriptInterface public void openText() { ui(a::openDoc); }

    /* ---- ウィジェット ---- */
    /** ORBIT Studio（設定アプリ）を開く／Studio からホームへ戻る／Studio を閉じる */
    @JavascriptInterface public void openStudio() { ui(() -> { try { a.startActivity(new Intent(a, StudioActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception ignored) { } }); }
    @JavascriptInterface public void openHome() { ui(() -> MainActivity.openHome(a, null, true)); }
    @JavascriptInterface public void close() { if (!a.isHome()) ui(a::finish); }
    @JavascriptInterface public boolean isStudio() { return !a.isHome(); }
    /** 置いてあるウィジェットの設定画面を、あとから開く（提供元が設定画面を持つ時だけ） */
    @JavascriptInterface public boolean widgetConfig(int id) { if (!a.isHome() || a.widgets == null) return false; return a.widgets.reconfigure(id); }
    /** 入っているアイコンパックの一覧（使う時は絵の住所に pk=パッケージ を付ける） */
    @JavascriptInterface public String iconPacks() { return IconPack.list(a); }
    /** パックの中の絵の名前の一覧（1つのアイコンを選んで差し替える時） */
    @JavascriptInterface public String packDrawables(String pk) { IconPack p = IconPack.get(a, pk); return p == null ? "[]" : p.names(); }
    /** 渡したアプリ（id の配列）のうち、パックに絵が無い物の id */
    @JavascriptInterface public String packMissing(String pk, String idsJson) {
        JSONArray out = new JSONArray(); IconPack p = IconPack.get(a, pk);
        try { JSONArray in = new JSONArray(idsJson); for (int i = 0; i < in.length() && i < 3000; i++) { String id = in.optString(i, ""); int k = id.indexOf(':'); if (p == null || !p.has(k > 0 ? id.substring(k + 1) : id)) out.put(id); } } catch (Exception ignored) { }
        return out.toString();
    }
    @JavascriptInterface public String widgetProviders() { return a.widgets.providers(); }
    /** 置いたウィジェットを読み込み直す */
    @JavascriptInterface public void widgetReload(int id) { if (!a.isHome() || a.widgets == null) return; ui(() -> a.widgets.reload(id)); }
    /** 置いたウィジェットの提供元（同じ物をもう一つ置く・置き直す時） */
    @JavascriptInterface public String widgetProv(int id) { if (a.widgets == null) return ""; return a.widgets.provOf(id); }
    @JavascriptInterface public void widgetAdd(String p) { if (p == null || p.length() > 400) return; ui(() -> a.widgets.add(p)); }
    @JavascriptInterface public void widgetLayout(String json, boolean interactive, boolean show) { if (json == null || json.length() > 20000) return; ui(() -> a.widgets.layout(json, interactive, show)); }
    @JavascriptInterface public void widgetRemove(int id) { ui(() -> a.widgets.remove(id)); }

    /** 残すウィジェットの番号だけを渡す。ほかの（もう使っていない）番号は Android に返す */
    @JavascriptInterface public void widgetKeep(String json) { if (json == null || json.length() > 5000) return; ui(() -> a.widgets.keepOnly(json)); }

    /** ライト（カメラの明かり）。許可は要らない */
    @JavascriptInterface public boolean torch(boolean on) { return Sys.torch(a, on); }

    /* ---- 0.10：予定・再生中の曲・明るさ・音・おやすみ・ORBIT の幕 ---- */
    @JavascriptInterface public void requestCalendar() { ui(() -> { try { a.requestPermissions(new String[]{android.Manifest.permission.READ_CALENDAR}, 41); } catch (Exception ignored) { } }); }
    @JavascriptInterface public String events(int days, int n) { return Sys.events(a, days, Math.max(1, Math.min(20, n))); }
    @JavascriptInterface public long nextAlarm() { return Sys.nextAlarm(a); }
    @JavascriptInterface public String conn() { return Sys.conn(a); }
    /** ORBIT の背景を Android の壁紙にも使う（本人が選んだ時だけ JS から呼ぶ）。which: 1=ホーム 2=ロック 3=両方 */
    @JavascriptInterface public void setSysWallpaper(String b64, int which) {
        final String s = b64 == null ? "" : b64.replaceFirst("^data:image/[a-z]+;base64,", "");
        new Thread(() -> {
            boolean ok = false;
            try {
                byte[] d = android.util.Base64.decode(s, android.util.Base64.DEFAULT);
                android.graphics.Bitmap bm = android.graphics.BitmapFactory.decodeByteArray(d, 0, d.length);
                if (bm != null) {
                    int f = 0; if ((which & 1) != 0) f |= android.app.WallpaperManager.FLAG_SYSTEM; if ((which & 2) != 0) f |= android.app.WallpaperManager.FLAG_LOCK;
                    android.app.WallpaperManager.getInstance(a).setBitmap(bm, null, true, f == 0 ? android.app.WallpaperManager.FLAG_SYSTEM : f);
                    ok = true;
                }
            } catch (Exception ignored) { }
            final boolean r = ok;
            a.runOnUiThread(() -> a.emit("syswp", "{\"ok\":" + r + "}"));
        }).start();
    }
    /** 端末の壁紙の色（Android が出す代表色。許可は要らない）。壁紙の画像そのものは読まない */
    @JavascriptInterface public String wallColors() {
        try {
            if (Build.VERSION.SDK_INT < 27) return "[]";
            android.app.WallpaperColors w = android.app.WallpaperManager.getInstance(a).getWallpaperColors(android.app.WallpaperManager.FLAG_SYSTEM);
            org.json.JSONArray o = new org.json.JSONArray();
            if (w != null) { for (android.graphics.Color c : new android.graphics.Color[]{w.getPrimaryColor(), w.getSecondaryColor(), w.getTertiaryColor()}) if (c != null) o.put(String.format("#%06X", 0xFFFFFF & c.toArgb())); }
            return o.toString();
        } catch (Exception e) { return "[]"; }
    }
    /** Android の「アニメーション速度」（開発者向けオプション）。0 なら動きを止める */
    /* 0.27：端末の文字サイズ（設定の「フォントサイズ」の倍率）と、ホームの文字の大きさ（WebView の textZoom、50〜200%） */
    @JavascriptInterface public float fontScale() { try { return a.getResources().getConfiguration().fontScale; } catch (Exception e) { return 1f; } }
    @JavascriptInterface public void textZoom(int pct) { final int p = Math.max(50, Math.min(200, pct)); a.runOnUiThread(() -> { if (a.web != null) a.web.getSettings().setTextZoom(p); }); }
    @JavascriptInterface public float animScale() { try { return android.provider.Settings.Global.getFloat(a.getContentResolver(), android.provider.Settings.Global.ANIMATOR_DURATION_SCALE, 1f); } catch (Exception e) { return 1f; } }
    @JavascriptInterface public String eventNow() { return Sys.eventNow(a); }
    @JavascriptInterface public String eventsFind(String q, int n) { return Sys.eventsFind(a, q, Math.max(1, Math.min(30, n))); }
    @JavascriptInterface public boolean openEvent(String id) { try { return Sys.openEvent(a, Long.parseLong(id)); } catch (Exception e) { return false; } }
    @JavascriptInterface public boolean contactsGranted() { return Sys.contactsGranted(a); }
    @JavascriptInterface public void requestContacts() { ui(() -> { try { a.requestPermissions(new String[]{android.Manifest.permission.READ_CONTACTS}, 42); } catch (Exception ignored) { } }); }
    @JavascriptInterface public String contacts(String q, int n) { return Sys.contacts(a, q, Math.max(1, Math.min(20, n))); }
    @JavascriptInterface public boolean openContact(String id, String key) { try { return Sys.openContact(a, Long.parseLong(id), key); } catch (Exception e) { return false; } }
    @JavascriptInterface public boolean dial(String tel) { return Sys.dial(a, tel); }
    @JavascriptInterface public String media() { return Sys.mediaInfo(a); }
    @JavascriptInterface public boolean mediaCmd(String c) { return Sys.mediaCmd(a, c); }
    @JavascriptInterface public String quick() {
        try {
            JSONObject o = new JSONObject();
            o.put("canWrite", Sys.canWrite(a)); o.put("bright", Sys.brightnessPct(a)); o.put("rotate", Sys.autoRotate(a)); o.put("volume", Sys.volume(a)); o.put("ringer", Sys.ringer(a)); o.put("dnd", Sys.dnd(a));
            o.put("torch", a.getSharedPreferences(Sys.PREF, 0).getBoolean("torch", false));
            return o.toString();
        } catch (Exception e) { return "{}"; }
    }
    @JavascriptInterface public boolean setBright(int v) { return Sys.setBrightness(a, v); }
    @JavascriptInterface public void setVolume(int v) { Sys.setVolume(a, v); }
    @JavascriptInterface public boolean setRinger(int m) { return Sys.setRinger(a, m); }
    @JavascriptInterface public boolean setDnd(boolean on) { return Sys.setDnd(a, on); }
    @JavascriptInterface public boolean setRotate(boolean on) { return Sys.setAutoRotate(a, on); }
    @JavascriptInterface public boolean global(String what) { return Sys.global(what); }
    @JavascriptInterface public void shadeSet(boolean on) { a.getSharedPreferences(Sys.PREF, 0).edit().putBoolean("shade", on).apply(); }
    /** ORBIT の幕をいま開く（確かめる用） */
    @JavascriptInterface public boolean shadeOpen() { ShadeService s = ShadeService.on; if (s == null) return false; ui(() -> s.openShade("left")); return true; }

    @JavascriptInterface public void log(String m) { if (m != null && (a.getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) android.util.Log.i(MainActivity.TAG, m.length() > 500 ? m.substring(0, 500) : m); }
}
