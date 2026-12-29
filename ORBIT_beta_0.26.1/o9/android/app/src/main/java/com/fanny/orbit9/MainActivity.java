package com.fanny.orbit9;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.role.RoleManager;
import android.appwidget.AppWidgetManager;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.LauncherApps;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.UserHandle;
import android.util.Log;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

/**
 * ORBIT のホーム。画面（時計・軌道・設定・SIGNAL など）は HTML のまま WebView で動かし、
 * Android にしかできない事（アプリ一覧・起動・ウィジェット・通知・ホーム設定 など）はここと Bridge で受け持つ。
 * 両者の間は Bridge に書いた決まった関数だけ（何でも呼べる形にはしない）。
 */
public class MainActivity extends Activity {
    static final String TAG = "ORBIT";
    /** WebView の中の住所。ここに来た読み込みは全部この中から返す（外へは出ない） */
    static final String ORIGIN = "https://appassets.androidplatform.net";

    static final int REQ_HOME = 11, REQ_BIND = 21, REQ_CONFIG = 22, REQ_RECONF = 23, REQ_SAVE = 31, REQ_OPEN = 32, REQ_FILE = 33;

    static MainActivity live;
    /** 読み込む画面。ORBIT Studio（StudioActivity）は別の画面を読む */
    String page() { return "/index.html"; }
    /** ホームそのものか（Studio は false：ウィジェットの受け口や知らせの宛先にならない） */
    boolean isHome() { return true; }

