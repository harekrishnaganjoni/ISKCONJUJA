// MEMBER PORTAL: "Phone reminders". Each member chooses which reminders they want and switches them on for this phone.
// Choices are in reminder_prefs, phones in reminder_devices (both private to the member, see supabase/35-...sql).
// The reminder of a reading plan is set in the plan itself (plans.js); books.html uses only ISKCON_REMIND from this file.
// The sender (worker/index.js) reads them and sends the notifications at the right times (Nairobi time).
(function () {
  "use strict";
  var D = window.ISKCON_DATA, root = document.getElementById("rm-box");
  if (!D || !D.READY) return;
  var c = D.client, uid = null, devices = [], mine = null, vapid = "", isAdm = false, here = "";
  var DEF = { fast_eve: true, fast_day: true, main_eve: true, main_day: true, fest_eve: false, fest_day: false, ev_eve: true, ev_hours: true, ev_hours_n: 3, own_eve: true, own_day: true, tm_eve: "18:00", tm_day: "06:00", art_notice: true, art_notice_days: 3, art_digest: true, social: true };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function b64uToBytes(s) { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; var b = atob(s), o = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o; }
  function bytesToB64u(buf) { var s = ""; new Uint8Array(buf).forEach(function (x) { s += String.fromCharCode(x); }); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function label() {
    var u = navigator.userAgent;
    return /iPhone|iPad/.test(u) ? "iPhone / iPad" : /Android/.test(u) ? "Android phone" : /Windows/.test(u) ? "Windows computer" : /Mac/.test(u) ? "Mac" : "This device";
  }
  var supported = ("serviceWorker" in navigator) && ("PushManager" in window) && ("Notification" in window);
  var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone;
  var iOS = /iPhone|iPad/.test(navigator.userAgent);

  // Asks for permission and keeps this phone in the member's own list. Used by the profile and by the reading plans.
  function switchOn(key) {
    return Notification.requestPermission().then(function (perm) {
      if (perm !== "granted") throw new Error("Notifications are blocked for this site. Allow them in the browser settings (the lock icon next to the address), then try again.");
      return navigator.serviceWorker.ready;
    }).then(function (reg) {
      return reg.pushManager.getSubscription().then(function (old) {
        // a subscription made with an older key must be replaced
        return (old ? Promise.all([old.unsubscribe(), c.from("reminder_devices").delete().eq("endpoint", old.endpoint)]) : Promise.resolve()).then(function () { return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uToBytes(key) }); });
      });
    }).then(function (sub) {
      return c.from("reminder_devices").upsert({ user_id: uid, endpoint: sub.endpoint, p256dh: bytesToB64u(sub.getKey("p256dh")), auth: bytesToB64u(sub.getKey("auth")), label: label() }, { onConflict: "endpoint" });
    }).then(function (r) { if (r && r.error) throw new Error(r.error.message); });
  }
  var IOS_HOW = "On an iPhone: first open this site in Safari, tap Share, then <b>Add to Home Screen</b>, open it from the Home Screen, and come back here.", NOT_HERE = "This browser cannot show phone reminders. Try Chrome on Android, or install the app.";
  // Reading plans: a button is shown in `box` only when this phone does not get reminders yet
  window.ISKCON_REMIND = { offer: function (box) {
    if (!box) return;
    if (!supported || (iOS && !standalone)) { box.innerHTML = '<p class="rp-note">' + (iOS && !standalone ? IOS_HOW : NOT_HERE) + "</p>"; return; }
    Promise.all([c.auth.getSession(), navigator.serviceWorker.getRegistration()]).then(function (r) {
      uid = r[0].data.session && r[0].data.session.user.id; if (!uid) return;
      return Promise.all([c.from("site_settings").select("value").eq("key", "vapid_public").maybeSingle(), c.from("reminder_devices").select("endpoint").eq("user_id", uid), r[1] ? r[1].pushManager.getSubscription() : null]).then(function (x) {
        var key = x[0].data && x[0].data.value, here = x[2] && Notification.permission === "granted" && (x[1].data || []).some(function (d) { return d.endpoint === x[2].endpoint; });
        if (!key || x[1].error || here) return;
        box.innerHTML = '<p class="rp-note"><button type="button" class="button">Switch reminders on for this phone</button><span role="status"></span></p>';
        var b = box.querySelector("button"), s = box.querySelector("span");
        b.addEventListener("click", function () {
          b.disabled = true; s.textContent = "";
          switchOn(key).then(function () { b.remove(); s.textContent = "\u2713 This phone will get your reminders."; }, function (e) { b.disabled = false; s.textContent = e.message || "Could not switch reminders on."; });
        });
      });
    }).catch(function () {});
  } };
  if (!root) return;

  function render(msg) {
    var p = Object.assign({}, DEF, (mine && mine.prefs) || {});
    var h = "";
    if (!vapid) h += '<p class="gc-problem">Reminders are not switched on by the admins yet. Please check again soon.</p>';
    else if (!supported || (iOS && !standalone)) h += '<p class="gc-small">' + (iOS && !standalone ? IOS_HOW : NOT_HERE) + '</p>';
    else if (here) h += '<p class="nt-on"><span aria-hidden="true">\u2713</span> Notifications are on</p>';
    else h += '<p style="margin:0 0 10px;"><button type="button" class="button" id="rm-on">&#128276; Switch reminders on for this phone</button></p>';
    h += '<div id="rm-dev">' + (devices.length ? '<p class="gc-small" style="margin:0 0 6px;"><b>Phones that get my reminders</b></p>' + devices.map(function (d) { return '<p style="display:flex;gap:10px;align-items:center;margin:0 0 6px;"><span>' + esc(d.label || "A device") + (d.endpoint === here ? " \u00b7 <b>this phone</b>" : "") + ' <span class="gc-small">(added ' + esc(String(d.created_at).slice(0, 10)) + ')</span></span><button type="button" class="button secondary" data-rm-del="' + esc(d.id) + '" style="font-size:12px;padding:4px 12px;min-height:auto;">Remove</button></p>'; }).join("") : '<p class="gc-small">No phone is switched on yet.</p>') + '</div>';
    function time(n, from, to) { var o = ""; for (var i = from * 2; i <= to * 2; i++) { var t = ("0" + Math.floor(i / 2)).slice(-2) + (i % 2 ? ":30" : ":00"), k = +t.slice(0, 2); o += '<option value="' + t + '"' + (p[n] === t ? " selected" : "") + ">" + (k % 12 || 12) + t.slice(2) + (k < 12 ? " AM" : " PM") + "</option>"; } return '<select name="' + n + '">' + o + "</select>"; }
    function group(title, sub, inside) { return '<fieldset class="nt"><legend>' + title + "</legend>" + (sub ? "<p>" + sub + "</p>" : "") + inside + "</fieldset>"; }
    function pair(a) { return chk(a + "_eve", p[a + "_eve"], "The day before") + chk(a + "_day", p[a + "_day"], "On the day"); }
    h += '<form id="rm-form">' +
      group("Ekadashi", "With the time to break the fast", pair("fast")) +
      group("Main festivals", "", "<details><summary>Which days</summary><p>Gaura Purnima, Rama Navami, Nrisimha Chaturdashi, Balarama Purnima, Janmashtami, Radhashtami, Nityananda Trayodashi, Advaita Acharya, Varaha Dvadashi, Vamana Dvadashi, Ratha Yatra, Govardhana Puja, Gita Jayanti; Srila Prabhupada, Srila Bhaktisiddhanta Sarasvati Thakura and Srila Bhaktivinoda Thakura (appearance and disappearance), Srila Gaura Kishora Dasa Babaji (disappearance)</p></details>" + pair("main")) +
      group("Other festivals", "All the other festival and acharya days", pair("fest")) +
      (window.ISKCON_JUJA_OFF ? "" : group("ISKCON Juja: programs and events", "", chk("ev_eve", p.ev_eve, "The day before") + '<label class="nt-r"><input type="checkbox" name="ev_hours"' + (p.ev_hours ? " checked" : "") + '> <span>Before it starts</span><select name="ev_hours_n" aria-label="How long before">' + [1, 2, 3, 4, 5].map(function (n) { return '<option value="' + n + '"' + (+p.ev_hours_n === n ? " selected" : "") + ">" + n + " hour" + (n > 1 ? "s" : "") + "</option>"; }).join("") + "</select></label>")) +
      group("My own dates", "", pair("own")) +
      group("Time", "", '<label class="nt-r"><span>The day before, at</span>' + time("tm_eve", 12, 21) + '</label><label class="nt-r"><span>On the day, at</span>' + time("tm_day", 3, 9) + "</label>") +
      group("Reading plans", "", '<p>The time is set in <a href="books.html#plans">each plan</a>.</p>') +
      (isAdm ? group("For admins: articles", "", '<label class="nt-r"><input type="checkbox" name="art_notice"' + (p.art_notice ? " checked" : "") + '> <span>Before an article is posted</span><select name="art_notice_days" aria-label="How many days before">' + [1, 2, 3, 5, 7, 14].map(function (n) { return '<option value="' + n + '"' + (+p.art_notice_days === n ? " selected" : "") + ">" + n + " day" + (n > 1 ? "s" : "") + "</option>"; }).join("") + "</select></label>" + chk("art_digest", p.art_digest, "Every Ekadasi: posts to prepare until the next one")) + group("For admins: social media", "", chk("social", p.social, "When a post is out")) : "") +
      '</form><p id="rm-status" class="nt-s" aria-live="polite">' + (msg || "") + "</p>";
    root.innerHTML = h;
  }
  function chk(n, v, t) { return '<label class="nt-r"><input type="checkbox" name="' + n + '"' + (v ? " checked" : "") + "> <span>" + t + "</span></label>"; }
  function status(t, bad) { var s = document.getElementById("rm-status"); if (s) { s.style.color = bad ? "#b33a2e" : "#2E7D32"; s.textContent = t; } }

  function load() {
    return Promise.all([
      c.from("site_settings").select("value").eq("key", "vapid_public").maybeSingle(),
      c.from("reminder_devices").select("id,endpoint,label,created_at").eq("user_id", uid).order("created_at"),
      c.from("reminder_prefs").select("prefs").eq("user_id", uid).maybeSingle(),
      c.from("profiles").select("role").eq("id", uid).maybeSingle(),
      supported ? navigator.serviceWorker.getRegistration().then(function (g) { return g ? g.pushManager.getSubscription() : null; }).catch(function () { return null; }) : null
    ]).then(function (r) {
      isAdm = !!(r[3].data && /admin/.test(r[3].data.role || ""));
      vapid = (r[0].data && r[0].data.value) || ""; devices = (r[1].data) || []; mine = r[2].data;
      here = r[4] && Notification.permission === "granted" && devices.some(function (d) { return d.endpoint === r[4].endpoint; }) ? r[4].endpoint : ""; render();
    }).catch(function () { render("Could not load your reminder choices. Check your connection."); });
  }
  function savePrefs(f) {
    var p = Object.assign({}, mine && mine.prefs); [].forEach.call(f.elements, function (e) { if (e.name) p[e.name] = e.type === "checkbox" ? e.checked : /_n$|_days$/.test(e.name) ? +e.value : e.value; });
    return c.from("reminder_prefs").upsert({ user_id: uid, prefs: p, updated_at: new Date().toISOString() }).then(function (r) { if (!r.error) mine = { prefs: p }; return r; });
  }
  root.addEventListener("change", function () {   // every choice is kept at once
    savePrefs(document.getElementById("rm-form")).then(function (r) { status(r.error ? r.error.message : "Saved", !!r.error); }, function () { status("Not saved. Check your connection.", true); });
  });
  root.addEventListener("click", function (e) {
    var del = e.target.closest("[data-rm-del]");
    if (del) {
      var id = del.getAttribute("data-rm-del"), dv = devices.filter(function (x) { return x.id === id; })[0];
      c.from("reminder_devices").delete().eq("id", id).then(function () {
        navigator.serviceWorker && navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (s) { if (s && dv && s.endpoint === dv.endpoint) s.unsubscribe(); }).catch(function () {});
        load();
      });
      return;
    }
    if (!e.target.closest("#rm-on")) return;
    var btn = e.target.closest("#rm-on"); btn.disabled = true;
    var form = document.getElementById("rm-form");
    switchOn(vapid).then(function () {
      return (mine ? Promise.resolve() : savePrefs(form));
    }).then(function () { return load(); }).then(function () { status(""); })
      .catch(function (err) { btn.disabled = false; status(err.message || "Could not switch reminders on.", true); });
  });
  (D.client.auth.getSession ? D.client.auth.getSession() : Promise.resolve({ data: {} })).then(function (r) {
    var s = r && r.data && r.data.session; if (!s) { root.innerHTML = '<p class="gc-small">Sign in to choose reminders.</p>'; return; }
    uid = s.user.id; load();
  });
})();
