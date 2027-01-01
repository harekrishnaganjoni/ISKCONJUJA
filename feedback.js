// ============================================================
// FEEDBACK from a member (owner, 30 Dec 2026): a message, with a picture if they like. Opened from the menu under the member's name (portal.js).
// Sent with the member's name (from the sign-in), the page, the version and the kind of phone. Read in Admin > Feedback (admin-feedback.js, SQL 68).
// Under the form: the member's own messages with the answers of the admins (SQL 70).
// The picture is made small on the device before it is sent.
// ============================================================
(function () {
  "use strict";
  var F = window.ISKCON_FEEDBACK, box = null, shot = "", back = null;
  function $(id) { return document.getElementById(id); }
  function say(t) { $("fb-say").textContent = t; }

  function small(file) {      // a JPEG of at most 1400 pixels and about 290 KB, as base64
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), i = new Image();
      i.onerror = function () { URL.revokeObjectURL(u); no(new Error("picture")); };
      i.onload = function () {
        URL.revokeObjectURL(u);
        var side = 1400, q = 0.8, out;
        do {
          var k = Math.min(1, side / Math.max(i.width, i.height)), c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(i.width * k)); c.height = Math.max(1, Math.round(i.height * k));
          var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height);
          out = c.toDataURL("image/jpeg", q).split(",")[1]; q -= 0.1; if (q < 0.45) { q = 0.7; side = Math.round(side * 0.75); }
        } while (out.length > 390000 && side > 300);
        ok(out);
      };
      i.src = u;
    });
  }
  function picture(file) {
    if (!file) return;
    say("");
    small(file).then(function (b) { shot = b; $("fb-img").src = "data:image/jpeg;base64," + b; $("fb-shot").hidden = false; $("fb-pick").hidden = true; }).catch(function () { say("This picture can't be opened. Please try another one."); });
  }
  function close() { box.hidden = true; if (back && back.focus) back.focus(); }

  function make() {
    box = document.createElement("div"); box.className = "install-help"; box.id = "fb-box";
    box.innerHTML = '<div class="install-card fb-card" role="dialog" aria-modal="true" aria-labelledby="fb-h"><h3 id="fb-h">Feedback</h3><form id="fb-form">' +
      '<label for="fb-text" class="fb-l">What works, what doesn\'t, or what is missing?</label><textarea id="fb-text" rows="5" maxlength="4000"></textarea>' +
      '<input type="file" id="fb-file" accept="image/*" hidden><button type="button" class="button secondary" id="fb-pick">Add a picture</button>' +
      '<div id="fb-shot" hidden><img id="fb-img" alt="Your picture"><button type="button" class="button secondary" id="fb-drop">Remove</button></div>' +
      '<p class="fb-note">Sent to the admins with your name, the app version and your kind of phone.</p><p id="fb-say" role="status"></p>' +
      '<div class="fb-row"><button type="button" class="button secondary" id="fb-close">Close</button><button type="submit" class="button" id="fb-send">Send</button></div></form><section id="fb-mine" aria-labelledby="fb-mh" hidden><h4 id="fb-mh">Your messages</h4><div id="fb-ml"></div></section></div>';
    document.body.appendChild(box);
    box.addEventListener("click", function (e) { if (e.target === box) close(); });      // the text stays for the next time it is opened
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hidden) close(); });
    $("fb-close").addEventListener("click", close);
    $("fb-pick").addEventListener("click", function () { $("fb-file").click(); });
    $("fb-file").addEventListener("change", function () { picture(this.files[0]); this.value = ""; });
    $("fb-drop").addEventListener("click", drop);
    box.addEventListener("paste", function (e) { var f = [].filter.call((e.clipboardData && e.clipboardData.files) || [], function (x) { return /^image\//.test(x.type); })[0]; if (f) { e.preventDefault(); picture(f); } });
    $("fb-form").addEventListener("submit", send);
  }
  function mine(show) {      // show: there is a new answer, go straight to it
    F.mine().then(function (a) {
      var l = $("fb-ml"); l.textContent = ""; $("fb-mine").hidden = !(a && a.length); if (!a) return;
      function p(c, t, to) { var e = document.createElement("p"); e.className = c; e.textContent = t; to.appendChild(e); }
      function day(t) { return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); }
      a.slice().sort(function (x, y) { return (y.replied_at || y.at) > (x.replied_at || x.at) ? 1 : -1; }).forEach(function (x) {
        var d = document.createElement("article"); d.className = "fb-own"; p("fb-d", day(x.at), d); p("fb-t", x.message || "A picture", d);
        if (x.reply) { var r = document.createElement("div"); r.className = "fb-re"; p("fb-d", "Answer, " + day(x.replied_at), r); p("fb-t", x.reply, r); d.appendChild(r); }
        l.appendChild(d);
      });
      if (show && l.querySelector(".fb-re")) l.querySelector(".fb-re").scrollIntoView({ block: "center" });
      F.mark(a); try { if (F.last) localStorage.setItem("fb_seen", F.last); localStorage.setItem("fb_last", F.last); } catch (e) {} F.mark(a);
    }).catch(function () {});
  }
  function drop() { shot = ""; $("fb-img").removeAttribute("src"); $("fb-shot").hidden = true; $("fb-pick").hidden = false; }
  function send(e) {
    e.preventDefault();
    var t = $("fb-text").value.trim(), b = $("fb-send");
    if (!t && !shot) { say("Please write something first."); $("fb-text").focus(); return; }
    b.disabled = true; say("Sending\u2026");
    var D = window.ISKCON_DATA, place = window.ISKCON_PAGE.replace(".html", "") + (/^#(b|song)\//.test(location.hash) ? " " + location.hash : "");
    (D && D.client ? D.client.auth.getSession().then(function (r) { return r.data.session && r.data.session.access_token; }) : Promise.resolve("")).then(function (token) {
      return F.send({ kind: "message", message: t, shot: shot, place: place }, token);
    }).then(function (r) {
      if (r === "full") { say("A lot has been sent today. Please try again tomorrow."); return; }
      $("fb-text").value = ""; drop(); say("Thank you! Your feedback is sent. An answer will appear here."); mine();
    }).catch(function () { say(navigator.onLine === false ? "No internet. Please try again later." : "This was not sent. Please try again."); }).then(function () { b.disabled = false; });
  }
  F.open = function () {
    if (!box) make();
    back = $("ph-me-btn"); var m = $("ph-me-menu"); if (m) m.hidden = true; if (back) back.setAttribute("aria-expanded", "false");
    say(""); box.hidden = false; var n = back && back.classList.contains("has-new"); if (n) $("fb-close").focus({ preventScroll: true }); else $("fb-text").focus(); mine(n);
  };
})();
