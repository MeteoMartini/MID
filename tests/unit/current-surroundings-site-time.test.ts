import {beforeEach,describe,expect,it,vi} from 'vitest';
import {createElement,type ReactNode} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import CurrentSurroundings from '../../src/CurrentSurroundings';
import {formatWeatherValue} from '../../src/weatherValueFormat';
import type {SurroundingsTemperatureSnapshot} from '../../src/currentSurroundingsTemperature';

// Render the real JSX with React SSR. Seed the component's hook state without
// effects/network; substitute only map/GPU, preference and data-loading hosts.
// Time formatting, site-value selection and request matching remain real.
// This does not qualify browser paint, lifecycle, interaction or accessibility.
const harness=vi.hoisted(()=>({mode:'cloud' as 'cloud'|'radar',slot:0,state:new Map<number,unknown>()}));
vi.mock('react',async original=>{
 const actual=await original<typeof import('react')>();
 return {...actual,useState:<T,>(initial:T|(()=>T))=>{
  const slot=harness.slot++;
  return actual.useState(harness.state.has(slot)?harness.state.get(slot) as T:initial);
 }};
});
vi.mock('../../src/useDisplayPreference',()=>({useDisplayPreference:()=>[harness.mode,()=>{}],displayChoice:()=>()=>true}));
vi.mock('../../src/currentSurroundingsCloudImage',()=>({useSurroundingsCloudImage:()=>({image:null,loading:false,unavailable:true})}));
vi.mock('../../src/currentSurroundingsTemperature',()=>({loadSurroundingsTemperatures:()=>{throw Error('SSR must not fetch')}}));
vi.mock('../../src/CompositeData',()=>({compositeWmsProxy:()=>'',openFreeMapVectorTileProxy:()=>'',openFreeMapGlyphProxy:()=>'',loadCompositeTimes:()=>{throw Error('SSR must not fetch')},loadOperaRaster:()=>{throw Error('SSR must not fetch')}}));
vi.mock('../../src/modelMapGeography',()=>({loadModelMapGeography:()=>{throw Error('SSR must not fetch')}}));
vi.mock('../../src/workerClient',()=>({browserExternalWeatherFallbackAllowed:()=>false}));
vi.mock('../../src/mapReferenceLayers',()=>({compositeReferenceLayers:()=>[]}));
vi.mock('../../src/MapLibreCore',()=>({
 MidMapLibre:({children}:{children:ReactNode})=>children,
 ImageQuadLayer:()=>null,MapFitBounds:()=>null,useMidMap:()=>null,
 HtmlMarker:({html,className}:{html:string;className:string})=>createElement('div',{className,dangerouslySetInnerHTML:{__html:html}})
}));
vi.mock('../../src/MapLibreLegacyCompat',()=>({VectorReferenceLayer:()=>null}));
vi.mock('../../src/UnifiedVectorBasemap',()=>({default:()=>null}));
vi.mock('../../src/surroundingsCitySelection',()=>({
 chooseSurroundingsCities:()=>[{id:'city:50.00000:7.00000',name:'Bonn',lat:50,lon:7}],citiesFromMapFeatures:()=>[]
}));

const NOW=Date.parse('2026-12-13T12:00:00Z');
const SITE='site:50.10000:7.10000',CITY='city:50.00000:7.00000';
const PLACES=`${CITY}:50.00000:7.00000|${SITE}:50.10000:7.10000`;
type Scenario={
 mode?:'cloud'|'radar';cloudStep?:number;radarStep?:number;temperature?:number;temperatureTime?:string;
 forecast?:number|null;siteMissing?:boolean;requestOffset?:number;
};
function renderScenario({mode='cloud',cloudStep=0,radarStep=0,temperature=11,temperatureTime='2026-12-13T12:00:00Z',forecast=3,siteMissing=false,requestOffset=0}:Scenario={}){
 harness.mode=mode;harness.slot=0;
 const target=NOW+(mode==='cloud'?cloudStep:radarStep)*15*60000;
 const snapshot:SurroundingsTemperatureSnapshot|undefined=forecast===null?undefined:{
  source:'Open-Meteo',modelLabel:'Best Match',validTime:target,checkedAt:NOW,
  values:{[CITY]:4,...(siteMissing?{}:{[SITE]:forecast})},available:siteMissing?1:2,requested:2,temporalMethod:'original'
 };
 // Indexed initial state is deliberately guarded by the full slot count below.
 // A component hook inventory change requires an explicit harness update.
 harness.state=new Map([
  [0,radarStep],[1,cloudStep],[5,NOW],[13,[]],[14,{width:320,height:220}],[15,false],
  [17,{targetTime:target+requestOffset,placesKey:PLACES,interpolate:mode==='cloud'&&cloudStep>0,snapshot}]
 ] as [number,unknown][]);
 const html=renderToStaticMarkup(createElement(CurrentSurroundings,{
  lat:50.1,lon:7.1,name:'Standort A',timezone:'UTC',temperature,temperatureTime,onOpen:()=>{}
 }));
 expect(harness.slot).toBe(18);
 const marker=/<div class="current-surroundings-center-marker">([\s\S]*?)<\/div>/.exec(html)?.[1];
 const sources=/<details class="current-surroundings-sources">([\s\S]*?)<\/details>/.exec(html)?.[1];
 expect(marker).toBeDefined();expect(sources).toBeDefined();
 return {html,marker:marker!,sources:sources!};
}
const siteTime='Temperatur am gewählten Ort · 12:00 Uhr';
function expectSiteValue(marker:string,value:number){
 expect(marker).toContain(`${formatWeatherValue(value,'temperature','overview')} Grad Celsius`);
}
function expectNoSiteTemperature(marker:string){expect(marker).not.toContain('Grad Celsius');}

