package ke.co.iskconjuja.portal;

import android.app.Activity;
import android.app.ActivityManager;
import android.os.Bundle;

/** "Quit the app" in the menu of the portal (iskconjuja://quit): closes the portal and takes the app off the list of open apps. */
public class QuitActivity extends Activity {
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        ActivityManager m = (ActivityManager) getSystemService(ACTIVITY_SERVICE);
        if (m != null) for (ActivityManager.AppTask t : m.getAppTasks()) try { t.finishAndRemoveTask(); } catch (RuntimeException e) { /* it is gone already */ }
        finishAndRemoveTask();
    }
}
