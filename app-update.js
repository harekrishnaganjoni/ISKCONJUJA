// ============================================================
// UPDATES OF THE ANDROID APP, from inside the app. portal.js loads this on Android phones.
// The pages themselves are always the newest; only the app around them (icon, widget) needs an update now and then.
// Shown in three places: a notice on the home page (Later hides it for three days), always in the menu under the member's name, and always in My profile > Account.
// NEWEST must be the versionCode of /android/iskcon-juja.apk (iskcon-juja-project/android/app/build.gradle). tools/stamp_versions.py checks it.
// The app says which version it is when it opens the portal (?app=3, kept by auth-guard.js). Versions 1.0 and 1.1 say nothing and cannot install by themselves: they get the file.
// The portal can also be open outside the app: in a browser, or as the copy that a browser installs ("Install the app"). Such a copy has the same icon but no widget, no update and no Quit.
// There the menu opens the real app when the phone has it (getInstalledRelatedApps, portal.webmanifest), or offers it.
// This file is read again when the member comes back to the app or presses "Check for updates": phones keep a page open for days.
// ============================================================
(function () {
  "use strict";
  var NEWEST = 5, have = 0, inApp = false, asked = Date.now(), WAIT = 5 * 60000;
  try { inApp = sessionStorage.getItem("android_app") === "1"; have = +sessionStorage.getItem("android_app_v") || 0; } catch (e) {}
  function apk() { return "/android/iskcon-juja-" + name(NEWEST) + ".apk"; }      // worker/index.js: an older number leads to the newest file
  function go2() { return "intent://update#Intent;scheme=iskconjuja;package=ke.co.iskconjuja.portal;S.browser_fallback_url=" + encodeURIComponent(location.origin + apk()) + ";end"; }
  function behind() { return have ? have < NEWEST : inApp; }      // no number inside the app: version 1.0 or 1.1
  function name(v) { return "1." + (v - 1); }      // versionCode 4 is version 1.3, 5 is 1.4, and so on
  function make(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; n.textContent = text || ""; return n; }

  // Asks the site for the newest number. Answers true when the site could be reached.
  function ask() {
    asked = Date.now();
    return fetch("app-update.js?t=" + asked, { cache: "no-store" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) {
      var m = /NEWEST = (\d+)/.exec(t); if (!m) return false;
      NEWEST = Math.max(NEWEST, +m[1]); show(); return true;
    }).catch(function () { return false; });
  }
  function check(say) {
    say("Checking\u2026");
    ask().then(function (ok) { say(!ok ? "No internet. Please try again." : behind() ? "" : "App is up to date!"); });
  }

  // In the menu under the member's name
  var spot = document.getElementById("ph-me-install"), item = null;
  function menu() {
    if (!spot) return;
    if (!item) {
      item = make("a"); item.id = "app-update"; spot.appendChild(item);
      item.addEventListener("click", function (e) {
        if (behind()) return;
        e.preventDefault(); e.stopPropagation();      // the menu stays open for the answer
        check(function (t) { if (!behind()) item.textContent = "\u2B07\uFE0F " + t; });
      });
    }
    if (behind()) { item.href = go2(); item.removeAttribute("role"); item.textContent = "\u2B07\uFE0F Update the app to " + name(NEWEST); }
    else { item.href = "#"; item.setAttribute("role", "button"); item.textContent = "\u2B07\uFE0F Check for updates" + (have ? " (" + name(have) + ")" : ""); }
  }

  // "Quit": closes it and takes it off the list of open apps (from version 1.4)
  var quit = null;
  if (spot && inApp && have >= 5) {
    quit = make("a", "", "\u23FB\uFE0E Quit"); quit.id = "app-quit"; quit.href = "intent://quit#Intent;scheme=iskconjuja;package=ke.co.iskconjuja.portal;end";
  }

  // Outside the app: the way to it
  var other = null;
  function toApp() {
    if (!spot || inApp) return;
    window.ISKCON_APK = apk();      // for "Install the app" (install.js)
    if (!have && !(window.matchMedia && matchMedia("(display-mode: standalone)").matches)) return;      // in a browser "Install the app" gives it
    if (!other) { other = make("a"); other.id = "app-get"; spot.insertBefore(other, item.nextSibling); }
    other.href = have ? "intent://portal.iskconjuja.co.ke/dashboard.html#Intent;scheme=https;package=ke.co.iskconjuja.portal;end" : apk();
    other.textContent = "\uD83D\uDCF1 " + (have ? "Open the Android app" : "Get the Android app " + name(NEWEST));
  }

  // In My profile > Account
  var box = null, line, go, chk, note;
  function account() {
    var a = document.getElementById("pf-account"); if (!a) return;
    if (!box) {
      box = make("div"); box.id = "pf-app"; box.appendChild(make("h3", "pf-h", "The app"));
      line = make("p"); line.style.margin = "0 0 10px"; box.appendChild(line);
      go = make("a", "button"); box.appendChild(go);
      chk = make("button", "button secondary", "Check for updates"); chk.type = "button"; box.appendChild(chk);
      note = make("p"); note.setAttribute("role", "status"); note.style.cssText = "margin:8px 0 18px;min-height:1.4em;font-size:14px"; box.appendChild(note);
      chk.addEventListener("click", function () { check(function (t) { note.textContent = t; }); });
      var h = [].filter.call(a.querySelectorAll("h3"), function (x) { return x.textContent === "Password"; })[0];
      if (h) h.parentNode.insertBefore(box, h); else a.appendChild(box);
    }
    var old = behind(); go.href = go2();
    line.textContent = (have ? "You have version " + name(have) + "." : "") + (old ? " Version " + name(NEWEST) + " is ready." : "");
    go.textContent = "Update to " + name(NEWEST); go.style.display = old ? "" : "none"; if (old) note.textContent = ""; chk.style.display = old ? "none" : "";
  }

  // On the home page
  var bar = null;
  function notice() {
    var later = 0; try { later = +localStorage.getItem("app_later") || 0; } catch (e) {}
    if (bar) { bar.remove(); bar = null; }
    if (window.ISKCON_PAGE !== "dashboard.html" || !behind() || Date.now() < later) return;
    var main = document.querySelector("main"); if (!main) return;
    bar = make("div", "app-new"); bar.setAttribute("role", "status");
    bar.appendChild(make("span", "", "App version " + name(NEWEST) + " is ready." + (have ? " You have " + name(have) + "." : "")));
    var u = make("a", "button", "Update"); u.href = go2(); bar.appendChild(u);
    var l = make("button", "", "Later"); l.type = "button"; bar.appendChild(l);
    l.addEventListener("click", function () { try { localStorage.setItem("app_later", String(Date.now() + 3 * 864e5)); } catch (e) {} bar.remove(); bar = null; });
    main.insertBefore(bar, main.firstChild);
  }

  function show() { menu(); toApp(); account(); notice(); if (quit && !quit.parentNode) spot.appendChild(quit); }
  show(); ask();
  // "version" is the versionName of the app on this phone, such as "1.4"
  if (!have && navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(function (l) {
    l.forEach(function (x) { var m = /^1\.(\d+)/.exec(x.version || ""); if (x.id === "ke.co.iskconjuja.portal" && m) have = +m[1] + 1; });
    if (have) show();
  }).catch(function () {});
  document.addEventListener("visibilitychange", function () { if (!document.hidden && Date.now() - asked > WAIT) ask(); });
})();
