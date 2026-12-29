// ============================================================
// SIDE MENU: browse other chapters, books or songs without leaving what is open.
// books.js and songbook.js fill it. On a phone it slides in from the left; on a wide screen it stays beside the text, and the same button hides or shows it.
//   The button that opens it stands in the bar at the top of the page. A screen that covers the whole page (a song) shows its own: ISKCON_SIDE.button(label), as HTML.
//   ISKCON_SIDE.set({ key, label, full, tabs: [{ n: name, h: HTML with links }], on: first tab, here: link (or links) to mark, pick: function (link) })   or set(null) when there is nothing to browse
//   A volume list inside a book is <li><details><summary>...</summary><ul>...</ul></details></li>. find: function (words) gives HTML with links: the search box then searches with it, instead of filtering the list; ask: its label.
// "key" says what the menu shows: with the same key only the marked link changes. "full" is for a screen that covers the whole page (a song).
// ============================================================
(function () {
  "use strict";
  if (window.ISKCON_SIDE) return;
  var wide = window.matchMedia("(min-width: 1100px)"), cur = null, isOpen = false, from = null, x0 = null;
  function shut() { try { return localStorage.getItem("side_closed") === "1"; } catch (e) { return false; } }
  function fold(s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  var back = document.createElement("div"), el = document.createElement("div");
  back.id = "sm-back"; el.id = "sm"; back.hidden = el.hidden = true;
  var ph = document.querySelector(".ph-in"), btn = document.createElement("span"); btn.hidden = true; if (ph) ph.insertBefore(btn, ph.firstChild);
  function button(label) { return '<button type="button" class="sm-btn" data-sm aria-expanded="false" aria-label="' + label + '" title="' + label + '"></button>'; }
  document.body.appendChild(back); document.body.appendChild(el);

  function docked() { return !!cur && wide.matches && !shut(); }
  function place() { if (!docked()) { el.style.top = ""; return; } var h = document.querySelector(".ph"); el.style.top = (cur.full || !h ? 0 : Math.max(0, h.getBoundingClientRect().bottom)) + "px"; }
  function sync() {
    var d = docked(), show = d || isOpen, moved = document.body.classList.contains("sm-dock") !== d;
    document.body.classList.toggle("sm-dock", d); el.hidden = !show; back.hidden = d || !isOpen;
    if (d) { el.setAttribute("role", "navigation"); el.removeAttribute("aria-modal"); } else { el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); }
    [].forEach.call(document.querySelectorAll("[data-sm]"), function (b) { b.setAttribute("aria-expanded", show ? "true" : "false"); });
    place(); if (moved) window.dispatchEvent(new Event("resize"));   // the width of the text changed: songs fit their lines again
  }
  function centre() { var a = el.querySelector('.sm-p:not([hidden]) [aria-current]'), box = el.querySelector(".sm-b"); if (a && box) box.scrollTop += a.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 2; }
  function open() { from = document.activeElement; isOpen = true; sync(); centre(); (el.querySelector('.sm-p:not([hidden]) [aria-current]') || el.querySelector(".sm-x")).focus({ preventScroll: true }); }
  function close(quiet) { if (!isOpen) return; isOpen = false; sync(); if (!quiet && from && document.contains(from)) from.focus({ preventScroll: true }); }
  function tab(i) {
    [].forEach.call(el.querySelectorAll(".sm-t button"), function (b, k) { b.setAttribute("aria-pressed", k === i ? "true" : "false"); });
    [].forEach.call(el.querySelectorAll(".sm-p"), function (p, k) { p.hidden = k !== i; });
    filter(); el.querySelector(".sm-b").scrollTop = 0; centre();
  }
  function filter() {
    var q = el.querySelector(".sm-q"), p = el.querySelector(".sm-p:not([hidden])"); if (!q || !p) return;
    if (cur && cur.find) { var x = el.querySelector(".sm-r"), w = q.value.trim(); x.hidden = !w; el.querySelector(".sm-b").classList.toggle("sm-finding", !!w); if (w) x.innerHTML = cur.find(w); return; }
    q.hidden = p.querySelectorAll("a").length < 13; var k = q.hidden ? "" : fold(q.value).trim();
    [].forEach.call(p.querySelectorAll("li"), function (l) { var d = l.parentNode.closest("details"), s = d && d.firstChild; l.hidden = !!k && fold((s ? s.textContent + " " : "") + l.textContent).indexOf(k) < 0; });
    if (k) [].forEach.call(p.querySelectorAll("li details"), function (d) { d.open = true; });
    [].forEach.call(p.querySelectorAll("ul"), function (u) { var h = u.previousElementSibling, none = !u.querySelector("li:not([hidden])"); if (h && h.tagName === "H3") h.hidden = none; });
  }
  function mark(here) {
    [].forEach.call(el.querySelectorAll("[aria-current]"), function (a) { a.removeAttribute("aria-current"); });
    [].forEach.call(el.querySelectorAll("a"), function (a) { if ([].concat(here || []).some(function (h) { return a.getAttribute("href") === h || a.getAttribute("data-id") === h; })) { a.setAttribute("aria-current", "true"); var d = a.closest("li details"); if (d) d.open = true; } });
  }
  function set(o) {
    btn.hidden = !o || !!o.full; if (o && !o.full && !btn.firstChild) btn.innerHTML = button(o.label);
    if (!o) { cur = null; isOpen = false; el.innerHTML = ""; sync(); return; }
    if (cur && cur.key === o.key) { cur = o; mark(o.here); sync(); if (docked()) centre(); return; }
    var same = cur && cur.keep && cur.keep === o.keep && el.querySelector(".sm-b"), at = same ? same.scrollTop : 0;
    cur = o; el.setAttribute("aria-label", o.label); el.classList.toggle("sm-full", !!o.full); back.classList.toggle("sm-full", !!o.full);
    el.innerHTML = '<div class="sm-h">' + (o.tabs.length > 1 ? '<div class="sm-t">' + o.tabs.map(function (t) { return '<button type="button">' + t.n + "</button>"; }).join("") + "</div>" : '<strong class="sm-n">' + o.tabs[0].n + "</strong>") +
      '<button type="button" class="sm-x" aria-label="Close">&times;</button></div><input type="search" class="sm-q" placeholder="' + (o.ask || "Search") + '" aria-label="' + (o.ask || "Search this list") + '"><div class="sm-b"><div class="sm-r" hidden></div>' + o.tabs.map(function (t) { return '<div class="sm-p" hidden>' + t.h + "</div>"; }).join("") + "</div>";
    mark(o.here); sync(); tab(o.on || 0); if (same) el.querySelector(".sm-b").scrollTop = at;
  }
  el.addEventListener("input", filter);
  el.addEventListener("click", function (e) {
    if (e.target.closest(".sm-x")) { toggle(); return; }
    var t = e.target.closest(".sm-t button"); if (t) { tab([].indexOf.call(t.parentNode.children, t)); return; }
    var a = e.target.closest("a"); if (!a) return;
    close(true); if (cur && cur.pick) { e.preventDefault(); cur.pick(a); }
  });
  function toggle() {
    if (isOpen) { close(); return; }
    if (!wide.matches) { open(); return; }
    var closing = !shut(); try { localStorage.setItem("side_closed", closing ? "1" : "0"); } catch (e) {} sync(); if (!closing) centre();
    var b = closing && (document.querySelector("#sb-view [data-sm]") || document.querySelector("[data-sm]")); if (b) b.focus({ preventScroll: true });
  }
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-sm]") && cur) toggle(); });
  back.addEventListener("click", function () { close(); });
  // keys and swipes inside the menu belong to the menu, not to the page behind it (there they turn verses)
  el.addEventListener("keydown", function (e) {
    e.stopPropagation(); if (!isOpen) return;
    if (e.key === "Escape") { close(); return; }
    if (e.key !== "Tab") return;
    var f = [].filter.call(el.querySelectorAll("button, a, input, select, summary"), function (n) { return n.getClientRects().length; }), a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  [el, back].forEach(function (n) {
    n.addEventListener("touchstart", function (e) { e.stopPropagation(); x0 = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
    n.addEventListener("touchend", function (e) { e.stopPropagation(); if (!x0) return; var t = e.changedTouches[0], dx = t.clientX - x0[0], dy = t.clientY - x0[1]; x0 = null; if (isOpen && dx < -60 && Math.abs(dy) < -dx * .6) close(); }, { passive: true });
  });
  window.addEventListener("scroll", place, { passive: true }); window.addEventListener("resize", sync);
  window.ISKCON_SIDE = {
    set: set, button: button
  };
})();
