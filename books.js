// MEMBER PAGE: Books. Tables books + book_items (members only). Texts are shown exactly as given.
(function () {
  "use strict";
  var D = window.ISKCON_DATA, body = document.getElementById("bk-body");
  if (!body || !D || !D.READY) return;
  var C = D.client, books = [], cache = {}, pref = { spell: "dia", size: 20, syn: false, pur: true };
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
  function library() {
    crumb.innerHTML = ""; h1.textContent = "Books"; lead.textContent = "Read the books of Srila Prabhupada and the acaryas here, as they were given."; sbox.value = "";
    body.innerHTML = books.length ? '<div class="bk-shelf">' + books.map(function (b) { return '<a class="bk-card" href="#b/' + esc(b.slug) + '"><strong>' + T(b.title) + "</strong>" + (b.author ? "<small>" + T(b.author) + "</small>" : "") + (b.description ? "<span>" + T(b.description) + "</span>" : "") + "</a>"; }).join("") + "</div>" : '<p class="sb-empty">The library is being prepared. Books will appear here.</p>';
  }
  function contents(book) { // [{name, first, items:[{id,ref,heading}]}] in book order
    if (cache[book.id]) return Promise.resolve(cache[book.id]);
    var all = [], from = 0;
    function page() {
      return C.from("book_items").select("id,sort_order,section,ref,heading").eq("book_id", book.id).order("sort_order").range(from, from + 999).then(function (r) {
        if (r.error) throw r.error; all = all.concat(r.data || []); if ((r.data || []).length === 1000) { from += 1000; return page(); }
      });
    }
    return page().then(function () {
      var secs = [], by = {};
      all.forEach(function (x) { var n = x.section || "Contents"; if (!by[n]) { by[n] = { name: n, items: [] }; secs.push(by[n]); } by[n].items.push(x); });
      return (cache[book.id] = secs);
    });
  }
  function bookPage(book) {
    crumb.innerHTML = '<a href="#">Books</a>'; h1.textContent = book.title; lead.textContent = book.author || ""; sbox.value = "";
    body.innerHTML = '<p class="sb-empty">Loading...</p>';
    contents(book).then(function (secs) {
      if (!secs.length) { body.innerHTML = '<p class="sb-empty">This book has no text yet.</p>'; return; }
      body.innerHTML = '<ul class="bk-toc">' + secs.map(function (s, i) { return '<li><a href="#b/' + esc(book.slug) + "/" + i + '"><strong>' + T(s.name) + "</strong><small>" + s.items.length + " text" + (s.items.length > 1 ? "s" : "") + "</small></a></li>"; }).join("") + "</ul>";
    }).catch(fail);
  }
  function sectionPage(book, idx, jump) {
    body.innerHTML = '<p class="sb-empty">Loading...</p>'; sbox.value = "";
    contents(book).then(function (secs) {
      var s = secs[idx]; if (!s) { bookPage(book); return; }
      crumb.innerHTML = '<a href="#">Books</a> &rsaquo; <a href="#b/' + esc(book.slug) + '">' + T(book.title) + "</a>"; h1.textContent = s.name; lead.textContent = "";
      return C.from("book_items").select("*").eq("book_id", book.id).eq("section", s.name === "Contents" ? "" : s.name).order("sort_order").then(function (r) {
        if (r.error) throw r.error;
        var rows = r.data || [];
        if (!rows.length && s.name === "Contents") return C.from("book_items").select("*").eq("book_id", book.id).is("section", null).order("sort_order").then(function (r2) { return r2.data || []; });
        return rows;
      }).then(function (rows) {
        var nav = '<nav class="bk-pn">' + (idx > 0 ? '<a href="#b/' + esc(book.slug) + "/" + (idx - 1) + '">&lsaquo; ' + T(secs[idx - 1].name) + "</a>" : "<span></span>") + (idx < secs.length - 1 ? '<a href="#b/' + esc(book.slug) + "/" + (idx + 1) + '">' + T(secs[idx + 1].name) + " &rsaquo;</a>" : "<span></span>") + "</nav>";
        body.innerHTML = nav + rows.map(itemHtml).join("") + nav;
        if (jump) { var el = document.getElementById("bki-" + jump); if (el) el.scrollIntoView(); } else window.scrollTo(0, 0);
      });
    }).catch(fail);
  }
  var st = null;
  function search(q) {
    q = q.trim(); if (q.length < 3) { route(); return; }
    var pat = "%" + q.replace(/[%,()]/g, " ") + "%", plain = window.PLAIN ? window.PLAIN(q) : q;
    body.innerHTML = '<p class="sb-empty">Searching...</p>';
    C.from("book_items").select("id,book_id,section,ref,heading,translation,body").or("translation.ilike." + pat + ",heading.ilike." + pat + ",ref.ilike." + pat + ",body.ilike." + pat + ",translit.ilike." + pat).limit(40).then(function (r) {
      if (r.error) { fail(); return; }
      var rows = r.data || [], bk = {}; books.forEach(function (b) { bk[b.id] = b; });
      body.innerHTML = '<p class="sb-lead">' + rows.length + (rows.length === 40 ? "+" : "") + " found</p>" + rows.map(function (x) {
        var b = bk[x.book_id]; if (!b) return "";
        var txt = x.translation || x.body || x.heading || "";
        return '<a class="bk-hit" href="#h/' + esc(b.slug) + "/" + x.id + '"><strong>' + T(b.title) + (x.ref ? " " + T(x.ref) : "") + "</strong><span>" + T(txt.length > 220 ? txt.slice(0, 220) + "…" : txt) + "</span></a>";
      }).join("");
    });
  }
  sbox.addEventListener("input", function () { clearTimeout(st); st = setTimeout(function () { search(sbox.value); }, 350); });
  function route() {
    var h = location.hash.replace(/^#/, ""), m;
    if ((m = /^b\/([^/]+)\/(\d+)$/.exec(h))) { var b = books.filter(function (x) { return x.slug === m[1]; })[0]; if (b) return sectionPage(b, +m[2]); }
    if ((m = /^b\/([^/]+)$/.exec(h))) { var b2 = books.filter(function (x) { return x.slug === m[1]; })[0]; if (b2) return bookPage(b2); }
    if ((m = /^h\/([^/]+)\/(\d+)$/.exec(h))) { var b3 = books.filter(function (x) { return x.slug === m[1]; })[0]; if (b3) return contents(b3).then(function (secs) { for (var i = 0; i < secs.length; i++) for (var j = 0; j < secs[i].items.length; j++) if (String(secs[i].items[j].id) === m[2]) return sectionPage(b3, i, m[2]); }).catch(fail); }
    library();
  }
  window.addEventListener("hashchange", route);
  C.from("books").select("id,slug,title,author,description,sort_order").eq("published", true).order("sort_order").order("title").then(function (r) {
    if (r.error) { fail(); return; }
    books = r.data || []; route();
  });
})();
