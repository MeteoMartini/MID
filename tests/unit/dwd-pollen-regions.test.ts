import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {findPollenRegion,pollenForecastsForRegion,type PollenRegion} from '../../src/pollenRegion';

type Feature={geometry:{type:string;coordinates:unknown[]}|null;properties:Record<string,unknown>};
const fixture=JSON.parse(readFileSync('tests/unit/fixtures/dwd-pollen-partial-areas-20261225.json','utf8')) as {features:Feature[]};
const worker=readFileSync('worker-src/00-core-observations.js','utf8');
const source=(name:string)=>{const start=worker.indexOf(`function ${name}(`),end=worker.indexOf('\n}\n',start);if(start<0||end<0)throw Error(`${name} fehlt im Worker`);return worker.slice(start,end+2)};
const load=()=>Function(`${source('dwdPollenNativeIndex')}\n${source('dwdPollenLevelCode')}\n${source('dwdPollenRegions')}\n${source('dwdPollenRows')}\n${source('dwdPollenIssuedAt')}\nreturn{dwdPollenRegions,dwdPollenRows,dwdPollenIssuedAt}`)() as {dwdPollenRegions:(f:Feature[])=>PollenRegion[];dwdPollenRows:(f:Feature[])=>{regionId:number;pollenType:string;pollenValue:string;pollenInt:number;forecastDate:string}[];dwdPollenIssuedAt:(f:Feature[])=>string|undefined};
const square=(x:number,y:number,size:number)=>[[x,y],[x+size,y],[x+size,y+size],[x,y+size],[x,y]];

