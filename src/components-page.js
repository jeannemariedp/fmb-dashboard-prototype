// components.html · the component library for the client handover.
//
// Everything here is rendered by the prototype's own code: the same CSS files
// and the same render functions as index.html, with data/dashboard.json.
// Two things make every state visible without interaction, both done by
// re-scoping the prototype's own CSS rules at load time (nothing is copied):
//   1. forced states: each :hover, :focus-visible, :focus-within and :active
//      rule gets a twin with .is-hover, .is-focus, .is-focus-within, .is-pressed
//   2. mobile frames: each rule in the tablet and mobile media queries also
//      applies inside .cl-tablet / .cl-mobile, at any window width
// This page's own chrome is in styles/components-page.css; the proposals
// (not in the prototype yet) are in styles/proposals.css.

import { loadIcons, icon } from './icons.js';
import { initPrototypePanel } from './prototype-panel.js';
import { wireTooltips, makeToast } from './ui.js';
import {
  UI, setUI, esc, sidebar, navItem, topbar, pageHeader, labelTip, otherUnit,
  insightCard, actionRow, actionCard, needsAction, heroCard, legend, fitAnswers,
} from './render/components.js';
import { resolveDrawer, drawerContent, leaderboard, drawerTable, lineChart } from './render/drawer.js';
import { barsLine } from './charts/bars-line.js';
import { dualBarsLine, lines, withTarget, stackedBars, donut, donutList, wordCloud } from './charts/lab.js';

// ==========================================================================
// 1 · Forced states and mobile frames, from the prototype's own rules
// ==========================================================================

const PSEUDO = [
  [/:focus-visible/g, '.is-focus'],
  [/:focus-within/g, '.is-focus-within'],
  [/:focus(?![-\w])/g, '.is-focus'],
  [/:hover/g, '.is-hover'],
  [/:active/g, '.is-pressed'],
];
const hasPseudo = (sel) => /:(hover|focus|active)/.test(sel);
const forced = (sel) => PSEUDO.reduce((s, [re, cls]) => s.replace(re, cls), sel);

// Inserts each twin straight after its rule, so the cascade order is the same
function twinRules(owner) {
  const list = owner.cssRules;
  for (let i = list.length - 1; i >= 0; i--) {
    const r = list[i];
    if (r instanceof CSSStyleRule) {
      if (hasPseudo(r.selectorText)) owner.insertRule(`${forced(r.selectorText)} { ${r.style.cssText} }`, i + 1);
    } else if (r.cssRules) twinRules(r);
  }
}

