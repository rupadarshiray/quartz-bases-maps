export function coordinates(value) {
  let parts = value;
  if (typeof value === 'string') parts = value.trim().replace(/^\[|\]$/g, '').split(',');
  if (!Array.isArray(parts) || parts.length !== 2) return null;
  if (parts.some(x => !['string','number'].includes(typeof x) || String(x).trim() === '')) return null;
  const [lat, lng] = parts.map(Number);
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [lat, lng] : null;
}
export function property(entry, key) {
  if (typeof key !== 'string' || !key) return undefined;
  if (key.startsWith('formula.')) return entry.formulaValues?.[key.slice(8)];
  if (key.startsWith('file.')) return entry.fileProperties?.[key.slice(5)];
  return entry.properties?.[key.replace(/^note\./, '')];
}
export function number(value, fallback, min, max) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
}
export function href(from, to) {
  const root = from.split('/').slice(0,-1).map(() => '..').join('/') || '.';
  const dest = to.split('/').map(encodeURIComponent).join('/').replace(/(^|\/)index$/, '$1');
  return root + '/' + dest;
}
export function raster(value) {
  const list = Array.isArray(value) ? value : [value];
  return list.filter(x => typeof x === 'string' && /^https:\/\//i.test(x) && ['{z}','{x}','{y}'].every(k => x.includes(k)));
}
export function model({ entries, view, slug, options = {} }) {
  const markers = entries.flatMap(entry => {
    const point = coordinates(property(entry, view.coordinates ?? options.coordinateProperty ?? 'location'));
    if (!point) return [];
    const color = property(entry, view.markerColor);
    return [{ point, title: String(entry.title ?? entry.fileProperties?.name ?? entry.slug), href: href(slug, entry.slug), color: typeof color === 'string' ? color : '' }];
  });
  const minZoom = number(view.minZoom, 0, 0, 19);
  const maxZoom = number(view.maxZoom, 19, minZoom, 19);
  return {markers, center: coordinates(view.center), zoom: number(view.defaultZoom, null, minZoom, maxZoom), minZoom, maxZoom, height: number(view.mapHeight, number(options.height, 420, 100, 2000), 100, 2000), tiles: raster(view.mapTiles), darkTiles: raster(view.mapTilesDark), attribution: typeof options.tileAttribution === "string" ? options.tileAttribution : ""};
}
