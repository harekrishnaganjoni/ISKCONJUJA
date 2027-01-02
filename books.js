// MEMBER PAGE: Books. Book files come from the media site (media.iskconjuja.co.ke). Texts are shown exactly as given.
// Reading: a chapter is shown continuously; tapping a verse opens the verse view (Previous / Next, swipe); "Back to chapter" returns to the same place.
(function () {
  "use strict";
  var D = window.ISKCON_DATA, body = document.getElementById("bk-body");
  if (!body || !D || !D.READY) return;
  var books = [], pref = { size: 20, tronly: false, ngroup: "time", nhide: false, c: { san: false, tl: false, syn: true, pur: false } };
  try { var sv = JSON.parse(localStorage.getItem("bk_pref") || "{}"); if (sv.size) pref.size = sv.size; if (sv.tronly) pref.tronly = true; if (sv.ngroup) pref.ngroup = sv.ngroup; if (sv.nhide) pref.nhide = true; if (sv.edge) pref.edge = true; if (sv.c) for (var q in sv.c) pref.c[q] = !!sv.c[q]; } catch (e) {}
  function save() { try { localStorage.setItem("bk_pref", JSON.stringify(pref)); } catch (e) {} }
  var pos = {};
  try { pos = JSON.parse(localStorage.getItem("bk_pos") || "{}") || {}; } catch (e) {}
  function savePos(slug, s) { pos[slug] = s; try { localStorage.setItem("bk_pos", JSON.stringify(pos)); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function T(s) { return esc(s); }
  function P(s) { return T(s).replace(/\n\s*\n/g, "</p><p>").replace(/\n/g, "<br>"); }
  function $(id) { return document.getElementById(id); }
  var crumb = $("bk-crumb"), h1 = $("bk-h1"), lead = $("bk-lead"), sbox = $("bk-search"), bar = $("bk-bar");
  var PARTS = { san: "Sanskrit", tl: "Roman text", syn: "Word for word", pur: "Purport" };
  function applyView() {
    body.style.setProperty("--bk", pref.size + "px");
    for (var p in PARTS) body.classList.toggle("bk-c-" + p, !!pref.c[p]);
    $("bk-tronly").setAttribute("aria-pressed", pref.tronly ? "true" : "false"); $("bk-tronly").classList.toggle("on", !!pref.tronly);
  }
  function fitTitle() { // a chapter title always stays on one line
    h1.style.removeProperty("font-size"); var fs = parseFloat(getComputedStyle(h1).fontSize) || 32;
    while (h1.scrollWidth > h1.clientWidth + 1 && fs > 13) { fs -= 1; h1.style.setProperty("font-size", fs + "px", "important"); }
    h1.title = h1.textContent;
  }
  window.addEventListener("resize", fitTitle);
  function setTitle(t) { h1.textContent = t; fitTitle(); }
  $("bk-minus").addEventListener("click", function () { pref.size = Math.max(15, pref.size - 2); save(); applyView(); });
  $("bk-plus").addEventListener("click", function () { pref.size = Math.min(40, pref.size + 2); save(); applyView(); });
  $("bk-tronly").addEventListener("click", function () { pref.tronly = !pref.tronly; save(); route(); });
  function fail() { body.innerHTML = navigator.onLine === false ? '<p class="sb-empty">No internet. This book is not saved on this device.</p>' : '<p class="sb-empty">This could not be loaded right now. Please try again later.</p>'; }

  // ---- Book files live on the media site (not in the database), so the portal stays fast.
  // One loader for everything: the future offline app can replace window.ISKCON_BOOKLOADER to read from the phone instead.
  var BASE = (window.ISKCON_MEDIA_BOOKS || "https://media.iskconjuja.co.ke/books/"), files = {}, imgc = {};
  function load(path, ver) {
    var key = path + "|" + (ver || ""); if (files[key]) return files[key];
    var p = window.ISKCON_BOOKLOADER ? Promise.resolve(window.ISKCON_BOOKLOADER(path, ver)) : fetch(dirOf(path.split("/")[0]) + path + (ver ? "?v=" + encodeURIComponent(ver) : "")).then(function (r) { if (!r.ok) throw new Error(path + " " + r.status); return r.json(); });
    files[key] = p; p.catch(function () { delete files[key]; }); return p;
  }
  function dirOf(slug) { var b = bookOf(slug); return (b && b.base) || BASE; }   // a book added in Admin > Books has its files in Supabase ("base")
  function bookOf(slug) { return books.filter(function (x) { return x.slug === slug; })[0]; }
  function meta(book) { return load(book.slug + "/book.json", book.v); }
  function sectionFile(book, s) { return load(book.slug + "/" + s.file, book.v); }
  // Pictures are added later, without touching the text: books/<slug>/images.json = {"items": {"Bg. 2.13": ["pic.jpg"], "3-5": [{"f":"pic.jpg","cap":"..."}]}}, files in books/<slug>/img/. Cover: "cover" in index.json.
  function imagesOf(book) {
    if (book.base) return Promise.resolve({});
    if (!imgc[book.slug]) imgc[book.slug] = load(book.slug + "/images.json", book.v).then(function (j) { return (j && j.items) || {}; }, function () { return {}; });
    return imgc[book.slug];
  }
  function figs(book, imgs, it) {
    var list = [].concat(imgs[it.ref] || [], imgs[it.id] || []); if (!list.length) return "";
    return list.map(function (x) {
      var f = typeof x === "string" ? x : x.f, cap = typeof x === "string" ? "" : (x.cap || "");
      return '<figure class="bk-fig"><img loading="lazy" alt="' + esc(cap || it.ref || "") + '" src="' + esc(BASE + book.slug + "/img/" + f) + '">' + (cap ? "<figcaption>" + T(cap) + "</figcaption>" : "") + "</figure>";
    }).join("");
  }

  // ---- one text on the page. Sanskrit, Roman text, word for word and purport each have a small ^ to fold them away (remembered).
  function part(p, cls, inner) { return '<div class="' + cls + ' bk-part" data-p="' + p + '"><button type="button" class="bk-tg" data-p="' + p + '" aria-label="Fold or unfold: ' + PARTS[p] + '"></button><div class="bk-bx">' + inner + "</div></div>"; }
  function itemHtml(it, book, imgs, k) {
    var h = '<article class="bk-item" id="bki-' + it.id + '" data-k="' + k + '">';
    if (it.heading) h += "<h3>" + T(it.heading) + "</h3>";
    h += '<div class="bk-top">' + (it.ref ? (cur && cur.step ? '<div class="bk-ref">' + T(it.ref) + "</div>" : '<a class="bk-ref" href="#b/' + esc(book.slug) + "/" + it.id.replace("-", "/") + '">' + T(it.ref) + " &rsaquo;</a>") : "<span></span>") + '<button type="button" class="bk-cp" aria-haspopup="true" aria-label="Copy or save this text">Copy &#9662;</button></div>';
    if (it.sheet) h += '<p class="bk-sheet">In the source, in one entry with: ' + it.sheet.map(function (x) { return '<a href="#b/' + esc(book.slug) + "/" + x[0] + "/" + x[1] + '">' + T(x[2]) + "</a>"; }).join(", ") + "</p>";   // letters separated by tools/split_letters.py
    h += figs(book, imgs, it);
    if (pref.tronly) {
      if (it.translation) h += '<div class="bk-tr"><p>' + P(it.translation) + "</p></div>";
      else if (it.body) h += '<div class="bk-bd"><p>' + P(it.body) + "</p></div>";
      else if (it.purport && !it.sanskrit && !it.translit && !it.synonyms) h += '<div class="bk-pu"><p>' + P(it.purport) + "</p></div>";
      return h + "</article>";
    }
    if (it.sanskrit) h += part("san", "bk-san", T(it.sanskrit).replace(/\n/g, "<br>"));
    if (it.translit) h += part("tl", "bk-tl", T(it.translit).replace(/\n/g, "<br>"));
    if (it.synonyms) h += part("syn", "bk-syn", "<strong>Word for word</strong><p>" + P(it.synonyms) + "</p>");
    if (it.translation) h += '<div class="bk-tr"><strong>Translation</strong><p>' + P(it.translation) + "</p></div>";
    if (it.purport) h += part("pur", "bk-pu", "<strong>Purport</strong><p>" + P(it.purport) + "</p>");
    if (it.body) h += '<div class="bk-bd"><p>' + P(it.body) + "</p></div>";
    return h + "</article>";
  }
  body.addEventListener("click", function (e) {
    var tg = e.target.closest(".bk-tg");
    if (tg) { var p = tg.getAttribute("data-p"); pref.c[p] = !pref.c[p]; save(); applyView(); return; }
    var cp = e.target.closest(".bk-cp");
    if (cp) { var art = cp.closest(".bk-item"); openMenu(cp, "item", +art.getAttribute("data-k")); return; }
    if (e.target.closest("a, button, figure, .bk-step")) return;
    var item = e.target.closest(".bk-item");
    if (item && cur && !cur.step) {
      var sel = window.getSelection && String(window.getSelection()); if (sel) return;
      var to = "b/" + cur.book.slug + "/" + cur.idx + "/" + item.getAttribute("data-k"), at = location.hash;   // open the verse view
      function openIt() { if (location.hash === at) location.hash = to; }
      if (RD) RD.tapped(e, openIt); else openIt();
    }
  });

  // ---- floating buttons, swipe and keys (verse view: previous / next verse; chapter view: previous / next chapter, with a longer swipe so that the place is not lost by accident)
  // On a phone the text fills the screen (reader.js): the bar shows the verse that is being read, and holds the search and everything else.
  var RD = window.ISKCON_READER, planBook = null, rdk = -1;
  function refOf(it) { return it && it.ref && !/^(Type|Dated)\b/.test(it.ref) ? it.ref : ""; }
  function rdTitle(force) {
    if (!RD || !cur) return; var k = cur.step ? cur.k : seenK(); if (k === rdk && !force) return; rdk = k;
    var ref = refOf(cur.rows[k]); RD.title(ref || cur.secName, (cur.part || "") + (ref ? cur.secName : cur.book.title));
  }
  function seenK() {   // the text at the top of the screen
    var a = body.querySelectorAll(".bk-item"), lo = 0, hi = a.length - 1, y = 70; if (hi < 0) return 0;
    while (lo < hi) { var m = (lo + hi) >> 1; if (a[m].getBoundingClientRect().bottom > y) hi = m; else lo = m + 1; }
    return +a[lo].getAttribute("data-k");
  }
  var rdt = 0; window.addEventListener("scroll", function () { if (rdt || !cur || cur.step) return; rdt = setTimeout(function () { rdt = 0; rdTitle(); }, 120); }, { passive: true });
  function rdMenu(btn) {
    if (!cur) return; var k = cur.step ? cur.k : seenK(), it = cur.rows[k], el = body.querySelector('.bk-item[data-k="' + k + '"]'), lec = el && el.querySelector(".bk-lec"), here = "b/" + cur.book.slug + "/" + cur.idx, acts = [];
    if (cur.step) acts.push([cur.book.slug === TR ? "All recordings of this month" : "Back to chapter", function () { location.hash = cur.book.slug === TR ? here : "h/" + cur.book.slug + "/" + cur.idx + "-" + k; }]);
    acts.push(["Write a note", function () { noteFor(k); }], ["Copy or save " + (refOf(it) ? T(refOf(it)) : "this text") + "\u2026", function () { setTimeout(function () { openMenu(btn, "item", k); }, 0); }]);
    if (lec) acts.push([T(lec.textContent), function () { lec.click(); if (!cur.step) return; RD.show(false); window.scrollTo(0, 0); }]);
    if (!cur.step) acts.push(["Copy or save the whole chapter\u2026", function () { setTimeout(function () { openMenu(btn, "chapter"); }, 0); }]);
    acts.push([(pref.tronly ? "\u2713 " : "") + "Translations only", function () { $("bk-tronly").click(); }], ["Light or dark", function () { var t = document.querySelector(".ph [data-theme-toggle]"); if (t) t.click(); }]);
    openActs(btn, acts);
  }
  function reading(back) { if (RD) { RD.on({ back: back, acts: rdMenu, find: sbox, close: function () { if (sbox.value) { sbox.value = ""; route(); } } }); rdTitle(true); } }
  // small buttons on the right edge of a phone while reading: note, previous, next, and one that folds them away (remembered). The text keeps clear of them.
  var edge = document.createElement("div"); edge.id = "rd-edge"; edge.setAttribute("role", "group"); edge.setAttribute("aria-label", "Reading buttons"); edge.hidden = true;
  edge.innerHTML = '<button type="button" class="rd-e rd-note" data-e="note" aria-label="Write a note"></button><button type="button" class="rd-e rd-prev" data-e="prev"></button><button type="button" class="rd-e rd-next" data-e="next"></button><button type="button" class="rd-e rd-fold" data-e="fold"></button>';
  document.body.appendChild(edge);
  function edgeSync() {
    edge.hidden = !cur; if (!cur) return; var b = edge.children, one = !nav || !(nav.prev || nav.next);
    b[1].hidden = b[2].hidden = one; if (!one) { b[1].disabled = !nav.prev; b[2].disabled = !nav.next; b[1].setAttribute("aria-label", nav.prevLabel || "Previous text"); b[2].setAttribute("aria-label", nav.nextLabel || "Next text"); }
    document.body.classList.toggle("rd-folded", !!pref.edge); b[3].setAttribute("aria-expanded", pref.edge ? "false" : "true"); b[3].setAttribute("aria-label", pref.edge ? "Show the buttons" : "Hide the buttons");
  }
  edge.addEventListener("click", function (e) {
    var a = e.target.getAttribute("data-e"); if (!a || !cur) return;
    if (a === "fold") {   // the width of the text changes: the reader stays at the same text
      var k = seenK(), el = body.querySelector('.bk-item[data-k="' + k + '"]'), r = el.getBoundingClientRect(), part = r.height ? (70 - r.top) / r.height : 0;
      pref.edge = !pref.edge; save(); edgeSync(); if (window.scrollY > 4) { r = el.getBoundingClientRect(); RD.still(); window.scrollBy(0, r.top + part * r.height - 70); }
    } else if (a === "note") noteFor(cur.step ? cur.k : seenK()); else go(a);
  });
  function setSize(v) { pref.size = v; body.style.setProperty("--bk", v + "px"); }
  if (RD) RD.pinch(body, { min: 14, max: 48, get: function () { return pref.size; }, set: setSize, done: save });

  var nav = null, fl = document.createElement("div");
  fl.id = "bk-float"; fl.hidden = true;
  fl.innerHTML = '<button type="button" id="bk-fprev" aria-label="Previous">&lsaquo;</button><button type="button" id="bk-fnext" aria-label="Next">&rsaquo;</button>';
  document.body.appendChild(fl);
  function setNav(n) { setTimeout(edgeSync, 0); nav = n; fl.hidden = !n; if (n) { $("bk-fprev").hidden = !n.prev; $("bk-fnext").hidden = !n.next; $("bk-fnext").setAttribute("aria-label", n.nextLabel || "Next text"); $("bk-fprev").setAttribute("aria-label", n.prevLabel || "Previous text"); } if (window.__bkNotesSync) window.__bkNotesSync(); }
  function go(dir) { if (nav && nav[dir]) nav[dir](); }
  $("bk-fprev").addEventListener("click", function () { go("prev"); });
  $("bk-fnext").addEventListener("click", function () { go("next"); });
  var t0 = null;
  document.addEventListener("touchstart", function (e) { var t = e.touches[0]; t0 = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, at: Date.now() } : null; }, { passive: true });
  document.addEventListener("touchmove", function (e) { if (e.touches.length > 1) t0 = null; }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (!t0 || !nav || !nav.swipe) return;
    var t = e.changedTouches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y, dt = Date.now() - t0.at; t0 = null;
    if (dt > 800 || Math.abs(dx) < (nav.swipe === "long" ? 120 : 70) || Math.abs(dy) > Math.abs(dx) * 0.6) return;
    if (window.getSelection && String(window.getSelection())) return;
    if (/INPUT|SELECT|TEXTAREA/.test((e.target.tagName || ""))) return;
    go(dx < 0 ? "next" : "prev");
  }, { passive: true });
  document.addEventListener("keydown", function (e) {
    if (!nav || !nav.swipe || e.altKey || e.ctrlKey || e.metaKey || /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName || "")) return;
    if (e.key === "ArrowRight") go("next"); else if (e.key === "ArrowLeft") go("prev");
  });

  // ---- copy / save: text, image, PDF (print window).  Every picture and PDF carries Srila Prabhupada's name and likeness and the maha-mantra.
  var cur = null; // {book, idx, rows, secName, step}
  var MM = "Hare Krishna Hare Krishna Krishna Krishna Hare Hare · Hare Rama Hare Rama Rama Rama Hare Hare";
  var HD1 = "His Divine Grace A.C. Bhaktivedanta Swami Prabhupada", HD2 = "Founder-Acharya of the International Society for Krishna Consciousness · ISKCON Juja";
  function toast(m) { var t = $("bk-toast"); if (!t) { t = document.createElement("div"); t.id = "bk-toast"; document.body.appendChild(t); } t.textContent = m; t.className = "on"; clearTimeout(t._h); t._h = setTimeout(function () { t.className = ""; }, 2200); }
  function clip(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(txt).then(function () { toast("Copied"); }, fallback);
    return fallback();
    function fallback() { var a = document.createElement("textarea"); a.value = txt; a.style.position = "fixed"; a.style.opacity = "0"; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); toast("Copied"); } catch (e) { toast("Could not copy"); } a.remove(); }
  }
  function src() { return cur.book.title + (cur.secName ? " · " + cur.secName : ""); }
  function textOf(it, kind) { // kind: verse | tr | all
    var o = [], ref = it.ref || "";
    if (kind === "tr") { if (ref) o.push(ref); o.push(it.translation || it.body || ""); o.push("— " + cur.book.title + (ref ? " " + ref : "")); return o.join("\n\n"); }
    if (it.heading) o.push(it.heading);
    if (ref) o.push(ref);
    if (it.sanskrit) o.push(it.sanskrit);
    if (it.translit) o.push(it.translit);
    if (it.synonyms && (kind === "all" || !pref.c.syn)) o.push("Word for word: " + it.synonyms);
    if (it.translation) o.push("Translation: " + it.translation);
    if (it.body) o.push(it.body);
    if (it.purport && kind === "all") o.push("Purport: " + it.purport);
    o.push("— " + src());
    return o.join("\n\n");
  }
  function chapterText() {
    var out = [cur.book.title + " · " + cur.secName + "\n"];
    cur.rows.forEach(function (it) {
      var o = [];
      if (it.heading) o.push(it.heading); if (it.ref) o.push(it.ref);
      if (pref.tronly) { o.push(it.translation || it.body || ""); }
      else { if (it.sanskrit) o.push(it.sanskrit); if (it.translit) o.push(it.translit); if (it.synonyms && !pref.c.syn) o.push("Word for word: " + it.synonyms); if (it.translation) o.push("Translation: " + it.translation); if (it.body) o.push(it.body); if (it.purport) o.push("Purport: " + it.purport); }
      out.push(o.filter(Boolean).join("\n"));
    });
    return out.join("\n\n———\n\n");
  }
  // print window (the browser's own "Save as PDF")
  function printDoc(title, inner) {
    var w = window.open("", "_blank"); if (!w) { toast("Please allow pop-ups to save a PDF"); return; }
    var css = "@page{size:A4;margin:14mm}body{font-family:'Times New Roman',Times,'Nirmala UI','Noto Serif Devanagari',serif;color:#000;background:#fff;margin:0;font-size:12pt;line-height:1.5}" +
      ".hd{display:flex;align-items:center;gap:14px;border-bottom:1px solid #000;padding-bottom:8px;margin-bottom:12px}.hd img{height:34mm;width:auto}.hd1{font-weight:700;font-size:13pt}.hd2{font-size:9.5pt}.bt{font-size:11pt;margin-top:4px}" +
      ".it{page-break-inside:avoid;margin:0 0 14px}.ref{text-align:center;font-weight:700;font-size:10pt;letter-spacing:.05em}.san{text-align:center;font-weight:700;font-size:14pt;line-height:1.7}.tl{text-align:center;font-style:italic;margin:6px 0 10px}" +
      ".syn{font-size:10.5pt;margin:8px 0}.tr{font-weight:700;margin:8px 0}.pu{text-align:justify;margin:8px 0}.lb{font-size:8.5pt;letter-spacing:.1em;text-transform:uppercase;display:block}h3{text-align:center;font-size:13pt}" +
      ".hq{text-align:center;margin:6px 0 10px;font-size:13pt}.nt{margin:10px 0;padding:6px 10px;border-left:3px solid #000}mark{background:none;font-weight:700;text-decoration:underline}.ft{margin-top:14px;border-top:1px solid #000;padding-top:6px;font-size:8.5pt;text-align:center}*{-webkit-print-color-adjust:economy;print-color-adjust:economy}";
    var head = '<div class="hd"><img src="images/prabhupada-sitting.webp" alt="Srila Prabhupada"><div><div class="hd1">' + HD1 + '</div><div class="hd2">' + HD2 + '</div><div class="bt">' + T(title) + "</div></div></div>";
    var foot = '<div class="ft">' + MM + "<br>ISKCON Juja · " + HD1 + ", Founder-Acharya</div>";
    var base = location.href.replace(/[#?].*$/, "").replace(/[^/]*$/, "");
    w.document.open(); w.document.write('<!doctype html><html><head><meta charset="utf-8"><base href="' + esc(base) + '"><title>' + esc(title) + "</title><style>" + css + "</style></head><body>" + head + inner + foot + "</body></html>"); w.document.close();
    var done = false; function fire() { if (done) return; done = true; try { w.focus(); w.print(); } catch (e) {} }
    var im = w.document.querySelector(".hd img"); if (im && !im.complete) { im.onload = fire; im.onerror = fire; } setTimeout(fire, 1500); if (!im || im.complete) setTimeout(fire, 200);
  }
  function printItemHtml(it, all) {
    var h = '<div class="it">';
    if (it.heading) h += "<h3>" + T(it.heading) + "</h3>";
    if (it.ref) h += '<div class="ref">' + T(it.ref) + "</div>";
    if (pref.tronly && !all) { h += '<div class="tr">' + P(it.translation || it.body || "") + "</div>"; return h + "</div>"; }
    if (it.sanskrit && !pref.c.san) h += '<div class="san">' + T(it.sanskrit).replace(/\n/g, "<br>") + "</div>";
    if (it.translit && !pref.c.tl) h += '<div class="tl">' + T(it.translit).replace(/\n/g, "<br>") + "</div>";
    if (it.synonyms && !pref.c.syn) h += '<div class="syn"><span class="lb">Word for word</span>' + P(it.synonyms) + "</div>";
    if (it.translation) h += '<div class="tr"><span class="lb">Translation</span>' + P(it.translation) + "</div>";
    if (it.body) h += '<div class="pu">' + P(it.body) + "</div>";
    if (it.purport && !pref.c.pur) h += '<div class="pu"><span class="lb">Purport</span>' + P(it.purport) + "</div>";
    return h + "</div>";
  }
  // ---- "Make a picture": one verse (parts of your choice, with chosen purport paragraphs) or a group of verses (translations only).
  // White page, Srila Prabhupada's name and likeness on top (larger than anything else), maha-mantra at the bottom, book and verse reference always shown.
  // The writing shrinks to fit the chosen shape (down to 70%); if it still does not fit, it is split into several pictures.
  var FS = "'Times New Roman',Times,'Nirmala UI','Noto Serif Devanagari',serif", mc = document.createElement("canvas").getContext("2d"), picImg = null;
  function getPic(cb) { if (picImg) return cb(picImg); var i = new Image(); i.onload = i.onerror = function () { picImg = i; cb(i); }; i.src = "images/prabhupada-sitting.webp"; }
  function wrapText(txt, font, width) { mc.font = font; var lines = []; String(txt).split("\n").forEach(function (par) { var words = par.split(/\s+/), l = ""; words.forEach(function (w) { var t = l ? l + " " + w : w; if (mc.measureText(t).width > width && l) { lines.push(l); l = w; } else l = t; }); lines.push(l); }); return lines; }
  var PW = 1080, PM = 70;
  function bodyLines(blocks, sc) { // blocks -> line records at scale sc
    var out = [];
    blocks.forEach(function (b) { var size = Math.round(b.size * sc), font = (b.style || "") + " " + b.w + " " + size + "px " + FS, ls = wrapText(b.t, font, PW - 2 * PM); ls.forEach(function (l, n) { out.push({ t: l, font: font, c: b.c, a: b.a || "center", lh: size * 1.42, gap: n === ls.length - 1 ? b.gap * sc : 0 }); }); });
    return out;
  }
  function headLines(book, secName, small) {
    var k = small ? 0.82 : 1, o = [];
    function add(t, size, w, st, gap) { var f = st + " " + w + " " + Math.round(size * k) + "px " + FS; wrapText(t, f, PW - 2 * PM).forEach(function (l, n, a) { o.push({ t: l, font: f, c: "#000", a: "center", lh: size * k * 1.42, gap: n === a.length - 1 ? gap * k : 0 }); }); }
    add(HD1, 34, "700", "", 6); add(HD2, 20, "400", "", 18); add(book, 24, "400", "italic", 2); if (secName) add(secName, 20, "400", "", 14);
    return o;
  }
  function sumH(ls) { return ls.reduce(function (a, l) { return a + l.lh + l.gap; }, 0); }
  function makePages(blocks, book, secName, H, label) { // -> {pages:[canvas...], scale, split, note}
    var footH = 30 + 26 + 24 + PM, levels = [[1, 260], [1, 190], [.9, 190], [.8, 190], [.7, 190]], res = null;
    for (var n = 0; n < levels.length && !res; n++) {
      var hd = headLines(book, secName, levels[n][1] < 260), bl = bodyLines(blocks, levels[n][0]);
      if (PM + levels[n][1] + 24 + sumH(hd) + sumH(bl) + footH <= H) res = { sc: levels[n][0], pic: levels[n][1], hd: hd, pages: [bl] };
    }
    if (!res) { // several pictures: line by line, 0.8 size, a small likeness on each
      var hd2 = headLines(book, secName, true), room = H - (PM + 150 + 24 + sumH(hd2) + footH), all = bodyLines(blocks, .8), pages = [], cur = [], used = 0;
      all.forEach(function (l) { if (used + l.lh > room && cur.length) { pages.push(cur); cur = []; used = 0; } cur.push(l); used += l.lh + l.gap; });
      if (cur.length) pages.push(cur);
      res = { sc: .8, pic: 150, hd: hd2, pages: pages };
    }
    if (res.pages.length > 6) return { tooLong: true };
    var N = res.pages.length;
    res.canv = res.pages.map(function (bl, pi) {
      var c = document.createElement("canvas"), x = c.getContext("2d"); c.width = PW; c.height = H; x.fillStyle = "#fff"; x.fillRect(0, 0, PW, H); x.textBaseline = "top";
      var y = PM, pw = picImg && picImg.naturalWidth ? Math.round(res.pic * picImg.naturalWidth / picImg.naturalHeight) : 0;
      if (pw) x.drawImage(picImg, (PW - pw) / 2, y, pw, res.pic); y += res.pic + 24;
      function draw(ls) { ls.forEach(function (l) { x.font = l.font; x.fillStyle = l.c; x.textAlign = l.a; x.fillText(l.t, l.a === "center" ? PW / 2 : PM, y); y += l.lh + l.gap; }); }
      draw(res.hd); var headEnd = y, footTop = H - footH, bh = sumH(bl); y = headEnd + Math.max(0, (footTop - headEnd - bh) / 2); draw(bl);
      x.strokeStyle = "#000"; x.lineWidth = 1; x.beginPath(); x.moveTo(PM, footTop + 6); x.lineTo(PW - PM, footTop + 6); x.stroke();
      x.textAlign = "center"; x.fillStyle = "#000"; x.font = "italic 400 19px " + FS; x.fillText(MM, PW / 2, footTop + 18);
      x.font = "400 17px " + FS; x.fillText((window.ISKCON_JUJA_OFF ? "" : "ISKCON Juja · ") + HD1 + ", Founder-Acharya" + (N > 1 ? "  ·  " + (pi + 1) + "/" + N : ""), PW / 2, footTop + 44);
      return c;
    });
    return res;
  }
  var lastSel = { t: "", at: 0 };
  document.addEventListener("selectionchange", function () { var t = window.getSelection ? String(window.getSelection()).trim() : ""; if (t && document.getElementById("bk-body").contains(window.getSelection().anchorNode)) lastSel = { t: t, at: Date.now() }; });
  function paras(it) { return String(it.purport || "").split(/\n\s*\n/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function openPic(k) {
    var rows = cur.rows, it0 = rows[k], dlg = $("bk-pic");
    if (!dlg) { dlg = document.createElement("div"); dlg.id = "bk-pic"; document.body.appendChild(dlg); }
    var ps = { a: k, b: k, shape: "p", san: !pref.c.san, tl: !pref.c.tl, syn: false, tr: true, pur: [] };
    var pp = paras(it0), sel = Date.now() - lastSel.at < 120000 ? lastSel.t.replace(/\s+/g, " ") : "";
    pp.forEach(function (t, i) { var flat = t.replace(/\s+/g, " "); ps.pur[i] = !!(sel && sel.length > 15 && (flat.indexOf(sel.slice(0, 40)) >= 0 || sel.indexOf(flat.slice(0, 40)) >= 0)); });
    function label(r, i) { return r.ref || ("Text " + (i + 1)); }
    function blocksNow() {
      var out = [], group = ps.b > ps.a;
      for (var i = ps.a; i <= ps.b; i++) {
        var it = rows[i];
        if (group) { if (it.ref) out.push({ t: it.ref, size: 26, w: "700", c: "#7a4a00", a: "left", gap: 6 }); out.push({ t: it.translation || it.body || "", size: 34, w: "700", c: "#000", a: "left", gap: 26 }); }
        else {
          if (it.heading) out.push({ t: it.heading, size: 30, w: "700", c: "#000", gap: 8 });
          if (it.ref) out.push({ t: it.ref, size: 26, w: "700", c: "#7a4a00", gap: 12 });
          if (ps.san && it.sanskrit) out.push({ t: it.sanskrit, size: 44, w: "700", c: "#7a1030", gap: 12 });
          if (ps.tl && it.translit) out.push({ t: it.translit, size: 30, w: "400", style: "italic", c: "#4a3a1e", gap: 18 });
          if (ps.syn && it.synonyms) out.push({ t: it.synonyms, size: 24, w: "400", c: "#1d4560", a: "left", gap: 18 });
          if (ps.tr && (it.translation || it.body)) out.push({ t: it.translation || it.body, size: 34, w: "700", c: "#000", a: "left", gap: 20 });
          pp.forEach(function (t, n) { if (ps.pur[n]) out.push({ t: t, size: 30, w: "400", c: "#000", a: "left", gap: 16 }); });
        }
      }
      return out;
    }
    var res = null, busy = 0;
    function draw() {
      var group = ps.b > ps.a, H = ps.shape === "p" ? 1350 : 1080, tk = ++busy;
      getPic(function () {
        if (tk !== busy) return;
        res = makePages(blocksNow(), cur.book.title, cur.secName, H);
        var pv = $("bk-pic-pv"), st = $("bk-pic-st"); pv.innerHTML = "";
        if (res.tooLong) { st.textContent = "This is too much for pictures (more than 6). Please untick some, or use \"Save as PDF\" instead."; $("bk-pic-save").disabled = true; if ($("bk-pic-share")) $("bk-pic-share").disabled = true; return; }
        $("bk-pic-save").disabled = false; if ($("bk-pic-share")) $("bk-pic-share").disabled = false;
        res.canv.forEach(function (c, n) { c.removeAttribute("style"); pv.appendChild(c); });
        st.textContent = res.canv.length > 1 ? "Too much for one picture, so it is split into " + res.canv.length + " pictures (they are numbered)." : (res.sc < 1 ? "Writing reduced to " + Math.round(res.sc * 100) + "% to fit." : "It fits.");
      });
    }
    function build() {
      var group = ps.b > ps.a, opts = function (sel) { return rows.map(function (r, i) { return '<option value="' + i + '"' + (i === sel ? " selected" : "") + (sel === ps.b && i < ps.a ? " disabled" : "") + ">" + T(label(r, i)) + "</option>"; }).join(""); };
      var h = '<div class="bk-pic-card" role="dialog" aria-label="Make a picture"><div class="bk-pic-hd"><strong>Make a picture</strong><button type="button" id="bk-pic-x" aria-label="Close">&times;</button></div>';
      h += '<div class="bk-pic-row"><label>From <select id="bk-pa">' + opts(ps.a) + '</select></label><label>to <select id="bk-pb">' + rows.map(function (r, i) { return i >= ps.a && i <= ps.a + 9 ? '<option value="' + i + '"' + (i === ps.b ? " selected" : "") + ">" + T(label(r, i)) + "</option>" : ""; }).join("") + "</select></label><span class=\"bk-pic-n\">(up to 10 verses; several verses = translations only)</span></div>";
      h += '<div class="bk-pic-row"><label><input type="radio" name="bk-sh" value="p"' + (ps.shape === "p" ? " checked" : "") + '> Portrait 4:5</label><label><input type="radio" name="bk-sh" value="s"' + (ps.shape === "s" ? " checked" : "") + "> Square</label></div>";
      if (!group) {
        h += '<div class="bk-pic-row">' + [["san", "Sanskrit", it0.sanskrit], ["tl", "Roman text", it0.translit], ["syn", "Word for word", it0.synonyms], ["tr", "Translation", it0.translation || it0.body]].filter(function (p) { return p[2]; }).map(function (p) { return '<label><input type="checkbox" data-pp="' + p[0] + '"' + (ps[p[0]] ? " checked" : "") + "> " + p[1] + "</label>"; }).join("") + "</div>";
        if (pp.length) h += '<div class="bk-pic-pu"><div class="bk-pic-n">Purport paragraphs (tick the ones you want):</div>' + pp.map(function (t, n) { return '<label><input type="checkbox" data-pu="' + n + '"' + (ps.pur[n] ? " checked" : "") + "> " + T(t.length > 90 ? t.slice(0, 90) + "…" : t) + "</label>"; }).join("") + "</div>";
      }
      h += '<div class="bk-pic-st" id="bk-pic-st"></div><div class="bk-pic-pv" id="bk-pic-pv"></div><div class="bk-pic-act"><button type="button" id="bk-pic-save">Save picture</button>' + (navigator.canShare ? '<button type="button" id="bk-pic-share">Share</button>' : "") + '<button type="button" id="bk-pic-close">Close</button></div></div>';
      dlg.innerHTML = h; dlg.hidden = false; document.body.classList.add("bk-modal");
      $("bk-pic-x").onclick = $("bk-pic-close").onclick = function () { dlg.hidden = true; document.body.classList.remove("bk-modal"); };
      $("bk-pa").onchange = function () { ps.a = +this.value; if (ps.b < ps.a) ps.b = ps.a; if (ps.b > ps.a + 9) ps.b = ps.a + 9; build(); };
      $("bk-pb").onchange = function () { ps.b = +this.value; build(); };
      Array.prototype.forEach.call(dlg.querySelectorAll('input[name="bk-sh"]'), function (r) { r.onchange = function () { ps.shape = r.value; draw(); }; });
      Array.prototype.forEach.call(dlg.querySelectorAll("[data-pp]"), function (c) { c.onchange = function () { ps[c.getAttribute("data-pp")] = c.checked; draw(); }; });
      Array.prototype.forEach.call(dlg.querySelectorAll("[data-pu]"), function (c) { c.onchange = function () { ps.pur[+c.getAttribute("data-pu")] = c.checked; draw(); }; });
      function files(cb) { var name = (ps.b > ps.a ? (rows[ps.a].ref || "verses") + "-to-" + (rows[ps.b].ref || "") : (it0.ref || cur.secName || "verse")).replace(/[^\w.\-]+/g, "_"), out = [], n = res.canv.length; res.canv.forEach(function (c, i) { c.toBlob(function (bl) { out[i] = { bl: bl, name: name + (n > 1 ? "_" + (i + 1) + "of" + n : "") + ".png" }; if (out.filter(Boolean).length === n) cb(out); }, "image/png"); }); }
      $("bk-pic-save").onclick = function () { if (!res || res.tooLong) return; files(function (fs) { fs.forEach(function (f, i) { setTimeout(function () { var a = document.createElement("a"); a.href = URL.createObjectURL(f.bl); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }, i * 400); }); toast(fs.length > 1 ? "Pictures saved" : "Picture saved"); }); };
      if ($("bk-pic-share")) $("bk-pic-share").onclick = function () { if (!res || res.tooLong) return; files(function (fs) { var fl = fs.map(function (f) { return new File([f.bl], f.name, { type: "image/png" }); }); if (navigator.canShare({ files: fl })) navigator.share({ files: fl, title: it0.ref || cur.book.title }).catch(function () {}); else toast("Sharing is not available here. Use Save picture."); }); };
      draw();
    }
    build();
  }
  function saveImage(it, k) { openPic(k); }
  var menu = document.createElement("div"); menu.id = "bk-menu"; menu.hidden = true; document.body.appendChild(menu);
  function closeMenu() { menu.hidden = true; }
  document.addEventListener("click", function (e) { if (!e.target.closest("#bk-menu, .bk-cp, #bk-copych, [data-act=exp], #bk-nexp, #bk-nexpall, #rd-more")) closeMenu(); });
  function openMenu(btn, kind, k) {
    var it = kind === "item" ? cur.rows[k] : null, acts = [];
    if (kind === "item") acts = [["Copy this verse", function () { clip(textOf(it, "verse")); }], ["Copy the translation only", function () { clip(textOf(it, "tr")); }], ["Copy everything (with purport)", function () { clip(textOf(it, "all")); }], ["Make a picture…", function () { openPic(k); }], ["Add a note about this text", function () { noteFor(k); }], ["Save as PDF", function () { printDoc(src(), printItemHtml(it, false)); }]];
    else acts = [["Copy the whole chapter as text", function () { clip(chapterText()); }], ["Save the whole chapter as PDF", function () { printDoc(src(), cur.rows.map(function (r) { return printItemHtml(r, false); }).join("")); }]];
    openActs(btn, acts);
  }
  function openActs(btn, acts) {
    menu.innerHTML = acts.map(function (a, i) { return a[1] ? '<button type="button" data-i="' + i + '">' + a[0] + "</button>" : '<div class="bk-mh">' + a[0] + "</div>"; }).join("");
    Array.prototype.forEach.call(menu.querySelectorAll("button"), function (b) { b.addEventListener("click", function () { closeMenu(); acts[+b.getAttribute("data-i")][1](); }); });
    var r = btn.getBoundingClientRect(); menu.hidden = false;
    var left = Math.min(Math.max(8, r.right - menu.offsetWidth), window.innerWidth - menu.offsetWidth - 8);
    menu.style.left = left + "px"; menu.style.top = Math.min(r.bottom + 4, window.innerHeight - menu.offsetHeight - 8) + "px";
  }
  $("bk-copych").addEventListener("click", function (e) { if (!cur) return; e.stopPropagation(); openMenu(e.currentTarget, "chapter"); });


  // ================= NOTES =================
  // Each member's own notes, private (table book_notes, only the writer can read them). They save by themselves while you type.
  // Until the one-time SQL has been run, notes are kept on this device and move to the account by themselves later.
  // A note can be tied to words (or even one letter) that you highlighted in the text.
  var sb = D.client, LK = "bk_notes_local", notes = [], cloud = null, nOpen = false, nOver = null, nLoaded = null;
  var PARTSEL = ".bk-san,.bk-tl,.bk-syn,.bk-tr,.bk-pu,.bk-bd", PKEY = { "bk-san": "san", "bk-tl": "tl", "bk-syn": "syn", "bk-tr": "tr", "bk-pu": "pu", "bk-bd": "bd" }, PFIELD = { san: "sanskrit", tl: "translit", syn: "synonyms", tr: "translation", pu: "purport", bd: "body" };
  function localNotes() { try { return JSON.parse(localStorage.getItem(LK) || "[]") || []; } catch (e) { return []; } }
  function putLocal(a) { try { localStorage.setItem(LK, JSON.stringify(a)); } catch (e) {} }
  function nCols(n, noHl) { var o = { book_slug: n.book_slug, book_title: n.book_title, section_idx: n.section_idx, section_name: n.section_name, item_idx: n.item_idx, ref: n.ref, snip: n.snip, quote: n.quote, note: n.note }; if (!noHl) o.hl = n.hl || []; return o; }
  // changes made without internet to notes that are already in the account: { id: changes, or null when deleted }. Sent at the next loading with internet.
  var EK = "bk_notes_edits";
  function edits(v) { try { if (v) localStorage.setItem(EK, JSON.stringify(v)); return JSON.parse(localStorage.getItem(EK) || "{}") || {}; } catch (e) { return {}; } }
  function editLater(id, up) { var e = edits(); if (up && e[id]) { for (var k in up) e[id][k] = up[k]; } else e[id] = up; edits(e); }
  function sendEdits() {
    var e = edits(), ids = Object.keys(e); if (!sb || !ids.length || navigator.onLine === false) return Promise.resolve();
    return Promise.all(ids.map(function (id) {
      var t = sb.from("book_notes"); return (e[id] ? t.update(e[id]).eq("id", id) : t.delete().eq("id", id)).then(function (r) { if (!r.error) { var n = edits(); if (JSON.stringify(n[id]) === JSON.stringify(e[id])) { delete n[id]; edits(n); } } });
    })).catch(function () {});
  }
  window.addEventListener("online", sendEdits);
  function withEdits(rows) {
    var e = edits(); return rows.filter(function (n) { return e[n.id] !== null; }).map(function (n) { if (e[n.id]) for (var k in e[n.id]) n[k] = e[n.id][k]; return n; });
  }
  function nLoad(force) {
    if (nLoaded && !force) return nLoaded;
    nLoaded = sendEdits().then(function () { return sb ? sb.from("book_notes").select("*").order("created_at", { ascending: false }).limit(2000) : Promise.reject(new Error("off")); }).then(function (r) {
      if (r.error) throw r.error; cloud = true; var pend = localNotes();
      if (pend.length) { return sb.from("book_notes").insert(pend.map(function (n) { return nCols(n); })).then(function (q) { if (!q.error) { putLocal([]); return sb.from("book_notes").select("*").order("created_at", { ascending: false }).limit(2000); } return { data: pend.concat(r.data || []) }; }); }
      return r;
    }).then(function (r) { notes = withEdits((r && r.data) || []); return notes; }, function () { cloud = false; notes = localNotes().sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; }); return notes; });
    return nLoaded;
  }
  function nAdd(n) {
    return nLoad().then(function () {
      if (cloud) return sb.from("book_notes").insert(nCols(n)).select().single().then(function (r) { if (r.error) return sb.from("book_notes").insert(nCols(n, true)).select().single().then(function (r2) { if (r2.error) { if (navigator.onLine === false || !r2.error.code) return addLocal(); throw r2.error; } r2.data.hl = n.hl || []; notes.unshift(r2.data); return r2.data; }); notes.unshift(r.data); return r.data; }, function () { cloud = false; return addLocal(); });
      return addLocal();
      function addLocal() { n.id = "l-" + Date.now() + "-" + Math.floor(Math.random() * 1e6); n.created_at = new Date().toISOString(); n.updated_at = n.created_at; var a = localNotes(); a.push(n); putLocal(a); notes.unshift(n); return n; }
    });
  }
  function nUpdate(id, patch) {
    var n = notes.filter(function (x) { return x.id === id; })[0]; if (!n) return Promise.resolve();
    for (var k in patch) n[k] = patch[k]; n.updated_at = new Date().toISOString();
    if (patch.hl) n.quote = (patch.hl[0] && patch.hl[0].t) || "";
    if (String(id).indexOf("l-") === 0) { var a = localNotes(); a.forEach(function (x) { if (x.id === id) { for (var k in patch) x[k] = patch[k]; x.quote = n.quote; x.updated_at = n.updated_at; } }); putLocal(a); return Promise.resolve(); }
    var up = { updated_at: n.updated_at }; for (var q in patch) up[q] = patch[q]; if (patch.hl) up.quote = n.quote;
    return sb.from("book_notes").update(up).eq("id", id).then(function (r) { if (r.error && up.hl) { delete up.hl; return sb.from("book_notes").update(up).eq("id", id); } return r; }).then(function (r) { if (r && r.error && !r.error.code) editLater(id, up); }, function () { editLater(id, up); });
  }
  function nDelete(id) {
    notes = notes.filter(function (x) { return x.id !== id; });
    if (String(id).indexOf("l-") === 0) { putLocal(localNotes().filter(function (x) { return x.id !== id; })); return Promise.resolve(); }
    return sb.from("book_notes").delete().eq("id", id).then(function (r) { if (r.error && !r.error.code) editLater(id, null); }, function () { editLater(id, null); });
  }
  function noteById(id) { return notes.filter(function (x) { return x.id === id; })[0]; }
  function fmtDate(iso) { try { return new Date(iso).toLocaleString([], { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } }
  function hlList(n) { return Array.isArray(n.hl) ? n.hl : []; }
  function noteCard(n, compact) {
    var link = "#h/" + esc(n.book_slug) + "/" + n.section_idx + "-" + n.item_idx, hl = hlList(n);
    return '<div class="bk-note" data-id="' + esc(n.id) + '"><div class="bk-note-h"><a href="' + link + '">' + (compact ? "" : T(n.book_title || n.book_slug) + " · " + T(n.section_name || "") + " · ") + T(n.ref || ("text " + (n.item_idx + 1))) + " &rsaquo;</a><time>" + esc(fmtDate(n.created_at)) + "</time></div>" +
      (hl.length ? hl.map(function (h) { return '<blockquote class="bk-nq"><mark class="bk-hl">' + T(h.t) + "</mark></blockquote>"; }).join("") : (n.snip && !compact ? '<div class="bk-nsnip">' + T(n.snip) + "</div>" : "")) +
      '<div class="bk-nt">' + T(n.note) + '</div><div class="bk-na"><button type="button" data-act="edit">Edit</button><button type="button" data-act="exp">Export &#9662;</button><button type="button" data-act="del">Delete</button></div></div>';
  }
  function afterChange() { if (body.classList.contains("bk-notesview")) notesPage(); else refreshNotesUI(); applyHl(); }
  function noteAction(e) {
    var b = e.target.closest("[data-act]"); if (!b) return; var card = b.closest(".bk-note"), id = card.getAttribute("data-id"), act = b.getAttribute("data-act"), n = noteById(id); if (!n) return;
    if (act === "edit") { // saves by itself while typing
      card.querySelector(".bk-nt").outerHTML = '<textarea class="bk-nedit" rows="4"></textarea><div class="bk-nedst"></div>'; var ta = card.querySelector(".bk-nedit"), st = card.querySelector(".bk-nedst"), tm = 0; ta.value = n.note;
      card.querySelector(".bk-na").innerHTML = '<button type="button" data-act="done">Done</button>';
      ta.oninput = function () { st.textContent = "Saving…"; clearTimeout(tm); tm = setTimeout(function () { var v = ta.value.trim(); if (v) nUpdate(id, { note: v }).then(function () { st.textContent = "Saved ✓"; }); }, 700); };
      ta.focus(); card._flush = function () { clearTimeout(tm); var v = ta.value.trim(); return v ? nUpdate(id, { note: v }) : Promise.resolve(); };
    }
    else if (act === "done") { (card._flush ? card._flush() : Promise.resolve()).then(afterChange); }
    else if (act === "exp") { openActs(b, expActs(function (how, what) { exportNote(n, how, what); })); }
    else if (act === "del") { if (window.confirm("Delete this note?")) { if (boundId === id) { boundId = null; $("bk-ntext").value = ""; } nDelete(id).then(function () { toast("Note deleted"); afterChange(); }); } }
  }
  // ---- the panel: a side panel on a wide screen, a button and a short sheet on phones
  var pn = document.createElement("aside"); pn.id = "bk-notes"; pn.hidden = true; pn.setAttribute("aria-label", "Notes");
  pn.innerHTML = '<div class="bk-nh"><strong>Notes</strong><a href="#notes" class="bk-nall">All my notes</a><button type="button" id="bk-nx" aria-label="Close notes">&times;</button></div><div class="bk-nabout" id="bk-nabout"></div><div class="bk-nchip" id="bk-nchip" hidden></div><textarea id="bk-ntext" rows="4" placeholder="Write a note about this text… (it saves by itself)"></textarea><div class="bk-nrow"><span id="bk-nst" class="bk-nst"></span><button type="button" id="bk-nhl" title="Tie the words you have selected in the text to this note">Highlight selection</button><button type="button" id="bk-nnew">+ New note</button><button type="button" id="bk-nexp" hidden>Export &#9662;</button></div><div class="bk-nlist" id="bk-nlist"></div>';
  document.body.appendChild(pn);
  var nb = document.createElement("button"); nb.id = "bk-nbtn"; nb.type = "button"; nb.hidden = true; nb.innerHTML = "&#9998; Note"; nb.setAttribute("aria-label", "Take a note"); document.body.appendChild(nb);
  pn.addEventListener("click", noteAction); $("bk-nlist").addEventListener("click", noteAction);
  function docked() { return window.innerWidth >= 1280; }
  var boundId = null, pendHl = [], hlOff = false, saveTm = 0, chain = Promise.resolve();
  function targetK() {
    if (boundId) { var bn = noteById(boundId); if (bn && cur && bn.book_slug === cur.book.slug && bn.section_idx === cur.idx) return bn.item_idx; }
    if (nOver != null && cur && nOver < cur.rows.length) return nOver;
    if (!cur) return 0; if (cur.step) return cur.k;
    var arts = body.querySelectorAll(".bk-item"), top = 130;
    for (var i = 0; i < arts.length; i++) { if (arts[i].getBoundingClientRect().bottom > top) return +arts[i].getAttribute("data-k"); }
    return Math.max(0, arts.length - 1);
  }
  function aboutText() { if (!cur) return ""; var it = cur.rows[targetK()] || {}; return (it.ref || ("Text " + (targetK() + 1))) + " · " + cur.secName; }
  // ---- words you highlighted: where they are in the text (part and character position, counted without line breaks)
  var selD = null;
  function textNodes(root) { var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentElement; return p && !p.closest("strong, button, .bk-tg") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } }), a = [], n; while ((n = w.nextNode())) a.push(n); return a; }
  function partRoot(el) { return el.classList.contains("bk-san") || el.classList.contains("bk-tl") ? (el.querySelector(".bk-bx") || el) : el; }
  function partKey(el) { for (var c in PKEY) if (el.classList.contains(c)) return PKEY[c]; return ""; }
  function readSel() {
    var sel = window.getSelection && window.getSelection(); if (!sel || !sel.rangeCount || sel.isCollapsed) return null;
    var r = sel.getRangeAt(0), sc = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement; if (!sc) return null;
    var part = sc.closest(PARTSEL), art = sc.closest(".bk-item"); if (!part || !art || !body.contains(art)) return null;
    var root = partRoot(part), nodes = textNodes(root), acc = 0, so = -1, eo = -1;
    nodes.forEach(function (t) { var L = t.nodeValue.length; if (r.intersectsNode(t)) { var a = t === r.startContainer ? r.startOffset : 0, b = t === r.endContainer ? r.endOffset : L; if (so < 0) so = acc + a; eo = acc + b; } acc += L; });
    if (so < 0 || eo <= so) return null;
    var full = nodes.map(function (t) { return t.nodeValue; }).join(""), seg = full.slice(so, eo), lead = seg.length - seg.replace(/^\s+/, "").length; so += lead; seg = full.slice(so, eo).replace(/\s+$/, ""); if (!seg) return null;
    return { k: +art.getAttribute("data-k"), p: partKey(part), o: so, l: seg.length, t: seg.slice(0, 200) };
  }
  document.addEventListener("selectionchange", function () { var d = readSel(); if (d) { selD = d; selD.at = Date.now(); hlOff = false; if (!boundId) { pendHl = [{ p: d.p, o: d.o, l: d.l, t: d.t, k: d.k }]; chipUI(); } } });
  function chipUI() { var c = $("bk-nchip"); var h = boundId ? hlList(noteById(boundId) || {}) : pendHl; if (!h.length || hlOff) { c.hidden = true; return; } c.hidden = false; c.innerHTML = 'Tied to: ' + h.map(function (x) { return '<mark class="bk-hl">' + T(x.t.length > 40 ? x.t.slice(0, 40) + "…" : x.t) + "</mark>"; }).join(" ") + ' <a href="#" id="bk-nchipx">remove</a>'; $("bk-nchipx").onclick = function (e) { e.preventDefault(); if (boundId) { nUpdate(boundId, { hl: [] }).then(function () { chipUI(); applyHl(); }); } else { pendHl = []; hlOff = true; chipUI(); } }; }
  function refreshNotesUI() {
    if (!cur) { syncNotes(); return; }
    var bn = boundId ? noteById(boundId) : null;
    $("bk-nabout").innerHTML = (bn ? "Writing a note on: " : "About: ") + "<strong>" + T(aboutText()) + "</strong>" + (nOver != null && !cur.step && !bn ? ' <a href="#" id="bk-nfollow">follow my reading</a>' : "");
    var f = $("bk-nfollow"); if (f) f.onclick = function (e) { e.preventDefault(); nOver = null; refreshNotesUI(); };
    $("bk-nexp").hidden = !bn; chipUI();
    nLoad().then(function () {
      if (!cur) return;
      var mine = notes.filter(function (n) { return n.book_slug === cur.book.slug && n.section_idx === cur.idx; });
      $("bk-nlist").innerHTML = mine.length ? '<div class="bk-nlh">Notes in this chapter (' + mine.length + ")</div>" + mine.map(function (n) { return noteCard(n, true); }).join("") : "";
      if (!$("bk-nst").textContent) $("bk-nst").textContent = cloud === false ? "Kept on this device for now" : "";
    });
  }
  function syncNotes() {
    var show = !!cur, dk = docked(), open = show && (dk ? !pref.nhide : nOpen);
    pn.hidden = !open; nb.hidden = !(show && !open);
    document.body.classList.toggle("bk-dock", open && dk);
    if (open) refreshNotesUI();
  }
  window.__bkNotesSync = syncNotes; window.addEventListener("resize", syncNotes);
  nb.addEventListener("click", function () { if (docked()) { pref.nhide = false; save(); } nOpen = true; syncNotes(); });
  $("bk-nx").addEventListener("click", function () { flushDraft(); if (docked()) { pref.nhide = true; save(); } nOpen = false; syncNotes(); });
  var scT = 0; window.addEventListener("scroll", function () { if (scT || !cur || cur.step || pn.hidden || nOver != null || boundId) return; scT = setTimeout(function () { scT = 0; $("bk-nabout").innerHTML = "About: <strong>" + T(aboutText()) + "</strong>"; }, 250); }, { passive: true });
  // ---- saving by itself
  function stat(t) { $("bk-nst").textContent = t; }
  function doSave() {
    var txt = $("bk-ntext").value.trim(), c0 = cur, k0 = cur ? targetK() : 0, ph = pendHl.slice();
    chain = chain.then(function () {
      if (!c0 && !boundId) return;
      if (!boundId) {
        if (!txt) return; var k = k0, it = c0.rows[k] || {}, hl = ph.filter(function (h) { return h.k === k; }).map(function (h) { return { p: h.p, o: h.o, l: h.l, t: h.t }; });
        var sn = String(it.translation || it.body || it.purport || "").replace(/\s+/g, " "); sn = sn.length > 160 ? sn.slice(0, 160) + "…" : sn;
        return nAdd({ book_slug: c0.book.slug, book_title: c0.book.title, section_idx: c0.idx, section_name: c0.secName, item_idx: k, ref: it.ref || "", snip: sn, quote: (hl[0] && hl[0].t) || "", hl: hl, note: txt }).then(function (n) { boundId = n.id; pendHl = []; nOver = null; stat(cloud === false ? "Saved on this device ✓" : "Saved ✓"); afterChange(); });
      }
      if (!txt) { var id = boundId; boundId = null; return nDelete(id).then(function () { stat(""); afterChange(); }); }
      return nUpdate(boundId, { note: txt }).then(function () { stat(cloud === false ? "Saved on this device ✓" : "Saved ✓"); });
    }).catch(function () { stat("Could not save — will try again"); });
    return chain;
  }
  function flushDraft() { if (saveTm) { clearTimeout(saveTm); saveTm = 0; return doSave(); } return chain; }
  function endDraft() { return flushDraft().then(function () { boundId = null; pendHl = []; hlOff = false; var t = $("bk-ntext"); if (t) t.value = ""; stat(""); }); }
  $("bk-ntext").addEventListener("input", function () { stat("Saving…"); clearTimeout(saveTm); saveTm = setTimeout(function () { saveTm = 0; doSave(); }, 800); });
  $("bk-ntext").addEventListener("blur", function () { flushDraft(); });
  window.addEventListener("pagehide", function () { flushDraft(); });
  $("bk-nnew").addEventListener("click", function () { endDraft().then(function () { nOver = null; syncNotes(); $("bk-ntext").focus(); }); });
  $("bk-nhl").addEventListener("click", function () {
    if (!selD || Date.now() - selD.at > 600000) { toast("First select the words in the text, then press this"); return; }
    var h = { p: selD.p, o: selD.o, l: selD.l, t: selD.t };
    if (boundId) { var bn = noteById(boundId); if (bn && (bn.item_idx !== selD.k)) { toast("That selection is in a different text from this note"); return; } nUpdate(boundId, { hl: hlList(bn).concat([h]) }).then(function () { chipUI(); applyHl(); toast("Words tied to the note"); }); }
    else { pendHl = pendHl.filter(function (x) { return x.k === selD.k; }).concat([{ p: h.p, o: h.o, l: h.l, t: h.t, k: selD.k }]); hlOff = false; chipUI(); toast("Words tied to the note"); }
  });
  $("bk-nexp").addEventListener("click", function (e) { var n = boundId && noteById(boundId); if (n) { e.stopPropagation(); openActs(e.currentTarget, expActs(function (how, what) { exportNote(n, how, what); })); } });
  function noteFor(k) { var keep = pendHl.filter(function (h) { return h.k === k; }); endDraft().then(function () { pendHl = keep; nOver = k; if (docked()) { pref.nhide = false; save(); } nOpen = true; syncNotes(); setTimeout(function () { var t = $("bk-ntext"); if (t) t.focus(); }, 60); }); }
  // ---- show the highlighted words in the text itself
  function applyHl() {
    Array.prototype.forEach.call(body.querySelectorAll("mark.bk-hl[data-nid]"), function (m) { var p = m.parentNode; while (m.firstChild) p.insertBefore(m.firstChild, m); p.removeChild(m); p.normalize(); });
    if (!cur) return;
    nLoad().then(function () {
      notes.filter(function (n) { return n.book_slug === cur.book.slug && n.section_idx === cur.idx; }).forEach(function (n) {
        var art = document.getElementById("bki-" + cur.idx + "-" + n.item_idx); if (!art) return;
        hlList(n).forEach(function (h) {
          var part = art.querySelector(".bk-" + (h.p === "pu" ? "pu" : h.p)); if (!part) return;
          var nodes = textNodes(partRoot(part)), acc = 0, todo = [];
          nodes.forEach(function (t) { var L = t.nodeValue.length, a = Math.max(h.o, acc), b = Math.min(h.o + h.l, acc + L); if (b > a) todo.push([t, a - acc, b - acc]); acc += L; });
          todo.forEach(function (x) { var t = x[0], a = x[1], b = x[2]; if (b < t.nodeValue.length) t.splitText(b); var mid = a > 0 ? t.splitText(a) : t, m = document.createElement("mark"); m.className = "bk-hl"; m.setAttribute("data-nid", n.id); m.title = "Your note: " + n.note.slice(0, 120); mid.parentNode.insertBefore(m, mid); m.appendChild(mid); });
        });
      });
    });
  }
  window.__bkApplyHl = applyHl; window.__bkEnd = function () { endDraft(); };
  body.addEventListener("click", function (e) { var m = e.target.closest("mark.bk-hl[data-nid]"); if (!m) return; e.stopPropagation(); var n = noteById(m.getAttribute("data-nid")); if (!n) return; endDraft().then(function () { boundId = n.id; $("bk-ntext").value = n.note; if (docked()) { pref.nhide = false; save(); } nOpen = true; syncNotes(); stat(""); }); }, true);
  // ---- export a note together with its verse (text or PDF)
  function itemOf(n) { var b = bookOf(n.book_slug); if (!b) return Promise.resolve(null); return meta(b).then(function (m) { var s = (m.sections || [])[n.section_idx]; return s ? sectionFile(b, s) : null; }).then(function (rows) { return rows ? rows[n.item_idx] : null; }, function () { return null; }); }
  function markStr(str, hls) { // escaped html with the highlighted words marked; offsets count the text without line breaks
    var out = "", pos = 0, i, ranges = hls.slice().sort(function (a, b) { return a.o - b.o; });
    for (i = 0; i < str.length; i++) {
      var ch = str[i]; if (ch === "\n") { out += "<br>"; continue; }
      ranges.forEach(function (r) { if (pos === r.o) out += "<mark>"; });
      out += esc(ch); pos++;
      ranges.forEach(function (r) { if (pos === r.o + r.l) out += "</mark>"; });
    }
    return out;
  }
  // what: note (only the note) | hl (note + the highlighted words) | verse (note + the whole verse, words marked) | both
  var WHATS = [["note", "Note only"], ["hl", "Note + highlighted words"], ["verse", "Note + whole verse"], ["both", "Note + words + whole verse"]];
  function needVerse(what) { return what === "verse" || what === "both"; }
  function textFor(n, it, what, withBook) {
    var hl = hlList(n), o = [(withBook ? (n.book_title || "") + " \u00b7 " + (n.section_name || "") + " \u00b7 " : "") + (n.ref || "")];
    if ((what === "hl" || what === "both") && hl.length) hl.forEach(function (h) { o.push("Highlighted: \u201c" + h.t + "\u201d"); });
    if (needVerse(what) && it) { if (it.sanskrit) o.push(it.sanskrit); if (it.translit) o.push(it.translit); if (it.translation || it.body) o.push("Translation: " + (it.translation || it.body)); }
    o.push("My note: " + n.note);
    if (!withBook) o.push("\u2014 " + n.book_title + " \u00b7 " + (n.section_name || "") + (n.ref ? " \u00b7 " + n.ref : "") + "  (" + fmtDate(n.created_at) + ")");
    return o.filter(Boolean).join("\n\n");
  }
  function htmlFor(n, it, what, withBook) {
    var hl = hlList(n), by = { san: [], tl: [], syn: [], tr: [], pu: [], bd: [] }; hl.forEach(function (h) { (by[h.p] || []).push(h); });
    var h = '<div class="it"><div class="ref">' + T((withBook ? (n.book_title || "") + " \u00b7 " + (n.section_name || "") + " \u00b7 " : "") + (n.ref || "")) + "</div>";
    if ((what === "hl" || what === "both") && hl.length) h += '<div class="hq">' + hl.map(function (x) { return "<mark>" + T(x.t) + "</mark>"; }).join(" \u00b7 ") + "</div>";
    if (needVerse(what) && it) {
      if (it.sanskrit) h += '<div class="san">' + markStr(it.sanskrit, by.san) + "</div>";
      if (it.translit) h += '<div class="tl">' + markStr(it.translit, by.tl) + "</div>";
      if (it.synonyms && by.syn.length) h += '<div class="syn"><span class="lb">Word for word</span>' + markStr(it.synonyms, by.syn) + "</div>";
      if (it.translation || it.body) h += '<div class="tr"><span class="lb">Translation</span>' + markStr(it.translation || it.body, it.translation ? by.tr : by.bd) + "</div>";
      if (it.purport && by.pu.length) { var acc = 0; String(it.purport).split(/\n\s*\n/).filter(Boolean).forEach(function (p) { var L = p.replace(/\n/g, "").length, mine = by.pu.filter(function (x) { return x.o >= acc && x.o < acc + L; }).map(function (x) { return { o: x.o - acc, l: x.l }; }); if (mine.length) h += '<div class="pu"><span class="lb">Purport (the paragraph with your highlight)</span>' + markStr(p, mine) + "</div>"; acc += L; }); }
    }
    return h + '<div class="nt"><span class="lb">My note \u00b7 ' + esc(fmtDate(n.created_at)) + "</span>" + P(n.note) + "</div></div>";
  }
  function exportNote(n, how, what) {
    (needVerse(what) ? itemOf(n) : Promise.resolve(null)).then(function (it) {
      if (how === "text") clip(textFor(n, it, what, false));
      else printDoc(n.book_title + " \u00b7 " + (n.section_name || "") + (n.ref ? " \u00b7 " + n.ref : ""), htmlFor(n, it, what, false));
    });
  }
  function exportAll(how, what) {
    nLoad().then(function () {
      var list = notes.slice().sort(function (a, b) { return a.created_at < b.created_at ? -1 : 1; });
      Promise.all(list.map(function (n) { return needVerse(what) ? itemOf(n) : Promise.resolve(null); })).then(function (its) {
        if (how === "text") clip(list.map(function (n, i) { return textFor(n, its[i], what, true); }).join("\n\n\u2014\u2014\u2014\n\n"));
        else printDoc("My notes", list.map(function (n, i) { return htmlFor(n, its[i], what, true); }).join(""));
      });
    });
  }
  function expActs(f) { // f(how, what) ; a heading line, then the four choices, for Copy and for PDF
    var a = [["Copy:", null]]; WHATS.forEach(function (w) { a.push([w[1], function () { f("text", w[0]); }]); });
    a.push(["Save as PDF:", null]); WHATS.forEach(function (w) { a.push([w[1], function () { f("pdf", w[0]); }]); });
    return a;
  }

  // ---- the notes tab
  function notesPage() {
    endDraft(); setNav(null); cur = null; bar.hidden = true; nOver = null; syncNotes();
    crumb.innerHTML = ""; setTitle("My notes"); lead.textContent = "Your own notes, private to you. Each one links back to the text it was written on."; sbox.value = "";
    body.className = "bk-body bk-notesview"; applyView();
    nLoad(true).then(function () {
      var g = pref.ngroup;
      function draw() {
        var qq = fold($("bk-nq").value), list = notes.filter(function (n) { return !qq || fold([n.note, n.quote, n.snip, n.ref, n.book_title, n.section_name].join(" ")).indexOf(qq) >= 0; }), h = "";
        if (!list.length) h = '<p class="sb-empty">' + (notes.length ? "No notes match." : "No notes yet.") + "</p>";
        else if (g === "book") { var by = {}, order = []; list.forEach(function (n) { var key = n.book_slug; if (!by[key]) { by[key] = []; order.push(key); } by[key].push(n); }); h = order.map(function (k) { return '<h3 class="bk-ng">' + T(by[k][0].book_title || k) + " <small>(" + by[k].length + ")</small></h3>" + by[k].map(function (n) { return noteCard(n, false); }).join(""); }).join(""); }
        else h = list.map(function (n) { return noteCard(n, false); }).join("");
        $("bk-nlist2").innerHTML = h;
      }
      body.innerHTML = '<div class="bk-nctl"><label>Show <select id="bk-ng"><option value="time">Newest first</option><option value="book">Grouped by book</option></select></label><input id="bk-nq" type="search" placeholder="Search my notes" aria-label="Search my notes"><button type="button" id="bk-nexpall">Export all &#9662;</button></div>' + (cloud === false ? '<p class="bk-nwarn">Your notes are kept on this device only until the notes set-up is finished on the server.</p>' : "") + '<div id="bk-nlist2"></div>';
      $("bk-ng").value = g; $("bk-ng").onchange = function () { g = pref.ngroup = this.value; save(); draw(); };
      $("bk-nq").oninput = draw;
      $("bk-nexpall").onclick = function (e) { e.stopPropagation(); openActs(e.currentTarget, expActs(function (how, what) { exportAll(how, what); })); };
      $("bk-nlist2").addEventListener("click", noteAction);
      draw();
    });
  }

  // ---- side menu (side-menu.js): the chapters of the open book, and the other books
  var SIDE = window.ISKCON_SIDE;
  function shelves() {   // the sections of the library, in the order of index.json (tools/book_sizes.py)
    function last(b) { return b.slug === TR || b.slug === LT; }      // files from Admin > Archive stand after the books, but the transcripts and letters stay last
    var all = books.filter(function (b) { return !last(b); }).concat((D && D.libraryFiles) || [], books.filter(last));
    var cats = [], by = {}; all.forEach(function (b) { var c = b.category || ""; if (!by[c]) { by[c] = []; cats.push(c); } by[c].push(b); });
    cats.sort(function (a, b) { return (a === "") ? -1 : (b === "") ? 1 : 0; });
    return cats.map(function (c) { return { name: c, books: by[c], head: cats.length > 1 ? (c ? T(c) : "Books by Srila Prabhupada") : "" }; });
  }
  // A book in several volumes ("Srimad-Bhagavatam, Canto 1", "..., Adi-lila") is shown as ONE book with a small button for each volume.
  var VOL = /^(.+), ((?:Canto|Volume|Vol\.?|Part|Book) ?\d+|[\w-]+-lila)$/i;
  function works(list) {
    var out = [], by = {};
    list.forEach(function (b) { var m = VOL.exec(b.title), t = m && m[1]; if (t && by[t]) { by[t].vols.push([m[2], b]); return; } var w = { title: b.title, book: b, vols: m ? [[m[2], b]] : [] }; if (t) by[t] = w; w.name = t; out.push(w); });
    out.forEach(function (w) { if (w.vols.length > 1) w.title = w.name; else w.vols = []; });
    out.forEach(function (w) { if (w.book.file) w.href = esc(w.book.file) + '" target="_blank" rel="noopener'; });
    if (tlOn()) out = out.filter(function (w) { if (w.book.slug === TR) { w.title = TLNAME; w.href = "#tl"; } return w.book.slug !== LT; });
    return out;
  }
  function sideBooks() {
    return { n: "Books", h: shelves().map(function (g) { return (g.head ? "<h3>" + g.head + "</h3>" : "") + "<ul>" + works(g.books).map(function (w) {
          function li(b, n) { return '<li><a href="#b/' + esc(b.slug) + '">' + T(n) + "</a></li>"; }
          return w.vols.length ? "<li><details><summary>" + T(w.title) + "</summary><ul>" + w.vols.map(function (v) { return li(v[1], v[0]); }).join("") + "</ul></details></li>" : w.href ? '<li><a href="' + w.href + '">' + T(w.title) + "</a></li>" : li(w.book, w.title);
        }).join("") + "</ul>"; }).join("") };
  }
  function side(book, idx) {
    if (!SIDE) return; if (!book) { SIDE.set(null); return; }
    if (isTl(book.slug)) { tlSide(); return; }
    var here = location.hash;
    meta(book).then(function (m) {
      if (openBook() !== book || (idx === null && location.hash !== here)) return;
      SIDE.set({ key: book.slug + (idx === null ? "" : "/"), label: "Chapters and books", on: idx === null ? 1 : 0, here: ["#b/" + book.slug, "#b/" + book.slug + "/" + idx], tabs: [
        { n: "Chapters", h: "<ul>" + (m.sections || []).map(function (s, i) { return '<li><a href="#b/' + esc(book.slug) + "/" + i + '">' + T(s.name) + "</a></li>"; }).join("") + "</ul>" },
        sideBooks()] });
    }).catch(function () {});
  }
  function library() {
    if (RD) RD.off();
    side(null); setNav(null); cur = null; bar.hidden = true;
    crumb.innerHTML = ""; setTitle("Books"); lead.textContent = "Read the books of Srila Prabhupada and the acaryas here, as they were given."; sbox.value = "";
    var n = 0;   // the colours follow each other, so that neighbours differ (portal.css, .bk-w0 to .bk-w5)
    function cover(b) { return b.cover ? '<img class="bk-cover" loading="lazy" alt="" crossorigin="anonymous" src="' + esc(/^https:/.test(b.cover) ? b.cover : BASE + b.slug + "/" + b.cover) + '">' : ""; }
    function card(w) {
      var b = w.book, c = " bk-w" + (n++ % 6), t = "<strong>" + T(w.title) + "</strong>" + (b.author ? "<small>" + T(b.author) + "</small>" : "");
      if (!w.vols.length) return '<a class="bk-card' + c + '" href="' + (w.href || "#b/" + esc(b.slug)) + '"' + (b.description ? ' title="' + esc(b.description) + '"' : "") + ">" + cover(b) + t + "</a>";
      return '<div class="bk-card bk-set' + c + '">' + t + '<ul class="bk-vols" tabindex="-1" aria-label="' + esc(w.title) + '">' + w.vols.map(function (v) { return '<li><a href="#b/' + esc(v[1].slug) + '">' + T(v[0]) + "</a></li>"; }).join("") + "</ul></div>";
    }
    body.innerHTML = books.length ? shelves().map(function (g) { return (g.head ? '<h2 class="bk-shelf-h">' + g.head + "</h2>" : "") + '<div class="bk-shelf">' + works(g.books).map(card).join("") + "</div>"; }).join("") : '<p class="sb-empty">The library is being prepared. Books will appear here.</p>';
  }
  function bookPage(book) {
    if (RD) RD.off();
    setNav(null); cur = null; bar.hidden = true;
    crumb.innerHTML = '<a href="#">Books</a>'; side(book, null); setTitle(book.title); lead.textContent = book.author || ""; sbox.value = "";
    body.innerHTML = '<p class="sb-empty">Loading...</p>';
    meta(book).then(function (m) {
      var secs = m.sections || [];
      if (!secs.length) { body.innerHTML = '<p class="sb-empty">This book has no text yet.</p>'; return; }
      var cont = "";
      if (pos[book.slug] && /^\d+\/\d+$/.test(pos[book.slug])) { var pp = pos[book.slug].split("/"), sc = secs[+pp[0]]; if (sc) cont = '<p><a class="bk-resume" href="#h/' + esc(book.slug) + "/" + pp[0] + "-" + pp[1] + '">Continue where you stopped: ' + T(sc.name) + " &middot; text " + (+pp[1] + 1) + " &rsaquo;</a></p>"; }
      if (PLANS && book.len) cont += '<p><a class="bk-resume bk-mkplan" href="#plans/new/' + esc(book.slug) + '">Make a reading plan</a></p>';
      if (trBook() === book) { body.innerHTML = trMonths(book, secs, cont); return; }
      body.innerHTML = cont + '<ul class="bk-toc">' + secs.map(function (s, i) { return '<li><a href="#b/' + esc(book.slug) + "/" + i + '"><strong>' + T(s.name) + "</strong><small>" + s.count + " text" + (s.count > 1 ? "s" : "") + "</small></a></li>"; }).join("") + "</ul>";
    }).catch(fail);
  }
  // ---- Srila Prabhupada's lectures and conversations (the book "transcripts"). tools/link_lectures.py reads the verse from the title of each recording and makes the lists.
  var TR = "transcripts";
  function trBook() { var b = bookOf(TR); return b && b.extra ? b : null; }
  function trList() { var b = trBook(); return b ? load(TR + "/topics.json", b.xv) : Promise.reject(new Error("no lists")); }
  function recHtml(r) { return '<li><a href="#b/' + TR + "/" + r[0] + "/" + r[1] + '"><strong>' + T(r[2]) + "</strong><small>" + T([r[3], r[4]].filter(Boolean).join(" \u00b7 ")) + "</small></a></li>"; }
  function recs(a) { return '<ul class="bk-toc">' + a.map(recHtml).join("") + "</ul>"; }
  function many(n) { return n + (n === 1 ? " recording" : " recordings"); }
  // the button of a verse: the recordings that speak on it
  function addLectures(book, idx) {
    var b = trBook(), f = "v-" + book.slug + ".json"; if (!b || b.extra.indexOf(f) < 0) return;
    load(TR + "/" + f, b.xv).then(function (v) {
      if (!cur || cur.book !== book || cur.idx !== idx) return;
      [].forEach.call(body.querySelectorAll(".bk-item"), function (el) {
        var l = v.verses[idx + "-" + el.getAttribute("data-k")], cp = el.querySelector(".bk-cp"); if (!l || !cp || el.querySelector(".bk-lec")) return;
        var btn = document.createElement("button"); btn.type = "button"; btn.className = "bk-lec"; btn.setAttribute("aria-expanded", "false"); btn.textContent = "Lectures (" + l.length + ")";
        btn.setAttribute("aria-label", "Srila Prabhupada\u2019s lectures on this verse: " + l.length); cp.parentNode.insertBefore(btn, cp);
        btn.addEventListener("click", function () {
          var box = el.querySelector(".bk-lecs"); if (box) { box.remove(); btn.setAttribute("aria-expanded", "false"); return; }
          box = document.createElement("div"); box.className = "bk-lecs"; box.innerHTML = recs(l.map(function (n) { return v.list[n]; })); btn.setAttribute("aria-expanded", "true");
          el.querySelector(".bk-top").insertAdjacentElement("afterend", box);
        });
      });
    }).catch(function () {});
  }
  function trTabs(topic) { return '<div class="bk-tabs bk-trtabs"><a href="#b/' + TR + '"' + (topic ? "" : ' class="on" aria-current="page"') + '>By date</a><a href="#b/' + TR + '/t"' + (topic ? ' class="on" aria-current="page"' : "") + ">By book or topic</a></div>"; }
  function trHead(book, title) { setNav(null); cur = null; bar.hidden = true; lead.textContent = ""; sbox.value = ""; if (title) { crumbFor(book); setTitle(title); } body.innerHTML = '<p class="sb-empty">Loading...</p>'; }
  function trMonths(book, secs, cont) {
    var years = [], by = {}; secs.forEach(function (s, i) { var y = (/^\d{4}/.exec(s.name) || [""])[0]; if (!by[y]) { by[y] = []; years.push(y); } by[y].push([s, i]); });
    return trTabs(false) + cont + years.map(function (y) { return '<h2 class="bk-shelf-h">' + (y || "Other") + '</h2><ul class="bk-toc">' + by[y].map(function (x) { return '<li><a href="#b/' + TR + "/" + x[1] + '"><strong>' + T(x[0].name) + "</strong><small>" + many(x[0].count) + "</small></a></li>"; }).join("") + "</ul>"; }).join("");
  }
  function trMonth(book, idx) {   // one month: its recordings, each opens alone
    if (RD) RD.off(); trHead(book); side(book, idx);
    Promise.all([meta(book), trList()]).then(function (r) {
      var secs = r[0].sections, s = secs[idx]; if (!s) { bookPage(book); return; }
      crumbFor(book); setTitle(s.name);
      body.innerHTML = recs(r[1].list.filter(function (x) { return x[0] === idx; }));
      function to(i) { return secs[i] ? function () { location.hash = "b/" + TR + "/" + i; } : null; }
      setNav({ next: to(idx + 1), prev: to(idx - 1), nextLabel: "Next month", prevLabel: "Previous month" }); window.scrollTo(0, 0);
    }).catch(function () { sectionPage(book, idx); });
  }
  var TRNAMES = { sb: "Srimad-Bhagavatam, other lectures", cc: "Sri Caitanya-caritamrta, other lectures" };
  function trSubjects() { return trTopics(trBook(), null, true); }
  function trTopics(book, key, part) {
    var name = !key ? null : TRNAMES[key] || (bookOf(key) || {}).title;
    if (!part) { trHead(book, key ? name || " " : null); if (!key) { crumb.innerHTML = '<a href="#">Books</a>'; setTitle(book.title); } side(book, null); }
    var at = location.hash;
    return trList().then(function (t) {
      if (location.hash !== at) return;
      var n = {}; t.list.forEach(function (r) { r[6].forEach(function (g) { n[g[0]] = (n[g[0]] || 0) + 1; }); if (r[5] >= 0) n["k" + r[5]] = (n["k" + r[5]] || 0) + 1; });
      function row(k, title) { return n[k] ? '<li><a href="#b/' + TR + "/t/" + k + '"><strong>' + T(title) + "</strong><small>" + many(n[k]) + "</small></a></li>" : ""; }
      if (!key) {
        var h = ""; books.forEach(function (b) { h += row(b.slug, b.title); if (b.slug === "srimad-bhagavatam-canto-12") h += row("sb", TRNAMES.sb); if (b.slug === "caitanya-caritamrta-antya") h += row("cc", TRNAMES.cc); });
        var lists = '<h2 class="bk-shelf-h">Books</h2><ul class="bk-toc">' + h + '</ul><h2 class="bk-shelf-h">Topics</h2><ul class="bk-toc">' + t.kinds.map(function (k, i) { return row("k" + i, k); }).join("") + "</ul>";
        if (part) return lists; body.innerHTML = trTabs(true) + lists; window.scrollTo(0, 0); return;
      }
      // one book: by chapter, in the order of the verses; one kind: by year
      var kind = /^k(\d+)$/.exec(key), groups = {}, order = [];
      t.list.forEach(function (r) {
        var g = kind ? (r[5] === +kind[1] ? [key, (/\d{4}$/.exec(r[3]) || ["Undated"])[0], 0] : null) : r[6].filter(function (x) { return x[0] === key; })[0]; if (!g) return;
        if (!groups[g[1]]) { groups[g[1]] = []; order.push(g[1]); } groups[g[1]].push([g[2], r]);
      });
      tlFrom = [at, kind ? t.kinds[+kind[1]] || "" : name || ""]; if (kind) setTitle(t.kinds[+kind[1]] || ""); else order.sort(function (a, b) { return (a < 0 ? 1e6 : a) - (b < 0 ? 1e6 : b); });
      body.innerHTML = order.length ? order.map(function (o) {
        var a = groups[o].map(function (x, i) { return [x[0], i, x[1]]; }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }).map(function (x) { return x[2]; });
        return order.length === 1 ? recs(a) : '<details class="bk-trg"><summary><strong>' + T(kind ? o : o < 0 ? "Other lectures" : (t.chapters[key] || {})[o] || "") + "</strong><small>" + a.length + '</small></summary>' + recs(a) + "</details>";
      }).join("") : '<p class="sb-empty">Nothing here yet.</p>';
      window.scrollTo(0, 0);
    }).catch(part ? function () { return ""; } : fail);
  }
  // an open recording: a link to the verse it speaks on
  function addVerseLink(idx, k) {
    trList().then(function (t) {
      if (!cur || cur.book.slug !== TR || cur.idx !== idx || cur.k !== k) return;
      var r = t.list.filter(function (x) { return x[0] === idx && x[1] === k; })[0], el = body.querySelector(".bk-top"); if (!r || !el) return;
      var l = r[6].filter(function (g) { return g[1] >= 0 && bookOf(g[0]); }); if (!l.length) return;
      el.insertAdjacentHTML("afterend", '<p class="bk-trv">' + l.map(function (g) { return '<a href="#b/' + esc(g[0]) + "/" + g[1] + "/" + g[2] + '">Read the verse in ' + T(bookOf(g[0]).title) + " &rsaquo;</a>"; }).join("<br>") + "</p>");
    }).catch(function () {});
  }
  // ---- "Transcripts and letters": one entry in the library for two books, "transcripts" and "letters" (owner, 30 Dec 2026). Every recording and every letter is listed and opened by itself.
  // The lists (by date, place and subject) are in topics.json of both books: tools/link_lectures.py, letter_lists.py and place_names.py. Address: #tl/<a all, t transcripts, l letters>/<date, place, subject or find>/<which one>
  var LT = "letters", TLNAME = "Transcripts and letters", tlAll = null, tlFrom = null;   // tlFrom: the list a text was opened from
  var MON = "January February March April May June July August September October November December".split(" ");
  function ltBook() { var b = bookOf(LT); return b && (b.extra || []).indexOf("topics.json") >= 0 ? b : null; }
  function tlOn() { return !!(trBook() && ltBook()); }
  function isTl(slug) { return tlOn() && (slug === TR || slug === LT); }
  function atTl() { return /^#tl(\/|$)/.test(location.hash) && tlOn(); }
  function key(s) { return fold(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function words(s) { return " " + fold(s).replace(/krishna|krisna/g, "krsna").replace(/[^a-z0-9]+/g, " ") + " "; }
  function tlLoad() {
    if (!tlAll) {
      tlAll = Promise.all([trList(), load(LT + "/topics.json", ltBook().xv)]).then(function (r) {
        var out = { list: [], subjects: r[1].subjects, kinds: r[0].kinds };
        r.forEach(function (d, n) {
          var pl = (d.places || []).map(function (p) { return { c: p[0], t: p[1], k: key(p[0]), tk: p[1] ? key(p[1]) : "", name: [p[1], p[0]].filter(Boolean).join(", "), w: words(p.join(" ")) }; });
          d.list.forEach(function (x) {
            var m = /^(?:(\d+) )?(?:([A-Z][a-z]+) )?(\d{4})$/.exec(x[3] || ""), p = pl[x[n ? 4 : 7]] || null;
            out.list.push({ b: n ? LT : TR, s: x[0], i: x[1], t: x[2], d: x[3], y: m ? +m[3] : 0, m: m ? MON.indexOf(m[2]) + 1 : 0, n: m ? m[3] * 10000 + (MON.indexOf(m[2]) + 1) * 100 + +(m[1] || 0) : 1e9, p: p, g: n ? x[5] : null });
          });
        });
        out.list.forEach(function (x, i) { x.o = i; });
        out.list.sort(function (a, b) { return a.n - b.n || a.o - b.o; });
        return out;
      });
      tlAll.catch(function () { tlAll = null; });
    }
    return tlAll;
  }
  function tlRow(x) { return '<li><a href="#b/' + x.b + "/" + x.s + "/" + x.i + '"><strong>' + T(x.t) + "</strong><small>" + T([x.d, x.p && x.p.name].filter(Boolean).join(" \u00b7 ")) + "</small></a></li>"; }
  function tlRows(a) { return '<ul class="bk-toc">' + a.map(tlRow).join("") + "</ul>"; }
  function tlCount(a) {
    var l = a.filter(function (x) { return x.b === LT; }).length, t = a.length - l;
    return [t ? t + (t === 1 ? " transcript" : " transcripts") : "", l ? l + (l === 1 ? " letter" : " letters") : ""].filter(Boolean).join(", ");
  }
  function tlLink(h, name, a) { return '<li><a href="#tl/' + h + '"><strong>' + T(name) + "</strong><small>" + tlCount(a) + "</small></a></li>"; }
  function tlGroup(a, by) { var g = {}, order = []; a.forEach(function (x) { [].concat(by(x)).forEach(function (k) { if (!g[k]) { g[k] = []; order.push(k); } g[k].push(x); }); }); return { g: g, order: order }; }
  // a long list is folded by year; the rows of a year are made when it is opened
  function tlShow(box, a) {
    var y = tlGroup(a, function (x) { return x.y; }); if (!a.length) { box.innerHTML = '<p class="sb-empty">Nothing found.</p>'; return; }
    if (a.length <= 40 || y.order.length === 1) { box.innerHTML = tlRows(a); return; }
    box.innerHTML = y.order.map(function (k) { return '<details class="bk-trg" data-y="' + k + '"><summary><strong>' + (+k || "Date not given") + "</strong><small>" + tlCount(y.g[k]) + "</small></summary></details>"; }).join("");
    [].forEach.call(box.querySelectorAll("details"), function (d) { d.addEventListener("toggle", function () { if (d.open && !d.querySelector("ul")) d.insertAdjacentHTML("beforeend", tlRows(y.g[d.getAttribute("data-y")])); }); });
  }
  function tlTabs(f, view, which) {
    function a(h, name, on) { return '<a href="#tl/' + h + '"' + (on ? ' class="on" aria-current="page"' : "") + ">" + name + "</a>"; }
    return '<div class="bk-tabs bk-trtabs">' + (view ? a(f + "/date", "By date", view === "date") + a(f + "/place", "By place", view === "place") + a(f + "/subject", "By subject", view === "subject") : "") + "</div>" +
      '<div class="bk-tlf" role="group" aria-label="Show">' + [["a", "All"], ["t", "Transcripts"], ["l", "Letters"]].map(function (x) { return a(x[0] + "/" + which, x[1], f === x[0]); }).join("") + "</div>";
  }
  function tlPage(f, view, which) {
    if (RD) RD.off(); setNav(null); cur = null; bar.hidden = true; lead.textContent = "";
    var at = location.hash, q = view === "find" ? which : ""; if (sbox.value !== q) sbox.value = q;
    crumb.innerHTML = '<a href="#">Books</a>' + (which ? ' &rsaquo; <a href="#tl/' + f + "/" + (view === "find" ? "date" : view) + '">' + TLNAME + "</a>" : ""); setTitle(which ? " " : TLNAME); side(trBook(), null);
    body.innerHTML = '<p class="sb-empty">Loading...</p>';
    tlLoad().then(function (d) {
      if (location.hash !== at) return;
      if (view === "find") { tlFind(d, f, which); return; }
      var a = d.list.filter(function (x) { return f === "a" || x.b === (f === "l" ? LT : TR); });
      if (which) return tlOne(d, a, f, view, which);
      var h = "", g;
      if (view === "date") {
        h = [f === "l" ? null : TR, f === "t" ? null : LT].map(function (slug) {   // where the reader stopped, and a plan
          var p = slug && /^(\d+)\/(\d+)$/.exec(pos[slug] || ""), x = p && d.list.filter(function (y) { return y.b === slug && y.s === +p[1] && y.i === +p[2]; })[0], b = bookOf(slug);
          return (x ? '<p><a class="bk-resume" href="#b/' + slug + "/" + x.s + "/" + x.i + '">Continue where you stopped: ' + T(x.t) + " &rsaquo;</a></p>" : "") + (slug && f !== "a" && PLANS && b.len ? '<p><a class="bk-resume bk-mkplan" href="#plans/new/' + slug + '">Make a reading plan</a></p>' : "");
        }).join("");
        g = tlGroup(a, function (x) { return x.y; });
        h += g.order.map(function (y) {
          var m = tlGroup(g.g[y], function (x) { return x.m; });
          return +y ? '<details class="bk-trg"><summary><strong>' + y + "</strong><small>" + tlCount(g.g[y]) + '</small></summary><ul class="bk-toc">' + m.order.map(function (k) { return tlLink(f + "/date/" + y + "-" + k, (MON[k - 1] ? MON[k - 1] + " " : "") + y + (MON[k - 1] ? "" : ", month not given"), m.g[k]); }).join("") + "</ul></details>"
            : '<ul class="bk-toc">' + tlLink(f + "/date/0-0", "Date not given", g.g[y]) + "</ul>";
        }).join("");
      } else if (view === "place") {
        g = tlGroup(a, function (x) { return x.p ? x.p.c : ""; });
        h = g.order.filter(Boolean).sort().map(function (c) {
          var t = tlGroup(g.g[c], function (x) { return x.p.t; }), k = key(c);
          if (t.order.length === 1 && !t.order[0]) return '<ul class="bk-toc bk-tl1">' + tlLink(f + "/place/" + k, c, g.g[c]) + "</ul>";
          return '<details class="bk-trg"><summary><strong>' + T(c) + "</strong><small>" + tlCount(g.g[c]) + '</small></summary><ul class="bk-toc">' + (t.order.length > 1 ? tlLink(f + "/place/" + k, "All of " + c, g.g[c]) : "") +
            t.order.sort(function (x, y) { return !x - !y || (x < y ? -1 : 1); }).map(function (x) { return tlLink(f + "/place/" + k + "~" + key(x), x || "Town not given", t.g[x]); }).join("") + "</ul></details>";
        }).join("") + (g.g[""] ? '<ul class="bk-toc bk-tl1">' + tlLink(f + "/place/none", "Place not given", g.g[""]) + "</ul>" : "");
      } else {
        if (f !== "t") {
          g = tlGroup(a.filter(function (x) { return x.b === LT; }), function (x) { return x.g.length ? x.g : [-1]; });
          h += '<h2 class="bk-shelf-h">Letters</h2><ul class="bk-toc">' + d.subjects.map(function (n, i) { return [n, i]; }).sort(function (x, y) { return x[0] < y[0] ? -1 : 1; }).concat([["Other letters", -1]]).map(function (x) { return g.g[x[1]] ? tlLink("l/subject/" + (x[1] < 0 ? "other" : key(x[0])), x[0], g.g[x[1]]) : ""; }).join("") + "</ul>";
        }
        if (f !== "l") return trSubjects().then(function (t) { if (location.hash === at) { body.innerHTML = tlTabs(f, view, view) + (f === "a" ? t + h : t); tlFrom = [at, "By subject"]; window.scrollTo(0, 0); } });
      }
      body.innerHTML = tlTabs(f, view, view) + h; tlFrom = [at, TLNAME]; window.scrollTo(0, 0);
    }).catch(fail);
  }
  // one month, one place or one subject
  function tlOne(d, a, f, view, which) {
    var name = "", list = [], all = d.list, m;
    if (view === "date" && (m = /^(\d+)-(\d+)$/.exec(which))) {
      name = +m[1] ? (MON[m[2] - 1] ? MON[m[2] - 1] + " " : "") + m[1] : "Date not given"; list = a.filter(function (x) { return x.y === +m[1] && x.m === +m[2]; });
      var ms = tlGroup(a, function (x) { return x.y + "-" + x.m; }).order, at = ms.indexOf(which);
      function to(i) { return ms[i] ? function () { location.hash = "tl/" + f + "/date/" + ms[i]; } : null; }
      if (at >= 0) setNav({ next: to(at + 1), prev: to(at - 1), nextLabel: "Next month", prevLabel: "Previous month" });
    } else if (view === "place") {
      m = which.split("~"); function here(x) { return which === "none" ? !x.p : x.p && x.p.k === m[0] && (m.length < 2 || x.p.tk === m[1]); }
      list = a.filter(here); var one = all.filter(here)[0]; name = !one ? "" : which === "none" ? "Place not given" : m.length < 2 ? one.p.c : one.p.t ? one.p.name : one.p.c + ", town not given";
    } else if (view === "subject") {
      var n = d.subjects.map(key).indexOf(which); name = n < 0 ? "Other letters" : d.subjects[n];
      list = all.filter(function (x) { return x.g && (n < 0 ? !x.g.length : x.g.indexOf(n) >= 0); });
    }
    setTitle(name || TLNAME); body.innerHTML = (view === "subject" ? "" : tlTabs(f, "", view + "/" + which)) + '<div id="bk-tll"></div>'; tlShow($("bk-tll"), list);
    tlFrom = [location.hash, name]; window.scrollTo(0, 0);
  }
  // search: names, countries, towns, months and years at once. The texts themselves are not searched: they are too large to download for that
  function tlMatch(d, q) { var w = words(q).trim().split(" ").filter(Boolean); return !w.length ? [] : d.list.filter(function (x) { if (!x.w) x.w = words(x.t + " " + (x.d || "")) + (x.p ? x.p.w : ""); return w.every(function (z) { return x.w.indexOf(" " + z) >= 0; }); }); }
  function tlFind(d, f, q) {
    var hit = tlMatch(d, q), a = hit.filter(function (x) { return f === "a" || x.b === (f === "l" ? LT : TR); });
    setTitle("Search"); body.innerHTML = tlTabs(f, "", "find/" + encodeURIComponent(q)) + '<p class="sb-lead" role="status">' + (tlCount(a) || "Nothing found") + '</p><div id="bk-tll"></div>';
    if (a.length) tlShow($("bk-tll"), a);
    tlFrom = [location.hash, "Search"];
  }
  function tlSide() {   // the side menu of these pages
    var here = location.hash;
    tlLoad().then(function (d) {
      if (location.hash !== here) return;
      var g = tlGroup(d.list.filter(function (x) { return x.p; }), function (x) { return x.p.c; });
      SIDE.set({ key: "tl", label: "Places and books", on: 0, here: [here], tabs: [{ n: "Lists", h: '<ul><li><a href="#tl/a/date">By date</a></li><li><a href="#tl/a/place">By place</a></li><li><a href="#tl/a/subject">By subject</a></li></ul><h3>Places</h3><ul>' + g.order.sort().map(function (c) { return '<li><a href="#tl/a/place/' + key(c) + '">' + T(c) + "</a></li>"; }).join("") + "</ul>" }, sideBooks()] });
    }).catch(function () {});
  }
  function crumbFor(book) { if (isTl(book.slug)) { crumb.innerHTML = '<a href="#">Books</a> &rsaquo; <a href="#tl">' + TLNAME + "</a>"; return; } crumb.innerHTML = '<a href="#">Books</a> &rsaquo; <a href="#b/' + esc(book.slug) + '">' + T(book.title) + "</a>"; }
  function setHash(h) { try { history.replaceState(null, "", "#" + h); } catch (e) {} }
  // the chapter, continuously
  function sectionPage(book, idx, jump) {
    nOver = null; if (window.__bkEnd) window.__bkEnd();
    body.innerHTML = '<p class="sb-empty">Loading...</p>'; sbox.value = ""; setNav(null);
    meta(book).then(function (m) {
      var secs = m.sections || [], s = secs[idx]; if (!s) { bookPage(book); return; }
      crumbFor(book); side(book, idx); setTitle(s.name); lead.textContent = ""; bar.hidden = false;
      return Promise.all([sectionFile(book, s), imagesOf(book)]).then(function (r) {
        var rows = r[0], imgs = r[1];
        rows.forEach(function (it, i) { it.id = idx + "-" + i; });
        cur = { book: book, idx: idx, rows: rows, secName: s.name, step: false };
        var pn = '<nav class="bk-pn">' + (idx > 0 ? '<a href="#b/' + esc(book.slug) + "/" + (idx - 1) + '">&lsaquo; ' + T(secs[idx - 1].name) + "</a>" : "<span></span>") + (idx < secs.length - 1 ? '<a href="#b/' + esc(book.slug) + "/" + (idx + 1) + '">' + T(secs[idx + 1].name) + " &rsaquo;</a>" : "<span></span>") + "</nav>";
        body.className = "bk-body" + (pref.tronly ? " bk-only" : "");
        body.innerHTML = pn + rows.map(function (it, i) { return itemHtml(it, book, imgs, i); }).join("") + pn;
        applyView(); applyHl(); addLectures(book, idx); reading();
        setNav({ next: idx < secs.length - 1 ? function () { location.hash = "b/" + book.slug + "/" + (idx + 1); } : null, prev: idx > 0 ? function () { location.hash = "b/" + book.slug + "/" + (idx - 1); } : null, nextLabel: "Next chapter", prevLabel: "Previous chapter", swipe: "long" });
        savePos(book.slug, idx + "/" + (jump != null ? jump : 0));
        var el = jump != null ? document.getElementById("bki-" + idx + "-" + jump) : null;
        if (el) el.scrollIntoView(); else window.scrollTo(0, 0);
        rdTitle(true);
      });
    }).catch(fail);
  }
  // the verse view: one text, Previous / Next (buttons, floating buttons, swipe, arrow keys) across chapters; "Back to chapter" is separate
  function stepPage(book, idx, k) {
    nOver = null; if (window.__bkEnd) window.__bkEnd();
    body.innerHTML = '<p class="sb-empty">Loading...</p>'; sbox.value = "";
    meta(book).then(function (m) {
      var secs = m.sections || [], s = secs[idx]; if (!s) { bookPage(book); return; }
      return Promise.all([sectionFile(book, s), imagesOf(book)]).then(function (r) {
        var rows = r[0], imgs = r[1], n = rows.length;
        rows.forEach(function (it, i) { it.id = idx + "-" + i; });
        if (k < 0 || k > n - 1) k = k < 0 ? n - 1 : 0;
        var it = rows[k], when = isTl(book.slug) ? [/Dated: ?(.*?)(?= (?:Location|Audio file):|$)/, /Location: ?(.*?)(?= Audio file:|$)/].map(function (x) { return (x.exec(it.ref || "") || [])[1] || ""; }).filter(Boolean).join(" \u00b7 ") : "";
        cur = { book: book, idx: idx, rows: rows, secName: when || s.name, step: true, k: k };
        function toT(t) { return t ? function () { location.hash = t; } : null; }
        var nx = k < n - 1 ? "b/" + book.slug + "/" + idx + "/" + (k + 1) : (idx < secs.length - 1 ? "b/" + book.slug + "/" + (idx + 1) + "/0" : null);
        var pv = k > 0 ? "b/" + book.slug + "/" + idx + "/" + (k - 1) : (idx > 0 ? "b/" + book.slug + "/" + (idx - 1) + "/-1" : null);
        crumbFor(book); side(book, idx); setTitle(when || s.name); lead.textContent = ""; bar.hidden = true;
        var navbar = '<nav class="bk-pn bk-step"><button type="button" class="bk-sb" data-d="prev"' + (pv ? "" : " disabled") + '>&lsaquo; Previous</button><span class="bk-cnt">' + (k + 1) + " / " + n + '</span><button type="button" class="bk-sb" data-d="next"' + (nx ? "" : " disabled") + ">Next &rsaquo;</button></nav>";
        var back = isTl(book.slug) ? '<a class="bk-back" href="' + esc(tlFrom ? tlFrom[0] : "#tl") + '">&lsaquo; ' + T(tlFrom ? tlFrom[1] : TLNAME) + "</a>" : trBook() === book ? '<a class="bk-back" href="#b/' + TR + "/" + idx + '">&lsaquo; ' + T(s.name) + "</a>" : '<a class="bk-back" href="#h/' + esc(book.slug) + "/" + idx + "-" + k + '">&lsaquo; Back to chapter</a>';
        body.className = "bk-body bk-stepmode" + (pref.tronly ? " bk-only" : "");
        body.innerHTML = back + navbar + itemHtml(it, book, imgs, k) + navbar;
        applyView(); applyHl(); reading(); if (book.slug === TR) addVerseLink(idx, k); else addLectures(book, idx);
        Array.prototype.forEach.call(body.querySelectorAll(".bk-sb"), function (b) { b.addEventListener("click", function () { go(b.getAttribute("data-d")); }); });
        setNav({ next: toT(nx), prev: toT(pv), swipe: true });
        setHash("b/" + book.slug + "/" + idx + "/" + k); savePos(book.slug, idx + "/" + k);
        window.scrollTo(0, 0);
      });
    }).catch(fail);
  }
  var st = null;
  function fold(s) { s = String(s == null ? "" : s); try { s = s.normalize("NFD").replace(/[̀-ͯ]/g, ""); } catch (e) {} return s.toLowerCase(); }
  // Search: inside the open book when a book is open, otherwise the whole library. Books are read one after another and results show as they are found,
  // so a search never has to download every book first. It stops at 40 results, or when the reader types again, opens something or presses Stop.
  var sTok = 0, MAXHITS = 40;
  function openBook() { if (/^#plan\//.test(location.hash)) return planBook; var m = /^[bh]\/([^/]+)/.exec(location.hash.replace(/^#/, "")); return m ? bookOf(m[1]) : null; }
  function hitHtml(h) {
    var txt = h.r.translation || h.r.body || h.r.heading || "";
    return '<a class="bk-hit" href="#h/' + esc(h.b.slug) + "/" + h.r.s + "-" + h.r.i + '"><strong>' + T(h.b.title) + (h.r.ref ? " " + T(h.r.ref) : "") + "</strong><span>" + T(txt.length > 220 ? txt.slice(0, 220) + "…" : txt) + "</span></a>";
  }
  function search(q, everywhere) {
    var my = ++sTok;
    q = q.trim(); if (q.length < 3) { if (/^#tl\/\w\/find/.test(location.hash)) location.replace("#tl"); else route(); return; }
    var ob = !everywhere && openBook();
    if (!everywhere && atTl() || ob && isTl(ob.slug)) { var th = "#tl/" + (ob ? (ob.slug === LT ? "l" : "t") : (/^#tl\/([atl])/.exec(location.hash) || [])[1] || "a") + "/find/" + encodeURIComponent(q); if (/^#tl\/\w\/find\//.test(location.hash)) location.replace(th); else location.hash = th; return; }
    var one = everywhere ? null : openBook(), where = one ? [one] : books.filter(function (b) { return !isTl(b.slug); }), fq = fold(q), hits = 0, failed = 0, n = 0;
    setNav(null); cur = null; bar.hidden = true; body.className = "bk-body"; if (RD) RD.title("Search", one ? one.title : "The whole library");
    body.innerHTML = '<p class="sb-lead" id="bk-sstat" role="status"></p><p id="bk-sact"></p><div id="bk-shits"></div>';
    var stat = $("bk-sstat"), act = $("bk-sact"), box = $("bk-shits");
    function allBtn() { if (!one) return; act.innerHTML = '<button type="button" class="bk-sb" id="bk-sall">Search the whole library</button>'; $("bk-sall").addEventListener("click", function () { search(q, true); }); }
    function done(stopped) {
      sTok++;
      stat.textContent = hits + (hits >= MAXHITS ? "+" : "") + " found" + (one ? " in this book" : stopped ? " (stopped after " + n + " of " + where.length + " books)" : hits >= MAXHITS && n < where.length ? " (the first " + MAXHITS + "; add a word to narrow it down)" : "") + (failed ? ". " + failed + (failed === 1 ? " book" : " books") + " could not be loaded, please try again." : "");
      act.innerHTML = ""; allBtn();
    }
    function next() {
      if (my !== sTok) return;
      if (n >= where.length || hits >= MAXHITS) { done(false); return; }
      stat.textContent = one ? "Searching this book..." : hits + " found so far. Searching book " + (n + 1) + " of " + where.length + ": " + where[n].title;
      if (!one && where[n + 1]) load(where[n + 1].slug + "/search.json", where[n + 1].v).catch(function () {});   // the following book starts loading meanwhile
      var b = where[n];
      load(b.slug + "/search.json", b.v).then(function (rows) {
        if (my !== sTok) return;
        var h = "";
        for (var i = 0; i < rows.length && hits < MAXHITS; i++) { var r = rows[i]; if (fold([r.ref, r.heading, r.translit, r.translation, r.body].join(" ")).indexOf(fq) >= 0) { hits++; h += hitHtml({ b: b, r: r }); } }
        if (h) box.insertAdjacentHTML("beforeend", h);
      }, function () { failed++; }).then(function () { if (my !== sTok) return; n++; setTimeout(next, 0); });
    }
    if (!one) { act.innerHTML = '<button type="button" class="bk-sb" id="bk-sstop">Stop</button>'; $("bk-sstop").addEventListener("click", function () { done(true); }); }
    next();
    if (tlOn() && !one) tlLoad().then(function (d) {   // a name, a town or a country among the transcripts and letters
      var a = my <= sTok && $("bk-sstat") === stat ? tlMatch(d, q) : []; if (a.length) act.insertAdjacentHTML("beforebegin", '<ul class="bk-toc bk-tl1">' + tlLink("a/find/" + encodeURIComponent(q), TLNAME, a) + "</ul>");
    }).catch(function () {});
  }
  sbox.addEventListener("input", function () { clearTimeout(st); st = setTimeout(function () { search(sbox.value); }, 500); });
  // ---- reading plans (plans.js): the list and the form are made there; the portion of the day is shown here, with everything a chapter offers
  var PLANS = window.ISKCON_PLANS, onward = "", pause = "";   // onward: the plan whose next portion is read after today's is done; pause: the plan whose short part was just read
  function sizes(book) { return load(book.slug + "/plan.json", book.xv); }
  function planApi() { var h = location.hash; return { el: body, book: bookOf, books: function () { return books; }, sizes: sizes, meta: meta, rows: sectionFile, shelves: shelves, here: function () { return location.hash === h; } }; }
  function plansPage(arg) {
    side(null); setNav(null); cur = null; bar.hidden = true; crumb.innerHTML = '<a href="#">Books</a>'; setTitle("Reading plans"); lead.textContent = "";
    PLANS.page(planApi(), arg); window.scrollTo(0, 0);
  }
  function planPage(id, k) {
    nOver = null; if (window.__bkEnd) window.__bkEnd();
    planBook = null; if (RD && k === 0) RD.off(); side(null); setNav(null); cur = null; bar.hidden = true; lead.textContent = ""; crumb.innerHTML = '<a href="#">Books</a> &rsaquo; <a href="#plans">Reading plans</a>'; body.innerHTML = '<p class="sb-empty">Loading...</p>';
    var at = location.hash, api = planApi();
    PLANS.load().then(function () {
      var p = PLANS.byId(id), book = p && bookOf(p.bk[p.i]); if (location.hash !== at) return; if (!book) { location.replace("#plans"); return; }
      var between = pause === id && PLANS.begun(p) && !PLANS.doneToday(p);      // after one short part, before the next
      if (p.f || between || (PLANS.doneToday(p) && onward !== id)) {
        setTitle(book.title);
        body.innerHTML = '<div class="rp-end"><p class="rp-done" role="status">\u2713 ' + (p.f ? "You have finished this plan" : between ? p.tq.k + " of " + p.tq.n + " parts read" : "Read today") + "</p>" + (p.f || !p.nx ? "" : "<p>Next: " + T([p.nx, PLANS.sayPart(p), PLANS.sayMin(p), PLANS.sayAt(p)].filter(Boolean).join(" \u00b7 ")) + "</p>") + '<p class="rp-act">' + (p.f ? "" : '<button type="button" class="button" data-pl="on">Read on now</button>') + '<a class="rp-l" href="dashboard.html">Home</a>' + (p.pv ? '<button type="button" class="rp-l" data-pl="undo">Undo</button>' : "") + "</p></div>";
        body.querySelector(".rp-act").addEventListener("click", function (e) {
          var a = e.target.getAttribute("data-pl"); if (a) pause = ""; if (a === "on") { onward = id; planPage(id, 0); }
          if (a === "undo") { e.target.disabled = true; PLANS.undo(p, api).then(function () { onward = id; planPage(id, 0); }); }
        });
        window.scrollTo(0, 0); return;
      }
      return Promise.all([sizes(book), meta(book)]).then(function (r) {
        var q = PLANS.now(p, r[0]), x = q.parts[k] || q.parts[k = 0]; if (!x) { location.replace("#b/" + book.slug); return; }
        var s = r[1].sections[x.s];
        return Promise.all([sectionFile(book, s), imagesOf(book)]).then(function (f) {
          if (location.hash !== at) return;
          var rows = f[0], idx = x.s, n = q.parts.length, last = x.to[1] ? x.to[0] : x.to[0] - 1;
          rows.forEach(function (it, i) { it.id = idx + "-" + i; });
          cur = { book: book, idx: idx, rows: rows, secName: s.name, step: false, part: q.n > 1 ? PLANS.nth(q.k, q.j, q.n).replace("p", "P") + " \u00b7 " : "" };
          setTitle(s.name); lead.textContent = book.title + (q.n > 1 ? " \u00b7 " + PLANS.nth(q.k, q.j, q.n) : "") + (n > 1 ? " \u00b7 " + (q.n > 1 ? "chapter " : "part ") + (k + 1) + " of " + n : ""); bar.hidden = false;
          body.className = "bk-body" + (pref.tronly ? " bk-only" : "");
          var h = ""; for (var i = x.from[0]; i <= last; i++) if (rows[i]) h += itemHtml(rows[i], book, f[1], i);
          body.innerHTML = h + '<div class="rp-end">' + (k + 1 < n ? '<a class="button" href="#plan/' + id + "/" + (k + 1) + '">Continue</a>' : '<button type="button" class="button" data-pl="done">Done</button>') + "</div>";
          cut(x.from[0], 0, x.from[1]); if (x.to[1]) cut(last, x.to[1], 1e9);
          applyView(); applyHl(); addLectures(book, idx); planBook = book; reading("#plans"); sbox.placeholder = "Search this book";
          function to(j) { return q.parts[j] ? function () { location.hash = "plan/" + id + "/" + j; } : null; }
          setNav(n > 1 ? { next: to(k + 1), prev: to(k - 1), nextLabel: "Next part", prevLabel: "Previous part" } : null);
          var b = body.querySelector("[data-pl]"); if (b) b.addEventListener("click", function () { b.disabled = true; PLANS.done(p, q, api).then(function () { onward = ""; pause = id; if (k) location.replace("#plan/" + id); else planPage(id, 0); }); });
          window.scrollTo(0, 0);
        });
      });
    }).catch(fail);
  }
  // hides the paragraphs from a up to b of a long text: they belong to another day. They stay in the page, so that highlighted words keep their places.
  function cut(k, a, b) {
    var el = body.querySelector('.bk-item[data-k="' + k + '"]'); if (!el || a >= b) return;
    [].forEach.call(el.querySelectorAll(".bk-bd > p, .bk-pu > p, .bk-pu .bk-bx > p"), function (p, i) { if (i >= a && i < b) p.hidden = true; });
    if (!a) [].forEach.call(el.querySelectorAll("h3, .bk-san, .bk-tl, .bk-syn, .bk-tr, .bk-fig"), function (x) { x.hidden = true; });
  }

  function tabs(w) { $("bk-tab-plans").classList.toggle("on", w === "plans");  $("bk-tab-lib").classList.toggle("on", w === "lib"); $("bk-tab-notes").classList.toggle("on", w === "notes"); }
  function route() {
    var h = location.hash.replace(/^#/, ""), m, b; closeMenu(); sTok++; clearTimeout(st);
    sbox.placeholder = atTl() ? "Name, country, city or year" : openBook() ? "Search this book" : "Search this library (translation, heading, text number)";
    body.className = "bk-body"; applyView(); if (!/^(b|h)\//.test(h)) nOver = null;
    sbox.style.display = h === "notes" || /^plan/.test(h) && !(RD && RD.phone.matches && /^plan\//.test(h)) ? "none" : "";
    if (RD && !/^([bh]\/[^/]+\/(?!t(\/|$))|plan\/)/.test(h)) RD.off();
    if (h === "notes") { side(null); tabs("notes"); return notesPage(); }
    if (/^daily/.test(h)) { location.replace("songbook.html#namamrta"); return; }   // the daily excerpt is part of the temple program (songbook.js)
    if (!/^plan\//.test(h)) onward = pause = "";
    if (PLANS && /^plan/.test(h)) {
      tabs("plans"); if ((m = /^plan\/(\w+)(?:\/(\d+))?$/.exec(h))) return planPage(m[1], +(m[2] || 0));
      return plansPage((/^plans\/(.+)$/.exec(h) || [])[1]);
    }
    tabs("lib");
    if (tlOn()) {
      if ((m = /^tl(?:\/([atl])(?:\/(date|place|subject|find)(?:\/(.+))?)?)?$/.exec(h))) { b = m[3] || ""; try { b = decodeURIComponent(b); } catch (e) {} return tlPage(m[1] || "a", m[2] === "find" && !b ? "date" : m[2] || "date", b); }
      if ((m = /^b\/(transcripts|letters)(?:\/(\d+|t))?$/.exec(h))) {   // older addresses
        var f = m[1] === LT ? "l" : "t"; if (!m[2] || m[2] === "t") { location.replace("#tl/" + f + (m[2] ? "/subject" : "")); return; }
        meta(bookOf(m[1])).then(function (x) { var n = /^(\d{4}) (\w+)$/.exec((x.sections[+m[2]] || {}).name || ""); location.replace("#tl/" + f + "/date/" + (n ? n[1] + "-" + (MON.indexOf(n[2]) + 1) : "0-0")); }).catch(fail); return;
      }
      if ((m = /^h\/letters\/(\d+)-(\d+)$/.exec(h))) return stepPage(ltBook(), +m[1], +m[2]);
    } else if (/^tl/.test(h)) { location.replace("#"); return; }
    if (trBook()) {   // the recordings: lists by date and by topic; a recording always opens alone (a whole month at once would be very long)
      if ((m = /^b\/transcripts\/t(?:\/([\w-]+))?$/.exec(h))) return trTopics(trBook(), m[1]);
      if ((m = /^b\/transcripts\/(\d+)$/.exec(h))) return trMonth(trBook(), +m[1]);
      if ((m = /^h\/transcripts\/(\d+)-(\d+)$/.exec(h))) return stepPage(trBook(), +m[1], +m[2]);
    }
    if ((m = /^b\/([^/]+)\/(\d+)\/(-?\d+)$/.exec(h)) && (b = bookOf(m[1]))) return stepPage(b, +m[2], +m[3]);            // verse view
    if ((m = /^b\/([^/]+)\/(\d+)$/.exec(h)) && (b = bookOf(m[1]))) return sectionPage(b, +m[2]);                          // chapter, continuously
    if ((m = /^b\/([^/]+)$/.exec(h)) && (b = bookOf(m[1]))) return bookPage(b);
    if ((m = /^h\/([^/]+)\/(\d+)-(\d+)$/.exec(h)) && (b = bookOf(m[1]))) return sectionPage(b, +m[2], +m[3]);             // chapter, at that verse
    library();
  }
  window.addEventListener("hashchange", function () { if (RD) RD.finding(false); route(); });
  applyView();
  load("index.json").then(function (r) {
    var list = (r && r.books) || [];
    return D && D.addLibrary ? D.addLibrary(list, function (l) { books = l; if (!location.hash.replace("#", "") && !sbox.value) library(); }) : list;
  }).then(function (l) { books = l; route(); }).catch(function () { books = []; library(); });
})();
