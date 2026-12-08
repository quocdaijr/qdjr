# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Recruiters and hiring managers (primary).** They size up a Senior Backend Software Engineer
  in a few minutes: role, years, timeline, projects, skills, contact. Often on a phone, and they
  often want a PDF to pass along.
- **Engineer peers (secondary).** They read the blog and browse the work to judge depth and craft.
- **Friends (link-only).** `/trips` is hidden from the menu and reached by link; it is a test bed,
  not a promoted surface.

## Product Purpose

The personal site of Quoc Dai Nguyen (qdjr). Success means:

- inbound job leads: recruiters reach out or move him forward after a visit;
- credibility: peers see a backend engineer with real depth;
- writing that gets read: blog posts find and keep readers;
- a fun build ground: the site itself is where he experiments (vibes, trips).

## Positioning

A backend engineer's CV that is fast, plain and printable by default, with an opt-in three.js
"vibes" world (cartoon → galaxy → terminal) and an OpenStreetMap road-trip planner as living
proof of craft rather than claims of it.

## Operating Context

- `/`: short intro. `/about`: one-page CV; `Ctrl+P` or the Print button prints a clean sheet / PDF.
- `/blog` with category, tag and search pages (@nuxt/content).
- `/trips`: curated road trips plus a visitor planner (`/trips/plan`, `POST /api/trips/plan`).
- Corner controls (bottom-left): look (cv / classic / vibes), light/dark, VI | EN.
- Profile copy lives in `app/data/profile.en.ts` and `profile.vi.ts`; `npm run profile:sync`
  pushes it to the admin API (needs the owner's credentials).
- Nuxt 4, SSR on Netlify; auto-deploys on merge to `main`.

## Capabilities and Constraints

Binding (confirmed by the owner, 2026-12-09):

- **Three looks stay**: `cv` (default), `classic` (the v3.0.0 look), `vibes` (three.js). Switchable
  from the corner controls and remembered by cookie so SSR renders the right one.
- **Bilingual VI + EN.** Job titles, product/project names, skill labels and technical terms stay
  in English in Vietnamese copy; the prose around them reads like a real Vietnamese CV. The quote
  and the footer credit are never translated.
- **CV mode is fast and effect-free**: system fonts, no three.js, no animation, no Google Fonts
  requests, printable `/about`.
- **Contrast is tested**: `e2e/contrast.spec.ts` gates text legibility, including text over the 3D scene.

Also established in earlier decisions:

- Trips use OpenStreetMap services (Valhalla, Overpass), never Google Maps.
- Text panels over the 3D scene stay see-through (50–70 % with blur); blog-like pages put text
  straight over the scene with a veil, no box.
- The visitor's light/dark choice beats the OS and the vibes clock (UTC+7).
- Chrome (header, drawer, bars) separates by fill or soft shadow, not hairlines.

## Evidence on Hand

- Real profile, timeline, skills and projects in `app/data/profile.{en,vi}.ts`; project images in
  `public/images/projects/`.
- Real blog posts in @nuxt/content.
- Curated trip data in `trips/`.
- No testimonials, client quotes, metrics or press exist. Never fabricate them.

## Product Principles

1. A recruiter gets role, experience and contact within seconds, on any look and any device.
2. Show craft, don't claim it: the work and the site itself are the proof.
3. The plain path never pays for the playful one: CV mode stays fast whatever vibes adds.
4. Bilingual copy reads as a Vietnamese engineer actually writes it.

## Accessibility & Inclusion

- Text contrast is enforced by e2e tests in every look, light and dark.
- The CV prints cleanly.
- Light/dark honours the visitor's explicit choice, then the OS.
