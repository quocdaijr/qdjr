---
name: qdjr.dev
description: A backend engineer's plain CV up front, three painted worlds one switch away.
colors:
  cv-paper: "oklch(99% 0.003 250deg)"
  cv-paper-2: "oklch(96% 0.004 250deg)"
  cv-rule: "oklch(86% 0.006 250deg)"
  cv-muted: "oklch(46% 0.015 250deg)"
  cv-ink: "oklch(20% 0.02 250deg)"
  cv-accent: "oklch(48% 0.14 250deg)"
  cv-paper-dark: "oklch(16% 0.015 250deg)"
  cv-paper-2-dark: "oklch(20% 0.018 250deg)"
  cv-rule-dark: "oklch(32% 0.02 250deg)"
  cv-muted-dark: "oklch(70% 0.02 250deg)"
  cv-ink-dark: "oklch(93% 0.01 250deg)"
  cv-accent-dark: "oklch(76% 0.12 250deg)"
  cartoon-paper: "oklch(96% 0.03 85deg)"
  cartoon-ink: "oklch(28% 0.04 50deg)"
  cartoon-accent: "oklch(52% 0.16 40deg)"
  cartoon-paper-dark: "oklch(24% 0.03 50deg)"
  cartoon-ink-dark: "oklch(93% 0.025 85deg)"
  cartoon-accent-dark: "oklch(72% 0.14 45deg)"
  galaxy-paper: "oklch(95% 0.015 260deg)"
  galaxy-ink: "oklch(20% 0.04 280deg)"
  galaxy-accent: "oklch(50% 0.15 65deg)"
  galaxy-paper-dark: "oklch(12% 0.03 280deg)"
  galaxy-ink-dark: "oklch(94% 0.012 280deg)"
  galaxy-accent-dark: "oklch(82% 0.14 80deg)"
  terminal-paper: "oklch(96% 0.012 150deg)"
  terminal-ink: "oklch(22% 0.03 150deg)"
  terminal-accent: "oklch(50% 0.17 150deg)"
  terminal-paper-dark: "oklch(13% 0.012 150deg)"
  terminal-ink-dark: "oklch(90% 0.05 150deg)"
  terminal-accent-dark: "oklch(80% 0.2 150deg)"
typography:
  display:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, roboto, sans-serif"
    fontSize: "clamp(2.75rem, 5vw + 1rem, 5.25rem)"
    fontWeight: 700
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, roboto, sans-serif"
    fontSize: "2.4414rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, roboto, sans-serif"
    fontSize: "1.5625rem"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, roboto, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
  mono:
    fontFamily: "ui-monospace, sfmono-regular, menlo, consolas, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
rounded:
  cv: "6px"
  classic: "0.25rem"
  galaxy-card: "8px"
  cartoon-card: "12px"
  pill: "999px"
  terminal: "0"
spacing:
  3xs: "0.25rem"
  2xs: "0.5rem"
  xs: "0.75rem"
  sm: "1rem"
  md: "1.5rem"
  lg: "2rem"
  xl: "3rem"
  2xl: "4.5rem"
  3xl: "7rem"
components:
  link:
    textColor: "{colors.cv-ink}"
  nav-link:
    textColor: "{colors.cv-muted}"
    typography: "{typography.label}"
    height: "2.75rem"
    padding: "0 1rem"
  nav-link-current:
    textColor: "{colors.cv-ink}"
  corner-control:
    textColor: "{colors.cv-muted}"
    rounded: "{rounded.cv}"
    height: "2.25rem"
    width: "2.25rem"
  corner-seg-current:
    backgroundColor: "{colors.cv-ink}"
    textColor: "{colors.cv-paper}"
    rounded: "{rounded.cv}"
    padding: "0 0.75rem"
  seg-option:
    textColor: "{colors.cv-ink}"
    rounded: "{rounded.cv}"
    height: "44px"
    padding: "0 1rem"
  seg-option-checked:
    backgroundColor: "{colors.cv-ink}"
    textColor: "{colors.cv-paper}"
  button-print:
    textColor: "{colors.cv-ink}"
    rounded: "{rounded.cv}"
    height: "2.25rem"
    padding: "0 1rem"
  cv-sheet:
    backgroundColor: "{colors.cv-paper}"
    textColor: "{colors.cv-ink}"
    typography: "{typography.body}"
    width: "56rem"
