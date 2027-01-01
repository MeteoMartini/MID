import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const ts=createRequire(import.meta.url)('typescript-strada');
const read=p=>readFileSync(p,'utf8');
const source=read('src/unifiedMapPresentation.ts').replace(/^import .*;\n/gm,'');
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
const p=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
for(const observations of [false,true]){
 assert.equal(p.unifiedMapPresentation({presentation:'lines'},observations),'lines');
 assert.equal(p.unifiedMapPresentation({presentation:'fill'},observations),'fill','Explicit optional areas survive observation switches');
 assert.equal(p.unifiedMapPresentation({presentation:'auto'},observations),observations?'lines':'fill');
 assert.equal(p.unifiedMapPresentation({presentation:'auto'},observations,false),'fill','Automatic never leaves a product without lines empty');
 assert.equal(p.unifiedMapPresentation({presentation:'lines'},observations,false),'lines','An explicit choice stays');
 assert.equal(p.unifiedMapPresentation({presentation:'auto'},observations,false,true),'lines','A source with lines only is shown as lines');
 assert.equal(p.unifiedMapPresentation({presentation:'fill'},observations,false,true),'fill','An explicit choice stays');
 assert.equal(p.unifiedWmsLineTone('icon_reg025_fd_pl_uv_wmc_windbarbs',observations)?.brightnessMin,observations?.92:undefined,'Black wind barbs turn light on dark maps only');
 assert.equal(p.unifiedWmsLineTone('icon_reg025_fd_sl_pmsl_wmc_isoline_label',true),undefined,'Isobars keep the original colours');
}
for(const parameter of ['temperature','wind','gust','cloud','precipitation']){assert.equal(p.unifiedLinesUseful(parameter,false),false,'Radar lies above the area, so the colours stay');assert.equal(p.unifiedLinesUseful(parameter,true),true,'A satellite picture lies below and would be hidden')}
assert.equal(p.unifiedLinesUseful('pressure',false),true);assert.equal(p.unifiedLinesUseful('snowdepth',true),false);
assert.equal(p.unifiedWmsLineStyle(null,500),undefined);
assert.equal(p.unifiedWmsLineStyle({styles:[{name:'t2m_isoarea'}]},500),undefined,'Never invent contours from a filled image');
assert.equal(p.unifiedWmsLineStyle({styles:[{name:'pmsl_spread_isoarea'},{name:'pmsl_isoline_label'}]},undefined),'pmsl_isoline_label','Never substitute EPS spread for mean pressure');
assert.equal(p.unifiedWmsLineStyle({styles:[{name:'wind_250_isoline'},{name:'wind_850_isoline'}]},500),undefined);
assert.equal(p.unifiedWmsLineStyle({styles:[{name:'wind_250_isoline'},{name:'wind_850_isoline'}]},850),'wind_850_isoline');
assert.equal(p.unifiedWmsLineStyle({styles:[{name:'uv_windbarbs'}]},300),'uv_windbarbs');
assert.equal(p.unifiedWmsFillStyle({styles:[{name:'pmsl_isoline_label'}]}),undefined);
assert.equal(p.unifiedWmsFillStyle({styles:[{name:'pmsl_spread_isoarea'}]}),undefined,'EPS spread is a different quantity and cannot substitute for a pressure field');
const features=p.nativeIsobarFeatures([{level:1016,paths:[[[50,7],[51,8]],[[52,9]]]}]);
assert.equal(features.features.length,1,'Published native two-point contour segments are valid lines');
assert.deepEqual(features.features[0].geometry.coordinates,[[7,50],[8,51]],'GeoJSON order is longitude, latitude');
assert.equal(features.features[0].properties.label,'1016 hPa');
const segments=[[[50,7],[51,8]],[[51,8],[52,9]],[[53,10],[54,11]],[[54,11],[55,12]]];
const original=structuredClone(segments);
const connected=p.nativeIsobarFeatures([{level:1017,spacingKm:55,paths:segments}]);
assert.equal(connected.features.length,2,'Continuous contour segments must reduce map features without losing separate lines');
assert.deepEqual(connected.features[0].geometry.coordinates,[[7,50],[8,51],[9,52]],'All original contour vertices survive in order');
assert.deepEqual(connected.features[1].geometry.coordinates,[[10,53],[11,54],[12,55]]);
assert.equal(connected.features[0].properties.spacingKm,55,'Provenance and density metadata preserved');
assert.deepEqual(segments,original,'Do not mutate verified source contours');
const closed=p.nativeIsobarFeatures([{level:1000,paths:[[[50,7],[51,8]],[[51,8],[50,7]],[[50,7],[52,9]]]}]);
assert.equal(closed.features.length,2,'Do not join a separate line into a completed closed loop');
assert.equal(p.nativeIsobarFeatures([{level:1010,paths:[[[50,7]]]}]).features.length,0,'Reject degenerate contour fragments');

{const eps={styles:['x_pl_sp_wmc_spread_isoarea','x_pl_sp_wmc_250_isoline','x_pl_sp_wmc_850_isoline'].map(name=>({name}))};
 assert.deepEqual(p.unifiedWmsLevel(eps,[200,250,500,850],500,300),{levels:[250,850],level:250},'A level without drawable mean is not offered');
 assert.deepEqual(p.unifiedWmsLevel(eps,[200,250,500,850],850,300),{levels:[250,850],level:850});
 assert.deepEqual(p.unifiedWmsLevel(null,[300,500],500,300),{levels:[300,500],level:500},'Unknown styles never remove levels');}
const worker=read('worker/metar-proxy.js'),extract=(start,end)=>worker.slice(worker.indexOf(start),worker.indexOf(end,worker.indexOf(start)));
const styles=new Function(`${extract('function xmlLayerBlock(', 'function wmsLayerNameMatches(')}${extract('function weatherMapStylesFromCapabilities(', 'async function weatherMapMetadata(')}return weatherMapStylesFromCapabilities;`)();
const xml='<Layer><Name>dwd:root</Name><Style><Name>parent_isoarea</Name></Style><Layer><Name>dwd:PMSL</Name><Style><Name>pmsl_isoline_label</Name><Title>Pressure</Title></Style><Style><Name>invalid&lt;name</Name></Style></Layer><Layer><Name>dwd:T2M</Name><Style><Name>t2m_isoarea</Name></Style></Layer></Layer>';
assert.deepEqual(styles(xml,'dwd:PMSL'),[{name:'pmsl_isoline_label',title:'Pressure'}]);
assert.deepEqual(styles(xml,'dwd:missing'),[]);
console.log('Map lines: auto/manual persistence semantics, advertised WMS styles, pressure versus EPS spread, level restrictions and native two-point GeoJSON contours passed.');