function splitSelectors(s) {
  const out = [];
  let depth = 0;
  let cur = '';
  for (const ch of s) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && !depth) { out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

const VIEWPORTS = [
  [/max-width:\s*1239/, ':is(.cl-tablet, .cl-mobile)'], // tablet rules apply on mobile too
  [/max-width:\s*767/, '.cl-mobile'],
];

// Copies the rules of each tablet and mobile media query, scoped to the frame
// class, straight after the media rule
function emulateViewports(sheet) {
  const list = sheet.cssRules;
  for (let i = list.length - 1; i >= 0; i--) {
    const r = list[i];
    if (!(r instanceof CSSMediaRule)) continue;
    const vp = VIEWPORTS.find(([re]) => re.test(r.conditionText ?? r.media.mediaText));
    if (!vp) continue;
    const scoped = [...r.cssRules].filter((x) => x instanceof CSSStyleRule)
      .map((x) => `${splitSelectors(x.selectorText).map((s) => `${vp[1]} ${s}`).join(', ')} { ${x.style.cssText} }`);
    scoped.reverse().forEach((text) => sheet.insertRule(text, i + 1));
  }
}

async function prepareStyles() {
  const links = [...document.querySelectorAll('link[rel="stylesheet"]')];
  await Promise.all(links.map((l) => (l.sheet ? null : new Promise((ok) => l.addEventListener('load', ok, { once: true })))));
  links.forEach((l) => {
    if (l.href.endsWith('components-page.css')) return;
    twinRules(l.sheet);
    emulateViewports(l.sheet);
  });
}

// ==========================================================================
// 2 · Colour and contrast
// ==========================================================================

function parseColor(str) {
  let m = str.match(/^rgba?\(([^)]+)\)/);
  if (m) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 };
  }
  m = str.match(/^color\(srgb ([^)]+)\)/);
  if (m) {
    const p = m[1].split(/[\s/]+/).filter(Boolean).map(Number);
    return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p[3] ?? 1 };
  }
  return null;
}
const blend = (fg, bg) => ({
  r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1,
});
const lum = ({ r, g, b }) => {
  const f = (v) => { v = Math.round(v) / 255; // rounded to the hex value, as a colour picker reads it
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const hex = (c) => `#${[c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const hexA = (c) => (c.a < 1 ? `${hex(c)} at ${Math.round(c.a * 100)}%` : hex(c));
const WHITE = { r: 255, g: 255, b: 255, a: 1 };

// A token's colour, or null if it isn't one
const SENTINEL = 'rgb(1, 2, 3)';
function colorOf(name) {
  const host = document.createElement('div');
  host.style.cssText = `position:absolute;visibility:hidden;color:${SENTINEL}`;
  const s = document.createElement('span');
  s.style.color = `var(${name})`;
  host.append(s);
  document.body.append(host);
  const c = getComputedStyle(s).color;
  host.remove();
  return c === SENTINEL ? null : parseColor(c);
}
const solid = (name) => blend(colorOf(name), WHITE);

// Every background a piece of text could sit on: gradients give several
function backgroundsOf(el) {
  const layers = [];
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
    const cs = getComputedStyle(n);
    const c = parseColor(cs.backgroundColor);
    const img = cs.backgroundImage;
    // A gradient sized as a thin stripe (the word cloud's dashed underline) isn't behind the text
    const covers = /^auto( auto)?$|^100% 100%$|^cover$/.test(cs.backgroundSize);
    let stops = img && img.includes('gradient') && !img.includes('repeating') && covers
      ? [...img.matchAll(/(rgba?\([^)]+\)|color\([^)]+\))(?:\s+(-?[\d.]+)px)?/g)].map((m) => ({ c: parseColor(m[1]), at: m[2] })).filter((s) => s.c && s.c.a > 0)
      : [];
    // A hard split left to right (the shell: sidebar colour, then the page): the stop under the element
    const split = /to right/.test(img) && stops.length === 2 && stops[0].at != null;
    if (split) stops = [el.getBoundingClientRect().left - n.getBoundingClientRect().left < Number(stops[0].at) ? stops[0] : stops[1]];
    stops = stops.map((s) => s.c);
    if (stops.length) layers.push(stops);
    if (c && c.a > 0) layers.push([c]);
    if ((c && c.a >= 1) || (stops.length && stops.every((s) => s.a >= 1))) break;
  }
  let out = [WHITE];
  layers.reverse().forEach((stops) => { out = out.flatMap((base) => stops.map((s) => blend(s, base))); });
  return out;
}

// ==========================================================================
// 3 · Tokens, read from styles/tokens.css itself
// ==========================================================================

const TOKENS = new Map();

async function readTokens() {
  const text = await fetch('styles/tokens.css').then((r) => r.text());
  const root = text.slice(text.indexOf(':root'));
  let group = '';
  let blank = true;
  let inComment = false;
  root.split('\n').forEach((line) => {
    const t = line.trim();
    if (inComment) { if (t.includes('*/')) inComment = false; return; }
    if (!t) { blank = true; return; }
    if (t.startsWith('/*')) {
      if (blank) group = t.replace(/^\/\*\s*/, '').replace(/\*\/$/, '').split(/[.:]|\s\(/)[0].trim();
      if (!t.includes('*/')) inComment = true;
      blank = false;
      return;
    }
    blank = false;
    const desc = t.match(/\/\*\s*(.*?)\s*\*\/\s*$/)?.[1] ?? '';
    [...t.replace(/\/\*.*$/, '').matchAll(/(--[\w-]+):\s*([^;]+);/g)].forEach((m) => {
      TOKENS.set(m[1], { name: m[1], raw: m[2].trim(), desc, group });
    });
  });
}

function tokenItem(name) {
  const t = TOKENS.get(name);
  if (!t) console.error(`components.html: no token ${name} in tokens.css`);
  const c = colorOf(name);
  const sw = c ? `<span class="cl-sw" style="background: var(${name})"></span>` : '<span class="cl-sw is-none"></span>';
  const raw = t?.raw ?? '';
  const val = c ? hexA(c) : raw.length > 26 ? `${raw.slice(0, 24)}…` : raw;
  return `<li>${sw}<code>${name}</code><span class="val" title="${esc(raw)}">${esc(val)}</span></li>`;
}

// ==========================================================================
// 4 · Helpers for building states
// ==========================================================================

/** Adds classes (or, with @name, an attribute) to elements in an HTML string. */
function force(html, ...pairs) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  pairs.forEach(([sel, classes, all]) => {
    const els = sel ? (all ? [...t.content.querySelectorAll(sel)] : [t.content.querySelector(sel)]) : [t.content.firstElementChild];
    els.forEach((el) => {
      if (!el) throw new Error(`force: nothing matches ${sel}`);
      classes.split(' ').forEach((c) => (c.startsWith('@') ? el.setAttribute(c.slice(1), '') : el.classList.add(c)));
    });
  });
  return t.innerHTML;
}

/** The outer HTML of the first element matching sel in an HTML string. */
function pick(html, sel) {
  const t = document.createElement('template');
  t.innerHTML = html;
  const el = t.content.querySelector(sel);
  if (!el) throw new Error(`pick: nothing matches ${sel}`);
  return el.outerHTML;
}

const state = (label, html, opts = {}) => ({ label, html, ...opts });
const phone = (html, { auto = false, h = '', part = false } = {}) => `<div class="cl-phone cl-mobile${auto ? ' is-auto' : ''}"${h ? ` style="--cl-phone-h: ${h}"` : ''}>${part ? `<div class="drawer-layer is-open cl-part"><div class="drawer">${html}</div></div>` : html}</div>`;
const pin = (trigger, tip, below = false) => `<span class="cl-pin${below ? ' is-below' : ''}">${trigger}<span class="tip" role="tooltip">${esc(tip)}</span></span>`;
const flag = (kind, text) => `<span class="cl-flag is-${kind}">${text}</span>`;
const tokens = (...names) => names;

// Chart slots are drawn at their own width once the page is laid out
const CHARTS = {};
let chartN = 0;
function chartSlot(draw, { pinAt = null } = {}) {
  const key = `c${chartN++}`;
  CHARTS[key] = draw;
  return `<div class="cl-chart" data-cl-chart="${key}"${pinAt != null ? ` data-pin="${pinAt}"` : ''}></div>`;
}

// ==========================================================================
// 5 · Snippets: the default state's real markup, tidied
// ==========================================================================

let ICON_NAMES = [];
const INLINE = new Set(['a', 'span', 'strong', 'em', 'code', 'img', 'svg', 'br', 'b', 'i', 'small', 'option']);

function tidy(html) {
  // Inlined icons become {{icon:name}}
  let src = html;
  ICON_NAMES.forEach((n) => { const svg = icon(n); if (svg) src = src.split(svg).join(`<i data-icon="${n}"></i>`); });
  const t = document.createElement('template');
  t.innerHTML = src.trim();
  const out = [];
  const isInline = (n) => n.nodeType === 3 || n.nodeType === 8 || (n.nodeType === 1 && INLINE.has(n.localName));
  const one = (s) => s.replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim();
  const walk = (node, depth) => {
    const pad = '  '.repeat(depth);
    if (node.nodeType === 3) { const s = node.textContent.replace(/\s+/g, ' ').trim(); if (s) out.push(pad + esc(s)); return; }
    if (node.nodeType !== 1) return;
    const kids = [...node.childNodes].filter((k) => !(k.nodeType === 3 && !k.textContent.trim()));
    if (!kids.length || kids.every(isInline)) { out.push(pad + one(node.outerHTML)); return; }
    const open = node.outerHTML.slice(0, node.outerHTML.indexOf('>') + 1);
    out.push(pad + one(open));
    kids.forEach((k) => walk(k, depth + 1));
    out.push(`${pad}</${node.localName}>`);
  };
  [...t.content.childNodes].forEach((n) => walk(n, 0));
  return out.join('\n').replace(/<i data-icon="([\w-]+)"><\/i>/g, '{{icon:$1}}');
}

// ==========================================================================
// 6 · Sections
// ==========================================================================

// Proposed copy for the pieces that aren't built. It moves into
// data/dashboard.json (meta.ui) when the build takes them on.
const PROPOSED = {
  loading: 'Loading',
  errorTitle: "Couldn't load data",
  errorBody: 'Something went wrong on our side. Try again, or come back in a few minutes.',
  errorRetry: 'Try again',
  noAccessTitle: "You don't have access to this dashboard",
  noAccessBody: 'Dashboards are for the culinary team. If you need to see this one, ask your cookbook admin.',
  noAccessButton: 'Back to the cookbook',
};

const ICONS = [
  ['home', 'Sidebar: Home'],
  ['search', 'Sidebar: Search · page icon: Search findings'],
  ['menu_book', 'Sidebar: Menus, Listed recipes · page icon: Recipe loading'],
  ['flatware', 'Sidebar: Ingredients'],
  ['person', 'Sidebar: Experts'],
  ['spa', 'Sidebar: Impact areas · card slot: Impact areas'],
  ['favorite', 'Page icon: Recipe popularity'],
  ['bolt', 'Needs action heading'],
  ['keyboard_arrow_down', 'Nav group chevron · select chevron'],
  ['chevron_right', 'Text buttons, View all, action rows'],
  ['close', 'Drawer ×, mobile menu ×'],
  ['arrow_back', 'Mobile modal ‹ back'],
  ['menu', 'Mobile and tablet top bar ☰'],
  ['download', 'Export CSV'],
  ['query_stats', 'Card slot fallback'],
  ['donut_large', 'Card slot: Category mix'],
  ['nutrition', 'Card slot: BNF'],
  ['eco', 'Card slot: Plant-based'],
  ['campaign', 'Card slot: Beans is How'],
  ['trending_up', 'Card slot: Top converting'],
  ['trending_down', 'Card slot: Worst converting'],
  ['local_fire_department', 'Card slot: Trending'],
  ['info', 'In icon/, not used: the ⓘ was dropped (round 5)', true],
  ['chevron_left', 'In icon/, not used: ‹ back uses arrow_back', true],
];

function buildSections(data) {
  const { meta } = data;
  const pop = data.dashboards['recipe-popularity'];
  const load = data.dashboards['recipe-loading'];
  const search = data.dashboards['search-findings'];
  const cards = pop.insights;
  const md = cards[0];
  const avatarCard = cards.find((c) => c.image === 'avatar');
  const longCard = cards.find((c) => c.subject.length > 40) ?? cards[2];
  const tagCard = load.insights.find((c) => c.tag);
  const iconCard = search.insights[0];
  const action = pop.actions[0];
  const mdDrawer = data.drawers['most-downloaded'];
  const resolved = resolveDrawer(mdDrawer, { region: pop.filters.region });
  const resolvedAll = resolveDrawer(mdDrawer, { region: UI.allRegions });
  const ctx = {
    insightLabel: md.label,
    showing: [pop.filters.region, pop.filters.date],
    footnote: UI.defaultFootnote.replace('{dataComplete}', meta.dataComplete),
    hrefFor: (slug) => `index.html#/recipe-popularity/most-downloaded/${slug}`,
  };
  const drawerHtml = drawerContent(resolved, ctx).replace('data-chart="drawer"', `data-chart="drawer" data-cl-chart="${(() => { const k = `c${chartN++}`; CHARTS[k] = (w, el) => lineChart(resolved.chart, { width: w, height: el.closest('.cl-mobile') ? 220 : 240 }); return k; })()}"`);
  const drawerLayer = (inner, extra = '') => `<div class="drawer-layer is-open${extra}"><div class="scrim drawer-scrim"></div><div class="drawer" role="dialog" aria-label="${esc(resolved.title)}">${inner}</div></div>`;
  const withRecipes = (current, n) => ({
    ...resolved,
    recipe: resolved.recipes.find((r) => r.slug === current),
    recipes: resolved.recipes.slice(0, n).map((r) => ({ ...r, href: ctx.hrefFor(r.slug) })),
  });
  const last = resolved.recipes[resolved.recipes.length - 1].slug;
  const empty = data.emptyState.example;
  const emptyBody = `<div class="empty-state"><div class="empty-state-picture" aria-hidden="true"></div><h3 class="empty-state-title">${esc(empty.title)}</h3><p class="empty-state-body">${esc(empty.body)}</p><button class="btn btn-primary" type="button" data-drawer-close>${esc(empty.button)}</button></div>`;
  const emptyDrawer = () => {
    const t = document.createElement('template');
    t.innerHTML = drawerContent(resolved, { ...ctx, showing: [meta.prototypePanel.emptyStateFilters.region, meta.prototypePanel.emptyStateFilters.date] });
    t.content.querySelector('.drawer-body').innerHTML = emptyBody;
    t.content.querySelector('[data-export-csv]').setAttribute('disabled', '');
    return t.innerHTML;
  };
  const mainOf = (html) => `<div class="app"><div class="main">${html}</div></div>`;
  const ctaOf = (card) => pick(insightCard(card), '.insight-cta');
  const changeOf = (card, unit) => pick(insightCard({ ...card, defaultUnit: unit }), '.insight-change');
  const regionFilter = pick(pageHeader(meta, 'recipe-popularity', pop), '.filter');
  const groupOf = (open) => { const t = document.createElement('template'); t.innerHTML = sidebar(meta, 'recipe-popularity', { groupsOpen: open }); const g = [...t.content.querySelectorAll('.nav-group')].pop(); return `<div class="sidebar cl-mini-nav"><ul class="nav-list">${g.outerHTML}</ul></div>`; };
  const miniNav = (item, active = '') => `<div class="sidebar cl-mini-nav"><ul class="nav-list">${navItem(item, active)}</ul></div>`;
  const home = meta.nav[0];
  const popItem = meta.nav.find((n) => n.group && n.label === 'Dashboard').children.find((c) => c.route === 'recipe-popularity');
  const toastHtml = (msg) => { say(msg); const el = document.querySelector('body > .toast'); const out = el.outerHTML; el.classList.remove('is-shown'); return out; };

  // ---- charts data
  const heroChart = pop.hero.chart;
  const loadChart = load.hero.chart;
  const impact = data.drawers['impact-areas'].chart;
  const plant = data.drawers['plant-based'].chart;
  const cat = data.drawers['category-mix'].chart;
  const cloud = search.hero.chart;
  const CAT = ['chart-cat-1', 'chart-cat-2', 'chart-cat-3', 'chart-cat-4', 'chart-cat-5'].map((t) => `var(--${t})`);
  const top5 = () => {
    const head = cat.bar.series.slice(0, 5).map((s, k) => ({ name: s.name, values: s.values, fill: CAT[k] }));
    const rest = cat.bar.series.slice(5);
    return [...head, { name: `Other (${rest.length})`, values: cat.bar.x.map((_, i) => rest.reduce((t, s) => t + s.values[i], 0)), fill: 'var(--chart-cat-other)' }];
  };
  const top5Slices = () => {
    const head = cat.donut.slices.slice(0, 5).map((s, k) => ({ name: s.name, value: s.recipes, fill: CAT[k] }));
    const rest = cat.donut.slices.slice(5);
    return [...head, { name: `Other (${rest.length})`, value: rest.reduce((t, s) => t + s.recipes, 0), fill: 'var(--chart-cat-other)' }];
  };
  const allFills = (n) => Array.from({ length: n }, (_, k) => (k < 5 ? CAT[k] : `var(--chart-series-${(k % 3) + 1})`));
  const targetLine = (w) => withTarget(lineChart(plant, { width: w, height: 220 }), plant, { width: w, height: 220 }, { stroke: 'var(--chart-target)', width: 1.5 })
    .replace('stroke="var(--chart-target)"', 'stroke="var(--chart-target)" class="chart-dash"');
  const cloudColour = (t) => ({ color: t.noResults ? 'var(--chart-no-results)' : 'var(--foreground)', cls: t.noResults ? 'is-nores' : '' });
  const cloudHtml = `<div class="fine-dash">${wordCloud(cloud.terms, cloudColour)}</div>`;
  const multi = (strokes) => (w) => lines({ x: impact.x, yMax: impact.yMax, series: impact.series.map((s, k) => ({ name: s.name, values: s.values, stroke: strokes[k], main: k === 0 })) }, { width: w, height: 220 });

  const S = [];
  const add = (s) => S.push(s);

  // ======================= Foundations =======================
  add({ group: 'Foundations', id: 'f-colour', title: 'Colour tokens', intro: 'Every colour in <code>styles/tokens.css</code>, read from the file itself, so this table always matches it. Contrast is measured on the surface the colour is used on: <code>--card</code> and <code>--background</code> for most, <code>--brand</code> for the on-brand tokens, <code>--dark</code> for the nav and <code>--proto-surface</code> for the Prototype panel. 4.5:1 is AA for text, 3:1 for large text, chart marks and UI parts.',
    body: '<div data-colour-table></div>',
    use: ['Use the semantic token (<code>--primary</code>, <code>--muted-foreground-text</code>), never a hex value: only <code>tokens.css</code> holds raw colours', 'Small text in a cookbook colour that fails AA uses its <code>*-text</code> variant (prototype only)', 'Charts use the <code>--chart-*</code> roles only'],
    avoid: ['Adding a hue: a new colour is a new token built from the design system, agreed with the designer first', 'Status colours (green, red, warning) for anything but good, bad and "needs a look"', 'The <code>*-text</code> variants for fills, borders, icons or big numbers'] });

  add({ group: 'Foundations', id: 'f-type', title: 'Type scale', intro: 'Lora for the page title, the drawer title and short emphasis lines (answers, big numbers); Lato for everything else. Sizes, weights and tracking are read live from the rendered element. Lato is loaded at 400 and 700 only, so the h3 and h4 weight of 600 renders at 700.',
    body: '<div data-type-table></div>',
    tokens: tokens('--font-serif', '--font-sans', '--h1-size', '--h2-size', '--h3-size', '--h4-size', '--text-lg', '--text-base', '--text-sm', '--text-xs', '--card-answer-size', '--card-answer-size-long', '--number-size', '--h1-size-mobile'),
    use: ['h1 and h2 in Lora for the most prominent titles; h3 and h4 in Lato for card, chart and section titles', 'Sentence case throughout', 'Lora for short emphasis: card answers, summary numbers, action counts'],
    avoid: ['More than four heading levels', 'Lora for body copy, labels or table text', 'Raw sizes: use the size tokens'] });

  add({ group: 'Foundations', id: 'f-space', title: 'Spacing', intro: 'A 4 px scale, and the layout tokens built from it.',
    body: '<div class="cl-scale" data-scale="space"></div>',
    tokens: tokens('--page-padding', '--page-padding-mobile', '--section-gap', '--card-padding', '--insight-card-padding', '--card-gap', '--row-padding-y', '--tap-target'),
    use: ['16px inside insight and Needs action cards (<code>--insight-card-padding</code>), 8px between their parts', '20px between sections and cards (<code>--section-gap</code>)', '44px minimum touch targets on mobile (<code>--tap-target</code>), with negative margins so the layout doesn\'t grow'],
    avoid: ['Values off the scale', 'Tightening touch targets below 44px on mobile'] });

  add({ group: 'Foundations', id: 'f-radius', title: 'Radius', intro: 'The design system\'s scale, based on <code>--radius</code> (10px).',
    body: '<div class="cl-radii" data-radii></div>',
    use: ['<code>--radius-lg</code> for cards (<code>--card-radius</code>)', '<code>--radius-md</code> for buttons, selects and tooltips', '<code>--radius-sm</code> for thumbnails, focus targets and small fills', 'Fully round for chips, avatars, icon buttons and the heading icon'],
    avoid: ['Square corners on components', 'Mixing radii inside one component'] });

  add({ group: 'Foundations', id: 'f-elevation', title: 'Elevation', intro: 'Flat by design: cards have a hairline border and no shadow. Only dialogs (the drawer and the mobile modal) have a shadow, over the scrim.',
    body: '<div class="cl-elev"><div class="cl-elev-box" style="border: 1px solid var(--border)">Card<br><code>--border</code>, no shadow</div><div class="cl-elev-box" style="box-shadow: var(--shadow-dialog)">Dialog<br><code>--shadow-dialog</code></div><div class="cl-elev-box" style="background: var(--scrim); color: var(--dark-foreground)">Scrim<br><code>--scrim</code></div></div>',
    tokens: tokens('--shadow-dialog', '--scrim', '--border', '--z-topbar', '--z-nav', '--z-drawer', '--z-tip', '--z-toast', '--proto-z'),
    use: ['A shadow on the drawer and mobile modal only', 'Stacking order: page, top bar, nav panel, drawer, tooltip and toast, Prototype panel'],
    avoid: ['Shadows on cards, buttons, chips or the top bar (it uses a bottom border)', 'Hover lift on cards: insight cards have no hover state'] });

  add({ group: 'Foundations', id: 'f-icons', title: 'Icons in use', intro: 'Material Symbols Outlined, as inlined SVGs from <code>icon/</code> with <code>fill="currentColor"</code>, sized in em so they follow the text. Inside a <code>.btn</code> they are fixed at 1rem.',
    body: `<div class="cl-icons">${ICONS.map(([n, where, unused]) => `<div class="cl-icon${unused ? ' is-unused' : ''}">${icon(n)}<div><code>${n}</code><span>${esc(where)}</span></div></div>`).join('')}</div>`,
    use: ['In the sidebar nav, on page titles (white in a 40px burgundy circle), on the Needs action heading, and in the insight card slot when there\'s no image', 'New icons from the same set (<code>@material-symbols/svg-400</code>), saved in <code>icon/</code> under their Material Symbols name'],
    avoid: ['An icon in front of a card, chart or action-card title', 'Icons from a CDN or another set', 'Icon-only buttons without an <code>aria-label</code>'] });

  add({ group: 'Foundations', id: 'f-breakpoints', title: 'Breakpoints', intro: 'Three layouts. Media queries can\'t read custom properties, so the values are in <code>styles/app.css</code> (<code>max-width: 1239.98px</code> and <code>767.98px</code>) and in <code>src/main.js</code> (<code>matchMedia</code>).',
    body: `<div class="cl-bp"><div><strong>Mobile</strong><br>below 768px</div><div><strong>Tablet</strong><br>768–1239px</div><div><strong>Desktop</strong><br>1240px and wider</div></div>
      <table class="cl-table"><thead><tr><th>Part</th><th>Desktop (1240+)</th><th>Tablet (768–1239)</th><th>Mobile (below 768)</th></tr></thead><tbody>
      <tr><th>Navigation</th><td>200px sidebar</td><td>☰ top bar; nav opens as a panel from the left</td><td>As tablet</td></tr>
      <tr><th>Page header</th><td>Title left, filters right</td><td>As desktop, wraps</td><td>Stacked; filters as round chips on one row</td></tr>
      <tr><th>Insight cards</th><td>One row</td><td>2 columns</td><td>1 column</td></tr>
      <tr><th>Needs action rows</th><td>Detail on the right</td><td>As desktop</td><td>Detail on a second line</td></tr>
      <tr><th>Insight drawer</th><td>760px from the right, over a scrim</td><td>As desktop</td><td>Full-screen modal, burgundy header with ‹ back, shrinks on scroll</td></tr>
      <tr><th>Tables</th><td>All columns</td><td>All columns</td><td>3 columns, the 4th cut by the edge; swipe for the rest</td></tr>
      <tr><th>Touch targets</th><td>—</td><td>44px nav rows</td><td>44px for every control</td></tr>
      </tbody></table>`,
    tokens: tokens('--sidebar-width', '--drawer-width', '--topbar-height', '--nav-panel-width', '--tap-target'),
    use: ['Test every component at 1440, 1024 and 390px wide', 'Frames on this page marked as phones apply the mobile rules at any window width'],
    avoid: ['New breakpoints for single components'] });

  // ======================= Components =======================
  add({ group: 'Components', id: 'c-nav', title: 'Sidebar nav item and group', intro: 'Matches the cookbook\'s own side nav: logo, icon and label items, collapsible groups, a light pill for the current page. The cookbook\'s menu stays as it is, with the Dashboard group added at the end.',
    col: '15rem',
    states: [
      state('Item, default', miniNav(home), { live: true, stage: 'is-dark' }),
      state('Item, hover', force(miniNav(home), ['.nav-link', 'is-hover']), { stage: 'is-dark', note: '<code>--nav-hover</code> pill' }),
      state('Item, focus', force(miniNav(home), ['.nav-link', 'is-focus']), { stage: 'is-dark', note: 'White ring on <code>--dark</code>' }),
      state('Item, current', miniNav(popItem, 'recipe-popularity'), { stage: 'is-dark', note: '<code>--nav-active</code> pill, bold, <code>aria-current="page"</code>' }),
      state('Item, current and focus', force(miniNav(popItem, 'recipe-popularity'), ['.nav-link', 'is-focus']), { stage: 'is-dark' }),
      state('Group, open', groupOf(true), { live: true, stage: 'is-dark', note: 'The default. <code>aria-expanded="true"</code>' }),
      state('Group, closed', groupOf(false), { stage: 'is-dark', note: 'Chevron turns to point right' }),
      state('Group heading, hover', force(groupOf(true), ['.nav-group-toggle', 'is-hover']), { stage: 'is-dark', note: 'The heading turns white' }),
      state('Whole sidebar', sidebar(meta, 'recipe-popularity'), { live: true, stage: 'is-dark is-flush', note: 'Desktop, 200px' }),
      state('Mobile menu, open', phone(`<div class="app">${topbar(meta)}<div class="shell">${force(sidebar(meta, 'recipe-popularity'), ['.sidebar', 'is-open'])}<div class="nav-scrim scrim is-shown"></div><main class="main">${pageHeader(meta, 'recipe-popularity', pop)}</main></div></div>`, { h: '40rem' }), { span: 2, note: 'Tablet and mobile: a panel from the left over a dimmed page, with ×. Focus is trapped in it; Esc, × or the scrim close it' }),
    ],
    anatomy: ['Logo (Baxter Storey, white, 84px, with a text alternative)', 'Item: icon and label (<code>.nav-link</code>)', 'Divider under Menus (<code>.nav-divider</code>)', 'Group heading: label and chevron (<code>.nav-group-toggle</code>, a button)', 'Group items, indented (<code>.nav-sub</code>)', 'Current page pill (<code>.is-active</code>)', 'Mobile only: × close (<code>.sidebar-close</code>)'],
    tokens: tokens('--dark', '--dark-foreground', '--nav-active', '--nav-hover', '--nav-divider', '--nav-heading', '--nav-font-size', '--nav-heading-size', '--nav-icon-size', '--nav-item-height', '--nav-indent', '--nav-logo-width', '--sidebar-width', '--nav-panel-width', '--scrim'),
    use: ['Every dashboard page, as the cookbook\'s own nav', 'All groups open by default; each can collapse', 'The current dashboard is the pill'],
    avoid: ['Reordering or renaming the cookbook\'s items', 'A Settings item', 'Burgundy for the current pill (that was the earlier direction)'],
    snippet: sidebar(meta, 'recipe-popularity') });

  add({ group: 'Components', id: 'c-header', title: 'Page header', intro: 'The page icon, the title (h1, Lora) and the sub-line on the left; the filters on the right. No view switch: in the product the view comes from permissions.',
    col: '24.5rem',
    states: [
      state('Desktop · region and date', pageHeader(meta, 'recipe-popularity', pop), { live: true, stage: 'is-page is-block', wide: true }),
      state('Desktop · date only (Recipe loading)', pageHeader(meta, 'recipe-loading', load), { stage: 'is-page is-block', wide: true }),
      state('Mobile', phone(`<div class="app">${topbar(meta)}<div class="shell"><main class="main">${pageHeader(meta, 'recipe-popularity', pop)}</main></div></div>`, { auto: true }), { stage: 'is-flush', note: 'Top bar with ☰; the header stacks and the filters become round chips on one row (labels hidden, read out)' }),
      state('Tablet', `<div class="cl-phone cl-tablet is-auto" style="width: 100%"><div class="app">${topbar(meta)}<div class="shell"><main class="main">${pageHeader(meta, 'recipe-popularity', pop)}</main></div></div></div>`, { stage: 'is-flush', note: 'Top bar with ☰; the header itself is as desktop' }),
    ],
    anatomy: ['Page icon: a white icon in a 40px <code>--brand</code> circle, centred on the h1 (<code>.heading-icon</code>)', 'Title, h1 in Lora', 'Sub-line, muted, under the title (<code>.page-subline</code>)', 'Filters: a small label over each select (<code>.filter</code>)', 'Mobile: top bar with ☰ and "FMB cookbook" (<code>.topbar</code>)'],
    tokens: tokens('--heading-icon-size', '--heading-icon-glyph', '--brand', '--brand-foreground', '--h1-size', '--h1-size-mobile', '--muted-foreground-text', '--page-padding', '--topbar-height'),
    use: ['Once per dashboard, at the top of the main column', 'Region and date on Search findings and Recipe popularity; date only on Recipe loading'],
    avoid: ['A tooltip on the title: the sub-line does that job', 'An Operational | Leadership switch', 'More than two filters'],
    snippet: pageHeader(meta, 'recipe-popularity', pop) });

  const BTN_ROWS = [
    ['Primary', '<code>.btn-primary</code> · e.g. empty-state Close', `<button class="btn btn-primary" type="button">${esc(empty.button)}</button>`],
    ['Outline primary', '<code>.btn-outline-primary</code> · in ui.css, not used in review v1', `<button class="btn btn-outline-primary" type="button">${esc(action.viewAll)}</button>`],
    ['Outline', '<code>.btn-outline</code> · Export CSV', `<button class="btn btn-outline" type="button">${icon('download')}${esc(UI.exportCsv)}</button>`],
    ['Text button', '<code>.btn-link</code> · card CTA', ctaOf(md)],
    ['Icon ×', '<code>.btn-icon.drawer-close</code> · on the band', pick(drawerHtml, '.drawer-close'), 'is-brand'],
    ['Icon ‹ back', '<code>.btn-icon.modal-back</code> · mobile', pick(drawerHtml, '.modal-back'), 'is-brand', true],
  ];
  const BTN_COLS = [['Default', ''], ['Hover', 'is-hover'], ['Focus', 'is-focus'], ['Pressed', 'is-hover is-pressed'], ['Disabled', '@disabled']];
  add({ group: 'Components', id: 'c-buttons', title: 'Buttons', intro: 'From the cookbook\'s <code>ui.css</code>: <code>.btn</code> with a variant. The first column is live.',
    body: `<table class="cl-matrix" data-state-table><thead><tr><th></th>${BTN_COLS.map(([c]) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${BTN_ROWS.map(([name, note, html, cell, mobile]) => `<tr><th>${name}<small>${note}</small></th>${BTN_COLS.map(([c, cls], k) => `<td class="${cell ?? ''}"${k ? ' inert' : ''} data-state="${name} · ${c}">${mobile ? '<div class="cl-mobile">' : ''}${cls ? force(html, [null, cls]) : html}${mobile ? '</div>' : ''}</td>`).join('')}</tr>`).join('')}</tbody></table>`,
    callout: '<strong>Pressed:</strong> <code>ui.css</code> has no <code>:active</code> style, so a pressed button looks like its hover state. <strong>Disabled:</strong> 50% opacity and no pointer events; only Export CSV is ever disabled (empty state).',
    anatomy: ['Container (<code>.btn</code>), 36px tall (32px <code>.btn-sm</code>, 44px <code>.btn-lg</code>)', 'Label, Lato 700, 14px', 'Optional icon, fixed at 1rem, before the label', 'Text button: label and › chevron that stays with the last word'],
    tokens: tokens('--primary', '--primary-foreground', '--secondary', '--primary-text', '--card', '--border', '--muted', '--accent', '--radius-md', '--radius-full', '--ring', '--on-brand-soft', '--on-brand-hover', '--on-brand-border', '--tap-target'),
    use: ['<code>btn-primary</code> for the one main action in a view', '<code>btn-outline-primary</code> when a secondary action should still read as primary', '<code>btn-outline</code> for a quiet action (Export CSV)', 'A text button to open a drawer from a card: it\'s the card\'s only control', 'Icon buttons on the burgundy band, always with an <code>aria-label</code>'],
    avoid: ['Two primary buttons side by side', 'Making the whole insight card clickable', '<code>btn-primary</code> for small text: white on <code>--primary</code> is 4.2:1 (see Accessibility check)'],
    snippet: BTN_ROWS.map(([, , html]) => html).join('\n') });

  add({ group: 'Components', id: 'c-select', title: 'Select (region, date)', intro: 'A native <code>&lt;select class="select"&gt;</code> with a chevron icon over it and a small label above. Options come from <code>meta.regions</code> and <code>meta.dateRanges</code>.',
    col: '13rem',
    states: [
      state('Default', regionFilter, { live: true }),
      state('Hover', force(regionFilter, ['.select', 'is-hover']), { note: 'No hover style: only the cursor changes' }),
      state('Focus', force(regionFilter, ['.select', 'is-focus']), { note: '<code>--ring</code>' }),
      state('Open', (() => { const t = document.createElement('template'); t.innerHTML = regionFilter; t.content.querySelector('.filter-control').insertAdjacentHTML('beforeend', `<ul class="cl-listbox" role="listbox" aria-label="${esc(UI.region)}">${meta.regions.map((r) => `<li role="option" aria-selected="${r === pop.filters.region}">${esc(r)}</li>`).join('')}</ul>`); return t.innerHTML; })(), { stage: 'is-room-below', note: 'Illustration: the open list is drawn by the browser or the phone, not by our CSS', audit: false }),
      state('Mobile chip', phone(mainOf(pick(pageHeader(meta, 'recipe-popularity', pop), '.page-controls')), { auto: true }), { span: 2, note: '44px tall, round, 16px text so iOS doesn\'t zoom; the label is visually hidden' }),
    ],
    anatomy: ['Label, small and muted (<code>.filter-label</code>)', 'Control (<code>.select</code>)', 'Chevron icon over the right edge (<code>keyboard_arrow_down</code>)'],
    tokens: tokens('--input', '--card', '--foreground', '--radius-md', '--radius-full', '--muted-foreground-text', '--ring', '--tap-target'),
    use: ['Page filters only', 'Native, so the open list works with the keyboard, screen readers and the phone\'s own picker'],
    avoid: ['Filters inside a drawer: drawers are read-only', 'A custom dropdown: the native one is more accessible'],
    snippet: regionFilter });

  const badgeVariants = ['default', 'secondary', 'outline', 'destructive', 'warning'].map((v) => `<span class="badge badge-${v}">${v[0].toUpperCase()}${v.slice(1)}</span>`).join(' ');
  add({ group: 'Components', id: 'c-badges', title: 'Badges', intro: 'Small pills (<code>.badge</code>). Read-only: no ×, no dropdown.',
    col: '16rem',
    states: [
      state('Showing tags, on the band', pick(drawerHtml, '.drawer-head .showing'), { stage: 'is-brand', note: '<code>.badge-on-brand</code>: the page filters in force only, never the drawer\'s subject' }),
      state('"Target to confirm"', `<span class="badge badge-pink">${esc(tagCard.tag)}</span>`, { note: '<code>.badge-pink</code> on an insight card (other dashboards)' }),
      state('"Tracking to build"', `<span class="badge badge-pink">Tracking to build</span> ${flag('retired', 'Retired')}`, { note: 'Retired on 8 Dec (round 7): the card tooltip says the numbers are sample data instead' }),
      state('Other variants in ui.css', badgeVariants, { note: 'Not used in the dashboard' }),
    ],
    anatomy: ['Pill, fully round, 12px bold text', 'On the band: soft translucent white fill, no outline'],
    tokens: tokens('--pink', '--brand', '--on-brand-soft', '--brand-foreground', '--radius-full', '--text-xs'),
    use: ['Showing: the filters a drawer is showing', 'A card tag for a caveat the reader must see, e.g. "Target to confirm"'],
    avoid: ['Tags as buttons or filters', 'Repeating the drawer\'s subject in Showing', 'Status colours for tags that aren\'t a status'],
    snippet: `${pick(drawerHtml, '.drawer-head .showing')}\n<span class="badge badge-pink">${esc(tagCard.tag)}</span>` });

  const tipLabel = labelTip(md.label, md.tooltip);
  add({ group: 'Components', id: 'c-tooltip', title: 'Tooltip', intro: 'On a label with a faint dotted underline (no ⓘ). Opens on hover and keyboard focus, toggles on tap, and Esc closes it. One floating tooltip for the page, from <code>wireTooltips()</code> in <code>src/ui.js</code>.',
    col: '17rem',
    states: [
      state('Closed', tipLabel, { live: true, note: 'Dotted underline at rest. Hover or tab to it' }),
      state('Hover', pin(force(tipLabel, [null, 'is-active']), md.tooltip), { stage: 'is-tall', note: 'Underline turns solid, text darkens' }),
      state('Focus', pin(force(tipLabel, [null, 'is-active is-focus']), md.tooltip), { stage: 'is-tall', note: 'As hover, plus the focus ring' }),
      state('Tap (mobile)', phone(mainOf(`<div class="insight">${pin(force(tipLabel, [null, 'is-active']), md.tooltip, true)}</div>`), { h: '15rem' }), { span: 2, note: 'Opens on tap and closes on the next tap; 44px tap area' }),
      state('On a chart title', pick(heroCard(pop.hero), '.card-title'), { live: true, note: 'Same treatment, at the title size' }),
    ],
    anatomy: ['Trigger: the label itself, a button (<code>.label-tip</code>) with <code>data-tip</code>', 'Tooltip: <code>--dark</code> fill, white 12px text, no shadow, 260px wide at most (<code>.tip</code>)', '<code>aria-describedby</code> links them while open'],
    tokens: tokens('--dark', '--dark-foreground', '--muted-foreground', '--muted-foreground-text', '--foreground', '--radius-md', '--z-tip'),
    use: ['To say what a label or chart title measures, and any caveat (e.g. sample data)', 'Short: one or two sentences'],
    avoid: ['An ⓘ icon', 'Anything the reader needs to act: tooltips are hidden by default', 'Links or buttons inside a tooltip'],
    snippet: tipLabel });

  add({ group: 'Components', id: 'c-unit', title: '# / % switch', intro: 'A quiet text toggle at the end of the change line, like a password field\'s Show / Hide. It names the other form. The choice is kept for the session.',
    col: '13rem',
    states: [
      state('% (the default)', changeOf(md, 'percent'), { live: true, note: 'Shows "Show #"; read out "Show as #"' }),
      state('#', changeOf(md, 'number'), { note: 'Shows "Show %"' }),
      state('Hover', force(changeOf(md, 'percent'), ['.unit-btn', 'is-hover']), { note: 'Darkens and underlines' }),
      state('Focus', force(changeOf(md, 'percent'), ['.unit-btn', 'is-focus']), { note: '<code>--ring</code>' }),
    ],
    anatomy: ['Change, bold, green for + and red for − (<code>.delta</code>)', 'Toggle, small bold muted text (<code>.unit-btn</code>)'],
    tokens: tokens('--muted-foreground-text', '--foreground', '--status-success-text', '--destructive', '--text-lg', '--text-sm'),
    use: ['On each Recipe popularity card, to swap +18% ↔ +63 downloads'],
    avoid: ['A bordered or round button (tried and rejected)', 'A tooltip on it: the label says what it does'],
    snippet: changeOf(md, 'percent') });

  const card = (c, ...f) => `<div class="cl-card-w">${f.length ? force(insightCard(c), ...f) : insightCard(c)}</div>`;
  add({ group: 'Components', id: 'c-insight', title: 'Insight card', intro: 'Reads "what is this > answer > change". The card isn\'t clickable and has no hover state of its own; its text button is the only control and opens the drawer.',
    col: '17.5rem',
    states: [
      state('Default · recipe photo', card(md), { live: true, stage: 'is-page' }),
      state('Hover', card(md, ['.insight-cta', 'is-hover']), { stage: 'is-page', note: 'Only the text button responds: it underlines' }),
      state('Focus', card(md, ['.insight-cta', 'is-focus']), { stage: 'is-page', note: 'On the text button' }),
      state('Change as count', card({ ...md, defaultUnit: 'number' }), { stage: 'is-page', note: '+63 downloads, "Show %"' }),
      state('With avatar', card(avatarCard), { stage: 'is-page', note: 'Expert avatar, round' }),
      state('Long answer, cut', card(longCard), { stage: 'is-page', note: 'Fitted to the card: a size down past 2 lines, cut at a whole word with … past 3. Read out in full' }),
      state('Drawer open from it', card(md, [null, 'is-opener']), { stage: 'is-page', note: 'Teal outline while its drawer is open' }),
      state('With tag · icon slot', card(tagCard), { stage: 'is-page', note: 'Other dashboards (earlier card): "Target to confirm" tag, icon in a pale burgundy circle' }),
      state('Icon slot, no image', card(iconCard), { stage: 'is-page', note: 'Other dashboards: the card\'s icon in the slot' }),
    ],
    anatomy: ['Label carrying the tooltip (<code>.label-tip</code>)', 'Answer, the hero: Lora 600, h2 size, <code>--brand</code> (<code>.insight-answer-name</code>)', 'Media slot, top right, 48px: recipe photo (rounded), avatar (round) or icon in a pale circle', 'Change, bold, coloured by sign (<code>.delta</code>)', '# / % switch (<code>.unit-btn</code>)', 'Optional tag (<code>.badge-pink</code>)', 'Text button, bottom right (<code>.insight-cta</code>)'],
    tokens: tokens('--card', '--border', '--card-radius', '--insight-card-padding', '--space-2', '--card-answer-size', '--card-answer-size-long', '--card-answer-media-size', '--brand', '--brand-pale', '--muted-foreground-text', '--status-success-text', '--destructive', '--primary-text', '--opener-ring'),
    use: ['One per insight, 3–5 in a row on desktop', 'The answer is the recipe or expert name; the count lives in the drawer'],
    avoid: ['Charts on a card', 'An icon in front of the label', 'A big count on Recipe popularity cards', 'More than one control besides the # / % switch'],
    snippet: insightCard(md) });

  const rowIn = (cls = '') => `<div class="action-card" style="width: 22rem"><ul class="action-rows"><li>${actionRow(action.rows[0], action.rowAction, cls)}</li></ul></div>`;
  add({ group: 'Components', id: 'c-action', title: 'Needs action card and row', intro: 'Operational view only. A burgundy bolt on the heading (the only icon in the section), then one card per item, with rows that open the recipe editor (a toast in the prototype).',
    col: '23rem',
    states: [
      state('Card', actionCard(action), { live: true, stage: 'is-page' }),
      state('Row, rest', rowIn(), { stage: 'is-page', note: 'Name and detail' }),
      state('Row, hover', force(rowIn(), ['.action-row', 'is-hover']), { stage: 'is-page', note: 'The detail swaps for the row action, in teal' }),
      state('Row, focus', force(rowIn(), ['.action-row', 'is-focus']), { stage: 'is-page', note: 'As hover, with an inset ring' }),
      state('Section with heading', needsAction(pop.actions), { stage: 'is-page is-block', wide: true }),
      state('Mobile', phone(mainOf(actionCard(action)), { auto: true }), { stage: 'is-flush', note: 'The detail moves to a second line' }),
    ],
    anatomy: ['Heading: bolt icon and "Needs action" (h3)', 'Card label, muted, and "View all ›" link', 'Count, large, Lora', 'Rows: name, detail (or the action on hover and focus), ›'],
    tokens: tokens('--brand', '--card', '--border', '--insight-card-padding', '--row-padding-y', '--accent', '--primary-text', '--muted-foreground-text', '--number-size'),
    use: ['A short list of things the culinary team can fix now', 'Three rows; the rest behind View all'],
    avoid: ['In the Leadership view (hidden)', 'An icon on action cards', 'A warning colour for the heading (a prompt to act, not an alarm)'],
    snippet: actionCard(action) });

  add({ group: 'Components', id: 'c-drawer', title: 'Drawer header', intro: 'The burgundy band at the top of an insight drawer, with the recipe photo beside the title. On mobile it merges with the top bar into one header that shrinks to a single line on scroll.',
    col: '24.5rem',
    states: [
      state('Desktop · with photo', `<div class="cl-desk">${drawerLayer(drawerHtml)}</div>`, { stage: 'is-flush', wide: true, note: '760px from the right over the scrim. Band: <code>--drawer-band</code>, a subtle one-hue gradient' }),
      state('Mobile · full', phone(drawerLayer(drawerHtml)), { stage: 'is-flush', note: '‹ back, photo (48px), insight name, recipe in Lora; the Showing chips under it' }),
      state('Mobile · shrunk on scroll', phone(drawerLayer(force(drawerHtml, ['.drawer-scroll', 'cl-scrolled']))).replace('class="drawer"', 'class="drawer is-condensed"'), { stage: 'is-flush', note: 'The chips scroll away; one fixed line with a 32px photo; the title is cut with …' }),
    ],
    anatomy: ['Photo, 64px desktop, 48px mobile, 32px shrunk (decorative, <code>alt=""</code>)', 'Title, h2 in Lora: "<recipe> · downloads over time" (desktop) or the recipe alone (mobile)', 'Sub-line, on-brand muted (desktop)', '× close (desktop) or ‹ back (mobile)', 'Showing: the label and read-only tags'],
    tokens: tokens('--drawer-band', '--brand', '--brand-foreground', '--on-brand-muted', '--on-brand-soft', '--on-brand-border', '--drawer-media-size', '--modal-media-size', '--modal-media-size-condensed', '--drawer-width', '--shadow-dialog', '--drawer-title-size-mobile'),
    use: ['Every insight drawer', 'The photo where the drawer is about one recipe'],
    avoid: ['A breadcrumb or the dashboard name as an eyebrow', 'Filters, a week/month switch or a recipe tag in Showing', 'The gradient on mobile (solid <code>--brand</code>)'],
    snippet: pick(drawerHtml, '.drawer-head') });

  const kpis = pick(drawerHtml, '.kpis');
  add({ group: 'Components', id: 'c-kpis', title: 'Summary numbers', intro: 'Three numbers at the top of a drawer, in Lora and burgundy, each with an optional note. Notes starting with + are green, with − red.',
    col: '24.5rem',
    states: [
      state('Desktop', `<div class="drawer-body" style="width: 100%">${kpis}</div>`, { stage: 'is-block', wide: true, note: 'Top-aligned in a row whether or not a number has a note' }),
      state('Mobile', phone(`<div class="drawer-body">${kpis}</div>`, { auto: true, part: true }), { stage: 'is-flush', note: 'Full-width rows: label left, value and note right' }),
    ],
    anatomy: ['Label, muted (<code>.kpi-label</code>)', 'Value, Lora 700, <code>--brand</code> (<code>.kpi-value</code>)', 'Note, bold, coloured by sign (<code>.kpi-note</code>)', 'Hairline on the left (desktop) or below (mobile)'],
    tokens: tokens('--brand', '--h3-size', '--h4-size', '--muted-foreground-text', '--status-success-text', '--destructive', '--border'),
    use: ['Exactly three, the headline numbers for the drawer\'s subject'],
    avoid: ['Colour on the value for good or bad: only the note carries that'],
    snippet: kpis });

  const lb = (current, n, ...f) => { const h = leaderboard(withRecipes(current, n)); return f.length ? force(h, ...f) : h; };
  add({ group: 'Components', id: 'c-leaderboard', title: 'Leaderboard', intro: 'Top 10 recipes in the page\'s region, in the Most downloaded drawer. Every row is clickable and loads that recipe into the same drawer; the recipe name is the link, so it works from the keyboard. Shown here with 3 rows.',
    col: '24.5rem',
    states: [
      state('Default', lb(last, 3), { live: true, stage: 'is-block', wide: true, note: 'Rank, 32px thumbnail and name, numbers right-aligned' }),
      state('Current row highlighted', lb(resolved.recipe.slug, 3), { stage: 'is-block', wide: true, note: 'The recipe showing: <code>--chart-row-highlight</code> with a 3px teal edge, bold' }),
      state('Row hover', lb(resolved.recipe.slug, 3, ['.lb-row:nth-child(2)', 'is-hover'], ['.lb-row:nth-child(2) .lb-link', 'is-hover']), { stage: 'is-block', wide: true, note: 'Darker row, name underlined' }),
      state('Row focus', lb(resolved.recipe.slug, 3, ['.lb-row:nth-child(2)', 'is-focus-within'], ['.lb-row:nth-child(2) .lb-link', 'is-focus']), { stage: 'is-block', wide: true, note: 'The link takes focus; the row darkens' }),
      state('Mobile, at rest', phone(`<div class="drawer-body">${lb(resolved.recipe.slug, 4)}</div>`, { auto: true, part: true }), { stage: 'is-flush', note: '#, Recipe and Downloads fit; Change is cut by the edge. A drawn scroll bar and a swipe note' }),
      state('Mobile, swiped', phone(`<div class="drawer-body" data-swipe>${lb(resolved.recipe.slug, 4)}</div>`, { auto: true, part: true }), { stage: 'is-flush', note: 'Swiped to the end' }),
    ],
    anatomy: ['Title, h3: "Top 10 recipes in London"', 'Rank (<code>.lb-rank</code>)', 'Recipe: thumbnail and link (<code>.lb-link</code>)', 'Numbers, right-aligned, tabular', 'Mobile: drawn scroll bar and swipe note'],
    tokens: tokens('--chart-row-highlight', '--chart-row-edge', '--muted', '--thumb-size', '--lb-rank-col', '--lb-num-col', '--lb-peek', '--scrollbar-size', '--scrollbar-track', '--scrollbar-thumb'),
    use: ['Where a drawer ranks items the reader may want to open in turn'],
    avoid: ['Changing the page filters from a row', 'More than 10 rows'],
    snippet: lb(resolved.recipe.slug, 3) });

  const tbl = (id, extra = {}) => drawerTable({ ...data.drawers[id].table, caption: data.drawers[id].chart?.title ?? data.drawers[id].title, ...extra });
  add({ group: 'Components', id: 'c-table', title: 'Table', intro: 'Hairline rows, numbers right-aligned and tabular. + is green and − red (only where up is good or bad), "Fail" red, "Missing data" and "No results" in the warning text colour.',
    col: '24.5rem',
    states: [
      state('+ values, highlighted row', tbl('trending'), { stage: 'is-block', wide: true, note: 'Trending: +140% in green; the first row highlighted with the teal edge' }),
      state('− values', tbl('category-mix', { rows: data.drawers['category-mix'].table.rows.slice(0, 4) }), { stage: 'is-block', wide: true, note: 'Category mix: −2 pts in red' }),
      state('Fail and warning values', tbl('bnf'), { stage: 'is-block', wide: true, note: 'BNF: Fail red, Missing data warning' }),
      state('Mobile swipe', phone(`<div class="drawer-body">${tbl('bnf')}</div>`, { auto: true, part: true }), { stage: 'is-flush', note: 'First 3 columns, the 4th cut by the edge' }),
    ],
    anatomy: ['Column headers, 12px bold muted', 'Row header (first column), left-aligned', 'Cells, right-aligned, tabular', 'Highlighted row: pale teal, 3px teal edge, bold'],
    tokens: tokens('--border', '--muted-foreground-text', '--status-success-text', '--destructive', '--status-warning-text', '--chart-row-highlight', '--chart-row-edge', '--table-peek'),
    use: ['The data behind a drawer\'s chart, and what Export CSV downloads'],
    avoid: ['Colour without a sign or word: + and − stay', 'Zebra stripes or vertical rules'],
    snippet: tbl('bnf') });

  add({ group: 'Components', id: 'c-toast', title: 'Toast', intro: 'A short status message, bottom centre, for 2 seconds (<code>makeToast()</code> in <code>src/ui.js</code>, <code>role="status"</code>).',
    col: '20rem',
    states: [
      state('Not in this review', toastHtml(UI.notInReview), { stage: 'is-contained', h: '6rem', note: 'Anything outside review v1' }),
      state('Not in this prototype', toastHtml(UI.notInPrototype), { stage: 'is-contained', h: '6rem', note: 'Cookbook nav items' }),
      state('Would open the recipe editor', toastHtml(UI.rowToast), { stage: 'is-contained', h: '6rem', note: 'Needs action rows' }),
      state('Try it', `<button class="btn btn-outline" type="button" data-cl-toast>${esc(UI.notInReview)}</button>`, { live: true }),
    ],
    anatomy: ['<code>--dark</code> pill, white 14px text', 'Slides up from the bottom edge'],
    tokens: tokens('--dark', '--dark-foreground', '--radius-md', '--z-toast'),
    use: ['To say an action has no destination in the prototype'],
    avoid: ['Errors the reader has to act on (use the error state)', 'Links or buttons inside'],
    snippet: toastHtml(UI.notInReview) });

  add({ group: 'Components', id: 'c-empty', title: 'Empty state', flags: [['spec', 'Spec §6.4, not built in review v1']], intro: 'When the page filters give no data, the drawer keeps its title, sub-line and Showing tags; the rest becomes a short message and Close, and Export CSV is disabled. Styles in <code>styles/proposals.css</code> until it\'s built.',
    col: '24.5rem',
    states: [
      state('Desktop', `<div class="cl-desk">${drawerLayer(emptyDrawer())}</div>`, { stage: 'is-flush', wide: true }),
      state('Mobile', phone(drawerLayer(emptyDrawer())), { stage: 'is-flush' }),
    ],
    anatomy: ['Picture slot (a pale placeholder until there\'s an illustration)', 'Title, h3', 'One or two sentences on what to change', 'Close, <code>btn-primary</code>', 'Export CSV disabled'],
    tokens: tokens('--muted', '--muted-foreground-text', '--h4-size', '--primary'),
    use: ['When a drawer has no data for the page filters (e.g. Ireland, Last 30 days)'],
    avoid: ['Filters in the empty state: the reader changes them on the page', 'Repeating the subject in Showing: <code>emptyState.example.showing</code> in the data still lists the recipe, so it\'s left out here'],
    snippet: emptyBody });

  add({ group: 'Components', id: 'c-scrim', title: 'Scrim', intro: 'Dims the page behind the drawer and the mobile nav panel; a click on it closes them. Fades in with the drawer.',
    col: '24.5rem',
    states: [
      state('Behind the drawer', `<div class="cl-desk" style="--cl-desk-h: 16rem"><div class="main"><div class="insight-row">${cards.slice(0, 3).map(insightCard).join('')}</div></div><div class="drawer-layer is-open"><div class="scrim drawer-scrim"></div></div></div>`, { stage: 'is-flush', wide: true, audit: false }),
      state('Behind the mobile nav panel', phone(`<div class="app"><div class="main">${pageHeader(meta, 'recipe-popularity', pop)}</div><div class="nav-scrim scrim is-shown"></div></div>`, { h: '14rem' }), { stage: 'is-flush', audit: false }),
    ],
    anatomy: ['Full-viewport layer (<code>.scrim</code>), <code>--dark</code> at 45%'],
    tokens: tokens('--scrim', '--duration-drawer', '--ease-out'),
    use: ['Behind dialogs and the nav panel only'],
    avoid: ['Behind tooltips or toasts', 'A blur'],
    snippet: '<div class="scrim drawer-scrim"></div>' });

  add({ group: 'Components', id: 'c-proto', title: 'Prototype panel', flags: [['proto', 'Prototype tool, not part of the product']], intro: 'A floating tool for review sessions, bottom right, outside the app layout. It switches the Operational and Leadership views (in the product the view comes from the user\'s permissions). <strong>Don\'t build it into the product.</strong>',
    callout: 'It uses its own neutral <code>--proto-*</code> tokens and the system font so it never reads as part of the cookbook, and sits above everything. In review v1 it holds the view switch only; Show empty state and Reset filters come later. Hidden in every screenshot except its own.',
    calloutKind: 'proto',
    col: '22rem',
    states: [
      state('Collapsed', '<div data-proto-closed></div>', { stage: 'is-contained', h: '6rem', note: 'The default: a small pill' }),
      state('Open', '<div data-proto-open></div>', { stage: 'is-contained', h: '19rem', note: '×, Esc or a click outside closes it; focus goes back to the pill' }),
    ],
    anatomy: ['Pill with a dot and "Prototype"', 'Panel: title, ×, note', 'View: Operational | Leadership (segmented, <code>aria-pressed</code>)', 'Hint: where the view comes from in the product'],
    tokens: tokens('--proto-surface', '--proto-surface-raised', '--proto-foreground', '--proto-muted', '--proto-border', '--proto-selected', '--proto-selected-foreground', '--proto-font', '--proto-z'),
    use: ['Review sessions only', 'Also <code>?view=leadership</code> in the link'],
    avoid: ['Shipping it', 'Cookbook tokens or fonts in it'],
    snippet: '<div data-proto-snippet></div>' });

  // ======================= Charts =======================
  add({ group: 'Charts', id: 'ch-roles', title: 'Chart colour roles', intro: 'Decided in the chart colour round (8 Dec 2026). Chart code uses these tokens only, never the palette directly; a role in the data (<code>color: "highlight"</code>) names its token. The full exploration, with colour-blind and projector previews, is on <a href="charts.html">charts.html</a>.',
    body: `<div data-chart-roles></div>
      <div class="cl-docs"><div><h4>Rules</h4><ul>
        <li><strong>One highlight.</strong> At most one teal mark or line: the latest or selected value</li>
        <li><strong>Direct labels over legends.</strong> Lines are named at their last point; the latest value has a callout</li>
        <li><strong>Dashes for comparisons and targets</strong>: 3 on, 2 off, square ends, 1.5px (<code>.chart-dash</code>)</li></ul></div>
        <div><h4>&nbsp;</h4><ul>
        <li><strong>Status colours only for meaning</strong>, never as a series</li>
        <li><strong>Marks under 3:1</strong> (context bars, bands, pale categories) only when their values are labelled or in the tooltip</li>
        <li><strong>Many categories:</strong> top 5 + Other, neighbours alternating dark and pale</li></ul></div>
        <div><h4>&nbsp;</h4><ul>
        <li><strong>Region against the total:</strong> index both to the first month (= 100); keep real counts in the tooltip</li>
        <li><strong>Every chart</strong> has a tooltip and an <code>aria-label</code> text alternative</li>
        <li><strong>No new hues</strong> without the designer</li></ul></div></div>` });

  const chartSection = (s) => add({ group: 'Charts', col: '30rem', ...s });
  chartSection({ id: 'ch-bars', title: 'Bars with a comparison line', intro: 'Recipe popularity hero (<code>src/charts/bars-line.js</code>). Monthly bars in the context grey, the latest in teal, last year as a fine dashed line. No grid or y axis: the peak, the low and the latest are labelled.',
    states: [
      state('Default', heroCard(pop.hero).replace('data-chart="hero">', `data-chart="hero" data-cl-chart="${(() => { const k = `c${chartN++}`; CHARTS[k] = (w) => barsLine(heroChart, { width: w, lastYear: UI.lastYear }); return k; })()}">`), { live: true, stage: 'is-block', wide: true }),
      state('Hover tooltip', chartSlot((w) => barsLine(heroChart, { width: w, lastYear: UI.lastYear }), { pinAt: 8 }), { stage: 'is-block is-tall', wide: true, note: 'The month under the pointer stays solid; the others fade' }),
    ],
    roles: ['--chart-context', '--chart-highlight', '--chart-comparison', '--chart-grid', '--chart-label', '--chart-label-strong', '--chart-label-accent'],
    dodont: [chartSlot((w) => barsLine(heroChart, { width: w, lastYear: UI.lastYear })), 'One teal bar, the latest; everything else is context.',
      chartSlot((w) => barsLine({ ...heroChart, bars: { ...heroChart.bars, color: 'highlight', highlightLast: false } }, { width: w, lastYear: UI.lastYear })), 'Every bar teal: nothing tells the reader where to look.'],
    use: ['Monthly totals with one month that matters'], avoid: ['A y axis and grid lines', 'More than one teal bar'] });

  chartSection({ id: 'ch-line', title: 'Line: a region against all regions', intro: 'Most downloaded drawer (<code>src/charts/line.js</code>). Both lines indexed to January (= 100) so a region and the much bigger total share one honest scale; each is named at its last point with the change since January. Tooltips keep the real downloads.',
    states: [
      state('Region against all regions', `<section class="drawer-chart">${pick(drawerHtml, '.drawer-chart .chart-card-head')}${chartSlot((w) => lineChart(resolved.chart, { width: w }))}</section>`, { live: true, stage: 'is-block', wide: true }),
      state('Page on All regions', `<section class="drawer-chart">${pick(drawerContent(resolvedAll, ctx), '.drawer-chart .chart-card-head')}${chartSlot((w) => lineChart(resolvedAll.chart, { width: w }))}</section>`, { stage: 'is-block', wide: true, note: 'One solid teal line, not indexed' }),
      state('Hover tooltip', chartSlot((w) => lineChart(resolved.chart, { width: w }), { pinAt: 7 }), { stage: 'is-block is-tall', wide: true }),
    ],
    roles: ['--chart-highlight', '--chart-comparison', '--chart-band', '--chart-grid', '--chart-label', '--chart-label-accent', '--chart-label-strong'],
    dodont: [chartSlot((w) => lineChart(resolved.chart, { width: w, height: 220 })), 'Indexed: you compare the shapes honestly.',
      chartSlot((w) => lineChart({ ...resolved.chart, index: undefined }, { width: w, height: 220 })), 'Raw counts on one scale: London is flattened against the total.'],
    use: ['Trends over months', 'Comparing a part with the whole (indexed)'], avoid: ['An average line nobody asked for', 'Solid comparison lines'] });

  chartSection({ id: 'ch-total', title: 'Bars with a running total', flags: [['draft', 'Draft chart code']], intro: 'Recipe loading hero, as picked in the colour round (2e). Monthly loading as bars, the running total in the solid pink, each on its own scale with no axis numbers. Drawn by <code>dualBarsLine()</code> in <code>src/charts/lab.js</code>; the prototype\'s <code>bars-line.js</code> still draws it on one scale.',
    states: [
      state('Default', chartSlot((w) => dualBarsLine(loadChart, { width: w, barFill: 'var(--chart-context)', latestFill: 'var(--chart-highlight)', lineStroke: 'var(--chart-total)' })), { live: true, stage: 'is-block', wide: true }),
      state('Hover tooltip', chartSlot((w) => dualBarsLine(loadChart, { width: w, barFill: 'var(--chart-context)', latestFill: 'var(--chart-highlight)', lineStroke: 'var(--chart-total)' }), { pinAt: 9 }), { stage: 'is-block is-tall', wide: true }),
    ],
    roles: ['--chart-context', '--chart-highlight', '--chart-total', '--chart-label'],
    dodont: [chartSlot((w) => dualBarsLine(loadChart, { width: w, barFill: 'var(--chart-context)', latestFill: 'var(--chart-highlight)', lineStroke: 'var(--chart-total)' })), 'Each measure on its own scale, the total named at its end.',
      chartSlot((w) => barsLine(loadChart, { width: w, lastYear: UI.lastYear })), 'One scale for both: the monthly bars are flattened (what bars-line.js draws today).'],
    use: ['A monthly count and its cumulative total'], avoid: ['Two y axes with numbers'] });

  chartSection({ id: 'ch-series', title: 'Several series and a target', flags: [['draft', 'Draft chart code']], intro: 'Impact areas (three series, <code>lines()</code> in <code>src/charts/lab.js</code>) and Plant-based (a dashed target line over <code>line.js</code>). Each line is named at its end.',
    states: [
      state('Three series', chartSlot(multi(['var(--chart-series-1)', 'var(--chart-series-2)', 'var(--chart-series-3)'])), { live: true, stage: 'is-block', wide: true }),
      state('Target line', chartSlot(targetLine), { stage: 'is-block', wide: true, note: 'Dashed and labelled, in <code>--chart-target</code>' }),
      state('Hover tooltip', chartSlot(multi(['var(--chart-series-1)', 'var(--chart-series-2)', 'var(--chart-series-3)']), { pinAt: 6 }), { stage: 'is-block is-tall', wide: true }),
    ],
    roles: ['--chart-series-1', '--chart-series-2', '--chart-series-3', '--chart-target', '--chart-label'],
    dodont: [chartSlot(multi(['var(--chart-series-1)', 'var(--chart-series-2)', 'var(--chart-series-3)'])), 'Teal, raspberry and burgundy: apart in hue and lightness, named at the end.',
      chartSlot(multi(['var(--status-success)', 'var(--status-warning)', 'var(--destructive)'])), 'Status colours as series: reads as good, at risk and bad.'],
    use: ['Up to three series'], avoid: ['A fourth series: split the chart', 'Status colours as series'] });

  chartSection({ id: 'ch-stacked', title: 'Stacked bars', flags: [['draft', 'Draft chart code']], intro: 'Category mix, Bar view (<code>stackedBars()</code> in <code>src/charts/lab.js</code>). The top 5 categories plus Other, neighbours alternating dark and pale. Category mix is the one drawer with a Bar | Donut switch.',
    states: [
      state('Top 5 + Other', chartSlot((w) => stackedBars({ x: cat.bar.x, yMax: cat.bar.yMax, groups: top5() }, { width: w })), { live: true, stage: 'is-block', wide: true }),
      state('Hover tooltip', chartSlot((w) => stackedBars({ x: cat.bar.x, yMax: cat.bar.yMax, groups: top5() }, { width: w }), { pinAt: 11 }), { stage: 'is-block is-tall', wide: true }),
    ],
    roles: ['--chart-cat-1', '--chart-cat-2', '--chart-cat-3', '--chart-cat-4', '--chart-cat-5', '--chart-cat-other'],
    dodont: [chartSlot((w) => stackedBars({ x: cat.bar.x, yMax: cat.bar.yMax, groups: top5() }, { width: w })), 'Five categories and Other; the full list goes in the table.',
      chartSlot((w) => stackedBars({ x: cat.bar.x, yMax: cat.bar.yMax, groups: cat.bar.series.map((s, k) => ({ name: s.name, values: s.values, fill: allFills(11)[k], label: false })) }, { width: w, labels: false })), 'All 11 categories: repeated hues, nothing can be told apart.'],
    use: ['Shares that change over months'], avoid: ['More than 5 categories plus Other'] });

  chartSection({ id: 'ch-donut', title: 'Donut', flags: [['draft', 'Draft chart code']], intro: 'Category mix, Donut view (<code>donut()</code> and <code>donutList()</code> in <code>src/charts/lab.js</code>): the share of the library, the total in the centre and a list beside it.',
    col: '24rem',
    states: [
      state('Top 5 + Other', `<div class="donut-row">${donut({ slices: top5Slices(), centre: cat.donut.centre }, { size: 180 })}${donutList(top5Slices())}</div>`, { live: true, stage: 'is-block' }),
      state('Hover tooltip', `<div class="donut-row">${chartSlot(() => donut({ slices: top5Slices(), centre: cat.donut.centre }, { size: 180 }), { pinAt: 2 })}${donutList(top5Slices())}</div>`, { stage: 'is-block is-tall' }),
    ],
    roles: ['--chart-cat-1', '--chart-cat-2', '--chart-cat-3', '--chart-cat-4', '--chart-cat-5', '--chart-cat-other'],
    dodont: [`<div class="donut-row">${donut({ slices: top5Slices(), centre: cat.donut.centre }, { size: 160 })}${donutList(top5Slices())}</div>`, 'Five slices and Other, each in the list with its share.',
      `<div class="donut-row">${donut({ slices: cat.donut.slices.map((s, k) => ({ name: s.name, value: s.recipes, fill: allFills(11)[k] })), centre: cat.donut.centre }, { size: 160 })}</div>`, 'Eleven slices and no list: the small ones can\'t be read.'],
    use: ['One moment\'s share of a whole'], avoid: ['Comparing donuts side by side: use bars'] });

  chartSection({ id: 'ch-cloud', title: 'Word cloud', flags: [['draft', 'Draft chart code']], intro: 'Search findings hero (<code>wordCloud()</code> in <code>src/charts/lab.js</code>). Size carries the number of searches; every term is in the text colour. Terms with no results are faded pink over a fine dashed underline: a gap where a recipe should be. Mobile shows the top 12.',
    states: [
      state('Default', cloudHtml, { live: true, stage: 'is-block', wide: true }),
      state('Hover tooltip', chartSlot(() => cloudHtml, { pinAt: 0 }), { stage: 'is-block is-tall', wide: true }),
    ],
    roles: ['--foreground', '--chart-no-results', '--chart-no-results-line'],
    dodont: [cloudHtml, 'One colour; only no-result terms stand out.',
      `<div class="fine-dash">${wordCloud(cloud.terms, (t, i) => ({ color: `var(--chart-series-${(i % 3) + 1})` }))}</div>`, 'Colour on every term: it means nothing, and no-result terms are lost.'],
    use: ['Search terms, sized by searches'], avoid: ['Colour for anything but "no results"'] });

  // ======================= Proposals =======================
  const skelCard = `<article class="insight insight-answer" aria-busy="true"><span class="visually-hidden">${PROPOSED.loading}</span><span class="skeleton skeleton-line is-label"></span><div class="insight-hero"><div class="skeleton-answer"><span class="skeleton skeleton-line is-answer"></span><span class="skeleton skeleton-line is-answer-2"></span></div><span class="skeleton skeleton-media"></span></div><span class="skeleton skeleton-line is-change"></span><span class="skeleton skeleton-line is-cta"></span></article>`;
  const skelChart = `<section class="chart-card" aria-busy="true"><span class="visually-hidden">${PROPOSED.loading}</span><div class="chart-card-head"><span class="skeleton skeleton-line" style="width: 12rem; height: var(--h4-size)"></span><span class="skeleton skeleton-line" style="width: 18rem"></span></div><div class="skeleton-chart">${[40, 55, 48, 62, 70, 66, 74, 80, 72, 85, 78, 92].map((h) => `<span class="skeleton" style="height: ${h}%"></span>`).join('')}</div></section>`;
  add({ group: 'Proposals', id: 'p-skeleton', title: 'Loading skeleton', flags: [['proposal', 'Proposal']], intro: 'Not in the prototype (its data is local). For the build: grey shapes in the place of a card and a chart while data loads, so the layout doesn\'t jump. A slow sheen moves across; it stops with reduced motion.',
    col: '17.5rem',
    states: [
      state('Insight card', `<div class="cl-card-w">${skelCard}</div>`, { stage: 'is-page' }),
      state('Chart', skelChart, { stage: 'is-page is-block', wide: true }),
    ],
    anatomy: ['Shapes at the size of the real parts (label, answer, photo, change, text button)', 'Bars for a chart, at fixed heights', '<code>aria-busy="true"</code> and a hidden "Loading" for screen readers'],
    tokens: tokens('--muted', '--card', '--chart-grid', '--radius-sm', '--radius-md'),
    use: ['A first load that takes longer than about 300ms', 'In place, card by card, so what has loaded shows straight away'],
    avoid: ['A full-page spinner', 'Skeletons for less than 300ms: they flash', 'Animating when the reader prefers reduced motion'],
    snippet: skelCard });

  const errBox = (extra = '') => `<div class="load-error${extra}" role="alert"><p class="load-error-title">${PROPOSED.errorTitle}</p><p class="load-error-body">${PROPOSED.errorBody}</p><button class="btn btn-outline btn-sm" type="button">${PROPOSED.errorRetry}</button></div>`;
  add({ group: 'Proposals', id: 'p-error', title: "Couldn't load data", flags: [['proposal', 'Proposal']], intro: 'For the build: when a card, chart or drawer can\'t load, say so in its place and offer to try again. The rest of the page keeps working. Neutral, not red: nothing is wrong with the reader\'s data.',
    col: '17.5rem',
    states: [
      state('In an insight card', `<div class="cl-card-w"><article class="insight insight-answer" aria-label="${esc(md.label)}"><div class="insight-label-row">${labelTip(md.label, md.tooltip)}</div>${errBox()}</article></div>`, { live: true, stage: 'is-page' }),
      state('In the hero chart', `<section class="chart-card"><div class="chart-card-head">${pick(heroCard(pop.hero), '.card-title')}</div>${errBox(' is-page')}</section>`, { stage: 'is-page is-block', wide: true }),
      state('In a drawer', phone((() => { const t = document.createElement('template'); t.innerHTML = drawerContent(resolved, ctx); t.content.querySelector('.drawer-body').innerHTML = errBox(' is-page'); t.content.querySelector('[data-export-csv]').setAttribute('disabled', ''); return drawerLayer(t.innerHTML); })(), { h: '30rem' }), { stage: 'is-flush', note: 'Header and Showing stay; Export CSV is disabled' }),
    ],
    anatomy: ['Title, bold', 'One sentence: what happened and what to do', 'Try again, <code>btn-outline btn-sm</code>', '<code>role="alert"</code> so it\'s announced'],
    tokens: tokens('--muted', '--muted-foreground-text', '--radius-md', '--border'),
    use: ['A request that failed or timed out', 'Keep the card\'s label so the reader knows what is missing'],
    avoid: ['Red or a warning icon: it isn\'t the reader\'s fault', 'Technical detail (status codes)', 'Replacing the whole page when one card failed'],
    snippet: errBox() });

  const noAccess = `<section class="no-access" aria-labelledby="no-access-title"><span class="heading-icon" aria-hidden="true">${icon('favorite')}</span><h1 class="no-access-title" id="no-access-title">${PROPOSED.noAccessTitle}</h1><p class="no-access-body">${PROPOSED.noAccessBody}</p><a class="btn btn-primary" href="#">${PROPOSED.noAccessButton}</a></section>`;
  add({ group: 'Proposals', id: 'p-access', title: 'No permission', flags: [['proposal', 'Proposal']], intro: 'For the build: the dashboards come from the user\'s permissions, so someone without access who follows a link sees this in the main column, with the cookbook nav still there.',
    col: '24.5rem',
    states: [
      state('Desktop', `<div class="cl-desk" style="--cl-desk-h: 26rem"><div class="app"><div class="shell">${sidebar(meta, '')}<main class="main">${noAccess}</main></div></div></div>`, { stage: 'is-flush', wide: true }),
      state('Mobile', phone(`<div class="app">${topbar(meta)}<div class="shell"><main class="main">${noAccess}</main></div></div>`, { auto: true }), { stage: 'is-flush' }),
    ],
    anatomy: ['The dashboard\'s page icon', 'Title, h1 role at the h3 size', 'One or two sentences: who it\'s for and who to ask', 'A way back, <code>btn-primary</code>'],
    tokens: tokens('--brand', '--h3-size', '--muted-foreground-text', '--primary'),
    use: ['A dashboard link opened by someone without access', 'Leadership-only content: hide it (as Needs action is hidden), don\'t show this'],
    avoid: ['Saying why in system terms ("403")', 'Hiding the nav'],
    snippet: noAccess });

  // ======================= Checks =======================
  add({ group: 'Checks', id: 'a11y', title: 'Accessibility check', intro: 'Keyboard focus and WCAG AA contrast for every state on this page. The contrast and focus-ring figures are measured live in your browser from the rendered states above, so they stay current. The findings below were checked on 8 Dec 2026 with a keyboard run-through of the prototype (desktop, mobile and the drawer) and these figures.',
    body: '<div data-audit></div><h4 style="margin: var(--space-6) 0 var(--space-3)">Findings</h4><ol class="cl-findings" data-findings></ol><h4 style="margin: var(--space-6) 0 var(--space-2)">Every text and focus check</h4><div class="cl-audit-wrap" data-audit-table></div>' });

  return S;
}

