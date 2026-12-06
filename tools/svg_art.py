"""Generates the custom SVG artwork used in index.html.

Run once from the project root:  python tools/svg_art.py
It replaces the <!--@art:NAME--> ... <!--/@art:NAME--> blocks in index.html.
The map data comes from tools/map.json (generated from Natural Earth via world-atlas + d3-geo).
"""
import json, re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent

def corrugation(x0, x1, y0, y1, step):
    return ''.join(f'M{x} {y0}V{y1}' for x in range(x0, x1 + 1, step))

def barcode(x, y, h, seed=3):
    import random
    r = random.Random(seed); d = ''; cx = x
    while cx < x + 150:
        w = r.choice([1, 1, 2, 3]); d += f'M{cx} {y}v{h}'; cx += w + r.choice([2, 3, 4])
    return d

G = '<path class="gnd" d="M24 316h432"/>'

ILL = {}

ILL['docs'] = f'''{G}
<rect class="f" x="180" y="62" width="176" height="232"/>
<rect class="f" x="162" y="48" width="176" height="232"/>
<rect class="f" x="144" y="34" width="176" height="232"/>
<text x="164" y="58">INVOICE / PACKING LIST</text>
<path d="M164 70h136"/>
<rect class="a" x="278" y="84" width="24" height="24"/>
<path d="M164 90h96M164 102h70"/>
<rect x="164" y="130" width="14" height="14"/><path class="a" d="M167 137l4 4 8-9"/><path d="M190 137h96"/>
<rect x="164" y="160" width="14" height="14"/><path class="a" d="M167 167l4 4 8-9"/><path d="M190 167h80"/>
<rect x="164" y="190" width="14" height="14"/><path class="a" d="M167 197l4 4 8-9"/><path d="M190 197h104"/>
<rect x="164" y="220" width="14" height="14"/><path d="M190 227h60"/>
<path d="M164 250h52"/><path class="a" d="M226 250c8-14 16 8 24-4s12 6 20-2 10 4 14 0"/>
<path d="M298 20v42a8 8 0 0 1-16 0V30"/>'''

digits = '84798999'
boxes = ''.join(f'<rect x="{116+i*30}" y="122" width="26" height="36"/><text class="big" x="{129+i*30}" y="147" text-anchor="middle">{c}</text>' for i, c in enumerate(digits))
ILL['form'] = f'''{G}
<rect class="f" x="96" y="38" width="288" height="256"/>
<text x="116" y="66">DECLARATION</text><text x="364" y="66" text-anchor="end">FORM 01</text>
<path d="M116 78h248"/>
<text x="116" y="108">HSN TARIFF CODE</text>
<rect class="a" x="111" y="117" width="126" height="46"/>
{boxes}
<path d="M116 186h168M116 202h224M116 218h132"/>
<path d="{barcode(116, 238, 38)}"/>
<path class="a" d="M300 252l12 12 26-28"/>'''

ILL['load-sea'] = f'''{G}
<path d="M240 0v66"/><rect x="230" y="66" width="20" height="22"/>
<path class="a" d="M240 88v12a9 9 0 1 1-9 9"/>
<path class="a" d="M240 112L196 128M240 112l44 16"/>
<rect class="f" x="190" y="128" width="100" height="50"/><path d="M190 128l100 50M290 128l-100 50"/>
<rect class="f" x="60" y="196" width="300" height="114"/>
<path d="{corrugation(76, 344, 206, 300, 14)}"/>
<path d="M60 204h300M60 302h300"/>
<rect class="a" x="56" y="192" width="10" height="10"/><rect class="a" x="354" y="192" width="10" height="10"/>
<rect class="a" x="56" y="304" width="10" height="10"/><rect class="a" x="354" y="304" width="10" height="10"/>
<path d="M360 196l52-18v150l-52-18"/><path d="M376 196v120M392 190v124"/>
<text x="76" y="230">FCL / LCL</text>'''

