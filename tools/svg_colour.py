"""Flat illustrations for the shipment journey (V4.1: restrained navy/slate palette, lime on the key object).

Imported by tools/svg_art.py, which writes them into the <!--@art:ill--> block of index.html.
Each scene is 480 x 340. Groups with class "pp" pop in one after another (CSS custom property --k);
elements with class "idle" carry a gentle looping motion. Colours come from classes styled in site.css:
  k0 ink · kn navy · kl lime · ks saffron · kc coral · kt teal · kb sky · kp paper · kw white · kg backdrop
"o" adds the bold ink outline; "ln" is a chunky text line; "sh" is the ground shadow.
These are drawings, not depictions of the company's own premises or equipment.
"""


def pp(k, body, extra=''):
    return f'<g class="pp{extra}" style="--k:{k}">{body}</g>'


BACK = ('<circle class="kg" cx="240" cy="168" r="146"/>'
        '<ellipse class="sh" cx="240" cy="306" rx="168" ry="9"/>')


def sparkle(x, y, cls='kl', s=1.0):
    d = f'M{x} {y - 9 * s}L{x + 2.5 * s} {y - 2.5 * s}L{x + 9 * s} {y}L{x + 2.5 * s} {y + 2.5 * s}L{x} {y + 9 * s}L{x - 2.5 * s} {y + 2.5 * s}L{x - 9 * s} {y}L{x - 2.5 * s} {y - 2.5 * s}Z'
    return f'<path class="{cls}" d="{d}"/>'


def container(x, y, w, h, cls, ribs=10):
    step = w / (ribs + 1)
    ribs_d = ''.join(f'M{x + step * (i + 1):.1f} {y + 8}V{y + h - 8}' for i in range(ribs))
    return (f'<rect class="{cls} o" x="{x}" y="{y}" width="{w}" height="{h}" rx="3"/>'
            f'<path class="rib" d="{ribs_d}"/>')


def doc(x, y, w, h, head, rot=0, lines=4):
    ln = ''.join(f'M{x + 16} {y + 52 + i * 22}h{(w - 40) * (1 - (i % 3) * .22):.0f}' for i in range(lines))
    return (f'<g transform="rotate({rot} {x + w / 2} {y + h / 2})">'
            f'<rect class="kp o" x="{x}" y="{y}" width="{w}" height="{h}" rx="6"/>'
            f'<path class="{head}" d="M{x + 1.5} {y + 30}V{y + 7}a5.5 5.5 0 0 1 5.5-5.5h{w - 14}a5.5 5.5 0 0 1 5.5 5.5V{y + 30}Z"/>'
            f'<path class="ln" d="{ln}"/></g>')


ILL = {}

# 01 · Enquiry & planning: fanned documents, a question in a chat bubble, a pencil
ILL['docs'] = BACK + ''.join([
    pp(0, doc(118, 86, 132, 178, 'kt', -10)),
    pp(1, doc(176, 70, 132, 178, 'kc', 2)),
    pp(2, doc(232, 92, 132, 178, 'kl', 11)),
    pp(3, '<path class="key o" d="M318 46h96a14 14 0 0 1 14 14v42a14 14 0 0 1-14 14h-58l-22 18 4-18h-20a14 14 0 0 1-14-14V60a14 14 0 0 1 14-14z"/>'
          '<circle class="k0" cx="343" cy="81" r="6"/><circle class="k0" cx="366" cy="81" r="6"/><circle class="k0" cx="389" cy="81" r="6"/>', ' idle bob'),
    pp(4, '<g transform="rotate(38 120 220)"><rect class="ks o" x="62" y="210" width="118" height="20" rx="3"/>'
          '<path class="kc o" d="M180 210l22 10-22 10z"/><rect class="kn o" x="52" y="210" width="14" height="20" rx="3"/></g>'),
    pp(5, sparkle(96, 92, 'kl') + sparkle(420, 170, 'kb', .8) + sparkle(300, 286, 'ks', .7)),
])

