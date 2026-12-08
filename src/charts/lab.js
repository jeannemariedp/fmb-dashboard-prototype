// Draft chart renderers for charts.html only (chart colour round, Dec 2026).
// The prototype doesn't draw these charts yet: stacked bars, donut, word
// cloud, two-scale charts and the target line are sketched here so their
// colours can be compared. Same Editorial treatment as bars-line.js and
// line.js (wide bars, rounded tops, no grid or y axis, direct labels).
// Colours are CSS custom properties only, set per option by the page.

const fmt = (n) => n.toLocaleString('en-GB');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function niceMax(v) {
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((s) => s * p).find((s) => s >= v);
}

function roundedTopRect(x, y, w, h, r) {
  r = Math.min(r, w / 2, h);
  if (r <= 0) return `M${x},${y + h}V${y}H${x + w}V${y + h}Z`;
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

const monthTicks = (x, cx, h, band) => x.map((m, i) => ((band >= 30 || (x.length - 1 - i) % 2 === 0)
  ? `<text x="${cx(i)}" y="${h - 8}" text-anchor="middle" class="chart-tick${i === x.length - 1 ? ' is-strong' : ''}">${esc(m)}</text>` : '')).join('');

/**
 * Bars and a line, each on its own scale, with no axis numbers: the line is
 * read from its direct label. bars.fill / bars.latestFill / line.stroke are CSS values.
 */
export function dualBarsLine(chart, { width = 400, height = 240, barFill, latestFill, lineStroke, lineWidth = 2.5, dashed = false } = {}) {
  const { x, bars, line } = chart;
  const padL = 8; const padR = width < 560 ? 84 : 110; const padT = 28; const padB = 28;
  const plotW = width - padL - padR; const plotH = height - padT - padB;
  const band = plotW / x.length; const bw = band * 0.7;
  const bMax = niceMax(Math.max(...bars.values)) * 1.15;
  const lMax = niceMax(Math.max(...line.values));
  const cx = (i) => padL + band * i + band / 2;
  const yB = (v) => padT + plotH - (v / bMax) * plotH;
  const yL = (v) => padT + plotH - (v / lMax) * plotH;
  const last = x.length - 1;
  const out = [`<line x1="${padL}" x2="${width - padR}" y1="${padT + plotH}" y2="${padT + plotH}" stroke="var(--chart-grid)"/>`];
  bars.values.forEach((v, i) => {
    out.push(`<path d="${roundedTopRect(cx(i) - bw / 2, yB(v), bw, padT + plotH - yB(v), 6)}" fill="${i === last && latestFill ? latestFill : barFill}" class="chart-bar"/>`);
    out.push(`<rect x="${padL + band * i}" y="${padT}" width="${band}" height="${plotH}" fill="transparent" class="chart-hit" data-tip="${esc(`${x[i]} · ${v} ${bars.name.toLowerCase()} · ${line.name.toLowerCase()} ${fmt(line.values[i])}`)}"/>`);
  });
  out.push(monthTicks(x, cx, height, band));
  const pts = line.values.map((v, i) => `${cx(i)},${yL(v)}`).join(' ');
  out.push(`<polyline points="${pts}" fill="none" stroke="${lineStroke}" stroke-width="${lineWidth}" ${dashed ? 'stroke-dasharray="5 4"' : ''} stroke-linejoin="round" stroke-linecap="round" pointer-events="none"/>`);
  out.push(`<circle cx="${cx(last)}" cy="${yL(line.values[last])}" r="3.5" fill="${lineStroke}"/>`);
  const tx = cx(last) + bw / 2 + 10;
  out.push(`<text x="${tx}" y="${yL(line.values[last]) - 2}" class="chart-direct">${esc(line.name)}</text>`);
  out.push(`<text x="${tx}" y="${yL(line.values[last]) + 14}" class="chart-direct is-name-strong">${fmt(line.values[last])}</text>`);
  out.push(`<text x="${tx}" y="${yB(bars.values[last]) + 4}" class="chart-direct">${esc(x[last])} +${fmt(bars.values[last])}</text>`);
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(`${bars.name} by month and ${line.name.toLowerCase()}, latest ${fmt(line.values[last])}`)}">${out.join('')}</svg>`;
}

/**
 * Lines with a name and value at each line's end, nudged apart. With
 * shared: false each line has its own scale (the two-scale option).
 * series: [{ name, values, stroke, dashed, main }]
 */
