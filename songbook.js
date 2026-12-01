// MEMBER PAGE: Songs & Prayers (table public.songbook, members only, managed in Admin > Songs & prayers).
(function () {
  "use strict";
  var D = window.ISKCON_DATA, list = document.getElementById("sb-list");
  if (!list || !D || !D.READY) return;
  var rows = [], cat = "All", size = 20;
  try { size = Number(localStorage.getItem("sb_size")) || 20; } catch (e) {}
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function lines(t) { return esc(t).replace(/\n{2,}/g, "</p><p>").replace(/\n/g, "<br>"); }
  function css() { list.style.setProperty("--sb", size + "px"); }
  function chips() {
    var cats = ["All"]; rows.forEach(function (r) { if (cats.indexOf(r.category) < 0) cats.push(r.category); });
    document.getElementById("sb-chips").innerHTML = cats.length < 3 ? "" : cats.map(function (c) { return '<button type="button" class="sb-chip' + (c === cat ? " on" : "") + '" data-c="' + esc(c) + '">' + esc(c) + "</button>"; }).join("");
  }
  function paint() {
    var q = norm(document.getElementById("sb-search").value);
    var shown = rows.filter(function (r) { return (cat === "All" || r.category === cat) && (!q || norm(r.title + " " + r.body + " " + (r.meaning || "")).indexOf(q) >= 0); });
    if (!shown.length) { list.innerHTML = '<p class="sb-empty">' + (rows.length ? "Nothing matches your search." : "Nothing here yet.") + "</p>"; return; }
    list.innerHTML = shown.map(function (r) {
      return '<details class="sb-card"><summary><span class="sb-t">' + esc(r.title) + '</span><span class="sb-c">' + esc(r.category) + "</span></summary>" +
        '<div class="sb-body"><div class="sb-text"><p>' + lines(r.body) + "</p></div>" +
        (r.meaning ? '<div class="sb-mean"><strong>Meaning.</strong> ' + lines(r.meaning) + "</div>" : "") +
        (r.source ? '<div class="sb-src">' + esc(r.source) + "</div>" : "") + "</div></details>";
    }).join("");
  }
  document.getElementById("sb-search").addEventListener("input", paint);
  document.getElementById("sb-chips").addEventListener("click", function (e) { var b = e.target.closest("[data-c]"); if (!b) return; cat = b.getAttribute("data-c"); chips(); paint(); });
  function bump(d) { size = Math.min(40, Math.max(15, size + d)); try { localStorage.setItem("sb_size", size); } catch (e) {} css(); }
  document.getElementById("sb-minus").addEventListener("click", function () { bump(-3); });
  document.getElementById("sb-plus").addEventListener("click", function () { bump(3); });
  css();
  D.client.from("songbook").select("id,category,title,body,meaning,source,sort_order").eq("published", true).order("sort_order").order("title").then(function (r) {
    if (r.error) { list.innerHTML = '<p class="sb-empty">This could not be loaded right now. Please try again later.</p>'; return; }
    rows = r.data || []; chips(); paint();
  });
})();
