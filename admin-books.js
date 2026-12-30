// ============================================================
// ADMIN > BOOKS: a cover for any book, and new books from a file (owner, 28 Dec 2026).
// Covers and new books are kept in Supabase: table library_books and the storage "library" (SQL 62). books.js and offline.js add them to the
// books of the media site, so nothing has to be pushed. The books of the media site themselves are changed only with the tools.
// ============================================================
(function () {
  "use strict";
  var D = window.ISKCON_DATA, box = document.getElementById("lib-admin"), F = window.ISKCON_BOOKFILE;
  if (!box || !D || !D.READY || !F) return;
  var sb = D.client, BASE = window.ISKCON_MEDIA_BOOKS || "https://media.iskconjuja.co.ke/books/", ST = sb.storage.from("library");
  var CATS = ["Canonical books", "Other translations and compilations of Srila Prabhupada", "Books by other acharyas", "Books by ISKCON devotees"];
  var index = [], rows = [], started = false, draft = null;
  function T(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function $(id) { return document.getElementById(id); }
  function row(slug) { return rows.filter(function (r) { return r.slug === slug; })[0]; }
  function ok(r) { if (r.error) throw r.error; return r.data; }
  function url(path) { return ST.getPublicUrl(path).data.publicUrl; }
  function why(e) { var m = (e && e.message) || String(e); return /library_books|bucket not found/i.test(m) ? "Run SQL 62 in Supabase first." : "This did not work: " + m; }

  box.innerHTML = '<details class="admin-drawer card" id="lib-new"><summary>+ Add a book<small>From a Word, EPUB or text file</small></summary><div class="admin-drawer-body">' +
    '<label class="fld"><span class="l">The file</span><input type="file" id="lib-file" accept=".docx,.epub,.txt,.md"></label><div id="lib-draft"></div><p id="lib-say" role="status"></p></div></details>' +
    '<label class="fld lib-find"><span class="l">Find a book</span><input type="search" id="lib-q"></label><p id="lib-say2" role="status"></p><div id="lib-list"><p class="adm-help">Loading...</p></div><input type="file" id="lib-pic" accept="image/*" hidden>';

  function start() {
    if (started) return; started = true;
    Promise.all([fetch(BASE + "index.json").then(function (r) { return r.json(); }), sb.from("library_books").select("*")]).then(function (r) {
      index = r[0].books; if (r[1].error) $("lib-say2").textContent = why(r[1].error); rows = (r[1].data || []).filter(function (x) { return !(x.book && x.book.file); }); list();
    }).catch(function (e) { started = false; $("lib-list").innerHTML = '<p class="adm-help">' + T(why(e)) + "</p>"; });
  }
  function books() { return index.concat(rows.filter(function (r) { return r.book; }).map(function (r) { var b = {}; for (var k in r.book) b[k] = r.book[k]; b.mine = r; return b; })); }
  function list() {
    var q = $("lib-q").value.toLowerCase(), all = books().filter(function (b) { return !q || (b.title + " " + (b.author || "")).toLowerCase().indexOf(q) >= 0; });
    $("lib-list").innerHTML = CATS.map(function (c) {
      var a = all.filter(function (b) { return (b.category || CATS[1]) === c; }); if (!a.length) return "";
      return "<h3 class=\"adm-sub\">" + c + "</h3>" + a.map(function (b) {
        var r = row(b.slug), cv = r && r.cover;
        return '<div class="lib-row" data-s="' + T(b.slug) + '">' + (cv ? '<img src="' + T(cv) + '" alt="" loading="lazy">' : '<span class="lib-no" aria-hidden="true"></span>') + "<div><strong>" + T(b.title) + "</strong><small>" + T(b.author || "") + (b.mine && !b.mine.published ? " \u00b7 hidden" : "") + "</small></div>" +
          '<div class="lib-act"><button type="button" class="button secondary" data-a="cover">' + (cv ? "Change cover" : "Add cover") + "</button>" + (cv ? '<button type="button" class="button secondary" data-a="nocover">Remove cover</button>' : "") +
          (b.mine ? '<button type="button" class="button secondary" data-a="show">' + (b.mine.published ? "Hide" : "Show") + '</button><button type="button" class="button secondary" data-a="del">Delete book</button>' : "") + "</div></div>";
      }).join("");
    }).join("") || '<p class="adm-help">No book with that name.</p>';
  }
  $("lib-q").addEventListener("input", list);

  // ---------- covers: cut to the shape of a book (2:3) and made small in the browser ----------
  function shrink(file) {
    return createImageBitmap(file).catch(function () { throw new Error("this picture could not be opened"); }).then(function (im) {
      var w = Math.min(im.width, im.height * 2 / 3), h = w * 1.5, W = Math.min(480, Math.round(w)), c = document.createElement("canvas"); c.width = W; c.height = Math.round(W * 1.5);
      var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = "high"; x.drawImage(im, (im.width - w) / 2, (im.height - h) / 2, w, h, 0, 0, c.width, c.height);
      return new Promise(function (y) { c.toBlob(function (b) { if (b && b.type === "image/webp") y(b); else c.toBlob(y, "image/jpeg", .8); }, "image/webp", .8); });
    });
  }
  function drop(r) { var p = r && r.cover && r.cover.split("/library/")[1]; return p ? ST.remove([decodeURIComponent(p)]) : Promise.resolve(); }
  function save(slug, change) {
    var r = row(slug), n = { slug: slug, updated_at: new Date().toISOString() }; for (var k in change) n[k] = change[k];
    return (r ? sb.from("library_books").update(change).eq("slug", slug).select() : sb.from("library_books").insert(n).select()).then(ok).then(function (d) {
      if (!d || !d.length) throw new Error("the change was not accepted"); if (r) rows[rows.indexOf(r)] = d[0]; else rows.push(d[0]);
    });
  }
  function setCover(slug, file) {
    var say = $("lib-say2"), old = { cover: (row(slug) || {}).cover }; say.textContent = "Saving the cover...";
    return shrink(file).then(function (b) {
      var path = "covers/" + slug + "-" + Date.now().toString(36) + (b.type === "image/webp" ? ".webp" : ".jpg");
      return ST.upload(path, b, { contentType: b.type, cacheControl: "31536000" }).then(ok).then(function () { return save(slug, { cover: url(path) }); }).then(function () { drop(old); say.textContent = "Cover saved (" + Math.max(1, Math.round(b.size / 1024)) + " KB)."; list(); });
    }).catch(function (e) { say.textContent = why(e); });
  }
  var forBook = "";
  $("lib-pic").addEventListener("change", function () { var f = this.files[0]; this.value = ""; if (f && forBook) setCover(forBook, f); });

  $("lib-list").addEventListener("click", function (e) {
    var b = e.target.closest("[data-a]"); if (!b) return; var slug = b.closest("[data-s]").getAttribute("data-s"), a = b.getAttribute("data-a"), r = row(slug), say = $("lib-say2");
    function done(p, m) { b.disabled = true; p.then(function () { say.textContent = m; list(); }).catch(function (x) { say.textContent = why(x); b.disabled = false; }); }
    if (a === "cover") { forBook = slug; $("lib-pic").click(); return; }
    if (a === "show") return done(save(slug, { published: !r.published }), r.published ? "The book is hidden from members." : "Members can see the book.");
    if (!b.getAttribute("data-sure")) { b.setAttribute("data-sure", "1"); b.textContent = a === "del" ? "Delete it for good?" : "Remove it?"; setTimeout(function () { if (b.isConnected) list(); }, 5000); return; }
    if (a === "nocover") return done(drop(r).then(function () { return save(slug, { cover: null }); }), "Cover removed.");
    if (a === "del") return done(ST.list(slug, { limit: 1000 }).then(ok).then(function (f) { return f.length ? ST.remove(f.map(function (x) { return slug + "/" + x.name; })) : null; }).then(function () { return drop(r); })
      .then(function () { return sb.from("library_books").delete().eq("slug", slug).then(ok); }).then(function () { rows.splice(rows.indexOf(r), 1); }), "Book deleted.");
  });

  // ---------- a new book ----------
  function slugOf(s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70); }
  $("lib-file").addEventListener("change", function () {
    var f = this.files[0], say = $("lib-say"); $("lib-draft").innerHTML = ""; draft = null; if (!f) { say.textContent = ""; return; } say.textContent = "Reading the file...";
    F.read(f).then(function (b) { draft = b; say.textContent = ""; preview(); }).catch(function (e) { say.textContent = (e && e.message) || "This file could not be read."; });
  });
  function preview() {
    $("lib-draft").innerHTML = '<div class="fld-grid"><label class="fld"><span class="l">Title</span><input id="lib-t" maxlength="160" value="' + T(draft.title) + '"></label><label class="fld"><span class="l">Author</span><input id="lib-a" maxlength="160" value="' + T(draft.author) + '"></label></div>' +
      '<label class="fld"><span class="l">Section of the library</span><select id="lib-c">' + CATS.map(function (c) { return "<option>" + c + "</option>"; }).join("") + "</select></label>" +
      '<p class="adm-help">' + draft.chapters.length + " chapters were found. Correct their names, and untick what should not be in the book.</p>" +
      '<ol class="lib-ch">' + draft.chapters.map(function (c, i) {
        var x = c.items[0], verses = c.items.filter(function (r) { return r.ref; }).length, s = x.body || x.translation || x.translit || "";
        return '<li><input type="checkbox" checked aria-label="Keep chapter ' + (i + 1) + '" data-k="' + i + '"><div><input type="text" value="' + T(c.name) + '" aria-label="Name of chapter ' + (i + 1) + '" data-n="' + i + '"><small>' + (verses ? verses + " verses \u00b7 " : "") + T(s.slice(0, 110)) + "\u2026</small></div></li>";
      }).join("") + '</ol><p><button type="button" class="button" id="lib-pub">Publish the book</button></p>';
    $("lib-pub").addEventListener("click", publish);
  }
  function publish() {
    var say = $("lib-say"), btn = $("lib-pub"), info = { title: $("lib-t").value.trim(), author: $("lib-a").value.trim(), category: $("lib-c").value }, slug = slugOf(info.title), ch = [];
    draft.chapters.forEach(function (c, i) { if ($("lib-draft").querySelector('[data-k="' + i + '"]').checked) ch.push({ name: $("lib-draft").querySelector('[data-n="' + i + '"]').value.trim() || c.name, items: c.items }); });
    if (!info.title || !info.author) { say.textContent = "Write the title and the author."; return; }
    if (slug.length < 2 || !ch.length) { say.textContent = !ch.length ? "Tick at least one chapter." : "Write the title in Roman letters."; return; }
    if (books().some(function (b) { return b.slug === slug; })) { say.textContent = "There is already a book with this title."; return; }
    btn.disabled = true; say.textContent = "Preparing the book...";
    F.build(slug, info, ch).then(function (b) {
      var names = Object.keys(b.files), n = 0;
      function next() {   // a few at a time; one that fails on a weak connection is tried again
        if (n >= names.length) return Promise.resolve(); var f = names[n++], tries = 0;
        function send() { return ST.upload(slug + "/" + f, new Blob([b.files[f]], { type: "application/json" }), { contentType: "application/json", cacheControl: "300", upsert: true }).then(ok).catch(function (e) { if (++tries < 4) return new Promise(function (y) { setTimeout(y, tries * 1500); }).then(send); throw e; }); }
        return send().then(function () { say.textContent = "Saving " + Math.min(n, names.length) + " of " + names.length + "..."; return next(); });
      }
      b.entry.base = url("x").replace(/x$/, "");
      return Promise.all([next(), next(), next()]).then(function () { return save(slug, { book: b.entry, published: true }); });
    }).then(function () { draft = null; $("lib-draft").innerHTML = ""; $("lib-file").value = ""; say.textContent = "Published. Members can read it now."; list(); }).catch(function (e) { btn.disabled = false; say.textContent = why(e); });
  }

  var tab = document.querySelector('[data-tab="books"]'); if (tab) tab.addEventListener("click", start);
  if (tab && tab.classList.contains("active")) start();
})();
