// charts.html · chart colour round (exploration only, not the prototype).
// Every option is the same chart and data with a few chart tokens overridden
// on its wrapper, so the colours stay mixes of styles/tokens.css. Charts the
// prototype already draws use its real code (bars-line.js, line.js); the
// rest use the draft renderers in charts/lab.js.

import { barsLine } from './charts/bars-line.js';
import { lineChart } from './charts/line.js';
import { lines, dualBarsLine, withTarget, hatchBands, stackedBars, donut, donutList, wordCloud } from './charts/lab.js';
import { wireTooltips } from './ui.js';
import { setUI, legend } from './render/components.js';

// ---------- Colour helpers (CSS values only; no raw colours) ----------

const v = (t) => `var(--${t})`;
const mix = (t, pct, base = 'card') => `color-mix(in srgb, var(--${t}) ${pct}%, var(--${base}))`;
const styleOf = (vars = {}) => Object.entries(vars).map(([k, val]) => `${k}: ${val}`).join('; ');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- Sections and options ----------

function sections(d) {
  const pop = d.dashboards['recipe-popularity'].hero;
  const load = d.dashboards['recipe-loading'].hero.chart;
  const md = d.drawers['most-downloaded'];
  const rec = md.recipes.find((r) => r.slug === md.defaultRecipe);
  const region = 'London';
  const bands = md.chart.bands;
  const impact = d.drawers['impact-areas'].chart;
  const trending = d.drawers.trending.chart;
  const plant = d.drawers['plant-based'].chart;
  const cat = d.drawers['category-mix'].chart;
  const cloud = d.dashboards['search-findings'].hero.chart;

  // ---- 1 · Hero bars: latest highlight and dashed comparison
  const hero = (w) => `${legend([[pop.chart.bars.name, 'neutral'], ['Dec (latest)', 'accent'], [pop.chart.line.name, 'dashed']])}${barsLine(pop.chart, { width: w, lastYear: d.meta.ui.lastYear })}`;
  const heroSw = [
    ['Bars', v('chart-neutral'), 'fill'],
    ['Latest bar', v('chart-accent'), 'mark'],
    ['Last year (dashed)', v('chart-muted'), 'mark'],
    ['Chart labels', v('chart-label'), 'text'],
    ['Latest callout', v('chart-label-accent'), 'text'],
  ];

  // ---- 2 · Bars with a running total
  const loadSw = (bar, latest, line) => [['Bars', bar, bar.includes('neutral') ? 'fill' : 'mark'], ...(latest ? [['Latest bar', latest, 'mark']] : []), ['Running total', line, 'mark'], ['Chart labels', v('chart-label'), 'text']];

  // ---- 3 · Region against all regions
  const regionSeries = rec.series.region;
  const allSeries = rec.series.all;
  const share = regionSeries.map((n, i) => (n / allSeries[i]) * 100);
  const idx = (s) => s.map((n) => (n / s[0]) * 100);
  const regionSw = (allDashed) => [
    [region, v('chart-accent'), 'mark'],
    [`All regions${allDashed ? ' (dashed)' : ''}`, v('chart-muted'), 'mark'],
    ['Winter band', v('chart-band'), 'fill'],
    ['End labels', v('chart-label'), 'text'],
  ];

  // ---- 4 · Three series
  const three = (w) => `
    <p class="opt-sub">Impact areas · ${esc(impact.title)}</p>
    ${lines({ x: impact.x, yMax: impact.yMax, series: impact.series.map((s, k) => ({ name: s.name, values: s.values, stroke: v(['chart-accent', 'chart-series-2', 'chart-series-3'][k]), main: k === 0 })) }, { width: w, height: 220 })}
    <p class="opt-sub">Trending · ${esc(trending.title)}</p>
    ${lines({ x: trending.x, yMax: trending.yMax, series: trending.series.map((s, k) => ({ name: s.name, values: s.values, stroke: v(['chart-accent', 'chart-series-2', 'chart-series-3'][k]), main: k === 0 })) }, { width: w, height: 220 })}`;
  const threeSw = [
    ['Series 1', v('chart-accent'), 'mark'],
    ['Series 2', v('chart-series-2'), 'mark'],
    ['Series 3', v('chart-series-3'), 'mark'],
    ['End labels', v('chart-label'), 'text'],
  ];
  const threeSep = [v('chart-accent'), v('chart-series-2'), v('chart-series-3')];

  // ---- 5 · Target line and seasonal band
  const refs = (style) => (w) => {
    let p = lineChart({ ...plant, series: plant.series }, { width: w, height: 220 });
    p = withTarget(p, plant, { width: w, height: 220 }, style);
    let m = lineChart({ ...md.chart, labels: 'end', series: [{ name: region, values: regionSeries, color: 'accent' }, { name: 'All regions', values: allSeries, color: 'muted', dashed: true }] }, { width: w, height: 220 });
    if (style.hatch) m = hatchBands(m, `hatch-${style.hatch}`);
    return `<p class="opt-sub">Plant-based · ${esc(plant.title)}</p>${p}<p class="opt-sub">Most downloaded · ${esc(md.chart.title)}</p>${m}`;
  };
  const refSw = (target, band) => [['Target line', target, 'mark'], ['Seasonal band', band, 'fill'], ['Data line', v('chart-accent'), 'mark'], ['Target label', v('chart-label'), 'text']];

  // ---- 6 · Category mix
  const cats = cat.bar.series;
  const slices = cat.donut.slices;
  const topN = 5;
  const catGroups = (fills, { top5 = false, highlight = null } = {}) => {
    if (top5) {
      const head = cats.slice(0, topN).map((s, k) => ({ name: s.name, values: s.values, fill: fills[k] }));
      const rest = cats.slice(topN);
      const other = { name: `Other (${rest.length})`, values: cat.bar.x.map((_, i) => rest.reduce((t, s) => t + s.values[i], 0)), fill: fills[topN] };
      return [...head, other];
    }
    return cats.map((s, k) => ({ name: s.name, values: s.values, fill: fills[k], label: highlight == null ? k < 5 : k === highlight, strong: k === highlight }));
  };
  const catSlices = (fills, opts = {}) => {
    if (opts.top5) {
      const head = slices.slice(0, topN).map((s, k) => ({ name: s.name, value: s.recipes, fill: fills[k] }));
      const rest = slices.slice(topN);
      return [...head, { name: `Other (${rest.map((s) => s.name).join(', ')})`, value: rest.reduce((t, s) => t + s.recipes, 0), fill: fills[topN] }];
    }
    return slices.map((s, k) => ({ name: s.name, value: s.recipes, fill: fills[k], strong: k === opts.highlight }));
  };
  const catChart = (fills, opts) => (w) => `
    <p class="opt-sub">Bar · ${esc(cat.bar.title)}</p>
    ${stackedBars({ x: cat.bar.x, yMax: cat.bar.yMax, groups: catGroups(fills, opts) }, { width: w, height: 240 })}
    <p class="opt-sub">Donut · ${esc(cat.donut.title)}</p>
    <div class="donut-row">${donut({ slices: catSlices(fills, opts), centre: cat.donut.centre }, { size: 180 })}${donutList(catSlices(fills, opts))}</div>`;
  const top5Fills = [v('secondary'), v('primary'), mix('primary', 60), mix('primary', 35), mix('primary', 15), mix('muted-foreground', 60)];
  const rampFills = [v('secondary'), mix('secondary', 70, 'primary'), v('primary'), mix('primary', 78), mix('primary', 58), mix('primary', 40), mix('primary', 24),
    mix('muted-foreground', 85), mix('muted-foreground', 62), mix('muted-foreground', 42), mix('muted-foreground', 24)];
  const mixedFills = [v('secondary'), mix('primary', 15), v('pink-solid'), v('pink'), v('brand'), mix('muted-foreground', 60)];
  const greyFills = cats.map((_, k) => (k === 0 ? v('primary') : mix('muted-foreground', 34)));
  const fillSw = (fills, names, marks = 2) => fills.map((f, k) => [names[k], f, k < marks ? 'mark' : 'fill']);

  // ---- 7 · Word cloud
  const topIdx = cloud.highlightTop;
  const cloudSw = (top, rest) => [['Top terms (large text)', top, 'large'], ['Other terms', rest, 'text'], ['No results', v('cloud-nores'), 'text']];

  // ---- 8 · Deltas, table values, highlighted row
  const lb = md.recipes.slice(0, 5);
  const tr = d.drawers.trending.table;
  const bnf = d.drawers.bnf.table;

  const secs = [
    {
      id: 'bars-latest', title: 'Bars with the latest bar highlighted',
      where: 'Recipe popularity hero (in review v1). Also Beans is How and Most added to menus drawers.',
      question: 'Is one teal highlight on grey bars the rule for “latest value” everywhere?',
      notes: [
        'The grey bars are context, not the data you read off: the labels, tooltip and text alternative carry the numbers. At 24% they are 1.3:1 on white, so on a projector they nearly vanish.',
        'The dashed line is the comparison, so it must stay readable where it crosses the grey bars.',
      ],
      options: [
        { name: 'As now', now: true, blurb: 'Pale grey bars (24%), teal latest bar, dashed grey last year.', vars: {}, swatches: heroSw, render: hero },
        { name: 'Firmer grey, darker dash', rec: true, blurb: 'Bars at 45% grey; the dashed line uses the darker label grey so it holds up over the bars and on a projector.', vars: { '--chart-neutral': mix('muted-foreground', 45), '--chart-muted': v('muted-foreground-text') }, swatches: heroSw, render: hero },
        { name: 'One hue', blurb: 'Pale teal bars with a full teal latest bar. Calm, but teal then means “bar” as well as “latest”.', vars: { '--chart-neutral': mix('primary', 24), '--chart-muted': v('muted-foreground-text') }, swatches: heroSw, render: hero },
        { name: 'Pale pink bars', pink: true, blurb: 'The context bars in the pale pink of the card chips, teal latest bar, darker dash. Warmer, and teal still stands out.', vars: { '--chart-neutral': v('pink'), '--chart-muted': v('muted-foreground-text') }, swatches: heroSw, render: hero },
      ],
      decision: { q: 'Latest value: one teal bar on grey, everywhere?', a: 'Yes, with firmer grey bars (45%) and the darker dash', why: 'Teal keeps one meaning (“look here”) across every dashboard, and the firmer grey and darker dash survive a projector.' },
    },
    {
      id: 'bars-total', title: 'Bars with a running total',
      where: 'Recipe loading hero (after the review).',
      question: 'Two measures on one chart: which gets the colour?',
      notes: [
        'The real chart code draws both on one scale, so the running total (250) squashes the monthly bars (12–30) to the bottom: see “As the code draws it now”.',
        'The other options give each measure its own scale but show no axis numbers: the total is read from its end label, so the two scales can’t be misread against each other.',
      ],
      options: [
        { name: 'As the code draws it now', now: true, blurb: 'One scale: the bars are flattened. Teal line, grey bars, as in the data.', vars: {}, swatches: loadSw(v('chart-neutral'), null, v('chart-accent')), render: (w) => barsLine({ ...load, bars: { ...load.bars } }, { width: w }) },
        { name: 'Line gets the colour', blurb: 'The total is the story: teal line over grey bars.', vars: {}, swatches: loadSw(v('chart-neutral'), null, v('chart-accent')), render: (w) => dualBarsLine(load, { width: w, barFill: v('chart-neutral'), lineStroke: v('chart-accent') }) },
        { name: 'Bars get the colour', blurb: 'Monthly loading is the activity: teal bars, dark grey total.', vars: {}, swatches: loadSw(v('chart-accent'), null, v('muted-foreground-text')), render: (w) => dualBarsLine(load, { width: w, barFill: v('chart-accent'), lineStroke: v('muted-foreground-text') }) },
        { name: 'Same rule as the hero', blurb: 'Grey bars with a teal latest bar (as on Recipe popularity); the total is a solid dark grey line, named at its end.', vars: { '--chart-neutral': mix('muted-foreground', 45) }, swatches: loadSw(v('chart-neutral'), v('chart-accent'), v('muted-foreground-text')), render: (w) => dualBarsLine(load, { width: w, barFill: v('chart-neutral'), latestFill: v('chart-accent'), lineStroke: v('muted-foreground-text') }) },
        { name: 'Pink running total', pink: true, rec: true, blurb: 'As 2d (grey bars, teal latest bar), with the running total in the solid pink.', vars: { '--chart-neutral': mix('muted-foreground', 45) }, swatches: loadSw(v('chart-neutral'), v('chart-accent'), v('pink-solid')), render: (w) => dualBarsLine(load, { width: w, barFill: v('chart-neutral'), latestFill: v('chart-accent'), lineStroke: v('pink-solid') }) },
      ],
      decision: { q: 'Recipe loading: which measure gets the colour?', a: 'Teal on the latest bar only, the running total in the solid pink (2e)', why: 'Keeps the one teal rule from the hero, and pink sets the total apart from the grey bars and labels. With Rose the line falls below 3:1: use 2d then.' },
    },
    {
      id: 'region', title: 'Selected region against all regions',
      where: 'Most downloaded drawer (in review v1). Smoky bean chilli, London.',
      question: 'London sits low and flat because all regions is 3–4 times bigger. Which way of drawing it shows how London is doing?',
      notes: [
        'Colour is the same in every option: London in teal, all regions in grey. Options 2–4 also make “All regions” dashed, as it’s the comparison.',
        'The drawer’s three summary numbers and the leaderboard keep the real download counts in every option, so the chart is free to show the shape.',
      ],
      options: [
        { name: 'Total, as now', now: true, blurb: 'Real counts on one scale. Honest, but London’s shape is hard to see.', vars: {}, swatches: regionSw(false), render: (w) => lineChart({ ...md.chart, series: [{ name: region, values: regionSeries, color: 'accent' }, { name: 'All regions', values: allSeries, color: 'muted' }] }, { width: w, height: 240 }) },
        { name: 'London’s share of the total', blurb: 'One line: the % of all downloads that came from London. Answers “is London gaining?”, but loses the seasonal shape.', vars: {}, swatches: regionSw(false).filter((s) => !s[0].startsWith('All')), render: (w) => lines({ x: md.chart.x, bands, yMax: 50, series: [{ name: `${region} share`, values: share, stroke: v('chart-accent'), main: true }] }, { width: w, height: 240, unit: '%' }) },
        { name: 'Two scales', blurb: 'Each line fills the height. The shapes compare well, but the lines’ crossing points mean nothing, which is easy to misread.', vars: {}, swatches: regionSw(true), render: (w) => lines({ x: md.chart.x, bands, series: [{ name: region, values: regionSeries, stroke: v('chart-accent'), main: true }, { name: 'All regions', values: allSeries, stroke: v('chart-muted'), dashed: true }] }, { width: w, height: 240, shared: false }) },
        { name: 'Both indexed to January', rec: true, blurb: 'January = 100 for both lines, so they share one honest scale and the shapes sit together. End labels read as “vs January”.', vars: {}, swatches: regionSw(true), render: (w) => lines({ x: md.chart.x, bands, series: [{ name: region, values: idx(regionSeries), stroke: v('chart-accent'), main: true }, { name: 'All regions', values: idx(allSeries), stroke: v('chart-muted'), dashed: true }] }, { width: w, height: 240 }) },
      ],
      decision: { q: 'Most downloaded chart: total, share, two scales or indexed?', a: 'Indexed to the first month, All regions dashed', why: 'One honest scale where both shapes are visible; the real counts stay in the summary numbers and leaderboard.' },
    },
    {
      id: 'three', title: 'A line with three series',
      where: 'Impact areas and Trending drawers (after the review).',
      question: 'Teal, dark teal and burgundy may be too similar, and burgundy is close to the text colour. Which set can be told apart?',
      notes: [
        'Without the pink, only teal, burgundy and grey are available (status colours can’t be a series). Grey and teal collapse for protanopia (ΔE 2–5), so 4b separates two teals by lightness. With the raspberry pink, 4d gets three hues that all pass.',
        'Every line is named at its end, so colour never has to identify a line on its own. No legend.',
        'The “worst pair” line under each option is the OKLab ΔE (×100) of the closest two lines. Aim for 8+ under colour-blindness and 15+ with normal vision.',
      ],
      options: [
        { name: 'As now', now: true, blurb: 'Teal, dark teal, burgundy. Passes, but only just (15 in normal vision), and burgundy reads as text.', vars: {}, swatches: threeSw, separate: threeSep, render: three },
        { name: 'Spread the lightness', blurb: 'Dark teal for the main line, a light teal (80%) and burgundy. Each line has its own lightness, so it holds up in greyscale too.', vars: { '--chart-accent': v('secondary'), '--chart-series-2': mix('primary', 80), '--chart-series-3': v('brand') }, swatches: threeSw, separate: threeSep, render: three },
        { name: 'One focus, two greys', blurb: 'Teal for the line that matters; the others in two greys, named at their ends. Good for Trending, weak for Impact areas, where all three matter.', vars: { '--chart-series-2': v('muted-foreground-text'), '--chart-series-3': v('muted-foreground') }, swatches: threeSw, separate: threeSep, render: three },
        { name: 'Teal, pink, burgundy', pink: true, rec: true, blurb: 'Three hues instead of two teals: teal for the main line, the solid pink, and burgundy as the dark one.', vars: { '--chart-series-2': v('pink-solid'), '--chart-series-3': v('brand') }, swatches: threeSw, separate: threeSep, render: three },
      ],
      decision: { q: 'Three-series lines: which set?', a: 'Teal, raspberry pink, burgundy (4d), all named at their ends', why: 'Three hues read at a glance and pass every check. Without the pink, 4b (two teals and burgundy) is the fallback.' },
    },
    {
      id: 'refs', title: 'A target line and a seasonal band',
      where: 'Plant-based (target 50%) and Most downloaded (winter season) drawers.',
      question: 'How do they show without competing with the data?',
      notes: [
        'Dashes are kept for comparisons (last year, all regions), so a target needs another style, or it reads as a second series.',
        'The band is a background: it needs its label, not contrast. But at 8% it disappears on a projector.',
      ],
      options: [
        { name: 'Quiet', now: true, blurb: 'Band as now (8% grey). Target as a dashed grey line, like a comparison.', vars: {}, swatches: refSw(v('chart-muted'), v('chart-band')), render: refs({ stroke: v('chart-muted'), width: 1.5, dash: '5 4' }) },
        { name: 'Thin rule, firmer band', blurb: 'Target as a 1px solid dark grey rule with its label; band at 14% (--muted). Nothing dashed but the comparison.', vars: { '--chart-band': v('muted') }, swatches: refSw(v('muted-foreground-text'), v('muted')), render: refs({ stroke: v('muted-foreground-text'), width: 1 }) },
        { name: 'Dotted target, hatched band', blurb: 'A dotted target and a hatched band: both survive greyscale and a projector, but the hatching is busy behind a line.', vars: { '--chart-band-line': mix('muted-foreground', 22) }, swatches: refSw(v('muted-foreground'), mix('muted-foreground', 22)), render: refs({ stroke: v('muted-foreground'), width: 2, dash: '1 4', hatch: 'e3' }) },
        { name: 'Pale pink band', pink: true, rec: true, blurb: 'The winter band in the pale pink, with the thin target rule from 5b. A little warmth behind the data, still a background.', vars: { '--chart-band': v('pink') }, swatches: refSw(v('muted-foreground-text'), v('pink')), render: refs({ stroke: v('muted-foreground-text'), width: 1 }) },
      ],
      decision: { q: 'Target and seasonal band: which style?', a: 'Thin solid rule for the target, winter band in the pale pink (5d)', why: 'Dashes keep one meaning (comparison); the pale pink band adds warmth and stays a background.' },
    },
    {
      id: 'categories', title: 'Stacked bars and a donut with 11 categories',
      where: 'Category mix drawer, Bar and Donut (after the review).',
      question: 'Eleven categories can’t each get a colour from our hues. Which way round?',
      notes: [
        'Segments and slices have a 2px white gap, so neighbours never rely on colour alone.',
        'The list beside the donut and the drawer table give every category’s share, so the chart only has to show the big picture.',
        'Pale segments are below 3:1. That’s accepted here only because the gaps, labels and table carry the values.',
        'The teal steps are one hue in order, so the check is between neighbours, aiming for 8+ in every view (15+ is for unrelated series).',
      ],
      options: [
        { name: 'Top 5 + Other', blurb: 'Five teal steps, darkest for the biggest, and the six small categories folded into a mid-grey “Other”. Every neighbour clears 8 under colour-blindness.', vars: {}, swatches: fillSw(top5Fills, ['Mains', 'Sides', 'Breakfast', 'Soups', 'Salads', 'Other']), separate: top5Fills, adjacent: true, render: catChart(top5Fills, { top5: true }) },
        { name: 'One teal ramp', now: 'Spec default', blurb: 'Eleven steps: teals, then greys, darkest to lightest. Neighbours blur together, especially in the greys.', vars: {}, swatches: fillSw(rampFills, cats.map((s) => s.name)), separate: rampFills, adjacent: true, render: catChart(rampFills, {}) },
        { name: 'Grey with one highlighted', blurb: 'Everything grey, one category in teal (here Mains). Best when the drawer is about one category; the highlight could follow the table row.', vars: {}, swatches: fillSw([greyFills[0], greyFills[1]], ['Highlighted', 'The rest'], 1), render: catChart(greyFills, { highlight: 0 }) },
        { name: 'Teal and pink, top 5 + Other', pink: true, rec: true, blurb: 'Top 5 + Other again: dark teal, pale teal, solid pink, pale pink, burgundy, grey Other. Each neighbour changes hue and lightness, so it holds with either pink.', vars: {}, swatches: fillSw(mixedFills, ['Mains', 'Sides', 'Breakfast', 'Soups', 'Salads', 'Other'], 1), separate: mixedFills, adjacent: true, render: catChart(mixedFills, { top5: true }) },
      ],
      decision: { q: 'Category mix: top 5 + Other, one ramp, or grey with one highlighted?', a: 'Top 5 + Other in teal and pink (6d): dark teal, pale teal, solid pink, pale pink, burgundy, grey', why: 'The best-separated set on the page (ΔE 44+ with Raspberry, 19+ with Rose); the table still lists all 11.' },
    },
    {
      id: 'cloud', title: 'The word cloud',
      where: 'Search findings hero (after the review).',
      question: 'Size carries the meaning. Does colour mark the top terms and the no-result terms, or only the no-result terms?',
      notes: [
        'The spec’s orange (--status-warning) is 2.7:1 on white, below 3:1 even for large text, so no-result terms need the darker warning text and a second signal (a dashed underline).',
        'The top terms are already the biggest words, so colouring them repeats what size says.',
      ],
      options: [
        { name: 'As the spec says', now: 'Spec default', blurb: 'Top 3 in teal, no-result terms in orange, the rest in text colour.', vars: { '--cloud-nores': v('status-warning') }, swatches: cloudSw(v('primary'), v('foreground')), render: () => wordCloud(cloud.terms, (t, i) => ({ color: t.noResults ? v('cloud-nores') : i < topIdx ? v('primary') : v('foreground') })) },
        { name: 'Size only, no results marked', rec: true, blurb: 'Every term in text colour; no-result terms in warning text with a dashed underline. Colour means one thing: “found nothing”.', vars: { '--cloud-nores': v('status-warning-text') }, swatches: cloudSw(v('foreground'), v('foreground')), render: () => wordCloud(cloud.terms, (t) => ({ color: t.noResults ? v('cloud-nores') : v('foreground'), cls: t.noResults ? 'is-nores' : '' })) },
        { name: 'Burgundy top terms', blurb: 'Top 3 in burgundy (the answer colour), the rest in muted grey so burgundy stands out; no-result terms marked as option 2.', vars: { '--cloud-nores': v('status-warning-text') }, swatches: cloudSw(v('brand'), v('muted-foreground-text')), render: () => wordCloud(cloud.terms, (t, i) => ({ color: t.noResults ? v('cloud-nores') : i < topIdx ? v('brand') : v('muted-foreground-text'), cls: t.noResults ? 'is-nores' : '' })) },
        { name: 'Pink top terms', pink: true, blurb: 'Top 3 in the solid pink, the rest in text colour, no-result terms marked as 7b. Pink only means “most searched”.', vars: { '--cloud-nores': v('status-warning-text') }, swatches: cloudSw(v('pink-solid'), v('foreground')), render: () => wordCloud(cloud.terms, (t, i) => ({ color: t.noResults ? v('cloud-nores') : i < topIdx ? v('pink-solid') : v('foreground'), cls: t.noResults ? 'is-nores' : '' })) },
      ],
      decision: { q: 'Word cloud: colour for top terms and no results, or no results only?', a: 'No results only, in warning text with a dashed underline', why: 'Size already ranks the terms; one colour with one meaning is quicker to read and passes contrast.' },
    },
    {
      id: 'tables', title: 'Deltas, table values and the highlighted row',
      where: 'Insight cards, every drawer table, the Most downloaded leaderboard.',
      question: 'Status colours only for good, bad and missing. Where does each go?',
      notes: [
        'Signs (+ / −) stay in every option, so colour is never the only signal.',
        'Green and red are hard to tell apart for deuteranopia and protanopia: check the previews.',
        'A change only gets green or red where up is clearly good (downloads, searches). A change in share (Category mix “Δ share”) is neither, so it stays neutral.',
      ],
      options: [
        { name: 'As now', now: true, blurb: 'Every + green and − red; Fail, Missing data and No results in warning text; highlighted row in pale teal and bold.', vars: {}, swatches: tableSw('accent'), render: () => tables({ lb, tr, bnf, mode: 'now' }) },
        { name: 'Meaning only', blurb: 'Green and red only where the direction is good or bad. Fail is bad (red), Missing data and No results are missing (warning). Highlighted row keeps pale teal, plus a teal edge so it shows in greyscale.', vars: {}, swatches: tableSw('accent'), render: () => tables({ lb, tr, bnf, mode: 'meaning' }) },
        { name: 'Neutral deltas', blurb: 'Deltas in text colour with ▲ ▼; status colours only on Fail / Missing / No results badges. Highlighted row in pale burgundy, the answer colour.', vars: {}, swatches: tableSw('brand-pale', true), render: () => tables({ lb, tr, bnf, mode: 'neutral' }) },
        { name: 'Pale pink row', pink: true, rec: true, blurb: 'As “Meaning only”, but the highlighted row is the pale pink of the card chips, lightened (60%) so green text on it still passes AA. The chosen recipe echoes its card.', vars: {}, swatches: tableSw('pink-row'), render: () => tables({ lb, tr, bnf, mode: 'pink' }) },
      ],
      decision: { q: 'Deltas and table values: where do status colours go?', a: 'Meaning only (green/red where up is good or bad, red for Fail, warning for missing), with the highlighted row in pale pink (8d)', why: 'Status colours keep their three meanings, and the pink row echoes the card chips. The row is also bold, so it shows without colour.' },
    },
  ];

  // Round 1 picks (designer, 8 Dec 2026): section index, option index, and any change
  const PICKED = [[0, 0], [1, 4], [2, 3], [3, 3], [4, 0], [5, 3], [6, 1], [7, 1]];
  secs.forEach((sec) => sec.options.forEach((o) => { o.rec = false; }));
  PICKED.forEach(([si, oi]) => { secs[si].options[oi].picked = true; });
  const base = (si, oi, extra) => ({ ...secs[si].options[PICKED[si][1]], now: false, pink: false, picked: false, letter: `${si + 1}${'abcdef'[oi]}`, ...extra });
  const picks = [
    base(0, 0, { name: 'Latest bar on grey', blurb: 'As now: pale grey bars (24%), the teal latest bar, last year dashed.' }),
    base(1, 4, { name: 'Running total in pink', blurb: 'Bars in the subtle grey of 2b (24%), the latest bar teal, the running total in the solid pink.', vars: {}, swatches: loadSw(v('chart-neutral'), v('chart-accent'), v('pink-solid')), render: (w) => dualBarsLine(load, { width: w, barFill: v('chart-neutral'), latestFill: v('chart-accent'), lineStroke: v('pink-solid') }) }),
    base(2, 3, { name: 'Indexed to January', blurb: 'London in teal, All regions in grey with the finer dash: shorter, more of them, square ends.' }),
    base(3, 3, { name: 'Teal, pink, burgundy', blurb: 'Three hues, each line named at its end.' }),
    base(4, 0, { name: 'Quiet band, fine dashed target', blurb: 'The band as now (8% grey); the target and All regions in the finer dash.' }),
    base(5, 3, { name: 'Teal and pink, top 5 + Other', blurb: 'Dark teal, pale teal, solid pink, pale pink, burgundy, grey Other.' }),
    base(6, 1, { name: 'Size only, no results in pink', blurb: 'Every term in text colour. No-result terms are faded (the solid pink at 80%, the lightest that still passes AA) over a fine dashed underline in the full pink: a gap where a recipe should be.', vars: { '--cloud-nores': mix('pink-solid', 80), '--cloud-nores-line': v('pink-solid') }, swatches: cloudSw(v('foreground'), v('foreground')), render: () => wordCloud(cloud.terms, (t) => ({ color: t.noResults ? v('cloud-nores') : v('foreground'), cls: t.noResults ? 'is-nores' : '' })) }),
    base(7, 1, { name: 'Meaning only', blurb: 'Green and red only where up is good or bad, red for Fail, warning for missing; pale teal row with a teal edge.' }),
  ];
  return { secs, picks };
}

