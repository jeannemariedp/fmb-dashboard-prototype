// Screenshots for the record (spec §12).
// Run the site first (`npx serve .` or `python3 -m http.server 3000`), then:
//   node scripts/screenshots.mjs [base-url]
// Needs Playwright (`npm i -D playwright && npx playwright install chromium`).
//
// The Prototype panel (spec §5.6) is hidden in every shot except its own.
// For now this covers style.html; the dashboards, drawers and mobile shots
// are added as those screens are built (step 4).

import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '');
const OUT = new URL('../screenshots/style/', import.meta.url).pathname;
const DESKTOP = { width: 1440, height: 900 };
const HIDE_PANEL = '[data-prototype-panel] { display: none !important; }';

const STYLE_SECTIONS = [
  ['s0', 'together'], ['s1', 'colour'], ['s2', 'type'], ['s3', 'sidebar'], ['s4', 'page-header'],
  ['s5', 'hero-chart'], ['s6', 'insight-cards'], ['s7', 'needs-action'], ['s8', 'drawer-header'],
  ['s9', 'states'], ['s10', 'prototype-panel'],
];

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: DESKTOP, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto(`${BASE}/style.html`);
  await page.waitForSelector('.insight');
  await page.evaluate(() => document.fonts.ready);

  // Every section, with the panel hidden
  const hidden = await page.addStyleTag({ content: HIDE_PANEL });
  for (const [id, name] of STYLE_SECTIONS) {
    await page.locator(`#${id}`).screenshot({ path: `${OUT}desktop-style-${id}-${name}.png` });
  }

  // The one shot with the Prototype panel open
  await hidden.evaluate((el) => el.remove());
  await page.locator('.proto-pill').click();
  await page.waitForSelector('.proto-panel:not([hidden])');
  await page.screenshot({ path: `${OUT}desktop-prototype-panel-open.png` });

  await browser.close();
  if (errors.length) {
    console.error('Console errors:\n' + errors.join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`Saved ${STYLE_SECTIONS.length + 1} screenshots to screenshots/style/`);
  }
}

main();
