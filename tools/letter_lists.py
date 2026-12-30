#!/usr/bin/env python3
"""Lists every letter of Srila Prabhupada by date, place and subject (books/letters/topics.json), for "Transcripts and letters" in the library.

Every letter stays a text of its own, exactly as it is in the source; this tool only reads them.
Place: from "Location:" in the source. When it is missing, the address at the top of the letter is used, but only if another letter or recording
shows that Srila Prabhupada was in that town within four days. Otherwise the letter is listed under "Place not given".
Subject: the sources name none, so it comes from the words of the letter (SUBJECTS): up to four for each letter.

Run by link_lectures.py.
"""
import collections, datetime, re
from place_names import PLACES, place_of, plain

SUBJECTS = [('Chanting the holy names', r'chant\w*|japa|rounds?|beads?|holy names?|offenseless\w*'),
            ('Initiation', r'initiat\w+|sacred thread|gayatri|brahmin\w*'),
            ('Deity worship', r'deit(?:y|ies)|arati|aratis|aratik|murtis?|altar'),
            ('Writing, translating and printing books', r'print\w*|translat\w+|publish\w*|manuscripts?|edit(?:ed|ing|ors?)|composing|layout|proofs?|macmillan|dai nippon'),
            ('Distributing books and magazines', r'distribut\w+|btg|back to godhead|magazines?|sell\w*'),
            ('Preaching and sankirtana', r'preach\w*|sankirtan\w*|kirtan\w*'),
            ('Temples, buildings and land', r'buildings?|land|house|lease|rent|construct\w*|mortgage|architect|property|plot'),
            ('Managing the temples', r'gbc|governing|presidents?|manag\w+|secretar(?:y|ies)'),
            ('Money and accounts', r'\$[\d.,]+|rs\.?|bank|ch[ae]c?que?s?|checks?|accounts?|funds?|loans?|dollars|payment|deposit\w*'),
            ('Marriage and family life', r'marri\w+|wife|wives|husbands?|householders?|grhasthas?|divorce'),
            ('Children and gurukula', r'gurukula|child|children|school'),
            ('Renounced life', r'sannyas\w*|brahmacar\w+|renounced|renunciation|celiba\w+'),
            ('Cows and farms', r'cows?|farm\w*|agricultur\w*|milk|bulls?'),
            ('Prasadam and cooking', r'prasad\w*|cook\w*|foodstuffs?|feasts?|restaurant'),
            ('Festivals', r'festivals?|ratha\w*|rathayatra|janmastami|cars? festival|ceremony|appearance day|pandal'),
            ('Health', r'health|sick\w*|ill|illness|diseases?|doctors?|medicines?|hospital|treatment'),
            ('Travel and visas', r'visas?|immigration|passports?|tickets?|flight|airport|travel\w*|permanent residen\w+'),
            ('The spiritual master', r'spiritual masters?|guru maharaja|disciplic|bona fide'),
            ('Questions of philosophy', r'souls?|supersoul|maya|karma|impersonal\w*|brahman|liberat\w+|material nature|false ego|jivas?|modes'),
            ('Pictures, music and recordings', r'paint\w*|pictures?|records?|albums?|tapes?|film\w*|artists?|photo\w*|dolls?'),
            ('Science and universities', r'scien\w+|darwin|universit\w+|colleges?|students?|professors?|ph\.?d'),
            ('Life members', r'life members?|life membership|membership')]
WORDS = [re.compile(r'(?<![\w$])(?:' + x + r')(?!\w)', re.I) for _, x in SUBJECTS]
MONTHS = {m: i + 1 for i, m in enumerate('January February March April May June July August September October November December'.split())}
OPENING = re.compile(r'(?:My )?[Dd]ear\b')


def field(ref, name):
    m = re.search(name + r': ?(.*?)(?= (?:Type|Dated|Location|Audio file):|$)', re.sub(r'\s+', ' ', ref or '')); return m.group(1).strip() if m else ''


