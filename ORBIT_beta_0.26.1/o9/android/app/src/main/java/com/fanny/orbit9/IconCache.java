package com.fanny.orbit9;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.LauncherActivityInfo;
import android.content.pm.LauncherApps;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.BitmapDrawable;
import android.graphics.drawable.Drawable;
import android.os.UserHandle;
import android.os.UserManager;
import android.util.LruCache;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.util.List;

/** アプリの絵を PNG にして覚えておく（メモリと端末の中の一時置き場）。HTML は /icon/?id=… で読む */
class IconCache {
    static final int PX = 144;
    final Context c;
    final LruCache<String, byte[]> mem = new LruCache<String, byte[]>(12 * 1024 * 1024) { protected int sizeOf(String k, byte[] v) { return v.length; } };
    final File dir;

    IconCache(Context c) { this.c = c; dir = new File(c.getCacheDir(), "icons"); dir.mkdirs(); }

    /** id は「ユーザー番号:パッケージ/クラス」 */
    byte[] png(String id) { return png(id, null); }

    /** pk＝アイコンパック（無ければ元の絵）。パックに対応が無いアプリは元の絵 */
    byte[] png(String id, String pk) { return png(id, pk, null); }

    /** dr＝パックの中の絵の名前（1つだけ差し替える時。id は無くてよい） */
    byte[] png(String id, String pk, String dr) {
        if (pk != null && (pk.isEmpty() || pk.length() > 200)) pk = null;
        if (dr != null) {
            if (pk == null || !IconPack.okName(dr)) return null;
            final String key = "dr|" + pk + "|" + dr;
            byte[] b = mem.get(key); if (b != null) return b;
            IconPack p = IconPack.get(c, pk); if (p == null) return null;
            b = toPng(p.byName(dr, c.getResources().getDisplayMetrics().densityDpi), PX);
            if (b != null) mem.put(key, b);
            return b;
        }
        if (id == null || id.length() > 400) return null;
        final String key = pk == null ? id : id + "|" + pk;
        byte[] b = mem.get(key);
        if (b != null) return b;
        File f = new File(dir, Integer.toHexString(key.hashCode()) + "_" + key.length() + ".png");
        if (f.exists()) { try (FileInputStream in = new FileInputStream(f)) { b = new byte[(int) f.length()]; int r = 0; while (r < b.length) { int n = in.read(b, r, b.length - r); if (n < 0) break; r += n; } mem.put(key, b); return b; } catch (Exception ignored) { } }
        LauncherActivityInfo ai = Apps.find(c, id);
        if (ai == null) return null;
        int dpi = c.getResources().getDisplayMetrics().densityDpi;
        Drawable d = null;
        if (pk != null) { IconPack p = IconPack.get(c, pk); if (p != null) { d = p.icon(ai.getComponentName().getPackageName() + "/" + ai.getComponentName().getClassName(), dpi); if (d != null) d = c.getPackageManager().getUserBadgedIcon(d, ai.getUser()); } }
        if (d == null) d = ai.getBadgedIcon(dpi);
        b = toPng(d, PX);
        if (b == null) return null;
        mem.put(key, b);
        try (FileOutputStream o = new FileOutputStream(f)) { o.write(b); } catch (Exception ignored) { }
        return b;
    }

    static byte[] toPng(Drawable d, int px) {
        if (d == null) return null;
        try {
            Bitmap bm = Bitmap.createBitmap(px, px, Bitmap.Config.ARGB_8888);
            Canvas cv = new Canvas(bm);
            d.setBounds(0, 0, px, px);
            d.draw(cv);
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            bm.compress(Bitmap.CompressFormat.PNG, 100, o);
            bm.recycle();
            return o.toByteArray();
        } catch (Exception e) { return null; }
    }

    void forget(String pkg) {
        synchronized (IconPack.class) { IconPack.LOADED.remove(pkg); }
        for (String k : mem.snapshot().keySet()) if (k.contains(":" + pkg + "/")) mem.remove(k);
        File[] fs = dir.listFiles(); if (fs != null) for (File f : fs) f.delete();
    }

    void trim() { mem.evictAll(); }
}
