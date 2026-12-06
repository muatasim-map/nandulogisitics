# Design & QA notes: Nandhu Cargos V4.3

## What changed in V4.3 (page-wide colour transitions, scroll mark, container payoff)

- **Page-wide colour transitions.** On the home page when GSAP is active, section backgrounds become transparent and `body` carries `--page-bg`, tweening over `0.48 s` via non-pinned `ScrollTrigger`s (`refreshPriority: -1/-2`, below all pins) as each section crosses 52% of the viewport. Foreground, muted, heading, accent and rule tokens are derived from the live background luminance (`L <= 0.181` dark side vs `L > 0.181` light side), keeping WCAG AA contrast (`>= 4.5:1`) at every intermediate colour. Static / reduced-motion fallback keeps the original hard-edge look.
- **Persistent scroll mark (`.page-mark`).** An `aria-hidden`, `pointer-events: none` vertical lime progress rail with a miniature isometric ship glyph sits in the right gutter on desktop (`>= 961px`), updated with transform-only writes from a single `0..max` ScrollTrigger (`refreshPriority: -2`). Below `961px`, it renders as a 3 px horizontal bar below the header (moving to `top: 0` when the header hides), staying clear of the header, `.callbar`, form fields and cursor.
- **Container-synced stats.** The one-shot KPI count-up is replaced by a reversible count-up scrubbed inside `ctRender(p)` as the container doors open (`p = 0.30..0.92`). Exact static values (`25+`, `05`, `04`, `02`) remain in `.sr-only` spans in `index.html`, while `aria-hidden` `.kpi-anim` spans animate visually.
- **Cargo pop.** In `tools/svg_container.py` (regenerated via `tools/svg_art.py`), interior cargo is grouped into four `.ct-pop` layers. Once the doors pass 90°, `ctRender(p)` lifts them (`0.11–0.15 m`, staggered, with stacked lime crate riding cleanly above the slate crate) and settles them back onto the floor by `p = 1`, matching the static geometry.

### V4.3 test results (local, `python -m http.server 8791`)

| Check | Result |
|---|---|
| Viewports (`1440×900`, `1280×720`, `768×1024`, `390×844`) | `0` console/page errors; `scrollWidth == clientWidth` (no horizontal overflow at any width) |
| Colour transitions & midpoint contrast | Verified `#0d0f34` → `#f0ede2` transition; at exact slate midpoint `rgb(122, 122, 136)` foreground contrast is `4.94:1`; at `L = 0.283` (`rgb(145, 144, 153)`), fg `6.43:1`, muted `6.65:1`, accent `6.65:1` |
| Page mark | Moves proportionally on desktop (`top: 92px`, `left: 1400px` at 1440w) and renders as 3 px horizontal bar on tablet/phone with no overlap against header, `.callbar` (`top: 787px`), or forms |
| Stats & cargo pop | Counts `00+..25+`, `00..05`, `00..04`, `00..02` reversibly with container doors; cargo lifts (`-5.6`, `-7.0`, `-8.5`, `-4.9` SVG px) past 90° and settles cleanly to `""` at `p = 1` |
| Existing interactions | Nav anchor (`#faq` top `88px` below `72px` header), Services step (`03 / 05`), Journey click + `ArrowRight` + Air mode, Map hover, Form empty-submit focus (`#f-name`), Mobile menu open/Escape focus return, Gallery filter (`10` items) + lightbox (`1 / 10` → `2 / 10`) + Escape, Reduced motion (`0` pins, final KPIs, `.page-mark` hidden), and No-GSAP (`0` pins, static final KPIs & cargo) all pass |
| Lighthouse, desktop (2 runs) | Performance **99 / 99**, Accessibility **100 / 100**, Best Practices **100 / 100**, SEO **100 / 100** (LCP `0.4 s`, TBT `40–50 ms`, CLS `0.003`) |
| Lighthouse, mobile (2 runs) | Performance **88 / 94**, Accessibility **100 / 100**, Best Practices **100 / 100**, SEO **100 / 100** (LCP `1.8 s`, TBT `440 / 260 ms`, CLS `0`) |

