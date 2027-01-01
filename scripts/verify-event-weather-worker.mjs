import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {archive,weekly} from './lib/eventWeatherSynthetic.mjs';
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++};
const code=(await readFile(new URL('../worker/metar-proxy.js',import.meta.url),'utf8')).replace(/^export \{[^\n]*\};?$/gm,'').replace('export default','globalThis.testWorker=');
const RealDate=Date;let clock=RealDate.parse('2026-12-31T12:00:00Z');
class TestDate extends RealDate{constructor(...a){super(...(a.length?a:[clock]))}static now(){return clock}}
let calls=0,broken=false,slowSource=false,parentAbortObserved=false;
const upstream=async (input,init)=>{calls++;if(broken)throw Error('private upstream error');const url=new URL(typeof input==='string'?input:input.url);if(url.hostname==='archive-api.open-meteo.com')return Response.json(archive());if(url.hostname==='seasonal-api.open-meteo.com'){if(slowSource)return new Promise((resolve,reject)=>{void resolve;init.signal.addEventListener('abort',()=>{parentAbortObserved=true;reject(new DOMException('Source budget','AbortError'))},{once:true})});return Response.json(weekly(2));}if(url.hostname==='ensemble-api.open-meteo.com')return Response.json({hourly:{time:[]},hourly_units:{},utc_offset_seconds:0});throw Error('Unexpected upstream '+url.hostname)};
const context=vm.createContext({Date:TestDate,Intl,URL,URLSearchParams,Request,Response,Headers,TextEncoder,TextDecoder,AbortController,AbortSignal,DOMException,setTimeout:(fn,ms,...args)=>setTimeout(fn,slowSource&&ms===18000?1:ms,...args),clearTimeout,console,crypto,fetch:upstream});
vm.runInContext(code,context);const request=(query,method='GET')=>context.testWorker.fetch(new Request('https://mid.test/?mode=event-weather&'+query,{method}),{});
for(const query of ['date=2027-02-08','lat=&lon=7&date=2027-02-08','lat=91&lon=7&date=2027-02-08','lat=50&lon=7&date=2027-02-30','lat=50&lon=7&date=2027-02-08junk'])eq((await request(query)).status,400);
eq(calls,0);eq((await request('lat=50&lon=7&date=2027-02-08','POST')).status,405);eq(calls,0);
const q='lat=50.77599&lon=7.07168&date=2027-02-08';let res=await request(q),data=await res.json();eq(res.status,200);eq(data.schema,'mid.event-weather.v1');eq(data.climate.min,0);eq(data.subseasonal.available,true);eq(data.provenance.viaMidService,true);eq(data.provenance.sourceDigest.length,64);eq(data.version.length>0,true);
const c=calls;await Promise.all([request(q),request(q)]);eq(calls,c);
clock+=301000;broken=true;res=await request(q);data=await res.json();eq(res.status,200);eq(data.stale,true);eq(JSON.stringify(data).includes('private upstream error'),false);const failedCalls=calls;await request(q);eq(calls,failedCalls);
res=await request(q.replace('2027-02-08','2027-02-09'));eq(res.status,502);eq((await res.json()).error.includes('private upstream'),false);
broken=false;slowSource=true;res=await Promise.race([request(q.replace('2027-02-08','2027-02-06')),new Promise((_,reject)=>{const timer=setTimeout(()=>reject(Error('Canonical source cancellation was lost')),200);timer.unref()})]);data=await res.json();eq(parentAbortObserved,true);eq(data.subseasonal.available,false);eq(data.subseasonal.reason,'source-unavailable');
console.log(JSON.stringify({assertions:n,status:'PASS',profile:'full generated Worker + synthetic providers'}));

// Partner v1 admission must reject ambiguous/unsupported requests before any
// provider call; a validated period remains unavailable until its adapter is qualified.
slowSource=false;
const beforeAdmission=calls;
for(const query of [
 'lat=50&lon=7&date=2027-02-08&api_version=999',
 'lat=50&lon=7&start=2027-02-08&end=2027-02-08&timezone=Europe/Berlin',
 'api_version=1&lat=&lon=7&start=2027-02-08&end=2027-02-08&timezone=Europe/Berlin',
 'api_version=1&lat=0x10&lon=7&start=2027-02-08&end=2027-02-08&timezone=Europe/Berlin',
 'api_version=1&lat=50&lat=51&lon=7&start=2027-02-08&end=2027-02-08&timezone=Europe/Berlin',
 'api_version=1&lat=50&lon=7&start=2027-02-30&end=2027-03-01&timezone=Europe/Berlin',
 'api_version=1&lat=50&lon=7&start=2027-02-09&end=2027-02-08&timezone=Europe/Berlin',
 'api_version=1&lat=50&lon=7&start=2027-01-01&end=2027-02-01&timezone=Europe/Berlin',
 'api_version=1&lat=50&lon=7&start=2027-02-08&end=2027-02-08&timezone=Not/AZone',
 'api_version=1&lat=50&lon=7&date=2027-02-08&start=2027-02-08&end=2027-02-08&timezone=UTC',
 'api_version=1&lat=50&lon=7&start=2027-02-08&end=2027-02-08&timezone=UTC&elevation=NaN',
])eq((await request(query)).status,400);
eq(calls,beforeAdmission);
const period='api_version=1&lat=0&lon=0&start=2027-01-01&end=2027-01-31&timezone=Pacific/Auckland&elevation=0';
res=await request(period);data=await res.json();eq(res.status,503);eq(data.code,'PRODUCT_NOT_QUALIFIED');eq(calls,beforeAdmission);
res=await request(period.replace('2027-01-01','2201-02-08').replace('2027-01-31','2201-02-08'));data=await res.json();eq(res.status,503);eq(data.code,'PRODUCT_NOT_QUALIFIED');eq(calls,beforeAdmission);
const catalogUrl='https://mid.test/?mode=partner-capabilities&api_version=1';
res=await context.testWorker.fetch(new Request(catalogUrl),{});data=await res.json();eq(res.status,200);eq(data.schema,'mid.partner.capabilities.v1');eq(data.products[0].status,'unavailable');eq(data.products[0].maximumPeriodDays,31);eq(calls,beforeAdmission);
eq((await context.testWorker.fetch(new Request(catalogUrl.replace('=1','=999')),{})).status,400);
eq((await context.testWorker.fetch(new Request(catalogUrl,{method:'POST'}),{})).status,405);eq(calls,beforeAdmission);
console.log(JSON.stringify({assertions:n,status:'PASS',profile:'partner-v1 request admission; period product remains unavailable'}));
