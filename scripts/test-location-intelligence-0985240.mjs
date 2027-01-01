import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=mkdtempSync(join(tmpdir(),'mid-location-intelligence-'));
try{
 await build({entryPoints:['src/locationComparison.ts','src/modelRunChanges.ts'],outdir:dir,bundle:true,platform:'node',format:'esm',logLevel:'silent'});
 const changes=await import(pathToFileURL(join(dir,'modelRunChanges.js')));
 const {comparePlace,rankPlaces,distanceKm,placeWarningIdentity,preparePlaceForecast,applyPlaceWarningResult,placeWarningStatus,nextPlaceWarningExpiry,projectPlaceWarnings,placeWarningValidity,nextPlaceWarningTransition}=await import(pathToFileURL(join(dir,'locationComparison.js')));
 const origin={id:1,name:'A',latitude:50,longitude:7,timezone:'UTC'},start=Date.parse('2026-10-12T10:00Z'),times=Array.from({length:7},(_,i)=>new Date(start+i*3600000).toISOString().slice(0,16));
 // Seven stamps: amounts are end-stamped, so the sixth hour needs the seventh value.
 const weather={latitude:50,longitude:7,elevation:40,timezone:'UTC',current:{},daily:{},hourly:{time:times,temperature_2m:Array(7).fill(18),wind_gusts_10m:Array(7).fill(12),wind_speed_10m:Array(7).fill(6),precipitation:Array(7).fill(0),precipitation_probability:Array(7).fill(20)}};
 for(const field of ['is_day','weather_code','cloud_cover','uv_index','relative_humidity_2m','dew_point_2m','apparent_temperature','rain','showers','snowfall','wind_direction_10m'])weather.hourly[field]=Array(7).fill(field==='relative_humidity_2m'?60:0);
 const place={id:'a',label:'A',location:origin,weather},dry=comparePlace(place,origin,start,6);assert.equal(dry.complete,true);assert.equal(dry.dryHours,6);assert.equal(dry.rain,0);assert.equal(dry.suitable,6);
 const hole={...weather,hourly:{...weather.hourly,precipitation:[0,0,null,0,0,0,0]}};const missing=comparePlace({...place,id:'hole',weather:hole},origin,start,6);assert.equal(missing.complete,false);assert.equal(missing.dryHours,4,'The missing 12:00 stamp is the hour 11–12; 12–16 stays dry');assert.equal(missing.rain,null);assert.equal(missing.coverage,5);
 const gap={...weather,hourly:{...weather.hourly,time:times.map((t,i)=>i===2?'2026-10-12T18:00':t)}};assert.equal(comparePlace({...place,weather:gap},origin,start,6).dryHours,3,'A missing absolute hour breaks a dry window');
 const unavailableProbability=comparePlace({...place,weather:{...weather,_mid_core_proxy:{precipitationProbabilityAvailable:false}}},origin,start,6);assert.equal(unavailableProbability.complete,false);assert.equal(unavailableProbability.probability,null);assert.equal(unavailableProbability.dryHours,0);assert.equal(comparePlace({...place,weather:{...weather,_mid_core_proxy:{fallback:true}}},origin,start,6).complete,false,'Fallback source with filled probability cannot win');
 const stale=comparePlace({...place,weather:{...weather,_mid_core_proxy:{stale:true}}},origin,start,6);assert.equal(stale.complete,false);
 assert.equal(rankPlaces([missing,stale,dry],'dry')[0],dry);assert.ok(distanceKm(origin,{...origin,latitude:51})>100);
 const alerts=[{id:'live',headline:'Wind',source:'DWD',level:'yellow',onset:'2026-10-12T12:00Z',expires:'2026-10-12T15:00Z'},{id:'past',headline:'Alt',source:'DWD',level:'yellow',expires:'2026-10-12T09:00Z'}];assert.equal(comparePlace({...place,alerts},origin,start,6).warnings.length,1);
 // The forecast time and the actual warning-transport receipt are separate.
 const receipt=start-60_000,minute=60_000,warning=[alerts[0]],basePlace={...place,fetchedAt:start+3*minute};
 const reported=applyPlaceWarningResult(basePlace,{alerts:warning,provider:'DWD',receivedAt:receipt},start);
 assert.equal(reported.warningReceivedAt,receipt);
 assert.equal(reported.fetchedAt,basePlace.fetchedAt,'Warning receipt must not renew weather provenance');
 assert.equal(placeWarningStatus(reported,receipt+6*minute-1,true),'confirmed');
 assert.equal(placeWarningStatus(reported,receipt+6*minute,true),'unconfirmed','Exact six-minute boundary');
 assert.equal(placeWarningStatus(reported,receipt-1,true),'unconfirmed','Backward clock cannot certify future receipt');
 assert.equal(placeWarningStatus(reported,start,false),'unconfirmed','Offline cannot be mistaken for current source availability');
 assert.equal(placeWarningStatus({...place,fetchedAt:start},start,true),'unconfirmed','A forecast never proves warning receipt');
 const pending=preparePlaceForecast({id:'a',alias:'A renamed',location:origin},[reported]);
 assert.equal(pending.label,'A renamed');assert.equal(pending.warningReceivedAt,receipt);assert.deepEqual(pending.alerts,warning);
 assert.equal(placeWarningStatus(pending,start,true),'checking','Prior positive remains through revalidation');
 for(const location of [{...origin,longitude:7.0004},{...origin,country_code:'AT'},{...origin,admin1:'Other'},{...origin,admin2:'Other'},{...origin,name:'Other'}]){
  assert.notEqual(placeWarningIdentity(location),placeWarningIdentity(origin));
  const changed=preparePlaceForecast({id:'a',alias:'A renamed',location},[reported]);
  assert.equal(changed.warningReceivedAt,undefined);assert.equal(changed.alerts,undefined,'Same id/alias must not leak other place warnings');
 }
 const cached=applyPlaceWarningResult(pending,{alerts:warning,provider:'DWD',receivedAt:receipt},start+minute);
 assert.equal(cached.warningReceivedAt,receipt,'Cache access never renews transport receipt');
 const older=applyPlaceWarningResult(pending,{alerts:[],provider:'DWD',receivedAt:receipt-1},start);assert.equal(older.warningReceivedAt,receipt);assert.deepEqual(older.alerts,warning,'An older cache hit cannot erase newer valid evidence');
 for(const failure of [{alerts:[],provider:'CAP',receivedAt:start},{alerts:[],provider:'',receivedAt:start},{alerts:[],provider:'DWD',receivedAt:start+1},{alerts:[],provider:'DWD',receivedAt:start-6*minute}]){
  const failed=applyPlaceWarningResult(pending,failure,start);
  assert.equal(placeWarningStatus(failed,start,true),'unconfirmed');assert.deepEqual(failed.alerts,warning);assert.equal(failed.warningReceivedAt,receipt);
 }
 const failed={...pending,warningLoading:false,warningError:'Amtliche Warnlage nicht bestätigt'};
 assert.equal(placeWarningStatus(failed,start,true),'unconfirmed');assert.equal(comparePlace(failed,origin,start,6).warnings.length,1);
 const empty=applyPlaceWarningResult(pending,{alerts:[],coverage:'Meteoalarm',receivedAt:start},start);
 assert.equal(placeWarningStatus(empty,start,true),'confirmed');assert.equal(empty.warningSource,'Meteoalarm');assert.deepEqual(empty.alerts,[]);
 assert.equal(placeWarningStatus(empty,start+6*minute,true),'unconfirmed','Empty confirmed feed expires too');
 assert.equal(nextPlaceWarningExpiry([empty,reported],start),5*minute,'One timer targets earliest receipt');
 assert.equal(nextPlaceWarningExpiry([empty,reported],start+5*minute),minute,'Expired receipt no longer keeps a timer alive');
 assert.equal(nextPlaceWarningExpiry([empty,reported],start+6*minute),undefined,'No timer for all-expired receipts');
 assert.equal(nextPlaceWarningExpiry([{...reported,warningReceivedAt:start+1}],start),undefined,'Future receipt fails closed');
 // A warning before the first full forecast hour still applies; time-only projection
 // changes warning priority without remapping weather or changing weather ranking.
 const beforeStart=start-18*minute,shortRed={id:'pre-red',headline:'Rot',source:'DWD',level:'red',onset:new Date(beforeStart-minute).toISOString(),expires:new Date(beforeStart+5*minute).toISOString()},shortOrange={id:'pre-orange',headline:'Orange',source:'DWD',level:'orange',onset:new Date(beforeStart+minute).toISOString(),expires:new Date(beforeStart+8*minute).toISOString()};
 const prePlace={...place,alerts:[shortRed,shortOrange],warningReceivedAt:beforeStart-1000},baseRow=comparePlace(prePlace,origin,start,6),windowEnd=start+6*3600000;
 const pre=projectPlaceWarnings(baseRow,beforeStart,windowEnd);
 assert.deepEqual(pre.warnings.map(a=>a.id),['pre-red','pre-orange']);assert.equal(pre.priority,5);
 assert.equal(placeWarningValidity(shortRed,beforeStart),'active');assert.equal(placeWarningValidity(shortOrange,beforeStart),'upcoming');
 assert.equal(nextPlaceWarningTransition([prePlace],beforeStart),minute);
 assert.equal(placeWarningValidity(shortOrange,beforeStart+minute),'active');
 assert.equal(projectPlaceWarnings(baseRow,beforeStart+5*minute,windowEnd).priority,4,'Expires at the exact CAP boundary');
 assert.equal(projectPlaceWarnings(baseRow,beforeStart+8*minute,windowEnd).warnings.length,0);
 assert.equal(projectPlaceWarnings(baseRow,beforeStart+8*minute,windowEnd).priority,baseRow.priority);
 assert.equal(pre.hours,baseRow.hours);assert.equal(pre.dryHours,baseRow.dryHours);assert.equal(pre.rain,baseRow.rain);
 const unknown={...shortRed,id:'unknown',onset:'',expires:''};
 assert.equal(placeWarningValidity(unknown,beforeStart),'unknown');
 assert.equal(projectPlaceWarnings({...baseRow,place:{...prePlace,alerts:[unknown]}},beforeStart,windowEnd).warnings.length,1,'Unknown time is not an all-clear');
 assert.equal(projectPlaceWarnings(baseRow,beforeStart+minute,windowEnd).warnings.length,2,'Last-known positives remain until actual expiry');
 const ensemble=[{temperatureHours:times.map((time,i)=>({time,epoch:start+i*3600000,p25:16,p75:20,memberCount:10,modelFamilyCount:2}))}];assert.equal(comparePlace({...place,ensemble},origin,start,6).spread,4);assert.equal(comparePlace({...place,ensemble:[{temperatureHours:ensemble[0].temperatureHours.slice(0,5)}]},origin,start,6).spread,null);
 const risky=comparePlace({...place,weather:{...weather,hourly:{...weather.hourly,precipitation_probability:Array(7).fill(60)}}},origin,start,6);assert.equal(risky.dryHours,0,'Dry deterministic amount alone cannot establish a confident dry window');
 const old={version:1,createdAt:'2026-10-25T00:00Z',runKey:'a',signature:'old',days:[],precipitationOnset:'2026-10-25T02:00',precipitationOnsetEpoch:Date.parse('2026-10-25T00:00Z'),timezone:'Europe/Berlin'},next={...old,signature:'new',precipitationOnsetEpoch:Date.parse('2026-10-25T01:00Z')};assert.equal(changes.compareModelChangeSnapshots(old,next).items.find(i=>i.metric==='onset').delta,1,'Stored absolute rain onset disambiguates the repeated DST hour');
 const originalNow=Date.now;Date.now=()=>Date.parse('2026-10-25T00:00Z');try{const h=[{time:'2026-10-25T02:00',epoch:Date.parse('2026-10-25T00:00Z'),timezone:'Europe/Berlin',precipitation:0,probability:0},{time:'2026-10-25T02:00',epoch:Date.parse('2026-10-25T01:00Z'),timezone:'Europe/Berlin',precipitation:.2,probability:80}];const captured=changes.buildModelChangeSnapshot([],[],h,[]);assert.equal(captured.precipitationOnsetEpoch,h[1].epoch);assert.ok(captured.signature.includes(String(h[1].epoch)),'Absolute onset is part of the change identity')}finally{Date.now=originalNow}
 assert.equal(changes.compareModelChangeSnapshots(old,{...next,createdAt:'2026-10-25T03:00Z',precipitationOnset:undefined,precipitationOnsetEpoch:undefined}).items.filter(i=>i.metric==='onset').length,0,'Already elapsed rain onset is not a forecast revision');
}finally{rmSync(dir,{recursive:true,force:true})}
console.log('MID .240: common absolute windows, missing/stale data, dry continuity, ranking, warning scope and ensemble coverage passed.');

if(process.env.GITHUB_ACTIONS==='true'||process.env.MID_BROWSER_QA==='1')execFileSync(process.execPath,['scripts/verify-location-intelligence-browser-0985240.mjs'],{stdio:'inherit',timeout:360000});