function tableSw(rowBg, neutral = false) {
  const up = neutral ? v('foreground') : v('status-success-text');
  if (rowBg === 'pink-row') rowBg = 'lab-pink-row';
  return [
    [neutral ? 'Changes (▲ ▼)' : '+ change', up, 'text'],
    [neutral ? 'Fail badge' : '− change, Fail', v('destructive'), 'text', neutral ? mix('destructive', 12) : null],
    [neutral ? 'Missing badge' : 'Missing, No results', v('status-warning-text'), 'text', neutral ? mix('status-warning', 16) : null],
    [neutral ? 'Change on highlighted row' : '+ change on highlighted row', up, 'text', v(rowBg)],
    ['Text on highlighted row', v('foreground'), 'text', v(rowBg)],
  ];
}

const UP_IS_GOOD = true;
function tables({ lb, tr, bnf, mode }) {
  const tone = (s, judged = UP_IS_GOOD) => {
    if (mode === 'neutral') return '';
    if (!judged && (mode === 'meaning' || mode === 'pink')) return '';
    return /^\+/.test(s) ? 'is-up' : /^[−-]/.test(s) ? 'is-down' : '';
  };
  const delta = (s, judged) => (mode === 'neutral' ? `<span class="arrow">${/^\+/.test(s) ? '▲' : /^[−-]/.test(s) ? '▼' : ''}</span>${esc(s)}` : esc(s));
  const status = (s) => {
    const kind = { Fail: 'bad', 'Missing data': 'missing', 'No results': 'missing' }[s];
    if (!kind) return [esc(s), ''];
    if (mode === 'neutral') return [`<span class="badge badge-status is-${kind}">${esc(s)}</span>`, ''];
    if (mode === 'meaning' || mode === 'pink') return [esc(s), kind === 'bad' ? 'is-down' : 'is-warning'];
    return [esc(s), 'is-warning'];
  };
  const row = mode === 'pink' ? 'is-highlight is-pink' : mode === 'meaning' ? 'is-highlight has-edge' : mode === 'neutral' ? 'is-highlight is-pale-brand' : 'is-highlight';
  const lbRows = lb.map((r, i) => `<tr${i === 0 ? ` class="${row}"` : ''}><td>${r.rank}</td><th scope="row" class="is-left">${esc(r.name)}</th><td>${esc(r.downloads)}</td><td class="${tone(r.change)}">${delta(r.change)}</td></tr>`).join('');
  const trRows = tr.rows.map((r) => { const [c, cls] = status(r[4]); return `<tr><th scope="row">${esc(r[0])}</th><td class="${tone(r[3])}">${delta(r[3])}</td><td class="${cls}">${c}</td></tr>`; }).join('');
  const bnfRows = bnf.rows.slice(0, 4).map((r) => { const [c, cls] = status(r[2]); return `<tr><th scope="row">${esc(r[0])}</th><td class="${cls}">${c}</td></tr>`; }).join('');
  const shareRows = [['Mains', '−2 pts'], ['Breakfast', '+3 pts']].map(([n, s]) => `<tr><th scope="row">${n}</th><td class="${tone(s, false)}">${delta(s, false)}</td></tr>`).join('');
  return `
    <p class="opt-sub">Leaderboard (top 5)</p>
    <table class="table lab-table"><thead><tr><th>#</th><th class="is-left">Recipe</th><th>Downloads</th><th>Change</th></tr></thead><tbody>${lbRows}</tbody></table>
    <p class="opt-sub">Trending table</p>
    <table class="table lab-table"><thead><tr><th>Term</th><th>Change</th><th>Conversion</th></tr></thead><tbody>${trRows}</tbody></table>
    <div class="lab-pair">
      <div><p class="opt-sub">BNF status</p><table class="table lab-table"><thead><tr><th>Recipe</th><th>Status</th></tr></thead><tbody>${bnfRows}</tbody></table></div>
      <div><p class="opt-sub">Category mix Δ share</p><table class="table lab-table"><thead><tr><th>Category</th><th>Δ share</th></tr></thead><tbody>${shareRows}</tbody></table></div>
    </div>`;
}

