// ============================================================
// WALLPAPERS (member page). The pictures and their list are in the media repository: wallpapers/index.json, phone/, pc/ and small/ (the previews).
// Every picture has a light and a dark version (a night photo only one: "tones": ["dark"]), and "story": the verse in Books that "About this image" opens (book/chapter/verse, both counted from 0).
// "line": a short line from that story, word for word with the number of its verse, and for each size the lettering (font/*.woff2, only the letters used), size, colour on light and on dark, x and y of the middle, and its lines ("/" between them). It is written on the picture here, in the browser, so there is only one file of each picture.
// To add one: put the files in the folders and a line in index.json. Nothing changes here.
// ============================================================
(function () {
  "use strict";
  var BASE = (window.ISKCON_MEDIA_BOOKS || "https://media.iskconjuja.co.ke/books/").replace(/books\/$/, "wallpapers/");
  var SHAPE = { phone: [1080, 2400], pc: [1920, 1080] };
  var grid = document.getElementById("wp-grid"), view = document.getElementById("wp-view"), img = document.getElementById("wp-img"), nameEl = document.getElementById("wp-name"),
    about = document.getElementById("wp-about"), save = document.getElementById("wp-save"), status = document.getElementById("wp-status");
  if (window.ISKCON_WALL_APP) { var get = document.createElement("a"); get.className = "button wp-app"; get.href = window.ISKCON_WALL_APP; get.setAttribute("data-wall-app", ""); get.textContent = "Get the wallpaper app"; document.querySelector(".wp-choose").before(get); }      // Android phones: portal.js
  var all = [], size = matchMedia("(min-width:860px)").matches ? "pc" : "phone", tone = document.body.classList.contains("dark-mode") ? "dark" : "light", cur = null, from = null, own = false, urls = {}, words = true, fonts = {};

  function shown() { return all.filter(function (w) { return w.sizes.indexOf(size) >= 0; }); }
  function toneOf(w) { return w.tones && w.tones.indexOf(tone) < 0 ? w.tones[0] : tone; }   // a photo taken at night has "tones": ["dark"] only
  function small(w) { return BASE + "small/" + w.id + "-" + size + "-" + toneOf(w) + ".webp"; }
  function full(w) { return BASE + size + "/" + w.id + "-" + toneOf(w) + ".jpg"; }
  function press() {
    document.querySelectorAll("[data-wp-size]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-wp-size") === size)); });
    document.querySelectorAll("[data-wp-line]").forEach(function (b) { b.setAttribute("aria-pressed", String((b.getAttribute("data-wp-line") === "1") === words)); });
    document.querySelectorAll("[data-wp-tone]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-wp-tone") === tone)); });
  }
  // ---------- the line from the story ----------
  function get(src) { return fetch(src).then(function (r) { if (!r.ok) throw 0; return r.blob(); }); }
  function font(n) { return fonts[n] || (fonts[n] = new FontFace("wp" + n, "url(" + BASE + "font/" + n + ".woff2)").load().then(function (f) { document.fonts.add(f); }, function (e) { delete fonts[n]; throw e; })); }
  function picture(w) {   // the address of the whole picture, with its line if that is wanted
    var src = full(w), l = words && w.line && w.line[size], dark = toneOf(w) === "dark", key = src + (l ? "|" : "");
    if (urls[key]) return Promise.resolve(urls[key]);
    if (!l) return get(src).then(function (b) { return (urls[key] = URL.createObjectURL(b)); });
    return Promise.all([get(src), font(l[0])]).then(function (r) {
      return new Promise(function (ok, no) { var i = new Image(), u = URL.createObjectURL(r[0]); i.onload = function () { URL.revokeObjectURL(u); ok(i); }; i.onerror = no; i.src = u; });
    }).then(function (i) {
      var c = document.createElement("canvas"), x, t = l[6].split("/"), s = l[1], h = s * 1.28, col = l[dark ? 3 : 2], n = parseInt(col.slice(1), 16), bright = (n >> 16) + (n >> 8 & 255) + (n & 255) > 380;
      c.width = i.naturalWidth; c.height = i.naturalHeight; x = c.getContext("2d"); x.drawImage(i, 0, 0); x.textAlign = "center"; x.fillStyle = col;
      var edge = bright ? "0,0,0" : "255,250,235"; x.lineJoin = "round"; x.lineWidth = s * 0.11;
      [44, 16, -1, 0].forEach(function (g) {   // a wide soft glow, a narrow one and an edge, so that it can be read on every picture, then the letters
        x.shadowBlur = Math.max(g, 0); x.shadowColor = g > 0 ? "rgba(" + edge + ",.8)" : "transparent"; x.fillStyle = col; x.strokeStyle = "rgba(" + edge + "," + (bright ? 0.62 : 0.5) + ")";
        t.concat(w.line.book).forEach(function (q, j) {
          var b = j === t.length, y = l[5] - h * t.length / 2 + h / 2 - s * 0.3 + h * j - (b ? h * 0.05 : 0); x.font = (b ? s * 0.64 : s) + "px wp" + l[0]; x.textBaseline = "alphabetic";
          var m = x.measureText(q); y += ((m.fontBoundingBoxAscent || s) - (m.fontBoundingBoxDescent || 0)) / 2; if (g < 0) x.strokeText(q, l[4], y); else x.fillText(q, l[4], y);
        });
      });
      return new Promise(function (ok, no) { c.toBlob(function (b) { if (b) ok(urls[key] = URL.createObjectURL(b)); else no(); }, "image/jpeg", 0.92); });
    });
  }
  function draw() {
    press(); grid.className = "wp-grid wp-" + size; grid.textContent = "";
    shown().forEach(function (w) {
      var li = document.createElement("li"), a = document.createElement("a"), i = document.createElement("img"), s = document.createElement("span");
      a.href = "#" + w.id; i.src = small(w); i.alt = ""; i.loading = "lazy"; i.decoding = "async"; i.width = SHAPE[size][0] / 3; i.height = SHAPE[size][1] / 3; s.textContent = w.name;
      a.appendChild(i); a.appendChild(s); li.appendChild(a); grid.appendChild(li);
    });
  }

  // ---------- one picture ----------
  function open(w) {
    cur = w; press(); status.textContent = ""; nameEl.textContent = w.name; about.href = "books.html#b/" + w.story; view.querySelector(".wp-seg").hidden = !!w.tones && w.tones.length < 2;
    img.width = SHAPE[size][0]; img.height = SHAPE[size][1]; img.alt = w.name + (words && w.line ? ". " + w.line.text + " " + w.line.book : ""); img.src = small(w);   // the preview first, then the picture itself
    var want = [size, tone, words].join(); picture(w).then(function (u) { if (cur === w && want === [size, tone, words].join()) img.src = u; }).catch(function () {});
    if (!view.open) { view.showModal(); save.focus(); }
  }
  function step(d) { var l = shown(), i = l.indexOf(cur), w = l[(i + d + l.length) % l.length]; if (w) { history.replaceState(history.state, "", "#" + w.id); open(w); } }
  function route() {   // the address holds the open picture, so Back closes it
    var id = decodeURIComponent(location.hash.slice(1)), w = shown().filter(function (x) { return x.id === id; })[0] || all.filter(function (x) { return x.id === id; })[0];
    if (!w) { cur = null; if (view.open) view.close(); return; }
    if (w.sizes.indexOf(size) < 0) { size = w.sizes[0]; draw(); }
    open(w);
  }
  function shut() { if (own) { own = false; history.back(); } else { history.replaceState(null, "", location.pathname); route(); } }

  function download() {
    var w = cur, file = "krishna-wallpaper-" + w.id + "-" + size + "-" + toneOf(w) + ".jpg";
    function give(u) { var a = document.createElement("a"); a.href = u; a.download = file; document.body.appendChild(a); a.click(); a.remove(); status.textContent = "Downloaded"; }
    save.disabled = true; status.textContent = "Downloading...";
    picture(w).then(give)
      .catch(function () { status.textContent = "It could not be downloaded. Check your internet and try again."; }).then(function () { save.disabled = false; });
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-wp-size],[data-wp-tone],[data-wp-line]"); if (!b) return; if (b.hasAttribute("data-wp-line")) words = b.getAttribute("data-wp-line") === "1";
    size = b.getAttribute("data-wp-size") || size; tone = b.getAttribute("data-wp-tone") || tone; draw(); if (cur) open(cur);
  });
  grid.addEventListener("click", function (e) { from = e.target.closest("a"); if (from) { own = true; from = from.getAttribute("href"); } });
  document.getElementById("wp-prev").addEventListener("click", function () { step(-1); });
  document.getElementById("wp-next").addEventListener("click", function () { step(1); });
  document.getElementById("wp-close").addEventListener("click", shut);
  save.addEventListener("click", download);
  view.addEventListener("cancel", function (e) { e.preventDefault(); shut(); });
  view.addEventListener("close", function () { var a = from && grid.querySelector('a[href="' + from + '"]'); if (a) a.focus(); });
  view.addEventListener("click", function (e) { if (e.target === view) shut(); });
  view.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { if (document.documentElement.classList.contains("tv")) return; e.preventDefault(); step(e.key === "ArrowRight" ? 1 : -1); } });
  var x0 = null, y0 = 0;
  view.addEventListener("touchstart", function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
  view.addEventListener("touchend", function (e) {
    if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1); else if (dy > 110 && Math.abs(dx) < 60) shut();
  }, { passive: true });
  window.addEventListener("hashchange", route);

  press();
  fetch(BASE + "index.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { all = d.wallpapers; document.getElementById("wp-note").hidden = true; draw(); route(); })
    .catch(function () { document.getElementById("wp-note").textContent = "The wallpapers could not be opened. Check your internet and try again."; });
})();
