# Decisions log

Decisions from the look & feel review rounds that the spec doesn't record, or records only as the result. The spec (`docs/spec.md`) is still the source of truth; where they disagree, follow the spec and flag it.

## Look and feel
- **Direction: Editorial**, picked from three (Editorial, plus two others now removed from `style.html`). Reviewed section by section on `style.html` over three rounds before any screens were built.
- **Built from `docs/design-system.md` only.** `docs/brand.md` was never provided. Nothing was invented beyond the additions below; ask before adding more.
- **Contrast tokens are prototype only.** `--muted-foreground-text`, `--primary-text`, `--status-success-text` and `--status-warning-text` are darker versions of four cookbook colours that fail WCAG AA for small text. Use them only for small text and chart labels. They are not proposed for the cookbook's design system.
- **Colours added that aren't in the cookbook palette** (guessed by Claude, not from a brand source; replace if the brand has official values):
  - `--pink` (#f9dde3): the tag chips on insight cards, with `--brand` text
  - `--brand-pale` (`--brand` at 10% on white): the icon circle in the insight card slot. The burgundy is very dark, so this reads as a dusky pink; raising it to 15–18% was offered and not yet taken up.
- **Heading icon:** white icon in a 40 px burgundy circle, copied from the brand's own heading style (designer's screenshot).
- **Needs action icon:** the filled `bolt`, in burgundy. The earlier warning icon (`assignment_late`, orange) read as a warning rather than a prompt to act.
- **# / % switch:** a quiet "Show % / Show #" text toggle, modelled on a password field's Show / Hide. A round outlined `#` button was tried first and rejected.
- **Insight cards:** a top-right slot (image, avatar, or an icon in a pale circle) was preferred over leading with the image. The card itself isn't clickable; only the text button opens the drawer. The ⓘ icons were dropped: labels carry the tooltip, with a dotted underline. *(Reversed for Recipe popularity on 8 Dec: see below.)*

## Review v1, round 4 (8 Dec 2026): Recipe popularity and Most downloaded
- **Insight cards read "what is this > answer > change".** Label with an ⓘ, then the recipe or expert name as the hero (Lora, `--card-answer-size`, `--brand`) with its image beside it, then the change only. The big count (410) is off the card; it's in the drawer.
- **The ⓘ was tried and dropped again** (round 5): the label carries the tooltip with the dotted underline, as before. The other dashboards keep the earlier card until it's decided whether they move too.
- **The # / % switch now swaps the change**, not a count: +18% ↔ +63 downloads, with "Show #" / "Show %" at the end of the change line. Cards open on %, so the first thing you read is the relative change.
- **The image sits beside the answer** (right), at 48 px, rather than in a 36 px slot beside the label.
- **Burgundy is the hero colour** for the card answer and the drawer's three summary numbers. `--brand` on white is about 16:1 (AA needs 4.5:1).
- **Showing never repeats the drawer's subject**, for any drawer: the title names it. The recipe, term and expert tags were taken out of every drawer's `showing` in the data, not only Most downloaded.
- **Desktop drawer header:** the recipe image (64 px) sits left of the title, inside the burgundy band.
- **Leaderboard replaces the monthly table** on Most downloaded: top 10 by downloads in the page's region, each row clickable and loading that recipe into the same drawer. Each choice is a history entry, so Back returns to the previous recipe; ×, Esc and the scrim still close in one go.
- **Drawer chart:** the selected region (teal) against all regions (solid grey), each labelled at its last point; no average line and no recipe in the legend. With the page on "All regions" it's one line, in teal.
- **The drawer chart has no card around it.** A divider separates it from the leaderboard.
- **Mobile header is one burgundy section:** ‹ back, image, the insight name and the recipe. The chips scroll away and the header shrinks to one line. The dashboard eyebrow, sub-line and recipe chip are gone.

### Guessed in this round (check in review)
- **Placeholder data for the 10 recipes** (names, numbers, monthly shapes) is made up. Totals add up: each London series sums to the recipe's downloads, and view → download is downloads ÷ views. "All regions" is roughly 3–4× London.
- **The change is "on the period before"**: the tooltips now say so; the actual comparison period isn't specified.
- **Rank notes** ("was #3") and view → download notes for recipes 2–10.
- **"Rank in all regions"** and "Top 10 recipes in all regions" when the page shows All regions; other regions reuse the London numbers (placeholder data).
- **The leaderboard row shows the recipe link as the keyboard stop**; the whole row is a click target. Choosing a recipe scrolls to the top and moves focus to the title.
- **Export CSV exports the leaderboard**, not the chosen recipe's monthly numbers, and names the file after the recipe showing.
- **On mobile, the Showing label stays** in front of the chips, and the shrunk header stacks the small label above the heading in one row, rather than running them together on one text line.
- **The chart's low label is dropped** on this chart: the end labels carry it, and a low label on the flat London line would sit on the month names.
- **Mobile leaderboard:** #, Recipe and Downloads fit, and Change is cut by the edge (`--lb-peek` is wider than `--table-peek` because the values sit right in their column).
- **New size tokens** (no new colours): `--card-answer-size`, `--card-answer-media-size`, `--drawer-media-size`, `--modal-media-size`, `--modal-media-size-condensed`, `--thumb-size`, `--lb-rank-col`, `--lb-num-col`, `--lb-peek`.

