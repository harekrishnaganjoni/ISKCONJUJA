#!/usr/bin/env python3
"""Finishes books/index.json: puts every book in its section of the library, in order, corrects titles, and writes the sizes
("kb" = as sent over the internet, "disk" = the space it takes on a device, both in KB) for the install page.

It also writes plan.json into every book: how long each text is, for the reading plans (plans.js).

Run after adding or changing books, and after clean_copies.py and link_lectures.py, before publishing the media folder:   python tools/book_sizes.py "C:\\...\\iskconjuja-media"
"""
import gzip, hashlib, json, os, re, sys

# The sections of the library, in order (owner, 28 Dec 2026), each with its books in order. A section without books is not shown.
# A book that is not listed here goes to the end of the second section, and this tool says so: then add it to the right list.
SB = ['srimad-bhagavatam-canto-%d' % n for n in range(1, 13)]
SECTIONS = [
    ('Canonical books', ['bhagavad-gita-as-it-is'] + SB + ['krsna-book', 'caitanya-caritamrta-adi', 'caitanya-caritamrta-madhya', 'caitanya-caritamrta-antya',
                         'teachings-of-lord-caitanya', 'sri-isopanisad', 'nectar-of-instruction', 'nectar-of-devotion', 'teachings-of-queen-kunti',
                         'mukunda-mala-stotra', 'narada-bhakti-sutra', 'transcripts', 'letters']),   # the last two are one entry in the library, "Transcripts and letters" (books.js)
    ('Other translations and compilations of Srila Prabhupada', ['teachings-of-lord-kapila',
                         'science-of-self-realization', 'sri-namamrta']),
    ('Books by other acharyas', ['brahma-samhita']),
    ('Books by ISKCON devotees', []),
]
LAST = []   # at the end of the second section
# The saved file of this book had the name of another one (Summary of Caitanya-caritamrta is a separate book, not in the library yet).
TITLES = {'sri-caitanya-caritamrta-summary': 'A Second Chance: The Story of a Near-Death Experience'}

AUTHORS = {'brahma-samhita': 'Srila Bhaktisiddhanta Sarasvati Thakura Prabhupada'}


def arrange(books):
    place = {slug: (i, k) for i, (name, slugs) in enumerate(SECTIONS) for k, slug in enumerate(slugs)}
    for b in books:
        b['title'] = TITLES.get(b['slug'], b['title'])
        b['author'] = AUTHORS.get(b['slug'], b.get('author', ''))
    small = sorted((b for b in books if b['slug'] not in place), key=lambda b: (LAST.index(b['slug']) + 1 if b['slug'] in LAST else 0, b['title']))
    for k, b in enumerate(small):
        place[b['slug']] = (1, 1000 + k)
        print('second section:', b['title'])
    books.sort(key=lambda b: place[b['slug']])
    for b in books:
        b['category'] = SECTIONS[place[b['slug']][0]][0]


def lengths(folder, sections):
    """plan.json: for every section the length (letters) of each text. A long text can be divided over several days, so it is a list:
    [what comes before its long part, then for each piece: number of paragraphs, length]. Returns [letters, texts, sections]."""
    out, total, texts = [], 0, 0
    for s in sections:
        with open(os.path.join(folder, s['file']), encoding='utf-8') as f:
            rows = json.load(f)
        line = []
        for r in rows:
            long = r.get('body') or r.get('purport') or ''
            base = sum(len(r.get(k) or '') for k in ('heading', 'translit', 'translation'))
            if r.get('body'):
                base += len(r.get('purport') or '')
            total += base + len(long)
            if len(long) <= 2500:
                line.append(base + len(long))
                continue
            item, n, size = [base], 0, 0
            for p in re.split(r'\n\s*\n', long):
                n, size = n + 1, size + len(p)
                if size >= 900:
                    item += [n, size]
                    n, size = 0, 0
            if n:
                item += [n, size]
            line.append(item)
        texts += len(rows)
        out.append(line)
    with open(os.path.join(folder, 'plan.json'), 'w', encoding='utf-8', newline='') as f:
        json.dump(out, f, separators=(',', ':'))
    return [total, texts, len(sections)]


def main():
    root = os.path.join(sys.argv[1], 'books')
    path = os.path.join(root, 'index.json')
    with open(path, encoding='utf-8', newline='') as f:
        old = f.read()
    index = json.loads(old)
    arrange(index['books'])
    for b in index['books']:
        folder, total = os.path.join(root, b['slug']), 0
        disk = 0
        with open(os.path.join(folder, 'book.json'), encoding='utf-8') as f:
            sections = json.load(f)['sections']
        names = ['book.json'] + [s['file'] for s in sections]
        b['len'] = lengths(folder, sections)
        if os.path.exists(os.path.join(folder, 'daily.json')):
            names.append('daily.json')
        # plan.json and the lists made by link_lectures.py have their own version, so new links do not make members download the recordings again
        extra = sorted(n for n in os.listdir(folder) if n in ('plan.json', 'topics.json') or n.startswith('v-'))
        if extra:
            b['extra'], b['xv'] = extra, hashlib.md5(b''.join(open(os.path.join(folder, n), 'rb').read() for n in extra)).hexdigest()[:8]
            names += extra
        for n in names:
            with open(os.path.join(folder, n), 'rb') as f:
                data = f.read()
            total += len(gzip.compress(data, 6))
            disk += len(data)
        b['kb'], b['disk'] = max(1, round(total / 1024)), max(1, round(disk / 1024))
    new = json.dumps(index, ensure_ascii=False, separators=(',', ':'))
    if new != old.strip():
        with open(path, 'w', encoding='utf-8', newline='') as f:
            f.write(new)
    print('%d books, %.1f MB in all' % (len(index['books']), sum(b['kb'] for b in index['books']) / 1024))


if __name__ == '__main__':
    main()
