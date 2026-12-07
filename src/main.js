// index.html · review scope v1 (spec "Review scope (v1)"):
// Recipe popularity and its Most downloaded drawer, desktop and mobile.
// Routing, view (from the URL), page state and the drawer.

import { loadIcons, icon } from './icons.js';
import { initPrototypePanel } from './prototype-panel.js';
import { wireTooltips, makeToast, trapFocus, focusables, reducedMotion } from './ui.js';
import { setUI, UI, esc, otherUnit, sidebar, pageHeader, heroCard, insightCard, needsAction } from './render/components.js';
import { barsLine } from './charts/bars-line.js';
import { drawerContent, lineChart, tableCsv } from './render/drawer.js';

// What this review covers. Everything else shows the "Not in this review" toast.
const REVIEW = { route: 'recipe-popularity', drawers: ['most-downloaded'] };
const MOBILE = window.matchMedia('(max-width: 767.98px)');
const COLLAPSED_NAV = window.matchMedia('(max-width: 1239.98px)');

let data;
let say;
const state = { filters: {}, drawer: null, opener: null, pushed: false, untrap: null };

// ---------- Routing (hash, so GitHub Pages needs no server) ----------

function parseRoute() {
  const [route, insight] = window.location.hash.replace(/^#\/?/, '').split('/');
  return { route, insight };
}

function pageUrl(insight) {
  const { pathname, search } = window.location;
  return `${pathname}${search}#/${REVIEW.route}${insight ? `/${insight}` : ''}`;
}

function onRoute() {
  const { route, insight } = parseRoute();
  if (route !== REVIEW.route) {
    // The default route and the other dashboards land on Recipe popularity in this review
    if (route) say(UI.notInReview);
    window.history.replaceState(null, '', pageUrl());
    if (state.drawer) closeDrawer({ fromHistory: true });
    return;
  }
  if (insight && REVIEW.drawers.includes(insight)) {
    if (state.drawer !== insight) openDrawer(insight);
  } else {
    if (insight) { say(UI.notInReview); window.history.replaceState(null, '', pageUrl()); }
    if (state.drawer) closeDrawer({ fromHistory: true });
  }
}

// ---------- Page ----------

function renderPage() {
  const dash = data.dashboards[REVIEW.route];
  state.filters = { ...dash.filters };
  document.querySelector('[data-app]').innerHTML = `
    <header class="topbar">
      <button class="btn btn-icon topbar-menu" type="button" aria-label="${esc(UI.openMenu)}" aria-expanded="false" aria-controls="sidebar">${icon('menu')}</button>
      <span class="topbar-title">${esc(data.meta.product)}</span>
    </header>
    <div class="shell">
      ${sidebar(data.meta, REVIEW.route, { id: 'sidebar' })}
      <div class="nav-scrim scrim" data-nav-close hidden></div>
      <main class="main" id="main">
        ${pageHeader(data.meta, REVIEW.route, dash)}
        ${heroCard(dash.hero)}
        <div class="insight-row">${dash.insights.map(insightCard).join('')}</div>
        ${needsAction(dash.actions)}
        <footer class="page-footer"><p>${esc(UI.sampleData)}</p></footer>
      </main>
    </div>`;
  document.title = `${dash.title} · ${data.meta.product}`;
}

// Charts are drawn at the width they're shown, so labels stay readable on a phone
function renderCharts() {
  const hero = document.querySelector('[data-chart="hero"]');
  if (hero?.clientWidth) hero.innerHTML = barsLine(data.dashboards[REVIEW.route].hero.chart, { width: hero.clientWidth, lastYear: UI.lastYear });
  const drawerSlot = document.querySelector('[data-chart="drawer"]');
  if (drawerSlot?.clientWidth && state.drawer) {
    drawerSlot.innerHTML = lineChart(data.drawers[state.drawer].chart, { width: drawerSlot.clientWidth, height: MOBILE.matches ? 220 : 240 });
  }
  updateTableScrollbar();
}

// ---------- Mobile and tablet nav panel ----------

let navUntrap = null;
function setNav(open) {
  const nav = document.getElementById('sidebar');
  const btn = document.querySelector('.topbar-menu');
  const scrim = document.querySelector('.nav-scrim');
  if (open === nav.classList.contains('is-open')) return;
  nav.classList.toggle('is-open', open);
  btn.setAttribute('aria-expanded', String(open));
  scrim.hidden = !open;
  document.documentElement.classList.toggle('is-locked', open);
  document.querySelector('.main').inert = open;
  document.querySelector('.topbar').inert = open;
  if (open) {
    requestAnimationFrame(() => scrim.classList.add('is-shown'));
    navUntrap = trapFocus(nav);
    nav.querySelector('.sidebar-close').focus();
  } else {
    scrim.classList.remove('is-shown');
    navUntrap?.();
    btn.focus();
  }
}

// ---------- Drawer ----------

function openerFor(id) {
  return document.querySelector(`.insight-cta[data-drawer="${id}"]`);
}

function openDrawer(id) {
  const dash = data.dashboards[REVIEW.route];
  const card = dash.insights.find((c) => c.drawer === id);
  const drawer = data.drawers[id];
  const layer = document.querySelector('[data-drawer-layer]');
  const panel = layer.querySelector('.drawer');
  state.drawer = id;
  state.opener = openerFor(id);

  panel.innerHTML = drawerContent(drawer, {
    dashboardTitle: dash.title,
    insightLabel: card.label,
    // The page filters in force, then the card's subject (spec §6.1)
    showing: [state.filters.region, state.filters.date, card.subject].filter(Boolean),
    footnote: drawer.footnote ?? UI.defaultFootnote.replace('{dataComplete}', data.meta.dataComplete),
  });

  state.opener?.closest('.insight').classList.add('is-opener');
  document.querySelector('[data-app]').inert = true;
  document.documentElement.classList.add('is-locked');
  layer.hidden = false;
  renderCharts();
  requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('is-open')));
  state.untrap = trapFocus(panel);
  focusables(panel)[0]?.focus({ preventScroll: true });

  // The table's scroll bar (mobile) follows the swipe
  panel.querySelector('.table-scroll')?.addEventListener('scroll', updateTableScrollbar, { passive: true });

  // The mobile top bar gets its bottom border once content scrolls under it
  const scroller = panel.querySelector('.drawer-scroll');
  scroller.addEventListener('scroll', () => panel.classList.toggle('is-scrolled', scroller.scrollTop > 0), { passive: true });
}

