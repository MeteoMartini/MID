import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';
import {pathToFileURL} from 'node:url';
import vm from 'node:vm';

export async function verifyMountainAlpineObservations(root=new URL('../../',import.meta.url)){
 const source=await readFile(new URL('worker-src/00-core-observations.js',root),'utf8'),clientSource=await readFile(new URL('src/mountainSnowObservation.ts',root),'utf8'),sports=await readFile(new URL('src/mountainSports.ts',root),'utf8'),fixture=JSON.parse(await readFile(new URL('scripts/fixtures/mountain-albina-stations-20261217.json',root),'utf8'));
 const now=Date.parse(fixture.observedReference),client=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(clientSource)).toString('base64')),payload=fixture.payload;
 let checks=0;
 const same=(actual,expected,msg)=>{assert.equal(actual,expected,msg);checks++};
 const near=(actual,expected,msg)=>{assert.ok(Math.abs(actual-expected)<1e-8,msg??String(actual)+' vs '+expected);checks++};
 const makeContext=(data=payload,oversize=false)=>{
  let upstream=0,tawes=0,puts=0;
  const fixedDate=class extends Date{static now(){return now}};
  const entries=new Map(),cache={match:async key=>entries.get(key.url)?.clone(),put:async(key,response)=>{puts++;entries.set(key.url,response.clone())}};
  const context={WORKER_VERSION:'test',Date:fixedDate,Number,Math,Map,Set,Array,JSON,Request,Response,AbortSignal,TextDecoder,URL,caches:{default:cache},fetch:async(url)=>{upstream++;assert.equal(url,'https://static.avalanche.report/weather_stations/linea.geojson');return new Response(JSON.stringify(data),{headers:oversize?{'content-length':'1048577'}:{'content-type':'application/geo+json'}})},geoSphereSnowMeasurement:async()=>{tawes++;return{available:false}}};
  vm.createContext(context);
  const distance=source.split('\n').find(line=>line.startsWith('function distance('));
  const start=source.indexOf('const ALPINE_OBSERVATION_URL='),end=source.indexOf('async function weatherUndergroundRows(',start);
  assert.ok(distance&&start>=0&&end>start);
  vm.runInContext(distance+'\n'+source.slice(start,end)+'\nglobalThis.probe={rows:alpineObservationRows,at:alpineObservationsAt,response:mountainObservationResponse};',context);
  return {...context.probe,counts:()=>({upstream,tawes,puts})};
 };
 const worker=makeContext(),rows=worker.rows(payload);
 const byName=n=>payload.features.find(f=>f.properties.name===n);
 const target=n=>{const [longitude,latitude,elevation]=byName(n).geometry.coordinates;return{latitude,longitude,elevation}};
 const run=(n,r=rows)=>{const t=target(n);return worker.at(r,t.latitude,t.longitude,t.elevation,now)};
 same(rows.length,6);
 for(const [name,cm] of [['Sölden',26],['Giggijoch',59.9],['Rettenbachferner',119.5],['Rosskar',55.1]]){
  const row=run(name),validated=client.validatedMountainObservations({schema:'mid-mountain-observations-v1',...row},target(name),now);
  near(row.snow.valueCm,cm,name);near(validated.snow.valueCm,cm,name+' client');same(validated.snow.stationName,name);same(validated.snow.parameter,'HS');same(validated.snow.rawUnit,'m');
 }
 const top=run('Schwarze Schneid'),topClient=client.validatedMountainObservations({schema:'mid-mountain-observations-v1',...top},target('Schwarze Schneid'),now);
 same(top.snow,undefined);same(top.nearbySnow.stationName,'Rettenbachferner');near(top.nearbySnow.valueCm,119.5);same(top.nearbySnow.heightDifferenceM,-400);same(top.weather.stationName,'Schwarze Schneid');same(topClient.snow,undefined);near(topClient.nearbySnow.valueCm,119.5);near(topClient.weather.temperatureC,-.6);/* Mittel und Maximum exakt 0 bei Frost: vereister Windmesser, daher unbekannt statt Windstille. */same(topClient.weather.windKmh,undefined);same(topClient.weather.windMaxKmh,undefined);
 near(run('Rettenbachferner').snow.change24Cm,-2.5);
 const base=byName('Sölden'),single=(props={},overrides={})=>({type:'FeatureCollection',features:[{...structuredClone(base),...overrides,properties:{...base.properties,...props}}]});
 for(const v of [null,undefined,'0',false,true,-.1,21,Infinity,NaN])same(worker.rows(single({HS:v}))[0]?.valueCm,undefined,'missing/invalid HS '+String(v));
 same(worker.rows(single({HS:0}))[0].valueCm,0);
 same(worker.rows(single({HS:20}))[0].valueCm,2000);
 same(worker.rows(single({HS:undefined,HSD_24:.3}))[0].valueCm,undefined);
 same(worker.rows(single({HS:undefined,HSD_24:.3}))[0].change24Cm,undefined);
 for(const date of ['2026-12-17T05:00:00','2026-02-29T05:00:00Z','2026-12-17T24:00:00Z','2026-12-17T05:00:00+19:00',null])same(worker.rows(single({date})).length,0);
 same(worker.rows(single({operator:'Private'})).length,0);same(worker.rows(single({operatorLicense:'no redistribution'})).length,0);
 same(worker.rows(single({}, {id:''})).length,0);same(worker.rows(single({}, {geometry:{type:'Point',coordinates:[11,46,null]}})).length,0);
 same(worker.rows({type:'FeatureCollection',features:[base,base]}).length,0);
 same(worker.rows({type:'wrong',features:[base]}).length,0);
 same(worker.at(worker.rows(single({date:'2026-12-17T01:59:59Z'})),target('Sölden').latitude,target('Sölden').longitude,1382,now).snow,undefined);
 same(worker.at(worker.rows(single({date:'2026-12-17T05:05:01Z'})),target('Sölden').latitude,target('Sölden').longitude,1382,now).snow,undefined);
 same(worker.rows(single({TA:273.15,RH:0,VW:0,VW_MAX:0}))[0].temperatureC,0);same(worker.rows(single({TA:273.15,RH:0,VW:0,VW_MAX:0}))[0].humidityPercent,0);
 same(worker.rows(single({VW:2,VW_MAX:1}))[0].windMaxKmh,undefined);
 const valid=run('Sölden').snow,t=target('Sölden');
 for(const [k,v] of [['rawUnit','cm'],['parameter','HSD_24'],['valueCm',false],['valueCm',null],['distanceKm',20],['stationElevation',1600],['operator','private'],['observedAt','2026-12-17T05:00:00'],['heightDifferenceM',400],['qcLabel','quality controlled']])same(client.validatedMountainObservations({schema:'mid-mountain-observations-v1',snow:{...valid,[k]:v}},t,now).snow,undefined,k);
 same(client.validatedMountainObservations({schema:'mid-mountain-observations-v1',snow:{...valid,valueCm:0}},t,now).snow.valueCm,0);
 same(client.validatedMountainObservations({schema:'mid-mountain-observations-v1',nearbySnow:valid},t,now).nearbySnow,undefined,'comparable cannot masquerade as contextual data');
 // Current exact route behavior: coalesce multiple level calls, avoid TAWES fanout on a matching ALBINA snow row;
 // when only a contextual snow station exists, preserve TAWES as the existing fallback.
 const targets=['Sölden','Giggijoch','Schwarze Schneid'].map(target);
 const response=await Promise.all(targets.map(x=>worker.response('https://worker.example',x.latitude,x.longitude,x.elevation)));
 same(worker.counts().upstream,1);same(worker.counts().puts,1);same(worker.counts().tawes,1);same(response[0].schema,'mid-mountain-observations-v1');same(response[0].snow.stationName,'Sölden');same(response[2].nearbySnow.stationName,'Rettenbachferner');
 await worker.response('https://worker.example',t.latitude,t.longitude,t.elevation);same(worker.counts().upstream,1);
 await worker.response('https://worker.example',52,8,100);same(worker.counts().upstream,1);
 const oversized=makeContext(payload,true);same((await oversized.response('https://worker.example',t.latitude,t.longitude,t.elevation)).snow,undefined);await oversized.response('https://worker.example',t.latitude,t.longitude,t.elevation);same(oversized.counts().upstream,1);same(oversized.counts().puts,0);
 // Actual strict TAWES reader still accepts real zero, not alias/last non-null substitution.
 const tawesStart=source.indexOf('function geoSphereSnowSample('),tawesEnd=source.indexOf('async function geoSphereSnowMeasurement(',tawesStart);
 const tawes=vm.runInNewContext(source.slice(tawesStart,tawesEnd)+'\ngeoSphereSnowSample');
 const ts='2026-12-17T04:50:00Z',old='2026-12-17T04:40:00Z';
 const tw=(times,values,unit='cm')=>tawes({timestamps:times},{properties:{parameters:{SCHNEE:{unit,data:values}}}},now);
 same(tw([ts],[0]).valueCm,0);same(tw([ts],[42.5]).valueCm,42.5);same(tw([old,ts],[42.5,null]),undefined);same(tw([ts],[false]),undefined);same(tw([ts],[0],'m'),undefined);same(tw([ts,ts],[1,2]),undefined);
 const goodTawes={available:true,valueCm:0,stationId:'42',stationName:'Test',stationElevation:1382,distanceKm:1,heightDifferenceM:0,observedAt:ts,parameter:'SCHNEE',rawUnit:'cm',qcLabel:'Rohdaten, nicht qualitätsgeprüft'};
 // Cache replay: an independently available weather station (or explicit context station)
 // remains ready without a matching HS observation; expired observations never look current.
 const freshSet=client.currentMountainObservations(topClient,now);
 same(client.hasMountainObservations(freshSet),true);
 same(client.hasMountainObservations({weather:freshSet.weather}),true);
 same(client.hasMountainObservations({nearbySnow:freshSet.nearbySnow}),true);
 same(client.hasMountainObservations({}),false);
 const oldWeather={...freshSet.weather,observedAt:new Date(now-2*3600000).toISOString()};
 same(client.currentMountainObservations({weather:oldWeather},now).weather,oldWeather);
 same(client.currentMountainObservations({weather:oldWeather},now+1).weather,undefined);
 const oldSnow={...freshSet.nearbySnow,observedAt:new Date(now-3*3600000).toISOString()};
 same(client.currentMountainObservations({nearbySnow:oldSnow},now).nearbySnow,oldSnow);
 same(client.currentMountainObservations({nearbySnow:oldSnow},now+1).nearbySnow,undefined);
 same(client.currentMountainObservations({snow:{...valid,valueCm:0}},now).snow.valueCm,0);
 same(client.hasMountainObservations(client.currentMountainObservations({weather:oldWeather,nearbySnow:oldSnow},now+1)),false);
 same(client.validatedMountainObservations(goodTawes,t,now).snow.valueCm,0);same(client.validatedMountainObservations({...goodTawes,parameter:'HS'},t,now).snow,undefined);
 // Exact production time helpers and daily sums. No build dependencies or browser stubs.
 const ep=sports.slice(sports.indexOf('export function mountainTimeEpoch('),sports.indexOf('\nfunction nearestHourlyIndex(')).replace('export function','function');
 const depth=sports.slice(sports.indexOf('function modelMountainSnowDepthCm('),sports.indexOf('function mountainWeatherWithUtci('));
 const sums=sports.slice(sports.indexOf('function snowfallSums('),sports.indexOf('\nfunction mountainIntervalValue(')).replace('export function','function').replace(/function mountainSeriesValue[^\n]*\n/,'');
 const ctx=vm.runInNewContext(stripTypeScriptTypes(ep+'\n'+depth+'\n'+sums)+'\n({day:mountainDayAccumulation,depth:modelMountainSnowDepthCm})');
 const H=3600000,midnight=Date.parse('2026-12-17T00:00:00Z');
 const weather=(base=midnight,offset=0,zone='UTC')=>{const axis=Array.from({length:49},(_,i)=>new Date(base+i*H+offset*1000).toISOString().slice(0,16));return {timezone:zone,utc_offset_seconds:offset,hourly_units:{snowfall:'cm',precipitation:'mm',sunshine_duration:'s',snow_depth:'m'},current_units:{snow_depth:'m'},current:{time:axis[0],snow_depth:0},hourly:{time:axis,snowfall:axis.map(()=>1),precipitation:axis.map(()=>2),sunshine_duration:axis.map(()=>1800),snow_depth:axis.map(()=>.6)}}};
 let w=weather(),day=ctx.day(w,'2026-12-17',midnight);same(day.snow,24);same(day.precipitation,48);same(day.sunshine,43200);
 day=ctx.day(w,'2026-12-17',midnight+8.5*H);same(day.startEpoch,midnight+9*H);same(day.snow,15);
 same(ctx.day(w,'2026-12-18',midnight+8.5*H).snow,24);
 w.hourly.snowfall[0]=100;same(ctx.day(w,'2026-12-17',midnight).snow,24);
 w.hourly.snowfall[24]=80;same(ctx.day(w,'2026-12-17',midnight).snow,103);
 for(const invalid of [null,false,'0',undefined,-1,NaN,Infinity]){w=weather();w.hourly.snowfall[12]=invalid;same(ctx.day(w,'2026-12-17',midnight).snow,NaN);same(ctx.day(w,'2026-12-17',midnight).precipitation,48)}
 w=weather();w.hourly_units.snowfall='mm';same(ctx.day(w,'2026-12-17',midnight).snow,NaN);
 w=weather();for(const arr of Object.values(w.hourly))arr.splice(12,1);same(ctx.day(w,'2026-12-17',midnight).snow,NaN);
 w=weather();for(const arr of Object.values(w.hourly))arr.splice(0,5);same(ctx.day(w,'2026-12-17',midnight).snow,NaN);
 w=weather();for(const arr of Object.values(w.hourly))arr.splice(24);same(ctx.day(w,'2026-12-17',midnight).snow,NaN);
 w=weather();w.hourly.time[12]=w.hourly.time[11];same(ctx.day(w,'2026-12-17',midnight).snow,NaN);
 w=weather();w.hourly.snowfall.fill(0);same(ctx.day(w,'2026-12-17',midnight).snow,0);
 w=weather(Date.parse('2026-03-28T23:00:00Z'),3600,'Europe/Vienna');same(ctx.day(w,'2026-03-29',Date.parse('2026-03-28T22:00:00Z')).snow,NaN);
 w=weather();same(ctx.depth(w,midnight),0);w.current.snow_depth=-1;same(ctx.depth(w,midnight),60);w.hourly.snow_depth[0]=null;same(ctx.depth(w,midnight),NaN);w=weather();w.current_units.snow_depth='cm';w.hourly_units.snow_depth='cm';same(ctx.depth(w,midnight),NaN);
 for(const path of ['worker.js','worker/metar-proxy.js'])same((await readFile(new URL(path,root),'utf8')).startsWith(source),true,'worker mirror');
 same(await readFile(new URL('worker.js',root),'utf8'),await readFile(new URL('worker/metar-proxy.js',root),'utf8'));
 return checks;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)console.log('MID alpine observation and accumulation assertions: '+await verifyMountainAlpineObservations());
