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
    },
    mine: function () {      // the member's own messages with the answers of the admins (SQL 70); null when not signed in
      var D = window.ISKCON_DATA; if (!D || !D.client) return Promise.resolve(null);
      return D.client.auth.getSession().then(function (r) { return r.data.session ? D.client.rpc("my_feedback") : null; }).then(function (r) { if (r && r.error) throw r.error; return r && (r.data || []); });
    },
    mark: function (list) {      // a gold dot when there is an answer this device has not shown yet
      var seen = "", last = ""; try { seen = localStorage.getItem("fb_seen") || ""; } catch (e) {}
      (list || []).forEach(function (x) { if (x.replied_at && x.replied_at > last) last = x.replied_at; });
      var n = last > seen, b = document.getElementById("ph-me-btn"), a = document.getElementById("ph-me-feedback"); F.last = last;
      if (b) { b.classList.toggle("has-new", n); b.setAttribute("aria-label", n ? "My account, new answer to your feedback" : "My account"); }
      if (a) { a.classList.toggle("has-new", n); a.innerHTML = "&#128172; Feedback" + (n ? ' <span class="fb-dot">New answer</span>' : ""); }
      return n;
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
  var WALL = "https://media.iskconjuja.co.ke/wallpapers/krishna-wallpapers-1.10.apk";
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
    // only the social pages, with their own icons in their own colours (owner, 30 Dec 2026); the page can be reached without them: address in ISKCON Juja, privacy in My profile
    var pf = document.createElement("footer"), svg = function (inner) { return '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false">' + inner + "</svg>"; };
    pf.className = "ph-foot juja-only";
    pf.innerHTML = [
      ["Facebook", 'data-setting-link="facebook_url" hidden', '<circle cx="12" cy="12" r="11" fill="#fff"/><path fill="#0866ff" d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/>'],
      ["Instagram", 'data-setting-link="instagram_url" hidden', '<defs><radialGradient id="pf-ig" cx=".27" cy="1.08" r="1.15"><stop offset="0" stop-color="#fd5"/><stop offset=".1" stop-color="#fd5"/><stop offset=".5" stop-color="#ff543e"/><stop offset="1" stop-color="#c837ab"/></radialGradient></defs><path fill="url(#pf-ig)" d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/>'],
      ["TikTok", 'data-setting-link="tiktok_url" hidden', '<g transform="translate(1.2 1.2) scale(.9)"><path fill="#25f4ee" transform="translate(-.9 -.7)" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/><path fill="#fe2c55" transform="translate(.9 .7)" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/><path class="pf-tk" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></g>'],
      ["YouTube", 'data-setting-link="youtube_url" hidden', '<path fill="#fff" d="M8 7h9v10H8z"/><path fill="#f00" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>'],
      ["WhatsApp", 'data-whatsapp="Hi ISKCON JUJA!"', '<path fill="#25d366" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>']
    ].map(function (x) { return '<a href="#" ' + x[1] + ' aria-label="' + x[0] + '" title="' + x[0] + '">' + svg(x[2]) + "</a>"; }).join("");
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

  // Is there an answer to the member's feedback? Asked at most every three hours; a found one is remembered until the box is opened.
  if (!alone && !isAdminPage && window.top === window.self) window.addEventListener("load", function () {
    var t = 0, l = ""; try { t = +localStorage.getItem("fb_look") || 0; l = localStorage.getItem("fb_last") || ""; } catch (e) {}
    if (Math.abs(Date.now() - t) < 3 * 3600000) { if (l) F.mark([{ replied_at: l }]); return; }
    setTimeout(function () {
      F.mine().then(function (x) { if (!x) return; F.mark(x); try { localStorage.setItem("fb_look", Date.now()); localStorage.setItem("fb_last", F.last); } catch (e) {} }).catch(function () {});
    }, 2500);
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
