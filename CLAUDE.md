# CLAUDE.md · FMB culinary dashboard prototype

## What this repo is
A clickable prototype of the culinary reporting dashboard for BaxterStorey's FMB (Feed Me Baxter) cookbook. It has three dashboards (Recipe loading, Search findings, Recipe popularity), and each insight card opens a drawer with the wider data behind it. The prototype is used in review sessions with the client. It uses **placeholder data only**; nothing connects to a real system.

## Where things stand (start here)
- **Always push to `main`.** GitHub Pages serves `main` / root, so every change goes straight to `main` and the designer checks it on Pages. After each step, give the Pages links to check: the prototype link in `HANDOVER.md` ("Where to find what", the only place it's written), plus the route or section, e.g. `#/recipe-popularity`, or `style.html#s6` for a style-page section.
- **Current scope: review v1.** Only the **Recipe popularity** page and the **Most downloaded** drawer, desktop and mobile (spec, "Review scope (v1)"). Everything else shows the "Not in this review" toast. Don't build beyond this until the designer says so.
- **The look & feel is final** in `styles/tokens.css` and `styles/ui.css` (Editorial direction). Use those tokens and classes; don't restyle or add new colours without asking. `style.html` is the reference for each part.
- **The Prototype panel holds the view switch** (Operational / Leadership), bottom-right, outside the app layout. It's a review tool, not part of the product: there is no view switch in the page header (spec §5.6). `?view=leadership` also works.
- **Decisions** made in review that aren't in the spec are in `docs/decisions.md`. Read it too.

## Read first
1. `docs/spec.md`: what to build, screen by screen, with the behaviour and the "done when" list. **This is the source of truth.**
2. `data/dashboard.json`: every number and every piece of copy (titles, sub-lines, tooltips, button labels, table rows). Don't put numbers or copy in the code.
3. `docs/brand.md` and `docs/design-system.md`: the look and feel (colours, type, spacing, icons). If either is missing, stop and ask the designer for them; don't invent a brand.

Reference: the low-fi wireframes are on the FigJam board "Reporting", page "Wireframes • 1 Dec [Updates]" (desktop and mobile lanes). If the spec and the wireframes disagree, follow the spec and mention the difference.

## How we work, in order
Step 1 (look & feel) is done, and step 2 is under way for the review v1 scope only.

1. **Look & feel first.** Build `style.html` with 2–3 directions from the brand and design system docs (spec §8). Show them, wait for a pick, then set the tokens in `styles/tokens.css`.
2. **Build the desktop dashboards**, then the drawers, then the toggles, tooltips and states.
3. **Build tablet and mobile** (spec §3.2–3.3, §6.3).
4. **Check against "done when"** (spec §13). Run the screenshot script (spec §12).
5. **Publish to GitHub Pages** and share the link.

Keep changes small and show progress often. After each step, tell the designer what changed and what to look at.

## Rules
- **Stack:** plain HTML, CSS and JS (ES modules). No build step, no framework, so GitHub Pages can serve the repo as it is.
- **Data and copy:** all numbers and copy come from `data/dashboard.json`. If copy needs to change, change it there.
- **Styling:** colours, spacing and type only come from CSS custom properties in `styles/tokens.css`. No raw hex values elsewhere.
- **Drawers are read-only.** They show the filters already applied and never offer filtering, comparing or a week/month switch. The one exception is the Bar/Donut switch on Category mix.
- **Insight cards:** no charts on the cards, and no icon in front of card, chart or action-card titles. Each insight card has a top-right slot: recipe image, avatar, or its icon in a pale burgundy circle (spec §5.3). Otherwise icons only go in the sidebar nav (which matches the cookbook's), on page titles and on the "Needs action" heading.
- **Mobile:** drawers become **full-screen modals with a fixed top bar and a ‹ back button**, not bottom sheets.
- **Accessibility:** keyboard access, focus rings and focus trapping in drawers are part of "done", not extras (spec §9).
- **Public repo:** it's public, so keep it to placeholder data and design files. No client documents, names of real people or anything confidential.
- **Language:** UK English in all copy (e.g. "colour", "categorise").

## Commands
- **Run locally:** `npx serve .` (or `python3 -m http.server`), then open `http://localhost:3000/#/recipe-loading`
- **Screenshots:** `node scripts/screenshots.mjs`, which writes to `screenshots/` (spec §12)
- **Publish:** push to `main` (always). Pages serves from `main` / root.

## Open questions
These are listed in spec §11 with the default to build. Build the default, and say so when you show the result.
