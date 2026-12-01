import {test} from 'node:test';
import assert from 'node:assert/strict';
import {coordinates, model, href, raster} from '../src/model.js';
test('coordinates accept Obsidian strings and lists',()=>{assert.deepEqual(coordinates('26.7, 88.4'),[26.7,88.4]);assert.deepEqual(coordinates(['0','0']),[0,0]);assert.deepEqual(coordinates('[1,2]'),[1,2]);});
test('invalid coordinates',()=>{for(const v of [null,'',[],['',0],[91,0],[0,181],[true,0],['NaN',0]])assert.equal(coordinates(v),null);});
test('resolved entries, formulas and view configuration',()=>{const data=model({entries:[{slug:'field/a',title:'A',formulaValues:{loc:[1,2]},properties:{color:'red'}},{slug:'b',title:'B',formulaValues:{loc:'bad'}}],view:{coordinates:'formula.loc',markerColor:'note.color',mapHeight:300,defaultZoom:4,center:'[1,2]'},slug:'field/index'});assert.equal(data.markers.length,1);assert.equal(data.markers[0].href,'../field/a');assert.equal(data.markers[0].color,'red');assert.equal(data.height,300);assert.equal(data.zoom,4);});
test('nested and root links',()=>{assert.equal(href('index','field/a'),'./field/a');assert.equal(href('field/notes/a','field/index'),'../../field/');});
test('raster only',()=>{assert.deepEqual(raster(['https://a/{z}/{x}/{y}.png','javascript:alert(1)','https://a/style.json']),['https://a/{z}/{x}/{y}.png']);});
