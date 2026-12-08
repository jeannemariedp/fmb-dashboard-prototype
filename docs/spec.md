# FMB culinary dashboard · prototype spec

> The build spec for the clickable prototype. It describes what to build. The sample numbers and all copy live in `data/dashboard.json`.
>
> Source: FigJam board "Reporting", page "Wireframes • 1 Dec [Updates]" (low-fi desktop and mobile, updated 7 Dec 2026). Status: ready to build. Open questions are in section 11, each with the default to build.

---

## Review scope (v1)

Scope for the next client review. Build only this, to the sections it points to:

- **Recipe popularity** page only (section 5): sidebar, header with filters, hero chart, the 4 insight cards with the # / % switch, Needs action, and the Prototype panel with the **View switch only** (no filter actions).
- **Most downloaded** drawer only (sections 6.1–6.2): opens from its card's text button and by its link; ×, Esc, the scrim and the browser back button close it; focus goes back to the card; Export CSV works.
- **Mobile** for those two (sections 3.3 and 6.3).
- Anything outside this scope shows a small toast, **"Not in this review"**: the other 3 insight cards, the other nav items (the other dashboards included) and the Needs action rows.

Everything else in this spec comes after the review.

---

## 1. What this prototype is for

The FMB cookbook is BaxterStorey's recipe platform. Chefs search for recipes, view them and download them as PDFs. The culinary team curates the library.

This dashboard shows the culinary team three things:
- what's in the library
- what chefs search for
- what chefs use

It also gives them numbers to prove adoption and impact to operations and leadership.

The prototype is for review sessions, including with the COO in January 2027, so people can click through:
- **3 dashboards:** Recipe loading, Search findings, Recipe popularity
- **12 insight drawers**, one per insight card
- **Desktop and mobile**
- **Operational and Leadership views**

It uses sample data only. Nothing connects to a backend.

## 2. Screens and routes

Use hash routing, so the site works on GitHub Pages with no server.

| Route | Screen |
|---|---|
| `#/recipe-loading` | Recipe loading dashboard (default route) |
| `#/search-findings` | Search findings dashboard |
| `#/recipe-popularity` | Recipe popularity dashboard |
| `#/<dashboard>/<insight-id>` | That dashboard with the insight drawer open, e.g. `#/recipe-popularity/most-downloaded` |
| `?view=leadership` | Leadership view (works on every route). Operational is the default. Set from the Prototype panel (section 5.6), or by the link |

How routing behaves:
- The browser back button closes an open drawer.
- Opening a drawer pushes a history entry.
- A drawer link can be shared.

## 3. Layout

### 3.1 Desktop (1240 px and wider; frames in FigJam are 1240 × 860)

```
┌───────────┬──────────────────────────────────────────────────────────┐
│ Sidebar   │ [icon] Title                                    [filters] │
│ 200 px    │        Sub-line                                           │
│           ├──────────────────────────────────────────────────────────┤
│           │ Hero chart card (full width)                              │
│           ├──────────┬──────────┬──────────┬──────────┬───────────────┤
│           │ Insight  │ Insight  │ Insight  │ Insight  │ (3–5 cards)   │
│           ├──────────┴──────────┴──────────┴──────────┴───────────────┤
│           │ [icon] Needs action  (Operational view only)              │
│           │ Action card(s)                                            │
└───────────┴──────────────────────────────────────────────────────────┘
```

### 3.2 Tablet (768–1239 px)

- The sidebar collapses to a ☰ menu, the same as on mobile.
- Insight cards sit in a 2-column grid.

### 3.3 Mobile (below 768 px; FigJam phone frames are 390 wide)

- **Top bar:** ☰ and "FMB cookbook". Tapping ☰ opens the nav as a panel from the left over a dimmed page, with × to close.
- **Order on the page, in one column:**
  1. Icon, title and sub-line
  2. Filter chips on one row
  3. Hero chart
  4. Insight cards, stacked
  5. Needs action (Operational view only)
- **No view switch on the page.** The view is set from the Prototype panel (section 5.6), which stays a small pill in the bottom-right corner on mobile too.
- **Search findings hero:** the word cloud shows the top 12 terms only (`mobileLimit`).
- **Insight drawers** open as **full-screen modals**, not bottom sheets (section 6.3).

## 4. Navigation (sidebar)

