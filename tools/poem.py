# -*- coding: utf-8 -*-
"""Put the line breaks back into verses (Devanagari / Bengali script and the Roman verse text).
Only spaces are replaced by line breaks - no letter is added, removed or changed.
Lines: the speaker ("... uvaca"), then each half verse (up to the danda), and each half verse is cut in two (pada) when the
syllables and the Roman word boundaries agree.  If anything does not agree the verse is left as it was (or with only the safe breaks)."""
import re

VIRAMA = '्্'
IND_V = [(0x0950, 0x0950), (0x0904, 0x0914), (0x0960, 0x0961), (0x0985, 0x0994), (0x09e0, 0x09e1)]
CONS = [(0x0915, 0x0939), (0x0958, 0x095f), (0x0995, 0x09b9), (0x09dc, 0x09df), (0x09ce, 0x09ce)]
MARKS = '़়ँंःঁংঃ:‌‍'   # nukta, candrabindu, anusvara, visarga (also ':'), joiners
def _in(c, rs): o = ord(c); return any(a <= o <= b for a, b in rs)
def is_cons(c): return _in(c, CONS)
def is_indv(c): return _in(c, IND_V)
def is_matra(c): o = ord(c); return 0x093e <= o <= 0x094c or 0x0955 <= o <= 0x0957 or 0x09be <= o <= 0x09cc or o in (0x0962, 0x0963, 0x09e2, 0x09e3, 0x093a, 0x093b, 0x094e, 0x094f)

def dev_syllables(s):
    """-> list of end offsets (just after the vowel and its marks) of every syllable in s"""
    ends, i, n = [], 0, len(s)
    while i < n:
        c = s[i]
        if is_indv(c):
            i += 1
            while i < n and (s[i] in MARKS or is_matra(s[i])): i += 1
            ends.append(i)
        elif is_cons(c):
            j = i + 1
            while j < n and s[j] in '़়‌‍': j += 1
            if j < n and s[j] in VIRAMA: i = j + 1; continue        # consonant with virama: part of a cluster
            i = j
            while i < n and (is_matra(s[i]) or s[i] in MARKS): i += 1
            ends.append(i)
        else: i += 1
    return ends

def skip_tail(s, pos, k):
    """after a syllable ending at pos, skip k consonant+virama pairs (the coda written with a virama)"""
    for _ in range(k):
        j = pos
        if j >= len(s) or not is_cons(s[j]): return None
        j += 1
        while j < len(s) and s[j] in '़়‌‍': j += 1
        if j >= len(s) or s[j] not in VIRAMA: return None
        j += 1
        while j < len(s) and s[j] in '‌‍': j += 1
        pos = j
    return pos

RV = re.compile(r'ai|au|[aāiīuūṛṝḷḹeo]')
RC = re.compile(r'kh|gh|ch|jh|ṭh|ḍh|th|dh|ph|bh|[kgcjṭḍtdpbṅñṇnmyrlvśṣsh]')
def roman_atoms(t):
    """[(text_with_its_separator, syllables, tail_consonants)] cut after each space or hyphen"""
    atoms = []
    for m in re.finditer(r'[^\s\-]+(?:[\s\-]+|$)', t):
        w = m.group(0); core = re.sub(r'[\s\-]+$', '', w); low = core.lower()
        v = list(RV.finditer(low))
        tail = low[v[-1].end():] if v else ''
        tail = re.sub(r"[ṁṃḥ'’‘ʼ]", '', tail)
        atoms.append((w, len(v), len(RC.findall(tail))))
    return atoms

