// ============================================================
// Reads a book from a file chosen in Admin > Books: Word (.docx), EPUB or text. Used by admin-books.js. No outside library is needed.
// The words are taken exactly as they are in the file. Only the division is made here: chapters from the headings, and in books of verses
// the parts of each verse from the labels Sanskrit or Devanagari, Verse text, Synonyms, Translation, Purport.
// ISKCON_BOOKFILE.read(file) gives { title, author, chapters: [{ name, items: [...] }] }, items as in the books on the media site.
// ============================================================
(function () {
  "use strict";
  var W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  function text(b) { return new TextDecoder("utf-8").decode(b); }
  function xml(s, html) { var d = new DOMParser().parseFromString(s, html ? "text/html" : "application/xml"); return d; }
  function tidy(s) { return String(s).replace(/[ \t\u00a0]+/g, " ").trim(); }

  // ---------- a zip file: { name: () => Promise(bytes) } ----------
  function unzip(buf) {
    var v = new DataView(buf), n = v.byteLength, i = n - 22, out = {};
    while (i >= 0 && v.getUint32(i, true) !== 0x06054b50) i--;
    if (i < 0) throw new Error("This file could not be opened. Save it again as .docx, .epub or .txt.");
    var count = v.getUint16(i + 10, true), at = v.getUint32(i + 16, true);
    for (var k = 0; k < count; k++) {
      var how = v.getUint16(at + 10, true), size = v.getUint32(at + 20, true), nl = v.getUint16(at + 28, true), xl = v.getUint16(at + 30, true), cl = v.getUint16(at + 32, true), pos = v.getUint32(at + 42, true);
      var name = text(new Uint8Array(buf, at + 46, nl)); at += 46 + nl + xl + cl;
      out[name] = (function (how, size, pos) {
        return function () {
          var from = pos + 30 + v.getUint16(pos + 26, true) + v.getUint16(pos + 28, true), part = new Uint8Array(buf, from, size);
          if (!how) return Promise.resolve(part);
          return new Response(new Blob([part]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer().then(function (a) { return new Uint8Array(a); });
        };
      })(how, size, pos);
    }
    return out;
  }
  function open(zip, name) { return zip[name] ? zip[name]().then(text) : Promise.resolve(""); }

  // ---------- every file becomes a list of blocks: { t: words, h: heading level or 0 } ----------
  function count(n, how) {   // 1 as "1", "a", "A", "i" or "I"
    if (/letter/i.test(how)) { var a = ""; for (; n > 0; n = Math.floor((n - 1) / 26)) a = String.fromCharCode(97 + (n - 1) % 26) + a; return /^upper/.test(how) ? a.toUpperCase() : a; }
    if (/roman/i.test(how)) { var o = "", R = [[1000, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"], [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]]; R.forEach(function (x) { while (n >= x[0]) { o += x[1]; n -= x[0]; } }); return /^upper/.test(how) ? o.toUpperCase() : o; }
    return String(n);
  }
  function numbers(src) {   // the numbers Word puts before the paragraphs of a list are not in the text of the file: they are counted here
    var kinds = {}, lists = {}, at = {}; if (!src) return function () { return ""; };
    function v(e, n) { var x = e.getElementsByTagNameNS(W, n)[0]; return x ? x.getAttributeNS(W, "val") : null; }
    [].forEach.call(xml(src).documentElement.children, function (e) {
      if (e.localName === "abstractNum") { var k = kinds[e.getAttributeNS(W, "abstractNumId")] = {}; [].forEach.call(e.getElementsByTagNameNS(W, "lvl"), function (l) { k[l.getAttributeNS(W, "ilvl")] = { how: v(l, "numFmt") || "decimal", text: v(l, "lvlText") || "", from: +(v(l, "start") || 1) }; }); }
      if (e.localName === "num") { var o = lists[e.getAttributeNS(W, "numId")] = { kind: v(e, "abstractNumId"), from: {} }; [].forEach.call(e.getElementsByTagNameNS(W, "lvlOverride"), function (l) { var s = v(l, "startOverride"); if (s !== null) o.from[l.getAttributeNS(W, "ilvl")] = +s; }); }
    });
    return function (id, lv) {
      var L = lists[id], k = L && kinds[L.kind], d = k && k[lv]; if (!d || d.how === "none") return ""; if (d.how === "bullet") return d.text.trim() ? "\u2022 " : "";
      function from(i) { return L.from[i] != null ? L.from[i] : k[i] ? k[i].from : 1; }
      var key = Object.keys(L.from).length ? "n" + id : "k" + L.kind, c = at[key] = at[key] || []; for (var i = 0; i < lv; i++) if (c[i] == null) c[i] = from(i);
      c[lv] = c[lv] == null ? from(lv) : c[lv] + 1; c.length = lv + 1;
      return d.text.replace(/%(\d)/g, function (m, n) { return count(c[n - 1], k[n - 1] ? k[n - 1].how : ""); }) + " ";
    };
  }
  function docx(zip) {
    return Promise.all([open(zip, "word/document.xml"), open(zip, "word/styles.xml"), open(zip, "docProps/core.xml"), open(zip, "word/numbering.xml")]).then(function (r) {
      if (!r[0]) throw new Error("This is not a Word file."); var level = {}, blocks = [], num = numbers(r[3]);
      if (r[1]) [].forEach.call(xml(r[1]).getElementsByTagNameNS(W, "style"), function (s) {
        var nm = s.getElementsByTagNameNS(W, "name")[0], o = s.getElementsByTagNameNS(W, "outlineLvl")[0], m = nm && /^heading (\d)/i.exec(nm.getAttributeNS(W, "val") || "");
        var l = m ? +m[1] : o ? +o.getAttributeNS(W, "val") + 1 : 0; if (l && l < 7) level[s.getAttributeNS(W, "styleId")] = l;
      });
      [].forEach.call(xml(r[0]).getElementsByTagNameNS(W, "p"), function (p) {
        var s = "", st = p.getElementsByTagNameNS(W, "pStyle")[0];
        [].forEach.call(p.getElementsByTagNameNS(W, "*"), function (x) {
          if (x.parentNode.localName === "txbxContent") return;
          if (x.localName === "t") s += x.textContent; else if (x.localName === "tab" && x.parentNode.localName === "r") s += " "; else if (x.localName === "br" || x.localName === "cr") s += "\n";
        });
        s = s.split("\n").map(tidy).join("\n").trim(); if (!s) return;
        var np = p.getElementsByTagNameNS(W, "numPr")[0], ni = np && np.getElementsByTagNameNS(W, "numId")[0], nl = np && np.getElementsByTagNameNS(W, "ilvl")[0];
        if (ni) s = num(ni.getAttributeNS(W, "val"), nl ? +nl.getAttributeNS(W, "val") : 0) + s;
        blocks.push({ t: s, h: (st && level[st.getAttributeNS(W, "val")]) || 0 });
      });
      var c = r[2] ? xml(r[2]) : null; function get(n) { var e = c && c.getElementsByTagName(n)[0]; return e ? tidy(e.textContent) : ""; }
      return { title: get("dc:title"), author: "", blocks: blocks };
    });
  }
  function epub(zip) {
    return open(zip, "META-INF/container.xml").then(function (c) {
      var opf = c && xml(c).getElementsByTagName("rootfile")[0]; if (!opf) throw new Error("This is not an EPUB file."); opf = opf.getAttribute("full-path");
      var dir = opf.indexOf("/") < 0 ? "" : opf.replace(/[^/]*$/, "");
      return open(zip, opf).then(function (o) {
        var d = xml(o), files = {}, blocks = [], chain = Promise.resolve(); function all(n) { return [].slice.call(d.getElementsByTagNameNS("*", n)); }
        all("item").forEach(function (i) { if (!/\bnav\b/.test(i.getAttribute("properties") || "")) files[i.getAttribute("id")] = dir + decodeURIComponent(i.getAttribute("href")); });
        all("itemref").forEach(function (r) {
          var f = files[r.getAttribute("idref")]; if (!f) return;
          chain = chain.then(function () { return open(zip, f); }).then(function (h) {
            var b = xml(h, true).body, first = true; if (!b) return;
            (function walk(el) {
              [].forEach.call(el.children, function (x) {
                var n = x.localName; if (/^(script|style|svg|img|table|nav)$/.test(n)) return;
                var inner = [].some.call(x.children, function (y) { return /^(p|div|section|article|h[1-6]|ul|ol|li|blockquote|header|aside|main)$/.test(y.localName); });
                var li = "", up = x.closest("li"), ul = up && up.parentNode;   // the number or the point of a list
                if (up && !up.getAttribute("data-n") && x.textContent.trim()) { if (inner) return walk(x); up.setAttribute("data-n", "1"); var no = +(ul.getAttribute("start") || 1); for (var pv = up.previousElementSibling; pv; pv = pv.previousElementSibling) if (pv.localName === "li") no++; li = ul.localName === "ol" ? count(no, { a: "lowerLetter", A: "upperLetter", i: "lowerRoman", I: "upperRoman" }[ul.getAttribute("type")] || "") + ". " : "\u2022 "; }
                if (inner) return walk(x);
                var y = x.cloneNode(true); [].forEach.call(y.querySelectorAll("br"), function (br) { br.replaceWith("\u0001"); });
                var s = y.textContent.replace(/\s+/g, " ").split("\u0001").map(tidy).join("\n").trim(); if (!s) return;
                blocks.push({ t: li + s, h: /^h[1-6]$/.test(n) ? +n[1] : 0, file: first }); first = false;
              });
            })(b);
          });
        });
        return chain.then(function () { var t = all("title")[0], a = all("creator")[0]; return { title: t ? tidy(t.textContent) : "", author: a ? tidy(a.textContent) : "", blocks: blocks }; });
      });
    });
  }
  function plain(s) {   // chapters: a line that begins with # , or a short line such as "Chapter One" or "Introduction"
    var H = /^(chapter|part|canto|book|introduction|preface|foreword|prologue|epilogue|dedication|conclusion|appendix|glossary)\b[^.!?]{0,90}$/i;
    var blocks = s.replace(/\r\n?/g, "\n").replace(/^\ufeff/, "").split(/\n\s*\n/).map(function (p) { return p.split("\n").map(tidy).join("\n").trim(); }).filter(Boolean).map(function (p) {
      var m = /^#{1,3}\s+(.+)$/.exec(p); return m ? { t: m[1], h: 1 } : { t: p, h: p.indexOf("\n") < 0 && H.test(p) ? 1 : 0 };
    });
    return { title: "", author: "", blocks: blocks };
  }

  // ---------- chapters ----------
  var MARK = /^(TEXTS?|Texts?|VERSES?|Verses?|S[U\u016a]TRAS?|S[u\u016b]tras?|MANTRAS?|Mantras?|\u015al\u014dka|\u015aloka|Sloka)\s+\d+(?:\s*[-\u2013]\s*\d+)?\.?$/;
  var LABEL = /^(sanskrit|devanagari|bengali|verse text|transliteration|synonyms|word for word|translation|purport|commentary)s?\s*:?$/i;
  var FIELD = { sanskrit: "sanskrit", devanagari: "sanskrit", bengali: "sanskrit", "verse text": "translit", transliteration: "translit", synonyms: "synonyms", "word for word": "synonyms", translation: "translation", purport: "purport", commentary: "purport" };
  function items(blocks) {
    var labels = blocks.filter(function (b) { return LABEL.test(b.t); }).length, marks = blocks.filter(function (b) { return MARK.test(b.t); }).length;
    if (!labels || !marks) { var s = blocks.map(function (b) { return b.t; }).join("\n\n"); return s ? [{ body: s }] : []; }
    var out = [], it = null, f = "", intro = [];
    function put(k, t, gap) { it[k] = it[k] ? it[k] + gap + t : t; }
    blocks.forEach(function (b) {
      if (MARK.test(b.t)) { it = { ref: b.t.replace(/\.$/, "") }; out.push(it); f = ""; return; }
      if (!it) { intro.push(b.t); return; }
      var m = LABEL.exec(b.t); if (m) { f = FIELD[m[1].toLowerCase()]; return; }
      var k = f || (/[\u0900-\u09ff]/.test(b.t) ? "sanskrit" : "translit"); put(k, b.t, k === "sanskrit" || k === "translit" ? "\n" : "\n\n");
    });
    if (intro.length) out.unshift({ body: intro.join("\n\n") });
    return out;
  }
  function chapters(blocks, title) {
    var heads = blocks.filter(function (b) { return b.h && !MARK.test(b.t) && !LABEL.test(b.t); }), n = {}, top = 0, out = [], cur = null;
    heads.forEach(function (b) { n[b.h] = (n[b.h] || 0) + 1; });
    for (var l = 1; l < 7 && !top; l++) if (n[l] > 1) top = l;                 // the highest heading that is used more than once marks the chapters
    if (!top && heads.length) top = heads[0].h;
    var byFile = !top && blocks.some(function (b) { return b.file; });
    blocks.forEach(function (b) {
      var head = top ? b.h && b.h <= top && !MARK.test(b.t) && !LABEL.test(b.t) : byFile && b.file;
      if (head) {
        if (cur && !cur.b.length && cur.made) { var t = b.t.replace(/\n/g, " "); cur.name = title && cur.name.toLowerCase() === title.toLowerCase() ? t : cur.name + " " + t; return; }   // "Chapter One" and its name on the next line
        cur = { name: top ? b.t.replace(/\n/g, " ") : b.t.replace(/\n/g, " ").slice(0, 70), b: top ? [] : [b], made: !!top }; out.push(cur); return;
      }
      if (!cur) { cur = { name: title || "Beginning", b: [] }; out.push(cur); }
      cur.b.push(b);
    });
    return out.map(function (c) { return { name: c.name, items: items(c.b) }; }).filter(function (c) { return c.items.length; });
  }
  function read(file) {
    var nm = file.name.toLowerCase(), base = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim(), p;
    if (/\.docx$/.test(nm)) p = file.arrayBuffer().then(unzip).then(docx);
    else if (/\.epub$/.test(nm)) p = file.arrayBuffer().then(unzip).then(epub);
    else if (/\.(txt|md)$/.test(nm)) p = file.text().then(plain);
    else return Promise.reject(new Error("Choose a Word (.docx), EPUB (.epub) or text (.txt) file."));
    return p.then(function (r) {
      var c = chapters(r.blocks, r.title || base); if (!c.length) throw new Error("No text was found in this file.");
      return { title: r.title || base, author: r.author, chapters: c };
    });
  }

  // ---------- the files of the book, the same as tools/book_sizes.py makes ----------
  function lengths(rows) {
    return rows.map(function (r) {
      var long = r.body || r.purport || "", base = ["heading", "translit", "translation"].reduce(function (n, k) { return n + (r[k] || "").length; }, 0) + (r.body ? (r.purport || "").length : 0);
      if (long.length <= 2500) return base + long.length;
      var item = [base], n = 0, size = 0;
      long.split(/\n\s*\n/).forEach(function (p) { n++; size += p.length; if (size >= 900) { item.push(n, size); n = size = 0; } });
      if (n) item.push(n, size); return item;
    });
  }
  function hash(s) { return crypto.subtle.digest("SHA-1", new TextEncoder().encode(s)).then(function (h) { return [].map.call(new Uint8Array(h).slice(0, 4), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }); }
  function packed(s) { return new Response(new Blob([s]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer().then(function (a) { return a.byteLength; }); }
  function build(slug, info, chapters) {   // gives { entry: the line for the list of books, files: { name: text } }
    var files = {}, texts = 0, all = chapters.map(function (c) { return JSON.stringify(c.items); });
    return hash(JSON.stringify(info) + all.join("")).then(function (v) {
      var secs = chapters.map(function (c, i) { var f = v + "-" + ("00" + (i + 1)).slice(-3) + ".json"; files[f] = all[i]; texts += c.items.length; return { name: c.name, file: f, count: c.items.length }; });
      var plan = chapters.map(function (c) { return lengths(c.items); }), letters = 0;
      plan.forEach(function (s) { s.forEach(function (x) { if (typeof x === "number") letters += x; else { letters += x[0]; for (var i = 2; i < x.length; i += 2) letters += x[i]; } }); });
      var find = []; chapters.forEach(function (c, i) { c.items.forEach(function (r, k) { var o = { s: i, i: k }; ["ref", "translit", "translation", "body"].forEach(function (n) { if (r[n]) o[n] = r[n]; }); find.push(o); }); });
      files["search.json"] = JSON.stringify(find);
      files["plan.json"] = JSON.stringify(plan);
      files["book.json"] = JSON.stringify({ slug: slug, title: info.title, author: info.author, v: v, sections: secs });
      var names = Object.keys(files), disk = 0;
      return Promise.all(names.map(function (n) { if (n === "search.json") return 0; disk += new Blob([files[n]]).size; return packed(files[n]); })).then(function (z) {
        return { files: files, entry: { slug: slug, title: info.title, author: info.author, category: info.category, v: v, xv: v, extra: ["plan.json"], len: [letters, texts, secs.length], kb: Math.max(1, Math.round(z.reduce(function (a, b) { return a + b; }, 0) / 1024)), disk: Math.max(1, Math.round(disk / 1024)) } };
      });
    });
  }
  window.ISKCON_BOOKFILE = { read: read, build: build };
})();
