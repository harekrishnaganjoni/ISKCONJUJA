package ke.co.iskconjuja.portal;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.text.SimpleDateFormat;
import java.util.Arrays;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import org.json.JSONTokener;

/**
 * The Vaishnava days for the chosen place, worked out on the phone (also without internet) by the same engine as the portal: assets/calc.html.
 * 400 days are kept; they are worked out again when fewer than 200 are left, when the place changes, and after an update of the app (until then the ones that are there stay).
 */
final class Days {
    private static final int COUNT = 400, LEFT = 200;
    private static final long WAIT = 60000;
    private static WebView web;      // kept until the answer is there
    private static long started;

    private Days() { }

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("days", Context.MODE_PRIVATE); }

    static String place(Context c) { return prefs(c).getString("place", "{\"la\":-1.283333,\"lo\":36.816666,\"tz\":\"Africa/Nairobi\"}"); }

    static TimeZone zone(Context c) {
        try { return TimeZone.getTimeZone(new JSONObject(place(c)).getString("tz")); } catch (JSONException e) { return TimeZone.getDefault(); }
    }

    /** @return true if the place is another one than before */
    static boolean setPlace(Context c, double la, double lo, String tz) {
        if (!(Math.abs(la) <= 66.5 && Math.abs(lo) <= 180) || tz == null || !Arrays.asList(TimeZone.getAvailableIDs()).contains(tz)) return false;
        String p;
        try { p = new JSONObject().put("la", la).put("lo", lo).put("tz", tz).toString(); } catch (JSONException e) { return false; }
        if (p.equals(place(c))) return false;
        prefs(c).edit().putString("place", p).remove("days").apply();
        return true;
    }

    private static int version(Context c) {
        try { return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionCode; } catch (android.content.pm.PackageManager.NameNotFoundException e) { return 0; }
    }

    static String iso(Date t, TimeZone z) {
        SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        f.setTimeZone(z);
        return f.format(t);
    }

    /** The days from this one on; empty when they are not there (then nothing wrong is shown). */
    static JSONArray from(Context c, String iso) {
        JSONArray out = new JSONArray();
        try {
            JSONArray a = new JSONArray(prefs(c).getString("days", "[]"));
            for (int i = 0; i < a.length(); i++) if (a.getJSONObject(i).getString("d").compareTo(iso) >= 0) out.put(a.getJSONObject(i));
            if (out.length() > 0 && !out.getJSONObject(0).getString("d").equals(iso)) return new JSONArray();
        } catch (JSONException e) { return new JSONArray(); }
        return out;
    }

    /** Works the days out if they are needed, then draws the widgets. Call it on the main thread. */
    @SuppressLint("SetJavaScriptEnabled")
    static void refresh(final Context c, final Runnable done) {
        final String today = iso(new Date(), zone(c));
        if (from(c, today).length() >= LEFT && prefs(c).getInt("by", 0) == version(c) || web != null && System.currentTimeMillis() - started < WAIT) { if (done != null) done.run(); return; }
        final String place = place(c);
        started = System.currentTimeMillis();
        try {
            if (web != null) web.destroy();
            web = new WebView(c);
        } catch (RuntimeException e) { web = null; if (done != null) done.run(); return; }      // the browser engine is being updated just now
        web.getSettings().setJavaScriptEnabled(true);
        web.setWebViewClient(new WebViewClient() {
            private boolean asked;
            @Override public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {      // the phone took the memory back: try again another time
                if (web == v) web = null;
                v.destroy();
                return true;
            }
            @Override public void onPageFinished(WebView v, String url) {
                if (asked) return;
                asked = true;
                v.evaluateJavascript("calc(" + JSONObject.quote(place) + "," + JSONObject.quote(today) + "," + COUNT + ")", r -> {
                    boolean same = place.equals(place(c));
                    if (same) keep(c, r);
                    new Handler(Looper.getMainLooper()).post(() -> {
                        if (web == v) web = null;
                        v.destroy();
                        if (!same) { refresh(c, done); return; }
                        Widgets.paint(c);
                        if (done != null) done.run();
                    });
                });
            }
        });
        web.loadUrl("file:///android_asset/calc.html");
    }

    static void keep(Context c, String answer) {
        try {
            Object s = new JSONTokener(answer).nextValue();
            if (s instanceof String && new JSONArray((String) s).length() == COUNT) prefs(c).edit().putString("days", (String) s).putInt("by", version(c)).apply();
        } catch (JSONException e) { /* "ERR ...": a calendar that fails its check is not kept */ }
    }
}
