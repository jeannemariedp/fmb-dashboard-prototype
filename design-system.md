---
description: Visual design rules for the cookbook
globs:
  - platform/web/cookbook/**
  - platform/web/manage/**
  - platform/web/shared/**
---

> **Note for the prototype repo.** This is the cookbook's own design system file, copied as it is. Paths such as `platform/web/shared/styles.css`, `ui.css` and `icon.js` refer to the cookbook codebase and **don't exist in this repo**. In the prototype, recreate the same semantic tokens in `styles/tokens.css` and the same component classes (`.btn`, `.badge`, `.input`, `.select`) in `styles/ui.css`, then build every screen from those. Icons come from the same Material Symbols Outlined set, inlined as SVG with `fill="currentColor"`.


## Component system

Cookbook and manage use a standardised ShadCN look and feel, implemented
as plain HTML and CSS (no React, no Tailwind, no build step). ShadCN's
structure (semantic token names, radius scale, elevation, component
variants) is used as-is. The tokens are populated with the brand palette
below, so the portal keeps its identity.

- **Tokens**: `platform/web/shared/styles.css` defines ShadCN's semantic custom properties —
  `--background`, `--foreground`, `--card`, `--card-foreground`, `--primary`,
  `--primary-foreground`, `--secondary`, `--secondary-foreground`, `--muted`,
  `--muted-foreground`, `--accent`, `--accent-foreground`, `--destructive`,
  `--destructive-foreground`, `--border`, `--input`, `--ring`, plus the portal
  surfaces `--brand`, `--brand-foreground`, `--dark`, and `--dark-foreground`.
  The hex is set on those names directly, with a radius scale
  (`--radius-sm/md/lg/xl`, based on `--radius: 0.625rem`). Use these semantic
  tokens, not literal values. `--muted`, `--accent`, and `--border` are mixes
  of the tokens above. `--secondary` is the teal action fill. `--brand` is the
  burgundy surface.
- **Components**: `platform/web/shared/ui.css` is the shared component library — `.btn`
  (with `-primary`/`-secondary`/`-outline`/`-outline-primary`/`-ghost`/`-destructive` and
  `-sm`/`-lg`/`-icon` modifiers), `.input`, `.textarea`, `.select`,
  `.label`, and `.badge` (with `-default`/`-secondary`/`-outline`/
  `-destructive` modifiers). It's loaded on every cookbook and manage page via `shared/styles.js`.
  Build new screens from these classes instead of one-off button/field
  CSS per screen; extend `ui.css` itself when a screen needs a variant
  that isn't there yet, rather than reinventing it locally.

## Typography

Use **Lora** (`--font-serif`) for short emphasis lines and the two most prominent heading levels (h1, h2) — warm, editorial, and story-led. This is a cookbook, not a BI dashboard, so the top of the heading hierarchy stays serif rather than switching to a single utilitarian sans like ShadCN's own default.

Use **Lato** (`--font-sans`) for body copy, UI labels, captions, long-form content, and the two smaller, structural heading levels (h3, h4) — clean and highly readable.

Heading scale, defined in `styles.css` and available portal-wide: ShadCN's sizing, weight and letter-spacing convention, applied across both typefaces rather than one.

| Level | Typeface | Size | Weight | Tracking | Role |
|---|---|---|---|---|---|
| h1 | Lora (serif) | 2.25rem | 700 | -0.01em | Page hero / most prominent title |
| h2 | Lora (serif) | 1.875rem | 600 | -0.01em | Prominent section heading |
| h3 | Lato (sans) | 1.5rem | 600 | -0.02em | Structural sub-heading |
| h4 | Lato (sans) | 1.25rem | 600 | -0.02em | Smallest structural heading |

The font-family switch happens between h2 and h3, not per-screen — if a heading reads as one of the page's prominent titles, it's h1/h2 and serif; if it's organising content within a section (a card header, a dialog section title), it's h3/h4 and sans. A screen's own heading classes (e.g. `.page-title`) may resize for their context but should keep the tracking for their level — see `.page-title` in `platform/web/manage/style.css` for the pattern (h1's tracking, at a size that fits a slim header bar).

Keep heading hierarchy to a maximum of four levels. Use sentence case for all headings and body text.

## Colour palette

Semantic tokens in `styles.css` are the palette. The hex lives on the token.

| Variable | Hex | Use |
|---|---|---|
| `--background` | `#f9f6f4` | Default app background and page canvas |
| `--foreground` | `#170d0f` | Body text |
| `--card` | `#ffffff` | Cards, dialogs, and floating panels |
| `--card-foreground` | `#170d0f` | Text on cards |
| `--primary` | `#048b84` | Primary buttons, key highlights, and action chrome |
| `--primary-foreground` | `#ffffff` | Text on primary fills |
| `--secondary` | `#035b54` | Secondary action fills and hover states |
| `--secondary-foreground` | `#ffffff` | Text on secondary fills |
| `--muted-foreground` | `#8e8983` | Muted text and hints |
| `--ring` | `#8e8983` | Focus rings |
| `--destructive` | `#c42b3a` | Errors, failures, and critical issues |
| `--destructive-foreground` | `#ffffff` | Text on destructive fills |
| `--brand` | `#360c15` | Burgundy surfaces: avatars, banners, and badges |
| `--brand-foreground` | `#ffffff` | Text on brand surfaces |
| `--dark` | `#170d0f` | Call-out panels, the side nav, and deep background blocks |
| `--dark-foreground` | `#ffffff` | Text on dark surfaces |

`--muted` is `--muted-foreground` mixed 14% into `--card`. `--accent` is `--primary` mixed 10% into `--card`. `--border` and `--input` are `--foreground` mixed 14% into transparent. `--secondary` is the teal action fill. `--brand` is the burgundy surface.

Keep the interface mostly neutral — primary, secondary, and status colours do the work of emphasis. Avoid introducing additional accent colours. Action hierarchy: `btn-primary` for the main CTA, `btn-outline-primary` when a secondary action should read as primary, and `btn-outline` for a quiet action with a subtle border and dark text.

## Status (RAG) colours

Use only in status contexts: chips, tags, charts, and small UI indicators. Not for decorative purposes. Error is `--destructive` above. Success and warning have no ShadCN token.

| Variable | Hex | Use |
|---|---|---|
| `--status-success` | `#0a8f5c` | Positive states, success, on track |
| `--status-warning` | `#e08a2b` | Caution, at risk, needs attention |

## Icons

Icons are inlined SVGs, not a font. `icon.js` exposes `icon(name)`, which
reads `icon/<name>.svg`, tags it `class="icon"` (sized in `em` units so
it inherits the surrounding font-size, and coloured via `fill="currentColor"`
so it inherits text colour), and caches the result. Use it from any
server-rendered page:

```js
import { raw } from 'hono/html'
import { icon } from '../icon.js'
// ...
html`<button class="btn btn-outline btn-sm">${raw(icon('download'))} Download</button>`
```

This replaced the Material Symbols Outlined web font, which caused a
visible flash of unstyled ligature text (e.g. "download") before the
font loaded. Inlined SVGs render immediately with no such flash.

- **Adding an icon**: check `icon/` first. If the icon you need isn't
  there yet, source its SVG from Google's **Material Symbols Outlined**
  set — e.g. the `@material-symbols/svg-400` npm package — and add it
  to `icon/` under its Material Symbols name, rather than hand-drawing
  one. All icons in this codebase come from that one set, so new icons
  should too. `icon/LICENSE` covers the Apache 2.0 attribution.
- **Sizing**: icons default to `1em`. Inside a `.btn`, `ui.css` fixes
  icon size to `1rem` regardless of button size — don't override this
  per screen.
- Client-side custom elements (e.g. `manage/component/file-upload.client.js`)
  run in the browser and can't use the server-side `icon()` loader —
  their SVGs are inlined by hand instead, using the same Material
  Symbols source and the same `fill="currentColor"` convention.

## Visual language

- Use **flat colours for components** — buttons, cards, chips, badges, inputs, and nav are single flat fills, never gradients
- Use **gradients only on large brand surfaces** — see Gradients below
- Use **rounded corners** from the radius scale (`--radius-sm/md/lg/xl`). Chips, avatars, and icon buttons stay fully round
- Use **drop shadows only for dialogs** — no elevation elsewhere
- Keep layouts **uncluttered and spacious**
- Favour **clear structure** over decoration: strong headings, short copy blocks, simple grids
- Prioritise **clarity and legibility** above all else

## Gradients

Gradients belong on the big, immersive brand surfaces that carry a story — the
same places a streaming service uses them (Spotify washes an album colour behind
a header; the top of a browse page is rarely a flat block).

Rules for any new gradient:

- **One hue only.** Interpolate between a brand token and either the page
  background or a second brand token, via `color-mix` — never between two
  unrelated hues, and never a multi-colour or rainbow ramp.
- **Keep it subtle.** The two ends should read as the same colour under different
  light (roughly a 20-25% mix), not as a colour transition in its own right.
- **Vertical, or one diagonal.** Top-to-bottom by default; angle it to a single
  corner when that keeps the lightest end away from a control that needs
  contrast (the home promotion band lightens towards the bottom-left so its
  bottom-right CTA stays on the darkest part).
- **Large surfaces only.** Heroes, campaign bands, and full-bleed section
  backgrounds. Never on `.btn`, `.badge`, `.card`, inputs, nav, or text fills.
- **Text contrast comes first.** Check body copy and CTA contrast against both
  ends of the ramp, not just the midpoint.
