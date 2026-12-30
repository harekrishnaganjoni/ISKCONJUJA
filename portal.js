// ============================================================
// MEMBER PORTAL chrome + address handling. Loaded on the portal pages
// (sign-in, dashboard, my courses, admin, course editor) just before data.js,
// and on course.html in "host-only" mode (only dresses up on the portal address).
// Public pages never load this and never show member links.
// ============================================================
(function () {
  "use strict";
  var H = window.ISKCON_HOSTS || {}, host = location.hostname;
  var cs = document.currentScript, mode = (cs && cs.getAttribute("data-mode")) || "always";
  var onPortalHost = !!H.portalLive && host === H.portalHost;
  var onPublicHost = (H.publicHosts || []).indexOf(host) >= 0;

  function publicUrl(p) { return H.portalLive ? H.publicOrigin + "/" + p : p; }

  // After the switch, old public addresses of portal pages forward to the portal.
  if (H.portalLive && onPublicHost && mode === "always") {
    location.replace(H.portalOrigin + location.pathname + location.search + location.hash);
    return;
  }
  if (mode !== "always" && !onPortalHost) return; // course.html on the public site stays public
  window.ISKCON_IN_PORTAL = true;
  document.documentElement.classList.add("in-portal");

  // Page name, also when the host serves addresses without ".html" (e.g. /calendar or /calendar/).
  var page = location.pathname.replace(/\/+$/, "").split("/").pop() || "dashboard.html";
  if (!/\.html?$/.test(page)) page += ".html";
  window.ISKCON_PAGE = page;
  // FEEDBACK (owner, 30 Dec 2026). Problems of the app itself are sent without a name (SQL 68, send_feedback; read in Admin > Feedback): the same one once a day from a device, at most five from a page.
  // Never what a member typed or read: only the message of the fault, the file and line, the page, the version and the kind of phone. Messages from members: feedback.js.
  var F = window.ISKCON_FEEDBACK = {
    version: function () {      // of the pages; app-update.js holds the number
      if (window.ISKCON_VERSION) return Promise.resolve(window.ISKCON_VERSION);
      return fetch("app-update.js").then(function (r) { return r.text(); }).then(function (t) { return (/VERSION = "([\d.]+)"/.exec(t) || [])[1] || ""; }).catch(function () { return ""; });
    },
    device: function () {
      var u = navigator.userAgent, d = navigator.userAgentData, app = ""; try { app = sessionStorage.getItem("android_app") === "1" ? "Android app" : ""; } catch (e) {}
      if (!app) app = window.matchMedia && matchMedia("(display-mode: standalone)").matches || navigator.standalone === true ? "web app" : "browser";
      var os = (/Android [\d.]+|iPhone OS \d+|CPU OS \d+|Windows|Mac OS X|Linux/.exec(u) || ["?"])[0], br = (/(?:Edg|OPR|SamsungBrowser|Firefox|CriOS|Chrome|Version)\/\d+/.exec(u) || [""])[0].replace("/", " ").replace("Version", "Safari");
      function all(m, v) { return [m, v || os, br, screen.width + "x" + screen.height, app].filter(Boolean).join(", "); }
      if (!d || !d.getHighEntropyValues) return Promise.resolve(all());
      return d.getHighEntropyValues(["model", "platformVersion"]).then(function (h) { return all(h.model, d.platform === "Android" ? "Android " + h.platformVersion.split(".")[0] : ""); }).catch(function () { return all(); });
    },
    send: function (o, token) {
      return Promise.all([F.version(), F.device()]).then(function (r) {
        o.app = "juja"; o.version = r[0]; o.device = r[1]; o.place = o.place || page.replace(".html", "");
        var h = { apikey: window.SUPABASE_ANON_KEY, "Content-Type": "application/json" }; if (token) h.Authorization = "Bearer " + token;
        return send0(window.SUPABASE_URL + "/rest/v1/rpc/send_feedback", { method: "POST", headers: h, body: JSON.stringify({ p: o }) });
      }).then(function (r) { if (!r.ok) throw new Error("feedback " + r.status); return r.json(); });
    }
  }, send0 = window.fetch && window.fetch.bind(window), sent = 0;
  function fault(text) {
    text = String(text || "").replace(/https?:\/\/[^\s)]*?\/([^\/\s)?]*)(\?[^\s):]*)?/g, "$1").slice(0, 1200);      // addresses are cut down to the file name
    if (!text || !onPortalHost || !send0 || sent >= 5 || navigator.onLine === false || /Script error|ResizeObserver|AbortError|Failed to fetch|Load failed|NetworkError|extension:/i.test(text)) return;
    var day = new Date().toISOString().slice(0, 10), key = page + text.slice(0, 160), said;
    try { said = JSON.parse(localStorage.getItem("fault_sent") || "{}"); if (said.day !== day) said = { day: day, k: [] }; if (said.k.indexOf(key) >= 0) return; said.k = said.k.concat(key).slice(-40); localStorage.setItem("fault_sent", JSON.stringify(said)); } catch (e) { return; }
    sent++; F.send({ kind: "problem", message: text }).catch(function () {});
  }
  window.addEventListener("error", function (e) {
    if (e.message) fault(e.message + "\n" + (e.filename || "") + ":" + e.lineno + (e.error && e.error.stack ? "\n" + String(e.error.stack).split("\n").slice(0, 6).join("\n") : ""));
    else if (e.target && e.target.tagName === "SCRIPT" && e.target.src.indexOf(location.origin) === 0) fault("File did not load: " + e.target.src);
  }, true);
  window.addEventListener("unhandledrejection", function (e) { var r = e.reason; fault(r && (r.stack || r.message) ? (r.message || "") + "\n" + String(r.stack || "").split("\n").slice(0, 6).join("\n") : typeof r === "string" ? r : ""); });
  if (send0) window.fetch = function (a, b) {      // answers of the database that say something is wrong with the app (not a wrong password or an expired sign-in)
    var p = send0(a, b);
    try {
      var u = String(a && a.url || a);
      if (u.indexOf(window.SUPABASE_URL + "/rest/") === 0) p.then(function (r) { if (r.status >= 400 && [401, 403, 406].indexOf(r.status) < 0) fault("Database answered " + r.status + ": " + ((b && b.method) || "GET") + " " + u.split("?")[0].split("/rest/v1/")[1]); }, function () {});
    } catch (e) {}
    return p;
  };

  // BIG SCREEN (tv.html): "tv" = the enlarged layout with arrow keys (tv.js). "guest" = used without signing in: songs, books and calendar, with the progress kept on this device.
  function kept(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  window.ISKCON_TV_SET = /Android TV|Google ?TV|GoogleTV|BRAVIA|AFT[A-Z]|SMART-TV|SmartTV|Tizen|Web0S|webOS TV|HbbTV|CrKey/i.test(navigator.userAgent);
  if (window.ISKCON_TV_SET && kept("iskcon_tv") === null && page === "devotees.html") { location.replace("tv.html"); return; }
  if (page === "tv.html" && kept("iskcon_tv") === null) { try { localStorage.setItem("iskcon_tv", "1"); } catch (e) {} }
  var tv = kept("iskcon_tv") === "1" && page !== "admin.html" && page !== "course-editor.html" && window.top === window.self, guest = kept("iskcon_guest") === "1", alone = page === "devotees.html" || page === "register.html" || page === "tv.html";
  if (tv) { document.documentElement.classList.add("tv"); var tj = document.createElement("script"); tj.src = "tv.js"; document.head.appendChild(tj); }
  // The Juja part of the app can be switched off by devotees elsewhere (My profile > Account): "juja-only" things are hidden and the plain ISKCON logo is shown. See juja.js.
  var noJuja = window.ISKCON_JUJA_OFF = kept("iskcon_juja") === "0"; if (noJuja) document.documentElement.classList.add("no-juja");
  function on(p) { return page === p ? ' class="on" aria-current="page"' : ""; }

  // HEADER: the official ISKCON JUJA header (logo + title, Hare Krishna maha-mantra, Srila Prabhupada's photo and caption) is NEVER removed.
  // It is kept exactly as on the public site; only the menu bar under it is the portal's own.
  var old = document.querySelector("header.site-header");
  var top = old && old.querySelector(".header-top");
  var topHtml = top ? top.outerHTML :
    '<div class="header-top"><div class="header-top__inner">' +
      '<a class="brand" href="index.html" aria-label="ISKCON JUJA home"><img class="brand-logo" src="images/juja-logo.svg" alt="ISKCON Juja"><span class="brand-text"><span class="brand-name">ISKCON JUJA</span></span></a>' +
      '<div class="header-mantra" aria-label="Maha Mantra"><p>Hare Krishna Hare Krishna Krishna Krishna Hare Hare</p><p>Hare Rama Hare Rama Rama Rama Hare Hare</p></div>' +
      '<div class="prabhupada-block"><p class="prabhupada-caption">ISKCON Founder Acharya HDG Srila A.C Bhaktivedanta Swami Prabhupada</p><img class="prabhupada-portrait" src="images/prabhupada-header.webp" alt="Srila Prabhupada" width="55" height="55"></div>' +
    '</div></div>';
  var brandBar = document.createElement("header");
  brandBar.className = "ph-top";
  brandBar.innerHTML = topHtml;
  Array.prototype.forEach.call(brandBar.querySelectorAll(".brand-text"), function (n) { n.parentNode.removeChild(n); });   // the logo says it already
  if (noJuja) { var lg = brandBar.querySelector(".brand-logo"); if (lg) { lg.src = "images/iskcon-logo.svg"; lg.alt = "ISKCON"; } }
  var bl = brandBar.querySelector("a.brand"); if (bl) { bl.setAttribute("href", publicUrl("index.html")); bl.setAttribute("title", "Go to the public website"); }

  var isAdminPage = page === "admin.html" || page === "course-editor.html";
  // The separate Android app "Krishna Wallpapers" (owner, 30 Dec 2026): on an Android phone "Wallpapers" in the menu downloads it; computers and iPhones get the page with the pictures.
  // The file is in the media repository, wallpapers/. A new version: put the new file and app.json there (tools/publish.py of the app) and change the number here.
  var WALL = "https://media.iskconjuja.co.ke/wallpapers/krishna-wallpapers-1.5.apk";
  var wallPhone = /Android/.test(navigator.userAgent) && !window.ISKCON_TV_SET && !/Android [1-6]\b/.test(navigator.userAgent);
  document.addEventListener("click", function (e) {      // the download starts by the link itself; this shows what to do with the file
    var a = e.target.closest && e.target.closest("[data-wall-app]"); if (!a) return;
    var d = document.getElementById("wall-help");
    if (!d) {
      d = document.createElement("div"); d.id = "wall-help"; d.className = "install-help";
      d.innerHTML = '<div class="install-card" role="dialog" aria-modal="true" aria-labelledby="wall-h"><h3 id="wall-h">Krishna Wallpapers is downloading</h3><ol><li>Open the file when it is ready (6 MB).</li><li>If your phone asks, allow your browser to install apps.</li><li>Tap <b>Install</b>, open the app, then tap <b>Set as wallpaper</b>.</li></ol>' +
        (page === "wallpapers.html" ? "" : '<p><a href="wallpapers.html" style="display:inline-flex;align-items:center;min-height:44px">Only the pictures</a></p>') + '<button type="button" class="button">Got it</button></div>';
      document.body.appendChild(d);
      d.addEventListener("click", function (x) { if (x.target === d || x.target.tagName === "BUTTON") d.hidden = true; });
      document.addEventListener("keydown", function (x) { if (x.key === "Escape") d.hidden = true; });
    }
    d.hidden = false; d.querySelector("button").focus();
  });
  window.ISKCON_WALL_APP = wallPhone ? WALL : "";      // wallpapers.js

  // The profile icon (top right): Profile, Admin portal (admins only), Install the app, Sign out.
  function profileMenu() {
    return '<div class="ph-me" data-member-nav hidden>' +
      '<button type="button" class="ph-me-btn" id="ph-me-btn" aria-haspopup="true" aria-expanded="false" aria-label="My account"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></button>' +
      '<div class="ph-me-menu" id="ph-me-menu" hidden>' +
        '<a href="profile.html"' + on("profile.html") + '>&#128100; My profile</a>' +
        '<a href="profile.html#pf-remind">&#128276; Notifications</a>' +
        (wallPhone ? '<a href="' + WALL + '" data-wall-app>&#128444;&#65039; Wallpapers app</a>' : '<a href="wallpapers.html">&#128444;&#65039; Wallpapers</a>') +
        '<a href="admin.html" data-admin-nav hidden>&#128274; Admin portal</a>' +
        '<a href="#" id="ph-me-tour" role="button">&#10024; App guide</a>' +
        '<a href="tv.html">&#128250; Big screen</a>' +
        '<a href="#" id="ph-me-feedback" role="button">&#128172; Feedback</a>' +
        '<span id="ph-me-install"></span>' +
        '<a href="#" class="sign-out-trigger">&#128682; Sign out</a>' +
      '</div></div>';
  }
  function guestMenu() { return '<a class="ph-link" href="devotees.html">Sign in</a><a class="ph-link" href="tv.html">Big screen</a>'; }
  var head = document.createElement("div");
  head.className = "ph" + (isAdminPage ? " ph-admin" : "");
  head.innerHTML =
    '<div class="ph-in">' +
      (isAdminPage ? '<span class="ph-tag ph-tag-admin">&#128274; Admin Portal</span>' +
        (page === "course-editor.html" ? '<nav class="ph-nav" aria-label="Admin portal"><a href="admin.html#courses">&larr; Courses</a></nav>' : "") +
        '<div class="ph-act"><a class="ph-link" href="dashboard.html">&larr; Member portal</a><a class="ph-link" href="' + publicUrl("index.html") + '">Public site</a>' +
        '<button class="theme-switch-nav" type="button" data-theme-toggle aria-label="Toggle theme"></button><a href="#" class="sign-out-trigger ph-out" data-member-nav hidden>Sign Out</a></div>'
      : '<span class="ph-tag">Member Portal</span>' +
      (alone ? "" : '<nav class="ph-nav" aria-label="Portal">' +
        '<a href="dashboard.html"' + on("dashboard.html") + '>Home</a>' +
        '<a href="my-courses.html"' + (guest ? " data-member-nav hidden" : "") + (/^(my-courses|courses)\.html$/.test(page) ? ' class="on" aria-current="page"' : "") + '>Courses</a>' +
        '<a href="calendar.html"' + on("calendar.html") + '>Calendar</a>' +
        '<a href="songbook.html"' + on("songbook.html") + '>Songs &amp; Prayers</a>' +
        '<a href="books.html"' + on("books.html") + '>Books</a>' +
      '</nav>') +
      '<div class="ph-act">' +
        '<span class="ph-today" id="ph-today"></span>' +
        '<button class="theme-switch-nav" type="button" data-theme-toggle aria-label="Toggle theme"></button>' +
        (alone ? '<a href="#" class="sign-out-trigger ph-out" data-member-nav hidden>Sign Out</a>' : profileMenu() + (guest ? '<span class="ph-guest">' + guestMenu() + "</span>" : "")) +
      '</div>') +
    '</div>';
  if (!isAdminPage && head.querySelector(".ph-nav")) document.documentElement.classList.add("has-nav");   // on phones the menu is at the bottom of the screen (portal.css, "THE LOOK")
  if (old) { old.parentNode.insertBefore(brandBar, old); old.parentNode.insertBefore(head, old); old.parentNode.removeChild(old); }
  else { document.body.insertBefore(head, document.body.firstChild); document.body.insertBefore(brandBar, head); }

  var foot = document.querySelector("footer.footer");
  if (foot) {
    var pf = document.createElement("footer");
    pf.className = "ph-foot";
    pf.innerHTML =
      '<p class="pf-row juja-only"><span data-setting-text="address_short">Anthusia Apartments, Muraya Access road, Juja</span> &middot; <a data-contact-phone href="#">Call or WhatsApp</a> &middot; <a data-map-link href="https://www.google.com/maps/search/?api=1&amp;query=Anthusia+Apartments+Muraya+Access+Road+Gachororo+Juja+Kenya" target="_blank" rel="noopener">Map</a></p>' +
      '<p class="pf-row"><a href="https://bbt.org/" target="_blank" rel="noopener">BBT</a> &middot; <a href="https://www.prabhupada.net/" target="_blank" rel="noopener">Srila Prabhupada</a> &middot; <a href="https://iskcon.org/" target="_blank" rel="noopener">ISKCON</a> &middot; <a href="https://vedabase.io/en/" target="_blank" rel="noopener">Vedabase</a>' +
      '<span class="juja-only"> &middot; <a href="#" data-setting-link="facebook_url" hidden>Facebook</a><a href="#" data-setting-link="instagram_url" hidden>Instagram</a><a href="#" data-setting-link="tiktok_url" hidden>TikTok</a><a href="#" data-setting-link="youtube_url" hidden>YouTube</a></span></p>' +
      '<p class="pf-row">&copy; ' + new Date().getFullYear() + ' ISKCON JUJA &middot; <a href="' + publicUrl("privacy.html") + '">Privacy</a> &middot; <a href="' + publicUrl("index.html") + '">Public website</a></p>';
    foot.parentNode.replaceChild(pf, foot);
  }
  document.querySelectorAll("a[data-public-link]").forEach(function (a) { a.setAttribute("href", publicUrl(a.getAttribute("href"))); });
  var fl = document.querySelector(".float-stack"); if (fl) fl.parentNode.removeChild(fl);

  // Vaishnava calendar helpers (today's date strip, milestone greetings, the member's place) on every portal page except the sign-in page.
  if (!alone && !isAdminPage) {
    window.addEventListener("load", function () {
      function add(src) { return new Promise(function (ok) { var x = document.createElement("script"); x.src = src; x.onload = x.onerror = ok; document.body.appendChild(x); }); }
      (window.ISKCON_GCAL ? Promise.resolve() : add("gcal.js")).then(function () { return add("birthday.js"); }).then(function () { return add("place.js"); });
    });
  }

  // Android phones: "Check for updates" and "Quit" in the menu, and a newer version of the app when there is one. Also in the copy installed by the browser, which leads to the real app.
  if (!alone && window.top === window.self) window.addEventListener("load", function () {
    var inApp = false; try { inApp = sessionStorage.getItem("android_app") === "1"; } catch (e) {}
    if (!inApp && (!/Android/i.test(navigator.userAgent) || window.ISKCON_TV_SET)) return;
    var u = document.createElement("script"); u.src = "app-update.js"; document.body.appendChild(u);
  });

  // "Feedback" in the menu: the message box (feedback.js) is loaded when it is opened
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("#ph-me-feedback"); if (!a) return;
    e.preventDefault();
    if (F.open) return F.open();
    var x = document.createElement("script"); x.src = "feedback.js"; x.onload = function () { F.open(); }; document.body.appendChild(x);
  });

  // The optional first-use tour (tour.js) is loaded only when needed: offered once on the dashboard, carried on from page to page, or opened from the profile menu.
  if (!alone && !isAdminPage && window.top === window.self) {
    var tour = function (then) {
      if (window.ISKCON_TOUR) { then(); return; }
      var x = document.createElement("script"); x.src = "tour.js"; x.onload = then; document.body.appendChild(x);
    };
    window.addEventListener("load", function () {
      var run = null, asked = null, embed0 = /[?&]embed=1/.test(location.search);
      try { run = sessionStorage.getItem("iskcon_tour_step"); asked = localStorage.getItem("iskcon_tour"); } catch (e) { return; }
      if (!embed0 && (run !== null || (page === "dashboard.html" && !asked && !guest && !tv))) tour(function () { window.ISKCON_TOUR.check(); });
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest("#ph-me-tour")) return;
      e.preventDefault(); tour(function () { window.ISKCON_TOUR.start(document.getElementById("ph-me-btn")); });
    });
  }

  // Installable app: only on the portal's own address, so the public site never becomes part of it.
  if (onPortalHost) {
    window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); window.ISKCON_PROMPT = e; });   // used by install.js
    // The installed app, opened for the first time without the choice of what to install (an iPhone, or installed from the browser's own menu): ask it now, once.
    if (page === "dashboard.html" && window.top === window.self && window.caches && "serviceWorker" in navigator && ((window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true)) {
      var chosen = 1; try { chosen = localStorage.getItem("off_want") || localStorage.getItem("off_asked"); } catch (e) {}
      if (!chosen && !guest && navigator.onLine !== false) window.addEventListener("load", function wait() { if (document.body.classList.contains("auth-checking")) setTimeout(wait, 200); else if (window.ISKCON_CURRENT_ROLE) location.replace("offline.html"); });
    }
    var l = document.createElement("link"); l.rel = "manifest"; l.href = /Android/i.test(navigator.userAgent) && !/Android [1-6]\b/.test(navigator.userAgent) && !window.ISKCON_TV_SET ? "/portal-android.webmanifest" : "/portal.webmanifest"; document.head.appendChild(l); var ai = document.createElement("link"); ai.rel = "apple-touch-icon"; ai.href = "/images/app-180.png"; document.head.appendChild(ai);
    var m = document.createElement("meta"); m.name = "theme-color"; m.content = "#800020"; document.head.appendChild(m);
    if ("serviceWorker" in navigator) { try { navigator.serviceWorker.register("/portal-sw.js"); } catch (e) {} }
    // Members who installed everything for offline use: fetch what is new, about once a day, a little after the page has opened.
    if (!isAdminPage && page !== "offline.html" && window.top === window.self) window.addEventListener("load", function () {
      setTimeout(function () {
        try { if ((localStorage.getItem("off_want") || "").search(/"(all|app)":true/) < 0 || navigator.onLine === false || Date.now() - (+localStorage.getItem("off_sync") || 0) < 72e6) return; } catch (e) { return; }
        var x = document.createElement("script"); x.src = "offline.js"; x.onload = function () { if (window.ISKCON_OFFLINE) window.ISKCON_OFFLINE.sync(true).catch(function () {}); }; document.body.appendChild(x);
      }, 8000);
    });
  }

  // Profile menu open/close.
  document.addEventListener("click", function (e) {
    var b = document.getElementById("ph-me-btn"), m = document.getElementById("ph-me-menu");
    if (!b || !m) return;
    if (b.contains(e.target)) { m.hidden = !m.hidden; b.setAttribute("aria-expanded", m.hidden ? "false" : "true"); }
    else if (!m.contains(e.target) || e.target.closest("a")) { m.hidden = true; b.setAttribute("aria-expanded", "false"); }
  });

  var embed = /[?&]embed=1/.test(location.search);
  if (embed) document.documentElement.classList.add("embed");
})();
