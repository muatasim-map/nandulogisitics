# Nandhu Cargos Private Limited: website (V4.3)

A static website built from HTML, CSS and vanilla JavaScript, with GSAP + ScrollTrigger and Lenis (smooth scrolling) vendored locally for motion. There is no build step. One optional Cloudflare Pages Function sends enquiries by email.

The original website is untouched in `../nandhu-current-fix/`, with a ZIP copy at `../nandhu-cargos-scroll-bar-responsive.zip`.

## Structure

```
index.html            Home: hero, company, services, shipment journey, corridors map,
                      industries, operations, why us, FAQ, enquiry
gallery.html          Filterable photo gallery (35 operations photos) with a keyboard/swipe lightbox
404.html              Not-found page (Cloudflare Pages serves it automatically)
assets/css/site.css   The whole design system (tokens at the top)
assets/js/site.js     Menu, reveals, services, journey, map, motion, form, gallery
assets/js/vendor/     GSAP 3.15 + ScrollTrigger (GreenSock standard no-charge license, see GSAP-README.md)
                      Lenis 1.3 smooth scrolling (MIT, see LENIS-LICENSE.txt)
assets/fonts/         Archivo (variable) + IBM Plex Mono, self-hosted (SIL OFL)
assets/photos/        Company operations photos (full size, thumb/, and colour hero crops)
assets/img/           Header logos, port image, grain texture, icons, social share image
assets/brand/         Full-size logo files (for dark and light backgrounds)
functions/api/enquiry.js   Cloudflare Pages Function: POST /api/enquiry
tools/                Generators for the custom SVG art (not deployed content; safe to keep or exclude)
_headers              Cache and security headers for Cloudflare Pages
screenshots/          Final desktop, tablet and mobile screenshots
```

## Run locally

```powershell
python -m http.server 8000
```

Then open http://localhost:8000. The enquiry form needs the Pages Function, so locally it shows its email/phone fallback. To test the function too, use Wrangler:

```powershell
npx wrangler pages dev .
```

## Deploy (Cloudflare Pages)

