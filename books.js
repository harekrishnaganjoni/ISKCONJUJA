// MEMBER PAGE: Books. Book files come from the media site (media.iskconjuja.co.ke). Texts are shown exactly as given.
(function () {
  "use strict";
  var D = window.ISKCON_DATA, body = document.getElementById("bk-body");
  if (!body || !D || !D.READY) return;
  var books = [], pref = { spell: "dia", size: 20, san: true, tl: true, syn: false, pur: true, img: true, tronly: false, mode: "cont" };
  try { var sv = JSON.parse(localStorage.getItem("bk_pref") || "{}"); for (var k in sv) pref[k] = sv[k]; } catch (e) {}
  function save() { try { localStorage.setItem("bk_pref", JSON.stringify(pref)); } catch (e) {} }
  var pos = {};
  try { pos = JSON.parse(localStorage.getItem("bk_pos") || "{}") || {}; } catch (e) {}
  function savePos(slug, s) { pos[slug] = s; try { localStorage.setItem("bk_pos", JSON.stringify(pos)); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function T(s) { s = String(s == null ? "" : s); return esc(pref.spell === "plain" && window.PLAIN ? window.PLAIN(s) : s); }
  function P(s) { return T(s).replace(/\n\s*\n/g, "</p><p>").replace(/\n/g, "<br>"); }
  var crumb = document.getElementById("bk-crumb"), h1 = document.getElementById("bk-h1"), lead = document.getElementById("bk-lead"), sbox = document.getElementById("bk-search");
  function $(id) { return document.getElementById(id); }
  $("bk-spell").value = pref.spell; $("bk-mode").value = pref.mode;
  ["san", "tl", "syn", "pur", "img", "tronly"].forEach(function (n) { $("bk-" + n).checked = !!pref[n]; });
  body.style.setProperty("--bk", pref.size + "px");
  function opt(id, fn) { $(id).addEventListener("change", function (e) { fn(e.target); save(); route(); }); }
  opt("bk-spell", function (t) { pref.spell = t.value; }); opt("bk-mode", function (t) { pref.mode = t.value; });
  ["san", "tl", "syn", "pur", "img", "tronly"].forEach(function (n) { opt("bk-" + n, function (t) { pref[n] = t.checked; }); });
  function bump(d) { pref.size = Math.min(40, Math.max(15, pref.size + d)); save(); body.style.setProperty("--bk", pref.size + "px"); }
  $("bk-minus").addEventListener("click", function () { bump(-2); });
  $("bk-plus").addEventListener("click", function () { bump(2); });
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
  function meta(book) { return load(book.slug + "/book.json", book.v); } // {sections:[{name,file,count}]}
  function sectionFile(book, s) { return load(book.slug + "/" + s.file, book.v); } // [items]
  // Pictures are added later, without touching the text: books/<slug>/images.json  = {"items": {"Bg. 2.13": ["pic.jpg"], "3-5": [{"f":"pic.jpg","cap":"..."}]}}
  // and the pictures sit in books/<slug>/img/.  A key is the verse reference or "section-item" (e.g. 3-5).  A book cover goes in index.json as "cover": "cover.jpg" (file in books/<slug>/).
  function imagesOf(book) {
    if (!imgc[book.slug]) imgc[book.slug] = load(book.slug + "/images.json", book.v).then(function (j) { return (j && j.items) || {}; }, function () { return {}; });
    return imgc[book.slug];
  }
  function figs(book, imgs, it) {
    if (!pref.img) return "";
    var list = [].concat(imgs[it.ref] || [], imgs[it.id] || []); if (!list.length) return "";
    return list.map(function (x) {
      var f = typeof x === "string" ? x : x.f, cap = typeof x === "string" ? "" : (x.cap || "");
      return '<figure class="bk-fig"><img loading="lazy" alt="' + esc(cap || it.ref || "") + '" src="' + esc(BASE + book.slug + "/img/" + f) + '">' + (cap ? "<figcaption>" + T(cap) + "</figcaption>" : "") + "</figure>";
    }).join("");
  }

  function itemHtml(it, book, imgs) {
    var h = '<article class="bk-item" id="bki-' + it.id + '">';
    if (it.heading) h += "<h3>" + T(it.heading) + "</h3>";
    if (it.ref) h += '<div class="bk-ref">' + T(it.ref) + "</div>";
    h += figs(book, imgs, it);
    if (pref.tronly) {
      if (it.translation) h += '<div class="bk-tr"><p>' + P(it.translation) + "</p></div>";
      else if (it.body) h += '<div class="bk-bd"><p>' + P(it.body) + "</p></div>";
      else if (it.purport && !it.sanskrit && !it.translit && !it.synonyms) h += '<div class="bk-pu"><p>' + P(it.purport) + "</p></div>";
      return h + "</article>";
    }
    if (pref.san && it.sanskrit) h += '<div class="bk-san">' + T(it.sanskrit).replace(/\n/g, "<br>") + "</div>";
    if (pref.tl && it.translit) h += '<div class="bk-tl">' + T(it.translit).replace(/\n/g, "<br>") + "</div>";
    if (pref.syn && it.synonyms) h += '<div class="bk-syn"><strong>Word for word</strong><p>' + P(it.synonyms) + "</p></div>";
    if (it.translation) h += '<div class="bk-tr"><strong>Translation</strong><p>' + P(it.translation) + "</p></div>";
    if (pref.pur && it.purport) h += '<div class="bk-pu"><strong>Purport</strong><p>' + P(it.purport) + "</p></div>";
    if (it.body) h += '<div class="bk-bd"><p>' + P(it.body) + "</p></div>";
    return h + "</article>";
  }

  // ---- floating buttons, swipe and keys (verse-by-verse reading; a floating "next" also in continuous reading)
  var nav = null, fl = document.createElement("div");
  fl.id = "bk-float"; fl.hidden = true;
  fl.innerHTML = '<button type="button" id="bk-fprev" aria-label="Previous">&lsaquo;</button><button type="button" id="bk-fnext" aria-label="Next">Next &rsaquo;</button>';
  document.body.appendChild(fl);
  function setNav(n) {
    nav = n; fl.hidden = !n;
    if (n) { $("bk-fprev").hidden = !n.prev; $("bk-fnext").hidden = !n.next; $("bk-fnext").innerHTML = (n.nextLabel || "Next") + " &rsaquo;"; }
  }
  function go(dir) { if (nav && nav[dir]) nav[dir](); }
  $("bk-fprev").addEventListener("click", function () { go("prev"); });
  $("bk-fnext").addEventListener("click", function () { go("next"); });
  var t0 = null;
  document.addEventListener("touchstart", function (e) { var t = e.touches[0]; t0 = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, at: Date.now() } : null; }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (!t0 || !nav || !nav.swipe) return;
    var t = e.changedTouches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y, dt = Date.now() - t0.at; t0 = null;
    if (dt > 800 || Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
    var sel = window.getSelection && String(window.getSelection()); if (sel) return;
    if (/INPUT|SELECT|TEXTAREA/.test((e.target.tagName || ""))) return;
    go(dx < 0 ? "next" : "prev");
  }, { passive: true });
  document.addEventListener("keydown", function (e) {
    if (!nav || !nav.swipe || e.altKey || e.ctrlKey || e.metaKey || /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName || "")) return;
    if (e.key === "ArrowRight") go("next"); else if (e.key === "ArrowLeft") go("prev");
  });

  function library() {
    setNav(null);
    crumb.innerHTML = ""; h1.textContent = "Books"; lead.textContent = "Read the books of Srila Prabhupada and the acaryas here, as they were given."; sbox.value = "";
    body.innerHTML = books.length ? '<div class="bk-shelf">' + books.map(function (b) { return '<a class="bk-card" href="#b/' + esc(b.slug) + '">' + (b.cover ? '<img class="bk-cover" loading="lazy" alt="" src="' + esc(BASE + b.slug + "/" + b.cover) + '">' : "") + "<strong>" + T(b.title) + "</strong>" + (b.author ? "<small>" + T(b.author) + "</small>" : "") + (b.description ? "<span>" + T(b.description) + "</span>" : "") + "</a>"; }).join("") + "</div>" : '<p class="sb-empty">The library is being prepared. Books will appear here.</p>';
  }
  function bookPage(book) {
    setNav(null);
    crumb.innerHTML = '<a href="#">Books</a>'; h1.textContent = book.title; lead.textContent = book.author || ""; sbox.value = "";
    body.innerHTML = '<p class="sb-empty">Loading...</p>';
    meta(book).then(function (m) {
      var secs = m.sections || [];
      if (!secs.length) { body.innerHTML = '<p class="sb-empty">This book has no text yet.</p>'; return; }
      var cont = "";
      if (pos[book.slug] && /^\d+\/\d+$/.test(pos[book.slug])) { var pp = pos[book.slug].split("/"), sc = secs[+pp[0]]; if (sc) cont = '<p><a class="bk-resume" href="#b/' + esc(book.slug) + "/" + pp[0] + "/" + pp[1] + '">Continue where you stopped: ' + T(sc.name) + " &middot; text " + (+pp[1] + 1) + " &rsaquo;</a></p>"; }
      body.innerHTML = cont + '<ul class="bk-toc">' + secs.map(function (s, i) { return '<li><a href="#b/' + esc(book.slug) + "/" + i + '"><strong>' + T(s.name) + "</strong><small>" + s.count + " text" + (s.count > 1 ? "s" : "") + "</small></a></li>"; }).join("") + "</ul>";
    }).catch(fail);
  }
  function crumbFor(book) { crumb.innerHTML = '<a href="#">Books</a> &rsaquo; <a href="#b/' + esc(book.slug) + '">' + T(book.title) + "</a>"; }
  function setHash(h) { try { history.replaceState(null, "", "#" + h); } catch (e) {} }
  function sectionPage(book, idx, jump) {
    body.innerHTML = '<p class="sb-empty">Loading...</p>'; sbox.value = "";
    meta(book).then(function (m) {
      var secs = m.sections || [], s = secs[idx]; if (!s) { bookPage(book); return; }
      crumbFor(book); h1.textContent = s.name; lead.textContent = "";
      return Promise.all([sectionFile(book, s), imagesOf(book)]).then(function (r) {
        var rows = r[0], imgs = r[1];
        var pn = '<nav class="bk-pn">' + (idx > 0 ? '<a href="#b/' + esc(book.slug) + "/" + (idx - 1) + '">&lsaquo; ' + T(secs[idx - 1].name) + "</a>" : "<span></span>") + (idx < secs.length - 1 ? '<a href="#b/' + esc(book.slug) + "/" + (idx + 1) + '">' + T(secs[idx + 1].name) + " &rsaquo;</a>" : "<span></span>") + "</nav>";
        body.className = "bk-body" + (pref.tronly ? " bk-only" : "");
        body.innerHTML = pn + rows.map(function (it, i) { it.id = idx + "-" + i; return itemHtml(it, book, imgs); }).join("") + pn;
        setNav({ next: idx < secs.length - 1 ? function () { location.hash = "b/" + book.slug + "/" + (idx + 1); } : null, nextLabel: "Next chapter" });
        savePos(book.slug, idx + "/0");
        if (jump) { var el = document.getElementById("bki-" + jump); if (el) el.scrollIntoView(); } else window.scrollTo(0, 0);
      });
    }).catch(fail);
  }
  // verse by verse: one text on the screen, Next / Previous (buttons, floating buttons, swipe, arrow keys), across chapters
  function stepPage(book, idx, k) {
    body.innerHTML = '<p class="sb-empty">Loading...</p>'; sbox.value = "";
    meta(book).then(function (m) {
      var secs = m.sections || [], s = secs[idx]; if (!s) { bookPage(book); return; }
      return Promise.all([sectionFile(book, s), imagesOf(book)]).then(function (r) {
        var rows = r[0], imgs = r[1], n = rows.length;
        if (k < 0 || k > n - 1) k = k < 0 ? n - 1 : 0;
        var it = rows[k]; it.id = idx + "-" + k;
        function nextT() { if (k < n - 1) return ["b/" + book.slug + "/" + idx + "/" + (k + 1)]; if (idx < secs.length - 1) return ["b/" + book.slug + "/" + (idx + 1) + "/0"]; return null; }
        function prevT() { if (k > 0) return ["b/" + book.slug + "/" + idx + "/" + (k - 1)]; if (idx > 0) return ["b/" + book.slug + "/" + (idx - 1) + "/-1"]; return null; }
        var nx = nextT(), pv = prevT();
        function toT(t) { return t ? function () { location.hash = t[0]; } : null; }
        crumbFor(book); h1.textContent = s.name; lead.textContent = "";
        var bar = '<nav class="bk-pn bk-step"><button type="button" class="bk-sb" data-d="prev"' + (pv ? "" : " disabled") + '>&lsaquo; Previous</button><span class="bk-cnt">' + (k + 1) + " / " + n + '</span><button type="button" class="bk-sb" data-d="next"' + (nx ? "" : " disabled") + ">Next &rsaquo;</button></nav>";
        body.className = "bk-body bk-stepmode" + (pref.tronly ? " bk-only" : "");
        body.innerHTML = bar + itemHtml(it, book, imgs) + bar;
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
    setNav(null);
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
    var h = location.hash.replace(/^#/, ""), m, b;
    body.className = "bk-body";
    if ((m = /^b\/([^/]+)\/(\d+)\/(-?\d+)$/.exec(h)) && (b = bookOf(m[1]))) return pref.mode === "step" ? stepPage(b, +m[2], +m[3]) : sectionPage(b, +m[2], m[3] >= 0 ? m[2] + "-" + m[3] : null);
    if ((m = /^b\/([^/]+)\/(\d+)$/.exec(h)) && (b = bookOf(m[1]))) return pref.mode === "step" ? stepPage(b, +m[2], 0) : sectionPage(b, +m[2]);
    if ((m = /^b\/([^/]+)$/.exec(h)) && (b = bookOf(m[1]))) return bookPage(b);
    if ((m = /^h\/([^/]+)\/(\d+)-(\d+)$/.exec(h)) && (b = bookOf(m[1]))) return pref.mode === "step" ? stepPage(b, +m[2], +m[3]) : sectionPage(b, +m[2], m[2] + "-" + m[3]);
    library();
  }
  window.addEventListener("hashchange", route);
  load("index.json").then(function (r) { books = (r && r.books) || []; route(); }).catch(function () { books = []; library(); });
})();
