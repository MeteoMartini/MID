import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
// MeteoAlarm serves a point tile without any warning area with an empty body. That is positive
// geometry evidence ("no area here"), not an outage: a bbox neighbour must not be shown.
const src=readFileSync('worker-src/00-core-observations.js','utf8');
const pick=name=>{const start=src.indexOf(`function ${name}(`);assert.ok(start>=0,name);const asyncStart=src.slice(start-6,start)==='async '?start-6:start,end=src.indexOf('\n}\n',start);const line=src.slice(asyncStart,src.indexOf('\n',start));return line.endsWith('}')?line:src.slice(asyncStart,end+3)};
const names=['meteoalarmTilePoint','meteoalarmPointGeometry','meteoalarmPointContext','meteoalarmGeometryServes','meteoalarmBoxContains','meteoalarmBoxArea'];
const build=new Function('fetch','fetchJson','meteoalarmMvtAreas','meteoalarmTileContains',`const METEOALARM_VIS='https://vis.test/api/v1/';const number=v=>Number.isFinite(Number(v))?Number(v):undefined;const meteoalarmVisCountryCode=c=>c;const meteoalarmAreaNameScore=()=>0;const meteoalarmBestAreaForHazard=c=>c[0];${names.map(pick).join('\n')}\nreturn meteoalarmPointContext;`);
const id='inland',areas=[{featureId:id,name:'Inland',bb:[[3,50],[8,54]]}],hazards=[{featureId:id,typeId:1,levelId:3}];
async function run({point,region}){
 const zooms=[];
 const fetch=async url=>{const zoom=Number(url.match(/tiles\/(\d+)\//)[1]);zooms.push(zoom);const body=zoom===10?point:region;if(body===null)return new Response('',{status:503});return new Response(new Uint8Array(body.length?[1]:[]))};
 let current;
 const context=build(async url=>{const response=await fetch(url);current=Number(url.match(/tiles\/(\d+)\//)[1])===10?point:region;return response},async()=>({areas,hazards}),()=>current,area=>area.atPoint===true);
 return{result:await context('NL',52.96,4.76,'Den Helder'),zooms};
}
const neighbour={featureId:id,country:'NL',atPoint:false};
let r=await run({point:[],region:[neighbour]});
assert.deepEqual(r.result.hazards,[],'Empty point tile with confirmed geometry elsewhere excludes the neighbour.');
assert.equal(r.result.selection,'official-map-polygon');assert.equal(r.result.geometryError,undefined);assert.deepEqual(r.zooms,[10,6]);
for(const region of[[],[{featureId:'other',country:'NL'}],[{...neighbour,country:'BE'}],null]){
 r=await run({point:[],region});
 assert.equal(r.result.hazards.length,1,'Unconfirmed geometry keeps the conservative fallback: never silently drop a warning.');
 assert.notEqual(r.result.selection,'official-map-polygon');assert.ok(r.result.geometryError);
}
r=await run({point:[{...neighbour,atPoint:true}],region:[]});
assert.equal(r.result.hazards.length,1);assert.deepEqual(r.zooms,[10],'A populated point tile needs no second request.');
r=await run({point:null,region:[neighbour]});
assert.equal(r.result.hazards.length,1);assert.ok(r.result.geometryError,'A failed tile request is still an outage.');
console.log('✓ MeteoAlarm: leere Punktkachel schließt Nachbargebiete nur bei bestätigter Geometrie aus');
// Several candidates are confirmed at their own centres; more than four distinct tiles stay unverified.
const serves=new Function('meteoalarmPointGeometry',`${pick('meteoalarmTilePoint')}\n${pick('meteoalarmGeometryServes')}\nreturn meteoalarmGeometryServes;`);
const calls=[],geometry=serves(async(code,lat,lon)=>{calls.push(lon);return{regionFeatureIds:new Set([`f${Math.round(lon)}`])}});
const box=lon=>({featureId:`f${lon}`,bb:[[lon-1,45],[lon+1,47]]});
assert.equal(await geometry('IT',[box(8),box(20)],'2027-01-01'),true);assert.equal(calls.length,2);
assert.equal(await geometry('IT',[box(-40),box(-10),box(20),box(50),box(80)],'2027-01-01'),false,'Bounded request budget keeps the fallback.');assert.equal(calls.length,2);
console.log('✓ MeteoAlarm: Geometriebestätigung je Kandidat mit begrenztem Abrufbudget');
