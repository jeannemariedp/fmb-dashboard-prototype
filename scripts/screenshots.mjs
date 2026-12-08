// Screenshots for the record (spec §12), review scope v1.
//
//   node scripts/screenshots.mjs            serves the repo itself and captures review v1
//   node scripts/screenshots.mjs <base-url> captures from a running site instead
//   node scripts/screenshots.mjs --style    also captures style.html, section by section
//
// Every run also captures components.html, one full-page shot per group
// (Foundations, Components, Charts, Proposals, Checks), to screenshots/components/.
//
// Needs Playwright with Chromium. Writes to screenshots/review-v1/ (and
// screenshots/style/ with --style), at 2× device scale.
// The Prototype panel is hidden in every shot: none of the review v1 shots needs it.

import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(ROOT, 'screenshots/review-v1/');
const STYLE_OUT = join(ROOT, 'screenshots/style/');
const COMPONENTS_OUT = join(ROOT, 'screenshots/components/');
const args = process.argv.slice(2);
const WITH_STYLE = args.includes('--style');
const BASE_ARG = args.find((a) => !a.startsWith('--'));

const DESKTOP = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };
const MOBILE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const HIDE_PANEL = '[data-prototype-panel] { display: none !important; }';
const PAGE = '/#/recipe-popularity';
const DRAWER = '/#/recipe-popularity/most-downloaded';

// ---------- A small static server, so the script needs nothing else running ----------

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };

function serve() {
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    const file = join(ROOT, path.endsWith('/') ? `${path}index.html` : path);
    try {
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

// ---------- Helpers ----------

const errors = [];

async function open(browser, device, path) {
  // Reduced motion: the drawer and menu are in place without waiting on transitions
  const context = await browser.newContext({ ...device, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`${path}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${path}: ${m.text()}`); });
  await page.goto(BASE + path);
  await page.waitForSelector('.insight');
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: HIDE_PANEL });
  return page;
}

async function drawerOpen(page) {
  await page.waitForSelector('[data-drawer-layer].is-open .drawer-scroll');
  await page.waitForTimeout(100);
}

let BASE;
const saved = [];
async function shot(page, name, opts = {}) {
  await page.screenshot({ path: OUT + name, ...opts });
  saved.push(name);
}

// ---------- Review v1 ----------

async function reviewShots(browser) {
  // 1–2 Desktop page
  let page = await open(browser, DESKTOP, PAGE);
  await shot(page, 'desktop-page.png');
  await shot(page, 'desktop-page-full.png', { fullPage: true });

  // 4 One card with its label tooltip open and the change switched from % to #
  const card = page.locator('.insight').first();
  await card.locator('[data-unit-toggle]').click();
  await card.locator('.label-tip').hover();
  await page.waitForSelector('#floating-tip:not([hidden])');
  const box = await card.boundingBox();
  const tip = await page.locator('#floating-tip').boundingBox();
  const pad = 24;
  const x = Math.min(box.x, tip.x) - pad;
  const y = Math.min(box.y, tip.y) - pad;
  await shot(page, 'desktop-card-tooltip-unit-number.png', {
    clip: { x, y, width: Math.max(box.x + box.width, tip.x + tip.width) + pad - x, height: box.y + box.height + pad - y },
  });
  await page.context().close();

  // 3 Desktop drawer, opened from the card's button as a person would
  page = await open(browser, DESKTOP, PAGE);
  await page.locator('.insight-cta[data-drawer="most-downloaded"]').click();
  await drawerOpen(page);
  await page.mouse.move(0, 0);
  await shot(page, 'desktop-drawer-most-downloaded.png');

  // 3b #2 chosen from the leaderboard: the same drawer, loaded with that recipe
  await page.locator('[data-recipe-row]').nth(1).click();
  await page.waitForFunction(() => /\/most-downloaded\/[^/]+$/.test(window.location.hash));
  await page.evaluate(() => document.activeElement.blur());
  await page.mouse.move(0, 0);
  await shot(page, 'desktop-drawer-most-downloaded-rank-2.png');
  await page.context().close();

  // 5 Leadership view: Needs action is hidden
  page = await open(browser, DESKTOP, `/?view=leadership${PAGE.slice(1)}`);
  if (await page.locator(".needs-action").isVisible()) errors.push("Leadership view still shows Needs action");
  await shot(page, 'desktop-leadership.png', { fullPage: true });
  await page.context().close();

  // 6–8 Mobile page and menu
  page = await open(browser, MOBILE, PAGE);
  await shot(page, 'mobile-page.png');
  await shot(page, 'mobile-page-full.png', { fullPage: true });
  await page.locator('.topbar-menu').tap();
  await page.waitForSelector('.sidebar.is-open');
  await shot(page, 'mobile-menu.png');
  await page.context().close();

  // 9–10 Mobile modal, then scrolled to the leaderboard with the header shrunk to one line
  page = await open(browser, MOBILE, PAGE);
  await page.locator('.insight-cta[data-drawer="most-downloaded"]').tap();
  await drawerOpen(page);
  await page.evaluate(() => document.activeElement.blur()); // no focus ring on ‹ back in a still
  await shot(page, 'mobile-modal-most-downloaded.png');
  await page.evaluate(() => {
    const scroller = document.querySelector('.drawer-scroll');
    const table = document.querySelector('.drawer .table-wrap');
    scroller.scrollTop = table.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 8;
  });
  await page.waitForSelector('.drawer.is-condensed');
  await page.waitForTimeout(100);
  await shot(page, 'mobile-modal-scrolled.png');
  await page.context().close();
}

