import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=mkdtempSync(join(tmpdir(),'mid243-'));
try{
 await build({entryPoints:['src/weatherValueFormat.ts','src/locationComparison.ts','src/precipitation.ts','src/weather.ts'],outdir:dir,bundle:true,platform:'node',format:'esm',logLevel:'silent'});
 const {formatWeatherValue:f,formatVisibility:v,formatTemperatureRange:r,formatCurrentSpeed:current,formatWeatherAmount:amount}=await import(pathToFileURL(join(dir,'weatherValueFormat.js')));
 for(const x of [null,undefined,NaN,Infinity,'2',false])assert.equal(f(x,'temperature'),'–');
 for(const [x,p,want] of [[0,'precipitation','0'],[.001,'precipitation','<0,1'],[.099,'precipitation','<0,1'],[.26,'precipitation','0,3'],[1.26,'precipitation','1'],[18.67,'precipitation','19'],[.04,'precipitationRate','<0,1'],[3.26,'precipitationRate','3,3'],[12.67,'precipitationRate','13'],[-.01,'temperature','0'],[-1.26,'temperature','-1,3'],[1013.24,'pressure','1013,2'],[76.8,'percent','77'],[358,'windDirection','0'],[-12,'windDirection','350']])assert.equal(f(x,p),want,`${x}/${p}`);
 for(const [x,p,want] of [[0,'snowDepth','0 cm'],[.4,'snowDepth','<1 cm'],[2.7,'snowDepth','3 cm'],[127.8,'snowDepth','128 cm'],[.03,'snowfall','<1 cm'],[2.7,'snowfall','3 cm'],[12.7,'snowfall','13 cm'],[.03,'precipitation','<0,1 mm'],[4.3,'precipitation','4 mm'],[3.26,'precipitationRate','3,3 mm/h'],[null,'snowDepth','–'],[-1,'snowDepth','–'],[Infinity,'precipitation','–']])assert.equal(amount(x,p),want);
 // Bundle the actual React chart and its adapter. Test-only exports do not enter production.
 const meteogramFile=join(dir,'meteogram-render.mjs'),meteogramSource=readFileSync('src/MeteogramPanel.tsx','utf8');
 await build({stdin:{contents:meteogramSource+`\nimport{renderToStaticMarkup}from'react-dom/server';export{meteogramSnowDepthCm,pathFor,snowDepthAxisInfo,meteogramHitBounds};export function renderSnowDepth(raw){const times=raw.map((_,i)=>Date.UTC(2026,11,17,0)+i*3600000);return renderToStaticMarkup(<PrecipChart normalized={{times,hourly:{time:times,snow_depth:raw},surface:null,rows:[],elevation:0}} timeZone="UTC"/>);}`,resolveDir:join(process.cwd(),'src'),loader:'tsx'},outfile:meteogramFile,bundle:true,platform:'node',format:'esm',jsx:'automatic',banner:{js:"import {createRequire} from 'node:module';const require=createRequire(import.meta.url);"},loader:{'.css':'empty'},logLevel:'silent'});
 const {meteogramSnowDepthCm:depthCm,renderSnowDepth,pathFor,snowDepthAxisInfo,meteogramHitBounds:hitBounds}=await import(pathToFileURL(meteogramFile));
 for(const [raw,cm,label] of [[0,0,'0 cm'],[-0,0,'0 cm'],[.004,.4,'<1 cm'],[.009,.9,'<1 cm'],[.01,1,'1 cm'],[.027,2.7,'3 cm'],[1.278,127.8,'128 cm'],['0',0,'0 cm'],['0.004',.4,'<1 cm'],[' 0.004 ',.4,'<1 cm'],['4e-3',.4,'<1 cm'],[null,null,'–'],[undefined,null,'–'],['',null,'–'],['  ',null,'–'],['nicht verfügbar',null,'–'],['0,02',null,'–'],[false,null,'–'],[true,null,'–'],[[],null,'–'],[{},null,'–'],[-.01,null,'–'],['-0.01',null,'–'],[NaN,null,'–'],[Infinity,null,'–'],[-Infinity,null,'–'],['1e309',null,'–'],[Number.MAX_VALUE,null,'–']]){const value=depthCm(raw);if(cm===null)assert.equal(value,null);else assert.ok(typeof value==='number'&&Math.abs(value-cm)<=1e-10,`snow depth conversion ${String(raw)}`);assert.equal(amount(value,'snowDepth'),label,`snow depth display ${String(raw)}`)}
 for(const count of [1,2,7,168]){const cells=Array.from({length:count},(_,i)=>hitBounds(i,count,58,1004));assert.equal(cells[0].x,58);assert.equal(cells.at(-1).x+cells.at(-1).width,1062);for(let i=0;i<count;i++){assert.ok(cells[i].width>0);if(i)assert.ok(Math.abs(cells[i-1].x+cells[i-1].width-cells[i].x)<1e-8);const centre=cells[i].x+cells[i].width/2;assert.equal(cells.filter(c=>centre>=c.x&&centre<c.x+c.width).length,1,'each cell centre selects exactly one time slot')}}
 const rawDepths=[0,.004,.009,null,.027,-.01,1.278],before=rawDepths.slice(),rendered=renderSnowDepth(rawDepths);
 assert.deepEqual(rawDepths,before,'rendering must not mutate native metre values');
 const titles=[...rendered.matchAll(/<title>(.*?)<\/title>/g)].map(match=>match[1]).filter(title=>title.includes('Schneehöhe:'));
 assert.equal(titles.length,rawDepths.length);
 for(const [index,label] of ['0 cm','&lt;1 cm','&lt;1 cm','–','3 cm','–','128 cm'].entries())assert.ok(titles[index].endsWith(`Schneehöhe: ${label}`),titles[index]);
 assert.doesNotMatch(rendered,/Schneehöhe: (?:– cm|NaN|Infinity|-1 cm)/);
 const snowPath=rendered.match(/<path d="([^"]*)" fill="none" stroke="var\(--param-snow\)"/);
 assert.ok(snowPath,'positive snow must retain the actual SVG curve');assert.equal((snowPath[1].match(/M/g)||[]).length,3,'invalid/missing snow splits the curve without changing time indexes');
 const x=i=>58+i*10,y=value=>152-value;
 assert.equal(pathFor([0,.4,null,2.7],x,y),'M58.0,152.0 L68.0,151.6 M88.0,149.3');
 assert.deepEqual(snowDepthAxisInfo([0,.4,null,2.7]),{min:0,max:3,step:1,ticks:[0,1,2,3]});
 for(const raw of [[null,undefined,' ',false,-1],[0,0,0]]){const svg=renderSnowDepth(raw);assert.doesNotMatch(svg,/<path[^>]+stroke="var\(--param-snow\)"/);assert.doesNotMatch(svg,/NaN|Infinity/)}
 assert.equal(r(12.1,12.4,'overview'),'12');assert.equal(r(null,12,'overview'),'–');assert.equal(r(-2.2,12.6,'overview'),'-2 bis 13');
 for(const [x,want] of [[0,'<100 m'],[99,'<100 m'],[199,'100 m'],[999,'900 m'],[4999,'4,9 km'],[5000,'5 km'],[5999,'5 km'],[30999,'30 km'],[35999,'35 km'],[70001,'>70 km'],[null,'–']])assert.equal(v(x),want);
 assert.equal(current(.4,'ms'),'0,2 m/s');assert.equal(current(.001,'kn'),'<0,1 kt');assert.equal(current(NaN,'ms'),'–');assert.equal(f(-.01,'waterLevel'),'0');
 const {compactPrecipitationAmount}=await import(pathToFileURL(join(dir,'precipitation.js')));assert.equal(compactPrecipitationAmount(.003,3),'<0,1');assert.equal(compactPrecipitationAmount(1.26),'1');
 const {wind}=await import(pathToFileURL(join(dir,'weather.js')));assert.equal(wind(12.3,'ms'),'6 m/s');assert.equal(wind(12.3,'kmh'),'23 km/h');assert.equal(wind(NaN,'ms'),'–');
 const {sortPlaceOverview:sort}=await import(pathToFileURL(join(dir,'locationComparison.js')));
 const row=(id,max,extra={})=>({place:{id,label:id},max,min:0,rain:max,gust:max,distance:max,priority:0,stale:false,...extra});
 const a=row('Z',12),b=row('A',12),missing=row('Missing',null),stale=row('Old',50,{stale:true}),c=row('B',2),rows=[a,b,missing,stale,c];
 assert.deepEqual(sort(rows,'settings'),rows);assert.deepEqual(sort(rows,'temperatureDesc').map(r=>r.place.id),['Z','A','B','Missing','Old']);assert.deepEqual(sort(rows,'rain').map(r=>r.place.id),['B','Z','A','Missing','Old']);assert.deepEqual(sort(rows,'name').map(r=>r.place.id),['A','B','Missing','Old','Z']);assert.equal(sort([a,row('Warning',1,{priority:3})],'warnings')[0].place.id,'Warning');assert.equal(rows[0],a,'sorting never mutates input');
 const radarFile=join(dir,'radar-render.mjs');
 await build({stdin:{contents:`import React from'react';import{renderToStaticMarkup}from'react-dom/server';import Panel from'./src/EnsemblePanel';export function render(presentation){return renderToStaticMarkup(React.createElement(Panel,{data:[],scenarios:[],models:[],runs:[],days:[],hours:[],elevation:0,unit:'kn',climate:[],loading:false,advancedMode:true,locationKey:'50:7',locationName:'QA',changeRadarEnabled:true,presentation}))}`,resolveDir:process.cwd(),loader:'tsx'},outfile:radarFile,bundle:true,platform:'node',format:'esm',jsx:'automatic',banner:{js:"import {createRequire} from 'node:module';const require=createRequire(import.meta.url);"},loader:{'.css':'empty'},logLevel:'silent'});
 const radar=await import(pathToFileURL(radarFile));assert.doesNotMatch(radar.render('cockpit'),/model-change-radar/);assert.match(radar.render('full'),/model-change-radar/);
 const contract=readFileSync('MID_PARAMETER_DISPLAY_PRECISION_CONTRACT.md','utf8');assert.match(contract,/3590/);assert.match(contract,/4377/);assert.match(contract,/Native source values/);
}finally{rmSync(dir,{recursive:true,force:true})}
console.log('MID243: precision boundary fixtures, traces, units, visibility, range collapse and stable missing-safe sort passed');
