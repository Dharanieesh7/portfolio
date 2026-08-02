# Dheekshanya Dhandayuthapani — Portfolio

A single-page, editorial portfolio for an HR / Talent Acquisition professional.
No build step, no dependencies, no framework — three files and an assets folder.

```
portfolio/
├── index.html     all page content lives here
├── styles.css     design system + layout
├── main.js        interactions (vanilla JS)
├── blog-data.js   the "More moments" photo list — edit this to add photos
└── assets/
    ├── avatar.jpeg              the hero portrait
    ├── avatar-square.jpg        square face crop, used for the nav logo
    ├── favicon.png             browser-tab icon (face crop)
    ├── apple-touch-icon.png    home-screen icon on iOS
    ├── Dheekshanya-Dhandayuthapani-CV.pdf
    └── blog/                    put blog images here
```

The three icon crops are all cut from `avatar.jpeg`. If you replace the portrait,
regenerate them (any image editor) so the logo and tab icon stay in sync.

---

## Preview it locally

Double-clicking `index.html` works, but a local server is closer to how it will
behave when hosted:

```bash
python -m http.server 5173 --directory portfolio
```

Then open <http://localhost:5173>.

---

## The design

**Concept.** Most portfolio templates are built for developers — project grids and
tech-stack badges. This one is built around the *employee lifecycle* (Attract →
Hire → Onboard → Support → Grow), which is the structure HR work actually has.
The interactive wheel in section 02 is the centrepiece.

**Palette.** Warm bone paper, near-black ink, and a terracotta accent — chosen to
sit alongside the black-and-white portrait rather than compete with it. The photo
is rendered in greyscale by CSS, so a colour version of the file will still match.

**Portrait.** `assets/avatar.jpeg` has had the AI sparkle watermark retouched out
of the bottom-right corner. If you replace the file, check that corner again.

**Type.** Fraunces (display serif) for headings, Plus Jakarta Sans for body text,
UI and the statistic numerals — both from Google Fonts, falling back to Georgia /
system sans if they fail to load. Swap either by editing `--serif` / `--sans` in
`styles.css` and updating the `<link>` in the `<head>`.

The big statistics use the sans at **weight 300**, oversized and tightly tracked,
deliberately set against the serif headings. To make them serif instead, change
`.stat__n`'s `font-family` to `var(--serif)`; for a heavier look raise its
`font-weight`.

**Details.** Paper-grain overlay, light + dark themes that follow the OS by default
and remember a manual override, scroll-reveal animation, count-up statistics, a
drifting "network of people" canvas behind the hero, and magnetic buttons.
Everything respects `prefers-reduced-motion`, and the layout has been checked for
horizontal overflow from 320px to 1440px wide.

---

## Editing the content

Everything is plain HTML in `index.html`, marked with comment banners:

| Section | What to change |
| --- | --- |
| `HERO` | Name, role line, intro paragraph, the three meta facts |
| `MARQUEE` | The scrolling list of competencies |
| `01 PROFILE` | Profile copy and the four "principle" cards |
| `STATS` | Four numbers, plus the country list under "Countries worked across". **Keep the HTML text and `data-count` in sync** — the visible text is the fallback, `data-count` is what animates. A `+` goes in an `<i>` so CSS can raise and shrink it |
| `02 APPROACH` | The five lifecycle stages. Stage names live in the `stages` array in `main.js`; the panels are `<article class="stage">` blocks in the HTML — if you rename a stage, change both |
| `03 EXPERIENCE` | Roles. Copy any `<li class="job">` block to add one |
| `04 TOOLKIT` | Three skill groups |
| `05 EDUCATION` | Qualification cards |
| `06 RESEARCH` | Research write-up, interests, and the collaboration card |
| `07 SERVICES` | Three service cards. `svc--feature` is the highlighted middle one — move that class to highlight a different card |
| `08 BLOG` | The diary (a flip-book essay) plus a photo gallery. Photos come from `blog-data.js`, not the HTML — see below |
| `09 CONTACT` | Email, phone, LinkedIn |

