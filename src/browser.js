// This function is serialized into the Quartz client resource. No server closures.
export function browser() {
  const key = '__quartzBasesMapsV1';
  if (window[key]) { window[key].scan(); return; }
  const instances = new Map();
  let loading;
  const cssURL = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css';
  const jsURL = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js';
  function load() {
    if (!document.querySelector('link[data-qbm-leaflet]')) {
      const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = cssURL; link.dataset.qbmLeaflet = ''; document.head.append(link);
    }
    if (window.L) return Promise.resolve(window.L);
    if (!loading) loading = new Promise((resolve, reject) => {
      const script = document.createElement('script'); script.src = jsURL; script.async = true;
      script.onload = () => window.L ? resolve(window.L) : reject(new Error('Leaflet unavailable'));
      script.onerror = () => { script.remove(); reject(new Error('Leaflet could not load')); };
      document.head.append(script);
    }).catch(error => { loading = undefined; throw error; });
    return loading;
  }
  function visible(el) { return el.isConnected && el.clientWidth > 0 && el.clientHeight > 0; }
  function mount(el, state) {
    if (state.map) { state.map.invalidateSize({pan:false}); return; }
    if (state.pending || state.failed || !visible(el)) return;
    state.pending = true;
    load().then(L => {
      if (instances.get(el) !== state || !visible(el)) return;
      const config = JSON.parse(el.dataset.qbm);
      const map = L.map(el, {minZoom:config.minZoom, maxZoom:config.maxZoom, scrollWheelZoom:false});
      state.map = map;
      const markers = config.markers;
      const fallback = ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'];
      const dark = () => document.documentElement.getAttribute('saved-theme') === 'dark';
      function tiles() {
        for (const layer of state.layers ?? []) map.removeLayer(layer);
        const custom = dark() && config.darkTiles.length ? config.darkTiles : config.tiles;
        const urls = custom.length ? custom : fallback;
        state.layers = urls.map(url => L.tileLayer(url, {maxZoom:config.maxZoom, attribution: custom.length ? config.attribution.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(map));
      }
      tiles(); state.theme = new MutationObserver(tiles); state.theme.observe(document.documentElement,{attributes:true,attributeFilter:['saved-theme']});
      for (const marker of markers) {
        const color = marker.color && CSS.supports('color', marker.color) ? marker.color : '#2878b5';
        const popup = document.createElement('a'); popup.href = marker.href; popup.textContent = marker.title; popup.className = 'internal';
        L.circleMarker(marker.point, {radius:8,color:'#fff',weight:2,fillColor:color,fillOpacity:1}).addTo(map).bindPopup(popup);
      }
      const points = markers.map(m => m.point);
      if (points.length > 1) map.fitBounds(points, {padding:[30,30],maxZoom:Math.min(12,config.maxZoom)});
      else map.setView(points[0] ?? [20,0], Math.max(config.minZoom,Math.min(points.length ? 10 : 2,config.maxZoom)));
      if (config.center) map.setView(config.center, config.zoom ?? map.getZoom());
      else if (config.zoom !== null) map.setZoom(config.zoom);
      map.invalidateSize();
      el.closest('.qbm-wrap')?.classList.add('qbm-ready');
    }).catch(error => {
      state.failed = true; state.theme?.disconnect(); state.map?.remove(); state.map = undefined;
      el.textContent = 'Interactive map unavailable. Use the location links below.'; console.warn('Quartz Bases Maps:', error);
    }).finally(() => {state.pending = false;});
  }
  function scan() {
    for (const [el,state] of instances) if (!el.isConnected) { state.resize.disconnect(); state.theme?.disconnect(); state.map?.remove(); instances.delete(el); }
    for (const el of document.querySelectorAll('.qbm-map[data-qbm]')) {
      if (!instances.has(el)) {
        const state = {}; state.resize = new ResizeObserver(() => mount(el,state)); instances.set(el,state); state.resize.observe(el);
      }
      mount(el, instances.get(el));
    }
  }
  let queued = false;
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(() => {queued = false; scan();}); } }
  const observer = new MutationObserver(records => {
    if (records.some(r => [...r.addedNodes,...r.removedNodes].some(n => n.nodeType === 1 && (n.matches?.('.qbm-map') || n.querySelector?.('.qbm-map'))))) schedule();
  });
  observer.observe(document.body,{childList:true,subtree:true});
  document.addEventListener('nav',schedule);
  window[key] = {scan}; scan();
}
