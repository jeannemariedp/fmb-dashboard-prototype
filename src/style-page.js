// style.html · the Editorial direction, one numbered section per part of the
// look & feel, all rendered from data/dashboard.json.

import { loadIcons, icon } from './icons.js';
import { initPrototypePanel } from './prototype-panel.js';
import {
  UI, esc, otherUnit, sidebar, pageHeader, labelTip, unitButton,
  insightCard, actionRow, needsAction, heroCard, drawerHeader,
} from './render/components.js';

// ---------- Section content ----------

function overview(data) {
  const route = 'recipe-popularity';
  const pop = data.dashboards[route];
  return `
    <div class="frame frame-shell">
      <div class="shell">
        ${sidebar(data.meta, route)}
        <div class="main">
          ${pageHeader(data.meta, route, pop)}
          ${heroCard(pop.hero)}
          <div class="insight-row">${pop.insights.map(insightCard).join('')}</div>
          ${needsAction(pop.actions)}
        </div>
      </div>
    </div>`;
}

const COLOUR_PAIRS = [
  ['--muted-foreground', '--muted-foreground-text', 'Labels, meta lines, sub-lines, legend, chart labels'],
  ['--primary', '--primary-text', 'CTA text, “View all”, row actions, chart callout'],
  ['--status-success', '--status-success-text', '+ deltas and notes'],
  ['--status-warning', '--status-warning-text', 'Warning text (no-result terms, table “Fail”)'],
];

