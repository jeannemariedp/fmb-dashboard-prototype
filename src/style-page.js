// style.html · renders the same components from data/dashboard.json once per
// look & feel direction. Directions share every token; they differ only in
// density, card layout and chart treatment (spec §8).

import { loadIcons, icon } from './icons.js';
import { barsLine } from './charts/bars-line.js';

// Interface labels used across the dashboards. These move into
// data/dashboard.json when the screens are built.
const UI = {
  needsAction: 'Needs action',
  showing: 'Showing',
  showAs: { number: 'Show as #', percent: 'Show as %' },
  unitSymbol: { number: '#', percent: '%' },
  aboutPrefix: 'About',
  closeDrawer: 'Close',
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tone = (s) => (/^\+/.test(s) ? 'is-up' : /^[−-]/.test(s) ? 'is-down' : '');
const other = (u) => (u === 'number' ? 'percent' : 'number');

// ---------- Components ----------

function sidebar(meta, activeRoute) {
  const items = meta.nav.map((item) => {
    if (item.divider) return '<li class="nav-divider" role="separator"></li>';
    if (item.group) {
      const kids = item.children.map((c) => `
        <li><a class="nav-link nav-child${c.route === activeRoute ? ' is-active' : ''}" href="#"${c.route === activeRoute ? ' aria-current="page"' : ''}>${esc(c.label)}</a></li>`).join('');
      return `
        <li class="nav-group is-open">
          <button class="nav-link nav-group-toggle" aria-expanded="true">${esc(item.label)} ${icon('keyboard_arrow_down')}</button>
          <ul class="nav-sub">${kids}</ul>
        </li>`;
    }
    return `<li><a class="nav-link" href="${item.href}">${esc(item.label)}</a></li>`;
  }).join('');
  return `
    <nav class="sidebar" aria-label="Main">
      <p class="sidebar-product">${esc(meta.product)}</p>
      <ul class="nav-list">${items}</ul>
    </nav>`;
}

function infoButton(label, tip) {
  return `<button class="info-btn" type="button" data-tip="${esc(tip)}" aria-label="${UI.aboutPrefix} ${esc(label)}">${icon('info')}</button>`;
}

function unitButton(unit) {
  return `<button class="unit-btn" type="button" data-unit-toggle data-tip="${UI.showAs[other(unit)]}" aria-label="${UI.showAs[other(unit)]}">${UI.unitSymbol[unit]}</button>`;
}

function thumb(kind) {
  return `<span class="thumb thumb-${kind}" aria-hidden="true"></span>`;
}

function insightCard(card, dir) {
  const u = card.defaultUnit;
  const head = `<div class="insight-head"><span class="insight-label">${esc(card.label)}</span>${infoButton(card.label, card.tooltip)}</div>`;
  const value = `<div class="insight-value"><span class="insight-number" data-number="${esc(card.value.number)}" data-percent="${esc(card.value.percent)}">${esc(card.value[u])}</span>${unitButton(u)}</div>`;
  const subject = `<div class="insight-subject">${card.image ? thumb(card.image) : ''}<span>${esc(card.subject)}</span></div>`;
  const meta = `<p class="insight-meta"><span data-number="${esc(card.meta.number)}" data-percent="${esc(card.meta.percent)}">${esc(card.meta[u])}</span>${card.delta ? ` <span class="delta ${tone(card.delta)}">${esc(card.delta)}</span>` : ''}</p>`;
  const tag = card.tag ? `<span class="badge badge-warning">${esc(card.tag)}</span>` : '';
  const ctaSize = dir === 'compact' ? ' btn-sm' : '';
  const cta = `<button class="btn btn-outline-primary btn-block${ctaSize} insight-cta" type="button">${esc(card.cta)} ${icon('chevron_right')}</button>`;

  let body;
  if (dir === 'compact') {
    body = `${head}
      <div class="insight-row">${value}${tag}</div>
      ${meta}
      <div class="insight-rule"></div>
      ${subject}
      ${cta}`;
  } else if (dir === 'editorial') {
    body = `${head}${subject}${value}${meta}${tag ? `<div>${tag}</div>` : ''}<div class="insight-spacer"></div>${cta}`;
  } else {
    body = `${head}${value}${subject}${meta}${tag ? `<div>${tag}</div>` : ''}<div class="insight-spacer"></div>${cta}`;
  }
  return `<article class="insight" tabindex="0" data-unit="${u}" aria-label="${esc(card.label)}: ${esc(card.cta)}">${body}</article>`;
}

function actionCard(action, dir) {
  const rows = action.rows.map((r) => `
    <li><button class="action-row" type="button">
      <span class="row-name">${esc(r.name)}</span>
      <span class="row-detail">${esc(r.detail)}</span>
      <span class="row-action">${esc(action.rowAction)}</span>
      <span class="row-chevron">${icon('chevron_right')}</span>
    </button></li>`).join('');
  return `
    <div class="needs-action">
      <h3 class="needs-action-title">${icon('assignment_late')} ${UI.needsAction}</h3>
      <section class="action-card" aria-label="${esc(action.label)}">
        <div class="action-head">
          <span class="action-label">${esc(action.label)}</span>
          <a class="action-viewall" href="#">${esc(action.viewAll)} ${icon('chevron_right')}</a>
        </div>
        <p class="action-count">${esc(action.count)}</p>
        <ul class="action-rows">${rows}</ul>
      </section>
    </div>`;
}

function legend(items) {
  return `<ul class="legend">${items.map(([name, kind]) => `<li><span class="key key-${kind}"></span>${esc(name)}</li>`).join('')}</ul>`;
}

function heroCard(hero, dir) {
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
      ${barsLine(c, { treatment: dir })}
    </section>`;
}

function drawerHeader(drawer, label, dir) {
  const tags = drawer.showing.map((s) => `<span class="badge ${dir === 'editorial' ? 'badge-on-brand' : dir === 'compact' ? 'badge-secondary' : 'badge-outline'}">${esc(s)}</span>`).join('');
  const kpis = drawer.kpis.map((k) => `
    <div class="kpi">
      <span class="kpi-label">${esc(k.label)}</span>
      <span class="kpi-value">${esc(k.value)}</span>
      ${k.note ? `<span class="kpi-note ${tone(k.note)}">${esc(k.note)}</span>` : ''}
    </div>`).join('');
  return `
    <div class="drawer-frame">
      <div class="drawer-scrim-sample" aria-hidden="true"></div>
      <aside class="drawer" role="dialog" aria-label="${esc(drawer.title)}">
        <header class="drawer-head">
          <div class="drawer-titles">
            <h2 class="drawer-title">${esc(drawer.title)}</h2>
            <p class="drawer-subline">${esc(drawer.subline)}</p>
          </div>
          <button class="btn btn-ghost btn-icon drawer-close" type="button" aria-label="${UI.closeDrawer}">${icon('close')}</button>
          <div class="showing"><span class="showing-label">${UI.showing}</span>${tags}</div>
        </header>
        <div class="drawer-body">
          <div class="kpis">${kpis}</div>
        </div>
      </aside>
    </div>`;
}

function statesStrip(card, action) {
  const u = card.defaultUnit;
  return `
    <div class="states" aria-label="Pinned states">
      <div class="state">
        <span class="state-caption"># / % button with its tooltip</span>
        <div class="state-demo">
          <span class="insight-number">${esc(card.value[u])}</span>
          <span class="pinned-wrap">${unitButton(u).replace('class="unit-btn"', 'class="unit-btn is-hover"')}<span class="tip is-pinned" role="tooltip">${UI.showAs[other(u)]}</span></span>
        </div>
      </div>
      <div class="state">
        <span class="state-caption">ⓘ tooltip on a card title</span>
        <div class="state-demo">
          <span class="insight-label">${esc(card.label)}</span>
          <span class="pinned-wrap">${infoButton(card.label, card.tooltip)}<span class="tip is-pinned is-wide" role="tooltip">${esc(card.tooltip)}</span></span>
        </div>
      </div>
      <div class="state">
        <span class="state-caption">Action row on hover</span>
        <div class="state-demo state-row">
          <button class="action-row is-hover" type="button" tabindex="-1">
            <span class="row-name">${esc(action.rows[0].name)}</span>
            <span class="row-detail">${esc(action.rows[0].detail)}</span>
            <span class="row-action">${esc(action.rowAction)}</span>
            <span class="row-chevron">${icon('chevron_right')}</span>
          </button>
        </div>
      </div>
    </div>`;
}

function board(data, dir) {
  const pop = data.dashboards['recipe-popularity'];
  const load = data.dashboards['recipe-loading'];
  const cards = [pop.insights.find((c) => c.id === 'most-downloaded'), pop.insights.find((c) => c.tag)];
  const action = load.actions[0];
  const drawer = data.drawers['most-downloaded'];
  return `
    <div class="board" data-dir="${dir}">
      ${sidebar(data.meta, 'recipe-popularity')}
      <div class="board-main">
        <div class="page-head">
          <span class="page-icon">${icon('favorite')}</span>
          <div><h1 class="page-title">${esc(pop.title)}</h1><p class="page-subline">${esc(pop.subline)}</p></div>
        </div>
        ${heroCard(pop.hero, dir)}
        <div class="row-cards">
          ${cards.map((c) => insightCard(c, dir)).join('')}
          ${actionCard(action, dir)}
        </div>
        <h4 class="board-subhead">Drawer header with Showing tags</h4>
        ${drawerHeader(drawer, cards[0].label, dir)}
        <h4 class="board-subhead">States</h4>
        ${statesStrip(cards[0], action)}
      </div>
    </div>`;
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
  const hide = () => {
    if (current) current.removeAttribute('aria-describedby');
    current = null;
    tip.hidden = true;
  };

  document.addEventListener('mouseover', (e) => { const el = e.target.closest('[data-tip]'); if (el) show(el); });
  document.addEventListener('mouseout', (e) => { if (e.target.closest('[data-tip]')) hide(); });
  document.addEventListener('focusin', (e) => { const el = e.target.closest('[data-tip]'); if (el) show(el); });
  document.addEventListener('focusout', hide);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
}

function wireUnitToggles() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-unit-toggle]');
    if (!btn || btn.closest('.states')) return;
    e.stopPropagation();
    const card = btn.closest('.insight');
    const next = other(card.dataset.unit);
    card.dataset.unit = next;
    card.querySelectorAll('[data-number]').forEach((el) => { el.textContent = el.dataset[next]; });
    btn.textContent = UI.unitSymbol[next];
    btn.dataset.tip = UI.showAs[other(next)];
    btn.setAttribute('aria-label', UI.showAs[other(next)]);
    document.getElementById('floating-tip').textContent = btn.dataset.tip;
  });
}

function wireToasts() {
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
    if (e.target.closest('[data-unit-toggle], .info-btn, .states, .nav-group-toggle')) return;
    if (e.target.closest('.insight')) say('Opens the insight drawer (built in step 2)');
    else if (e.target.closest('.action-row')) say('Would open the recipe editor');
    else if (e.target.closest('a[href="#"]')) { e.preventDefault(); say('Not in this prototype'); }
  });
  document.addEventListener('keydown', (e) => {
    const card = e.target.classList?.contains('insight') ? e.target : null;
    if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); say('Opens the insight drawer (built in step 2)'); }
  });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.nav-group-toggle');
    if (!t) return;
    const open = t.getAttribute('aria-expanded') !== 'true';
    t.setAttribute('aria-expanded', String(open));
    t.parentElement.classList.toggle('is-open', open);
  });
}

// ---------- Start ----------

async function start() {
  const [data] = await Promise.all([
    fetch('data/dashboard.json').then((r) => r.json()),
    loadIcons(['info', 'keyboard_arrow_down', 'chevron_right', 'close', 'assignment_late', 'favorite']),
  ]);
  document.querySelectorAll('[data-board]').forEach((slot) => {
    slot.innerHTML = board(data, slot.dataset.board);
  });
  wireTooltips();
  wireUnitToggles();
  wireToasts();
}

start();