describe('DWD-Pollenregionen aus mehreren Teilflächen',()=>{
 it('behält jede vom DWD gelieferte Teilfläche einer Region',()=>{
  const regions=load().dwdPollenRegions(fixture.features);
  expect(regions.filter(region=>region.id===12)).toHaveLength(4);
  expect(regions.every(region=>region.geometry?.type==='Polygon')).toBe(true);
 });
 it('ordnet Hamburg und Kiel zu, obwohl die erste Teilfläche nur vier Punkte hat',()=>{
  const regions=load().dwdPollenRegions(fixture.features);
  expect(findPollenRegion(53.55,9.99,regions)?.id).toBe(12);
  expect(findPollenRegion(54.32,10.05,regions)?.id).toBe(12);
 });
 it('zählt eine Insel im Loch einer Region zur inneren Region',()=>{
  const outer:PollenRegion={id:1,name:'außen',geometry:{type:'Polygon',coordinates:[square(0,0,10),square(4,4,2)]}},inner:PollenRegion={id:2,name:'innen',geometry:{type:'Polygon',coordinates:[square(4,4,2)]}};
  expect(findPollenRegion(5,5,[outer,inner])?.id).toBe(2);
  expect(findPollenRegion(1,1,[outer,inner])?.id).toBe(1);
  expect(findPollenRegion(5,5,[outer])).toBeNull();
 });
 it('liest auch mehrteilige Flächen aus zwischengespeicherten Antworten',()=>{
  const region:PollenRegion={id:20,name:'mehrteilig',geometry:{type:'MultiPolygon',coordinates:[[square(0,0,1)],[square(5,5,2)]]}};
  expect(findPollenRegion(6,6,[region])?.id).toBe(20);
  expect(findPollenRegion(3,3,[region])).toBeNull();
 });
 it('stellt Flächen mit Löchern ans Ende, damit ältere App-Stände die innere Region zuerst treffen',()=>{
  const regions=load().dwdPollenRegions(fixture.features),holes=regions.map(region=>(region.geometry?.coordinates.length??0)>1);
  expect(holes.indexOf(true)).toBeGreaterThan(holes.lastIndexOf(false));
 });
 it('führt je Region, Pollenart und Tag genau eine Zeile',()=>{
  const rows=load().dwdPollenRows(fixture.features);
  expect(fixture.features.length).toBeGreaterThan(rows.length);
  expect(rows).toHaveLength(6);
 });
 it('macht widersprüchliche Teilflächen nicht zu einer erfundenen Stufe, sondern zu fehlend',()=>{
  const base=fixture.features[0],feature=(value:string,index:number):Feature=>({geometry:base.geometry,properties:{...base.properties,PARAMETER_VALUE:value,POLLENINT:index}});
  const rows=load().dwdPollenRows([feature('gering',1),feature('hoch',3)]);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({pollenValue:'-1',pollenInt:-1});
 });
 it('gibt den Vorhersagetag als Kalendertag aus, wie ihn die App vergleicht',()=>{
  expect(new Set(load().dwdPollenRows(fixture.features).map(row=>row.forecastDate))).toEqual(new Set(['2026-12-25']));
 });
 it('führt die DWD-Schreibweise Beifuß unter dem in der App erwarteten Namen',()=>{
  const types=/const POLLEN_TYPES=(\[[^\]]*\])/.exec(worker)?.[1].replaceAll("'",'"')??'[]',base=fixture.features[0];
  const rows=load().dwdPollenRows(['Hasel','Erle','Esche','Birke','Gräser','Roggen','Beifuß','Ambrosia'].map(name=>({...base,properties:{...base.properties,PARAMETER_NAME:name}})));
  expect(rows.map(row=>row.pollenType)).toEqual(JSON.parse(types));
 });
 it('liest alle sieben Stufen der amtlichen DWD-Legende',()=>{
  const legend=['keine Belastung','keine bis geringe Belastung','geringe Belastung','geringe bis mittlere Belastung','mittlere Belastung','mittlere bis hohe Belastung','hohe Belastung'],codes=['0','0-1','1','1-2','2','2-3','3'],base=fixture.features[0];
  const code=(value:unknown,index:unknown)=>load().dwdPollenRows([{...base,properties:{...base.properties,PARAMETER_VALUE:value,POLLENINT:index}}])[0].pollenValue;
  legend.forEach((name,index)=>{
   expect(code(name,index)).toBe(codes[index]);
   expect(code(name.replace(' Belastung',''),index)).toBe(codes[index]);
   expect(code(codes[index],index)).toBe(codes[index]);
  });
  expect(code('gering bis mittel',3)).toBe('1-2');
  expect(code('neuer Wortlaut',5)).toBe('2-3');
  expect(code('neuer Wortlaut',0)).toBe('neuer Wortlaut');
  expect(code('',0)).toBe('');
  expect(code('-1',-1)).toBe('-1');
 });
 it('nennt den echten Ausgabezeitpunkt des DWD und erfindet aus einem reinen Datum keine Uhrzeit',()=>{
  const {dwdPollenIssuedAt}=load(),dateOnly=fixture.features.map(feature=>({...feature,properties:{...feature.properties,SYSTEM_DATE:undefined}}));
  expect(dwdPollenIssuedAt(fixture.features)).toBe('2026-12-25T10:00:08.000Z');
  expect(dwdPollenIssuedAt(dateOnly)).toBeUndefined();
 });
});
describe('Abruf beim DWD',()=>{
 it('fordert die Flächen nur für eine Pollenart und einen gelieferten Tag an',async()=>{
  const calls:URLSearchParams[]=[];
  const fetchStub=async(url:string)=>{calls.push(new URL(url).searchParams);return new Response(JSON.stringify(fixture))};
  const names=['dwdPollenNativeIndex','dwdPollenLevelCode','dwdPollenRegions','dwdPollenRows','dwdPollenIssuedAt','async dwdPollenFeatures','async dwdPollenForecast'].map(name=>name.startsWith('async ')?`async ${source(name.slice(6))}`:source(name)).join('\n');
  const run=Function('fetchWithDeadline','DWD_POLLEN_WFS','WORKER_VERSION','POLLEN_TYPES',`${names}\nreturn dwdPollenForecast`)(fetchStub,'https://dwd.invalid/ows','test',['Hasel','Birke']) as ()=>Promise<{regions:unknown[];forecasts:unknown[];productUpdatedAt?:string}>;
  const result=await run();
  expect(calls).toHaveLength(2);
  expect(calls[0].get('propertyName')).not.toContain('THE_GEOM');
  expect(calls[1].get('cql_filter')).toBe("PARAMETER_NAME='Hasel' AND FORECAST_DATE='2026-12-25T00:00:00Z'");
  expect(result.regions.length).toBeGreaterThan(3);
  expect(result.productUpdatedAt).toBe('2026-12-25T10:00:08.000Z');
 });
});
describe('Tageswerte im DWD-Zeitformat',()=>{
 it('ordnet Zeilen mit Uhrzeit demselben Kalendertag zu',()=>{
  const rows=pollenForecastsForRegion([{regionId:1,forecastDate:'2026-12-25T00:00:00Z'},{regionId:2,forecastDate:'2026-12-25'}],1);
  expect(rows).toEqual([{regionId:1,forecastDate:'2026-12-25'}]);
 });
});
