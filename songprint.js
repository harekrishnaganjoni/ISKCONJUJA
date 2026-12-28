// MEMBER PAGE: print songs. Chooses page size and layout, prepares the pages, shows how to print them.
// Pages are measured in the browser, so the page-by-page and booklet orders are exact. White paper only (saves ink).
(function () {
  "use strict";
  var SIZES = { A4: [210, 297], A5: [148, 210], A6: [105, 148], Letter: [216, 279], "Half-letter": [140, 216] };
  var BOOK = { A5: ["A4", 148, 210], A6: ["A5", 105, 148], "Half-letter": ["Letter", 140, 216] }; // page size -> sheet name
  var H = null, root = null;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }

  function metaOf(s) { // line 1: name (+ section); line 2: author and names; line 3: book and note
    var T = H.T, book = s.book || "", sect = "", mm = /\(Section:\s*([^)]*)\)/.exec(book);
    if (mm) { sect = mm[1].trim(); book = book.replace(mm[0], "").trim(); }
    return { sect: sect, l2: [s.author, s.official_name].filter(Boolean).map(T).join(" · "), l3: [book, s.note].filter(Boolean).map(T).join(" · ") };
  }
  function songSec(s, o, sub) { // {kind:"song", head, blocks[]}: the title block is centred and never in a column
    var T = H.T, tr = o.tr, meta = metaOf(s), head = "";
    if (sub) head = '<h3 class="pp-sub">' + T(s.title) + (o.trOnly ? " (translation)" : "") + "</h3>";
    else {
      head = '<h2 class="pp-title">' + T(s.title) + (o.trOnly ? " (translation)" : "") + (meta.sect && !o.trOnly ? ' <span class="pp-sect">· ' + T(meta.sect) + "</span>" : "") + "</h2>";
      if (!o.trOnly && o.meta) { if (meta.l2) head += '<p class="pp-meta">' + meta.l2 + "</p>"; if (meta.l3) head += '<p class="pp-meta">' + meta.l3 + "</p>"; }
      if (s.intro && !o.trOnly && o.meta) head += '<p class="pp-intro">' + H.lines(s.intro) + "</p>";
    }
    var b = [], any = false;
    s._st.forEach(function (x) {
      var t = H.getTr(x.tr), h;
      if (o.trOnly) { if (!t) return; h = '<div class="pp-stz">' + (x.n ? '<span class="pp-n">' + esc(x.n) + "</span>" : "") + '<div class="pp-text pp-trtext">' + T(t) + "</div></div>"; }
      else { h = '<div class="pp-stz">' + (x.n ? '<span class="pp-n">' + esc(x.n) + "</span>" : "") + '<div class="pp-text' + (tr === "verse" && t ? " pp-b" : "") + '">' + H.lines(x.text) + "</div></div>"; if (tr === "verse" && t) { h += '<p class="pp-tr">' + T(t) + "</p>"; any = true; } }
      b.push(h);
    });
    var nst = b.length;
    if (!o.trOnly && tr !== "off" && (tr === "whole" || !any)) {
      var w = H.getTr(s.tr_all) || s.translation_text || (tr === "whole" ? s._st.map(function (x) { return H.getTr(x.tr) ? (x.n ? x.n + ") " : "") + H.getTr(x.tr) : ""; }).filter(Boolean).join("\n") : "");
      if (w) b.push('<p class="pp-tr pp-whole"><strong>Translation</strong><br>' + T(w).replace(/\n/g, "<br>") + "</p>");
    }
    if (!o.trOnly && o.extras && s.wfw && s.wfw.length) b.push('<p class="pp-tr"><strong>Word for word</strong></p>' + s.wfw.map(function (w) { return '<p class="pp-tr">' + (w.n ? esc(w.n) + ") " : "") + T(w.text) + "</p>"; }).join(""));
    if (!o.trOnly && o.extras && s.purport) splitSentences(s.purport).forEach(function (c, i) { b.push('<p class="pp-tr">' + (i === 0 ? "<strong>Purport</strong><br>" : "") + T(c) + "</p>"); });
    return { kind: "song", sub: !!sub, head: head, blocks: b, nst: nst, plain: nst === b.length };
  }
  function docSecs(d, o) { // a temple-guide block: text sections and song sections, in order
    var T = H.T, out = [], cur = { kind: "text", head: '<h2 class="pp-title">' + T(d.title) + "</h2>" + (d.time ? '<p class="pp-meta">' + T(d.time) + "</p>" : ""), blocks: [] };
    function flush() { if (cur && (cur.blocks.length || cur.head)) out.push(cur); cur = null; }
    H.docBlocks(d).forEach(function (b) {
      if (b.song) {
        var lead = ""; while (cur && cur.blocks.length && cur.blocks[cur.blocks.length - 1].keepNext) lead = cur.blocks.pop().h + lead; // a heading goes with its song
        flush(); var ss = songSec(b.song, o, true); ss.head = lead + ss.head; out.push(ss);
      }
      else { if (!cur) cur = { kind: "text", head: "", blocks: [] }; cur.blocks.push(b); }
    });
    flush(); return out;
  }
  function secsFor(item, o) { return item.kind === "doc" ? docSecs(item, o) : [songSec(item, o, false)]; }
  function splitSentences(t) { var out = [], cur = ""; String(t).split(/(?<=[.!?”"])\s+/).forEach(function (x) { if ((cur + " " + x).length > 600 && cur) { out.push(cur); cur = x; } else cur = cur ? cur + " " + x : x; }); if (cur) out.push(cur); return out; }

  function header(scale) { // two short lines, picture of Srila Prabhupada larger than the logo
    var z = scale && scale < 1 ? ' style="zoom:' + scale + '"' : "";
    return '<div class="pp-head"' + z + '>' + (window.ISKCON_JUJA_OFF ? '<img class="pp-logo" src="images/iskcon-logo.svg" alt="ISKCON">' : '<img class="pp-logo" src="images/juja-logo.svg" alt="ISKCON Juja">') + '<div class="pp-hdt"><div class="pp-hd1">His Divine Grace A.C. Bhaktivedanta Swami Prabhupada</div><div class="pp-hd2">Founder-Acharya of the International Society for Krishna Consciousness' + (window.ISKCON_JUJA_OFF ? "" : " \u00b7 ISKCON Juja") + '</div></div><img class="pp-pic" src="images/prabhupada-sitting.webp" alt="Srila Prabhupada"></div>';
  }
  function coverPage(n) {
    return '<div class="pp-cover"><img src="images/prabhupada-sitting.webp" alt="Srila Prabhupada"><div class="pp-c1">Founder-Acharya of the International Society for Krishna Consciousness</div><div class="pp-c2">His Divine Grace<br>A.C. Bhaktivedanta Swami Prabhupada</div><div class="pp-c3">Songs &amp; Prayers</div><div class="pp-c4">' + (window.ISKCON_JUJA_OFF ? "ISKCON" : "ISKCON Juja") + '</div></div>';
  }

  var MINFS = 10, MAXFS = 12; // letters never go below 10 pt nor above 12 pt
  function paginate(songs, o) {
    var size = o.mode === "booklet" ? [BOOK[o.size][1], BOOK[o.size][2]] : SIZES[o.size];
    var m = document.createElement("div"); m.id = "sb-measure";
    m.style.cssText = "position:absolute;left:-99999px;top:0;visibility:hidden";
    m.innerHTML = "<style>#sb-measure .pp{width:" + size[0] + "mm;height:" + size[1] + "mm}</style>";
    document.body.appendChild(m);
    var booklet = o.mode === "booklet", useHead = o.title && !booklet, canTwo = size[0] >= 190;
    var pages = [], objs = [];
    function clean(h) { return String(h).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ""); }
    function merge(bl) { var out = []; for (var i = 0; i < bl.length; i++) { var h = bl[i].h, k = bl[i].keepNext; while (k && i + 1 < bl.length) { i++; h += bl[i].h; k = bl[i].keepNext; } out.push(clean(h)); } return out; }
    function mkPage(fs, hs, hdr) {
      var p = document.createElement("div"); p.className = "pp"; p.style.fontSize = fs + "pt";
      p.innerHTML = '<div class="pp-in">' + (hdr ? header(hs) : "") + '<div class="pp-flow"></div></div><div class="pp-foot"></div>';
      m.appendChild(p);
      return { el: p, flow: p.querySelector(".pp-flow"), fs: fs, empty: true };
    }
    function fits(pg) { return pg.flow.scrollHeight <= pg.flow.clientHeight + 1; }
    function run(item, oo, fs, hs, first, startPg, tight) {
      var made = [], pg = startPg;
      function np() { pg = mkPage(fs, hs, useHead && (o.repeat || (first && !made.length && !startPg))); made.push(pg); return pg; }
      function dropLast() { var d = made.pop(); if (d && d.el.parentNode) d.el.parentNode.removeChild(d.el); pg = made.length ? made[made.length - 1] : startPg; }
      if (!pg) np();
      function mkPart(cls, html, nc) {
        var el = document.createElement("div"); el.className = "pp-part " + cls + (tight ? " pp-tight" : "");
        el.innerHTML = html + (nc === 0 ? "" : nc === 1 ? '<div class="pp-one pp-colb"></div>' : '<div class="pp-cc"><div class="pp-col pp-colb"></div><div class="pp-col pp-colb"></div></div>');
        pg.flow.appendChild(el);
        return { el: el, cols: [].slice.call(el.querySelectorAll(".pp-colb")), body: el.querySelector(".pp-one,.pp-cc") };
      }
      function wide(part) { return part.cols.some(function (c) { return c.scrollWidth > c.clientWidth + 1; }); } // a lyric line must never wrap or be cut
      function colAvail(part) { var pb = parseFloat(getComputedStyle(part.el).paddingBottom) || 0; return pg.flow.clientHeight - part.body.offsetTop - pb; }
      function freeH() { var l = pg.flow.lastElementChild; return pg.flow.clientHeight - (l ? l.offsetTop + l.offsetHeight : 0); }
      // ---- text: full width, blocks never split
      function placeText(sec) {
        var blocks = merge(sec.blocks.map(function (b) { return b; })), part = null, has = false;
        function open(withHead) { part = mkPart("pp-txt", withHead ? sec.head : "", 0); has = false; return part; }
        open(true);
        if (!sec.head) { pg.flow.removeChild(part.el); open(false); }
        if (!fits(pg) && !pg.empty) { pg.flow.removeChild(part.el); np(); open(true); }
        blocks.forEach(function (h) {
          var d = document.createElement("div"); d.innerHTML = h; part.el.appendChild(d);
          if (!fits(pg)) {
            part.el.removeChild(d);
            if (!has && !pg.empty && sec.head) { pg.flow.removeChild(part.el); np(); open(true); part.el.appendChild(d); }
            else if (!has && pg.empty) part.el.appendChild(d);
            else { np(); open(false); part.el.appendChild(d); }
          }
          has = true; pg.empty = false;
        });
        pg.empty = false;
      }
      // ---- song: centred title, columns below, balanced and symmetrical
      function arrange(part, blocks, nc) {
        var cols = part.cols, n = blocks.length;
        cols.forEach(function (c) { c.innerHTML = ""; });
        var cum = [];
        blocks.forEach(function (h) { var d = document.createElement("div"); d.innerHTML = h; cols[0].appendChild(d); cum.push(cols[0].scrollHeight); });
        if (nc === 1 || n < 2) return fits(pg) && !wide(part);
        var avail = colAvail(part), total = cum[n - 1], ks = [], k;
        function mx(k) { return Math.max(cum[k - 1], total - cum[k - 1]); }
        for (k = 1; k < n; k++) if (mx(k) <= avail + 1) ks.push(k);
        if (!ks.length) { return false; }
        var sym = Math.ceil(n / 2);
        ks.sort(function (x, y) { return mx(x) - mx(y); });
        if (ks.indexOf(sym) >= 0 && mx(sym) <= 1.6 * Math.min(cum[sym - 1], total - cum[sym - 1])) ks = [sym].concat(ks.filter(function (x) { return x !== sym; }));
        for (var i = 0; i < ks.length && i < 6; i++) {
          cols.forEach(function (c) { c.innerHTML = ""; });
          blocks.forEach(function (h, j) { var d = document.createElement("div"); d.innerHTML = h; cols[j < ks[i] ? 0 : 1].appendChild(d); });
          if (cols.every(function (c) { return c.scrollHeight <= avail + 1; }) && fits(pg) && !wide(part)) return true;
        }
        return false;
      }
      function seqFill(part, blocks, nc) { // columns filled one after the other; returns how many blocks were placed
        var avail = colAvail(part), i = 0, c = 0;
        cols_loop: for (c = 0; c < part.cols.length; c++) {
          var col = part.cols[c], any = false;
          for (; i < blocks.length; i++) {
            var d = document.createElement("div"); d.innerHTML = blocks[i]; col.appendChild(d);
            if (col.scrollHeight > avail + 1 || col.scrollWidth > col.clientWidth + 1) { col.removeChild(d); if (!any && c === 0 && part.wasEmpty && !i) { col.appendChild(d); i++; } break; }
            any = true;
          }
          if (i >= blocks.length) break;
        }
        return i;
      }
      function ncFor(sec) {
        var n = sec.nst;
        if (o.cols === "1" || !canTwo && o.cols !== "2" || booklet && o.cols !== "2" || n < 2) return 1;
        if (o.cols === "2") return 2;
        // automatic: short songs stay in one centred column; longer ones go into two
        var probe = mkPart("pp-song pp-cen", sec.head, 1); sec.blocks.forEach(function (h) { var d = document.createElement("div"); d.innerHTML = h; probe.cols[0].appendChild(d); });
        var hh = probe.cols[0].scrollHeight; pg.flow.removeChild(probe.el);
        return hh > 0.42 * pg.flow.clientHeight ? 2 : 1;
      }
      function placeSong(sec) {
        var nc = ncFor(sec), rest = sec.blocks.slice(), first = true, guard = 0;
        function build(withHead, sc) { var demark = first && !pg.empty, unc = rest.length < 2 ? 1 : nc; var p = mkPart("pp-song" + (unc === 1 ? " pp-cen" : "") + (demark ? " pp-demark" : ""), withHead ? sec.head : "", unc); p.wasEmpty = pg.empty; if (sc && sc !== 1) { p.el.style.fontSize = (sc * 100) + "%"; p.el.classList.add("pp-tight"); } return p; }
        function balanced(sc) { var p = build(first, sc); if (arrange(p, rest, p.cols.length)) { pg.empty = false; sec.startedOn = pg; return p; } pg.flow.removeChild(p.el); return null; }
        function grow(part, cur) { // a big song that has a page to itself is made larger to fill it
          if (part.el.offsetHeight < 0.2 * pg.flow.clientHeight) return;
          var base = cur || 1, sc;
          for (sc = base + 0.1; sc <= 1.5 && sc * pg.fs <= MAXFS + 0.001; sc += 0.1) { part.el.style.fontSize = (sc * 100) + "%"; if (arrange(part, rest, nc)) base = sc; else break; }
          part.el.style.fontSize = base === 1 ? "" : (base * 100) + "%"; arrange(part, rest, nc);
          // letters are at their limit: open the space between stanzas to fill the page
          var sg = 0.3; for (var g = 0.45; g <= 1.8; g += 0.15) { part.el.style.setProperty("--sg", g + "em"); if (arrange(part, rest, nc)) sg = g; else break; }
          part.el.style.setProperty("--sg", sg + "em"); arrange(part, rest, nc);
        }
        function alone(part) { return pg.flow.children.length === 1; }
        while (rest.length && guard++ < 60) {
          var otherStuff = pg.flow.children.length > 0, part = balanced(1);
          if (part && sec.sub && first && otherStuff && part.el.offsetHeight > 0.55 * pg.flow.clientHeight) { pg.flow.removeChild(part.el); np(); part = null; }
          else if (part) { if (first && alone(part)) grow(part, 1); rest = []; break; }
          if (!part && first && !pg.empty) { // not enough room here: a fresh page
            var free = freeH(), back = pg;
            np();
          }
          if (!part && first && pg.empty && sec.sub) { // inside a text block: try the whole song on this page, smaller letters if needed (never below 10 pt)
            part = balanced(1);
            var used = 1;
            for (var sc = 0.98; !part && sc >= MINFS / pg.fs - 0.001; sc -= 0.04) { used = Math.max(sc, MINFS / pg.fs); part = balanced(used); }
            if (part) { if (alone(part) && used === 1) grow(part, 1); rest = []; break; }
          } else if (!part && first && pg.empty) { part = balanced(1); if (part) { if (alone(part)) grow(part, 1); rest = []; break; } if (free >= 0.35 * pg.flow.clientHeight && back !== pg) { dropLast(); pg = back; } }
          if (sec.startedOn === undefined || first) sec.startedOn = pg;
          var wasEmpty = pg.empty, p2 = build(first), k = seqFill(p2, rest, p2.cols.length);
          if (!k) { pg.flow.removeChild(p2.el); if (!wasEmpty) { np(); continue; } rest = []; break; }
          pg.empty = false; rest = rest.slice(k); first = false;
          if (rest.length) np();
        }
      }
      var secs = secsFor(item, oo);
      secs.forEach(function (sec) { sec.head = clean(sec.head || ""); if (sec.kind === "song") sec.blocks = sec.blocks.map(clean); });
      for (var si = 0; si < secs.length; si++) {
        var sec = secs[si], nx = secs[si + 1];
        if (sec.kind === "text" && nx && nx.kind === "song" && sec.blocks.length <= 4 && !pg.empty) { // a short text and the song it introduces stay together
          var sHtml = pg.flow.innerHTML, sPg = pg, sMade = made.length, sEmpty = pg.empty;
          placeText(sec); var after = pg; placeSong(nx);
          if (nx.startedOn !== after) { while (made.length > sMade) dropLast(); pg = sPg; pg.flow.innerHTML = sHtml; pg.empty = sEmpty; np(); placeText(sec); placeSong(nx); }
          si++; continue;
        }
        if (sec.kind === "text") placeText(sec); else placeSong(sec);
      }
      var bad = made.some(function (p) { return [].some.call(p.flow.querySelectorAll(".pp-colb"), function (c) { return c.scrollWidth > c.clientWidth + 1; }); });
      return { pages: made, last: pg, n: made.length, bad: bad };
    }
    function drop(r) { if (r) r.pages.forEach(function (p) { if (p.el.parentNode) p.el.parentNode.removeChild(p.el); }); }
    function choose1(item, oo, first, small) { // fewest pages; among those the largest letters (down to 10 pt), then tighter spacing, then a smaller title block
      var best = null, k, r, steps = [];
      if (o.fit) { for (var f = o.fs; f >= MINFS; f -= 0.5) { steps.push([f, 1, false]); steps.push([f, 1, true]); } [0.8, 0.65].forEach(function (z) { steps.push([MINFS, z, true]); }); if (small) for (var f2 = MINFS - 0.5; f2 >= 6; f2 -= 0.5) steps.push([f2, 1, true]); } else steps.push([o.fs, 1, false]);
      for (k = 0; k < steps.length; k++) {
        r = run(item, oo, steps[k][0], steps[k][1], first, null, steps[k][2]);
        if (r.bad) { drop(r); continue; }
        if (r.n === 1) { drop(best); return r; }
        if (!best || r.n < best.n) { drop(best); best = r; } else drop(r);
      }
      return best;
    }
    function choose(item, oo, first) { // one column whenever the song fits the page that way, otherwise two columns; lyric lines are never broken
      var saved = o.cols, r1 = null, r2 = null, res;
      if (saved === "2" || booklet || item.kind === "doc") { res = choose1(item, oo, first) || choose1(item, oo, first, true); return res || run(item, oo, MINFS, 1, first, null, true); }
      o.cols = "1"; r1 = choose1(item, oo, first); o.cols = saved;
      if (r1 && r1.n === 1) return r1;
      r2 = choose1(item, oo, first);
      if (r1 && r2) { if (r2.n < r1.n) { drop(r1); return r2; } drop(r2); return r1; }
      if (r1 || r2) return r1 || r2;
      o.cols = "1"; res = choose1(item, oo, first, true); o.cols = saved; // last resort: a very long line needs letters under 10 pt
      return res || run(item, oo, MINFS, 1, first, null, true);
    }
    function hasTr(s) { return s.kind !== "doc" && s._st && s._st.some(function (x) { return H.getTr(x.tr); }); }
    function place(s, first, cur) {
      var oo = { tr: o.tr, extras: o.extras, repeat: o.repeat, trOnly: false }, r = choose(s, oo, first);
      if (cur && !o.newpage && !booklet) { // fill the page we are on when the item fits there at the same letter size
        var html = cur.flow.innerHTML, emp = cur.empty, tmp = run(s, oo, cur.fs, 1, false, cur);
        if (!tmp.bad && (r.n === 1 && tmp.n === 0 || (r.n > 1 && tmp.n <= r.n - 1))) { drop(r); return { pages: tmp.pages, last: tmp.last }; }
        drop(tmp); cur.flow.innerHTML = html; cur.empty = emp;
      }
      if (r.n > 1 && o.fit && o.tr !== "off" && hasTr(s)) { // original on one page, translation on the next
        var a = choose(s, { tr: "off", extras: false, repeat: o.repeat }, first), b = a.n === 1 ? choose(s, { tr: "off", extras: false, repeat: o.repeat, trOnly: true }, false) : null;
        if (a.n === 1 && b && b.n === 1) { drop(r); return { pages: a.pages.concat(b.pages), last: b.last }; }
        drop(a); drop(b);
      }
      return r;
    }
    if (o.cover) { var cp = document.createElement("div"); cp.className = "pp pp-" + o.fs + " pp-iscover"; cp.style.fontSize = o.fs + "pt"; cp.innerHTML = '<div class="pp-in">' + coverPage() + "</div>"; m.appendChild(cp); pages.push(cp); }
    var cur = null;
    songs.forEach(function (s) {
      var res = place(s, !objs.length, o.newpage || booklet ? null : cur);
      res.pages.forEach(function (p) { objs.push(p); pages.push(p.el); });
      cur = res.last;
    });
    var total = pages.length;
    pages.forEach(function (p, i) {
      if (p.classList.contains("pp-iscover")) { p.insertAdjacentHTML("beforeend", '<div class="pp-mm">Hare Krishna Hare Krishna Krishna Krishna Hare Hare \u00b7 Hare Rama Hare Rama Rama Rama Hare Hare</div>'); return; }
      var f = p.querySelector(".pp-foot");
      if (f) f.innerHTML = '<span class="pp-mm">Hare Krishna Hare Krishna Krishna Krishna Hare Hare \u00b7 Hare Rama Hare Rama Rama Rama Hare Hare</span><span>' + (window.ISKCON_JUJA_OFF ? "" : "ISKCON Juja \u00b7 ") + 'His Divine Grace A.C. Bhaktivedanta Swami Prabhupada, Founder-Acharya</span><span>' + (i + 1) + "</span>";
    });
    return { pages: pages, size: size, measure: m };
  }

  function sheetsHtml(res, o) {
    var P = res.pages.map(function (p) { return p.outerHTML; });
    var size = res.size, html = "", n;
    if (o.mode === "booklet") {
      var blank = '<div class="pp pp-blank"><div class="pp-in"></div></div>';
      while (P.length % 4) P.push(blank);
      n = P.length; var sheets = n / 2;
      for (var i = 0; i < n / 4; i++) {
        html += '<div class="sheet">' + P[n - 1 - 2 * i] + P[2 * i] + "</div>";
        html += '<div class="sheet">' + P[2 * i + 1] + P[n - 2 - 2 * i] + "</div>";
      }
      return { html: html, pages: n, sheets: n / 2, sheetW: size[0] * 2, sheetH: size[1] };
    }
    P.forEach(function (p) { html += '<div class="sheet">' + p + "</div>"; });
    return { html: html, pages: P.length, sheets: P.length, sheetW: size[0], sheetH: size[1] };
  }

  function instructions(o, r) {
    var h = '<ol class="pp-ins">';
    if (o.mode === "booklet") {
      var sh = BOOK[o.size][0];
      h += "<li>Press <strong>Print / Save as PDF</strong> below. In the print window choose your printer, paper size <strong>" + sh + "</strong> and <strong>Landscape</strong>.</li>" +
        "<li>Set <strong>Margins: None</strong> and <strong>Scale: 100%</strong> (not &ldquo;fit to page&rdquo;). Turn off &ldquo;Headers and footers&rdquo;.</li>" +
        "<li>Choose <strong>Print on both sides</strong> and <strong>flip on the SHORT edge</strong>. The booklet has " + r.pages + " pages on " + (r.sheets / 2) + " sheet" + (r.sheets / 2 > 1 ? "s" : "") + " (" + r.sheets + " sides).</li>" +
        "<li>If your printer cannot print both sides: print only the odd pages (1, 3, 5...), turn the stack over, put it back in the tray and print the even pages (2, 4, 6...). Check with one sheet first.</li>" +
        "<li>Put the sheets in order, fold them in half together and staple along the fold.</li>";
    } else {
      h += "<li>Press <strong>Print / Save as PDF</strong> below. In the print window choose your printer and paper size <strong>" + o.size + "</strong>.</li>" +
        "<li>Set <strong>Margins: None</strong> and <strong>Scale: 100%</strong> (not &ldquo;fit to page&rdquo;). Turn off &ldquo;Headers and footers&rdquo;.</li>" +
        "<li>" + r.pages + " page" + (r.pages > 1 ? "s" : "") + ". To save paper choose <strong>Print on both sides</strong>. Choose <strong>Save as PDF</strong> to keep a copy or send it by WhatsApp.</li>";
      if (o.size === "A5" || o.size === "A6" || o.size === "Half-letter") h += "<li>Small pages: print on a larger sheet and cut, or tick &ldquo;Pages per sheet&rdquo; in the printer options.</li>";
    }
    return h + "</ol>";
  }

  var CSS = '.sb-pm{position:fixed;inset:0;background:rgba(40,20,10,.55);z-index:9999;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:16px}.sb-pm-box{background:#fff;color:#222;max-width:900px;width:100%;border-radius:12px;padding:18px;box-sizing:border-box}.sb-pm h2{margin:0 0 8px}.sb-pm-opts{display:flex;gap:12px;flex-wrap:wrap;margin:10px 0}.sb-pm-opts label{display:flex;flex-direction:column;gap:3px;font-size:13px;color:#555}.sb-pm select,.sb-pm input[type=number]{padding:7px;border:1px solid #bbb;border-radius:6px;font:inherit}.sb-pm-prev{background:#ddd;padding:12px;border-radius:8px;max-height:46vh;overflow:auto}.sb-pm-prev .sheet{margin:0 auto 12px;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.3)}.sb-pm-btns{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap}.sb-pm-btns button{padding:10px 18px;border-radius:8px;border:1px solid #7a1030;background:#7a1030;color:#fff;font:inherit;font-weight:700;cursor:pointer}.sb-pm-btns button.alt{background:#fff;color:#7a1030}.pp-ins{font-size:14px;line-height:1.5;padding-left:20px}'
    + '.sheet{display:flex;background:#fff}.pp{box-sizing:border-box;position:relative;overflow:hidden;background:#fff;color:#000;font-family:Georgia,"Times New Roman",serif;line-height:1.35}.pp-in{position:absolute;inset:11mm 11mm 15mm 11mm;overflow:hidden}.pp-foot{position:absolute;left:11mm;right:11mm;bottom:5mm;display:flex;flex-wrap:wrap;justify-content:space-between;gap:1mm 8px;font-size:7pt;color:#444}.pp-mm{width:100%;text-align:center;font-size:6pt;letter-spacing:.02em;color:#555}.pp-cover .pp-mm,.pp-iscover>.pp-mm{position:absolute;left:11mm;right:11mm;bottom:6mm;width:auto}.pp-title{font-size:1.35em;margin:0 0 .15em}.pp-meta{font-size:.78em;color:#333;margin:0 0 .5em}.pp-intro{font-size:.85em;margin:0 0 .6em}.pp-stz{display:flex;gap:.5em;margin:.45em 0 0}.pp-n{flex:none;width:1.5em;font-size:.75em;color:#444;padding-top:.3em}.pp-text{font-size:1.05em}.pp-tr{font-size:.82em;margin:.1em 0 .5em 2em;color:#222}.pp-whole{margin-left:0;border-top:1px solid #999;padding-top:.4em}.pp-gap{height:1.6em}.pp-head{display:flex;gap:3mm;align-items:center;border-bottom:1px solid #777;padding-bottom:2mm;margin-bottom:3mm}.pp-head img{width:22mm;height:22mm;object-fit:cover;border-radius:50%}.pp-hd1{font-weight:700;font-size:1.1em}.pp-hd2{font-size:.72em}.pp-cover{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:14mm;gap:4mm}.pp-cover img{width:62%;max-width:100%;border-radius:50%;aspect-ratio:1;object-fit:cover}.pp-c1{font-size:.9em}.pp-c2{font-size:1.5em;font-weight:700}.pp-c3{font-size:1.8em;margin-top:6mm}.pp-c4{font-size:1em;letter-spacing:.12em;text-transform:uppercase}.pp-blank .pp-in{display:none}'
    + '#sb-print{display:none}@media print{body.sb-printing>*:not(#sb-print){display:none!important}body.sb-printing #sb-print{display:block!important}body.sb-printing{background:#fff!important;padding:0!important;margin:0!important;min-height:0!important}html:has(body.sb-printing){height:auto!important}.sheet{break-after:page;page-break-after:always}.sheet:last-child{break-after:auto;page-break-after:auto}}';

  var CSS2 = '.pp-tight{line-height:1.2}.pp-tight .pp-stz{margin-top:.25em!important}.pp-tight .pp-tr{margin-bottom:.25em!important}.pp-tight .pp-n{font-size:.65em!important;line-height:1}.pp-tight .pp-cc{gap:4mm}.pp-tight h3.pp-sub{margin:.1em 0}.pp-stz{display:block!important;margin:.45em 0 0!important}.pp-n{display:block!important;width:auto!important;font-size:.72em!important;padding:0!important;margin:0 0 .05em!important}.pp-text.pp-b{font-weight:700}.pp-tr{font-weight:400;margin:.1em 0 .45em 0!important}.pp-text .sb-refrain{display:block;font-style:italic;margin:.4em 0 .15em 1.2em}.pp-cen .pp-text .sb-refrain{margin-left:0}.pp-cen .pp-n{margin:0 auto .05em}'
    + '.pp-in{inset:9mm 10mm 13mm 10mm;display:flex;flex-direction:column}.pp-foot{left:10mm;right:10mm;bottom:4mm}.pp-flow{flex:1;min-height:0;position:relative;overflow:hidden}.pp-part{padding-bottom:3.5mm}.pp-demark{border-top:.35mm solid #000;padding-top:2.5mm;margin-top:.5mm}.pp-title,.pp-sub,.pp-meta,.pp-intro{text-align:center}.pp-title{margin:0 0 .1em}.pp-sect{font-size:.7em;font-weight:400;color:#333}.pp-meta{margin:0 0 .15em;font-size:.85em}.pp-cc{display:flex;gap:6mm;align-items:flex-start;margin-top:1.5mm}.pp-col{flex:1 1 0;min-width:0}.pp-col+.pp-col{border-left:.2mm solid #777;padding-left:3mm;align-self:stretch}.pp-one{margin-top:1.5mm}.pp-cen{text-align:center}.pp-cen .pp-stz{display:block;margin:.5em 0 0}.pp-cen .pp-n{display:block;width:auto;font-size:.7em;padding:0}.pp-cen .pp-tr{margin:.1em auto .5em;max-width:90%}.pp-txt .pp-title{margin-bottom:.1em}.pp-head{flex:none;gap:2.5mm;padding-bottom:1mm;margin-bottom:2mm}.pp-head img.pp-logo{width:9mm}.pp-head img.pp-pic{width:14mm;height:14mm}.pp-hd1{font-size:1em;line-height:1.2}.pp-hd2{font-size:.7em;line-height:1.2}.pp-stz{margin:.3em 0 0}.pp-song .pp-text{white-space:nowrap}.pp-song .pp-trtext{white-space:normal}.pp-song[style*="--sg"] .pp-stz{margin-top:var(--sg)!important}.pp-tr{margin:.05em 0 .4em 1.6em}'
    + '.sb-pm-opts label.sb-pm-chk{flex-direction:row;align-items:center;gap:8px;flex:1 1 100%;color:#333}.sb-pm-opts label.sb-pm-chk input{width:auto;flex:none;margin:0}.pp-head{display:flex;gap:3mm;align-items:center;border-bottom:1px solid #777;padding-bottom:2mm;margin-bottom:3mm}.pp-head img.pp-logo{width:15mm;height:auto;border-radius:0;flex:none}.pp-head img.pp-pic{width:17mm;height:17mm;border-radius:50%;object-fit:cover;flex:none}.pp-hdt{flex:1;min-width:0;text-align:right}.pp-hd1{font-size:1.1em;font-weight:700}'
    + '.pp-tr,.pp-meta,.pp-intro,.pp-n{font-size:1em}.pp-sub{font-size:1.1em;margin:.5em 0 .15em}.pp-q{margin:.4em 0 .4em .6em;padding-left:.6em;border-left:2px solid #000;font-style:italic}.pp-q cite{display:block;font-style:normal;font-size:.95em}'
    + '.pp-p{margin:.35em 0}.pp-ul,.pp-ol{margin:.3em 0;padding-left:1.4em}.pp-tab{border-collapse:collapse;width:100%;font-size:1em}.pp-tab td,.pp-tab th{border:1px solid #666;padding:.15em .4em;text-align:left;vertical-align:top}.pp-cols{display:flex;gap:4mm;margin:.4em 0}.pp-cols>div{flex:1;min-width:0;border:1px solid #666;padding:.2em .5em}.pp-cols h4{margin:0 0 .2em;font-size:1em}.pp-trtext{font-size:1.05em}.pp-doc-img{max-width:100%;max-height:150mm}';
  function open(songs, helpers) {
    H = helpers; if (!songs.length) return;
    if (!document.getElementById("sb-print-css")) { var st = document.createElement("style"); st.id = "sb-print-css"; st.textContent = CSS + CSS2; document.head.appendChild(st); }
    var o = { mode: "pages", size: "A4", fs: 12, newpage: true, cover: false, extras: false, title: true, repeat: true, fit: true, meta: false, cols: "auto", tr: helpers.pref.tr };
    var back = document.createElement("div"); back.className = "sb-pm";
    back.innerHTML = '<div class="sb-pm-box"><h2>Print ' + songs.length + (songs.every(function (x) { return x.kind === "doc"; }) ? " guide block" : songs.some(function (x) { return x.kind === "doc"; }) ? " item" : " song") + (songs.length > 1 ? "s" : "") + '</h2><div class="sb-pm-opts">' +
      '<label>Layout<select id="pm-mode"><option value="pages">Page by page</option><option value="booklet">Booklet (folded sheets)</option></select></label>' +
      '<label>Page size<select id="pm-size"></select></label>' +
      '<label>Translation<select id="pm-tr"><option value="verse">After each verse</option><option value="whole">After the whole song</option><option value="off">None</option></select></label>' +
      '<label>Spelling<select id="pm-sp"><option value="dia">With diacritics</option><option value="plain">Without diacritics</option></select></label>' +
      '<label class="sb-pm-chk"><input id="pm-meta" type="checkbox"> Author, book and other details under the song name</label>' +
      '<label class="sb-pm-chk"><input id="pm-x" type="checkbox"> Include purports and word for word</label></div>' +
      '<div id="pm-info" style="font-size:13px;color:#555;margin:4px 0"></div><div id="pm-ins"></div><div class="sb-pm-prev" id="pm-prev"></div>' +
      '<div class="sb-pm-btns"><button type="button" id="pm-go">Print / Save as PDF</button><button type="button" class="alt" id="pm-close">Close</button></div></div>';
    document.body.appendChild(back);
    var q = function (id) { return back.querySelector("#" + id); };
    q("pm-tr").value = o.tr; q("pm-sp").value = helpers.pref.spell;
    function sizes() { var m = q("pm-mode").value, keys = m === "booklet" ? ["A5", "A6", "Half-letter"] : ["A4", "A5", "A6", "Letter", "Half-letter"]; var cur = q("pm-size").value;
      q("pm-size").innerHTML = keys.map(function (k) { return '<option value="' + k + '">' + (m === "booklet" ? k + " booklet (printed on " + BOOK[k][0] + " sheets)" : k) + "</option>"; }).join("");
      q("pm-size").value = keys.indexOf(cur) >= 0 ? cur : keys[0]; }
    var lastRes = null, printRoot = document.getElementById("sb-print");
    if (!printRoot) { printRoot = document.createElement("div"); printRoot.id = "sb-print"; document.body.appendChild(printRoot); }
    function render() {
      o.mode = q("pm-mode").value; o.size = q("pm-size").value; o.fs = 12; o.fit = true; o.title = true; o.repeat = true;
      o.newpage = true; o.cols = "auto"; o.meta = q("pm-meta").checked; o.cover = o.mode === "booklet"; o.extras = q("pm-x").checked; o.tr = q("pm-tr").value;
      var savedSpell = helpers.pref.spell; helpers.pref.spell = q("pm-sp").value;
      var old = document.getElementById("sb-measure"); if (old) old.remove();
      var res; try { res = paginate(songs, o); } finally { helpers.pref.spell = savedSpell; }
      var out = sheetsHtml(res, o); res.measure.remove(); lastRes = out;
      q("pm-info").textContent = out.pages + " page" + (out.pages > 1 ? "s" : "") + (o.mode === "booklet" ? ", " + out.sheets / 2 + " sheet(s), " + out.sheets + " sides" : "") + (o.mode === "booklet" ? ". Booklets always get a cover page." : "");
      q("pm-ins").innerHTML = instructions(o, out);
      var scale = Math.min(1, 640 / (out.sheetW * 3.78));
      q("pm-prev").innerHTML = '<style>.sb-pm-prev .sheet{width:' + out.sheetW + "mm;height:" + out.sheetH + "mm;zoom:" + scale.toFixed(3) + '}.sb-pm-prev .pp{width:' + res.size[0] + "mm;height:" + res.size[1] + "mm}</style>" + out.html;
      printRoot.innerHTML = '<style id="sb-page-style">@page{size:' + out.sheetW + "mm " + out.sheetH + 'mm;margin:0}#sb-print .sheet{width:' + out.sheetW + "mm;height:calc(" + out.sheetH + "mm - 0.6mm);overflow:hidden}#sb-print .pp{width:" + res.size[0] + "mm;height:" + res.size[1] + "mm}</style>" + out.html;
    }
    ["pm-meta", "pm-size", "pm-tr", "pm-sp", "pm-x"].forEach(function (id) { q(id).addEventListener("change", render); });
    q("pm-mode").addEventListener("change", function () { sizes(); render(); });
    q("pm-close").addEventListener("click", function () { back.remove(); document.body.classList.remove("sb-printing"); });
    q("pm-go").addEventListener("click", function () { document.body.classList.add("sb-printing"); window.print(); setTimeout(function () { document.body.classList.remove("sb-printing"); }, 600); });
    window.addEventListener("afterprint", function () { document.body.classList.remove("sb-printing"); });
    sizes(); render();
  }
  window.SBPrint = { open: open };
})();