// ---------- Colour maths: contrast, colour-vision simulation, OKLab ----------

const canvas = document.createElement('canvas');
canvas.width = canvas.height = 1;
const ctx = canvas.getContext('2d', { willReadFrequently: true });

/** Resolves any CSS colour value, in the scope of el, to [r, g, b] 0–255. */
function resolve(value, el) {
  const probe = document.createElement('span');
  probe.style.color = value;
  probe.hidden = true;
  el.append(probe);
  const css = getComputedStyle(probe).color;
  probe.remove();
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// Machado, Oliveira & Fernandes (2009), severity 1.0, applied in linear RGB.
// The same matrices drive the SVG filters in charts.html.
const MACHADO = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
};
function oklab([r, g, b], kind) {
  let rgb = [lin(r), lin(g), lin(b)];
  if (kind && MACHADO[kind]) { const M = MACHADO[kind]; rgb = M.map((row) => Math.min(1, Math.max(0, row[0] * rgb[0] + row[1] * rgb[1] + row[2] * rgb[2]))); }
  const [R, G, B] = rgb;
  const l = Math.cbrt(0.4122214708 * R + 0.5363020252 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
}
const dE = (a, b, kind) => { const p = oklab(a, kind); const q = oklab(b, kind); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) * 100; };
const dL = (a, b) => Math.abs(oklab(a)[0] - oklab(b)[0]) * 100; // greyscale: lightness only

