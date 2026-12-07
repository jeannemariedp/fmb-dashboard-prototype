// Monthly bars with an optional comparison line, as hand-written SVG.
// Colours come from CSS custom properties. Editorial treatment: wide bars,
// no grid or y axis, direct labels for the peak, the low and the latest.

const fmt = (n) => n.toLocaleString('en-GB');

const ROLE = {
  accent: 'var(--chart-accent)',
  neutral: 'var(--chart-neutral)',
  muted: 'var(--chart-muted)',
  warning: 'var(--chart-warning)',
  'series-2': 'var(--chart-series-2)',
  'series-3': 'var(--chart-series-3)',
};

const TREATMENTS = {
  editorial: { h: 260, barShare: 0.7, radius: 6, grid: false, yAxis: 'none', neutral: 'var(--chart-neutral)', lineWidth: 2, labels: 'story' },
};

function niceMax(v) {
  const p = 10 ** Math.floor(Math.log10(v));
  const steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  return steps.map((s) => s * p).find((s) => s >= v);
}

function roundedTopRect(x, y, w, h, r) {
  r = Math.min(r, w / 2, h);
  if (r <= 0) return `M${x},${y + h}V${y}H${x + w}V${y + h}Z`;
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

export function barsLine(chart, { treatment = 'editorial', width = 960, unit = '', lastYear = 'Last year' } = {}) {
  const t = TREATMENTS[treatment];
  const { x, bars, line } = chart;
  const padL = t.yAxis === 'left' ? 48 : 8;
  const padR = t.yAxis === 'right' ? 48 : t.labels === 'story' ? (width < 560 ? 64 : 96) : 8;
  const padT = t.labels === 'none' ? 12 : 28;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = t.h - padT - padB;
  const all = [...bars.values, ...(line ? line.values : [])];
  const max = niceMax(Math.max(...all));
  const band = plotW / x.length;
  const bw = band * t.barShare;
  const yOf = (v) => padT + plotH - (v / max) * plotH;
  const cx = (i) => padL + band * i + band / 2;
  const last = bars.values.length - 1;
  const out = [];

  // Grid and y axis
  const ticks = 4;
  for (let k = 0; k <= ticks; k++) {
    const v = (max / ticks) * k;
    const y = yOf(v);
    if (t.grid || k === 0) {
      out.push(`<line x1="${padL}" x2="${width - padR}" y1="${y}" y2="${y}" stroke="var(--chart-grid)" stroke-width="1" ${k === 0 ? '' : 'stroke-dasharray="2 3"'}/>`);
    }
    if (t.yAxis !== 'none') {
      const tx = t.yAxis === 'left' ? padL - 8 : width - padR + 8;
      const anchor = t.yAxis === 'left' ? 'end' : 'start';
      out.push(`<text x="${tx}" y="${y + 4}" text-anchor="${anchor}" class="chart-tick">${fmt(v)}</text>`);
    }
  }

  // Bars, with a full-height hit area per month for the tooltip
  bars.values.forEach((v, i) => {
    const hi = bars.highlightLast && i === last;
    const fill = hi ? ROLE.accent : t.neutral;
    const y = yOf(v);
    const h = padT + plotH - y;
    const tip = `${x[i]} · ${fmt(v)} ${bars.name.toLowerCase()}${line ? ` · ${line.name.toLowerCase()} ${fmt(line.values[i])}` : ''}`;
    out.push(`<path d="${roundedTopRect(cx(i) - bw / 2, y, bw, h, t.radius)}" fill="${fill}" class="chart-bar"/>`);
    out.push(`<rect x="${padL + band * i}" y="${padT}" width="${band}" height="${plotH}" fill="transparent" class="chart-hit" data-tip="${tip}"/>`);
    // On narrow charts, label every other month (always the latest)
    if (band >= 30 || (last - i) % 2 === 0) {
      out.push(`<text x="${cx(i)}" y="${t.h - 8}" text-anchor="middle" class="chart-tick${hi ? ' is-strong' : ''}">${x[i]}</text>`);
    }
  });

  // Comparison line
  if (line) {
    const pts = line.values.map((v, i) => `${cx(i)},${yOf(v)}`).join(' ');
    const stroke = ROLE[line.color] || ROLE.muted;
    out.push(`<polyline points="${pts}" fill="none" stroke="${stroke}" stroke-width="${t.lineWidth}" ${line.dashed ? 'stroke-dasharray="5 4"' : ''} stroke-linejoin="round" stroke-linecap="round" pointer-events="none"/>`);
    if (t.labels !== 'none') {
      const lv = line.values[last];
      if (t.labels === 'story') {
        out.push(`<circle cx="${cx(last)}" cy="${yOf(lv)}" r="3" fill="${stroke}"/>`);
        out.push(`<text x="${cx(last) + bw / 2 + 10}" y="${yOf(lv) + 4}" class="chart-direct">${width < 560 ? '' : `${lastYear} `}${fmt(lv)}</text>`);
      }
    }
  }

  // Value labels
  if (t.labels === 'last') {
    const v = bars.values[last];
    out.push(`<text x="${cx(last)}" y="${yOf(v) - 8}" text-anchor="middle" class="chart-value">${fmt(v)}${unit}</text>`);
  }
  if (t.labels === 'story') {
    const v = bars.values[last];
    const peakPrev = bars.values.slice(0, last).reduce((m, val, i, a) => (val > a[m] ? i : m), 0);
    const low = bars.values.reduce((m, val, i, a) => (val < a[m] ? i : m), 0);
    // On narrow charts the month before the latest has no room for a label
    [peakPrev, low].filter((i) => !(width < 560 && i === last - 1)).forEach((i) => {
      out.push(`<text x="${cx(i)}" y="${yOf(bars.values[i]) - 8}" text-anchor="middle" class="chart-value is-quiet">${fmt(bars.values[i])}</text>`);
    });
    out.push(`<text x="${cx(last) + bw / 2 + 10}" y="${yOf(v) + 4}" class="chart-direct is-strong">${x[last]} ${fmt(v)}</text>`);
  }

  const summary = `${bars.name} by month, ${x[0]} to ${x[last]}: lowest ${fmt(Math.min(...bars.values))}, highest ${fmt(Math.max(...bars.values))}, latest ${fmt(bars.values[last])}${line ? `; ${line.name.toLowerCase()} ${fmt(line.values[last])} in ${x[last]}` : ''}.`;
  return `<svg class="chart chart-${treatment}" viewBox="0 0 ${width} ${t.h}" role="img" aria-label="${summary}">${out.join('')}</svg>`;
}
