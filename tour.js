// ============================================================
// APP GUIDE (optional first-use tour). portal.js loads this only when it is needed: for the one-time offer on the dashboard,
// while a tour is running, or when "App guide" is chosen in the profile menu.
// KEEP IT UP TO DATE: after every change to the member pages, read the STEPS below again. tools/stamp_versions.py stops when a step points at something that is gone.
// The tour walks through the real pages. To add a step, add one line to STEPS (keep the lines of one page together).
//   p = page, s = what to point at, t = title, d = one short sentence. A step whose target is missing is shown without the pointer.
// The answer to the offer is kept in this browser and in the member's own account (user_metadata.tour), so it is asked only once.
// ============================================================
(function () {
  "use strict";
  if (window.ISKCON_TOUR) return;
  var STEPS = [
    { p: "dashboard.html", s: "#ph-today", t: "Today in the Vaishnava calendar", d: "The lunar day today. Tap it for the coming fasts and festivals." },
    { p: "dashboard.html", s: '.pm-card[href="juja.html"]', t: "ISKCON Juja", d: "Programs, events and contacts of the centre. If you live elsewhere, you can hide it in My profile, under Account." },
    { p: "calendar.html", s: "#gc-place", t: "Where you are", d: "Fasting days and times differ from place to place. Choose your city, or use your location and the calendar changes with you when you travel." },
    { p: "calendar.html", s: "#gc-widget", app: true, t: "On your home screen", d: "This puts today\u2019s Vaishnava date, with fasts and the time to break them, on the home screen of your phone." },
    { p: "calendar.html", s: "#gc-sync", t: "Ekadashi on your phone", d: "This puts the fasting and festival days in your phone\u2019s own calendar." },
    { p: "songbook.html", s: ".sm-btn", t: "Songs and search", d: "This button opens the temple songs, the temple program with each song in its place, and the songs by author. The search is there too, and finds any line of a song." },
    { p: "songbook.html", s: ".sb-card", t: "Songs, your way", d: "Two fingers or a double tap make the text of an open song larger or smaller. In the same menu, choose whether a song fills the screen or opens in the list, where the translation stands, and the simpler spelling." },
    { p: "books.html", s: ".bk-card", t: "The library", d: "Swipe along the small buttons of a book for its other volumes. While you read, the text fills the screen: scroll up a little to bring the menus back, and use two fingers or a double tap to change the size of the text. Tap a verse to open it alone, then swipe for the next one." },
    { p: "books.html", s: ".bk-card", t: "While reading", d: "The button at the top left shows the chapters and the other books. The small buttons on the edge are for a note, the previous and the next text; the last one folds them away. The three dots hold copying and saving, and Srila Prabhupada\u2019s lectures on the verse. Each book remembers where you stopped." },
    { p: "books.html", s: '.bk-card[href="#tl"]', t: "Transcripts and letters", d: "Every talk and every letter of Srila Prabhupada, by date, place or subject. Search for a name, a country or a city, such as Kenya or Nairobi." },
    { p: "books.html", s: "#bk-tab-notes", t: "Your notes", d: "Everything you note while reading is kept here." },
    { p: "books.html", s: "#bk-tab-plans", t: "Reading plans", d: "Choose one book or several, how much to read, and on which days. A reading of 30 minutes or more can be split into short parts, each with its own time; a part you miss joins the next one. Your reading for the day then appears on the home page, and waits for you if you miss a day. Choose a time in the plan and your phone reminds you." },
    { p: "profile.html", s: '.pf-nav a[href="#pf-dates"]', t: "Your own dates", d: "Add a birthday, initiation or anniversary, and it is followed every year by the Vaishnava calendar." },
    { p: "profile.html", s: '.pf-nav a[href="#pf-remind"]', t: "Notifications", d: "Your phone can tell you about Ekadashi, festivals and your own dates, the day before and on the day. Choose what you want here." },
    { p: "wallpapers.html", s: ".wp-choose", t: "Wallpapers", d: "Pictures of Krishna for your phone and your computer, each in a light and a dark version, with a short line from its story or the picture only. About this image opens the story behind it. On an Android phone, this menu under your name gives you the wallpaper app, which changes the picture by itself." },
    { p: "profile.html", s: "#ph-me-btn", t: "That is all", d: "The app guide stays in this menu. Feedback, just below it, is where you can tell us what to improve, and where our answer appears." }
  ];
  var inApp = false; try { inApp = sessionStorage.getItem("android_app") === "1"; } catch (e) {}
  if (!inApp) STEPS = STEPS.filter(function (x) { return !x.app; });
  if (window.ISKCON_JUJA_OFF) STEPS = STEPS.filter(function (x) { return x.s.indexOf("juja.html") < 0; });
  var KEY = "iskcon_tour", RUN = "iskcon_tour_step", page = window.ISKCON_PAGE || "dashboard.html";
  var box = null, ring = null, timer = 0, back = null, now = -1;

  function get(st, k) { try { return st.getItem(k); } catch (e) { return null; } }
  function set(st, k, v) { try { if (v === null) st.removeItem(k); else st.setItem(k, v); } catch (e) {} }

  var css = document.createElement("style");
  css.textContent =
    ".tr-ring{position:fixed;z-index:1200;border-radius:12px;box-shadow:0 0 0 3px var(--gold),0 0 0 200vmax rgba(5,8,20,.62);transition:top .2s,left .2s,width .2s,height .2s;pointer-events:none}" +
    ".tr-block{position:fixed;inset:0;z-index:1199}.tr-block.tr-dim{background:rgba(5,8,20,.62)}" +
    ".tr-card{position:fixed;z-index:1201;box-sizing:border-box;width:min(360px,calc(100vw - 24px));background:var(--card);color:var(--body-text);border:1px solid var(--gold);border-radius:14px;padding:16px;box-shadow:0 16px 40px rgba(0,0,0,.35);touch-action:pan-y}" +
    ".tr-card h2{margin:0 0 6px;font-size:18px;line-height:1.3;outline:none}.tr-card p{margin:0;font-size:15px;line-height:1.5}" +
    ".tr-row{display:flex;align-items:center;gap:8px;margin-top:14px}.tr-row span{flex:1;font-size:13px;color:var(--muted)}" +
    ".tr-row button{min-height:44px;padding:8px 16px;border-radius:8px;font:inherit;font-weight:700;font-size:14px;cursor:pointer;border:1px solid transparent;background:none;color:var(--body-text)}" +
    ".tr-row .tr-go{background:var(--maroon);color:#fff}.tr-row button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}" +
    ".tr-offer{right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px))}" +
    "@media (max-width:640px){.tr-offer{left:12px}}@media (prefers-reduced-motion:reduce){.tr-ring{transition:none}}@media print{.tr-ring,.tr-block,.tr-card{display:none}}";
  document.head.appendChild(css);

  function clear() {
    clearInterval(timer);
    [].forEach.call(document.querySelectorAll(".tr-ring,.tr-block,.tr-card"), function (n) { n.parentNode.removeChild(n); });
    box = ring = null;
  }
  function answered(v) {
    set(localStorage, KEY, v);
    try { window.ISKCON_DATA.client.auth.updateUser({ data: { tour: v } }).catch(function () {}); } catch (e) {}
  }
  function finish() {
    clear(); set(sessionStorage, RUN, null); now = -1;
    if (back && back.focus && document.contains(back)) back.focus();
  }
  function go(i) {
    if (i < 0) return;
    if (i >= STEPS.length) { finish(); return; }
    set(sessionStorage, RUN, String(i));
    if (STEPS[i].p !== page) { location.href = STEPS[i].p; return; }
    show(i);
  }
  function target(i) { var n = document.querySelector(STEPS[i].s); return n && n.getClientRects().length ? n : null; }

  function place() {
    if (!box) return;
    var n = target(now), vw = document.documentElement.clientWidth, vh = window.innerHeight, h = box.offsetHeight, w = box.offsetWidth, block = document.querySelector(".tr-block");
    block.classList.toggle("tr-dim", !n); ring.hidden = !n;
    if (!n) { box.style.left = (vw - w) / 2 + "px"; box.style.top = Math.max(12, (vh - h) / 2) + "px"; return; }
    var r = n.getBoundingClientRect(), g = 6, top = Math.max(r.top - g, 4), bot = Math.min(r.bottom + g, vh - 4), lf = Math.max(r.left - g, 4), rt = Math.min(r.right + g, vw - 4);
    ring.style.top = top + "px"; ring.style.left = lf + "px"; ring.style.width = Math.max(0, rt - lf) + "px"; ring.style.height = Math.max(0, bot - top) + "px";
    var y = bot + 14; if (y + h > vh - 12) y = top - 14 - h; if (y < 12) y = vh - h - 12;   // below the target, else above it, else at the bottom
    box.style.top = y + "px"; box.style.left = Math.min(Math.max(12, (r.left + r.right) / 2 - w / 2), vw - w - 12) + "px";
  }

  function show(i) {
    clear(); now = i;
    var st = STEPS[i], last = i === STEPS.length - 1, tries = 0, seen = false;
    var block = document.createElement("div"); block.className = "tr-block"; document.body.appendChild(block);
    ring = document.createElement("div"); ring.className = "tr-ring"; ring.hidden = true; document.body.appendChild(ring);
    box = document.createElement("div"); box.className = "tr-card"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "tr-t"); box.setAttribute("aria-describedby", "tr-d");
    box.innerHTML = '<h2 id="tr-t" tabindex="-1"></h2><p id="tr-d"></p><div class="tr-row"><span aria-label="Step ' + (i + 1) + " of " + STEPS.length + '">' + (i + 1) + " / " + STEPS.length + "</span>" +
      (last ? "" : '<button type="button" data-tr="end">Skip</button>') + (i ? '<button type="button" data-tr="back">Back</button>' : "") + '<button type="button" class="tr-go" data-tr="next">' + (last ? "Done" : "Next") + "</button></div>";
    box.querySelector("h2").textContent = st.t; box.querySelector("p").textContent = st.d;
    document.body.appendChild(box);
    // the page may still be loading its content, so the target is looked for again for a while and followed when it moves
    function tick() {
      var n = target(i); tries++;
      if (n && !seen) { seen = true; var r = n.getBoundingClientRect(); if (r.top < 120 || r.bottom > window.innerHeight - 60 || r.right > document.documentElement.clientWidth) n.scrollIntoView({ block: i === STEPS.length - 1 ? "nearest" : "center", inline: "center" }); }
      place();
      if (tries === 1) box.querySelector("h2").focus({ preventScroll: true });
    }
    tick(); timer = setInterval(tick, 250);
    var nx = STEPS[i + 1];
    if (nx && nx.p !== page && !document.querySelector('link[data-tr="' + nx.p + '"]')) { var l = document.createElement("link"); l.rel = "prefetch"; l.href = nx.p; l.setAttribute("data-tr", nx.p); document.head.appendChild(l); }
  }

  function act(a) { if (a === "next") go(now + 1); else if (a === "back") go(now - 1); else if (a === "end") finish(); }
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest(".tr-card [data-tr]"); if (b) act(b.getAttribute("data-tr")); });
  // keys: arrows, Esc, and Tab stays inside the card. Listened to first, so the page behind does not move as well.
  window.addEventListener("keydown", function (e) {
    if (now < 0 || !box || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowRight") act("next"); else if (e.key === "ArrowLeft") act("back"); else if (e.key === "Escape") act("end");
    else if (e.key === "Tab") {
      var f = box.querySelectorAll("button"), a = document.activeElement, first = f[0], end = f[f.length - 1];
      if (!box.contains(a)) first.focus(); else if (e.shiftKey && (a === first || a.tagName === "H2")) end.focus(); else if (!e.shiftKey && a === end) first.focus(); else return;
    } else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  var t0 = null;
  window.addEventListener("touchstart", function (e) { if (now < 0) return; t0 = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; e.stopPropagation(); }, { capture: true, passive: true });
  window.addEventListener("touchend", function (e) {
    if (now < 0) return; e.stopPropagation(); if (!t0) return;
    var c = e.changedTouches[0], dx = c.clientX - t0.x, dy = c.clientY - t0.y; t0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dy) < Math.abs(dx) * 0.6) act(dx < 0 ? (now === STEPS.length - 1 ? "" : "next") : "back");
  }, { capture: true, passive: true });
  window.addEventListener("resize", place); window.addEventListener("scroll", place, { passive: true });
  // the browser's own Back button: carry on from the step this page shows
  window.addEventListener("pageshow", function (e) { if (e.persisted && now >= 0) set(sessionStorage, RUN, String(now)); });

  function ready(fn) { (function w() { if (document.body.classList.contains("auth-checking")) setTimeout(w, 100); else fn(); })(); }

  function offer() {
    if (document.querySelector(".tr-card")) return;
    var o = document.createElement("section"); o.className = "tr-card tr-offer"; o.setAttribute("aria-labelledby", "tr-o");
    o.innerHTML = '<h2 id="tr-o">Take a quick look around?</h2><div class="tr-row"><span></span><button type="button" data-o="no">No, thanks</button><button type="button" class="tr-go" data-o="yes">Show me</button></div>';
    document.body.appendChild(o);
    o.addEventListener("click", function (e) { var v = e.target.getAttribute("data-o"); if (!v) return; answered(v); o.parentNode.removeChild(o); if (v === "yes") go(0); });
  }

  window.ISKCON_TOUR = {
    start: function (from) { back = from || null; if (get(localStorage, KEY) !== "yes") answered("yes"); go(0); },
    // called by portal.js on each page
    check: function () {
      var i = get(sessionStorage, RUN);
      if (i !== null) {
        i = +i;
        if (!STEPS[i] || STEPS[i].p !== page) { i = -1; STEPS.forEach(function (s, k) { if (s.p === page) i = k; }); }   // came here with the browser's Back button
        if (i < 0) { set(sessionStorage, RUN, null); return; }
        ready(function () { go(i); }); return;
      }
      if (page !== "dashboard.html" || get(localStorage, KEY)) return;
      ready(function () {
        window.ISKCON_DATA.client.auth.getUser().then(function (r) {
          var u = r && r.data && r.data.user; if (!u) return;
          var v = (u.user_metadata || {}).tour;
          if (v) set(localStorage, KEY, v); else offer();
        }).catch(function () {});
      });
    }
  };
})();
