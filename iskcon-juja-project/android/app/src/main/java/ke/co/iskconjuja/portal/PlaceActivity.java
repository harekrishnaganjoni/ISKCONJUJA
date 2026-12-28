package ke.co.iskconjuja.portal;

import android.app.Activity;
import android.net.Uri;
import android.os.Bundle;

/** Shows nothing: keeps the place that the member chose on the Calendar page, for the widget. Anything that is not a real place is ignored. */
public class PlaceActivity extends Activity {
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        Uri u = getIntent() == null ? null : getIntent().getData();
        try {
            if (u != null && Days.setPlace(this, Double.parseDouble(u.getQueryParameter("la")), Double.parseDouble(u.getQueryParameter("lo")), u.getQueryParameter("tz")))
                Days.refresh(getApplicationContext(), null);
        } catch (RuntimeException e) { /* not a place */ }
        finish();
    }
}