---

# Design System: qdjr.dev

## Overview

**Creative North Star: "Plain Paper, Hidden Worlds"**

The front door is a sheet of paper: a one-page CV a recruiter reads in seconds, set in the
system font on near-white (or near-black) neutral ground, with one restrained blue accent and
no motion. Behind it, one switch away, are three whole painted worlds rendered in three.js.
The paper never borrows from the worlds; the worlds never compromise the paper.

The site runs three **looks**, chosen at runtime by `html[data-mode]` (`app/stores/theme.ts`,
mirrored to a `mode` cookie so the server renders the right one):

- `cv`: **the default.** Neutral paper, system fonts, 6px corners, no scene, no motion, no glass.
  `<html>` carries no `data-vibe`, so no vibe rule reaches it. `/` is a short intro
  (`app/components/cv/Intro.vue`), `/about` the one-page sheet (`app/components/cv/Sheet.vue`)
  with a print stylesheet (`app/assets/css/print.css`).
- `classic`: the pre-three.js v3.0.0 look, kept as it was. Tailwind's stock gray and blue ramps,
  system fonts, 4px corners, no fill behind the header's own controls, no scene, no motion. `/` is
  `app/components/classic/Home.vue`, `/about` is `app/components/classic/About.vue`; other pages
  are the shared markup under classic tokens. It predates this system: the rules below do not restyle it.
- `vibes`: three worlds selected by `html[data-vibe]`, in this order: **cartoon** (the default
  vibe; playful vintage diorama, Ghibli-painterly), **galaxy** (atmospheric storybook space),
  **terminal** (the coding vibe, last).

Light/dark follows the OS in cv and classic and the clock in UTC+7 in vibes
(`app/utils/vnTime.ts`, night 18:00–06:00), until the visitor picks one with the corner switch:
that choice (`scheme` in localStorage + cookie, `html[data-scheme]`) beats both, in every look,
until they pick **Auto**, which forgets it.
Every look and vibe ships both schemes.

**Key Characteristics:**
- Paper first: the default look is quiet, fast, printable, and effect-free.
- Words carry the action: underlined links, no filled buttons on profile pages.
- One accent per look, used on ≤3% of any viewport.
- A look's hue band never moves between light and dark; within it, hue follows lightness.
- The worlds are opt-in and whole: their scene, fonts, and palette arrive together.

## Colors

Each look owns one neutral ramp and one accent, all OKLCH; light and dark share the hue band.

### Primary
- **Ledger Blue** (`cv-accent` / `cv-accent-dark`): the cv accent. Link underlines on hover,
  the current nav page's underline, focus rings. Never a fill.
- **Kiln Terracotta** (`cartoon-accent` / `-dark`): the cartoon accent; rail dots, skill dots, underlines.
- **Lantern Amber** (`galaxy-accent` / `-dark`): the galaxy accent, a warm star against cool violet.
- **Phosphor Green** (`terminal-accent` / `-dark`): the terminal accent; also the prompt glyph and the `--` nav flags.

### Neutral
- **Sheet White / Sheet Night** (`cv-paper`, `cv-paper-dark`): the cv page ground.
- **Margin Grey** (`cv-paper-2`): hover fills and secondary grounds.
- **Hairline** (`cv-rule`): section rules on the CV sheet and the corner controls' 1px edge.
- **Pencil** (`cv-muted`): labels, roles, inactive nav and controls.
- **Ink** (`cv-ink`): body text and the filled state of a selected segment.
- Each vibe carries the same five roles (`paper`, `paper-2`, `rule`, `muted`, `ink`) tinted to
  its hue: warm cream/cocoa (cartoon, 50–85deg), cool lavender/indigo (galaxy, 260–280deg),
  green-grey (terminal, 150deg). Full values and the `--vibe-gray-*` / `--vibe-blue-*` ramps
  live in `app/assets/css/tokens.css`.
- Tailwind `gray-*` / `blue-*` utilities are remapped onto the active look's ramps in
  `app/assets/css/main.css` (`@theme inline`), so stock utilities retint with the look.

