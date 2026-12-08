import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {currentSurroundingsTemperature,type SurroundingsTemperatureRequest} from '../../src/surroundingsTemperatureDisplay';
import {surroundingsTemperaturePlacesKey,type SurroundingsTemperatureSnapshot} from '../../src/currentSurroundingsTemperature';

const t0=Date.parse('2026-11-15T12:00:00Z');
const keyA='city:50.00000:7.00000|site:50.10000:7.10000';
const keyB='city:50.00000:7.00000|site:50.10001:7.10000';
const original:SurroundingsTemperatureSnapshot={
 source:'Open-Meteo',modelLabel:'Best Match',
 validTime:t0,checkedAt:t0+60_000,values:{'city':0,'site':-3.5},
 available:2,requested:2,temporalMethod:'original'
};
const state=(targetTime=t0,placesKey=keyA,interpolate=false,snapshot:SurroundingsTemperatureSnapshot|undefined=original):
 SurroundingsTemperatureRequest=>({targetTime,placesKey,interpolate,snapshot});

describe('MID Umfeld-Wetter: Temperaturwerte dürfen nicht über Zieltermine wandern',()=>{
 it('preserves a genuinely current zero and native provider provenance',()=>{
  const result=currentSurroundingsTemperature(state(),t0,keyA,false);
  expect(result).toBe(original);
  expect(result?.values.city).toBe(0);
  expect(result?.modelLabel).toBe('Best Match');
  expect(result?.validTime).toBe(t0);
 });
 it('never presents the previous quarter-hour after fast slider movement',()=>{
  // Two distinct requests can use the SAME nearest original hourly validTime.
  const previous=state(t0,keyA,false);
  expect(currentSurroundingsTemperature(previous,t0+15*60_000,keyA,false)).toBeUndefined();
  expect(currentSurroundingsTemperature(previous,t0+30*60_000,keyA,false)).toBeUndefined();
  const next=state(t0+15*60_000,keyA,false,original);
  expect(currentSurroundingsTemperature(next,t0+15*60_000,keyA,false)).toBe(original);
 });
 it('does not leak a site or model method across location, source or mode switches',()=>{
  expect(currentSurroundingsTemperature(state(),t0,keyB,false)).toBeUndefined();
  expect(currentSurroundingsTemperature(state(),t0,keyA,true)).toBeUndefined();
  const interpolated:SurroundingsTemperatureSnapshot={
   ...original,validTime:t0+15*60_000,temporalMethod:'linear',
   sourceTimes:[t0,t0+60*60_000]
  };
  const next=state(t0+15*60_000,keyA,true,interpolated);
  expect(currentSurroundingsTemperature(next,t0+15*60_000,keyA,true)?.temporalMethod).toBe('linear');
  expect(currentSurroundingsTemperature(next,t0+15*60_000,keyA,false)).toBeUndefined();
 });
 it('retains NoData on a failed request, missing context or invalid UTC target',()=>{
  expect(currentSurroundingsTemperature({...state(),snapshot:undefined},t0,keyA,false)).toBeUndefined();
  expect(currentSurroundingsTemperature(undefined,t0,keyA,false)).toBeUndefined();
  expect(currentSurroundingsTemperature(state(),NaN,keyA,false)).toBeUndefined();
  expect(currentSurroundingsTemperature(state(),t0,'',false)).toBeUndefined();
 });
 it('preserves ordered exact place identity across cloned viewport inventories',()=>{
  const places=[{id:'city|a:1',lat:50.1,lon:7.2},{id:'site',lat:50.2,lon:7.3}];
  const key=surroundingsTemperaturePlacesKey(places);
  expect(key).not.toBe('');
  expect(surroundingsTemperaturePlacesKey(places.map(p=>({...p})))).toBe(key);
  expect(JSON.parse(key)).toEqual(places);
  expect(surroundingsTemperaturePlacesKey([...places].reverse())).not.toBe(key);
  expect(surroundingsTemperaturePlacesKey([{...places[0],lat:50.10000001},places[1]])).not.toBe(key);
  expect(surroundingsTemperaturePlacesKey([{...places[0],id:'city:a|1'},places[1]])).not.toBe(key);
  for(const lat of [NaN,Infinity,-Infinity,91,-91])
   expect(surroundingsTemperaturePlacesKey([{...places[0],lat}])).toBe('');
  expect(surroundingsTemperaturePlacesKey([])).toBe('');
  expect(surroundingsTemperaturePlacesKey(Array(6).fill(places[0]))).toBe('');
 });
 it('the real surroundings UI gates markers, site and provenance on the same request identity',()=>{
  const ui=readFileSync('src/CurrentSurroundings.tsx','utf8');
  const helper=readFileSync('src/surroundingsTemperatureDisplay.ts','utf8');
  expect(ui).toContain('temperaturePlacesKey=useMemo(');
  expect(ui).toContain('JSON.parse(temperaturePlacesKey) as SurroundingsTemperaturePlace[]');
  expect(ui).toContain('[temperaturePlacesKey]');
  expect(ui).toContain('window.cancelAnimationFrame(pendingFrame)');
  expect(ui).toContain('const requested={targetTime:temperatureTarget,placesKey:temperaturePlacesKey,interpolate:temperatureInterpolate}');
  expect(ui).toContain('currentSurroundingsTemperature(temperatureRequest,temperatureTarget,temperaturePlacesKey,temperatureInterpolate)');
  expect(ui).toContain('const temperatures=temperatureGrid?.values;');
  expect(ui).toContain('temperatures?.[place.id]');
  expect(ui).toContain('temperatures?.[siteId]');
  expect(ui).toContain('temperatureGrid.validTime');
  expect(helper).toContain('state.targetTime!==targetTime');
  expect(helper).toContain('state.placesKey!==placesKey');
  expect(helper).toContain('state.interpolate!==interpolate');
  expect(ui).toContain('controller.abort()');
  // Preserve the previously browser-verified dynamic accessible label, and
  // add the semantic slider value. Neither Chromium nor a screenreader loses the date.
  expect(ui).toContain('aria-label={`Wolkenprognose:');
  expect(ui).toContain('aria-valuetext={');
  expect(ui).toContain('Originaltermin nicht bestätigt');
  expect(ui).toContain("temperatureCandidate?.validTime!==temperatureTarget");
  expect(ui).toContain("cloudPaintStatus!=='ready'");
  expect(ui).toContain('const temperatureInterpolate=false');
  expect(ui).toContain("mode==='cloud'?(cloudForecast.image?cloudTarget:NaN):radarTarget");
  expect(ui).toContain("mode==='cloud'?cloudDisplayTime:mode==='radar'?displayTime:undefined");
  expect(ui).toContain("mode==='cloud'?forecastSiteTemperature:radarAtNow");
  expect(ui).not.toContain('aria-label="Wolkenprognosezeit wählen"');
 });
});
