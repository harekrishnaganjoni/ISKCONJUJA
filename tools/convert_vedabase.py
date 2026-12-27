#!/usr/bin/env python3
"""Convert the 'Prabhupada books library' folder (pages saved from Vedabase as .txt) into the book files for
media.iskconjuja.co.ke.  Nothing is rewritten: the junk lines (links, 'Default View', repeated headings) are dropped and the
real text is copied exactly as it is.

Usage (Windows, in the folder that holds this script and make_book_files.py):
    python convert_vedabase.py "C:\\Users\\dan\\Downloads\\Prabhupada books library" "C:\\Users\\dan\\Desktop\\Claude files\\media-books"
Optional:  --only Bhagavad-gita     (convert one top folder or one small book first, to test)
"""
import os, re, sys, json, glob, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_book_files as M
import poem

AUTHOR = 'A.C. Bhaktivedanta Swami Prabhupada'
LABEL = re.compile(r'^(Devanagari|Bengali|Verse text|Synonyms|Translation|Purports?|Equivalents)(?:\s|$)(.*)$')
JUNK = re.compile(r'^(SOURCE:|Default View|Dual Language View|Show in Advanced View|Advanced View|--:--)')
NAV = re.compile(r'^(?:(?:CHAPTER|Chapter)\s+\w+(?:-\w+)?\s+)?(?:TEXTS?|Texts?)\s+[\d\-–]+(?:\s+(?:(?:TEXTS?|Texts?)\s+[\d\-–]+|(?:CHAPTER|Chapter)\s+\w+(?:-\w+)?))?$|^(?:CHAPTER|Chapter)\s+\w+(?:-\w+)?\s+(?:CHAPTER|Chapter)\s+\w+(?:-\w+)?$')
TEXTLINE = re.compile(r'^(TEXTS?|Texts?)\s+([\d\-–]+)\s*:\s*(.*)$')
WORDS = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10}
report = []
TITLES = {'cabh': 'Chant and Be Happy', 'cat': 'Civilization and Transcendence'}

def say(*a):
    t = ' '.join(str(x) for x in a); print(t); report.append(t)

def slugify(s):
    s = unicodedata.normalize('NFD', s); s = ''.join(c for c in s if not unicodedata.combining(c)).lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-') or 'book'

def read(path):
    raw = open(path, 'rb').read()
    for enc in ('utf-8-sig', 'utf-16'):
        try: return raw.decode(enc)
        except Exception: pass
    return raw.decode('latin-1')

def blocks(text):
    """split a saved file into pages: [(url, [clean non-empty lines])]"""
    out, cur = [], None
    for ln in text.replace('\r', '').split('\n'):
        t = ln.strip()
        m = re.match(r'^=== (https?://\S+) ===$', t)
        if m: cur = (m.group(1), []); out.append(cur); continue
        if cur is None or not t or JUNK.match(t): continue
        cur[1].append(t)
    for _, L in out:   # navigation line(s) at the end
        while L and NAV.match(L[-1]): L.pop()
    return out

SEED = ['Dedication', 'Introduction', 'Preface', 'Foreword', 'Contents', 'Table of Contents', 'Acknowledgements', 'Acknowledgments', 'Appendix', 'Appendices', 'Glossary', 'Index', 'Epilogue', 'Prologue', 'Preface to the Second Edition', 'Publishers Note', 'Bhagavad-gītā As It Is', 'Śrīmad-Bhāgavatam', 'Śrī Caitanya-caritāmṛta']
def known_names(pages_list):
    names = set(SEED)
    for pages in pages_list:
        for _, L in pages:
            if L and not is_verse(L):
                t = L[0]; names.add(t)
                m = re.match(r'^((?:Chapter|CHAPTER)\s+\w+(?:-\w+)?)\b', t)
                if m: names.add(m.group(1))
    names.discard('')
    return sorted(names, key=len, reverse=True)

def only_names(line, names):
    """True if the line is nothing but page names run together (the previous/next links at the end of a page)"""
    def go(rest):
        if not rest: return True
        for n in names:
            if rest == n or rest.startswith(n + ' '):
                if go(rest[len(n):].strip()): return True
        return False
    return len(line) <= 200 and go(line.strip())

def strip_nav(pages, names):
    for _, L in pages:
        while len(L) > 1 and only_names(L[-1], names): L.pop()

def is_verse(L):
    return any(LABEL.match(x) and LABEL.match(x).group(1) in ('Translation', 'Verse text', 'Synonyms') for x in L)

