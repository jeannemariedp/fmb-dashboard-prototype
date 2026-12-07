// Insight drawer (spec §6.1–6.3): a wide drawer from the right on desktop,
// a full-screen modal with a fixed top bar and ‹ back on mobile.
// Read-only: it shows the page filters in force and never filters.

import { icon } from '../icons.js';
import { UI, esc, tone, legend } from './components.js';
import { lineChart } from '../charts/line.js';

const WARNING_CELLS = ['Fail', 'Missing data', 'No results'];
const MOBILE_COLUMNS = 3;

const cellTone = (v) => (WARNING_CELLS.includes(v) ? 'is-warning' : tone(v));

function chartLegend(chart) {
  const items = chart.series.map((s) => [s.name, s.dashed ? 'dashed' : s.color === 'accent' ? 'line-accent' : 'line']);
  chart.bands?.filter((b) => b.name).forEach((b) => items.push([b.name, 'band']));
  return legend(items);
}

function table(t) {
  const extra = t.columns.length - MOBILE_COLUMNS;
  const head = t.columns.map((c) => `<th scope="col">${esc(c)}</th>`).join('');
  const rows = t.rows.map((r, i) => `
    <tr${i === t.highlightRow ? ' class="is-highlight"' : ''}>${r.map((v, j) => (j === 0
      ? `<th scope="row">${esc(v)}</th>`
      : `<td class="${cellTone(v)}">${esc(v)}</td>`)).join('')}</tr>`).join('');
  return `
    <div class="table-wrap">
      <div class="table-scroll" tabindex="0" role="region" aria-label="${esc(t.caption)}" style="--table-columns: ${t.columns.length}">
        <table class="table"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>
      </div>
      <div class="table-scrollbar" aria-hidden="true"><span class="table-scrollbar-thumb"></span></div>
      ${extra > 0 ? `<p class="table-swipe">${esc(UI.swipeNote.replace('{n}', extra))}</p>` : ''}
    </div>`;
}

/**
 * drawer: drawers[<id>] from the data. ctx: { dashboardTitle, insightLabel, showing, footnote }
 */
export function drawerContent(drawer, ctx) {
  const tags = ctx.showing.map((s) => `<span class="badge badge-on-brand">${esc(s)}</span>`).join('');
  const kpis = drawer.kpis.map((k) => `
    <div class="kpi">
      <span class="kpi-label">${esc(k.label)}</span>
      <span class="kpi-figure">
        <span class="kpi-value">${esc(k.value)}</span>
        ${k.note ? `<span class="kpi-note ${tone(k.note)}">${esc(k.note)}</span>` : ''}
      </span>
    </div>`).join('');
  return `
    <div class="modal-bar">
      <button class="btn btn-icon modal-back" type="button" data-drawer-close aria-label="${esc(UI.back)}">${icon('arrow_back')}</button>
      <p class="modal-bar-titles">
        <span class="modal-bar-dashboard">${esc(ctx.dashboardTitle)}</span>
        <span class="modal-bar-insight">${esc(ctx.insightLabel)}</span>
      </p>
    </div>
    <div class="drawer-scroll">
      <header class="drawer-head">
        <div class="drawer-titles">
          <h2 class="drawer-title" id="drawer-title">${esc(drawer.title)}</h2>
          <p class="drawer-subline">${esc(drawer.subline)}</p>
        </div>
        <button class="btn btn-ghost btn-icon drawer-close" type="button" data-drawer-close aria-label="${esc(UI.close)}">${icon('close')}</button>
        <div class="showing"><span class="showing-label">${esc(UI.showing)}</span>${tags}</div>
      </header>
      ${drawer.banner ? `<p class="drawer-banner">${icon('info')}<span>${esc(drawer.banner)}</span></p>` : ''}
      <div class="drawer-body">
        <div class="kpis">${kpis}</div>
        <section class="chart-card drawer-chart" aria-labelledby="drawer-chart-title">
          <div class="chart-card-head">
            <h3 class="card-title" id="drawer-chart-title">${esc(drawer.chart.title)}</h3>
            ${chartLegend(drawer.chart)}
          </div>
          <div class="chart-slot" data-chart="drawer">${lineChart(drawer.chart)}</div>
        </section>
        ${table({ ...drawer.table, caption: drawer.chart.title })}
      </div>
      <footer class="drawer-foot">
        <p class="drawer-footnote">${esc(ctx.footnote)}</p>
        <button class="btn btn-outline drawer-export" type="button" data-export-csv>${icon('download')}${esc(UI.exportCsv)}</button>
      </footer>
    </div>`;
}

export { lineChart };

/** The drawer table as CSV text, with a BOM so Excel reads Δ and → correctly. */
export function tableCsv(t) {
  const cell = (v) => (/[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  return `﻿${[t.columns, ...t.rows].map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`;
}
