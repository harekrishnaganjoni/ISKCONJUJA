// ISKCON JUJA phone reminders: runs by itself every 15 minutes (see "triggers" in wrangler.jsonc).
// It reads what each member chose (reminder_prefs), which phones are switched on (reminder_devices), the events, the weekly
// programs, the Vaishnava calendar and the members' own dates, and sends each reminder once, at the right time: Nairobi time, or
// the member's own time and dates when they chose another place (prefs.cal, worked out on their device by place.js; never computed here).
// Every other request is simply passed on to the website's files, so the site works exactly as before.
import "./shim.js";
import "../plain.js";
import "../gcal.js";
import "../evdate.js";
import { sendPush, vapidHeader, b64uToBytes } from "./push.js";
import { social, socialState, media } from "./social.js";

const HOUR = 3600000;
const DEF = { fast_eve: true, fast_day: true, main_eve: true, main_day: true, fest_eve: false, fest_day: false, ev_eve: true, ev_hours: true, ev_hours_n: 3, own_eve: true, own_day: true, tm_eve: "18:00", tm_day: "06:00", art_notice: true, art_notice_days: 3, art_digest: true, social: true, read: true };
const ARTS = "articles?select=id,title,match_text&published=eq.true&members_only=eq.true&limit=200";
const MAX_DEVICE_SENDS = 27;      // free Cloudflare plan allows 50 outgoing calls per run; what is left over goes out in the next run (15 min later)
const SITE = "https://iskconjuja.co.ke";

const pad = (n) => (n < 10 ? "0" : "") + n;
const nairobiIso = (ms) => new Date(ms + 3 * HOUR).toISOString().slice(0, 10);
const addDaysIso = (s, n) => new Date(Date.parse(s + "T00:00:00Z") + n * 86400000).toISOString().slice(0, 10);
const atMs = (iso, hhmm, off = 3 * HOUR) => Date.parse(iso + "T" + hhmm + ":00Z") - off;       // a Nairobi clock time (or that of a member's place) as a real moment
const localIso = (ms, off) => new Date(ms + off).toISOString().slice(0, 10);
// how far a time zone is ahead of world time just now
const zones = {};
export function offsetOf(tz, ms) {
  const k = tz + Math.floor(ms / 900000); if (k in zones) return zones[k];
  let o = 3 * HOUR;
  try { const p = {}; new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(ms).forEach((x) => { p[x.type] = +x.value; }); o = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(ms / 60000) * 60000; } catch (e) {}
  return (zones[k] = o);
}
// a member's own calendar (see table() in place.js) as days of the same shape as gcal.js gives, from `iso` on; null when it is missing or has run out
export function ownDays(cal, iso, n) {
  if (!cal || !/^\d{4}-\d\d-\d\d$/.test(cal.from || "") || typeof cal.t !== "string" || !Array.isArray(cal.d)) return null;
  const i0 = Math.round((Date.parse(iso + "T00:00:00Z") - Date.parse(cal.from + "T00:00:00Z")) / 86400000);
  if (i0 < 0 || (i0 + n) * 3 > cal.t.length) return null;
  const at = {}; cal.d.forEach((x) => { at[x[0]] = x; });
  const day = (i) => i < 0 ? {} : { masa: cal.t.charCodeAt(i * 3) - 97, tithi: +cal.t.slice(i * 3 + 1, i * 3 + 3) };
  return Array.from({ length: n }, (_, k) => {
    const i = i0 + k, x = at[i] || [i, 0, "", 0, []];
    return { date: parseIso(addDaysIso(iso, k)), ...day(i), before: day(i - 1), fast: x[1], ekadasi: x[2], parana: x[3] ? { from: x[3][0], to: x[3][1] } : null, events: x[4] || [] };
  });
}
const parseIso = (s) => { const p = s.split("-"); return { y: +p[0], m: +p[1], d: +p[2] }; };
const isoOf = (d) => d.y + "-" + pad(d.m) + "-" + pad(d.d);
const plain = (t) => window.PLAIN(t), say = (t) => window.CAL_SAY(t);      // say: calendar names as they are pronounced
const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const weekdayOf = (iso) => WD[new Date(iso + "T00:00:00Z").getUTCDay()];
const hhmm = (t) => String(t || "").slice(0, 5);

