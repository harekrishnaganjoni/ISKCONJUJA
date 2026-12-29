/* Install-the-app button.
   - Public site: a button at the bottom of the phone menu that opens the member portal (the portal is the installable app).
   - Portal: an "Install app" item at the end of the menu bar and the same button at the bottom of any menu drawer.
   - Android phones (owner, 29 Dec 2026): gives the real Android app, the one with the widget, updates and Quit. Hidden when the phone already has it.
   - Computers: uses the browser's real install prompt. iPhone/Safari: shows the Share > Add to Home Screen steps.
   - Hidden once the app is installed (opened from the home screen). */
(function () {
  "use strict";
  var H = window.ISKCON_HOSTS || {};
  var host = location.hostname;
  var onPortal = !!H.portalLive && host === H.portalHost;
  var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  try { if (sessionStorage.getItem("android_app") === "1") return; } catch (e) {}      // already inside the Android app
  if (standalone) return;
  var CHOOSE = "offline.html";   // the page of the installation where a member chooses what to keep on the device
  var ua = navigator.userAgent || "";
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var phone = /Android/.test(ua) && !/TV|AFT|BRAVIA/i.test(ua) && !/Android [1-6]\b/.test(ua);      // the Android app needs Android 7
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); window.ISKCON_PROMPT = e; });
  window.addEventListener("appinstalled", function () { hide(); });
  function hide() { document.querySelectorAll("[data-install-app]").forEach(function (n) { n.hidden = true; n.style.display = "none"; }); }

  function steps() {
    var d = document.getElementById("install-help");
    if (!d) {
      d = document.createElement("div");
      d.id = "install-help"; d.className = "install-help";
      d.innerHTML = '<div class="install-card" role="dialog" aria-modal="true" aria-label="Install the app"><h3>Install the ISKCON Juja app</h3><div id="install-steps"></div><button type="button" class="button" id="install-close">Got it</button></div>';
      document.body.appendChild(d);
      d.addEventListener("click", function (e) { if (e.target === d || e.target.id === "install-close") d.hidden = true; });
    }
    document.getElementById("install-steps").innerHTML = phone
      ? '<ol><li>Tap <b>Download</b>, then open the file.</li><li>If your phone asks, allow your browser to install apps.</li><li>Tap <b>Install</b>.</li></ol><a class="button" id="install-get" style="display:block;box-sizing:border-box;text-align:center" href="' + (window.ISKCON_APK || "/android/iskcon-juja.apk") + '">Download</a>'
      : isIOS
      ? '<ol><li>Tap the <b>Share</b> button (square with an arrow) at the bottom of Safari.</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. The app is now on your home screen.</li></ol>'
      : '<ol><li>Tap the browser menu (the <b>&#8942;</b> three dots, top right).</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Tap <b>Install</b>. The app is now on your home screen.</li></ol>';
    d.hidden = false;
  }

  function onTap(e) {
    if (!onPortal) return; // on the public site the button is a plain link to the portal
    e.preventDefault();
    if (!isIOS && !phone && window.caches && "serviceWorker" in navigator) location.href = CHOOSE;   // iPhone: the installed app asks it when it is first opened, because it does not share what Safari has saved
    else steps();
  }
  // Used by offline.js. Answers "accepted", "dismissed", or "steps" when this browser has no install question of its own.
  window.ISKCON_INSTALL = function () {
    var p = window.ISKCON_PROMPT; if (phone || !p) { steps(); return Promise.resolve("steps"); }
    window.ISKCON_PROMPT = null; p.prompt();
    return p.userChoice.then(function (c) { return c.outcome; }, function () { return "steps"; });
  };

  function make(cls) {
    var a = document.createElement("a");
    a.setAttribute("data-install-app", "");
    a.className = cls;
    a.innerHTML = "&#128241; Install the app";
    if (onPortal) { a.href = "#"; a.setAttribute("role", "button"); } else { a.href = (H.portalOrigin || "") + "/dashboard.html?install=1"; }
    a.addEventListener("click", onTap);
    return a;
  }

  function mount() {
    if (phone && onPortal && navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(function (l) { if (l.length) hide(); }).catch(function () {});      // app-update.js then shows "Open the Android app"
    var df = document.querySelector(".drawer-footer");
    if (df && !df.querySelector("[data-install-app]")) df.appendChild(make("button secondary install-btn"));
    // Portal: in the profile menu and in the footer (no longer in the menu bar).
    var me = document.getElementById("ph-me-install");
    if (onPortal && me && !me.querySelector("[data-install-app]")) me.appendChild(make("ph-install"));
    var pf = document.querySelector(".ph-foot");
    if (onPortal && pf && !pf.querySelector("[data-install-app]")) { var row = document.createElement("p"); row.className = "pf-row"; row.appendChild(make("ph-install ph-install-foot")); pf.appendChild(row); }
    if (onPortal && /[?&]install=1/.test(location.search)) { setTimeout(function () { if (isIOS || (phone && window.ISKCON_CURRENT_ROLE)) steps(); else if (window.ISKCON_CURRENT_ROLE) location.replace(CHOOSE); }, 600); }
  }
  if (document.readyState === "complete") setTimeout(mount, 0); else window.addEventListener("load", function () { setTimeout(mount, 50); });
})();