export function lines(chart, { width = 400, height = 240, shared = true, unit = '' } = {}) {
  const { x, series, bands = [] } = chart;
  const padL = 12; const padR = width < 560 ? 96 : 116; const padT = 28; const padB = 28;
  const plotW = width - padL - padR; const plotH = height - padT - padB;
  const step = plotW / (x.length - 1);
  const xOf = (i) => padL + step * i;
  const last = x.length - 1;
  const sharedMax = chart.yMax ?? niceMax(Math.max(...series.flatMap((s) => s.values)));
  const out = [];
  bands.forEach((b) => {
    const x0 = Math.max(padL, xOf(b.from)); const x1 = Math.min(width - padR, xOf(b.to));
    out.push(`<rect x="${x0}" y="${padT - 20}" width="${x1 - x0}" height="${plotH + 20}" fill="var(--chart-band)"/>`);
    if (b.name) out.push(`<text x="${x0 + 6}" y="${padT - 6}" class="chart-tick">${esc(b.name)}</text>`);
  });
  out.push(`<line x1="${padL}" x2="${width - padR}" y1="${padT + plotH}" y2="${padT + plotH}" stroke="var(--chart-grid)"/>`);
  out.push(monthTicks(x, xOf, height, step));
  const ends = [];
  [...series].reverse().forEach((s) => {
    const max = shared ? sharedMax : niceMax(Math.max(...s.values));
    const yOf = (v) => padT + plotH - (v / max) * plotH;
    out.push(`<polyline points="${s.values.map((v, i) => `${xOf(i)},${yOf(v)}`).join(' ')}" fill="none" stroke="${s.stroke}" stroke-width="${s.main ? 2.5 : 2}" ${s.dashed ? 'stroke-dasharray="5 4"' : ''} stroke-linejoin="round" stroke-linecap="round"/>`);
    out.push(`<circle cx="${xOf(last)}" cy="${yOf(s.values[last])}" r="${s.main ? 4 : 3}" fill="${s.stroke}"/>`);
    ends.push({ s, y: yOf(s.values[last]) });
  });
  // Nudge the end labels apart: each is two lines, about 32px tall
  ends.sort((a, b) => a.y - b.y);
  for (let k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 32) ends[k].y = ends[k - 1].y + 32;
  const over = ends.length ? ends[ends.length - 1].y - (padT + plotH) : 0;
  if (over > 0) ends.forEach((e) => { e.y -= over; });
  ends.forEach(({ s, y }) => {
    out.push(`<text x="${xOf(last) + 10}" y="${y - 3}" class="chart-direct${s.main ? ' is-name-strong' : ''}">${esc(s.name)}</text>`);
    out.push(`<text x="${xOf(last) + 10}" y="${y + 13}" class="chart-direct${s.main ? ' is-strong' : ''}">${fmt(Math.round(s.values[last]))}${unit}</text>`);
  });
  x.forEach((m, i) => {
    const tip = `${m} · ${series.map((s) => `${s.name} ${fmt(Math.round(s.values[i]))}${unit}`).join(' · ')}`;
    out.push(`<rect x="${xOf(i) - step / 2}" y="${padT}" width="${step}" height="${plotH}" fill="transparent" class="chart-hit" data-tip="${esc(tip)}"/>`);
  });
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(series.map((s) => s.name).join(', '))} by month">${out.join('')}</svg>`;
}

/**
 * Adds a target line to an SVG drawn by line.js (same geometry), under the
 * series. style: { stroke, width, dash, label }.
 */
export function withTarget(svg, chart, { width, height = 240 }, style) {
  const narrow = width < 560;
  const padL = 12; const padR = chart.labels === 'end' ? (narrow ? 76 : 96) : narrow ? 44 : 64;
  const padT = 28; const plotH = height - padT - 28;
  const y = padT + plotH - (chart.targetLine.value / chart.yMax) * plotH;
  const line = `<line x1="${padL}" x2="${width - padR}" y1="${y}" y2="${y}" stroke="${style.stroke}" stroke-width="${style.width}" ${style.dash ? `stroke-dasharray="${style.dash}"` : ''}/>`
    + `<text x="${padL + 4}" y="${y - 6}" class="chart-direct${style.strong ? ' is-name-strong' : ''}">${esc(chart.targetLine.name)} ${chart.targetLine.value}${chart.unit ?? ''}</text>`;
  const at = svg.indexOf('<polyline');
  return svg.slice(0, at) + line + svg.slice(at);
}

/** Swaps the seasonal band's flat fill for a hatched pattern. */
export function hatchBands(svg, id) {
  const defs = `<defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="var(--card)"/><line x1="0" y1="0" x2="0" y2="6" stroke="var(--chart-band-line)" stroke-width="2"/></pattern></defs>`;
  return svg.replace(/(<svg[^>]*>)/, `$1${defs}`).replaceAll('fill="var(--chart-band)"', `fill="url(#${id})"`);
}

/**
 * Stacked monthly bars. groups: [{ name, values, fill }] bottom to top.
 * labelTop: how many of the bottom groups get a direct label at the right.
 */
