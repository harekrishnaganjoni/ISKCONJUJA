// MEMBER PAGE: Books. Tables books + book_items (members only). Texts are shown exactly as given.
(function () {
  "use strict";
  var D = window.ISKCON_DATA, body = document.getElementById("bk-body");
  if (!body || !D || !D.READY) return;
  var books = [], cache = {}, pref = { spell: "dia", size: 20, syn: false, pur: true };
  try { var sv = JSON.parse(localStorage.getItem("bk_pref") || "{}"); for (var k in sv) pref[k] = sv[k]; } catch (e) {}
  function save() { try { localStorage.setItem("bk_pref", JSON.stringify(pref)); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function T(s) { s = String(s == null ? "" : s); return esc(pref.spell === "plain" && window.PLAIN ? window.PLAIN(s) : s); }
  function P(s) { return T(s).replace(/\n\s*\n/g, "</p><p>").replace(/\n/g, "<br>"); }
  var crumb = document.getElementById("bk-crumb"), h1 = document.getElementById("bk-h1"), lead = document.getElementById("bk-lead"), sbox = document.getElementById("bk-search");
  document.getElementById("bk-spell").value = pref.spell; document.getElementById("bk-syn").checked = !!pref.syn; document.getElementById("bk-pur").checked = !!pref.pur;
  body.style.setProperty("--bk", pref.size + "px");
  function opt(id, fn) { document.getElementById(id).addEventListener("change", function (e) { fn(e.target); save(); route(); }); }
  opt("bk-spell", function (t) { pref.spell = t.value; }); opt("bk-syn", function (t) { pref.syn = t.checked; }); opt("bk-pur", function (t) { pref.pur = t.checked; });
  function bump(d) { pref.size = Math.min(40, Math.max(15, pref.size + d)); save(); body.style.setProperty("--bk", pref.size + "px"); }
  document.getElementById("bk-minus").addEventListener("click", function () { bump(-2); });
  document.getElementById("bk-plus").addEventListener("click", function () { bump(2); });
  function fail() { body.innerHTML = '<p class="sb-empty">This could not be loaded right now. Please try again later.</p>'; }

  function itemHtml(it) {
    var h = '<article class="bk-item" id="bki-' + it.id + '">';
    if (it.heading) h += "<h3>" + T(it.heading) + "</h3>";
    if (it.ref) h += '<div class="bk-ref">' + T(it.ref) + "</div>";
    if (it.sanskrit) h += '<div class="bk-san">' + T(it.sanskrit).replace(/\n/g, "<br>") + "</div>";
    if (it.translit) h += '<div class="bk-tl">' + T(it.translit).replace(/\n/g, "<br>") + "</div>";
    if (pref.syn && it.synonyms) h += '<div class="bk-syn"><strong>Word for word</strong><p>' + P(it.synonyms) + "</p></div>";
    if (it.translation) h += '<div class="bk-tr"><strong>Translation</strong><p>' + P(it.translation) + "</p></div>";
    if (pref.pur && it.purport) h += '<div class="bk-pu"><strong>Purport</strong><p>' + P(it.purport) + "</p></div>";
    if (it.body) h += '<div class="bk-bd"><p>' + P(it.body) + "</p></div>";
    return h + "</article>";
  }

  // ---- Book files live on the media site (not in the database), so the portal stays fast.
  // One loader for everything: the future offline app can replace window.ISKCON_BOOKLOADER to read from the phone instead.
  var BASE = (window.ISKCON_MEDIA_BOOKS || "https://media.iskconjuja.co.ke/books/"), files = {};
  function load(path, ver) {
    var key = path + "|" + (ver || ""); if (files[key]) return files[key];
    var p = window.ISKCON_BOOKLOADER ? Promise.resolve(window.ISKCON_BOOKLOADER(path, ver)) : fetch(BASE + path + (ver ? "?v=" + encodeURIComponent(ver) : "")).then(function (r) { if (!r.ok) throw new Error(path + " " + r.status); return r.json(); });
    files[key] = p; p.catch(function () { delete files[key]; }); return p;
  }
  function bookOf(slug) { return books.filter(function (x) { return x.slug === slug; })[0]; }
  function meta(book) { return load(book.slug + "/book.json", book.v); } // {sections:[{name,file,count}]}
  function sectionFile(book, s) { return load(book.slug + "/" + s.file, book.v); } // [items]

  function library() {
    crumb.innerHTML = ""; h1.textContent = "Books"; lead.textContent = "Read the books of Srila Prabhupada and the acaryas here, as they were given."; sbox.value = "";
    body.innerHTML = books.length ? '<div class="bk-shelf">' + books.map(function (b) { return '<a class="bk-card" href="#b/' + esc(b.slug) + '"><strong>' + T(b.title) + "</strong>" + (b.author ? "<small>" + T(b.author) + "</small>" : "") + (b.description ? "<span>" + T(b.description) + "</span>" : "") + "</a>"; }).join("") + "</div>" : '<p class="sb-empty">The library is being prepared. Books will appear here.</p>';
  }
  function bookPage(book) {
    crumb.innerHTML = '<a href="#">Books</a>'; h1.textContent = book.title; lead.textContent = book.author || ""; sbox.value = "";
    body.innerHTML = '<p class="sb-empty">Loading...</p>';
    meta(book).then(function (m) {
      var secs = m.sections || [];
      if (!secs.length) { body.innerHTML = '<p class="sb-empty">This book has no text yet.</p>'; return; }
      body.innerHTML = '<ul class="bk-toc">' + secs.map(function (s, i) { return '<li><a href="#b/' + esc(book.slug) + "/" + i + '"><strong>' + T(s.name) + "</strong><small>" + s.count + " text" + (s.count > 1 ? "s" : "") + "</small></a></li>"; }).join("") + "</ul>";
    }).catch(fail);
  }
  function sectionPage(book, idx, jump) {
    body.innerHTML = '<p class="sb-empty">Loading...</p>'; sbox.value = "";
    meta(book).then(function (m) {
      var secs = m.sections || [], s = secs[idx]; if (!s) { bookPage(book); return; }
      crumb.innerHTML = '<a href="#">Books</a> &rsaquo; <a href="#b/' + esc(book.slug) + '">' + T(book.title) + "</a>"; h1.textContent = s.name; lead.textContent = "";
      return sectionFile(book, s).then(function (rows) {
        var nav = '<nav class="bk-pn">' + (idx > 0 ? '<a href="#b/' + esc(book.slug) + "/" + (idx - 1) + '">&lsaquo; ' + T(secs[idx - 1].name) + "</a>" : "<span></span>") + (idx < secs.length - 1 ? '<a href="#b/' + esc(book.slug) + "/" + (idx + 1) + '">' + T(secs[idx + 1].name) + " &rsaquo;</a>" : "<span></span>") + "</nav>";
        body.innerHTML = nav + rows.map(function (it, i) { it.id = idx + "-" + i; return itemHtml(it); }).join("") + nav;
        if (jump) { var el = document.getElementById("bki-" + jump); if (el) el.scrollIntoView(); } else window.scrollTo(0, 0);
      });
    }).catch(fail);
  }
  var st = null;
  function fold(s) { s = String(s == null ? "" : s); try { s = s.normalize("NFD").replace(/[̀-ͯ]/g, ""); } catch (e) {} return s.toLowerCase(); }
  function search(q) {
    q = q.trim(); if (q.length < 3) { route(); return; }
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
    if ((m = /^b\/([^/]+)\/(\d+)$/.exec(h)) && (b = bookOf(m[1]))) return sectionPage(b, +m[2]);
    if ((m = /^b\/([^/]+)$/.exec(h)) && (b = bookOf(m[1]))) return bookPage(b);
    if ((m = /^h\/([^/]+)\/(\d+)-(\d+)$/.exec(h)) && (b = bookOf(m[1]))) return sectionPage(b, +m[2], m[2] + "-" + m[3]);
    library();
  }
  window.addEventListener("hashchange", route);
  load("index.json").then(function (r) { books = (r && r.books) || []; route(); }).catch(function () { books = []; library(); });
})();
