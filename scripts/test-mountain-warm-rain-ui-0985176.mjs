import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';
const context={Intl};vm.createContext(context);
for(const file of ['src/precipitation.ts','src/mountainDisplay.ts']){
 let source=fs.readFileSync(file,'utf8');
 if(file==='src/mountainDisplay.ts'){
  const imported="import {formatWeatherAmount} from './weatherValueFormat';";
  assert.equal(source.split(imported).length,2,'Mountain uses the reviewed shared format import exactly once');
  source=source.replace(imported,'');
  const formatter=fs.readFileSync('src/weatherValueFormat.ts','utf8');
  assert.match(formatter,/export function formatWeatherAmount\(value:unknown,parameter:'precipitation'\|'precipitationRate'\|'snowfall'\|'snowDepth',context:WeatherDisplayContext='detail'\):string\{/);
  assert.match(formatter,/const label=formatWeatherValue\(value,parameter,context\);/);
  assert.match(formatter,/return label==='–'\?label:/);
  const fmtSource=fs.readFileSync('src/format.ts','utf8').replace(/export /g,'');
  vm.runInContext(stripTypeScriptTypes(fmtSource),context);
  const weatherSource=formatter.replace("import {formatDecimal} from './format';",'').replace("import {compactPrecipitationAmount,compactSnowfallAmount} from './precipitation';",'').replace(/export /g,'');
  vm.runInContext(stripTypeScriptTypes(weatherSource),context);
 }
 vm.runInContext(stripTypeScriptTypes(source.replace(/export /g,'')),context);
}
for(const [amount,detail,overview] of [[0,'0 cm','0 cm'],[.2,'<1 cm','<1 cm'],[1.3,'1 cm','1 cm'],[6.5,'7 cm','7 cm'],[NaN,'–','–']]){assert.equal(context.formatWeatherAmount(amount,'snowfall'),detail);assert.equal(context.formatWeatherAmount(amount,'snowfall','overview'),overview)}
const base={precipitation:1.8,rain:1.8,showers:0,snowfall:0,probability:90,code:67,temperature:4,dewPoint:3.5,humidity:96,cloud:100,lowCloud:100};
assert.equal(context.precipitationParts(base).type,'rain');
assert.equal(context.reconcileForecastPrecipitation(base).code,61,'1,8 mm/h sind nach DWD-Wetterlexikon leichter Regen');
for(const overrides of [{temperature:-1,dewPoint:-1.5},{temperature:1,dewPoint:0},{temperature:4,humidity:25,dewPoint:-10},{surfaceTemperature:-2},{precipitationPhenomenonObserved:true}])assert.equal(context.precipitationParts({...base,...overrides}).type,'freezingRain');
assert.equal(context.reconcileForecastPrecipitation({...base,observed:true}).code,67);
assert.equal(context.precipitationParts({...base,temperature:12,surfaceTemperature:-2}).type,'freezingRain');
assert.equal(context.reconcileForecastPrecipitation({...base,surfaceTemperature:-2}).code,67);
assert.equal(context.precipitationParts({...base,code:68,temperature:1,snowfall:.3,rain:.5}).type,'sleet');
assert.equal(context.precipitationParts({...base,code:71,temperature:2,dewPoint:1,snowfall:.5,rain:0}).type,'snow');
for(const code of [56,57,66,67])assert.ok(!['freezingRain','freezingDrizzle'].includes(context.precipitationParts({...base,code}).type));
assert.equal(context.mountainWindIntensityClass(10,21),'');
assert.equal(context.mountainWindIntensityClass(10,22),'mountain-wind-light');
assert.equal(context.mountainWindIntensityClass(34,NaN),'mountain-wind-moderate');
assert.equal(context.mountainWindIntensityClass(NaN,48),'mountain-wind-heavy');
assert.equal(context.mountainWindIntensityClass(NaN,NaN),'');
for(const [amount,result] of [[NaN,''],[0,''],[.2,'mountain-snow-trace'],[1,'mountain-snow-light'],[5,'mountain-snow-moderate'],[20,'mountain-snow-heavy']])assert.equal(context.mountainSnowIntensityClass(amount),result);
const app=fs.readFileSync('src/MountainWeather.tsx','utf8');
assert.ok(app.includes('windValues.length?Math.max(...windValues):NaN'));
assert.ok(app.includes('mountainWindIntensityClass(day.wind,day.gust)'));
assert.ok(app.includes('mountainSnowIntensityClass(day.snow)'));
assert.ok(app.includes('0,7 cm/mm'));
const presentation=app.slice(app.indexOf('function mountainHourlyPresentationParts('),app.indexOf('\ntype MountainThunderRisk'));
const fixture={weather:{hourly:{temperature_2m:[4,0],dew_point_2m:[3.5,-.5],relative_humidity_2m:[96,96],weather_code:[67,67],precipitation:[1.8,1.8],rain:[1.8,1.8],showers:[0,0],snowfall:[0,0],precipitation_probability:[90,90]}}};
const pc={mountainHourlyValue:(l,k,i)=>l.weather.hourly[k]?.[i]??NaN,mountainHourlyPrecipitationValue:(l,k,i)=>l.weather.hourly[k]?.[i+1]??NaN,mountainHourlyDryWeatherCode:()=>3,mountainPrecipitationParts:s=>context.precipitationParts({precipitation:s.precipitation,rain:s.rain,showers:s.showers,snowfall:s.snowfall,probability:s.precipitation_probability,code:s.weather_code,temperature:s.temperature_2m,dewPoint:s.dew_point_2m,humidity:s.relative_humidity_2m})};
vm.createContext(pc);vm.runInContext(stripTypeScriptTypes(presentation),pc);
assert.equal(pc.mountainHourlyPresentationParts(fixture,0).type,'freezingRain','Cooling during the forward interval must retain its freezing hazard');
fixture.weather.hourly.temperature_2m[1]=4;fixture.weather.hourly.dew_point_2m[1]=3.5;
assert.equal(pc.mountainHourlyPresentationParts(fixture,0).type,'rain');
console.log('Mountain: warm freezing-rain contradiction, retained cold/dry/observed hazards, distinct mixed snow, daily maxima and intensity boundaries verified.');
