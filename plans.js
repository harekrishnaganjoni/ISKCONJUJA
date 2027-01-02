// ============================================================
// READING PLANS (owner, 28 Dec 2026). Each member makes their own plans: nobody else sets or sees them.
// books.html: the tab "Reading plans" (list, new plan, change) and, through books.js, the day's portion. dashboard.html: "Today's reading".
// A plan: one book, or several books one after another; an amount (letters, texts or chapters) for each reading day; the days of the week; morning, evening or any time.
//   A finish date is turned into an amount when the plan is made. Missed days: the plan waits where the member stopped, so the finish date moves; the portion never grows.
// A long reading (30 minutes or more) can be split into short parts (b: minutes of one part). tq is the day that has begun: d its date, e where the day ends, k parts read, n parts in all. A day that was not finished waits like a missed one.
// The parts have their own times (ts, with to: chosen by the member; otherwise spread by suggest()): each time the phone is told, and a part that was missed is read together with the next (upto).
// "Morning and evening" and "a book for each day of the week" simply make several plans at once.
// How long each text is comes from plan.json of the book (tools/book_sizes.py). Portions end at the end of a text, or of a paragraph in a long text.
// A plan may have a reminder time (rm, Nairobi time): the website's sender (worker/index.js) reads the plans and sends the notification, with the first words of the day's reading.
// Kept in this browser and in the member's own row of the table reading_plans (SQL 61). The newest version of each plan counts, so reading without internet is safe.
// ============================================================
(function () {
  "use strict";
  var D = window.ISKCON_DATA; if (!D || !D.READY || window.ISKCON_PLANS) return;
  var CPM = 1000, uid = "", plans = [], ready = null, cloudOk = false;   // CPM: letters read in a minute, slowly
  var DAYS = [["1", "Mon"], ["2", "Tue"], ["3", "Wed"], ["4", "Thu"], ["5", "Fri"], ["6", "Sat"], ["0", "Sun"]], ALL = "0123456";
  var LONG = { 0: "Sunday", 1: "Monday", 2: "Tuesday", 3: "Wednesday", 4: "Thursday", 5: "Friday", 6: "Saturday" };
  function T(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function today() { return iso(new Date()); }

  // ---------- keeping ----------
  function key() { return "bk_plans_" + uid; }
  function local(v) { try { if (v) localStorage.setItem(key(), JSON.stringify(v)); return JSON.parse(localStorage.getItem(key()) || "[]") || []; } catch (e) { return v || []; } }
  function merge(a, b) {
    var by = {}, ids = [];
    a.concat(b).forEach(function (p) { if (!p || !p.id) return; if (!by[p.id]) { ids.push(p.id); by[p.id] = p; } else if (p.t > by[p.id].t) by[p.id] = p; });
    var old = Date.now() - 90 * 864e5; return ids.map(function (i) { return by[i]; }).filter(function (p) { return !p.x || p.t > old; });
  }
  var sending = null, again = false;
  function send() {   // one at a time, always with the newest plans
    if (!cloudOk || !uid) return Promise.resolve();
    if (sending) { again = true; return sending; }
    sending = Promise.resolve().then(function () { again = false; return D.client.from("reading_plans").upsert({ user_id: uid, plans: plans, updated_at: new Date().toISOString() }, { onConflict: "user_id" }); })
      .then(function () {}, function () {}).then(function () { sending = null; if (again) return send(); });
    return sending;
  }
  function fetchCloud() {
    return D.client.from("reading_plans").select("plans").eq("user_id", uid).then(function (r) {
      if (r.error) return;                                    // no internet, or the table is not there yet: the plans of this browser are used
      cloudOk = true; var c = (r.data && r.data[0] && r.data[0].plans) || [], before = JSON.stringify(c);
      plans = merge(local(), c); local(plans);
      if (JSON.stringify(plans) !== before) return send();    // something was read or changed without internet
    }, function () {});
  }
  function load() {
    if (!ready) ready = D.client.auth.getSession().then(function (s) { uid = (s.data && s.data.session && s.data.session.user.id) || ""; plans = local(); return uid ? fetchCloud() : null; });
    return ready;
  }
  function keep(p) { p.t = Date.now(); if (plans.indexOf(p) < 0) plans.push(p); local(plans); return cloudOk ? send() : fetchCloud(); }
  window.addEventListener("online", function () { if (uid) fetchCloud(); });
  function live() { return plans.filter(function (p) { return !p.x; }); }
  function byId(id) { return live().filter(function (p) { return p.id === id; })[0]; }

  // ---------- what is read today ----------
  function due(p) { return !p.f && p.last !== today() && p.d.indexOf(String(new Date().getDay())) >= 0; }
  function doneToday(p) { return p.last === today(); }
  function order(a, b) { var w = { m: 0, "": 1, e: 2 }; return w[a.w || ""] - w[b.w || ""]; }

  // the pieces of a book: one step = a whole text, or a few paragraphs of a long one. sz = the sizes from plan.json, at = [section, text, paragraph]
  function step(sz, at) {
    var s = sz[at[0]], x = s && s[at[1]]; if (x == null) return null;
    if (typeof x === "number") return { len: x, next: [at[0], at[1] + 1, 0] };
    for (var i = 1, n = 0; i < x.length; i += 2) {
      if (n >= at[2]) return { len: x[i + 1] + (n ? 0 : x[0]), next: i + 2 < x.length ? [at[0], at[1], n + x[i]] : [at[0], at[1] + 1, 0] };
      n += x[i];
    }
    return { len: 0, next: [at[0], at[1] + 1, 0] };
  }
  function tidy(sz, at) { while (at[0] < sz.length && at[1] >= sz[at[0]].length) at = [at[0] + 1, 0, 0]; return at; }   // the end of a chapter is the start of the next
  // the portion from the place of the plan: { parts: [{ s, from: [text, paragraph], to: [text, paragraph] }], end, used, len }
  function portion(p, sz) {
    var at = tidy(sz, [p.s, p.r, p.p]), parts = [], used = 0, len = 0, want = p.u === "c" ? Math.max(1, p.n + (p.c || 0)) : p.n, cur = null, essay = p.u === "t" && at[0] < sz.length && sz[at[0]].length === 1 && typeof sz[at[0]][0] !== "number";
    while (at[0] < sz.length) {
      var st = step(sz, at); if (!st) break;
      if (essay && parts.length && (cur.s !== at[0] || len + st.len / 2 > 15 * CPM)) break;   // a long introduction is one text: about 15 minutes of it at a time
      if (p.u === "c" && parts.length) {
        if (len + st.len / 2 > want) break;
        if (cur.s !== at[0] && len > want * 0.7) break;       // a new chapter is not begun for the last few lines
      }
      if (p.u === "t" && used >= want) break;
      if (p.u === "s" && cur && cur.s !== at[0] && used >= want) break;
      if (!cur || cur.s !== at[0]) { cur = { s: at[0], from: [at[1], at[2]], to: null }; parts.push(cur); if (p.u === "s") used++; }
      if (p.u === "t" && st.next[1] !== at[1]) used++;
      len += st.len; cur.to = [st.next[1], st.next[2]]; at = tidy(sz, st.next);
    }
    if (p.u === "c") used = len;
    return { parts: parts, end: at, used: used, len: len };
  }
  // the short parts of a long reading
  function past(a, b) { return a[0] !== b[0] ? a[0] > b[0] : a[1] !== b[1] ? a[1] > b[1] : a[2] >= b[2]; }
  function walk(sz, at, end, want) {   // from a place to the end of the day, or about `want` letters of it
    var parts = [], len = 0, cur = null, st; end = tidy(sz, end);
    while (at[0] < sz.length && !past(at, end) && (st = step(sz, at))) {
      if (want && len && (len + st.len / 2 > want || (cur.s !== at[0] && len > want * 0.6))) break;
      if (!cur || cur.s !== at[0]) { cur = { s: at[0], from: [at[1], at[2]], to: null }; parts.push(cur); }
      len += st.len; cur.to = [st.next[1], st.next[2]]; at = tidy(sz, st.next);
    }
    return { parts: parts, end: at, len: len };
  }
  function begun(p) { return p.tq && p.tq.d === today() ? p.tq : null; }
  // the part that should be read by now: parts whose time has passed without being read join the next one; at the last time all that is left is read
  function upto(p, k, n) {
    if (!p.ts || !p.ts.length || !due(p)) return k + 1;
    var d = new Date(), t = ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2), c = p.ts.filter(function (x) { return x <= t; }).length;
    return Math.max(k + 1, c === p.ts.length ? n : Math.min(c, n));
  }
  // what is read now: the whole portion of the day, or the next short part (or parts) of it. k: parts already read, j: parts read now, n: parts in all, more: another part follows today
  function now(p, sz) {
    var at = tidy(sz, [p.s, p.r, p.p]), t = begun(p), day = t && walk(sz, at, t.e, 0), k, m, q;
    if (day && day.parts.length) day.used = t.u; else { t = null; day = portion(p, sz); }
    k = t ? t.k : 0; m = !p.b ? 1 : t && t.b === p.b ? Math.max(1, t.n - k) : Math.max(1, Math.round(day.len / (p.b * CPM)));
    function count(m) { var a = at, left = day.len, c = 0, w; while (!past(a, day.end)) { w = walk(sz, a, day.end, m > 1 ? left / m : 0); if (!w.parts.length) break; c++; m--; left -= w.len; a = w.end; } return c; }
    while (m > 1 && count(m) !== m) m--;      // long texts are not cut everywhere: fewer parts then
    var j = Math.min(m, upto(p, k, k + m) - k), a = at, left = day.len, i, w;
    if (j === m) q = day; else if (j === 1) q = walk(sz, at, day.end, day.len / m);
    else { for (i = 0; i < j; i++) { w = walk(sz, a, day.end, left / (m - i)); left -= w.len; a = w.end; } q = walk(sz, at, a, 0); }
    q.more = j < m; q.k = k; q.j = j; q.n = k + m; q.day = day; return q;
  }
  function rest(p, sz, books) {   // how much is left, in the unit of the plan
    var at = tidy(sz, [p.s, p.r, p.p]), n = 0, i, st;
    if (p.u === "s") n = sz.length - at[0];
    else if (p.u === "t") for (i = at[0]; i < sz.length; i++) n += sz[i].length - (i === at[0] ? at[1] : 0);
    else while (at[0] < sz.length && (st = step(sz, at))) { n += st.len; at = tidy(sz, st.next); }
    for (i = p.i + 1; i < p.bk.length; i++) n += size(books, p.bk[i], p.u);
    return n;
  }
  function size(books, slug, u) { var b = books.filter(function (x) { return x.slug === slug; })[0]; return b && b.len ? b.len[{ c: 0, t: 1, s: 2 }[u]] : 0; }
  function endDate(days, sessions, startsToday) {
    if (!days || sessions > 9000) return null;
    var d = new Date(); d.setHours(12, 0, 0, 0); if (!startsToday) d.setDate(d.getDate() + 1);
    for (;;) { if (days.indexOf(String(d.getDay())) >= 0 && --sessions <= 0) return d; d.setDate(d.getDate() + 1); }
  }
  function sayDate(d) { return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }); }
  function mins(len) { return Math.max(1, Math.round(len / CPM)); }
  function sayAmount(p) { return p.u === "c" ? "about " + mins(p.n) + " min" : p.n + (p.u === "t" ? (p.n > 1 ? " texts" : " text") : (p.n > 1 ? " chapters" : " chapter")); }
  function sayDays(d) { return d.length === 7 ? "Every day" : d.length === 1 ? "Every " + LONG[d] : DAYS.filter(function (x) { return d.indexOf(x[0]) >= 0; }).map(function (x) { return x[1]; }).join(", "); }
  function sayTime(t) { var h = +t.slice(0, 2); return (h % 12 || 12) + ":" + t.slice(3) + (h < 12 ? " AM" : " PM"); }
  function nth(k, j, n) { return j > 1 ? "parts " + (k + 1) + (j === 2 ? " and " : " to ") + (k + j) + " of " + n : "part " + (k + 1) + " of " + n; }
  // the parts as they stand at this minute, from what look() kept with the plan. After a day that was left unfinished they are counted anew
  function state(p) {
    if (!p.pt) return null; var t = begun(p), anew = !t && p.pt[0] !== 1, k = t ? t.k : 0, n = anew ? (p.ts || []).length : p.pt[1]; if (n - k < 1) return null;
    var j = Math.min(n - k, upto(p, k, n) - k); return { k: k, j: j, n: n, mn: !p.dm ? p.mn : Math.max(1, Math.round((anew && p.u === "c" ? mins(p.n) : p.dm) * j / (n - k))) };
  }
  function sayPart(p) { var s = state(p); return s && s.n > 1 ? nth(s.k, s.j, s.n) : ""; }
  function sayMin(p) { var s = state(p); return "about " + (s ? s.mn : p.mn) + " min"; }
  function sayAt(p) {   // the time of the next part, when it is still to come
    var s = state(p), d = new Date(), t = s && p.ts && due(p) && p.ts[Math.min(s.k, p.ts.length - 1)]; return t && t > ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2) ? sayTime(t) : "";
  }
  function suggest(n, w) {   // n times spread over the day, the morning or the evening, on the half hour
    var r = w === "m" ? [10, 22] : w === "e" ? [34, 42] : [14, 40], i, out = []; if (r[1] - r[0] < n - 1) { if (w === "e") r[0] = r[1] - n + 1; else r[1] = r[0] + n - 1; }
    for (i = 0; i < n; i++) { var h = Math.round(r[0] + (r[1] - r[0]) * i / Math.max(1, n - 1)); out.push(("0" + Math.floor(h / 2)).slice(-2) + (h % 2 ? ":30" : ":00")); }
    return out;
  }
  function sayWhen(p) { return p.w === "m" ? "Morning" : p.w === "e" ? "Evening" : ""; }

  // the line shown on the home page and in the list is kept with the plan, so they need no book files
  function look(p, api) {
    var b = api.book(p.bk[p.i]); if (!b) return Promise.reject(new Error("no book"));
    return Promise.all([api.sizes(b), api.meta(b)]).then(function (r) {
      var q = now(p, r[0]); p.ttl = b.title; p.left = rest(p, r[0], api.books());
      if (!q.parts.length) return q;
      p.nx = r[1].sections[q.parts[0].s].name; p.mn = mins(q.len); p.pt = q.n > 1 ? [q.k + 1, q.n] : 0; p.dm = mins(q.day.len); delete p.q;
      if (!p.rm || !api.rows) return q;
      return api.rows(b, r[1].sections[q.parts[0].s]).then(function (rows) { p.q = opening(rows[q.parts[0].from[0]], q.parts[0].from[1]); }).catch(function () {}).then(function () { return q; });
    });
  }
  // the first words of the portion, exactly as they stand in the book: shown in the reminder (worker/index.js)
  function opening(row, at) {
    if (!row) return ""; var t = !at && row.translation ? row.translation : String(row.body || row.purport || "").split(/\n\s*\n/).slice(at || 0).filter(function (x) { return x.trim().length > 40; })[0] || "";
    t = t.replace(/[*_]/g, "").replace(/\s+/g, " ").trim(); if (t.length > 170) t = t.slice(0, 170).replace(/\s+\S*$/, "") + "\u2026";
    return t;
  }
  function done(p, q, api) {
    p.pv = [p.i, p.s, p.r, p.p, p.c || 0, p.last || "", p.left, p.tq || null];
    if (q.more) p.tq = { d: today(), e: q.day.end, k: q.k + q.j, n: q.n, b: p.b, u: q.day.used }; else { p.last = today(); delete p.tq; }
    if (!q.more && p.u === "c") p.c = Math.round(Math.max(-p.n, Math.min(p.n, p.n + (p.c || 0) - q.day.used)));   // texts have different lengths: a longer portion today makes the next a little shorter
    p.s = q.end[0]; p.r = q.end[1]; p.p = q.end[2];
    return api.sizes(api.book(p.bk[p.i])).then(function (sz) {
      if (p.s >= sz.length) { if (p.i + 1 < p.bk.length) { p.i++; p.s = p.r = p.p = 0; } else p.f = 1; }
      return p.f ? null : look(p, api).catch(function () {});
    }).then(function () { if (p.f) p.left = 0; return keep(p); });
  }
  function undo(p, api) {
    var v = p.pv; if (!v) return Promise.resolve(); p.i = v[0]; p.s = v[1]; p.r = v[2]; p.p = v[3]; p.c = v[4]; p.last = v[5]; p.left = v[6]; if (v[7]) p.tq = v[7]; else delete p.tq; delete p.f; delete p.pv;
    return look(p, api).catch(function () {}).then(function () { return keep(p); });
  }
  var P = window.ISKCON_PLANS = { load: load, byId: byId, now: now, begun: begun, sayPart: sayPart, sayMin: sayMin, sayAt: sayAt, nth: nth, done: done, undo: undo, doneToday: doneToday, page: page };

  // ---------- home page ----------
  var home = document.getElementById("home-reading");
  if (home) {
    var draw = function () {
      var a = live().filter(function (p) { return due(p) || doneToday(p); }).sort(order);
      home.hidden = !a.length;
      home.innerHTML = a.length ? '<h2 class="rp-h">Today\u2019s reading</h2><div class="bk-toc rp-home">' + a.map(function (p) {
        var ok = doneToday(p);
        return '<a href="books.html#plan/' + p.id + '"' + (ok ? ' class="rp-ok"' : "") + "><strong>" + T(p.ttl) + "</strong><small>" + (ok ? "\u2713 Read today" : T([sayWhen(p), p.nx, sayPart(p), sayMin(p), sayAt(p)].filter(Boolean).join(" \u00b7 "))) + "</small></a>";
      }).join("") + "</div>" : "";
    };
    load().then(draw, draw); D.client.auth.getSession().then(function () { if (uid) { plans = plans.length ? plans : local(); draw(); } });
    window.addEventListener("pageshow", function (e) { if (e.persisted) { plans = merge(plans, local()); draw(); } });
  }

  // ---------- the tab in Books. api = what books.js lends: el (the page), book, books, sizes, meta, shelves ----------
  function percent(p, api) {
    var tot = p.bk.reduce(function (n, s) { return n + size(api.books(), s, p.u); }, 0) - (p.skip || 0); return p.f ? 100 : tot > 0 ? Math.max(0, Math.min(99, Math.floor((1 - (p.left || 0) / tot) * 100))) : 0;
  }
  function names(p, api) { var b = api.book(p.bk[p.i]); return (b && b.title) || p.ttl || ""; }
  function page(api, arg) {
    var el = api.el; el.innerHTML = '<p class="sb-empty">Loading...</p>';
    load().then(function () {
      if (!api.here()) return;
      if (arg && arg.indexOf("new") === 0) return form(api, null, arg.split("/")[1]);
      if (arg && byId(arg)) return form(api, byId(arg));
      list(api);
    }, function () { el.innerHTML = '<p class="sb-empty">This could not be loaded right now. Please try again later.</p>'; });
  }
  function list(api) {
    var a = live().sort(function (x, y) { return (x.f || 0) - (y.f || 0) || order(x, y); });
    api.el.innerHTML = '<p class="rp-new"><a class="button" href="#plans/new">New reading plan</a></p><div id="rp-on"></div>' + (a.length ? a.map(function (p) {
      var pc = percent(p, api), end = p.f ? null : endDate(p.d, Math.ceil(p.left / p.n), due(p));
      return '<section class="rp-card" data-id="' + p.id + '"><h2>' + T(names(p, api)) + "</h2>" +
        (p.f ? "<p>\u2713 Finished on " + sayDate(new Date(p.last + "T12:00")) + "</p>" : "<p>" + T([sayDays(p.d), sayWhen(p), sayAmount(p), p.b ? "in parts of about " + p.b + " min" : ""].filter(Boolean).join(" \u00b7 ")) + (p.ts ? "<br>Reminders at " + p.ts.map(sayTime).join(", ") : p.rm ? "<br>Reminder at " + sayTime(p.rm) : "") + (p.bk.length > 1 ? "<br>Book " + (p.i + 1) + " of " + p.bk.length : "") + (p.nx ? "<br>Next: " + T([p.nx, sayPart(p)].filter(Boolean).join(" \u00b7 ")) : "") + "</p>") +
        '<div class="rp-bar" role="progressbar" aria-label="Read so far" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pc + '"><i style="width:' + pc + '%"></i></div><p class="rp-sub">' + pc + "% read" + (end ? " \u00b7 finishes around " + sayDate(end) : "") + "</p>" +
        '<p class="rp-act">' + (p.f ? "" : '<a class="button" href="#plan/' + p.id + '">' + (doneToday(p) ? "\u2713 Read today" : "Read") + '</a><a class="rp-l" href="#plans/' + p.id + '">Change</a>') + '<button type="button" class="rp-l" data-rm="1">Remove</button></p></section>';
    }).join("") : '<p class="sb-empty">No reading plans yet.</p>');
    if (window.ISKCON_REMIND && a.some(function (p) { return p.rm && !p.f; })) window.ISKCON_REMIND.offer(api.el.querySelector("#rp-on"));   // the reminder needs this phone's permission
    [].forEach.call(api.el.querySelectorAll("[data-rm]"), function (b) {
      b.addEventListener("click", function () {
        var p = byId(b.closest(".rp-card").getAttribute("data-id")); if (!p) return;
        if (!b.getAttribute("data-sure")) { b.setAttribute("data-sure", "1"); b.textContent = "Remove this plan?"; b.classList.add("rp-sure"); setTimeout(function () { b.removeAttribute("data-sure"); b.textContent = "Remove"; b.classList.remove("rp-sure"); }, 5000); return; }
        p.x = 1; keep(p); list(api);
      });
    });
  }

  // ---------- making or changing a plan ----------
  var KINDS = [["one", "One book"], ["row", "Several books, one after another"], ["two", "One book in the morning, another in the evening"], ["week", "A book for each day of the week"]];
  function form(api, p, slug) {
    var el = api.el, books = api.books().filter(function (b) { return b.len; }), kind = "one", days = p ? p.d : ALL, unit = p ? p.u : "c", when = p ? p.w || "" : "", min = new Date(); min.setDate(min.getDate() + 1);
    function options(chosen, none) {
      function set(name, start, label) { var a = books.filter(function (b) { return b.slug.indexOf(start) === 0; }); return a.length > 1 ? '<option value="' + a.map(function (b) { return b.slug; }).join(",") + '">' + label + "</option>" : ""; }
      return '<option value="">' + (none || "Choose a book") + "</option>" + api.shelves().map(function (g, i) {
        return '<optgroup label="' + T(g.name || "Books") + '">' + (i ? "" : set("", "srimad-bhagavatam-canto-", "Srimad-Bhagavatam, all cantos") + set("", "caitanya-caritamrta-", "Sri Caitanya-caritamrta, all parts")) +
          g.books.filter(function (b) { return b.len; }).map(function (b) { return '<option value="' + T(b.slug) + '"' + (b.slug === chosen ? " selected" : "") + ">" + T(b.title) + "</option>"; }).join("") + "</optgroup>";
      }).join("");
    }
    function pick(label, name, chosen, none) { return '<label class="rp-f"><span>' + label + '</span><select data-b="' + name + '">' + options(chosen, none) + "</select></label>"; }
    function nums(a, one, many) { return a.map(function (n) { return '<option value="' + n + '">' + n + " " + (n > 1 ? many : one) + "</option>"; }).join(""); }
    var MIN = [5, 10, 15, 20, 30, 45, 60, 90], TX = [1, 2, 3, 4, 5, 7, 10, 15, 20], CH = [1, 2, 3, 4, 5];
    if (p) { if (p.u === "c" && MIN.indexOf(mins(p.n)) < 0) MIN.push(mins(p.n)); if (p.u === "t" && TX.indexOf(p.n) < 0) TX.push(p.n); MIN.sort(function (a, b) { return a - b; }); TX.sort(function (a, b) { return a - b; }); }
    el.innerHTML = '<form class="rp-form" novalidate><h2>' + (p ? T(names(p, api)) : "New reading plan") + "</h2>" +
      (p ? "" : '<fieldset class="off-set"><legend class="off-l">What to read</legend>' + KINDS.map(function (k) { return '<label class="off-row"><input type="radio" name="kind" value="' + k[0] + '"' + (k[0] === kind ? " checked" : "") + '><span class="off-t"><strong>' + k[1] + "</strong></span></label>"; }).join("") + '</fieldset><div id="rp-books"></div>') +
      '<fieldset class="off-set"><legend class="off-l">How much on each reading day</legend><div class="rp-two"><select id="rp-unit" aria-label="Measure"><option value="c">By time</option><option value="t">By texts or verses</option><option value="s">By chapters</option><option value="d">Finish by a date</option></select>' +
      '<select id="rp-n" aria-label="How much"></select><input type="date" id="rp-date" aria-label="Finish by" min="' + iso(min) + '" hidden></div><label class="rp-f" id="rp-b-f" hidden><span>Read it</span><select id="rp-b"></select></label></fieldset>' +
      '<fieldset class="off-set" id="rp-days"><legend class="off-l">Days</legend><div class="rp-days">' + DAYS.map(function (d) { return '<label><input type="checkbox" value="' + d[0] + '"' + (days.indexOf(d[0]) >= 0 ? " checked" : "") + '><span aria-hidden="true">' + d[1] + '</span><span class="rp-vh">' + LONG[d[0]] + "</span></label>"; }).join("") + "</div></fieldset>" +
      '<label class="rp-f" id="rp-when-f"><span>Time of day</span><select id="rp-when"><option value="">Any time</option><option value="m">Morning</option><option value="e">Evening</option></select></label><div id="rp-rems"></div>' +
      '<p class="rp-say" id="rp-say" role="status"></p><p class="rp-act"><button type="submit" class="button">' + (p ? "Save" : "Make the plan") + '</button><a class="rp-l" href="#plans">Cancel</a></p></form>';
    var f = el.querySelector("form"), U = f.querySelector("#rp-unit"), N = f.querySelector("#rp-n"), DT = f.querySelector("#rp-date"), W = f.querySelector("#rp-when"), say = f.querySelector("#rp-say"), BX = f.querySelector("#rp-books"), BF = f.querySelector("#rp-b-f"), B = f.querySelector("#rp-b"), bit = (p && p.b) || 0, tok = 0,
      // notifications, for the plan or for the morning and the evening one: RM one time, MODE "s" suggested, "o" own, "" none, OWN the times, PN how many parts
      RM = [(p && p.rm) || "", ""], MODE = [p && p.b ? (p.ts ? (p.to ? "o" : "s") : "") : "s", "s"], OWN = [(p && p.to && p.ts) || [], []], PN = [0, 0], drawn = "";
    U.value = unit; W.value = when;
    var TM = []; for (var hh = 3; hh < 23; hh++) TM.push(("0" + hh).slice(-2) + ":00", ("0" + hh).slice(-2) + ":30");
    function times(v) { return TM.map(function (t) { return '<option value="' + t + '"' + (t === v ? " selected" : "") + ">" + sayTime(t) + "</option>"; }).join(""); }
    function part(g) { return kind === "two" ? (g ? "e" : "m") : W.value; }
    function rem(g, label) {
      if (PN[g] < 2) return '<label class="rp-f"><span>' + label + '</span><select id="rp-rm' + (g ? 2 : "") + '" data-g="' + g + '"><option value="">No reminder</option>' + times(RM[g]) + "</select></label>";
      var s = suggest(PN[g], part(g)), h = '<label class="rp-f"><span>' + label.replace("eminder", "eminders") + '</span><select id="rp-tm' + g + '" data-g="' + g + '">' + [["s", "At suggested times"], ["o", "At my own times"], ["", "No reminders"]].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === MODE[g] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></label>";
      if (MODE[g] === "s") h += '<p class="rp-tt">' + s.map(sayTime).join(", ") + "</p>";
      if (MODE[g] === "o") { s.forEach(function (t, i) { if (!OWN[g][i]) OWN[g][i] = t; }); h += '<div class="rp-tms">' + s.map(function (t, i) { return '<label class="rp-f"><span>Part ' + (i + 1) + '</span><select data-g="' + g + '" data-i="' + i + '">' + times(OWN[g][i]) + "</select></label>"; }).join("") + "</div>"; }
      return h;
    }
    function reminders() {   // drawn again only when something else must stand there, so that the finger stays where it was
      var sig = [kind, PN, MODE, W.value].join("|"), a = document.activeElement, id = a && f.contains(a) ? a.id : ""; if (sig === drawn) return; drawn = sig;
      f.querySelector("#rp-rems").innerHTML = kind === "two" ? rem(0, "Morning reminder") + rem(1, "Evening reminder") : rem(0, "Reminder");
      if (/^rp-tm/.test(id)) f.querySelector("#" + id).focus();
    }
    function amount() { var u = U.value; N.hidden = u === "d"; DT.hidden = u !== "d"; if (u !== "d") { N.innerHTML = u === "c" ? nums(MIN, "minute", "minutes") : u === "t" ? nums(TX, "text", "texts") : nums(CH, "chapter", "chapters"); N.value = String(p && p.u === u ? (u === "c" ? mins(p.n) : p.n) : u === "c" ? 15 : 1); } }
    function bookFields() {
      if (!BX) return;
      BX.innerHTML = kind === "one" ? pick("Book", "0", slug) + '<label class="rp-f" id="rp-from-f" hidden><span>Start from</span><select id="rp-from"></select></label>' :
        kind === "row" ? '<div id="rp-row">' + pick("First book", "0", slug) + pick("Then", "1") + '</div><p><button type="button" class="rp-l" id="rp-more">Add another book</button></p>' :
        kind === "two" ? pick("Morning", "m", slug) + pick("Evening", "e") : DAYS.map(function (d) { return pick(LONG[d[0]], d[0], "", "No reading"); }).join("");
      f.querySelector("#rp-days").hidden = kind === "week"; f.querySelector("#rp-when-f").hidden = kind === "two";
      reminders(); chapters();
    }
    function chapters() {   // "Start from" lists the chapters of the chosen book
      var F = f.querySelector("#rp-from-f"); if (!F) return; var v = f.querySelector('[data-b="0"]').value, b = v && v.indexOf(",") < 0 && api.book(v); F.hidden = true; F.querySelector("select").innerHTML = ""; if (!b) return;
      api.meta(b).then(function (m) { if (f.querySelector('[data-b="0"]') && f.querySelector('[data-b="0"]').value === v && kind === "one") { F.querySelector("select").innerHTML = m.sections.map(function (s, i) { return '<option value="' + i + '">' + T(s.name) + "</option>"; }).join(""); F.hidden = false; } }).catch(function () {});
    }
    function chosenDays() { return ALL.split("").filter(function (d) { return f.querySelector('#rp-days input[value="' + d + '"]').checked; }).join(""); }
    function make() {   // the plans as they stand in the form
      var out = [], d = chosenDays(), w = W.value; function val(n) { var s = f.querySelector('[data-b="' + n + '"]'); return s && s.value ? s.value.split(",") : []; }
      var rm = RM[0];
      function add(bk, days, w, r2) { out.push({ bk: bk, d: days, w: w, rm: r2 == null ? rm : r2, i: 0, s: 0, r: 0, p: 0 }); }
      if (p) out.push({ bk: p.bk, d: d, w: w, rm: rm, i: p.i, s: p.s, r: p.r, p: p.p });
      else if (kind === "one") { if (val("0").length) { add(val("0"), d, w); var fr = f.querySelector("#rp-from"); if (fr && fr.value) out[0].s = +fr.value; } }
      else if (kind === "row") { var all = []; [].forEach.call(f.querySelectorAll("[data-b]"), function (s) { if (s.value) s.value.split(",").forEach(function (x) { if (all.indexOf(x) < 0) all.push(x); }); }); if (all.length) add(all, d, w); }
      else if (kind === "two") { if (val("m").length) add(val("m"), d, "m"); if (val("e").length) add(val("e"), d, "e", RM[1]); }
      else { var by = {}, keys = []; DAYS.forEach(function (x) { var v = val(x[0]).join(","); if (!v) return; if (!by[v]) { by[v] = ""; keys.push(v); } by[v] += x[0]; }); keys.forEach(function (k) { add(k.split(","), by[k].split("").sort().join(""), w); }); }
      return out;
    }
    function measure(q) {   // sets the amount; gives the number of reading days
      return api.sizes(api.book(q.bk[q.i])).then(function (sz) {
        q.u = U.value === "d" ? "c" : U.value; q.left = rest(q, sz, books);
        if (U.value === "d") {
          var end = new Date(DT.value + "T12:00"), d = new Date(), n = 0; d.setHours(12, 0, 0, 0); if (p && doneToday(p)) d.setDate(d.getDate() + 1);
          while (d <= end) { if (q.d.indexOf(String(d.getDay())) >= 0) n++; d.setDate(d.getDate() + 1); }
          q.n = n ? Math.ceil(q.left / n) : 0;
        } else q.n = U.value === "c" ? +N.value * CPM : +N.value;
        return q;
      });
    }
    function long(q) {   // minutes of one day: of chapters and texts the usual length, or that of the first day if it is more
      if (q.u === "c") return Promise.resolve(mins(q.n));
      return api.sizes(api.book(q.bk[q.i])).then(function (sz) { var s = q.bk[q.i], all = size(books, s, q.u); return mins(Math.max(portion(q, sz).len, all ? size(books, s, "c") / all * q.n : 0)); });
    }
    function split(a) {   // the choice of short parts is there from 30 minutes a day
      return Promise.all(a.map(function (q) { return q.n ? long(q) : 0; })).then(function (r) {
        var top = Math.max.apply(null, r), pn = [0, 0];
        a.forEach(function (q, i) {
          var g = kind === "two" && q.w === "e" ? 1 : 0, n; q.b = r[i] >= 30 && bit < r[i] ? bit : 0; q.ts = null; q.to = 0; if (!q.b) return;
          n = Math.max(2, Math.min(18, Math.round(r[i] / q.b))); pn[g] = Math.max(pn[g], n); q.rm = "";
          if (!MODE[g]) return;
          q.ts = suggest(n, q.w); if (MODE[g] === "o") { q.to = 1; q.ts = q.ts.map(function (t, k) { return OWN[g][k] || t; }).sort().filter(function (t, k, l) { return t !== l[k - 1]; }); }
          q.rm = q.ts[0];
        });
        return function () {
          BF.hidden = top < 30; B.innerHTML = '<option value="0">All at once</option>' + [5, 10, 15, 20, 30].filter(function (n) { return n <= top / 2 && (n === 30 || Math.round(top / n) <= 18); }).map(function (n) { return '<option value="' + n + '">' + (a.length === 1 && a[0].u === "c" ? Math.round(top / n) + " parts of about " : "In parts of about ") + n + " minutes</option>"; }).join("");
          B.value = String(bit); if (B.selectedIndex < 0) B.value = "0";
          PN = pn; reminders();
        };
      });
    }
    function problem(a) { return !a.length ? "Choose a book." : a.some(function (q) { return !q.d; }) ? "Choose at least one day." : U.value === "d" && !(DT.value > today()) ? "Choose a finish date." : ""; }
    function tell() {
      var a = make(), my = ++tok; say.classList.remove("rp-bad"); if (problem(a)) { say.textContent = ""; BF.hidden = true; PN = [0, 0]; reminders(); return; }
      Promise.all(a.map(measure)).then(function (r) { return split(r).then(function (show) { if (my === tok) show(); return r; }); }).then(function (r) {
        if (my !== tok) return;
        say.innerHTML = r.map(function (q) {
          var b = api.book(q.bk[q.i]), end = q.n && endDate(q.d, Math.ceil(q.left / q.n), !p || !doneToday(p));
          return (r.length > 1 ? "<strong>" + T(b.title) + (q.bk.length > 1 ? " and " + (q.bk.length - 1) + " more" : "") + "</strong>: " : "") + (!q.n ? "There is no reading day before that date." : U.value === "d" ? "About " + mins(q.n) + " minutes on each reading day." : end ? "Finishes around " + sayDate(end) + "." : "This would take more than 20 years.");
        }).join("<br>");
      }).catch(function () { if (my === tok) say.textContent = ""; });
    }
    f.addEventListener("change", function (e) {
      if (e.target.name === "kind") { kind = e.target.value; bookFields(); }
      if (e.target === B) bit = +B.value;
      var g = e.target.getAttribute("data-g"), i = e.target.getAttribute("data-i");
      if (g) { if (i) OWN[g][i] = e.target.value; else if (/^rp-tm/.test(e.target.id)) MODE[g] = e.target.value; else RM[g] = e.target.value; }
      if (e.target === U) amount();
      if (e.target.getAttribute("data-b") === "0") chapters();
      tell();
    });
    f.addEventListener("click", function (e) {
      if (e.target.id !== "rp-more") return; var R = f.querySelector("#rp-row"); R.insertAdjacentHTML("beforeend", pick("Then", String(R.children.length))); R.lastChild.querySelector("select").focus();
    });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var a = make(), bad = problem(a), btn = f.querySelector("[type=submit]"); function oops(m) { say.textContent = m; say.classList.add("rp-bad"); btn.disabled = false; }
      if (bad) return oops(bad); tok++; btn.disabled = true;
      Promise.all(a.map(measure)).then(function (r) {
        if (r.some(function (q) { return !q.n; })) return oops("There is no reading day before that date.");
        return split(r).then(function () { return Promise.all(r.map(function (q, i) {
          var x = p || { id: Date.now().toString(36) + i + Math.floor(Math.random() * 1296).toString(36) };
          if (p && (p.u !== q.u || p.n !== q.n)) { p.c = 0; delete p.tq; }
          for (var k in q) x[k] = q[k];
          if (!p) x.skip = Math.max(0, x.bk.reduce(function (n, s) { return n + size(books, s, x.u); }, 0) - x.left);   // chapters before "Start from" are not counted
          else if (unit !== x.u) x.skip = 0;
          return look(x, api).then(function () { return x; });
        })); }).then(function (xs) { xs.forEach(function (x) { keep(x); }); location.hash = "plans"; });
      }).catch(function () { oops("This could not be loaded right now. Please try again later."); });
    });
    amount(); if (p) reminders(); else bookFields(); tell();
  }
})();