ILL['load-air'] = f'''{G}
<path d="M300 112c40-30 110-34 160-20v30H300z"/><path d="M412 92l20-56h20l-8 60"/>
<path class="f" d="M96 300V164h200l52 52v84z"/>
<path d="M136 164v136M176 164v136M216 164v136M256 164v136M296 164v136M96 206h222M96 250h252"/>
<rect class="a" x="110" y="178" width="58" height="20"/><text x="139" y="192" text-anchor="middle">ULD</text>
<path d="M84 300h278M84 310h278"/>
<path class="a" d="M60 316v-40h20M384 316v-40h-20"/>'''

ILL['stamp'] = f'''{G}
<g transform="rotate(-5 240 180)">
<rect class="f" x="132" y="44" width="216" height="262"/>
<path d="M154 74h120M154 90h168M154 106h140M154 122h96"/>
<path d="M154 258h76M154 274h120"/>
</g>
<g class="a" transform="rotate(-14 262 182)">
<circle cx="262" cy="182" r="76"/><circle cx="262" cy="182" r="62"/>
<path id="stamp-ring" d="M262 182m-69 0a69 69 0 1 1 138 0a69 69 0 1 1-138 0" stroke="none"/>
<path d="M200 164h124M200 202h124"/>
<text class="ta big" x="262" y="190" text-anchor="middle">CLEARED</text>
<text class="ta"><textPath href="#stamp-ring">CUSTOMS · CHENNAI · CUSTOMS · CHENNAI · CUSTOMS · CHENNAI ·</textPath></text>
</g>'''

stacks = ''
for row, (y, cols) in enumerate([(226, range(8)), (204, range(8)), (182, range(1, 7))]):
    for c in cols:
        cls = ' class="a"' if (row, c) == (1, 5) else ''
        stacks += f'<rect{cls} x="{126+c*37}" y="{y}" width="34" height="20"/>'
ILL['ship'] = f'''<path class="gnd" d="M20 306c20-8 40 8 60 0s40 8 60 0 40 8 60 0 40 8 60 0 40 8 60 0 40 8 60 0 40 8 60 0"/>
<path class="gnd" d="M50 324c20-6 40 6 60 0s40 6 60 0 40 6 60 0 40 6 60 0 40 6 60 0 40 6 60 0"/>
<path class="f" d="M40 248h404l-34 50H72z"/>
<path class="a" d="M58 282h370"/>
<rect class="f" x="68" y="164" width="46" height="84"/><path d="M74 180h34M74 194h34M74 208h34"/>
<rect x="82" y="142" width="18" height="22"/>
{stacks}
<path d="M444 248l-8-18h-20"/>'''

ILL['plane'] = f'''<path class="gnd" d="M24 316h60M110 316h60M196 316h60M282 316h60M368 316h60"/>
<path class="gnd" d="M40 90h70M60 104h90M330 70h80M350 84h60"/>
<path class="f" d="M56 186c0-16 22-26 54-26h250c30 0 62 14 84 26-22 12-54 26-84 26H110c-32 0-54-10-54-26z"/>
<path d="M88 164l-32-74h24l54 72"/>
<path d="M392 176l18 8"/>
<path class="f" d="M204 204l-42 84h30l84-74"/>
<rect class="f" x="200" y="222" width="46" height="18" rx="9"/>
<rect class="a" x="140" y="168" width="46" height="32"/><path class="a" d="M150 184h26"/>
<path d="M230 178h0M250 178h0M270 178h0M290 178h0M310 178h0M330 178h0" class="dots"/>'''

ILL['inspect'] = f'''{G}
<rect class="f" x="96" y="150" width="210" height="160"/>
<rect x="108" y="162" width="186" height="136"/>
<path d="M96 204h210M96 256h210M108 162l186 136"/>
<text x="120" y="190">HSN 8479</text>
<circle class="f a" cx="300" cy="150" r="58"/><circle class="a" cx="300" cy="150" r="46"/>
<path class="a thick" d="M342 192l58 58"/>
<path class="a" d="M278 150l14 14 28-30"/>'''