### V4.2.1 stage landmarks (journey track)

- **Five isometric stage landmarks (`tools/svg_landmarks.py`):** Replaced the five plain cubes in `.track > .iso` of `index.html` (`7,786` bytes total, not wrapped in `<!--@art:...-->`) with isometric desk (`01`, key: monitor screen), 3-sheet document tray (`02`, key: top sheet), gantry + container (`03`, key: container), customs booth + striped barrier (`04`, key: barrier arm), and mode-swapped quay crane / control tower (`05`, key: boom / cab via `.journey[data-mode="air"]`).
- **Lit actions & simplified phones:** Toggling `.is-lit` lifts each SVG `-4px`, turns its key part lime with a soft drop-shadow, and plays one CSS transform/opacity transition (screen glow, sheet fan, container swing, 58° barrier lift, boom lower / single beacon blink) that reverses when scrolling back. In `.journey.is-scene-mode` (`<= 960px`), `.lm-detail` hides and outlines thicken to `1.3`; under `prefers-reduced-motion: reduce`, lit landmarks show lime without rising or animating.
- **Verification (`http://127.0.0.1:8791`):**
  - `1440×900`, `1280×720`, `768×1024`, `390×844`: `0` console errors, `0` horizontal overflow, all 5 landmarks aligned above `STAGE 01..05` (`--x: 10%|30%|50%|70%|90%`, `--pos: calc(10% + 80% * var(--v))`), seated on the road's back edge (`blkBottoms` `307/163/142/142` vs `roadTop` `306/162/140/139`), lighting `1 → 5` and reversing cleanly on scroll back. Stage 5 swaps between `.lm-sea` and `.lm-air`; `ArrowRight` keyboard, `Air`/`Sea` toggle, reduced-motion (`0` pins, `transform: none`), and no-GSAP (`0` pins) all pass.
  - **Lighthouse (2 runs each):** Mobile Perf **89 / 89**, A11y **100 / 100**, BP **100 / 100**, SEO **100 / 100** (LCP `2.0 s`, TBT `360 / 350 ms`, CLS `0`). Desktop Perf **89 / 96**, A11y **100 / 100**, BP **100 / 100**, SEO **100 / 100** (LCP `0.4 / 0.5 s`, TBT `240 / 120 ms`, CLS `0.03 / 0.031`).

### V4.3 full pass (items 5–19) additions & test results

- **Scroll sequences & `refreshPriority` chain:** Hero (`5`) → Hero-to-container handoff (`4.6`) → Container (`4.5`) → Services (`4`) → Journey (`3`, blocks adjusted to `8%–92%` / `--pos: calc(8% + 84% * var(--v))`) → Corridors horizontal sequence (`2.5`) → Industries (`2`) → Operations (`1`) → Footer finale (`0.5`, pinned `"Let's clear your cargo"` with `.foot-sheet` slide-up) → Theme bands (`-1`) → Page mark & sync (`-2`).
- **Typography, SVG & micro-details:** Intro loader counts `00` → `25+` on first visit; `.sec-crop .h2` headings drift horizontally inside `overflow: clip`; `.h2` headings shift variable weight (`620 → 800`) on scroll only via `onUpdate`; `#why` includes a scroll-scrubbed isometric gantry crane (`crane_svg()` in `tools/svg_container.py`); container doors add horizontal locking cam handles in Python + JS; `ILL['ship']` adds a lime hull stripe; `#ic-contact`, `#ic-call`, `#ic-mail` added to the SVG sprite; navy/lime scrollbar, magnetic stats, container mouse-tilt, floating service hover previews, `.sec-ticker`, tab-title `visibilitychange`, gallery FLIP lightbox, cross-document `view-transition-name`s, and redesigned `404.html` (`"Back to port"`).
- **Latest Playwright + Lighthouse pass (local `127.0.0.1:8791`, under heavy background CPU load):**
  - Viewports `1440×900`, `1280×720`, `768×1024`, `390×844`: `0` console/page errors, `0` horizontal overflow (`scrollWidth == clientWidth`).
  - All interactions, `404.html`, gallery filter/lightbox, reduced-motion (`0` pins, final KPIs), and no-GSAP (`0` pins, static fallbacks) pass; `#faq` anchor lands at `88px` below the `72px` header.
  - **Lighthouse (A11y / BP / SEO):** **100 / 100 / 100** on all desktop and mobile runs (`CLS 0–0.001`).
  - **Lighthouse Performance (noisy/busy machine):** Mobile **74 / 63** (LCP `2.0–2.4 s`, TBT `960–1,930 ms`), Desktop **56 / 57** (LCP `1.7–1.9 s`, TBT `1,340–1,690 ms`). An A/B desktop run with the new scroll sequences disabled (`ab-3`) also scored **54** (`940 ms` TBT) on the same busy CPU while `gallery.html` scored **99** (`10 ms` TBT). Re-measure on a quiet machine or production Cloudflare Pages host.

