"""Posts the website's quotes of the last days as one scrolling post to Instagram and TikTok through Buffer.
Run by .github/workflows/quote-posts.yml. The Buffer key is the GitHub secret BUFFER_API_KEY; it is never written anywhere.
Usage: post_quote.py look | draft | post
Monday: Monday's quote first, then Friday, Saturday and Sunday. Thursday: Thursday's first, then Tuesday and Wednesday.
  look  = only draws the pictures and writes the caption (nothing goes to Buffer)
  draft = also saves both posts in Buffer as drafts (nothing is published)
  post  = schedules both for today at POST_TIME, Nairobi time"""
import base64, datetime as dt, itertools, json, os, re, subprocess, sys, unicodedata, urllib.request, urllib.error
from PIL import Image

POST_TIME = "19:00"
CHANNELS = ("instagram", "tiktok")
DAYS = {0: (0, -3, -2, -1), 3: (0, -2, -1)}      # weekday (0 = Monday) -> which days' quotes, counted from today; other days (a run by hand): today and the two before
PHOTO_FIRST = (3,)      # on these weekdays a photo leads and the cream picture closes the post; on the others the cream one leads
QUESTIONS = ["What do you think? Tell us below 👇", "Do you agree? Tell us why 👇", "Where do you see this in your own life? 👇", "What would you ask about this? 👇"]
INVITE = "Drop in anytime for real talk, food & snacks. Near Juja Square, message us first 🌿"
TAGS = "#Juja #Kenya #Youth #StudentLife #QuoteOfTheDay"
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.environ.get("OUT_DIR", "/tmp/quote-post")
EAT = dt.timezone(dt.timedelta(hours=3))


def plain(t):
    """Same spelling rules as plain.js: Krishna, Prabhupada, no marks above or below letters."""
    if not re.search(r"[^\x00-\x7f]|Krsna", t): return t
    for a, b in (("Śr", "Sr"), ("śr", "sr"), ("Caitanya", "Chaitanya"), ("caitanya", "chaitanya"), ("Ācārya", "Acharya"), ("ācārya", "acharya"), ("Acarya", "Acharya"), ("acarya", "acharya"),
                 ("Kṛṣṇ", "Krishn"), ("kṛṣṇ", "krishn"), ("Krsna", "Krishna"), ("krsna", "krishna"), ("ṣ", "sh"), ("Ṣ", "Sh"), ("ś", "sh"), ("Ś", "Sh"), ("ṛ", "ri"), ("Ṛ", "Ri"), ("ṝ", "ri")):
        t = t.replace(a, b)
    return unicodedata.normalize("NFC", "".join(c for c in unicodedata.normalize("NFD", t) if not "\u0300" <= c <= "\u036f"))


def tidy_quote(t):
    return re.sub(r"\s+=\s+", ": ", plain(t).strip())      # the transcripts were imported with "=" where a colon was meant


def tidy_source(s):
    s = plain(s).strip()
    for a, b in ((r"^Bg\. ", "Bhagavad-gita "), (r"^SB ", "Srimad-Bhagavatam "), (r"^CC ", "Chaitanya-charitamrita ")): s = re.sub(a, b, s)
    s = re.sub(r", (Purport|Translation)$", lambda m: ", " + m[1].lower(), s)
    return s.replace("Lecture on Lectures and Addresses", "Lecture").replace("Lecture on Conversation", "Conversation").replace("Lecture on Walk", "Conversation on a walk")


def match_photos(texts, today):
    """For each quote the photo whose words fit it best (photos/photos.json); no photo twice in one post.
    The photos take turns: each post prefers one half of them, the next post the other half, so only a really good match brings one back at once."""
    tags = {k: v for k, v in json.load(open(os.path.join(HERE, "photos", "photos.json"), encoding="utf-8")).items() if k != "_"}
    names = sorted(tags); half = len(names) // 2
    turn = (today.isocalendar()[1] + (half if today.weekday() in PHOTO_FIRST else 0)) % len(names); names = names[turn:] + names[:turn]
    count = lambda words, t: len({w for w in words if re.search(rf"\b{w}" + ("" if len(w) > 4 else r"(s|n|ed|ing)?\b"), t, re.I)})
    score = {(n, i): 3 * count(tags[n]["strong"], t) + count(tags[n]["weak"], t) - (0 if n in names[:max(half, len(texts))] else 4) for n in names for i, t in enumerate(texts)}
    return max(itertools.permutations(names, len(texts)), key=lambda p: sum(score[n, i] for i, n in enumerate(p)))


def call(url, body, headers):
    data = body if isinstance(body, bytes) else json.dumps(body).encode()
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json", "User-Agent": "quote-posts", **headers})
    try:
        with urllib.request.urlopen(req, timeout=60) as r: return json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"{url.split('?')[0]} answered {e.code}: {e.read().decode(errors='replace')[:400]}")


def quote_of(day):
    if os.environ.get("QUOTES_JSON"): return json.loads(os.environ["QUOTES_JSON"])[str(day)]      # for tests
    cfg = open(os.path.join(ROOT, "supabase-config.js"), encoding="utf-8").read()
    url, key = (re.search(rf'window\.{n}\s*=\s*"([^"]+)"', cfg)[1] for n in ("SUPABASE_URL", "SUPABASE_ANON_KEY"))
    rows = call(url + "/rest/v1/rpc/get_daily_quote", {"p_date": str(day)}, {"apikey": key})
    if not rows: sys.exit("The website has no quote for today, so nothing was posted.")
    return rows[0]


