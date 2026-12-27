import {archive,weekly} from './lib/eventWeatherSynthetic.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {buildEventWeatherProduct} from './lib/buildEventWeatherProduct.mjs';

const code=await buildEventWeatherProduct();
let assertions=0;const check=(condition,label)=>{assert.ok(condition,label);assertions++};
const NativeDate=Date;let clock='2026-12-27T23:30:00Z';
class TestDate extends NativeDate{constructor(...a){super(...(a.length?a:[clock]))}static now(){return NativeDate.parse(clock)}}
async function product({date='2027-02-08',week=weekly(),failure=false,historical=archive()}={}){let calls=[];const transport={async fetch(url){calls.push(url);if(url.includes('archive-api.'))return Response.json(historical);if(url.includes('seasonal-api.')){if(failure)throw Error('offline');return Response.json(week)}if(url.includes('ensemble-api.'))return Response.json({hourly:{time:[]},hourly_units:{},utc_offset_seconds:0});throw Error('Unexpected request '+url)}};const context=vm.createContext({Date:TestDate,Intl,URL,URLSearchParams,Response,Request,Headers,AbortController,AbortSignal,DOMException,setTimeout,clearTimeout,console});vm.runInContext(code,context);const runtime=context.createMidEventWeatherRuntime(transport);return{data:await runtime.eventWeatherProduct({id:0,name:'Mondorf',latitude:50.77599,longitude:7.07168},date,new AbortController().signal),calls};}

let r=await product();check(r.data.schema==='mid.event-weather.v1','versioned product');check(r.data.climate.available,'canonical climate available');check(r.data.climate.min===0&&r.data.climate.precip===0&&r.data.climate.gust===0,'real zeros retained');check(r.data.climate.years===30,'independent years preserved');check(r.data.subseasonal.reason==='target-week-incomplete','full UTC target week required');check(r.data.subseasonal.coverageEnd==='2027-02-10','UTC request date around Berlin midnight');check(r.data.subseasonal.eligibleOn==='2026-12-31','complete native week eligibility');check(r.data.provenance.delivery==='MID'&&r.data.provenance.viaMidService===true,'central MID authority');
clock='2026-12-31T12:00:00Z';r=await product();check(r.data.subseasonal.available,'complete native week applied');check(r.data.subseasonal.min>0&&r.data.subseasonal.max>6,'canonical weekly scenario');check(r.data.subseasonal.precip===0&&r.data.subseasonal.wet===0,'no synthetic daily rain');check(r.data.subseasonal.share>0&&r.data.subseasonal.share<1,'canonical model share');
const direct=await import('../src/travelForecastPeriodEvidence.ts');check(Math.abs(r.data.subseasonal.min-2*r.data.subseasonal.share)<1e-10,'canonical scenario equivalence');
r=await product({week:weekly(null)});check(!r.data.subseasonal.available&&r.data.subseasonal.reason==='missing-week-signal','null never becomes zero anomaly');
r=await product({week:weekly(0)});check(r.data.subseasonal.available&&r.data.subseasonal.min===0,'native zero anomaly remains valid');
const bad=weekly();bad.utc_offset_seconds=3600;r=await product({week:bad});check(!r.data.subseasonal.available&&r.data.subseasonal.reason==='source-unavailable','non-UTC provider rejected');
r=await product({failure:true});check(!r.data.subseasonal.available&&r.data.climate.available,'source failure keeps central reference');
r=await product({date:'2027-06-01'});check(r.data.subseasonal.outside&&r.calls.length===1,'outside horizon climate only, no needless model calls');
const missing=archive();missing.daily.temperature_2m_min=missing.daily.time.map(d=>d.slice(5)==='02-08'?null:0);r=await product({historical:missing});check(!r.data.climate.available&&r.data.climate.min===null,'missing reference not zero');
const cloudOnly=weekly(2);cloudOnly.weekly.cloud_cover_anomaly=cloudOnly.weekly.time.map(()=>10);cloudOnly.weekly_units.cloud_cover_anomaly='%';r=await product({historical:missing,week:cloudOnly});check(!r.data.subseasonal.available&&r.data.subseasonal.reason==='missing-reference','cloud-only fusion is not temperature evidence');
check(!code.includes('new Function(')&&!code.includes('eval('),'no runtime code evaluation');
check(direct.ec46DailyTemperatureScenario!==undefined,'canonical evidence module exported');
console.log(JSON.stringify({assertions,profile:'canonical climate + EC46',status:'PASS'}));