1. Create a Pages project and connect this folder's repository, or use direct upload. There is no build command, and the output directory is the project root.
2. **Enable real enquiry delivery** (recommended). Under *Settings → Environment variables*, add:
   - `RESEND_API_KEY`: an API key from [resend.com](https://resend.com) (the free tier is enough)
   - `ENQUIRY_TO`: the inbox that receives enquiries, e.g. `nandhucargos7@gmail.com`
   - `ENQUIRY_FROM`: a sender on a domain verified in Resend, e.g. `Nandhu Cargos Website <enquiries@your-domain.in>`
3. Redeploy. Until these variables are set, the form never claims success. Instead it shows "We could not send this online" with a prefilled email button and a call button.
4. When the domain is known:
   - Add `<link rel="canonical">` to the pages.
   - Change `og:image` to an absolute URL.
   - Uncomment the `Sitemap:` line in `robots.txt`.

## Editing content

- Text lives directly in `index.html`. The shipment-journey steps, and which illustration each step shows, are the `DATA` object in `assets/js/site.js`.
- Colours, type scale and spacing are CSS custom properties at the top of `site.css`.
- To add a gallery photo, add a `.g-item` button in `gallery.html` with `data-c` set to `mach`, `cont`, `hand` or `pack`, plus `data-full` and `data-cap`.

## Editing the custom art and shared chrome

- **Journey illustrations, the isometric container and world map** are generated into `index.html` between `<!--@art:…-->` markers. Edit `tools/svg_art.py` (container: `tools/svg_container.py`), then run `python tools/svg_art.py`. The dot-map data is `tools/map.json`, produced by `tools/map.mjs` from Natural Earth land data (`d3-geo` + `world-atlas`, public domain).
- **Header, mobile menu, footer and call bar** are authored in `index.html`. After changing them, run `python tools/sync_pages.py` to copy them into `gallery.html` and `404.html` with the right links.

- **Hero inline reel:** the three 3:1 crops are `assets/photos/h-p09.webp`, `h-p26.webp` and `h-p32.webp` (840 × 280 px). The second and third load only after the page has loaded.

## Motion and accessibility

- **Smooth scrolling:** Lenis runs on the GSAP ticker so ScrollTrigger stays in step. In-page links glide and land below the fixed header. Lenis pauses while the mobile menu or the lightbox is open. It is off under *reduce motion*.
- **Intro:** on desktop, on the first visit of each browser session only, a short loader counts up and wipes away. It is skipped on small screens and under *reduce motion*, and an inline failsafe clears it after 4 seconds.
- **Colour (V4.1):** photos show in full colour. Navy and lime lead, with one muted warm accent. No duotone.
- **Scroll-driven sections (V4):** Services, the Journey and Industries hold in place on every screen, and each scroll step brings in the next item. Choosing an item in the list scrolls to its step. On phones the Journey shows its stage area and the stages step through as you scroll.
- **Company container (V4.2 / V4.3):** an isometric 20′ container holds in place while its rear doors swing open on scroll, showing generic crates and a document carton. Past 90°, the crates and carton pop upward slightly (staggered) and settle, while the four KPI figures beside it (`25+`, `05`, `04`, `02`) scrub up from `0` reversibly with the same scroll progress (screen readers receive the static `.sr-only` final strings). Door locking bars include horizontal cam handles mirrored between `tools/svg_container.py` and `ctRender()`, and on desktop mouse devices the stage tilts slightly with pointer movement.
- **Page-wide colour transitions, scroll sequences & view transitions (V4.3):** on home, `--page-bg` crossfades over `0.48 s` as each section crosses ~52% of the viewport with luminance-derived WCAG AA text/accent tokens. A decorative `.page-mark` rail with an isometric ship (desktop) or top bar (phones) tracks full-page scroll progress. On desktop, the intro loader counts `00` → `25+`, the hero hands its photo over to the container, `#corridors` pins for a horizontal map sequence (`refreshPriority: 2.5`), `#why` animates an isometric gantry crane vignette (`crane_svg()`), headings crop-scroll and shift variable font weight on scroll, and the footer opens with a pinned `"Let's clear your cargo"` finale (`refreshPriority: 0.5`). Gallery photos expand into the lightbox via a FLIP shared-element transition, cross-document view transitions carry header elements between pages, and `404.html` features the ship-on-road illustration with a `"Back to port"` CTA. Everything degrades cleanly without GSAP or under *reduce motion*.
- **Journey track (V4.1 / V4.2.1):** an isometric road with five isometric stage landmarks (desk, document stack, gantry crane, customs barrier, and quay crane / control tower swapping between sea and air mode). A ship (or a plane in air mode) moves along it with scroll, and each landmark rises and lights its key part in lime with a CSS transform/opacity action as it is passed. The markup is in `index.html` (generated by `tools/svg_landmarks.py`) and the styles are in the V4.1 block of `site.css`.
- **Journey illustrations (V4.1):** nine flat scenes in tonal navy and slate, with lime only on each stage's key object, drawn as SVG by `tools/svg_colour.py` and written into `index.html` by `tools/svg_art.py`. They are illustrations, not photos of the company's premises or equipment.
- **Hero stage (desktop, at least 961px wide and 700px tall):** the hero pins, and Fig. 02 opens from its frame to fill the screen, turns from duotone to colour, and a headline lands on it. Smaller screens keep the simple drift.
- **Global cursor:** a dot and a trailing ring that swell over links and become a labelled disc ("View" or "Drag") over photos. Mouse only, and the native cursor stays on text fields. Buttons have a small magnetic pull.
- **Text roll:** on hover-capable devices, links and buttons roll their label up.
- **Other effects:** photos lean with scroll velocity, dark chapters open out as they arrive, and section labels decode into place.
- Without GSAP, or with *reduce motion* switched on, the site falls back to simple CSS reveals:
  - The journey becomes a normal tabbed section and every drawing is shown complete.
  - The operations photos become a normal swipe strip.
  - The hero shows one still frame.
  - The map shows no moving dots.
- Sizes where sections hold in place:
  - Services, the Journey and Industries hold on every screen size.
  - On short or narrow screens (under 961 × 760 px) the Journey holds only its stage area.
  - The operations reel scrolls sideways only at 961 × 720 px or larger. Smaller screens get a swipe strip.
- The custom cursor and magnetic buttons apply only to a mouse. The native cursor is hidden on mouse devices except over text fields, where it stays a text cursor.
- Page-to-page transitions use the browser's View Transitions API where it is supported. Other browsers just navigate normally.
