// MEMBER PAGE: Books. Book files come from the media site (media.iskconjuja.co.ke). Texts are shown exactly as given.
// Reading: a chapter is shown continuously; tapping a verse opens the verse view (Previous / Next, swipe); "Back to chapter" returns to the same place.
(function () {
  "use strict";
  var D = window.ISKCON_DATA, body = document.getElementById("bk-body");
  if (!body || !D || !D.READY) return;
  var books = [], pref = { size: 20, tronly: false, c: { san: false, tl: false, syn: true, pur: false } };
  try { var sv = JSON.parse(localStorage.getItem("bk_pref") || "{}"); if (sv.size) pref.size = sv.size; if (sv.tronly) pref.tronly = true; if (sv.c) for (var q in sv.c) pref.c[q] = !!sv.c[q]; } catch (e) {}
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
  function setNav(n) { nav = n; fl.hidden = !n; if (n) { $("bk-fprev").hidden = !n.prev; $("bk-fnext").hidden = !n.next; $("bk-fnext").innerHTML = (n.nextLabel || "Next") + " &rsaquo;"; } }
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
  // picture of one verse (white page, black and deep-red text): Prabhupada's likeness at the top, larger than anything else
  function saveImage(it) {
    var W = 1080, M = 70, c = document.createElement("canvas"), x = c.getContext("2d"), pic = new Image();
    pic.onload = pic.onerror = function () {
      var FS = "'Times New Roman',Times,'Nirmala UI','Noto Serif Devanagari',serif", blocks = [];
      function wrap(txt, font, width) { x.font = font; var lines = []; String(txt).split("\n").forEach(function (par) { var words = par.split(/\s+/), l = ""; words.forEach(function (w) { var t = l ? l + " " + w : w; if (x.measureText(t).width > width && l) { lines.push(l); l = w; } else l = t; }); lines.push(l); }); return lines; }
      function add(txt, size, weight, style, color, gap, align) { if (!txt) return; var font = style + " " + weight + " " + size + "px " + FS; blocks.push({ lines: wrap(txt, font, W - 2 * M), font: font, size: size, color: color, gap: gap, align: align || "center", lh: size * 1.45 }); }
      x.font = "20px serif";
      add(HD1, 34, "700", "", "#000", 6); add(HD2, 20, "400", "", "#000", 26);
      add(cur.book.title, 24, "400", "italic", "#000", 18);
      add(it.heading, 28, "700", "", "#000", 10); add(it.ref, 24, "700", "", "#7a4a00", 14);
      if (!pref.c.san) add(it.sanskrit, 40, "700", "", "#7a1030", 12); if (!pref.c.tl) add(it.translit, 28, "400", "italic", "#4a3a1e", 18);
      add(it.translation || it.body, 30, "700", "", "#000", 22, it.translation ? "left" : "left");
      var picH = pic.naturalWidth ? 300 : 0, picW = pic.naturalWidth ? Math.round(300 * pic.naturalWidth / pic.naturalHeight) : 0;
      var H = M + picH + (picH ? 24 : 0); blocks.forEach(function (b) { H += b.lines.length * b.lh + b.gap; }); H += 30 + 2 * 26 + M;
      c.width = W; c.height = H; x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.textBaseline = "top";
      var y = M; if (picH) { x.drawImage(pic, (W - picW) / 2, y, picW, picH); y += picH + 24; }
      blocks.forEach(function (b) { x.font = b.font; x.fillStyle = b.color; x.textAlign = b.align; b.lines.forEach(function (l) { x.fillText(l, b.align === "center" ? W / 2 : M, y); y += b.lh; }); y += b.gap; });
      x.strokeStyle = "#000"; x.lineWidth = 1; x.beginPath(); x.moveTo(M, y + 6); x.lineTo(W - M, y + 6); x.stroke(); y += 18;
      x.textAlign = "center"; x.fillStyle = "#000"; x.font = "italic 400 19px " + FS; x.fillText(MM, W / 2, y); y += 26; x.font = "400 17px " + FS; x.fillText("ISKCON Juja · " + HD1 + ", Founder-Acharya", W / 2, y);
      c.toBlob(function (bl) { if (!bl) { toast("Could not make the picture"); return; } var a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = ((it.ref || cur.secName || "verse").replace(/[^\w.\-]+/g, "_")) + ".png"; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast("Picture saved"); }, "image/png");
    };
    pic.src = "images/prabhupada-sitting.webp";
  }
  var menu = document.createElement("div"); menu.id = "bk-menu"; menu.hidden = true; document.body.appendChild(menu);
  function closeMenu() { menu.hidden = true; }
  document.addEventListener("click", function (e) { if (!e.target.closest("#bk-menu, .bk-cp, #bk-copych")) closeMenu(); });
  function openMenu(btn, kind, k) {
    var it = kind === "item" ? cur.rows[k] : null, acts = [];
    if (kind === "item") acts = [["Copy this verse", function () { clip(textOf(it, "verse")); }], ["Copy the translation only", function () { clip(textOf(it, "tr")); }], ["Copy everything (with purport)", function () { clip(textOf(it, "all")); }], ["Save as picture", function () { saveImage(it); }], ["Save as PDF", function () { printDoc(src(), printItemHtml(it, false)); }]];
    else acts = [["Copy the whole chapter as text", function () { clip(chapterText()); }], ["Save the whole chapter as PDF", function () { printDoc(src(), cur.rows.map(function (r) { return printItemHtml(r, false); }).join("")); }]];
    menu.innerHTML = acts.map(function (a, i) { return '<button type="button" data-i="' + i + '">' + a[0] + "</button>"; }).join("");
    Array.prototype.forEach.call(menu.querySelectorAll("button"), function (b) { b.addEventListener("click", function () { closeMenu(); acts[+b.getAttribute("data-i")][1](); }); });
    var r = btn.getBoundingClientRect(); menu.hidden = false;
    var left = Math.min(Math.max(8, r.right - menu.offsetWidth), window.innerWidth - menu.offsetWidth - 8);
    menu.style.left = left + "px"; menu.style.top = Math.min(r.bottom + 4, window.innerHeight - menu.offsetHeight - 8) + "px";
  }
  $("bk-copych").addEventListener("click", function (e) { if (!cur) return; e.stopPropagation(); openMenu(e.currentTarget, "chapter"); });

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
  function route() {
    var h = location.hash.replace(/^#/, ""), m, b; closeMenu();
    body.className = "bk-body"; applyView();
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
