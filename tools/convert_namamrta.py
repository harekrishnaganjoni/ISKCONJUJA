#!/usr/bin/env python3
"""Sri Namamrta (a compilation from Srila Prabhupada's books) -> reader files, in the second section of the library (tools/book_sizes.py puts the books in their sections).
Usage:  python convert_namamrta.py "Sri_Namamrta....pdf.txt" "C:\\...\\media-books"      (run AFTER convert_vedabase.py; it adds to books/index.json)
Nothing is added or reworded. Only: page-number lines removed, lines of one paragraph joined, and the PDF's
minus sign (−) / dash mark (¯) turned into - and — ."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_book_files as M
FOOT = re.compile(r'^Sri Namamrta: The Nectar of The Holy Name \d+\s*$')
NUM = re.compile(r'^(\*?\d+|[IVX]+)\.$')
WRAP = 76          # a line this long or longer is continued on the next line
def fix(s): return s.replace('\u2212', '-').replace('\u00af', '\u2014').replace('\u2014 [', '\u2014 [')
STOP = {'the','of','and','to','a','an','in','on','for','with','by','is','are','that','or','as','from','his','her','their','this','not','be','at','it'}
def units(lines):
    """-> list of ('p', text, wrapped?) joined paragraphs/lines, ('n', '12.', False) chapter numbers"""
    out, cur = [], []
    def end():
        if cur: out.append(('p', ' '.join(cur), len(cur) > 1 or len(cur[0]) >= WRAP)); cur.clear()
    long_prev = False
    more = False        # the last line stopped on a small word (the, of, not...): the sentence goes on in the next line
    for l in lines:
        t = l.strip()
        if not t:
            if not more: end()
            continue
        if cur and (long_prev or (more and t[:1].islower())) and not NUM.match(t) and not t.startswith(('\u00af', '[')): cur.append(t)
        else:
            end(); more = False
            if NUM.match(t): out.append(('n', t, False)); continue
            cur.append(t)
        long_prev = len(t) >= WRAP
        w = t.split()
        more = len(t) < WRAP and len(w) > 4 and w[-1].lower() in STOP and not cur[0].startswith(('\u00af', '['))
        if len(t) < WRAP and not more: end()
    end(); return out
def entries(us):
    """split into entries: a heading is a unit ending with ':' that is not a [speaker] line or a quote"""
    items, head, buf = [], '', []
    def flush():
        txt = group(buf)
        if head or txt: items.append({'heading': head, 'body': txt} if head else {'body': txt})
    for kind, t, long in us:
        if kind == 'n': continue
        if t.endswith(':') and not t.startswith(('[', '"', '\u00af')) and len(t) < 260 and not re.match(r'^[A-Z][\w .\'-]+:$', t.split(':')[0] + ':') is None and False: pass
        if t.endswith(':') and not t.startswith(('[', '"', '\u201c', '\u00af')) and len(t) < 260:
            flush(); head, buf = t, []
        else: buf.append((t, long))
    flush(); return items
def group(buf):
    """paragraphs are separated by a blank line; consecutive short unwrapped lines (verses, songs) stay together with line breaks"""
    out, run = [], []
    def endrun():
        if run: out.append('\n'.join(run)); run.clear()
    for t, long in buf:
        if long or t.startswith('\u00af'): endrun(); out.append(t)
        else: run.append(t)
    endrun(); return '\n\n'.join(out)
PRE = []
# Chapter titles that run straight into the text in the PDF (no line break after them): the title ends here. The words are the PDF's own.
RUN_ON = ['The Prime Religious Practice for the Kali-yuga Is the Chanting of the Holy name', 'Sankirtana-yajna Is the Only Recommended Yajna for this Age', 'General Instructions',
          'Chanting of the Holy Name Yields All Results of Austerity', 'Chanting Versus Other Spiritual Practices (Other than Yajna, Yoga, and Austerity)',
          'Lord Caitanya Introduced the Maha-mantra to Counteract the Philosophy of Impersonalism', 'In This Age, Chanting of the Holy Name Is More Important than Varnasrama-dharma',
          'The Glories of Namacarya Haridasa thakura', 'Chanting of the Holy Name Is the Most Important Element of Devotional Service',
          'The Lord Has Innumerable Names (to Indicate Different Functions and Dealings)', '"Om" and "Hare Krsna"', "The Holy Name Revives One's Dormant, Eternal Krsna Consciousness",
          'If One Chants His Holy Name, Krsna Becomes Pleased and Obliged', 'To Be Effective, Chanting Should Be Accompanied by the Four Regulative Principles',
          'Only One Who Is Strictly Following Religious Principles Can Propagate the Holy Name', 'Qualifications and Disqualifications for Understanding and Chanting the Holy Name',
          'One Chants the Holy Name Due to Devotional Service Performed in Previous Lives']
def title_first(us):
    """-> (chapter title, the units after it)"""
    if not us: return '', us
    t, rest = us[0][1], list(us[1:])
    def cut(x): return next((r for r in RUN_ON if x.startswith(r + ' ')), None)
    r = cut(t)
    if r:
        more = t[len(r):].strip(); t = r; g = cut(more)
        rest[:0] = [('p', g, False), ('p', more[len(g):].strip(), True)] if g else [('p', more, True)]
    elif t.endswith(',') and rest: t += ' ' + rest.pop(0)[1]
    return t, rest
def build(src):
    L = [fix(l.rstrip('\n')) for l in open(src, encoding='utf-8')]
    K = []   # drop the page-number lines; when a sentence runs over the page, the blank line that follows it goes too
    for i, l in enumerate(L):
        if FOOT.match(l.strip()): continue
        if not l.strip() and i and FOOT.match(L[i - 1].strip()):
            prev = next((x.strip() for x in reversed(K) if x.strip()), '')
            if len(prev) >= WRAP and not re.search(r'[.!?:;"\u201d)\]]$', prev): continue
        K.append(l)
    L = K
    def at(s, start=0):
        for i in range(start, len(L)):
            if L[i].strip() == s: return i
        sys.exit('not found: ' + s)
    i_pref = at('Preface', 100); i_intro = at('Introduction', i_pref + 1); i_p1 = at('Part One')
    marks = [('Part One: The Holy Name: The Universal and Supreme Religion for this Age', i_p1),
             ('Part Two A: The Transcendental Attributes of the Holy Name', at('Part Two: The Theology of the Holy Name: Section A:')),
             ('Part Two B: The Transcendental Effects of the Holy Name', at('Part 2 B.')),
             ('Part Three: The Practice of the Holy Name', at('Part Three')),
             ('Part Four: The Propagation of the Holy Name', at('Part Four')),
             ('Part Five: Important Instructions', at('Part Five')),
             ('Appendix I: Songs by Vaisnava Saints on the Glories of the Holy Name', at('Appendix I')),
             ('Appendix II: Important Verses from Vedic and Vaisnava Literature on the Glories of the Holy Name', at('Appendix II'))]
    i_auth = at('His Divine Grace', marks[-1][1])
    spans = [('Preface', i_pref + 1, i_intro, False), ('Introduction', i_intro + 1, i_p1, False)]
    for k, (nm, a) in enumerate(marks):
        b = marks[k + 1][1] if k + 1 < len(marks) else i_auth
        spans.append((nm, a + 1, b, True))
    spans.append(('His Divine Grace A. C. Bhaktivedanta Swami Prabhupada', i_auth + 2, len(L), False))
    items = []
    for name, a, b, chaptered in spans:
        seg = L[a:b]
        if name.startswith('Appendix I:'):   # one section per song
            SONGS = ('Sri Nama', 'Arunodaya-kirtana', 'Radha-Krsna Bol', "Kabe Ha'be Bolo", 'Sri Sri Gaura-Nityanander Daya', 'Ista-deve Vijnapti')
            cur, rows = None, []
            for l in seg:
                if l.strip().startswith(SONGS) and (cur is None or not l.strip().startswith(cur[0])) and (cur is None or len(l.strip()) < 70):
                    if cur and not [x for x in cur[1] if x.strip()][:1] == []: pass
                    cur = (l.strip(), []); rows.append(cur)
                if cur: cur[1].append(l)
            for t, ls in rows:
                if len(ls) < 3: continue
                items.append({'section': 'Appendix I \u00b7 ' + t, 'body': group([(u[1], u[2]) for u in units(ls)])})
            continue
        if not chaptered:
            for it in entries(units(seg)) if chaptered else [{'body': group([(u[1], u[2]) for u in units(seg)])}]: items.append(dict(it, section=name))
            continue
        # chapters: split at the number lines
        parts, cur, num = [], [], None
        us = units(seg)
        pre = []
        for u in us:
            if u[0] == 'n': 
                if cur or num is not None: parts.append((num, cur))
                num, cur = u[1], []
            elif num is None: pre.append(u)
            else: cur.append(u)
        parts.append((num, cur))
        parts = [p for i, p in enumerate(parts) if i == 0 or p != parts[i - 1]]   # the PDF has one chapter twice, word for word (Part One, 13): it is shown once
        short = name.split(':')[0]
        PRE.append((name, [u[1] for u in pre]))   # only the part's own title lines; already in the section name
        for num, us2 in parts:
            if num is None: continue
            first, us2 = title_first(us2)
            t = first if len(first) <= 90 else first[:90].rsplit(' ', 1)[0] + '\u2026'
            sec = '%s \u00b7 %s %s' % (short, num, t)
            if t != first: items.append({'heading': first, 'section': sec})   # the section name is shortened: the full title opens the chapter
            for it in entries(us2): items.append(dict(it, section=sec))
    return items
CITE = re.compile(r'^(\u2014|\[cited)')          # a line that gives the source of the words above it
SOURCE_END = re.compile(r'\u2014[^\u2014]{3,90}\d\]?$')   # the source stands at the end of the paragraph itself
def daily(folder, limit=300):
    """daily.json: the book cut into one excerpt a day for the morning program, in the order of the book (Part One to Part Five).
    An excerpt is one quotation with its heading and source. A long one goes on the next day, always from a new paragraph.
    Only places in the book are saved, not the text: [section, text, first paragraph, last paragraph, part, parts, earlier short texts (a sub-heading or verse) that open it]"""
    load = lambda f: json.load(open(os.path.join(folder, f), encoding='utf-8'))
    n = lambda ps: sum(len(p.split()) for p in ps)
    days = []
    for si, s in enumerate(load('book.json')['sections']):
        if not s['name'].startswith('Part '): continue
        heads = []
        for k, it in enumerate(load(s['file'])):
            ps = (it.get('body') or '').split('\n\n')
            if n(ps) < 20 and not any(CITE.match(p) or SOURCE_END.search(p) for p in ps): heads.append(k); continue   # only a heading or a short verse: it opens the next excerpt
            ends = [i for i, p in enumerate(ps) if (CITE.match(p) or SOURCE_END.search(p)) and not (i + 1 < len(ps) and CITE.match(ps[i + 1]))]
            cuts, a = [], 0
            for e in ends + [len(ps) - 1]:
                if e >= a: cuts.append([a, e]); a = e + 1
            if len(cuts) > 1 and n(ps[cuts[-1][0]:]) < 12: last = cuts.pop(); cuts[-1][1] = last[1]   # a few last words stay with the text before them
            for a, e in cuts:
                parts, cur = [], a
                for i in range(a, e + 1):
                    if i > cur and n(ps[cur:i + 1]) > limit and n(ps[cur:i]) >= 60 and n(ps[i:e + 1]) >= 60: parts.append([cur, i - 1]); cur = i
                parts.append([cur, e])
                for j, (x, y) in enumerate(parts): days.append([si, k, x, y, j + 1, len(parts), heads]); heads = []
        if heads: print('  heading with nothing after it:', s['name'], heads)
    M.write(os.path.join(folder, 'daily.json'), {'days': days}); print('daily.json: %d excerpts' % len(days))
if __name__ == '__main__':
    if len(sys.argv) < 3: sys.exit(__doc__)
    items = build(sys.argv[1])
    M.write_book({'slug': 'sri-namamrta', 'title': 'Sri Namamrta: The Nectar of the Holy Name', 'category': 'Other translations and compilations of Srila Prabhupada',
                  'author': 'Compiled from the books of Srila Prabhupada', 'description': "Srila Prabhupada's instructions on the chanting of the holy name, gathered subject by subject from his books.",
                  'source': 'Sri Namamrta, compiled from the Srila Prabhupada books', 'items': items}, os.path.join(sys.argv[2], 'books'), 'sri-namamrta')
    daily(os.path.join(sys.argv[2], 'books', 'sri-namamrta'))
