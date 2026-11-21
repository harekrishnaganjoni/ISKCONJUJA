// MEMBER DASHBOARD: articles for the day. An article shows at the top on the days whose Vaishnava calendar name contains
// one of its "match_text" words (appearance, disappearance, festival, ekadashi). All articles can be reread below.
// Nothing is shown when there are no articles (an empty section never appears).
(function () {
  "use strict";
  var D = window.ISKCON_DATA, box = document.getElementById("day-articles");
  if (!box || !D || !D.READY) return;
  var c = D.client;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  // blank line = new paragraph; "## " = heading; lines starting ">" = a verse; other single line breaks stay as line breaks
  function fmt(body) {
    return String(body || "").replace(/\r/g, "").split(/\n{2,}/).map(function (b) {
      b = b.trim(); if (!b) return "";
      if (/^##\s/.test(b)) return "<h4>" + esc(b.replace(/^##\s+/, "")) + "</h4>";
      if (/^>/.test(b)) return '<blockquote class="da-verse">' + b.split("\n").map(function (l) { return esc(l.replace(/^>\s?/, "")); }).join("<br>") + "</blockquote>";
      return "<p>" + b.split("\n").map(esc).join("<br>") + "</p>";
    }).join("");
  }
  function card(a, tag, open) {
    return '<details class="da-card"' + (open ? " open" : "") + '><summary><span class="da-t">' + esc(a.title) + '</span>' + (tag ? '<small class="da-tag">' + esc(tag) + '</small>' : "") + '</summary><div class="da-body">' +
      (a.source ? '<p class="da-src">' + esc(a.source) + '</p>' : "") + fmt(a.body) + '<p class="da-by">' + esc(a.author || "") + '</p></div></details>';
  }
  Promise.all([
    c.from("articles").select("id,title,body,author,source,article_date,match_text").eq("published", true).eq("members_only", true).order("article_date", { ascending: false }).limit(100),
    window.EVD ? window.EVD.loadG() : Promise.resolve(window.ISKCON_GCAL)
  ]).then(function (r) {
    var list = (r[0] && r[0].data) || [], G = r[1];
    if (!list.length) return;
    var go = G ? G.day(G.today()).catch(function () { return null; }) : Promise.resolve(null);
    go.then(function (v) {
      var hay = v ? norm((v.events || []).concat(v.ekadasi || []).join(" | ")) : "";
      var today = list.filter(function (a) { return a.match_text && a.match_text.split(",").some(function (w) { w = norm(w).trim(); return w && hay.indexOf(w) >= 0; }); });
      var names = v ? (v.events || []).concat(v.ekadasi ? [v.ekadasi] : []) : [];
      var h = "";
      if (today.length) h += '<h2 class="pm-h">Today</h2>' + today.map(function (a) { return card(a, "Today: " + (window.PLAIN ? window.PLAIN(names[0] || "") : names[0] || ""), true); }).join("");
      var rest = list.filter(function (a) { return today.indexOf(a) < 0; });
      if (rest.length) h += '<details class="da-all"' + (today.length ? "" : " open") + '><summary class="pm-h">Articles</summary>' + rest.map(function (a) { return card(a, a.match_text ? "" : "", false); }).join("") + '</details>';
      box.innerHTML = h; box.hidden = !h;
    });
  }).catch(function () { /* the section simply stays hidden */ });
})();
