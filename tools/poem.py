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
def dev_lines(s):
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
        m = SPEAKER.match(t)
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
    """returns (dev_with_breaks, rom_with_breaks); unchanged text when unsure"""
    if not dev or '\n' in dev.strip():
        return dev, rom
    lines = dev_lines(dev)
    if not lines: return dev, rom
    if re.sub(r'\s+', '', ''.join(t for t, _ in lines)) != re.sub(r'\s+', '', dev): return dev, rom
    # a speaker named only in the Roman text ("arjuna uvaca") stays as its own first line there
    rom_speaker = ''
    if rom and not SPEAKER.match(lines[0][0]):
        m = re.match(r'^((?:\S+\s+){0,2}?\S*uvāca)\s+', rom)
        if m: rom_speaker, rom = m.group(1), rom[m.end():]
    def build(level):
        """level 2 = cut halves into padas; level 1 = only the safe breaks"""
        atoms = roman_atoms(rom) if rom else []
        use_rom = bool(atoms) and sum(a[1] for a in atoms) == sum(count_syll(t) for t, _ in lines)
        dl, rl, ve = [], [], []; ai = 0; cum = 0
        for t, end in lines:
            s = count_syll(t); cuts = []
            if level == 2 and use_rom and not SPEAKER.match(t):
                if s == 32: cuts = [8, 16, 24]
                elif s % 2 == 0 and 14 <= s <= 28: cuts = [s // 2]
            body = re.sub(r'\s*(॥\s*[०-९0-9\-–.]*\s*॥?|।)\s*$', '', t); tail_mark = t[len(body):]
            ends = dev_syllables(body)
            # where is every cut: (atom index after the cut, dev position)
            pieces_d, pieces_r = [], []; k = ai; c = cum; last_d = 0; last_k = ai; ok = bool(cuts)
            for off in cuts:
                target = cum + off
                while k < len(atoms) and c < target: c += atoms[k][1]; k += 1
                if c != target or k >= len(atoms) or len(ends) < off: ok = False; break
                pos = skip_tail(body, ends[off - 1], atoms[k - 1][2])
                while pos is not None and pos < len(body) and body[pos].isspace(): pos += 1
                if pos is None or pos >= len(body) or not (is_cons(body[pos]) or is_indv(body[pos])): ok = False; break
                pieces_d.append(body[last_d:pos].strip()); pieces_r.append(''.join(a[0] for a in atoms[last_k:k]).rstrip()); last_d = pos; last_k = k
            if ok:
                pieces_d.append(body[last_d:].strip() + tail_mark)
                c2 = c; k2 = k
                while k2 < len(atoms) and c2 < cum + s: c2 += atoms[k2][1]; k2 += 1
                if c2 != cum + s: return None
                pieces_r.append(''.join(a[0] for a in atoms[last_k:k2]).rstrip())
                dl += pieces_d; rl += pieces_r; ve += [False] * (len(pieces_d) - 1) + [end]; ai = k2; cum = c2
                continue
            dl.append(t); ve.append(end)
            if use_rom:
                target = cum + s; k = ai; c = cum
                while k < len(atoms) and c < target: c += atoms[k][1]; k += 1
                if c != target: return None
                rl.append(''.join(a[0] for a in atoms[ai:k]).rstrip()); ai = k; cum = c
        if use_rom and ai != len(atoms): return None
        return dl, (rl if use_rom else None), ve
    res = build(2) or build(1)
    if not res: return dev, (rom_speaker + ' ' + rom).strip() if rom_speaker else rom
    dl, rl, ve = res
    def join(ls):
        out = ''
        for i, l in enumerate(ls):
            out += l
            if i < len(ls) - 1: out += '\n\n' if ve[i] else '\n'
        return out
    d2 = join(dl)
    r2 = join(rl) if rl and len(rl) == len(dl) else rom
    if rom_speaker: r2 = rom_speaker + ('\n' if (rl and len(rl) == len(dl)) else ' ') + r2
    orig_r = (rom_speaker + ' ' + rom).strip() if rom_speaker else rom
    if re.sub(r'\s+', '', d2) != re.sub(r'\s+', '', dev): return dev, orig_r
    if orig_r and re.sub(r'\s+', '', r2) != re.sub(r'\s+', '', orig_r): r2 = orig_r
    return d2, r2
