// ============================================================
// INSTALLING THE APP (offline.html). While installing, a member has two choices (owner, 28 Dec 2026): offline use, or only the web app, which needs the internet.
// Offline use holds the app and the sections of the library the member ticks (all of them at first). Books are not chosen one by one.
// The choice: off_want = { app: offline use or not, all: every section, also ones added later, cats: names of the ticked sections }.
// It is a step of the installation, not an item of the menu. "Install the app" (install.js) opens it; an app that was installed without this choice asks it once when first opened (portal.js).
// Later: My profile > Account > Installed on this device.
// - The app: every member page is opened once in a hidden frame, so its files, pictures and texts are saved by portal-sw.js, data.js and songbook.js.
//   A new member page must be added to PAGES.
// - Books: all files of a book are saved in the "offline-books" store, which portal-sw.js reads. A corrected book is fetched again by itself.
// portal.js also loads this file quietly, about once a day, for members who chose everything: that is when updates are fetched.
// The choice is kept on the device only (localStorage "off_want"), because it is about the device.
// ============================================================
(function () {
  "use strict";
  if (window.ISKCON_OFFLINE || window.top !== window.self || !window.caches) return;
  var BASE = window.ISKCON_MEDIA_BOOKS || "https://media.iskconjuja.co.ke/books/", LIBRARY = String(window.SUPABASE_URL || "").replace(/\/$/, "") + "/storage/v1/object/public/library/", STORE = "offline-books", READING = "sri-namamrta", APP_KB = 3100, APP_DISK = 5200, BIG = 20480;   // BIG (KB): from this size the member is asked once more
  var PAGES = ["dashboard.html", "calendar.html", "songbook.html", "books.html#notes", "my-courses.html", "profile.html", "juja.html", "wallpapers.html", "offline.html", "course.html"];
  var books = [], running = null, stopped = false, prog = {}, onChange = function () {};

  function get(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function want() { return get("off_want", { app: false, all: false }); }
  function offline(w) { return !!(w.all || w.app); }
  function inWant(w, b) { return !!w.all || (w.cats || []).indexOf(b.category || "") >= 0; }
  function have() { return get("off_have", {}); }                 // { slug: version saved }
  function setHave(slug, v) { var h = have(); if (v) h[slug] = v; else delete h[slug]; set("off_have", h); }
  function bookOf(s) { return books.filter(function (b) { return b.slug === s; })[0]; }
  function ver(b) { return (b.v || "1") + (b.xv ? "+" + b.xv : "") + (b.cover ? "+" + b.cover.split("/").pop() : ""); }   // extra lists of a book (link_lectures.py) have their own version
  function needed() { var w = want(); return books.filter(function (b) { return inWant(w, b); }).map(function (b) { return b.slug; }); }

  function list() {
    return caches.open(STORE).then(function (c) {
      return fetch(BASE + "index.json").then(function (r) { if (!r.ok) throw new Error("list " + r.status); return c.put(BASE + "index.json", r.clone()).then(function () { return r.json(); }); })
        .catch(function (e) { return c.match(BASE + "index.json").then(function (m) { if (!m) throw e; return m.json(); }); });
    }).then(function (j) { var l = (j && j.books) || [], D = window.ISKCON_DATA; return D && D.addLibrary ? D.addLibrary(l) : l; }).then(function (l) { books = l; return books; });
  }

  // ---- one book: files that are already here are not fetched again, so a stopped download goes on where it was
  function saveBook(b) {
    var q = "?v=" + encodeURIComponent(b.v || ""), xq = b.xv ? "?v=" + encodeURIComponent(b.xv) : q, extra = b.extra || [], dir = (b.base || BASE) + b.slug + "/";
    return caches.open(STORE).then(function (c) {
      function one(name) {
        var url = dir + name + (extra.indexOf(name) >= 0 ? xq : b.v ? q : "");
        return c.match(url).then(function (m) { return m || fetch(url).then(function (r) { if (!r.ok) throw new Error(name + " " + r.status); return c.put(url, r.clone()).then(function () { return r; }); }); });
      }
      return one("book.json").then(function (r) { return r.json(); }).then(function (m) {
        var names = m.sections.map(function (s) { return s.file; }).filter(function (n, i, a) { return a.indexOf(n) === i; }), done = 0, at = 0;
        if (b.slug === READING) names.push("daily.json");
        names = names.concat(extra);
        function next() {
          if (stopped) return Promise.reject(new Error("stopped"));
          if (at >= names.length) return Promise.resolve();
          return one(names[at++]).then(function () { done++; prog[b.slug] = done / names.length; onChange(); return next(); });
        }
        return Promise.all([next(), next(), next(), next()]);
      }).then(function () { return clean(c, dir, q, xq); }).then(function () {
        if (!/^https:/.test(b.cover || "")) return covers(c, b.slug, "");   // the cover from Admin > Books; a book is not held up by a picture
        return covers(c, b.slug, b.cover).then(function () { return c.match(b.cover); }).then(function (m) { return m || fetch(b.cover).then(function (r) { if (r.ok) return c.put(b.cover, r); }); }).catch(function () {});
      });
    }).then(function () { setHave(b.slug, ver(b)); delete prog[b.slug]; onChange(); });
  }
  function clean(c, dir, keepQ, alsoQ) {   // keepQ, alsoQ: the versions that stay; nothing = remove the book
    return c.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return k.url.indexOf(dir) === 0 && (!keepQ || (k.url.slice(-keepQ.length) !== keepQ && k.url.slice(-alsoQ.length) !== alsoQ)) ? c.delete(k) : null; })); });
  }
  function covers(c, slug, keep) {   // removes the saved covers of a book, except "keep"
    var re = new RegExp("/library/covers/" + slug + "-[a-z0-9]+\\.(webp|jpg)$");
    return c.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return re.test(k.url) && k.url !== keep ? c.delete(k) : null; })); });
  }
  function removeBook(slug) { return caches.open(STORE).then(function (c) { return Promise.all([clean(c, BASE + slug + "/", ""), clean(c, LIBRARY + slug + "/", ""), covers(c, slug, "")]); }).then(function () { setHave(slug, null); }); }

  // ---- the app: open each page once, out of sight, and wait until it has finished loading
  function openPage(page) {
    return new Promise(function (ok, bad) {
      var f = document.createElement("iframe"), last = -1, calm = 0, t0 = Date.now(), loaded = false, extra = null;
      f.src = page; f.tabIndex = -1; f.title = ""; f.setAttribute("aria-hidden", "true"); f.style.cssText = "position:fixed;left:-2000px;top:0;width:400px;height:800px;border:0;visibility:hidden";
      f.onload = function () { loaded = true; };
      var t = setInterval(function () {
        function end(e) { clearInterval(t); f.remove(); if (e) bad(e); else ok(); }
        if (stopped) return end(new Error("stopped"));
        if (Date.now() - t0 > 120000) return end(new Error("slow " + page));
        if (!loaded || !f.contentWindow) return;
        var w = f.contentWindow, n;
        try { n = w.performance.getEntriesByType("resource").length; } catch (e) { return end(e); }
        if (n !== last || w.ISKCON_BUSY || (extra && extra !== "done")) { last = n; calm = 0; return; }
        if (++calm < 6) return;                                                    // about 1.5 seconds without anything new
        if (page === "course.html" && !extra && w.ISKCON_COURSES) { extra = "busy"; calm = 0; w.ISKCON_COURSES.saveAll().then(function () { extra = "done"; }, end); return; }
        end(w.ISKCON_FAILED ? new Error("data " + page) : null);
      }, 250);
      document.body.appendChild(f);
    });
  }
  function saveApp() {
    set("off_app", 1);                 // from now on data.js keeps the database answers this member sees
    var i = 0;
    return (navigator.serviceWorker ? navigator.serviceWorker.ready : Promise.reject(new Error("no worker"))).then(function next() {
      if (i >= PAGES.length) return;
      prog.app = i / PAGES.length; onChange();
      return openPage(PAGES[i++]).then(next);
    }).then(function () { set("off_app_at", Date.now()); delete prog.app; onChange(); });
  }
  function removeApp() {
    ["off_app", "off_app_at"].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
    return caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("offline-data") === 0; }).map(function (k) { return caches.delete(k); })); });
  }

  // ---- make the device match the choice
  function sync(quiet) {
    if (running) return running;
    stopped = false;
    running = list().then(function () {
      var w = want(), h = have(), need = needed(), jobs = Promise.resolve();
      Object.keys(h).forEach(function (s) { if (need.indexOf(s) < 0) jobs = jobs.then(function () { return removeBook(s); }); });
      if (!offline(w) && get("off_app", 0)) jobs = jobs.then(removeApp);
      if (offline(w) && Date.now() - get("off_app_at", 0) > (quiet ? 7 * 864e5 : get("off_app_at", 0) ? 36e5 : 0)) jobs = jobs.then(saveApp);
      need.forEach(function (s) { var b = bookOf(s); if (b && h[s] !== ver(b)) jobs = jobs.then(function () { return saveBook(b); }); });
      return jobs;
    }).then(function () { set("off_sync", Date.now()); });
    function end() { running = null; prog = {}; onChange(); }
    running.then(end, end);
    return running;
  }
  window.ISKCON_OFFLINE = { sync: sync };

  // ---------- the page ----------
  var box = document.getElementById("off-list"); if (!box) return;
  var $ = function (id) { return document.getElementById(id); }, go = $("off-go"), warn = $("off-warn"), ask = $("off-ask"), say = $("off-say"), home = $("off-home");
  var inApp = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  var first = !localStorage.getItem("off_want"), wasFirst = first, install = first && !inApp;   // first: nothing chosen yet; install: still to be installed
  var pick = offline(want()) ? "all" : "web", cats = [], on = {}, finished = false, bad = "", free = null;
  function mb(kb) { return kb >= 10240 ? Math.round(kb / 1024) + " MB" : (kb / 1024).toFixed(1) + " MB"; }
  function picked() { return books.filter(function (b) { return on[b.category || ""]; }); }
  function sum(key, start, left) { var h = have(); return picked().reduce(function (n, b) { return n + (left && h[b.slug] ? 0 : b[key] || 0); }, left && get("off_app_at", 0) ? 0 : start); }
  function saved() { var h = have(); return !!get("off_app_at", 0) && picked().every(function (b) { return h[b.slug]; }); }
  function row(id, title, sub) {
    return '<label class="off-row"><input type="radio" name="off" value="' + id + '"><span class="off-t"><strong>' + title + "</strong><small>" + sub + '</small></span><span class="off-s" id="off-s-' + id + '"></span></label>';
  }
  function draw() {
    box.innerHTML = '<fieldset class="off-set"><legend class="off-l">What to install</legend>' + row("web", "Web app only", "Needs the internet to use") + row("all", "For offline use", "The app and the books") +
      '<div class="off-secs" id="off-secs" role="group" aria-label="Books to install">' + cats.map(function (c, i) { return '<label class="off-row"><input type="checkbox" value="' + i + '"><span class="off-t"><strong>' + (c || "Books") + '</strong></span><span class="off-s" data-c="' + i + '"></span></label>'; }).join("") + "</div></fieldset>";
    paint();
  }
  function paint() {
    var done = saved(), some = !!get("off_app", 0) || Object.keys(have()).length > 0, kb = sum("kb", APP_KB, true), disk = sum("disk", APP_DISK, true);
    var extra = pick === "all" ? books.filter(function (b) { return have()[b.slug] && !on[b.category || ""]; }) : [];   // saved, but its section is no longer ticked
    [].forEach.call(box.querySelectorAll("input"), function (i) { i.checked = i.type === "radio" ? i.value === pick : !!on[cats[+i.value]]; i.disabled = !!running; });
    $("off-secs").hidden = pick !== "all";
    [].forEach.call(box.querySelectorAll("[data-c]"), function (e) {
      var c = cats[+e.getAttribute("data-c")], bs = books.filter(function (b) { return (b.category || "") === c; }), ok = bs.every(function (b) { return have()[b.slug]; });
      e.textContent = ok ? "\u2713 Saved" : mb(bs.reduce(function (t, b) { return t + (b.kb || 0); }, 0)); e.classList.toggle("ok", ok);
    });
    $("off-h1").textContent = first ? install ? "Install the app" : "Choose what to install" : "Installed on this device";
    var s = $("off-s-all"), n = picked().length + 1, got = (get("off_app_at", 0) && prog.app == null ? 1 : prog.app || 0) + picked().reduce(function (t, b) { return t + (prog[b.slug] != null ? prog[b.slug] : have()[b.slug] ? 1 : 0); }, 0);
    s.textContent = running && pick === "all" ? Math.floor(got / n * 100) + "%" : done ? "\u2713 Saved" : mb(sum("kb", APP_KB));
    s.classList.toggle("ok", done && !running);
    var fetchIt = pick === "all" && !done, drop = (pick === "web" && some) || (!fetchIt && extra.length > 0);
    go.hidden = !running && !fetchIt && !drop && !first; go.textContent = running ? "Stop" : install ? "Install" : fetchIt ? "Download " + mb(kb) : drop ? "Remove from this device" : "Continue";
    var low = free != null && disk > free, text = !running && fetchIt ? "Uses " + mb(kb) + " of internet data and about " + mb(disk) + " of space on this device." + (low ? " There is only " + mb(free) + " free." : "") : "";
    if (!fetchIt || running) ask.hidden = true;
    if (!ask.hidden) go.hidden = true;
    warn.hidden = !text || !ask.hidden; warn.classList.toggle("low", low); if (warn.textContent !== text) warn.textContent = text;
    $("off-ask-t").textContent = "This is a large download. On mobile data it can use up your bundle. " + text;
    home.hidden = !finished || !!running;
    var msg = running ? "Downloading. Keep this page open." : bad || (finished ? "Installed." : ""); if (say.textContent !== msg) say.textContent = msg;
  }
  onChange = paint;
  function save() {
    first = false; set("off_want", pick === "all" ? { app: true, all: cats.every(function (c) { return on[c]; }), cats: cats.filter(function (c) { return on[c]; }) } : { app: false, all: false });
    if (pick === "all" && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    sync().then(function () { finished = wasFirst; paint(); }, function (e) {
      bad = /quota/i.test((e && e.name) + (e && e.message)) ? "There is not enough free space on this device." : stopped ? "" : "The download stopped. It goes on from the same place when you press Download again.";
      paint();
    });
    paint();
  }
  function begin() {
    ask.hidden = true; bad = "";
    if (!install) return save();
    (window.ISKCON_INSTALL ? window.ISKCON_INSTALL() : Promise.resolve("steps")).then(function (a) { if (a === "dismissed") paint(); else { install = false; save(); } });
  }
  box.addEventListener("change", function (e) { if (e.target.type === "radio") pick = e.target.value; else on[cats[+e.target.value]] = e.target.checked; bad = ""; finished = false; ask.hidden = true; paint(); });
  go.addEventListener("click", function () {
    if (running) { stopped = true; return; }
    if (pick === "all" && !saved() && sum("kb", APP_KB, true) >= BIG) { ask.hidden = false; paint(); $("off-no").focus(); return; }
    begin();
  });
  $("off-no").addEventListener("click", function () { ask.hidden = true; paint(); go.focus(); });
  $("off-yes").addEventListener("click", begin);
  if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(function (e) { if (e.quota) { free = Math.max(0, (e.quota - (e.usage || 0)) / 1024); if (books.length) paint(); } }).catch(function () {});
  list().then(function () {
    var w = want(); books.forEach(function (b) { var c = b.category || ""; if (cats.indexOf(c) < 0) { cats.push(c); on[c] = !offline(w) || inWant(w, b); } });
    draw();
  }).catch(function () { box.innerHTML = '<p class="sb-empty">This could not be loaded right now. Please try again later.</p>'; });
})();