def verse_item(L):
    idx = [(i, LABEL.match(x).group(1), LABEL.match(x).group(2)) for i, x in enumerate(L) if LABEL.match(x)]
    first = idx[0][0] if idx else len(L)
    ref = ''
    for x in L[:first]:
        if len(x) <= 45 and not re.search(r'\b(Devanagari|Bengali|Verse text)\b', x): ref = x; break
    if not ref and L:
        m = re.match(r'^(.{1,45}?)\s+(Devanagari|Bengali|Verse text)\b', L[0]); ref = m.group(1) if m else ''
    it = {}
    if ref: it['ref'] = ref
    for k, (i, lab, rest) in enumerate(idx):
        end = idx[k + 1][0] if k + 1 < len(idx) else len(L)
        body = L[i + 1:end]
        if not body and rest: body = [rest]
        txt = '\n\n'.join(body) if lab.startswith('Purport') else ' '.join(body)
        key = {'Devanagari': 'sanskrit', 'Bengali': 'sanskrit', 'Verse text': 'translit', 'Synonyms': 'synonyms', 'Translation': 'translation', 'Equivalents': 'synonyms'}.get(lab, 'purport')
        if txt and key not in it: it[key] = txt
    if it.get('sanskrit'):   # put the verse back into its lines (only spaces become line breaks; nothing is added or changed)
        try: it['sanskrit'], it['translit'] = poem.poem(it['sanskrit'], it.get('translit', ''))
        except Exception: pass
        if not it.get('translit'): it.pop('translit', None)
    return it

def convert_pages(pages, label, default_section=None, names=None):
    if names is not None: strip_nav(pages, names)
    """pages of one chapter file (or a small book) -> items with section names"""
    items, sec, pending = [], default_section, None
    sections_seen = []
    def flush():
        nonlocal pending
        if pending and pending['texts'] and not pending['verses']:
            for ref, tr in pending['texts']:
                items.append({'section': pending['name'], 'ref': ref, 'translation': tr})
        pending = None
    for url, L in pages:
        if not L: continue
        if L[0].startswith('Verse Text Synonyms Translation Purport') or L[0].startswith('Devanagari Verse text Synonyms'): continue   # a page that repeats the whole chapter in one block
        if is_verse(L):
            if pending is None: pending = {'name': sec or label, 'texts': [], 'verses': 0}
            it = verse_item(L)
            if it: it['section'] = pending['name']; items.append(it); pending['verses'] += 1
            continue
        flush()
        name = L[0]; rest = L[1:]
        if rest and re.match(r'^(Chapter|CHAPTER)\s+\w+$|^\d+$', rest[0]) and name.lower().startswith(rest[0].lower()): rest = rest[1:]  # repeated heading
        pending = {'name': name, 'texts': [], 'verses': 0}
        intro = []
        for x in rest:
            m = TEXTLINE.match(x)
            if m: pending['texts'].append((('Text ' if m.group(1).lower() == 'text' else 'Texts ') + m.group(2), m.group(3)))
            else: intro.append(x)
        if intro and (not pending['texts'] or True):
            items.append({'section': name, 'body': '\n\n'.join(intro)})
    flush()
    return items

def numkey(path):
    n = re.findall(r'\d+', os.path.basename(path)); v = int(n[0]) if n else 0
    return (0, v) if v > 100000 else (1, v)   # the introduction (huge number in its name) comes first

def book_from(slug, title, items, source, desc=''):
    if not items: say('  (no text found for', slug + ')'); return
    FRONT = re.compile(r'^(Dedication|Foreword|Preface|Introduction|Prologue|Acknowledg|Publisher|A Note|Contents|Table of Contents|Setting the Scene)', re.I)
    items = [i for i in items if FRONT.match(i.get('section', ''))] + [i for i in items if not FRONT.match(i.get('section', ''))]   # front matter first, order otherwise kept
    M.write_book({'slug': slug, 'title': title, 'author': AUTHOR, 'description': desc, 'source': source, 'items': items}, OUT, slug)
    secs = []
    for i in items:
        n = i.get('section', '')
        if not secs or secs[-1][0] != n: secs.append([n, 0])
        secs[-1][1] += 1
    say('  book %s: %d texts in %d sections (first: %s | last: %s)' % (slug, len(items), len(secs), secs[0][0][:40], secs[-1][0][:40]))

def chapter_book(folder, slug, title, source):
    files = sorted(glob.glob(os.path.join(folder, 'chapter_*.txt')), key=numkey)
    items = []
    parsed = []
    for f in files:
        try: parsed.append((f, blocks(read(f))))
        except Exception as e: say('  PROBLEM in', f, e)
    names = known_names([b for _, b in parsed])
    for f, b in parsed:
        try: items += convert_pages(b, os.path.basename(f), None, names)
        except Exception as e: say('  PROBLEM in', f, e)
    items = [i for i in items if i.get('ref') or len(json.dumps(i, ensure_ascii=False)) < 100000]   # drop any whole-chapter copy (no verse reference, huge)
    book_from(slug, title, items, source)

def month_key(dated):
    m = re.search(r'Dated:\s*([A-Za-z]+)\s+(\d+)\w*\s+(\d{4})', dated)
    mons = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    if m and m.group(1) in mons: return (int(m.group(3)), mons.index(m.group(1)) + 1, int(m.group(2)), '%s %s' % (m.group(3), m.group(1)))
    return (9999, 0, 0, 'Undated')

