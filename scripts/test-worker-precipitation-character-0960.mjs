import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const worker=readFileSync(new URL('../worker/metar-proxy.js',import.meta.url),'utf8');
assert.ok(worker.includes('async function pushForecastState(favorite,env)')&&worker.includes('forecastFusionResponse(url,env)'), 'Prognoseänderungs-Push muss die kanonische Forecast-Fusion nutzen.');
for(const token of ['function precipitationCharacter','directPartition','relative_humidity_2m,cape,lifted_index,convective_inhibition','rain_sum,showers_sum,snowfall_sum,precipitation_hours','rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall','currentSignal=reconcileForecastPrecipitation','pushForecastState'])assert.ok(worker.includes(token),`Worker-Niederschlagsvertrag fehlt: ${token}`);
assert.ok(worker.includes("FORECAST_FUSION_HOURLY='temperature_2m,dew_point_2m,pressure_msl,wind_speed_10m,wind_gusts_10m,wind_direction_10m,precipitation,precipitation_probability,rain,showers,snowfall"));
const code=worker.replace(/^export \{[^\n]*\};?\s*$/gm,'').replace(/^export default/m,'const midWorkerDefault =');
const api=runInNewContext(code+'\n;({precipitationCharacter,reconcileForecastPrecipitation,fusionDailyPrecipitation,nativeWidgetDailyPrecipitation,nativeWidgetHourlyPrecipitation})',{TextEncoder},{timeout:5000});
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
console.log('Worker-Niederschlagsklassifikation geprüft: rain/showers, Instabilitätsfelder, Widgets, Push und Mehrmodell-Bündel sind gekoppelt.');