The sidebar **matches the cookbook's own side nav**, so the dashboards feel like part of the cookbook. It keeps the cookbook's **existing menu exactly as it reads today**, with the Dashboard group added at the end. Order, labels and icons come from `meta.nav`:
- Home, Search, Menus
- a divider
- **Food ▾**: Ingredients, Listed recipes
- **Content ▾**: Experts, Impact areas
- **Dashboard ▾** (new): Recipe loading, Search findings, Recipe popularity

Look (from the cookbook):
- `--dark` surface, 200 px wide, with the Baxter Storey logo at the top (`meta.logo`, white, 84 px wide). The logo has a text alternative.
- Each item is a Material Symbols icon and a label in white Lato. Icons: `home`, `search`, `menu_book`, `flatware` (Ingredients), `menu_book` (Listed recipes), `person` (Experts), `spa` (Impact areas); the dashboards use their page icons (`menu_book`, `search`, `favorite`).
- Group headings are toned back to read as headings: small, bold, muted (`--nav-heading`), with a chevron on the right. Their items are indented under them (`--nav-indent`).
- The current page is a light pill (`--nav-active`, white mixed 16% into `--dark`) with a bold label. Hover is a fainter pill.
- A hairline divider (`--nav-divider`) under Menus.

Rules:
- Only the three Dashboard pages are live in the prototype. The other items link to `#` and show a small "Not in this prototype" toast.
- The current dashboard is highlighted.
- All groups are open by default and can collapse.
- There's no Settings item.

## 5. Dashboard page

### 5.1 Header
- **Left:** the page icon, the dashboard title (h1), and the **sub-line** under it in a muted colour. There is **no tooltip** on the page title; the sub-line does that job.
  - **Page icon:** the brand heading style. A white Material Symbols icon in a **40 px `--brand` (burgundy) circle**, centred on the h1, with the sub-line lined up under the title. Icons: Recipe loading `menu_book`, Search findings `search`, Recipe popularity `favorite`.
- **Right:** the filters. Recipe loading has the date range only; Search findings and Recipe popularity have region and date range.
- **No Operational | Leadership switch in the header.** In the product, the view comes from the user's permissions, so it isn't a control on the page. The prototype switches it from the Prototype panel (section 5.6).
- **Filters:** dropdowns with the values from `meta.regions` and `meta.dateRanges`.
  - In the prototype, changing a filter updates the chip labels and the "Showing" tags in drawers only. The numbers don't change; this is sample data.
  - Show a small "Sample data" note in the footer so nobody is misled.

### 5.2 Hero card
- **Title and tooltip:** no icon in front of the title and **no ⓘ**. The title carries `tooltip`, the same way as the insight card labels (section 5.3): a faint dotted underline at rest, solid on hover or focus.
- **Legend:** under the title.
- **Chart:** as described in `hero.chart`.
  - **Recipe loading:** monthly bars, plus a line for the running total on its own scale.
  - **Search findings:** a word cloud.
    - Word size scales with the number of searches.
    - The top 3 terms use the accent colour; terms with no results use the warning colour.
    - Hovering a word shows a tooltip such as "vegan brunch · 1,420 searches · +12%".
  - **Recipe popularity:** monthly bars, with the last month highlighted, and a dashed line for the same period last year.
- **Hover on a bar or point:** shows a tooltip with the value.

### 5.3 Insight card
One per item in `insights`, in a single row on desktop. Kept uncluttered: no icons, no charts, and one control that opens the drawer.

Top to bottom:

| Part | Behaviour |
|---|---|
| Top-right slot | Every card has one 36 px slot in its top-right corner, top-aligned with the label. It shows, in order of preference: the **recipe image** (`image: "recipe"`, a rounded placeholder), the **expert avatar** (`image: "avatar"`, round), or, as the fallback, the card's **icon** (`icon`, a Material Symbols name) in a **pale burgundy circle** (`--brand-pale` fill, `--brand` icon; the pale partner of the solid burgundy heading icon). A card with neither falls back to `query_stats`. The label and subject wrap beside it |
| Label | `label` in a muted colour. **No ⓘ icon and no icon in front of it.** The label itself carries `tooltip`. A **faint dotted underline** at rest shows it has one; on hover or keyboard focus it shows the tooltip and the underline turns **solid** to show it's active (on mobile it opens on tap and closes on the next tap). Esc closes it |
| Subject | `subject` in Lora, semibold, directly under the label with a tight gap (`--space-1`). Long subjects wrap |
| Big number | `value.number` or `value.percent`, depending on the unit currently selected. Large and bold, in Lora. **No charts on cards** |
| Unit switch | A quiet text toggle to the right of the number, on the **same baseline**, like a password field's Show / Hide: no border or fill, small bold muted text that **names the other unit** ("Show %" or "Show #"; screen readers hear "Show as %" or "Show as #"). Clicking it swaps the number and the meta line, and the toggle then offers the unit you left. On hover or focus the text darkens and underlines; no tooltip, as the label says what it does. The starting unit is `defaultUnit`. The choice is kept for the session |
| Meta line | `meta[unit]` in a muted colour, then `delta` coloured green (+) or red (−). Directly under the number with a tight gap (`--space-1`) |
| Tag | If `tag` is set, a small pink chip with burgundy text (`--pink` fill, `--brand` text; e.g. "Tracking to build", "Target to confirm"). `--pink` is a prototype addition, not in the cookbook palette |
| Text button | `cta` followed by ›, e.g. "View monthly downloads ›", as a **text button** (`btn-link`), pinned to the bottom of the card so the buttons line up across a row. The chevron is centred on the text and stays with the last word when the label wraps. Underlines on hover; visible focus ring. **It's the only thing that opens the drawer** |
| Card | **Not clickable** and has no hover state or focus stop of its own. The target is the text button. Padding is 16px all round (`--insight-card-padding`), tighter than the 24px on other cards, to leave more room for content |

### 5.4 Needs action (Operational view only)
- **Section heading:** a burgundy lightning bolt (`bolt`) followed by "Needs action". The bolt reads as a prompt to act rather than a warning. This is the only icon in the section.
- **Action cards:** one card per item in `actions`.
  - **Card header:** `label` in a muted colour on the left, and a "`viewAll` ›" link on the right. **No icon.**
  - **Count:** `count`, large.
  - **Rows:** 3 rows that are clearly clickable, each with a full-width hover background and a › at the end.
    - At rest, a row shows the name and the detail (on desktop the detail sits on the right; on mobile it goes on a second line).
    - On hover or focus, the detail is replaced by the row action in the accent colour (`rowAction`, e.g. "Complete recipe", "Assign expert", "Add a recipe", "Open recipe").
    - Clicking a row shows a toast "Would open the recipe editor". The editor isn't part of this prototype.

### 5.5 Leadership view
- Hides the whole **Needs action** section. Everything else stays the same, including cards and drawers.
- **In the product,** the view comes from the user's permissions: leadership users see the Leadership view. There's no switch on the page.
- **In the prototype,** it's switched from the Prototype panel (section 5.6), or with `?view=leadership` in the link. The choice is kept in the URL, so a link opens in the same view.

### 5.6 Prototype panel (prototype only, not part of the product)
A small floating tool for review sessions, fixed to the bottom-right of the viewport and outside the app layout.
- **Collapsed by default** to a small pill labelled "Prototype". Clicking it opens the panel; ×, Esc or a click outside closes it, and focus goes back to the pill.
- **Inside:**
  - **View:** Operational | Leadership. Switching updates `?view=` in the URL.
  - **Show empty state:** sets Region to Ireland and Date to Last 30 days on the current dashboard (Date only on Recipe loading).
  - Under Filters, an **"Applies to <dashboard>"** line names the dashboard these actions change.
  - **Reset filters:** puts the current dashboard's filters back to their defaults from `dashboard.json`.
- **Style:** it must read as a tool, not part of the cookbook: neutral greys, the system font, small, and above everything (drawers, modals, toasts). Its colours are separate tokens (`--proto-*`).
- **Mobile:** the same small pill in the bottom-right corner; the open panel fits the screen width.
- **Copy:** from `meta.prototypePanel` in `dashboard.json`.

## 6. Insight drawer