### Named Rules
**The Three Percent Rule.** The accent covers ≤3% of any viewport: the active rail dot,
skill-level dots, link underlines, focus rings, the prompt glyph. Never a background.

**The Fixed Hue Rule.** Light and dark of the same look share one hue band, and within it hue
follows lightness, not role: light tones sit at the band's light end (cartoon cream 85deg, galaxy
lavender 260deg), dark tones at its dark end (cocoa 50deg, indigo 280deg). So cartoon's paper is
cream in light and cocoa in dark, and its ink the reverse: one rule, applied both ways. An accent
may lean up to 15deg toward yellow as it lightens for dark (cartoon 40→45, galaxy 65→80), the way
warm pigments do. cv, classic and terminal hold a single hue. `tokens.css` is OKLCH only.

**The Accent-On-Glass Rule.** Small accent-coloured text does not survive glass at AA: on panels
the accent is a dot or a rule beside ink text, never the text itself. For the same reason muted
text on a glass panel is 80% ink (about 35% lightness in light, 80% in dark), not the page's muted.

## Typography

**Display Font:** system UI stack in cv and classic; per vibe otherwise
**Body Font:** system UI stack in cv and classic; per vibe otherwise
**Label/Mono Font:** `ui-monospace` stack (cv); per vibe otherwise. Cartoon sets its small labels (rail, vibe
picker, periods, project group, pager) in the body face at 600 with tabular numerals; mono stays for code.

**Character:** On paper the type is the reader's own system font, set tightly at display sizes
and comfortably at 1rem / 1.6 for reading. The vibes each bring a full pairing that belongs to
their world.

- **terminal:** JetBrains Mono 400/700 for everything (single-font by design).
- **cartoon:** display Fraunces 700 (SOFT 100, WONK 1) · body Bricolage Grotesque 400/600.
- **galaxy:** display Chakra Petch 600 (Tomorrow has no Vietnamese subset) · body Geist 400/600 ·
  Geist Mono for rail labels and the clock.

