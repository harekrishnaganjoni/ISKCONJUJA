// THE ISKCON JUJA SECTION (juja.html): everything that belongs to the Juja centre in one place (owner, 28 Dec 2026).
// Special events and weekly programs come from Admin > Events and programs, the contacts from Admin > Overview. Notifications about them: worker/index.js.
// Devotees elsewhere switch it off in My profile > Account ("Show ISKCON Juja"): then portal.js gives the page the class "no-juja".
(function () {
  "use strict";
  var D = window.ISKCON_DATA, box = document.getElementById("jj-list"); if (!box) return;
  if (window.ISKCON_JUJA_OFF) { location.replace("profile.html#pf-account"); return; }
  var KEY = "jj_cache", DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function T(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function time(t) { t = String(t || "").slice(0, 5); if (!t) return ""; var h = +t.slice(0, 2); return (h % 12 || 12) + ":" + t.slice(3) + (h < 12 ? " AM" : " PM"); }
  function day(s) { return new Date(s + "T12:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }); }
  function lines(t) { return T(t).replace(/\n\s*\n/g, "</p><p>").replace(/\n/g, "<br>"); }
  function card(img, when, title, rows, text) {
    return '<article class="jj-card">' + (/^https?:\/\/|^\/?images\//.test(img || "") ? '<img src="' + T(img) + '" alt="" loading="lazy">' : "") + '<div><p class="jj-when">' + when + "</p><h3>" + T(title) + "</h3>" +
      rows.filter(Boolean).map(function (r) { return '<p class="jj-sub">' + r + "</p>"; }).join("") + (text ? "<p>" + lines(text) + "</p>" : "") + "</div></article>";
  }
  function draw(d) {
    var ev = d.ev.map(function (e) {
      var end = e.end_date && e.end_date !== e.start_date ? " to " + day(e.end_date) : "";
      return card(e.image_url, T(day(e.start_date) + end + (e.start_time ? ", " + time(e.start_time) : "")), e.title, [e.speakers ? "With " + T(e.speakers) : "", e.schedule ? lines(e.schedule) : ""], e.description);
    }).join("");
    var pr = d.pr.map(function (p) { return card("", "Every " + DAYS[p.weekday] + ", " + time(p.start_time) + (p.end_time ? " to " + time(p.end_time) : ""), p.title + (/program/i.test(p.title) ? "" : " program"), [T(p.place)], p.description); }).join("");
    box.innerHTML = (ev ? '<h2 class="jj-h">Events</h2>' + ev : "") + (pr ? '<h2 class="jj-h">Weekly programs</h2>' + pr : "") || '<p class="sb-empty">No events at the moment.</p>';
  }
  var saved = null; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (saved && saved.ev && saved.pr) draw(saved);
  Promise.all([
    D.client.from("events").select("*").eq("published", true).order("start_date", { ascending: true }),
    D.client.from("programs").select("*").eq("published", true).order("weekday", { ascending: true })
  ]).then(function (r) {
    if (r[0].error || r[1].error) throw r[0].error || r[1].error;
    return window.EVD.resolve(r[0].data || []).then(function (list) {
      var d = { ev: list.filter(function (e) { return !e._past && e.start_date; }).sort(function (a, b) { return a.start_date < b.start_date ? -1 : 1; }), pr: r[1].data || [] };
      try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
      draw(d);
    });
  }).catch(function () { if (!saved) box.innerHTML = '<p class="sb-empty">This could not be loaded right now. Please try again later.</p>'; });
})();