export function stackedBars({ x, groups, yMax }, { width = 400, height = 240, labels = true } = {}) {
  const padL = 8; const padR = labels ? (width < 560 ? 92 : 110) : 8; const padT = 16; const padB = 28;
  const plotW = width - padL - padR; const plotH = height - padT - padB;
  const band = plotW / x.length; const bw = band * 0.7;
  const totals = x.map((_, i) => groups.reduce((s, g) => s + g.values[i], 0));
  const max = yMax ?? niceMax(Math.max(...totals));
  const h = (v) => (v / max) * plotH;
  const cx = (i) => padL + band * i + band / 2;
  const out = [`<line x1="${padL}" x2="${width - padR}" y1="${padT + plotH}" y2="${padT + plotH}" stroke="var(--chart-grid)"/>`];
  x.forEach((m, i) => {
    let base = padT + plotH;
    groups.forEach((g, k) => {
      const gh = h(g.values[i]);
      const top = k === groups.length - 1;
      // a 2px card-coloured gap between segments
      const y = base - gh;
      out.push(top
        ? `<path d="${roundedTopRect(cx(i) - bw / 2, y, bw, Math.max(gh - 1, 0), 5)}" fill="${g.fill}" stroke="var(--card)" stroke-width="1"/>`
        : `<rect x="${cx(i) - bw / 2}" y="${y}" width="${bw}" height="${gh}" fill="${g.fill}" stroke="var(--card)" stroke-width="1"/>`);
      base = y;
    });
    const tip = `${m} · ${groups.map((g) => `${g.name} ${Math.round(g.values[i])}`).join(' · ')}`;
    out.push(`<rect x="${padL + band * i}" y="${padT}" width="${band}" height="${plotH}" fill="transparent" class="chart-hit" data-tip="${esc(tip)}"/>`);
  });
  out.push(monthTicks(x, cx, height, band));
  if (labels) {
    // Direct labels for the named groups, beside the last bar, nudged apart
    const last = x.length - 1;
    let base = padT + plotH;
    const marks = [];
    groups.forEach((g) => {
      const gh = h(g.values[last]);
      if (g.label !== false) marks.push([g, base - gh / 2]);
      base -= gh;
    });
    for (let k = 1; k < marks.length; k++) if (marks[k - 1][1] - marks[k][1] < 13) marks[k][1] = marks[k - 1][1] - 13;
    marks.forEach(([g, y]) => out.push(`<text x="${cx(last) + bw / 2 + 8}" y="${y + 4}" class="chart-direct${g.strong ? ' is-name-strong' : ''}">${esc(g.name)}</text>`));
  }
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Recipes loaded per month, by category">${out.join('')}</svg>`;
}

/** Donut with a centre total and a gap between slices. slices: [{ name, value, fill }]. */
export function donut({ slices, centre }, { size = 200 } = {}) {
  const total = slices.reduce((s, d) => s + d.value, 0);
  const r = size / 2 - 4; const ri = r * 0.62; const c = size / 2;
  let a0 = -Math.PI / 2;
  const pt = (a, rad) => `${c + rad * Math.cos(a)},${c + rad * Math.sin(a)}`;
  const out = slices.map((d) => {
    const a1 = a0 + (d.value / total) * Math.PI * 2;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const path = `M${pt(a0, r)}A${r},${r} 0 ${large} 1 ${pt(a1, r)}L${pt(a1, ri)}A${ri},${ri} 0 ${large} 0 ${pt(a0, ri)}Z`;
    a0 = a1;
    return `<path d="${path}" fill="${d.fill}" stroke="var(--card)" stroke-width="2" class="chart-hit" data-tip="${esc(`${d.name} · ${d.value} recipes · ${Math.round((d.value / total) * 100)}%`)}"/>`;
  });
  out.push(`<text x="${c}" y="${c + 2}" text-anchor="middle" class="donut-total">${esc(centre[0])}</text>`);
  out.push(`<text x="${c}" y="${c + 20}" text-anchor="middle" class="chart-tick">${esc(centre[1])}</text>`);
  return `<svg class="chart chart-donut" viewBox="0 0 ${size} ${size}" role="img" aria-label="Share of library by category">${out.join('')}</svg>`;
}

/** The list beside the donut: key, name, share. */
export function donutList(slices) {
  const total = slices.reduce((s, d) => s + d.value, 0);
  return `<ul class="donut-list">${slices.map((d) => `<li${d.strong ? ' class="is-strong"' : ''}><span class="key" style="background:${d.fill}"></span><span>${esc(d.name)}</span><span class="num">${Math.round((d.value / total) * 100)}%</span></li>`).join('')}</ul>`;
}

/**
 * Word cloud as wrapped text: size carries the number of searches.
 * colour(term, index) returns { color, cls } per term.
 */
export function wordCloud(terms, colour) {
  const max = Math.max(...terms.map((t) => t.searches));
  const sorted = [...terms];
  // Biggest in the middle: interleave around the centre
  const order = [];
  sorted.forEach((t, i) => (i % 2 ? order.push(t) : order.unshift(t)));
  return `<div class="cloud" role="img" aria-label="Top search terms, sized by searches">${order.map((t) => {
    const k = Math.sqrt(t.searches / max);
    const i = terms.indexOf(t);
    const { color, cls = '' } = colour(t, i);
    return `<span class="cloud-term ${cls}" style="font-size: calc(var(--text-sm) + ${k.toFixed(3)} * (var(--h1-size) - var(--text-sm))); color: ${color}" data-tip="${esc(`${t.term} · ${fmt(t.searches)} searches${t.noResults ? ' · no results' : ''}`)}" tabindex="0">${esc(t.term)}</span>`;
  }).join(' ')}</div>`;
}
