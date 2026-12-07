// Dashboard components (Editorial direction), rendered as HTML strings from
// data/dashboard.json. Shared by style.html now and the dashboards next.

import { icon } from '../icons.js';
import { barsLine } from '../charts/bars-line.js';

// Interface labels. These move into data/dashboard.json when the screens are built.
export const UI = {
  needsAction: 'Needs action',
  showing: 'Showing',
  showAs: { number: 'Show as #', percent: 'Show as %' },
  unitSymbol: { number: '#', percent: '%' },
  aboutPrefix: 'About',
  close: 'Close',
  region: 'Region',
  date: 'Date',
  view: 'View',
};

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const tone = (s) => (/^\+/.test(s) ? 'is-up' : /^[−-]/.test(s) ? 'is-down' : '');
export const otherUnit = (u) => (u === 'number' ? 'percent' : 'number');

export function sidebar(meta, activeRoute, { groupOpen = true } = {}) {
  const items = meta.nav.map((item) => {
    if (item.divider) return '<li class="nav-divider" role="separator"></li>';
    if (item.group) {
      const kids = item.children.map((c) => {
        const active = c.route === activeRoute;
        return `<li><a class="nav-link nav-child${active ? ' is-active' : ''}" href="#/${c.route}"${active ? ' aria-current="page"' : ''}>${esc(c.label)}</a></li>`;
      }).join('');
      return `
        <li class="nav-group${groupOpen ? ' is-open' : ''}">
          <button class="nav-link nav-group-toggle" type="button" aria-expanded="${groupOpen}">${esc(item.label)} ${icon('keyboard_arrow_down')}</button>
          <ul class="nav-sub">${kids}</ul>
        </li>`;
    }
    return `<li><a class="nav-link" href="${item.href}" data-not-built>${esc(item.label)}</a></li>`;
  }).join('');
  return `
    <nav class="sidebar" aria-label="Main">
      <p class="sidebar-product">${esc(meta.product)}</p>
      <ul class="nav-list">${items}</ul>
    </nav>`;
}

const PAGE_ICON = { 'recipe-loading': 'menu_book', 'search-findings': 'search', 'recipe-popularity': 'favorite' };

