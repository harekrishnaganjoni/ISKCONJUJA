// ============================================================
// READING SCREEN of the member app, used by books.js and songbook.js.
//   On a phone the text fills the screen: one bar at the top (menu button, book chapter verse, search, and "more"), and the text starts right under it.
//   The app's header and bottom menu are folded away; they come back when the reader scrolls up, or swipes down at the very top. The header is never removed.
//   ISKCON_READER.on({ menu: true, back: "#...", acts: function () { return [[label, function], ...] }, find: input })   off()   title(strong, small)
//   ISKCON_READER.pinch(el, { get, set, done })   two fingers, or a double tap (or Ctrl + wheel, a laptop's touchpad) change the size of the letters
// ============================================================
(function () {
  "use strict";
  if (window.ISKCON_READER) return;
  var phone = window.matchMedia("(max-width: 700px)"), B = document.body, o = null, last = 0, up = 0, y0 = null, quiet = 0, twice = 0;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); }
  var bar = document.createElement("div"); bar.id = "rd-bar"; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "Reading");
  bar.innerHTML = '<span id="rd-left"></span><div id="rd-t" aria-live="off"><strong></strong><small></small></div>' +
    '<button type="button" class="rd-b rd-find" id="rd-find" aria-label="Search" aria-expanded="false"></button><button type="button" class="rd-b rd-more" id="rd-more" aria-label="More" aria-haspopup="true"></button>';
  B.appendChild(bar);
  function $(id) { return document.getElementById(id); }
  function show(v) { if (B.classList.contains("rd-show") !== v) { var h = document.querySelector(".ph-top"); B.style.setProperty("--rdh", (h ? h.offsetHeight : 0) + "px"); B.classList.toggle("rd-show", v); } }
  function finding(v) { B.classList.toggle("rd-finding", v); $("rd-find").setAttribute("aria-expanded", v ? "true" : "false"); $("rd-find").setAttribute("aria-label", v ? "Close search" : "Search"); }
  function on(x) {
    o = x; B.classList.add("rd"); show(false); last = window.scrollY; up = 0;
    $("rd-left").innerHTML = x.back ? '<a class="rd-b rd-back" href="' + esc(x.back) + '" aria-label="Back"></a>' : window.ISKCON_SIDE ? window.ISKCON_SIDE.button("Chapters and books") : "";
    $("rd-find").hidden = !x.find; $("rd-more").hidden = !x.acts;
  }
  function off() { o = null; B.classList.remove("rd", "rd-show"); finding(false); }
  function title(a, b) { var t = $("rd-t"); if (t.firstChild.textContent !== a) t.firstChild.textContent = a; if (t.lastChild.textContent !== b) t.lastChild.textContent = b; }
  $("rd-find").addEventListener("click", function () { if (!o) return; var v = !B.classList.contains("rd-finding"); finding(v); if (v) o.find.focus(); else if (o.close) o.close(); });
  $("rd-more").addEventListener("click", function (e) { if (o && o.acts) { e.stopPropagation(); o.acts(e.currentTarget); } });
  window.addEventListener("scroll", function () {
    if (!o || !phone.matches) return; var y = window.scrollY, d = y - last; last = y;
    if (Math.abs(d) > window.innerHeight || Date.now() < quiet) { up = 0; return; }   // a jump to another place, not the reader's finger
    if (d > 0) { up = 0; if (d > 3) show(false); } else { up -= d; if (up > 60) show(true); }
  }, { passive: true });
  document.addEventListener("touchstart", function (e) { y0 = o && e.touches.length === 1 && window.scrollY <= 0 ? e.touches[0].clientY : null; }, { passive: true });
  document.addEventListener("touchmove", function (e) { if (y0 !== null && e.touches.length === 1 && e.touches[0].clientY - y0 > 50) { show(true); y0 = null; } }, { passive: true });
  bar.addEventListener("focusin", function () { if (o) up = 0; });

  // ---------- zoom with two fingers ----------
  function pinch(el, p) {
    var d0 = 0, s0 = 0, mark = null, wt = 0;
    function dist(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
    function hold(y) {   // the text under the fingers stays under the fingers
      var n = document.elementFromPoint(window.innerWidth / 2, y); while (n && n !== el && !/^(P|ARTICLE|DIV)$/.test(n.tagName)) n = n.parentNode;
      if (!n || !el.contains(n)) return null; var r = n.getBoundingClientRect(); return { n: n, k: r.height ? (y - r.top) / r.height : 0, y: y };
    }
    function size(v) {
      p.set(Math.max(p.min || 14, Math.min(p.max || 48, Math.round(v * 2) / 2)));
      if (mark && document.contains(mark.n)) { var r = mark.n.getBoundingClientRect(), by = r.top + r.height * mark.k - mark.y; if (Math.abs(by) > 1) (p.box ? p.box() : window).scrollBy(0, by); }
    }
    el.addEventListener("touchstart", function (e) { if (e.touches.length === 2) { d0 = dist(e.touches); s0 = p.get(); mark = hold((e.touches[0].clientY + e.touches[1].clientY) / 2); } }, { passive: true });
    el.addEventListener("touchmove", function (e) { if (!d0 || e.touches.length !== 2) return; if (e.cancelable) e.preventDefault(); size(s0 * dist(e.touches) / d0); }, { passive: false });
    function end(e) { if (d0 && e.touches.length < 2) { d0 = 0; mark = null; p.done(); } }
    el.addEventListener("touchend", end, { passive: true }); el.addEventListener("touchcancel", end, { passive: true });
    // a double tap: one and a half times as large, and the next one back again
    var s1 = null, tap = null, was = 0;
    el.addEventListener("touchstart", function (e) { var t = e.touches[0]; s1 = e.touches.length === 1 && !(e.target.closest && e.target.closest("a, button, summary, input, select, textarea, label")) ? { x: t.clientX, y: t.clientY, at: Date.now() } : null; if (!s1) tap = null; }, { passive: true });
    el.addEventListener("touchend", function (e) {
      var t = e.changedTouches[0], n = Date.now(); if (!s1 || e.touches.length || n - s1.at > 250 || Math.hypot(t.clientX - s1.x, t.clientY - s1.y) > 12) { tap = null; return; }
      if (!tap || n - tap.at > 320 || Math.hypot(t.clientX - tap.x, t.clientY - tap.y) > 40) { tap = { x: t.clientX, y: t.clientY, at: n }; return; }
      tap = null; twice = n; if (e.cancelable) e.preventDefault(); quiet = n + 500;
      var now = p.get(), to = was && now > was + 1 ? was : now * 1.5; was = to > now ? now : 0; mark = hold(t.clientY); size(to); mark = null; p.done();
    }, { passive: false });
    el.addEventListener("wheel", function (e) { if (!e.ctrlKey) return; e.preventDefault(); if (!wt) mark = hold(e.clientY); size(p.get() * Math.exp(-e.deltaY / 200)); clearTimeout(wt); wt = setTimeout(function () { wt = 0; mark = null; p.done(); }, 250); }, { passive: false });
  }
  // a tap that opens something waits a moment, in case it is the first of two
  function tapped(e, go) { if (e.pointerType !== "touch") { go(); return; } var at = Date.now(); setTimeout(function () { if (twice < at) go(); }, 330); }
  window.ISKCON_READER = { tapped: tapped, on: on, off: off, title: title, pinch: pinch, show: show, still: function () { quiet = Date.now() + 500; }, finding: finding, phone: phone };
})();
