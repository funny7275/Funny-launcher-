package com.fanny.orbit9;

import android.app.ActivityOptions;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.LauncherActivityInfo;
import android.content.pm.LauncherApps;
import android.content.pm.PackageInfo;
import android.content.pm.ShortcutInfo;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Build;
import android.os.UserHandle;
import android.os.UserManager;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/** 本物のアプリ一覧・起動・アプリ情報・アンインストール・ショートカット（仕事用プロファイルも含む） */
class Apps {
    static String idOf(Context c, LauncherActivityInfo a) {
        UserManager um = (UserManager) c.getSystemService(Context.USER_SERVICE);
        return um.getSerialNumberForUser(a.getUser()) + ":" + a.getComponentName().getPackageName() + "/" + a.getComponentName().getClassName();
    }

    static LauncherActivityInfo find(Context c, String id) {
        if (id == null) return null;
        int i = id.indexOf(':');
        if (i <= 0) return null;
        try {
            UserManager um = (UserManager) c.getSystemService(Context.USER_SERVICE);
            UserHandle u = um.getUserForSerialNumber(Long.parseLong(id.substring(0, i)));
            ComponentName cn = ComponentName.unflattenFromString(id.substring(i + 1));
            if (u == null || cn == null) return null;
            LauncherApps la = (LauncherApps) c.getSystemService(Context.LAUNCHER_APPS_SERVICE);
            for (LauncherActivityInfo a : la.getActivityList(cn.getPackageName(), u)) if (a.getComponentName().equals(cn)) return a;
        } catch (Exception ignored) { }
        return null;
    }

    static String list(Context c) {
        JSONArray out = new JSONArray();
        LauncherApps la = (LauncherApps) c.getSystemService(Context.LAUNCHER_APPS_SERVICE);
        UserManager um = (UserManager) c.getSystemService(Context.USER_SERVICE);
        String me = c.getPackageName();
        for (UserHandle u : la.getProfiles()) {
            boolean work = !u.equals(android.os.Process.myUserHandle());
            List<LauncherActivityInfo> L = la.getActivityList(null, u);
            for (LauncherActivityInfo a : L) {
                try {
                    String pkg = a.getComponentName().getPackageName();
                    if (pkg.equals(me) && !a.getComponentName().getClassName().endsWith(".StudioActivity")) continue; // 自分のホームは出さない。Studio は出す
                    ApplicationInfo ai = a.getApplicationInfo();
                    JSONObject o = new JSONObject();
                    o.put("id", idOf(c, a));
                    o.put("pkg", pkg);
                    o.put("name", String.valueOf(a.getLabel()));
                    o.put("cat", Build.VERSION.SDK_INT >= 26 ? ai.category : -1);
                    o.put("sys", (ai.flags & ApplicationInfo.FLAG_SYSTEM) != 0);
                    o.put("work", work);
                    o.put("inst", a.getFirstInstallTime());
                    try { PackageInfo pi = c.getPackageManager().getPackageInfo(pkg, 0); o.put("upd", pi.lastUpdateTime); o.put("ver", pi.versionName == null ? "" : pi.versionName); } catch (Exception ignored) { }
                    out.put(o);
                } catch (Exception ignored) { }
            }
        }
        return out.toString();
    }

