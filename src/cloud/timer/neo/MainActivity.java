package cloud.timer.neo;

import android.app.Activity;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.AssetFileDescriptor;
import android.graphics.Color;
import android.media.AudioAttributes;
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
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

public class MainActivity extends Activity {
    public static volatile boolean appInForeground = false;

    private WebView web;
    private MediaPlayer soundPlayer;
    private ValueCallback<Uri[]> fileChooserCallback;
    private static final int LIGHT_NAV = 0x00000010;
    private static final int REQ_SOUND = 1001;
    private static final int REQ_FILE_CHOOSER = 1002;
    private static final int REQ_NOTIF = 200;
    private static final String KEY_THEME_DARK = "last_theme_dark";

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
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileChooserCallback != null) {
                    fileChooserCallback.onReceiveValue(null);
                    fileChooserCallback = null;
                }
                fileChooserCallback = callback;
                try {
                    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("*/*");
                    i.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/json", "text/plain", "*/*"});
                    startActivityForResult(i, REQ_FILE_CHOOSER);
                    return true;
                } catch (Exception e) {
                    fileChooserCallback = null;
                    return false;
                }
            }
        });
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
                final boolean dark = "dark".equals(t);
                try {
                    SharedPreferences sp = getSharedPreferences(TimerService.PREFS, MODE_PRIVATE);
                    sp.edit().putBoolean(KEY_THEME_DARK, dark).apply();
                } catch (Exception e) {}
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        applyBars(dark);
                    }
                });
            }

            @JavascriptInterface
            public void buzz(final String csv) {
                doBuzz(csv, 1f);
            }

            @JavascriptInterface
            public void buzzPower(final String csv, final float power) {
                doBuzz(csv, power);
            }

            @JavascriptInterface
            public void share(final String text) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        try {
                            Intent i = new Intent(Intent.ACTION_SEND);
                            i.setType("text/plain");
                            i.putExtra(Intent.EXTRA_TEXT, text);
                            startActivity(Intent.createChooser(i, "Поделиться"));
                        } catch (Exception e) {}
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
                        playSoundNow("custom");
                    }
                });
            }

            @JavascriptInterface
            public void playSound(final String soundId) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        playSoundNow(soundId);
                    }
                });
            }

            @JavascriptInterface
            public boolean startTimer(final String label, final String phase, final double remain,
                                      final String sound, final boolean soundOn, final boolean vibOn,
                                      final float vibPower) {
                ensureNotifPermission();
                try {
                    Intent svc = new Intent(MainActivity.this, TimerService.class);
                    svc.setAction(TimerService.ACTION_START);
                    svc.putExtra("label", label);
                    svc.putExtra("phase", phase);
                    svc.putExtra("remain", remain);
                    svc.putExtra("sound", TimerService.sanitizeSound(sound));
                    svc.putExtra("soundOn", soundOn);
                    svc.putExtra("vibOn", vibOn);
                    svc.putExtra("vibPower", vibPower);
                    if (Build.VERSION.SDK_INT >= 26) startForegroundService(svc);
                    else startService(svc);
                    return true;
                } catch (Exception e) {
                    return false;
                }
            }

            @JavascriptInterface
            public void updateTimerConfig(final String sound, final boolean soundOn,
                                          final boolean vibOn, final float vibPower) {
                try {
                    SharedPreferences sp = getSharedPreferences(TimerService.PREFS, MODE_PRIVATE);
                    if (!sp.getBoolean(TimerService.KEY_ACTIVE, false)) return;
                    Intent svc = new Intent(MainActivity.this, TimerService.class);
                    svc.setAction(TimerService.ACTION_UPDATE_CONFIG);
                    svc.putExtra("sound", TimerService.sanitizeSound(sound));
                    svc.putExtra("soundOn", soundOn);
                    svc.putExtra("vibOn", vibOn);
                    svc.putExtra("vibPower", vibPower);
                    startService(svc);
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
                    boolean v = sp.getBoolean(TimerService.KEY_NATIVE_ALARM, false);
                    if (v) {
                        sp.edit().putBoolean(TimerService.KEY_NATIVE_ALARM, false).commit();
                        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                        if (nm != null) nm.cancel(2);
                        try { stopService(new Intent(MainActivity.this, TimerService.class)); } catch (Exception e) {}
                    }
                    return v;
                } catch (Exception e) {
                    return false;
                }
            }

            @JavascriptInterface
            public boolean hasNotifPermission() {
                if (Build.VERSION.SDK_INT < 33) return true;
                try {
                    return checkSelfPermission("android.permission.POST_NOTIFICATIONS") == PackageManager.PERMISSION_GRANTED;
                } catch (Exception e) {
                    return true;
                }
            }

            @JavascriptInterface
            public void requestNotifPermission() {
                if (Build.VERSION.SDK_INT < 33) return;
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        try {
                            requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, REQ_NOTIF);
                        } catch (Exception e) {}
                    }
                });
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

        boolean savedDark = true;
        try {
            SharedPreferences sp = getSharedPreferences(TimerService.PREFS, MODE_PRIVATE);
            savedDark = sp.getBoolean(KEY_THEME_DARK, true);
        } catch (Exception e) {}
        applyBars(savedDark);
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    protected void onResume() {
        super.onResume();
        appInForeground = true;
        if (web != null) {
            web.evaluateJavascript("window.__refreshNotifUI && window.__refreshNotifUI()", null);
        }
    }

    @Override
    protected void onPause() {
        appInForeground = false;
        super.onPause();
    }

    private void doBuzz(String csv, float power) {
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
                int amp = power <= 0.5f ? 140 : 255;
                int[] amps = new int[pattern.length];
                for (int i = 1; i < pattern.length; i += 2) amps[i] = amp;
                v.vibrate(VibrationEffect.createWaveform(pattern, amps, -1));
            } else {
                v.vibrate(pattern, -1);
            }
        } catch (Exception e) {}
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
                    try {
                        requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, REQ_NOTIF);
                    } catch (Exception e) {}
                }
            });
        } catch (Exception e) {}
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_NOTIF && web != null) {
            web.evaluateJavascript("window.__refreshNotifUI && window.__refreshNotifUI()", null);
        }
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
                String name = f.getName();
                if (name.startsWith("custom_sound.") && !name.endsWith(".tmp")) return f;
            }
        }
        return null;
    }

    private void releaseSoundPlayer() {
        if (soundPlayer != null) {
            try {
                if (soundPlayer.isPlaying()) soundPlayer.stop();
            } catch (Exception e) {}
            try { soundPlayer.release(); } catch (Exception e) {}
            soundPlayer = null;
        }
    }

    private void playSoundNow(String soundId) {
        try {
            releaseSoundPlayer();
            String safeId = TimerService.sanitizeSound(soundId);
            MediaPlayer mp = new MediaPlayer();
            AudioAttributes attrs = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build();
            mp.setAudioAttributes(attrs);

            File custom = "custom".equals(safeId) ? findCustomSound() : null;
            if (custom != null) {
                mp.setDataSource(this, Uri.fromFile(custom));
            } else {
                String asset = "custom".equals(safeId) ? "chime" : safeId;
                AssetFileDescriptor afd = getAssets().openFd("sounds/" + asset + ".wav");
                mp.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
                afd.close();
            }
            mp.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
                @Override
                public void onCompletion(MediaPlayer m) {
                    try { m.release(); } catch (Exception e) {}
                    if (soundPlayer == m) soundPlayer = null;
                }
            });
            mp.setOnErrorListener(new MediaPlayer.OnErrorListener() {
                @Override
                public boolean onError(MediaPlayer m, int what, int extra) {
                    try { m.release(); } catch (Exception e) {}
                    if (soundPlayer == m) soundPlayer = null;
                    return true;
                }
            });
            mp.prepare();
            soundPlayer = mp;
            mp.start();
        } catch (Exception e) {
            releaseSoundPlayer();
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_FILE_CHOOSER) {
            Uri[] results = null;
            if (resultCode == RESULT_OK && data != null && data.getData() != null) {
                results = new Uri[]{data.getData()};
            }
            if (fileChooserCallback != null) {
                fileChooserCallback.onReceiveValue(results);
                fileChooserCallback = null;
            }
            return;
        }
        if (requestCode == REQ_SOUND) {
            if (resultCode == RESULT_OK && data != null && data.getData() != null) {
                final Uri uri = data.getData();
                new Thread(new Runnable() {
                    @Override
                    public void run() {
                        final String name = importSound(uri);
                        runOnUiThread(new Runnable() {
                            @Override
                            public void run() {
                                notifySound(name);
                            }
                        });
                    }
                }).start();
            } else {
                notifySound(null);
            }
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

        File tmp = new File(getFilesDir(), "custom_sound.tmp");
        File out = new File(getFilesDir(), "custom_sound." + ext);
        InputStream in = null;
        OutputStream fo = null;
        try {
            in = getContentResolver().openInputStream(uri);
            if (in == null) return null;
            fo = new FileOutputStream(tmp);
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
            fo.close();
            fo = null;
            in.close();
            in = null;
            if (total <= 0) {
                tmp.delete();
                return null;
            }
            File[] files = getFilesDir().listFiles();
            if (files != null) {
                for (File f : files) {
                    String fname = f.getName();
                    if (fname.startsWith("custom_sound.") && !fname.endsWith(".tmp")) {
                        f.delete();
                    }
                }
            }
            if (!tmp.renameTo(out)) {
                tmp.delete();
                return null;
            }
        } catch (Exception e) {
            tmp.delete();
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
        appInForeground = false;
        releaseSoundPlayer();
        if (fileChooserCallback != null) {
            fileChooserCallback.onReceiveValue(null);
            fileChooserCallback = null;
        }
        if (web != null) {
            try {
                web.removeJavascriptInterface("NativeBridge");
                web.stopLoading();
                web.destroy();
            } catch (Exception e) {}
            web = null;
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
