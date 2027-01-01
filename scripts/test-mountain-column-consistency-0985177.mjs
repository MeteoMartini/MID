import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';
const source=fs.readFileSync('src/mountainSports.ts','utf8'),requests=[],time=new Date().toISOString().slice(0,13)+':00';
const times=Array.from({length:24},(_,i)=>new Date(Date.parse(time+'Z')+i*3600000).toISOString().slice(0,16));
const context={URLSearchParams,AbortController,DOMException,setTimeout,clearTimeout,utciFromOutdoorState:()=>undefined,solarElevationCosine:()=>0,fetchWorkerJson:async()=>{throw Error('offline')},guardedOpenMeteoJson:async()=>{throw Error('offline')},guardedOpenMeteoFetch:async url=>{
 const q=new URL(url).searchParams;requests.push(q);const lat=q.get('latitude').split(','),lon=q.get('longitude').split(','),elev=q.get('elevation').split(',');
 return{ok:true,json:async()=>lat.map((v,i)=>({latitude:Number(v),longitude:Number(lon[i]),elevation:elev[0]==='nan'?400:Number(elev[i]),timezone:'UTC',utc_offset_seconds:0,current:{},hourly:{time:times,temperature_2m:times.map(()=>5),freezing_level_height:times.map(()=>3000),snowfall_height:times.map(()=>2400),temperature_850hPa:times.map(()=>5),geopotential_height_850hPa:times.map(()=>1500)}}))};
}};
const observations=fs.readFileSync('src/mountainSnowObservation.ts','utf8');
vm.createContext(context);vm.runInContext(stripTypeScriptTypes(observations.replace(/export /g,'')+'\n'+fs.readFileSync('src/mountainForecastProduct.ts','utf8').replace(/^import .*;?$/gm,'').replace(/export /g,'')+'\n'+source.replace(/^import .*;?$/gm,'').replace(/export /g,'')),context);
for(const missing of [null,undefined,'']){
 assert.ok(Number.isNaN(context.dwdSnowfallLimit({temperature850:missing,geopotentialHeight850:missing,freezingLevelHeight:missing})));
 assert.equal(context.dwdSnowfallLimit({temperature850:missing,geopotentialHeight850:1500,freezingLevelHeight:3000}),3000-2/.0065);
}
assert.equal(context.preferredSnowfallLimit({snowfallHeight:0,freezingLevelHeight:3000}),0);
const loc={latitude:46.969,longitude:11.01,country_code:'AT'},config={...context.defaultMountainConfig(loc),valleyElevation:1352,middleEnabled:true,middleElevation:2081,summitElevation:3340,valleyLatitude:null,valleyLongitude:null,middleLatitude:46.969,middleLongitude:11.01,summitLatitude:46.969,summitLongitude:11.01};
const points=context.configuredPoints(loc,config);assert.ok(points.every(p=>p.latitude===loc.latitude&&p.longitude===loc.longitude));
assert.equal(context.configuredPoints(loc,{...config,summitLatitude:47.01})[2].latitude,47.01,'Real horizontal coordinates must not be collapsed into an artificial common column');
const result=await context.mountainSportsForecast(loc,config);
await new Promise(resolve=>setImmediate(resolve));
// The original Best-Match query does not depend on the UI season. Previously
// the season in the cache key forced redundant network fetches after each toggle.
const coreCalls=()=>requests.filter(q=>q.get('past_hours')==='72').length;
const initialCoreCalls=coreCalls();
assert.equal(initialCoreCalls,1,'The initial mountain core response must be one complete request');
const summerUpdates=[];
const summer=await context.mountainSportsForecast(loc,{...config,season:'summer'},undefined,update=>{
 if(update.forecast)summerUpdates.push(update.forecast);
});
const winter=await context.mountainSportsForecast(loc,{...config,season:'winter'});
const autoAgain=await context.mountainSportsForecast(loc,{...config,season:'auto'});
assert.equal(coreCalls(),initialCoreCalls,'Summer/winter/auto toggles must reuse original meteorological core data');
assert.equal(summer.season,'summer');
assert.equal(winter.season,'winter');
assert.equal(autoAgain.season,result.season,'Auto must be inferred from source valid times, not cached UI state');
assert.notStrictEqual(summer,winter,'Season-specific views must not alias the mutable cache object');
assert.strictEqual(summer.levels,winter.levels,'Meteorological source levels must remain identical across seasons');
assert.ok(summerUpdates.every(f=>f.season==='summer'),'Late enrichment must not restore the winter presentation in summer mode');
await new Promise(resolve=>setImmediate(resolve));
assert.ok(summerUpdates.every(f=>f.season==='summer'),'Async enrichment must retain the requesting season');
// Actual cache replay for weather-only observations; no snow measurement at this station.
const originalWorker=context.fetchWorkerJson;
context.fetchWorkerJson=async(_mode,target)=>({schema:'mid-mountain-observations-v1',weather:{stationId:'QA-weather-only',stationName:'QA Wetterstation',stationElevation:target.elevation,lat:target.lat,lon:target.lon,distanceKm:0,heightDifferenceM:0,observedAt:new Date().toISOString(),provider:'ALBINA / Lawinen.report',operator:'LWD Tirol',qcLabel:'Rohdaten, nicht qualitätsgeprüft',temperatureC:0,windKmh:0}});
const weatherLoc={...loc,latitude:loc.latitude+.02},weatherUpdates=[];
await context.mountainSportsForecast(weatherLoc,{...config,season:'winter'},undefined,update=>weatherUpdates.push(update));
await new Promise(resolve=>setImmediate(resolve));
assert.ok(weatherUpdates.some(update=>update.enrichment==='snow-measurements'&&update.status==='ready'));
const replayUpdates=[],replay=await context.mountainSportsForecast(weatherLoc,{...config,season:'summer'},undefined,update=>replayUpdates.push(update));
assert.ok(replay.levels.every(level=>level.weatherMeasurement?.temperatureC===0&&Number.isNaN(level.measuredSnowDepthCm)));
assert.ok(replayUpdates.some(update=>update.enrichment==='snow-measurements'&&update.status==='ready'),'Weather-only cache replay must preserve ready status');
context.fetchWorkerJson=originalWorker;