### Hierarchy
The scale is a 1.25 ratio (`--text-sm`, `--text-base`, then `--step-md` … `--step-2xl` and `--step-display` in `tokens.css`; the `--step-*` names keep Tailwind's own `text-lg/xl/2xl` at their stock sizes).
- **Display** (700, `clamp(2.75rem, 5vw + 1rem, 5.25rem)`, tracking −0.03em): the name as the statement on `/` in vibes.
- **Headline** (700, 2.4414rem, 1.1, −0.02em): the name on the CV sheet.
- **Title** (700, 1.5625rem, 1.2): CV section headings; 1.25rem / 1.3 for entries within them.
- **Body** (400, 1rem, 1.6): CV and prose; the sheet is at most 56rem wide.
- **Label** (500–600, 0.875rem): nav links, corner controls, contact labels, segmented options.

### Named Rules
**The Roman Heading Rule.** Headings are always roman, never italic.

**The No-Webfont-On-Paper Rule.** cv and classic make no Google Fonts requests, not even a preconnect; webfonts
belong to the vibes, and each vibe loads only its own stylesheet.

## Layout

- **Spacing** is a 4pt named scale (`--space-3xs` … `--space-3xl`); pages use tokens, never raw values.
- **`/` (profile):** Marquee Hero. The name is the statement; in vibes the three.js canvas is the fold background.
  The quote is italic with hanging quotation marks, no side stripe; the CV link comes first.
- **`/about`:** in cv, one centred column (max 56rem) of rule-separated sections, a label column
  (10rem) beside the content on wide screens. In vibes, a Narrative Workflow of eight stops
  (hello · skills · career stages · projects picker · contact) over the canvas, with a side rail
  of section names (no stage numbers) at ≥60rem; without the rail, the hello panel links to the
  contact stop. Printed from any look but classic, `/about` is the cv sheet.
- **Blog, content pages, the `/trips` list:** unchanged layout, retinted by tokens; in vibes they
  read straight over the scene behind the veil (see Elevation & Depth), with no panel.
- **`/trips`:** a Long Document list, link-only (not in the menu). It opens with the trip planner
  form (`TripPlanner.vue`) above one row per curated trip: the real road as a small accent SVG,
  title, summary, stops · distance · vehicles, a link.
- **`/trips/[slug]` and `/trips/plan`:** Marquee Hero (`TripView.vue`). The trip scene is the
  statement; one glass panel left on wide screens, below a 42svh window onto the scene on phones.
- **Anchor jumps** land 7rem below the top, clear of the sticky header.
- **Hit targets** ≥44px; the corner toggle, back-to-top and scene view controls are 44px squares (`--corner-size`); panel choices are 44px.

## Elevation & Depth

Paper is flat. Depth comes from the scene behind the page (vibes only), from frosted surfaces
over it, and from two soft shadows on chrome that floats over content. No hairlines separate
chrome from content.

### Shadow Vocabulary
- **Header band** (`box-shadow: 0 var(--space-3xs) var(--space-md) color-mix(in oklch, var(--color-ink) 8%, transparent)`):
  under the pinned header's frosted band once the page has scrolled, and from the top on a trip page,
  where the road scene is busy right under the nav.
- **Drawer** (`box-shadow: var(--space-3xs) 0 var(--space-lg) color-mix(in oklch, var(--color-ink) 14%, transparent)`):
  the mobile drawer's edge over the dimmed page.
- **Photo ring** (`box-shadow: 0 0 0 var(--space-3xs) var(--color-paper), 0 0 0 calc(var(--space-3xs) + 1px) var(--color-rule)`):
  the CV portrait's paper-and-hairline ring.

### Surfaces
- **Glass panels** (journey panels on `/about` in vibes, the trip itinerary panel):
  `color-mix(in oklch, var(--color-paper) 50%, transparent)` + `backdrop-filter: blur(18px) saturate(1.3)`.
  Opacity stays within 50–70% so the scene shows through; solid paper without backdrop-filter
  support or under `prefers-reduced-transparency`.
- **Veil** (`.scene-veil`, between canvas and content on pages without panels): 50% of the
  reading ground over the scene, blurred 6px; 85% without blur support, solid under reduced transparency.
- **Header band:** fades in on scroll and stays while the mobile drawer is open, in every look. Over the scene (vibes)
  it is 85% reading ground blurred 12px; on paper (cv, classic) it is the solid reading ground.
- Text over glass or the veil is measured for contrast over the page ground (`e2e/contrast.spec.ts`).

### Named Rules
**The See-Through Rule.** Glass stays 50–70% opaque. A failing contrast test is fixed in the
text colour, never by thickening the panel.

**The No-Line Rule.** Header, drawer, and bars separate by fill or a soft shadow, never a hairline.

**The Glass-Only-Over-Scene Rule.** Glass, blur and the veil exist only over the three.js scene; paper pages
(cv, classic) have none, chrome included.

## Shapes

Corners follow the look: square in terminal (0), 4px in classic, 6px in cv (cards and pills
alike), 8px cards and full pills in galaxy, 12px cards and full pills in cartoon. Edges are a
1px hairline (`--rule-hair`) where an edge is needed at all. The CV portrait is the one circle.

## Components

Quiet and typographic: words carry the action, controls are small and recede until touched.

### Links
- **Style:** ink text, 1px underline offset 0.2em, no wrap. Word + arrow for calls to action.
- **Hover:** underline turns accent and thickens to 2px. **Active:** nudges down 1px.
- No filled buttons on the profile pages.
- **Per vibe:** the underline carries the vibe, never the text colour: cartoon draws it wavy,
  galaxy dotted, terminal keeps it solid (its signature is the `--` flag). Applies to `.link`
  and the current nav page, header and drawer.

### Navigation
- **Header:** logo, a hairline search field the menu's height (on cv's `/` and `/about` folded to a 44px
  search icon link), and two text links, Blog and About;
  no box around them. Pinned in every look, so the menu is always reachable: clear at the top, then the band with its soft shadow (frosted in vibes, solid on paper).
- **Nav links:** 0.875rem / 500, muted, 44px tall; hover to ink; the current page is ink, 600,
  underlined 2px in the accent at 0.45em (wavy in cartoon, dotted in galaxy). Terminal prefixes each with an accent `--`.
  Classic keeps its v3 voice: gray-600, 600, blue on hover and for the current page, no underline.
