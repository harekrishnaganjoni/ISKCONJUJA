#!/usr/bin/env python3
"""Links Srila Prabhupada's lectures and conversations to the verses they speak on, and lists them by date and by book or topic.

Reads the "transcripts" book and the other books, and writes into books/transcripts/:
  topics.json      every recording: title, date, place, kind, the chapters it speaks on, and its town and country (place_names.py)
  v-<book>.json    for one book: which recordings speak on which verse (the "Lectures" button of a verse)
The verse is read from the title of the recording ("Bhagavad-gita 2.7-11"). Titles without a verse are listed under their book or kind only.
It also writes books/letters/topics.json: every letter by date, place and subject (letter_lists.py).
Recitations, chanting and dictations are not linked to verses.

Run after adding or changing books, then run book_sizes.py:   python tools/link_lectures.py "C:\\...\\iskconjuja-media"
"""
import json, os, re, sys, unicodedata
import letter_lists
from place_names import place_of

CC = {'adi': 'caitanya-caritamrta-adi', 'madhya': 'caitanya-caritamrta-madhya', 'antya': 'caitanya-caritamrta-antya'}
NUM = r'(\d+(?:\.\d+)+(?:-[\d.]+)?(?:, ?\d+(?:-\d+)?(?![\d.]))*)'
KINDS = [('Conversations', r'Conversation|Interview'), ('Morning walks', r'Walk'), ('Lectures and addresses', r'Lectures and Addresses'), ('Initiations', r'Initiation'),
         ('Appearance and disappearance days', r'Appearance'), ('Purports to songs', r'Purport'), ('Other recordings', r'Other')]
SECTION_OF = {'Bhagavad-gita': ['bhagavad-gita-as-it-is'], 'Srimad-Bhagavatam': ['sb'], 'Caitanya-caritamrta': ['cc'], 'Nectar of Devotion': ['nectar-of-devotion'],
              'Sri Isopanisad': ['sri-isopanisad'], 'Sri Brahma Samhita': ['brahma-samhita']}


def plain(s):
    s = ''.join(c for c in unicodedata.normalize('NFD', s or '') if not unicodedata.combining(c))
    return re.sub(r'\s+', ' ', re.sub(r'[\u2010-\u2015]', '-', s)).strip()


def spans(text, depth):
    """'2.7-11' -> [((2, 7), (2, 11))];  '20.146, 149-51' -> two;  '4.13.48-14.11' crosses a chapter. depth = how many numbers a full verse number has."""
    out, base = [], None
    for part in re.split(r', ?', text):
        a, _, b = part.partition('-')
        a = [int(x) for x in a.strip('.').split('.')]
        if len(a) < depth:
            if not base: return out
            a = base[:depth - len(a)] + a
        if len(a) != depth: return out
        z = a
        if b.strip('.'):
            z = [int(x) for x in b.strip('.').split('.')]
            if len(z) == 1 and z[0] < a[-1] and z[0] < 100:                      # '149-51' means 149-151
                z = [int(str(a[-1])[:len(str(a[-1])) - len(str(z[0]))] + str(z[0]))]
            z = a[:depth - len(z)] + z
        if tuple(z) < tuple(a): z = a
        out.append((tuple(a), tuple(z)))
        base = a
    return out


def refs(head):
    """All verses named in a title: [(book, first, last)]."""
    h = re.sub(r'-{2,}', '-', plain(head)).replace('S.B.', 'SB')
    h = re.sub(r'-SB (?=\d)', '-', h)
    if re.search(r'Chanting|Dictation', h): return []
    h = re.sub(r'(SB|Srimad-Bhagavatam) [\d.]+-[\d.]+ Recitation(?! & Purport)', '', h)
    out = []
    for m in re.finditer(r'(?:Bhaga?vad-gita|\bBG)[ ,]*' + NUM, h):
        out += [('bhagavad-gita-as-it-is', a, z) for a, z in spans(m.group(1), 2)]
    for m in re.finditer(r'(?:Srimad[- ]Bhagavatam|\bSB)[ ,]*' + NUM, h):
        for a, z in spans(m.group(1), 3): out.append(('srimad-bhagavatam-canto-%d' % a[0], a, z))
    for m in re.finditer(r'\b(Adi|Madhya|Antya)(?:-lila)?[ ,]*' + NUM, h):
        out += [(CC[m.group(1).lower()], a, z) for a, z in spans(m.group(2), 2)]
    for m in re.finditer(r'Isopanisad[ ,]*mantra (\d+(?:-\d+)?)', h, re.I):
        out += [('sri-isopanisad', a, z) for a, z in spans(m.group(1), 1)]
    if re.search(r'Isopanisad Invocation', h): out.append(('sri-isopanisad', (0,), (0,)))
    for m in re.finditer(r'Brahma-samhita[ ,]*(?:verse )?(?:5\.)?(\d+(?:-\d+)?)', h, re.I):
        out += [('brahma-samhita', (5,) + a, (5,) + z) for a, z in spans(m.group(1), 1)]
    return out


