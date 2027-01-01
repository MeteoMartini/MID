import {describe,expect,it} from 'vitest';
import {correctedForecastUvi,mapDays,mapHours,uvSolarAngleFactor,type Weather} from '../../src/weather';
import {solarElevationCosine,utciFromOutdoorState} from '../../src/utci';

const iso=(epoch:number)=>new Date(epoch).toISOString().slice(0,16);
function weather(date:string,uv:(hour:number)=>number|null,hours=24):Weather{
 const start=Date.parse(`${date}T00:00:00Z`),time=Array.from({length:hours},(_,i)=>iso(start+i*3600000)),all=(value:number)=>time.map(()=>value);
 const peak=Math.max(...Array.from({length:24},(_,i)=>uv(i)??0));
 return{latitude:48.14,longitude:11.58,elevation:400,timezone:'UTC',utc_offset_seconds:0,current:{},
  hourly:{time,is_day:time.map((_,i)=>i>=7&&i<=16?1:0),weather_code:all(1),temperature_2m:all(10),dew_point_2m:all(3),cloud_cover:all(10),relative_humidity_2m:all(60),wind_speed_10m:all(5),wind_gusts_10m:all(9),apparent_temperature:all(9),wind_direction_10m:all(180),precipitation:all(0),rain:all(0),showers:all(0),snowfall:all(0),precipitation_probability:all(0),uv_index:time.map((_,i)=>uv(i))},
  daily:{time:[date],weather_code:[1],temperature_2m_max:[10],temperature_2m_min:[2],precipitation_sum:[0],precipitation_probability_max:[0],wind_speed_10m_max:[5],wind_gusts_10m_max:[9],wind_direction_10m_dominant:[180],uv_index_max:[peak],sunrise:[`${date}T06:00`],sunset:[`${date}T17:30`],sunshine_duration:[20000]}} as unknown as Weather;
}

describe('UV-Index der Vorhersage: Sonnenstandsfehler der GFS-Strahlung',()=>{
 it('berechnet den Sonnenstand richtig',()=>{
  // München: Mittag zur Sommersonnenwende 65,3°, zur Wintersonnenwende 18,4°, Tagundnachtgleiche 41,9°.
  expect(solarElevationCosine(Date.parse('2026-06-21T11:16:00Z'),48.14,11.58)).toBeCloseTo(Math.sin(65.3*Math.PI/180),2);
  expect(solarElevationCosine(Date.parse('2026-12-21T11:12:00Z'),48.14,11.58)).toBeCloseTo(Math.sin(18.4*Math.PI/180),2);
  expect(solarElevationCosine(Date.parse('2026-03-20T11:21:00Z'),48.14,11.58)).toBeCloseTo(Math.sin(41.9*Math.PI/180),2);
  expect(solarElevationCosine(Date.parse('2026-06-21T23:16:00Z'),48.14,11.58)).toBeLessThan(0);
 });
 it('senkt den Wert bei tiefer und hebt ihn bei hoher Sonne',()=>{
  expect(uvSolarAngleFactor(.3)).toBeCloseTo(.38,2);
  expect(uvSolarAngleFactor(.66)).toBeCloseTo(.78,2);
  expect(uvSolarAngleFactor(.86)).toBeCloseTo(1,2);
  expect(uvSolarAngleFactor(1)).toBeCloseTo(1.15,2);
 });
 it('extrapoliert unterhalb des geprüften Sonnenstands nicht und erfindet keine Null',()=>{
  expect(uvSolarAngleFactor(-.4)).toBe(uvSolarAngleFactor(.15));
  expect(uvSolarAngleFactor(-.4)).toBeGreaterThan(0);
  expect(uvSolarAngleFactor(NaN)).toBe(1);
 });
 it('lässt fehlende Werte fehlen und echte Null Null',()=>{
  const noon=Date.parse('2026-03-20T12:00:00Z'),place={latitude:48.14,longitude:11.58,elevation:400};
  expect(correctedForecastUvi(null,noon,place)).toBeNaN();
  expect(correctedForecastUvi(0,noon,place)).toBe(0);
 });
 it('bezieht den Sonnenstand auf die Mitte der vorangegangenen Stunde',()=>{
  const place={latitude:48.14,longitude:11.58,elevation:400},at=Date.parse('2026-03-20T08:00:00Z');
  expect(correctedForecastUvi(4,at,place)).toBe(Number((4*uvSolarAngleFactor(solarElevationCosine(at-1800000,48.14,11.58))).toFixed(1)));
 });
 it('zeigt Stunden und Tagesmaximum aus derselben Korrektur',()=>{
  const w=weather('2026-03-20',h=>h<6||h>17?0:Math.max(0,4.5-Math.abs(h-12)*.8)),hours=mapHours(w),day=mapDays(w)[0];
  const top=Math.max(...hours.map(hour=>hour.uvIndex));
  expect(top).toBeGreaterThan(3.2);expect(top).toBeLessThan(3.8);
  expect(day.uvMax).toBe(top);
 });
 it('nutzt für Tage ohne vollständige Stunden den Mittagsstand',()=>{
  const w=weather('2026-03-20',h=>h<6||h>17?0:Math.max(0,4.5-Math.abs(h-12)*.8),8);
  expect(mapDays(w)[0].uvMax).toBeCloseTo(4.5*uvSolarAngleFactor(Math.cos(48.14*Math.PI/180)),1);
 });
 it('rechnet die gefühlte Temperatur ohne UV-Index aus dem Sonnenstand',()=>{
  const hour=mapHours(weather('2026-03-20',h=>h===12?4.5:0))[12];
  expect(hour.uvIndex).toBeLessThan(4);expect(hour.solarSine).toBeCloseTo(solarElevationCosine(hour.epoch,48,11),1);
  expect(hour.apparent).toBeCloseTo(utciFromOutdoorState({temperatureC:10,windKnots:5,humidityPercent:60,cloudPercent:10,solarSine:hour.solarSine!,elevationM:400})!.utci,10);
 });
});
