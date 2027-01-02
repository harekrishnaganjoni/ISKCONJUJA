// ============================================================
// ISKCON JUJA — shared Supabase data layer.
// Loaded on every page, after supabase-config.js.
// If supabase-config.js has not been filled in yet, everything
// here quietly does nothing and the site's honest empty states
// stay showing — nothing breaks.
// ============================================================
(function () {
  "use strict";

  var READY = !!(window.SUPABASE_URL && window.SUPABASE_ANON_KEY && window.supabase);

  // ---------- WITHOUT INTERNET (member portal only) ----------
  // The sign-in is kept in this browser. Without internet it cannot be renewed, but the member is still the same person: the saved one is used to show the saved pages.
  var TOKEN = "sb-" + String(window.SUPABASE_URL || "").replace(/^https?:\/\//, "").split(".")[0] + "-auth-token";
  function savedSession() {
    if (!window.ISKCON_IN_PORTAL) return null;
    try { var s = JSON.parse(localStorage.getItem(TOKEN) || "null"); return s && s.user && s.access_token ? s : null; } catch (e) { return null; }
  }
  // Members who chose the app for offline use (offline.html): what they read from the database is also kept on their device, and used when there is no internet.
  // It is kept per person and removed on signing out. Nothing is kept on the admin pages.
  function keepFetch(url, opt) {
    var on = false, m = String((opt && opt.method) || "GET").toUpperCase(), u = String((url && url.url) || url);
    try { on = !!localStorage.getItem("off_app"); } catch (e) {}
    var read = on && window.ISKCON_IN_PORTAL && window.caches && !/^(admin|course-editor)/.test(window.ISKCON_PAGE || "") && ((m === "GET" && /\/rest\/v1\//.test(u)) || /\/rest\/v1\/rpc\/get_\w+_quote/.test(u));
    var s = read && savedSession(); if (!s) return fetch(url, opt);
    var acc = ""; try { acc = new Headers(opt.headers).get("Accept") || ""; } catch (e) {}
    var store = "offline-data-" + s.user.id, key = u + (u.indexOf("?") < 0 ? "?" : "&") + "_as=" + encodeURIComponent(acc);
    window.ISKCON_BUSY = (window.ISKCON_BUSY || 0) + 1;
    function end() { window.ISKCON_BUSY--; }
    var p = fetch(url, opt).then(function (r) {
      if (!r.ok) { if (r.status >= 500) window.ISKCON_FAILED = 1; return r; }
      var c = r.clone(); return caches.open(store).then(function (ca) { return ca.put(key, c); }).then(function () { return r; }, function () { return r; });
    }, function (e) {
      window.ISKCON_FAILED = 1;
      return caches.open(store).then(function (ca) { return ca.match(key); }).then(function (r) { if (r) return r; throw e; });
    });
    p.then(end, end); return p;
  }
  var client = READY ? window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY, window.ISKCON_IN_PORTAL ? { global: { fetch: keepFetch } } : undefined) : null;
  if (client && window.ISKCON_IN_PORTAL) {
    var askSession = client.auth.getSession.bind(client.auth), askUser = client.auth.getUser.bind(client.auth);
    // "online" only means that the phone is connected to something, so the site itself is asked
    var reach = function () {
      if (navigator.onLine === false) return Promise.resolve(false);
      return new Promise(function (ok) { setTimeout(function () { ok(false); }, 8000); fetch("/robots.txt", { method: "HEAD", cache: "no-store" }).then(function () { ok(true); }, function () { ok(false); }); });
    };
    var orSaved = function (ask, make) {
      var s = savedSession(); if (!s) return ask();
      function saved() { var x = savedSession(); return x ? { data: make(x), error: null } : null; }     // still kept = it was not ended, only not renewed
      function go() { return ask().then(function (r) { var d = r.data || {}; return d.session || d.user ? r : (!r.error || !r.error.status || r.error.status >= 500 ? saved() : null) || r; }); }
      return s.expires_at * 1000 > Date.now() + 90000 ? go() : reach().then(function (yes) { return yes ? go() : saved() || go(); });
    };
    client.auth.getSession = function () { return orSaved(askSession, function (s) { return { session: s }; }); };
    client.auth.getUser = function (jwt) { return jwt ? askUser(jwt) : orSaved(askUser, function (s) { return { user: s.user }; }); };
  }

  // Public pages show the plain, familiar spellings (Krishna, Prabhupada); the member portal keeps the text as written.
  function pub(t) { return (!window.ISKCON_IN_PORTAL && window.PLAIN) ? PLAIN(t) : t; }
  function escapeHtml(s) {
    return String(s == null ? "" : pub(s)).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // ---------- SITE SETTINGS: replaces the old hardcoded block ----------
  function loadSettings() {
    if (!READY) return Promise.resolve(null);
    return client.from("site_settings").select("key,value").then(function (r) {
      if (r.error || !r.data) return null;
      var out = {};
      r.data.forEach(function (row) {
        out[row.key] = row.value === "true" ? true : row.value === "false" ? false : row.value;
      });
      return out;
    });
  }

  function applySettings(settings) {
    if (!settings) return;
    window.ISKCON = window.ISKCON || {};
    window.ISKCON.SITE_SETTINGS = settings;
    document.querySelectorAll("[data-show-if]").forEach(function (el) {
      if (settings[el.getAttribute("data-show-if")]) el.hidden = false;
    });
    document.querySelectorAll("[data-setting-link]").forEach(function (el) {
      var v = settings[el.getAttribute("data-setting-link")];
      if (v) { el.setAttribute("href", /^(https?:\/\/|mailto:|tel:)/i.test(v) ? v : "https://" + v); el.setAttribute("target", "_blank"); el.setAttribute("rel", "noopener noreferrer"); el.hidden = false; }
    });
    document.querySelectorAll("[data-setting-text]").forEach(function (el) {
      var v = settings[el.getAttribute("data-setting-text")];
      if (v) el.textContent = v;
    });
    if (window.ISKCON.setWhatsApp) window.ISKCON.setWhatsApp(String(settings.whatsapp_primary || "").replace(/\D/g, ""), String(settings.whatsapp_secondary || "").replace(/\D/g, ""));
    document.dispatchEvent(new CustomEvent("iskcon:settings"));
  }

  // ---------- ARTICLES (homepage) ----------
  function renderArticles() {
    var box = document.querySelector("[data-articles-list]");
    if (!box || !READY) return;
    client.from("articles").select("*").eq("published", true).eq("members_only", false).order("article_date", { ascending: false }).limit(6)
      .then(function (r) {
        if (r.error || !r.data || !r.data.length) return; // keep the honest empty state
        box.hidden = false;
        box.innerHTML = r.data.map(function (a) {
          return '<article class="card highlight" style="padding:20px;">' +
            '<div class="eyebrow">' + escapeHtml(a.author) + ' &middot; ' + escapeHtml(a.article_date) + '</div>' +
            '<h3>' + escapeHtml(a.title) + '</h3>' +
            '<p>' + escapeHtml(a.body).slice(0, 220) + (a.body.length > 220 ? "&hellip;" : "") + '</p>' +
            (a.source ? '<p style="font-size:12px;color:var(--muted)">Source: ' + escapeHtml(a.source) + '</p>' : '') +
            '</article>';
        }).join("");
      });
  }

  // ---------- SPECIAL EVENTS ----------
  function renderEvents() {
    var box = document.querySelector("[data-events-list]");
    if (!box || !READY) return;
    client.from("events").select("*").eq("published", true).order("start_date", { ascending: true })
      .then(function (r) {
        if (r.error || !r.data || !r.data.length) return;
        // past events drop off by themselves; repeating events move to their next date (Gaurabda or same date)
        return (window.EVD ? EVD.resolve(r.data) : Promise.resolve(r.data)).then(function (list) {
        r.data = list.filter(function (e) { return !e._past; });
        if (!r.data.length) return;
        box.hidden = false;
        // Newest first: coming up (soonest first), then happening now, then ended ones last (dimmed).
        var today = new Date(Date.now() + 3 * 3600 * 1000).toISOString().slice(0, 10);
        function rank(e) { var end = e.end_date || e.start_date; return e.start_date > today ? 0 : end >= today ? 1 : 2; }
        r.data.sort(function (a, b) {
          var ra = rank(a), rb = rank(b); if (ra !== rb) return ra - rb;
          if (ra === 0) return a.start_date < b.start_date ? -1 : 1;
          var ea = a.end_date || a.start_date, eb = b.end_date || b.start_date;
          return ra === 1 ? (ea < eb ? -1 : 1) : (ea < eb ? 1 : -1);
        });
        box.innerHTML = '<div class="card-grid-3">' + r.data.map(function (e) {
          var when = escapeHtml(e.start_date) + (e.end_date ? " &ndash; " + escapeHtml(e.end_date) : "");
          var rk = rank(e), tag = rk === 1 ? ' <strong class="ev-tag">Happening now</strong>' : rk === 2 ? ' <strong class="ev-tag">Ended</strong>' : '';
          return '<article id="event-' + escapeHtml(e.id) + '" class="card' + (rk === 2 ? ' ev-past' : '') + '">' +
            (e.image_url ? '<img src="' + escapeHtml(e.image_url) + '" alt="' + escapeHtml(e.title) + '" loading="lazy" style="width:100%;max-height:150px;object-fit:cover;border-radius:10px;margin-bottom:10px;display:block;">' : '') +
            '<div class="eyebrow">' + when + tag + '</div>' +
            '<h3>' + escapeHtml(e.title) + '</h3>' +
            (e.speakers ? '<p><strong>With:</strong> ' + escapeHtml(e.speakers) + '</p>' : '') +
            (e.schedule ? '<p><strong>Schedule:</strong> ' + escapeHtml(e.schedule) + '</p>' : '') +
            (e.description ? '<p>' + escapeHtml(e.description) + '</p>' : '') +
            (e.start_time ? '<p><strong>Time:</strong> ' + escapeHtml(String(e.start_time).slice(0, 5)) + '</p>' : '') +
            '<div data-signup-event="' + escapeHtml(e.id) + '"></div>' +
            '</article>';
        }).join("") + '</div>';
        // special events join the swipeable row of event cards (same size as the weekly cards)
        var track = document.querySelector(".event-cards");
        if (track) {
          // special events go in front of the weekly cards (the regular programs take the back seat)
          Array.prototype.slice.call(box.querySelectorAll("article.card")).reverse().forEach(function (a) { track.insertBefore(a, track.firstChild); });
          track.scrollLeft = 0;
          box.hidden = true;
          window.dispatchEvent(new Event("resize"));
          if (window.ISKCON_FOCUS_HASH) window.ISKCON_FOCUS_HASH();
        }
        if (window.ISKCON_SIGNUP) {
          var byId = {}; r.data.forEach(function (e) { byId[e.id] = e; });
          (track || box).querySelectorAll("[data-signup-event]").forEach(function (m) {
            var e = byId[m.getAttribute("data-signup-event")];
            window.ISKCON_SIGNUP.mount(m, e.title, e.id, e);
          });
        }
        });
      });
  }

  // A link like /#event-<id> or /#program-2 (the QR code on a flier) opens the home page at that event card and highlights it.
  window.ISKCON_FOCUS_HASH = function () {
    var h = location.hash || ""; if (!/^#(event|program)-[\w-]+$/.test(h)) return;
    var el = document.getElementById(h.slice(1)); if (!el || el.getAttribute("data-focused")) return;
    el.setAttribute("data-focused", "1");
    setTimeout(function () { try { el.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" }); } catch (e) { el.scrollIntoView(); } el.classList.add("ev-focus"); setTimeout(function () { el.classList.remove("ev-focus"); }, 5000); }, 400);
  };

  // ---------- PRODUCTS (Merchandise) ----------
  function renderProducts() {
    var box = document.querySelector("[data-products-list]");
    if (!box || !READY) return;
    client.from("products").select("*").eq("published", true).order("created_at", { ascending: false })
      .then(function (r) {
        if (r.error || !r.data || !r.data.length) return;
        var byId = {};
        function actionFor(p) {
          var free = !p.price_kes || p.price_kes <= 0, priceLine = free ? "Free" : "KES " + p.price_kes;
          return free && p.file_url
            ? '<a class="button secondary" href="' + escapeHtml(p.file_url) + '" target="_blank" rel="noopener">Download</a>'
            : '<a class="button" href="#" data-whatsapp="Hi ISKCON JUJA! I would like to buy: ' + escapeHtml(p.name) + '">Order (' + priceLine + ')</a>';
        }
        // every card is the same size: the whole picture (never cropped), the title, a few lines of the description, then the buttons
        box.innerHTML = r.data.map(function (p) {
          byId[p.id] = p;
          var photo = p.image_url
            ? '<div class="prod-pic"><img src="' + escapeHtml(p.image_url) + '" alt="' + escapeHtml(p.name) + '" loading="lazy"></div>'
            : '<div class="prod-pic prod-pic-empty" aria-hidden="true">&#128214;</div>';
          var long = (p.description || "").length > 120 || !!p.synopsis;
          return '<article class="card highlight prod-card" data-category="' + escapeHtml(p.category || "") + '">' +
            photo + '<div class="eyebrow">' + escapeHtml(p.category) + '</div><h3>' + escapeHtml(p.name) + '</h3>' +
            '<p class="prod-desc">' + escapeHtml(p.description || "") + '</p>' +
            '<div class="prod-foot">' + (long ? '<button type="button" class="prod-more" data-prod="' + escapeHtml(p.id) + '">Read more</button>' : '<span></span>') + actionFor(p) + '</div></article>';
        }).join("");
        var storeFilters = document.querySelector("[data-store-filters]");
        if (storeFilters) storeFilters.hidden = false; // the search only appears once there are products to search
        document.dispatchEvent(new CustomEvent("iskcon:rerender-whatsapp"));
        // "Read more" opens the full picture and the whole description in a window
        box.addEventListener("click", function (e) {
          var b = e.target.closest && e.target.closest("[data-prod]"); if (!b) return;
          var p = byId[b.getAttribute("data-prod")]; if (!p) return;
          var m = document.getElementById("prod-modal");
          if (!m) { m = document.createElement("div"); m.id = "prod-modal"; m.className = "prod-modal"; m.hidden = true; document.body.appendChild(m);
            m.addEventListener("click", function (ev) { if (ev.target === m || ev.target.closest("[data-prod-close]")) m.hidden = true; });
            document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") m.hidden = true; }); }
          m.innerHTML = '<div class="prod-dialog" role="dialog" aria-modal="true" aria-label="' + escapeHtml(p.name) + '"><button type="button" class="prod-x" data-prod-close aria-label="Close">&times;</button>' +
            (p.image_url ? '<img src="' + escapeHtml(p.image_url) + '" alt="' + escapeHtml(p.name) + '">' : '') +
            '<div class="eyebrow">' + escapeHtml(p.category) + '</div><h3>' + escapeHtml(p.name) + '</h3>' +
            '<p>' + escapeHtml(p.description || "") + '</p>' + (p.synopsis ? '<p class="prod-syn">' + escapeHtml(p.synopsis) + '</p>' : '') +
            '<div class="prod-foot">' + actionFor(p) + '</div></div>';
          m.hidden = false;
          document.dispatchEvent(new CustomEvent("iskcon:rerender-whatsapp"));
        });
      });
  }

  // ---------- COURSES (course catalog) ----------
  function renderCourses() {
    var box = document.querySelector("[data-courses-list]");
    if (!box || !READY) return;
    client.from("courses").select("*").eq("published", true).order("created_at", { ascending: false })
      .then(function (r) {
        if (r.error || !r.data || !r.data.length) return; // keep the honest empty state
        box.innerHTML = r.data.map(function (c) {
          return '<article class="card highlight" style="padding:22px;">' +
            '<h3>' + escapeHtml(c.title) + '</h3>' +
            (c.description ? '<p style="margin-top:8px;">' + escapeHtml(c.description) + '</p>' : '') +
            (c.schedule ? '<p style="margin-top:8px;font-size:13px;"><strong>Schedule:</strong> ' + escapeHtml(c.schedule) + '</p>' : '') +
            (c.how_to_join ? '<p style="margin-top:12px;"><a class="button secondary" href="#" data-whatsapp="Hi ISKCON JUJA! I would like to join: ' + escapeHtml(c.title) + '">' + escapeHtml(c.how_to_join) + '</a></p>' : '') +
            '</article>';
        }).join("");
        document.dispatchEvent(new CustomEvent("iskcon:rerender-whatsapp"));
      });
  }

  // ---------- AUTH (real login, replaces the old fake mockup) ----------
  // Note: there is no public self-signup. Member accounts are created
  // only by an admin, via the admin panel (which calls the
  // "admin-create-member" Edge Function using the secret service key
  // server-side). See supabase/functions/admin-create-member.
  function signIn(email, password) {
    if (!READY) return Promise.reject(new Error("Backend not configured yet."));
    return client.auth.signInWithPassword({ email: email, password: password });
  }
  // Continue with Google (no password, no email sent). New people are members at once: no approval (owner, 28 Dec 2026).
  function signInWithGoogle(next) {
    if (!READY) return Promise.reject(new Error("Backend not configured yet."));
    return client.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin + "/" + (next || "dashboard.html") } });
  }
  // Forgot password: sends a link by email. Works only once custom email (SMTP) is set up in Supabase.
  function requestPasswordReset(email) {
    if (!READY) return Promise.reject(new Error("Backend not configured yet."));
    return client.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/devotees.html" });
  }
  function setNewPassword(password) {
    if (!READY) return Promise.reject(new Error("Backend not configured yet."));
    return client.auth.updateUser({ password: password });
  }
  // Calls back when the person arrives from a reset-password email link.
  function onPasswordRecovery(cb) {
    if (!READY) return;
    client.auth.onAuthStateChange(function (event) { if (event === "PASSWORD_RECOVERY") cb(); });
  }
  function signOut() {
    if (!READY) return Promise.resolve();
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("iskcon_role_") === 0 || k.indexOf("sb_cache") === 0) localStorage.removeItem(k); }); } catch (e) {}
    try { caches.keys().then(function (ks) { ks.forEach(function (k) { if (k.indexOf("offline-data") === 0) caches.delete(k); }); }).catch(function () {}); localStorage.removeItem("off_app_at"); } catch (e) {}
    return client.auth.signOut();
  }
  // Register: the details and answers travel with the sign-up (the database saves them safely; see supabase/member_onboarding.sql).
  function signUp(email, password, reg, more) {   // more: e.g. { account: "centre", centre: its name }
    if (!READY) return Promise.resolve({ error: { message: "Registration is not connected yet." } });
    return client.auth.signUp({ email: email, password: password, options: { data: Object.assign({ reg: reg }, more), emailRedirectTo: location.origin + "/devotees.html" } });
  }
  function finishRejection() { return client.rpc("finish_rejection"); }
  function getSessionAndRole() {
    if (!READY) return Promise.resolve({ session: null, role: null });
    return client.auth.getSession().then(function (r) {
      var session = r.data && r.data.session;
      if (!session) return { session: null, role: null };
      return client.from("profiles").select("role,approval,reject_reason").eq("id", session.user.id).single().then(function (p) {
        if (p.error && p.error.code !== "PGRST116") {   // the database could not be reached: use what was known about this member (the database itself still decides what they may read)
          var role = null, ap = null; try { role = localStorage.getItem("iskcon_role_" + session.user.id); ap = localStorage.getItem("iskcon_appr_" + session.user.id); } catch (e) {}
          if (role) return { session: session, role: role, approval: ap === "rejected" ? "pending" : ap || "approved", reject_reason: null };
        }
        return { session: session, role: p.data ? p.data.role : "pending", approval: p.data ? (p.data.approval || "approved") : "approved", reject_reason: p.data ? p.data.reject_reason : null };
      });
    });
  }

  // ---------- Floating action panel (member / donate / volunteer / message), opens on the right ----------
  document.addEventListener("DOMContentLoaded", function () {
    var toggle = document.getElementById("float-toggle");
    var panel = document.getElementById("act-panel"), scrim = document.getElementById("act-scrim");
    if (!toggle || !panel) return;
    function setOpen(open) {
      panel.hidden = !open; if (scrim) scrim.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      document.documentElement.classList.toggle("act-open", open);
    }
    toggle.addEventListener("click", function () { setOpen(panel.hidden); });
    var close = document.getElementById("act-close"); if (close) close.addEventListener("click", function () { setOpen(false); });
    if (scrim) scrim.addEventListener("click", function () { setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) setOpen(false); });
    panel.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
  });

  // ---------- Sign-out controls (header, mobile drawer, member sub-nav) ----------
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".sign-out-trigger").forEach(function (out) {
      out.addEventListener("click", function (e) {
        e.preventDefault();
        signOut().then(function () { window.location.href = "devotees.html"; });
      });
    });
  });

  // ---------- QUOTE OF THE WEEK ----------
  // No built-in quotes: only quotes the owner approved in the Quote Library are ever shown.
  // When there are none yet (or the database cannot be reached) the quote card is hidden.
  function hideQuoteBox(box) {
    var sec = box.closest("section");
    (sec && sec.hasAttribute("data-toc") ? sec : box).hidden = true;
  }

  // Writes "- source" and, when the quote has a Vedabase link, a small "Read on Vedabase" link after it.
  function setSource(el, q, linkAfter) {
    if (!el) return;
    el.textContent = "\u2014 " + pub(q.source);
    var anchor = linkAfter || el, old = anchor.nextElementSibling;
    if (old && old.hasAttribute("data-src-link")) old.remove();
    if (q.source_url && /^https:\/\/vedabase\.io\//.test(q.source_url)) {
      var a = document.createElement("a");
      a.setAttribute("data-src-link", ""); a.href = q.source_url; a.target = "_blank"; a.rel = "noopener";
      a.textContent = "Read on Vedabase \u2192"; a.style.cssText = "font-size:13px;display:inline-block;margin-top:4px;";
      anchor.insertAdjacentElement("afterend", a);
    }
  }
  // the two quote cards on the members' home page: the source is the link to Vedabase; a long text shows seven lines and a button for the rest
  function cardSource(el, url, label, extra) {
    el.textContent = "";
    var ok = /^https:\/\/vedabase\.io\//.test(url || ""), a = document.createElement(ok ? "a" : "b");
    a.textContent = label; if (ok) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
    el.appendChild(a);
    if (extra) { el.appendChild(document.createElement("br")); var x = document.createElement("span"); x.textContent = extra; el.appendChild(x); }
  }
  function cardText(el, text) {
    el.textContent = ""; var line = document.createElement("span"); line.textContent = text.replace(/ (\S{1,12}) (\S{1,12})$/, "\u00A0$1\u00A0$2"); el.appendChild(line);
    function fit() {
      var more = el.nextElementSibling; more = more && more.className === "dq-more" ? more : null;
      if (more && more.getAttribute("aria-expanded") === "true") return;
      var cut = el.scrollHeight > el.clientHeight + 14;
      if (!cut && more) more.remove();
      if (!cut || more) return;
      more = document.createElement("button"); more.type = "button"; more.className = "dq-more"; more.textContent = "Read all"; more.setAttribute("aria-expanded", "false");
      more.addEventListener("click", function () { var on = el.classList.toggle("open"); more.textContent = on ? "Show less" : "Read all"; more.setAttribute("aria-expanded", String(on)); });
      el.insertAdjacentElement("afterend", more);
    }
    fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); window.addEventListener("resize", fit);
  }
  function renderVerseOfDay() {
    var box = document.querySelector("[data-verse-of-day]");
    if (!box) return;
    var textEl = box.querySelector("[data-verse-text]");
    var sourceEl = box.querySelector("[data-verse-source]");
    box.hidden = true;
    if (!READY) return;
    client.rpc("get_verse_of_day").then(function (r) {
      if (r.error || !r.data || !r.data.length) return;
      var q = r.data[0]; box.hidden = false; cardText(textEl, pub(q.quote_text)); cardSource(sourceEl, q.source_url, pub(q.source));
    }).catch(function () {});
  }


  // ---------- "What Srila Prabhupada said today" (members' dashboard only) ----------
  // One quote a day, chosen by today's Vaishnava lunar day (month + tithi from calendar-data/y<year>.json); the year rotates the choice.
  // The normal calendar date the quote was said is shown for reference. Hidden until the library has dated quotes.
  function renderSaidToday() {
    var sec = document.querySelector("[data-said-today]");
    if (!sec || !READY) return;
    sec.hidden = true;
    var n = new Date(), y = n.getFullYear(), m = n.getMonth() + 1, d = n.getDate();
    var md = (m < 10 ? "0" : "") + m + "-" + (d < 10 ? "0" : "") + d;
    var doy = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000);
    var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    var NAMES = null, day = null;
    fetch("calendar-data/names.json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
      .then(function (nm) { NAMES = nm; return fetch("calendar-data/y" + y + ".json"); })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
      .then(function (Y) {
        day = Y && Y.days && Y.days[doy];
        return client.rpc("get_said_today", { p_masa: day ? day[1] : -1, p_tithi: day ? day[0] : -1, p_md: md, p_year: y });
      }).then(function (r) {
        if (!r || r.error || !r.data || !r.data.length) return;
        var q = r.data[0];
        var dt = q.said_on ? String(q.said_on).split("-") : null;
        var when = dt ? (+dt[2]) + " " + MONTHS[(+dt[1]) - 1].slice(0, 3) + " " + dt[0] : "";
        var vdate = "";
        if (q.match === "lunar" && NAMES && day && dt) {
          // the Gaurabda year of the day he said it: a new one starts with the month of Visnu (March); checked against calendar-data for 1965 to 1977
          var ti = day[0], ma = day[1], gy = +dt[0] - (+dt[1] < 5 && ma > 6 && ma < 11 ? 1487 : 1486);
          vdate = NAMES.tithi[ti] + (ti === 14 || ti === 29 ? "" : ti >= 15 ? ", waxing moon" : ", waning moon") + ", " + NAMES.masa[ma] + " month, Gaurabda " + gy;
        }
        var clean = String(q.source || "").replace(/^Sr[i\u012B]la Prabhup[a\u0101]da,?\s*/i, "").replace(/,?\s*\d{1,2}\s+[A-Za-z]+\s+\d{4}\s*$/, "");
        sec.hidden = false;
        cardSource(sec.querySelector("[data-said-source]"), q.source_url, clean || q.source, vdate ? vdate + " (" + when.replace(/ /g, "\u00A0") + ")" : when);
        cardText(sec.querySelector("[data-said-text]"), q.quote_text);
        var tag = sec.querySelector("[data-said-source] span"), n = 0;      // names as they are pronounced (gcal.js comes a little later)
        (function say() { if (window.CAL_SAY) { if (tag) tag.textContent = window.CAL_SAY(tag.textContent); } else if (n++ < 40) setTimeout(say, 250); })();
      }).catch(function () {});
  }

  // Quote cloud sits on the hero with a quarter spilling below: reserve room for it so no card is covered.
  function placeQuote(box) {
    var hero = box.closest(".home-hero");
    if (!hero) return;
    function size() {
      if (box.hidden) { hero.style.removeProperty("--q-out"); hero.style.removeProperty("--q-in"); document.documentElement.style.removeProperty("--q-out"); return; }
      var h = box.offsetHeight;
      hero.style.setProperty("--q-out", Math.round(h * 0.25 + 28) + "px");
      document.documentElement.style.setProperty("--q-out", Math.round(h * 0.25 + 28) + "px");
      hero.style.setProperty("--q-in", Math.round(h * 0.75) + "px");
    }
    size();
    if (!box._tap) { box._tap = true; box.addEventListener("click", function (e) { if (window.matchMedia("(max-width: 700px)").matches && !e.target.closest("a")) { box.classList.toggle("qf-open"); } }); }
    if (!box._placed) { box._placed = true; window.addEventListener("resize", size); window.addEventListener("load", size); }
  }

  function renderQuote() {
    var box = document.querySelector("[data-quote-of-week]");
    if (!box) return;
    function paint(q) {
      var textEl = box.querySelector("[data-quote-text]");
      var sourceEl = box.querySelector("[data-quote-source]");
      if (textEl) textEl.textContent = pub(q.quote_text);
      setSource(sourceEl, q);
    }
    hideQuoteBox(box);
    if (!READY) return;
    // one quote a day (the weekday's theme); if that is not set up yet, fall back to the quote of the week
    client.rpc("get_daily_quote").then(function (r) {
      if (r.error || !r.data || !r.data.length) return client.rpc("get_weekly_quote");
      return r;
    }).then(function (r) {
      if (!r || r.error || !r.data || !r.data.length) return;
      var sec = box.closest("section"); if (sec) sec.hidden = false; box.hidden = false;
      paint(r.data[0]);
      placeQuote(box);
    }).catch(function () {});
  }

  // ---------- TESTIMONIALS (homepage) ----------
  function renderTestimonials() {
    var box = document.querySelector("[data-testimonials-list]");
    if (!box || !READY) return;
    client.from("testimonials").select("*").eq("published", true).order("created_at", { ascending: false }).limit(9)
      .then(function (r) {
        if (r.error || !r.data || !r.data.length) return;
        box.hidden = false;
        box.innerHTML = r.data.map(function (t) {
          return '<article class="card" style="padding:18px;">' +
            '<p style="font-style:italic;">&ldquo;' + escapeHtml(t.message) + '&rdquo;</p>' +
            '<p style="margin-top:10px;font-weight:700;font-size:13px;color:var(--maroon);">&mdash; ' + escapeHtml(t.name) + '</p>' +
            '</article>';
        }).join("");
      });
  }

  // ---------- SPAM TRAP (honeypot) ----------
  // Adds an invisible field real people never see or fill. Bots that fill every field are
  // silently ignored (they are told "thank you" so they do not adapt).
  function addHoneypot(form) {
    if (form.querySelector("[data-hp]")) return;
    var w = document.createElement("div");
    w.setAttribute("aria-hidden", "true");
    w.style.cssText = "position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden;";
    var i = document.createElement("input");
    i.type = "text"; i.name = "website"; i.tabIndex = -1; i.autocomplete = "off"; i.setAttribute("data-hp", "");
    w.appendChild(i); form.appendChild(w);
  }
  function trapped(form) { var i = form.querySelector("[data-hp]"); return !!(i && i.value); }

  function wireTestimonialForm() {
    var form = document.querySelector("[data-testimonial-form]");
    if (!form) return;
    var status = form.querySelector("[data-testimonial-status]");
    addHoneypot(form);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (trapped(form)) { if (status) status.textContent = "Thank you! Your testimonial will appear once an admin reviews it."; form.reset(); return; }
      if (!READY) { if (status) status.textContent = "Not connected yet — please check back soon."; return; }
      var f = new FormData(form);
      if (status) status.textContent = "Sending...";
      client.from("testimonials").insert({ name: f.get("name") || "Anonymous", message: f.get("message") }).then(function (r) {
        if (status) status.textContent = r.error ? r.error.message : "Thank you! Your testimonial will appear once an admin reviews it.";
        if (!r.error) form.reset();
      });
    });
  }

  // ---------- CHANGE MY PASSWORD (member dashboard) ----------
  function wireChangePassword() {
    var form = document.querySelector("[data-change-password-form]");
    if (!form) return;
    var status = form.querySelector("[data-change-password-status]");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!READY) return;
      var f = new FormData(form);
      if (f.get("password") !== f.get("confirm")) {
        status.style.color = "#b33a2e";
        status.textContent = "The two passwords don't match.";
        return;
      }
      status.style.color = "var(--muted)";
      status.textContent = "Updating...";
      client.auth.updateUser({ password: f.get("password") }).then(function (r) {
        status.style.color = r.error ? "#b33a2e" : "#2E7D32";
        status.textContent = r.error ? r.error.message : "Password updated.";
        if (!r.error) form.reset();
      });
    });
  }

  // ---------- ROLE-AWARE NAV (member browsing any page sees only internal links) ----------
  function applyRoleNav() {
    if (!READY) return;
    // The public website knows nothing about logins: it never shows Dashboard, My Courses, Sign Out or the admin lock.
    // Only the member portal pages show those (portal.js marks them with ISKCON_IN_PORTAL).
    if (!window.ISKCON_IN_PORTAL) {
      document.querySelectorAll("[data-member-nav], [data-admin-nav]").forEach(function (el) { el.hidden = true; });
      return;
    }
    getSessionAndRole().then(function (r) {
      var isMember = !!r.session && (r.role === "member" || r.role === "admin" || r.role === "super_admin");
      var isAdmin = !!r.session && (r.role === "admin" || r.role === "super_admin");
      document.querySelectorAll("[data-member-nav]").forEach(function (el) { el.hidden = !isMember; });
      document.querySelectorAll("[data-admin-nav]").forEach(function (el) { el.hidden = !isAdmin; });
    });
  }

  // ---------- ADMIN-EDITABLE HOMEPAGE PHOTO ----------
  function applyHomepageHero(settings) {
    var hero = document.querySelector("[data-homepage-hero]");
    if (!hero || !settings || !settings.homepage_hero_image_url) return;
    hero.style.backgroundImage =
      "linear-gradient(var(--hero-overlay), rgba(26, 18, 21, 0.82)), url('" + settings.homepage_hero_image_url + "')";
  }

  // ---------- Boot ----------
  document.addEventListener("DOMContentLoaded", function () {
    renderQuote(); // hides itself until the library has approved quotes
    renderSaidToday(); // hidden until there are approved dated quotes for today
    renderVerseOfDay(); // same — works today, no backend required
    wireTestimonialForm();
    wireChangePassword();
    if (READY) {
      loadSettings().then(function (s) { applySettings(s); applyHomepageHero(s); });
      renderArticles();
      renderEvents();
      renderProducts();
      renderCourses();
      renderTestimonials();
      applyRoleNav();
    }
  });

  // ---------- THE LIBRARY: covers, and the books added in Admin > Books (table library_books, SQL 62) ----------
  // They are added to the list of the media site (index.json). The last answer is kept, so the page does not wait for it; "changed" is called when a newer answer differs.
  function addLibrary(list, changed) {
    var KEY = "library_extra", old = null; try { old = localStorage.getItem(KEY); } catch (e) {}
    function mix(rows) {
      var out = list.map(function (b) { var c = {}; for (var k in b) c[k] = b[k]; return c; }), at = {}; out.forEach(function (b) { at[b.slug] = b; });
      window.ISKCON_DATA.libraryFiles = rows.filter(function (r) { return r.book && r.book.file; }).map(function (r) { return r.book; });      // files shown from Admin > Archive: only books.js lists them
      rows.forEach(function (r) { if (r.book && r.book.file) return; if (r.book && !at[r.slug]) { at[r.slug] = r.book; out.push(r.book); } if (r.cover && at[r.slug]) at[r.slug].cover = r.cover; });
      var order = []; out.forEach(function (b) { var c = b.category || ""; if (order.indexOf(c) < 0) order.push(c); });
      var LIB = ["Canonical books", "Other translations and compilations of Srila Prabhupada", "Books by other acharyas", "Books by ISKCON devotees"];
      function rank(c) { var i = LIB.indexOf(c); return i < 0 ? LIB.length + order.indexOf(c) : i; }
      return out.map(function (b, i) { return [b, i]; }).sort(function (a, b) { return rank(a[0].category || "") - rank(b[0].category || "") || a[1] - b[1]; }).map(function (x) { return x[0]; });
    }
    function saved() { try { return mix(JSON.parse(old) || []); } catch (e) { return mix([]); } }
    if (!READY) return Promise.resolve(saved());
    var fresh = client.from("library_books").select("slug,cover,book").eq("published", true).order("slug").then(function (r) {
      if (r.error) return saved(); var now = JSON.stringify(r.data || []); try { localStorage.setItem(KEY, now); } catch (e) {}
      if (now === old) return saved(); var l = mix(r.data || []); if (old && changed) changed(l); return l;
    }, saved);
    if (old && changed) return Promise.resolve(saved());
    return Promise.race([fresh, new Promise(function (ok) { setTimeout(function () { ok(saved()); }, 8000); })]);
  }

  window.ISKCON_DATA = {
    READY: READY, addLibrary: addLibrary, client: client,
    signIn: signIn, signUp: signUp, finishRejection: finishRejection, signOut: signOut, getSessionAndRole: getSessionAndRole,
    signInWithGoogle: signInWithGoogle, requestPasswordReset: requestPasswordReset, setNewPassword: setNewPassword, onPasswordRecovery: onPasswordRecovery
  };
})();
