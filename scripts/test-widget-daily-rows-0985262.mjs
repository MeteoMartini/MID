import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';
const out=mkdtempSync(join(tmpdir(),'mid-widget262-'));
try{
 await build({stdin:{contents:"export{widgetCurveDailyPrecipitation}from'./src/widgetCurveDailySummary';export{SevenDayCurveOverview}from'./src/ForecastCockpit';export{readWidgetUrlExportRequest}from'./src/widgetUrlExports';export{createElement}from'react';export{renderToStaticMarkup}from'react-dom/server';export{storedWidgetSettings}from'virtual:settings';",resolveDir:process.cwd()},plugins:[{name:'actual-widget-settings',setup(b){b.onResolve({filter:/^virtual:settings$/},()=>({path:'settings',namespace:'widget'}));b.onLoad({filter:/.*/,namespace:'widget'},()=>({contents:readFileSync('src/WidgetGenerator.tsx','utf8')+'\nexport{storedWidgetSettings};',loader:'tsx',resolveDir:join(process.cwd(),'src')}));}}],loader:{'.css':'empty'},bundle:true,platform:'node',format:'cjs',jsx:'automatic',outfile:join(out,'qa.cjs'),logLevel:'silent'});
 const m=createRequire(import.meta.url)(join(out,'qa.cjs'));
 const epoch=Date.UTC(2026,9,15),days=Array.from({length:3},(_,i)=>({date:new Date(epoch+i*86400000).toISOString().slice(0,10),min:7,max:13,code:61,cloud:90,precipitation:i?0:1.2,probability:60,sunshineDuration:i?0:7200,wind:10,gust:20,direction:280}));
 const hours=Array.from({length:72},(_,i)=>({time:new Date(epoch+i*3600000).toISOString().slice(0,16),epoch:epoch+i*3600000,temperature:10,cloud:90,isDay:i%24>=7&&i%24<19,precipitation:i===5?1.2:0,rain:i===5?1.2:0,showers:0,snowfall:0,probability:60,code:61,wind:10,gust:20,direction:280,sunshineDuration:0}));
 const render=props=>m.renderToStaticMarkup(m.createElement(m.SevenDayCurveOverview,{days,hours,presentationReady:true,showDailyRows:true,showWind:true,selectedDate:days[0].date,onSelectedDate:()=>{},...props}));
 const full=render({});assert.ok(full.indexOf('seven-day-curve-temps')<full.indexOf('seven-day-curve-rain-row'));assert.ok(full.indexOf('seven-day-curve-rain-row')<full.indexOf('seven-day-curve-wind-row'));assert.ok(full.indexOf('seven-day-curve-sun-row')<full.indexOf('seven-day-curve-chart'));
 const bandCount=(full.match(/data-skybar-level=/g)||[]).length;assert.ok(bandCount>0);assert.ok(full.includes('1 mm'));assert.ok(full.includes('60 %'));assert.ok(full.includes('2 h'));
 for(const showRain of [true,false])for(const showSunshine of [true,false])for(const showSkybar of [true,false]){
  const html=render({showRain,showSunshine,showSkybar});
  assert.equal(html.includes('seven-day-curve-rain-row'),showRain);assert.equal(html.includes('seven-day-curve-sun-row'),showSunshine);assert.equal(html.includes('class="seven-day-curve-skybar"'),showSkybar);assert.equal(html.includes('class="weather-strip"'),showSkybar);
  assert.equal((html.match(/data-skybar-level=/g)||[]).length,showSkybar?bandCount:0,'Numerical options cannot filter the complete Skybar');
  assert.ok(html.includes('seven-day-curve-night-band'),'Night shading remains a chart property');
 }
 assert.equal(render({showDailyRows:false}).includes('seven-day-curve-meta-row'),false,'Regular 7-day consumer keeps its default layout');
 // Explicit widget theme must not depend on the surrounding app; no temperature tint on missing values.
 const badgeMarkup=html=>[...html.matchAll(/<span class="seven-day-curve-temps">([\s\S]*?)<\/span>/g)].map(x=>x[1]).join('');
 const extremes={...days[0],min:-30,max:40};
 for(const [theme,ink,surface] of [['dark','white','#14243a'],['light','#16202a','white'],[undefined,'var(--text)','var(--surface)']]){
  const markup=render({days:[extremes],ecmwfTemperatureColors:true,temperatureBadgeTheme:theme}),badges=badgeMarkup(markup);
  if(theme)assert.ok(markup.includes('--mid-temperature-text:'+(theme==='dark'?'#f3f8ff':'#11253d')),'Actual widget theme scopes the promoted text token');
  assert.ok(badges.includes('rgb(112 21 47) 40%,var(--mid-temperature-text,var(--text))')&&badges.includes('rgb(87 53 151) 40%,var(--mid-temperature-text,var(--text))'),'Extremes retain canonical hue with explicit contrast ink');
  assert.ok(badges.includes('rgb(112 21 47) 10%,'+(theme?surface:'var(--surface)')+')')&&badges.includes('rgb(87 53 151) 10%,'+(theme?surface:'var(--surface)')+')'),'Actual opaque local theme surface stabilizes contrast without changing canonical pigment/text tokens');
 }
 const noData=badgeMarkup(render({days:[{...extremes,min:null,max:NaN}],ecmwfTemperatureColors:true,temperatureBadgeTheme:'dark'}));
 assert.equal((noData.match(/color:inherit;background:transparent;border-color:transparent/g)||[]).length,2,'Missing daily values use no temperature tint');
 assert.equal((noData.match(/>–<\//g)||[]).length,2,'Missing is not zero');
 const standard=badgeMarkup(render({days:[extremes],ecmwfTemperatureColors:false,temperatureBadgeTheme:'dark'}));assert.ok(!standard.includes('rgb(')&&standard.includes('var(--param-temperature-max)')&&standard.includes('var(--param-temperature-min)'),'Standard roles retain their promoted semantic palette and contrast adaptation');
 const settings={schema:5,showRain:false,showSunshine:false,showSkybar:false,days:5};globalThis.localStorage={getItem:()=>JSON.stringify(settings)};
 const stored=m.storedWidgetSettings();assert.equal(stored.showSkybar,false);assert.equal(stored.showRain,false);assert.equal(stored.showSunshine,false);delete settings.showSkybar;assert.equal(m.storedWidgetSettings().showSkybar,true,'Existing settings retain the visible Skybar by default');delete globalThis.localStorage;
 assert.deepEqual(m.widgetCurveDailyPrecipitation({precipitation:null,probability:null}),{amount:'– mm',probability:'–%',title:'– mm · Maximale Stundenwahrscheinlichkeit des lokalen Tages: keine Daten'});
 const base='https://www.midwx.app/?widget=malatya&ansicht=kurve&tage=7&design=light';
 assert.equal(m.readWidgetUrlExportRequest(base).showSkybar,true);assert.equal(m.readWidgetUrlExportRequest(base+'&skybar=0&regen=0&sonne=0').showSkybar,false);assert.equal(m.readWidgetUrlExportRequest(base+'&skybar=1&regen=0&sonne=0').showSkybar,true);

 // Exercise the real shared React/SVG consumer, including true Berlin DST days.
 const localTime=(epoch,zone)=>new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(epoch).replace(' ','T');
 const cases=[
  {name:'contiguous',start:Date.UTC(2026,0,1),zone:'UTC',values:[-30,0,40],moves:1,dots:0},
  {name:'gap',start:Date.UTC(2026,0,1),zone:'UTC',values:[-30,NaN,40,38],moves:1,dots:1},
  {name:'single',start:Date.UTC(2026,0,1),zone:'UTC',values:[NaN,0,NaN],moves:0,dots:1},
  {name:'missing',start:Date.UTC(2026,0,1),zone:'UTC',values:[NaN,null,Infinity],moves:0,dots:0},
  {name:'duplicate',start:Date.UTC(2026,0,1),zone:'UTC',values:[-30,0,40],duplicate:true,moves:0,dots:2},
  {name:'spring-23h',start:Date.UTC(2026,2,28,23),zone:'Europe/Berlin',values:Array.from({length:23},(_,i)=>i-10),moves:1,dots:0},
  {name:'autumn-25h',start:Date.UTC(2026,9,24,22),zone:'Europe/Berlin',values:Array.from({length:25},(_,i)=>i-10),moves:1,dots:0}
 ];
 for(const c of cases){
  const fixture=c.values.map((temperature,i)=>({...hours[0],epoch:c.start+i*3600000,time:localTime(c.start+i*3600000,c.zone),timezone:c.zone,temperature}));
  if(c.duplicate)fixture.push({...fixture[1],temperature:7});
  const day={...days[0],date:fixture[0].time.slice(0,10),min:-30,max:40};
  if(c.name==='spring-23h'||c.name==='autumn-25h')assert.equal(new Set(fixture.map(h=>h.time.slice(0,10))).size,1,c.name+' stays in its actual local day');
  for(const presentationReady of [false,true])for(const ecmwfTemperatureColors of [false,true]){
   const html=render({days:[day],hours:fixture,timezone:c.zone,presentationReady,ecmwfTemperatureColors,showSkybar:false});
   const path=html.match(/class="seven-day-curve-temperature-line"[^>]* d="([^"]*)"/)?.[1];assert.notEqual(path,undefined,c.name+' actual temperature path');
   assert.equal((path.match(/M/g)||[]).length,c.moves,c.name+' segment count');
   assert.ok(!/[CQ]|NaN|Infinity/.test(path),c.name+' bounded linear path');
   assert.equal((html.match(/Stündlicher Temperaturwert/g)||[]).length,c.dots,c.name+' singleton count');
   if(c.name==='missing')assert.ok(html.includes('Stündliche Temperatur nicht verfügbar'));
   if(c.name==='contiguous')assert.ok(path.split(/L|M/).length>=4,'true zero retains its point');
  }
 }
 console.log('Widget262: daily rows/order, all eight independent visibility combinations, canonical full Skybar/night shading, stored settings and URL overrides passed.');
}finally{rmSync(out,{recursive:true,force:true})}
