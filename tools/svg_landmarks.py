"""Isometric stage landmarks for the journey track (V4.2.1).

Generates the five compact isometric SVG landmarks placed inside `.track > .iso`
in index.html (not wrapped in <!--@art:...--> markers):
  01 Enquiry & planning: desk + monitor/phone (key: screen)
  02 Documentation: stack of 3 papers in a tray (key: top sheet)
  03 Cargo handling: gantry frame holding a container (key: container)
  04 Customs clearance: booth with striped barrier arm (key: barrier)
  05 Departure: quay crane (sea) / control tower (air) (key: boom / cab)

Run `python tools/svg_landmarks.py` to print the markup and total byte size.
"""
import math

C = math.cos(math.radians(30))


def iso_proj(ox, oy, s):
    def P(x, y, z):
        return (ox + (x - y) * C * s, oy + (x + y) * 0.5 * s - z * s)
    return P


def fmt(n):
    s = f'{n:.1f}'
    return s[:-2] if s.endswith('.0') else s


def poly(pts, cls):
    d = 'M' + 'L'.join(f'{fmt(x)} {fmt(y)}' for x, y in pts) + 'Z'
    return f'<path class="{cls}" d="{d}"/>'


def box(P, x, y, z, dx, dy, dz, ct, cl, cr):
    x1, y1, z1 = x + dx, y + dy, z + dz
    return (
        poly([P(x, y, z1), P(x1, y, z1), P(x1, y1, z1), P(x, y1, z1)], ct)
        + poly([P(x, y1, z), P(x1, y1, z), P(x1, y1, z1), P(x, y1, z1)], cl)
        + poly([P(x1, y, z), P(x1, y1, z), P(x1, y1, z1), P(x1, y, z1)], cr)
    )


def line(P, a, b, cls):
    p0, p1 = P(*a), P(*b)
    return f'<path class="{cls}" d="M{fmt(p0[0])} {fmt(p0[1])}L{fmt(p1[0])} {fmt(p1[1])}"/>'


def lm_desk():
    """01 Enquiry & planning: desk with monitor and phone."""
    P = iso_proj(24, 38, 10.5)
    out = [
        # legs
        box(P, -1.3, 0.5, 0, 0.25, 0.25, 1.0, 's2', 's1', 's0'),
        box(P, 1.05, 0.5, 0, 0.25, 0.25, 1.0, 's2', 's1', 's0'),
        box(P, 1.05, -0.75, 0, 0.25, 0.25, 1.0, 's2', 's1', 's0'),
        # desktop
        box(P, -1.4, -0.85, 1.0, 2.8, 1.7, 0.22, 's3', 's2', 's1'),
        # monitor stand + bezel
        box(P, -0.25, -0.45, 1.22, 0.45, 0.25, 0.35, 's2', 's1', 's0'),
        box(P, -0.85, -0.55, 1.55, 1.65, 0.25, 1.15, 's2', 's1', 's0'),
        # key: monitor screen (+ glow overlay)
        poly([P(-0.7, -0.28, 1.7), P(0.65, -0.28, 1.7), P(0.65, -0.28, 2.55), P(-0.7, -0.28, 2.55)], 'lm-key lm-scr'),
        poly([P(-0.7, -0.27, 1.7), P(0.65, -0.27, 1.7), P(0.65, -0.27, 2.55), P(-0.7, -0.27, 2.55)], 'lm-glow lm-detail'),
        # desk phone (detail)
        '<g class="lm-detail">' + box(P, 0.55, 0.15, 1.22, 0.55, 0.45, 0.18, 's3', 's1', 's0') + '</g>',
    ]
    return '<svg class="lm lm-1" viewBox="0 0 48 54">' + ''.join(out) + '</svg>'