# 02 · Documentation: declaration on a clipboard, ticked fields, barcode, magnifier
bars = ''.join(f'M{196 + i * 6 + (i % 3)} 250v22' for i in range(16))
ILL['form'] = BACK + ''.join([
    pp(0, '<rect class="kn o" x="160" y="40" width="168" height="252" rx="12"/>'
          '<rect class="kp o" x="174" y="62" width="140" height="218" rx="4"/>'
          '<rect class="kw o" x="210" y="30" width="68" height="26" rx="6"/>'),
    pp(1, '<text class="tx" x="186" y="86">SHIPPING BILL</text>'
          '<rect class="key" x="186" y="98" width="116" height="10" rx="5"/>'),
    pp(2, ''.join(f'<rect class="kw o" x="186" y="{120 + i * 30}" width="18" height="18" rx="3"/>'
                  f'<path class="ln" d="M214 {129 + i * 30}h{78 - (i % 2) * 22}"/>' for i in range(4))
          + ''.join(f'<path class="tick" d="M189 {129 + i * 30}l5 5 9-11"/>' for i in range(3))),
    pp(3, f'<path class="bar" d="{bars}"/>'),
    pp(4, '<g transform="rotate(-24 360 200)"><circle class="kw o" cx="360" cy="168" r="40"/>'
          '<circle class="kt" cx="360" cy="168" r="30" opacity=".35"/>'
          '<rect class="kt o" x="352" y="206" width="16" height="64" rx="6"/></g>', ' idle sway'),
    pp(5, '<g transform="rotate(-30 112 240)"><rect class="kc o" x="70" y="230" width="92" height="16" rx="8"/>'
          '<path class="k0" d="M162 232l14 6-14 6z"/></g>' + sparkle(372, 88, 'kl') + sparkle(108, 120, 'ks', .8)),
])

# 03a · Cargo handling, sea: forklift taking a crate into an open container
ILL['load-sea'] = BACK + ''.join([
    pp(0, container(196, 128, 236, 170, 'key', 11)
          + '<rect class="k0" x="206" y="138" width="60" height="150" rx="2" opacity=".55"/>'
          + '<path class="key o" d="M196 132l-26-14v184l26-4z"/>'),
    pp(1, '<rect class="crate o" x="214" y="232" width="44" height="58" rx="2"/><path class="slat" d="M214 252h44M214 270h44"/>'),
    pp(2, '<g class="idle push"><rect class="ks o" x="44" y="206" width="96" height="70" rx="8"/>'
          '<path class="ks o" d="M58 206v-56h56l12 56"/><rect class="kb" x="70" y="160" width="40" height="38" rx="3" opacity=".7"/>'
          '<rect class="k0" x="140" y="132" width="8" height="160"/>'
          '<rect class="k0" x="140" y="282" width="52" height="8" rx="2"/>'
          '<rect class="crate o" x="148" y="226" width="48" height="56" rx="2"/><path class="slat" d="M148 244h48M148 264h48"/>'
          '<circle class="k0" cx="72" cy="284" r="18"/><circle class="kp" cx="72" cy="284" r="7"/>'
          '<circle class="k0" cx="124" cy="286" r="14"/><circle class="kp" cx="124" cy="286" r="5"/></g>'),
    pp(3, '<text class="tx" x="290" y="160">NCPL 207341</text>' + sparkle(408, 92, 'kl') + sparkle(76, 110, 'kb', .8)),
])

# 03b · Cargo handling, air: boxes into an air-cargo ULD in front of a tail fin
ILL['load-air'] = BACK + ''.join([
    pp(0, '<path class="kn o" d="M330 296l40-196h44l-6 196z"/><path class="kl" d="M360 150h46l-3 18h-47z"/>'),
    pp(1, '<path class="key o" d="M120 296V150h170l40 52v94z"/><path class="rib" d="M150 164v122M180 164v122M210 164v122M240 164v122M270 164v122"/>'),
    pp(2, '<rect class="kw o" x="136" y="236" width="56" height="52" rx="3"/><rect class="ks" x="150" y="254" width="28" height="10" rx="2"/>'
          '<rect class="kw o" x="200" y="216" width="70" height="72" rx="3"/><rect class="kc" x="214" y="236" width="42" height="12" rx="2"/>'
          '<rect class="kw o" x="164" y="190" width="58" height="46" rx="3"/><path class="tick" d="M182 214l7 7 13-15"/>'),
    pp(3, '<rect class="k0" x="100" y="294" width="250" height="8" rx="4"/>'
          '<circle class="ks o" cx="128" cy="304" r="9"/><circle class="ks o" cx="318" cy="304" r="9"/>'),
    pp(4, sparkle(96, 120, 'kl') + sparkle(430, 230, 'ks', .8) + '<text class="tx" x="140" y="176">ULD · AKE</text>'),
])