// ==========================================================================
// 7 · Rendering
// ==========================================================================

const GROUPS = {
  Foundations: 'The tokens everything is built from: <code>styles/tokens.css</code>, from the cookbook\'s design system (<code>docs/design-system.md</code>).',
  Components: 'The parts of the review v1 scope (Recipe popularity and the Most downloaded drawer), plus the cards and tables the other dashboards will use.',
  Charts: 'Each chart type with its colour roles from the spec (§8.1), its hover tooltip, and what to do and not do.',
  Proposals: 'Recommended for the build. <strong>Not in the prototype</strong> and not in the spec: for the build team to decide on.',
  Checks: '',
};

function docs(s) {
  if (!s.anatomy && !s.tokens && !s.use) return '';
  return `<div class="cl-docs">
    <div>${s.anatomy ? `<h4>Anatomy</h4><ol>${s.anatomy.map((a) => `<li>${a}</li>`).join('')}</ol>` : ''}</div>
    <div>${s.tokens ? `<h4>Tokens</h4><ul class="cl-tokens">${s.tokens.map(tokenItem).join('')}</ul>` : ''}</div>
    <div class="cl-use">${s.use ? `<h4>When to use</h4><ul>${s.use.map((a) => `<li>${a}</li>`).join('')}</ul>` : ''}${s.avoid ? `<h4 class="is-not">When not to</h4><ul>${s.avoid.map((a) => `<li>${a}</li>`).join('')}</ul>` : ''}</div>
  </div>`;
}

