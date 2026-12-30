// ============================================================
// ADMIN > ARCHIVE (owner, 30 Dec 2026): originals and other files kept aside. They are in iskconjuja-media/archive/, listed in its index.json.
// "Show to members" puts a file in its section of the library: a row in library_books (SQL 62) whose book has "file"; data.js and books.js show it.
// The files are not secret: anyone who has the address can open one. To add a file, put it there with a line in index.json.
// ============================================================
(function () {
  "use strict";
  var D = window.ISKCON_DATA, box = document.getElementById("ar-admin"), BASE = "https://media.iskconjuja.co.ke/archive/", started = false, files = [], rows = {};
  if (!box || !D || !D.READY) return;
  var CATS = ["Canonical books", "Other translations and compilations of Srila Prabhupada", "Books by other acharyas", "Books by ISKCON devotees"];
  function T(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function slug(x) { return "archive-" + x.id; }
  function cat(x) { var r = rows[slug(x)]; return (r && r.book && r.book.category) || x.category; }
  function card(x, i) {
    var r = rows[slug(x)], on = !!(r && r.published), n = T(x.title);
    function link(f, t) { return '<a class="button secondary" target="_blank" rel="noopener noreferrer" href="' + T(BASE + encodeURIComponent(f)) + '" aria-label="' + t + ": " + n + '">' + t + "</a>"; }
    return '<article class="ar-item" data-i="' + i + '"><p><strong>' + n + "</strong></p><p>" + T(x.file.split(".").pop().toUpperCase() + " \u00b7 " + x.size) + " \u00b7 " + (on ? "Members see it" : "Only admins see it") + "</p>" +
      '<label class="fld"><span class="l">Section of the library</span><select data-a="cat">' + CATS.map(function (c) { return "<option" + (c === cat(x) ? " selected" : "") + ">" + c + "</option>"; }).join("") + "</select></label>" +
      '<div class="fb-act">' + link(x.file, "Open") + (x.word ? link(x.word, "Word file") : "") + '<button type="button" class="button' + (on ? " secondary" : "") + '" data-a="show" aria-label="' + (on ? "Hide from members: " : "Show to members: ") + n + '">' + (on ? "Hide from members" : "Show to members") + '</button></div><p class="ar-say" role="status"></p></article>';
  }
  function load() {
    started = true; box.innerHTML = '<p class="adm-help" role="status">Loading...</p>';
    Promise.all([fetch(BASE + "index.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }), D.client.from("library_books").select("slug,book,published")]).then(function (a) {
      if (a[1].error) throw a[1].error;
      files = a[0]; (a[1].data || []).forEach(function (r) { rows[r.slug] = r; }); box.innerHTML = files.map(card).join("");
    }).catch(function () { started = false; box.innerHTML = '<p class="adm-help" role="status">The list could not be loaded. Check the connection and open Archive again.</p>'; });
  }
  function put(x, i, published, category, act) {
    var s = slug(x), n = { book: { slug: s, title: x.title, category: category, file: BASE + encodeURIComponent(x.file) }, published: published }, it = box.querySelector('[data-i="' + i + '"]'), T1 = D.client.from("library_books");
    [].forEach.call(it.querySelectorAll("button,select"), function (e) { e.disabled = true; });
    function done(r) {
      var say = "Saved.";
      if (r.error || !r.data || !r.data.length) say = "This was not saved. Check the connection and try again."; else rows[s] = r.data[0];
      it.outerHTML = card(x, i); it = box.querySelector('[data-i="' + i + '"]'); it.querySelector(".ar-say").textContent = say; it.querySelector('[data-a="' + act + '"]').focus();
    }
    (rows[s] ? T1.update(n).eq("slug", s).select() : T1.insert({ slug: s, book: n.book, published: published }).select()).then(done, function (e) { done({ error: e }); });
  }
  function on(e) {
    var b = e.target.closest("[data-a]"); if (!b) return;
    var act = b.getAttribute("data-a"); if ((act === "cat") !== (e.type === "change")) return;
    var i = +b.closest(".ar-item").getAttribute("data-i"), x = files[i], r = rows[slug(x)], shown = !!(r && r.published);
    if (act === "cat") put(x, i, shown, b.value, act); else put(x, i, !shown, cat(x), act);
  }
  box.addEventListener("click", on); box.addEventListener("change", on);

  var tab = document.querySelector('[data-tab="archive"]');
  if (tab) tab.addEventListener("click", function () { if (!started) load(); });
  if (tab && tab.classList.contains("active")) load();
})();