// An old, aborted winter enrichment may finish after a new summer request.
// The newly observed async forecast must still carry the summer projection.
const originalFetch=context.guardedOpenMeteoFetch;
context.guardedOpenMeteoFetch=async (...args)=>{
 if(new URL(args[0]).searchParams.get('elevation')==='nan')await new Promise(resolve=>setTimeout(resolve,30));
 return originalFetch(...args);
};
const locationAfterAbort={...loc,latitude:loc.latitude+.01};
const winterAbort=new AbortController();
await context.mountainSportsForecast(locationAfterAbort,{...config,season:'winter'},winterAbort.signal);
winterAbort.abort();
const observedSummerUpdates=[];
const freshSummer=await context.mountainSportsForecast(locationAfterAbort,{...config,season:'summer'},undefined,update=>{
 if(update.forecast)observedSummerUpdates.push(update.forecast);
});
await new Promise(resolve=>setTimeout(resolve,65));
assert.equal(freshSummer.season,'summer','A season projection must be correct while enrichment is pending');
assert.ok(observedSummerUpdates.some(f=>f.season==='summer'),'Delayed original diagnostic must reach the current summer listener');
assert.ok(observedSummerUpdates.every(f=>f.season==='summer'),'Aborted winter enrichment must not reactivate winter rendering');
context.guardedOpenMeteoFetch=originalFetch;
assert.ok(requests.length>=3);
assert.ok(requests.every(q=>q.get('cell_selection')==='nearest'),'Surface, regional and atmospheric diagnostics must not switch grid cells with selected elevation');
assert.ok(requests.some(q=>q.get('elevation')==='nan'),'Free atmospheric diagnostics must expose the model terrain, not selected summit terrain');
assert.ok(result.levels.every(l=>l.weather.hourly.freezing_level_height[0]===3000));
const merged=context.mergeMountainDiagnostics(result.levels[0].weather,{elevation:400,hourly:{time:[time],temperature_850hPa:[5]}});assert.equal(merged.columnElevation,400);
const app=fs.readFileSync('src/MountainWeather.tsx','utf8'),cloudFunctions=app.slice(app.indexOf('function mountainCloudLayerAssessment('),app.indexOf('\nfunction mountainVisibilityAssessment(')),baseFunction=app.slice(app.indexOf('function cloudBase('),app.indexOf('\n',app.indexOf('function cloudBase(')));
const pressures=[1000,950,925,900,850,800,700,600],heights=[200,800,1200,1600,2200,3000,4200,5000],covers=[100,90,90,0,0,0,90,90],hourly={cloud_cover:[100],cloud_cover_low:[100]};
pressures.forEach((p,i)=>{hourly[`geopotential_height_${p}hPa`]=[heights[i]];hourly[`cloud_cover_${p}hPa`]=[covers[i]]});
const c={MOUNTAIN_CLOUD_PROFILE_LEVELS:pressures,mountainHourlyValue:(l,k,i)=>l.weather.hourly[k]?.[i]??NaN};vm.createContext(c);vm.runInContext(stripTypeScriptTypes(baseFunction+'\n'+cloudFunctions),c);
const assessment=elevation=>c.mountainCloudLayerAssessment({elevation,weather:{columnElevation:400,hourly}},0,5,4);
const a=[600,1800,3200,4700].map(assessment);
assert.equal(a[0].inCloud,true);assert.equal(a[2].inCloud,false);assert.equal(a[3].inCloud,true,'Distinct higher cloud layers still affect local safety');
const missing=c.mountainCloudLayerAssessment({elevation:3340,weather:{hourly:{}}},0,5,4);assert.ok(Number.isNaN(missing.lowestBase));assert.equal(missing.source,'thermodynamic');
const unknownTerrain=c.mountainCloudLayerAssessment({elevation:3340,weather:{hourly}},0,5,4);assert.ok(Number.isNaN(unknownTerrain.lowestBase),'Unknown model terrain must not create an underground cloud base');
assert.ok(app.includes('Lokales Kondensationsniveau (NHN)'));
console.log('Mountain atmospheric columns: fixed cells, height-specific surface downscaling, missing-data safety, common lowest cloud base and distinct local cloud risk verified.');

