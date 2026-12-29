#!/usr/bin/env python3
"""Gives every script and style link a version, e.g. site.js?v=1a2b3c4d, taken from the file's content.
Browsers may then use their saved copy at once and re-check it quietly (see the marked block in _headers), and a changed file is fetched at once because its address changes.

Also gives the site its next version number (VERSION in app-update.js), one step after the one that is online, so running it twice before a push changes nothing.

Run from anywhere before EVERY push, however small, also when only a page, a picture or a book changed:   python tools/stamp_versions.py
Only check, change nothing (used by .github/workflows/site-check.yml):      python tools/stamp_versions.py --check
"""
import glob, hashlib, os, re, sys, urllib.request

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LINK = re.compile(r'((?:src|href)=")(/?)([\w-]+\.(?:js|css))(?:\?v=[0-9a-f]*)?(")')
START, END = '# versions: start (written by tools/stamp_versions.py)', '# versions: end'


def read(path):
    with open(path, encoding='utf-8', newline='') as f:
        return f.read()


def version(name):
    # Windows and GitHub store line ends differently; the version must be the same in both places
    with open(os.path.join(ROOT, name), 'rb') as f:
        return hashlib.sha1(f.read().replace(b'\r\n', b'\n')).hexdigest()[:8]


def guide():
    """The app guide (tour.js) points at things on the member pages: stop if one of them is gone, so the guide is updated with the change."""
    path = os.path.join(ROOT, 'tour.js')
    if not os.path.exists(path):
        return
    for page, quote, target in re.findall(r'\{ p: "([^"]+)", s: (["\'])(.*?)\2,', read(path)):
        html = read(os.path.join(ROOT, page))
        text = html + ''.join(read(os.path.join(ROOT, n)) for n in re.findall(r'src="/?([\w-]+\.js)', html))
        parts = [r'(?<![\w-])' + re.escape(n) + r'(?![\w-])' for n in re.findall(r'[#.]([\w-]+)', re.sub(r'\[[^\]]*\]', '', target))]
        parts += [re.escape('%s="%s"' % x) for x in re.findall(r'\[([\w-]+)="([^"]*)"\]', target)]
        if not all(re.search(p, text) for p in parts):
            sys.exit('App guide: a step points at %s on %s, which is not there any more. Update STEPS in tour.js.' % (target, page))


def app():
    """app-update.js offers the newest Android app: its number must be the versionCode of the app."""
    src, js = os.path.join(ROOT, 'iskcon-juja-project', 'android', 'app', 'build.gradle'), os.path.join(ROOT, 'app-update.js')
    if os.path.exists(src) and os.path.exists(js):
        a, b = re.search(r'versionCode (\d+)', read(src)), re.search(r'NEWEST = (\d+)', read(js))
        if not a or not b or a.group(1) != b.group(1):
            sys.exit('Android app: NEWEST in app-update.js is not the versionCode in build.gradle.')
        name = '1.%d' % (int(a.group(1)) - 1)      # versionCode 4 is version 1.3, 5 is 1.4: always one step at a time
        if "APP = '%s'" % name not in read(os.path.join(ROOT, 'worker', 'index.js')):
            sys.exit('Android app: APP in worker/index.js must be %s.' % name)
        if 'versionName "%s"' % name not in read(src) or 'iskcon-juja-%s.apk' % name not in read(os.path.join(ROOT, '_headers')):
            sys.exit('Android app: versionName in build.gradle and the file name in _headers must be %s.' % name)


def number(check):
    """VERSION in app-update.js: the app's own number (1.4) and a third one that goes up with every push (1.4.1, 1.4.2 ...)."""
    path = os.path.join(ROOT, 'app-update.js')
    find, code = re.compile(r'(var VERSION = ")([\d.]+)(")'), re.compile(r'NEWEST = (\d+)')
    text = read(path)
    here, base = find.search(text).group(2), '1.%d' % (int(code.search(text).group(1)) - 1)
    parts = lambda v: [int(x) for x in (v + '.0').split('.')[:3]]
    if check:
        if parts(here)[:2] != parts(base)[:2]:
            sys.exit('VERSION in app-update.js must begin with %s.' % base)
        return
    try:
        ask = urllib.request.Request('https://portal.iskconjuja.co.ke/app-update.js', headers={'User-Agent': 'Mozilla/5.0'})
        live = find.search(urllib.request.urlopen(ask, timeout=20).read().decode('utf-8'))
    except Exception as e:
        sys.exit('No answer from the site (%s): the next version number is not known. Nothing was changed.' % e)
    live = live.group(2) if live else base
    if parts(live)[:2] == parts(base)[:2]:
        new = '%s.%d' % (base, parts(live)[2] + 1)
    else:
        new = base      # a new app file: 1.5
    if new != here:
        with open(path, 'w', encoding='utf-8', newline='') as f:
            f.write(find.sub(lambda m: m.group(1) + new + m.group(3), text))
    print('Version %s (online now: %s)' % (new, live))


def main():
    guide()
    app()
    number('--check' in sys.argv)
    check, changed, used, plain = '--check' in sys.argv, [], set(), set()

    def save(path, old, new):
        if old == new:
            return
        changed.append(os.path.relpath(path, ROOT))
        if not check:
            with open(path, 'w', encoding='utf-8', newline='') as f:
                f.write(new)

    pages = sorted(glob.glob(os.path.join(ROOT, '*.html'))) + [os.path.join(ROOT, 'nectar', 'index.html')]
    for path in pages:
        in_folder = os.path.basename(os.path.dirname(path)) == 'nectar'

        def link(m):
            name = m.group(3)
            if in_folder and not m.group(2):
                return m.group(0)          # the nectar page's own files are looked after by nectar/sw.js
            if not os.path.exists(os.path.join(ROOT, name)):
                sys.exit('%s links to %s, which does not exist' % (os.path.basename(path), name))
            used.add(name)
            return '%s%s%s?v=%s%s' % (m.group(1), m.group(2), name, version(name), m.group(4))

        old = read(path)
        save(path, old, LINK.sub(link, old))

    # files that another script loads by plain name have no version there, so browsers must keep asking for them
    for path in glob.glob(os.path.join(ROOT, '*.js')):
        if os.path.basename(path) != 'portal-sw.js':
            plain.update(re.findall(r'["\']([\w-]+\.js)["\']', read(path)))

    path = os.path.join(ROOT, '_headers')
    old = read(path)
    nl = '\r\n' if '\r\n' in old else '\n'
    base = re.sub(r'\s*' + re.escape(START) + r'.*?' + re.escape(END), '', old, flags=re.S).rstrip()
    rules = ['/%s%s  Cache-Control: public, max-age=600, stale-while-revalidate=604800' % (n, nl) for n in sorted(used - plain)]
    save(path, old, base + nl * 2 + START + nl + nl.join(rules) + nl + END + nl)

    if check and changed:
        sys.exit('Versions are out of date in: %s\nRun: python tools/stamp_versions.py' % ', '.join(changed))
    print('Updated: ' + ', '.join(changed) if changed else 'All versions are up to date.')


if __name__ == '__main__':
    main()
