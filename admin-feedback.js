// ============================================================
// ADMIN > FEEDBACK (owner, 30 Dec 2026): messages from people and problems noticed by the apps themselves, from ISKCON Juja and Krishna Wallpapers.
// An answer appears in the app that sent the message, only for its sender (SQL 70).
// Table app_feedback (SQL 68). Members send with feedback.js, problems come from portal.js, the wallpaper app sends by itself.
// ============================================================
(function () {
  "use strict";
  var D = window.ISKCON_DATA, box = document.getElementById("fb-admin");
  if (!box || !D || !D.READY) return;
  var sb = D.client, rows = [], names = {}, kind = "message", app = "", done = false, started = false;
  var APPS = { juja: "ISKCON Juja", wallpapers: "Krishna Wallpapers" }, COLS = "id,created_at,last_seen,app,kind,message,version,place,device,contact,user_id,has_shot,times,status,can_reply,reply,replied_at";
  function T(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function $(id) { return document.getElementById(id); }
  function when(t) { return new Date(t).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }
  function why(e) { var m = (e && e.message) || String(e); return /app_feedback/i.test(m) ? "Run SQL 70 in Supabase first." : "This did not work: " + m; }

  box.innerHTML = '<div class="fb-bar"><div class="fb-seg" role="group" aria-label="What to show"><button type="button" data-k="message" aria-pressed="true">Messages</button><button type="button" data-k="problem" aria-pressed="false">Problems</button></div>' +
    '<label class="fld"><span class="l">App</span><select id="fb-app"><option value="">Both</option><option value="juja">ISKCON Juja</option><option value="wallpapers">Krishna Wallpapers</option></select></label>' +
    '<label class="fb-chk"><input type="checkbox" id="fb-done"> Show done</label><button type="button" class="button secondary" id="fb-copy">Copy the list</button></div><p id="fb-state" role="status"></p><div id="fb-list"></div>';

  function badge() {
    sb.from("app_feedback").select("id", { count: "exact", head: true }).eq("kind", "message").eq("status", "new").then(function (r) { var b = $("badge-feedback"); if (!b || r.error) return; b.hidden = !r.count; b.textContent = r.count || ""; }, function () {});
  }
  function load() {
    started = true; $("fb-list").innerHTML = '<p class="adm-help">Loading...</p>';
    sb.from("app_feedback").select(COLS).order("last_seen", { ascending: false }).limit(500).then(function (r) {
      if (r.error) throw r.error; rows = r.data || [];
      var ids = rows.map(function (x) { return x.user_id; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; });
      return ids.length ? Promise.all([sb.from("profiles").select("*").in("id", ids), sb.from("member_onboarding").select("*").in("user_id", ids)]) : [];
    }).then(function (r) {
      ((r[0] && r[0].data) || []).forEach(function (p) { names[p.id] = p.full_name || p.email; });
      ((r[1] && r[1].data) || []).forEach(function (p) { if (p.full_name) names[p.user_id] = p.full_name; });
      list();
    }).catch(function (e) { started = false; $("fb-list").innerHTML = '<p class="adm-help">' + T(why(e)) + "</p>"; });
  }
  function shown() { return rows.filter(function (x) { return x.kind === kind && (!app || x.app === app) && (done || x.status === "new"); }); }
  function who(x) { return x.user_id ? names[x.user_id] || "A member" : x.contact || "No name"; }
  function facts(x) { return [APPS[x.app] + (x.version ? " " + x.version : ""), x.place, x.device].filter(Boolean).join(" \u00b7 "); }
  function list() {
    var a = shown();
    if (kind === "problem") a.sort(function (x, y) { return y.times - x.times; });
    $("fb-copy").hidden = !a.length;
    $("fb-list").innerHTML = a.length ? a.map(function (x) {
      return '<article class="fb-item' + (x.status === "done" ? " is-done" : "") + '" data-id="' + T(x.id) + '"><p class="fb-top">' +
        (x.kind === "message" ? "<strong>" + T(who(x)) + "</strong> <span>" + T(when(x.created_at)) + "</span>" : "<strong>" + x.times + (x.times === 1 ? " time" : " times") + "</strong> <span>last " + T(when(x.last_seen)) + "</span>") + "</p>" +
        (x.kind === "message" ? '<p class="fb-msg">' + T(x.message) + "</p>" : '<pre class="fb-msg" tabindex="0">' + T(x.message) + "</pre>") + '<p class="fb-facts">' + T(facts(x)) + "</p>" +
        (x.reply ? '<div class="fb-re"><p class="fb-facts">Answered ' + T(when(x.replied_at)) + '</p><p class="fb-msg">' + T(x.reply) + "</p></div>" : "") +
        '<div class="fb-pic"></div><div class="fb-act">' + (x.can_reply ? '<button type="button" class="button" data-a="reply">' + (x.reply ? "Change the answer" : "Reply") + "</button>" : "") + (x.has_shot ? '<button type="button" class="button secondary" data-a="shot">Show the picture</button>' : "") +
        '<button type="button" class="button secondary" data-a="done">' + (x.status === "done" ? "Not done" : "Done") + '</button><button type="button" class="button secondary" data-a="del">Delete</button></div></article>';
    }).join("") : '<p class="adm-help">Nothing here.</p>';
  }
  $("fb-list").addEventListener("click", function (e) {
    var b = e.target.closest("[data-a]"); if (!b) return;
    var it = b.closest(".fb-item"), x = rows.filter(function (r) { return r.id === it.getAttribute("data-id"); })[0], act = b.getAttribute("data-a");
    function bad(err) { b.disabled = false; $("fb-state").textContent = why(err); }
    $("fb-state").textContent = "";
    if (act === "reply") {
      var f = it.querySelector(".fb-form"); if (f) { f.remove(); return; }
      f = document.createElement("form"); f.className = "fb-form"; f.innerHTML = '<label>Your answer<textarea rows="4" maxlength="4000" required></textarea></label><p class="fb-facts">It appears in ' + APPS[x.app] + ' under Feedback. Only the sender can read it.</p><button class="button">Send</button>';
      it.appendChild(f); var ta = f.querySelector("textarea"); ta.value = x.reply || ""; ta.focus();
      f.addEventListener("submit", function (ev) {
        ev.preventDefault(); var t = ta.value.trim(), s = f.querySelector("button"), at = new Date().toISOString(); if (!t) return; s.disabled = true;
        sb.from("app_feedback").update({ reply: t, replied_at: at }).eq("id", x.id).select("id").then(function (r) {
          if (r.error || !r.data.length) { s.disabled = false; $("fb-state").textContent = why(r.error || { message: "the message is no longer there" }); return; }
          x.reply = t; x.replied_at = at; list(); $("fb-state").textContent = "Your answer is sent.";
        }, function (err) { s.disabled = false; $("fb-state").textContent = why(err); });
      });
    } else if (act === "shot") {
      var pic = it.querySelector(".fb-pic"); if (pic.firstChild) { pic.innerHTML = ""; b.textContent = "Show the picture"; return; }
      b.disabled = true;
      sb.from("app_feedback").select("shot").eq("id", x.id).single().then(function (r) { if (r.error) return bad(r.error); b.disabled = false; b.textContent = "Hide the picture"; var i = new Image(); i.alt = "Picture sent with this message"; i.src = "data:image/jpeg;base64," + r.data.shot; pic.appendChild(i); }, bad);
    } else if (act === "done") {
      var s = x.status === "done" ? "new" : "done"; b.disabled = true;
      sb.from("app_feedback").update({ status: s }).eq("id", x.id).then(function (r) { if (r.error) return bad(r.error); x.status = s; list(); badge(); }, bad);
    } else if (confirm("Delete this? This cannot be undone.")) {
      b.disabled = true;
      sb.from("app_feedback").delete().eq("id", x.id).then(function (r) { if (r.error) return bad(r.error); rows = rows.filter(function (y) { return y !== x; }); list(); badge(); }, bad);
    }
  });
  box.querySelector(".fb-seg").addEventListener("click", function (e) { var b = e.target.closest("[data-k]"); if (!b) return; kind = b.getAttribute("data-k"); [].forEach.call(this.children, function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); }); list(); });
  $("fb-app").addEventListener("change", function () { app = this.value; list(); });
  $("fb-done").addEventListener("change", function () { done = this.checked; list(); });
  $("fb-copy").addEventListener("click", function () {      // without names, to hand over for the repair of the app
    var t = shown().map(function (x) { return "- " + when(x.last_seen) + (x.times > 1 ? ", " + x.times + " times" : "") + "\n  " + x.message.replace(/\n/g, "\n  ") + "\n  (" + facts(x) + (x.has_shot ? "; with a picture" : "") + ")"; }).join("\n");
    navigator.clipboard.writeText(t).then(function () { $("fb-state").textContent = "Copied, without the names."; }, function () { $("fb-state").textContent = "Copying did not work in this browser."; });
  });

  var tab = document.querySelector('[data-tab="feedback"]');
  if (tab) tab.addEventListener("click", function () { if (!started) load(); });
  if (tab && tab.classList.contains("active")) load();
  badge();
})();
