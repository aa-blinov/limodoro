package cloud.timer.neo;

import android.app.Activity;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.OpenableColumns;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

public class MainActivity extends Activity {
    private WebView web;
    private MediaPlayer customPlayer;
    private static final int LIGHT_NAV = 0x00000010;
    private static final int REQ_SOUND = 1001;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportZoom(false);
        s.setAllowFileAccess(true);
        web.setWebViewClient(new WebViewClient());
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.setLongClickable(false);
        web.setOnLongClickListener(new View.OnLongClickListener() {
            @Override
            public boolean onLongClick(View v) {
                return true;
            }
        });

        web.addJavascriptInterface(new Object() {
            @JavascriptInterface
            public void setTheme(final String t) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        applyBars("dark".equals(t));
                    }
                });
            }

            @JavascriptInterface
            public void buzz(final String csv) {
                if (csv == null || csv.isEmpty()) return;
                try {
                    String[] parts = csv.split(",");
                    long[] pattern = new long[parts.length];
                    long total = 0;
                    for (int i = 0; i < parts.length; i++) {
                        long v = Long.parseLong(parts[i].trim());
                        if (v < 0) v = 0;
                        pattern[i] = v;
                        total += v;
                    }
                    if (total <= 0) return;
                    Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
                    if (v == null) return;
                    if (Build.VERSION.SDK_INT >= 26) {
                        int[] amps = new int[pattern.length];
                        for (int i = 1; i < pattern.length; i += 2) amps[i] = 255;
                        v.vibrate(VibrationEffect.createWaveform(pattern, amps, -1));
                    } else v.vibrate(pattern, -1);
                } catch (Exception e) {}
            }

            @JavascriptInterface
            public void share(final String text) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        Intent i = new Intent(Intent.ACTION_SEND);
                        i.setType("text/plain");
                        i.putExtra(Intent.EXTRA_TEXT, text);
                        startActivity(Intent.createChooser(i, "Поделиться"));
                    }
                });
            }

            @JavascriptInterface
            public boolean hasCustomSound() {
                return findCustomSound() != null;
            }

            @JavascriptInterface
            public void playCustomSound() {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        playCustomNow();
                    }
                });
            }

            @JavascriptInterface
            public void startTimer(final String label, final double remain, final String sound, final boolean soundOn, final boolean vibOn) {
                ensureNotifPermission();
                try {
                    Intent svc = new Intent(MainActivity.this, TimerService.class);
                    svc.putExtra("label", label);
                    svc.putExtra("remain", remain);
                    svc.putExtra("sound", sound);
                    svc.putExtra("soundOn", soundOn);
                    svc.putExtra("vibOn", vibOn);
                    if (Build.VERSION.SDK_INT >= 26) startForegroundService(svc);
                    else startService(svc);
                } catch (Exception e) {}
            }

            @JavascriptInterface
            public void stopTimer() {
                try { stopService(new Intent(MainActivity.this, TimerService.class)); } catch (Exception e) {}
            }

            @JavascriptInterface
            public boolean consumeNativeAlarm() {
                try {
                    SharedPreferences sp = getSharedPreferences(TimerService.PREFS, MODE_PRIVATE);
                    boolean v = sp.getBoolean("native_alarm", false);
                    if (v) {
                        sp.edit().putBoolean("native_alarm", false).apply();
                        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                        if (nm != null) nm.cancel(2);
                    }
                    return v;
                } catch (Exception e) {
                    return false;
                }
            }

            @JavascriptInterface
            public void pickSound() {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        try {
                            Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                            i.addCategory(Intent.CATEGORY_OPENABLE);
                            i.setType("audio/*");
                            startActivityForResult(i, REQ_SOUND);
                        } catch (Exception e) {
                            notifySound(null);
                        }
                    }
                });
            }
        }, "NativeBridge");

        boolean night = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        applyBars(night);
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    private void ensureNotifPermission() {
        if (Build.VERSION.SDK_INT < 33) return;
        try {
            if (checkSelfPermission("android.permission.POST_NOTIFICATIONS") == PackageManager.PERMISSION_GRANTED) return;
            SharedPreferences sp = getSharedPreferences(TimerService.PREFS, MODE_PRIVATE);
            if (sp.getBoolean("notif_asked", false)) return;
            sp.edit().putBoolean("notif_asked", true).apply();
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try { requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 200); } catch (Exception e) {}
                }
            });
        } catch (Exception e) {}
    }

    private void applyBars(boolean dark) {
        int color = Color.parseColor(dark ? "#13171f" : "#f5f5ef");
        getWindow().setStatusBarColor(color);
        getWindow().setNavigationBarColor(color);
        if (web != null) web.setBackgroundColor(color);

        int flags = getWindow().getDecorView().getSystemUiVisibility();
        if (dark) {
            flags &= ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            if (Build.VERSION.SDK_INT >= 26) flags &= ~LIGHT_NAV;
        } else {
            flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            if (Build.VERSION.SDK_INT >= 26) flags |= LIGHT_NAV;
        }
        getWindow().getDecorView().setSystemUiVisibility(flags);
    }

    private File findCustomSound() {
        File[] files = getFilesDir().listFiles();
        if (files != null) {
            for (File f : files) {
                if (f.getName().startsWith("custom_sound.")) return f;
            }
        }
        return null;
    }

    private void playCustomNow() {
        File f = findCustomSound();
        if (f == null) return;
        try {
            if (customPlayer != null) {
                customPlayer.release();
                customPlayer = null;
            }
            customPlayer = MediaPlayer.create(this, Uri.fromFile(f));
            if (customPlayer == null) return;
            customPlayer.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
                @Override
                public void onCompletion(MediaPlayer mp) {
                    mp.release();
                    if (customPlayer == mp) customPlayer = null;
                }
            });
            customPlayer.start();
        } catch (Exception e) {
            customPlayer = null;
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_SOUND) {
            String name = null;
            if (resultCode == RESULT_OK && data != null && data.getData() != null) {
                name = importSound(data.getData());
            }
            notifySound(name);
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    private String importSound(Uri uri) {
        String display = null;
        try (android.database.Cursor c = getContentResolver().query(uri, null, null, null, null)) {
            if (c != null && c.moveToFirst()) {
                int idx = c.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (idx >= 0) display = c.getString(idx);
            }
        } catch (Exception e) {}

        String mime = null;
        try { mime = getContentResolver().getType(uri); } catch (Exception e) {}
        String ext = "mp3";
        if (mime != null) {
            if (mime.contains("ogg")) ext = "ogg";
            else if (mime.contains("wav") || mime.contains("x-wav")) ext = "wav";
            else if (mime.contains("mp4") || mime.contains("m4a") || mime.contains("aac")) ext = "m4a";
            else if (mime.contains("mpeg") || mime.contains("mp3")) ext = "mp3";
        }

        File old = findCustomSound();
        if (old != null) old.delete();
        File out = new File(getFilesDir(), "custom_sound." + ext);
        InputStream in = null;
        OutputStream fo = null;
        try {
            in = getContentResolver().openInputStream(uri);
            if (in == null) return null;
            fo = new FileOutputStream(out);
            byte[] buf = new byte[8192];
            int n;
            long total = 0;
            while ((n = in.read(buf)) > 0) {
                total += n;
                if (total > 20L * 1024 * 1024) {
                    throw new Exception("too large");
                }
                fo.write(buf, 0, n);
            }
            fo.flush();
        } catch (Exception e) {
            out.delete();
            return null;
        } finally {
            try { if (in != null) in.close(); } catch (Exception e) {}
            try { if (fo != null) fo.close(); } catch (Exception e) {}
        }
        return display != null ? display : out.getName();
    }

    private void notifySound(String name) {
        if (web == null) return;
        String js = "window.__soundPicked && window.__soundPicked(" +
                (name == null ? "null" : JSONObject.quote(name)) + ")";
        web.evaluateJavascript(js, null);
    }

    @Override
    protected void onDestroy() {
        if (customPlayer != null) {
            try { customPlayer.release(); } catch (Exception e) {}
            customPlayer = null;
        }
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        web.evaluateJavascript("(window.__back ? window.__back() : false)", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String value) {
                if (!"true".equals(value)) finish();
            }
        });
    }
}
