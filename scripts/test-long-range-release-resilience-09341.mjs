import {readAppFeatureSources} from './lib/appFeatureSources.mjs';
import {readFile} from 'node:fs/promises';
const [grid,seasonal,types,app,panel,styles,worker,pkg,baseline]=await Promise.all([readFile(new URL('./test-long-range-grid-ensemble-colors-09332.mjs',import.meta.url),'utf8'),readFile(new URL('./test-long-range-seasonal-09330.mjs',import.meta.url),'utf8'),readFile(new URL('./test-long-range-types-09331.mjs',import.meta.url),'utf8'),readAppFeatureSources(),readFile(new URL('../src/LongRangePanel.tsx',import.meta.url),'utf8'),readFile(new URL('../src/styles.css',import.meta.url),'utf8'),readFile(new URL('../worker/metar-proxy.js',import.meta.url),'utf8'),readFile(new URL('../package.json',import.meta.url),'utf8'),readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')]);
const failures=[];for(const [name,text] of [['grid',grid],['seasonal',seasonal],['types',types]]){if(!text.includes("atLeast(pv,'0.9.33.2')"))failures.push(`${name}: Langfristvertrag verwendet keine Mindestversion`);if(text.includes("pv!=='0.9.33.2'"))failures.push(`${name}: alte exakte Versionssperre weiterhin vorhanden`)}
for(const token of ['Poor-Man’s-Ensemble','<PeriodChart','LongRangeModelComparison'])if(!panel.includes(token))failures.push(`LongRangePanel fehlt ${token}`);
for(const token of ['MountainSnowLineTrend','MountainSnowLineHorizon','([1,3,7,14] as MountainSnowLineHorizon[])','mountain-snowline-zone snow','mountain-snowline-selected'])if(!app.includes(token))failures.push(`App fehlt ${token}`);
for(const token of ['.mountain-snowline-summary)','.mountain-snowline-band.outer){','.mountain-snowline-zone.snow){','.mountain-snowline-zone.rain){'])if(!(await readFile('src/design-recoding/Mountain.module.css','utf8')).includes(token))failures.push(`Styles fehlen ${token}`);
for(const token of ["mode==='cfsv2-seasonal-point'",'CFSV2_SEASONAL_ROOT','parseNetcdfClassic'])if(!worker.includes(token))failures.push(`Worker fehlt ${token}`);
const pv=JSON.parse(pkg).version,bv=JSON.parse(baseline).releaseVersion;if(pv!==bv)failures.push(`Versionen nicht synchron: ${pv}/${bv}`);if(failures.length){console.error(`MID v${pv} Langfrist-/Schneefallgrenzen-Releaseprüfung fehlgeschlagen:\n- ${failures.join('\n- ')}`);process.exit(1)}console.log(`MID v${pv}: Langfrist-Poor-Man’s-Ensemble und einklappbare Schneefallgrenzen-Ensemblegrafik geprüft.`);

// Behaviour: NOAA CPC publishes NMME as classic NetCDF with `fcst`, a `target` axis in
// "months since 1960-01-02" and precipitation anomalies in mm/s. A synthetic file in exactly that shape
// has to yield calendar months and mm/day.
{
 const assert=(await import('node:assert/strict')).default;
 const u32=value=>{const b=Buffer.alloc(4);b.writeUInt32BE(value);return b};
 const pad=b=>Buffer.concat([b,Buffer.alloc((4-b.length%4)%4)]);
 const name=text=>Buffer.concat([u32(text.length),pad(Buffer.from(text))]);
 const attrs=entries=>entries.length?Buffer.concat([u32(12),u32(entries.length),...entries.map(([key,value])=>Buffer.concat([name(key),u32(2),u32(value.length),pad(Buffer.from(value))]))]):Buffer.concat([u32(0),u32(0)]);
 const floats=values=>{const b=Buffer.alloc(values.length*4);values.forEach((value,i)=>b.writeFloatBE(value,i*4));return b};
 const netcdf=(units,values)=>{
  const dims=[['lon',2],['lat',2],['target',2]];
  const vars=[['lon',[0],[['units','degrees_east']],[0,7]],['lat',[1],[['units','degrees_north']],[51,50]],['target',[2],[['units','months since 1960-01-02 21:00:00']],[803,804]],['fcst',[2,1,0],[['units',units]],values]];
  const header=offsets=>Buffer.concat([Buffer.from('CDF\x01','binary'),u32(0),u32(10),u32(dims.length),...dims.map(([n,len])=>Buffer.concat([name(n),u32(len)])),u32(0),u32(0),u32(11),u32(vars.length),...vars.map(([n,ids,a,data],i)=>Buffer.concat([name(n),u32(ids.length),...ids.map(u32),attrs(a),u32(5),u32(data.length*4),u32(offsets[i])]))]);
  const offsets=[];let offset=header(vars.map(()=>0)).length;for(const [,,,data] of vars){offsets.push(offset);offset+=data.length*4}
  return Buffer.concat([header(offsets),...vars.map(([,,,data])=>floats(data))]);
 };
 const temperature=netcdf('K',[9,9,9,1.5,9,9,9,-0.5]),precipitation=netcdf('mm/s',[9,9,9,2e-5,9,9,9,-1e-5]);
 const {default:proxy}=await import('../worker/metar-proxy.js');
 const realFetch=globalThis.fetch;
 globalThis.fetch=async input=>{const url=String(input?.url??input);if(url.endsWith('/ENSMEAN/'))return new Response('<a href="2026120800/">2026120800/</a>');if(url.endsWith('/2026120800/'))return new Response('<a href="CFSv2.tmp2m.202612.ENSMEAN.anom.nc">t</a><a href="CFSv2.prate.202612.ENSMEAN.anom.nc">p</a>');if(url.includes('.tmp2m.'))return new Response(temperature);if(url.includes('.prate.'))return new Response(precipitation);return new Response('',{status:404})};
 try{
  const body=await (await proxy.fetch(new Request('https://mid.test/?mode=cfsv2-seasonal-point&lat=50.1&lon=6.9'),{})).json();
  const model=body.nmmeModels?.[0];
  assert.ok(model,`NMME-Dateien im aktuellen NOAA-Format müssen lesbar sein: ${body.error??''}`);
  assert.deepEqual(model.months.map(month=>month.date),['2026-12-01','2027-01-01']);
  assert.deepEqual(model.months.map(month=>month.temperatureAnomaly),[1.5,-0.5]);
  assert.equal(model.precipitationUnits,'mm/day');
  assert.deepEqual(model.months.map(month=>Number(month.precipitationAnomaly.toFixed(3))),[1.728,-0.864]);
 }finally{globalThis.fetch=realFetch}
}
