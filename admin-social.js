// ============================================================
// ADMIN > SOCIAL POSTS (owner, 2 Jan 2027): the newest posts of Instagram. "Share" hands the first picture, or the video, to WhatsApp with
// only the link as its caption. The list is kept by worker/social.js, which also sends admins the notification "The new post is out".
// ============================================================
(function () {
  "use strict";
  var D = window.ISKCON_DATA, box = document.getElementById("sp-admin"), posts = [], files = {}, at = 0;
  if (!box || !D || !D.READY) return;
  var NAMES = { instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", facebook: "Facebook" };
  function T(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function video(p) { return /^video/.test(p.type); }
  function src(p) { return "/social-media/" + encodeURIComponent(p.id); }
  function name(p) { return "iskcon-juja-" + p.at.slice(0, 10) + (video(p) ? (/quicktime/.test(p.type) ? ".mov" : ".mp4") : /png/.test(p.type) ? ".png" : /webp/.test(p.type) ? ".webp" : ".jpg"); }
  var canShare = false;
  try { canShare = !!navigator.canShare && navigator.canShare({ files: [new File(["x"], "x.jpg", { type: "image/jpeg" })] }); } catch (e) {}
  function card(p, i) {
    var when = new Date(p.at).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }), what = video(p) ? "video" : "picture", of = T(" of " + when);
    return '<article class="ar-item" data-i="' + i + '"><p><a target="_blank" rel="noopener noreferrer" href="' + T(p.link) + '"><strong>' + T((NAMES[p.on] || p.on) + ", " + when) + "</strong></a></p>" +
      (video(p) ? '<video class="sp-pic" controls playsinline preload="none" poster="' + T(p.thumb) + '" src="' + T(src(p)) + '" aria-label="Video' + of + '"></video>' : '<img class="sp-pic" loading="lazy" alt="Post' + of + '" src="' + T(src(p)) + '">') +
      '<div class="fb-act">' + (canShare ? '<button type="button" class="button" data-a="share" aria-label="Share the post' + of + '">Share</button>' : '<a class="button" href="' + T(src(p)) + '" download="' + name(p) + '" aria-label="Save the ' + what + of + '">Save the ' + what + "</a>") +
      '<button type="button" class="button secondary" data-a="copy" aria-label="Copy the link of the post' + of + '">Copy the link</button></div><p class="ar-say" role="status"></p></article>';
  }
  function get(p) {   // the picture or video as a file, kept for the next tap
    if (!files[p.id]) files[p.id] = fetch(src(p)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(function (b) { return (files[p.id].ready = new File([b], name(p), { type: p.type })); });
    files[p.id].catch(function () { delete files[p.id]; });
    return files[p.id];
  }
  function copy(p) { try { return navigator.clipboard.writeText(p.link); } catch (e) { return Promise.reject(e); } }
  function load() {
    at = Date.now(); if (!posts.length) box.innerHTML = '<p class="adm-help" role="status">Loading...</p>';
    D.client.from("site_settings").select("value").eq("key", "social_posts").maybeSingle().then(function (r) {
      if (r.error) throw r.error;
      var v = null; try { v = JSON.parse(r.data.value); } catch (e) {}
      var l = (v && v.posts) || [], h = l.map(function (p) { return p.id; }).join();
      if (l.length && h === posts.map(function (p) { return p.id; }).join()) return;
      posts = l;
      box.innerHTML = (v && v.err ? '<p class="adm-help">Buffer did not answer: ' + T(v.err) + "</p>" : "") + (l.length ? l.map(card).join("") : '<p class="adm-help">No posts yet.</p>');
      if (canShare && l[0] && !video(l[0])) get(l[0]).catch(function () {});      // ready before the tap
    }).catch(function () { at = 0; if (!posts.length) box.innerHTML = '<p class="adm-help" role="status">The posts could not be loaded. Check the connection and open this page again.</p>'; });
  }
  box.addEventListener("click", function (e) {
    var b = e.target.closest("[data-a]"); if (!b) return;
    var it = b.closest(".ar-item"), p = posts[+it.getAttribute("data-i")], say = it.querySelector(".ar-say");
    if (b.getAttribute("data-a") === "copy") { copy(p).then(function () { say.textContent = "Link copied."; }, function () { say.textContent = p.link; }); return; }
    function share(f) {   // the link is copied as well: it can be pasted if WhatsApp leaves the caption out
      var copied = false; copy(p).then(function () { copied = true; }, function () {});
      return navigator.share({ files: [f], text: p.link }).then(function () { say.textContent = copied ? "No caption in WhatsApp? Paste: the link is copied." : ""; }, function (x) {
        if (x && x.name === "NotAllowedError") { b.textContent = "Share now"; say.textContent = "Ready. Tap Share now."; } else if (!x || x.name !== "AbortError") say.textContent = "This phone could not share it.";
      });
    }
    var f = files[p.id] && files[p.id].ready; if (f) { share(f); return; }
    b.disabled = true; say.textContent = "Getting the " + (video(p) ? "video" : "picture") + "...";
    get(p).then(function (f) { b.disabled = false; say.textContent = ""; return share(f); }, function () { b.disabled = false; say.textContent = "It could not be loaded. Check the connection and try again."; });
  });
  var tab = document.querySelector('[data-tab="social"]'); if (!tab) return;
  tab.addEventListener("click", load);
  document.addEventListener("visibilitychange", function () { if (!document.hidden && tab.classList.contains("active") && Date.now() - at > 30000) load(); });      // opened again from a notification
  if (tab.classList.contains("active")) load();
})();