// ---------- style.html (optional) ----------

const STYLE_SECTIONS = [
  ['s0', 'together'], ['s1', 'colour'], ['s2', 'type'], ['s3', 'sidebar'], ['s4', 'page-header'],
  ['s5', 'hero-chart'], ['s6', 'insight-cards'], ['s7', 'needs-action'], ['s8', 'drawer-header'],
  ['s9', 'states'], ['s10', 'prototype-panel'],
];

async function styleShots(browser) {
  await mkdir(STYLE_OUT, { recursive: true });
  const page = await open(browser, DESKTOP, '/style.html');
  for (const [id, name] of STYLE_SECTIONS) {
    await page.locator(`#${id}`).screenshot({ path: `${STYLE_OUT}desktop-style-${id}-${name}.png` });
  }
  // The one shot that needs the Prototype panel open
  await page.addStyleTag({ content: '[data-prototype-panel] { display: flex !important; }' });
  await page.locator('.proto-pill').click();
  await page.waitForSelector('.proto-panel:not([hidden])');
  await page.screenshot({ path: `${STYLE_OUT}desktop-prototype-panel-open.png` });
  await page.context().close();
}

// ---------- components.html: one full-page shot per group ----------

const COMPONENT_GROUPS = ['Foundations', 'Components', 'Charts', 'Proposals', 'Checks'];
const componentsSaved = [];

async function componentShots(browser) {
  await mkdir(COMPONENTS_OUT, { recursive: true });
  for (const group of COMPONENT_GROUPS) {
    // A long page: 1× keeps each shot inside the browser's size limit
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(`components.html: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`components.html: ${m.text()}`); });
    await page.goto(`${BASE}/components.html`);
    await page.waitForSelector('body[data-ready]');
    // Only this group: its sections, and its entries in the index
    await page.addStyleTag({ content: `.cl-intro, [data-group]:not([data-group="${group}"]) { display: none !important; } .cl-group-head { margin-top: 0; }` });
    await page.evaluate((g) => {
      document.querySelectorAll('.cl-index h2').forEach((h) => {
        const hide = h.textContent !== g;
        h.hidden = hide;
        h.nextElementSibling.hidden = hide;
      });
    }, group);
    await page.waitForTimeout(200);
    const name = `desktop-components-${group.toLowerCase()}.png`;
    await page.screenshot({ path: COMPONENTS_OUT + name, fullPage: true });
    componentsSaved.push(name);
    await context.close();
  }
}

// ---------- Run ----------

async function main() {
  await mkdir(OUT, { recursive: true });
  const server = BASE_ARG ? null : await serve();
  BASE = (BASE_ARG ?? `http://127.0.0.1:${server.address().port}`).replace(/\/$/, '');
  const browser = await chromium.launch();
  try {
    await reviewShots(browser);
    await componentShots(browser);
    if (WITH_STYLE) await styleShots(browser);
  } finally {
    await browser.close();
    server?.close();
  }
  console.log(`Saved ${saved.length} screenshots to screenshots/review-v1/:\n${saved.map((s) => `  ${s}`).join('\n')}`);
  console.log(`Saved ${componentsSaved.length} screenshots to screenshots/components/:\n${componentsSaved.map((s) => `  ${s}`).join('\n')}`);
  if (WITH_STYLE) console.log(`Saved ${STYLE_SECTIONS.length + 1} screenshots to screenshots/style/`);
  if (errors.length) {
    console.error(`Console errors:\n${errors.join('\n')}`);
    process.exitCode = 1;
  }
}

main();
