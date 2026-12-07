// The floating Prototype panel (spec §5.6). A review tool, not part of the
// product: it sets the view (kept in ?view=) and the page filters.
// Copy comes from meta.prototypePanel in data/dashboard.json.

const VIEW_PARAM = 'view';

/** The current view from the URL: 'Operational' (default) or 'Leadership'. */
export function viewFromUrl(views) {
  const param = new URLSearchParams(window.location.search).get(VIEW_PARAM);
  return views.find((v) => v.toLowerCase() === param?.toLowerCase()) ?? views[0];
}

function applyView(view, views) {
  document.documentElement.dataset.view = view.toLowerCase();
  const url = new URL(window.location.href);
  if (view === views[0]) url.searchParams.delete(VIEW_PARAM);
  else url.searchParams.set(VIEW_PARAM, view.toLowerCase());
  window.history.replaceState(window.history.state, '', url);
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * Mounts the panel on <body>, outside the app layout.
 * onView(view) runs on start and whenever the view changes.
 * onEmptyState(filters) and onReset() let the page set its own filters.
 * getScope() names the dashboard the filter actions apply to.
 * showFilters: false leaves out the Filters group (review scope v1: view switch only).
 */
export function initPrototypePanel({ copy, views, showFilters = true, getScope = () => '', onView = () => {}, onEmptyState = () => {}, onReset = () => {} }) {
  let view = viewFromUrl(views);
  applyView(view, views);

  const root = document.createElement('div');
  root.className = 'proto';
  root.dataset.prototypePanel = '';
  root.innerHTML = `
    <section class="proto-panel" id="proto-panel" aria-labelledby="proto-title" hidden>
      <header class="proto-head">
        <p class="proto-title" id="proto-title">${esc(copy.title)}</p>
        <button class="proto-close" type="button" aria-label="${esc(copy.close)}">×</button>
      </header>
      <p class="proto-note">${esc(copy.note)}</p>
      <div class="proto-group" role="group" aria-labelledby="proto-view">
        <p class="proto-legend" id="proto-view">${esc(copy.view)}</p>
        <div class="proto-seg">
          ${views.map((v) => `<button type="button" data-proto-view="${esc(v)}" aria-pressed="${v === view}">${esc(v)}</button>`).join('')}
        </div>
        <p class="proto-hint">${esc(copy.viewNote)}</p>
      </div>
      ${showFilters ? `<div class="proto-group" role="group" aria-labelledby="proto-filters">
        <p class="proto-legend" id="proto-filters">${esc(copy.filters)}</p>
        <p class="proto-hint" data-proto-scope></p>
        <div class="proto-actions">
          <button class="proto-btn" type="button" data-proto-action="empty">${esc(copy.showEmptyState)}</button>
          <button class="proto-btn" type="button" data-proto-action="reset">${esc(copy.resetFilters)}</button>
        </div>
      </div>` : ''}
    </section>
    <button class="proto-pill" type="button" aria-expanded="false" aria-controls="proto-panel">
      <span class="proto-dot" aria-hidden="true"></span>${esc(copy.label)}
    </button>`;
  document.body.append(root);

  const pill = root.querySelector('.proto-pill');
  const panel = root.querySelector('.proto-panel');

  const setOpen = (open, { focusPill = false } = {}) => {
    const el = root.querySelector('[data-proto-scope]');
    if (open && el) {
      const scope = getScope();
      el.textContent = scope ? `${copy.appliesTo} ${scope}` : '';
      el.hidden = !scope;
    }
    panel.hidden = !open;
    pill.setAttribute('aria-expanded', String(open));
    root.classList.toggle('is-open', open);
    if (open) panel.querySelector('[aria-pressed="true"]')?.focus();
    else if (focusPill) pill.focus();
  };

  pill.addEventListener('click', () => setOpen(panel.hidden));
  root.querySelector('.proto-close').addEventListener('click', () => setOpen(false, { focusPill: true }));
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); setOpen(false, { focusPill: true }); }
  });
  document.addEventListener('click', (e) => { if (!panel.hidden && !root.contains(e.target)) setOpen(false); });

  root.querySelectorAll('[data-proto-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      view = btn.dataset.protoView;
      root.querySelectorAll('[data-proto-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      applyView(view, views);
      onView(view);
    });
  });
  root.querySelector('[data-proto-action="empty"]')?.addEventListener('click', () => onEmptyState(copy.emptyStateFilters));
  root.querySelector('[data-proto-action="reset"]')?.addEventListener('click', () => onReset());

  onView(view);
  return { getView: () => view, open: () => setOpen(true), close: () => setOpen(false) };
}
