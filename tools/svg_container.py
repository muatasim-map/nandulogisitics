"""Isometric 20' container for the company section (V4.2).

Writes the static, fully open state. assets/js/site.js re-draws the two doors and the lift
from the same constants (read from the svg's data-* attributes) as the visitor scrolls.
Keep DOOR_* and the projection in step with ctDoor() in site.js.
"""
import math

S = 58.0                       # px per metre
L, W, H = 6.058, 2.438, 2.591  # ISO 668 1CC external size, metres
C = math.cos(math.radians(30))
LIFT = 0.52                    # metres the box hangs above the floor at the start
POST = 0.1                     # door frame inset
HING = 0.03                    # hinge pin sits just outside the frame
DW = (W - 2 * POST) / 2        # one door leaf
OPEN = 250.0                   # final swing, degrees (leaves end against the side walls)

OX, OY = 0.0, 0.0              # filled in by bounds()


def P(x, y, z):
    return ((x - y) * C * S + OX, (x + y) * 0.5 * S - z * S + OY)


def poly(pts, cls, extra=''):
    d = 'M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in pts) + 'Z'
    return f'<path class="{cls}" d="{d}"{extra}/>'


def quad3(a, b, c, d, cls, extra=''):
    return poly([P(*a), P(*b), P(*c), P(*d)], cls, extra)


def box(x0, y0, z0, dx, dy, dz, top, side, end, slat=True):
    """Visible faces of an axis-aligned box: top, +y face (front-left), +x face (front-right)."""
    x1, y1, z1 = x0 + dx, y0 + dy, z0 + dz
    out = [quad3((x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1), top + ' o'),
           quad3((x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1), side + ' o'),
           quad3((x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1), end + ' o')]
    if slat:  # one plank seam on each side face
        zm = z0 + dz / 2
        a, b = P(x0, y1, zm), P(x1, y1, zm)
        c, d = P(x1, y0, zm), P(x1, y1, zm)
        out.append(f'<path class="seam" d="M{a[0]:.1f} {a[1]:.1f}L{b[0]:.1f} {b[1]:.1f}M{c[0]:.1f} {c[1]:.1f}L{d[0]:.1f} {d[1]:.1f}"/>')
    return ''.join(out)


def _area(side, th):
    t = math.radians(th)
    if side == 'l':
        px, py, dx, dy = L + HING, W + HING, math.sin(t), -math.cos(t)
    else:
        px, py, dx, dy = L + HING, -HING, math.sin(t), math.cos(t)
    a0, a1 = POST + HING, POST + HING + DW
    A = (px + dx * a0, py + dy * a0); B = (px + dx * a1, py + dy * a1)
    pts = [P(A[0], A[1], POST), P(B[0], B[1], POST), P(B[0], B[1], H - POST), P(A[0], A[1], H - POST)]
    return sum(pts[i][0] * pts[(i + 1) % 4][1] - pts[(i + 1) % 4][0] * pts[i][1] for i in range(4))


def door(side, th):
    """One door leaf at swing angle th (deg). side 'l' hinges on the front corner (y=W), 'r' on the back (y=0)."""
    t = math.radians(th)
    if side == 'l':
        px, py, dx, dy = L + HING, W + HING, math.sin(t), -math.cos(t)
    else:
        px, py, dx, dy = L + HING, -HING, math.sin(t), math.cos(t)
    a0, a1 = POST + HING, POST + HING + DW
    z0, z1 = POST, H - POST
    A = (px + dx * a0, py + dy * a0)
    B = (px + dx * a1, py + dy * a1)
    pts = [P(A[0], A[1], z0), P(B[0], B[1], z0), P(B[0], B[1], z1), P(A[0], A[1], z1)]
    area = sum(pts[i][0] * pts[(i + 1) % 4][1] - pts[(i + 1) % 4][0] * pts[i][1] for i in range(4))
    outer = (area > 0) == (_area(side, 0) > 0)
    face = poly(pts, ('c-end' if outer else 'c-din') + ' o')
    bars = ''
    if outer:
        segs = []
        for f in (0.24, 0.74):
            u = a0 + DW * f
            q = (px + dx * u, py + dy * u)
            p0, p1 = P(q[0], q[1], z0 + 0.06), P(q[0], q[1], z1 - 0.06)
            segs.append(f'M{p0[0]:.1f} {p0[1]:.1f}L{p1[0]:.1f} {p1[1]:.1f}')
            # horizontal locking cam handle near mid-lower bar
            h0 = P(q[0], q[1], z0 + 0.52)
            h1 = P(q[0] + dx * 0.14, q[1] + dy * 0.14, z0 + 0.52)
            segs.append(f'M{h0[0]:.1f} {h0[1]:.1f}L{h1[0]:.1f} {h1[1]:.1f}')
        bars = f'<path class="bar" d="{"".join(segs)}"/>'
    return face + bars


