#!/usr/bin/env python3
"""Removes the copies of whole chapters from the book files. Some saved Vedabase pages hold a chapter once verse by verse and once more in a
single block; the block came along as the last text of the chapter (reference "Before Verses" or none). A block is removed only when every
translation of the chapter is found in it, so a real text is never touched. The Invocation of Sri Isopanisad existed only inside such a block:
it is put, word for word, after the Introduction.

Run first, after adding or changing books (then link_lectures.py, then book_sizes.py). Safe to run again:
    python tools/clean_copies.py "C:\\...\\iskconjuja-media"
"""
import hashlib, json, os, re, sys


def plain(s):
    return re.sub(r'[\W_]+', '', str(s)).lower()


def is_copy(rows):
    """True when the last text repeats all the others"""
    last = rows[-1]
    if last.get('ref') not in (None, '', 'Before Verses'):
        return False
    starts = [plain(r['translation'])[:60] for r in rows[:-1] if len(r.get('translation') or '') > 50]
    if len(starts) < 3:
        return False
    text = plain(' '.join(str(v) for v in last.values()))
    return all(s in text for s in starts)


def invocation(block):
    """the Invocation, taken out of the block of Sri Isopanisad"""
    part = next(p for p in re.split(r'\n\s*\n', block['purport']) if p.startswith('Invocation Verse text') and len(p) < 10000)
    return {'ref': 'Invocation', 'translit': block['translit'], 'synonyms': block['synonyms'], 'translation': block['translation'],
            'purport': part.split(' Purport ', 1)[1]}


def dump(path, data):
    with open(path, 'w', encoding='utf-8', newline='') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))


def load(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def main():
    root = os.path.join(sys.argv[1], 'books')
    index = load(os.path.join(root, 'index.json'))
    total = 0
    for b in index['books']:
        folder = os.path.join(root, b['slug'])
        book, found = load(os.path.join(folder, 'book.json')), 0
        for s in book['sections']:
            path = os.path.join(folder, s['file'])
            rows = load(path)
            if len(rows) < 4 or not is_copy(rows):
                continue
            block = rows.pop()
            if b['slug'] == 'sri-isopanisad':
                first = book['sections'][0]
                intro = load(os.path.join(folder, first['file']))
                if not any(r.get('ref') == 'Invocation' for r in intro):
                    intro.append(invocation(block))
                    dump(os.path.join(folder, first['file']), intro)
                    first['count'] = type(first['count'])(len(intro))
            dump(path, rows)
            s['count'] = type(s['count'])(len(rows))
            found += 1
        if found:   # a new version, so that phones fetch the corrected book
            h = hashlib.md5()
            for name in dict.fromkeys(s['file'] for s in book['sections']):
                with open(os.path.join(folder, name), 'rb') as f:
                    h.update(f.read())
            b['v'] = book['v'] = h.hexdigest()[:8]
            dump(os.path.join(folder, 'book.json'), book)
            print('%s: %d copies removed' % (b['slug'], found))
            total += found
    if total:
        dump(os.path.join(root, 'index.json'), index)
    print('%d copies removed in all' % total)


if __name__ == '__main__':
    main()