def day(ref):
    m = re.match(r'(\w+) (\d+)\w* (\d{4})$', field(ref, 'Dated'))
    try: return datetime.date(int(m.group(3)), MONTHS[m.group(1)], int(m.group(2)))
    except (AttributeError, KeyError, ValueError): return None


def subjects(body):
    b = plain(body); g = OPENING.search(b[:900]); b = b[g.start():] if g else b
    b = re.sub(r'(?i)please accept my (humble )?(blessings|obeisances)|your ever well-?wisher|(in )?(very )?(good|the best of) health', '', b)
    need = 2 if len(b) < 1800 else 3 if len(b) < 4500 else 4
    count = sorted(((len(w.findall(b)), i) for i, w in enumerate(WORDS)), key=lambda x: (-x[0], x[1]))
    return [i for n, i in count if n >= need][:4] or [i for n, i in count if n][:2]


def letter_place(r, near):
    p = place_of(field(r.get('ref'), 'Location'))
    if p != -1: return p
    head = r.get('heading') or ''
    if not r.get('ref'):                                    # undated: "Letter to: Members \u2014 Bombay", or only the name of a town above the letter
        tail, first = head.split(' \u2014 ')[-1].split(',')[0] if ' \u2014 ' in head else '', (r.get('body') or '').split('\n')[0]
        for x in (tail, first):
            p = place_of(x) if len(x) < 40 else None
            if p is not None and p >= 0: return p
        return -1
    top = r['body'][:900]; g = OPENING.search(top); top = plain(top[:g.start()] if g else top[:300]).lower()
    d = day(r['ref']); at = {}
    for x in range(-4, 5):
        for p in near.get(d.toordinal() + x, ()) if d else ():
            m = list(re.finditer(PLACES[p][2].replace('^', '').replace('$', ''), top)) if PLACES[p][1] else []
            if m: at[p] = m[-1].start()
    names = {PLACES[p][1] for p in at}
    for big, town in (('West Bengal', 'Mayapur'), ('Puri', 'Bhubaneswar'), ('Mathura', 'Vrindavan'), ('Orissa', 'Bhubaneswar')):   # the district is not the town
        if big in names and town in names: at = {p: x for p, x in at.items() if PLACES[p][1] != big}
    return max(at, key=at.get) if at else -1                # the address of the sender comes after the one of the receiver


def shrink(recs, k):
    """The places used in a list, and the numbers in the list changed to them."""
    from place_names import ALSO
    used = sorted({r[k] for r in recs if r[k] >= 0}); n = {p: i for i, p in enumerate(used)}
    for r in recs: r[k] = n.get(r[k], -1)
    return [[PLACES[p][0], PLACES[p][1], (PLACES[p][3] + ' ' + ALSO.get(PLACES[p][0], '')).strip()] for p in used]


def make(letters, near):
    """letters: [(section, place in the section, row)]; near: day -> places known for that day."""
    out, unknown = [], set()
    for si, i, r in letters:
        head, p = re.sub(r'\s+', ' ', r.get('heading') or '').strip(), letter_place(r, near)
        if p is None: unknown.add(field(r.get('ref'), 'Location')); p = -1
        d = day(r.get('ref')); date = '%d %s %d' % (d.day, d.strftime('%B'), d.year) if d else field(r.get('ref'), 'Dated')
        name = re.sub(r'^(Letter|Telegram) to: ', r'\1 to ', head)
        if not date and ' \u2014 ' in name:
            name, _, rest = name.partition(' \u2014 '); m = re.search(r'(?:(?:%s),? )?\d{4}$' % '|'.join(MONTHS), rest); date = m.group().replace(',', '') if m else ''
        out.append([si, i, name, date, p, subjects(r.get('body') or '')])
    return {'subjects': [s for s, _ in SUBJECTS], 'places': shrink(out, 4), 'list': out}, unknown
