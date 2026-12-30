#!/usr/bin/env python3
"""Every letter of Srila Prabhupada is a text of its own (owner, 30 Dec 2026). In a few places the source has two or more letters in one text; this tool separates them.

Not a word is changed: the first letter stays where it was, and the others go to the end of the same month, so that notes and saved places in the other letters stay right.
Each separated letter has "sheet": the letters it stood in one entry with, shown under its title (books.js). The page headings of the source ("Letter to: ... 70-01-15") become the title, date and place.
Only where the source itself shows the border: a new heading, or a new greeting after a signature. A line for a second person inside one signed letter stays there.

Safe to run again. Run after the converter and before link_lectures.py and book_sizes.py:   python tools/split_letters.py "C:\\\\...\\\\iskconjuja-media"
"""
import hashlib, json, os, re, sys

# (section, place, title now, title after, [(first paragraph, title, "Dated", "Location", text to take off the front)])
SPLIT = [
    (72, 0, 'Satsvarupa, Jadurani', 'Satsvarupa', [(4, 'Jadurani', None, None, '')]),
    (86, 23, 'Executive Senior Editor of Los Angeles Times', None, [(8, 'Madhudvisa', 'January 15th 1970', 'Los Angeles', 'Letter to: Madhudvisa \u2014 Los Angeles 15 January, 1970\n\n70-01-15\n\n')]),
    (87, 73, 'Unknown', None, [(4, 'Unknown', None, None, 'Letter to: Unknown \u2014 Unknown Place 28 February, 1970\n\n')]),
    (88, 41, 'Manager of Bank of Baroda, M. M. De', 'Manager of Bank of Baroda', [(8, 'M. M. De', None, None, '')]),
    (91, 22, 'Himavati, Hansadutta', 'Himavati', [(11, 'Hansadutta', None, None, '')]),
    (104, 10, 'Tamala Krsna', None, [(9, 'Andre de Wet', None, None, 'Letter to: Andre de Wet \u2014 Los Angeles 3 July, 1971 71-07-03\n\n')]),
    (109, 4, 'Kirtanananda', None, [(7, 'Gauracandra Goswami, others', 'December 22nd 1971', 'Bombay', 'Letter to: Gauracandra Goswami, others \u2014 Bombay 22 December, 1971 71-12-22 ')]),
    (125, 26, 'Govinda', None, [(5, 'Gaurasundara', None, None, '')]),
    (140, 7, 'Karandhara', None, [(7, 'Saurabha', None, None, '')]),
    (165, 27, 'Tusta Krsna', None, [(8, 'Unknown', 'August 24th 1976', '', 'Letter to:\n\nLT_760824_B1     Letter Fragment\n\n')]),
    # a circular of 1973 with short letters, numbered in the source; numbers 6 and 11 are not by Srila Prabhupada and stay in it
    (179, 54, 'VARIOUS \u2014 Unknown Place, Unknown Date', None, [(4, 'Aksayananda Maharaja', '', '', ''), (7, 'Pat Keller', '', '', ''), (9, 'Mahati dasi', '', '', ''), (11, 'Tirthanga dasa', '', '', ''), (13, None, '', '', ''),
        (17, 'a devotee', '', '', ''), (23, 'Bhurijana dasa', '', '', ''), (26, 'Ravindra-svarupa', '', '', ''), (29, 'Ramananda', '', '', ''), (31, 'Jagamohini Dasi', '', '', ''), (33, 'Yukio Ogata and Mr. Kugillaty', '', '', '')]),
]


def main():
    folder = os.path.join(sys.argv[1], 'books', 'letters')
    def path(n): return os.path.join(folder, n)
    def read(n):
        with open(path(n), encoding='utf-8') as f: return json.load(f)
    def write(n, data):
        with open(path(n), 'w', encoding='utf-8', newline='') as f: f.write(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    book, made = read('book.json'), 0
    for si, k, now, after, parts in SPLIT:
        name = book['sections'][si]['file']; rows = read(name); r = rows[k]
        if r.get('sheet'): continue                                            # done before
        assert r['heading'] == 'Letter to: ' + now, (si, k, r['heading'])
        ps, before = r['body'].split('\n\n'), r['body']
        ends = [p[0] for p in parts[1:]] + [len(ps)]
        if after: r['heading'] = 'Letter to: ' + after
        keep, new = ps[:parts[0][0]], []
        for (a, title, dated, place, front), z in zip(parts, ends):
            text = '\n\n'.join(ps[a:z])
            if title is None: keep += ps[a:z]; continue
            assert text.startswith(front), (si, k, title); text = text[len(front):]
            assert text and text in before
            x = {}
            if dated is None: x['ref'] = r['ref']
            elif dated: x['ref'] = 'Dated: ' + dated + (' Location: ' + place if place else '')
            x['heading'], x['body'] = 'Letter to: ' + title, text
            new.append(x)
        r['body'] = '\n\n'.join(keep)
        home = [si, k, re.sub(r'^Letter to: ', '', r['heading']) if now[:7] != 'VARIOUS' else 'the circular']
        label = [[si, len(rows) + i, re.sub(r'^Letter to: ', '', x['heading'])] for i, x in enumerate(new)]
        for i, x in enumerate(new): x['sheet'] = [home] + ([] if len(new) > 2 else [l for j, l in enumerate(label) if j != i])
        r['sheet'] = label
        rows += new; made += len(new)
        book['sections'][si]['count'] = len(rows); write(name, rows)
    if not made: print('nothing to separate'); return
    h, find = hashlib.md5(), []
    for si, s in enumerate(book['sections']):
        with open(path(s['file']), 'rb') as f: h.update(f.read())
        find += [dict([('s', si), ('i', i)] + [(x, r[x]) for x in ('ref', 'heading') if r.get(x)]) for i, r in enumerate(read(s['file']))]
    write('search.json', find); book['v'] = h.hexdigest()[:8]; write('book.json', book)
    p = os.path.join(sys.argv[1], 'books', 'index.json')
    with open(p, encoding='utf-8') as f: index = json.load(f)
    for b in index['books']:
        if b['slug'] == 'letters': b['v'] = book['v']
    with open(p, 'w', encoding='utf-8', newline='') as f: f.write(json.dumps(index, ensure_ascii=False, separators=(',', ':')))
    print('%d letters separated, %d in all' % (made, len(find)))


if __name__ == '__main__':
    main()
