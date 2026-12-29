package com.fanny.orbit9;

import android.app.Activity;
import android.os.Bundle;

/** アイコンから開く時の入口（0.30）。画面は出さず、ORBIT のホームを正しい形で開いてすぐ終わる（理由は Manifest と MainActivity.openHome） */
public class OpenActivity extends Activity {
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        MainActivity.openHome(this, null, false);
        finish();
    }
}
