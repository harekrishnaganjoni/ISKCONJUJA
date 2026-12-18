#!/usr/bin/env python3
"""Turn a book file (the Admin > Books import re, format, see docs/books-import-format.md) into the small files
that live on media.iskconjuja.co.ke:  books/<slug>/book.json, 001.json ..., search.json  and the shared books/index.json.
Usage:  python3 tools/make_book_files.py my-book.json [more-books.json ...]   (writes into media-site/books/)
Texts are copied exactly as they are in the file; nothing is changed or added."""
import json, sys, os, hashlib, re
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'media-site', 'books')
COLS = ['ref', 'heading', 'sanskrit', 'translit', 'synonyms', 'translation', 'purport', 'body']
def write(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f: json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
def convert(src):
    return write_book(json.load(open(src, encoding='utf-8')), OUT, src)
def write_book(b, OUT, src='book'):
    for k in ('slug', 'title', 'items'):
        if not b.get(k): sys.exit('%s: the file needs slug, title and items' % src)
    if not re.fullmatch(r'[a-z0-9-]+', b['slug']): sys.exit('slug may only have small letters, digits and hyphens')
    secs, by = [], {}
    for it in b['items']:
        n = (it.get('section') or 'Contents')
        if n not in by: by[n] = []; secs.append(n)
        by[n].append({c: it[c] for c in COLS if it.get(c) not in (None, '')})
    d = os.path.join(OUT, b['slug'])
    if os.path.isdir(d):
        for f in os.listdir(d):
            if f in ('book.json', 'search.json') or re.match(r'^\d{3}\.json$', f): os.remove(os.path.join(d, f))   # only its own files: pictures (img/, images.json) stay
    meta, search = [], []
    for si, n in enumerate(secs):
        fn = '%03d.json' % (si + 1); write(os.path.join(d, fn), by[n]); meta.append({'name': n, 'file': fn, 'count': len(by[n])})
        for ii, it in enumerate(by[n]):
            r = {'s': si, 'i': ii}
            for c in ('ref', 'heading', 'translit', 'translation', 'body'):
                if it.get(c): r[c] = it[c]
            search.append(r)
    heads_only = sum(len(r.get('body', '')) for r in search) > 10_000_000
    if heads_only:
        for r in search: r.pop('body', None)
    write(os.path.join(d, 'search.json'), search)
    v = hashlib.sha1(json.dumps([by, b['title']], sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:8]
    info = {'slug': b['slug'], 'title': b['title'], 'author': b.get('author') or '', 'description': b.get('description') or '', 'v': v}
    if b.get('category'): info['category'] = b['category']   # e.g. "Compilations": the library page shows these on a shelf of their own
    write(os.path.join(d, 'book.json'), dict(info, source=b.get('source') or '', sections=meta))
    ip = os.path.join(OUT, 'index.json'); idx = json.load(open(ip, encoding='utf-8')) if os.path.exists(ip) else {'books': []}
    idx['books'] = [x for x in idx['books'] if x['slug'] != b['slug']] + [info]
    write(ip, idx); print('%s: %d sections, %d texts, version %s%s' % (b['slug'], len(secs), len(b['items']), v, ' (search by headings only)' if heads_only else ''))
if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    for s in sys.argv[1:]: convert(s)
