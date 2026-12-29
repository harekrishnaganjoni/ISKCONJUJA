package ke.co.iskconjuja.portal;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.os.Build;
import android.os.Bundle;
import android.widget.Toast;

/** Shows nothing of its own: asks the phone to put the widget on the home screen (the phone itself asks the member to confirm). A home screen that cannot do that: says how to add it by hand. */
public class WidgetActivity extends Activity {
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        Days.refresh(getApplicationContext(), null);      // the days are ready when the widget appears
        boolean asked = false;
        if (Build.VERSION.SDK_INT >= 26) {
            AppWidgetManager m = getSystemService(AppWidgetManager.class);
            try { asked = m != null && m.isRequestPinAppWidgetSupported() && m.requestPinAppWidget(new ComponentName(this, Widgets.class), null, null); } catch (RuntimeException e) { /* by hand */ }
        }
        if (!asked) Toast.makeText(this, R.string.add_by_hand, Toast.LENGTH_LONG).show();
        finish();
    }
}
