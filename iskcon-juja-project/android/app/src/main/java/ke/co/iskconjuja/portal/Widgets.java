package ke.co.iskconjuja.portal;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.app.WallpaperColors;
import android.app.WallpaperManager;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.text.SpannableString;
import android.text.style.ForegroundColorSpan;
import android.text.style.RelativeSizeSpan;
import android.view.View;
import android.widget.RemoteViews;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** The widget, transparent: only today, the Vaishnava date with the fast, the time for breaking it, or the festival. A touch opens the Calendar page. */
public class Widgets extends AppWidgetProvider {
    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        final PendingResult r = goAsync();
        drawAll(c.getApplicationContext());
        // time for the days to be worked out when they are not there yet
        new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> { if (r != null) r.finish(); }, Days.from(c, Days.iso(new Date(), Days.zone(c))).length() > 0 ? 0 : 8000);
    }

    static void drawAll(Context c) { paint(c); Days.refresh(c, null); }

    static void paint(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (m == null) return;
        int[] ids = m.getAppWidgetIds(new ComponentName(c, Widgets.class));
        if (ids == null || ids.length == 0) return;
        m.updateAppWidget(ids, view(c, new Date(), lightWallpaper(c)));
        nextTime(c);
    }

    /** Just after midnight at the chosen place, and also when the time for breaking the fast is over. */
    private static void nextTime(Context c) {
        TimeZone z = Days.zone(c);
        Calendar k = Calendar.getInstance(z);
        long now = System.currentTimeMillis(), at;
        int end = -1;
        try { JSONArray p = Days.from(c, Days.iso(new Date(now), z)).getJSONObject(0).optJSONArray("p"); if (p != null) end = p.getInt(1); } catch (JSONException e) { /* no days yet */ }
        int min = k.get(Calendar.HOUR_OF_DAY) * 60 + k.get(Calendar.MINUTE);
        k.set(Calendar.SECOND, 20); k.set(Calendar.MILLISECOND, 0);
        if (end > min) { k.set(Calendar.HOUR_OF_DAY, end / 60); k.set(Calendar.MINUTE, end % 60 + 1); }
        else { k.add(Calendar.DAY_OF_MONTH, 1); k.set(Calendar.HOUR_OF_DAY, 0); k.set(Calendar.MINUTE, 0); }
        at = k.getTimeInMillis();
        PendingIntent p = PendingIntent.getBroadcast(c, 1, new Intent(c, ClockReceiver.class).setAction("draw"), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager a = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (a != null) a.set(AlarmManager.RTC, at, p);
    }

    static String hm(int m) { int h = m / 60 % 24; return String.format(Locale.US, "%02d:%02d%s", h % 12 == 0 ? 12 : h % 12, m % 60, h < 12 ? "am" : "pm"); }

    /** "Srila Prabhupada -- Appearance" is "Srila Prabhupada, appearance"; "Rama Navami: Appearance of ..." is "Rama Navami". */
    static String fest(String v) {
        int i = v.indexOf(": ");
        if (i > 0) return v.substring(0, i);
        i = v.indexOf(" -- ");
        return i > 0 ? v.substring(0, i) + ", " + v.substring(i + 4).toLowerCase(Locale.UK) : v;
    }

    /** Is the wallpaper light, so that dark writing is easier to read? */
    static boolean lightWallpaper(Context c) {
        if (Build.VERSION.SDK_INT < 27) return false;
        try {
            WallpaperColors w = WallpaperManager.getInstance(c).getWallpaperColors(WallpaperManager.FLAG_SYSTEM);
            if (w == null) return false;
            if (Build.VERSION.SDK_INT >= 31) return (w.getColorHints() & WallpaperColors.HINT_SUPPORTS_DARK_TEXT) != 0;
            return w.getPrimaryColor().luminance() > 0.6f;
        } catch (RuntimeException e) { return false; }
    }

    static RemoteViews view(Context c, Date now, boolean dark) {
        RemoteViews v = new RemoteViews(c.getPackageName(), dark ? R.layout.day_dark : R.layout.day_light);
        Intent open = new Intent(c, MainActivity.class).setAction(Intent.ACTION_VIEW).setData(Uri.parse("https://portal.iskconjuja.co.ke/calendar.html")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);      // always the Calendar, whatever page was open before
        v.setOnClickPendingIntent(R.id.box, PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        TimeZone z = Days.zone(c);
        JSONArray days = Days.from(c, Days.iso(now, z));
        // two lines, and the month is always on one of them:
        // "Panchami | Narayana Masa" / "Hare Krishna!" (another one each day, calls.xml);  "Saphala Ekadashi" / "Narayana Masa | Fasting today";  "Dvadashi | Narayana Masa" / "Break fast 06:31am to 10:35am"
        CharSequence title = c.getString(R.string.open), line = "";      // no days yet: only the name of the widget, never a guess
        try {
            JSONObject d = days.getJSONObject(0);
            Calendar k = Calendar.getInstance(z); k.setTime(now);
            int min = k.get(Calendar.HOUR_OF_DAY) * 60 + k.get(Calendar.MINUTE), red = c.getColor(dark ? R.color.dark_fast : R.color.light_fast);
            JSONArray p = d.optJSONArray("p");
            if (p != null && min > (p.getInt(1) >= 0 ? p.getInt(1) : 720)) p = null;      // the time for breaking the fast is over
            String fest = fest(d.getString("v")), fast = d.getString("l"), day = d.getString("t"), masa = d.getString("m") + " Masa";
            if (d.getInt("f") == 1) { title = d.getString("e"); line = two(masa, "Fasting today", red); }
            else if (p != null) { title = small(day, masa); line = two("", "Break fast " + time(p), red); }
            else if (!fast.isEmpty()) { title = fest.isEmpty() ? day : fest; line = two(masa, fast, red); }
            else if (!fest.isEmpty()) { title = small(day, masa); line = fest; }
            else { title = small(day, masa); String[] s = c.getResources().getStringArray(R.array.calls); line = s[(k.get(Calendar.DAY_OF_MONTH) - 1) % s.length]; }      // nothing else to say: a call of the holy names
        } catch (JSONException e) { title = c.getString(R.string.open); line = ""; }
        put(v, R.id.title, title);
        put(v, R.id.line, line);
        return v;
    }

    /** "Narayana Masa | Fasting today", the fast in its own colour. */
    private static CharSequence two(String first, String fast, int colour) {
        SpannableString t = new SpannableString(first.isEmpty() ? fast : first + " | " + fast);
        t.setSpan(new ForegroundColorSpan(colour), t.length() - fast.length(), t.length(), 0);
        return t;
    }

    /** "Dvadashi | Narayana Masa", the month smaller, so that it fits on one line. */
    private static CharSequence small(String day, String masa) {
        SpannableString t = new SpannableString(day + " | " + masa);
        t.setSpan(new RelativeSizeSpan(0.68f), day.length(), t.length(), 0);
        return t;
    }

    private static void put(RemoteViews v, int id, CharSequence t) { v.setTextViewText(id, t); v.setViewVisibility(id, t.length() == 0 ? View.GONE : View.VISIBLE); }

    private static String time(JSONArray p) throws JSONException { return p.getInt(1) >= 0 ? hm(p.getInt(0)) + " to " + hm(p.getInt(1)) : "after " + hm(p.getInt(0)); }
}
