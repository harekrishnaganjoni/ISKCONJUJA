// Shows one Google ad above the footer, only on pages that have a slot number in ads-config.js.
(function () {
  try {
    var page = (location.pathname.split("/").pop() || "index.html");
    var slot = (window.ADS_SLOTS || {})[page];
    if ((!slot && !(window.ADS_SLOTS || {})[page + "#menu"]) || !window.ADS_CLIENT) return;
    var menuSlot = (window.ADS_SLOTS || {})[page + "#menu"];
    function load() {
      if (document.querySelector("script[src*=googlesyndication]")) return;
      var s = document.createElement("script");
      s.async = true; s.crossOrigin = "anonymous";
      s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + window.ADS_CLIENT;
      document.head.appendChild(s);
    }
    function push() { try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {} }
    if (menuSlot && window.ADS_CLIENT) {
      var tries = 0, t = setInterval(function () {
        var links = document.querySelector(".toc-sidebar");
        if (links || ++tries > 20) {
          clearInterval(t);
          if (!links) return;
          var m = document.createElement("div");
          m.className = "ad-box ad-menu";
          m.innerHTML = '<small>Advertisement</small><ins class="adsbygoogle" style="display:block" data-ad-client="' + window.ADS_CLIENT + '" data-ad-slot="' + menuSlot + '" data-ad-format="auto"></ins>';
          links.appendChild(m); load(); push();
        }
      }, 150);
    }
    var f = document.querySelector("footer.footer");
    if (!slot || !f) return;
    var box = document.createElement("div");
    box.className = "ad-box";
    box.setAttribute("aria-label", "Advertisement");
    box.innerHTML = '<small>Advertisement</small><ins class="adsbygoogle" style="display:block" data-ad-client="' + window.ADS_CLIENT + '" data-ad-slot="' + slot + '" data-ad-format="auto" data-full-width-responsive="true"></ins>';
    f.parentNode.insertBefore(box, f);
    load(); push();
  } catch (e) {}
})();
