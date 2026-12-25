import {describe,it,expect} from 'vitest';
import {radarChartRelevant,radarDryRemainder,radarRainEndedText} from '../../src/radarRainEnd';
import {dryRadarNowcastProbability} from '../../src/forecastFusion';
import type {RadarNowcast} from '../../src/weather';

const MIN=60000,OBS=Date.UTC(2026,11,24,23,15),NOW=OBS+8*MIN,END=Date.UTC(2026,11,25,0,0),WINDOW={startEpoch:END-60*MIN,endEpoch:END};
/** DWD RV point series −60…+120 min. `wet` lists end stamps relative to the observation. */
const radar=(wet:number[],extra:Partial<RadarNowcast>={},missing:number[]=[]):RadarNowcast=>({source:'dwd',provider:'DWD RV',quality:'high',coverage:true,radarProbability:5,currentRate:wet.includes(0)?.12:0,peakRate:Math.max(0,...wet.filter(m=>m>=0).map(()=>.12)),siteEchoThreshold:.025,nearbyEchoThreshold:.09,observedAt:new Date(OBS).toISOString(),siteIntervals:[],
 nowcastSeries:Array.from({length:37},(_,i)=>(i-12)*5).map(m=>({time:new Date(OBS+m*MIN).toISOString(),rate:missing.includes(m)?0:wet.includes(m)?.12:0,nearbyRate:0,hitClass:missing.includes(m)?'missing':wet.includes(m)?'site':'dry',dataAvailable:!missing.includes(m),future:m>0})),...extra} as RadarNowcast);
const blend=(r:RadarNowcast)=>{const rest=radarDryRemainder(r,WINDOW);return rest?dryRadarNowcastProbability(85,r,0,rest.endEpoch,(rest.endEpoch-rest.startEpoch)/MIN):null};

describe('rain that ended within the running model hour',()=>{
 it('uses the dry rest of the hour instead of the whole clock hour (Bonn, 25.12.2026, 00:15)',()=>{
  const r=radar([-15,-10,-5]);
  expect(dryRadarNowcastProbability(85,r,0,WINDOW.endEpoch,60)).toBeNull();
  expect(radarDryRemainder(r,WINDOW)).toEqual({startEpoch:OBS,endEpoch:END});
  expect(blend(r)?.probability).toBeLessThan(15);
 });
 it.each([['rain now',radar([-5,0])],['rain later in the hour',radar([-5,30],{arrivalMinutes:25})],['a data gap in the rest',radar([-5],{},[20])]] as const)('gives no all-clear with %s',(_,r)=>expect(blend(r)).toBeNull());
 it('needs an observation inside the window',()=>{
  expect(radarDryRemainder(radar([],{observedAt:new Date(END).toISOString()}),WINDOW)).toBeNull();
  expect(radarDryRemainder(radar([],{observedAt:undefined}),WINDOW)).toBeNull();
  expect(radarDryRemainder(radar([]),undefined)).toBeNull();
 });
 it('names end and evidenced dry horizon',()=>{
  const clock=(e:number)=>new Date(e).toISOString().slice(11,16);
  expect(radarRainEndedText(radar([-15,-10,-5]),clock)).toBe('Niederschlag am Standort laut Radar seit 23:10 Uhr beendet; bis 01:15 Uhr kein weiterer erkennbar.');
  expect(radarRainEndedText(radar([]),clock)).toBe('');
  expect(radarRainEndedText(radar([-5],{},[60]),clock)).toBe('');
  expect(radarRainEndedText(radar([-5,90]),clock)).toBe('');
 });
});

describe('radar chart visibility',()=>{
 it('stays visible while the shown hour contains rain',()=>expect(radarChartRelevant(radar([-50]),5,NOW)).toBe(true));
 it('is visible when the model expects rain but the radar is dry',()=>{
  expect(radarChartRelevant(radar([]),85,NOW)).toBe(true);expect(radarChartRelevant(radar([]),29,NOW)).toBe(false);
 });
 it('shows nearby and future echoes',()=>{
  expect(radarChartRelevant(radar([115]),0,NOW)).toBe(true);
  const near=radar([]);near.nowcastSeries![20].nearbyRate=.5;expect(radarChartRelevant(near,0,NOW)).toBe(true);
 });
 it('never shows an unusable or outdated radar as dry',()=>{
  expect(radarChartRelevant(null,85,NOW)).toBe(false);
  expect(radarChartRelevant(radar([],{coverage:false}),85,NOW)).toBe(false);
  expect(radarChartRelevant(radar([],{source:'model'}),85,NOW)).toBe(false);
  expect(radarChartRelevant(radar([]),85,OBS+40*MIN)).toBe(false);
  expect(radarChartRelevant(radar([],{nowcastSeries:[]}),85,NOW)).toBe(false);
 });
});