To change the colours, edit the `:root` block at the top of `styles.css` (and the
`[data-theme="dark"]` block below it). Changing `--clay` re-themes the whole site.

### Copy worth reviewing

Facts, dates and bullet points are taken from the CV. A few passages are written
*for* the site rather than lifted from it — the hero intro, the third profile
paragraph, the four principle cards, the stage descriptions, and the pull-quote in
section 04. Read those in your own voice and adjust anything that does not sound
like you.

---

## The blog

The section holds two different things:

- **The diary** — the personal essay is presented as a turning-page book. It lives
  in `index.html` inside `<div class="diary">` as a stack of `<article class="leaf">`
  elements: leaf 0 is the cover, leaf 1 the frontispiece illustration, the middle
  leaves are the essay pages, and the last is the closing page. To re-paginate,
  move paragraphs between the `.page__body` blocks; to add a page, copy a whole
  `<article class="leaf">` (front + back) and drop it in — the controller counts
  leaves automatically, so the dots and page numbers update themselves. Readers
  turn pages by clicking, using the arrow buttons, the arrow keys, or swiping.
  Key lines are highlighted in Fraunces italic inside curly quotes — wrap any
  phrase in `<span class="pull">…</span>` to mark another.
- **Photos** — the "More moments" gallery below the diary, driven by `blog-data.js`.
  To add a photo: put the image in `assets/blog/`, add an entry to `blog-data.js`
  (the format is documented at the top of that file), and re-deploy. With the list
  empty the gallery hides itself, leaving just the diary. There is no login and no
  external service — it is plain static files.

---

## Artwork

Two illustrations are built as inline SVG rather than image files, so they stay
sharp at any size and re-colour themselves in dark mode:

- **Research** — an abstract node network.
- **Diary frontispiece** — a rigid engineering grid on the left flowing into an
  open network of people on the right, mirroring the essay's arc. It sits on the
  second page of the diary (the frontispiece leaf).

Both live directly in `index.html` and use the site's colour variables. To
replace either with a photograph, swap the `<svg>` for an `<img>`; the research
figure has a comment marking the spot.

### Research photo brief

The research section currently uses a hand-built SVG that matches the site's
palette. To use a photograph instead, replace the `<svg>` inside
`<figure class="research__art">` with `<img src="assets/research.jpg" alt="…">`.

The brief for generating or sourcing that image:

> A premium editorial-style workspace for an HR researcher, featuring an open
> laptop displaying AI recruitment analytics dashboards, printed research papers
> with highlighted notes, a notebook, fountain pen, modern office desk, soft
> natural lighting, minimal monochrome aesthetic with subtle blue accents, clean
> composition, professional, sophisticated, realistic, no people, ultra-high
> resolution.

A monochrome result will sit best beside the portrait. If you use a colour image,
consider swapping the blue accents for the site's terracotta.

---

## The contact form

Out of the box the form opens the visitor's email client with the message
pre-filled — it works anywhere, with no backend.

To collect submissions properly instead, create a free form at
[formspree.io](https://formspree.io) and paste the endpoint into `index.html`:

```html
<form class="cform" id="cform" data-endpoint="https://formspree.io/f/YOUR_ID">
```

`main.js` will POST to it and show a success message. No other change needed.

---

## Publishing it

Any static host will do. The whole `portfolio/` folder is the site.

**Netlify / Vercel** — drag the folder onto the dashboard, or connect a repo and
set the publish directory to `portfolio`.

**GitHub Pages** — push the contents of `portfolio/` to a repo, then in
*Settings → Pages* choose the branch and root folder.

**Custom domain** — all three support it from their dashboard.

### Before you publish

- Replace `assets/Dheekshanya-Dhandayuthapani-CV.pdf` whenever the CV is updated —
  the *Download CV* button points at that exact filename.
- Set `og:image` in the `<head>` to a full URL once you know the domain, so link
  previews render on LinkedIn.
- The page includes JSON-LD structured data (name, role, education, location) to
  help search engines.