    WebView web;
    FrameLayout root;
    WidgetLayer widgets;
    Bridge bridge;
    IconCache icons;
    final Handler ui = new Handler(Looper.getMainLooper());
    boolean pageReady = false;
    ValueCallback<Uri[]> fileCb;
    LauncherApps.Callback appsCb;
    String pendingSave;
    int lastIme = -1;
    String watchKey; int watchLeft;
    /** 設定画面で許可が入ったら、自分で ORBIT に戻ってくる（戻るを押さなくていい） */
    final Runnable watch = new Runnable() { public void run() {
        if (watchKey == null) return;
        if (Sys.granted(MainActivity.this, watchKey)) {
            watchKey = null;
            if (isHome()) openHome(MainActivity.this, null, true);
            else try { startActivity(new Intent(MainActivity.this, MainActivity.this.getClass()).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT | Intent.FLAG_ACTIVITY_SINGLE_TOP)); } catch (Exception ignored) { }
            emit("perm", null);
            return;
        }
        if (--watchLeft > 0) ui.postDelayed(this, 400); else watchKey = null;
    } };
    void watchGrant(String key) { ui.removeCallbacks(watch); watchKey = key; watchLeft = 300; ui.postDelayed(watch, 800); }

    /* ── 0.30：Android から「ホーム」として扱われているか ──
       Android は、CATEGORY_HOME の合図（部品名の指定なし）で開いた画面だけを「ホーム」と見なす。部品名を指定して開くと、
       既定のホームでも「ふつうのアプリ」になり、最近のアプリに並ぶ。なので、ホームを開く所は必ず openHome を通す */
    /** この画面が「ホーム」の合図で作られたか */
    boolean asHome;
    /** 「ホーム」の方へ譲って、終わる途中か */
    boolean leaving;

    static boolean isHomeIntent(Intent i) { return i != null && Intent.ACTION_MAIN.equals(i.getAction()) && i.hasCategory(Intent.CATEGORY_HOME); }

    /** ORBIT のホームを前に出す。open＝開いてほしい物（Sys.OPEN_OK の中だけ）、keep＝今開いている板などを閉じない */
    static void openHome(android.content.Context c, String open, boolean keep) {
        Intent i;
        if (defaultHome(c)) i = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME).setPackage(c.getPackageName());
        else i = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        if (open != null) i.putExtra("open", open);
        if (keep) i.putExtra("keep", true);
        try { c.startActivity(i); } catch (Exception e) { Log.w(TAG, "home", e); }
    }

    /** 既定のホームなのに「ふつうのアプリ」として開いている時：本物の「ホーム」を開き直し、こちらは最近のアプリからも消して終わる */
    boolean promote() {
        if (!isHome() || asHome || leaving || !isDefaultHome()) return false;
        leaving = true;
        if (widgets != null) widgets.stop(); // 先に止める（後から止めると、新しいホームのウィジェットの受け口まで閉じる）
        String open = getIntent() == null ? null : getIntent().getStringExtra("open");
        openHome(this, open, false);
        finishAndRemoveTask();
        return true;
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        asHome = isHomeIntent(getIntent());
        if (promote()) return; // 画面を作る前に譲る
        if (isHome()) live = this;
        Sys.installCrashLog(this);
        if (isHome()) watchConn();
        icons = new IconCache(this);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
        getWindow().setStatusBarColor(Color.BLACK);
        getWindow().setNavigationBarColor(Color.BLACK);

        root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setTextZoom(100);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        if (Build.VERSION.SDK_INT >= 26) s.setSafeBrowsingEnabled(false);
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0);

        bridge = new Bridge(this);
        web.addJavascriptInterface(bridge, "OrbitNative");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return serve(r.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (ORIGIN.equals(u.getScheme() + "://" + u.getHost())) return false;
                // 外のページ（検索など）はブラウザで開く
                try { startActivity(new Intent(Intent.ACTION_VIEW, u).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception e) { Log.w(TAG, "open " + u, e); }
                return true;
            }

            @Override
            public void onPageFinished(WebView v, String url) { pageReady = true; }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                if (m.messageLevel() == ConsoleMessage.MessageLevel.ERROR && (getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) Log.e(TAG, "js: " + m.message() + " @" + m.lineNumber());
                return true;
            }

            /** 壁紙の写真・読み込むファイルを選ぶ（<input type=file>） */
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                try { startActivityForResult(p.createIntent(), REQ_FILE); } catch (ActivityNotFoundException e) { fileCb = null; return false; }
                return true;
            }
        });

        widgets = new WidgetLayer(this);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        root.addView(widgets, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        // 状態の帯・下の帯の分だけ内側に寄せる（どの機種でも帯の下に潜らない）。キーボードの高さは HTML に知らせる（画面は縮めない）
        root.setOnApplyWindowInsetsListener((v, ins) -> {
            int top, bottom, left, right, ime = 0;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets sb = ins.getInsets(android.view.WindowInsets.Type.systemBars() | android.view.WindowInsets.Type.displayCutout());
                top = sb.top; bottom = sb.bottom; left = sb.left; right = sb.right;
                ime = Math.max(0, ins.getInsets(android.view.WindowInsets.Type.ime()).bottom - bottom);
            } else { top = ins.getSystemWindowInsetTop(); bottom = ins.getSystemWindowInsetBottom(); left = ins.getSystemWindowInsetLeft(); right = ins.getSystemWindowInsetRight(); }
            v.setPadding(left, top, right, bottom);
            float d = getResources().getDisplayMetrics().density;
            if (ime != lastIme) { lastIme = ime; emit("ime", "{\"h\":" + Math.round(ime / d) + "}"); }
            return ins;
        });
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        else root.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        web.loadUrl(ORIGIN + page());

        LauncherApps la = (LauncherApps) getSystemService(LAUNCHER_APPS_SERVICE);
        appsCb = new LauncherApps.Callback() {
            public void onPackageRemoved(String p, UserHandle u) { emit("apps", "{\"removed\":" + JSONObject.quote(p) + "}"); }
            public void onPackageAdded(String p, UserHandle u) { emit("apps", "{\"added\":" + JSONObject.quote(p) + "}"); }
            public void onPackageChanged(String p, UserHandle u) { icons.forget(p); emit("apps", "{\"changed\":" + JSONObject.quote(p) + "}"); }
            public void onPackagesAvailable(String[] p, UserHandle u, boolean r) { emit("apps", "{}"); }
            public void onPackagesUnavailable(String[] p, UserHandle u, boolean r) { emit("apps", "{}"); }
        };
        if (isHome()) la.registerCallback(appsCb, ui); else appsCb = null;
    }

    /** 中の住所への読み込みに答える：画面は assets/web、アプリの絵は IconCache、ウィジェットの見本絵は WidgetLayer */
    WebResourceResponse serve(Uri u) {
        if (!ORIGIN.equals(u.getScheme() + "://" + u.getHost())) return null;
        String p = u.getPath() == null ? "/" : u.getPath();
        try {
            if (p.startsWith("/icon/")) {
                byte[] png = icons.png(u.getQueryParameter("id"), u.getQueryParameter("pk"), u.getQueryParameter("dr"));
                if (png == null) return new WebResourceResponse("image/png", null, 404, "none", new java.util.HashMap<>(), null);
                return new WebResourceResponse("image/png", null, new java.io.ByteArrayInputStream(png));
            }
            if (p.startsWith("/mart/")) {
                byte[] png = Sys.mediaArt(this, u.getQueryParameter("k"));
                if (png == null) return new WebResourceResponse("image/png", null, 404, "none", new java.util.HashMap<>(), null);
                return new WebResourceResponse("image/png", null, new java.io.ByteArrayInputStream(png));
            }
            if (p.startsWith("/wpreview/")) {
                byte[] png = widgets.previewPng(u.getQueryParameter("p"));
                if (png == null) return new WebResourceResponse("image/png", null, 404, "none", new java.util.HashMap<>(), null);
                return new WebResourceResponse("image/png", null, new java.io.ByteArrayInputStream(png));
            }
            return Sys.asset(this, u);
        } catch (Exception e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "not found", new java.util.HashMap<>(), null);
        }
    }

    /** ネイティブ → HTML の知らせ。window.ORBIT_N.on(種類, JSON) を呼ぶだけ */
    void emit(final String type, final String json) {
        ui.post(() -> {
            if (web == null) return;
            String js = "window.ORBIT_N&&ORBIT_N.on(" + JSONObject.quote(type) + "," + (json == null ? "null" : JSONObject.quote(json)) + ")";
            web.evaluateJavascript(js, null);
        });
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        if (leaving) return;
        // ORBIT を見ている時にホームボタン → 開いている物を閉じてホームへ
        if (isHomeIntent(i) && !i.getBooleanExtra("keep", false)) emit("home", null);
        if (i != null && Sys.OPEN_OK.contains(i.getStringExtra("open"))) emit("open", "{\"what\":" + JSONObject.quote(i.getStringExtra("open")) + "}");
    }

    @Override
    protected void onStart() { super.onStart(); if (web != null) web.onResume(); if (isHome() && widgets != null && !leaving) widgets.start(); }

    @Override
    /** 0.26：ホームが見えなくなったら WebView を休ませる（ほかのアプリを使っている間、描き直しや動きを止め、ページを「見えていない」にする）。JS のタイマーは各処理が「見えていない」を見て止まる */
    protected void onStop() { super.onStop(); if (web != null) web.onPause(); if (isHome() && widgets != null && !leaving) widgets.stop(); }

    @Override
    protected void onResume() {
        super.onResume();
        if (leaving || promote()) return; // 端末の設定で既定のホームになって戻ってきた時もここで切り替わる
        if (isHome()) live = this;
        if (watchKey != null && Sys.granted(this, watchKey)) { watchKey = null; ui.removeCallbacks(watch); }
        emit("resume", bridge.stateJson());
        if (pendingSave != null) { emit("saved", pendingSave); pendingSave = null; }
    }

    @Override
    protected void onPause() { super.onPause(); emit("pause", null); }

    @Override
    public void onBackPressed() {
        // 戻るボタンは HTML に任せる（開いている画面・板を閉じる）。ホームなので終わらない
        if (web != null) web.evaluateJavascript("window.ORBIT_N?ORBIT_N.back():false", null);
    }

    @Override
    public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); emit("config", null); }

    @Override
    public void onTrimMemory(int level) { super.onTrimMemory(level); if (level >= TRIM_MEMORY_RUNNING_LOW && icons != null) icons.trim(); }

    android.media.AudioDeviceCallback audCb; android.net.ConnectivityManager.NetworkCallback netCb;
    /** イヤホン・Bluetooth・Wi‑Fi が変わったら ORBIT に知らせる（自動切り替えの合図。中身は送らない） */
    void watchConn() {
        try {
            audCb = new android.media.AudioDeviceCallback() {
                @Override public void onAudioDevicesAdded(android.media.AudioDeviceInfo[] d) { emit("conn", null); }
                @Override public void onAudioDevicesRemoved(android.media.AudioDeviceInfo[] d) { emit("conn", null); }
            };
            ((android.media.AudioManager) getSystemService(AUDIO_SERVICE)).registerAudioDeviceCallback(audCb, new android.os.Handler(getMainLooper()));
        } catch (Exception ignored) { }
        try {
            netCb = new android.net.ConnectivityManager.NetworkCallback() {
                @Override public void onAvailable(android.net.Network n) { runOnUiThread(() -> emit("conn", null)); }
                @Override public void onLost(android.net.Network n) { runOnUiThread(() -> emit("conn", null)); }
            };
            ((android.net.ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE)).registerDefaultNetworkCallback(netCb);
        } catch (Exception ignored) { }
    }

    @Override
    protected void onDestroy() {
        try { if (audCb != null) ((android.media.AudioManager) getSystemService(AUDIO_SERVICE)).unregisterAudioDeviceCallback(audCb); } catch (Exception ignored) { }
        try { if (netCb != null) ((android.net.ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE)).unregisterNetworkCallback(netCb); } catch (Exception ignored) { }
        try { if (appsCb != null) ((LauncherApps) getSystemService(LAUNCHER_APPS_SERVICE)).unregisterCallback(appsCb); } catch (Exception ignored) { }
        if (live == this) live = null;
        if (web != null) { web.removeJavascriptInterface("OrbitNative"); web.destroy(); web = null; }
        super.onDestroy();
    }

    /** ホームアプリにする：Android 10 以降は RoleManager の標準の画面。古い端末は「ホームアプリ」の設定画面 */
    void askHomeRole() {
        try {
            if (Build.VERSION.SDK_INT >= 29) {
                RoleManager rm = (RoleManager) getSystemService(ROLE_SERVICE);
                if (rm != null && rm.isRoleAvailable(RoleManager.ROLE_HOME) && !rm.isRoleHeld(RoleManager.ROLE_HOME)) {
                    startActivityForResult(rm.createRequestRoleIntent(RoleManager.ROLE_HOME), REQ_HOME);
                    return;
                }
            }
            startActivityForResult(new Intent(android.provider.Settings.ACTION_HOME_SETTINGS), REQ_HOME);
        } catch (Exception e) {
            try { startActivity(new Intent(android.provider.Settings.ACTION_SETTINGS)); } catch (Exception ignored) { }
            emit("home-role", bridge.homeRole());
        }
    }

    void saveDoc(String name, String text) {
        pendingText = text;
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name);
        try { startActivityForResult(i, REQ_SAVE); } catch (Exception e) { emit("saved", "{\"ok\":false}"); }
    }

    String pendingText;

    void openDoc() {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
        try { startActivityForResult(i, REQ_OPEN); } catch (Exception e) { emit("opened", "{\"ok\":false}"); }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (leaving) return;
        if (req == REQ_HOME) { emit("home-role", bridge.homeRole()); return; }
        if (req == REQ_RECONF) { emit("widget-cfg", null); return; }
        if (req == REQ_BIND || req == REQ_CONFIG) { widgets.onResult(req, res, data); return; }
        if (req == REQ_FILE) {
            if (fileCb != null) { fileCb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data)); fileCb = null; }
            return;
        }
        if (req == REQ_SAVE) {
            boolean ok = false;
            if (res == RESULT_OK && data != null && data.getData() != null && pendingText != null) {
                try (OutputStream o = getContentResolver().openOutputStream(data.getData(), "wt")) { o.write(pendingText.getBytes("UTF-8")); ok = true; } catch (Exception e) { Log.w(TAG, "save", e); }
            }
            pendingText = null;
            pendingSave = "{\"ok\":" + ok + ",\"cancel\":" + (res != RESULT_OK) + "}";
            return;
        }
        if (req == REQ_OPEN) {
            String txt = null;
            if (res == RESULT_OK && data != null && data.getData() != null) {
                try (InputStream in = getContentResolver().openInputStream(data.getData())) {
                    ByteArrayOutputStream bo = new ByteArrayOutputStream(); byte[] buf = new byte[16384]; int n; long tot = 0;
                    while ((n = in.read(buf)) > 0) { bo.write(buf, 0, n); tot += n; if (tot > 40_000_000) break; }
                    txt = bo.toString("UTF-8");
                } catch (Exception e) { Log.w(TAG, "open", e); }
            }
            try {
                JSONObject o = new JSONObject(); o.put("ok", txt != null); o.put("cancel", res != RESULT_OK); if (txt != null) o.put("text", txt);
                emit("opened", o.toString());
            } catch (Exception ignored) { }
        }
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] res) { super.onRequestPermissionsResult(req, perms, res); emit("perm", null); }

    boolean isDefaultHome() { return defaultHome(this); }

    static boolean defaultHome(android.content.Context c) {
        try {
            if (Build.VERSION.SDK_INT >= 29) {
                RoleManager rm = (RoleManager) c.getSystemService(ROLE_SERVICE);
                if (rm != null && rm.isRoleAvailable(RoleManager.ROLE_HOME)) return rm.isRoleHeld(RoleManager.ROLE_HOME);
            }
            Intent h = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME);
            android.content.pm.ResolveInfo r = c.getPackageManager().resolveActivity(h, android.content.pm.PackageManager.MATCH_DEFAULT_ONLY);
            return r != null && r.activityInfo != null && c.getPackageName().equals(r.activityInfo.packageName);
        } catch (Exception e) { return false; }
    }

    AppWidgetManager awm() { return AppWidgetManager.getInstance(this); }
}