def lm_docs():
    """02 Documentation: stack of 3 sheets in an isometric tray."""
    P = iso_proj(24, 41, 11.5)
    out = [
        # tray base
        box(P, -1.15, -0.85, 0, 2.3, 1.7, 0.35, 's1', 's0', 's0'),
        # sheet 1 & 2
        box(P, -0.95, -0.7, 0.35, 1.9, 1.4, 0.25, 's2', 's1', 's0'),
        box(P, -0.9, -0.65, 0.65, 1.9, 1.4, 0.25, 's3', 's2', 's1'),
        # key: top sheet fans out when lit
        '<g class="lm-act lm-fan">'
        + poly([P(-0.95, -0.68, 0.96), P(0.95, -0.68, 0.96), P(0.95, 0.72, 0.96), P(-0.95, 0.72, 0.96)], 'lm-key kt')
        + poly([P(-0.95, 0.72, 0.92), P(0.95, 0.72, 0.92), P(0.95, 0.72, 0.96), P(-0.95, 0.72, 0.96)], 'lm-key kl')
        + '<g class="lm-detail">'
        + line(P, (-0.6, -0.3, 0.98), (0.55, -0.3, 0.98), 'lm-ln')
        + line(P, (-0.6, 0.05, 0.98), (0.35, 0.05, 0.98), 'lm-ln')
        + line(P, (-0.6, 0.38, 0.98), (0.5, 0.38, 0.98), 'lm-ln')
        + '</g></g>',
    ]
    return '<svg class="lm lm-2" viewBox="0 0 48 54">' + ''.join(out) + '</svg>'


def lm_gantry():
    """03 Cargo handling: small gantry holding a container."""
    P = iso_proj(24, 43, 10.0)
    out = [
        # back posts & top beam
        box(P, -1.4, -0.5, 0, 0.25, 0.25, 2.7, 's2', 's1', 's0'),
        box(P, 1.15, -0.5, 0, 0.25, 0.25, 2.7, 's2', 's1', 's0'),
        box(P, -1.4, 0.45, 0, 0.25, 0.25, 2.7, 's3', 's2', 's1'),
        box(P, 1.15, 0.45, 0, 0.25, 0.25, 2.7, 's3', 's2', 's1'),
        box(P, -1.5, -0.55, 2.7, 3.0, 1.3, 0.26, 's3', 's2', 's1'),
        # key: suspended container swings slightly
        '<g class="lm-act lm-swing">'
        + '<g class="lm-detail">' + line(P, (-0.5, 0.1, 2.7), (-0.5, 0.1, 1.85), 'lm-wire') + line(P, (0.5, 0.1, 2.7), (0.5, 0.1, 1.85), 'lm-wire') + '</g>'
        + box(P, -0.85, -0.35, 0.75, 1.7, 0.95, 1.1, 'lm-key kt', 'lm-key kl', 'lm-key kr')
        + '<g class="lm-detail">'
        + line(P, (-0.45, 0.6, 0.85), (-0.45, 0.6, 1.75), 'lm-rib')
        + line(P, (0.0, 0.6, 0.85), (0.0, 0.6, 1.75), 'lm-rib')
        + line(P, (0.45, 0.6, 0.85), (0.45, 0.6, 1.75), 'lm-rib')
        + '</g></g>',
    ]
    return '<svg class="lm lm-3" viewBox="0 0 48 54">' + ''.join(out) + '</svg>'


def lm_barrier():
    """04 Customs clearance: booth with striped barrier arm."""
    P = iso_proj(22, 42, 10.5)
    out = [
        # booth body + roof overhang
        box(P, -1.45, -0.65, 0, 1.25, 1.25, 1.75, 's2', 's1', 's0'),
        poly([P(-1.3, 0.61, 0.9), P(-0.35, 0.61, 0.9), P(-0.35, 0.61, 1.45), P(-1.3, 0.61, 1.45)], 's3 lm-detail'),
        box(P, -1.55, -0.75, 1.75, 1.45, 1.45, 0.22, 's3', 's2', 's1'),
        # barrier hinge post
        box(P, -0.1, 0.1, 0, 0.35, 0.35, 0.95, 's2', 's1', 's0'),
        # key: barrier arm lifts ~60 deg when lit
        '<g class="lm-act lm-gate">'
        + box(P, 0.1, 0.18, 0.72, 1.85, 0.18, 0.22, 'lm-key kt', 'lm-key kl', 'lm-key kr')
        + '<g class="lm-detail">'
        + poly([P(0.5, 0.37, 0.72), P(0.85, 0.37, 0.72), P(0.85, 0.37, 0.94), P(0.5, 0.37, 0.94)], 'lm-stripe')
        + poly([P(1.25, 0.37, 0.72), P(1.6, 0.37, 0.72), P(1.6, 0.37, 0.94), P(1.25, 0.37, 0.94)], 'lm-stripe')
        + '</g></g>',
    ]
    return '<svg class="lm lm-4" viewBox="0 0 48 54">' + ''.join(out) + '</svg>'