**Open items:** Re-measure Lighthouse Performance on a quiet machine / production Cloudflare Pages host. All earlier V4.2 production checklist items (Resend env vars, domain canonical/sitemap, client photo/copy approvals) remain open.


## What changed in V4.2 (isometric container in the company section)

- **Container replaces the flat blueprint.** The "Drg. 01" drawing is gone. In its place is a 3D-style isometric 20′ container (ISO 668 external size: 6,058 × 2,438 × 2,591 mm) drawn in SVG by `tools/svg_container.py`. It has navy and slate ribs, lime corner castings, the Nandhu Cargos logo painted on the long side and a generic code plate.
- **Scroll-driven.** The container holds in place while you scroll. It settles onto its floor shadow, then both rear doors swing open (past 90°, the back leaf passes behind the box) and show tonal crates, one lime crate and a carton with a paper sheet on it. On desktop the stats stay beside it. On phones the container holds above the stats. The caption "Every box tells a story…" stays underneath.
- **Fallbacks.** Without GSAP or with reduced motion, the container shows fully open and still.
- **Illustration only.** It is a drawing. The logo on the side is branding on an illustration and does not claim the company owns containers or equipment. The contents are generic.

### V4.2 test results (local)

| Check | Result |
|---|---|
| Functional suites (qa 14, qa2 5) | All pass. One qa run returned 13 once and 14 in the six reruns; not reproduced |
| Container sizes | Fits the screen at 1440×900, 1280×720 and 390×844 while held; no horizontal overflow at 390, 768, 1280 or 1440 |
| Journey progress | Unchanged, reaches 100% at stage 5 |
| Console | No page errors |
| Performance cost of the container | Neutral. Alternating A/B (6 loads each): median excess long-task time 1023 ms with the container, 1008 ms without; ScrollTrigger refresh 110 vs 109 ms |
| Lighthouse (this session, after the container) | **Not usable as a score.** Desktop 71–83 and mobile 74–76, but the same page with the container switched off also scored 76–86 in interleaved runs, because the machine was heavily loaded. Earlier runs on a quiet machine gave desktop 100 and mobile 95–98 |

**Open item:** re-run Lighthouse on a quiet machine or on the production host to confirm the 90+ target with the container in place.


## What changed in V4.1 (restrained palette, isometric journey track)

- **Isometric journey track.** The flat stage line is now a 3D-style road strip (CSS skew plus an SVG side face). Five raised blocks mark the stages and turn lime as the vehicle passes them. An isometric container ship (a plane in air mode) glides along the road continuously with scroll and reaches the end at stage 5. Phones show the same strip in scene mode.
- **Calmer 2D scenes.** The nine journey scenes use tonal navy and slate, with lime only on the key object of each stage, muted saffron crates and thinner outlines. They are still illustrations, not photos of the company's premises or equipment.
- **Fewer accent colours.** In Services and Industries lime leads, and one muted warm tone replaces the saffron, coral, teal and sky accents.

