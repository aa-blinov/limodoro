package cloud.timer.neo;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;

import java.io.File;

public class TimerService extends Service {
    public static final String CH_LOW = "mono_timer";
    public static final String CH_ALARM = "mono_alarm";
    public static final String PREFS = "mono";

    private final Handler handler = new Handler();
    private long endAt = 0;
    private boolean soundOn = true;
    private boolean vibOn = true;
    private boolean done = false;
    private String soundId = "chime";
    private String label = "фокус";
    private MediaPlayer player;
    private PowerManager.WakeLock wakeLock;

    private final Runnable ticker = new Runnable() {
        @Override
        public void run() {
            if (done) return;
            long rem = endAt - System.currentTimeMillis();
            if (rem <= 0) { finishAlarm(); return; }
            notifyProgress(rem);
            handler.postDelayed(this, 1000);
        }
    };

    @Override
    public void onCreate() {
        super.onCreate();
        createChannels();
        try {
            PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
            if (pm != null) {
                wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "mono:timer");
                wakeLock.setReferenceCounted(false);
            }
        } catch (Exception e) {}
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (player != null) {
            try { player.release(); } catch (Exception e) {}
            player = null;
        }
        try {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null) nm.cancel(2);
        } catch (Exception e) {}

        if (intent != null) {
            String l = intent.getStringExtra("label");
            if (l != null && l.length() > 0) label = l;
            soundId = intent.getStringExtra("sound");
            if (soundId == null || soundId.length() == 0) soundId = "chime";
            soundOn = intent.getBooleanExtra("soundOn", true);
            vibOn = intent.getBooleanExtra("vibOn", true);
            long remain = (long) intent.getDoubleExtra("remain", 0);
            endAt = System.currentTimeMillis() + Math.max(0, remain);
        }
        done = false;
        if (wakeLock != null && !wakeLock.isHeld()) wakeLock.acquire();
        startForeground(1, progressNotification(Math.max(0, endAt - System.currentTimeMillis())));
        handler.removeCallbacks(ticker);
        handler.post(ticker);
        return START_NOT_STICKY;
    }

    @Override
    public void onDestroy() {
        done = true;
        handler.removeCallbacks(ticker);
        try { stopForeground(true); } catch (Exception e) {}
        if (wakeLock != null && wakeLock.isHeld()) {
            try { wakeLock.release(); } catch (Exception e) {}
        }
        if (player != null) {
            try { player.release(); } catch (Exception e) {}
            player = null;
        }
        super.onDestroy();
    }

    private void createChannels() {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm == null) return;
        NotificationChannel low = new NotificationChannel(CH_LOW, "Таймер", NotificationManager.IMPORTANCE_LOW);
        low.setSound(null, null);
        low.enableVibration(false);
        low.setShowBadge(false);
        NotificationChannel alarm = new NotificationChannel(CH_ALARM, "Сигнал таймера", NotificationManager.IMPORTANCE_HIGH);
        alarm.setSound(null, null);
        alarm.enableVibration(false);
        alarm.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(low);
        nm.createNotificationChannel(alarm);
    }

    private PendingIntent openIntent() {
        Intent i = new Intent(this, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getActivity(this, 0, i, flags);
    }

    private Notification progressNotification(long rem) {
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) b = new Notification.Builder(this, CH_LOW);
        else b = new Notification.Builder(this);
        b.setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                .setContentTitle("Limodoro")
                .setContentText(label + " · " + fmt(rem))
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setShowWhen(false)
                .setContentIntent(openIntent());
        if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_LOW);
        return b.build();
    }

    private void notifyProgress(long rem) {
        try {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null) nm.notify(1, progressNotification(rem));
        } catch (Exception e) {}
    }

    private void finishAlarm() {
        done = true;
        handler.removeCallbacks(ticker);
        try {
            SharedPreferences sp = getSharedPreferences(PREFS, MODE_PRIVATE);
            sp.edit().putBoolean("native_alarm", true).apply();
        } catch (Exception e) {}
        try {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null) {
                nm.cancel(1);
                nm.notify(2, alarmNotification());
            }
        } catch (Exception e) {}
        stopForeground(true);
        if (vibOn) vibrate();
        if (!soundOn) { stopSelf(); return; }
        if (!playAlarm()) stopSelf();
    }

    private Notification alarmNotification() {
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) b = new Notification.Builder(this, CH_ALARM);
        else b = new Notification.Builder(this);
        b.setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                .setContentTitle("Limodoro · время вышло")
                .setContentText(label + " завершён — можно отдохнуть")
                .setAutoCancel(true)
                .setContentIntent(openIntent());
        if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_HIGH);
        return b.build();
    }

    private boolean playAlarm() {
        try {
            player = new MediaPlayer();
            AudioAttributes attrs = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build();
            player.setAudioAttributes(attrs);
            File custom = findCustomSound();
            if (custom != null) {
                player.setDataSource(this, Uri.fromFile(custom));
            } else {
                String asset = soundId;
                if ("custom".equals(asset)) asset = "chime";
                AssetFileDescriptor afd = getAssets().openFd("sounds/" + asset + ".wav");
                player.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
                afd.close();
            }
            player.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
                @Override
                public void onCompletion(MediaPlayer mp) { doneStop(); }
            });
            player.setOnErrorListener(new MediaPlayer.OnErrorListener() {
                @Override
                public boolean onError(MediaPlayer mp, int what, int extra) { doneStop(); return true; }
            });
            player.prepare();
            player.start();
            handler.postDelayed(new Runnable() {
                @Override
                public void run() { if (player == null) stopSelf(); }
            }, 15000);
            return true;
        } catch (Exception e) {
            doneStop();
            return false;
        }
    }

    private void doneStop() {
        if (player != null) {
            try { player.release(); } catch (Exception e) {}
            player = null;
        }
        stopSelf();
    }

    private void vibrate() {
        try {
            Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
            if (v == null) return;
            long[] pattern = new long[]{0, 50, 90, 50, 90, 140};
            if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(pattern, -1));
            else v.vibrate(pattern, -1);
        } catch (Exception e) {}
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

    private static String fmt(long ms) {
        long s = Math.max(0, (ms + 999) / 1000);
        long m = s / 60;
        s = s % 60;
        return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
    }
}
