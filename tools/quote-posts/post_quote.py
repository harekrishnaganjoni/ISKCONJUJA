"""Posts the website's Quote of the day to Instagram and TikTok through Buffer.
Run by .github/workflows/quote-posts.yml. The Buffer key is the GitHub secret BUFFER_API_KEY; it is never written anywhere.
Usage: post_quote.py look | draft | post
  look  = only draws the picture and writes the caption (nothing goes to Buffer)
  draft = also saves both posts in Buffer as drafts (nothing is published)
  post  = schedules both for today at POST_TIME, Nairobi time"""
import base64, datetime as dt, json, os, re, subprocess, sys, unicodedata, urllib.request, urllib.error
from PIL import Image

POST_TIME = "19:00"
CHANNELS = ("instagram", "tiktok")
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
    return s.replace("Lecture on Lectures and Addresses", "Lecture").replace("Lecture on Conversation", "Conversation")


def call(url, body, headers):
    data = body if isinstance(body, bytes) else json.dumps(body).encode()
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json", "User-Agent": "quote-posts", **headers})
    try:
        with urllib.request.urlopen(req, timeout=60) as r: return json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"{url.split('?')[0]} answered {e.code}: {e.read().decode(errors='replace')[:400]}")


def todays_quote():
    if os.environ.get("QUOTE_JSON"): return json.loads(os.environ["QUOTE_JSON"])      # for tests
    cfg = open(os.path.join(ROOT, "supabase-config.js"), encoding="utf-8").read()
    url, key = (re.search(rf'window\.{n}\s*=\s*"([^"]+)"', cfg)[1] for n in ("SUPABASE_URL", "SUPABASE_ANON_KEY"))
    rows = call(url + "/rest/v1/rpc/get_daily_quote", {}, {"apikey": key})
    if not rows: sys.exit("The website has no quote for today, so nothing was posted.")
    return rows[0]


def gql(query, variables=None):
    r = call(os.environ.get("BUFFER_API", "https://api.buffer.com"), {"query": query, "variables": variables or {}}, {"Authorization": "Bearer " + os.environ["BUFFER_API_KEY"]})
    if r.get("errors"): sys.exit("Buffer: " + "; ".join(e.get("message", "?") for e in r["errors"]))
    return r["data"]


def main(mode):
    os.makedirs(OUT, exist_ok=True)
    today = dt.datetime.now(EAT).date()
    q = todays_quote(); text, source = tidy_quote(q["quote_text"]), tidy_source(q["source"])
    caption = "\n\n".join([f"\u201c{text}\u201d", source, QUESTIONS[(today.toordinal() // 3) % len(QUESTIONS)], INVITE, TAGS])
    jq = os.path.join(OUT, "q.json"); json.dump([{"name": "quote", "quote_text": text, "source": source}], open(jq, "w"))
    subprocess.run([sys.executable, os.path.join(HERE, "make_picture.py"), jq, OUT, HERE], check=True)
    jpg = os.path.join(OUT, "quote.jpg"); Image.open(os.path.join(OUT, "quote.png")).convert("RGB").save(jpg, quality=93, subsampling=0)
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

    img = open(jpg, "rb").read(); b = lambda s: base64.b64encode(s.encode()).decode()
    up = call(os.environ.get("BUFFER_UPLOADS", "https://uploads.buffer.com/uploads"), img, {"Authorization": "Bearer " + os.environ["BUFFER_API_KEY"], "Tus-Resumable": "1.0.0",
              "Content-Type": "application/offset+octet-stream", "Upload-Length": str(len(img)), "Upload-Metadata": f"filename {b(f'quote-{today}.jpg')},organizationId {b(org)}"})
    failed = []
    for c in CHANNELS:
        inp = {"text": caption, "channelId": chans[c], "schedulingType": "automatic", "mode": "customScheduled", "dueAt": due, "assets": [{"image": {"id": up["id"]}}]}
        if c == "instagram":
            inp["metadata"] = {"instagram": {"type": "post", "shouldShareToFeed": True}}
            inp["assets"][0]["image"]["metadata"] = {"altText": f"{text} {source}"[:1000]}
        if mode == "draft": inp["saveToDraft"] = True
        r = gql("mutation($i:CreatePostInput!){createPost(input:$i){... on PostActionSuccess{post{id}} ... on MutationError{message}}}", {"i": inp})["createPost"]
        if r.get("post"): print(f"{c}: {'draft saved' if mode == 'draft' else 'scheduled for ' + due}")
        else: failed.append(f"{c}: {r.get('message')}")
    if failed: sys.exit("Buffer refused: " + " | ".join(failed))


if __name__ == "__main__":
    m = sys.argv[1] if len(sys.argv) > 1 else "look"
    if m not in ("look", "draft", "post"): sys.exit(__doc__)
    main(m)
