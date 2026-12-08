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
- **Insight cards:** a top-right slot (image, avatar, or an icon in a pale circle) was preferred over leading with the image. The card itself isn't clickable; only the text button opens the drawer. The ⓘ icons were dropped: labels carry the tooltip, with a dotted underline.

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
