package ke.co.iskconjuja.portal;

import android.net.Uri;
import android.os.Bundle;
import com.google.androidbrowserhelper.trusted.LauncherActivity;

/** Opens the member portal. The widget opens it on the Calendar page. */
public class MainActivity extends LauncherActivity {
    @Override protected void onCreate(Bundle state) {
        Widgets.drawAll(getApplicationContext());      // opening the app also sets the widget right
        super.onCreate(state);
    }

    /** The portal is told which version of the app this is, so that it can offer a newer one (auth-guard.js, app-update.js). */
    @Override protected Uri getLaunchingUrl() {
        Uri u = super.getLaunchingUrl();
        try { return u.buildUpon().appendQueryParameter("app", String.valueOf(getPackageManager().getPackageInfo(getPackageName(), 0).versionCode)).build(); }
        catch (android.content.pm.PackageManager.NameNotFoundException e) { return u; }
    }
}
