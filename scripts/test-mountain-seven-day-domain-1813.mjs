import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';

const source=await readFile(new URL('../src/mountainSports.ts',import.meta.url),'utf8');

assert.match(source,/forecast_hours:'168'/,'Berg-/Wintersport muss sieben Tage bzw. 168 Stunden Höhenprognose laden.');
assert.match(source,/'sunshine_duration'/,'Sonnenstunden müssen aus der höhenbezogenen Stundenreihe ableitbar sein.');
// Test the production interval integrator, not its historical function name.
const a=source.indexOf('export function mountainTimeEpoch('),b=source.indexOf('\nfunction nearestHourlyIndex(',a);
const c=source.indexOf('function snowfallSums('),d=source.indexOf('\nfunction mountainSeriesValue(',c);
assert.ok(a>=0&&b>a&&c>=0&&d>c,'Produktive Neuschnee-Integration muss extrahierbar sein.');
const context={Date,Number,Math,Map,Intl};vm.createContext(context);
vm.runInContext(stripTypeScriptTypes(source.slice(a,b).replace('export function','function')+'\n'+source.slice(c,d)),context);
const H=3600000,origin=Date.parse('2026-12-08T08:00:00Z'),now=origin+H/2;
const fixture=()=>({timezone:'UTC',utc_offset_seconds:0,hourly_units:{snowfall:'cm'},hourly:{time:Array.from({length:110},(_,i)=>new Date(origin+(i-30)*H).toISOString().slice(0,16)),snowfall:Array(110).fill(1)}});
const calc=weather=>{context.weather=weather;context.now=now;return vm.runInContext('snowfallSums(weather,now)',context)};
const complete=calc(fixture());
assert.equal(complete.past24,24);assert.equal(complete.next24,24);assert.equal(complete.next48,48);
assert.equal(complete.windows.next24.startEpoch,origin+H);
assert.equal(complete.windows.next24.endEpoch,origin+25*H);
const missing=fixture();missing.hourly.snowfall[32]=null;
const gap=calc(missing);assert.equal(gap.past24,24);assert.ok(Number.isNaN(gap.next24));assert.ok(Number.isNaN(gap.next48));
const absent=fixture();absent.hourly.time.splice(32,1);absent.hourly.snowfall.splice(32,1);
assert.ok(Number.isNaN(calc(absent).next24));
const dry=fixture();dry.hourly.snowfall.fill(0);assert.equal(calc(dry).next24,0);
assert.doesNotMatch(source,/Number\(snow\[index\]\)\|\|0/,'Fehlende Schneefallstunden dürfen niemals als 0 cm behandelt werden.');
assert.match(source,/function currentValue\(weather:MountainPointWeather,key:string\)\{const current=numeric/,'Nullwerte in aktuellen Höhenparametern dürfen nicht zu künstlichen 0-Werten werden.');
assert.match(source,/export function mountainDailySummaries\(level:MountainLevelForecast\)/,'Tageswerte müssen zentral aus exakt einer gewählten Höhenstufen-Zeitreihe ableitbar sein.');
assert.match(source,/export function mountainSevenDaySummaries\(level:MountainLevelForecast,now=Date\.now\(\)\)/,'Die UI braucht genau sieben lokale Kalendertage aus der gewählten Höhenzeitreihe.');
assert.match(source,/\.filter\(day=>day\.date>=start\)\.slice\(0,7\)/,'Die Bergwetter-Übersicht muss auf genau sieben aktuelle lokale Tage begrenzt sein.');
assert.match(source,/key!==['"]sunshine_duration['"]/,'Sonnenscheindauer darf als Stundenintervall geladen, aber nicht fälschlich als Current-Momentanwert angefordert werden.');
assert.match(source,/role:level\.role,elevation:level\.elevation,date/,'Tageswerte müssen Höhenrolle und Höhe explizit mitführen.');
assert.match(source,/mountainIntervalValue\(weather,'precipitation',index\)/,'Niederschlag muss als Intervallwert aggregiert werden.');
assert.match(source,/mountainIntervalValue\(weather,'snowfall',index\)/,'Schneefall muss als Intervallwert aggregiert werden.');
assert.match(source,/mountainSeriesValue\(weather,'temperature_2m',index\)/,'Temperatur muss als Punktwert aus derselben Höhenzeitreihe stammen.');
assert.match(source,/mountainSeriesValue\(weather,'wind_gusts_10m',index\)/,'Böen müssen in der Tagesaggregation derselben Höhenzeitreihe enthalten sein.');
assert.match(source,/snowfallLimitMedianM:mountainMedian\(snowLines\)/,'Schneefallgrenze muss getrennt von der Nullgradgrenze aus der Höhenzeitreihe ableitbar bleiben.');
assert.match(source,/freezingLevelMedianM:mountainMedian\(freezingLevels\)/,'Nullgradgrenze muss als eigener Parameter erhalten bleiben.');

console.log('MID 18.2.13 Bergwetter: 168-h-Höhenvertrag, Tages/Stunden-Kohärenz und Missing-Snow-Schutz geprüft.');