- **Phone header (cv, vibes):** one row, logo left, then the search icon (44px, to `/blog/search`)
  and the two nav links inline. Two links need no drawer.
- **Mobile drawer (classic only, its v3 row: hamburger left, logo right):** a solid reading-ground sheet from the left under the 4.75rem header row (max 20rem),
  the page dimmed 24% ink behind it; big 1.25rem / 600 links 48px tall, the current page underlined in the accent.
  The page behind stops scrolling (overflow on `<html>`), so the header and its close button stay on screen.

### Corner settings
- One toggle in the bottom-left corner (`CornerControls.vue`: a sliders icon, × when open, `aria-expanded`)
  opens a panel above it at every width. Closed, it covers no text on desktop; on phones the footer
  keeps its links clear of the toggle's column, and mid-scroll body text may pass under it. It closes on an outside tap and on
  Escape, which returns focus to the toggle.
- The panel holds labelled choices, never blind cycling icons: **Look** (Classic · CV · Vibes, segmented
  radios), **Vibe** (Cartoon · Galaxy · Terminal, vibes only), **Light / dark** (Auto · Light · Dark; Auto clears the choice) and **Language** (VI | EN).
  Group names are small muted 600 text; each control also names its group for assistive tech.
- The panel is solid paper with a 1px rule edge, the card radius and a soft shadow. The 44px toggle is muted, with a 1px rule edge and no tooltip (its `aria-label` names it): solid paper on cv and classic, 85% paper frosted at 8px blur in vibes.
- **Hover:** ink, accent edge. **Current choice:** ink fill, paper text. Hidden in print.
- The vibe has no other control in the chrome. The home hero keeps its "Pick a vibe" picker as an invitation.

