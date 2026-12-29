// MEMBER PAGE: Songs & Prayers. Tables songbook + temple_program (members only). Texts are shown exactly as given.
(function () {
  "use strict";
  var D = window.ISKCON_DATA, list = document.getElementById("sb-list");
  if (!list || !D || !D.READY) return;
  var songs = [], program = [], tab = "temple";   // the page opens on the temple songs
  var pref = { spell: "dia", tr: "verse", size: 20, open: "own" };   // open: "own" = a song fills the screen, "here" = it opens in the list. big: the reader zoomed past the width of the screen
  try { var sv = JSON.parse(localStorage.getItem("sb_pref") || "{}"); for (var k in sv) pref[k] = sv[k]; } catch (e) {}
  function save() { try { localStorage.setItem("sb_pref", JSON.stringify(pref)); } catch (e) {} }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function sp(s) { s = String(s == null ? "" : s); return pref.spell === "plain" && window.PLAIN ? window.PLAIN(s) : s; }
  function T(s) { return esc(sp(s)); }
  function lines(s) { // lines that start with "~ " are a refrain: spaced and in italic
    var out = "", norm = [], ref = [];
    function fn() { if (norm.length) { out += norm.join("<br>"); norm = []; } }
    function fr() { if (ref.length) { out += '<span class="sb-refrain">' + ref.join("<br>") + "</span>"; ref = []; } }
    T(s).split("\n").forEach(function (l) { if (/^~\s?/.test(l)) { fn(); ref.push(l.replace(/^~\s?/, "")); } else { fr(); norm.push(l); } });
    fn(); fr(); return out;
  }
  // search key: forgives diacritics, spelling variants (Krsna / Krishna / Krisna), v/b, doubled letters
  function key(s) {
    s = String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    s = s.replace(/[^a-z]/g, "");
    s = s.replace(/sh/g, "s").replace(/ch/g, "c").replace(/([bdgjkptc])h/g, "$1").replace(/w/g, "v").replace(/b/g, "v").replace(/y/g, "j").replace(/ri(?=[^aeiou]|$)/g, "r").replace(/(.)\1+/g, "$1");
    return s;
  }
  function getTr(x) { if (!x) return ""; if (typeof x === "string") return x; return x.en || ""; }
  // a lyric line that was broken in the middle (a lone continuation word on its own line) is joined back, so lines never split
  function fixBroken(s) {
    var st = s.stanzas; if (!st || st.length < 2 || /Jaya Radha Madhava/i.test(s.title + " " + (s._orig || ""))) return;
    var cnt = {}, mode = 0, best = 0;
    st.forEach(function (x) { var n = String(x.text || "").split("\n").filter(function (l) { return l.trim(); }).length; cnt[n] = (cnt[n] || 0) + 1; if (cnt[n] > best) { best = cnt[n]; mode = n; } });
    st.forEach(function (x) {
      var ls = String(x.text || "").split("\n").filter(function (l) { return l.trim(); });
      if (ls.length <= mode) return;
      var avg = ls.reduce(function (a, l) { return a + l.length; }, 0) / ls.length, join = {}, left = ls.length;
      ls.map(function (l, i) { return { i: i, n: l.length }; }).filter(function (o) { return o.i > 0 && o.n < 0.6 * avg && !/…|\.\.\./.test(ls[o.i]); }).sort(function (a, b) { return a.n - b.n; }).forEach(function (o) { if (left > mode) { join[o.i] = 1; left--; } });
      var out = [];
      ls.forEach(function (l, i) { if (join[i]) out[out.length - 1] += " " + l.trim(); else out.push(l); });
      x.text = out.join("\n");
    });
  }
  function stanzasOf(s) {
    if (s.stanzas && s.stanzas.length) return s.stanzas;
    if (s.body_text) return String(s.body_text).split(/\n\s*\n/).map(function (t, i) { return { n: "", text: t.trim(), tr: null }; });
    return [];
  }
  function prep(s) {
    var st = stanzasOf(s), txt = [s.title, s.official_name, s.author, s.author_group, s.book].join(" ");
    if (s.official_name && !s._orig) { s._orig = s.title; s.title = s.official_name; } // show songs by their official name; the first line stays searchable
    s._st = st; s._k_title = key(s.title + " " + (s._orig || "") + " " + (s.official_name || "")); s._k_auth = key((s.author || "") + (s.author_group || ""));
    s._k_lines = key(st.map(function (x) { return x.text; }).join(" "));
    s._k_tr = key(st.map(function (x) { return getTr(x.tr); }).join(" ") + getTr(s.tr_all) + (s.translation_text || ""));
    s._first = st.length ? String(st[0].text).split("\n")[0] : "";
  }
  function trHtml(t) { return t ? '<div class="sb-tr">' + T(t) + "</div>" : ""; }
  var full = false;   // false while only the titles have arrived (first visit); the words follow a moment later
  function songHtml(s, own) {
    if (!full) return '<p class="sb-empty">Loading the words...</p>';
    var st = s._st, h = "", mode = pref.tr, any = false;
    var meta = [];
    if (s.author) meta.push(s.author);
    if (s._orig) meta.push(s._orig);
    if (s.book) meta.push(s.book);
    if (s.note) meta.push(s.note);
    var mh = meta.length ? '<div class="sb-meta">' + meta.map(function (m) { return "<span>" + T(m) + "</span>"; }).join("") + "</div>" : "";
    if (!own) h += mh;
    if (s.intro) h += '<div class="sb-intro">' + lines(s.intro) + "</div>";
    st.forEach(function (x) {
      h += '<div class="sb-stz">' + (x.n ? '<span class="sb-n">' + esc(x.n) + "</span>" : "") + '<div class="sb-text">' + lines(x.text) + "</div></div>";
      if (mode === "verse" && getTr(x.tr)) { h += trHtml(getTr(x.tr)); any = true; }
    });
    var whole = "";
    if (mode === "whole" || (mode === "verse" && !any)) {
      if (getTr(s.tr_all)) whole = getTr(s.tr_all);
      else if (s.translation_text) whole = s.translation_text;
      else if (mode === "whole") whole = st.map(function (x) { return getTr(x.tr) ? (x.n ? x.n + ") " : "") + getTr(x.tr) : ""; }).filter(Boolean).join("\n");
      if (whole) h += '<div class="sb-tr sb-tr-whole"><strong>Translation</strong><br>' + T(whole).replace(/\n/g, "<br>") + "</div>";
    }
    if (s.wfw && s.wfw.length) h += '<details class="sb-sub"><summary>Word for word</summary>' + s.wfw.map(function (w) { return '<p class="sb-wfw">' + (w.n ? esc(w.n) + ") " : "") + T(w.text) + "</p>"; }).join("") + "</details>";
    if (s.purport) h += '<details class="sb-sub"><summary>Purport</summary><p class="sb-purport">' + T(s.purport) + "</p></details>";
    return own ? h + mh : h;
  }
  function cardHtml(s, open, snippet) {
    return '<details class="sb-card" data-id="' + esc(s.id) + '"' + (open ? " open" : "") + '><summary><span class="sb-t">' + T(s.title) + '</span><span class="sb-c">' + T(s.author_group || "") + "</span>" + (snippet || s._orig ? '<span class="sb-snip">' + T(snippet || s._orig) + "</span>" : "") + '</summary><div class="sb-body"></div></details>';
  }
  function fillCard(d) { // draw a song's body the first time it opens (keeps the page fast)
    var b = d.querySelector(".sb-body"); if (!b || b.getAttribute("data-done") === pref.spell + pref.tr + full) return;
    var s = byId[d.getAttribute("data-id")]; if (!s) return;
    b.innerHTML = '<div class="sb-acts"><label class="sb-pick"><input type="checkbox" data-pick="' + esc(s.id) + '"' + (picked[s.id] ? " checked" : "") + '> Add to print list</label><button type="button" class="sb-pbtn" data-print-one="' + esc(s.id) + '">Print this song</button></div>' + songHtml(s);
    b.setAttribute("data-done", pref.spell + pref.tr + full); fit(b);
  }
  var byId = {}, picked = {};
  try { picked = JSON.parse(sessionStorage.getItem("sb_picked") || "{}"); } catch (e) {}
  function savePicked() { try { sessionStorage.setItem("sb_picked", JSON.stringify(picked)); } catch (e) {} bar(); }
  function pickedSongs() { return songs.filter(function (s) { return picked[s.id]; }); }
  function bar() {
    var n = Object.keys(picked).length, b = document.getElementById("sb-printbar");
    if (!b) { b = document.createElement("div"); b.id = "sb-printbar"; b.innerHTML = '<span id="sb-pcount"></span><button type="button" id="sb-pgo">Print the list</button><button type="button" id="sb-pall">Add all shown</button><button type="button" id="sb-pclr">Clear</button>'; document.body.appendChild(b); }
    b.style.display = n ? "flex" : "none"; document.getElementById("sb-pcount").textContent = n + " song" + (n === 1 ? "" : "s") + " in your print list";
  }

  // ---- print: a temple-guide block becomes a list of whole blocks (paragraph, quote, table, list ...) for the paginator
  function docItem(p) { return { kind: "doc", title: p.title, time: p.time_text || "", steps: p.steps || "", details: p.details || "", image: p.image_url || "", id: p.id }; }
  function docBlocks(d) {
    var out = [], st = String(d.steps || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
    if (d.image) out.push({ h: '<img class="pp-doc-img" src="' + esc(d.image) + '" alt="">' });
    if (st.length) out.push({ h: '<ol class="pp-ol">' + st.map(function (x) { return "<li>" + T(x) + "</li>"; }).join("") + "</ol>" });
    var ls = String(d.details || "").replace(/\r/g, "").trim().split("\n");
    if (/^#\s+/.test(ls[0])) ls.shift();
    function walk(ls) {
      var i = 0;
      while (i < ls.length) {
        var L = ls[i];
        if (/^##\+?\s+/.test(L)) { out.push({ h: '<h3 class="pp-sub">' + T(L.replace(/^##\+?\s+/, "")) + "</h3>", keepNext: true }); i++; }
        else if (/^\|/.test(L)) {
          var rows = []; while (i < ls.length && /^\|/.test(ls[i])) { rows.push(ls[i].replace(/^\|\s*/, "").split("|").map(function (c) { return c.trim(); })); i++; }
          out.push({ h: '<table class="pp-tab">' + rows.map(function (r, k) { return "<tr>" + r.map(function (c) { return (k === 0 ? "<th>" : "<td>") + T(c) + (k === 0 ? "</th>" : "</td>"); }).join("") + "</tr>"; }).join("") + "</table>" });
        } else if (/^@both\s*$/.test(L)) {
          i++; var cols = [], cur = null;
          while (i < ls.length && !/^@endboth\s*$/.test(ls[i])) { var cm = /^@(left|right)\s*(.*)$/.exec(ls[i]); if (cm) { cur = { head: cm[2], lines: [] }; cols.push(cur); } else if (cur) cur.lines.push(ls[i]); i++; }
          i++;
          out.push({ h: '<div class="pp-cols">' + cols.map(function (c) { return "<div><h4>" + T(c.head) + "</h4>" + c.lines.filter(function (x) { return x.trim(); }).map(function (x) { return '<p class="pp-p">' + T(x) + "</p>"; }).join("") + "</div>"; }).join("") + "</div>" });
        } else if (/^@song(open)?\s+/.test(L)) { var sg = byTitle(L.replace(/^@song(open)?\s+/, "").trim()); i++; if (sg) out.push({ song: sg }); }
        else if (/^>/.test(L)) {
          var qt = [], src = ""; while (i < ls.length && /^>/.test(ls[i])) { var x = ls[i].replace(/^>\s?/, ""); if (/^[\u2014\u2013-]\s*/.test(x) && qt.length) { src = x.replace(/^[\u2014\u2013-]\s*/, ""); i++; break; } else qt.push(x); i++; }
          out.push({ h: '<blockquote class="pp-q">' + T(qt.join(" ")) + (src ? "<cite>&mdash; " + T(src) + "</cite>" : "") + "</blockquote>" });
        } else if (/^-\s+/.test(L)) {
          var it = []; while (i < ls.length && /^-\s+/.test(ls[i])) { it.push(ls[i].replace(/^-\s+/, "")); i++; }
          out.push({ h: '<ul class="pp-ul">' + it.map(function (x) { return "<li>" + T(x) + "</li>"; }).join("") + "</ul>" });
        } else if (!L.trim() || /^(after|before) the songs?\s*:?\s*$/i.test(L.trim())) { i++; }
        else { var para = []; while (i < ls.length && ls[i].trim() && !/^(\||@song|@both|>|-\s|##)/.test(ls[i])) { para.push(ls[i]); i++; } out.push({ h: '<p class="pp-p">' + T(para.join("\n")).replace(/\n/g, "<br>") + "</p>" }); }
      }
    }
    walk(ls);
    return out;
  }
  var onFull = [];
  function printOpen(items, h) { if (full) window.SBPrint.open(items, h); else onFull.push(function () { window.SBPrint.open(items, h); }); }   // items are the same objects the words are added to
  function helpers() { return { T: T, lines: lines, getTr: getTr, pref: pref, docBlocks: docBlocks }; }
  // ---- each song opens on its own screen; lyric lines never wrap (the letters shrink to fit instead)
  var viewEl = null, viewId = null;
  function fit(box) {
    var base = pref.size || 20; box.style.setProperty("--sb", base + "px"); box.classList.toggle("sb-big", !!pref.big); if (pref.big) return;
    var cs = getComputedStyle(box), avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 6, widest = 0; if (avail < 60) return;
    [].forEach.call(box.querySelectorAll(".sb-text"), function (t) { var st = t.closest(".sb-stz"), n = st ? st.querySelector(".sb-n") : null; var w = t.scrollWidth + (n ? n.offsetWidth + 10 : 0); if (w > widest) widest = w; });
    if (widest > avail) box.style.setProperty("--sb", Math.max(7, Math.floor(base * avail / widest * 10) / 10) + "px");
  }
  function fitView() { var b = viewEl && viewEl.querySelector(".sb-vbody"); if (b) fit(b); [].forEach.call(list.querySelectorAll("details.sb-card[open] > .sb-body"), fit); }
  // two fingers: smaller, or larger than the screen is wide (only then a line continues on the next one)
  function shownSize(box) { return parseFloat(getComputedStyle(box).getPropertyValue("--sb")) || pref.size || 20; }
  function zoom(el, own) {
    if (!window.ISKCON_READER) return; var most = 48;
    function box() { return own ? el : list.querySelector("details.sb-card[open] > .sb-body"); }
    window.ISKCON_READER.pinch(el, { min: 9, max: 48, box: own ? function () { return viewEl; } : null, done: function () { save(); fitView(); },
      get: function () { var b = box(), t = pref.size, g = pref.big, now; if (!b) return t; now = shownSize(b); pref.big = false; pref.size = 48; fit(b); most = shownSize(b); pref.size = t; pref.big = g; fit(b); return now; },
      set: function (v) { pref.size = v; pref.big = v > most + .5; fitView(); } });
  }
  // side menu (side-menu.js) of an open song: the same three lists as the page itself
  var SIDE = window.ISKCON_SIDE;
  function ul(a) { return "<ul>" + a.map(function (s) { return '<li><a href="#" data-id="' + esc(s.id) + '">' + T(s.title) + "</a></li>"; }).join("") + "</ul>"; }
  function sideMenu(id) {
    if (!SIDE) return;
    var day = ordered().map(function (p) { var a = String(p.song_titles || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean).map(byTitle).filter(Boolean); return a.length ? "<h3>" + T(p.title) + "</h3>" + ul(a) : ""; }).join(""), g = byAuthor(), t = templeSongs();
    var tabs = [{ t: "temple", n: "Temple songs", h: "<h3>Pranama mantras</h3>" + ul(t.pranama) + "<h3>Temple program prayers</h3>" + ul(t.temple) }, { t: "program", n: "Temple program", h: day }, { t: "author", n: "By author", h: g.order.map(function (a) { return "<h3>" + T(a) + "</h3>" + ul(g.by[a]); }).join("") }].filter(function (x) { return x.h; });
    var on = Math.max(0, tabs.map(function (x) { return x.t; }).indexOf(tab)); if (tabs[on].h.indexOf('data-id="' + esc(id) + '"') < 0) on = tabs.length - 1;
    SIDE.set({ key: "songs/" + tab + pref.spell + songs.length + program.length, label: "Songs", full: true, on: on, here: id, tabs: tabs, find: found, ask: "Search songs", pick: function (a) { openView(a.getAttribute("data-id")); } });
  }
  // the side menu of the page itself: which list is shown, the way to its parts, and how the songs are shown. The search finds songs by name, author or any line.
  var TABS = [["temple", "Temple songs"], ["program", "Temple program"], ["author", "Songs by author"]];
  function pageMenu() {
    if (!SIDE || viewEl) return;
    function sel(id, name, val, o) { return "<label>" + name + ' <select id="' + id + '">' + o.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === val ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select></label>"; }
    var h = '<ul class="sb-lists">' + TABS.map(function (t) { return '<li><a href="#list-' + t[0] + '" data-t="' + t[0] + '">' + t[1] + "</a></li>"; }).join("") + "</ul>" + sideHtml() +
      '<h3>Display</h3><div class="sb-opts">' + sel("sb-open", "Open a song", pref.open, [["own", "On its own page"], ["here", "In the list"]]) + sel("sb-tr", "Translation", pref.tr, [["verse", "After each verse"], ["whole", "After the whole song"], ["off", "Hide"]]) + sel("sb-spell", "Spelling", pref.spell, [["dia", "With diacritics (K\u1e5b\u1e63\u1e47a)"], ["plain", "Without diacritics (Krishna)"]]) + "</div>";
    SIDE.set({ key: "page/" + h, keep: "page" + tab, label: "Songs and search", here: "#list-" + tab, tabs: [{ n: "Songs &amp; Prayers", h: h }], find: found, ask: "Search songs", pick: function (a) {
      var t = a.getAttribute("data-t"), j = a.getAttribute("data-jump"), id = a.getAttribute("data-id"), g = a.getAttribute("data-g");
      if (t) { tab = t; paint(); window.scrollTo(0, 0); return; }
      var n = j ? document.getElementById(j) : g !== null ? list.querySelectorAll("details.sb-group")[+g] : list.querySelector('details.sb-card[data-id="' + id + '"]');
      if (id && (pref.open !== "here" || !n)) { openView(id); return; }
      if (n) { n.open = true; n.scrollIntoView({ block: "start" }); }
    } });
  }
  document.addEventListener("change", function (e) {
    var k = { "sb-open": "open", "sb-tr": "tr", "sb-spell": "spell" }[e.target.id]; if (!k) return; pref[k] = e.target.value; save(); paint();
  });
  function openView(id, push) {
    var s = byId[id], more = !!viewEl; if (!s) return; if (viewEl) viewEl.remove();
    viewId = id; viewEl = document.createElement("div"); viewEl.id = "sb-view";
    viewEl.innerHTML = '<div class="sb-vbar">' + (SIDE ? SIDE.button("Songs and search") : "") + '<button type="button" class="sb-vback" data-vclose aria-label="Back">&larr; <span>Back</span></button><span class="sb-vtitle"><strong>' + T(s.title) + "</strong>" + (s.author_group && s.author_group !== s.title ? "<small>" + T(s.author_group) + "</small>" : "") + '</span><button type="button" class="rd-b rd-more" data-vmore aria-label="More" aria-haspopup="true" aria-expanded="false"></button><div class="sb-vmenu" hidden>' +
      '<label class="sb-pick"><input type="checkbox" data-pick="' + esc(s.id) + '"' + (picked[s.id] ? " checked" : "") + '> Add to print list</label><button type="button" data-print-one="' + esc(s.id) + '">Print this song</button><button type="button" data-vhere>Open songs in the list instead</button></div></div><div class="sb-vbody">' + songHtml(s, true) + "</div>";
    document.body.appendChild(viewEl); document.body.classList.add("sb-viewing"); viewEl.scrollTop = 0;
    if (push !== false) { try { history[more ? "replaceState" : "pushState"]({ sbv: id }, ""); } catch (e) {} }   // from song to song: Back still returns to the list
    sideMenu(id); fitView(); zoom(viewEl.querySelector(".sb-vbody"), true);
  }
  function closeView(quiet) { if (!viewEl) return; viewEl.remove(); viewEl = null; viewId = null; document.body.classList.remove("sb-viewing"); pageMenu(); }
  window.addEventListener("popstate", function () { if (viewEl) closeView(true); });
  window.addEventListener("resize", fitView); zoom(list);
  document.addEventListener("click", function (e) {
    var sm = e.target.closest("#sb-list details.sb-card > summary"); if (sm && pref.open !== "here") { e.preventDefault(); openView(sm.parentNode.getAttribute("data-id")); return; }
    if (e.target.closest("[data-vclose]")) { if (history.state && history.state.sbv) history.back(); else closeView(); return; }
    var vm = viewEl && viewEl.querySelector(".sb-vmenu"), mb = e.target.closest("[data-vmore]");
    if (vm && (mb || !e.target.closest(".sb-vmenu"))) { vm.hidden = mb ? !vm.hidden : true; viewEl.querySelector("[data-vmore]").setAttribute("aria-expanded", vm.hidden ? "false" : "true"); }
    if (e.target.closest("[data-vhere]")) {
      var id = viewId; pref.open = "here"; save(); if (history.state && history.state.sbv) history.back(); else closeView();
      setTimeout(function () { var d = list.querySelector('details.sb-card[data-id="' + id + '"]'); if (d) { d.open = true; d.scrollIntoView({ block: "start" }); } }, 200);
    }
  }, true);
  document.addEventListener("click", function (e) {
    var one = e.target.closest("[data-print-one]"); if (one) { var s1 = byId[one.getAttribute("data-print-one")]; if (s1 && window.SBPrint) printOpen([s1], helpers()); return; }
    if (e.target.id === "sb-pgo") { var ps = pickedSongs(); if (ps.length && window.SBPrint) printOpen(ps, helpers()); }
    if (e.target.id === "sb-pclr") { picked = {}; savePicked(); [].forEach.call(document.querySelectorAll("[data-pick]"), function (c) { c.checked = false; }); }
    if (e.target.id === "sb-pall") { [].forEach.call(list.querySelectorAll("details.sb-card"), function (d) { picked[d.getAttribute("data-id")] = 1; }); savePicked(); [].forEach.call(document.querySelectorAll("[data-pick]"), function (c) { c.checked = !!picked[c.getAttribute("data-pick")]; }); }
  });
  document.addEventListener("change", function (e) { var c = e.target.closest && e.target.closest("[data-pick]"); if (!c) return; var id = c.getAttribute("data-pick"); if (c.checked) picked[id] = 1; else delete picked[id]; savePicked(); });
  function byTitle(t) { var k = key(t); for (var i = 0; i < songs.length; i++) if (key(songs[i].title) === k || (songs[i]._orig && key(songs[i]._orig) === k)) return songs[i]; return null; }

  // Guide text markup (temple_program.details): first line "# Title"; "## Heading" = a collapsed section, "##+ Heading" = a section open by default;
  // "@song Title" = that song from the book (collapsed); "> quote" then ">— source"; "- " bullet lines; "| a | b" table rows (first row = header); blank line = new paragraph.
  function blockHtml(ls) {
    var h = "", i = 0;
    while (i < ls.length) {
      var L = ls[i];
      if (/^\|/.test(L)) {
        var rows = []; while (i < ls.length && /^\|/.test(ls[i])) { rows.push(ls[i].replace(/^\|\s*/, "").split("|").map(function (c) { return c.trim(); })); i++; }
        h += '<div class="sb-tw"><table class="sb-dt">' + rows.map(function (r, k) { return "<tr>" + r.map(function (c) { return (k === 0 ? "<th>" : "<td>") + T(c) + (k === 0 ? "</th>" : "</td>"); }).join("") + "</tr>"; }).join("") + "</table></div>";
      } else if (/^@both\s*$/.test(L)) {
        i++; var cols = [], cur = null;
        while (i < ls.length && !/^@endboth\s*$/.test(ls[i])) {
          var cm = /^@(left|right)\s*(.*)$/.exec(ls[i]);
          if (cm) { cur = { head: cm[2], lines: [] }; cols.push(cur); } else if (cur) cur.lines.push(ls[i]);
          i++;
        }
        i++;
        h += '<div class="sb-cols">' + cols.map(function (c) { return '<div class="sb-col"><h4>' + T(c.head) + "</h4>" + blockHtml(c.lines) + "</div>"; }).join("") + "</div>";
      } else if (/^@song(open)?\s+/.test(L)) {
        var op = /^@songopen/.test(L), sg = byTitle(L.replace(/^@song(open)?\s+/, "").trim()); i++;
        if (sg) h += cardHtml(sg, op);
      } else if (/^>/.test(L)) {
        var qt = [], src = ""; while (i < ls.length && /^>/.test(ls[i])) { var x = ls[i].replace(/^>\s?/, ""); if (/^[\u2014\u2013-]\s*/.test(x) && qt.length) { src = x.replace(/^[\u2014\u2013-]\s*/, ""); i++; break; } else qt.push(x); i++; }
        h += '<blockquote class="sb-q">' + T(qt.join(" ")) + (src ? "<cite>&mdash; " + T(src) + "</cite>" : "") + "</blockquote>";
      } else if (/^-\s+/.test(L)) {
        var it = []; while (i < ls.length && /^-\s+/.test(ls[i])) { it.push(ls[i].replace(/^-\s+/, "")); i++; }
        h += '<ul class="sb-bl">' + it.map(function (x) { return "<li>" + T(x) + "</li>"; }).join("") + "</ul>";
      } else if (!L.trim()) { i++; }
      else {
        var para = []; while (i < ls.length && ls[i].trim() && !/^(\||@song|@both|>|-\s)/.test(ls[i])) { para.push(ls[i]); i++; }
        h += "<p>" + T(para.join("\n")).replace(/\n/g, "<br>") + "</p>";
      }
    }
    return h;
  }
  var isAdmin = false;
  function editLink(label) { return isAdmin ? ' <a class="sb-edit" href="admin.html#songs" data-edit="program">&#9998; ' + label + "</a>" : ""; }
  function noWhy(p) { return isAdmin && !/^>/m.test(String(p.details || "")) && !/^[^>#@|\-\n][^\n]{120,}/m.test(String(p.details || "")) ? '<p class="sb-nowhy">Admin note: this block has no explanation yet. Use Edit to add one (quote the source).</p>' : ""; }
  // ---- The daily excerpt of Sri Namamrta: part of the temple program, after Siksastakam. One excerpt a day, in the order of the book (books/sri-namamrta/daily.json, made by tools/convert_namamrta.py).
  // Each reader has their own place: n = how many excerpts are read, d = the day the last one was read, t = when this was saved. It moves on only after "Done", so a skipped day loses nothing.
  // The place is kept in this browser and in the reader's own account (user_metadata.reading), so it follows them to their other devices. The newest one counts.
  var DAILY = "sri-namamrta", DAYBOX = '<div class="sb-day"></div>', dayUid = "", dayPl = null, dayFiles = {};
  function flat(s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function isNam(s) { return /namamrta/i.test(flat(s)); }
  function dayLoad(path, ver) {
    if (dayFiles[path]) return dayFiles[path];
    var p = window.ISKCON_BOOKLOADER ? Promise.resolve(window.ISKCON_BOOKLOADER(path, ver)) : fetch((window.ISKCON_MEDIA_BOOKS || "https://media.iskconjuja.co.ke/books/") + path + (ver ? "?v=" + encodeURIComponent(ver) : "")).then(function (r) { if (!r.ok) throw new Error(path + " " + r.status); return r.json(); });
    dayFiles[path] = p; p.catch(function () { delete dayFiles[path]; }); return p;
  }
  function localDay() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function goodPlace(x) { return x && x.n >= 0 && x.t > 0 ? { n: Math.floor(+x.n), d: String(x.d || ""), t: +x.t } : null; }
  function dayLocal(v) {
    try { if (v) localStorage.setItem("bk_day_" + dayUid, JSON.stringify(v)); return goodPlace(JSON.parse(localStorage.getItem("bk_day_" + dayUid) || "null")); } catch (e) { return null; }
  }
  function dayCloud(v) { var o = {}; o[DAILY] = v; return D.client.auth.updateUser({ data: { reading: o } }).then(function (r) { if (r.error) throw r.error; }); }
  function dayPlace() {
    return D.client.auth.getSession().then(function (s) {
      dayUid = (s.data && s.data.session && s.data.session.user.id) || "";
      return D.client.auth.getUser();
    }).then(function (r) { if (r.error || !r.data.user) throw r.error; return goodPlace(((r.data.user.user_metadata || {}).reading || {})[DAILY]) || { n: 0, d: "", t: 0 }; }).then(function (c) {
      var l = dayLocal();
      if (l && l.t > c.t) { dayCloud(l).catch(function () {}); return l; }   // read while offline: send it now
      if (c.t) dayLocal(c);
      return c;
    }, function () { return dayLocal() || dayPl || { n: 0, d: "", t: 0 }; }).then(function (x) { return (dayPl = dayPl && dayPl.t > x.t ? dayPl : x); });
  }
  function dayFill(box) {
    if (box.getAttribute("data-day") === localDay()) return;
    box.setAttribute("data-day", localDay()); box.innerHTML = '<p class="sb-empty">Loading...</p>';
    dayLoad("index.json").then(function (ix) {
      var book = ((ix && ix.books) || []).filter(function (b) { return b.slug === DAILY; })[0]; if (!book) throw new Error("no book");
      return Promise.all([dayLoad(DAILY + "/daily.json", book.v), dayLoad(DAILY + "/book.json", book.v), dayPlace()]).then(function (r) {
        var days = r[0].days, n = days.length, pl = r[2], done = pl.d === localDay() && pl.n > 0, i = (done ? pl.n - 1 : pl.n) % n, d = days[i], sec = r[1].sections[d[0]];
        return dayLoad(DAILY + "/" + sec.file, book.v).then(function (rows) {
          function P(s) { return "<p>" + T(s).replace(/\n\s*\n/g, "</p><p>").replace(/\n/g, "<br>") + "</p>"; }
          var it = rows[d[1]], h = "";
          d[6].forEach(function (k) { var x = rows[k]; if (x.heading) h += "<h3>" + T(x.heading) + "</h3>"; if (x.body) h += '<div class="sb-day-open">' + P(x.body) + "</div>"; });
          if (it.heading) h += "<h3>" + T(it.heading) + "</h3>";
          h += P((it.body || "").split("\n\n").slice(d[2], d[3] + 1).join("\n\n"));
          var ok = '<strong class="sb-day-ok" role="status">&#10003; Read today</strong>';
          box.innerHTML = '<p class="sb-day-src">' + T(sec.name) + (d[5] > 1 ? " (" + d[4] + " of " + d[5] + ")" : "") + "</p>" + h + '<p class="sb-day-act">' + (done ? ok : '<button type="button" class="sb-pbtn">Done</button>') + "</p>";
          var b = box.querySelector("button");
          if (b) b.addEventListener("click", function () {
            dayPl = { n: i + 1, d: localDay(), t: Date.now() }; dayLocal(dayPl); b.outerHTML = ok;
            dayCloud(dayPl).catch(function () {});   // without internet the place is safe in this browser and is sent later
          });
        });
      });
    }).catch(function () { box.removeAttribute("data-day"); box.innerHTML = '<p class="sb-empty">This could not be loaded right now. Please try again later.</p>'; });
  }
  list.addEventListener("toggle", function (e) {
    if (!e.target.open || !e.target.classList || !e.target.classList.contains("sb-sec")) return;
    var b = e.target.querySelector(".sb-day"); if (b) dayFill(b);
  }, true);
  var goDay = location.hash === "#namamrta";   // old links to the reading open it here
  function openDay() {
    var b = goDay && list.querySelector(".sb-day"); if (!b) return; goDay = false;
    for (var d = b.closest("details"); d; d = d.parentNode.closest("details")) d.open = true;
    b.closest(".sb-sec").scrollIntoView({ block: "center" });
  }

  function detailsHtml(p) {
    var t = String(p.details || "").replace(/\r/g, "").trim(); if (!t && !p.image_url) return "";
    var ls = t.split("\n"), title = "More details";
    if (/^#\s+/.test(ls[0])) { title = ls.shift().replace(/^#\s+/, ""); }
    var h = "";
    if (p.image_url) h += '<img class="sb-dimg" src="' + esc(p.image_url) + '" alt="' + esc(title) + '" loading="lazy">';
    var parts = [], cur = { head: null, open: false, lines: [] };
    ls.forEach(function (L) {
      var m = /^##(\+?)\s+(.*)$/.exec(L);
      if (m) { parts.push(cur); cur = { head: m[2], open: !!m[1], lines: [] }; } else cur.lines.push(L);
    });
    parts.push(cur);
    parts.forEach(function (x) {
      if (x.head === null) h += blockHtml(x.lines);
      else h += '<details class="sb-sub sb-sec"' + "" + "><summary>" + T(x.head) + "</summary>" + blockHtml(x.lines) + (isNam(x.head) ? DAYBOX : "") + "</details>";
    });
    if (/siksastaka|sikshashtaka/i.test(flat(p.title)) && !parts.some(function (x) { return isNam(x.head); })) h += '<details class="sb-sub sb-sec"><summary>Sri Namamrta</summary>' + DAYBOX + "</details>";
    return '<details class="sb-sub sb-det" open><summary>' + T(title) + "</summary>" + h + "</details>";
  }
  function ordered() { return window.PROGORDER ? window.PROGORDER(program) : program; }
  // the whole temple program is a ready, designed booklet (A4 sheets, print double-sided, fold and staple)
  function bookletDialog() {
    var old = document.getElementById("sb-bk"); if (old) old.remove();
    var d = document.createElement("div"); d.id = "sb-bk";
    d.innerHTML = '<div class="sb-bk-box"><h3>Print the temple program booklet</h3><p>A ready, designed booklet: Mangala-arati, Guru-puja and the evening program. Print it on A4, <b>double-sided, flip on the short edge</b>, at 100% (not &ldquo;fit to page&rdquo;). Then fold the sheets in half and staple.</p><p class="sb-bk-btns"><button type="button" id="sb-bk-open">Open the booklet (PDF)</button><button type="button" id="sb-bk-close">Close</button></p></div>';
    document.body.appendChild(d);
    d.addEventListener("click", function (e) {
      if (e.target === d || e.target.id === "sb-bk-close") d.remove();
      if (e.target.id === "sb-bk-open") { window.open("booklets/temple-program-booklet.pdf", "_blank"); }
    });
  }
  function viewProgram() {
    if (!program.length) return '<p class="sb-empty">The temple program guide is being prepared.</p>';
    return '<p class="sb-allbtns"><button type="button" data-all="open">Open all</button> <button type="button" data-all="close">Close all</button> <button type="button" data-print-all="1">Print everything shown</button></p><div class="sb-cards">' + ordered().map(function (p) {
      var steps = String(p.steps || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
      var sg = String(p.song_titles || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean).map(byTitle).filter(Boolean);
      return '<details class="sb-prog sb-block" id="sbp-' + esc(p.id) + '"><summary><span class="sb-time">' + T(p.time_text || "") + '</span><span class="sb-bt">' + T(p.title) + "</span></summary><div class=\"sb-pbody\"><p class=\"sb-editrow\"><button type=\"button\" class=\"sb-pbtn\" data-print-block=\"1\">Print this block</button> " + editLink("Edit this block") + "</p>" + noWhy(p) +
        (steps.length ? '<ol class="sb-printsteps">' + steps.map(function (x) { return "<li>" + T(x) + "</li>"; }).join("") + "</ol>" : "") + detailsHtml(p) +
        sg.map(function (s) { return cardHtml(s, false); }).join("") + "</div></details>";
    }).join("") + "</div>";
  }
  // The temple songs, without the Prema-dhvani (it stands in the temple program) and with one Prasada-sevaya only (both stay in the search and by author).
  function templeSongs() {
    var a = songs.filter(function (s) { return !/premadvani/.test(s._k_title); });
    var pr = a.filter(function (s) { return /prasadasev/.test(s._k_title); }), keep = pr.filter(function (s) { return !/2|\bii\b/i.test(s.title); })[0] || pr[0];
    a = a.filter(function (s) { return pr.indexOf(s) < 0 || s === keep; });
    return { pranama: a.filter(function (s) { return s.section === "pranama"; }), temple: a.filter(function (s) { return s.section === "temple"; }) };
  }
  function viewTemple() {
    var t = templeSongs();
    return '<h2 class="sb-h">Pranama mantras</h2>' + t.pranama.map(function (s) { return cardHtml(s); }).join("") + '<h2 class="sb-h">Temple program prayers</h2>' + t.temple.map(function (s) { return cardHtml(s); }).join("");
  }
  function byAuthor() {
    var g = {}, order = [];
    songs.filter(function (s) { return s.section !== "pranama"; }).forEach(function (s) { var a = s.author_group || "Author not given"; if (!g[a]) { g[a] = []; order.push(a); } g[a].push(s); });
    order.sort(function (x, y) { return g[y].length - g[x].length || x.localeCompare(y); });
    var ng = order.indexOf("Author not given"); if (ng >= 0) { order.splice(ng, 1); order.push("Author not given"); }
    return { by: g, order: order };
  }
  function viewAuthor() {
    var x = byAuthor(), g = x.by, order = x.order;
    return order.map(function (a) { return '<details class="sb-group"><summary>' + T(a) + ' <span class="sb-count">' + g[a].length + "</span></summary>" + g[a].map(function (s) { return cardHtml(s); }).join("") + "</details>"; }).join("");
  }
  function found(qq) {
    var k = key(qq); if (!k) return "";
    var hits = [];
    songs.forEach(function (s) {
      var sc = 0, snip = "";
      if (s._k_title.indexOf(k) >= 0) sc = 100 - Math.min(40, s._k_title.indexOf(k));
      else if (s._k_auth.indexOf(k) >= 0) sc = 60;
      else if (s._k_lines.indexOf(k) >= 0) { sc = s._first && key(s._first).indexOf(k) >= 0 ? 80 : 50;
        for (var i = 0; i < s._st.length; i++) { var ls = String(s._st[i].text).split("\n"); for (var j = 0; j < ls.length; j++) if (key(ls[j]).indexOf(k) >= 0) { snip = ls[j]; i = 1e9; break; } } }
      else if (s._k_tr.indexOf(k) >= 0) sc = 20;
      if (sc) hits.push([sc, s, snip]);
    });
    hits.sort(function (a, b) { return b[0] - a[0]; });
    if (!hits.length) return '<p class="sb-empty">Nothing matches. Try fewer letters or another spelling.</p>';
    return "<h3>" + hits.length + " found</h3><ul>" + hits.slice(0, 60).map(function (h) { return '<li><a href="#" data-id="' + esc(h[1].id) + '"><span>' + T(h[1].title) + "<small>" + T(h[2] || h[1].author_group || "") + "</small></span></a></li>"; }).join("") + "</ul>";
  }
  // the way to the parts of the list that is shown (in the side menu)
  function sideHtml() {
    if (tab === "program" && program.length) {
      var o = ordered(), gen = o.filter(function (p) { return window.PROGORDER ? window.PROGORDER.minutes(p.time_text) < 0 : !/\d/.test(p.time_text || ""); }), day = o.filter(function (p) { return gen.indexOf(p) < 0; });
      function stepsOf(p) { var o = document.getElementById("sbp-" + p.id); if (!o || !o.open) return ""; var st = String(p.steps || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean); return st.length ? '<ol class="sb-sidesteps">' + st.map(function (x) { return "<li>" + T(x) + "</li>"; }).join("") + "</ol>" : ""; }
      function li(p) { return '<li><a href="#sbp-' + esc(p.id) + '" data-jump="sbp-' + esc(p.id) + '"><span>' + T(p.title) + (p.time_text && day.indexOf(p) >= 0 ? "<small>" + T(p.time_text.replace(/^[A-Z ]*(?=\d)/, "").replace(/\s*\(.*$/, "")) + "</small>" : "") + "</span></a>" + stepsOf(p) + "</li>"; }
      return "<h3>General</h3><ul>" + gen.map(li).join("") + "</ul><h3>Through the day</h3><ul>" + day.map(li).join("") + "</ul>";
    }
    if (tab === "temple") { var t = templeSongs(); return "<h3>Pranama mantras</h3>" + ul(t.pranama) + "<h3>Temple program prayers</h3>" + ul(t.temple); }
    if (tab === "author") return "<h3>Authors</h3><ul>" + byAuthor().order.map(function (a, i) { return '<li><a href="#" data-g="' + i + '">' + T(a) + "</a></li>"; }).join("") + "</ul>";
    return "";
  }
  list.addEventListener("click", function (e) {
    var b = e.target.closest("[data-all]"); if (!b) return;
    var o = b.getAttribute("data-all") === "open";
    list.querySelectorAll("details.sb-block, details.sb-sec").forEach(function (d) { d.open = o; });
  });

  // ---- printing: any part or the whole page; closed sections are opened for the printout and put back afterwards
  var printHead = document.createElement("div");
  printHead.className = "sb-printhead";
  printHead.innerHTML = '<img src="images/prabhupada-sitting.webp" alt="Srila Prabhupada"><div><div class="sb-ph1">' + (window.ISKCON_JUJA_OFF ? "ISKCON" : "ISKCON Juja") + '</div><div class="sb-ph2">Founder-Acharya of the International Society for Krishna Consciousness<br><strong>His Divine Grace A.C. Bhaktivedanta Swami Prabhupada</strong></div></div>';
  var printFoot = document.createElement("div");
  printFoot.className = "sb-printfoot";
  printFoot.textContent = "Hare Krishna Hare Krishna Krishna Krishna Hare Hare \u00b7 Hare Rama Hare Rama Rama Rama Hare Hare";
  document.body.insertBefore(printHead, document.body.firstChild);
  document.body.appendChild(printFoot);
  var wasOpen = [];
  function openAllIn(root) {
    wasOpen = [];
    root.querySelectorAll("details").forEach(function (d) { wasOpen.push([d, d.open]); d.open = true; });
  }
  function restore() {
    wasOpen.forEach(function (x) { x[0].open = x[1]; });
    wasOpen = [];
    document.body.removeAttribute("data-printing");
    list.querySelectorAll(".sb-print-target").forEach(function (e) { e.classList.remove("sb-print-target"); });
  }
  function printScope(target) {
    if (target) { document.body.setAttribute("data-printing", "part"); target.classList.add("sb-print-target"); openAllIn(target); }
    else { document.body.setAttribute("data-printing", "all"); openAllIn(list); }
    setTimeout(function () { window.print(); }, 150);
  }
  window.addEventListener("afterprint", restore);
  window.addEventListener("beforeprint", function () { if (!wasOpen.length) openAllIn(list); });
  list.addEventListener("click", function (e) {
    var pb = e.target.closest("[data-print-block]"); if (!pb) return;
    e.preventDefault(); var bid = pb.closest(".sb-block").id.replace("sbp-", ""), row = program.filter(function (x) { return String(x.id) === bid; })[0]; var bs = row ? String(row.song_titles || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean).map(byTitle).filter(Boolean) : [];
    if (bs.length && window.SBPrint) printOpen(bs, helpers()); // a block with songs prints only its songs, in order, without the general information
    else if (row && window.SBPrint) printOpen([docItem(row)], helpers()); else printScope(pb.closest(".sb-block"));
  });
  list.addEventListener("click", function (e) {
    if (e.target.closest("[data-print-all]")) { e.preventDefault(); bookletDialog(); }
  });
  list.addEventListener("toggle", function (e) { if (/sb-(block|sec)/.test(e.target.className)) { pageMenu(); if (e.target.open) fitView(); } }, true);   // the steps of an open block stand in the side menu
  function paint() {
    var was = [].map.call(list.querySelectorAll("details.sb-card[open]"), function (d) { return d.getAttribute("data-id"); });
    var blocks = [].map.call(list.querySelectorAll("details.sb-block[open]"), function (d) { return d.id; });
    var dayOpen = !!list.querySelector(".sb-sec[open] .sb-day");   // the reading stays open when the page is drawn again
    list.style.setProperty("--sb", pref.size + "px");
    document.getElementById("sb-h1").textContent = TABS.filter(function (t) { return t[0] === tab; })[0][1];
    list.innerHTML = tab === "program" ? viewProgram() : tab === "temple" ? viewTemple() : viewAuthor();
    was.forEach(function (id) { var d = list.querySelector('details.sb-card[data-id="' + id + '"]'); if (d) d.open = true; });
    blocks.forEach(function (id) { var d = document.getElementById(id); if (d) d.open = true; });
    var db = dayOpen && list.querySelector(".sb-day"); if (db) db.closest(".sb-sec").open = true;
    [].forEach.call(list.querySelectorAll("details.sb-card[open]"), fillCard); pageMenu();
  }
  list.addEventListener("toggle", function (e) { if (e.target.classList && e.target.classList.contains("sb-card") && e.target.open) fillCard(e.target); }, true);

  function load(from, cols, order) {
    return D.client.from(from).select(cols).eq("published", true).order(order[0]).order(order[1] || order[0]);
  }
  // Fast opening. A copy of the songs is kept in this browser and shown at once; the newest version is fetched behind it and replaces it only if something changed.
  // On the first visit the titles and the guide come first, and the words of the songs a moment later. Signing out removes the copy (data.js).
  var CK = "sb_cache_v1", LIGHT = "id,title,section,author,author_group,official_name,book,temple_order,sort_order", saved = null, shown = false;
  function take(rows, prog, isFull) {
    var old = byId; byId = {}; full = isFull; program = prog || [];
    songs = (rows || []).map(function (r) { var o = old[r.id] || {}; delete o._orig; for (var k in r) o[k] = r[k]; return o; });
    songs.forEach(fixBroken);
    songs.sort(function (a, b) { return (a.temple_order == null ? 9999 : a.temple_order) - (b.temple_order == null ? 9999 : b.temple_order) || (a.sort_order - b.sort_order); });
    songs.forEach(function (s) { byId[s.id] = s; prep(s); });
  }
  function show() {
    if (goDay && program.length) tab = "program"; else if (!program.length && tab === "program") tab = "temple";
    shown = true; paint(); bar();
    if (viewEl) openView(viewId, false);
    openDay();
  }
  // the words arrived after the titles: fill in what is open, without closing anything the reader opened
  function fillWords() {
    [].forEach.call(list.querySelectorAll("details.sb-card[open]"), fillCard);
    if (viewEl) openView(viewId, false);
    onFull.splice(0).forEach(function (f) { f(); });
  }
  try { saved = localStorage.getItem(CK); if (saved) { var sc = JSON.parse(saved); if (sc[0].length) { take(sc[0], sc[1], true); show(); } else saved = null; } } catch (e) { saved = null; }
  var pLight = saved ? null : load("songbook", LIGHT, ["temple_order", "sort_order"]).then(function (x) { return x; });
  var pProg = load("temple_program", "id,sort_order,time_text,title,steps,song_titles,details,image_url", ["sort_order"]).then(function (x) { return x; });   // .then: ask only once
  var pFull = Promise.resolve(saved ? null : pLight).catch(function () {}).then(function () { return load("songbook", "id,title,section,author,author_group,official_name,book,note,intro,stanzas,tr_all,purport,wfw,body_text,translation_text,temple_order,sort_order", ["temple_order", "sort_order"]); });
  if (!saved) Promise.all([pLight, pProg]).then(function (r) {
    if (full || shown || r[0].error || r[1].error) return;
    take(r[0].data, r[1].data, false); show();
  }).catch(function () {});
  Promise.all([pFull, pProg]).then(function (r) {
    if (r[0].error) { if (!shown || !full) list.innerHTML = '<p class="sb-empty">This could not be loaded right now. Please try again later.</p>'; return; }
    var prog = r[1].error && saved ? JSON.parse(saved)[1] : (r[1] && r[1].data) || [];
    var txt = JSON.stringify([r[0].data || [], prog]);   // before take(), which changes the rows
    if (txt === saved) return;
    var titlesOnly = shown && !full;
    take(r[0].data, prog, true);
    if (titlesOnly) fillWords(); else show();
    try { if (songs.length) localStorage.setItem(CK, txt); else localStorage.removeItem(CK); } catch (e) {}
  }).catch(function () { if (!shown) list.innerHTML = '<p class="sb-empty">This could not be loaded right now. Please try again later.</p>'; }).then(function () {
    try { D.client.rpc("is_admin").then(function (a) { if (a && a.data === true) { isAdmin = true; paint(); } }); } catch (e) {}
  });
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("[data-edit]"); if (a) { try { sessionStorage.setItem("adm-open-tab", a.getAttribute("data-edit")); } catch (x) {} } });
})();