beforeEach(()=>{harness.slot=0;harness.state.clear();});
describe('CurrentSurroundings: source time belongs to the displayed site temperature',()=>{
 it.each([
  {mode:'cloud',temperature:11},{mode:'cloud',temperature:0},{mode:'cloud',temperature:-6},
  {mode:'radar',temperature:11},{mode:'radar',temperature:0},{mode:'radar',temperature:-6}
 ] as const)('preserves current $mode value $temperature and its original time',options=>{
  const {marker,sources}=renderScenario(options);
  expectSiteValue(marker,options.temperature);expect(sources).toContain(siteTime);
 });
 it.each([3,0,-6])('keeps forecast site value %s and its real grid time without current provenance',forecast=>{
  const {marker,sources}=renderScenario({cloudStep:4,forecast});
  expectSiteValue(marker,forecast);expect(sources).not.toContain('Temperatur am gewählten Ort');
  expect(sources).toContain('Open-Meteo Best Match');expect(sources).toContain('Originaltermin 13.12., 13:00');
 });
 it('does not claim current-site provenance when the future grid is NoData',()=>{
  const {marker,sources}=renderScenario({cloudStep:4,forecast:null});
  expectNoSiteTemperature(marker);expect(sources).not.toContain('Temperatur am gewählten Ort');
  expect(sources).toContain('Kein zeitlich und räumlich belegtes Temperaturfeld verfügbar');
 });
 it('retains a valid neighboring field when the forecast site itself is missing',()=>{
  const {marker,sources}=renderScenario({cloudStep:4,siteMissing:true});
  expectNoSiteTemperature(marker);expect(sources).not.toContain('Temperatur am gewählten Ort');
  expect(sources).toContain('Originaltermin 13.12., 13:00');expect(sources).toContain('1/2 Orte');
 });
 it('retains the request guard against stale forecast values and removes unrelated current provenance',()=>{
  const {marker,sources}=renderScenario({cloudStep:4,requestOffset:-15*60000});
  expectNoSiteTemperature(marker);expect(sources).not.toContain('Temperatur am gewählten Ort');
  expect(sources).toContain('Kein zeitlich und räumlich belegtes Temperaturfeld verfügbar');
 });
 it.each([-1,1,8])('does not expose current-site temperature or its time on radar step %s',radarStep=>{
  const {marker,sources}=renderScenario({mode:'radar',radarStep});
  expectNoSiteTemperature(marker);expect(sources).not.toContain('Temperatur am gewählten Ort');
 });
 it.each([
  {mode:'cloud',temperature:NaN},{mode:'cloud',temperature:Infinity},{mode:'cloud',temperature:-Infinity},
  {mode:'radar',temperature:NaN},{mode:'radar',temperature:Infinity},{mode:'radar',temperature:-Infinity}
 ] as const)('retains NoData for $mode current value $temperature',options=>{
  const {marker,sources}=renderScenario(options);
  expectNoSiteTemperature(marker);expect(sources).not.toContain('Temperatur am gewählten Ort');
 });
 it('does not fabricate missing current time or suppress the otherwise valid value',()=>{
  const {marker,sources}=renderScenario({temperatureTime:''});
  expectSiteValue(marker,11);expect(sources).not.toContain('Temperatur am gewählten Ort');
 });
 it('restores current provenance when the selected view returns to current cloud or radar',()=>{
  for(const mode of ['cloud','radar'] as const){
   const away=renderScenario({mode,cloudStep:4,radarStep:1});
   expect(away.sources).not.toContain('Temperatur am gewählten Ort');
   const current=renderScenario({mode,temperature:0});
   expectSiteValue(current.marker,0);expect(current.sources).toContain(siteTime);
  }
 });
});