function roleTable(names) {
  const card = solid('--card');
  return `<table class="cl-table" style="margin-top: var(--space-5)"><thead><tr><th></th><th>Role</th><th>Value</th><th>On <code>--card</code></th><th>What it's for</th></tr></thead><tbody>${names.map((n) => {
    const c = colorOf(n);
    const t = TOKENS.get(n);
    const r = c ? contrast(blend(c, card), card) : null;
    return `<tr><td><span class="cl-swatch" style="background: var(${n})"></span></td><td><code>${n}</code></td><td class="note">${esc(t?.raw ?? '')}${c ? `<br>${hexA(c)}` : ''}</td><td class="num">${r ? `${r.toFixed(1)}:1` : ''}</td><td class="note">${esc(t?.desc ?? '')}</td></tr>`;
  }).join('')}</tbody></table>`;
}

function renderSection(s) {
  const flags = (s.flags ?? []).map(([k, t]) => flag(k, t)).join(' ');
  const states = s.states ? `<div class="cl-states" style="--cl-col: ${s.col ?? '13rem'}">${s.states.map((st) => `
    <figure class="cl-state${st.wide ? ' is-wide' : ''}"${st.span ? ` style="grid-column: span ${st.span}"` : ''}>
      <div class="cl-stage ${st.stage ?? ''}"${st.h ? ` style="height: ${st.h}"` : ''}${st.live ? '' : ' inert'} data-state="${esc(`${s.title} · ${st.label}`)}"${st.audit === false ? ' data-audit="skip"' : ''}>${st.html}</div>
      <figcaption><strong>${st.live ? '<span class="cl-live">Live</span> · ' : ''}${st.label}</strong>${st.note ?? ''}</figcaption>
    </figure>`).join('')}</div>` : '';
  const dodont = s.dodont ? `<div class="cl-dodont" inert>
      <figure class="cl-do"><div class="cl-stage is-block" data-state="${esc(`${s.title} · Do`)}">${s.dodont[0]}</div><figcaption><strong>Do</strong> · ${s.dodont[1]}</figcaption></figure>
      <figure class="cl-dont"><div class="cl-stage is-block" data-audit="skip">${s.dodont[2]}</div><figcaption><strong>Don't</strong> · ${s.dodont[3]}</figcaption></figure>
    </div>` : '';
  const snippet = s.snippet ? `<details class="cl-snippet"><summary>HTML snippet <button class="btn btn-outline btn-sm" type="button" data-copy>Copy</button></summary><pre><code>${esc(tidy(s.snippet))}</code></pre></details>` : '';
  return `
    <section class="cl-section" id="${s.id}" data-group="${s.group}" aria-labelledby="${s.id}-t">
      <div class="cl-section-head"><h3 id="${s.id}-t">${s.title} ${flags}</h3>${s.intro ? `<p>${s.intro}</p>` : ''}</div>
      ${s.callout ? `<p class="cl-callout${s.calloutKind ? ` is-${s.calloutKind}` : ''}">${s.callout}</p>` : ''}
      ${s.body ?? ''}
      ${states}
      ${s.roles ? roleTable(s.roles) : ''}
      ${dodont}
      ${docs(s)}
      ${snippet}
    </section>`;
}

