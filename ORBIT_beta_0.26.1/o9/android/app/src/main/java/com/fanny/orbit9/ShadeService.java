package com.fanny.orbit9;

import android.accessibilityservice.AccessibilityService;
import android.annotation.SuppressLint;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityEvent;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import org.json.JSONObject;

/**
 * ORBIT の幕。ユーザーが Android の「ユーザー補助」で入れた時だけ働く。
 *  - 画面の上端（状態の帯の所）に、見えない細い帯を置く。そこから下へ引くと、端末の通知の幕の代わりに ORBIT の幕を開く。
 *  - 全画面のアプリ（ゲーム・動画）で状態の帯が隠れている間は、帯を触れなくする（端末の動きのまま：1回目で帯が出て、2回目で ORBIT の幕）。
 *  - 画面を消す・最近のアプリなどの操作を ORBIT から呼べるようにする。
 * 画面の中身は読まない。イベントも使わない。
 */
public class ShadeService extends AccessibilityService {
    static ShadeService on;
    final Handler h = new Handler(Looper.getMainLooper());
    WindowManager wm;
    View trigger;
    WindowManager.LayoutParams tlp;
    FrameLayout panel;
    WebView web;
    boolean open = false, fullscreen = false;
    float downX, downY; boolean fired;
    SharedPreferences.OnSharedPreferenceChangeListener prefL;

    @Override public void onAccessibilityEvent(AccessibilityEvent e) { }
    @Override public void onInterrupt() { }

    @Override
    protected void onServiceConnected() {
        Sys.installCrashLog(this);
        super.onServiceConnected();
        on = this;
        wm = (WindowManager) getSystemService(WINDOW_SERVICE);
        SharedPreferences sp = getSharedPreferences(Sys.PREF, 0);
        prefL = (p, k) -> { if ("shade".equals(k)) h.post(this::syncTrigger); };
        sp.registerOnSharedPreferenceChangeListener(prefL);
        syncTrigger();
        MainActivity m = MainActivity.live; if (m != null) m.emit("perm", null);
    }

    @Override
    public boolean onUnbind(Intent i) { cleanup(); return super.onUnbind(i); }

    @Override
    public void onDestroy() { cleanup(); super.onDestroy(); }

    void cleanup() {
        if (on == this) on = null;
        try { if (trigger != null) wm.removeView(trigger); } catch (Exception ignored) { }
        trigger = null;
        try { if (panel != null) wm.removeView(panel); } catch (Exception ignored) { }
        panel = null;
        if (web != null) { try { web.destroy(); } catch (Exception ignored) { } web = null; }
    }

    boolean wanted() { return getSharedPreferences(Sys.PREF, 0).getBoolean("shade", true); }

    int statusH() {
        int id = getResources().getIdentifier("status_bar_height", "dimen", "android");
        int px = id != 0 ? getResources().getDimensionPixelSize(id) : 0;
        return Math.max(px, Math.round(24 * getResources().getDisplayMetrics().density));
    }

    /** 上端の見えない帯を置く／外す */
    @SuppressLint("ClickableViewAccessibility")
    void syncTrigger() {
        if (!wanted()) { try { if (trigger != null) wm.removeView(trigger); } catch (Exception ignored) { } trigger = null; return; }
        if (trigger != null) return;
        trigger = new View(this);
        tlp = new WindowManager.LayoutParams(WindowManager.LayoutParams.MATCH_PARENT, statusH(), WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS | WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL, PixelFormat.TRANSLUCENT);
        tlp.gravity = Gravity.TOP | Gravity.START;
        if (Build.VERSION.SDK_INT >= 28) tlp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        trigger.setOnTouchListener((v, e) -> {
            switch (e.getActionMasked()) {
                case MotionEvent.ACTION_DOWN: downX = e.getRawX(); downY = e.getRawY(); fired = false; return true;
                case MotionEvent.ACTION_MOVE:
                    if (!fired && e.getRawY() - downY > 18 * getResources().getDisplayMetrics().density) { fired = true; openShade(downX < getResources().getDisplayMetrics().widthPixels / 2f ? "left" : "right"); }
                    return true;
                default: return true;
            }
        });
        // 全画面（状態の帯が隠れている）かどうか
        trigger.setOnApplyWindowInsetsListener((v, ins) -> {
            if (Build.VERSION.SDK_INT >= 30) setFullscreen(!ins.isVisible(WindowInsets.Type.statusBars()));
            return ins;
        });
        trigger.setOnSystemUiVisibilityChangeListener(vis -> setFullscreen((vis & View.SYSTEM_UI_FLAG_FULLSCREEN) != 0));
        try { wm.addView(trigger, tlp); } catch (Exception e) { trigger = null; }
    }

