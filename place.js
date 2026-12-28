// MEMBER PORTAL (every page, loaded by portal.js): the place the Vaishnava calendar is worked out for.
// The member picks a city or uses the device's location; with the location the calendar follows them when they travel. Nothing chosen = Nairobi.
// localStorage "gc_place" = { n: name, la, lo, tz, a: 1 (device location), nb: 1 (Nairobi and around: the ready-made Nairobi files), t: when it was chosen }.
// The exact location never leaves the device (rounded to about 10 km, kept in this browser). The account keeps a chosen city, or only that the location is used.
// For the notifications the dates themselves are sent, worked out here for the next months (reminder_prefs.prefs.cal, read by worker/index.js).
(function () {
  "use strict";
  var G = window.ISKCON_GCAL, KEY = "gc_place", SENT = "gc_cal_sent", CHECKED = "gc_loc_at", page = window.ISKCON_PAGE || "";
  if (!G || window.ISKCON_PLACE) return;
  var NBO = { n: "Nairobi, Kenya", la: -1.29, lo: 36.82, tz: "Africa/Nairobi" }, NEAR = 60, MOVED = 40, EVERY = 3 * 3600000, AHEAD = 120;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function mine() { try { return JSON.parse(get(KEY) || "null"); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fold(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); }
  function km(a, b, c, d) { var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2); return 12742 * Math.asin(Math.min(1, Math.sqrt(x * x + Math.cos(a * r) * Math.cos(c * r) * y * y))); }
  function zone() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || NBO.tz; } catch (e) { return NBO.tz; } }

  var list = null;
  function places() {
    return list || (list = fetch("calendar-places.json").then(function (r) { if (!r.ok) throw new Error("places"); return r.json(); }).then(function (j) {
      return j.places.map(function (p) { var c = j.countries[p[1]]; return { n: p[0] + ", " + c, k: fold(p[0]), c: fold(c), la: p[2], lo: p[3], tz: j.zones[p[4]] }; });
    }).catch(function (e) { list = null; throw e; }));
  }
  // what is kept for a position: near Nairobi the Nairobi calendar itself, elsewhere the position rounded to a tenth of a degree
  function keep(p) {
    if (km(p.la, p.lo, NBO.la, NBO.lo) < NEAR) return { n: p.n, nb: 1 };
    return { n: p.n, la: Math.round(p.la * 10) / 10, lo: Math.round(p.lo * 10) / 10, tz: p.tz };
  }
  function locate() {
    return new Promise(function (ok, no) {
      if (!navigator.geolocation) { no(new Error("This device does not give its location. Search for your city.")); return; }
      navigator.geolocation.getCurrentPosition(ok, function (e) { no(new Error(e.code === 1 ? "Location is blocked. Allow it for this app in your browser settings, or search for your city." : "Your location was not found. Try again, or search for your city.")); }, { maximumAge: 600000, timeout: 20000 });
    }).then(function (r) {
      var la = r.coords.latitude, lo = r.coords.longitude, tz = zone();
      return places().then(function (l) {
        var best = null, d = 1e9;
        l.forEach(function (p) { var x = km(la, lo, p.la, p.lo); if (x < d) { d = x; best = p; } });
        // a device whose clock is set to another part of the world: the time zone of the nearest city
        try { var h = (new Date(new Date().toLocaleString("en-US", { timeZone: tz })) - new Date(new Date().toLocaleString("en-US", { timeZone: "UTC" }))) / 3600000 - lo / 15; if (Math.abs(h - 24 * Math.round(h / 24)) > 3.6) tz = best.tz; } catch (e) {}
        return (d < 25 ? "" : "Near ") + best.n;
      }, function () { return "My location"; }).then(function (n) { return keep({ n: n, la: la, lo: lo, tz: tz }); });
    });
  }
  function save(p, auto, t) { if (auto) p.a = 1; p.t = t || Date.now(); set(KEY, JSON.stringify(p)); set(CHECKED, auto ? String(Date.now()) : null); }
  function show() { if (tell()) { setTimeout(again, 600); return; } again(); }
  function again() { if (page === "calendar.html" || page === "dashboard.html") location.reload(); }

  // ---------- the widget of the Android app: it is told the place when that changes (only right after a touch, a browser allows no other moment) ----------
  function tell() {
    try { if (sessionStorage.getItem("android_app") !== "1" || navigator.userActivation && !navigator.userActivation.isActive) return false; } catch (e) { return false; }
    var L = mine(), P = !L || L.nb ? NBO : L, sig = [P.la, P.lo, P.tz].join("|"), was = get("gc_widget");
    if (!P.tz || sig === was || !L && !was) return false;
    set("gc_widget", sig);
    location.href = "intent://place?la=" + P.la + "&lo=" + P.lo + "&tz=" + encodeURIComponent(P.tz) + "#Intent;scheme=iskconjuja;package=ke.co.iskconjuja.portal;end";
    return true;
  }
  document.addEventListener("click", function (e) { if (!e.target.closest("a, form, .pl-dlg")) tell(); });

  // ---------- following the device ----------
  var busy = false;
  function allowed() { return navigator.permissions && navigator.permissions.query ? navigator.permissions.query({ name: "geolocation" }).then(function (s) { return s.state === "granted"; }, function () { return false; }) : Promise.resolve(false); }   // never asks by itself
  function follow() {
    var L = mine(); if (!L || !L.a || busy || document.visibilityState === "hidden") return;
    if (Date.now() - (+get(CHECKED) || 0) < EVERY && zone() === (L.nb ? NBO.tz : L.tz)) return;
    busy = true;
    allowed().then(function (y) { return y ? locate() : null; }).then(function (p) {
      busy = false; if (!p) return;
      set(CHECKED, String(Date.now()));
      if (p.nb && L.nb) return;
      if (!p.nb && !L.nb && p.tz === L.tz && km(p.la, p.lo, L.la, L.lo) < MOVED) return;
      save(p, true, L.t); show();
    }).catch(function () { busy = false; });
  }
  document.addEventListener("visibilitychange", follow);

  // ---------- the account: the same choice on every device, and the dates for the notifications ----------
  function sync() {
    var D = window.ISKCON_DATA; if (!D || !D.READY || !D.client || !navigator.onLine) return;
    var c = D.client;
    c.auth.getSession().then(function (r) {
      var s = r && r.data && r.data.session; if (!s) return;
      var L = mine(), M = (s.user.user_metadata || {}).place || null, uid = s.user.id, first = Promise.resolve();
      if (M && (!L || M.t > L.t)) {
        if (!M.a) { set(KEY, JSON.stringify(M)); show(); return; }
        return allowed().then(function (y) { if (y) return locate().then(function (p) { save(p, true, M.t); show(); }); });   // otherwise this device keeps its own place
      }
      if (!L) return;
      if (!M || L.t > M.t) first = c.auth.updateUser({ data: { place: L.a ? { a: 1, t: L.t } : L } }).then(function (x) { if (x.error) throw x.error; });
      return first.then(function () { return dates(c, uid, L); });
    }).catch(function () {});
  }
  function dates(c, uid, L) {
    var sent = null; try { sent = JSON.parse(get(SENT) || "null"); } catch (e) {}
    var sig = [uid, L.la, L.lo, L.tz].join("|"), nairobi = !!L.nb;
    if (nairobi && !sent && Date.now() - L.t > 7 * 86400000) return;
    if (sent && sent.sig === sig && (nairobi || Date.now() - sent.t < 7 * 86400000)) return;
    if (!nairobi && !G.place) return;
    return (nairobi ? Promise.resolve(null) : table()).then(function (cal) {
      return c.from("reminder_prefs").select("prefs").eq("user_id", uid).maybeSingle().then(function (r) {
        if (r.error) throw r.error;
        var p = Object.assign({}, r.data && r.data.prefs);
        if (cal) p.cal = cal; else if (p.cal) delete p.cal; else return {};
        return c.from("reminder_prefs").upsert({ user_id: uid, prefs: p, updated_at: new Date().toISOString() });
      });
    }).then(function (r) { if (!r.error) set(SENT, JSON.stringify({ sig: sig, t: Date.now() })); });
  }
  // { tz, from, t: month letter and lunar day (two figures) of every day, d: [[day number, fast, Ekadasi, [break from, to] or 0, [events]]] }
  function table() {
    var from = G.today();
    return G.range(from, AHEAD).then(function (l) {
      var d = [];
      l.forEach(function (v, i) {
        var ev = v.events.filter(function (t) { return t && !/^(Fasting for|Break fast)/.test(t); });
        if (v.fast || v.parana || ev.length) d.push([i, v.fast, v.ekadasi || "", v.parana ? [v.parana.from, v.parana.to] : 0, ev]);
      });
      return { tz: G.place.tz, from: G.iso(from), t: l.map(function (v) { return String.fromCharCode(97 + v.masa) + ("0" + v.tithi).slice(-2); }).join(""), d: d };
    });
  }

  // ---------- choosing (calendar page) ----------
  var btn = document.getElementById("gc-place"), dlg = null;
  function open() {
    if (!dlg) {
      dlg = document.createElement("dialog"); dlg.className = "pl-dlg"; dlg.setAttribute("aria-labelledby", "pl-t");
      dlg.innerHTML = '<div class="pl-in"><div class="pl-hd"><h2 id="pl-t">Calendar place</h2><button type="button" class="pl-x" aria-label="Close">&times;</button></div>' +
        '<button type="button" class="button" id="pl-loc">Use my location</button><p class="gc-small">The calendar changes with you when you travel.</p>' +
        '<input type="search" id="pl-q" placeholder="Search for a city" aria-label="Search for a city" autocomplete="off"><p id="pl-s" class="gc-small" role="status"></p><ul id="pl-l"></ul></div>';
      document.body.appendChild(dlg);
      var q = dlg.querySelector("#pl-q"), st = dlg.querySelector("#pl-s"), ul = dlg.querySelector("#pl-l"), shown = [];
      var shut = function () { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); btn.focus(); };
      var fill = function () {
        var w = fold(q.value);
        if (w.length < 2) { shown = [NBO]; ul.innerHTML = row(NBO, 0); st.textContent = ""; return; }
        places().then(function (l) {
          if (fold(q.value) !== w) return;
          var a = [], b = [], full = w.replace(/\s*,\s*/, ", ");
          l.forEach(function (p) { if (p.k.indexOf(w) === 0 || (p.k + ", " + p.c).indexOf(full) === 0) a.push(p); else if (p.k.indexOf(w) > 0 || p.c.indexOf(w) === 0) b.push(p); });
          shown = a.concat(b).slice(0, 40); ul.innerHTML = shown.map(row).join("");
          st.textContent = shown.length ? "" : "Not found. Try a larger city nearby.";
        }, function () { st.textContent = "The list of cities could not be loaded. Check your connection."; });
      };
      var row = function (p, i) { return '<li><button type="button" data-i="' + i + '">' + esc(p.n) + "</button></li>"; };
      q.addEventListener("input", fill);
      ul.addEventListener("click", function (e) { var b = e.target.closest("[data-i]"); if (!b) return; save(keep(shown[+b.getAttribute("data-i")])); shut(); show(); });
      dlg.querySelector("#pl-loc").addEventListener("click", function () {
        var b = this; b.disabled = true; st.textContent = "Finding your location...";
        locate().then(function (p) { save(p, true); shut(); show(); }, function (e) { b.disabled = false; st.textContent = e.message; });
      });
      dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.closest(".pl-x")) shut(); });
      fill();
    }
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }
  if (btn) btn.addEventListener("click", open);

  window.ISKCON_PLACE = { table: table, km: km };
  follow(); sync();
})();