ILL['truck'] = f'''<path class="gnd" d="M20 316h440"/>
<path class="a" d="M40 330h30M110 330h30M180 330h30M250 330h30M320 330h30M390 330h30"/>
<rect class="f" x="52" y="150" width="270" height="120"/>
<path d="{corrugation(66, 310, 160, 260, 14)}"/>
<path d="M52 158h270M52 262h270"/>
<path d="M44 270h300M44 282h300"/>
<path class="f" d="M334 296V184h62l42 52v60z"/>
<path d="M346 196h44l28 36h-72z"/>
<circle class="f" cx="96" cy="296" r="18"/><circle class="a" cx="96" cy="296" r="6"/>
<circle class="f" cx="138" cy="296" r="18"/><circle class="a" cx="138" cy="296" r="6"/>
<circle class="f" cx="370" cy="296" r="18"/><circle class="a" cx="370" cy="296" r="6"/>
<circle class="f" cx="416" cy="296" r="18"/><circle class="a" cx="416" cy="296" r="6"/>
<text x="68" y="182">DELIVERY TO SITE</text>'''

ill_html = '\n'.join(
    f'<svg class="ill" data-ill="{k}" viewBox="0 0 480 340" aria-hidden="true" focusable="false">{v}</svg>' for k, v in ILL.items())

# ---- dot map ----
M = json.loads((ROOT / 'tools' / 'map.json').read_text())
P = M['P']; cx, cy = P['chennai']
regions = [('me', 'Middle East'), ('eu', 'Europe'), ('sea', 'Southeast Asia'), ('ea', 'East Asia'),
           ('af', 'Africa'), ('au', 'Oceania'), ('na', 'Americas')]
arcs = ''; labels = ''; pkts = ''
for i, (k, name) in enumerate(regions):
    x, y = P[k]
    mx, my = (cx + x) / 2, (cy + y) / 2
    dist = ((x - cx) ** 2 + (y - cy) ** 2) ** .5
    lift = min(160, dist * .38)
    d = f'M{cx} {cy}Q{mx:.1f} {my - lift:.1f} {x} {y}'
    arcs += f'<path class="arc" data-r="{k}" pathLength="1" d="{d}" style="--i:{i}"/>'
    arcs += f'<circle class="end" data-r="{k}" cx="{x}" cy="{y}" r="4"/>'
    # a cargo "packet" travelling the lane: exports go out, imports come in (alternating)
    kp = '0;1' if i % 2 == 0 else '1;0'
    pkts += (f'<circle class="pkt" data-r="{k}" r="3"><animateMotion dur="{2.6 + dist / 260:.2f}s" repeatCount="indefinite" '
             f'keyPoints="{kp}" keyTimes="0;1" calcMode="linear" path="{d}"/></circle>')
    anchor = 'end' if x < cx else 'start'
    dx = -10 if x < cx else 10
    labels += f'<text class="mlabel" data-r="{k}" x="{x+dx}" y="{y+4}" text-anchor="{anchor}">{name.upper()}</text>'
mp = f'''<svg class="worldmap" viewBox="0 30 {M['W']} 470" role="img" aria-labelledby="map-t">
<title id="map-t">Illustrative dot map of the world with lines from Chennai to major trade regions</title>
<path class="dots" d="{M['d']}"/>
<g class="arcs">{arcs}</g>
<g class="pkts">{pkts}</g>
<g class="labels">{labels}</g>
<circle class="pulse" cx="{cx}" cy="{cy}" r="7"/>
<circle class="hub" cx="{cx}" cy="{cy}" r="5"/>
<text class="mlabel hub-l" x="{cx}" y="{cy+28}" text-anchor="middle">CHENNAI</text>
</svg>'''

import sys; sys.path.insert(0, str(ROOT / 'tools'))
from svg_colour import ill_html as colour_ill  # V4: multicolour journey scenes replace the line drawings
from svg_container import container_svg, crane_svg  # V4.2/V4.3: isometric container & crane
ART = {'ill': colour_ill(), 'ct': container_svg(), 'crane': crane_svg(), 'map': mp}
p = ROOT / 'index.html'
s = p.read_text(encoding='utf-8')
for k, v in ART.items():
    s, n = re.subn(rf'<!--@art:{k}-->.*?<!--/@art:{k}-->', lambda m: f'<!--@art:{k}-->{v}<!--/@art:{k}-->', s, flags=re.S)
    print(k, 'replaced' if n else 'MISSING')
p.write_text(s, encoding='utf-8')