### V4.1 test results (local)

| Check | Result |
|---|---|
| Functional suites (qa 14, qa2 5) | 19 / 19 pass, no page errors |
| Track progress, at 1440×900, 1280×720, 1536×730 and 390×844 | Blocks light 1 → 5 and progress reaches 100% at stage 5 |
| Horizontal overflow at 390, 768, 1280 and 1440 | None |
| Lighthouse, desktop | 100 / 100 / 100 / 100 (LCP 0.4 s, CLS 0.002) |
| Lighthouse, mobile, two runs | Performance 98 and 95; Accessibility, Best Practices, SEO 100; LCP 1.8 s; TBT 90 and 210 ms |

Mobile performance went from 58–75 under V4 to 95–98 here. Lighthouse varies between runs on this machine, so the V4 figures were probably taken under heavier load. Re-measure on the production host.


## What changed in V4 (colour and scroll-driven sections)

| Area | Change |
|---|---|
| Colour | All photos now show in full colour. The duotone layers are removed. Accent colours (saffron, coral, teal, sky) sit alongside navy and lime. |
| Services | Pinned on every screen. Each scroll step brings in the next service in its accent colour with its real photo. Choosing an item in the list scrolls to its step. |
| Journey | Scroll drives the five stages on every screen. Nine new multicolour flat SVG scenes replace the line drawings (`tools/svg_colour.py`). Sea/Air and Export/Import switches stay, optional. |
| Industries | The four cargo types are pinned, one per scroll step, in their accent colours. |
| Phones | Velocity skew, edge reveals and label scramble are desktop-only, to save time on phones. |

### V4 test results (local)

| Check | Result |
|---|---|
| Interaction suite, 14 checks | All pass |
| Second suite, 5 checks | All pass |
| Console and page errors at 1440, 1280, 768, 390 | None |
| Horizontal overflow | None (`scrollWidth == clientWidth`) |
| Lighthouse, desktop, one run | Performance 99; Accessibility, Best Practices, SEO 100; LCP 0.4 s; TBT 70 ms |
| Lighthouse, mobile, two runs | Performance 75 and 58; Accessibility, Best Practices, SEO 100; LCP 1.8 s and 2.7 s |

**Open performance item.** Mobile performance is **below the 90 target** (58–75). The phone scroll sections and the richer SVG scenes add main-thread work on phones, and the runs were noisy. The next step is to measure a trace on a quiet machine.

## What changed in V3 (scrollytelling direction)

| Area | Change |
|---|---|
| Smooth scrolling | **Lenis 1.3.30** (MIT, vendored with its licence file) runs on the GSAP ticker so ScrollTrigger stays in step. In-page links glide and land below the fixed header. It pauses under the mobile menu and the lightbox, and is off under reduce motion. |
| Intro | Desktop only, first visit per browser session: a loader counts 000 to 100 and wipes up. An inline failsafe clears it after 4 s. |
| Hero stage | On desktop (961 px and up, 700 px tall and up) the hero **pins**. The centre photo (Fig. 02) opens from its frame to full screen, turns from duotone to colour, and a headline lands on it. The hero's headline lines and side frames exit as it opens. |
| Ledger | The "Customs / Sea freight / Air freight / Office" ledger moved into its own dark band below the hero. |
| Cursor | A **global custom cursor**: a dot and a trailing ring. The ring swells over links, and over photos it becomes a lime disc labelled "View" or "Drag". Mouse only. Text fields keep the text cursor. Buttons have a small magnetic pull. |
| Text roll | Links and buttons roll their label up on hover (hover-capable devices only). |
| Velocity | Photos lean with scroll velocity and settle. |
| Sections | Dark chapters (Journey, Operations, Enquiry) open out from the page edges as they arrive. |
| Labels | Section labels decode into place, departure-board style, when a section arrives. |

### V3 test results (local, `python -m http.server`)

