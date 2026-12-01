import { h } from 'preact';
import { viewRegistry } from '@quartz-community/bases-page/registry';
import { model } from './model.js';
import { browser } from './browser.js';
const css = `.qbm-wrap{margin:1rem 0;min-width:0}.qbm-map{width:100%;background:var(--lightgray,#eee);border:1px solid var(--lightgray,#ddd);border-radius:8px;box-sizing:border-box;isolation:isolate;z-index:0}.qbm-wrap details{margin-top:.5rem}.qbm-wrap:not(.qbm-ready) details{display:block}.qbm-map .leaflet-popup-content a{color:#165d9c}.qbm-map .leaflet-control a{box-shadow:none}.qbm-map .leaflet-tile{max-width:none!important;max-height:none!important;margin:0!important;border-radius:0!important}.qbm-map .leaflet-container{font-family:inherit}`;
export function render(props) {
  const data = model(props);
  if (!data.markers.length) return h('p',null,'No notes with valid map coordinates match this view.');
  return h('section',{class:'qbm-wrap'},
    h('div',{class:'qbm-map',style:{height:`${data.height}px`},'data-qbm':JSON.stringify(data),'aria-label':`Map of ${data.markers.length} locations`}),
    h('details',{open:true}, h('summary',null,`${data.markers.length} locations`),h('ul',null,data.markers.map((m,i)=>h('li',{key:i},h('a',{href:m.href,class:'internal'},m.title)))))
  );
}
export function init(options = {}) {
  viewRegistry.register({id:'map',name:'Map',icon:'map',render,css,afterDOMLoaded:`(${browser.toString()})();`,options});
}
