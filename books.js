// MEMBER PAGE: Books. Book files come from the media site (media.iskconjuja.co.ke). Texts are shown exactly as given.
// Reading: a chapter is shown continuously; tapping a verse opens the verse view (Previous / Next, swipe); "Back to chapter" returns to the same place.
(function () {
  "use strict";
  var D = window.ISKCON_DATA, body = document.getElementById("bk-body");
  if (!body || !D || !D.READY) return;
  var books = [], pref = { size: 20, tronly: false, ngroup: "time", nhide: false, c: { san: false, tl: false, syn: true, pur: false } };
  try { var sv = JSON.parse(localStorage.getItem("bk_pref") || "{}"); if (sv.size) pref.size = sv.size; if (sv.tronly) pref.tronly = true; if (sv.ngroup) pref.ngroup = sv.ngroup; if (sv.nhide) pref.nhide = true; if (sv.c) for (var q in sv.c) pref.c[q] = !!sv.c[q]; } catch (e) {}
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
  function fail() { body.innerHTML = '<p class="sb-empty">This could not be loaded right now. Please try again later.</p>'; }

  // ---- Book files live on the media site (not in the database), so the portal stays fast.
  // One loader for everything: the future offline app can replace window.ISKCON_BOOKLOADER to read from the phone instead.
  var BASE = (window.ISKCON_MEDIA_BOOKS || "https://media.iskconjuja.co.ke/books/"), files = {}, imgc = {};
  function load(path, ver) {
    var key = path + "|" + (ver || ""); if (files[key]) return files[key];
    var p = window.ISKCON_BOOKLOADER ? Promise.resolve(window.ISKCON_BOOKLOADER(path, ver)) : fetch(BASE + path + (ver ? "?v=" + encodeURIComponent(ver) : "")).then(function (r) { if (!r.ok) throw new Error(path + " " + r.status); return r.json(); });
    files[key] = p; p.catch(function () { delete files[key]; }); return p;
  }
  function bookOf(slug) { return books.filter(function (x) { return x.slug === slug; })[0]; }
  function meta(book) { return load(book.slug + "/book.json", book.v); }
  function sectionFile(book, s) { return load(book.slug + "/" + s.file, book.v); }
  // Pictures are added later, without touching the text: books/<slug>/images.json = {"items": {"Bg. 2.13": ["pic.jpg"], "3-5": [{"f":"pic.jpg","cap":"..."}]}}, files in books/<slug>/img/. Cover: "cover" in index.json.
  function imagesOf(book) {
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
    h += '<div class="bk-top">' + (it.ref ? '<div class="bk-ref" title="Open this verse">' + T(it.ref) + " &rsaquo;</div>" : "<span></span>") + '<button type="button" class="bk-cp" aria-haspopup="true" aria-label="Copy or save this text">Copy &#9662;</button></div>';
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
      location.hash = "b/" + cur.book.slug + "/" + cur.idx + "/" + item.getAttribute("data-k");   // open the verse view
    }
  });

  // ---- floating buttons, swipe and keys (verse view: both ways; chapter view: next chapter)
  var nav = null, fl = document.createElement("div");
  fl.id = "bk-float"; fl.hidden = true;
  fl.innerHTML = '<button type="button" id="bk-fprev" aria-label="Previous">&lsaquo;</button><button type="button" id="bk-fnext" aria-label="Next">Next &rsaquo;</button>';
  document.body.appendChild(fl);
  function setNav(n) { nav = n; fl.hidden = !n; if (n) { $("bk-fprev").hidden = !n.prev; $("bk-fnext").hidden = !n.next; $("bk-fnext").innerHTML = (n.nextLabel || "Next") + " &rsaquo;"; } if (window.__bkNotesSync) window.__bkNotesSync(); }
  function go(dir) { if (nav && nav[dir]) nav[dir](); }
  $("bk-fprev").addEventListener("click", function () { go("prev"); });
  $("bk-fnext").addEventListener("click", function () { go("next"); });
  var t0 = null;
  document.addEventListener("touchstart", function (e) { var t = e.touches[0]; t0 = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, at: Date.now() } : null; }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (!t0 || !nav || !nav.swipe) return;
    var t = e.changedTouches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y, dt = Date.now() - t0.at; t0 = null;
    if (dt > 800 || Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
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
      ".ft{margin-top:14px;border-top:1px solid #000;padding-top:6px;font-size:8.5pt;text-align:center}*{-webkit-print-color-adjust:economy;print-color-adjust:economy}";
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
      x.font = "400 17px " + FS; x.fillText("ISKCON Juja · " + HD1 + ", Founder-Acharya" + (N > 1 ? "  ·  " + (pi + 1) + "/" + N : ""), PW / 2, footTop + 44);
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
  document.addEventListener("click", function (e) { if (!e.target.closest("#bk-menu, .bk-cp, #bk-copych")) closeMenu(); });
  function openMenu(btn, kind, k) {
    var it = kind === "item" ? cur.rows[k] : null, acts = [];
    if (kind === "item") acts = [["Copy this verse", function () { clip(textOf(it, "verse")); }], ["Copy the translation only", function () { clip(textOf(it, "tr")); }], ["Copy everything (with purport)", function () { clip(textOf(it, "all")); }], ["Make a picture…", function () { openPic(k); }], ["Save as PDF", function () { printDoc(src(), printItemHtml(it, false)); }]];
    else acts = [["Copy the whole chapter as text", function () { clip(chapterText()); }], ["Save the whole chapter as PDF", function () { printDoc(src(), cur.rows.map(function (r) { return printItemHtml(r, false); }).join("")); }]];
    menu.innerHTML = acts.map(function (a, i) { return '<button type="button" data-i="' + i + '">' + a[0] + "</button>"; }).join("");
    Array.prototype.forEach.call(menu.querySelectorAll("button"), function (b) { b.addEventListener("click", function () { closeMenu(); acts[+b.getAttribute("data-i")][1](); }); });
    var r = btn.getBoundingClientRect(); menu.hidden = false;
    var left = Math.min(Math.max(8, r.right - menu.offsetWidth), window.innerWidth - menu.offsetWidth - 8);
    menu.style.left = left + "px"; menu.style.top = Math.min(r.bottom + 4, window.innerHeight - menu.offsetHeight - 8) + "px";
  }
  $("bk-copych").addEventListener("click", function (e) { if (!cur) return; e.stopPropagation(); openMenu(e.currentTarget, "chapter"); });


  // ================= NOTES =================
  // Each member's own notes, private (table book_notes, only the writer can read them). Until the one-time SQL has been run, notes are kept on this device and move to the account by themselves later.
  var sb = D.client, LK = "bk_notes_local", notes = [], cloud = null, nOpen = false, nOver = null, nLoaded = null;
  function localNotes() { try { return JSON.parse(localStorage.getItem(LK) || "[]") || []; } catch (e) { return []; } }
  function putLocal(a) { try { localStorage.setItem(LK, JSON.stringify(a)); } catch (e) {} }
  function nCols(n) { return { book_slug: n.book_slug, book_title: n.book_title, section_idx: n.section_idx, section_name: n.section_name, item_idx: n.item_idx, ref: n.ref, snip: n.snip, quote: n.quote, note: n.note }; }
  function nLoad(force) {
    if (nLoaded && !force) return nLoaded;
    nLoaded = (sb ? sb.from("book_notes").select("*").order("created_at", { ascending: false }).limit(2000) : Promise.reject(new Error("off"))).then(function (r) {
      if (r.error) throw r.error; cloud = true; var pend = localNotes();
      if (pend.length) { return sb.from("book_notes").insert(pend.map(nCols)).then(function (q) { if (!q.error) { putLocal([]); return sb.from("book_notes").select("*").order("created_at", { ascending: false }).limit(2000); } return r; }); }
      return r;
    }).then(function (r) { notes = (r && r.data) || []; return notes; }, function () { cloud = false; notes = localNotes().sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; }); return notes; });
    return nLoaded;
  }
  function nAdd(n) {
    return nLoad().then(function () {
      if (cloud) return sb.from("book_notes").insert(nCols(n)).select().single().then(function (r) { if (r.error) throw r.error; notes.unshift(r.data); }, function () { cloud = false; return addLocal(); });
      return addLocal();
      function addLocal() { n.id = "l-" + Date.now() + "-" + Math.floor(Math.random() * 1e6); n.created_at = new Date().toISOString(); n.updated_at = n.created_at; var a = localNotes(); a.push(n); putLocal(a); notes.unshift(n); }
    });
  }
  function nUpdate(id, text) {
    var n = notes.filter(function (x) { return x.id === id; })[0]; if (!n) return Promise.resolve();
    n.note = text; n.updated_at = new Date().toISOString();
    if (String(id).indexOf("l-") === 0) { var a = localNotes(); a.forEach(function (x) { if (x.id === id) { x.note = text; x.updated_at = n.updated_at; } }); putLocal(a); return Promise.resolve(); }
    return sb.from("book_notes").update({ note: text, updated_at: n.updated_at }).eq("id", id).then(function () {});
  }
  function nDelete(id) {
    notes = notes.filter(function (x) { return x.id !== id; });
    if (String(id).indexOf("l-") === 0) { putLocal(localNotes().filter(function (x) { return x.id !== id; })); return Promise.resolve(); }
    return sb.from("book_notes").delete().eq("id", id).then(function () {});
  }
  function fmtDate(iso) { try { return new Date(iso).toLocaleString([], { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } }
  function noteCard(n, compact) {
    var link = "#h/" + esc(n.book_slug) + "/" + n.section_idx + "-" + n.item_idx;
    return '<div class="bk-note" data-id="' + esc(n.id) + '"><div class="bk-note-h"><a href="' + link + '">' + (compact ? "" : T(n.book_title || n.book_slug) + " · " + T(n.section_name || "") + " · ") + T(n.ref || ("text " + (n.item_idx + 1))) + " &rsaquo;</a><time>" + esc(fmtDate(n.created_at)) + "</time></div>" +
      (n.quote ? '<blockquote class="bk-nq">' + T(n.quote) + "</blockquote>" : (n.snip && !compact ? '<div class="bk-nsnip">' + T(n.snip) + "</div>" : "")) +
      '<div class="bk-nt">' + T(n.note) + '</div><div class="bk-na"><button type="button" data-act="edit">Edit</button><button type="button" data-act="del">Delete</button></div></div>';
  }
  function afterChange() { if (body.classList.contains("bk-notesview")) notesPage(); else refreshNotesUI(); }
  function noteAction(e) {
    var b = e.target.closest("[data-act]"); if (!b) return; var card = b.closest(".bk-note"), id = card.getAttribute("data-id"), act = b.getAttribute("data-act"), n = notes.filter(function (x) { return x.id === id; })[0]; if (!n) return;
    if (act === "edit") { card.querySelector(".bk-nt").outerHTML = '<textarea class="bk-nedit" rows="4"></textarea>'; var ta = card.querySelector(".bk-nedit"); ta.value = n.note; card.querySelector(".bk-na").innerHTML = '<button type="button" data-act="save">Save</button><button type="button" data-act="cancel">Cancel</button>'; ta.focus(); }
    else if (act === "cancel") { afterChange(); }
    else if (act === "save") { var v = card.querySelector(".bk-nedit").value.trim(); if (!v) return; nUpdate(id, v).then(function () { toast("Note saved"); afterChange(); }); }
    else if (act === "del") { if (window.confirm("Delete this note?")) nDelete(id).then(function () { toast("Note deleted"); afterChange(); }); }
  }
  // the panel (a side panel on a wide screen, a button and a short sheet on phones)
  var pn = document.createElement("aside"); pn.id = "bk-notes"; pn.hidden = true; pn.setAttribute("aria-label", "Notes");
  pn.innerHTML = '<div class="bk-nh"><strong>Notes</strong><a href="#notes" class="bk-nall">All my notes</a><button type="button" id="bk-nx" aria-label="Close notes">&times;</button></div><div class="bk-nabout" id="bk-nabout"></div><textarea id="bk-ntext" rows="4" placeholder="Write a note about this text…"></textarea><div class="bk-nrow"><button type="button" id="bk-nsave">Save note</button><span id="bk-nst"></span></div><div class="bk-nlist" id="bk-nlist"></div>';
  document.body.appendChild(pn);
  var nb = document.createElement("button"); nb.id = "bk-nbtn"; nb.type = "button"; nb.hidden = true; nb.innerHTML = "&#9998; Note"; nb.setAttribute("aria-label", "Take a note"); document.body.appendChild(nb);
  pn.addEventListener("click", noteAction); $("bk-nlist").addEventListener("click", noteAction);
  function docked() { return window.innerWidth >= 1280; }
  function targetK() {
    if (nOver != null && cur && nOver < cur.rows.length) return nOver;
    if (!cur) return 0; if (cur.step) return cur.k;
    var arts = body.querySelectorAll(".bk-item"), top = 130;
    for (var i = 0; i < arts.length; i++) { if (arts[i].getBoundingClientRect().bottom > top) return +arts[i].getAttribute("data-k"); }
    return Math.max(0, arts.length - 1);
  }
  function aboutText() { if (!cur) return ""; var it = cur.rows[targetK()] || {}; return (it.ref || ("Text " + (targetK() + 1))) + " · " + cur.secName; }
  function refreshNotesUI() {
    if (!cur) { syncNotes(); return; }
    $("bk-nabout").innerHTML = "About: <strong>" + T(aboutText()) + "</strong>" + (nOver != null && !cur.step ? ' <a href="#" id="bk-nfollow">follow my reading</a>' : "");
    var f = $("bk-nfollow"); if (f) f.onclick = function (e) { e.preventDefault(); nOver = null; refreshNotesUI(); };
    nLoad().then(function () {
      if (!cur) return;
      var mine = notes.filter(function (n) { return n.book_slug === cur.book.slug && n.section_idx === cur.idx; });
      $("bk-nlist").innerHTML = mine.length ? '<div class="bk-nlh">Notes in this chapter (' + mine.length + ")</div>" + mine.map(function (n) { return noteCard(n, true); }).join("") : "";
      $("bk-nst").textContent = cloud === false ? "Saved on this device only for now" : "";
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
  $("bk-nx").addEventListener("click", function () { if (docked()) { pref.nhide = true; save(); } nOpen = false; syncNotes(); });
  var scT = 0; window.addEventListener("scroll", function () { if (scT || !cur || cur.step || pn.hidden || nOver != null) return; scT = setTimeout(function () { scT = 0; $("bk-nabout").innerHTML = "About: <strong>" + T(aboutText()) + "</strong>"; }, 250); }, { passive: true });
  function noteFor(k) { nOver = k; if (docked()) { pref.nhide = false; save(); } nOpen = true; syncNotes(); setTimeout(function () { var t = $("bk-ntext"); if (t) t.focus(); }, 60); }
  $("bk-nsave").addEventListener("click", function () {
    var txt = $("bk-ntext").value.trim(); if (!txt || !cur) { $("bk-ntext").focus(); return; }
    var k = targetK(), it = cur.rows[k] || {}, q = "";
    if (Date.now() - lastSel.at < 180000 && lastSel.t) { var flat = lastSel.t.replace(/\s+/g, " "); var all = [it.sanskrit, it.translit, it.synonyms, it.translation, it.purport, it.body].join(" ").replace(/\s+/g, " "); if (flat.length > 8 && all.indexOf(flat.slice(0, 30)) >= 0) q = flat.slice(0, 500); }
    var sn = String(it.translation || it.body || it.purport || "").replace(/\s+/g, " "); sn = sn.length > 160 ? sn.slice(0, 160) + "…" : sn;
    $("bk-nsave").disabled = true;
    nAdd({ book_slug: cur.book.slug, book_title: cur.book.title, section_idx: cur.idx, section_name: cur.secName, item_idx: k, ref: it.ref || "", snip: sn, quote: q, note: txt }).then(function () { $("bk-ntext").value = ""; lastSel = { t: "", at: 0 }; nOver = null; toast(cloud === false ? "Note saved on this device" : "Note saved"); $("bk-nsave").disabled = false; refreshNotesUI(); }, function () { $("bk-nsave").disabled = false; toast("Could not save the note"); });
  });
  // the notes tab
  function notesPage() {
    setNav(null); cur = null; bar.hidden = true; nOver = null; syncNotes();
    crumb.innerHTML = ""; setTitle("My notes"); lead.textContent = "Your own notes, private to you. Each one links back to the text it was written on."; sbox.value = "";
    body.className = "bk-body bk-notesview"; applyView();
    nLoad(true).then(function () {
      var q = ($("bk-nq") && $("bk-nq").value) || "", g = pref.ngroup;
      function draw() {
        var qq = fold($("bk-nq").value), list = notes.filter(function (n) { return !qq || fold([n.note, n.quote, n.snip, n.ref, n.book_title, n.section_name].join(" ")).indexOf(qq) >= 0; }), h = "";
        if (!list.length) h = '<p class="sb-empty">' + (notes.length ? "No notes match." : "No notes yet. Open any book, and use the Note button (or Copy ▾ → Add a note about this text).") + "</p>";
        else if (g === "book") { var by = {}, order = []; list.forEach(function (n) { var key = n.book_slug; if (!by[key]) { by[key] = []; order.push(key); } by[key].push(n); }); h = order.map(function (k) { return '<h3 class="bk-ng">' + T(by[k][0].book_title || k) + " <small>(" + by[k].length + ")</small></h3>" + by[k].map(function (n) { return noteCard(n, false); }).join(""); }).join(""); }
        else h = list.map(function (n) { return noteCard(n, false); }).join("");
        $("bk-nlist2").innerHTML = h;
      }
      body.innerHTML = '<div class="bk-nctl"><label>Show <select id="bk-ng"><option value="time">Newest first</option><option value="book">Grouped by book</option></select></label><input id="bk-nq" type="search" placeholder="Search my notes" aria-label="Search my notes"><button type="button" id="bk-ncopy">Copy all</button></div>' + (cloud === false ? '<p class="bk-nwarn">Your notes are kept on this device only until the notes set-up is finished on the server.</p>' : "") + '<div id="bk-nlist2"></div>';
      $("bk-ng").value = g; $("bk-ng").onchange = function () { g = pref.ngroup = this.value; save(); draw(); };
      $("bk-nq").oninput = draw;
      $("bk-ncopy").onclick = function () { clip(notes.map(function (n) { return (n.book_title || "") + " · " + (n.section_name || "") + " · " + (n.ref || "") + "\n" + (n.quote ? "“" + n.quote + "”\n" : "") + n.note + "\n(" + fmtDate(n.created_at) + ")"; }).join("\n\n")); };
      $("bk-nlist2").addEventListener("click", noteAction);
      draw();
    });
  }
  // keep the "fold" helper available above (defined later for the search)

  function library() {
    setNav(null); cur = null; bar.hidden = true;
    crumb.innerHTML = ""; setTitle("Books"); lead.textContent = "Read the books of Srila Prabhupada and the acaryas here, as they were given."; sbox.value = "";
    body.innerHTML = books.length ? '<div class="bk-shelf">' + books.map(function (b) { return '<a class="bk-card" href="#b/' + esc(b.slug) + '">' + (b.cover ? '<img class="bk-cover" loading="lazy" alt="" src="' + esc(BASE + b.slug + "/" + b.cover) + '">' : "") + "<strong>" + T(b.title) + "</strong>" + (b.author ? "<small>" + T(b.author) + "</small>" : "") + (b.description ? "<span>" + T(b.description) + "</span>" : "") + "</a>"; }).join("") + "</div>" : '<p class="sb-empty">The library is being prepared. Books will appear here.</p>';
  }
  function bookPage(book) {
    setNav(null); cur = null; bar.hidden = true;
    crumb.innerHTML = '<a href="#">Books</a>'; setTitle(book.title); lead.textContent = book.author || ""; sbox.value = "";
    body.innerHTML = '<p class="sb-empty">Loading...</p>';
    meta(book).then(function (m) {
      var secs = m.sections || [];
      if (!secs.length) { body.innerHTML = '<p class="sb-empty">This book has no text yet.</p>'; return; }
      var cont = "";
      if (pos[book.slug] && /^\d+\/\d+$/.test(pos[book.slug])) { var pp = pos[book.slug].split("/"), sc = secs[+pp[0]]; if (sc) cont = '<p><a class="bk-resume" href="#h/' + esc(book.slug) + "/" + pp[0] + "-" + pp[1] + '">Continue where you stopped: ' + T(sc.name) + " &middot; text " + (+pp[1] + 1) + " &rsaquo;</a></p>"; }
      body.innerHTML = cont + '<ul class="bk-toc">' + secs.map(function (s, i) { return '<li><a href="#b/' + esc(book.slug) + "/" + i + '"><strong>' + T(s.name) + "</strong><small>" + s.count + " text" + (s.count > 1 ? "s" : "") + "</small></a></li>"; }).join("") + "</ul>";
    }).catch(fail);
  }
  function crumbFor(book) { crumb.innerHTML = '<a href="#">Books</a> &rsaquo; <a href="#b/' + esc(book.slug) + '">' + T(book.title) + "</a>"; }
  function setHash(h) { try { history.replaceState(null, "", "#" + h); } catch (e) {} }
  // the chapter, continuously
  function sectionPage(book, idx, jump) {
    nOver = null;
    body.innerHTML = '<p class="sb-empty">Loading...</p>'; sbox.value = ""; setNav(null);
    meta(book).then(function (m) {
      var secs = m.sections || [], s = secs[idx]; if (!s) { bookPage(book); return; }
      crumbFor(book); setTitle(s.name); lead.textContent = ""; bar.hidden = false;
      return Promise.all([sectionFile(book, s), imagesOf(book)]).then(function (r) {
        var rows = r[0], imgs = r[1];
        rows.forEach(function (it, i) { it.id = idx + "-" + i; });
        cur = { book: book, idx: idx, rows: rows, secName: s.name, step: false };
        var pn = '<nav class="bk-pn">' + (idx > 0 ? '<a href="#b/' + esc(book.slug) + "/" + (idx - 1) + '">&lsaquo; ' + T(secs[idx - 1].name) + "</a>" : "<span></span>") + (idx < secs.length - 1 ? '<a href="#b/' + esc(book.slug) + "/" + (idx + 1) + '">' + T(secs[idx + 1].name) + " &rsaquo;</a>" : "<span></span>") + "</nav>";
        body.className = "bk-body" + (pref.tronly ? " bk-only" : "");
        body.innerHTML = pn + rows.map(function (it, i) { return itemHtml(it, book, imgs, i); }).join("") + pn;
        applyView();
        setNav({ next: idx < secs.length - 1 ? function () { location.hash = "b/" + book.slug + "/" + (idx + 1); } : null, nextLabel: "Next chapter" });
        savePos(book.slug, idx + "/" + (jump != null ? jump : 0));
        var el = jump != null ? document.getElementById("bki-" + idx + "-" + jump) : null;
        if (el) el.scrollIntoView(); else window.scrollTo(0, 0);
      });
    }).catch(fail);
  }
  // the verse view: one text, Previous / Next (buttons, floating buttons, swipe, arrow keys) across chapters; "Back to chapter" is separate
  function stepPage(book, idx, k) {
    nOver = null;
    body.innerHTML = '<p class="sb-empty">Loading...</p>'; sbox.value = "";
    meta(book).then(function (m) {
      var secs = m.sections || [], s = secs[idx]; if (!s) { bookPage(book); return; }
      return Promise.all([sectionFile(book, s), imagesOf(book)]).then(function (r) {
        var rows = r[0], imgs = r[1], n = rows.length;
        rows.forEach(function (it, i) { it.id = idx + "-" + i; });
        if (k < 0 || k > n - 1) k = k < 0 ? n - 1 : 0;
        cur = { book: book, idx: idx, rows: rows, secName: s.name, step: true, k: k };
        var it = rows[k];
        function toT(t) { return t ? function () { location.hash = t; } : null; }
        var nx = k < n - 1 ? "b/" + book.slug + "/" + idx + "/" + (k + 1) : (idx < secs.length - 1 ? "b/" + book.slug + "/" + (idx + 1) + "/0" : null);
        var pv = k > 0 ? "b/" + book.slug + "/" + idx + "/" + (k - 1) : (idx > 0 ? "b/" + book.slug + "/" + (idx - 1) + "/-1" : null);
        crumbFor(book); setTitle(s.name); lead.textContent = ""; bar.hidden = true;
        var navbar = '<nav class="bk-pn bk-step"><button type="button" class="bk-sb" data-d="prev"' + (pv ? "" : " disabled") + '>&lsaquo; Previous</button><span class="bk-cnt">' + (k + 1) + " / " + n + '</span><button type="button" class="bk-sb" data-d="next"' + (nx ? "" : " disabled") + ">Next &rsaquo;</button></nav>";
        var back = '<a class="bk-back" href="#h/' + esc(book.slug) + "/" + idx + "-" + k + '">&lsaquo; Back to chapter</a>';
        body.className = "bk-body bk-stepmode" + (pref.tronly ? " bk-only" : "");
        body.innerHTML = back + navbar + itemHtml(it, book, imgs, k) + navbar;
        applyView();
        Array.prototype.forEach.call(body.querySelectorAll(".bk-sb"), function (b) { b.addEventListener("click", function () { go(b.getAttribute("data-d")); }); });
        setNav({ next: toT(nx), prev: toT(pv), swipe: true });
        setHash("b/" + book.slug + "/" + idx + "/" + k); savePos(book.slug, idx + "/" + k);
        window.scrollTo(0, 0);
      });
    }).catch(fail);
  }
  var st = null;
  function fold(s) { s = String(s == null ? "" : s); try { s = s.normalize("NFD").replace(/[̀-ͯ]/g, ""); } catch (e) {} return s.toLowerCase(); }
  function search(q) {
    q = q.trim(); if (q.length < 3) { route(); return; }
    setNav(null); cur = null; bar.hidden = true;
    var fq = fold(q);
    body.innerHTML = '<p class="sb-empty">Searching...</p>';
    Promise.all(books.map(function (b) { return load(b.slug + "/search.json", b.v).then(function (rows) { return { b: b, rows: rows }; }, function () { return { b: b, rows: [] }; }); })).then(function (all) {
      var hits = [];
      all.forEach(function (x) { x.rows.forEach(function (r) { if (hits.length < 40 && fold([r.ref, r.heading, r.translit, r.translation, r.body].join(" ")).indexOf(fq) >= 0) hits.push({ b: x.b, r: r }); }); });
      body.innerHTML = '<p class="sb-lead">' + hits.length + (hits.length === 40 ? "+" : "") + " found</p>" + hits.map(function (h) {
        var txt = h.r.translation || h.r.body || h.r.heading || "";
        return '<a class="bk-hit" href="#h/' + esc(h.b.slug) + "/" + h.r.s + "-" + h.r.i + '"><strong>' + T(h.b.title) + (h.r.ref ? " " + T(h.r.ref) : "") + "</strong><span>" + T(txt.length > 220 ? txt.slice(0, 220) + "…" : txt) + "</span></a>";
      }).join("");
    });
  }
  sbox.addEventListener("input", function () { clearTimeout(st); st = setTimeout(function () { search(sbox.value); }, 350); });
  function tabs(w) { $("bk-tab-lib").classList.toggle("on", w === "lib"); $("bk-tab-notes").classList.toggle("on", w === "notes"); }
  function route() {
    var h = location.hash.replace(/^#/, ""), m, b; closeMenu();
    body.className = "bk-body"; applyView(); if (!/^(b|h)\//.test(h)) nOver = null;
    sbox.style.display = h === "notes" ? "none" : "";
    if (h === "notes") { tabs("notes"); return notesPage(); }
    tabs("lib");
    if ((m = /^b\/([^/]+)\/(\d+)\/(-?\d+)$/.exec(h)) && (b = bookOf(m[1]))) return stepPage(b, +m[2], +m[3]);            // verse view
    if ((m = /^b\/([^/]+)\/(\d+)$/.exec(h)) && (b = bookOf(m[1]))) return sectionPage(b, +m[2]);                          // chapter, continuously
    if ((m = /^b\/([^/]+)$/.exec(h)) && (b = bookOf(m[1]))) return bookPage(b);
    if ((m = /^h\/([^/]+)\/(\d+)-(\d+)$/.exec(h)) && (b = bookOf(m[1]))) return sectionPage(b, +m[2], +m[3]);             // chapter, at that verse
    library();
  }
  window.addEventListener("hashchange", route);
  applyView();
  load("index.json").then(function (r) { books = (r && r.books) || []; route(); }).catch(function () { books = []; library(); });
})();
