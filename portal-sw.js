/* Member portal offline helper. With internet, the newest files are always used. Without internet (or when it is too slow), saved copies are shown.
   Kept by this file: this site's own pages, scripts, pictures and fonts, in CACHE.
   Kept by the Offline use page (offline.js): the books a member chose, in BOOKS. Database answers are kept by data.js, only for members who chose the app for offline use.
   Changing VERSION empties CACHE for everyone, also for those who saved the app: change it only when really needed. */
var VERSION = "p9";
var CACHE = "portal-" + VERSION, BOOKS = "offline-books", SLOW = 7000;
// Save the calendar ahead of time so it works offline: this year, next year and the helper files (a failure here never blocks the install).
var Y = new Date().getFullYear();
var PRECACHE = ["/calendar", "/calendar.js", "/gcal.js", "/birthday.js", "/profile", "/profile.js", "/styles.css", "/calendar-data/names.json", "/calendar-data/texts.json", "/calendar-data/y" + Y + ".json", "/calendar-data/y" + (Y + 1) + ".json"];

// The site answers both /calendar.html and /calendar: every page is kept once, under its short address, without "?...".
function pageKey(u) { return u.origin + (u.pathname.replace(/\.html?$/, "").replace(/(.)\/+$/, "$1") || "/"); }
function isPagePath(p) { return /\.html?$/.test(p) || !/\.[a-z0-9]+$/i.test(p); }
// A copy that was reached through a redirect may not be used to open a page, so it is kept as a plain copy.
function plainCopy(res) { return res.redirected ? res.blob().then(function (b) { return new Response(b, { status: 200, headers: { "Content-Type": res.headers.get("Content-Type") || "text/html" } }); }) : Promise.resolve(res); }
function keep(key, res) {
  return caches.open(CACHE).then(function (c) { return plainCopy(res).then(function (r) { return c.put(key, r); }); });
}
// scripts and styles have a version in their address: when a new one is saved, the older ones go
function keepCode(r, res) {
  return caches.open(CACHE).then(function (c) {
    return c.put(r, res).then(function () { return c.keys(r, { ignoreSearch: true }); }).then(function (ks) { return Promise.all(ks.map(function (k) { return k.url === r.url ? null : c.delete(k); })); });
  });
}
self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(Promise.all(PRECACHE.map(function (p) {
    var u = new URL(p, location.origin);
    return fetch(new Request(u, { cache: "reload" })).then(function (r) { if (r.ok) return keep(isPagePath(p) ? pageKey(u) : u.href, r); }).catch(function () {});
  })));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("portal-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
function notHere() {
  return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>No internet | ISKCON JUJA</title><body style="font-family:sans-serif;text-align:center;padding:20vh 20px;background:#fbf1d6;color:#0e2347"><h1>No internet</h1><p>This page is not saved on this device.</p><p><a href="/dashboard" style="color:#800020;font-weight:700">Home</a></p></body></html>', { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
}
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  if (/\/app-update\.js$/.test(u.pathname) && u.search.indexOf("?t=") === 0) return;      // "Check for updates" must get the answer of the site itself, never a saved copy
  if (u.pathname.indexOf("/social-media/") === 0) return;      // Admin > Social posts: not kept on the phone
  if ((u.hostname.indexOf("media.") === 0 && /^\/books\/.+\.json$/.test(u.pathname)) || /^\/storage\/v1\/object\/public\/library\/.+\.(json|webp|jpg)$/.test(u.pathname)) { e.respondWith(book(r, u)); return; }   // the second: covers and books added in Admin > Books
  var cdn = u.hostname === "cdn.jsdelivr.net" && /supabase-js/.test(u.pathname);
  if (u.origin !== location.origin && !cdn) return;
  var isPage = !cdn && (r.mode === "navigate" || isPagePath(u.pathname));
  var code = !cdn && /\.(js|css)$/.test(u.pathname);
  if (cdn || (!isPage && !code && /\.(svg|png|jpe?g|webp|woff2?)$/.test(u.pathname))) {
    // images, fonts and the sign-in library: shown from the saved copy at once (fast), refreshed in the background for next time
    e.respondWith(caches.open(CACHE).then(function (ca) { return ca.match(r).then(function (m) {
      var net = fetch(r).then(function (res) { if (res && (res.ok || res.type === "opaque")) ca.put(r, res.clone()); return res; }).catch(function () { return m || Response.error(); });
      return m || net;
    }); }));
    return;
  }
  // pages, scripts and data files: fetched fresh first, because scripts and styles must match the page that loads them
  var key = isPage ? pageKey(u) : r;
  var net = fetch(r).then(function (res) {
    if (res && res.ok) { var c = res.clone(); e.waitUntil((code ? keepCode(r, c) : keep(key, c)).catch(function () {})); }
    return res;
  });
  e.waitUntil(net.catch(function () {}));
  e.respondWith(new Promise(function (done) {
    var over = false;
    function use(x) { if (!over) { over = true; done(x); } }
    // very slow internet: the saved copy of exactly this file, if there is one
    var t = setTimeout(function () { caches.match(key).then(function (m) { if (m) use(m); }); }, SLOW);
    net.then(function (res) { clearTimeout(t); use(res); }, function () {
      clearTimeout(t);
      caches.match(key).then(function (m) { return m || (isPage ? null : caches.match(r, { ignoreSearch: true })); }).then(function (m) { use(m || (isPage ? notHere() : Response.error())); });
    });
  }));
});
// Books: a saved book is read from the device at once (its address changes when the book is corrected). The list of books is fetched fresh first.
function book(r, u) {
  return caches.has(BOOKS).then(function (has) {
    if (!has) return fetch(r);
    return caches.open(BOOKS).then(function (c) {
      if (/\/books\/index\.json$/.test(u.pathname)) return fetch(r).then(function (res) { if (res.ok) c.put(r.url, res.clone()); return res; }).catch(function () { return c.match(r.url).then(function (m) { return m || Response.error(); }); });
      return c.match(r.url).then(function (m) { return m || fetch(r).catch(function () { return c.match(r.url, { ignoreSearch: true }).then(function (o) { return o || Response.error(); }); }); });
    });
  });
}

// Phone reminders sent by the website (see worker/index.js). The message is a small JSON: { title, body, url, tag }.
self.addEventListener("push", function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "ISKCON JUJA", {
    body: d.body || "", tag: d.tag || undefined, renotify: !!d.tag, icon: "/images/app-192.png", badge: "/images/app-192.png", data: { url: d.url || "/calendar.html" }
  }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || "/calendar.html";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ("focus" in cs[i]) { cs[i].navigate && cs[i].navigate(url); return cs[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