END = re.compile(r'(।|॥\s*[०-९0-9\-–.]*\s*॥?|\|\|[^|]*\|\|)')
SPEAKER = re.compile(r'^(.*?(?:उ|\u0941)वाच)(?=\s|$)')
def dev_lines(s, split_speaker=True):
    """-> list of [text, verse_end?]  (halves, speaker on its own line)"""
    out = []; parts = END.split(s.strip()); cur = ''
    for p in parts:
        if p is None or p == '': continue
        if END.fullmatch(p):
            cur = (cur + ' ' + p).strip() if cur else p
            out.append([cur.strip(), p.startswith('॥') or p.startswith('||')]); cur = ''
        else: cur = p.strip()
    if cur.strip(): out.append([cur.strip(), True])
    res = []
    for t, ve in out:
        m = SPEAKER.match(t) if split_speaker else None
        if m and len(m.group(1)) < len(t) and len(m.group(1).split()) <= 3:
            rest = t[m.end():].strip()
            if rest == '' or (END.fullmatch(rest) and rest == '।'):
                res.append([t, ve]); continue          # the speaker with its own danda stays one line
            res.append([m.group(1).strip(), False]); t = rest
        res.append([t, ve])
    return res

def count_syll(t):
    t2 = re.sub(r'(॥\s*[०-९0-9\-–.]*\s*॥?)|।', '', t)
    return len(dev_syllables(t2))

def poem(dev, rom):
    """returns (dev_with_breaks, rom_with_breaks); unchanged text when unsure.
    Sanskrit: each original line stays whole - it is only cut where the source has its marks (the danda | and the verse end ||),
    the verse number stays with its line, and a blank line separates verses.  Roman text: cut into the pada lines (usually 4),
    with the speaker ("... uvaca") on its own line, where the syllables of the Sanskrit and the Roman words agree."""
    if not dev or '\n' in dev.strip():
        return dev, rom
    lines = dev_lines(dev, split_speaker=False)
    if not lines: return dev, rom
    if re.sub(r'\s+', '', ''.join(t for t, _ in lines)) != re.sub(r'\s+', '', dev): return dev, rom
    def join(ls, ve):
        out = ''
        for i, l in enumerate(ls):
            out += l
            if i < len(ls) - 1: out += '\n\n' if ve[i] else '\n'
        return out
    d2 = join([t for t, _ in lines], [e for _, e in lines])
    if not rom: return d2, rom
    # --- Roman text
    rom_speaker = ''
    if not SPEAKER.match(lines[0][0]):
        m = re.match(r'^((?:\S+\s+){0,2}?\S*uvāca)\s+', rom)
        if m: rom_speaker, rom = m.group(1), rom[m.end():]
    atoms = roman_atoms(rom)
    if not atoms or sum(a[1] for a in atoms) != sum(count_syll(t) for t, _ in lines): return d2, ((rom_speaker + ' ' + rom).strip() if rom_speaker else rom)
    def roman_cuts(pada):
        rl, ve, ai, cum = [], [], 0, 0
        if rom_speaker: rl.append(rom_speaker); ve.append(False)
        def take(upto):
            nonlocal ai, cum
            k = ai; c = cum
            while k < len(atoms) and c < upto: c += atoms[k][1]; k += 1
            if c != upto: return None
            txt = ''.join(a[0] for a in atoms[ai:k]).rstrip(); ai, cum = k, c; return txt
        for t, end in lines:
            s = count_syll(t); sp = SPEAKER.match(t); sps = count_syll(sp.group(1)) if sp and len(sp.group(1)) < len(t) else 0
            rest = s - sps; parts = []
            if sps: parts.append(sps)
            if pada and rest % 2 == 0 and 14 <= rest <= 28: parts += [rest // 2, rest // 2]
            elif pada and rest == 32: parts += [8, 8, 8, 8]
            elif rest: parts.append(rest)
            for n, ps in enumerate(parts):
                x = take(cum + ps)
                if x is None: return None
                rl.append(x); ve.append(end if n == len(parts) - 1 else False)
        return (rl, ve) if ai == len(atoms) else None
    res = roman_cuts(True) or roman_cuts(False)
    orig_r = (rom_speaker + ' ' + rom).strip() if rom_speaker else rom
    if not res: return d2, orig_r
    r2 = join(*res)
    if re.sub(r'\s+', '', r2) != re.sub(r'\s+', '', orig_r): return d2, orig_r
    return d2, r2
