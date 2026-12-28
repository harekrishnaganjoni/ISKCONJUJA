#!/usr/bin/env python3
"""Finishes books/index.json: puts every book in its section of the library, in order, corrects titles, and writes the sizes
("kb" = as sent over the internet, "disk" = the space it takes on a device, both in KB) for the install page.

Run after adding or changing books, and after link_lectures.py, before publishing the media folder:   python tools/book_sizes.py "C:\\...\\iskconjuja-media"
"""
import gzip, hashlib, json, os, sys

# The sections of the library, in order (owner, 28 Dec 2026), each with its books in order. A section without books is not shown.
# A book that is not listed here goes to the end of the second section, and this tool says so: then add it to the right list.
SB = ['srimad-bhagavatam-canto-%d' % n for n in range(1, 13)]
SECTIONS = [
    ('Canonical books', ['bhagavad-gita-as-it-is'] + SB + ['krsna-book', 'caitanya-caritamrta-adi', 'caitanya-caritamrta-madhya', 'caitanya-caritamrta-antya',
                         'teachings-of-lord-caitanya', 'sri-isopanisad', 'nectar-of-instruction', 'nectar-of-devotion', 'teachings-of-queen-kunti',
                         'mukunda-mala-stotra', 'narada-bhakti-sutra', 'transcripts']),
    ('Other translations and compilations of Srila Prabhupada', ['teachings-of-lord-kapila',
                         'science-of-self-realization', 'sri-namamrta']),
    ('Books by other acharyas', ['brahma-samhita']),
    ('Books by ISKCON devotees', []),
]
LAST = ['letters']   # at the end of the second section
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
            names = ['book.json'] + [s['file'] for s in json.load(f)['sections']]
        if os.path.exists(os.path.join(folder, 'daily.json')):
            names.append('daily.json')
        # the lists made by link_lectures.py have their own version, so new links do not make members download the recordings again
        extra = sorted(n for n in os.listdir(folder) if n == 'topics.json' or n.startswith('v-'))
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