function filterSelect(label, options, value) {
  return `
    <label class="filter">
      <span class="filter-label">${esc(label)}</span>
      <span class="filter-control">
        <select class="select">${options.map((o) => `<option${o === value ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>
        ${icon('keyboard_arrow_down')}
      </span>
    </label>`;
}

export function pageHeader(meta, route, dash, view = 'Operational') {
  const filters = [
    dash.filters.region ? filterSelect(UI.region, meta.regions, dash.filters.region) : '',
    filterSelect(UI.date, meta.dateRanges, dash.filters.date),
  ].join('');
  const views = meta.views.map((v) => `<button type="button" aria-pressed="${v === view}">${esc(v)}</button>`).join('');
  return `
    <header class="page-header">
      <div class="page-head">
        <span class="heading-icon" aria-hidden="true">${icon(PAGE_ICON[route])}</span>
        <h1>${esc(dash.title)}</h1>
        <p class="page-subline">${esc(dash.subline)}</p>
      </div>
      <div class="page-controls">
        <div class="view-switch" role="group" aria-label="${UI.view}">${views}</div>
        ${filters}
      </div>
    </header>`;
}

export function infoButton(label, tip) {
  return `<button class="info-btn" type="button" data-tip="${esc(tip)}" aria-label="${UI.aboutPrefix} ${esc(label)}">${icon('info')}</button>`;
}

export function labelTip(label, tip, extra = '') {
  return `<button class="label-tip${extra}" type="button" data-tip="${esc(tip)}">${esc(label)}</button>`;
}

export function unitButton(unit, extra = '') {
  return `<button class="unit-btn${extra}" type="button" data-unit-toggle data-tip="${UI.showAs[otherUnit(unit)]}" aria-label="${UI.showAs[otherUnit(unit)]}">${UI.unitSymbol[unit]}</button>`;
}

export function insightCard(card) {
  const u = card.defaultUnit;
  const thumb = card.image ? `<span class="thumb${card.image === 'avatar' ? ' thumb-avatar' : ''}" aria-hidden="true"></span>` : '';
  return `
    <article class="insight" data-unit="${u}" aria-label="${esc(card.label)}">
      <div class="insight-head">${labelTip(card.label, card.tooltip)}</div>
      <div class="insight-subject"><span>${esc(card.subject)}</span>${thumb}</div>
      <div class="insight-value">
        <span class="insight-number" data-number="${esc(card.value.number)}" data-percent="${esc(card.value.percent)}">${esc(card.value[u])}</span>
        ${unitButton(u)}
      </div>
      <p class="insight-meta"><span data-number="${esc(card.meta.number)}" data-percent="${esc(card.meta.percent)}">${esc(card.meta[u])}</span>${card.delta ? ` <span class="delta ${tone(card.delta)}">${esc(card.delta)}</span>` : ''}</p>
      ${card.tag ? `<div><span class="badge badge-warning">${esc(card.tag)}</span></div>` : ''}
      <div class="insight-spacer"></div>
      <button class="btn btn-link insight-cta" type="button" data-drawer="${esc(card.drawer)}">${esc(card.cta)} ${icon('chevron_right')}</button>
    </article>`;
}

export function actionRow(row, rowAction, extra = '') {
  return `
    <button class="action-row${extra}" type="button">
      <span class="row-name">${esc(row.name)}</span>
      <span class="row-detail">${esc(row.detail)}</span>
      <span class="row-action">${esc(rowAction)}</span>
      <span class="row-chevron">${icon('chevron_right')}</span>
    </button>`;
}

export function actionCard(action) {
  return `
    <section class="action-card" aria-label="${esc(action.label)}">
      <div class="action-head">
        <span class="action-label">${esc(action.label)}</span>
        <a class="action-viewall" href="#" data-not-built>${esc(action.viewAll)} ${icon('chevron_right')}</a>
      </div>
      <p class="action-count">${esc(action.count)}</p>
      <ul class="action-rows">${action.rows.map((r) => `<li>${actionRow(r, action.rowAction)}</li>`).join('')}</ul>
    </section>`;
}

export function needsAction(actions) {
  return `
    <section class="needs-action">
      <h3 class="needs-action-title">${icon('assignment_late')} ${UI.needsAction}</h3>
      <div class="action-grid">${actions.map(actionCard).join('')}</div>
    </section>`;
}

function legend(items) {
  return `<ul class="legend">${items.map(([name, kind]) => `<li><span class="key key-${kind}"></span>${esc(name)}</li>`).join('')}</ul>`;
}

export function heroCard(hero) {
  const c = hero.chart;
  const items = [[c.bars.name, 'neutral']];
  if (c.bars.highlightLast) items.push([`${c.x[c.x.length - 1]} (latest)`, 'accent']);
  if (c.line) items.push([c.line.name, c.line.dashed ? 'dashed' : 'line']);
  return `
    <section class="chart-card">
      <div class="chart-card-head">
        <h3 class="card-title">${esc(hero.title)}${infoButton(hero.title, hero.tooltip)}</h3>
        ${legend(items)}
      </div>
      ${barsLine(c)}
    </section>`;
}

export function drawerHeader(drawer) {
  const tags = drawer.showing.map((s) => `<span class="badge badge-on-brand">${esc(s)}</span>`).join('');
  const kpis = drawer.kpis.map((k) => `
    <div class="kpi">
      <span class="kpi-label">${esc(k.label)}</span>
      <span class="kpi-value">${esc(k.value)}</span>
      ${k.note ? `<span class="kpi-note ${tone(k.note)}">${esc(k.note)}</span>` : ''}
    </div>`).join('');
  return `
    <aside class="drawer" role="dialog" aria-label="${esc(drawer.title)}">
      <header class="drawer-head">
        <div class="drawer-titles">
          <h2 class="drawer-title">${esc(drawer.title)}</h2>
          <p class="drawer-subline">${esc(drawer.subline)}</p>
        </div>
        <button class="btn btn-ghost btn-icon drawer-close" type="button" aria-label="${UI.close}">${icon('close')}</button>
        <div class="showing"><span class="showing-label">${UI.showing}</span>${tags}</div>
      </header>
      ${drawer.banner ? `<p class="drawer-banner">${icon('info')}<span>${esc(drawer.banner)}</span></p>` : ''}
      <div class="drawer-body"><div class="kpis">${kpis}</div></div>
    </aside>`;
}
