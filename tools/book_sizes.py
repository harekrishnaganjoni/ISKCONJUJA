#!/usr/bin/env python3
"""Writes the download size of every book into books/index.json ("kb" = as sent over the internet, "disk" = the space it takes on a device, both in KB), for the Offline use page.

Run after adding or changing books, before publishing the media folder:   python tools/book_sizes.py "C:\\...\\iskconjuja-media"
"""
import gzip, json, os, sys


def main():
    root = os.path.join(sys.argv[1], 'books')
    path = os.path.join(root, 'index.json')
    with open(path, encoding='utf-8', newline='') as f:
        old = f.read()
    index = json.loads(old)
    for b in index['books']:
        folder, total = os.path.join(root, b['slug']), 0
        disk = 0
        with open(os.path.join(folder, 'book.json'), encoding='utf-8') as f:
            names = ['book.json'] + [s['file'] for s in json.load(f)['sections']]
        if os.path.exists(os.path.join(folder, 'daily.json')):
            names.append('daily.json')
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
