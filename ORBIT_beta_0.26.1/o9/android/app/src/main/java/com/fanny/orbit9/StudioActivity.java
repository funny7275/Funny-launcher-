package com.fanny.orbit9;

/**
 * ORBIT Studio：ORBIT のすべての設定を扱う、アプリ一覧から開く別の入口。
 * 中身は同じ WebView の仕組みで studio.html を読む。保存先（localStorage）はホームと同じなので、
 * Studio で「適用」した物は、ホームに戻った時（onResume）に読み直される。
 * ウィジェットの受け口・知らせの宛先にはならない（isHome=false）。
 */
public class StudioActivity extends MainActivity {
    @Override String page() { return "/studio.html"; }
    @Override boolean isHome() { return false; }

    /** 最近のアプリ（タブ）で透けないよう、Studio の窓は必ず不透明にする */
    @Override protected void onCreate(android.os.Bundle b) {
        super.onCreate(b);
        try {
            getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_SHOW_WALLPAPER);
            getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(0xFF0B0D13));
            if (root != null) root.setBackgroundColor(0xFF0B0D13);
            if (web != null) web.setBackgroundColor(0xFF0B0D13);
            setTaskDescription(new android.app.ActivityManager.TaskDescription("ORBIT Studio", null, 0xFF0B0D13));
        } catch (Exception ignored) { }
    }
}