def bounds():
    pts = []
    for z in (0, H, H + LIFT):
        for x in (0, L):
            for y in (0, W):
                pts.append(P(x, y, z))
    for th in range(0, int(OPEN) + 1, 5):
        for sd in 'lr':
            t = math.radians(th)
            for a in (0, POST + HING + DW):
                if sd == 'l':
                    x, y = L + HING + math.sin(t) * a, W + HING - math.cos(t) * a
                else:
                    x, y = L + HING + math.sin(t) * a, -HING + math.cos(t) * a
                pts += [P(x, y, 0), P(x, y, H + LIFT)]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


def container_svg():
    global OX, OY
    pad = 18
    x0, y0, x1, y1 = bounds()
    OX, OY = -x0 + pad, -y0 + pad
    vw, vh = x1 - x0 + 2 * pad, y1 - y0 + 2 * pad + 10

    # floor shadow (does not lift)
    sh = poly([P(-0.25, -0.1, 0), P(L + 0.6, -0.1, 0), P(L + 0.6, W + 0.5, 0), P(-0.25, W + 0.5, 0)], 'ct-shadow')

    body = []
    # opening and interior, clipped to the door frame
    op = [P(L, POST, POST), P(L, W - POST, POST), P(L, W - POST, H - POST), P(L, POST, H - POST)]
    clip = 'M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in op) + 'Z'
    inner = [
        quad3((0, 0, 0), (L, 0, 0), (L, 0, H), (0, 0, H), 'c-in1'),          # far long wall
        quad3((0, 0, 0), (0, W, 0), (0, W, H), (0, 0, H), 'c-in2'),          # far end wall
        quad3((0, 0, 0), (L, 0, 0), (L, W, 0), (0, W, 0), 'c-floor'),        # floor
        '<g class="ct-pop" data-pop="0">'
        + box(L - 2.9, 0.2, 0, 1.2, 1.1, 1.45, 'k-d1', 'k-d2', 'k-d3')        # cargo further in
        + box(L - 2.7, 1.45, 0, 1.0, 0.8, 0.9, 'k-d1', 'k-d2', 'k-d3')
        + '</g>',
        '<g class="ct-pop" data-pop="1">'
        + box(L - 1.35, 0.2, 0, 1.15, 1.05, 1.0, 'k-s1', 'k-s2', 'k-s3')      # slate crate
        + '</g>',
        '<g class="ct-pop" data-pop="2">'
        + box(L - 1.3, 0.25, 1.0, 1.05, 0.95, 0.85, 'k-l1', 'k-l2', 'k-l3')   # lime crate on top
        + '</g>',
    ]
    # document carton + paper on the carton lid + lime label on its door-facing side
    cx, cy, cz = L - 0.95, 1.4, 0.62
    carton = [
        box(cx, cy, 0, 0.75, 0.8, 0.62, 'k-w1', 'k-w2', 'k-w3', slat=False),
        quad3((cx + 0.12, cy + 0.12, cz), (cx + 0.6, cy + 0.12, cz), (cx + 0.6, cy + 0.66, cz), (cx + 0.12, cy + 0.66, cz), 'k-paper'),
    ]
    ln = []
    for k in range(3):
        xx = cx + 0.22 + k * 0.12
        a, b = P(xx, cy + 0.2, cz), P(xx, cy + 0.2 + (0.4 if k != 2 else 0.25), cz)
        ln.append(f'M{a[0]:.1f} {a[1]:.1f}L{b[0]:.1f} {b[1]:.1f}')
    carton.append(f'<path class="k-ink" d="{"".join(ln)}"/>')
    carton.append(quad3((L - 0.2, 1.62, 0.18), (L - 0.2, 1.98, 0.18), (L - 0.2, 1.98, 0.44), (L - 0.2, 1.62, 0.44), 'k-tag'))
    inner.append('<g class="ct-pop" data-pop="3">' + ''.join(carton) + '</g>')
    body.append(f'<clipPath id="ct-op"><path d="{clip}"/></clipPath><g clip-path="url(#ct-op)">{"".join(inner)}</g>')

    # shell: roof, long side, end frame (with the opening cut out)
    body.append(quad3((0, 0, H), (L, 0, H), (L, W, H), (0, W, H), 'c-roof o'))
    rr = []
    for k in range(1, 24):
        x = L * k / 24
        a, b = P(x, 0.08, H), P(x, W - 0.08, H)
        rr.append(f'M{a[0]:.1f} {a[1]:.1f}L{b[0]:.1f} {b[1]:.1f}')
    body.append(f'<path class="rib-r" d="{"".join(rr)}"/>')
    body.append(quad3((0, W, 0), (L, W, 0), (L, W, H), (0, W, H), 'c-side o'))
    lt, dk = [], []
    x = 0.22
    while x < L - 0.2:
        a, b = P(x, W, 0.14), P(x, W, H - 0.14)
        lt.append(f'M{a[0]:.1f} {a[1]:.1f}L{b[0]:.1f} {b[1]:.1f}')
        a, b = P(x + 0.09, W, 0.14), P(x + 0.09, W, H - 0.14)
        dk.append(f'M{a[0]:.1f} {a[1]:.1f}L{b[0]:.1f} {b[1]:.1f}')
        x += 0.26
    body.append(f'<path class="rib-l" d="{"".join(lt)}"/><path class="rib-d" d="{"".join(dk)}"/>')
    body.append(quad3((0, W, H - 0.13), (L, W, H - 0.13), (L, W, H), (0, W, H), 'c-rail'))
    body.append(quad3((0, W, 0), (L, W, 0), (L, W, 0.14), (0, W, 0.14), 'c-rail'))
    # painted logo on the long side (affine map of the 400 x 122 image onto the y = W plane)
    lw = 3.0                               # metres of side the logo spans
    s = lw * S / 400
    lx = 0.75
    lz = H / 2 + (122 * lw / 400) / 2 + 0.05
    e, f = P(lx, W, lz)
    body.append(f'<image class="ct-logo" href="assets/img/logo-light-on-dark-400.webp" width="400" height="122" '
                f'transform="matrix({s * C:.4f} {s * 0.5:.4f} 0 {s:.4f} {e:.1f} {f:.1f})"/>')
    # code plate near the doors
    body.append(quad3((L - 1.05, W, 1.95), (L - 0.4, W, 1.95), (L - 0.4, W, 2.2), (L - 1.05, W, 2.2), 'c-plate'))
    # end frame with the opening cut out
    outer = [P(L, 0, 0), P(L, W, 0), P(L, W, H), P(L, 0, H)]
    fr = 'M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in outer) + 'Z' + clip
    body.append(f'<path class="c-end o" fill-rule="evenodd" d="{fr}"/>')
    # lime corner castings on the 7 visible corners
    cc = []
    for (x, y, z) in [(0, W, 0), (L, W, 0), (L, 0, 0), (0, 0, H), (0, W, H), (L, W, H), (L, 0, H)]:
        cx_, cy_ = P(x, y, z)
        cc.append(f'<rect class="c-cc" x="{cx_ - 4.5:.1f}" y="{cy_ - (0 if z else 9):.1f}" width="9" height="9"/>')
    body.append(''.join(cc))

    geo = f'data-s="{S}" data-ox="{OX:.2f}" data-oy="{OY:.2f}"'
    return (f'<svg class="ct" viewBox="0 0 {vw:.0f} {vh:.0f}" role="img" aria-labelledby="ct-t" {geo}>'
            f'<title id="ct-t">Illustration of a 20-foot shipping container with the Nandhu Cargos logo, its rear doors open to show crates and a carton of documents</title>'
            f'<defs><filter id="ct-blur" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="7"/></filter></defs>'
            f'<g class="ct-sh">{sh}</g>'
            f'<g class="ct-lift"><g class="ct-dr-back"><g class="ct-door" data-side="r">{door("r", OPEN)}</g></g>{"".join(body)}'
            f'<g class="ct-dr-front"><g class="ct-door" data-side="l">{door("l", OPEN)}</g></g></g>'
            f'</svg>')