# 04 · Customs clearance: stamp lands on the declaration, cleared badge
ILL['stamp'] = BACK + ''.join([
    pp(0, doc(150, 104, 190, 186, 'kb', -4, 5)),
    pp(1, '<g transform="rotate(-12 246 214)"><circle class="stampc" cx="246" cy="214" r="54"/>'
          '<circle class="stampc thin" cx="246" cy="214" r="44"/>'
          '<text class="stx" x="246" y="221" text-anchor="middle">CLEARED</text></g>'),
    pp(2, '<g class="idle press"><rect class="kc o" x="300" y="22" width="40" height="70" rx="18"/>'
          '<rect class="kn o" x="290" y="88" width="60" height="16" rx="4"/>'
          '<rect class="kl o" x="282" y="102" width="76" height="22" rx="4"/></g>'),
    pp(3, '<circle class="kl o" cx="378" cy="226" r="34"/><path class="tick big" d="M362 226l11 11 21-24"/>'),
    pp(4, sparkle(110, 92, 'ks') + sparkle(420, 140, 'kb', .8) + sparkle(130, 270, 'kl', .7)),
])

# 05a · Departure, sea: container ship on waves
stack = ''
cols = ['kn', 'kt', 'ks', 'kb', 'key', 'kn', 'kt', 'kb']
for i in range(8):
    stack += f'<rect class="{cols[i]} o" x="{150 + i * 30}" y="186" width="28" height="24" rx="2"/>'
for i in range(6):
    stack += f'<rect class="{cols[(i + 3) % 8]} o" x="{180 + i * 30}" y="160" width="28" height="24" rx="2"/>'
ILL['ship'] = BACK + ''.join([
    pp(0, '<circle class="ks" cx="372" cy="86" r="30"/>'),
    pp(1, '<g class="idle bob">' + stack
          + '<path class="kn o" d="M92 210h312l-34 62H122z"/><path class="kc" d="M114 254h270l-12 18H122z"/>'
          + '<path class="key" d="M104 236h284l-6 10H108z"/>'
          + '<rect class="kw o" x="100" y="146" width="44" height="64" rx="3"/><rect class="kb" x="108" y="156" width="28" height="10" rx="2"/>'
          + '<rect class="kn o" x="112" y="118" width="16" height="30" rx="2"/></g>'),
    pp(2, '<path class="wave kt" d="M40 278c20-10 40 10 60 0s40 10 60 0 40 10 60 0 40 10 60 0 40 10 60 0 40 10 60 0 40 10 60 0v28H40z"/>'
          '<path class="wave2" d="M60 296c14-6 28 6 42 0M190 300c14-6 28 6 42 0M330 294c14-6 28 6 42 0"/>'),
    pp(3, '<path class="gull" d="M196 82q8-8 16 0q8-8 16 0M246 104q6-6 12 0q6-6 12 0"/>'),
])

# 05b · Departure, air: cargo aircraft climbing through clouds
ILL['plane'] = BACK + ''.join([
    pp(0, '<circle class="ks" cx="380" cy="84" r="26"/>'
          '<path class="kw cloud" d="M70 250a22 22 0 0 1 40-12a26 26 0 0 1 48 8a18 18 0 0 1 2 36H76a16 16 0 0 1-6-32z"/>'),
    pp(1, '<g class="idle drift"><g transform="rotate(-14 240 170)">'
          '<path class="kw o" d="M90 170c0-14 16-24 40-24h196c34 0 58 10 70 24-12 14-36 24-70 24H130c-24 0-40-10-40-24z"/>'
          '<path class="kn o" d="M110 148l-22-54h30l42 54z"/><path class="kl" d="M100 112h24l10 14h-26z"/>'
          '<path class="kb o" d="M214 176l-46 66h34l78-66z"/><path class="kb o" d="M226 160l-30-40h24l52 40z"/>'
          '<path class="kb" d="M370 160c10 2 18 6 24 10h-30z"/>'
          + ''.join(f'<circle class="kn" cx="{180 + i * 26}" cy="166" r="5"/>' for i in range(7))
          + '<rect class="ks" x="180" y="182" width="140" height="6" rx="3"/></g></g>'),
    pp(2, '<path class="trail" d="M70 222h34M50 206h44M80 238h22"/>'
          '<path class="kw cloud" d="M330 268a18 18 0 0 1 32-8a22 22 0 0 1 40 8a14 14 0 0 1 0 28h-68a14 14 0 0 1-4-28z"/>'),
    pp(3, sparkle(300, 70, 'kl') + sparkle(130, 80, 'kb', .8)),
])