function render(sections) {
  const groups = [...new Set(sections.map((s) => s.group))];
  document.querySelector('[data-index]').insertAdjacentHTML('beforeend', groups.map((g) => `
    <h2>${g}</h2>
    <ul>${sections.filter((s) => s.group === g).map((s) => `<li><a href="#${s.id}">${s.title.replace(/ ·.*/, '')}${(s.flags ?? []).filter(([k]) => k === 'proposal' || k === 'proto').map(([k]) => flag(k, k === 'proto' ? 'Tool' : 'Proposal')).join('')}</a></li>`).join('')}</ul>`).join(''));
  document.querySelector('[data-sections]').innerHTML = groups.map((g) => `
    <header class="cl-group-head" id="g-${g.toLowerCase()}" data-group="${g}"><h2>${g}</h2>${GROUPS[g] ? `<p>${GROUPS[g]}</p>` : ''}</header>
    ${sections.filter((s) => s.group === g).map(renderSection).join('')}`).join('');
}

// ---------- Foundations that need the live page ----------

function colourTable() {
  const card = solid('--card');
  const page = solid('--background');
  const on = (name) => {
    if (name.startsWith('--on-brand') || name === '--brand-foreground' || name === '--drawer-band') return ['--brand', [solid('--brand')]];
    if (name.startsWith('--nav-') || name.startsWith('--dark-')) return ['--dark', [solid('--dark')]];
    if (name.startsWith('--proto-')) return ['--proto-surface', [solid('--proto-surface')]];
    return [null, [card, page]];
  };
  const rows = [];
  let group = null;
  TOKENS.forEach((t) => {
    const c = colorOf(t.name);
    if (!c) return;
    if (t.group !== group) { group = t.group; rows.push(`<tr class="cl-group-row"><th colspan="5">${esc(group)}</th></tr>`); }
    const [surface, bgs] = on(t.name);
    const ratios = bgs.map((b) => contrast(blend(c, b), b));
    const min = Math.min(...ratios);
    const use = min >= 4.5 ? '<span class="cl-pass">Text</span>' : min >= 3 ? '<span class="cl-pass">Large text, marks</span>' : '<span class="cl-na">Fills only</span>';
    rows.push(`<tr><td><span class="cl-swatch" style="background: var(${t.name})"></span></td><td><code>${t.name}</code><br><span class="note">${esc(t.raw)}</span></td><td class="num">${hexA(c)}</td><td class="num">${surface ? `on <code>${surface}</code> ${ratios[0].toFixed(1)}:1` : `card ${ratios[0].toFixed(1)} · page ${ratios[1].toFixed(1)}`}<br>${use}</td><td class="note">${esc(t.desc)}</td></tr>`);
  });
  document.querySelector('[data-colour-table]').innerHTML = `<table class="cl-table"><thead><tr><th></th><th>Token</th><th>Hex</th><th>Contrast</th><th>Notes from tokens.css</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
}

const TYPE_ROWS = [
  ['h1 · page title', '<h1>Recipe popularity</h1>'],
  ['h2 · drawer title', '<h2>Smoky bean chilli · downloads over time</h2>'],
  ['h3 · section title', '<h3>Top 10 recipes in London</h3>'],
  ['h4 · card and chart titles', '<h4>Downloads over time</h4>'],
  ['Card answer', '<p class="insight-answer-name">Smoky bean chilli</p>'],
  ['Card answer, long', '<p class="insight-answer-name is-long">Harissa chicken traybake</p>'],
  ['Big number (other dashboards)', '<span class="insight-number">410</span>'],
  ['Summary number', '<span class="kpi-value">410</span>'],
  ['Action count', '<p class="action-count">8 recipes</p>'],
  ['Change', '<p class="insight-change"><span class="delta is-up">+18%</span></p>'],
  ['Body', '<p>How often this recipe was downloaded, month by month.</p>'],
  ['Label, sub-line, meta', '<p class="kpi-label">Downloads in London</p>'],
  ['Small: tags, table heads, footnotes', '<p class="page-footer" style="padding: 0">Sample data only.</p>'],
];

function typeTable() {
  document.querySelector('[data-type-table]').innerHTML = `<div class="cl-type">${TYPE_ROWS.map(([name, html]) => `<div class="cl-type-row"><div class="cl-type-meta"><b>${name}</b><span data-type-meta></span></div><div>${html}</div></div>`).join('')}</div>`;
  document.querySelectorAll('.cl-type-row').forEach((row) => {
    const el = row.children[1].firstElementChild;
    const target = el.querySelector('.delta') ?? el;
    const cs = getComputedStyle(target);
    const px = parseFloat(cs.fontSize);
    const family = cs.fontFamily.split(',')[0].replace(/"/g, '');
    const track = cs.letterSpacing === 'normal' ? '0' : `${(parseFloat(cs.letterSpacing) / px).toFixed(2)}em`;
    row.querySelector('[data-type-meta]').textContent = `${family} ${cs.fontWeight} · ${px}px (${+(px / 16).toFixed(4)}rem) · line ${(parseFloat(cs.lineHeight) / px || 1.5).toFixed(2)} · tracking ${track}`;
  });
}

function scales() {
  const px = (name) => { const d = document.createElement('div'); d.style.width = `var(${name})`; document.body.append(d); const w = d.getBoundingClientRect().width; d.remove(); return w; };
  const space = [...TOKENS.keys()].filter((n) => /^--space-\d+$/.test(n));
  document.querySelector('[data-scale="space"]').innerHTML = space.map((n) => `<div class="cl-scale-row"><code>${n}</code><span class="num">${px(n)}px</span><span class="cl-bar" style="width: var(${n})"></span></div>`).join('');
  const radii = [['--radius-sm', 'Thumbnails, focus targets'], ['--radius-md', 'Buttons, selects, tooltips'], ['--radius-lg', 'Cards (--card-radius)'], ['--radius-xl', 'Large frames'], ['--radius-full', 'Chips, avatars, icon buttons']];
  document.querySelector('[data-radii]').innerHTML = radii.map(([n, use]) => `<div class="cl-radius"><span class="cl-radius-box" style="border-radius: var(${n})"></span><code>${n}</code><span class="num">${n === '--radius-full' ? 'round' : `${px(n)}px`}</span><span class="note">${use}</span></div>`).join('');
}

function chartRoles() {
  document.querySelector('[data-chart-roles]').innerHTML = roleTable([...TOKENS.keys()].filter((n) => n.startsWith('--chart-') && colorOf(n)));
}

// ---------- After layout: charts, pinned tooltips, scroll positions ----------

function drawCharts() {
  document.querySelectorAll('[data-cl-chart]').forEach((slot) => {
    slot.querySelectorAll(':scope > .tip').forEach((t) => t.remove());
    const w = Math.max(240, Math.round(slot.clientWidth));
    slot.innerHTML = CHARTS[slot.dataset.clChart](w, slot);
    if (slot.dataset.pin) pinTip(slot, Number(slot.dataset.pin));
  });
}

function pinTip(slot, index) {
  const hit = slot.querySelectorAll('.chart-hit, .cloud-term')[index];
  if (!hit) return;
  hit.classList.add('is-hover');
  const prev = hit.previousElementSibling;
  const target = prev?.classList.contains('chart-bar') ? prev : hit;
  const sr = slot.getBoundingClientRect();
  const r = target.getBoundingClientRect();
  const tip = document.createElement('div');
  tip.className = 'tip';
  tip.setAttribute('role', 'tooltip');
  tip.textContent = hit.dataset.tip;
  slot.append(tip);
  const half = tip.offsetWidth / 2;
  const x = Math.min(Math.max(r.left - sr.left + r.width / 2, half), sr.width - half);
  const top = target === hit && hit.matches('.chart-hit') && hit.localName === 'rect' ? r.top - sr.top + 24 : r.top - sr.top;
  tip.style.left = `${x}px`;
  tip.style.top = `${top}px`;
}

function afterLayout() {
  fitAnswers();
  drawCharts();
  // Mobile tables: the drawn scroll bar, and the swiped state
  document.querySelectorAll('.cl-mobile .table-scroll').forEach((sc) => {
    if (sc.closest('[data-swipe]')) sc.scrollLeft = sc.scrollWidth;
    const bar = sc.parentElement.querySelector('.table-scrollbar');
    if (!bar) return;
    bar.hidden = sc.scrollWidth <= sc.clientWidth + 1;
    bar.firstElementChild.style.width = `${(sc.clientWidth / sc.scrollWidth) * 100}%`;
    bar.firstElementChild.style.left = `${(sc.scrollLeft / sc.scrollWidth) * 100}%`;
  });
  // Mobile modal, shrunk: scrolled past the chips
  document.querySelectorAll('.cl-scrolled').forEach((sc) => { sc.scrollTop = 160; });
  // Drawers in frames start at the top
  document.querySelectorAll('.cl-stage .drawer-scroll:not(.cl-scrolled)').forEach((sc) => { sc.scrollTop = 0; });
}

// ==========================================================================
// 8 · Accessibility check, live
// ==========================================================================

function audit() {
  const rows = [];
  const seen = new Set();
  const stages = [...document.querySelectorAll('[data-state]')].filter((s) => !s.closest('[data-audit="skip"]'));
  stages.forEach((stage) => {
    const label = stage.dataset.state;
    // Text contrast
    stage.querySelectorAll('*').forEach((el) => {
      const isSvgText = el.localName === 'text';
      const hasText = isSvgText ? el.textContent.trim() : [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (!hasText || el.closest('.visually-hidden, [aria-hidden="true"]:not(svg)') || !el.getClientRects().length) return;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden') return;
      let alpha = 1;
      for (let n = el; n && n !== stage; n = n.parentElement) alpha *= Number(getComputedStyle(n).opacity);
      const fg0 = parseColor(isSvgText ? cs.fill : cs.color);
      if (!fg0) return;
      const fg = { ...fg0, a: fg0.a * alpha };
      const bgs = backgroundsOf(isSvgText ? el.closest('svg') : el);
      const ratio = Math.min(...bgs.map((b) => contrast(blend(fg, b), b)));
      const px = parseFloat(cs.fontSize);
      const large = px >= 24 || (px >= 18.66 && Number(cs.fontWeight) >= 700);
      const need = large ? 3 : 4.5;
      const disabled = Boolean(el.closest(':disabled, [disabled]'));
      const text = (isSvgText ? el.textContent : [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ')).replace(/\s+/g, ' ').trim().slice(0, 48);
      const key = `${label}|${text}|${hex(blend(fg, bgs[0]))}|${bgs.map(hex).join()}`;
      if (seen.has(key)) return;
      seen.add(key);
      rows.push({ kind: 'Text', label, text, fg: hexA(fg), bg: bgs.map(hex).join(' – '), ratio, need, result: disabled ? 'exempt' : ratio >= need ? 'pass' : 'fail', note: disabled ? 'Disabled: exempt from 1.4.3' : `${px}px${large ? ', large' : ''}` });
    });
    // Focus rings
    stage.querySelectorAll('.is-focus').forEach((el) => {
      const cs = getComputedStyle(el);
      const width = parseFloat(cs.outlineWidth);
      const visible = cs.outlineStyle !== 'none' && width > 0;
      const ring = parseColor(cs.outlineColor);
      const behind = parseFloat(cs.outlineOffset) < 0 ? el : el.parentElement;
      const bgs = backgroundsOf(behind);
      const ratio = visible && ring ? Math.min(...bgs.map((b) => contrast(blend(ring, b), b))) : 0;
      rows.push({ kind: 'Focus ring', label, text: el.textContent.replace(/\s+/g, ' ').trim().slice(0, 48) || el.getAttribute('aria-label') || el.className, fg: ring ? hexA(ring) : '—', bg: bgs.map(hex).join(' – '), ratio, need: 3, result: visible && ratio >= 3 ? 'pass' : 'fail', note: visible ? `${width}px ${cs.outlineStyle}, offset ${cs.outlineOffset}` : 'No outline' });
    });
  });
  const fails = rows.filter((r) => r.result === 'fail');
  const count = (k, res) => rows.filter((r) => r.kind === k && (!res || r.result === res)).length;
  document.querySelector('[data-audit]').innerHTML = `<div class="cl-audit-summary">
    <div><b>${count('Text')}</b>text checks</div><div><b>${count('Text', 'fail')}</b>below AA</div>
    <div><b>${count('Focus ring')}</b>focus rings</div><div><b>${count('Focus ring', 'fail')}</b>below 3:1</div>
    <div><b>${count('Text', 'exempt')}</b>exempt (disabled)</div></div>
    ${fails.length ? `<table class="cl-table"><thead><tr><th>Fails</th><th>State</th><th>Text</th><th>Colours</th><th>Ratio</th><th>Needs</th></tr></thead><tbody>${fails.map(rowHtml).join('')}</tbody></table>` : '<p>No failures.</p>'}`;
  document.querySelector('[data-audit-table]').innerHTML = `<table class="cl-table"><thead><tr><th>Check</th><th>State</th><th>Text</th><th>Colours</th><th>Ratio</th><th>Needs</th></tr></thead><tbody>${rows.map(rowHtml).join('')}</tbody></table>`;
  window.clAudit = rows; // for scripts/screenshots.mjs and checks
}

const rowHtml = (r) => `<tr><td><span class="${r.result === 'pass' ? 'cl-pass' : r.result === 'fail' ? 'cl-fail' : 'cl-na'}">${r.kind}</span></td><td class="note">${esc(r.label)}</td><td>${esc(r.text)}</td><td class="note">${esc(r.fg)} on ${esc(r.bg)}<br>${esc(r.note)}</td><td class="num">${r.ratio ? `${r.ratio.toFixed(2)}:1` : '—'}</td><td class="num">${r.need}:1</td></tr>`;

// Checked by hand on 8 Dec 2026 (keyboard run-through of index.html at 1440
// and 390 px, drawer open, and the live figures above). Update when fixed.
const FINDINGS = [
  '<strong>Fails AA: white text on <code>--primary</code> (4.2:1, needs 4.5:1).</strong> Affects <code>.btn-primary</code> at 14px and <code>.badge-default</code> at 12px. Neither is used in review v1, but the spec gives the empty state a <code>btn-primary</code> Close, and the proposals use it. It\'s the cookbook\'s own value, so it isn\'t changed here. Options for the designer: fill primary buttons with <code>--secondary</code> (white on it is 8.0:1, today\'s hover colour), or raise the label to 18.66px bold.',
  '<strong>Chart tooltips can\'t be reached from the keyboard.</strong> Bars and months show their tooltip on hover only: none of the 12 hit areas on the hero, or the 24 in the drawer, can take focus. Each chart has an <code>aria-label</code> summary (lowest, highest, latest), but a keyboard user can\'t read a single month\'s value, and the context bars (1.3:1) rely on those labels and tooltips (spec §8.1 rule). The spec (§9) asks for tooltips on focus. Suggested for the build: make the chart one tab stop and move between months with the arrow keys, or give each chart a visually hidden table.',
  '<strong>Control borders are below 3:1.</strong> <code>--input</code> and <code>--border</code> (14% of <code>--foreground</code>) are about 1.3:1 on <code>--card</code>, so the outline of a select or an outline button doesn\'t meet WCAG 1.4.11 on its own. Each is still identified by other means (the select by its label and its chevron at 5.3:1, the button by its text), which is how the cookbook\'s design system works today. Flagged, not failed.',
  '<strong>Focus rings: one at the limit.</strong> Every control on the page and in the drawer shows a 2px ring when tabbed to (keyboard run-through, desktop and mobile, nothing skipped, focus trapped in the drawer and returned to the card). <code>--ring</code> (#8e8983) is 3.5:1 on <code>--card</code>, 3.3:1 on the page, 3.1:1 inside a hovered Needs action row and <strong>3.0:1 on a hovered or focused leaderboard row</strong> (<code>--muted</code>): 2.99:1 from the rounded hex values, so treat it as failing. A darker ring there, or the link\'s underline as well as the ring, would clear it. White rings on the nav and the burgundy band are 17–19:1.',
  '<strong>No pressed style, no select hover style.</strong> <code>ui.css</code> has no <code>:active</code> rules, so a pressed button looks like its hover; the select only changes the cursor on hover. Not a WCAG failure; worth deciding in the build.',
  '<strong>Disabled Export CSV</strong> is 50% opacity (about 2:1). Disabled controls are exempt from contrast, but it\'s faint; the empty-state message explains why it\'s off.',
  '<strong>Passes:</strong> every other text check, including the <code>*-text</code> variants on <code>--card</code>, <code>--background</code>, <code>--muted</code> and <code>--accent</code> (4.6–5.3:1), the faded no-result terms (4.6:1), the on-brand text in the drawer header and the Prototype panel.',
];

// ==========================================================================
// 9 · Behaviour
// ==========================================================================

let say;

function wire() {
  document.addEventListener('click', (e) => {
    const t = e.target;
    const copy = t.closest('[data-copy]');
    if (copy) {
      e.preventDefault();
      const code = copy.closest('details').querySelector('code').textContent;
      navigator.clipboard?.writeText(code).then(() => say('Copied'), () => say('Select the snippet and copy it'));
      return;
    }
    if (!t.closest('.cl-stage, .cl-matrix')) return;
    const unit = t.closest('[data-unit-toggle]');
    if (unit) {
      const host = unit.closest('[data-unit]') ?? unit.closest('.insight-change');
      const now = host.dataset.unit ?? (unit.textContent === UI.unitToggle.number ? 'percent' : 'number');
      const next = otherUnit(now);
      host.dataset.unit = next;
      host.querySelectorAll('[data-number]').forEach((el) => { el.textContent = el.dataset[next]; });
      unit.textContent = UI.unitToggle[otherUnit(next)];
      unit.setAttribute('aria-label', UI.showAs[otherUnit(next)]);
      return;
    }
    const group = t.closest('.nav-group-toggle');
    if (group) {
      const open = group.getAttribute('aria-expanded') !== 'true';
      group.setAttribute('aria-expanded', String(open));
      group.parentElement.classList.toggle('is-open', open);
      return;
    }
    if (t.closest('[data-cl-toast]')) { say(UI.notInReview); return; }
    if (t.closest('a')) { e.preventDefault(); say(UI.notInPrototype); return; }
    if (t.closest('[data-drawer]')) { say('In the prototype, this opens the drawer'); return; }
    if (t.closest('.action-row')) { say(UI.rowToast); return; }
    if (t.closest('[data-recipe-row]')) { e.preventDefault(); say('In the prototype, this loads the recipe into the drawer'); }
  });

  // The index follows the reader
  const links = new Map([...document.querySelectorAll('.cl-index a')].map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.removeAttribute('aria-current'));
      links.get(en.target.id)?.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '0px 0px -75% 0px' });
  document.querySelectorAll('.cl-section').forEach((s) => io.observe(s));

  let raf;
  let lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(afterLayout);
  });
}

// The real Prototype panel, mounted once, then shown closed and open as inert copies
function prototypePanel(meta) {
  const panel = initPrototypePanel({ copy: meta.prototypePanel, views: meta.views, showFilters: false });
  const root = document.querySelector('body > [data-prototype-panel]');
  const closed = root.cloneNode(true);
  document.querySelector('[data-proto-closed]').replaceWith(closed);
  const open = root.cloneNode(true);
  open.querySelector('.proto-panel').hidden = false;
  open.classList.add('is-open');
  open.querySelector('.proto-pill').setAttribute('aria-expanded', 'true');
  open.querySelectorAll('[id]').forEach((el) => { el.id = `${el.id}-open`; });
  open.querySelectorAll('[aria-labelledby], [aria-controls]').forEach((el) => {
    ['aria-labelledby', 'aria-controls'].forEach((a) => { if (el.hasAttribute(a)) el.setAttribute(a, `${el.getAttribute(a)}-open`); });
  });
  document.querySelector('[data-proto-open]').replaceWith(open);
  const snippet = document.querySelector('#c-proto pre code');
  snippet.textContent = tidy(open.outerHTML);
  root.remove();
  panel.close();
}

// ==========================================================================
// 10 · Start
// ==========================================================================

async function start() {
  await prepareStyles();
  ICON_NAMES = [...new Set(['keyboard_arrow_down', 'chevron_right', 'chevron_left', 'arrow_back', 'close', 'bolt', 'favorite', 'menu_book', 'search', 'home',
    'flatware', 'person', 'spa', 'info', 'menu', 'download', 'query_stats', 'donut_large', 'nutrition', 'eco', 'campaign', 'trending_up',
    'trending_down', 'local_fire_department', ...ICONS.map(([n]) => n)])];
  const [data] = await Promise.all([
    fetch('data/dashboard.json').then((r) => r.json()),
    loadIcons(ICON_NAMES),
    loadIcons(['baxterstorey-logo'], 'assets/'),
    readTokens(),
  ]);
  ICON_NAMES.push('baxterstorey-logo');
  setUI(data.meta.ui);
  say = makeToast();
  render(buildSections(data));
  colourTable();
  scales();
  chartRoles();
  prototypePanel(data.meta);
  await document.fonts.ready;
  typeTable();
  afterLayout();
  wireTooltips();
  wire();
  audit();
  document.querySelector('[data-findings]').innerHTML = FINDINGS.map((f) => `<li>${f}</li>`).join('');
  document.body.dataset.ready = 'true';
  if (window.location.hash) document.querySelector(window.location.hash)?.scrollIntoView();
}

start();
