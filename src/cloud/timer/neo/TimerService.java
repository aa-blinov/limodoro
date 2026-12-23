package cloud.timer.neo;

import android.app.AlarmManager;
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
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;

import java.io.File;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

public class TimerService extends Service {
    public static final String CH_LOW = "mono_timer";
    public static final String CH_ALARM = "mono_alarm";
    public static final String PREFS = "mono";

    public static final String ACTION_START = "cloud.timer.neo.START";
    public static final String ACTION_UPDATE_CONFIG = "cloud.timer.neo.UPDATE_CONFIG";
    public static final String ACTION_ALARM_FIRE = "cloud.timer.neo.ALARM_FIRE";
    public static final String ACTION_DISMISS_ALARM = "cloud.timer.neo.DISMISS_ALARM";

    public static final String KEY_ACTIVE = "timer_active";
    private static final String KEY_END_ELAPSED = "timer_end_elapsed";
    private static final String KEY_END_WALL = "timer_end_wall";
    private static final String KEY_LABEL = "timer_label";
    private static final String KEY_PHASE = "timer_phase";
    private static final String KEY_SOUND = "timer_sound";
    private static final String KEY_SOUND_ON = "timer_sound_on";
    private static final String KEY_VIB_ON = "timer_vib_on";
    private static final String KEY_VIB_POWER = "timer_vib_power";
    public static final String KEY_NATIVE_ALARM = "native_alarm";

    private static final int NOTIF_PROGRESS_ID = 1;
    private static final int NOTIF_ALARM_ID = 2;
    private static final int REQ_ALARM = 101;
    private static final int REQ_DISMISS = 102;
    private static final long ALARM_MAX_MS = 15000L;
    private static final long WAKELOCK_MS = 20000L;

    private static final Set<String> VALID_SOUNDS = new HashSet<String>(
            Arrays.asList("chime", "bell", "marimba", "digital", "gong", "birds", "custom")
    );

    private final Handler handler = new Handler(Looper.getMainLooper());
    private long endElapsed = 0;
    private long endWall = 0;
    private boolean soundOn = true;
    private boolean vibOn = true;
    private float vibPower = 1f;
    private boolean done = false;
    private boolean active = false;
    private String phase = "focus";
    private String soundId = "chime";
    private String label = "фокус";
    private MediaPlayer player;
    private PowerManager.WakeLock wakeLock;

    private final Runnable finishRunnable = new Runnable() {
        @Override
        public void run() {
            finishAlarm();
        }
    };

    private final Runnable stopAlarmRunnable = new Runnable() {
        @Override
        public void run() {
            doneStop();
        }
    };

    private final Runnable legacyTickRunnable = new Runnable() {
        @Override
        public void run() {
            if (done || !active) return;
            long rem = endElapsed - SystemClock.elapsedRealtime();
            if (rem <= 0) {
                finishAlarm();
                return;
            }
            notifyProgress(endWall, rem);
            handler.postDelayed(this, Math.min(15000L, rem));
        }
    };

    public static String sanitizeSound(String id) {
        if (id != null && VALID_SOUNDS.contains(id)) return id;
        return "chime";
    }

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
        String action = intent != null ? intent.getAction() : null;

