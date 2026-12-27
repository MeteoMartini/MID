import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';
const dir=mkdtempSync(join(tmpdir(),'mid-sunshine-cap-'));
try{
 await build({stdin:{contents:"export{recentSunshineDuration}from'./src/weather';export{sunshineMinutesLabel}from'./src/sunshineDuration';",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile:join(dir,'test.mjs'),logLevel:'silent'});
 const {recentSunshineDuration,sunshineMinutesLabel}=await import(pathToFileURL(join(dir,'test.mjs')));
 const end=Date.parse('2026-06-20T11:00:00Z');
 const make=(values)=>({latitude:52.52,longitude:13.41,elevation:40,timezone:'UTC',utc_offset_seconds:0,current:{time:new Date(end).toISOString(),interval:900},daily:{time:[]},hourly:{time:[],sunshine_duration:[]},minutely_15:{time:values.map((_,i)=>new Date(end-(values.length-1-i)*900000).toISOString()),sunshine_duration:values}});
 const options={isDay:true,localCloudCover:20,currentCloudCover:20};
 const check=(w,source,seconds,coverage)=>{
  const before=JSON.stringify(w),a=recentSunshineDuration(w,options);
  assert.equal(a.source,source);assert.equal(a.seconds,seconds);assert.equal(a.coverageMinutes,coverage);
  assert.equal(JSON.stringify(w),before,'Raw provider data is immutable');
  if(Number.isFinite(a.seconds))assert.ok(a.seconds>=0&&a.seconds<=a.coverageMinutes*60,'Duration cannot exceed its actual coverage');
  return a;
 };
 // Five available rows still describe exactly the last four native quarters.
 check(make([900,900,900,900,900]),'minutely_15',3600,60);
 check(make([9000,-10,600,900]),'minutely_15',2400,60);
 check(make([0,0,0,0]),'minutely_15',0,60);
 check(make([900,900,900]),'minutely_15',2700,45);
 // Unknown quarter and current values must never become an observed zero.
 const missing=make([900,null,900]);check(missing,'current',NaN,0);
 const hourly=make([]);hourly.hourly={time:[new Date(end).toISOString()],sunshine_duration:[9000]};check(hourly,'hourly',3600,60);
 hourly.hourly.sunshine_duration=[-10];check(hourly,'hourly',0,60);
 const current=make([]);current.current.sunshine_duration=9000;check(current,'current',900,15);
 assert.equal(sunshineMinutesLabel(3600,60),'60 min');
 assert.equal(sunshineMinutesLabel(2700,45),'45 min');
 assert.equal(sunshineMinutesLabel(NaN,0),'–');
 console.log('Sonnenscheindauer: echter Mapper begrenzt native Viertel, Stundenfallback und aktuellen Zeitraum; Missing bleibt Missing.');
}finally{rmSync(dir,{recursive:true,force:true})}
