// Monthly lines with optional shaded bands, as hand-written SVG.
// Editorial treatment: no grid or y axis; direct labels for the low and
// the latest value of the first series, and the latest of the comparison.
// Colours come from the chart tokens (spec §8.1).
//
// chart.index: with two or more series, every line is indexed to its first
// month (= 100), so a small region and the much bigger total share one honest
// scale. End labels then show the change since the first month, and the
// tooltip and text alternative keep the real counts. Copy: index.change,
// index.tip, index.tipFirst ({name}, {value}, {change}, {first}).

const fmt = (n) => n.toLocaleString('en-GB');
const escAttr = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// A colour role from the data (highlight, context, comparison, series-2, …)
// is its chart token: always var(--chart-<role>), never a raw value (spec §8.1).
const role = (r, fallback = 'comparison') => `var(--chart-${r || fallback})`;
const fill = (text, values) => String(text).replace(/\{(\w+)\}/g, (m, k) => values[k] ?? m);
const signed = (d) => `${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d)}%`;

export function lineChart(chart, { width = 700, height = 240 } = {}) {
  const { x, bands = [] } = chart;
  const indexed = Boolean(chart.index) && chart.series.length > 1;
  const series = indexed
    ? chart.series.map((s) => ({ ...s, raw: s.values, values: s.values.map((v) => (v / s.values[0]) * 100) }))
    : chart.series.map((s) => ({ ...s, raw: s.values }));
  // Change since the first month, e.g. "+38%"
  const change = (s, i) => signed(Math.round((s.raw[i] / s.raw[0]) * 100 - 100));
  const narrow = width < 560;
  // labels: 'end' names every line at its last point (name over value), and drops the low label
  const endLabels = chart.labels === 'end';
  const padL = 12;
  const padR = endLabels ? (narrow ? 76 : 96) : narrow ? 44 : 64;
  const padT = 28;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const max = (!indexed && chart.yMax) || Math.max(...series.flatMap((s) => s.values));
  const step = plotW / (x.length - 1);
  const xOf = (i) => padL + step * i;
  const yOf = (v) => padT + plotH - (v / max) * plotH;
  const last = x.length - 1;
  const out = [];

  // Bands, e.g. the winter season
  bands.forEach((b) => {
    const x0 = Math.max(padL, xOf(b.from));
    const x1 = Math.min(width - padR, xOf(b.to));
    out.push(`<rect x="${x0}" y="${padT - 20}" width="${x1 - x0}" height="${plotH + 20}" fill="var(--chart-band)"/>`);
    if (b.name) out.push(`<text x="${x0 + 6}" y="${padT - 6}" class="chart-tick">${escAttr(b.name)}</text>`);
  });

  // Baseline and month labels
  out.push(`<line x1="${padL}" x2="${width - padR}" y1="${yOf(0)}" y2="${yOf(0)}" stroke="var(--chart-grid)" stroke-width="1"/>`);
  x.forEach((m, i) => {
    if (step >= 30 || (last - i) % 2 === 0) {
      out.push(`<text x="${xOf(i)}" y="${height - 8}" text-anchor="middle" class="chart-tick${i === last ? ' is-strong' : ''}">${escAttr(m)}</text>`);
    }
  });

  // Lines, comparison first so the main series sits on top
  [...series].reverse().forEach((s) => {
    const stroke = role(s.color);
    const pts = s.values.map((v, i) => `${xOf(i)},${yOf(v)}`).join(' ');
    const main = s === series[0];
    out.push(`<polyline points="${pts}" fill="none" stroke="${stroke}" stroke-width="${main ? 2.5 : 2}" ${s.dashed ? 'class="chart-dash"' : ''} stroke-linejoin="round" stroke-linecap="round" pointer-events="none"/>`);
    out.push(`<circle cx="${xOf(last)}" cy="${yOf(s.values[last])}" r="${main ? 4 : 3}" fill="${stroke}" pointer-events="none"/>`);
  });

  // Direct labels
  const [first, comp] = series;
  const lv = first.values[last];
  if (endLabels) {
    // Name over value at each line's last point, nudged apart if they would overlap
    const ys = series.map((s) => yOf(s.values[last]));
    if (ys.length === 2 && Math.abs(ys[0] - ys[1]) < 34) {
      const mid = (ys[0] + ys[1]) / 2;
      const up = ys[0] <= ys[1] ? 0 : 1;
      ys[up] = mid - 17;
      ys[1 - up] = mid + 17;
    }
    series.forEach((s, k) => {
      const tx = xOf(last) + 10;
      out.push(`<text x="${tx}" y="${ys[k] - 3}" class="chart-direct${k === 0 ? ' is-name-strong' : ''}">${escAttr(s.name)}</text>`);
      out.push(`<text x="${tx}" y="${ys[k] + 13}" class="chart-direct${k === 0 ? ' is-strong' : ''}">${indexed ? change(s, last) : fmt(s.values[last])}</text>`);
    });
  }
  if (!endLabels) out.push(`<text x="${xOf(last) + 10}" y="${yOf(lv) + 5}" class="chart-direct is-strong">${fmt(lv)}</text>`);
  if (comp && !endLabels) {
    let cy = yOf(comp.values[last]) + 5;
    if (Math.abs(cy - (yOf(lv) + 5)) < 16) cy = yOf(lv) + 21; // keep clear of the main label
    out.push(`<text x="${xOf(last) + 10}" y="${cy}" class="chart-direct">${fmt(comp.values[last])}</text>`);
  }
  const low = first.values.reduce((m, v, i, a) => (v < a[m] ? i : m), 0);
  if (!endLabels) out.push(`<text x="${xOf(low)}" y="${yOf(first.values[low]) + 18}" text-anchor="middle" class="chart-value is-quiet">${fmt(first.values[low])}</text>`);

  // Hit areas, one per month, for the tooltip
  x.forEach((m, i) => {
    const each = (s) => (indexed
      ? fill(i === 0 ? chart.index.tipFirst : chart.index.tip, { name: s.name, value: fmt(s.raw[i]), change: change(s, i), first: x[0] })
      : `${s.name} ${fmt(s.values[i])}`);
    const tip = `${m} · ${series.map(each).join(' · ')}`;
    out.push(`<rect x="${xOf(i) - step / 2}" y="${padT}" width="${step}" height="${plotH}" fill="transparent" class="chart-hit" data-tip="${escAttr(tip)}"/>`);
  });

  const since = (s) => `${s.name} ${fill(chart.index?.change, { change: change(s, last), first: x[0] })} (${fmt(s.raw[0])} to ${fmt(s.raw[last])})`;
  const summary = indexed ? `${series.map(since).join('; ')}.` : `${first.name} by month, ${x[0]} to ${x[last]}: lowest ${fmt(Math.min(...first.values))} in ${x[low]}, latest ${fmt(lv)} in ${x[last]}${comp ? `; ${comp.name.toLowerCase()} ${fmt(comp.values[last])}` : ''}.`;
  return `<svg class="chart chart-line" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escAttr(summary)}">${out.join('')}</svg>`;
}
