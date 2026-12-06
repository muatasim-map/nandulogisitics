"""Copy the shared chrome (header, mobile menu, footer, call bar, scripts)
from index.html into gallery.html and 404.html, rewriting links for each page.

Run from the project root:  python tools/sync_pages.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
index = (ROOT / 'index.html').read_text(encoding='utf-8')


def block(src, start, end):
    i = src.index(start)
    j = src.index(end, i) + len(end)
    return src[i:j]


SPRITE = ('<svg width="0" height="0" style="position:absolute"', '</svg>')
HEADER = ('<header class="site-header"', '</header>')
MENU = ('<div class="mobile-menu"', '  </div>\n</div>')
FOOTER = ('<footer class="site-footer', '</footer>')
CALLBAR = ('<nav class="callbar"', '</nav>')
SCRIPTS = ('<script src="assets/js/vendor/gsap.min.js"', '<script src="assets/js/site.js" defer></script>')

parts = {k: block(index, *v) for k, v in
         dict(sprite=SPRITE, header=HEADER, menu=MENU, footer=FOOTER, callbar=CALLBAR, scripts=SCRIPTS).items()}


def relink(html, mode):
    # in-page anchors of the home page -> point back to the home page
    def anchor(m):
        target = m.group(1)
        if target in ('main', 'top') or target.startswith(('i-', 'ic-')):  # skip links and icon sprite refs
            return m.group(0)
        return 'href="%s#%s"' % ('./' if mode == 'gallery' else '/', target)
    html = re.sub(r'(?<![\w:-])href="#([\w-]+)"', anchor, html)
    if mode == 'gallery':
        html = html.replace('href="gallery.html"', 'href="gallery.html" aria-current="page"')
    else:
        html = html.replace('href="./"', 'href="/"').replace('href="gallery.html"', 'href="/gallery.html"')
        html = re.sub(r'(src|href)="assets/', r'\1="/assets/', html)
    return html


def sync(name, mode):
    path = ROOT / name
    page = path.read_text(encoding='utf-8')
    for key, (start, end) in dict(header=HEADER, menu=MENU, footer=FOOTER, callbar=CALLBAR).items():
        old = block(page, start, end)
        new = relink(parts[key], mode)
        page = page.replace(old, new, 1)
    # scripts: replace whatever site.js script tags exist with the shared set
    scripts = relink(parts['scripts'], mode)
    page = re.sub(r'(<script src="/?assets/js/vendor/[^"]+" defer></script>\s*)*<script src="/?assets/js/site\.js" defer></script>',
                  lambda m: scripts, page, count=1)
    path.write_text(page, encoding='utf-8')
    print('synced', name)


sync('gallery.html', 'gallery')
sync('404.html', 'notfound')
