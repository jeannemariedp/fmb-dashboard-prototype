// Dashboard components (Editorial direction), rendered as HTML strings from
// data/dashboard.json. Shared by style.html now and the dashboards next.

import { icon } from '../icons.js';
import { barsLine } from '../charts/bars-line.js';

// Interface labels, from meta.ui in data/dashboard.json. Call setUI() once
// the data has loaded, before rendering.
export let UI = {};
export function setUI(ui) { UI = ui; }

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const tone = (s) => (/^\+/.test(s) ? 'is-up' : /^[−-]/.test(s) ? 'is-down' : '');
export const otherUnit = (u) => (u === 'number' ? 'percent' : 'number');

// Matches the cookbook's side nav: logo, icon + label items, collapsible
// groups. The structure comes from meta.nav (the cookbook's existing menu,
// with the Dashboard group added).
export function navItem(item, activeRoute) {
  const active = item.route && item.route === activeRoute;
  const href = item.route ? `#/${item.route}` : item.href;
  return `<li><a class="nav-link${active ? ' is-active' : ''}" href="${href}"${active ? ' aria-current="page"' : ''}${item.route ? '' : ' data-not-built'}>${icon(item.icon)}<span>${esc(item.label)}</span></a></li>`;
}

export function sidebar(meta, activeRoute, { groupsOpen = true, id = '' } = {}) {
  const items = meta.nav.map((item) => {
    if (item.divider) return '<li class="nav-divider" role="separator"></li>';
    if (item.group) {
      return `
        <li class="nav-group${groupsOpen ? ' is-open' : ''}">
          <button class="nav-link nav-group-toggle" type="button" aria-expanded="${groupsOpen}"><span>${esc(item.label)}</span>${icon('keyboard_arrow_down')}</button>
          <ul class="nav-sub">${item.children.map((c) => navItem(c, activeRoute)).join('')}</ul>
        </li>`;
    }
    return navItem(item, activeRoute);
  }).join('');
  return `
    <nav class="sidebar"${id ? ` id="${id}"` : ''} aria-label="Main">
      <button class="btn btn-icon sidebar-close" type="button" aria-label="${esc(UI.closeMenu)}">${icon('close')}</button>
      <a class="sidebar-logo" href="#" data-not-built>${icon('baxterstorey-logo')}<span class="visually-hidden">${esc(meta.logoAlt)} · ${esc(meta.product)}</span></a>
      <ul class="nav-list">${items}</ul>
    </nav>`;
}

// Tablet and mobile top bar: ☰ and the product name (spec §3.3). Hidden on desktop.
export function topbar(meta) {
  return `
    <header class="topbar">
      <button class="btn btn-icon topbar-menu" type="button" aria-label="${esc(UI.openMenu)}" aria-expanded="false" aria-controls="sidebar">${icon('menu')}</button>
      <span class="topbar-title">${esc(meta.product)}</span>
    </header>`;
}

const PAGE_ICON = { 'recipe-loading': 'menu_book', 'search-findings': 'search', 'recipe-popularity': 'favorite' };

