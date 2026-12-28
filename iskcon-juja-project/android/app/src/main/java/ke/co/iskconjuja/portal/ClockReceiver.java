package ke.co.iskconjuja.portal;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** A new day, another time zone, or a new version of the app: draw the widgets again. */
public class ClockReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(i.getAction())) Days.forget(c);
        Widgets.drawAll(c.getApplicationContext());
    }
}