## Round 5 (8 Dec 2026): photos
- **The label's dotted underline is back** as the tooltip trigger, in place of the ⓘ.
- **Recipe photos:** the designer's photos for Smoky bean chilli, Miso roast cauliflower and Harissa chicken traybake, cropped square to the dish and saved at 400 px in `assets/recipes/`. The Harissa photo is a chicken curry plate standing in for the traybake.
- **Generated images** for the other 8 leaderboard recipes and the fictional expert Priya N. (`assets/experts/priya-n.jpg`), made with Figma AI in the designer's Figma file "FMB dashboard · recipe images", styled to match (white dish, white background, soft light). They're the 256 px previews: figma.com is blocked from the cloud container, so the full-size originals stay in the Figma file. 256 px is double the largest size shown (64 px).
- **Placeholder images only.** Like the data, they're illustrative and not the cookbook's own photography.

## Round 6 (8 Dec 2026): card tweaks
- **Bigger answer:** the recipe or expert name on Recipe popularity cards goes up to the h2 size (1.875rem, was 1.5rem). Long names, e.g. Harissa chicken traybake, now take three lines at 1440 px.
- **Text buttons sit bottom right** on these cards.
- **Needs action cards use the insight cards' 16px padding** (was 24px), desktop and mobile, so the two sections line up.

## Round 7 (8 Dec 2026): no tracking chip, compact cards, long names
- **"Tracking to build" is retired:** the chip on cards and the orange banner in drawers are gone, from the data, the code and the spec. Where tracking isn't built yet (menu adds, search-to-view), the card tooltip still says the numbers are placeholder data. The generic `tag` stays for other dashboards ("Target to confirm").
- **Shorter cards:** 8px between the parts (was 12px), and no spacer: the text button sits at the bottom of the tallest card's content. About 45px shorter at 1440 px.
- **Long answers:** "Most added to menus" now shows "Charred hispi cabbage, crispy chickpea & tahini Caesar salad" to test them.
- **The cut is fitted to the card's width** (picked over a fixed character count): large size if the name fits in 2 lines, otherwise a size down; past 3 lines it's cut at the last whole word that fits, with "…". At 1440 px it's cut; on tablet and a 390 px phone it shows in full. Limits are in `meta.ui.cardAnswer`. A side effect: "Miso roast cauliflower" drops a size at 1280 px, where "cauliflower" would take a third line.
- **Photo** for the long-title recipe generated with Figma AI, in the same Figma file and style as the others.