    /** 押した所（画面の中の四角）から広がるように開く */
    static boolean launch(MainActivity c, String id, Rect from, String fx) {
        LauncherActivityInfo a = find(c, id);
        if (a == null) return false;
        LauncherApps la = (LauncherApps) c.getSystemService(Context.LAUNCHER_APPS_SERVICE);
        android.os.Bundle opt = null;
        try {
            if ("fade".equals(fx)) opt = ActivityOptions.makeCustomAnimation(c, android.R.anim.fade_in, android.R.anim.fade_out).toBundle();
            else if (!"sys".equals(fx) && from != null && from.width() > 0 && c.web != null) {
                // 広がり始める場所は「画面」ではなく web の中の位置で渡す（0.29 までは画面の位置を渡していて、上の帯の分だけ下にずれていた）
                int[] off = new int[2];
                c.web.getLocationOnScreen(off);
                opt = ActivityOptions.makeClipRevealAnimation(c.web, from.left - off[0], from.top - off[1], from.width(), from.height()).toBundle();
            }
        } catch (Exception ignored) { }
        try { la.startMainActivity(a.getComponentName(), a.getUser(), from, opt); return true; } catch (Exception e) {
            try { la.startMainActivity(a.getComponentName(), a.getUser(), null, null); return true; } catch (Exception e2) { return false; }
        }
    }

    static boolean info(Context c, String id) {
        LauncherActivityInfo a = find(c, id);
        if (a == null) return false;
        try { ((LauncherApps) c.getSystemService(Context.LAUNCHER_APPS_SERVICE)).startAppDetailsActivity(a.getComponentName(), a.getUser(), null, null); return true; } catch (Exception e) { return false; }
    }

    /** アンインストール：Android の確認画面を出すだけ。消すかどうかはユーザーが決める */
    static boolean uninstall(Context c, String id) {
        LauncherActivityInfo a = find(c, id);
        if (a == null) return false;
        if ((a.getApplicationInfo().flags & ApplicationInfo.FLAG_SYSTEM) != 0 && (a.getApplicationInfo().flags & ApplicationInfo.FLAG_UPDATED_SYSTEM_APP) == 0) return false;
        Intent i = new Intent(Intent.ACTION_DELETE, Uri.parse("package:" + a.getComponentName().getPackageName())).putExtra(Intent.EXTRA_USER, a.getUser()).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try { c.startActivity(i); return true; } catch (Exception e) { return false; }
    }

    /** アプリのショートカット（長押しのメニュー）。ホームアプリになっている時だけ Android が読ませてくれる */
    static String shortcuts(Context c, String id) {
        JSONArray out = new JSONArray();
        LauncherActivityInfo a = find(c, id);
        LauncherApps la = (LauncherApps) c.getSystemService(Context.LAUNCHER_APPS_SERVICE);
        if (a == null || !la.hasShortcutHostPermission()) return out.toString();
        try {
            LauncherApps.ShortcutQuery q = new LauncherApps.ShortcutQuery();
            q.setPackage(a.getComponentName().getPackageName());
            q.setActivity(a.getComponentName());
            q.setQueryFlags(LauncherApps.ShortcutQuery.FLAG_MATCH_DYNAMIC | LauncherApps.ShortcutQuery.FLAG_MATCH_MANIFEST | LauncherApps.ShortcutQuery.FLAG_MATCH_PINNED);
            List<ShortcutInfo> L = la.getShortcuts(q, a.getUser());
            if (L != null) for (ShortcutInfo s : L) {
                if (!s.isEnabled()) continue;
                JSONObject o = new JSONObject();
                o.put("sid", s.getId());
                o.put("label", String.valueOf(s.getShortLabel() != null ? s.getShortLabel() : s.getLongLabel()));
                o.put("rank", s.getRank());
                out.put(o);
            }
        } catch (Exception ignored) { }
        return out.toString();
    }

    static boolean startShortcut(Context c, String id, String sid) {
        LauncherActivityInfo a = find(c, id);
        LauncherApps la = (LauncherApps) c.getSystemService(Context.LAUNCHER_APPS_SERVICE);
        if (a == null || sid == null || !la.hasShortcutHostPermission()) return false;
        try { la.startShortcut(a.getComponentName().getPackageName(), sid, null, null, a.getUser()); return true; } catch (Exception e) { return false; }
    }

    static String pkgOf(String id) {
        if (id == null) return null;
        int i = id.indexOf(':'), j = id.indexOf('/');
        return i > 0 && j > i ? id.substring(i + 1, j) : null;
    }
}
