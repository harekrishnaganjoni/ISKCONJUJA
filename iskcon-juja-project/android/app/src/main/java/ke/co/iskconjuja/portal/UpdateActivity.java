package ke.co.iskconjuja.portal;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.widget.TextView;
import android.widget.Toast;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** Installs the newest version of this app: always from the portal's own address, only with the same signing key (the phone checks that), and only after the member confirms. */
public class UpdateActivity extends Activity {
    private static final String FROM = "https://portal.iskconjuja.co.ke/android/iskcon-juja.apk";
    /** A name nobody else can know, so that no other app can send the answer in the phone's place. */
    private final String done = "ke.co.iskconjuja.portal.UPDATE." + java.util.UUID.randomUUID();
    private boolean asked, busy, shown;
    private final BroadcastReceiver result = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
            int s = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
            if (s == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                Intent ask = i.getParcelableExtra(Intent.EXTRA_INTENT);
                if (ask != null) { shown = true; startActivity(ask); return; }
            }
            if (s == PackageInstaller.STATUS_FAILURE_ABORTED) { finish(); return; }      // the member said no
            if (s != PackageInstaller.STATUS_SUCCESS) end(R.string.up_fail);
        }
    };

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        TextView t = new TextView(this);
        int p = (int) (24 * getResources().getDisplayMetrics().density);
        t.setPadding(p, p, p, p); t.setTextSize(17); t.setText(R.string.up_get);
        setContentView(t);
        IntentFilter f = new IntentFilter(done);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(result, f, Context.RECEIVER_NOT_EXPORTED); else registerReceiver(result, f);
    }

    @Override protected void onResume() {
        super.onResume();
        if (shown) { finish(); return; }      // back from the phone's own question
        if (busy) return;
        if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
            if (asked) { finish(); return; }
            asked = true;
            Toast.makeText(this, R.string.up_allow, Toast.LENGTH_LONG).show();
            try { startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName()))); }
            catch (android.content.ActivityNotFoundException e) {      // a phone without that page: the browser gets the file
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(FROM))); } catch (android.content.ActivityNotFoundException x) { end(R.string.up_fail); }
                finish();
            }
            return;
        }
        busy = true;
        new Thread(this::get).start();
    }

    @Override protected void onDestroy() { unregisterReceiver(result); super.onDestroy(); }

    private void end(int text) { runOnUiThread(() -> { Toast.makeText(getApplicationContext(), text, Toast.LENGTH_LONG).show(); finish(); }); }

    private static void copy(InputStream in, OutputStream out) throws IOException { byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) out.write(b, 0, n); }

    private void get() {
        File f = new File(getCacheDir(), "update.apk");
        try {
            HttpURLConnection c = (HttpURLConnection) new URL(FROM).openConnection();
            c.setConnectTimeout(20000); c.setReadTimeout(30000); c.setUseCaches(false);
            if (c.getResponseCode() != 200) throw new IOException("answer " + c.getResponseCode());
            try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(f)) { copy(in, out); }
            PackageInfo n = getPackageManager().getPackageArchiveInfo(f.getPath(), 0), o = getPackageManager().getPackageInfo(getPackageName(), 0);
            if (n == null || !getPackageName().equals(n.packageName)) throw new IOException("not this app");
            if (n.versionCode <= o.versionCode) { end(R.string.up_same); return; }
            PackageInstaller pi = getPackageManager().getPackageInstaller();
            PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
            sp.setAppPackageName(getPackageName());
            int id = pi.createSession(sp);
            try (PackageInstaller.Session s = pi.openSession(id)) {
                try (InputStream in = new FileInputStream(f); OutputStream out = s.openWrite("app", 0, f.length())) { copy(in, out); s.fsync(out); }
                s.commit(PendingIntent.getBroadcast(this, id, new Intent(done).setPackage(getPackageName()), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0)).getIntentSender());
            }
        } catch (Exception e) { android.util.Log.w("Update", e); end(R.string.up_fail); }
        finally { f.delete(); }
    }
}