## Chart colour, round 1 (8 Dec 2026): closed
The designer's picks, shown together at the top of `charts.html` ("Picked in round 1"), with the picked option marked in each row. The page stays as the record. The colours are now named tokens in `styles/tokens.css`, their roles and rules are in the spec (§8.1), and the prototype uses them.
- **1 · Latest value:** 1a as now: one teal latest bar on pale grey (24%), last year dashed. Teal = latest everywhere.
- **2 · Recipe loading:** 2e with the 2b bars: subtle grey (24%), teal latest bar, running total in the solid pink, each measure on its own scale with no axis numbers.
- **3 · Most downloaded:** 3d, both lines indexed to January, All regions dashed.
- **4 · Three series:** 4d, teal, solid pink, burgundy, each named at its end.
- **5 · Target and band:** 5a, band as now (8% grey), target dashed (so dashes now mean comparison or target).
- **6 · Category mix:** 6d, top 5 + Other in dark teal, pale teal, solid pink, pale pink, burgundy, grey.
- **7 · Word cloud:** 7b with pink: every term in text colour. No-result terms are faded to tell the story of a gap: the solid pink mixed 80% with white (4.6:1, the lightest that passes AA at the smallest size; opacity wasn't used, so the contrast stays measurable), over the fine dashed underline in the full pink. The underline is a background stripe, as `text-decoration` can't set the dash length.
- **8 · Tables:** 8b, green and red only where up is good or bad, red for Fail, warning for missing; pale teal row with a teal edge.
- **Finer dash:** 3 on, 2 off, square ends, 1.5px, for every dashed line (asked for on 3d and 5a, then the word cloud underline). Now `--chart-dash` and `--chart-dash-width`, applied by the `.chart-dash` class in `bars-line.js` and `line.js`; legend keys draw the same stripe.
- **The solid pink is Raspberry** (`--pink-solid`, #93355c, 7.2:1). Decided when the round closed: the closing brief left the picks as placeholders, so Claude applied the picks above and assumed Raspberry, as 4d and the pink running total only pass as lines with it. Rose (`--pink-rose`) stays in `tokens.css` for the `charts.html` record only. **Check in review.**
- **Pink for no results** in the word cloud stays, even though pink is also a series colour: the fade and the dashed underline keep the two apart.

### The tokens
- `--chart-highlight` (teal, 4.2:1), `--chart-context` (grey 24%, 1.3:1), `--chart-comparison` and `--chart-target` (grey, 3.5:1, dashed), `--chart-band` (grey 8%, 1.1:1).
- `--chart-series-1/2/3` (teal, Raspberry, burgundy), `--chart-total` (Raspberry), `--chart-cat-1…5` and `--chart-cat-other` (6d), `--chart-no-results` and `--chart-no-results-line` (7b), `--chart-row-highlight` and `--chart-row-edge` (8b), `--chart-warning` (status only), `--chart-dash` and `--chart-dash-width`.
- Replaced: `--chart-accent`, `--chart-neutral`, `--chart-muted`. Chart roles in the data are renamed to match: `accent` → `highlight`, `neutral` → `context`, `muted` → `comparison`.

### Applied to the prototype (review v1)
- **Recipe popularity hero:** context bars, teal Dec, last year in the fine dash; the legend key is the same dash.
- **Most downloaded drawer:** London (teal, bold end label) and All regions (grey, fine dash) indexed to January, labelled with the change since January; a note under the chart title explains it; tooltips and the text alternative keep the real downloads. With "All regions" on the page, one solid teal line, not indexed.
- **Leaderboard:** the recipe showing has the pale teal row and a 3 px teal edge.
- **Tables:** "Fail" is red; "Missing data" and "No results" stay warning.
- **Out of this review, but on the tokens already:** the Recipe loading chart and the word cloud data (roles renamed, `highlightTop` removed). Category mix still has its 11 categories in the data; the top 5 + Other rule applies when it's built.

### How the round ran
- **Reviewed on `charts.html`.** An exploration page while open; nothing in the prototype changed until the round closed. Each chart type (including those the other dashboards will need) is shown 2–4 ways with the placeholder data, with contrast against `--card`, the closest pair of series (OKLab ΔE), and colour-blind, greyscale and projector previews.
- **Charts the prototype already draws use its real code** (`bars-line.js`, `line.js`), with chart tokens overridden per option. Stacked bars, donut, word cloud, two-scale and target-line charts are drafts in `src/charts/lab.js`, for this page only.
- **Found while building it** (not yet acted on): the Recipe loading hero draws the running total on the same scale as the monthly bars, so the bars are flattened; `--chart-neutral` grey bars are 1.3:1 on white; the spec's orange for no-result terms is 2.7:1, below 3:1 even as large text.
- **A solid pink, asked for by the designer** to go with the pale pink (`--pink`) and the burgundy, to add some life to the charts. Two candidates: Raspberry (#93355c, 7.2:1, safe as a line or text), now `--pink-solid`, and Rose (`--pink-rose`, #e08aa8, 2.5:1, fills only). The page's switch between them was removed when the round closed. A mid pink was ruled out: at teal's lightness the two merge for protanopia. Both candidates were picked by Claude from the burgundy's hue, not from a brand source.
- **Pink options** are tagged “Pink” on the page; the recommendations now use Raspberry for the second series, running total and categories, and pale pink for the season band and the chosen table row.
- **Decisions** are listed at the end of the page ("Decided in round 1").

## Navigation
- **The sidebar copies the cookbook's current side nav** (from the designer's screenshot and logo SVG). The client keeps its existing menu exactly as it reads today, with **Dashboard ▾ added at the end**, not at the top.
- Groups are open by default. There's no Settings item.

## Prototype only
- **The Operational / Leadership switch is not a product feature.** In the product the view comes from the user's permissions, so the switch lives in the Prototype panel, not the page header.

## Assets and tooling
- **Fonts:** Lora and Lato, self-hosted woff2 from @fontsource (with their licences in `fonts/`).
- **Icons:** Material Symbols Outlined SVGs from the `@material-symbols/svg-400` package, copied into `icon/` and inlined with `fill="currentColor"`. Add new icons the same way. Don't load them from a CDN.
- **Logo:** `assets/baxterstorey-logo.svg`, the designer's file, recoloured to `currentColor`.
- **Pages can't be checked from the cloud container,** because github.io is blocked by its proxy. Check locally with `python3 -m http.server 3000`, and the designer checks Pages.

## Housekeeping
- The PNGs in the repo root (`card-hover.png`, `m320.png`, `m320-modal.png`, `tb1.png`, `tb2.png`) are leftover working screenshots. They can be deleted; the record shots are in `screenshots/`.
