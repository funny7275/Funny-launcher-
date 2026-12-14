package com.fanny.orbit9;

import android.app.Activity;
import android.appwidget.AppWidgetHost;
import android.appwidget.AppWidgetHostView;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.drawable.Drawable;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.UserHandle;
import android.os.UserManager;
import android.util.SparseArray;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewConfiguration;
import android.widget.FrameLayout;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.HashMap;
import java.util.List;

/**
 * Android のウィジェットを ORBIT のホームの上に重ねる層。
 * 場所と大きさは HTML が決めて layout() で教える（ORBIT の札と同じ置き方）。
 * 編集中や画面を開いている間は、触っても下の HTML に通す（interactive=false）。
 */
class WidgetLayer extends FrameLayout {
    static final int HOST_ID = 0x0B17;
    final MainActivity act;
    final AppWidgetHost host;
    final AppWidgetManager mgr;
    final SparseArray<Cell> cells = new SparseArray<>();
    boolean interactive = true, shown = true;
    int pendingId = -1;
    final Handler h = new Handler(Looper.getMainLooper());

    WidgetLayer(MainActivity a) {
        super(a);
        act = a;
        mgr = AppWidgetManager.getInstance(a);
        host = new AppWidgetHost(a.getApplicationContext(), HOST_ID);
        setClipChildren(true);
    }

    void start() { try { host.startListening(); } catch (Exception ignored) { } }
    void stop() { try { host.stopListening(); } catch (Exception ignored) { } }

    @Override
    public boolean dispatchTouchEvent(MotionEvent e) {
        if (!interactive || !shown) return false; // 下の HTML へ通す
        // ウィジェットの上でなければ下へ
        for (int i = 0; i < cells.size(); i++) {
            Cell c = cells.valueAt(i);
            if (c.getVisibility() == VISIBLE && e.getX() >= c.getLeft() && e.getX() < c.getRight() && e.getY() >= c.getTop() && e.getY() < c.getBottom()) return super.dispatchTouchEvent(e);
        }
        return false;
    }

    /** 置けるウィジェットの一覧（アプリごと） */
    String providers() {
        JSONArray out = new JSONArray();
        try {
            UserManager um = (UserManager) act.getSystemService(Context.USER_SERVICE);
            for (UserHandle u : um.getUserProfiles()) {
                List<AppWidgetProviderInfo> L = mgr.getInstalledProvidersForProfile(u);
                for (AppWidgetProviderInfo p : L) {
                    JSONObject o = new JSONObject();
                    o.put("p", um.getSerialNumberForUser(u) + ":" + p.provider.flattenToString());
                    o.put("label", p.loadLabel(act.getPackageManager()));
                    String app;
                    try { app = String.valueOf(act.getPackageManager().getApplicationLabel(act.getPackageManager().getApplicationInfo(p.provider.getPackageName(), 0))); } catch (Exception e) { app = p.provider.getPackageName(); }
                    o.put("app", app);
                    o.put("pkg", p.provider.getPackageName());
                    float d = getResources().getDisplayMetrics().density;
                    o.put("w", Math.round(p.minWidth / d));
                    o.put("h", Math.round(p.minHeight / d));
                    o.put("rw", p.resizeMode);
                    o.put("cfg", p.configure != null);
                    out.put(o);
                }
            }
        } catch (Exception ignored) { }
        return out.toString();
    }

    AppWidgetProviderInfo infoOf(String key) {
        try {
            int i = key.indexOf(':');
            UserManager um = (UserManager) act.getSystemService(Context.USER_SERVICE);
            UserHandle u = um.getUserForSerialNumber(Long.parseLong(key.substring(0, i)));
            ComponentName cn = ComponentName.unflattenFromString(key.substring(i + 1));
            for (AppWidgetProviderInfo p : mgr.getInstalledProvidersForProfile(u)) if (p.provider.equals(cn)) return p;
        } catch (Exception ignored) { }
        return null;
    }

    byte[] previewPng(String key) {
        AppWidgetProviderInfo p = key == null ? null : infoOf(key);
        if (p == null) return null;
        Drawable d = null;
        try { d = p.loadPreviewImage(act, 0); } catch (Exception ignored) { }
        if (d == null) try { d = p.loadIcon(act, 0); } catch (Exception ignored) { }
        if (d == null) return null;
        int w = Math.max(1, Math.min(480, d.getIntrinsicWidth() > 0 ? d.getIntrinsicWidth() : 240)), hh = Math.max(1, Math.min(480, d.getIntrinsicHeight() > 0 ? d.getIntrinsicHeight() : 240));
        try {
            android.graphics.Bitmap bm = android.graphics.Bitmap.createBitmap(w, hh, android.graphics.Bitmap.Config.ARGB_8888);
            android.graphics.Canvas cv = new android.graphics.Canvas(bm); d.setBounds(0, 0, w, hh); d.draw(cv);
            java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream(); bm.compress(android.graphics.Bitmap.CompressFormat.PNG, 90, o); bm.recycle(); return o.toByteArray();
        } catch (Exception e) { return null; }
    }

