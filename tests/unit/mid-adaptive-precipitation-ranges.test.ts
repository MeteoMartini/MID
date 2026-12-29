import {beforeAll,describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {buildSync} from 'esbuild';
import {aprRangeLabel,ensemblePrecipitationSpan} from '../../src/adaptivePrecipitationRanges';
import type {ParameterEvidence} from '../../src/ensembleAssessment';
import type {EnsembleDay} from '../../src/weather';
import {formatWeatherAmount} from '../../src/weatherValueFormat';
import {precipitationAmountLabel} from '../../src/precipitation';

const now=Date.UTC(2027,0,1,12);
const evidence=(change:Partial<ParameterEvidence>={},coverage:Partial<ParameterEvidence['coverage']>={}):ParameterEvidence=>({low:0,high:15,...change,coverage:{members:40,expectedMembers:40,families:3,expectedFamilies:3,freshFamilies:3,oldestInitialisation:new Date(now-6*3600000).toISOString(),freshUntil:null,maxAgeHours:6,...coverage}});

describe('admission of a visible precipitation range (#1147)',()=>{
 it('passes native member quantiles through unchanged',()=>expect(ensemblePrecipitationSpan(evidence({low:.26,high:112.173}),now)).toEqual({low:.26,high:112.173,members:40,families:3}));
 it.each([
  ['no evidence',undefined],['missing bound',evidence({low:null})],['invalid bound',evidence({high:Number.NaN})],['negative bound',evidence({low:-1})],['inverted bounds',evidence({low:9,high:2})],
  ['a single family',evidence({},{families:1})],['too few members',evidence({},{members:9,expectedMembers:9})],['large member gaps',evidence({},{members:20,expectedMembers:40})],
  ['an outdated run',evidence({},{oldestInitialisation:new Date(now-49*3600000).toISOString()})],
 ] as const)('gives no range for %s',(_,value)=>expect(ensemblePrecipitationSpan(value,now)).toBeUndefined());
 it('keeps a real dry distribution',()=>expect(ensemblePrecipitationSpan(evidence({low:0,high:0}),now)).toMatchObject({low:0,high:0}));
});

describe('amount labels',()=>{
 it('preserves independent units and traces',()=>{expect(formatWeatherAmount(.4,'snowDepth')).toBe('<1 cm');expect(formatWeatherAmount(null,'snowDepth')).toBe('–');expect(precipitationAmountLabel({precipitation:1,snowfall:.03})).toContain('<1 cm');expect(precipitationAmountLabel({precipitation:1,snowfall:12.7})).toContain('13 cm');});
 it('shows whole snow cm in overview and detail without inventing dry weather',()=>{
  expect(formatWeatherAmount(.7,'snowfall','overview')).toBe('<1 cm');
  expect(formatWeatherAmount(6.5,'snowfall','overview')).toBe('7 cm');
  expect(formatWeatherAmount(6.5,'snowfall')).toBe('7 cm');
  expect(formatWeatherAmount(0,'snowfall','overview')).toBe('0 cm');
  for(const value of [null,undefined,NaN,-.1])expect(formatWeatherAmount(value,'snowfall','overview')).toBe('–');
 });
 it('rounds bounds outward without replacing true zero',()=>{expect(aprRangeLabel(.26,1.26,'total-water')).toBe('0,2–2 mm');expect(aprRangeLabel(0,.03,'total-water')).toBe('0–<0,1 mm');expect(aprRangeLabel(.01,.04,'total-water')).toBe('<0,1 mm');expect(aprRangeLabel(8,3,'total-water')).toBeNull();expect(aprRangeLabel(0,0,'total-water')).toBe('0 mm');});
});

// The earlier contract was tested only with hand-made evidence, so its missing producer went unnoticed.
describe('the shipped aggregation supplies the range',()=>{
 type Row=Record<string,unknown>;
 let aggregate:(results:unknown[],runs?:unknown[],options?:{minimumIndependentGroups:number})=>EnsembleDay[];
 let eventRange:(rows:unknown[],date:string,start:string,end:string)=>{precipitationRange?:{low:number;high:number}}|null;
 beforeAll(async()=>{
  const source=readFileSync(new URL('../../src/weather.ts',import.meta.url),'utf8');
  const built=buildSync({stdin:{contents:`${source}\nexport {aggregateMembers,aggregateEventPrecipitationProbability};`,resolveDir:fileURLToPath(new URL('../../src',import.meta.url)),loader:'ts'},bundle:true,format:'esm',platform:'node',write:false,logLevel:'error',define:{'import.meta.env':'{}'}});
  const module=await import(/* @vite-ignore */`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString('base64')}`);
  aggregate=module.aggregateMembers;eventRange=module.aggregateEventPrecipitationProbability;
 });
 const date='2027-01-05',complete={temperature:true,precipitation:true,wind:true,sunshine:true};
 const model=(id:string,mode='native-members')=>({id,label:id,family:id,independenceGroup:id,resolutionKm:10,maxDays:15,updateHours:6,distributionMode:mode});
 const result=(id:string,amounts:Array<number|null>,mode?:string)=>({model:model(id,mode),members:new Map(amounts.map((amount,index)=>[String(index),[{date,complete:{...complete,precipitation:amount!==null},max:8,min:2,precipitation:amount??0,precipitationWindows:[NaN,NaN,NaN,NaN],sunshineDuration:null,wind:10,gust:20} as Row]]))});
 const ten=Array.from({length:10},(_,index)=>index),eleven=[...ten,10];
 it('spans P10 to P90 of the native daily totals',()=>{
  const [day]=aggregate([result('a',eleven),result('b',eleven.map(value=>value+10))]);
  expect(day.precipitationRange).toEqual({low:2,high:18,members:22,families:2});
 });
 it('ignores mean/spread pseudo-members and never counts a missing member as dry',()=>{
  const pseudo=aggregate([result('a',ten.map(()=>5)),result('b',ten.map(()=>5)),result('c',ten.map(()=>90),'mean-spread')])[0];
  expect(pseudo.precipitationRange).toMatchObject({low:5,high:5,members:20});
  const gaps=aggregate([result('a',ten.map(index=>index<2?null:5)),result('b',ten.map(()=>5))])[0];
  expect(gaps.precipitationRange).toMatchObject({low:5,high:5,members:18});
 });
 it('gives no range with only one independent native family',()=>{
  const input=[result('a',ten),result('c',ten,'mean-spread')];
  expect(aggregate(input)).toEqual([]);
  const [day]=aggregate(input,[],{minimumIndependentGroups:1});
  expect(day.precipitationRange).toBeUndefined();
 });
 it('uses whole-window member totals for an event',()=>{
  const tomorrow=new Date(Date.now()+86400000).toISOString().slice(0,10);
  expect(eventRange([{model:model('a'),totals:eleven},{model:model('b'),totals:eleven.map(value=>value+10)}],tomorrow,'10:00','16:00')?.precipitationRange).toMatchObject({low:2,high:18});
 });
});