    void setFullscreen(boolean f) {
        if (f == fullscreen || trigger == null) return;
        fullscreen = f;
        if (f) tlp.flags |= WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE; else tlp.flags &= ~WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE;
        try { wm.updateViewLayout(trigger, tlp); } catch (Exception ignored) { }
    }

    /** 幕を開く（中身は APK の中の shade.html。ホームの設定は読むだけ） */
    @SuppressLint("SetJavaScriptEnabled")
    void openShade(String side) {
        if (open) return;
        if (panel == null) {
            panel = new FrameLayout(this) {
                @Override public boolean dispatchKeyEvent(KeyEvent e) {
                    if (e.getKeyCode() == KeyEvent.KEYCODE_BACK) { if (e.getAction() == KeyEvent.ACTION_UP) closeShade(); return true; }
                    return super.dispatchKeyEvent(e);
                }
            };
            web = new WebView(this);
            web.setBackgroundColor(Color.TRANSPARENT);
            web.setOverScrollMode(View.OVER_SCROLL_NEVER);
            web.getSettings().setJavaScriptEnabled(true);
            web.getSettings().setDomStorageEnabled(true);
            web.getSettings().setAllowFileAccess(false);
            web.getSettings().setAllowContentAccess(false);
            web.getSettings().setTextZoom(100);
            web.addJavascriptInterface(new SB(), "ShadeNative");
            web.setWebViewClient(new WebViewClient() {
                @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                    Uri u = r.getUrl();
                    if (!Sys.ORIGIN.equals(u.getScheme() + "://" + u.getHost())) return null;
                    String p = u.getPath() == null ? "" : u.getPath();
                    if (p.startsWith("/icon/")) {
                        MainActivity m = MainActivity.live;
                        IconCache ic = m != null ? m.icons : new IconCache(ShadeService.this); byte[] png = ic.png(u.getQueryParameter("id"), u.getQueryParameter("pk"), u.getQueryParameter("dr"));
                        if (png == null) return new WebResourceResponse("image/png", null, 404, "none", new java.util.HashMap<>(), null);
                        return new WebResourceResponse("image/png", null, new java.io.ByteArrayInputStream(png));
                    }
                    return Sys.asset(ShadeService.this, u);
                }
                @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !Sys.ORIGIN.equals(r.getUrl().getScheme() + "://" + r.getUrl().getHost()); }
            });
            panel.addView(web, new FrameLayout.LayoutParams(-1, -1));
            web.loadUrl(Sys.ORIGIN + "/shade.html");
        }
        WindowManager.LayoutParams lp = new WindowManager.LayoutParams(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
            WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS | WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED, PixelFormat.TRANSLUCENT);
        lp.gravity = Gravity.TOP | Gravity.START;
        if (Build.VERSION.SDK_INT >= 28) lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        try { wm.addView(panel, lp); open = true; } catch (Exception e) { open = false; return; }
        float d = getResources().getDisplayMetrics().density;
        final String js = "window.SHADE&&SHADE.open(" + JSONObject.quote(side) + "," + Math.round(statusH() / d) + ")";
        web.evaluateJavascript(js, null);
        h.postDelayed(() -> { if (open && web != null) web.evaluateJavascript(js, null); }, 350); // 初回は読み込みが間に合わない事があるのでもう一度
    }

    void closeShade() {
        if (!open) return;
        open = false;
        if (web != null) web.evaluateJavascript("window.SHADE&&SHADE.closed()", null);
        h.postDelayed(() -> { try { if (panel != null && !open) wm.removeView(panel); } catch (Exception ignored) { } }, 220);
    }

    void tell() { if (open && web != null) h.post(() -> { if (web != null) web.evaluateJavascript("window.SHADE&&SHADE.refresh()", null); }); }

    /** 幕から呼べる機能（これだけ） */
    class SB {
        final Context c = ShadeService.this;
        void ui(Runnable r) { h.post(r); }
        void go(Intent i) { if (i == null) return; ui(() -> { closeShade(); try { startActivity(i); } catch (Exception ignored) { } }); }

        @JavascriptInterface public void close() { ui(ShadeService.this::closeShade); }
        @JavascriptInterface public String state() {
            try {
                JSONObject o = new JSONObject();
                o.put("battery", new JSONObject(Sys.battery(c)));
                o.put("canWrite", Sys.canWrite(c)); o.put("bright", Sys.brightnessPct(c)); o.put("rotate", Sys.autoRotate(c));
                o.put("volume", Sys.volume(c)); o.put("ringer", Sys.ringer(c)); o.put("dnd", Sys.dnd(c));
                o.put("torch", getSharedPreferences(Sys.PREF, 0).getBoolean("torch", false));
                o.put("notif", NotifService.granted(c)); o.put("alarm", Sys.nextAlarm(c));
                o.put("media", new JSONObject(Sys.mediaInfo(c)));
                o.put("events", new org.json.JSONArray(Sys.events(c, 2, 2)));
                o.put("land", getResources().getConfiguration().orientation == android.content.res.Configuration.ORIENTATION_LANDSCAPE);
                return o.toString();
            } catch (Exception e) { return "{}"; }
        }
        @JavascriptInterface public String notifs() { return NotifService.list(c); }
        @JavascriptInterface public boolean notifDismiss(String k) { return k != null && k.length() < 600 && NotifService.dismiss(k); }
        @JavascriptInterface public void notifOpen(String k) { if (k == null || k.length() > 600) return; ui(() -> { closeShade(); NotifService.open(k); }); }
        @JavascriptInterface public void notifClear() { ui(NotifService::clearAll); }
        @JavascriptInterface public boolean torch(boolean on) { return Sys.torch(c, on); }
        @JavascriptInterface public boolean bright(int v) { return Sys.setBrightness(c, v); }
        @JavascriptInterface public void volume(int v) { Sys.setVolume(c, v); }
        @JavascriptInterface public boolean ringer(int m) { return Sys.setRinger(c, m); }
        @JavascriptInterface public boolean dnd(boolean on) { return Sys.setDnd(c, on); }
        @JavascriptInterface public boolean rotate(boolean on) { return Sys.setAutoRotate(c, on); }
        @JavascriptInterface public boolean media(String cmd) { return Sys.mediaCmd(c, cmd); }
        @JavascriptInterface public void settings(String key) { go(Sys.settingsIntent(c, key)); }
        @JavascriptInterface public void global(String what) { ui(() -> { closeShade(); h.postDelayed(() -> Sys.global(what), 260); }); }
        @JavascriptInterface public void orbit(String what) {
            Intent i = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
            if (what != null && what.matches("^[a-z]{1,12}$")) i.putExtra("open", what);
            go(i);
        }
        @JavascriptInterface public void vibrate(int ms) {
            try { android.os.Vibrator v = (android.os.Vibrator) getSystemService(VIBRATOR_SERVICE); if (v != null) v.vibrate(android.os.VibrationEffect.createOneShot(Math.max(1, Math.min(60, ms)), android.os.VibrationEffect.DEFAULT_AMPLITUDE)); } catch (Exception ignored) { }
        }
    }
}