| Check | Result |
|---|---|
| Interaction suite, 14 checks (anchors, pinned journey, keyboard, map, services, form, tablet, menu, gallery, reduced motion, no-GSAP) | All pass |
| Second suite, 5 checks (hero reel, operations reel, reveal timing, gallery View cursor, tablet native strip) | All pass |
| Console errors, page errors, failed requests at 1440, 1280, 768 and 390 | None |
| Horizontal overflow at 768 and 390 | None (`scrollWidth == clientWidth`) |
| Lighthouse, desktop preset, 2 runs | Performance 92 and 85; Accessibility, Best Practices, SEO 100; LCP 0.4–0.5 s |
| Lighthouse, mobile (default, 4x CPU), 7 runs of the current build | Performance 73–81; LCP 1.8–1.9 s; TBT 590–1,190 ms |

**Open performance item.** Mobile performance is **below the 90 target** in V3 (73–81), where V2.2 measured 92–99 on the same site. The LCP regression that caused most of the drop is fixed (see below). The rest is total main-thread work (TBT), which I could not bring down:
- Bisecting one feature at a time (Lenis off, the late section effects off, the grain band and hero-zoom markup removed) did not change TBT.
- A build with all JavaScript removed still had TBT near 960 ms, so much of the remaining cost is native style, layout and paint.
- The machine was busy during these runs, which adds noise. A quiet-machine trace is the next step before changing more code.

Issues found and fixed during V3:
1. **Mobile LCP regressed from 1.8 s to 4.5–6.6 s.** The hero fade-ins and clip-path wipes had moved to `backwards` fill, which changed the first paint of the lead paragraph. They are back to the V2.2 form (hidden base state, `forwards` fill). LCP returned to 1.8 s, and a no-JavaScript build confirmed the cause (4.5 s to 1.9 s).
2. **Anchor links landed about 90 px too high.** Lenis already subtracts the root's `scroll-padding-top` for element targets, and my extra offset doubled it. The offset is removed, so the header height is applied once, in CSS.
3. **Gallery "View" cursor check** used the V2.2 class names. The check now uses the V3 cursor classes and passes.
4. **Form labels showed the link cursor** over text fields. Labels are no longer part of the link selector.

## What changed in V2.2

| Area | Change |
|---|---|
| Hero | The inline image in the headline is now a three-frame **photo reel** (crane, steel pipes, machinery) that wipes between frames every 2.8 s. Frames are 840 × 280 crops; two of them load after the page. As you scroll away, the two headline lines **drift apart** in opposite directions. |
| Operations | On desktop the photo strip becomes a **horizontal scroll reel**: the section pins and vertical scrolling moves the photos sideways. Each photo also shifts slightly inside its frame for depth, and an "05 / 08" counter and progress line track position. Tablet and mobile keep the swipe strip. |
| Map | Lime **cargo dots now travel each trade lane**, alternating outbound (export) and inbound (import). They dim with the other lanes when you highlight a region. The CHENNAI label moved so it no longer collides with the Southeast Asia lane. |
| Footer | The giant NANDHU CARGOS wordmark **fills with lime** as you scroll to the end of the page. |
| Cursor and buttons | With a mouse, the main call-to-action buttons are **magnetic**, and photos that open or drag show a lime **"View" / "Drag" cursor**. Touch and keyboard are unaffected. |
| Page transitions | Moving between home and gallery uses a short slide-and-fade **view transition** where the browser supports it. |
| Why / FAQ | Section headings stay **pinned beside** their lists on desktop, and Why rows respond on hover. |

### V2.2 test results (local, after the final changes)

| Check | Result |
|---|---|
| Lighthouse, home, mobile (3 runs) | Performance 99 / 99 / 92, Accessibility 100, Best Practices 100, SEO 100. LCP 1.8 s, CLS 0 |
| Lighthouse, home, desktop | 100 / 100 / 100 / 100 |
| Lighthouse, gallery, mobile | 100 / 100 / 100 / 100 |
| Overflow at 1440 / 768 / 390 (home, gallery, 404), console errors | None |
| Links and asset references (290) | 0 broken |
| Interaction suite (14 checks from V2.1) + 5 new checks: hero reel advances and lazy-loads; ops reel pins and moves sideways; headings below both pinned sections are not revealed early; gallery "View" cursor; tablet keeps the native strip | All pass |

