# FMB culinary dashboard · prototype spec

> The build spec for the clickable prototype. It describes what to build. The placeholder numbers and all copy live in `data/dashboard.json`.
>
> Source: FigJam board "Reporting", page "Wireframes • 1 Dec [Updates]" (low-fi desktop and mobile, updated 7 Dec 2026). Status: ready to build. Open questions are in section 11, each with the default to build.

---

## Review scope (v1)

Scope for the next client review. Build only this, to the sections it points to:

- **Recipe popularity** page only (section 5): sidebar, header with filters, hero chart, the 4 insight cards with the # / % switch, Needs action, and the Prototype panel with the **View switch only** (no filter actions).
- **Most downloaded** drawer only (sections 6.1–6.2): opens from its card's text button and by its link; ×, Esc, the scrim and the browser back button close it; focus goes back to the card; Export CSV works. Its **leaderboard** loads any of the top 10 recipes into the same drawer (section 6.1).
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

It uses placeholder data only. Nothing connects to a backend.

## 2. Screens and routes

Use hash routing, so the site works on GitHub Pages with no server.

| Route | Screen |
|---|---|
| `#/recipe-loading` | Recipe loading dashboard (default route) |
| `#/search-findings` | Search findings dashboard |
| `#/recipe-popularity` | Recipe popularity dashboard |
| `#/<dashboard>/<insight-id>` | That dashboard with the insight drawer open, e.g. `#/recipe-popularity/most-downloaded` |
| `#/<dashboard>/<insight-id>/<recipe-slug>` | A drawer with a leaderboard, showing the recipe chosen from it, e.g. `#/recipe-popularity/most-downloaded/harissa-chicken-traybake`. Without a slug, the drawer shows its card's recipe |
| `?view=leadership` | Leadership view (works on every route). Operational is the default. Set from the Prototype panel (section 5.6), or by the link |

How routing behaves:
- The browser back button closes an open drawer.
- Opening a drawer pushes a history entry, and so does each recipe chosen from a leaderboard. Back steps through the recipes, then closes the drawer.
- ×, Esc and the scrim close the drawer in one go, whatever was chosen inside it.
- A drawer link can be shared, with or without a recipe slug.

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
  - In the prototype, changing a filter updates the chip labels and the "Showing" tags in drawers only. The numbers don't change; this is placeholder data.
  - Show a small "Placeholder data" note in the footer so nobody is misled.

### 5.2 Hero card
- **Title and tooltip:** no icon in front of the title and **no ⓘ**. The title carries `tooltip`, the same way as the insight card labels (section 5.3): a faint dotted underline at rest, solid on hover or focus.
- **Legend:** under the title.
- **Chart:** as described in `hero.chart`.
  - **Recipe loading:** monthly bars, plus a line for the running total on its own scale.
  - **Search findings:** a word cloud.
    - Word size scales with the number of searches.
    - Every term is in the text colour; size alone says which were searched most.
    - Terms with no results are faded (`--chart-no-results`, the solid pink at 80%) with a fine dashed underline in the full pink (`--chart-no-results-line`), so the gap reads at a glance. The legend says so (section 8.1).
    - Hovering a word shows a tooltip such as "vegan brunch · 1,420 searches · +12%".
  - **Recipe popularity:** monthly bars in `--chart-context`, with the last month in `--chart-highlight`, and a fine dashed line in `--chart-comparison` for the same period last year.
- **Hover on a bar or point:** shows a tooltip with the value.

### 5.3 Insight card
One per item in `insights`, in a single row on desktop. Kept uncluttered: no charts, and one control that opens the drawer.

**Every dashboard uses the answer card**, which reads **"what is this > answer > change"**. It was built first on Recipe popularity (review v1). Top to bottom:

