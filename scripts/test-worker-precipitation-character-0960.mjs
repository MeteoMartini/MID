import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const worker=readFileSync(new URL('../worker/metar-proxy.js',import.meta.url),'utf8');
assert.ok(worker.includes('async function pushForecastState(favorite,env)')&&worker.includes('forecastFusionResponse(url,env)'), 'Prognoseänderungs-Push muss die kanonische Forecast-Fusion nutzen.');
for(const token of ['function precipitationCharacter','directPartition','relative_humidity_2m,cape,lifted_index,convective_inhibition','rain_sum,showers_sum,snowfall_sum,precipitation_hours','rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall','currentSignal=reconcileForecastPrecipitation','pushForecastState'])assert.ok(worker.includes(token),`Worker-Niederschlagsvertrag fehlt: ${token}`);
assert.ok(worker.includes("FORECAST_FUSION_HOURLY='temperature_2m,dew_point_2m,pressure_msl,wind_speed_10m,wind_gusts_10m,wind_direction_10m,precipitation,precipitation_probability,rain,showers,snowfall"));
const code=worker.replace(/^export \{[^\n]*\};?\s*$/gm,'').replace(/^export default/m,'const midWorkerDefault =');
const api=runInNewContext(code+'\n;({applyRucEpsProbabilityHours,applyRucRapidUpdateWeatherHours,coherentWeatherHours,precipitationCharacter,reconcileForecastPrecipitation,fusionDailyPrecipitation,nativeWidgetDailyPrecipitation,nativeWidgetHourlyPrecipitation})',{TextEncoder},{timeout:5000});
for(const [missing,present,original,opposite] of [['rain','showers',61,80],['showers','rain',80,61]]){
 for(const value of [null,undefined,NaN,-1,0]){
  const context={[missing]:value,[present]:.2,snowfall:0};
  const expected=value===0?opposite:original;
  assert.equal(api.precipitationCharacter(context,original).directPartition,value===0);
  const day=[.8,80,original,context.rain,context.showers,0,12];
  const signal=api.reconcileForecastPrecipitation(.8,80,original,40,context);
  assert.equal(signal.code,expected);
  for(const row of [api.fusionDailyPrecipitation(...day),api.nativeWidgetDailyPrecipitation(...day),api.nativeWidgetHourlyPrecipitation(.8,80,original,40,context)]){
   assert.equal(row.code,expected);
   assert.equal(row.precipitation,.8);
   assert.equal(row[present],value===0?.8:.2);
   assert.equal(row[missing],value===0?0:NaN);
  }
 }
 const masked=api.nativeWidgetHourlyPrecipitation(.8,80,original,40,{[missing]:0,[present]:.2},{precipitationComponentsAvailable:{[missing]:false}});
 assert.equal(masked.code,original);
 assert.equal(masked[missing],NaN);
 assert.equal(masked[present],.2);
}
// The end-of-hour cloud observation and the preceding hour of sunshine
// do not describe the same interval. Neither alone can invalidate rain.
{
 const epoch=Math.floor(Date.now()/3600000)*3600000+3600000;
 const wet={epoch,time:new Date(epoch).toISOString(),isDay:true,cloud:88,lowCloud:10,sunshineDuration:3600,
  precipitation:.3,rain:.3,showers:0,snowfall:0,probability:100,code:51};
 const dry={...wet,cloud:44,precipitation:0,rain:0,probability:5,code:1};
 function resolve(hour,donor=dry){
  const base={id:'best_match',anchor:true,hours:[hour]};
  return api.coherentWeatherHours([base,{id:'gem_global',hours:[donor],tier:2}],base,'EC')[0];
 }
 for(const sunshineDuration of [2999,3000,3600]){
  const row=resolve({...wet,sunshineDuration});
  assert.equal(row.sourceId,'best_match');
  assert.equal(row.precipitation,.3);
  assert.equal(row.probability,100);
  assert.equal(row.code,51);
  assert.equal(row.sunshineDuration,sunshineDuration);
  assert.equal(row.repairReason,undefined);
 }
 for(const invalid of [{sunshineDuration:3601},{sunshineDuration:-1},{rain:null},{cloud:null},{rain:3}]){
  const row=resolve({...wet,...invalid});
  assert.equal(row.sourceRole,'repair');
  assert.equal(row.originalSourceId,'best_match');
  assert.equal(row.sourceId,'gem_global');
  assert.ok(row.repairReason);
 }
 const icy=resolve({...wet,code:66,rain:null},{...wet,temperature:-1,code:61,cloud:80});
 assert.equal(icy.code,66);
 assert.equal(icy.sourceRole,'repair');
 const run=new Date(epoch-3600000).toISOString();
 const eps={successful:true,run,hours:[{epoch,probability:15}]};
 const ruc={successful:true,run,id:'icon_d2_ruc',hours:[dry]};
 const shifted={...wet,epoch:epoch-1800000};
 assert.notEqual(api.applyRucEpsProbabilityHours([wet],eps)[0].probability,wet.probability);
 assert.equal(api.applyRucEpsProbabilityHours([shifted],eps)[0],shifted);
 assert.equal(api.applyRucRapidUpdateWeatherHours([shifted],[ruc])[0],shifted);
 assert.equal(resolve({...wet,rain:null},{...dry,epoch:epoch+1800000}),undefined);
}
console.log('Worker-Niederschlagsklassifikation geprüft: rain/showers, Instabilitätsfelder, Widgets, Push und Mehrmodell-Bündel sind gekoppelt.');
