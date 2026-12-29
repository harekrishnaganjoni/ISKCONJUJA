package ke.co.iskconjuja.portal;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Handler;
import android.os.Looper;

/** A new day, another time zone, or a new version of the app: draw the widgets again, at once with the days that are there, and once more when new ones are worked out. */
public class ClockReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        final Context a = c.getApplicationContext();
        final PendingResult r = goAsync();      // the phone must not put the app to sleep before the days are there
        final boolean[] over = {false};
        final Runnable end = () -> { if (!over[0]) { over[0] = true; if (r != null) r.finish(); } };
        Widgets.paint(a);
        Days.refresh(a, end);
        new Handler(Looper.getMainLooper()).postDelayed(end, 8500);
    }
}
