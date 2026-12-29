// ============================================================
// AUTH GUARD — include on any page that must only be seen by a
// signed-in member ("member") or a signed-in admin ("admin").
// Usage: <script src="auth-guard.js" data-require="admin"></script>
// Must load AFTER data.js. While checking, the page content is
// hidden (via the "auth-checking" class on <body>) so nobody
// ever sees a flash of protected content before the redirect.
// ============================================================
(function () {
  "use strict";
  document.body.classList.add("auth-checking");
  // opened by the Android app (its widget is told the chosen place, place.js)
  try { if (/^android-app:\/\/ke\.co\.iskconjuja\.portal/.test(document.referrer)) sessionStorage.setItem("android_app", "1"); } catch (e) {}
  // "?app=3": the app says which version it is, so that a newer one can be offered (app-update.js)
  try { var av = /[?&]app=(\d+)/.exec(location.search); if (av) { sessionStorage.setItem("android_app", "1"); sessionStorage.setItem("android_app_v", av[1]); history.replaceState(history.state, "", location.pathname + location.search.replace(/([?&])app=\d+&?/, "$1").replace(/[?&]$/, "") + location.hash); } } catch (e) {}

  function ready(fn) {
    if (window.ISKCON_DATA) fn(); else document.addEventListener("DOMContentLoaded", fn);
  }

  ready(function () {
    var thisScript = document.currentScript || document.querySelector('script[src^="auth-guard.js"]');
    var require = (thisScript && thisScript.getAttribute("data-require")) || "member";

    if (!window.ISKCON_DATA || !window.ISKCON_DATA.READY) {
      // Backend not connected yet: nothing to check against, so send
      // everyone to the login page rather than show a half-working page.
      window.location.href = "devotees.html";
      return;
    }

    // Speed: the sign-in token is kept in this browser, and the role is remembered per person, so a returning member sees the page at once.
    // The role is then re-checked in the background (and the page is closed off if it no longer applies).
    var RK = "iskcon_role_", cached = null, uid0 = null;
    function allowed(role) { return require === "admin" ? (role === "admin" || role === "super_admin") : (role === "member" || role === "admin" || role === "super_admin"); }
    try { window.ISKCON_DATA.client.auth.getSession().then(function (s) {
      uid0 = s && s.data && s.data.session && s.data.session.user.id;
      try { cached = uid0 && localStorage.getItem(RK + uid0); } catch (e) {}
      if (cached && allowed(cached)) {
        window.ISKCON_CURRENT_ROLE = cached; document.body.classList.remove("auth-checking");
      }
    }); } catch (e) {}
    window.ISKCON_DATA.getSessionAndRole().then(function (r) {
      try { if (r.session) { localStorage.setItem(RK + r.session.user.id, r.role || "pending"); localStorage.setItem("iskcon_appr_" + r.session.user.id, r.approval || "approved"); } } catch (e) {}
      window.ISKCON_APPROVAL = r.approval || "approved";
      // Rejected: this is their last sign-in. Show the reason; closing it deletes the account.
      if (r.session && r.approval === "rejected") {
        document.body.classList.remove("auth-checking");
        document.body.innerHTML = '<main style="min-height:70vh;display:flex;align-items:center;justify-content:center;text-align:center;padding:40px 20px;"><div style="max-width:520px;">' +
          '<h1>Your registration was not approved</h1><p style="margin-top:12px;">The admins left this message for you:</p>' +
          '<blockquote style="margin:14px 0;padding:12px 16px;border-left:4px solid var(--gold,#d4ac0d);background:rgba(0,0,0,.04);text-align:left;" id="rej-reason"></blockquote>' +
          '<p style="font-size:13px;">When you close this message your account is deleted. You are welcome to register again or contact us on WhatsApp.</p>' +
          '<p style="margin-top:16px;"><button class="button" id="rej-ok" type="button">Close and delete my account</button></p></div></main>';
        document.getElementById("rej-reason").textContent = r.reject_reason || "No reason was given.";
        document.getElementById("rej-ok").addEventListener("click", function () {
          window.ISKCON_DATA.finishRejection().then(function () { window.ISKCON_DATA.client.auth.signOut().then(function () { window.location.href = "index.html"; }); });
        });
        return;
      }
      var role = r.role;
      var loggedIn = !!r.session;
      // Big screen (tv.html): used without signing in. Only the pages with nothing personal; the database gives a visitor only what everyone may read.
      var guest = false; try { guest = localStorage.getItem("iskcon_guest") === "1"; if (loggedIn && guest) { localStorage.removeItem("iskcon_guest"); guest = false; [].forEach.call(document.querySelectorAll(".ph-guest"), function (n) { n.remove(); }); } } catch (e) {}
      if (!loggedIn && guest && require === "member") {
        if (/^(dashboard|songbook|books|calendar|juja)\.html$/.test(window.ISKCON_PAGE || "")) { window.ISKCON_CURRENT_ROLE = "guest"; document.documentElement.classList.add("guest"); document.body.classList.remove("auth-checking"); }
        else window.location.replace("tv.html");
        return;
      }
      // The account of a centre, temple or institution: its name stands in the bar, and questions meant for a person are left out.
      var meta = (r.session && r.session.user.user_metadata) || {};
      if (meta.account === "centre") { document.documentElement.classList.add("centre"); var tag = document.querySelector(".ph-tag"); if (tag && require === "member" && meta.centre) tag.textContent = meta.centre; }
      // "Show ISKCON Juja" is kept in the account, so it is the same on every device
      try { if (meta.juja && (localStorage.getItem("iskcon_juja") === "0") !== (meta.juja === "no")) { localStorage.setItem("iskcon_juja", meta.juja === "no" ? "0" : "1"); if (require === "member") { window.location.reload(); return; } } } catch (e) {}
      var isMember = loggedIn && (role === "member" || role === "admin" || role === "super_admin");
      var isAdmin = loggedIn && (role === "admin" || role === "super_admin");

      if (!loggedIn) { window.location.href = "devotees.html"; return; }
      if (require === "admin" && !isAdmin) { window.location.href = "dashboard.html"; return; }
      if (require === "member" && !isMember) {
        // The account was closed by an admin (role "pending"). New members need no approval (owner, 28 Dec 2026).
        document.body.classList.remove("auth-checking");
        document.body.innerHTML =
          '<main style="min-height:70vh;display:flex;align-items:center;justify-content:center;text-align:center;padding:40px 20px;">' +
          '<div><h1>This account is not active</h1>' +
          '<p>Please contact us on WhatsApp if you think this is a mistake.</p>' +
          '<p style="margin-top:16px;"><a class="button" href="index.html">Back to Homepage</a></p></div></main>';
        return;
      }
      // Passed — reveal the page and expose the role for pages that need it
      window.ISKCON_CURRENT_ROLE = role;
      document.body.classList.remove("auth-checking");
    });
  });
})();
