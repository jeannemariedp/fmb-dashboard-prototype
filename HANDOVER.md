# Handover · FMB culinary dashboard

## What this is
A clickable prototype of the culinary reporting dashboard for the FMB cookbook, with three dashboards: Recipe loading, Search findings and Recipe popularity. Each insight card opens a drawer (a full-screen modal on mobile) with the wider data behind it. Recipe popularity and its Most downloaded drawer are built in full and are the reference; the rest is specified for the build in [spec §14](docs/spec.md#14-building-the-other-dashboards). It runs on placeholder data and connects to nothing.

## Where to find what

| What | Where |
|---|---|
| Prototype | [jeannemariedp.github.io/fmb-dashboard-prototype](https://jeannemariedp.github.io/fmb-dashboard-prototype/#/recipe-popularity). The only live link in the docs: it changes to the GitLab Pages URL after the move |
| Components, with states and snippets | [`components.html`](components.html) · [design guide](docs/design-guide.md) |
| Wireframes | FigJam board "Reporting", page "Wireframes • 1 Dec [Updates]". Read the Read me lane first |
| Behaviour | [`docs/spec.md`](docs/spec.md) · decisions from review in [`docs/decisions.md`](docs/decisions.md) |
| What each number means | [`docs/metrics.md`](docs/metrics.md) |
| Screenshots | [`screenshots/`](screenshots/), re-made with `node scripts/screenshots.mjs` |

## How to use them together
Build from the components, take content from the wireframes, and take behaviour from the spec. The wireframes are low-fi: take what they say, never their sizes or colours. **When they disagree, the prototype wins**, then `components.html`, then the spec, then the wireframes.

## What's not real yet
- **Placeholder data.** Every name, number, photo and region in `data/dashboard.json` is made up, to show the shape and scale of each screen. The development team plugs in real data from the cookbook; the JSON shows what each card, chart, drawer and table needs. [Metrics](docs/metrics.md) lists every number, its likely source, and what to confirm.
- **Tracking that doesn't exist yet:** recipes added to site menus, and the link from a search to the recipe viewed. Those numbers stay placeholders until the tracking is built; the card tooltips say so.

## Open decisions (built with the default)

| Question | Default |
|---|---|
| Plant-based: vegan only, or vegan + vegetarian? | Vegan |
| # / % choice: remember it, or reset on reload? | Keep for the session |
| Category mix drawer opens on | Bar |
| Mobile modal top bar | ‹ back |
| Long tables on mobile | Swipe sideways |
| Plant-based target (50%) | Shown, tagged "Target to confirm" |
| Search conversion ends at | The view on the card; view and download in the drawer |
| Menu adds and search-to-view | Placeholder data, said in the tooltip |
| Card labels: question form or short form? | Question form ("Largest category") |
| Top converting: rank terms or list recipes? | Rank terms |
| Top expert: rank experts or list their recipes? | Rank experts |
| BNF rows open the recipe editor? | Yes |

From [spec §11](docs/spec.md#11-open-questions-and-the-default-to-build) (first eight) and [§14.4](docs/spec.md#144-decisions-to-confirm-built-with-the-default) (last four).

## Licences
- Lora and Lato: SIL Open Font License ([`fonts/`](fonts/))
- Material Symbols: Apache 2.0 ([`icon/LICENSE`](icon/LICENSE))
- Recipe and expert photos: placeholders, to be replaced with the cookbook's own

## Moving to GitLab
1. **Import:** in GitLab, New project › Import project › Repository by URL, with this repository's URL. History, branches and files come across as they are.
2. **Pages:** `.gitlab-ci.yml` publishes the site from the default branch: it copies everything except `.git`, `scripts/` and `screenshots/` into `public/`. Check that Pages is enabled on your GitLab instance, and that a runner is available.
3. **Update the prototype link** in "Where to find what" to the new GitLab Pages URL (Deploy › Pages shows it). Every other link in the docs is relative, so nothing else changes.