// Original producer test: ready/used and attribution must derive from accepted
// values at the exact requested height, not HTTP200 or a nonempty axis.
const unit={temperature_2m:'°C',dew_point_2m:'°C',relative_humidity_2m:'%',wet_bulb_temperature_2m:'°C',wind_speed_10m:'kn',wind_gusts_10m:'kn',wind_direction_10m:'°',precipitation:'mm',rain:'mm',showers:'mm',snowfall:'cm',weather_code:'wmo code',cloud_cover:'%',cloud_cover_low:'%',sunshine_duration:'s',snow_depth:'m'};
const sample={temperature_2m:-5,dew_point_2m:-8,relative_humidity_2m:70,wet_bulb_temperature_2m:-6,wind_speed_10m:5,wind_gusts_10m:10,wind_direction_10m:0,precipitation:0,rain:0,showers:0,snowfall:0,weather_code:0,cloud_cover:0,cloud_cover_low:0,sunshine_duration:0,snow_depth:1,is_day:1};
let regionMode='null';
context.guardedOpenMeteoFetch=async url=>{
 const u=new URL(url),q=u.searchParams,model=q.get('models'),regional=model==='meteoswiss_icon_ch1';
 if(u.hostname.includes('ensemble')||q.get('elevation')==='nan')return{ok:false,status:404};
 const lat=q.get('latitude').split(','),lon=q.get('longitude').split(','),elev=q.get('elevation').split(','),keys=q.get('hourly').split(',');
 return{ok:true,json:async()=>lat.map((v,i)=>({latitude:+v,longitude:+lon[i],elevation:+elev[i]+(regional&&regionMode==='wrongHeight'?500:0),timezone:'UTC',utc_offset_seconds:0,current:{},hourly_units:unit,hourly:{time:times,...Object.fromEntries(keys.map(key=>[key,times.map(()=>regional&&(regionMode==='null'||i===1)?null:regional&&key==='temperature_2m'?-10:regional&&key==='dew_point_2m'?-13:regional&&key==='wet_bulb_temperature_2m'?-11:sample[key]??null)]))}}))};
};
const probe=async(mode,longitude)=>{
 regionMode=mode;const l={latitude:46.02,longitude,country_code:'CH',elevation:1500},cfg={...context.defaultMountainConfig(l),middleEnabled:false,valleyElevation:1500,summitElevation:2900},updates=[];
 const forecast=await context.mountainSportsForecast(l,cfg,undefined,u=>updates.push(u));
 await new Promise(resolve=>setImmediate(resolve));await new Promise(resolve=>setImmediate(resolve));
 return{forecast,regional:updates.filter(u=>u.enrichment==='regional-forecast').at(-1)};
};
const noRegional=await probe('null',7.75);
assert.equal(noRegional.regional.status,'unavailable');
const wrongRegional=await probe('wrongHeight',7.76);
assert.equal(wrongRegional.regional.status,'unavailable');
const partialRegional=await probe('partial',7.77);
assert.equal(partialRegional.regional.status,'ready');
assert.equal(partialRegional.regional.forecast.levels[0].regionalContribution.modelId,'meteoswiss_icon_ch1');
assert.equal(partialRegional.regional.forecast.levels[1].regionalContribution,undefined);
assert.equal(partialRegional.regional.forecast.levels[0].weather.hourly.temperature_2m[1],-10);
assert.equal(partialRegional.regional.forecast.levels[1].weather.hourly.temperature_2m[1],-5);
assert.ok(partialRegional.regional.forecast.coreSources.find(s=>s.id==='meteoswiss_icon_ch1').usage.includes('1/2'));
assert.equal(partialRegional.forecast.levels[0].weather.hourly.temperature_2m[1],-5,'Initial Best Match must remain independently available');
context.guardedOpenMeteoFetch=originalFetch;
console.log('Mountain producer regional source status: all-null and wrong-height rejected; partial contribution attributed to actual height only.');
