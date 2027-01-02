// SOCIAL POSTS (owner, 2 Jan 2027): admins get a notification when a post is out, and share its first picture or its video with the link.
// Buffer publishes the posts; this asks Buffer (secret BUFFER_API_KEY) which ones are out and keeps the newest in site_settings, key "social_posts"
// (only what is public on Instagram anyway). Admin > Social posts (admin-social.js) reads that list; /social-media/<id> passes on the picture or video.
const ORG = "6b33dfef6ae4408e180f006f", KEEP = 6, MIN = 60000;
const WANT = ["instagram", "facebook", "tiktok", "youtube"];      // one link for each post: the first of these that has it
// dueAt is the filter that works: startDate gave an empty list (2 Jan 2027)
const QUERY = (since) => `query { posts(first: 50, input: { organizationId: "${ORG}", filter: { status: [sent]${since ? `, dueAt: { start: "${since}" }` : ""} } }) { edges { node { id sentAt dueAt externalLink channelService assets { mimeType source thumbnail } } } } }`;

// the same post on several channels is one; a post waits up to half an hour for its Instagram link
export function pick(nodes, now) {
  const groups = [];
  nodes.filter((n) => n.sentAt && (n.assets || []).length && /^https:\/\/[a-z0-9.-]+\.amazonaws\.com\//.test(n.assets[0].source || "")).sort((a, b) => Date.parse(b.sentAt) - Date.parse(a.sentAt)).forEach((n) => {
    const t = Date.parse(n.dueAt || n.sentAt), g = groups.find((x) => x.src === n.assets[0].source || Math.abs(x.t - t) < 10 * MIN);
    if (g) g.all.push(n); else groups.push({ t, src: n.assets[0].source, all: [n] });
  });
  const out = [];
  groups.forEach((g) => {
    const l = g.all.filter((n) => /^https:\/\//.test(n.externalLink || "")).sort((a, b) => WANT.indexOf(a.channelService) - WANT.indexOf(b.channelService)), n = l[0];
    if (!n || (n.channelService !== WANT[0] && now - Date.parse(n.sentAt) < 30 * MIN)) return;
    const a = n.assets[0];
    out.push({ id: n.id, at: n.sentAt, on: n.channelService, link: n.externalLink, type: a.mimeType, src: a.source, thumb: a.thumbnail || "" });
  });
  return out.slice(0, KEEP);
}
// Buffer allows about 3,000 questions in 30 days: every 15 minutes from 18:00 to 22:00, otherwise once an hour (about 1,100)
export function timeToAsk(now) { const d = new Date(now + 180 * MIN), h = d.getUTCHours(); return (h >= 18 && h < 22) || d.getUTCMinutes() < 15; }

const row = async (d) => { const r = await d.get("site_settings?select=value&key=eq.social_posts"); try { return JSON.parse(r[0].value); } catch (e) { return null; } };
export async function social(env, now, d) {
  if (!env.BUFFER_API_KEY) return [];
  const old = await row(d); let v = old || { posts: [] };
  if (!old || old.err || timeToAsk(now)) {
    try {
      const ask = async (since) => {
        const r = await fetch("https://api.buffer.com", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + String(env.BUFFER_API_KEY).trim() }, body: JSON.stringify({ query: QUERY(since) }), signal: AbortSignal.timeout(15000) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.data || !j.data.posts) throw new Error(r.status === 401 || r.status === 403 ? "the key was refused" : r.status + " " + String(((j.errors || [])[0] || {}).message || "no answer").slice(0, 100));
        return j.data.posts.edges.map((e) => e.node);
      };
      const since = now - 21 * 1440 * MIN; let l = await ask(new Date(since).toISOString());
      if (!l.length) l = (await ask("")).filter((n) => Date.parse(n.dueAt || n.sentAt) > since);
      v = { posts: pick(l, now), got: l.length + " from Buffer, " + l.filter((n) => n.externalLink).length + " with a link" };
    } catch (e) { v = { posts: v.posts || [], err: String(e.message || e).slice(0, 120) }; }
    if (JSON.stringify(v) !== JSON.stringify(old)) await d.post("site_settings?on_conflict=key", [{ key: "social_posts", value: JSON.stringify(v) }], "resolution=merge-duplicates");
  }
  return v.posts.map((p) => ({ cat: "social", adminOnly: true, key: "social:" + p.id, at: Date.parse(p.at), until: 360 * MIN, url: "/admin.html#social",
    title: (/^video/.test(p.type) ? "The new video" : "The new post") + " is out on " + ({ instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", facebook: "Facebook" }[p.on] || p.on), body: "Open to share it on WhatsApp." }));
}
export async function socialState(env, d) { if (!env.BUFFER_API_KEY) return "no key"; const v = await row(d); return !v ? "waiting for the first run" : v.err ? "problem: " + v.err : "ok, " + v.posts.length + " posts" + (v.got ? " (" + v.got + ")" : ""); }

// the file goes through here, because the page may not read Buffer's storage itself; only files of the posts in the list
let seen = { t: 0, posts: [] };
export async function media(id, request, d) {
  if (Date.now() - seen.t > MIN || !seen.posts.some((p) => p.id === id)) seen = { t: Date.now(), posts: ((await row(d).catch(() => null)) || {}).posts || [] };
  const p = seen.posts.find((x) => x.id === id);
  if (!p || !/^https:\/\/[a-z0-9.-]+\.amazonaws\.com\//.test(p.src)) return new Response("Not found", { status: 404 });
  const range = request.headers.get("Range"), r = await fetch(p.src, { headers: range ? { Range: range } : {} });
  if (!r.ok) return new Response("Not found", { status: 404 });
  const h = new Headers({ "Content-Type": p.type, "Cache-Control": "private, max-age=86400", "Accept-Ranges": "bytes", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" });
  ["Content-Length", "Content-Range"].forEach((k) => { if (r.headers.get(k)) h.set(k, r.headers.get(k)); });
  return new Response(r.body, { status: r.status, headers: h });
}