def dated_book(folder, slug, title, kind):
    rows = []
    for f in sorted(glob.glob(os.path.join(folder, '*.txt'))):
        try:
            pages = blocks(read(f)); L = [x for _, ls in pages for x in ls]
            if not L: continue
            if kind == 'letter':
                head = L[0]; dl = next((x for x in L if x.startswith('Dated:')), '')
                dated = dl
                i0 = next((i for i, x in enumerate(L) if re.match(r'^\d\d-\d\d-\d\d$', x)), None)
                body = L[i0 + 1:] if i0 is not None else L[1:]
                ref = re.sub(r'\s+Letter to:.*$', '', dl)
            else:
                head = L[0]; dl = next((x for x in L if x.startswith('Type:') and 'Dated:' in x), '')
                dated = dl; ref = dl
                i0 = next((i for i, x in enumerate(L) if x.startswith('Audio file:')), None)
                body = L[i0 + 1:] if i0 is not None else L[1:]
            k = month_key(dated)
            it = {'section': k[3], 'heading': head, 'body': '\n\n'.join(body)}
            if ref: it['ref'] = ref
            rows.append((k[:3], os.path.basename(f), it))
        except Exception as e: say('  PROBLEM in', f, e)
    rows.sort(key=lambda r: (r[0], r[1]))
    items = [r[2] for r in rows]
    book_from(slug, title, items, 'saved Vedabase pages')

def run(src, out, only=None):
    global OUT
    OUT = os.path.join(out, 'books'); os.makedirs(OUT, exist_ok=True)
    tops = sorted(d for d in os.listdir(src) if os.path.isdir(os.path.join(src, d)))
    for d in tops:
        if only and d != only and only not in os.listdir(os.path.join(src, d)) and only + '.txt' not in os.listdir(os.path.join(src, d)): continue
        p = os.path.join(src, d); say('==', d)
        if d == 'Bhagavad-gita': chapter_book(p, 'bhagavad-gita-as-it-is', 'Bhagavad-gita As It Is', 'vedabase')
        elif d == 'Srimad-Bhagavatam':
            for c in sorted(os.listdir(p)):
                m = re.match(r'Canto_(\d+)', c)
                if m: n = int(m.group(1)); chapter_book(os.path.join(p, c), 'srimad-bhagavatam-canto-%d' % n, 'Srimad-Bhagavatam, Canto %d' % n, 'vedabase')
        elif d == 'Caitanya-caritamrta':
            for c in sorted(os.listdir(p)):
                if os.path.isdir(os.path.join(p, c)): chapter_book(os.path.join(p, c), 'caitanya-caritamrta-' + slugify(c).replace('-lila', ''), 'Sri Caitanya-caritamrta, ' + c.replace('-', ' ').title().replace(' Lila', '-lila'), 'vedabase')
        elif d == 'letters': dated_book(p, 'letters', 'Letters of Srila Prabhupada', 'letter')
        elif d == 'transcripts': dated_book(p, 'transcripts', 'Lectures, conversations and morning walks (transcripts)', 'transcript')
        elif d == 'Small books':
            for f in sorted(glob.glob(os.path.join(p, '*.txt'))):
                stem = os.path.splitext(os.path.basename(f))[0]
                if only and only not in (d, stem): continue
                try:
                    pages = blocks(read(f)); first = pages[0][1][0] if pages and pages[0][1] else ''
                    title = TITLES.get(stem) or re.sub(r'\s*\([^)]*\)\s*$', '', stem).strip()   # book name = file name (without the bracket code)
                    slug = slugify(title)   # the address comes from the file name and never changes: notes, bookmarks and pictures are kept under it
                    if re.search(r'upadesamrta|nectar of instruction', title, re.I): title = 'Sri Upadesamrta: The Nectar of Instruction'   # owner: use both names
                    if re.search(r'nectar of devotion', title, re.I): title = 'Bhakti-rasamrta-sindhu: The Nectar of Devotion'   # owner: use both names
                    elif re.search(r'^bhakti-rasamrta$', slug): title = 'Bhakti: The Art of Eternal Love'   # a separate, shorter book; this is the title printed in it
                    say('  ', stem, '->', title)
                    book_from(slug, title, convert_pages(pages, stem, None, known_names([pages])), 'vedabase')
                except Exception as e: say('  PROBLEM in', f, e)
        else: say('  (left out)')
    open(os.path.join(out, 'report.txt'), 'w', encoding='utf-8').write('\n'.join(report))
    say('Done. Report saved in', os.path.join(out, 'report.txt'))

if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; only = None
    if '--only' in sys.argv: only = sys.argv[sys.argv.index('--only') + 1]; a = [x for x in a if x != only]
    if len(a) < 2: sys.exit(__doc__)
    run(a[0], a[1], only)
