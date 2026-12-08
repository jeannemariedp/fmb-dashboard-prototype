# FMB culinary dashboard · design guide

What the dashboard adds to the cookbook's design system. Everything else (the palette, h1–h4, body text, buttons, badges, icons, radii and spacing) comes from the cookbook's own system and isn't repeated here.

- **States and snippets:** [component library](../components.html)
- **Behaviour:** [spec](spec.md)
- **Tokens:** `styles/tokens.css`. Use the token, never a hex value.

## Colour

Built from the cookbook palette, plus one new hue family: pink. Contrast is on `--card` (white) unless stated. Text needs 4.5:1, marks and large text 3:1.

| Role | Token | When to use it |
|---|---|---|
| **New colours** | | |
| Tag | `--pink` | Chip fill on insight cards, with `--brand` text. Fills only |
| Icon circle | `--brand-pale` | The pale burgundy circle behind a card's icon when there's no photo |
| Solid pink | `--pink-solid` | Source of the second chart series and the running total (7.2:1). Not for interface chrome |
| Small text, muted | `--muted-foreground-text` | Labels, sub-lines, legends, chart labels |
| Small text, teal | `--primary-text` | Text buttons, "View all", row actions |
| Small text, + | `--status-success-text` | Positive changes |
| Small text, warning | `--status-warning-text` | Warning words, e.g. "No results", "Missing data" |
| On the drawer band | `--on-brand-muted`, `--on-brand-border`, `--on-brand-soft`, `--on-brand-hover` | Secondary text, outlines, Showing tags and hover on the burgundy drawer header |
| Scrim | `--scrim` | Behind the drawer |
| Opener ring | `--opener-ring` | The card whose button opened the drawer |
| **Chart colours** | | |
| Highlight | `--chart-highlight` | The one thing to look at: the latest bar, the selected item. One per chart |
| Context | `--chart-context` | Bars behind the highlight. Values labelled |
| Comparison | `--chart-comparison` | Last year, all regions, an average. Always dashed |
| Target | `--chart-target` | A target line. Dashed and labelled |
| Series 1–3 | `--chart-series-1`, `-2`, `-3` | Lines when a chart has several series, in that order |
| Running total | `--chart-total` | A total over bars, on its own scale |
| Categories | `--chart-cat-1` … `-5`, `--chart-cat-other` | Top 5 categories plus Other, never more. Pale ones are labelled |
| No results | `--chart-no-results`, `--chart-no-results-line` | Word cloud: terms with no results, faded with a dashed underline |
| Chosen row | `--chart-row-highlight`, `--chart-row-edge` | The row showing in a table or leaderboard: pale fill and a 3 px teal edge |
| Warning | `--chart-warning` | Status only: worse than average. Never a series |
| Band | `--chart-band` | A shaded period behind a line, labelled |
| Labels | `--chart-label`, `--chart-label-strong`, `--chart-label-accent` | Axis and value labels, the strongest label, the latest-value callout |

**Rules.** The `*-text` variants are for small text only; fills, icons, marks and big numbers keep the cookbook colour. Green, red and warning only carry meaning, never a series. Comparisons and targets are dashed (`--chart-dash`: 3 on, 2 off, 1.5 px), so they read without colour. A new colour is a new token, agreed with the designer first. Full table with contrast: [chart colour roles](../components.html#ch-roles), [spec §8.1](spec.md#81-chart-colour-roles).

## Type

Lora for short emphasis, Lato for everything else, as in the cookbook. The new styles:

| Style | Font | Size | Token |
|---|---|---|---|
| Card answer | Lora 600 | 1.875rem (h2) | `--card-answer-size` |
| Card answer, long | Lora 600 | 1.5rem (h3) | `--card-answer-size-long` |
| Summary number (drawer) | Lora 700 | 1.5rem (h3); 1.25rem (h4) on mobile | `--kpi-value-size`, `--kpi-value-size-mobile` |
| Action count | Lora 700 | 2.2rem | `--action-count-size` |
| Change | Lato 700 | 1.125rem | `--text-lg` |
| Page title, mobile | Lora 700 | 1.875rem | `--h1-size-mobile` |
| Drawer title, mobile | Lora 600 | 1.5rem | `--drawer-title-size-mobile` |
| Chart labels | Lato 400 | 0.75rem | `--chart-text` |
| Chart line names | Lato 400 | 0.8125rem | `--chart-text-direct` |
| Chart callout | Lato 700 | 0.875rem | `--chart-text-callout` |

The earlier big number (Lora 700, 2.75rem) is retired with the earlier card. Sentence case throughout. [Type styles](../components.html#f-type)

## Patterns

### Insight card
Answers one question: **what is this › answer › change**. A muted label (it carries the tooltip), the answer in burgundy Lora, then the change with a Show # / Show % switch. Top right: a recipe photo, an avatar or the card's icon in a pale burgundy circle. A text button at the bottom right is the only thing that opens the drawer. No charts on the card, no icon before the label. The answer is a name ("Smoky bean chilli") or a number ("72%").
[Insight card](../components.html#c-insight) · [spec §5.3](spec.md#53-insight-card)

### Drawer and mobile modal
The wider data behind one card, read-only: it shows the filters already applied and never offers new ones. A burgundy header with the photo, avatar or icon and the title, then three summary numbers, a chart and a table. On desktop a 760 px panel from the right over a scrim; on mobile a full-screen modal with a ‹ back button and a header that shrinks on scroll. The URL can be shared, and focus stays inside until it closes.
[Drawer header](../components.html#c-drawer) · [summary numbers](../components.html#c-kpis) · [spec §6](spec.md#6-insight-drawer)

### Leaderboard or plain table
A **leaderboard** ranks items (recipes, experts, terms) and each row loads that item into the same drawer; the row showing is highlighted. A **plain table** lists the detail and doesn't load anything; it can have a row action, as on the BNF fix list. On mobile, three columns show and the fourth is cut by the edge, so it's clear there's more to swipe to.
[Leaderboard](../components.html#c-leaderboard) · [table](../components.html#c-table) · [spec §14.1](spec.md#141-fix-the-components-first)

### Page shell
The cookbook's own side nav with a Dashboard group at the end, then the page: header (icon, title, sub-line, filters), the hero chart, a row of insight cards and, for operational users, Needs action. Desktop from 1240 px, tablet from 768 px (nav behind ☰, cards in two columns), mobile below (one column, filters as chips).
[Nav group](../components.html#c-nav) · [page header](../components.html#c-header) · [breakpoints](../components.html#f-breakpoints) · [spec §3](spec.md#3-layout)
