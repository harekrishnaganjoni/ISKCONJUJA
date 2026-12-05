// Orders temple-program blocks: general ones (no clock time) first, then by time of day. Shared by the member page and the admin list.
(function () {
  function minutes(t) {
    t = String(t || "");
    if (/^\s*after gaura/i.test(t)) return 1200;
    var all = t.match(/(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?/gi) || [];
    var parts = [];
    all.forEach(function (m) {
      var x = /(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?/i.exec(m);
      if (!x) return;
      var h = +x[1], mi = x[2] ? +x[2] : 0;
      if (h > 12 || mi > 59) return;
      parts.push({ h: h, mi: mi, ap: x[3] ? x[3].replace(/\./g, "").toLowerCase() : "" });
    });
    if (!parts.length || !/\d\s*(:|\.)\s*\d{2}|\d\s*(am|pm|a\.m\.|p\.m\.)/i.test(t)) return -1;
    var fallback = ""; parts.forEach(function (p) { if (p.ap) fallback = p.ap; });
    var p0 = parts[0], ap = p0.ap || fallback, h = p0.h % 12;
    if (ap === "pm") h += 12;
    return h * 60 + p0.mi;
  }
  window.PROGORDER = function (rows) {
    return rows.slice().sort(function (a, b) {
      var ka = minutes(a.time_text), kb = minutes(b.time_text);
      if ((ka < 0) !== (kb < 0)) return ka < 0 ? -1 : 1;
      return (ka - kb) || ((a.sort_order || 0) - (b.sort_order || 0));
    });
  };
  window.PROGORDER.minutes = minutes;
})();
