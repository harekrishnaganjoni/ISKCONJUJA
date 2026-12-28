package ke.co.iskconjuja.portal;

import android.os.Bundle;
import com.google.androidbrowserhelper.trusted.LauncherActivity;

/** Opens the member portal. The widget opens it on the Calendar page. */
public class MainActivity extends LauncherActivity {
    @Override protected void onCreate(Bundle state) {
        Days.refresh(getApplicationContext(), null);
        super.onCreate(state);
    }
}
