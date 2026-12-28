// ============================================================
// BIG SCREEN (TVs, projectors, hall screens). portal.js loads this only when the big screen is switched on (tv.html).
//   Size:     the whole page is enlarged so that it can be read from across a room ("--tz" is how many times).
//   Remote / keyboard: arrows move from one thing to the next, Enter (OK) opens, Page Down / Page Up (also a clicker) read on, Backspace goes back.
//   Mouse:    two buttons to move the page up and down; the pointer hides when it rests.
//   Typing:   an on-screen keyboard opens with a text field (off on TVs, which bring their own). A real keyboard closes it.
// Settings are kept on this device: localStorage "iskcon_tv" ("1" / "0"), "iskcon_tv_size" ("large"), "iskcon_tv_keys" ("1" / "0").
// ============================================================
(function () {
  "use strict";
  if (window.ISKCON_TV) return;
  var root = document.documentElement, Z = 1, box = Element.prototype.getBoundingClientRect;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function rect(n) { return box.call(n); }

  // ---------- size ----------
  // Newer browsers measure in screen points, the page's own scripts place things in page points: while the page is enlarged, they are given page points.
  var modern = "currentCSSZoom" in Element.prototype, iw = Object.getOwnPropertyDescriptor(window, "innerWidth"), ih = Object.getOwnPropertyDescriptor(window, "innerHeight");
  function screenW() { return iw && iw.get ? iw.get.call(window) : window.innerWidth; }
  function size() {
    Z = Math.max(1, Math.min(4, screenW() / 1067)) * (get("iskcon_tv_size") === "large" ? 1.2 : 1); Z = Math.round(Z * 100) / 100;
    root.style.zoom = Z; root.style.setProperty("--tz", Z);
  }
  if (modern && iw && ih && iw.get && ih.get) {
    Element.prototype.getBoundingClientRect = function () { var r = box.call(this); return Z === 1 ? r : new DOMRect(r.x / Z, r.y / Z, r.width / Z, r.height / Z); };
    Object.defineProperty(window, "innerWidth", { configurable: true, get: function () { return iw.get.call(window) / Z; } });
    Object.defineProperty(window, "innerHeight", { configurable: true, get: function () { return ih.get.call(window) / Z; } });
  }
  size(); window.addEventListener("resize", size);

  // ---------- moving with the arrows ----------
  var probe = document.createElement("div"); probe.className = "tv-probe"; probe.setAttribute("aria-hidden", "true"); document.body.appendChild(probe);   // as large as the screen
  var CAN = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[tabindex]';
  function fixed(n) { for (; n && n !== document.body && n !== root; n = n.parentElement) { var p = getComputedStyle(n).position; if (p === "fixed") return n; } return null; }
  function usable(n) { return !n.disabled && n.getAttribute("tabindex") !== "-1" && n.getClientRects().length && getComputedStyle(n).visibility !== "hidden"; }
  // is it really in sight, not covered by a menu or a message on top of it?
  function seen(n, r, v) {
    var x = (Math.max(r.left, v.left) + Math.min(r.right, v.right)) / 2, y = (Math.max(r.top, v.top) + Math.min(r.bottom, v.bottom)) / 2, h = document.elementFromPoint(x, y);
    if (!h || h === n || n.contains(h)) return !!h;
    return (h.contains(n) && !fixed(h)) || (n.labels && [].some.call(n.labels, function (l) { return l.contains(h); }));
  }
  function list(v) {
    return [].filter.call(document.querySelectorAll(CAN), usable).map(function (n) { return { n: n, r: rect(n) }; })
      .filter(function (o) { return o.r.width > 1 && o.r.height > 1 && o.r.bottom > v.top + 4 && o.r.top < v.bottom - 4 && o.r.right > v.left && o.r.left < v.right && seen(o.n, o.r, v); });
  }
  // the part of the page that scrolls: the open menu or song, otherwise the page
  function scroller(n) {
    for (; n && n !== document.body && n !== root; n = n.parentElement) { if (n.scrollHeight > n.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return n; }
    var v = rect(probe), h = document.elementFromPoint((v.left + v.right) / 2, (v.top + v.bottom) / 2);
    for (; h && h !== document.body && h !== root; h = h.parentElement) { if (h.scrollHeight > h.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(h).overflowY) && fixed(h)) return h; }
    return document.scrollingElement || root;
  }
  function roll(s, part) {
    var was = s.scrollTop, all = s === document.scrollingElement || s === root, h = all ? rect(probe).height / (modern ? Z : 1) : s.clientHeight;
    s.scrollTop = was + h * part; return Math.abs(s.scrollTop - was) > 1;
  }
  function focus(n) {
    n.focus({ preventScroll: true }); var v = rect(probe), r = rect(n), m = (v.bottom - v.top) * 0.16, f = fixed(n);
    if (r.height < v.height * 0.6 && (r.top < v.top + m || r.bottom > v.bottom - m)) { if (!f) n.scrollIntoView({ block: "center" }); else n.scrollIntoView({ block: "nearest" }); }
  }
  function move(dir) {
    var v = rect(probe), at = document.activeElement, on = at && at !== document.body && at !== root && usable(at), all = list(v), a = on ? rect(at) : null, up = dir === "up", side = dir === "left" || dir === "right";
    if (a && (a.bottom <= v.top + 4 || a.top >= v.bottom - 4)) { a = null; on = false; }
    var layer = on ? fixed(at) : null;
    if (!a) {   // nothing chosen yet: the first thing of the page itself, not of the menu bar
      if (side) return false;
      var main = all.filter(function (o) { return o.n.closest("main") || fixed(o.n); }), k = (main.length ? main : all).filter(function (o) { return !fixed(o.n) || !main.some(function (x) { return !fixed(x.n); }); });
      k.sort(function (x, y) { return up ? y.r.bottom - x.r.bottom : x.r.top - y.r.top || x.r.left - y.r.left; });
      if (k[0]) { focus(k[0].n); return true; }
      return roll(scroller(null), up ? -0.6 : 0.6);
    }
    var best = null, score = 1e9, ax = (a.left + a.right) / 2;
    all.forEach(function (o) {
      if (o.n === at || at.contains(o.n) && at.tagName !== "SUMMARY") return;
      var r = o.r, d, off, f = fixed(o.n);
      if (side) {
        var over = Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top); if (over < Math.min(a.height, r.height) * 0.3 && f === layer) return;
        d = dir === "right" ? r.left - a.right : a.left - r.right; if (d < -6) return; off = over > 0 ? 0 : 3000; d += off + Math.abs((r.top + r.bottom) / 2 - (a.top + a.bottom) / 2) * 0.5;
      } else {
        if (f !== layer) return;   // buttons that float over the text are reached with left and right, or at the end of the page
        d = up ? a.top - r.bottom : r.top - a.bottom; if (d < -6 && !(up ? r.bottom < a.top + a.height / 2 : r.top > a.bottom - a.height / 2)) return;
        off = Math.max(0, r.left - a.right, a.left - r.right); d = Math.max(0, d) + off * 1.6 + Math.abs((r.left + r.right) / 2 - ax) * 0.12;
      }
      if (d < score) { score = d; best = o; }
    });
    if (best && !side && !layer) {   // a long text lies between: read it first, do not jump over it
      var gap = up ? a.top - best.r.bottom : best.r.top - a.bottom; if (gap > v.height * 0.55 && roll(scroller(at), up ? -0.5 : 0.5)) return true;
    }
    if (best) { focus(best.n); return true; }
    if (side) return false;
    if (roll(scroller(at), up ? -0.6 : 0.6)) return true;
    var rest = all.filter(function (o) { return fixed(o.n) !== layer && (up ? o.r.bottom <= a.top : o.r.top >= a.bottom); })[0]; if (rest) { focus(rest.n); return true; }
    return false;
  }
  var TEXT = /^(text|search|email|password|tel|url|number|)$/;
  function isText(n) { return !!n && (n.tagName === "TEXTAREA" || (n.tagName === "INPUT" && TEXT.test(n.getAttribute("type") || ""))); }
  window.addEventListener("keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
    var n = document.activeElement, dir = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" }[e.key], typing = isText(n);
    function mine() { e.preventDefault(); e.stopImmediatePropagation(); }
    document.documentElement.classList.remove("tv-mouse");
    if (kb && !kb.contains(n) && e.key.length === 1) hide();   // a real keyboard is being used
    if (kb && (e.key === "Escape" || e.key === "GoBack")) { mine(); var t = target; hide(); if (t) t.focus({ preventScroll: true }); return; }
    if (kb && kb.contains(n) && e.key === "Backspace") { mine(); type("del"); return; }
    if (dir) {
      if (n && n.tagName === "TEXTAREA" && !kb) return;
      if (typing && !kb && (dir === "left" || dir === "right") && n.value) return;   // the cursor inside the words
      if (n && n.tagName === "INPUT" && /^(date|time|range)$/.test(n.type) && dir !== "down" && dir !== "up") return;
      if (move(dir) || dir === "up" || dir === "down") mine();   // left and right with nothing there: books turn the page
      return;
    }
    if (e.key === "Enter") {
      if (typing && !kb && n.tagName !== "TEXTAREA" && wants()) { mine(); show(n); return; }
      if (n && n.tagName === "SELECT" && n.showPicker) { mine(); try { n.showPicker(); } catch (x) {} return; }
      if (n && n.tagName === "INPUT" && /^(checkbox|radio)$/.test(n.type)) { mine(); n.click(); return; }
      if (n && n !== document.body && !/^(A|BUTTON|SUMMARY|INPUT|SELECT|TEXTAREA)$/.test(n.tagName)) { mine(); n.click(); }
      return;
    }
    if (typing) return;
    if (e.key === "PageDown" || e.key === "PageUp") { var f = e.key === "PageDown"; mine(); if (!roll(scroller(n), f ? 0.8 : -0.8)) { var b = document.getElementById(f ? "bk-fnext" : "bk-fprev"); if (b && b.getClientRects().length) b.click(); } return; }
    if (e.key === "Backspace") { mine(); history.back(); }
  }, true);

  // ---------- mouse ----------
  var bar = document.createElement("div"), rest = 0; bar.className = "tv-scroll";
  bar.innerHTML = '<button type="button" tabindex="-1" aria-label="Up">&#9650;</button><button type="button" tabindex="-1" aria-label="Down">&#9660;</button>';
  document.body.appendChild(bar);
  bar.addEventListener("mousedown", function (e) { e.preventDefault(); });
  bar.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) roll(scroller(null), b === bar.firstChild ? -0.7 : 0.7); });
  window.addEventListener("mousemove", function (e) {
    if (!e.movementX && !e.movementY) return;
    root.classList.add("tv-mouse"); root.classList.remove("tv-still"); clearTimeout(rest); rest = setTimeout(function () { root.classList.remove("tv-mouse"); root.classList.add("tv-still"); }, 4000);
  }, { passive: true });

  // ---------- on-screen keyboard ----------
  var kb = null, target = null, caps = false, marks = false;
  function wants() { var k = get("iskcon_tv_keys"); return k ? k === "1" : !window.ISKCON_TV_SET; }
  var ABC = ["1234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm"], SYM = ["1234567890", "!?#$%&*+=/", "()[]{}:;\"", "'<>~^|\\"];
  function key(k, t, cls, name) { return '<button type="button" data-k="' + k.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;") + '"' + (cls ? ' class="' + cls + '"' : "") + (name ? ' aria-label="' + name + '"' : "") + ">" + t.replace(/&(?!#)/g, "&amp;").replace(/</g, "&lt;") + "</button>"; }
  function fields() { var f = target.form; return f ? [].filter.call(f.elements, function (n) { return isText(n) && usable(n); }) : []; }
  function draw() {
    var last = fields(), end = !target.form || last[last.length - 1] === target, was = document.activeElement && kb.contains(document.activeElement) ? document.activeElement.getAttribute("data-k") : null;
    kb.innerHTML = '<p class="tv-see" aria-hidden="true"></p>' + (marks ? SYM : ABC).map(function (r, i) {
      return "<div>" + (i === 3 ? key("shift", "&#8679;", "w" + (caps ? " on" : ""), "Capital letters") : "") + r.split("").map(function (c) { return key(c, caps ? c.toUpperCase() : c); }).join("") + (i === 3 ? key("del", "&#9003;", "w", "Delete") : "") + "</div>";
    }).join("") + "<div>" + key("sym", marks ? "abc" : "!?#", "w") + key("@", "@") + key("-", "-") + key("_", "_") + key(" ", "Space", "s") + key(".", ".") + (target.type === "email" ? key("@gmail.com", "@gmail.com", "x") : key(",", ",")) + key("ok", target.type === "search" ? "Search" : end ? "Done" : "Next", "x go") + "</div>";
    see(); if (was) { var b = [].filter.call(kb.querySelectorAll("button"), function (x) { return x.getAttribute("data-k") === was; })[0]; if (b) b.focus({ preventScroll: true }); }
  }
  function see() { var s = kb.querySelector(".tv-see"), l = target.labels && target.labels[0], n = target.getAttribute("aria-label") || (l ? l.firstChild && l.firstChild.textContent.trim() || l.textContent.trim() : "") || target.placeholder || ""; s.textContent = target.value ? (target.type === "password" ? target.value.replace(/./g, "\u2022") : target.value) : n; s.classList.toggle("empty", !target.value); }
  function show(n) {
    if (kb && target === n) return;
    target = n; caps = /name/.test(n.name || "") && !n.value; marks = false;
    if (!kb) {
      kb = document.createElement("div"); kb.id = "tv-kb"; kb.setAttribute("role", "group"); kb.setAttribute("aria-label", "On-screen keyboard"); document.body.appendChild(kb);
      kb.addEventListener("mousedown", function (e) { e.preventDefault(); });
      kb.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) type(b.getAttribute("data-k")); });
      root.classList.add("tv-typing");
    }
    draw(); n.scrollIntoView({ block: "center" });
    var q = kb.querySelector('[data-k="q"]'); if (q) q.focus({ preventScroll: true });
  }
  function hide() { if (!kb) return; kb.remove(); kb = null; target = null; root.classList.remove("tv-typing"); }
  function type(k) {
    if (!kb || !target) return; var n = target, v = n.value;
    if (k === "shift") { caps = !caps; draw(); return; }
    if (k === "sym") { marks = !marks; caps = false; draw(); return; }
    if (k === "ok") {
      var f = fields(), i = f.indexOf(n);
      if (n.form && i >= 0 && i < f.length - 1) { show(f[i + 1]); return; }
      hide(); n.dispatchEvent(new Event("change", { bubbles: true })); n.focus({ preventScroll: true });
      if (n.type !== "search") move("down"); return;
    }
    if (k !== "del" && n.maxLength > 0 && v.length >= n.maxLength) return;
    v = k === "del" ? v.slice(0, -1) : v + (caps ? k.toUpperCase() : k);
    Object.getOwnPropertyDescriptor(n.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, "value").set.call(n, v);
    n.dispatchEvent(new Event("input", { bubbles: true }));
    if (caps && k.length === 1 && k !== " ") { caps = false; draw(); } else see();
    if (k === " " && /name/.test(n.name || "")) { caps = true; draw(); }
  }
  document.addEventListener("click", function (e) {
    var n = e.target; if (kb && (kb.contains(n) || !n.isConnected)) return;   // a key that was drawn again is no longer in the page
    if (isText(n) && !n.readOnly && !n.disabled && wants()) { if (e.isTrusted) show(n); } else if (kb && !(n.closest && n.closest("label"))) hide();
  });
  window.addEventListener("hashchange", hide);

  window.ISKCON_TV = { size: size, keys: wants };
})();