### Segmented radios
- Used for the trip vehicle (Motorbike · Car · Coach) and view (Overview · Driver's seat) pickers. The vehicle
  strings are lowercase for use mid-sentence; the segmented label capitalises its first letter.
- 44px options, 0.875rem; hover paper-2; checked is an ink fill with paper text, 600; focus ring on the option.

### Print button (CV)
- A small outlined pill, secondary to the sheet: 36px, 1px ink edge, ink text, 8% ink wash on hover.

### CV sheet
- Centred column, max 56rem; head with the round portrait, name (headline), role (muted),
  and label | value contact rows (phone, email, LinkedIn, GitHub, then facts); then rule-separated
  sections. Prints as a clean sheet at 9pt: the label column is a zero-height block, not a spanning
  grid row, so a long section breaks across pages instead of leaving one half empty.

### Translation marks
- Vietnamese is the default locale, English lives under `/en`. A machine-translated post always
  shows `TranslationNotice` above the article and `TranslationBadge` in lists.

### Focus
- 2px `--color-focus` ring, offset 2px (−2px inside nav links), never animated.

### Scenes (vibes and trips)
- **Motion tokens:** `--ease-out`, `--ease-in`, `--ease-in-out`; durations 120 / 220 / 420ms.
- **DOM motion:** one page-load reveal (`.reveal`), hover underlines, the terminal caret. No parallax, no scroll-scrubbed DOM.
- **Where scenes render:** in vibes, every page has its vibe scene; `/trips/[slug]` and
  `/trips/plan` render their trip in every look (`app/layouts/default.vue`, `app/utils/sceneMode.ts`).
- **Scene:** continuous rAF; the camera eases to the active stop. Tier A only: three.js primitives, no GLTF, textures or Lottie.
  The scene mounts after load + settle + idle.
- **Cartoon:** a painted sky dome with the island floating in it; instanced cumulus, wind sway,
  petals by day and fireflies at night. A train (locomotive, tender, four carriages) loops the
  island on `/`; on `/about` it runs to the centred stop's station in the reader's direction
  with a chase camera framing the station beside the panel. The landscape map
  (`app/scenes/cartoon/layout.ts`, kept off track and stations by `test/cartoonLayout.spec.ts`):
  a lake with ducks, a river under a red arch bridge spilling off the edge as a waterfall, two
  rocky hills, four smoking cottages, sheep, birds, forest, earth-layered cliffs, snow peaks on floating rocks.
- **Galaxy:** each `/about` section is a solar-system body (the Sun for Hello); the camera rides
  its orbit. Projects is Earth with ten orbiters (moon, satellites, station, meteors, probes).
  Bodies are painted procedurally in a storybook style (shaders, no images). Ambient shooting stars.
- **Terminal:** the journey is a system-design map over a flowing grid, the grid drawn in a quiet
  green so the map and its packets carry the phosphor accent: client (Hello),
  api-gateway (Skills), one service per career stage, the k8s cluster whose pods are the projects,
  the contact queue. Request packets flow along the wires. Labels are technical names in both languages.
- **Projects stop:** a grouped picker (employer → project); switching cross-fades the detail
  (opacity + 6px, `--dur-short`); the rail shows a sub-dot per project.
  The selected item is marked by fill and edge, never a side stripe; wide wordmark logos show as a
  monogram tile in the list. The detail has no kicker: the group is already the list's label.
- **Interaction:** drag to look around (a press moving under 5px is still a click); wheel zoom on
  `/`, ⌘/ctrl + wheel or pinch on the journey, − / + buttons bottom-left (hidden below 40rem); a
  reset appears once the view moves. Scene objects are pointer-only shortcuts (the rail and the
  picker stay the accessible controls), with a small mono tooltip naming them, and one easter
  egg per vibe. Page UI always wins a click over the scene.
- **Reduced motion:** the scene renders one frame per state change; reveals become a 150ms fade; anchor jumps are instant; trains and vehicles park.

### Trip board (signature)
- Whatever the vibe, a trip page draws the cartoon kit for **one vehicle per trip**, its road
  from Valhalla (a motorbike stays off expressways). The board is a diorama block of the real
  land: an elevation grid, a levelled road corridor, earth walls; sea with a sandy coast and
  boats; named lakes; rivers under railed bridges; tunnel portals; pass guard posts; towns as
  blocks of buildings. Vegetation follows the land: pines above 850m, palms on the coast,
  paddies on flat lowland, rocks on steep slopes. City trips pave the ground and drop the paddies.
- The vehicle loops on its own, easing into each place (≤10s apart); clicking a place drives it
  there and parks; "Drive on" resumes. Views: **Overview** (chase camera keeping the vehicle
  right of the panel) and **Driver's seat** (eye height, wider lens, closer haze).
- The itinerary follows the vehicle (`aria-current="step"`) with an accent dot on the current place.
- Trip pages credit Valhalla and "© OpenStreetMap contributors" (ODbL). Map data never comes from Google.
- Scene palettes live in `PALETTE` constants under `app/scenes/{terminal,cartoon,galaxy}/` and mirror the tokens' hues (cartoon's night sky is warm plum-cocoa under the cocoa chrome, not navy).

## Do's and Don'ts

### Do:
- **Do** keep cv the default and free of webfonts, three.js, glass, and animation.
- **Do** use the tokens in `app/assets/css/tokens.css` (canonical export) and the `@theme inline` block in `main.css`; never raw values.
- **Do** keep the accent to ≤3% of the viewport, as dots, underlines, and focus rings.
- **Do** keep glass panels at 50–70% opacity with blur, and measure text on them over the page ground.
- **Do** separate chrome with fill or a soft shadow.
- **Do** share across pages: the header shell, the corner controls, the single-line footer, the tokens, the active look's fonts, and the link voice.
- **Do** keep job titles, product names, technical terms, vibe names, the quote and the footer credit in English in Vietnamese pages; mark text in another language with its own `lang`.
- **Do** name classes in kebab-case (`stop-panel`, `rail-dot`); stylelint rejects BEM `__` / `--`.
- **Do** honour `prefers-reduced-motion` and `prefers-reduced-transparency` in every scene and surface.

### Don't:
- **Don't** restyle the classic look; it is preserved as v3.0.0 shipped it.
- **Don't** use filled buttons on the profile pages.
- **Don't** thicken a panel past 70% to pass a contrast test.
- **Don't** draw a hairline between the header, drawer or bars and the content.
- **Don't** set small accent-coloured text on glass.
- **Don't** italicise headings.
- **Don't** add tooltips beyond a hovered 3D object's name; success stays silent.
- **Don't** draw map data from Google.