| Part | Behaviour |
|---|---|
| Label | `label`, small and muted (`--muted-foreground-text`). **No ⓘ icon and no icon in front of it.** The label itself carries `tooltip`: a **faint dotted underline** at rest shows it has one; on hover or keyboard focus it shows the tooltip and the underline turns **solid** (on mobile it opens on tap and closes on the next tap). Esc closes it |
| Answer | `subject`, the recipe or expert name, as the **hero**: Lora 600 at `--card-answer-size` (the h2 size, 1.875rem), in **`--brand`** (burgundy). **Long names are fitted to the card's width** (tested with "Charred hispi cabbage, crispy chickpea & tahini Caesar salad"): the answer keeps the large size if it fits in `meta.ui.cardAnswer.largeMaxLines` (2) lines; otherwise it drops to `--card-answer-size-long` (the h3 size, 1.5rem); and if it still needs more than `maxLines` (3), it's cut at the last whole word that fits, without trailing punctuation or "&", and ends with "…". So the same name can show in full on a wide card and cut on a narrow one (at 1440 px: "Charred hispi cabbage, crispy chickpea…"; on a 390 px phone, in full on 3 lines). It's refitted when the width changes. Screen readers always hear the full name, and the drawer title shows it in full. Beside it, on the right, the **recipe image** (`image: "recipe"`, rounded) or **expert avatar** (`image: "avatar"`, round), from `photo` (a placeholder where there's none), at `--card-answer-media-size` (48 px). A card with neither shows its icon in a pale burgundy circle (`--brand-pale` fill, `--brand` icon), falling back to `query_stats` |
| Change | **The change only**, from `change[unit]`: e.g. "+18%" or "+63 downloads". Green for +, red for −, bold, `--text-lg`. **There is no big count on the card**: the count is in the drawer |
| Unit switch | A quiet text toggle **at the end of the change line**, like a password field's Show / Hide: no border or fill, small bold muted text that **names the other form** ("Show #" or "Show %"; screen readers hear "Show as #" or "Show as %"). It swaps the change between % and count (+18% ↔ +63 downloads). On hover or focus the text darkens and underlines. The starting form is `defaultUnit` (`percent` on Recipe popularity). The choice is kept for the session |
| Tag | Optional. If `tag` is set, a small pink chip with burgundy text, under the change line, e.g. "Target to confirm" on Plant-based (Recipe loading). No Recipe popularity card has one. `--pink` is a prototype addition, not in the cookbook palette |
| Text button | `cta` followed by ›, e.g. "View monthly downloads ›", as a **text button** (`btn-link`), at the **bottom right** of the card, so the buttons line up across a row. (In the prototype, the other dashboards' earlier cards still show it bottom left.) The chevron is centred on the text and stays with the last word when the label wraps. Underlines on hover; visible focus ring. **It's the only thing that opens the drawer** |
| Card | **Not clickable** and has no hover state or focus stop of its own. The target is the text button. Padding is 16px all round (`--insight-card-padding`), with 8px (`--space-2`) between the parts, so the cards stay compact. Cards in a row share the height of the tallest; the text button sits at the bottom, so the spare space goes above it |

Data: each Recipe popularity card has `change: { percent, number }` instead of `value`, `meta` and `delta`. The four cards: Most downloaded +18% / +63 downloads; Most viewed +24% / +159 views; Most added to menus +50% / +4 menus; Top expert +11% / +123 downloads.

**The earlier card is retired for the build.** It was rendered from `value`, `meta` and `delta` (label, subject, big number with the # / % switch on its baseline, meta line and delta, then tag and text button, with the image or icon in a 36 px top-right slot). The prototype's other dashboards still show it, and their data in `dashboard.json` still has those fields, but don't build it: every dashboard's cards are answer cards, as above (see section 14.1).

### 5.4 Needs action (Operational view only)
- **Section heading:** a burgundy lightning bolt (`bolt`) followed by "Needs action". The bolt reads as a prompt to act rather than a warning. This is the only icon in the section.
- **Action cards:** one card per item in `actions`, with the same 16px inner padding as the insight cards (`--insight-card-padding`); the rows' hover background still runs to the card edges.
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
1. **Title** (`title`) and **sub-line** (`subline`). **No breadcrumb.** Where the drawer is about one recipe, the header shows its **recipe image** beside the title (the same placeholder as on the card, at `--drawer-media-size`, 64 px), and the title names it: "Smoky bean chilli · downloads over time" (`title` is a template, `{recipe} · downloads over time`).
2. **Showing:** the label "Showing" followed by read-only tags: **the page filters in force only** (region and date, or date only on Recipe loading). **No filtering inside the drawer.** There are no dropdowns or × on the tags. To see other data, you close the drawer and change the page filters.
   - **Rule, for every drawer: Showing never repeats the drawer's subject.** The title already names it (the recipe, term or expert), so a subject tag would say the same thing twice. This holds for a recipe chosen from the leaderboard too. Scope notes that aren't the subject (e.g. "Complete recipes", "vs previous 90 days") can stay.
3. **Summary numbers:** three numbers (`kpis`), each with an optional note, in Lora and **`--brand`** (burgundy). Notes starting with + are green and notes starting with − are red. The numbers stay top-aligned in a row whether or not a number has a note.
4. **Chart:** title, legend and chart (`chart`), sitting **straight on the drawer background, with no card or border around it**. There's **no Week/Month/Quarter switch.**
   - **Most downloaded: the selected region versus all regions.** Two lines only: the page's region (e.g. "London", `--chart-highlight` teal, the stronger line, its end label in bold) and **"All regions"**, the total (dashed grey, `--chart-comparison`). No average line, and the recipe name isn't in the legend (the title names it).
     - **Both lines are indexed to January (= 100)**, so a region and the much bigger total share one honest scale and you compare their shape. A note under the chart title says so (`chart.index.note`).
     - Both lines are **labelled directly at their last point**: name over the change since January (e.g. "+38%").
     - Tooltips and the text alternative keep the real downloads (e.g. "London 69 downloads (+38% since Jan)"). The winter season band stays. **If the page region is "All regions"**, the chart shows the single total line, solid, in teal and not indexed.
   - **Exception: Category mix** has a **Bar | Donut** switch in the top-right of the chart. It opens on Bar.
     - Bar shows the top 5 categories plus Other as stacked bars per month (section 8.1).
     - Donut shows the share of the library, with "250 complete recipes" in the centre and a list of all 11 categories with their share and count beside it.
     - Hovering a slice shows a tooltip. Only the chart changes.
5. **Divider**, then the **table**.
   - **Most downloaded: a leaderboard** replaces the monthly table. "Top 10 recipes in <region>" (`leaderboard.title`), ranked, with columns **#** (#1…#10), **Recipe** (a 32 px image thumbnail, `--thumb-size`, then the name), **Downloads**, **Change**, **Views** and **View → download**, from `recipes`. #1 is Smoky bean chilli with 410 downloads, the same as the card.
     - The **recipe showing is highlighted**: `--chart-row-highlight` row with a 3 px `--chart-row-edge` teal edge on the left, bold.
     - **Every row is clickable**, and the recipe name in it is a link, so it works from the keyboard (Tab, then Enter). The row darkens on hover or focus.
     - Choosing a row **loads that recipe into the same drawer**: title, image, summary numbers, chart and highlighted row all update, the drawer scrolls back to the top and focus moves to the title. The URL becomes `#/recipe-popularity/most-downloaded/<recipe-slug>` (section 2). The browser back button returns to the previous recipe.
     - Each recipe in `recipes` has its rank, the leaderboard numbers, its three `kpis` and its monthly `series` (`region` and `all`). The page's region is placeholder data: every region shows the London numbers.
   - **Other drawers:** `table`, with `highlightRow` highlighted. Values starting with + are green and values starting with − are red, but only where up is good or bad. "Fail" is red (`--destructive`); "Missing data" and "No results" use the warning text colour. The highlighted row uses `--chart-row-highlight` with a teal edge.
6. **Footer:** `footnote` (or the default "Counts complete recipes only · Data complete 87%") and an **Export CSV** button.
   - Export CSV really downloads the table as a CSV (the leaderboard, on Most downloaded). This is cheap to build and makes the demo feel real.

### 6.2 Desktop: wide drawer from the right
- **Size:** 760 px wide, full height. The page behind is dimmed by a scrim.
- **Opening card:** the card whose button opened the drawer keeps an accent outline while the drawer is open.
- **Header:** the `--brand` band, with the recipe image left of the title and × on the right; Showing underneath (section 6.1).
- **Closing:** ×, Esc, a click on the scrim, or the browser back button (which first steps back through any recipes chosen from the leaderboard). Focus goes back to the card button that opened the drawer.
- **Focus:** stays trapped inside the drawer while it's open.
- **Animation:** the drawer slides in from the right (200–250 ms) and the scrim fades in. Respect `prefers-reduced-motion`.

### 6.3 Mobile: full-screen modal
- Opens full screen over the page. Not a bottom sheet.
- **One burgundy header** (`--brand`): the fixed top bar and the drawer's band are merged into one section. It holds:
  - a **back** button on the left: a ← arrow (`arrow_back`) in a 44 px circle of translucent white (`--on-brand-soft`), so it reads clearly as a button on the burgundy
  - the **recipe image**, the same placeholder as on the card and the desktop header, at a smaller size (`--modal-media-size`, 48 px)
  - **one label**, the insight name (`label` of the card, e.g. "Most downloaded"), small and muted, above
  - the **heading**: the recipe name alone, in Lora (the desktop title's "· downloads over time" is dropped)
  - under them, the **filter chips** after "Showing" (e.g. London, Last 12 months)
  - **Not in the header:** the sub-line, the dashboard name ("Recipe popularity" eyebrow) and a recipe chip.
- **On scroll:** the chips scroll away with the content, and the header **shrinks to one fixed line**: the arrow, a small image (`--modal-media-size-condensed`, 32 px), the label and the heading on one line (cut with … if long). It grows back at the top.
- **Under the header:** the same content as desktop, stacked.
  - The three summary numbers become full-width rows (label on the left, value and note on the right).
  - The chart goes full width, with the legend wrapping.
  - **Tables show the first 3 columns.** The table runs off the right edge of the screen, so the 4th column is cut off by the edge. The rest are available by swiping sideways (horizontal scroll). A thin scroll bar under the table is visible from the start (drawn by the page, as iOS hides its own until you scroll), with a note "Swipe the table for N more columns →". On the leaderboard the 3 columns are #, Recipe and Downloads, and Change is cut by the edge.
  - Export CSV becomes a full-width button.
- **Back:** ‹ and the browser back button both close the modal (the browser back button first steps back through any recipes chosen from the leaderboard, as on desktop).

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


## 8. Look and feel

- Use **`docs/design-system.md`** (the cookbook's own brand and design system). All colours, type, spacing, radii and icons come from there, as its semantic tokens in `styles/tokens.css`, with shared component classes in `styles/ui.css` and the dashboard components in `styles/app.css`. The dashboard should feel like part of the cookbook, not a separate BI tool.
- **Direction: Editorial** (picked from three on `style.html`, 7 Dec 2026). Story-led, like the cookbook's own pages: spacious cards, Lora for the moments that matter, charts that label what matters instead of drawing a grid. `style.html` now shows Editorial only, one numbered section per part, and is the reference for the look and feel.
- **Key choices:**
  - **Surfaces:** the sidebar uses the `--dark` surface, like the cookbook's side nav. Page canvas is `--background`; cards are `--card`. The sidebar matches the cookbook's side nav: logo, icon + label items, collapsible groups, and a light `--nav-active` pill for the current page (section 4).
  - **Type:** the dashboard title is an h1 in Lora, and the drawer title an h2 in Lora. Card, chart and section titles are h3/h4 in Lato. Big numbers, action counts, drawer summary numbers, card answers and card subjects are in Lora (the design system's "short emphasis lines"). Sentence case throughout.
  - **Heading icons:** the brand heading style, a white icon in a 40 px `--brand` circle (section 5.1).
  - **Buttons:** the card CTA is a text button (`btn-link`); Export CSV is `btn-outline`; the empty-state Close is `btn-primary`. Tags and Showing chips are `.badge` variants.
  - **Drawer header:** a `--brand` band with a subtle one-hue vertical gradient (the one large brand surface, per the design system's gradient rules), the recipe image beside a white title, and Showing tags on a soft translucent white fill (`--on-brand-soft`), no outline. On mobile it's solid `--brand` and takes in the top bar (section 6.3).
  - **Burgundy is the hero colour for answers:** the insight card answer and the drawer's three summary numbers are `--brand`. On `--card` it's about 16:1, well above AA.
  - **Elevation:** shadows only on the drawer and mobile modal. Insight cards have no hover state (section 5.3). The mobile top bar uses a bottom border, not a shadow.
  - **Icons:** Material Symbols Outlined, inlined SVG.
- **Text colours for small text (WCAG AA).** Four cookbook colours are below 4.5:1 for small text, so each has a text-only variant, darkened with `--foreground` just enough to pass on `--card`, `--background`, `--muted` and `--accent`:
  - `--muted-foreground-text` (#706a66): labels, meta lines, sub-lines, legends, chart labels
  - `--primary-text` (#077872): text buttons, "View all", row actions, chart callouts
  - `--status-success-text` (#0c7a50): + deltas and notes
  - `--status-warning-text` (#985d21): warning text, e.g. no-result terms, "Fail" in tables

  **Prototype only:** they aren't proposed for the cookbook's design system. Use them **only for small text and chart labels**. Fills, borders, icons, chart marks and big numbers keep the cookbook values. `--destructive` already passes and has no variant. Tags on insight cards are pink with `--brand` text (section 5.3).
- **Chart colours:** charts use only the `--chart-*` tokens in section 8.1, never a raw value or a design-system token directly. Chart roles in the data (`color`) name a token: `highlight` → `--chart-highlight`, `context` → `--chart-context`, `comparison` → `--chart-comparison`, `series-2` → `--chart-series-2`, and so on.
- **Chart treatment (Editorial):** wide bars with rounded tops, no grid or y axis; direct labels for the peak, the low and the latest value, and the comparison line's latest value. Every chart keeps its tooltip and text alternative (section 9).
- **Icons:** in the sidebar nav (section 4), on the page title, on the "Needs action" heading, and in the insight cards' slot when a card has no image (section 5.3). Never in front of a title, and not on chart titles or action cards.
- **Images:** recipe photos are in `assets/recipes/<recipe-slug>.jpg` and the expert avatar in `assets/experts/`, set by `photo` in the data (on cards and on each leaderboard recipe). They're decorative (`alt=""`), as the name is always beside them. A recipe with no `photo` shows a pale placeholder. Sizes: 48 px beside the card answer, 64 px in the desktop drawer header, 48 px (32 px scrolled) in the mobile header, and 32 px thumbnails in the leaderboard. The same photo stands for the same recipe everywhere.
- **Prototype panel:** uses its own neutral `--proto-*` tokens and the system font, so it never reads as part of the cookbook (section 5.6).

### 8.1 Chart colour roles

Decided in the chart colour round (8 Dec 2026, recorded in `charts.html` and `docs/decisions.md`). Every token is built from the design-system tokens in `styles/tokens.css`, plus one prototype addition: **`--pink-solid`** (#93355c, "Raspberry"), a solid pink in the same hue as `--brand` and `--pink`, kept away from `--destructive` so it never reads as "bad". Contrast is against `--card` (white). Marks need 3:1 (WCAG 1.4.11) unless they are context and labelled; text needs 4.5:1.

| Token | Built from | On `--card` | What it's for |
|---|---|---|---|
| `--chart-highlight` | `--primary` | 4.2:1 | The one thing to look at: the latest bar, the selected region, the main line. Teal means "latest" or "selected", nothing else. |
| `--chart-context` | `--muted-foreground` 24% into `--card` | 1.3:1 | Bars behind the highlight. Context only; the values are labelled or in the tooltip. |
| `--chart-comparison` | `--muted-foreground` | 3.5:1 | Comparison lines, always dashed: last year, All regions, an average. |
| `--chart-target` | `--muted-foreground` | 3.5:1 | Target lines, dashed and labelled. |
| `--chart-band` | `--muted-foreground` 8% into `--card` | 1.1:1 | Shaded bands behind a line, e.g. the winter season. Labelled. |
| `--chart-series-1` | `--primary` | 4.2:1 | First line when a chart has several series. |
| `--chart-series-2` | `--pink-solid` | 7.2:1 | Second series. |
| `--chart-series-3` | `--brand` | 17.2:1 | Third series. |
| `--chart-total` | `--chart-series-2` | 7.2:1 | A running total over bars (Recipe loading), on its own scale. |
| `--chart-cat-1` … `--chart-cat-5` | `--secondary`, `--primary` 15%, `--pink-solid`, `--pink`, `--brand` | 8.0, 1.2, 7.2, 1.3, 17.2:1 | Category mix: the top 5 categories, alternating dark and pale so neighbours always differ in lightness. The pale ones are labelled. |
| `--chart-cat-other` | `--muted-foreground` 60% into `--card` | 2.0:1 | Category mix: Other. Labelled. |
| `--chart-no-results` | `--pink-solid` 80% into `--card` | 4.6:1 | Word cloud: terms with no results (faded; the lightest that still passes AA for text). |
| `--chart-no-results-line` | `--pink-solid` | 7.2:1 | Word cloud: the dashed underline under those terms. |
| `--chart-row-highlight` | `--accent` | 1.1:1 | Table and leaderboard: the row showing. Background only. |
| `--chart-row-edge` | `--primary` | 4.2:1 | Table and leaderboard: the 3 px edge on the highlighted row, so it doesn't rely on the pale fill. |
| `--chart-warning` | `--status-warning` | 2.7:1 | Status only: worse than average. Never a series colour. |
| `--chart-grid` | `--border` | hairline | The baseline. Decorative. |
| `--chart-label`, `--chart-label-strong`, `--chart-label-accent` | `--muted-foreground-text`, `--foreground`, `--primary-text` | 5.3, 19.1, 5.3:1 | Chart text: ticks and labels, the strongest label, the latest-value callout. |
| `--chart-dash`, `--chart-dash-width` | | | The dash: `3 2` (3 on, 2 off), square ends, 1.5 px. Applied with the `.chart-dash` class. |

**Rules**

- **Status colours only for meaning.** Green, red and warning mean good, bad and "needs a look". They are never a series or category colour. In tables, + and − are only green and red where up is good or bad; "Fail" is red; "Missing data" and "No results" use the warning text colour.
- **One highlight.** A chart has at most one teal mark (or line): the latest or selected value. Everything else is context grey or a comparison.
- **Direct labels over legends.** Lines are named at their last point; the latest value and comparison have callouts. A legend under the title stays for the hero, but the chart must read without it. Marks below 3:1 (context bars, bands, pale categories) are only allowed when their values are labelled or in the tooltip and text alternative.
- **Dashes for comparisons and targets.** Last year, All regions, averages and targets are dashed with `--chart-dash` (3 on, 2 off, square ends, 1.5 px), so they read without colour. Legend keys draw the same dash. The word cloud's no-result underline uses the same rhythm.
- **Comparing a region with the total:** index both to the first month (= 100) rather than plotting raw counts on one axis, and keep the real counts in the tooltip and text alternative (section 6.1).
- **Many categories:** show the top 5 plus Other (`--chart-cat-1…5`, `--chart-cat-other`), in that order, never more hues. Neighbours alternate between dark and pale so they stay apart for colour-blind readers and in greyscale. The full list goes in the table or the donut's list.
- **No new hues.** A new colour means a new token built from the design system, agreed with the designer first. Chart code uses `var(--chart-…)` only.

## 9. Accessibility (minimum)

- **Keyboard and focus:**
  - Everything clickable works with the keyboard and shows a visible focus ring.
  - Drawers and modals trap focus and return it to the card button that opened them.
- **Tooltips:** open on focus as well as hover, and close with Esc.
- **Colour:**
  - Colour is never the only signal: deltas keep their + or − sign, and no-result terms are listed in the drawer table.
  - Text contrast meets WCAG AA.
- **Charts:** each chart has a text alternative. The hero chart and the drawer charts get an `aria-label` summary (on Most downloaded the leaderboard isn't the chart's data, so the summary carries it); elsewhere the drawer table also serves.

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
| "Added to menu" and search-to-view tracking | Placeholder data. The card tooltip says so; there's no "Tracking to build" chip or banner (retired 8 Dec) |

## 12. Screenshots for the record

`scripts/screenshots.mjs` uses Playwright to capture every state at **1440 × 900** (desktop) and **390 × 844** (mobile, full page), named `<viewport>-<dashboard>[-<insight>][-<state>].png`:
- the 3 dashboards, in Operational and Leadership views
- the 12 drawers (desktop) and 12 modals (mobile)
- Category mix with Donut selected
- the empty state
- the mobile menu open
- one card with its tooltip open, and one with the unit switched
- the Most downloaded drawer with #2 chosen from the leaderboard
- the Prototype panel open (one desktop shot only)

The Prototype panel is hidden in every other shot.

These go onto a separate FigJam page, "Prototype v1 · screenshots". Re-run the script after every round of changes.

## 13. Done when

- [ ] All 3 dashboards render from `dashboard.json` at desktop, tablet and mobile widths
- [ ] All 12 insight cards open their drawer (desktop) or full-screen modal (mobile) from their text button
- [ ] Drawer URLs can be shared; back, Esc and × close them; focus returns to the card's button
- [ ] The Show # / Show % toggle swaps the change on every card between % and count (e.g. +18% ↔ +63 downloads)
- [ ] The Most downloaded leaderboard loads each recipe into the drawer, by click and keyboard; its URL can be shared, and Back returns to the previous recipe
- [ ] No drawer's Showing row repeats its subject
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

## 14. Building the other dashboards

Recipe popularity is built and is the reference. This section turns the wireframes for **Recipe loading** and **Search findings** (and the three unbuilt Recipe popularity drawers) into code with the component library.

**Sources, in order of authority:** the prototype › `components.html` › this section › FigJam wireframes (lanes 3 and 4, 8 Dec 2026). The wireframes are low-fi: take content from them, never sizes or colours.

**One recipe for every insight:** data in `dashboard.json` › insight card › drawer (header, summary numbers, chart, table) › the mobile modal follows from the drawer with no extra work.

### 14.1 Fix the components first

The library covers Recipe popularity only. Five gaps to close before any screen is built. Add each one to `components.html` with its states.

| # | Component | Change | Why |
|---|---|---|---|
| 1 | **Insight card** | Add the **metric variant**: the number is the answer (`72%`, `38%`, `7`), same position and style as the name. Media slot falls back to the card's **icon** in the pale burgundy circle when there's no photo or avatar. Retire the earlier card (`value`, `meta`, big number on the baseline): every dashboard uses the answer card. | 5 of the 8 new cards have no recipe or person |
| 2 | **Drawer header** | Show the **icon** (white, in an `--on-brand-soft` circle at the media size) when `drawer.image` isn't set. Same on mobile and when shrunk. | Terms, categories and campaigns have no photo |
| 3 | **Leaderboard** | Make it generic: `items` with `slug`, `name`, `media: photo \| avatar \| none`, `rank` and the columns. Rows load the item into the same drawer at `#/<dashboard>/<insight>/<slug>`, as Most downloaded does. | Used for recipes, experts, terms and impact areas |
| 4 | **Table: row action** | Optional `rowAction` on a plain table: the whole row is a link with a › at the end, and the row action appears on hover and focus, as on Needs action rows. A toast in the prototype ("Would open the recipe editor"). | BNF is a fix list |
| 5 | **Charts** | Move the five draft charts from `src/charts/lab.js` into their own modules, built like `line.js` (tokens only, tooltips, text alternative): `bars-total.js` (`dualBarsLine`), `lines.js` (several series, optional dashed target), `stacked.js`, `donut.js` (with the list), `wordcloud.js`. Remove the Draft flags. `bars-line.js` (the Recipe popularity hero) is already its own module: add an optional campaign marker to it for Beans is How. | All five are drawn but not production code |

### 14.2 Screen map

**Card** = label › answer (variant, media). **Table**: **L** = leaderboard (rows load into the drawer), **T** = plain table, **T→** = plain table with a row action.

#### Recipe loading (filters: Date)

Hero: **bars with a running total** (`bars-total.js`), loaded per month in `--chart-context`, latest in `--chart-highlight`, total in `--chart-total` on its own scale.

| Insight | Card | Drawer title | Chart | Table |
|---|---|---|---|---|
| category-mix | Largest category › **Mains** (name, icon) | Category mix | `stacked.js`, top 5 + Other; Bar \| Donut switch (`donut.js`) | **T**: all 11 categories |
| bnf | Within BNF margins › **72%** (metric, icon) | BNF · recipes within margins | `line.js`, one series | **T→**: recipes, Fail first; opens the recipe |
| plant-based | Plant-based (vegan) › **38%** (metric, icon) + "Target to confirm" | Plant-based · share against target | `lines.js` with target | **T**: by category, furthest from target highlighted |
| impact-areas | Most tagged impact area › **Gut health** (name, icon) | {area} · tagged recipes | `lines.js`, 3 series | **L**: impact areas |
| beans-is-how | Beans is How recipes › **7** (metric, icon) | Beans is How · campaign recipes | `bars-line.js`, latest teal, campaign marker | **L**: campaign recipes, with photos |

Needs action: Incomplete recipes, No expert (as built).

#### Search findings (filters: Region, Date)

Hero: **word cloud** (`wordcloud.js`); mobile keeps the top 12, no-result terms always included.

| Insight | Card | Drawer title | Chart | Table |
|---|---|---|---|---|
| top-converting | Top converting search › **vegan brunch** (name, search icon) | {term} · search conversion | `lines.js`: term vs All terms (dashed) | **L**: top 10 converting terms |
| worst-converting | Worst converting search › **soup** | {term} · search conversion | as above | **L**: weakest 10 terms (selected row teal, not red) |
| trending | Trending search › **traybake** | {term} · trending | `lines.js`, 3 series | **L**: top 10 rising terms |

The two conversion drawers keep the note "Placeholder numbers: searches aren't linked to views yet". Needs action: Searches with no results (as built).

#### Recipe popularity, the three drawers not built

| Insight | Drawer | Table |
|---|---|---|
| most-viewed | As Most downloaded, with views: {recipe} · views over time | **L**: top 10 recipes by views |
| top-expert | {expert} · expert performance, avatar in the header | **L**: top 10 experts |
| most-added-to-menus | As in the data | **T**: sites that added it |

### 14.3 Data changes in `dashboard.json`

- **Cards (Recipe loading, Search findings):** replace `value`, `meta` and `delta` with `answer`, `answerType` (`name` or `metric`) and `change: { percent, number }`, as the Recipe popularity cards have. Labels as in 14.2.
- **Leaderboard drawers** (impact-areas, beans-is-how, top-converting, worst-converting, trending, most-viewed, top-expert): replace `table` with `items`, one per row, each with its own `kpis` and chart `series`, as `most-downloaded.recipes` does. The card's subject is `#1` (or the selected item).
- **top-converting:** the table changes from "recipes opened from this search" to the top 10 terms.
- **top-expert:** the table changes from the expert's recipes to the top 10 experts.
- **bnf:** add `rowAction: "Open recipe"`; put Fail rows first.

### 14.4 Decisions to confirm (built with the default)

| Question | Default |
|---|---|
| Card labels: the question form ("Largest category") or the short form in the data ("Category mix")? | Question form, as on Recipe popularity |
| Top converting: rank terms, or list the recipes that search opened? | Rank terms (leaderboard) |
| Top expert: rank experts, or list the expert's recipes? | Rank experts (leaderboard) |
| BNF rows open the recipe editor? | Yes, as Needs action rows |

### 14.5 Done when

- [ ] The five component changes in 14.1 are in `components.html`, with states
- [ ] No chart is drawn by `lab.js`
- [ ] All 12 cards use the answer card; no card uses `value` or `meta`
- [ ] Every leaderboard loads its rows into the same drawer, by click and keyboard, with a shareable URL and Back
- [ ] Every drawer header shows a photo, avatar or icon
- [ ] Screenshots re-run for all 12 drawers, desktop and mobile