def main():
    root = os.path.join(sys.argv[1], 'books')
    def read(*p):
        with open(os.path.join(root, *p), encoding='utf-8') as f: return json.load(f)
    def write(name, data, book='transcripts'):
        with open(os.path.join(root, book, name), 'w', encoding='utf-8', newline='') as f: f.write(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    # where every verse is: book -> [(first, last, section, place in the section)]
    where, names = {}, {}
    for slug in ['bhagavad-gita-as-it-is', 'sri-isopanisad', 'brahma-samhita'] + list(CC.values()) + ['srimad-bhagavatam-canto-%d' % n for n in range(1, 13)]:
        depth = 3 if slug.startswith('srimad') else 1 if slug == 'sri-isopanisad' else 2
        where[slug], names[slug] = [], {}
        for si, s in enumerate(read(slug, 'book.json')['sections']):
            names[slug][si] = s['name']
            for i, r in enumerate(read(slug, s['file'])):
                ref = plain(r.get('ref'))
                if ref == 'Iso Invocation': where[slug].append(((0,), (0,), si, i))
                m = re.search(r'(\d+(?:\.\d+)*(?:-\d+)?)$', ref)
                for a, z in (spans(m.group(1), depth) if m else []): where[slug].append((a, z, si, i))
    recs, books, per, linked, lost, near, unknown = [], {}, {}, 0, [], {}, set()
    for si, s in enumerate(read('transcripts', 'book.json')['sections']):
        for i, r in enumerate(read('transcripts', s['file'])):
            info = re.sub(r'\s+', ' ', r.get('ref') or '')
            def field(n):
                m = re.search(n + r': (.*?)(?= (?:Type|Dated|Location|Audio file):|$)', info); return m.group(1).strip() if m else ''
            kind, head = plain(field('Type')), re.sub(r'\s+', ' ', r.get('heading') or '').strip()
            d = re.match(r'(\w+) (\d+)\w* (\d{4})$', field('Dated'))
            date = '%s %s %s' % (d.group(2), d.group(1), d.group(3)) if d else field('Dated')
            n, found = len(recs), refs(head)
            groups = {}                                                         # book -> chapters
            for slug, a, z in found:
                hit = [w for w in where.get(slug, []) if w[0] <= z and w[1] >= a]
                if not hit: lost.append((head, slug, a, z))
                for w in hit:
                    lst = per.setdefault(slug, {}).setdefault('%d-%d' % (w[2], w[3]), [])
                    if n not in lst: lst.append(n)
                if hit: groups.setdefault(slug, []).append((hit[0][2], hit[0][3]))   # listed once, under the chapter and verse where it begins
            linked += bool(groups)
            if not groups:
                g = 'teachings-of-lord-caitanya' if 'Teachings of Lord Caitanya' in plain(head) else (SECTION_OF.get(kind) or [None])[0]
                if not kind and 'Bhagavad-gita' in plain(head): g = 'bhagavad-gita-as-it-is'
                if g: groups[g] = [(-1, 0)]
            town, on = place_of(field('Location')), letter_lists.day(r.get('ref'))
            if town is None: unknown.add(field('Location')); town = -1
            if on and town >= 0: near.setdefault(on.toordinal(), set()).add(town)
            k = next((x for x, (_, rx) in enumerate(KINDS) if re.search(rx, kind)), -1)
            recs.append([si, i, head, date, field('Location'), k, [[g] + list(min(c)) for g, c in groups.items()], town])
            for g, c in groups.items():
                for x, _ in c: books.setdefault(g, {}).setdefault(x, 0)
    towns = letter_lists.shrink(recs, 7)
    write('topics.json', {'places': towns, 'kinds': [k for k, _ in KINDS], 'chapters': {g: {str(c): names[g][c] for c in sorted(cs) if c >= 0} for g, cs in books.items() if g in names}, 'list': recs})
    made = ['topics.json']
    for slug, verses in per.items():
        used = sorted({n for l in verses.values() for n in l}); at = {n: k for k, n in enumerate(used)}
        write('v-%s.json' % slug, {'list': [recs[n][:5] for n in used], 'verses': {v: [at[n] for n in l] for v, l in verses.items()}})
        made.append('v-%s.json' % slug)
    if os.path.exists(os.path.join(root, 'letters', 'book.json')):
        letters = [(si, i, r) for si, s in enumerate(read('letters', 'book.json')['sections']) for i, r in enumerate(read('letters', s['file']))]
        for _, _, r in letters:
            town, on = place_of(letter_lists.field(r.get('ref'), 'Location')), letter_lists.day(r.get('ref'))
            if on and town is not None and town >= 0: near.setdefault(on.toordinal(), set()).add(town)
        data, more = letter_lists.make(letters, near); unknown |= more
        write('topics.json', data, 'letters')
        print('%d letters, %d without a place, %d without a subject' % (len(letters), sum(r[4] < 0 for r in data['list']), sum(not r[5] for r in data['list'])))
    for x in sorted(unknown): print('  place not in place_names.py:', x)
    print('%d recordings, %d linked to verses, %d verses have a lecture, %d files' % (len(recs), linked, sum(len(v) for v in per.values()), len(made)))
    for x in lost: print('  no such verse:', x)
    nod = [r[2] for r in recs if r[5] < 0 and not r[6]]
    if nod: print('  without a group:', nod)


if __name__ == '__main__':
    main()
