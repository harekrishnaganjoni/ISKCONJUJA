// MEMBER PAGE: print songs. Chooses page size and layout, prepares the pages, shows how to print them.
// Pages are measured in the browser, so the page-by-page and booklet orders are exact. White paper only (saves ink).
(function () {
  "use strict";
  var SIZES = { A4: [210, 297], A5: [148, 210], A6: [105, 148], Letter: [216, 279], "Half-letter": [140, 216] };
  var BOOK = { A5: ["A4", 148, 210], A6: ["A5", 105, 148], "Half-letter": ["Letter", 140, 216] }; // page size -> sheet name
  var H = null, root = null;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }

  function blocksFor(s, o, sub) { // [{h: html, keepNext}] in reading order
    var b = [], T = H.T, tr = o.tr;
    if (s.kind === "doc") return docFor(s, o);
    b.push({ h: '<' + (sub ? "h3" : "h2") + ' class="' + (sub ? "pp-sub" : "pp-title") + '">' + T(s.title) + (o.trOnly ? " (translation)" : "") + "</" + (sub ? "h3" : "h2") + ">", keepNext: true, top: !sub });
    var meta = [s.author, s.official_name, s.book, s.note].filter(Boolean);
    if (meta.length && !sub && !o.trOnly) b.push({ h: '<p class="pp-meta">' + meta.map(T).join("<br>") + "</p>", keepNext: true, top: true });
    if (s.intro && !o.trOnly) b.push({ h: '<p class="pp-intro">' + H.lines(s.intro) + "</p>", keepNext: true, top: true });
    var any = false;
    s._st.forEach(function (x) {
      var t = H.getTr(x.tr);
      var h = o.trOnly ? "" : '<div class="pp-stz">' + (x.n ? '<span class="pp-n">' + esc(x.n) + "</span>" : "") + '<div class="pp-text">' + H.lines(x.text) + "</div></div>";
      if (o.trOnly) { if (t) h = '<div class="pp-stz">' + (x.n ? '<span class="pp-n">' + esc(x.n) + "</span>" : "") + '<div class="pp-text pp-trtext">' + T(t) + "</div></div>"; else return; }
      else if (tr === "verse" && t) { h += '<p class="pp-tr">' + T(t) + "</p>"; any = true; }
      b.push({ h: h });
    });
    if (!o.trOnly && tr !== "off" && (tr === "whole" || !any)) {
      var w = H.getTr(s.tr_all) || s.translation_text || (tr === "whole" ? s._st.map(function (x) { return H.getTr(x.tr) ? (x.n ? x.n + ") " : "") + H.getTr(x.tr) : ""; }).filter(Boolean).join("\n") : "");
      if (w) b.push({ h: '<p class="pp-tr pp-whole"><strong>Translation</strong><br>' + T(w).replace(/\n/g, "<br>") + "</p>" });
    }
    if (!o.trOnly && o.extras && s.wfw && s.wfw.length) b.push({ h: '<p class="pp-tr"><strong>Word for word</strong></p>' + s.wfw.map(function (w) { return '<p class="pp-tr">' + (w.n ? esc(w.n) + ") " : "") + T(w.text) + "</p>"; }).join("") });
    if (!o.trOnly && o.extras && s.purport) splitSentences(s.purport).forEach(function (c, i) { b.push({ h: '<p class="pp-tr">' + (i === 0 ? "<strong>Purport</strong><br>" : "") + T(c) + "</p>" }); });
    return b;
  }
  function docFor(d, o) { // a temple-guide block: blocks come from the page (helpers.docBlocks)
    var out = [], T = H.T;
    out.push({ h: '<h2 class="pp-title">' + T(d.title) + "</h2>", keepNext: true, top: true });
    if (d.time) out.push({ h: '<p class="pp-meta">' + T(d.time) + "</p>", keepNext: true, top: true });
    H.docBlocks(d).forEach(function (b) {
      if (b.song) blocksFor(b.song, o, true).forEach(function (x) { out.push(x); }); else out.push(b);
    });
    return out;
  }
  function splitSentences(t) { var out = [], cur = ""; String(t).split(/(?<=[.!?”"])\s+/).forEach(function (x) { if ((cur + " " + x).length > 600 && cur) { out.push(cur); cur = x; } else cur = cur ? cur + " " + x : x; }); if (cur) out.push(cur); return out; }

  function header(scale) { // two short lines, picture of Srila Prabhupada larger than the logo
    var z = scale && scale < 1 ? ' style="zoom:' + scale + '"' : "";
    return '<div class="pp-head"' + z + '><img class="pp-logo" src="images/juja-logo.svg" alt="ISKCON Juja"><div class="pp-hdt"><div class="pp-hd1">His Divine Grace A.C. Bhaktivedanta Swami Prabhupada</div><div class="pp-hd2">Founder-Acharya of the International Society for Krishna Consciousness \u00b7 ISKCON Juja</div></div><img class="pp-pic" src="images/prabhupada-sitting.webp" alt="Srila Prabhupada"></div>';
  }
  function coverPage(n) {
    return '<div class="pp-cover"><img src="images/prabhupada-sitting.webp" alt="Srila Prabhupada"><div class="pp-c1">Founder-Acharya of the International Society for Krishna Consciousness</div><div class="pp-c2">His Divine Grace<br>A.C. Bhaktivedanta Swami Prabhupada</div><div class="pp-c3">Songs &amp; Prayers</div><div class="pp-c4">ISKCON Juja</div></div>';
  }

  var MINFS = 10;
  function paginate(songs, o) {
    var size = o.mode === "booklet" ? [BOOK[o.size][1], BOOK[o.size][2]] : SIZES[o.size];
    var m = document.createElement("div"); m.id = "sb-measure";
    m.style.cssText = "position:absolute;left:-99999px;top:0;visibility:hidden";
    m.innerHTML = "<style>#sb-measure .pp{width:" + size[0] + "mm;height:" + size[1] + "mm}</style>";
    document.body.appendChild(m);
    var booklet = o.mode === "booklet", useHead = o.title && !booklet, canTwo = size[0] >= 190;
    var pages = []; // finished page elements (cover pages included)
    var objs = [];  // page objects of the text pages, in order
    function mkPage(fs, nc, hs, hdr) {
      var p = document.createElement("div"); p.className = "pp"; p.style.fontSize = fs + "pt";
      p.innerHTML = '<div class="pp-in">' + (hdr ? header(hs) : "") + '<div class="pp-ttl"></div><div class="pp-body"></div></div><div class="pp-foot"></div>';
      var body = p.querySelector(".pp-body"), cols = [];
      for (var i = 0; i < nc; i++) { var c = document.createElement("div"); c.className = "pp-col"; body.appendChild(c); cols.push(c); }
      m.appendChild(p);
      return { el: p, top: p.querySelector(".pp-ttl"), cols: cols, ci: 0, fs: fs, nc: nc, items: [] };
    }
    function tryAdd(pg, h) { // put a block into the current column, else the next one; false = page is full
      for (;;) {
        var col = pg.cols[pg.ci], d = document.createElement("div"); d.innerHTML = h; col.appendChild(d);
        if (col.scrollHeight <= col.clientHeight + 1) { pg.items.push(h); return true; }
        col.removeChild(d);
        if (!col.children.length) { col.appendChild(d); pg.items.push(h); return true; } // bigger than a whole column: accept
        if (pg.ci + 1 < pg.nc) { pg.ci++; continue; }
        return false;
      }
    }
    function snap(pg) { return { ci: pg.ci, items: pg.items.slice(), cols: pg.cols.map(function (c) { return c.innerHTML; }), top: pg.top.innerHTML }; }
    function restore(pg, s) { pg.ci = s.ci; pg.items = s.items.slice(); pg.cols.forEach(function (c, i) { c.innerHTML = s.cols[i]; }); pg.top.innerHTML = s.top; }
    function clean(h) { return String(h).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ""); }
    function merge(bl) { var out = []; for (var i = 0; i < bl.length; i++) { var h = bl[i].h, k = bl[i].keepNext; while (k && i + 1 < bl.length) { i++; h += bl[i].h; k = bl[i].keepNext; } out.push(clean(h)); } return out; }
    // lay one item out (onto startPg, or on new pages); {pages: new pages, last}
    function run(item, oo, fs, hs, nc, first, startPg) {
      var made = [], pg = startPg, bl = blocksFor(item, oo), i = 0;
      function np() { pg = mkPage(fs, nc, hs, useHead && (o.repeat || (first && !made.length && !startPg))); made.push(pg); return pg; }
      if (!pg) np();
      if (!startPg) while (i < bl.length && bl[i].top) { pg.top.insertAdjacentHTML("beforeend", clean(bl[i].h)); i++; }
      merge(bl.slice(i)).forEach(function (h) { if (!tryAdd(pg, h)) { np(); tryAdd(pg, h); } });
      return { pages: made, last: pg, n: made.length };
    }
    function drop(r) { if (r) r.pages.forEach(function (p) { if (p.el.parentNode) p.el.parentNode.removeChild(p.el); }); }
    function colsFor(item) {
      if (o.cols === "1") return [1];
      if (o.cols === "2") return [2];
      if (!canTwo || booklet) return [1];
      return item.kind === "doc" ? [1, 2] : [2, 1];
    }
    function choose(item, oo, first) { // largest letters (down to 10 pt), fewest columns trouble, one page if at all possible
      var ncs = colsFor(item), multi = null, f, i, r;
      var fsl = []; if (o.fit) for (f = o.fs; f >= MINFS; f -= 0.5) fsl.push([f, 1]); else fsl.push([o.fs, 1]);
      if (o.fit) [0.8, 0.65].forEach(function (z) { fsl.push([MINFS, z]); });
      for (var k = 0; k < fsl.length; k++) for (i = 0; i < ncs.length; i++) {
        r = run(item, oo, fsl[k][0], fsl[k][1], ncs[i], first, null);
        if (r.n === 1) { drop(multi); return r; }
        if (k === 0) { if (!multi || r.n < multi.n) { drop(multi); multi = r; } else drop(r); } else drop(r);
      }
      return multi;
    }
    function hasTr(s) { return s.kind !== "doc" && s._st && s._st.some(function (x) { return H.getTr(x.tr); }); }
    function place(s, first, cur) {
      var oo = { tr: o.tr, extras: o.extras, repeat: o.repeat, trOnly: false }, r = choose(s, oo, first);
      if (cur && !o.newpage && !booklet) { // fill the current page when the item fits there at the same letter size and columns
        var sn = snap(cur), tmp = run(s, oo, cur.fs, 1, cur.nc, false, cur);
        if (r.n === 1 && tmp.n === 0 || (r.n > 1 && tmp.n <= r.n - 1)) { drop(r); return { pages: tmp.pages, last: tmp.last, joined: true }; }
        drop(tmp); restore(cur, sn);
      }
      if (r.n > 1 && o.fit && o.tr !== "off" && hasTr(s)) { // original on one page, translation on the next
        var a = choose(s, { tr: "off", extras: false, repeat: o.repeat }, first), b = a.n === 1 ? choose(s, { tr: "off", extras: false, repeat: o.repeat, trOnly: true }, false) : null;
        if (a.n === 1 && b && b.n === 1) { drop(r); return { pages: a.pages.concat(b.pages), last: b.last }; }
        drop(a); drop(b);
      }
      return r;
    }
    function balance(pg) { // spread the page's blocks evenly over its columns, nothing split
      if (pg.nc < 2 || !pg.items.length) return;
      function fill(maxH) {
        pg.cols.forEach(function (c) { c.innerHTML = ""; });
        var ci = 0;
        for (var i = 0; i < pg.items.length; i++) {
          var col = pg.cols[ci], d = document.createElement("div"); d.innerHTML = pg.items[i]; col.appendChild(d);
          if (col.scrollHeight > maxH + 1 && col.children.length > 1) { col.removeChild(d); ci++; if (ci >= pg.nc) return false; pg.cols[ci].appendChild(d); }
        }
        return true;
      }
      var lo = 0, hi = pg.cols[0].clientHeight;
      for (var it = 0; it < 14 && hi - lo > 1; it++) { var mid = (lo + hi) / 2; if (fill(mid)) hi = mid; else lo = mid; }
      fill(hi);
    }
    if (o.cover) { var cp = document.createElement("div"); cp.className = "pp pp-" + o.fs + " pp-iscover"; cp.style.fontSize = o.fs + "pt"; cp.innerHTML = '<div class="pp-in">' + coverPage() + "</div>"; m.appendChild(cp); pages.push(cp); }
    var cur = null;
    songs.forEach(function (s) {
      var first = !objs.length;
      var res = place(s, first, o.newpage || booklet ? null : cur);
      res.pages.forEach(function (p) { objs.push(p); pages.push(p.el); });
      cur = res.last;
    });
    objs.forEach(balance);
    var total = pages.length;
    pages.forEach(function (p, i) {
      if (p.classList.contains("pp-iscover")) { p.insertAdjacentHTML("beforeend", '<div class="pp-mm">Hare Krishna Hare Krishna Krishna Krishna Hare Hare \u00b7 Hare Rama Hare Rama Rama Rama Hare Hare</div>'); return; }
      var f = p.querySelector(".pp-foot");
      if (f) f.innerHTML = '<span class="pp-mm">Hare Krishna Hare Krishna Krishna Krishna Hare Hare \u00b7 Hare Rama Hare Rama Rama Rama Hare Hare</span><span>ISKCON Juja \u00b7 His Divine Grace A.C. Bhaktivedanta Swami Prabhupada, Founder-Acharya</span><span>' + (i + 1) + "</span>";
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

  var CSS2 = '.pp-in{inset:9mm 10mm 13mm 10mm;display:flex;flex-direction:column}.pp-foot{left:10mm;right:10mm;bottom:4mm}.pp-ttl{flex:none}.pp-body{flex:1;min-height:0;display:flex;gap:6mm}.pp-col{flex:1 1 0;min-width:0;overflow:hidden}.pp-col+.pp-col{border-left:.2mm solid #777;padding-left:3mm}.pp-head{flex:none;gap:2.5mm;padding-bottom:1mm;margin-bottom:2mm}.pp-head img.pp-logo{width:9mm}.pp-head img.pp-pic{width:14mm;height:14mm}.pp-hd1{font-size:1em;line-height:1.2}.pp-hd2{font-size:.7em;line-height:1.2}.pp-stz{margin:.3em 0 0}.pp-tr{margin:.05em 0 .4em 1.6em}'
    + '.sb-pm-opts label.sb-pm-chk{flex-direction:row;align-items:center;gap:8px;flex:1 1 100%;color:#333}.sb-pm-opts label.sb-pm-chk input{width:auto;flex:none;margin:0}.pp-head{display:flex;gap:3mm;align-items:center;border-bottom:1px solid #777;padding-bottom:2mm;margin-bottom:3mm}.pp-head img.pp-logo{width:15mm;height:auto;border-radius:0;flex:none}.pp-head img.pp-pic{width:17mm;height:17mm;border-radius:50%;object-fit:cover;flex:none}.pp-hdt{flex:1;min-width:0}.pp-hd1{font-size:1.1em;font-weight:700}'
    + '.pp-tr,.pp-meta,.pp-intro,.pp-n{font-size:1em}.pp-sub{font-size:1.1em;margin:.5em 0 .15em}.pp-q{margin:.4em 0 .4em .6em;padding-left:.6em;border-left:2px solid #000;font-style:italic}.pp-q cite{display:block;font-style:normal;font-size:.95em}'
    + '.pp-p{margin:.35em 0}.pp-ul,.pp-ol{margin:.3em 0;padding-left:1.4em}.pp-tab{border-collapse:collapse;width:100%;font-size:1em}.pp-tab td,.pp-tab th{border:1px solid #666;padding:.15em .4em;text-align:left;vertical-align:top}.pp-cols{display:flex;gap:4mm;margin:.4em 0}.pp-cols>div{flex:1;min-width:0;border:1px solid #666;padding:.2em .5em}.pp-cols h4{margin:0 0 .2em;font-size:1em}.pp-trtext{font-size:1.05em}.pp-doc-img{max-width:100%;max-height:150mm}';
  function open(songs, helpers) {
    H = helpers; if (!songs.length) return;
    if (!document.getElementById("sb-print-css")) { var st = document.createElement("style"); st.id = "sb-print-css"; st.textContent = CSS + CSS2; document.head.appendChild(st); }
    var o = { mode: "pages", size: "A4", fs: 12, newpage: true, cover: false, extras: false, title: true, repeat: true, fit: true, cols: "auto", tr: helpers.pref.tr };
    var back = document.createElement("div"); back.className = "sb-pm";
    back.innerHTML = '<div class="sb-pm-box"><h2>Print ' + songs.length + (songs.every(function (x) { return x.kind === "doc"; }) ? " guide block" : songs.some(function (x) { return x.kind === "doc"; }) ? " item" : " song") + (songs.length > 1 ? "s" : "") + '</h2><div class="sb-pm-opts">' +
      '<label>Layout<select id="pm-mode"><option value="pages">Page by page</option><option value="booklet">Booklet (folded sheets)</option></select></label>' +
      '<label>Page size<select id="pm-size"></select></label>' +
      '<label>Letter size (pt, at most)<input id="pm-fs" type="number" min="10" max="24" value="12" style="width:70px"></label>' +
      '<label>Columns<select id="pm-cols"><option value="auto">Automatic</option><option value="1">One</option><option value="2">Two</option></select></label>' +
      '<label>Translation<select id="pm-tr"><option value="verse">After each verse</option><option value="whole">After the whole song</option><option value="off">None</option></select></label>' +
      '<label>Spelling<select id="pm-sp"><option value="dia">With diacritics</option><option value="plain">Without diacritics</option></select></label>' +
      '<label class="sb-pm-chk"><input id="pm-fit" type="checkbox" checked> Try to fit each item on one page (letters never below 10 pt)</label>' +
      '<label class="sb-pm-chk"><input id="pm-new" type="checkbox"> Start each item on a new page (otherwise short items share a page; nothing is split)</label>' +
      '<label class="sb-pm-chk"><input id="pm-title" type="checkbox" checked> Title block (logo and Srila Prabhupada)</label>' +
      '<label class="sb-pm-chk"><input id="pm-rep" type="checkbox" checked> Repeat the title block on every page</label>' +
      '<label class="sb-pm-chk"><input id="pm-cover" type="checkbox"> Cover page</label>' +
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
      o.mode = q("pm-mode").value; o.size = q("pm-size").value; o.fs = Math.max(10, Math.min(24, Number(q("pm-fs").value) || 12)); o.fit = q("pm-fit").checked; o.title = q("pm-title").checked; o.repeat = q("pm-rep").checked;
      o.newpage = q("pm-new").checked; o.cols = q("pm-cols").value; o.cover = q("pm-cover").checked || o.mode === "booklet"; o.extras = q("pm-x").checked; o.tr = q("pm-tr").value;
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
    ["pm-cols", "pm-new", "pm-size", "pm-fs", "pm-tr", "pm-sp", "pm-cover", "pm-x", "pm-fit", "pm-title", "pm-rep"].forEach(function (id) { q(id).addEventListener("change", render); });
    q("pm-mode").addEventListener("change", function () { sizes(); render(); });
    q("pm-close").addEventListener("click", function () { back.remove(); document.body.classList.remove("sb-printing"); });
    q("pm-go").addEventListener("click", function () { document.body.classList.add("sb-printing"); window.print(); setTimeout(function () { document.body.classList.remove("sb-printing"); }, 600); });
    window.addEventListener("afterprint", function () { document.body.classList.remove("sb-printing"); });
    sizes(); render();
  }
  window.SBPrint = { open: open };
})();
