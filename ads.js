// Shows one Google ad above the footer, only on pages that have a slot number in ads-config.js.
(function () {
  try {
    var page = (location.pathname.split("/").pop() || "index.html");
    var slot = (window.ADS_SLOTS || {})[page];
    if (!slot || !window.ADS_CLIENT) return;
    var f = document.querySelector("footer.footer");
    if (!f) return;
    var box = document.createElement("div");
    box.className = "ad-box";
    box.setAttribute("aria-label", "Advertisement");
    box.innerHTML = '<small>Advertisement</small><ins class="adsbygoogle" style="display:block" data-ad-client="' + window.ADS_CLIENT + '" data-ad-slot="' + slot + '" data-ad-format="auto" data-full-width-responsive="true"></ins>';
    f.parentNode.insertBefore(box, f);
    var s = document.createElement("script");
    s.async = true; s.crossOrigin = "anonymous";
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + window.ADS_CLIENT;
    s.onload = function () { try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {} };
    document.head.appendChild(s);
  } catch (e) {}
})();
