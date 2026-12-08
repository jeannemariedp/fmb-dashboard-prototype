// Insight drawer (spec §6.1–6.3): a wide drawer from the right on desktop,
// a full-screen modal on mobile, whose burgundy header holds ‹ back and
// shrinks to one fixed line on scroll.
// Read-only: it shows the page filters in force and never filters.

import { icon } from '../icons.js';
import { UI, esc, tone, legend, recipeMedia } from './components.js';
import { lineChart } from '../charts/line.js';

// Status colours carry meaning only (spec §8.1): Fail is bad (red),
// Missing data and No results are missing (warning).
const BAD_CELLS = ['Fail'];
const MISSING_CELLS = ['Missing data', 'No results'];
const MOBILE_COLUMNS = 3;

const cellTone = (v) => (BAD_CELLS.includes(v) ? 'is-down' : MISSING_CELLS.includes(v) ? 'is-warning' : tone(v));

function chartLegend(chart) {
  const items = chart.series.map((s) => [s.name, s.dashed ? 'dashed' : s.color === 'highlight' ? 'line-highlight' : 'line']);
  chart.bands?.filter((b) => b.name).forEach((b) => items.push([b.name, 'band']));
  return legend(items);
}

export function drawerTable(t) {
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

const fill = (text, values) => String(text).replace(/\{(\w+)\}/g, (m, k) => values[k] ?? m);

/**
 * Resolves a drawer for the page filters and, where the drawer has a
 * leaderboard, the recipe chosen from it. Plain drawers come back as they are.
 * ctx: { region, recipe (slug) }
 */
export function resolveDrawer(drawer, { region, recipe } = {}) {
  if (!drawer.recipes) return { ...drawer, subject: null };
  const current = drawer.recipes.find((r) => r.slug === recipe) ?? drawer.recipes.find((r) => r.slug === drawer.defaultRecipe);
  const allRegions = !region || region === UI.allRegions;
  const where = { region: allRegions ? UI.allRegions.toLowerCase() : region };
  // London versus all regions; the single total line when the page shows all regions (spec §6.1)
  const series = drawer.chart.series
    .filter((s) => !(allRegions && s.key === 'region'))
    .map((s) => ({
      name: fill(s.name, { region }),
      values: current.series[s.key],
      color: allRegions ? 'highlight' : s.color,
      dashed: !allRegions && s.dashed,
    }));
  return {
    ...drawer,
    recipe: current,
    subject: current.name,
    image: 'recipe',
    photo: current.photo,
    title: fill(drawer.title, { recipe: current.name }),
    titleRest: fill(drawer.title, { recipe: '' }),
    kpis: current.kpis.map((k) => ({ ...k, label: fill(k.label, where) })),
    chart: { ...drawer.chart, series },
    leaderboard: { ...drawer.leaderboard, title: fill(drawer.leaderboard.title, where) },
  };
}

export function leaderboard(d) {
  const lb = d.leaderboard;
  const extra = lb.columns.length - MOBILE_COLUMNS;
  const headClass = { rank: ' class="lb-rank"', name: ' class="lb-recipe"' };
  const head = lb.columns.map((c, i) => `<th scope="col"${headClass[lb.fields[i]] ?? ''}>${esc(c)}</th>`).join('');
  const rows = d.recipes.map((r) => {
    const current = r.slug === d.recipe.slug;
    const cells = lb.fields.map((f) => {
      if (f === 'rank') return `<td class="lb-rank">#${r.rank}</td>`;
      if (f === 'name') {
        return `<th scope="row" class="lb-recipe"><span class="lb-recipe-inner">${recipeMedia(r.photo, ' media-thumb')}<a class="lb-link" href="${esc(r.href)}" data-recipe="${esc(r.slug)}"${current ? ' aria-current="true"' : ''}>${esc(r.name)}</a></span></th>`;
      }
      return `<td class="${tone(r[f])}">${esc(r[f])}</td>`;
    }).join('');
    return `<tr class="lb-row${current ? ' is-highlight' : ''}" data-recipe-row="${esc(r.slug)}">${cells}</tr>`;
  }).join('');
  return `
    <section class="leaderboard" aria-labelledby="leaderboard-title">
      <h3 class="card-title" id="leaderboard-title">${esc(lb.title)}</h3>
      <div class="table-wrap">
        <div class="table-scroll" tabindex="0" role="region" aria-label="${esc(lb.title)}" style="--table-columns: ${lb.columns.length}">
          <table class="table table-leaderboard"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>
        </div>
        <div class="table-scrollbar" aria-hidden="true"><span class="table-scrollbar-thumb"></span></div>
        ${extra > 0 ? `<p class="table-swipe">${esc(UI.swipeNote.replace('{n}', extra))}</p>` : ''}
      </div>
    </section>`;
}

/**
 * drawer: a resolved drawer (resolveDrawer). ctx: { insightLabel, showing, footnote, hrefFor(slug) }
 * Showing lists the page filters only: it never repeats the drawer's subject,
 * which the title already names (spec §6.1).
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
  const media = drawer.image ? recipeMedia(drawer.photo, ' drawer-media') : '';
  // Desktop title: "<recipe> · downloads over time"; the mobile header shows the recipe alone
  const title = drawer.subject
    ? `<span class="drawer-title-subject">${esc(drawer.subject)}</span><span class="drawer-title-rest">${esc(drawer.titleRest)}</span>`
    : esc(drawer.title);
  const recipes = drawer.recipes?.map((r) => ({ ...r, href: ctx.hrefFor(r.slug) }));
  return `
    <div class="modal-head">
      <button class="btn btn-icon modal-back" type="button" data-drawer-close aria-label="${esc(UI.back)}">${icon('arrow_back')}</button>
      ${media}
      <div class="modal-head-titles">
        <p class="modal-head-label">${esc(ctx.insightLabel)}</p>
        <h2 class="modal-head-title" tabindex="-1">${esc(drawer.subject ?? drawer.title)}</h2>
      </div>
    </div>
    <div class="drawer-scroll">
      <header class="drawer-head${drawer.image ? ' has-media' : ''}">
        ${media}
        <div class="drawer-titles">
          <h2 class="drawer-title" id="drawer-title" tabindex="-1">${title}</h2>
          <p class="drawer-subline">${esc(drawer.subline)}</p>
        </div>
        <button class="btn btn-ghost btn-icon drawer-close" type="button" data-drawer-close aria-label="${esc(UI.close)}">${icon('close')}</button>
        <div class="showing"><span class="showing-label">${esc(UI.showing)}</span>${tags}</div>
      </header>
      <div class="drawer-body">
        <div class="kpis">${kpis}</div>
        <section class="drawer-chart" aria-labelledby="drawer-chart-title">
          <div class="chart-card-head">
            <h3 class="card-title" id="drawer-chart-title">${esc(drawer.chart.title)}</h3>
            ${drawer.chart.index && drawer.chart.series.length > 1 ? `<p class="chart-note">${esc(drawer.chart.index.note)}</p>` : ''}
            ${chartLegend(drawer.chart)}
          </div>
          <div class="chart-slot" data-chart="drawer">${lineChart(drawer.chart)}</div>
        </section>
        ${recipes ? leaderboard({ ...drawer, recipes }) : drawerTable({ ...drawer.table, caption: drawer.chart.title })}
      </div>
      <footer class="drawer-foot">
        <p class="drawer-footnote">${esc(ctx.footnote)}</p>
        <button class="btn btn-outline drawer-export" type="button" data-export-csv>${icon('download')}${esc(UI.exportCsv)}</button>
      </footer>
    </div>`;
}

/** The rows Export CSV downloads: the leaderboard where the drawer has one, otherwise its table. */
export function exportTable(drawer) {
  if (!drawer.recipes) return drawer.table;
  const { columns, fields } = drawer.leaderboard;
  return { columns, rows: drawer.recipes.map((r) => fields.map((f) => (f === 'rank' ? `#${r.rank}` : r[f]))) };
}

export { lineChart };

/** The drawer table as CSV text, with a BOM so Excel reads Δ and → correctly. */
export function tableCsv(t) {
  const cell = (v) => (/[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  return `﻿${[t.columns, ...t.rows].map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`;
}