const TARGET = { mark: 3, large: 3, text: 4.5, fill: null };
const KIND = { mark: 'mark · 3:1', large: 'large text · 3:1', text: 'text · 4.5:1', fill: 'context' };

function checks(opt, el) {
  const card = resolve(v('card'), el);
  const rows = opt.swatches.map(([label, value, kind, bg]) => {
    const c = resolve(value, el);
    const back = bg ? resolve(bg, el) : card;
    const r = ratio(c, back);
    const t = TARGET[kind];
    const badge = t == null ? '<span class="badge badge-note">No target</span>' : r >= t ? '<span class="badge badge-pass">Pass</span>' : '<span class="badge badge-fail">Below</span>';
    return `<tr><td><span class="swatch" style="background:${value}"></span>${esc(label)}</td><td class="kind">${KIND[kind]}${bg ? ' · on its fill' : ''}</td><td class="num">${r.toFixed(2)}:1</td><td>${badge}</td></tr>`;
  }).join('');
  let sep = '';
  if (opt.separate) {
    const cols = opt.separate.map((s) => resolve(s, el));
    const pairs = [];
    cols.forEach((a, i) => cols.forEach((b, j) => { if (j > i && (!opt.adjacent || j === i + 1)) pairs.push([a, b]); }));
    const worst = (f) => Math.min(...pairs.map(([a, b]) => f(a, b)));
    const n = worst((a, b) => dE(a, b));
    const de = worst((a, b) => dE(a, b, 'deutan'));
    const pr = worst((a, b) => dE(a, b, 'protan'));
    const tr = worst((a, b) => dE(a, b, 'tritan'));
    const gr = worst(dL);
    const cell = (val, min) => `<span class="${val >= min ? 'ok' : 'low'}">${val.toFixed(1)}</span>`;
    sep = `<p class="sep"><strong>Worst ${opt.adjacent ? 'neighbouring ' : ''}pair, ΔE:</strong> normal ${cell(n, opt.adjacent ? 8 : 15)} · deuteranopia ${cell(de, 8)} · protanopia ${cell(pr, 8)} · tritanopia ${cell(tr, 8)} · greyscale ${cell(gr, 8)}</p>`;
  }
  return `<table class="contrast"><caption>Contrast against --card</caption><tbody>${rows}</tbody></table>${sep}`;
}