        if (ACTION_DISMISS_ALARM.equals(action)) {
            clearPersistedActive();
            cancelScheduledAlarm();
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null) {
                nm.cancel(NOTIF_ALARM_ID);
                nm.cancel(NOTIF_PROGRESS_ID);
            }
            done = true;
            active = false;
            handler.removeCallbacks(finishRunnable);
            handler.removeCallbacks(legacyTickRunnable);
            handler.removeCallbacks(stopAlarmRunnable);
            try { stopForeground(true); } catch (Exception e) {}
            doneStop();
            return START_NOT_STICKY;
        }

        if (ACTION_UPDATE_CONFIG.equals(action)) {
            loadPersisted();
            if (intent != null) {
                if (intent.hasExtra("sound")) soundId = sanitizeSound(intent.getStringExtra("sound"));
                if (intent.hasExtra("soundOn")) soundOn = intent.getBooleanExtra("soundOn", soundOn);
                if (intent.hasExtra("vibOn")) vibOn = intent.getBooleanExtra("vibOn", vibOn);
                if (intent.hasExtra("vibPower")) vibPower = intent.getFloatExtra("vibPower", vibPower);
                persistConfig();
            }
            return active ? START_STICKY : START_NOT_STICKY;
        }

        if (ACTION_ALARM_FIRE.equals(action)) {
            loadPersisted();
            if (!active || done) {
                // Must briefly satisfy startForeground on API 26+ when launched via getForegroundService
                if (Build.VERSION.SDK_INT >= 26) {
                    try {
                        startForeground(NOTIF_PROGRESS_ID, progressNotification(System.currentTimeMillis(), 0));
                        stopForeground(true);
                    } catch (Exception e) {}
                }
                stopSelf();
                return START_NOT_STICKY;
            }
            if (Build.VERSION.SDK_INT >= 26) {
                try {
                    startForeground(NOTIF_PROGRESS_ID, progressNotification(endWall, 0));
                } catch (Exception e) {}
            }
            finishAlarm();
            return START_NOT_STICKY;
        }

        if (intent == null) {
            // Sticky restart after OS process kill
            loadPersisted();
            if (!active) {
                stopSelf();
                return START_NOT_STICKY;
            }
            long rem = endElapsed - SystemClock.elapsedRealtime();
            if (rem <= 0) {
                if (Build.VERSION.SDK_INT >= 26) {
                    try {
                        startForeground(NOTIF_PROGRESS_ID, progressNotification(endWall, 0));
                    } catch (Exception e) {}
                }
                finishAlarm();
                return START_NOT_STICKY;
            }
            done = false;
            startForeground(NOTIF_PROGRESS_ID, progressNotification(endWall, rem));
            scheduleAlarm(endElapsed);
            scheduleHandlers(rem);
            return START_STICKY;
        }

        // ACTION_START
        handler.removeCallbacks(finishRunnable);
        handler.removeCallbacks(legacyTickRunnable);
        handler.removeCallbacks(stopAlarmRunnable);
        releasePlayer();
        cancelScheduledAlarm();

        try {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null) nm.cancel(NOTIF_ALARM_ID);
        } catch (Exception e) {}

        String l = intent.getStringExtra("label");
        label = (l != null && l.length() > 0) ? l : "фокус";
        String p = intent.getStringExtra("phase");
        phase = ("short".equals(p) || "long".equals(p)) ? p : "focus";
        soundId = sanitizeSound(intent.getStringExtra("sound"));
        soundOn = intent.getBooleanExtra("soundOn", true);
        vibOn = intent.getBooleanExtra("vibOn", true);
        vibPower = intent.getFloatExtra("vibPower", 1f);
        long remain = Math.max(0L, (long) intent.getDoubleExtra("remain", 0));

        endElapsed = SystemClock.elapsedRealtime() + remain;
        endWall = System.currentTimeMillis() + remain;
        done = false;
        active = true;

        try {
            SharedPreferences sp = getSharedPreferences(PREFS, MODE_PRIVATE);
            sp.edit()
                    .putBoolean(KEY_ACTIVE, true)
                    .putBoolean(KEY_NATIVE_ALARM, false)
                    .putLong(KEY_END_ELAPSED, endElapsed)
                    .putLong(KEY_END_WALL, endWall)
                    .putString(KEY_LABEL, label)
                    .putString(KEY_PHASE, phase)
                    .putString(KEY_SOUND, soundId)
                    .putBoolean(KEY_SOUND_ON, soundOn)
                    .putBoolean(KEY_VIB_ON, vibOn)
                    .putFloat(KEY_VIB_POWER, vibPower)
                    .apply();
        } catch (Exception e) {}

        startForeground(NOTIF_PROGRESS_ID, progressNotification(endWall, remain));
        scheduleAlarm(endElapsed);
        scheduleHandlers(remain);
        return START_STICKY;
    }

    private void scheduleHandlers(long remainMs) {
        handler.removeCallbacks(finishRunnable);
        handler.removeCallbacks(legacyTickRunnable);
        handler.postDelayed(finishRunnable, Math.max(0L, remainMs));
        if (Build.VERSION.SDK_INT < 24 && remainMs > 0) {
            handler.postDelayed(legacyTickRunnable, Math.min(15000L, remainMs));
        }
    }

    private void persistConfig() {
        try {
            SharedPreferences sp = getSharedPreferences(PREFS, MODE_PRIVATE);
            sp.edit()
                    .putString(KEY_SOUND, soundId)
                    .putBoolean(KEY_SOUND_ON, soundOn)
                    .putBoolean(KEY_VIB_ON, vibOn)
                    .putFloat(KEY_VIB_POWER, vibPower)
                    .apply();
        } catch (Exception e) {}
    }

    private void loadPersisted() {
        try {
            SharedPreferences sp = getSharedPreferences(PREFS, MODE_PRIVATE);
            active = sp.getBoolean(KEY_ACTIVE, false);
            endElapsed = sp.getLong(KEY_END_ELAPSED, 0L);
            endWall = sp.getLong(KEY_END_WALL, 0L);
            label = sp.getString(KEY_LABEL, "фокус");
            phase = sp.getString(KEY_PHASE, "focus");
            soundId = sanitizeSound(sp.getString(KEY_SOUND, "chime"));
            soundOn = sp.getBoolean(KEY_SOUND_ON, true);
            vibOn = sp.getBoolean(KEY_VIB_ON, true);
            vibPower = sp.getFloat(KEY_VIB_POWER, 1f);
        } catch (Exception e) {
            active = false;
        }
    }

    private void clearPersistedActive() {
        try {
            SharedPreferences sp = getSharedPreferences(PREFS, MODE_PRIVATE);
            sp.edit().putBoolean(KEY_ACTIVE, false).apply();
        } catch (Exception e) {}
    }

    private PendingIntent alarmPendingIntent() {
        Intent i = new Intent(this, TimerService.class);
        i.setAction(ACTION_ALARM_FIRE);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        if (Build.VERSION.SDK_INT >= 26) {
            return PendingIntent.getForegroundService(this, REQ_ALARM, i, flags);
        }
        return PendingIntent.getService(this, REQ_ALARM, i, flags);
    }

    private PendingIntent dismissPendingIntent() {
        Intent i = new Intent(this, TimerService.class);
        i.setAction(ACTION_DISMISS_ALARM);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getService(this, REQ_DISMISS, i, flags);
    }

    private void scheduleAlarm(long triggerElapsed) {
        try {
            AlarmManager am = (AlarmManager) getSystemService(ALARM_SERVICE);
            if (am == null) return;
            PendingIntent pi = alarmPendingIntent();
            try {
                am.setExactAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, triggerElapsed, pi);
            } catch (SecurityException se) {
                am.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, triggerElapsed, pi);
            }
        } catch (Exception e) {}
    }

    private void cancelScheduledAlarm() {
        try {
            AlarmManager am = (AlarmManager) getSystemService(ALARM_SERVICE);
            if (am != null) am.cancel(alarmPendingIntent());
        } catch (Exception e) {}
    }

    @Override
    public void onDestroy() {
        done = true;
        active = false;
        handler.removeCallbacks(finishRunnable);
        handler.removeCallbacks(legacyTickRunnable);
        handler.removeCallbacks(stopAlarmRunnable);
        cancelScheduledAlarm();
        clearPersistedActive();
        try { stopForeground(true); } catch (Exception e) {}
        releasePlayer();
        releaseWakeLock();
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
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getActivity(this, 0, i, flags);
    }

    private Notification progressNotification(long targetWall, long rem) {
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) b = new Notification.Builder(this, CH_LOW);
        else b = new Notification.Builder(this);
        b.setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                .setContentTitle("Limodoro")
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setContentIntent(openIntent());
        if (Build.VERSION.SDK_INT >= 24) {
            b.setContentText(label)
                    .setShowWhen(true)
                    .setWhen(targetWall)
                    .setUsesChronometer(true)
                    .setChronometerCountDown(true);
        } else {
            b.setContentText(label + " · " + fmt(rem))
                    .setShowWhen(false)
                    .setPriority(Notification.PRIORITY_LOW);
        }
        return b.build();
    }

    private void notifyProgress(long targetWall, long rem) {
        try {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null) nm.notify(NOTIF_PROGRESS_ID, progressNotification(targetWall, rem));
        } catch (Exception e) {}
    }

    private void finishAlarm() {
        if (done) return;
        done = true;
        active = false;
        handler.removeCallbacks(finishRunnable);
        handler.removeCallbacks(legacyTickRunnable);
        cancelScheduledAlarm();

        if (MainActivity.appInForeground) {
            clearPersistedActive();
            try { stopForeground(true); } catch (Exception e) {}
            releaseWakeLock();
            stopSelf();
            return;
        }

        try {
            if (wakeLock != null && !wakeLock.isHeld()) wakeLock.acquire(WAKELOCK_MS);
        } catch (Exception e) {}

        try {
            SharedPreferences sp = getSharedPreferences(PREFS, MODE_PRIVATE);
            sp.edit()
                    .putBoolean(KEY_ACTIVE, false)
                    .putBoolean(KEY_NATIVE_ALARM, true)
                    .commit();
        } catch (Exception e) {}

        try {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null) {
                nm.cancel(NOTIF_PROGRESS_ID);
                nm.notify(NOTIF_ALARM_ID, alarmNotification());
            }
        } catch (Exception e) {}

        try { stopForeground(true); } catch (Exception e) {}
        if (vibOn) vibrate();
        if (!soundOn) {
            doneStop();
            return;
        }
        if (!playAlarm()) doneStop();
    }

    private Notification alarmNotification() {
        String title;
        String text;
        if ("short".equals(phase)) {
            title = "Limodoro · перерыв окончен";
            text = "Пора вернуться к фокусу";
        } else if ("long".equals(phase)) {
            title = "Limodoro · отдых окончен";
            text = "Готов к новому циклу фокуса";
        } else {
            title = "Limodoro · фокус завершён";
            text = (label != null && label.length() > 0 && !"фокус".equals(label))
                    ? label + " · время отдохнуть"
                    : "Время отдохнуть";
        }

        PendingIntent dismissPi = dismissPendingIntent();
        Notification.Action stopAction = new Notification.Action.Builder(
                android.R.drawable.ic_menu_close_clear_cancel,
                "Остановить",
                dismissPi
        ).build();

        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) b = new Notification.Builder(this, CH_ALARM);
        else b = new Notification.Builder(this);
        b.setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                .setContentTitle(title)
                .setContentText(text)
                .setAutoCancel(true)
                .setDeleteIntent(dismissPi)
                .addAction(stopAction)
                .setContentIntent(openIntent());
        if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_HIGH);
        return b.build();
    }

    private boolean playAlarm() {
        try {
            releasePlayer();
            player = new MediaPlayer();
            AudioAttributes attrs = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build();
            player.setAudioAttributes(attrs);

            String safeId = sanitizeSound(soundId);
            File custom = "custom".equals(safeId) ? findCustomSound() : null;
            if (custom != null) {
                player.setDataSource(this, Uri.fromFile(custom));
            } else {
                String asset = "custom".equals(safeId) ? "chime" : safeId;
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
            handler.removeCallbacks(stopAlarmRunnable);
            handler.postDelayed(stopAlarmRunnable, ALARM_MAX_MS);
            return true;
        } catch (Exception e) {
            doneStop();
            return false;
        }
    }

    private void releasePlayer() {
        if (player != null) {
            try {
                if (player.isPlaying()) player.stop();
            } catch (Exception e) {}
            try { player.release(); } catch (Exception e) {}
            player = null;
        }
    }

    private void releaseWakeLock() {
        if (wakeLock != null && wakeLock.isHeld()) {
            try { wakeLock.release(); } catch (Exception e) {}
        }
    }

    private void doneStop() {
        handler.removeCallbacks(stopAlarmRunnable);
        releasePlayer();
        releaseWakeLock();
        stopSelf();
    }

    private void vibrate() {
        try {
            Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
            if (v == null) return;
            long[] pattern = new long[]{0, 50, 90, 50, 90, 140};
            if (Build.VERSION.SDK_INT >= 26) {
                int amp = vibPower <= 0.5f ? 140 : 255;
                int[] amps = new int[]{0, amp, 0, amp, 0, amp};
                AudioAttributes attrs = new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ALARM)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build();
                v.vibrate(VibrationEffect.createWaveform(pattern, amps, -1), attrs);
            } else {
                AudioAttributes attrs = new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ALARM)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build();
                v.vibrate(pattern, -1, attrs);
            }
        } catch (Exception e) {}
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

    private static String fmt(long ms) {
        long s = Math.max(0, (ms + 999) / 1000);
        long m = s / 60;
        s = s % 60;
        return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
    }
}
