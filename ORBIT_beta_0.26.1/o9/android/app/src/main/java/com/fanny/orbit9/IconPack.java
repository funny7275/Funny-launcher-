package com.fanny.orbit9;

import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.content.res.Resources;
import android.graphics.drawable.Drawable;
import org.json.JSONArray;
import org.json.JSONObject;
import org.xmlpull.v1.XmlPullParser;
import org.xmlpull.v1.XmlPullParserFactory;
import java.io.InputStream;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/**
 * アイコンパック（ほかのランチャー向けに配られている標準の形式）を読む。
 * 中の appfilter.xml（res/xml か assets）にある「アプリの部品名 → 絵の名前」の対応だけを使う。
 * 対応の無いアプリ・読めないパックは、元の絵のまま（無理に作らない）。
 */
class IconPack {
    static final String[] ACTIONS = { "org.adw.launcher.THEMES", "com.novalauncher.THEME", "com.teslacoilsw.launcher.THEME", "com.gau.go.launcherex.theme", "com.anddoes.launcher.THEME" };
    static final Map<String, IconPack> LOADED = new HashMap<>();

    final String pkg; final Resources res; final Map<String, String> map = new HashMap<>();

    /** 入っているアイコンパックの一覧 [{pkg,label}] */
    static String list(Context c) {
        JSONArray out = new JSONArray(); Set<String> seen = new HashSet<>(); PackageManager pm = c.getPackageManager();
        for (String act : ACTIONS) {
            try {
                for (ResolveInfo ri : pm.queryIntentActivities(new Intent(act), 0)) {
                    String p = ri.activityInfo.packageName; if (!seen.add(p)) continue;
                    JSONObject o = new JSONObject(); o.put("pkg", p); o.put("label", String.valueOf(ri.loadLabel(pm))); out.put(o);
                }
            } catch (Exception ignored) { }
        }
        return out.toString();
    }

    static synchronized IconPack get(Context c, String pkg) {
        if (pkg == null || pkg.isEmpty() || pkg.length() > 200) return null;
        if (LOADED.containsKey(pkg)) return LOADED.get(pkg);
        IconPack p = null;
        try { p = new IconPack(c, pkg); if (p.map.isEmpty()) p = null; } catch (Exception e) { p = null; }
        LOADED.put(pkg, p);
        return p;
    }

    IconPack(Context c, String pkg) throws Exception {
        this.pkg = pkg; res = c.getPackageManager().getResourcesForApplication(pkg);
        XmlPullParser x = null; InputStream in = null;
        int id = res.getIdentifier("appfilter", "xml", pkg);
        if (id != 0) x = res.getXml(id);
        else { in = res.getAssets().open("appfilter.xml"); x = XmlPullParserFactory.newInstance().newPullParser(); x.setInput(in, "utf-8"); }
        try {
            for (int e = x.getEventType(); e != XmlPullParser.END_DOCUMENT && map.size() < 20000; e = x.next()) {
                if (e != XmlPullParser.START_TAG || !"item".equals(x.getName())) continue;
                String comp = x.getAttributeValue(null, "component"), dr = x.getAttributeValue(null, "drawable");
                if (comp == null || dr == null) continue;
                int a = comp.indexOf('{'), b = comp.indexOf('}');
                if (a < 0 || b < a) continue;
                map.put(comp.substring(a + 1, b), dr);
            }
        } finally { if (in != null) try { in.close(); } catch (Exception ignored) { } }
    }

    /** 絵の名前（英小文字・数字・_ だけ）なら true */
    static boolean okName(String n) { return n != null && n.length() > 0 && n.length() <= 120 && n.matches("[a-z0-9_]+"); }

    /** パックの中の絵を名前で（1つのアイコンだけ選んで差し替える時） */
    Drawable byName(String n, int dpi) {
        if (!okName(n)) return null;
        try { int id = res.getIdentifier(n, "drawable", pkg); if (id == 0) return null; return res.getDrawableForDensity(id, dpi, null); } catch (Exception e) { return null; }
    }

    /** パックに入っている絵の名前（appfilter の対応先 ＋ drawable.xml の一覧）。並べて最大 6000 */
    String names() {
        java.util.TreeSet<String> out = new java.util.TreeSet<>();
        for (String v : map.values()) if (okName(v)) out.add(v);
        try {
            XmlPullParser x = null; InputStream in = null;
            int id = res.getIdentifier("drawable", "xml", pkg);
            if (id != 0) x = res.getXml(id);
            else { try { in = res.getAssets().open("drawable.xml"); x = XmlPullParserFactory.newInstance().newPullParser(); x.setInput(in, "utf-8"); } catch (Exception ignored) { } }
            if (x != null) {
                try {
                    for (int e = x.getEventType(); e != XmlPullParser.END_DOCUMENT && out.size() < 6000; e = x.next()) {
                        if (e != XmlPullParser.START_TAG || !"item".equals(x.getName())) continue;
                        String dr = x.getAttributeValue(null, "drawable");
                        if (okName(dr)) out.add(dr);
                    }
                } finally { if (in != null) try { in.close(); } catch (Exception ignored) { } }
            }
        } catch (Exception ignored) { }
        JSONArray a = new JSONArray(); int n = 0;
        for (String v : out) { if (n++ >= 6000) break; a.put(v); }
        return a.toString();
    }

    /** "パッケージ/クラス" にこのパックの絵があるか */
    boolean has(String comp) {
        if (comp == null) return false;
        String n = map.get(comp);
        if (n == null) { int s = comp.indexOf('/'); if (s > 0) { String cls = comp.substring(s + 1); if (cls.startsWith(".")) n = map.get(comp.substring(0, s) + "/" + comp.substring(0, s) + cls); } }
        if (n == null) return false;
        try { return res.getIdentifier(n, "drawable", pkg) != 0; } catch (Exception e) { return false; }
    }

    /** "パッケージ/クラス" の絵。無ければ null（元の絵を使う） */
    Drawable icon(String comp, int dpi) {
        String n = map.get(comp);
        if (n == null) { int s = comp.indexOf('/'); if (s > 0) { String cls = comp.substring(s + 1); if (cls.startsWith(".")) n = map.get(comp.substring(0, s) + "/" + comp.substring(0, s) + cls); } }
        if (n == null) return null;
        try { int id = res.getIdentifier(n, "drawable", pkg); if (id == 0) return null; return res.getDrawableForDensity(id, dpi, null); } catch (Exception e) { return null; }
    }
}
