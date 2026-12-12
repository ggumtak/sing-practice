package com.songdiary.app;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.Intent;
import android.content.res.Configuration;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;
import android.provider.Settings;
import android.util.Log;
import android.view.WindowManager;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;

/** What www/native.js asks of Android beyond the standard plugins: keep the screen on, open the app's settings,
 *  and recordings shared to the app (copied into cache/incoming, then picked up with takeSharedFiles; the page
 *  deletes each copy once it has read it). Not cache/share: the page empties that one for its own exports. */
@CapacitorPlugin(name = "SongDiary")
public class SongDiaryPlugin extends Plugin {
    private static final String TAG = "SongDiary";
    private final List<JSObject> pending = new ArrayList<>();

    private JSObject windowState() {
        Configuration c = getContext().getResources().getConfiguration();
        JSObject r = new JSObject();
        r.put("multiWindow", getActivity().isInMultiWindowMode());
        r.put("width", c.screenWidthDp);
        r.put("height", c.screenHeightDp);
        return r;
    }

    @PluginMethod
    public void getWindowState(PluginCall call) { call.resolve(windowState()); }

    @Override
    protected void handleOnConfigurationChanged(Configuration c) {
        super.handleOnConfigurationChanged(c);
        notifyListeners("windowChanged", windowState());
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        notifyListeners("windowChanged", windowState());
        if (SharedFiles.hasPending(getContext())) notifyListeners("sharedFiles", new JSObject(), true);
    }

    @Override
    public void load() {
        take(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        take(intent);
        if (intent != null && intent.getBooleanExtra(SharedFiles.EXTRA, false)) notifyListeners("sharedFiles", new JSObject(), true);
    }

    @PluginMethod
    public void keepAwake(PluginCall call) {
        final boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        getActivity().runOnUiThread(() -> {
            if (on) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        });
        call.resolve();
    }

    @PluginMethod
    public void openAppSettings(PluginCall call) {
        Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getContext().getPackageName(), null));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve();
    }

    private final AtomicBoolean backupOpen = new AtomicBoolean();

    /** The system picker chooses the destination. The page cannot supply a URI or a filesystem path. */
    @PluginMethod
    public void saveBackup(PluginCall call) {
        String name = call.getString("name", "");
        if (!name.matches("[A-Za-z0-9가-힣_.() -]{1,90}\\.(zip|json)") || !backupOpen.compareAndSet(false, true)) {
            call.reject("Cannot start backup");
            return;
        }
        try {
            File staged = BackupDocument.staged(getContext().getCacheDir(), call.getString("token"));
            long size = call.getData().optLong("size", -1);
            if (size <= 0 || !staged.isFile() || staged.length() != size) throw new IOException();
            Intent picker = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType(name.endsWith(".zip") ? "application/zip" : "application/json")
                .putExtra(Intent.EXTRA_LOCAL_ONLY, true)
                .putExtra(Intent.EXTRA_TITLE, name);
            startActivityForResult(call, picker, "backupCreated");
        } catch (Exception e) {
            backupOpen.set(false);
            call.reject("Cannot prepare backup or open document picker");
        }
    }

    @ActivityCallback
    private void backupCreated(PluginCall call, ActivityResult result) {
        if (call == null) { backupOpen.set(false); return; }
        final File cache = getContext().getCacheDir();
        final ContentResolver resolver = getContext().getContentResolver();
        new Thread(() -> {
            File staged = null;
            try {
                staged = BackupDocument.staged(cache, call.getString("token"));
                boolean cancelled = result.getResultCode() == Activity.RESULT_CANCELED;
                if (!cancelled) {
                    Uri uri = result.getData() == null ? null : result.getData().getData();
                    if (result.getResultCode() != Activity.RESULT_OK || uri == null ||
                        !ContentResolver.SCHEME_CONTENT.equals(uri.getScheme())) throw new IOException();
                    // CREATE_DOCUMENT normally returns a new document. Refuse a populated one.
                    try (Cursor c = resolver.query(uri, new String[]{ OpenableColumns.SIZE }, null, null, null)) {
                        if (c != null && c.moveToFirst() && !c.isNull(0) && c.getLong(0) > 0) throw new IOException();
                    }
                    try (OutputStream out = resolver.openOutputStream(uri, "w")) {
                        BackupDocument.copy(staged, call.getData().optLong("size", -1), out);
                    }
                }
                JSObject response = new JSObject();
                response.put("cancelled", cancelled);
                call.resolve(response);
            } catch (Exception e) {
                // Never delete the provider's document. A disconnected USB drive may contain a partial file.
                call.reject("Backup write failed");
            } finally {
                if (staged != null) staged.delete();
                backupOpen.set(false);
            }
        }, "backup-document").start();
    }

    /* the crash MainActivity wrote down last time (once), or nothing */
    @PluginMethod
    public void lastCrash(PluginCall call) {
        File f = new File(getContext().getFilesDir(), MainActivity.CRASH_FILE);
        JSObject r = new JSObject();
        if (f.isFile()) {
            try (InputStream in = new java.io.FileInputStream(f)) {
                byte[] b = new byte[(int) Math.min(f.length(), 16384)];
                int n = 0, k;
                while (n < b.length && (k = in.read(b, n, b.length - n)) > 0) n += k;
                r.put("text", new String(b, 0, n, java.nio.charset.StandardCharsets.UTF_8));
            } catch (Exception e) {
                Log.w(TAG, "crash report", e);
            }
            f.delete();
        }
        call.resolve(r);
    }

    @PluginMethod
    public void takeSharedFiles(PluginCall call) {
        JSArray files = new JSArray();
        synchronized (pending) {
            for (JSObject f : pending) files.put(f);
            pending.clear();
        }
        for (JSObject f : SharedFiles.takePending(getContext())) files.put(f); /* copied by ShareActivity */
        JSObject r = new JSObject();
        r.put("files", files);
        call.resolve(r);
    }

    /* a share delivered straight to this activity (older installs): copy the files off the main thread, then tell the page */
    private void take(Intent intent) {
        final List<Uri> uris = SharedFiles.urisOf(intent);
        if (uris.isEmpty()) return;
        intent.setAction(Intent.ACTION_MAIN); /* not taken twice when the activity is recreated */
        new Thread(() -> {
            List<JSObject> got = SharedFiles.copy(getContext(), uris);
            synchronized (pending) { pending.addAll(got); }
            notifyListeners("sharedFiles", new JSObject(), true);
        }).start();
    }
}