### 6.1 Content (the same on desktop and mobile)
From `drawers[<id>]`, top to bottom:
1. **Title** (`title`) and **sub-line** (`subline`). **No breadcrumb.**
2. **Banner:** if `banner` is set, an orange "Tracking to build" banner.
3. **Showing:** the label "Showing" followed by read-only tags. These are the page filters in force plus the card's subject (`showing`). **No filtering inside the drawer.** There are no dropdowns or × on the tags. To see other data, you close the drawer and change the page filters.
4. **Summary numbers:** three numbers (`kpis`), each with an optional note. Notes starting with + are green and notes starting with − are red. The numbers stay top-aligned in a row whether or not a number has a note.
5. **Chart card:** title, legend and chart (`chart`). There's **no Week/Month/Quarter switch.**
   - **Exception: Category mix** has a **Bar | Donut** switch in the top-right of the chart card. It opens on Bar.
     - Bar shows the 11 categories as stacked bars per month.
     - Donut shows the share of the library, with "250 complete recipes" in the centre and a list of all 11 categories with their share and count beside it.
     - Hovering a slice shows a tooltip. Only the chart changes.
6. **Table:** `table`, with `highlightRow` highlighted. Values starting with + are green and values starting with − are red; "Fail", "Missing data" and "No results" use the warning colour.
7. **Footer:** `footnote` (or the default "Counts complete recipes only · Data complete 87%") and an **Export CSV** button.
   - Export CSV really downloads the table as a CSV. This is cheap to build and makes the demo feel real.

### 6.2 Desktop: wide drawer from the right
- **Size:** 760 px wide, full height. The page behind is dimmed by a scrim.
- **Opening card:** the card whose button opened the drawer keeps an accent outline while the drawer is open.
- **Closing:** ×, Esc, a click on the scrim, or the browser back button. Focus goes back to the card button that opened the drawer.
- **Focus:** stays trapped inside the drawer while it's open.
- **Animation:** the drawer slides in from the right (200–250 ms) and the scrim fades in. Respect `prefers-reduced-motion`.

### 6.3 Mobile: full-screen modal
- Opens full screen over the page. Not a bottom sheet.
- **Fixed top bar**, which stays at the top while scrolling:
  - a **back** button on the left: a ← arrow (`arrow_back`) in a 44 px `--muted` circle, so it reads clearly as a button
  - next to it, the dashboard name (small, muted) above the insight name (`label` of the card, semibold)
  - a bottom border when the content has scrolled under it (no shadow)
- **Under the bar:** the same content as desktop, stacked.
  - The three summary numbers become full-width rows (label on the left, value and note on the right).
  - The chart card goes full width, with the legend wrapping.
  - **Tables show the first 3 columns.** The table runs off the right edge of the screen, so the 4th column is cut off by the edge. The rest are available by swiping sideways (horizontal scroll). A thin scroll bar under the table is visible from the start (drawn by the page, as iOS hides its own until you scroll), with a note "Swipe the table for N more columns →".
  - Export CSV becomes a full-width button.
- **Back:** ‹ and the browser back button both close the modal.

### 6.4 Empty state
When the current page filters give no data:
- The drawer keeps the title, sub-line and Showing tags.
- The rest is replaced by an empty message: a picture slot, the title "No downloads to show", one or two sentences, and a "Close" button. See `emptyState.example`.
- Export CSV is disabled.

**To trigger it in the prototype:** on Recipe popularity, use **Show empty state** in the Prototype panel (or set Region to **Ireland** and Date to **Last 30 days**), then open Most downloaded.

## 7. Content per dashboard

All copy and numbers are in `data/dashboard.json`. The table below is a summary only.

| Dashboard | Filters | Hero | Insights (→ drawer) | Needs action |
|---|---|---|---|---|
| Recipe loading | Date | Recipes loaded over time | Category mix, BNF, Plant-based, Impact areas, Beans is How | Incomplete recipes, No expert |
| Search findings | Region, date | Top search terms (word cloud) | Top converting, Worst converting, Trending | Searches with no results |
| Recipe popularity | Region, date | Downloads over time | Most downloaded, Most viewed, Most added to menus, Top expert | Low view-to-download |

The tracking-gap banner appears on Top converting, Worst converting and Most added to menus.

## 8. Look and feel