// A drawn scroll bar, always visible: iOS hides its own until you scroll
// and ignores scroll bar styling.
function updateTableScrollbar() {
  const scroller = document.querySelector('.drawer .table-scroll');
  const bar = document.querySelector('.drawer .table-scrollbar');
  if (!scroller || !bar) return;
  const { scrollWidth, clientWidth, scrollLeft } = scroller;
  bar.hidden = scrollWidth <= clientWidth + 1;
  const thumb = bar.firstElementChild;
  thumb.style.width = `${(clientWidth / scrollWidth) * 100}%`;
  thumb.style.left = `${(scrollLeft / scrollWidth) * 100}%`;
}

function closeDrawer({ fromHistory = false } = {}) {
  if (!state.drawer) return;
  if (!fromHistory) {
    // Undo our own history entry so Back doesn't reopen the drawer;
    // a drawer opened from a shared link has none, so replace instead.
    if (state.pushed) { state.pushed = false; window.history.back(); return; }
    window.history.replaceState(null, '', pageUrl());
  }
  state.pushed = false;
  const layer = document.querySelector('[data-drawer-layer]');
  const opener = state.opener;
  state.drawer = null;
  state.untrap?.();
  layer.classList.remove('is-open');
  document.querySelector('[data-app]').inert = false;
  document.documentElement.classList.remove('is-locked');
  opener?.closest('.insight').classList.remove('is-opener');
  opener?.focus({ preventScroll: false });
  setTimeout(() => { if (!state.drawer) { layer.hidden = true; layer.querySelector('.drawer').innerHTML = ''; } }, reducedMotion() ? 0 : 260);
}