Issues found and fixed in this pass:
- The cursor code reused the variable name the journey uses for its current stage, which threw errors and would have re-rendered the journey on every scroll frame. Renamed it.
- In reel mode, photo captions beyond the right edge were measured against the page's light background and failed the contrast audit. The strip now carries the section's dark background.
- The two pinned sections now get a refresh priority, so the reveal positions of content below them are measured after the pins' added scroll length.

## What changed from V2 to V2.1

V2 was clean but read as a well-made template. V2.1 is an art-direction pass that gives the site its own visual assets and a signature motion system.

| Area | V2 | V2.1 |
|---|---|---|
| Photography | Lightly graded colour photos | A custom **duotone** treatment (ink → navy → paper) on every editorial photo, with the original colour revealed on hover. It turns mixed phone photos into one consistent set. The operations strip stays in full colour on purpose: it is the "real cargo" moment. |
| Custom illustration | None | **Nine line drawings**, generated as SVG, for the shipment journey: document stack, declaration form with an HSN code and barcode, container stuffing, air ULD, "CLEARED" customs stamp, vessel, aircraft, examination, delivery truck. Each one draws itself in. |
| Technical drawing | None | An **ISO 668 20′ container blueprint** (6,058 × 2,438 × 2,591 mm), with side and end elevations, corner castings and dimension lines, on a drafting grid. It draws itself in on scroll. |
| Map | None | A new **"Chennai, connected to the world"** section: a dot-matrix world map built from Natural Earth land data. Arcs run from Chennai to seven trade regions and light up when you hover a region in the list. It is labelled "Illustrative only". |
| Hero | Headline + single photo | An oversized headline with an inline image, a live Chennai (IST) clock and coordinates, a three-photo triptych with parallax, and a rotating "25+ years" badge. |
| Signature interaction | Click-through process | **Scroll-pinned journey** on desktop: scrolling drives the vessel or aircraft along the track through five stages, swapping the illustration, copy and documents. It stays clickable and keyboard-operable. |
| Motion | Fades | Word-by-word heading reveals, a statement that brightens as you read, image parallax, a lime marquee whose speed and direction follow scroll velocity, counting KPIs, wipe-in images, and a giant outline wordmark in the footer. |
| Texture | Flat | A subtle film-grain tile on dark sections. |

Everything still works without JavaScript animation:
- Without GSAP: CSS reveals, a tabbed journey and complete drawings (tested with the GSAP files blocked).
- With `prefers-reduced-motion`: no pinning, splitting, parallax or marquee movement.

## Creative direction: "Manifest"

The site keeps the shipping-document language from V2:
- A 12-column grid with hairline rules.
- Monospace figure and section labels.
- Archivo (variable width) for display and IBM Plex Mono for labels.
- Ink `#0d0f34`, brand lime `#a3d52c`, paper `#f0ede2`, and lime-deep `#4c6609` for text on paper.

V2.1 extends that language into drawings: blueprints, forms and stamps that a customs broker actually handles.

## Content integrity

- **No invented facts.** The only figures are 25+ years and counts of things the site lists: 5 service lines, 4 cargo specialisms, 2 freight modes. The map is labelled as illustrative trade regions, not a route network. The journey is labelled as an illustrative outline.
- **No generated photography.** Image generation was not available, and none was used. The new visuals are SVG drawings and tonal treatments of the company's own photos. They are clearly drawings and diagrams, not presented as photos of the company's facilities.
- **The stock port image** is still captioned "Illustrative image". The duotone does not change its status.
- **Testimonials, timeline and branded stock** stay removed, as decided in V2. Real, approved testimonials can be added later.
- **The form** never shows success unless the backend confirms delivery (`ok: true`).

## Skills and tools actually used

