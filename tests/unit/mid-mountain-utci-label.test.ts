import {describe,expect,it} from 'vitest';
import {UTCI_MAX_WIND_KNOTS,calculateUtci,mountainUtciLabel,utciFromOutdoorState,vaporPressureKpa} from '../../src/utci';

describe('mountain UTCI beyond the wind limit',()=>{
 it('marks a wind-limited value as an upper bound and leaves other values and gaps unchanged',()=>{
  expect(mountainUtciLabel(-53.6,20)).toBe('-54 °C');
  expect(mountainUtciLabel(-53.6,UTCI_MAX_WIND_KNOTS)).toBe('-54 °C');
  expect(mountainUtciLabel(-53.6,45)).toBe('≤\u00a0-53 °C');
  expect(mountainUtciLabel(-.4,45)).toBe('≤\u00a00 °C');
  expect(mountainUtciLabel(-20.2,Number.NaN)).toBe('-20 °C');
  expect(mountainUtciLabel(Number.NaN,45)).toBe('–');
 });
 it('holds because more wind never warms within the valid domain',()=>{
  for(let t=-50;t<=45;t+=5)for(const delta of [-5,0,10,25,40])for(const rh of [10,50,100]){
   if(vaporPressureKpa(t,rh)>5)continue;
   expect(calculateUtci(t,t+delta,17,rh),`${t}/${delta}/${rh}`).toBeLessThanOrEqual(calculateUtci(t,t+delta,14,rh)+.05);
  }
 });
 it.each([-501,9001,Number.NaN])('rejects an unsupported elevation of %s m in the shared admission',elevationM=>{
  expect(utciFromOutdoorState({temperatureC:5,windKnots:8,humidityPercent:60,cloudPercent:50,uvIndex:1,isDay:true,elevationM})).toBeNull();
 });
});

describe('mountain diagnostics',()=>{
 it('adds column fields without replacing height-specific surface values',async()=>{
  const {readFile}=await import('node:fs/promises'),{resolve}=await import('node:path'),{buildSync}=await import('esbuild');
  const source=await readFile(resolve('src/mountainSports.ts'),'utf8');
  const bundled=buildSync({stdin:{contents:source+'\nexport {mergeMountainDiagnostics};',resolveDir:resolve('src'),loader:'ts'},bundle:true,format:'esm',platform:'node',write:false,logLevel:'error',define:{'import.meta.env':'{}'}});
  const {mergeMountainDiagnostics}=await import('data:text/javascript;base64,'+Buffer.from(bundled.outputFiles[0].text).toString('base64'));
  const time=['2026-12-24T06:00','2026-12-24T07:00'];
  const merged=mergeMountainDiagnostics({elevation:3250,hourly:{time,temperature_2m:[-12,null],apparent_temperature:[-55,-54]}},{elevation:1900,hourly:{time:[...time].reverse(),temperature_2m:[-2,-2],apparent_temperature:[-7,-7],cape:[20,10]}});
  expect(merged.hourly).toEqual({time,temperature_2m:[-12,null],apparent_temperature:[-55,-54],cape:[10,20]});
  expect(merged.columnElevation).toBe(1900);
 });
});