function exportCsv() {
  const t = data.drawers[state.drawer].table;
  const url = URL.createObjectURL(new Blob([tableCsv(t)], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${REVIEW.route}-${state.drawer}.csv`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------- Events ----------

function wireEvents() {
  document.addEventListener('click', (e) => {
    const t = e.target;

    if (t.closest('[data-drawer-close]') || t.closest('.drawer-scrim')) { closeDrawer(); return; }
    if (t.closest('[data-export-csv]')) { exportCsv(); return; }

    const unit = t.closest('[data-unit-toggle]');
    if (unit) {
      // Kept for the session (no reload); resets on reload (spec §11)
      const card = unit.closest('.insight');
      const next = otherUnit(card.dataset.unit);
      card.dataset.unit = next;
      card.querySelectorAll('[data-number]').forEach((el) => { el.textContent = el.dataset[next]; });
      unit.textContent = UI.unitToggle[otherUnit(next)];
      unit.setAttribute('aria-label', UI.showAs[otherUnit(next)]);
      return;
    }

    const cta = t.closest('[data-drawer]');
    if (cta) {
      const id = cta.dataset.drawer;
      if (!REVIEW.drawers.includes(id)) { say(UI.notInReview); return; }
      state.pushed = true;
      window.history.pushState(null, '', pageUrl(id));
      openDrawer(id);
      return;
    }

    if (t.closest('.topbar-menu')) { setNav(true); return; }
    if (t.closest('.sidebar-close') || t.closest('[data-nav-close]')) { setNav(false); return; }

    const group = t.closest('.nav-group-toggle');
    if (group) {
      const open = group.getAttribute('aria-expanded') !== 'true';
      group.setAttribute('aria-expanded', String(open));
      group.parentElement.classList.toggle('is-open', open);
      return;
    }

    const link = t.closest('.shell a[href^="#"]');
    if (link) {
      if (link.getAttribute('href') === `#/${REVIEW.route}`) { e.preventDefault(); setNav(false); return; }
      e.preventDefault();
      say(UI.notInReview);
      return;
    }

    if (t.closest('.action-row')) say(UI.notInReview);
  });

  document.addEventListener('change', (e) => {
    const sel = e.target.closest('select[data-filter]');
    if (sel) state.filters[sel.dataset.filter] = sel.value;
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (state.drawer) { e.preventDefault(); closeDrawer(); return; }
    if (document.getElementById('sidebar')?.classList.contains('is-open')) setNav(false);
  });

  window.addEventListener('popstate', () => { state.pushed = false; onRoute(); });
  window.addEventListener('hashchange', onRoute);
  COLLAPSED_NAV.addEventListener('change', () => { if (!COLLAPSED_NAV.matches) setNav(false); });

  let raf;
  new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(renderCharts); })
    .observe(document.querySelector('.main'));
  window.addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(renderCharts); });
}

// ---------- Start ----------

async function start() {
  [data] = await Promise.all([
    fetch('data/dashboard.json').then((r) => r.json()),
    loadIcons(['keyboard_arrow_down', 'chevron_right', 'arrow_back', 'close', 'bolt', 'favorite', 'menu_book', 'search', 'home',
      'flatware', 'person', 'spa', 'info', 'menu', 'download', 'query_stats']),
    loadIcons(['baxterstorey-logo'], 'assets/'),
  ]);
  setUI(data.meta.ui);
  say = makeToast();
  renderPage();
  renderCharts();
  wireTooltips();
  wireEvents();
  // Review scope: the Prototype panel has the view switch only
  initPrototypePanel({ copy: data.meta.prototypePanel, views: data.meta.views, showFilters: false });
  onRoute();
}

start();
