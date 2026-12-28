import {weatherTwinLocationKey} from '../../src/weatherTwinLocationIdentity';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {isTwinVerifiedNonnegative,isTwinVerifiedTemperaturePair} from '../../src/twinObservationEvidence';
import {buildForecastVerificationReport,inferRegime,twinBiasEvidenceText,weightedPrediction,referenceRows,type BiasCorrection,type ModelWeight,type ForecastPrediction} from '../../src/forecastVerification';

import {verifyTwinDailyAccumulation,type TwinDailyRainProof} from '../../src/twinPrecipitationPeriodEvidence';

// Synthetic January CET fixture only. Real adapters must supply native intervals.
function syntheticRainProof(date:string,sourceId:string,amount:unknown):TwinDailyRainProof|undefined{
 if(typeof amount!=='number'||!Number.isFinite(amount)||amount<0)return undefined;
 const startMs=Date.parse(date+'T00:00:00+01:00'),endMs=startMs+86400000;
 const intervals=Array.from({length:24},(_,i)=>({sourceId,startMs:startMs+i*3600000,endMs:startMs+(i+1)*3600000,amountMm:i===0?amount:0}));
 const result=verifyTwinDailyAccumulation({sourceId,startMs,endMs},intervals);
 if(result.status!=='complete')throw new Error('Invalid synthetic daily rain fixture');
 return {schema:'mid-native-daily-rain.v1',sourceId,timezone:'Europe/Berlin',startMs,endMs,totalMm:result.totalMm,intervals:result.intervals};
}

afterEach(()=>vi.unstubAllGlobals());

describe('MID Audit 1.0 · unabhängige Messwerte bleiben NoData statt falscher Dry-Day-Skill',()=>{
 it('rejects non-numeric and invalid rain accumulations instead of coercing to 0 mm',()=>{
  for(const x of [null,undefined,Number.NaN,Infinity,-Infinity,'0','',false,-.01])
   expect(isTwinVerifiedNonnegative(x)).toBe(false);
  for(const x of [0,0.01,2,250,5000])expect(isTwinVerifiedNonnegative(x)).toBe(true);
 });
 it('rejects unphysical or missing Tmin/Tmax pairs but preserves real extremes',()=>{
  expect(isTwinVerifiedTemperaturePair(10,2)).toBe(true);
  expect(isTwinVerifiedTemperaturePair(0,-30)).toBe(true);
  expect(isTwinVerifiedTemperaturePair(60,40)).toBe(true);
  for(const [max,min] of [[null,2],[10,null],['10',2],[10,'2'],[Number.NaN,0],[0,Infinity],[2,10]])
   expect(isTwinVerifiedTemperaturePair(max,min)).toBe(false);
 });
 it('keeps available temperature skill while removing invalid precipitation and PoP samples',()=>{
  const store=new Map<string,string>();
  vi.stubGlobal('localStorage',{
   getItem:(key:string)=>store.get(key)??null,
   setItem:(key:string,value:string)=>{store.set(key,String(value));},
   removeItem:(key:string)=>{store.delete(key);},
   key:(i:number)=>[...store.keys()][i]??null,
   get length(){return store.size;},
  });
  const location={id:99,name:'Synthetische Messreferenz',latitude:50.82,longitude:7.14,timezone:'Europe/Berlin'};
  const key=weatherTwinLocationKey(location);
  const precipitation:[unknown,number][]=[[0,0],[2,100],[null,100],[-4,100],['0',100],[NaN,100],['missing',100]];
  const maxValues:[unknown,unknown][]= [[10,2],[10,2],[10,2],[null,2],[2,10],['10',2],[10,null]];
  const references=precipitation.map(([amount],i)=>{
   const source={id:'synthetic-measured',label:'Synthetische DWD-ähnliche Referenz',kind:'measured',quality:.95};
   const date='2024-01-'+String(i+1).padStart(2,'0');
   return {date,
    max:maxValues[i][0],min:maxValues[i][1],precipitation:amount,precipitationEvidence:syntheticRainProof(date,source.id,amount),gust:18,
    regime:'wechselhaft',source:source.label,quality:.95,confidence:'high',kind:'measured',sources:[source],coverageHours:24};
  });
  const captures=references.map((ref,i)=>{
   // Exactly 48h before target local noon (CET). Also valid under #890/#892.
   const issuedAt=new Date(Date.parse(ref.date+'T11:00:00Z')-48*3600000).toISOString();
   return {siteKey:key,id:'qa-'+i,targetDate:ref.date,issuedAt,leadHours:48,timezone:'Europe/Berlin',
    predictedRegime:'wechselhaft',predictions:[{id:'best_match',label:'Best Match',max:10,min:2,
     precipitation:0,probability:precipitation[i][1],gust:18,probabilityKind:'daily-wet-native'},
     {id:'ecmwf_ifs',label:'ECMWF IFS',max:10,min:2,precipitation:0,probability:precipitation[i][1],gust:18,probabilityKind:'daily-wet-native'}]};
  });
  const archived=JSON.stringify({version:3,updatedAt:'2024-01-12T00:00:00Z',captures,references,observations:[]});
  store.set('mid:forecast-verification:v3:'+key,archived);
  const report=buildForecastVerificationReport(key,[],[],location,[]);
  const best=report.models.find(row=>row.id==='best_match');
  expect(report.days).toBe(7);
  expect(best?.parameterMetrics.temperature?.samples).toBe(3);
  expect(best?.parameterMetrics.precipitation?.samples).toBe(2);
  expect(best?.parameterMetrics.probability?.samples).toBe(2);
  expect(best?.parameterMetrics.gust?.samples).toBe(7);
  expect(best?.brier).toBe(0);
  expect(report.calibrations.reduce((sum,row)=>sum+row.samples,0)).toBe(2);
  const bias=report.biases.find(row=>row.id==='ecmwf::ecmwf-ifs');
  expect(bias?.samples).toBe(7);
  expect(Object.values(bias?.corrections??{}).every(value=>Number.isFinite(value))).toBe(true);
  expect(bias?.corrections.precipitation).toBeGreaterThan(0);
  expect(bias?.corrections.temperature).toBe(0);
  expect(bias?.parameterSamples).toEqual({temperature:3,precipitation:2,gust:7});
  expect(store.get('mid:forecast-verification:v3:'+key)).toBe(archived);
 });
 it('never erases actual 0mm or caps extreme rain observations',()=>{
  expect(isTwinVerifiedNonnegative(0)).toBe(true);
  expect(isTwinVerifiedNonnegative(100000)).toBe(true);
  expect(isTwinVerifiedNonnegative(-1)).toBe(false);
 });
});

