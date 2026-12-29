// The days shown by the widget, worked out with the same engine as the member portal (gcal-engine.js and say.js are copies of the portal's files).
// calc('{"la":-1.29,"lo":36.82,"tz":"Africa/Nairobi"}', "2026-12-28", 400) gives a JSON text, or "ERR ..." so that a wrong calendar is never shown.
window.calc = function (place, from, count) {
  "use strict";
  // the main festivals: the same list as in gcal.js of the portal
  var MAIN = /^(Gaura Purnima|Rama Navami|Nrsimha Caturdasi|Lord Balarama -- Appearance|Sri Krsna Janmastami|Radhastami|Nityananda Trayodasi|Sri Advaita Acarya -- Appearance|Varaha Dvadasi|Sri Vamana Dvadasi|Ratha Yatra|Go Puja\. Go Krda|Advent of Srimad|Srila Prabhupada -- |Srila Bhaktisiddhanta Sarasvati Thakura -- |Srila Bhaktivinoda Thakura -- |Srila Gaura Kisora Dasa Babaji -- )/;
  // More than one on a day: only the most prominent is shown. First the main festivals in the order above, then what is told of Srila Prabhupada, the festivals of the Lord,
  // the great acaryas (Srila), the other devotees; last the smaller observances and the notes about months. Equal ones: in the order of the calendar.
  var ORDER = MAIN.source.replace(/^\^\(|\)$/g, "").split("|").map(function (s) { return new RegExp("^" + s); }), SMALL = /Caturmasya|Bhisma Pancaka|Tulasi Jala Dan|Ganga Sagara|Bali Daityaraja|Ganga Puja|Sarasvati Puja|Laksmi Puja|Jagaddhatri|Ananta Caturdasi|Katyayani|Mahadvadasi/;
  function rank(t) {
    for (var i = 0; i < ORDER.length; i++) if (ORDER[i].test(t)) return i;
    return SMALL.test(t) ? 90 : /Srila Prabhupada/.test(t) ? 50 : t.indexOf(" -- ") < 0 ? 60 : /^Srila /.test(t) ? 70 : 80;
  }
  function first(list) { return list.reduce(function (a, b) { return a && rank(a) <= rank(b) ? a : b; }, ""); }
  try {
    var P = JSON.parse(place), a = from.split("-"), t0 = Date.UTC(+a[0], a[1] - 1, +a[2]), years = {}, out = [], N = window.NAMES;
    function year(y) {
      if (years[y]) return years[y];
      var Y = window.ISKCON_GCAL_ENGINE(y, P), n = Math.round((Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1)) / 86400000), fasts = 0;
      if (Y.year !== y || Y.days.length !== n) throw new Error("days " + y);
      Y.days.forEach(function (d, i) {
        if (!N.tithi[d[0]] || !N.masa[d[1]] || i && (d[0] - Y.days[i - 1][0] + 30) % 30 > 2) throw new Error("day " + i + " of " + y);
        if (d[9] === 1) fasts++;
      });
      if (fasts < 22 || fasts > 27) throw new Error("fasts " + y);
      return years[y] = Y;
    }
    for (var i = 0; i < count; i++) {
      var D = new Date(t0 + i * 86400000), y = D.getUTCFullYear(), Y = year(y), k = Math.round((D.getTime() - Date.UTC(y, 0, 1)) / 86400000), d = Y.days[k], gy = Y.gy[0][1];
      Y.gy.forEach(function (g) { if (g[0] <= k) gy = g[1]; });
      var ev = d[13].filter(function (t) { return !/^(Fasting for |Break fast)/.test(t); }), till = ev.join("|").match(/\((Fast till (?:noon|sunset|dusk|moonrise|midnight))/);
      var fest = first(ev.filter(function (t) { return t.charAt(0) !== "("; }));
      out.push({ d: D.toISOString().slice(0, 10), t: CAL_SAY(N.tithi[d[0]]), m: CAL_SAY(N.masa[d[1]]), x: d[0] >= 15 ? 1 : 0, y: gy, f: d[9], e: d[9] === 1 ? CAL_SAY(String(d[10]).trim()) : "", p: d[11] || 0, v: fest ? CAL_SAY(fest) : "", l: d[9] === 2 ? (till ? till[1] : "Fasting day") : "" });
    }
    return JSON.stringify(out);
  } catch (e) { return "ERR " + e.message; }
};