    /** 置いた後に設定画面を開き直す。設定画面の無いウィジェットでは何もしない */
    boolean reconfigure(int id) {
        try {
            AppWidgetProviderInfo p = mgr.getAppWidgetInfo(id);
            if (p == null || p.configure == null) return false;
            act.ui.post(() -> { try { host.startAppWidgetConfigureActivityForResult(act, id, 0, MainActivity.REQ_RECONF, null); } catch (Exception ignored) { } });
            return true;
        } catch (Exception e) { return false; }
    }

    /** 置く：番号をもらい、許可（初回だけ Android が聞く）→ 設定画面があれば開く → できたら HTML に知らせる */
    void add(String key) {
        AppWidgetProviderInfo p = infoOf(key);
        if (p == null) { act.emit("widget", "{\"ok\":false,\"why\":\"none\"}"); return; }
        int id = host.allocateAppWidgetId();
        pendingId = id;
        boolean ok;
        try { ok = mgr.bindAppWidgetIdIfAllowed(id, p.getProfile(), p.provider, null); } catch (Exception e) { ok = false; }
        if (ok) configure(id, p);
        else {
            Intent i = new Intent(AppWidgetManager.ACTION_APPWIDGET_BIND)
                .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)
                .putExtra(AppWidgetManager.EXTRA_APPWIDGET_PROVIDER, p.provider)
                .putExtra(AppWidgetManager.EXTRA_APPWIDGET_PROVIDER_PROFILE, p.getProfile());
            try { act.startActivityForResult(i, MainActivity.REQ_BIND); } catch (Exception e) { fail(id, "bind"); }
        }
    }

    void configure(int id, AppWidgetProviderInfo p) {
        if (p.configure != null) {
            try { host.startAppWidgetConfigureActivityForResult(act, id, 0, MainActivity.REQ_CONFIG, null); return; } catch (Exception e) { /* 設定画面が開けない時はそのまま置く */ }
        }
        done(id, p);
    }

    void onResult(int req, int res, Intent data) {
        int id = data != null ? data.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, pendingId) : pendingId;
        if (id < 0) return;
        if (res != Activity.RESULT_OK) { fail(id, req == MainActivity.REQ_BIND ? "denied" : "cancel"); return; }
        AppWidgetProviderInfo p = mgr.getAppWidgetInfo(id);
        if (p == null) { fail(id, "lost"); return; }
        if (req == MainActivity.REQ_BIND) configure(id, p); else done(id, p);
    }

    void done(int id, AppWidgetProviderInfo p) {
        pendingId = -1;
        float d = getResources().getDisplayMetrics().density;
        try {
            JSONObject o = new JSONObject();
            o.put("ok", true); o.put("awid", id); o.put("label", p.loadLabel(act.getPackageManager()));
            o.put("w", Math.round(p.minWidth / d)); o.put("h", Math.round(p.minHeight / d));
            act.emit("widget", o.toString());
        } catch (Exception ignored) { }
    }

    void fail(int id, String why) {
        pendingId = -1;
        try { host.deleteAppWidgetId(id); } catch (Exception ignored) { }
        act.emit("widget", "{\"ok\":false,\"why\":\"" + why + "\"}");
    }

    void remove(int id) {
        Cell c = cells.get(id);
        if (c != null) { removeView(c); cells.remove(id); }
        try { host.deleteAppWidgetId(id); } catch (Exception ignored) { }
    }

    /** 読み込み直す：枠を外す（次に並べる時に作り直す。提供元が無ければ widget-gone を知らせる） */
    void reload(int id) {
        Cell c = cells.get(id);
        if (c != null) { removeView(c); cells.remove(id); }
        lastOrder = "";
    }

    /** 置いてあるウィジェットの提供元（「ユーザー番号:部品名」。同じ物をもう一つ置く時に使う） */
    String provOf(int id) {
        try {
            AppWidgetProviderInfo p = mgr.getAppWidgetInfo(id);
            if (p == null) return "";
            UserManager um = (UserManager) act.getSystemService(Context.USER_SERVICE);
            return um.getSerialNumberForUser(p.getProfile()) + ":" + p.provider.flattenToString();
        } catch (Exception e) { return ""; }
    }

    String lastOrder = "";

    void keepOnly(String json) {
        try {
            JSONArray A = new JSONArray(json); java.util.HashSet<Integer> k = new java.util.HashSet<>();
            for (int i = 0; i < A.length(); i++) k.add(A.getInt(i));
            for (int id : host.getAppWidgetIds()) if (!k.contains(id) && id != pendingId) { try { host.deleteAppWidgetId(id); } catch (Exception ignored) { } }
        } catch (Exception ignored) { }
    }

    /** HTML が決めた場所に並べる。items = [{awid,x,y,w,h}]（CSS の px・画面の左上から） */
    void layout(String json, boolean inter, boolean show) {
        interactive = inter; shown = show;
        setVisibility(show ? VISIBLE : INVISIBLE);
        float d = getResources().getDisplayMetrics().density;
        HashMap<Integer, Boolean> keep = new HashMap<>();
        try {
            JSONArray A = new JSONArray(json);
            for (int i = 0; i < A.length(); i++) {
                JSONObject o = A.getJSONObject(i);
                int id = o.getInt("awid");
                keep.put(id, true);
                Cell c = cells.get(id);
                if (c == null) {
                    AppWidgetProviderInfo p = mgr.getAppWidgetInfo(id);
                    if (p == null) { act.emit("widget-gone", "{\"awid\":" + id + "}"); continue; }
                    AppWidgetHostView v = host.createView(act.getApplicationContext(), id, p);
                    c = new Cell(getContext(), id, v);
                    cells.put(id, c);
                    addView(c);
                }
                int x = Math.round((float) o.getDouble("x") * d), y = Math.round((float) o.getDouble("y") * d), w = Math.round((float) o.getDouble("w") * d), hh = Math.round((float) o.getDouble("h") * d);
                LayoutParams lp = new LayoutParams(w, hh);
                lp.leftMargin = x; lp.topMargin = y;
                c.setLayoutParams(lp);
                c.setAlpha(inter ? 1f : 0.55f);
                int wd = Math.round((float) o.getDouble("w")), hd = Math.round((float) o.getDouble("h"));
                if (c.cw != wd || c.ch != hd) {
                    c.cw = wd; c.ch = hd;
                    try { c.v.updateAppWidgetSize(new Bundle(), wd, hd, wd, hd); } catch (Exception ignored) { }
                }
            }
        } catch (Exception ignored) { }
        for (int i = cells.size() - 1; i >= 0; i--) { int id = cells.keyAt(i); if (!keep.containsKey(id)) { removeView(cells.valueAt(i)); cells.removeAt(i); } }
        // 重なり順：渡された順に手前へ（順が変わった時だけ）
        try {
            JSONArray A = new JSONArray(json); StringBuilder ord = new StringBuilder();
            for (int i = 0; i < A.length(); i++) ord.append(A.getJSONObject(i).getInt("awid")).append(',');
            if (!ord.toString().equals(lastOrder)) {
                lastOrder = ord.toString();
                for (int i = 0; i < A.length(); i++) { Cell c = cells.get(A.getJSONObject(i).getInt("awid")); if (c != null) c.bringToFront(); }
            }
        } catch (Exception ignored) { }
    }

    /** ウィジェット1枚の枠。長押しは HTML に知らせて編集へ（中身のボタンはそのまま押せる） */
    class Cell extends FrameLayout {
        final int id; final AppWidgetHostView v; int cw, ch;
        float dx, dy; boolean longed;
        final Runnable lp = () -> { longed = true; performHapticFeedback(android.view.HapticFeedbackConstants.LONG_PRESS); act.emit("widget-long", "{\"awid\":" + Cell.this.id + "}"); };

        Cell(Context c, int id, AppWidgetHostView v) { super(c); this.id = id; this.v = v; addView(v, new LayoutParams(-1, -1)); }

        @Override
        public boolean onInterceptTouchEvent(MotionEvent e) {
            switch (e.getActionMasked()) {
                case MotionEvent.ACTION_DOWN: longed = false; dx = e.getX(); dy = e.getY(); h.postDelayed(lp, ViewConfiguration.getLongPressTimeout()); break;
                case MotionEvent.ACTION_MOVE: if (Math.hypot(e.getX() - dx, e.getY() - dy) > ViewConfiguration.get(getContext()).getScaledTouchSlop()) h.removeCallbacks(lp); break;
                case MotionEvent.ACTION_UP: case MotionEvent.ACTION_CANCEL: h.removeCallbacks(lp); break;
            }
            return longed;
        }

        @Override
        public boolean onTouchEvent(MotionEvent e) { if (e.getActionMasked() == MotionEvent.ACTION_UP || e.getActionMasked() == MotionEvent.ACTION_CANCEL) h.removeCallbacks(lp); return longed; }
    }
}