# Import · Duty & examination: open crate under a magnifier, duty in rupees
ILL['inspect'] = BACK + ''.join([
    pp(0, '<path class="crate o" d="M110 190h180v104H110z"/><path class="slat" d="M110 222h180M110 258h180M150 190v104M250 190v104"/>'
          '<path class="crate o" d="M110 190l-26-34h180l26 34z"/>'),
    pp(1, '<rect class="kb o" x="140" y="150" width="50" height="44" rx="3"/><rect class="kc o" x="196" y="140" width="44" height="54" rx="3"/>'
          '<rect class="kl o" x="244" y="160" width="36" height="34" rx="3"/>'),
    pp(2, '<g class="idle sway"><circle class="kw o" cx="300" cy="120" r="46"/><circle class="kt" cx="300" cy="120" r="35" opacity=".35"/>'
          '<rect class="kt o" x="330" y="150" width="18" height="70" rx="7" transform="rotate(-40 339 185)"/></g>'),
    pp(3, ''.join(f'<ellipse class="ks o" cx="378" cy="{290 - i * 14}" rx="34" ry="10"/>' for i in range(5))
          + '<circle class="ks o" cx="378" cy="206" r="26"/><text class="rup" x="378" y="216" text-anchor="middle">&#8377;</text>'),
    pp(4, sparkle(96, 96, 'kl') + sparkle(410, 120, 'kb', .8)),
])

# Import · Delivery: truck with a container heading to a factory
ILL['truck'] = BACK + ''.join([
    pp(0, '<path class="kn o" d="M300 290V150l30 20v-20l30 20v-20l30 20v120z"/>'
          '<rect class="ks" x="316" y="200" width="22" height="22" rx="2"/><rect class="ks" x="352" y="200" width="22" height="22" rx="2"/>'
          '<rect class="kn o" x="372" y="110" width="14" height="48"/>'
          '<circle class="kt o" cx="116" cy="200" r="34"/><rect class="k0" x="112" y="226" width="8" height="64"/>'
          '<circle class="kl o" cx="76" cy="230" r="22"/><rect class="k0" x="73" y="246" width="6" height="44"/>'),
    pp(1, '<rect class="road" x="20" y="290" width="440" height="16"/><path class="lane" d="M40 298h40M120 298h40M200 298h40M280 298h40M360 298h40"/>'),
    pp(2, '<g class="idle roll">' + container(108, 196, 170, 74, 'key', 9)
          + '<rect class="k0" x="104" y="268" width="240" height="10" rx="3"/>'
          + '<path class="kc o" d="M280 208h40l26 30v40h-66z"/><path class="kb" d="M292 218h24l16 20h-40z"/>'
          + ''.join(f'<circle class="k0" cx="{x}" cy="286" r="14"/><circle class="kp" cx="{x}" cy="286" r="5"/>' for x in (140, 178, 302, 330))
          + '</g>'),
    pp(3, sparkle(240, 92, 'kl') + sparkle(420, 100, 'kb', .8) + '<text class="tx" x="128" y="236">NCPL</text>'),
])


ORDER = ['docs', 'form', 'load-sea', 'load-air', 'stamp', 'ship', 'plane', 'inspect', 'truck']


def ill_html():
    return '\n'.join(
        f'<svg class="ill" data-ill="{k}" viewBox="0 0 480 340" aria-hidden="true" focusable="false">{ILL[k]}</svg>'
        for k in ORDER)