def crane_svg():
    """Isometric gantry crane vignette for the Why section (Item 15); animates on scroll in site.js."""
    return (
        '<svg class="iso-crane" viewBox="0 0 360 220" role="img" aria-labelledby="cr-t">'
        '<title id="cr-t">Illustration of an isometric gantry crane lowering a shipping container</title>'
        '<ellipse class="cr-sh" cx="184" cy="196" rx="124" ry="12"/>'
        '<path class="cr-leg o" d="M62 178L94 64h14L78 178zM244 178L212 64h14l32 114z"/>'
        '<path class="cr-leg2 o" d="M104 160L128 56h12l-22 104zM284 160L254 56h12l30 104z"/>'
        '<path class="cr-beam o" d="M36 52l256-34 26 14-256 34z"/>'
        '<path class="cr-beam2 o" d="M36 52v14l26 14V66zM62 66l256-34v14L62 80z"/>'
        '<g class="cr-trolley">'
        '<path class="cr-cab o" d="M148 44l46-6 14 8-46 6zM148 44v16l14 8V52zM162 52l46-6v16l-46 6z"/>'
        '<g class="cr-drop">'
        '<path class="cr-wire" d="M164 62v46M196 58v46"/>'
        '<path class="cr-spreader o" d="M142 108l58-8 18 10-58 8z"/>'
        '<path class="cr-box-t o" d="M138 118l62-8 24 14-62 8z"/>'
        '<path class="cr-box-l o" d="M138 118v34l24 14v-34z"/>'
        '<path class="cr-box-r o" d="M162 132l62-8v34l-62 8z"/>'
        '<path class="cr-rib" d="M174 132v30M186 130v30M198 129v30M210 127v30"/>'
        '</g></g></svg>'
    )


if __name__ == '__main__':
    print(len(container_svg()))