// LC 1.97 / #910: invoke the production classifier, not an isolated duplicate.
describe('Weather regime requires numeric rainfall for dry classifications',()=>{
 it('never classifies missing or invalid rain as dry even with sunny/terrain signals',()=>{
  const valley={terrain:'valley'} as Parameters<typeof inferRegime>[1];
  for(const rain of [undefined,null,NaN,Infinity,-Infinity,-.001,'0','',false]){
   const precipitation=rain as number;
   expect(inferRegime({precipitation,weatherCode:0,sunshineDuration:28800})).toBe('wechselhaft');
   expect(inferRegime({precipitation,min:0,max:12},valley)).toBe('wechselhaft');
   expect(inferRegime({precipitation,min:6,max:18,gust:24},valley)).toBe('wechselhaft');
  }
 });
 it('retains true zero, traces, threshold boundaries and positive extremes',()=>{
  const valley={terrain:'valley'} as Parameters<typeof inferRegime>[1];
  expect(inferRegime({precipitation:0,weatherCode:0})).toBe('hochdruck');
  expect(inferRegime({precipitation:.19999,weatherCode:0})).toBe('hochdruck');
  expect(inferRegime({precipitation:.2,weatherCode:0})).toBe('wechselhaft');
  expect(inferRegime({precipitation:.09999,min:0,max:12},valley)).toBe('inversion');
  expect(inferRegime({precipitation:.1,min:0,max:12},valley)).toBe('wechselhaft');
  expect(inferRegime({precipitation:100000,weatherCode:61})).toBe('dauerregen');
 });
 it('preserves independent positive weather evidence when rainfall is unknown',()=>{
  expect(inferRegime({precipitation:NaN,weatherCode:95})).toBe('gewitter');
  expect(inferRegime({precipitation:NaN,gust:34})).toBe('sturm');
  expect(inferRegime({precipitation:NaN,weatherCode:73})).toBe('winterlich');
  expect(inferRegime({precipitation:NaN,weatherCode:80})).toBe('konvektiv');
  expect(inferRegime({precipitation:NaN,weatherCode:61})).toBe('schauer');
 });
});