- Use **`docs/design-system.md`** (the cookbook's own brand and design system). All colours, type, spacing, radii and icons come from there, as its semantic tokens in `styles/tokens.css`, with shared component classes in `styles/ui.css` and the dashboard components in `styles/app.css`. The dashboard should feel like part of the cookbook, not a separate BI tool.
- **Direction: Editorial** (picked from three on `style.html`, 7 Dec 2026). Story-led, like the cookbook's own pages: spacious cards, Lora for the moments that matter, charts that label what matters instead of drawing a grid. `style.html` now shows Editorial only, one numbered section per part, and is the reference for the look and feel.
- **Key choices:**
  - **Surfaces:** the sidebar uses the `--dark` surface, like the cookbook's side nav. Page canvas is `--background`; cards are `--card`. The sidebar matches the cookbook's side nav: logo, icon + label items, collapsible groups, and a light `--nav-active` pill for the current page (section 4).
  - **Type:** the dashboard title is an h1 in Lora, and the drawer title an h2 in Lora. Card, chart and section titles are h3/h4 in Lato. Big numbers, action counts, drawer summary numbers and card subjects are in Lora (the design system's "short emphasis lines"). Sentence case throughout.
  - **Heading icons:** the brand heading style, a white icon in a 40 px `--brand` circle (section 5.1).
  - **Buttons:** the card CTA is a text button (`btn-link`); Export CSV is `btn-outline`; the empty-state Close is `btn-primary`. Tags and Showing chips are `.badge` variants.
  - **Drawer header:** a `--brand` band with a subtle one-hue vertical gradient (the one large brand surface, per the design system's gradient rules), white title and Showing tags on a soft translucent white fill (`--on-brand-soft`), no outline. The tracking banner sits under it as a pale orange panel.
  - **Elevation:** shadows only on the drawer and mobile modal. Insight cards have no hover state (section 5.3). The mobile top bar uses a bottom border, not a shadow.
  - **Icons:** Material Symbols Outlined, inlined SVG.
- **Text colours for small text (WCAG AA).** Four cookbook colours are below 4.5:1 for small text, so each has a text-only variant, darkened with `--foreground` just enough to pass on `--card`, `--background`, `--muted` and `--accent`:
  - `--muted-foreground-text` (#706a66): labels, meta lines, sub-lines, legends, chart labels
  - `--primary-text` (#077872): text buttons, "View all", row actions, chart callouts
  - `--status-success-text` (#0c7a50): + deltas and notes
  - `--status-warning-text` (#985d21): warning text, e.g. no-result terms, "Fail" in tables

  **Prototype only:** they aren't proposed for the cookbook's design system. Use them **only for small text and chart labels**. Fills, borders, icons, chart marks and big numbers keep the cookbook values. `--destructive` already passes and has no variant. Tags on insight cards are pink with `--brand` text (section 5.3).
- **Chart colour roles used in the data, mapped to tokens:**
  - `accent` → `--primary` (teal): the highlighted series
  - `neutral` → `--chart-neutral`: grey bars, a shade up from `--muted` (`--muted-foreground` mixed 24% into `--card`)
  - `muted` → `--muted-foreground`: comparison and dashed lines
  - `warning` → `--status-warning`: no results, worse-than-average, tracking gaps
  - `series-2` → `--secondary` (dark teal), `series-3` → `--brand` (burgundy): extra lines
  - Chart labels and axis text use `--muted-foreground-text`; the latest-value callout uses `--primary-text`
  - Deltas: `+` uses `--status-success-text`, `−` uses `--destructive`
  - For Category mix, use an 11-step scale: teal shades (mixes of `--primary` and `--secondary` with `--card`), then greys, darkest to lightest. Don't add new hues.
- **Chart treatment (Editorial):** wide bars with rounded tops, no grid or y axis; direct labels for the peak, the low and the latest value, and the comparison line's latest value. Every chart keeps its tooltip and text alternative (section 9).
- **Icons:** in the sidebar nav (section 4), on the page title, on the "Needs action" heading, and in the insight cards' top-right slot when a card has no image (section 5.3). Never in front of a title, and not on chart titles or action cards.
- **Images:** recipe images and expert avatars on Recipe popularity are small (36 px) placeholders in the insight cards' top-right slot.
- **Prototype panel:** uses its own neutral `--proto-*` tokens and the system font, so it never reads as part of the cookbook (section 5.6).

## 9. Accessibility (minimum)

- **Keyboard and focus:**
  - Everything clickable works with the keyboard and shows a visible focus ring.
  - Drawers and modals trap focus and return it to the card button that opened them.
- **Tooltips:** open on focus as well as hover, and close with Esc.
- **Colour:**
  - Colour is never the only signal: deltas keep their + or − sign, and no-result terms are listed in the drawer table.
  - Text contrast meets WCAG AA.
- **Charts:** each chart has a text alternative. The drawer table counts as the text alternative for the drawer chart. The hero chart gets an `aria-label` summary.

## 10. Tech

Plain HTML, CSS and JavaScript (ES modules), with no build step, so GitHub Pages can serve the repo as it is.
- Charts are small hand-written SVG modules (bars, stacked bars, line, donut, word cloud), so they follow the design tokens exactly. A small library is OK if it saves real time, but loaded from a pinned CDN version with no build step.
- One `data/dashboard.json`, loaded at start-up. Don't put numbers in the HTML.

Suggested structure:
```
index.html
style.html            ← look & feel options (phase 1)
styles/tokens.css     ← from docs/design-system.md
styles/ui.css         ← .btn, .badge, .select etc.
styles/app.css
src/main.js           ← routing, view (from the URL), state
src/prototype-panel.js ← the floating Prototype panel (section 5.6)
src/render/*.js       ← sidebar, header, hero, insight-card, action-card, drawer, modal
src/charts/*.js       ← bars, line, stacked, donut, wordcloud
data/dashboard.json
docs/spec.md, docs/design-system.md
scripts/screenshots.mjs  ← Playwright capture (section 12)
```

## 11. Open questions and the default to build

| Question | Default in the prototype |
|---|---|
| Plant-based headline: vegan only, or vegan + vegetarian? The agreed data doc says vegan, with vegetarian as a filter; the wireframes said "Vegan + vegetarian" | **Vegan** (per the agreed data doc). Note it on the card tooltip |
| # / % choice: remember it, or reset when the page reloads? | Keep it for the session; reset on reload |
| Category mix drawer: open on Bar or Donut? | Bar |
| Mobile modal: ‹ back or × close in the top bar? | ‹ back |
| Mobile long tables: swipe sideways, or 3 columns with the rest in the CSV only? | Swipe sideways |
| Plant-based target (50%) | Show it, with the "Target to confirm" tag |
| Search conversion: does it end at the view or the download? | Tile shows "led to a view"; the drawer shows both |
| "Added to menu" and search-to-view tracking | Sample data, with the orange tracking banner |

## 12. Screenshots for the record

`scripts/screenshots.mjs` uses Playwright to capture every state at **1440 × 900** (desktop) and **390 × 844** (mobile, full page), named `<viewport>-<dashboard>[-<insight>][-<state>].png`:
- the 3 dashboards, in Operational and Leadership views
- the 12 drawers (desktop) and 12 modals (mobile)
- Category mix with Donut selected
- the empty state
- the mobile menu open
- one card with its tooltip open, and one with the unit switched to %
- the Prototype panel open (one desktop shot only)

The Prototype panel is hidden in every other shot.

These go onto a separate FigJam page, "Prototype v1 · screenshots". Re-run the script after every round of changes.

## 13. Done when

- [ ] All 3 dashboards render from `dashboard.json` at desktop, tablet and mobile widths
- [ ] All 12 insight cards open their drawer (desktop) or full-screen modal (mobile) from their text button
- [ ] Drawer URLs can be shared; back, Esc and × close them; focus returns to the card's button
- [ ] The Show # / Show % toggle swaps the number and meta line on every card
- [ ] The header has no view switch, on desktop or mobile
- [ ] The Prototype panel's View switch hides and shows Needs action, and `?view=leadership` opens the Leadership view
- [ ] The Prototype panel is a collapsed pill by default (desktop and mobile), opens on click, and closes with ×, Esc or a click outside
- [ ] Show empty state and Reset filters in the Prototype panel work
- [ ] Category mix Bar/Donut switch works
- [ ] Tooltips work on hover, focus and tap
- [ ] Export CSV downloads the drawer table
- [ ] The empty state can be reached (Ireland, Last 30 days, Most downloaded), by hand or from the Prototype panel
- [ ] Nav matches the cookbook's side nav; groups collapse; items outside Dashboard show the "Not in this prototype" toast
- [ ] No console errors; keyboard-only run-through passes
- [ ] Screenshot script runs and produces the full set, with the Prototype panel hidden except in its own shot
- [ ] Published to GitHub Pages and the link works
