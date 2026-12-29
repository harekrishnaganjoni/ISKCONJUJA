// ============================================================
// UPDATES OF THE ANDROID APP, from inside the app. portal.js loads this only in the app.
// The pages themselves are always the newest; only the app around them (icon, widget) needs an update now and then.
// NEWEST must be the versionCode of /android/iskcon-juja.apk (iskcon-juja-project/android/app/build.gradle). tools/stamp_versions.py checks it.
// The app says which version it is when it opens the portal (?app=3, kept by auth-guard.js). Versions 1.0 and 1.1 say nothing and cannot install by themselves: they get the file.
// ============================================================
(function () {
  "use strict";
  var NEWEST = 4, APK = "/android/iskcon-juja.apk", have = 0, later = 0;
  try { have = +sessionStorage.getItem("android_app_v") || 0; later = +localStorage.getItem("app_later") || 0; } catch (e) {}
  function name(v) { return "1." + (v - 1); }      // versionCode 4 is version 1.3, 5 is 1.4, and so on
  var m = document.getElementById("ph-me-install");
  if (have >= NEWEST) {
    if (m) { var s = document.createElement("span"); s.className = "app-v"; s.style.cssText = "display:block;padding:8px 14px;font-size:.85em;opacity:.8"; s.textContent = "App version " + name(have); m.appendChild(s); }
    return;
  }
  var go = have >= 3 ? "intent://update#Intent;scheme=iskconjuja;package=ke.co.iskconjuja.portal;S.browser_fallback_url=" + encodeURIComponent(location.origin + APK) + ";end" : APK;
  if (m) { var a = document.createElement("a"); a.id = "app-update"; a.href = go; a.textContent = "\u2B07\uFE0F Update the app to " + name(NEWEST); m.appendChild(a); }
  if (window.ISKCON_PAGE !== "dashboard.html" || Date.now() < later) return;
  var b = document.createElement("div"), main = document.querySelector("main"); b.className = "app-new"; b.setAttribute("role", "status");
  b.innerHTML = '<span>App version ' + name(NEWEST) + (have ? ' is ready. You have ' + name(have) + '.' : ' is ready.') + '</span><a class="button" href="' + go + '">Update</a><button type="button">Later</button>';
  b.querySelector("button").addEventListener("click", function () { try { localStorage.setItem("app_later", String(Date.now() + 3 * 864e5)); } catch (e) {} b.remove(); });
  if (main) main.insertBefore(b, main.firstChild);
})();