describe('LC 1.97 / #905 · bias evidence uses the actual parameter contributor',()=>{
 const makeBias=(id:string,corrections:BiasCorrection['corrections'],parameterSamples:BiasCorrection['parameterSamples']):BiasCorrection=>({
  id,label:id,regime:'wechselhaft',horizon:48,samples:18,confidence:'high',corrections,parameterSamples
 });
 const weight=(id:string,temp:number,rain:number):ModelWeight=>({
  id,label:id,independenceGroup:id,weight:50,days:18,confidence:'high',maxWeight:60,capConfidence:'high',
  capSamples:18,validationSamples:18,parameterWeights:{temperature:temp,precipitation:rain,probability:rain,sunshine:rain},parameterCaps:{}
 });
 const prediction=(id:string,precipitation=2):ForecastPrediction=>({id,label:id,max:10,min:2,precipitation,probability:70});
 it('requires actual active field and distinct bounded comparison days, not overall sample count',()=>{
  const b=makeBias('A',{temperature:.4,precipitation:-.8,gust:4},{temperature:1,precipitation:2,gust:18});
  expect(twinBiasEvidenceText(b,{temperature:new Set(['A']),precipitation:new Set(['A'])})).toBe('Lokaler Bias von A: Temperatur: 1 Vergleichstag · Niederschlag: 2 Vergleichstage.');
  expect(twinBiasEvidenceText(b,{temperature:new Set(),precipitation:new Set(['A'])})).toBe('Lokaler Bias von A: Niederschlag: 2 Vergleichstage.');
  expect(twinBiasEvidenceText(b,{temperature:new Set(['B']),precipitation:new Set(['B'])})).toBeUndefined();
  expect(twinBiasEvidenceText({...b,parameterSamples:undefined},{temperature:new Set(['A']),precipitation:new Set(['A'])})).toBeUndefined();
  expect(twinBiasEvidenceText({...b,parameterSamples:{temperature:19,precipitation:NaN}},{temperature:new Set(['A']),precipitation:new Set(['A'])})).toBeUndefined();
 });
 it('explains rain only for the selected coherent weather bundle and never for an absent model',()=>{
  const weights=[weight('A',50,10),weight('B',50,90),weight('absent',50,100)];
  const predictions=[prediction('A'),prediction('B')];
  const biases=[makeBias('absent',{precipitation:1},{precipitation:3}),makeBias('A',{precipitation:1},{precipitation:7}),makeBias('B',{precipitation:.5},{precipitation:2})];
  const evidence:string[]=[];
  const withEvidence=weightedPrediction(predictions,weights,biases,[],value=>evidence.push(value));
  expect(withEvidence).toEqual(weightedPrediction(predictions,weights,biases));
  expect(withEvidence?.precipitation).toBe(2.5);
  expect(evidence).toEqual(['Lokaler Bias von B: Niederschlag: 2 Vergleichstage.']);
 });
 it('suppresses zero-weight temperature and a rainfall correction clipped to an unchanged zero',()=>{
  const predictions=[prediction('A'),prediction('B',0)];
  const weights=[weight('A',100,10),weight('B',0,90)];
  const evidence:string[]=[];
  const biases=[makeBias('B',{temperature:1,precipitation:-1},{temperature:6,precipitation:6})];
  const result=weightedPrediction(predictions,weights,biases,[],value=>evidence.push(value));
  expect(result?.max).toBe(10);
  expect(result?.precipitation).toBe(0);
  expect(evidence).toEqual([]);
  expect(weightedPrediction([predictions[0]],weights,biases,[],value=>evidence.push(value))).toBeUndefined();
  expect(evidence).toEqual([]);
 });
});

it('retrospective references never accept a negative, coerced or missing rain amount as zero',()=>{
 const amounts=[0,.0001,5000,-1,'0',null,undefined,NaN];
 const dates=amounts.map((_,i)=>'2024-02-'+String(i+1).padStart(2,'0'));
 const daily={time:dates,temperature_2m_max:amounts.map(()=>10),temperature_2m_min:amounts.map(()=>2),
  precipitation_sum:amounts,weather_code:amounts.map(()=>0)};
 const rows=referenceRows({daily},'Synthetic','reanalysis',.7);
 expect(rows.map(row=>row.precipitation)).toEqual([0,.0001,5000]);
 expect(rows.map(row=>row.date)).toEqual(dates.slice(0,3));
});
