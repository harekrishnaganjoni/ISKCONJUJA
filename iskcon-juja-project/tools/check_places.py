"""Compares gcal-engine.js (the calendar worked out on the phone, for any place) with the original engine, day by day.
Run from the repo root:  python3 iskcon-juja-project/tools/check_places.py "City" [firstYear lastYear]      (needs Node)
Daylight saving time is taken from the computer's time zone rules in both, because the rules inside the old engine are wrong for some months."""
import sys, os, json, subprocess, datetime as dt
from zoneinfo import ZoneInfo
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.environ.get("SITE_ROOT") or os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.environ.get("ENGINE") or os.path.join(HERE, "gaurabda_engine"))
import gaurabda as gcal
from gaurabda import GCTimeZone, GCDisplaySettings, GCEventList
from gaurabda.GCEnums.FastType import FAST_NULL, FAST_EKADASI
GCDisplaySettings.setValue(42, 1); GCDisplaySettings.setValue(16, 0)      # as in build_gaurabda_data.py
city = sys.argv[1]; first = int(sys.argv[2]) if len(sys.argv) > 2 else 2026; last = int(sys.argv[3]) if len(sys.argv) > 3 else first
loc = gcal.FindLocation(city=city); zone = GCTimeZone.GetTimeZoneName(id=loc.m_nTimezoneId).split(" ")[-1]; Z = ZoneInfo(zone)
def off(d): return dt.datetime(d.year, d.month, d.day, 12, tzinfo=Z).utcoffset().total_seconds() / 3600
def mins(t): return -1 if t.hour < 0 else t.hour * 60 + t.min
def ptime(h): return int(h) * 60 + int((h - int(h)) * 60)
def show(e): d = int(e.get("disp", -1)); return d != 35 and (d == -1 or GCDisplaySettings.getValue(d))      # 35 = the notice that the clocks change
bad = 0; total = 0
for y in range(first, last + 1):
    std = min(off(dt.date(y, 1, 15)), off(dt.date(y, 7, 15))); loc.m_fTimezone = std
    GCTimeZone.determineDaylightStatus = lambda vc, id=None, index=None: int(round(off(dt.date(vc.year, vc.month, vc.day)) - std))
    n = (dt.date(y + 1, 1, 1) - dt.date(y, 1, 1)).days
    tc = gcal.TCalendar(); tc.CalculateCalendar(loc, gcal.GCGregorianDate(year=y, month=1, day=1), n)
    A = []
    for d in tc.m_data:
        if d.date.year != y: continue
        a = d.astrodata
        par = [ptime(d.eparana_time1), ptime(d.eparana_time2) if d.eparana_time2 >= 0 else -1] if d.ekadasi_parana else 0
        A.append([a.nTithi, a.nMasa, a.nNaksatra, a.nYoga, mins(a.sun.rise), mins(a.sun.set), mins(a.sun.arunodaya), a.nGaurabdaYear, 0 if d.nFastType == FAST_NULL else 1 if d.nFastType == FAST_EKADASI else 2, d.ekadasi_vrata_name or -1, par, d.nFeasting, [e["text"] for e in d.dayEvents if show(e)]])
    js = 'globalThis.window=globalThis;require(%s);process.stdout.write(JSON.stringify(ISKCON_GCAL_ENGINE(%d,%s)))' % (json.dumps(os.path.join(ROOT, "gcal-engine.js")), y, json.dumps({"la": loc.m_fLatitude, "lo": loc.m_fLongitude, "tz": zone}))
    Y = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)
    for i, (p, q) in enumerate(zip(A, Y["days"])):
        g = [k[1] for k in Y["gy"] if k[0] <= i][-1]; q = q[:7] + [g] + q[9:]
        total += 1
        if p != q:
            bad += 1
            if bad <= 6: print(city, y, dt.date(y, 1, 1) + dt.timedelta(i), "\n  engine", p, "\n  phone ", q)
print("%s (%s) %d-%d: %d days, %d differ" % (city, zone, first, last, total, bad)); sys.exit(1 if bad else 0)