function filterSelect(key, label, options, value) {
  return `
    <label class="filter">
      <span class="filter-label">${esc(label)}</span>
      <span class="filter-control">
        <select class="select" data-filter="${key}" data-default="${esc(value)}">${options.map((o) => `<option${o === value ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>
        ${icon('keyboard_arrow_down')}
      </span>
    </label>`;
}

// No view switch here: in the product the view comes from permissions;
// the prototype sets it from the Prototype panel (spec §5.1, §5.6).
export function pageHeader(meta, route, dash) {
  const filters = [
    dash.filters.region ? filterSelect('region', UI.region, meta.regions, dash.filters.region) : '',
    filterSelect('date', UI.date, meta.dateRanges, dash.filters.date),
  ].join('');
  return `
    <header class="page-header">
      <div class="page-head">
        <span class="heading-icon" aria-hidden="true">${icon(PAGE_ICON[route])}</span>
        <h1>${esc(dash.title)}</h1>
        <p class="page-subline">${esc(dash.subline)}</p>
      </div>
      <div class="page-controls">
        ${filters}
      </div>
    </header>`;
}

export function labelTip(label, tip, extra = '') {
  return `<button class="label-tip${extra}" type="button" data-tip="${esc(tip)}">${esc(label)}</button>`;
}

export function unitButton(unit, extra = '') {
  // Like a password field's Show / Hide: a quiet text toggle that names the
  // other unit, so it needs no tooltip.
  const next = otherUnit(unit);
  return `<button class="unit-btn${extra}" type="button" data-unit-toggle aria-label="${UI.showAs[next]}">${UI.unitToggle[next]}</button>`;
}

// Top-right slot (spec §5.3): the recipe image or expert avatar where the
// card has one, otherwise its icon in a pale circle.
const FALLBACK_CARD_ICON = 'query_stats';

// A recipe photo where there is one (assets/recipes/), else the placeholder.
// Decorative: the recipe's name is always next to it.
export function recipeMedia(photo, extra = '') {
  return photo
    ? `<img class="media media-recipe${extra}" src="${esc(photo)}" alt="" loading="lazy" decoding="async">`
    : `<span class="media media-recipe${extra}" aria-hidden="true"></span>`;
}

export function cardMedia(card) {
  if (card.image === 'recipe') return recipeMedia(card.photo);
  if (card.image === 'avatar') {
    return card.photo
      ? `<img class="media media-avatar" src="${esc(card.photo)}" alt="" loading="lazy" decoding="async">`
      : '<span class="media media-avatar" aria-hidden="true"></span>';
  }
  return `<span class="media media-icon" aria-hidden="true">${icon(card.icon) || icon(FALLBACK_CARD_ICON)}</span>`;
}

// Keeps the chevron with the last word, so it never wraps onto a line alone
function ctaLabel(text) {
  const i = text.lastIndexOf(' ');
  const head = i < 0 ? '' : `${esc(text.slice(0, i))} `;
  return `${head}<span class="nowrap">${esc(text.slice(i + 1))}${icon('chevron_right')}</span>`;
}

// Reads "what is this > answer > change" (spec §5.3): the label (which carries
// the tooltip, with a dotted underline),
// the answer as the hero with its image beside it, then the change only,
// with the # / % toggle at the end of that line.
// Long answers (spec §5.3) are fitted to the card's width by fitAnswers():
// the name is rendered in full here, read out in full, and the visible copy
// is sized and cut after layout.
function answerName(name) {
  return `<p class="insight-answer-name" data-full="${esc(name)}"><span class="answer-text" aria-hidden="true">${esc(name)}</span><span class="visually-hidden">${esc(name)}</span></p>`;
}

const linesOf = (el) => Math.round(el.scrollHeight / parseFloat(getComputedStyle(el).lineHeight));

/**
 * Fits every answer under root to its card's width: the large size if it fits
 * in largeMaxLines, otherwise the long size; past maxLines it's cut at the last
 * whole word that fits (no trailing punctuation or "&") and ends with "…".
 * Call after render, once fonts have loaded, and when the layout width changes.
 */
export function fitAnswers(root = document) {
  const { largeMaxLines, maxLines } = UI.cardAnswer;
  root.querySelectorAll('.insight-answer-name[data-full]').forEach((el) => {
    if (!el.offsetParent) return; // not laid out (hidden)
    const text = el.querySelector('.answer-text');
    const full = el.dataset.full;
    el.classList.add('is-measuring');
    el.classList.remove('is-long');
    text.textContent = full;
    if (linesOf(el) > largeMaxLines) el.classList.add('is-long');
    if (linesOf(el) > maxLines) {
      const words = full.split(' ');
      for (let n = words.length - 1; n > 0; n--) {
        text.textContent = words.slice(0, n).join(' ').replace(/[\s,;:&·–—-]+$/, '') + UI.ellipsis;
        if (linesOf(el) <= maxLines) break;
      }
    }
    el.classList.remove('is-measuring');
  });
}

function answerCard(card) {
  const u = card.defaultUnit;
  return `
    <article class="insight insight-answer" data-unit="${u}" aria-label="${esc(card.label)}">
      <div class="insight-label-row">${labelTip(card.label, card.tooltip)}</div>
      <div class="insight-hero">
        ${answerName(card.subject)}
        ${cardMedia(card)}
      </div>
      <p class="insight-change">
        <span class="delta ${tone(card.change[u])}" data-number="${esc(card.change.number)}" data-percent="${esc(card.change.percent)}">${esc(card.change[u])}</span>
        ${unitButton(u)}
      </p>
      ${card.tag ? `<div><span class="badge badge-pink">${esc(card.tag)}</span></div>` : ''}
      <button class="btn btn-link insight-cta" type="button" data-drawer="${esc(card.drawer)}">${ctaLabel(card.cta)}</button>
    </article>`;
}

export function insightCard(card) {
  if (card.change) return answerCard(card);
  const u = card.defaultUnit;
  return `
    <article class="insight" data-unit="${u}" aria-label="${esc(card.label)}">
      <div class="insight-top">
        <div class="insight-titles">
          ${labelTip(card.label, card.tooltip)}
          <p class="insight-subject">${esc(card.subject)}</p>
        </div>
        ${cardMedia(card)}
      </div>
      <div class="insight-figure">
        <div class="insight-value">
          <span class="insight-number" data-number="${esc(card.value.number)}" data-percent="${esc(card.value.percent)}">${esc(card.value[u])}</span>
          ${unitButton(u)}
        </div>
        <p class="insight-meta"><span data-number="${esc(card.meta.number)}" data-percent="${esc(card.meta.percent)}">${esc(card.meta[u])}</span>${card.delta ? ` <span class="delta ${tone(card.delta)}">${esc(card.delta)}</span>` : ''}</p>
      </div>
      ${card.tag ? `<div><span class="badge badge-pink">${esc(card.tag)}</span></div>` : ''}
      <div class="insight-spacer"></div>
      <button class="btn btn-link insight-cta" type="button" data-drawer="${esc(card.drawer)}">${ctaLabel(card.cta)}</button>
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
    <section class="needs-action" data-operational-only>
      <h3 class="needs-action-title">${icon('bolt')} ${UI.needsAction}</h3>
      <div class="action-grid">${actions.map(actionCard).join('')}</div>
    </section>`;
}

export function legend(items) {
  return `<ul class="legend">${items.map(([name, kind]) => `<li><span class="key key-${kind}"></span>${esc(name)}</li>`).join('')}</ul>`;
}

export function heroCard(hero) {
  const c = hero.chart;
  const items = [[c.bars.name, 'context']];
  if (c.bars.highlightLast) items.push([`${c.x[c.x.length - 1]} (${UI.latest})`, 'highlight']);
  if (c.line) items.push([c.line.name, c.line.dashed ? 'dashed' : 'line']);
  return `
    <section class="chart-card">
      <div class="chart-card-head">
        <h3 class="card-title">${labelTip(hero.title, hero.tooltip)}</h3>
        ${legend(items)}
      </div>
      <div class="chart-slot" data-chart="hero">${barsLine(c, { lastYear: UI.lastYear })}</div>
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
      <header class="drawer-head${drawer.image ? ' has-media' : ''}">
        ${drawer.image ? recipeMedia(drawer.photo, ' drawer-media') : ''}
        <div class="drawer-titles">
          <h2 class="drawer-title">${esc(drawer.title)}</h2>
          <p class="drawer-subline">${esc(drawer.subline)}</p>
        </div>
        <button class="btn btn-ghost btn-icon drawer-close" type="button" aria-label="${UI.close}">${icon('close')}</button>
        <div class="showing"><span class="showing-label">${UI.showing}</span>${tags}</div>
      </header>
      <div class="drawer-body"><div class="kpis">${kpis}</div></div>
    </aside>`;
}