def gql(query, variables=None):
    r = call(os.environ.get("BUFFER_API", "https://api.buffer.com"), {"query": query, "variables": variables or {}}, {"Authorization": "Bearer " + os.environ["BUFFER_API_KEY"]})
    if r.get("errors"): sys.exit("Buffer: " + "; ".join(e.get("message", "?") for e in r["errors"]))
    return r["data"]


def main(mode):
    os.makedirs(OUT, exist_ok=True)
    today = dt.date.fromisoformat(os.environ["TODAY"]) if os.environ.get("TODAY") else dt.datetime.now(EAT).date()      # TODAY is for tests
    quotes = []
    for n in DAYS.get(today.weekday(), (0, -2, -1)):
        q = quote_of(today + dt.timedelta(days=n)); one = (tidy_quote(q["quote_text"]), tidy_source(q["source"]))
        if one not in quotes: quotes.append(one)
    text, source = quotes[0]
    more = [f"Swipe for {len(quotes) - 1} more \u27a1\ufe0f"] if len(quotes) > 1 else []
    caption = "\n\n".join([f"\u201c{text}\u201d", source, *more, QUESTIONS[(today.toordinal() // 3) % len(QUESTIONS)], INVITE, TAGS])
    names = ["quote"] + [f"quote-{i}" for i in range(2, len(quotes) + 1)]
    cream = len(quotes) - 1 if today.weekday() in PHOTO_FIRST else 0
    photos = list(match_photos([t for i, (t, _) in enumerate(quotes) if i != cream], today)); photos.insert(cream, ""); print("Photos:", *[f or "cream" for f in photos])
    jq = os.path.join(OUT, "q.json")
    json.dump([{"name": n, "quote_text": t, "source": s, "photo": f, "note": "Swipe for more" if n == "quote" and more else ""} for n, (t, s), f in zip(names, quotes, photos)], open(jq, "w"))
    subprocess.run([sys.executable, os.path.join(HERE, "make_picture.py"), jq, OUT, HERE], check=True)
    jpgs = [os.path.join(OUT, n + ".jpg") for n in names]
    for f in jpgs: Image.open(f[:-3] + "png").convert("RGB").save(f, quality=93, subsampling=0)
    open(os.path.join(OUT, "caption.txt"), "w", encoding="utf-8").write(caption); print(caption)
    if mode == "look": return
    if not os.environ.get("BUFFER_API_KEY"): sys.exit("The secret BUFFER_API_KEY is missing in GitHub.")

    due = dt.datetime.combine(today, dt.time.fromisoformat(POST_TIME), EAT)
    soon = dt.datetime.now(EAT) + dt.timedelta(minutes=5)
    due = max(due, soon).astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")
    org = chans = None
    for o in gql("query{account{organizations{id name}}}")["account"]["organizations"]:
        found = {c["service"].lower(): c["id"] for c in gql("query{channels(input:{organizationId:%s}){id name service}}" % json.dumps(o["id"]))["channels"]}
        if any(c in found for c in CHANNELS): org, chans = o["id"], found; break
    missing = [c for c in CHANNELS if c not in (chans or {})]
    if missing: sys.exit("Not connected in Buffer: " + ", ".join(missing) + ". Nothing was posted.")

    b = lambda s: base64.b64encode(s.encode()).decode(); ids = []
    for i, f in enumerate(jpgs, 1):
        img = open(f, "rb").read()
        ids.append(call(os.environ.get("BUFFER_UPLOADS", "https://uploads.buffer.com/uploads"), img, {"Authorization": "Bearer " + os.environ["BUFFER_API_KEY"], "Tus-Resumable": "1.0.0",
              "Content-Type": "application/offset+octet-stream", "Upload-Length": str(len(img)), "Upload-Metadata": f"filename {b(f'quote-{today}-{i}.jpg')},organizationId {b(org)}"})["id"])
    failed = []
    for c in CHANNELS:
        inp = {"text": caption, "channelId": chans[c], "schedulingType": "automatic", "mode": "customScheduled", "dueAt": due, "assets": [{"image": {"id": i}} for i in ids]}
        if c == "instagram":
            inp["metadata"] = {"instagram": {"type": "post", "shouldShareToFeed": True}}
            for a, (t, s) in zip(inp["assets"], quotes): a["image"]["metadata"] = {"altText": f"{t} {s}"[:1000]}
        if mode == "draft": inp["saveToDraft"] = True
        r = gql("mutation($i:CreatePostInput!){createPost(input:$i){... on PostActionSuccess{post{id}} ... on MutationError{message}}}", {"i": inp})["createPost"]
        if r.get("post"): print(f"{c}: {'draft saved' if mode == 'draft' else 'scheduled for ' + due}")
        else: failed.append(f"{c}: {r.get('message')}")
    if failed: sys.exit("Buffer refused: " + " | ".join(failed))


if __name__ == "__main__":
    m = sys.argv[1] if len(sys.argv) > 1 else "look"
    if m not in ("look", "draft", "post"): sys.exit(__doc__)
    main(m)