// ---------- Previews ----------

const PREVIEWS = [['deutan', 'Deuteranopia'], ['protan', 'Protanopia'], ['tritan', 'Tritanopia'], ['grey', 'Greyscale'], ['projector', 'Projector']];

function previews(chartEl, holder) {
  const w = chartEl.clientWidth;
  const clone = chartEl.cloneNode(true);
  clone.querySelectorAll('[data-tip]').forEach((n) => n.removeAttribute('data-tip'));
  clone.querySelectorAll('[tabindex]').forEach((n) => n.removeAttribute('tabindex'));
  clone.querySelectorAll('[role]').forEach((n) => n.removeAttribute('role'));
  clone.querySelectorAll('[aria-label]').forEach((n) => n.removeAttribute('aria-label'));
  holder.innerHTML = PREVIEWS.map(([k, name]) => `
    <figure class="pv"><div class="pv-box pv-${k}"><div class="pv-inner" style="width:${w}px">${clone.innerHTML}</div></div><figcaption>${name}</figcaption></figure>`).join('');
  holder.querySelectorAll('.pv-box').forEach((box) => {
    box.querySelector('.pv-inner').style.zoom = String(box.clientWidth / w);
  });
}

// ---------- Render ----------

function renderSection(sec, n) {
  return `
    <section class="sp-section cl-section" id="${sec.id}" aria-labelledby="${sec.id}-t">
      <div class="sp-section-head">
        <h2 class="sp-title" id="${sec.id}-t"><span class="sp-num">${n}</span> ${esc(sec.title)}</h2>
        ${sec.where ? `<div class="sp-list"><h4>Where</h4><p class="cl-where">${esc(sec.where)}</p><h4>Question</h4><p class="cl-q">${esc(sec.question)}</p></div>` : ''}
        ${sec.notes.length ? `<div class="sp-list"><h4>What to look at</h4><ul>${sec.notes.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
      </div>
      <div class="opts opts-${sec.options.length}">
        ${sec.options.map((o, k) => `
          <article class="opt${o.rec || o.picked ? ' is-rec' : ''}${sec.fine ? ' fine-dash' : ''}" style="${styleOf(o.vars)}" data-opt="${sec.id}:${k}">
            <header class="opt-head">
              <h3 class="opt-name"><span class="opt-letter">${o.letter ?? `${n}${'abcdef'[k]}`}</span> ${esc(o.name)}</h3>
              ${o.picked ? `<span class="opt-badges">${o.pink ? '<span class="badge badge-pink">Pink</span>' : ''}<span class="badge badge-rec">Picked</span></span>` : o.rec ? `<span class="opt-badges">${o.pink ? '<span class="badge badge-pink">Pink</span>' : ''}<span class="badge badge-rec">Recommended</span></span>` : o.pink ? '<span class="badge badge-pink">Pink</span>' : o.now ? `<span class="badge badge-outline">${o.now === true ? 'Now' : esc(o.now)}</span>` : ''}
            </header>
            <p class="opt-blurb">${esc(o.blurb)}</p>
            <div class="opt-chart"></div>
            <div class="opt-checks"></div>
            <div class="opt-previews" aria-hidden="true"></div>
          </article>`).join('')}
      </div>
    </section>`;
}

function renderPicks(sec) {
  const html = renderSection(sec, '✓');
  return html.replace('<div class="sp-section-head">', `<div class="sp-section-head"><p class="picks-lede">The designer’s picks from the sections below, with the changes asked for: the 2b grey on 2e, a finer dash on 3d and 5a, and pink for no results on 7b. The solid pink shown is Raspberry. Each option below that was picked is marked <span class="badge badge-rec">Picked</span>.</p>`);
}

function renderDecisions(n) {
  const decided = [
    ['1 · Latest value', '1a as now: one teal bar on pale grey (24%), last year dashed.'],
    ['2 · Recipe loading', '2e with the 2b bars: subtle grey (24%), teal latest bar, running total in the solid pink. Each measure on its own scale, no axis numbers.'],
    ['3 · Most downloaded', '3d: both lines indexed to January, All regions dashed.'],
    ['4 · Three series', '4d: teal, solid pink, burgundy, each named at its end.'],
    ['5 · Target and band', '5a: band as now (8% grey), target dashed.'],
    ['6 · Category mix', '6d: top 5 + Other in dark teal, pale teal, solid pink, pale pink, burgundy, grey.'],
    ['7 · Word cloud', '7b, in pink: every term in text colour; no-result terms faded (solid pink at 80%) over the fine dashed underline in the full pink.'],
    ['8 · Tables', '8b: green and red only where up is good or bad, red for Fail, warning for missing; pale teal row with a teal edge.'],
    ['Dashes', 'Finer everywhere: 3 on, 2 off, square ends, 1.5px. For comparisons, the target and the word cloud’s no-result underline.'],
  ];
  const open = [
    ['Solid pink: Raspberry?', 'Assumed, because 4d and the pink running total only pass as lines with Raspberry (7.2:1). Rose stays switchable in section 0.'],
    ['Pink for no results', 'Pink now means a second series or category elsewhere, and “found nothing” in the word cloud. The dashed underline keeps the two apart. Fine, or keep the warning colour there?'],
  ];
  const li = ([q, a]) => `<li><h3>${esc(q)}</h3><p>${esc(a)}</p></li>`;
  return `
    <section class="sp-section" id="decisions" aria-labelledby="decisions-t">
      <div class="sp-section-head"><h2 class="sp-title" id="decisions-t"><span class="sp-num">${n}</span> Decided in round 1</h2></div>
      <ol class="decisions">${decided.map(li).join('')}</ol>
      <h3 class="decisions-sub">To confirm</h3>
      <ul class="decisions">${open.map(li).join('')}</ul>
    </section>`;
}

// ---------- 0 · The pink: candidates and the switch ----------

const PINKS = [
  { key: 'raspberry', name: 'Raspberry', token: 'pink-raspberry', use: 'Darker than teal, so it stays apart from it for colour-blind readers. Safe as a line, a bar or text.' },
  { key: 'rose', name: 'Rose', token: 'pink-rose', use: 'Lighter than teal and closer to the pale pink. Below 3:1, so only for fills and bars with labels, not lines or text.' },
];

function pinkSection() {
  return `
    <section class="sp-section" id="pink" aria-labelledby="pink-t">
      <div class="sp-section-head">
        <h2 class="sp-title" id="pink-t"><span class="sp-num">0</span> The pink</h2>
        <div class="sp-list"><h4>New in this round</h4><ul>
          <li>A solid pink to go with the pale pink (<code>--pink</code>, the card chips) and the burgundy, to add some life to the charts</li>
          <li>Same hue as the burgundy and the pale pink, kept well away from <code>--destructive</code> so it never reads as “bad”</li>
          <li>Options using it are tagged <span class="badge badge-pink">Pink</span> in each section below</li>
        </ul></div>
        <div class="sp-list"><h4>Why two candidates</h4><ul>
          <li>A mid pink sits at the same lightness as our teal, and for protanopia the two then merge (ΔE 3–5). So the solid pink is either darker than teal or lighter</li>
          <li>Switch between them here: every chart and check on the page redraws</li>
        </ul></div>
      </div>
      <div class="pink-pick" role="group" aria-label="Solid pink shown on this page">
        ${PINKS.map((pk) => `<button type="button" class="btn btn-outline btn-sm" data-pink="${pk.key}" aria-pressed="false">Show ${pk.name}</button>`).join('')}
      </div>
      <div class="pink-family" aria-hidden="true">
        ${['brand', 'pink-solid', 'pink', 'primary', 'secondary'].map((t) => `<span class="fam" style="background: var(--${t})"><code>--${t}</code></span>`).join('')}
      </div>
      <table class="tokens-table pink-table" data-pink-table></table>
    </section>`;
}

function fillPinkTable() {
  const el = document.querySelector('[data-pink-table]');
  const card = resolve(v('card'), el);
  const teal = resolve(v('primary'), el);
  const brand = resolve(v('brand'), el);
  const red = resolve(v('destructive'), el);
  const cell = (x, min) => `<span class="${x >= min ? 'ok' : 'low'}">${x.toFixed(1)}</span>`;
  const trio = (a, b) => `${cell(dE(a, b), 15)} · ${cell(dE(a, b, 'deutan'), 8)} · ${cell(dE(a, b, 'protan'), 8)}`;
  const rows = [...PINKS, { name: 'Pale pink (now)', token: 'pink', use: 'The card chips. Background only.' }].map((pk) => {
    const c = resolve(v(pk.token), el);
    const r = ratio(c, card);
    return `<tr><td><span class="swatch" style="background: var(--${pk.token})"></span>${esc(pk.name)}<span class="hex">--${pk.token}</span></td>
      <td class="ratio">${r.toFixed(2)}:1 <span class="badge ${r >= 3 ? 'badge-pass' : 'badge-fail'}">${r >= 3 ? 'Mark OK' : 'Fill only'}</span></td>
      <td class="sep">${trio(c, teal)}</td><td class="sep">${cell(dE(c, brand), 15)}</td><td class="sep">${trio(c, red)}</td><td class="use">${esc(pk.use)}</td></tr>`;
  }).join('');
  el.innerHTML = `<thead><tr><th>Pink</th><th>On --card</th><th>ΔE vs teal: normal · deut. · prot.</th><th>vs burgundy</th><th>vs red (--destructive)</th><th>Use</th></tr></thead><tbody>${rows}</tbody>`;
}

function setPink(key, redraw = true) {
  const pk = PINKS.find((x) => x.key === key) ?? PINKS[0];
  document.documentElement.style.setProperty('--pink-solid', v(pk.token));
  document.querySelectorAll('[data-pink]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pink === pk.key)));
  const url = new URL(location.href);
  if (pk === PINKS[0]) url.searchParams.delete('pink'); else url.searchParams.set('pink', pk.key);
  history.replaceState(null, '', url);
  if (redraw) drawCharts();
}

let SECS = [];
let PICKS = null;
function drawCharts() {
  fillPinkTable();
  [PICKS, ...SECS].forEach((sec) => sec.options.forEach((o, k) => {
    const el = document.querySelector(`[data-opt="${sec.id}:${k}"]`);
    const slot = el.querySelector('.opt-chart');
    slot.innerHTML = '';
    slot.innerHTML = o.render(Math.max(280, Math.floor(slot.clientWidth)));
    el.querySelector('.opt-checks').innerHTML = checks(o, el);
    previews(slot, el.querySelector('.opt-previews'));
  }));
}

async function start() {
  const data = await fetch('data/dashboard.json').then((r) => r.json());
  setUI(data.meta.ui);
  const built = sections(data);
  SECS = built.secs;
  PICKS = { id: 'picks', title: 'Picked in round 1', fine: true, options: built.picks, notes: [] };
  document.querySelector('[data-toc]').innerHTML = ['<a class="btn btn-outline btn-sm" href="#picks">Picked</a>', '<a class="btn btn-outline btn-sm" href="#pink">0 · The pink</a>', ...SECS.map((s, i) => `<a class="btn btn-outline btn-sm" href="#${s.id}">${i + 1} · ${esc(s.title)}</a>`), `<a class="btn btn-outline btn-sm" href="#decisions">${SECS.length + 1} · Decided</a>`].join('');
  document.querySelector('[data-sections]').innerHTML = renderPicks(PICKS) + pinkSection() + SECS.map((s, i) => renderSection(s, i + 1)).join('') + renderDecisions(SECS.length + 1);
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-pink]'); if (b) setPink(b.dataset.pink); });
  setPink(new URLSearchParams(location.search).get('pink'), false);
  await document.fonts.ready;
  drawCharts();
  wireTooltips();
  let t;
  window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(drawCharts, 200); });
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
}

start();