// ---------- database (Supabase REST, with the service key that only this worker holds) ----------
function db(env) {
  const base = env.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/";
  // New "secret" keys (sb_secret_...) go in the apikey header only; the older service_role key is a JWT and also goes in Authorization.
  const H = { apikey: env.SUPABASE_SERVICE_KEY, "Content-Type": "application/json" };
  if (String(env.SUPABASE_SERVICE_KEY).startsWith("eyJ")) H.Authorization = "Bearer " + env.SUPABASE_SERVICE_KEY;
  return {
    async get(path) { const r = await fetch(base + path, { headers: H }); if (!r.ok) throw new Error(path.split("?")[0] + " " + r.status); return r.json(); },
    async post(path, body, prefer) { return fetch(base + path, { method: "POST", headers: Object.assign({}, H, prefer ? { Prefer: prefer } : {}), body: JSON.stringify(body) }); },
    async del(path) { return fetch(base + path, { method: "DELETE", headers: H }); }
  };
}

// ---------- what could be sent, from every source ----------
// A candidate: { cat, key, at, until (or on + tm: the date, and which of the member's two times), title, body, url, only?: userId, startMs? }
async function gather(env, now, d, plans, members = []) {
  const G = window.ISKCON_GCAL, EVD = window.EVD, out = [];
  const today = nairobiIso(now), tomorrow = addDaysIso(today, 1);

  // special events (repeats are moved to their next date by the same code the website uses)
  const evs = await d.get("events?select=*&published=eq.true&limit=500");
  const res = await EVD.resolve(evs, today);
  for (const e of res) {
    if (e._past || !e.start_date || e.start_date < today) continue;
    const startMs = e.start_time ? atMs(e.start_date, hhmm(e.start_time)) : null;
    const when = e.start_time ? " at " + hhmm(e.start_time) : "";
    out.push({ cat: "ev_eve", key: "ev:" + e.id + ":" + e.start_date + ":eve", on: addDaysIso(e.start_date, -1), tm: "tm_eve", title: plain(e.title), body: "Tomorrow" + when + ". Hare Krishna, we hope to see you!", url: "/juja.html" });
    if (startMs) out.push({ cat: "ev_hours", key: "ev:" + e.id + ":" + e.start_date + ":h", startMs, title: plain(e.title), bodyFor: (n) => "Starts in " + n + (n > 1 ? " hours" : " hour") + " (" + hhmm(e.start_time) + "). Hare Krishna!", url: "/juja.html" });
  }

  // weekly programs (Tuesday, Friday, ...)
  const progs = await d.get("programs?select=*&published=eq.true&limit=100");
  for (const p of progs) {
    for (let i = 0; i <= 2; i++) {
      const date = addDaysIso(today, i), wd = new Date(date + "T00:00:00Z").getUTCDay();
      if (wd !== p.weekday) continue;
      const name = "Juja " + plain(p.title) + (/program/i.test(p.title) ? "" : " program"), start = hhmm(p.start_time);
      out.push({ cat: "ev_eve", key: "pr:" + p.id + ":" + date + ":eve", on: addDaysIso(date, -1), tm: "tm_eve", title: name, body: "Tomorrow at " + start + (p.place ? ", " + plain(p.place) : "") + ". Music, a talk and a free vegetarian feast.", url: "/juja.html" });
      out.push({ cat: "ev_hours", key: "pr:" + p.id + ":" + date + ":h", startMs: atMs(date, start), title: name, bodyFor: (n) => "Starts in " + n + (n > 1 ? " hours" : " hour") + " (" + start + ")" + (p.place ? ", " + plain(p.place) : "") + ".", url: "/juja.html" });
    }
  }

  // Vaishnava calendar: fasts (with the time to break the fast) and festivals / acharya days
  const days = await G.range(parseIso(today), 18);
  const arts = await d.get(ARTS).catch(() => []);
  const artsFor = (names) => arts.filter((a) => a.match_text && a.match_text.split(",").some((w) => { w = norm(w).trim(); return w && names.some((n) => norm(n).includes(w) || norm(say(n)).includes(w)); }));
  // the messages of one day; `to` adds { shared } (the Nairobi calendar) or { only } (one member's own calendar)
  const dayMsgs = (days, v, i, to) => {
    const date = isoOf(v.date), wd = weekdayOf(date);
    const dayArts = artsFor((v.events || []).concat(v.ekadasi ? [v.ekadasi] : [])), art = dayArts[0];
    // admins are told a few days before an article is posted, so they can change or add to it (it posts by itself on its calendar day, every year)
    if (to.shared && i >= 1) dayArts.forEach((x) => out.push({ cat: "art_notice", adminOnly: true, day: date, key: "art:" + x.id + ":" + date, title: "Article coming up: " + plain(x.title), url: "/admin.html" }));
    if (to.shared && v.fast) {
      // every ekadashi morning, admins get the list of events until the next ekadashi, with the ones that still have no article
      let j = days.findIndex((x, k) => k > i && x.fast); if (j < 0) j = days.length;
      const items = [];
      days.slice(i, j).forEach((x) => (x.events || []).filter((t) => t && !/^(Fasting|Break fast)/.test(t)).forEach((t) => items.push({ date: isoOf(x.date), name: t, has: artsFor([t]).length > 0 })));
      if (items.length) {
        const missing = items.filter((x) => !x.has), nextE = j < days.length ? isoOf(days[j].date) : null;
        const list = (missing.length ? missing : items).slice(0, 6).map((x) => x.date.slice(8) + "/" + x.date.slice(5, 7) + " " + say(x.name)).join("; ");
        out.push({ cat: "art_digest", adminOnly: true, key: "digest:" + date, at: atMs(date, "08:00"), until: HOUR * 5, url: "/admin.html",
          title: "Ekadashi: posts for the events until " + (nextE ? "the next ekadashi (" + nextE + ")" : "the next two weeks"),
          body: missing.length ? missing.length + " of " + items.length + " have no article yet: " + list + (missing.length > 6 ? "; and more" : "") + ". Open Admin, Content, Articles." : "All " + items.length + " events have an article. Hare Krishna!" });
      }
    }
    // each day gives up to three messages, the day before ("eve") and on the day; the hour is each member's own choice
    const two = (cat, id, name, body, url) => {
      out.push({ cat: cat + "_eve", key: id + ":" + date + ":eve", on: addDaysIso(date, -1), tm: "tm_eve", title: "Tomorrow: " + name, body, url, ...to });
      out.push({ cat: cat + "_day", key: id + ":" + date + ":day", on: date, tm: "tm_day", title: "Today: " + name, body, url, ...to });
    };
    const fasting = v.fast && v.ekadasi;
    if (fasting) {
      const nx = days[i + 1], par = nx && nx.parana;
      const brk = par ? " Break the fast " + G.hm(par.from) + (par.to >= 0 ? " to " + G.hm(par.to) : " onwards") + " on " + weekdayOf(isoOf(nx.date)) + "." : "";
      two("fast", "fast", say(v.ekadasi), "A fast on " + wd + "." + brk, "/calendar.html");
    }
    const fests = (v.events || []).filter((t) => t && !/^(Fasting|Break fast|\(|Last day of)/.test(t));
    const list = (a) => say(a.map((t) => t.replace(/ -- (\w+)/g, (m, x) => " (" + x.toLowerCase() + ")").replace(/\s*\[.*?\]/g, "")).join(", "));
    const read = art ? "Read the " + (dayArts.length > 1 ? "articles: " : "article: ") + dayArts.map((x) => plain(x.title)).join("; ") : "";
    const main = fests.filter(G.isMain), other = fests.filter((t) => !G.isMain(t));
    [["main", main], ["fest", other]].forEach(([cat, a]) => {
      if (!a.length) return;
      const own = cat === "main" || !main.length ? read : "";
      two(cat, cat, list(a), [wd + "." + (v.fast && !fasting && (cat === "main" || !main.length) ? " " + ((v.events || []).join("|").match(/\((Fast till (?:noon|sunset|dusk|moonrise|midnight))/) || [0, "A fasting day"])[1] + "." : ""), "Hare Krishna!"].join(" "), "/calendar.html");
      if (own) { const t = out[out.length - 1]; t.body = own; t.url = "/dashboard.html?article=" + art.id; }
    });
  };
  days.forEach((v, i) => dayMsgs(days, v, i, { shared: true }));
  const own = {};      // members elsewhere: user -> { off, today, days }
  for (const m of members) {
    if (m.off == null) continue;
    const day = localIso(now, m.off), l = ownDays(m.prefs && m.prefs.cal, day, 3);
    own[m.user_id] = { today: day, days: l }; m.own = !!l;
    if (l) l.slice(0, 2).forEach((v, i) => dayMsgs(l, v, i, { only: m.user_id }));
  }

  // members' own dates (birthday, initiation, anniversary): the next date by the Vaishnava calendar
  const ms = await d.get("member_milestones?select=id,user_id,kind,title,event_date&remind=eq.true&limit=5000");
  const cache = {}, born = {};
  for (const m of ms) {
    try {
      const k = m.event_date;
      const o = own[m.user_id]; let nd;
      if (o && o.days) {      // the same rule as birthdaysIn in gcal.js, for today and tomorrow at the member's place
        if (!born[k]) born[k] = G.vaishnavaDate(parseIso(k));
        const b = await born[k], D = o.days, hit = [0, 1].find((i) => (D[i].masa === b.masa && D[i].tithi === b.tithi && !(D[i].before.tithi === b.tithi && D[i].before.masa === b.masa)) || (D[i].tithi === (b.tithi + 29) % 30 && D[i + 1].tithi === (b.tithi + 1) % 30 && (D[i].masa === b.masa || D[i + 1].masa === b.masa)));
        if (hit == null) continue;
        nd = isoOf(D[hit].date);
      } else {
        if (!cache[k]) cache[k] = G.vaishnavaDate(parseIso(k)).then((b) => G.birthdaysFrom(b, parseIso(today), 1));
        const next = (await cache[k])[0]; if (!next) continue;
        nd = isoOf(next.date);
      }
      const w = G.words(m.kind, m.title), today0 = o && o.days ? o.today : today, tomorrow0 = addDaysIso(today0, 1);
      if (nd === tomorrow0) out.push({ cat: "own_eve", only: m.user_id, key: "own:" + m.id + ":" + nd + ":eve", on: today0, tm: "tm_eve", title: "Tomorrow is " + plain(w.ann), body: "By the Vaishnava calendar. Hare Krishna!", url: "/profile.html#pf-dates" });
      if (nd === today0) out.push({ cat: "own_day", only: m.user_id, key: "own:" + m.id + ":" + nd + ":day", on: today0, tm: "tm_day", title: plain(w.today) + "!", body: "Hare Krishna! Wishing you a blessed day.", url: "/profile.html#pf-dates" });
    } catch (e) { /* one bad date must not stop the rest */ }
  }
  // reading plans (plans.js): each member sets the time in the plan; nothing is sent once the day's portion is read
  const offs = {}; members.forEach((m) => { if (m.off != null) offs[m.user_id] = m.off; });
  for (const row of plans || []) {
   const off = offs[row.user_id], today = localIso(now, off == null ? 3 * HOUR : off), wdNow = String(new Date(today + "T00:00:00Z").getUTCDay());
   for (const p of Array.isArray(row.plans) ? row.plans : []) {
    if (!p || p.x || p.f || p.last === today || String(p.d || "").indexOf(wdNow) < 0) continue;
    if (Array.isArray(p.ts) && p.ts.length && p.b) {      // short parts, each at its own time; a part that was missed is read with the next (the same rule as upto() in plans.js)
      const t = p.tq && p.tq.d === today ? p.tq : null, anew = !t && p.pt && p.pt[0] !== 1, k = t ? t.k : 0, n = p.pt ? (anew ? p.ts.length : p.pt[1]) : 1, L = p.ts.length;
      const left = anew && p.u === "c" ? p.n / 1000 : p.dm || p.mn || 0;
      p.ts.forEach((tm, i) => {
        const to = i === L - 1 ? n : Math.min(i + 1, n), j = to - k; if (j < 1 || !/^\d\d:\d\d$/.test(tm)) return;
        const at = atMs(today, tm, off), next = i < L - 1 ? atMs(today, p.ts[i + 1], off) : Infinity, mn = Math.max(1, Math.round(left * j / (n - k)));
        const which = n < 2 ? "" : j > 1 ? "Parts " + (k + 1) + (j === 2 ? " and " : " to ") + to + " of " + n : "Part " + to + " of " + n;
        out.push({ cat: "read", only: row.user_id, key: "read:" + p.id + ":" + today + ":" + i, tag: "read:" + p.id, at, until: Math.min(HOUR * 1.5, next - at), title: plain(p.ttl || "Today's reading"), body: plain([which, p.nx, left ? "about " + mn + " min" : ""].filter(Boolean).join(", ")) + (p.q ? "\n" + plain(p.q) : ""), url: "/books.html#plan/" + p.id });
      });
      continue;
    }
    if (!/^\d\d:\d\d$/.test(p.rm || "")) continue;
    const about = plain([p.nx, p.mn ? "about " + p.mn + " min" : ""].filter(Boolean).join(", "));
    out.push({ cat: "read", only: row.user_id, key: "read:" + p.id + ":" + today, at: atMs(today, p.rm, off), until: HOUR * 1.5, title: plain(p.ttl || "Today's reading"), body: about + (p.q ? "\n" + plain(p.q) : ""), url: "/books.html#plan/" + p.id });
   }
  }
  return out;
}

// ---------- who gets what, right now ----------
export function plan(cands, members, now) {
  const rows = [];
  for (const m of members) {
    const p = Object.assign({}, DEF, m.prefs || {});
    for (const c of cands) {
      if (c.only && c.only !== m.user_id) continue;
      if (c.adminOnly && !m.isAdmin) continue;
      if (c.shared && m.own) continue;      // this member has the dates of their own place
      if (!p[c.cat]) continue;
      if (p.juja === false && /^ev_/.test(c.cat)) continue;      // "Show ISKCON Juja" is off
      let at = c.tm ? atMs(c.on, /^\d\d:\d\d$/.test(p[c.tm]) ? p[c.tm] : DEF[c.tm], m.off) : c.at, until = c.tm ? HOUR * 4 : c.until, key = c.key, body = c.body;
      if (c.cat === "art_notice") {
        const n = Math.min(14, Math.max(1, +p.art_notice_days || 3));
        at = atMs(addDaysIso(c.day, -n), "08:00"); until = HOUR * 4; key = c.key + ":" + n;
        body = "Posts on " + weekdayOf(c.day) + " " + c.day + ". Open Admin, Content, Articles to change or add before then.";
      }
      if (c.cat === "ev_hours") {
        const n = Math.min(5, Math.max(1, +p.ev_hours_n || 3));
        at = c.startMs - n * HOUR; until = Math.max(0, Math.min(2 * HOUR, c.startMs - at - 5 * 60000)); key = c.key + n; body = c.bodyFor(n);
      }
      if (/^ev_/.test(c.cat) && m.off != null && m.off !== 3 * HOUR) body = body.replace(/^Tomorrow/, () => weekdayOf(addDaysIso(c.on, 1))) + " (Kenya time)";      // the day can differ from the member's own
      if (now < at || now >= at + until || (c.startMs && now >= c.startMs)) continue;
      rows.push({ user_id: m.user_id, reminder_key: key, devices: m.devices, payload: { title: c.title, body, url: c.url, tag: c.tag || key, ttl: Math.max(900, c.startMs ? (c.startMs - now) / 1000 : c.adminOnly ? 86400 : /_eve$/.test(c.cat) ? 21600 : c.cat === "read" ? 10800 : 43200) } });
    }
  }
  return rows;
}

async function run(env, now) {
  const d = db(env);
  env.__assets = env.ASSETS;
  globalThis.__calendarFetch = (path) => env.ASSETS ? env.ASSETS.fetch(new Request(SITE + "/" + path)) : fetch(SITE + "/" + path);

  const posts = await social(env, now, d).catch(() => []);      // social posts that are out, for admins
  const sets = await d.get("site_settings?select=key,value&key=in.(vapid_public)");
  const pub = (sets.find((s) => s.key === "vapid_public") || {}).value;
  if (!pub || !env.VAPID_PRIVATE) { await heartbeat(d, now, "waiting for keys"); return { skipped: "no keys" }; }

  const devs = await d.get("reminder_devices?select=id,user_id,endpoint,p256dh,auth&limit=5000");
  if (!devs.length) { await heartbeat(d, now, "ok, no phones switched on yet"); return { sent: 0 }; }
  const prefs = await d.get("reminder_prefs?select=user_id,prefs&limit=5000");
  const byUser = {};
  devs.forEach((x) => { (byUser[x.user_id] = byUser[x.user_id] || { user_id: x.user_id, devices: [], prefs: null }).devices.push(x); });
  prefs.forEach((x) => { if (byUser[x.user_id]) byUser[x.user_id].prefs = x.prefs; });
  const admins = new Set((await d.get("profiles?select=id&role=in.(admin,super_admin)&limit=200")).map((x) => x.id));
  const members = Object.values(byUser); members.forEach((m) => { m.isAdmin = admins.has(m.user_id); const tz = m.prefs && m.prefs.cal && m.prefs.cal.tz; if (tz) m.off = offsetOf(tz, now); });

  const ids = members.map((m) => m.user_id);
  const plans = await d.get("reading_plans?select=user_id,plans&limit=5000" + (ids.length <= 100 ? "&user_id=in.(" + ids.join(",") + ")" : "")).catch(() => []);
  const cands = (await gather(env, now, d, plans, members)).concat(posts);
  const due = plan(cands, members, now);
  const since = new Date(now - 4 * 86400000).toISOString();
  const logged = new Set((await d.get("reminder_log?select=user_id,reminder_key&sent_at=gte." + since + "&limit=20000")).map((x) => x.user_id + "|" + x.reminder_key));
  let todo = due.filter((r) => !logged.has(r.user_id + "|" + r.reminder_key));

  // keep within this run's allowance of outgoing calls
  let budget = MAX_DEVICE_SENDS; const batch = [];
  for (const r of todo) { if (budget < r.devices.length) break; budget -= r.devices.length; batch.push(r); }
  let sent = 0, gone = [], lost = [], codes = [];
  if (batch.length) {
    // claim first (a reminder already claimed is never sent twice), then send only what was newly claimed
    const claim = await d.post("reminder_log?on_conflict=user_id,reminder_key", batch.map((r) => ({ user_id: r.user_id, reminder_key: r.reminder_key })), "resolution=ignore-duplicates,return=representation");
    const got = claim.ok ? new Set((await claim.json()).map((x) => x.user_id + "|" + x.reminder_key)) : new Set();
    const vapid = vapidOf(env, pub);
    for (const r of batch) {
      if (!got.has(r.user_id + "|" + r.reminder_key)) continue;
      let ok = 0, later = 0;
      for (const dv of r.devices) {
        let st = 0; try { st = await sendPush(dv, r.payload, vapid); } catch (e) { st = String(e.message || e).slice(0, 60); }
        if (st >= 200 && st < 300) { sent++; ok++; } else { codes.push(st); if (st === 404 || st === 410 || st === 400 || st === 403) gone.push(dv.id); else later++; }
      }
      if (!ok && later) lost.push(r);      // not accepted by the push service: free it again, so that the next run tries once more while it is still its time
    }
    if (lost.length) await d.del("reminder_log?or=(" + lost.map((r) => "and(user_id.eq." + r.user_id + ",reminder_key.eq." + encodeURIComponent('"' + r.reminder_key + '"') + ")").join(",") + ")");
    await d.post("site_settings?on_conflict=key", [{ key: "reminder_last_send", value: new Date(now).toISOString() + " | accepted " + sent + (codes.length ? ", refused " + codes.length + " (" + [...new Set(codes)].join(", ") + ")" : "") }], "resolution=merge-duplicates");
    if (gone.length) await d.del("reminder_devices?id=in.(" + [...new Set(gone)].join(",") + ")");
  }
  if (nairobiIso(now) && new Date(now + 3 * HOUR).getUTCHours() === 3 && new Date(now).getUTCMinutes() < 15) await d.post("rpc/reminder_log_clean", {});
  await heartbeat(d, now, "ok, sent " + sent + (todo.length > batch.length ? ", " + (todo.length - batch.length) + " waiting for the next run" : ""));
  return { sent, due: due.length, waiting: todo.length - batch.length, removed: gone.length };
}

const vapidOf = (env, pub) => ({ publicKey: pub, privateD: String(env.VAPID_PRIVATE).trim(), subject: "mailto:" + (env.VAPID_CONTACT || "info@iskconjuja.co.ke") });
// do the public key (site_settings) and the secret one (Cloudflare) belong together? Signs something and checks it
async function pairOk(env, pub) {
  try {
    const [, h, c, g] = /t=([^.]+)\.([^.]+)\.([^,]+),/.exec(await vapidHeader("https://example.com/", pub, vapidOf(env, pub).privateD, "mailto:x@example.com"));
    const k = await crypto.subtle.importKey("raw", b64uToBytes(pub), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    return await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, k, b64uToBytes(g), new TextEncoder().encode(h + "." + c)) ? "ok" : "the two keys do not belong together";
  } catch (e) { return "the secret key cannot be used: " + String(e.message || e).slice(0, 80); }
}
// POST /reminders-test, signed in: a test notification to the member's own phones only; answers what the push service said for each
async function test(request, env) {
  const a = request.headers.get("Authorization") || ""; if (request.method !== "POST" || !/^Bearer \S+$/.test(a)) return new Response("Not found", { status: 404 });
  const u = await fetch(env.SUPABASE_URL.replace(/\/$/, "") + "/auth/v1/user", { headers: { apikey: env.SUPABASE_SERVICE_KEY, Authorization: a } }), me = u.ok ? await u.json() : null;
  if (!me || !/^[\w-]+$/.test(me.id || "")) return new Response("Sign in first", { status: 401 });
  const d = db(env), devs = await d.get("reminder_devices?select=id,label,endpoint,p256dh,auth&limit=8&user_id=eq." + me.id), pub = (await d.get("site_settings?select=value&key=eq.vapid_public"))[0].value, out = [];
  for (const dv of devs) { let st; try { st = await sendPush(dv, { title: "ISKCON Juja", body: "Notifications work on this phone. Hare Krishna!", url: "/profile.html#pf-remind", tag: "test" }, vapidOf(env, pub)); } catch (e) { st = String(e.message || e).slice(0, 80); } out.push({ phone: dv.label, answer: st }); }
  const log = await d.get("reminder_log?select=reminder_key,sent_at&order=sent_at.desc&limit=40&user_id=eq." + me.id).catch((e) => String(e.message || e));
  return Response.json({ phones: out, log }, { headers: { "Cache-Control": "no-store" } });
}

async function heartbeat(d, now, text) {
  try { await d.post("site_settings?on_conflict=key", [{ key: "reminder_last_run", value: new Date(now).toISOString() + " | " + text }], "resolution=merge-duplicates"); } catch (e) {}
}

// iskconjuja.co.ke/reminders-status: says only which part of the set-up is missing (yes or no), never a key or anything about members
let seen = null;
async function status(env) {
  if (!seen || Date.now() - seen.t > 60000) {
    const o = { vapid_private: !!env.VAPID_PRIVATE, service_key: !!env.SUPABASE_SERVICE_KEY, database: "not tried", keys: "", last_run: "", last_send: "", admins: "", articles: "", buffer: "" };
    if (o.service_key) {
      try {
        const d = db(env), r = await d.get("site_settings?select=key,value&key=in.(reminder_last_run,reminder_last_send,vapid_public)"), v = (k) => (r.find((x) => x.key === k) || {}).value || ""; o.last_run = v("reminder_last_run"); o.last_send = v("reminder_last_send");
        o.keys = !o.vapid_private ? "" : v("vapid_public") ? await pairOk(env, v("vapid_public")) : "no public key"; o.database = "ok"; o.buffer = await socialState(env, d);
        o.articles = await d.get(ARTS).then((a) => "ok, " + a.length, (e) => "problem: " + String(e.message || e).slice(0, 60));
        const ad = new Set((await d.get("profiles?select=id&role=in.(admin,super_admin)&limit=200")).map((x) => x.id)); o.admins = (await d.get("reminder_devices?select=user_id&limit=5000")).some((x) => ad.has(x.user_id)) ? "ok" : "no admin has a phone switched on";
        await d.get("reminder_devices?select=id&limit=1"); await d.get("reading_plans?select=user_id&limit=1");
      } catch (e) { o.database = String(e.message || e).slice(0, 80); }
    }
    seen = { t: Date.now(), o };
  }
  return new Response(JSON.stringify(seen.o), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}

// The Android app (iskcon-juja-project/android) may open the portal without the address bar and show its notifications: the fingerprint of the key that signs it.
const ANDROID = [{ relation: ["delegate_permission/common.handle_all_urls", "delegate_permission/common.use_as_origin"], target: { namespace: "android_app", package_name: "ke.co.iskconjuja.portal",
  sha256_cert_fingerprints: ["6C:45:FC:A6:48:15:FF:0F:9A:36:7C:8A:CB:71:07:80:0B:92:B6:7E:46:BE:2C:9C:FE:60:CA:8C:72:9D:50:95"] } }];
// The newest Android app has its number in its address, /android/iskcon-juja-1.4.apk; an older number leads to the newest, so nobody gets an old file. tools/stamp_versions.py checks the number.
const APP = '1.4';
export default {
  async scheduled(event, env, ctx) { ctx.waitUntil(run(env, Date.now()).catch(async (e) => { try { await heartbeat(db(env), Date.now(), "problem: " + String(e.message || e).slice(0, 150)); } catch (x) {} })); },
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === "/reminders-status") return status(env);
    if (path === "/.well-known/assetlinks.json") return Response.json(ANDROID);
    if (path === "/reminders-test") return test(request, env).catch((e) => new Response("Not sent", { status: 500 }));
    const pic = /^\/social-media\/([a-f\d]{24})$/.exec(path);
    if (pic) return media(pic[1], request, db(env)).catch(() => new Response("Not found", { status: 404 }));
    const apk = /^\/android\/iskcon-juja-([\d.]+)\.apk$/.exec(path);
    if (apk && apk[1] !== APP) return new Response(null, { status: 302, headers: { Location: "/android/iskcon-juja-" + APP + ".apk", "Cache-Control": "no-store" } });
    if (apk) return env.ASSETS.fetch(new Request(new URL("/android/iskcon-juja.apk", request.url), request));
    return env.ASSETS.fetch(request);
  }
};
export { run, gather };