- **Skill:** `agent-skills:frontend-ui-engineering`.
- **Libraries:**
  - GSAP 3.15.1 + ScrollTrigger, vendored from the npm package (GreenSock standard no-charge license, which covers commercial use).
  - `d3-geo`, `world-atlas` and `topojson-client`, used **only at build time** in `tools/map.mjs` to compute the dot map. Nothing from them is shipped.
- **Tools:**
  - Python and Pillow: duotone LUT, grain tile, SVG art generator (`tools/svg_art.py`), page chrome sync (`tools/sync_pages.py`).
  - Playwright-core driving local Chrome: screenshots and the interaction suite.
  - Lighthouse 12 CLI.
- **Not available:** Awwwards/Inspo MCPs and image generation. No third-party skill code was installed.

## Test results (local, `python -m http.server`, after the final changes)

| Check | Result |
|---|---|
| Horizontal overflow at 1440 / 768 / 390 px (home, gallery, 404) | None (`scrollWidth == clientWidth`). The marquee track is wider but clipped by its container. |
| Console errors, page errors, 4xx responses | None |
| Internal links, anchors and asset references (297 checked across all pages and CSS) | 0 broken |
| Lighthouse, home, mobile (several runs; this machine varies) | Performance 90–96 (one outlier run at 86), Accessibility 100, Best Practices 100, SEO 100. LCP 1.7–1.8 s, CLS 0 |
| Lighthouse, home, desktop | 100 / 100 / 100 / 100 |
| Lighthouse, gallery, mobile | 98 / 100 / 100 / 100 |
| Pinned journey: click stage, arrow keys, Sea/Air switch updates the illustration and documents | Pass |
| Corridors map: arcs draw in, hover highlight | Pass |
| Services: hover swaps plate image and number | Pass |
| Enquiry: empty submit focuses first error; without backend shows honest fallback with prefilled mailto | Pass |
| Tablet: journey not pinned (tabbed + autoplay) | Pass |
| Mobile menu: open, focus moves in, Escape closes and returns focus | Pass |
| Gallery: filter (10 container photos), lightbox next, Escape returns focus | Pass |
| Reduced motion: no pin or split, all content revealed, drawings complete | Pass |
| GSAP blocked: journey still works as tabs | Pass |
| Pages Function unit tests (from V2; function unchanged) | Pass |

### Issues found and fixed during the V2.1 refinement passes

1. **Company photos never revealed.** Chrome's IntersectionObserver ignores elements hidden with `clip-path: inset(0 0 100% 0)`. The observer now watches the parent.
2. **Pinned journey overflowed a 900px-tall screen** (1031px of content). Tightened spacing and gave the illustration a height-aware cap. Pinning now requires a viewport at least 760px tall.
3. **Illustrations didn't redraw after switching Export/Import.** Chrome does not restyle descendants matched by a case-sensitive SVG attribute selector (`[pathLength]`) when an ancestor's class changes. Switched to a `.dr` class.
4. **Statement "read-along" contrast.** Unread words started at 14% opacity, which failed contrast. They now start at 50% (78% for the lime words), which keeps them at 3:1 or better for large text.
5. Section labels wrapping awkwardly on mobile. The gallery filter bar left a gap when the header hid. The footer wordmark was too faint.

## Open items before production

1. **Enquiry delivery:** set `RESEND_API_KEY`, `ENQUIRY_TO` and `ENQUIRY_FROM` in Cloudflare Pages (see README).
2. **Domain:** add canonical URLs, an absolute `og:image` and the sitemap line once the domain is confirmed.
3. **Client approvals:**
   - Confirm the operations photos may be published as "from our operations".
   - Confirm the port aerial stock image is licensed.
   - Confirm the illustrative journey wording and the seven trade regions on the map.
4. **What would raise quality further:**
   - A professional photo shoot (2000px+) of the office, team and port work. The duotone hides the limits of the current 750–1000px phone photos, but cannot add detail.
   - Real testimonials with permission.
   - CHA licence number and business hours, if wanted.