function colours() {
  const rows = COLOUR_PAIRS.map(([base, text, use]) => `
    <tr>
      <td><span class="swatch" style="background: var(${base})"></span><code>${base}</code><span class="hex" data-hex="${base}"></span></td>
      <td class="ratio" data-fg="${base}"></td>
      <td><span class="swatch" style="background: var(${text})"></span><code>${text}</code><span class="hex" data-hex="${text}"></span></td>
      <td class="ratio" data-fg="${text}"></td>
      <td>
        <span class="sample" style="color: var(${base})">Sample 14px</span>
        <span class="sample" style="color: var(${text})">Sample 14px</span>
      </td>
      <td class="use">${use}</td>
    </tr>`).join('');
  return `
    <div class="frame frame-pad">
      <table class="tokens-table">
        <thead><tr><th>Cookbook value</th><th>On card · on page</th><th>Text variant</th><th>On card · on page</th><th>Side by side</th><th>Where the text variant is used</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function type() {
  return `
    <div class="frame frame-pad type-specimen">
      <div><span class="spec-tag">h1 · Lora 700 · 2.25rem</span><h1>Recipe popularity</h1></div>
      <div><span class="spec-tag">h2 · Lora 600 · 1.875rem · drawer title</span><h2>Smoky bean chilli · downloads over time</h2></div>
      <div><span class="spec-tag">h3 · Lato 600 · 1.5rem</span><h3>Downloads over time</h3></div>
      <div><span class="spec-tag">h4 · Lato 600 · 1.25rem · card, chart and section titles</span><h4>Needs action</h4></div>
      <div><span class="spec-tag">Big number · Lora 700 · 2.75rem</span><span class="insight-number">410 · 18% · 13 of 50</span></div>
      <div><span class="spec-tag">Subject · Lora 600 · 1.125rem</span><span class="insight-subject">Harissa chicken traybake</span></div>
      <div><span class="spec-tag">Body · Lato 400 · 1rem</span><p>How often this recipe was downloaded, month by month.</p></div>
      <div><span class="spec-tag">Label and meta · Lato 400 · 0.875rem · --muted-foreground-text</span><p class="insight-meta">downloads <span class="delta is-up">+18%</span> · <span class="delta is-down">−3 pts</span></p></div>
    </div>`;
}

function sidebars(data) {
  return `
    <div class="frame-row">
      <div class="frame frame-nav">${sidebar(data.meta, 'recipe-popularity')}</div>
      <div class="frame frame-nav">${sidebar(data.meta, 'recipe-popularity', { groupsOpen: false })}</div>
      <div class="frame-notes">
        <p><strong>Left:</strong> all groups open (the default), Recipe popularity current.</p>
        <p><strong>Right:</strong> groups collapsed. Both are live: click a group to toggle it. Items outside the Dashboard group show the “Not in this prototype” toast.</p>
      </div>
    </div>`;
}

function headers(data) {
  return ['recipe-loading', 'search-findings'].map((route) => `
    <div class="frame frame-pad">${pageHeader(data.meta, route, data.dashboards[route])}</div>`).join('');
}

function hero(data) {
  return `<div class="frame frame-pad">${heroCard(data.dashboards['recipe-popularity'].hero)}</div>`;
}

function insights(data) {
  return `
    <p class="frame-caption">Recipe popularity · 4 cards: recipe images and an expert avatar in the top-right slot</p>
    <div class="frame frame-pad"><div class="insight-row">${data.dashboards['recipe-popularity'].insights.map(insightCard).join('')}</div></div>
    <p class="frame-caption">Search findings · 3 cards: no image, so the fallback icon in a pale burgundy circle</p>
    <div class="frame frame-pad"><div class="insight-row">${data.dashboards['search-findings'].insights.map(insightCard).join('')}</div></div>
    <p class="frame-caption">Recipe loading · 5 cards, the tightest row at 1240 px</p>
    <div class="frame frame-pad"><div class="insight-row">${data.dashboards['recipe-loading'].insights.map(insightCard).join('')}</div></div>`;
}

function actions(data) {
  return `<div class="frame frame-pad">${needsAction(data.dashboards['recipe-loading'].actions)}</div>`;
}

function drawers(data) {
  return `
    <p class="frame-caption">Most downloaded</p>
    <div class="frame frame-drawer">${drawerHeader(data.drawers['most-downloaded'])}</div>
    <p class="frame-caption">Most added to menus · with the “Tracking to build” banner</p>
    <div class="frame frame-drawer">${drawerHeader(data.drawers['most-added-to-menus'])}</div>`;
}

function states(data) {
  const card = data.dashboards['recipe-popularity'].insights[0];
  const action = data.dashboards['recipe-loading'].actions[0];
  const u = card.defaultUnit;
  return `
    <div class="states">
      <div class="state">
        <span class="state-caption"># / % button, hover or focus</span>
        <div class="state-demo">
          <span class="insight-number">${esc(card.value[u])}</span>
          <span class="pinned-wrap">${unitButton(u, ' is-hover')}<span class="tip is-pinned" role="tooltip">${UI.showAs[otherUnit(u)]}</span></span>
        </div>
      </div>
      <div class="state">
        <span class="state-caption">Card label, hover or focus: underline and tooltip</span>
        <div class="state-demo">
          <span class="pinned-wrap">${labelTip(card.label, card.tooltip, ' is-active')}<span class="tip is-pinned is-wide is-left" role="tooltip">${esc(card.tooltip)}</span></span>
        </div>
      </div>
      <div class="state">
        <span class="state-caption">Chart tooltip (hover a bar above)</span>
        <div class="state-demo"><span class="tip">Dec · 2,800 downloads · same period last year 2,300</span></div>
      </div>
      <div class="state state-flush">
        <span class="state-caption">Action row, hover or focus</span>
        <div class="state-demo state-row">${actionRow(action.rows[0], action.rowAction, ' is-hover')}</div>
      </div>
      <div class="state">
        <span class="state-caption">Card text button, hover</span>
        <div class="state-demo"><span class="btn btn-link is-hover">${esc(card.cta)} ${icon('chevron_right')}</span></div>
      </div>
      <div class="state">
        <span class="state-caption">Card text button, keyboard focus (--ring)</span>
        <div class="state-demo"><span class="btn btn-link is-focus">${esc(card.cta)} ${icon('chevron_right')}</span></div>
      </div>
    </div>`;
}

const SECTIONS = { overview, colours, type, sidebars, headers, hero, insights, actions, drawers, states };

// ---------- Live contrast figures ----------

function hexOf(cssVar) {
  const probe = document.createElement('span');
  probe.style.color = `var(${cssVar})`;
  document.body.append(probe);
  const [r, g, b] = getComputedStyle(probe).color.match(/\d+(\.\d+)?/g).map(Number);
  probe.remove();
  return [r, g, b];
}
const lum = (c) => {
  const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const toHex = (c) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;

function fillContrast() {
  const card = hexOf('--card');
  const page = hexOf('--background');
  document.querySelectorAll('[data-hex]').forEach((el) => { el.textContent = toHex(hexOf(el.dataset.hex)); });
  document.querySelectorAll('.ratio[data-fg]').forEach((el) => {
    const fg = hexOf(el.dataset.fg);
    const out = [ratio(fg, card), ratio(fg, page)];
    const pass = Math.min(...out) >= 4.5;
    el.innerHTML = `<span class="badge ${pass ? 'badge-pass' : 'badge-fail'}">${pass ? 'AA' : 'Below AA'}</span> ${out.map((r) => `${r.toFixed(2)}:1`).join(' · ')}`;
  });
}

// ---------- Behaviour ----------

function wireTooltips() {
  const tip = document.createElement('div');
  tip.className = 'tip is-floating';
  tip.setAttribute('role', 'tooltip');
  tip.id = 'floating-tip';
  tip.hidden = true;
  document.body.append(tip);
  let current = null;
  const show = (el) => {
    current = el;
    tip.textContent = el.dataset.tip;
    tip.hidden = false;
    el.setAttribute('aria-describedby', tip.id);
    const r = el.getBoundingClientRect();
    const tr = tip.getBoundingClientRect();
    let left = r.left + r.width / 2 - tr.width / 2 + window.scrollX;
    left = Math.max(8, Math.min(left, document.documentElement.clientWidth - tr.width - 8));
    tip.style.left = `${left}px`;
    tip.style.top = `${r.top + window.scrollY - tr.height - 8}px`;
  };
  const hide = () => { current?.removeAttribute('aria-describedby'); current = null; tip.hidden = true; };
  document.addEventListener('mouseover', (e) => { const el = e.target.closest('[data-tip]'); if (el) show(el); });
  document.addEventListener('mouseout', (e) => { if (e.target.closest('[data-tip]')) hide(); });
  document.addEventListener('focusin', (e) => { const el = e.target.closest('[data-tip]'); if (el) show(el); });
  document.addEventListener('focusout', hide);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
}

function wireInteractions() {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.append(toast);
  let timer;
  const say = (msg) => {
    toast.textContent = msg;
    toast.classList.add('is-shown');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('is-shown'), 1800);
  };

  document.addEventListener('click', (e) => {
    const unit = e.target.closest('[data-unit-toggle]');
    if (unit) {
      if (unit.closest('.states')) return;
      const card = unit.closest('.insight');
      const next = otherUnit(card.dataset.unit);
      card.dataset.unit = next;
      card.querySelectorAll('[data-number]').forEach((el) => { el.textContent = el.dataset[next]; });
      unit.textContent = UI.unitSymbol[next];
      unit.dataset.tip = UI.showAs[otherUnit(next)];
      unit.setAttribute('aria-label', unit.dataset.tip);
      document.getElementById('floating-tip').textContent = unit.dataset.tip;
      return;
    }
    const group = e.target.closest('.nav-group-toggle');
    if (group) {
      const open = group.getAttribute('aria-expanded') !== 'true';
      group.setAttribute('aria-expanded', String(open));
      group.parentElement.classList.toggle('is-open', open);
      return;
    }
    if (e.target.closest('.label-tip, .states, select')) return;
    const link = e.target.closest('a[href^="#"]');
    if (link) { e.preventDefault(); if (link.matches('[data-not-built]')) say('Not in this prototype'); return; }
    if (e.target.closest('[data-drawer]')) say('Opens the insight drawer (step 2)');
    else if (e.target.closest('.action-row')) say('Would open the recipe editor');
  });
}

// The panel's filter actions apply to the dashboard in section 0.
function wirePrototypePanel(meta, scope) {
  const setFilter = (select, value) => {
    if ([...select.options].some((o) => o.value === value)) select.value = value;
  };
  initPrototypePanel({
    copy: meta.prototypePanel,
    views: meta.views,
    getScope: () => scope,
    onEmptyState: (filters) => {
      document.querySelectorAll('#s0 select[data-filter]').forEach((s) => setFilter(s, filters[s.dataset.filter]));
    },
    onReset: () => {
      document.querySelectorAll('#s0 select[data-filter]').forEach((s) => setFilter(s, s.dataset.default));
    },
  });
}

// ---------- Start ----------

async function start() {
  const [data] = await Promise.all([
    fetch('data/dashboard.json').then((r) => r.json()),
    loadIcons(['keyboard_arrow_down', 'chevron_right', 'close', 'assignment_late', 'favorite', 'menu_book', 'search', 'home', 'flatware', 'person', 'spa', 'info',
      'donut_large', 'nutrition', 'eco', 'campaign', 'trending_up', 'trending_down', 'local_fire_department', 'query_stats']),
    loadIcons(['baxterstorey-logo'], 'assets/'),
  ]);
  document.querySelectorAll('[data-section]').forEach((slot) => {
    slot.innerHTML = SECTIONS[slot.dataset.section](data);
  });
  fillContrast();
  wireTooltips();
  wireInteractions();
  wirePrototypePanel(data.meta, data.dashboards['recipe-popularity'].title);
}

start();
