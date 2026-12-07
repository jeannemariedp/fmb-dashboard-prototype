// Client-side icon loader: inlines Material Symbols Outlined SVGs from icon/,
// tagged class="icon" with fill="currentColor" (as the cookbook's icon.js does).

const cache = new Map();

export async function loadIcons(names, base = 'icon/') {
  await Promise.all(names.map(async (name) => {
    if (cache.has(name)) return;
    const res = await fetch(`${base}${name}.svg`);
    const svg = (await res.text())
      .replace(/\s(width|height)="[^"]*"/g, '')
      .replace('<svg ', '<svg class="icon" aria-hidden="true" focusable="false" fill="currentColor" ');
    cache.set(name, svg);
  }));
}

export function icon(name) {
  return cache.get(name) ?? '';
}