def lm_quay():
    """05 Sea: quay crane over a berth edge."""
    P = iso_proj(22, 43, 9.5)
    out = [
        # berth plinth edge
        box(P, -1.6, -0.9, 0, 3.2, 1.6, 0.35, 's1', 's0', 's0'),
        # crane legs & cross frame
        box(P, -1.2, -0.4, 0.35, 0.28, 0.28, 2.2, 's2', 's1', 's0'),
        box(P, -1.2, 0.25, 0.35, 0.28, 0.28, 2.2, 's3', 's2', 's1'),
        box(P, -0.2, -0.4, 0.35, 0.28, 0.28, 2.2, 's2', 's1', 's0'),
        box(P, -0.2, 0.25, 0.35, 0.28, 0.28, 2.2, 's3', 's2', 's1'),
        box(P, -1.3, -0.45, 2.55, 1.45, 1.05, 0.35, 's3', 's2', 's1'),
        # key: crane boom lowers slightly when lit
        '<g class="lm-act lm-boom">'
        + box(P, -0.45, -0.15, 2.7, 2.35, 0.35, 0.24, 'lm-key kt', 'lm-key kl', 'lm-key kr')
        + '<g class="lm-detail">'
        + line(P, (-0.5, 0.02, 2.9), (1.75, 0.02, 2.94), 'lm-wire')
        + line(P, (1.4, 0.02, 2.7), (1.4, 0.02, 1.65), 'lm-wire')
        + box(P, 1.15, -0.2, 1.35, 0.55, 0.45, 0.32, 's3', 's2', 's1')
        + '</g></g>',
    ]
    return '<svg class="lm lm-5 lm-sea" viewBox="0 0 48 54">' + ''.join(out) + '</svg>'


def lm_tower():
    """05 Air: airport control tower."""
    P = iso_proj(24, 45, 8.8)
    bx, by = P(0, 0, 4.02)
    out = [
        # base plinth + shaft
        box(P, -0.85, -0.85, 0, 1.7, 1.7, 0.35, 's1', 's0', 's0'),
        box(P, -0.48, -0.48, 0.35, 0.96, 0.96, 2.1, 's2', 's1', 's0'),
        # observation-deck collar under cab
        '<g class="lm-detail">' + box(P, -0.78, -0.78, 2.27, 1.56, 1.56, 0.18, 's3', 's2', 's1') + '</g>',
        # key: flared control cab
        box(P, -0.95, -0.95, 2.45, 1.9, 1.9, 0.72, 'lm-key kt', 'lm-key kl', 'lm-key kr'),
        # cab window mullions (detail)
        '<g class="lm-detail">'
        + line(P, (-0.32, 0.95, 2.48), (-0.32, 0.95, 3.14), 'lm-rib')
        + line(P, (0.32, 0.95, 2.48), (0.32, 0.95, 3.14), 'lm-rib')
        + line(P, (0.95, -0.32, 2.48), (0.95, -0.32, 3.14), 'lm-rib')
        + line(P, (0.95, 0.32, 2.48), (0.95, 0.32, 3.14), 'lm-rib')
        + '</g>',
        # roof cap + radar mast + crossbar
        box(P, -1.05, -1.05, 3.17, 2.1, 2.1, 0.22, 's3', 's2', 's1'),
        '<g class="lm-detail">'
        + line(P, (0, 0, 3.39), (0, 0, 3.95), 'lm-wire')
        + line(P, (-0.42, 0.2, 3.74), (0.42, -0.2, 3.74), 'lm-wire')
        + '</g>',
        f'<circle class="lm-halo" cx="{fmt(bx)}" cy="{fmt(by)}" r="3.6"/>',
        f'<circle class="lm-beacon" cx="{fmt(bx)}" cy="{fmt(by)}" r="2.1"/>',
    ]
    return '<svg class="lm lm-5 lm-air" viewBox="0 0 48 54">' + ''.join(out) + '</svg>'


def build_blocks():
    xs = ['10%', '30%', '50%', '70%', '90%']
    svgs = [lm_desk(), lm_docs(), lm_gantry(), lm_barrier(), lm_quay() + lm_tower()]
    return ''.join(f'<span class="iso-blk" style="--x:{x}">{svg}</span>' for x, svg in zip(xs, svgs))


if __name__ == '__main__':
    html = build_blocks()
    print('Total bytes:', len(html))
    print(html)
