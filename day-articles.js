// MEMBER DASHBOARD: articles for the day.
//  - An article is matched to a calendar day by the words in its "match_text" (an appearance, disappearance, festival, ekadashi name).
//    Because the match is by name, it comes back by itself every year.
//  - On the day it shows open under "Today"; for the next show_days days (default 7) it is listed under "This week"; after that it is in the "Archive".
//  - Every Vedabase reference in the text (Cc. Ādi 8.68, SB 10.22.1, Kṛṣṇa Book chapter 22 ...) becomes a link to vedabase.io.
//  - A link like dashboard.html?article=<id> (used by the reminder notifications) opens that article directly.
// Nothing is shown when there are no articles (an empty section never appears).
(function () {
  "use strict";
  var D = window.ISKCON_DATA, box = document.getElementById("day-articles");
  if (!box || !D || !D.READY) return;
  var c = D.client, EVD = window.EVD, VB = "https://vedabase.io/en/library/";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function a(url, text) { return '<a href="' + url + '" target="_blank" rel="noopener">' + text + "</a>"; }
  function book(b) { b = norm(b); return b; }       // adi / madhya / antya

  // ---- Vedabase links (works on already-escaped text; each reference is turned into a link exactly once) ----
  var NB = "(?<![\\p{L}\\d])", BK = "(Ādi|Adi|Madhya|Antya)";
  var REF = new RegExp(
    "(?:CC|Cc\\.)\\s*" + BK + "\\s+(\\d+)\\.(\\d+)((?:,\\s*\\d+\\.\\d+)*)" +          // 1,2,3,4  Cc. Madhya 10.187, 10.188
    "|" + NB + BK + "\\s+(\\d+)\\.(\\d+)" +                                            // 5,6,7    bare: Ādi 10.138
    "|" + NB + "(?:ŚB|SB)\\s+(\\d+)\\.(\\d+)\\.(\\d+)" +                                // 8,9,10   SB 10.22.1
    "|\\[(\\d+)\\.(\\d+)\\.(\\d+)\\]" +                                                // 11,12,13 [10.29.1]
    "|Kṛṣṇa Book,?\\s*(?:chapter\\s*)?(\\d+)" +
    "|" + NB + "Bg\\.\\s+(\\d+)\\.(\\d+)" +                                            // 15,16    Bg. 2.14
    "|The Nectar of Devotion, chapter (\\d+)" +                                         // 17
    "|The Nectar of Instruction, text (\\d+)", "gu");                                   // 18
  function linkRefs(t) {
    return t.replace(REF, function (m, b1, c1, v1, more, b2, c2, v2, sc, sch, sv, bc, bch, bv, kb, gc, gv, nd, ni) {
      if (b1) {
        var out = a(VB + "cc/" + book(b1) + "/" + c1 + "/" + v1 + "/", m.slice(0, m.length - more.length));
        (more.match(/\d+\.\d+/g) || []).forEach(function (x) { var p = x.split("."); out += ", " + a(VB + "cc/" + book(b1) + "/" + p[0] + "/" + p[1] + "/", x); });
        return out;
      }
      if (b2) return a(VB + "cc/" + book(b2) + "/" + c2 + "/" + v2 + "/", m);
      if (sc) return a(VB + "sb/" + sc + "/" + sch + "/" + sv + "/", m);
      if (bc) return "[" + a(VB + "sb/" + bc + "/" + bch + "/" + bv + "/", bc + "." + bch + "." + bv) + "]";
      if (kb) return a(VB + "kb/" + kb + "/", m);
      if (gc) return a(VB + "bg/" + gc + "/" + gv + "/", m);
      if (nd) return a(VB + "nod/" + nd + "/", m);
      if (ni) return a(VB + "noi/" + ni + "/", m);
      return m;
    });
  }
  // blank line = new paragraph; "## " = heading; lines starting ">" = a verse; other single line breaks stay as line breaks
  function fmt(body) {
    return String(body || "").replace(/\r/g, "").split(/\n{2,}/).map(function (b) {
      b = b.trim(); if (!b) return "";
      if (/^##\s/.test(b)) return "<h4>" + esc(b.replace(/^##\s+/, "")) + "</h4>";
      if (/^>/.test(b)) return '<blockquote class="da-verse">' + b.split("\n").map(function (l) { return linkRefs(esc(l.replace(/^>\s?/, ""))); }).join("<br>") + "</blockquote>";
      return "<p>" + b.split("\n").map(function (l) { return linkRefs(esc(l)); }).join("<br>") + "</p>";
    }).join("");
  }
  function card(x, tag, open) {
    return '<details class="da-card" id="art-' + esc(x.id) + '"' + (open ? " open" : "") + '><summary><span class="da-t">' + esc(x.title) + '</span>' + (tag ? '<small class="da-tag">' + esc(tag) + '</small>' : "") + '</summary><div class="da-body">' +
      (x.source ? '<p class="da-src">' + esc(x.source) + '</p>' : "") + fmt(x.body) + '<p class="da-by">' + esc(x.author || "") + '</p></div></details>';
  }
  var plainName = function (s) { return window.CAL_SAY ? window.CAL_SAY(s) : s; };
  // new and full moon; some months that lunar day begins and ends between two sunrises, and then it is counted on the day it falls in
  function skipped(t, next) { return t === 13 && next === 15 || t === 28 && next === 0; }
  function moon(t, next) { return t === 14 || t === 13 && next === 15 ? ["Amavasya (new moon)"] : t === 29 || t === 28 && next === 0 ? ["Purnima (full moon)"] : []; }
  function ago(n) { return n === 1 ? "yesterday" : n + " days ago"; }

  Promise.all([
    c.from("articles").select("*").eq("published", true).eq("members_only", true).order("article_date", { ascending: false }).limit(200),
    EVD ? EVD.loadG() : Promise.resolve(window.ISKCON_GCAL)
  ]).then(function (r) {
    var list = (r[0] && r[0].data) || [], G = r[1];
    if (!list.length) return;
    var t0 = G && G.place ? G.iso(G.today()) : EVD.today(), sd = function (x) { return x.show_days == null ? 7 : Math.min(31, Math.max(0, +x.show_days)); };
    // an article is first posted on the first matching day on or after (its creation date - its window), so it stays hidden until then
    var lower = {}; list.forEach(function (x) { lower[x.id] = EVD.addDays(String(x.created_at || t0).slice(0, 10), -sd(x)); });
    var from = list.map(function (x) { return lower[x.id]; }).sort()[0]; var floor = EVD.addDays(t0, -400); if (from < floor) from = floor;
    var count = Math.max(1, Math.round((Date.parse(t0) - Date.parse(from)) / 86400000) + 1);
    var go = G ? G.range(G.parseIso(from), count + 1).catch(function () { return []; }) : Promise.resolve([]);
    go.then(function (days) {
      var hits = {};
      days.forEach(function (v, i) {
        var iso = G.iso(v.date), names = (v.events || []).concat(v.ekadasi ? [v.ekadasi] : [], moon(v.tithi, days[i + 1] && days[i + 1].tithi));
        list.forEach(function (x) {
          if (!x.match_text || iso < lower[x.id] || iso > t0) return;
          if (skipped(v.tithi, days[i + 1] && days[i + 1].tithi) && iso < String(x.created_at || t0).slice(0, 10)) return;
          var words = x.match_text.split(",").map(function (w) { return norm(w).trim(); }).filter(Boolean);
          var hit = names.filter(function (nm) { var n = norm(nm) + "|" + norm(plainName(nm)); return words.some(function (w) { return n.indexOf(w) >= 0; }); })[0];
          if (hit && (!hits[x.id] || iso > hits[x.id].iso)) hits[x.id] = { iso: iso, name: hit };
        });
      });
      var today = [], week = [], arch = [];
      list.forEach(function (x) {
        var h = hits[x.id], back = h ? Math.round((Date.parse(t0) - Date.parse(h.iso)) / 86400000) : -1;
        if (h && back === 0) today.push([x, "Today: " + plainName(h.name)]);
        else if (h && back <= sd(x)) week.push([x, plainName(h.name) + " (" + ago(back) + ")"]);
        else if (h || !x.match_text) arch.push([x, ""]);       // posted before = archive; an article with no day is always in the list; one not yet due stays hidden
      });
      var wanted = new URLSearchParams(location.search).get("article");
      var h = "";
      if (today.length) h += '<h2 class="pm-h">Today</h2>' + today.map(function (p) { return card(p[0], p[1], true); }).join("");
      if (week.length) h += '<h2 class="pm-h">This week</h2>' + week.map(function (p) { return card(p[0], p[1], p[0].id === wanted); }).join("");
      if (arch.length) h += '<details class="da-all"' + (!today.length && !week.length || arch.some(function (p) { return p[0].id === wanted; }) ? " open" : "") + '><summary class="pm-h">Archive</summary>' + arch.map(function (p) { return card(p[0], "", p[0].id === wanted); }).join("") + '</details>';
      box.innerHTML = h; box.hidden = !h;
      if (wanted) { var el = document.getElementById("art-" + wanted); if (el) { el.open = true; setTimeout(function () { el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 250); } }
    });
  }).catch(function () { /* the section simply stays hidden */ });
})();
