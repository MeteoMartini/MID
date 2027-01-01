import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {build,transformSync} from 'esbuild';
const source=readFileSync(new URL('../src/precipitationAvailability.ts',import.meta.url),'utf8');
const js=transformSync(source,{loader:'ts',format:'esm',target:'es2022'}).code;
const {isAvailablePrecipitation,isAvailableProbability,sumCompletePrecipitation,maxCompleteProbability,scaleAvailablePrecipitation,precipitationRateIfAvailable,inactivePrecipitationLabel,contiguousFinitePrecipitationSegments,completePrecipitationIntervalCoverage}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
for(const bad of [null,undefined,NaN,Infinity,-Infinity,-.01,'','0']){assert.equal(isAvailablePrecipitation(bad),false);assert.ok(Number.isNaN(sumCompletePrecipitation([.4,bad,0])));assert.ok(Number.isNaN(scaleAvailablePrecipitation(bad,.5)));assert.ok(Number.isNaN(precipitationRateIfAvailable(bad,15)));assert.equal(inactivePrecipitationLabel(bad,0),'Niederschlagsdaten unvollständig')}
for(const bad of [null,undefined,NaN,-1,101,'0']){assert.equal(isAvailableProbability(bad),false);assert.ok(Number.isNaN(maxCompleteProbability([0,bad])));assert.equal(inactivePrecipitationLabel(0,bad),'Niederschlagsdaten unvollständig')}
assert.equal(sumCompletePrecipitation([0,0,0,0]),0);
assert.equal(sumCompletePrecipitation([0,.2,0,.3]),.5);
assert.equal(maxCompleteProbability([0,45,20]),45);
assert.equal(scaleAvailablePrecipitation(.8,.25),.2);
assert.equal(precipitationRateIfAvailable(.8,15),3.2);
assert.equal(inactivePrecipitationLabel(0,0),'Trocken');
assert.equal(inactivePrecipitationLabel(0,15),'Überwiegend trocken · 15 % Niederschlagswahrscheinlichkeit');
assert.equal(inactivePrecipitationLabel(.05,0),'Geringe Niederschlagsmenge');
for(const fraction of [NaN,-.1,1.1])assert.ok(Number.isNaN(scaleAvailablePrecipitation(1,fraction)));
const cockpit=readFileSync(new URL('../src/ForecastCockpit.tsx',import.meta.url),'utf8');
const ensemble=readFileSync(new URL('../src/EnsemblePanel.tsx',import.meta.url),'utf8');
assert.ok(cockpit.includes('sumCompletePrecipitation(sorted.map(point=>point[key]))'));
assert.ok(cockpit.includes('maxCompleteProbability(sorted.map(point=>point.probability))'));
assert.equal(cockpit.split('scaleAvailablePrecipitation(hour.precipitation,fraction)').length-1,2);
assert.ok(!cockpit.includes('shownProbability=clamp(Number(hour.probability)||0,0,100)'));
assert.ok(ensemble.includes('label:inactivePrecipitationLabel(precipitation,probability)'));
assert.ok(ensemble.includes('Niederschlag möglich · ${amountSummary}'));
const segments=[{x:0,y:2},{x:1,y:3},{x:2,y:NaN},{x:3,y:0},{x:4,y:5},{x:5,y:Infinity},{x:6,y:6}];
assert.deepEqual(contiguousFinitePrecipitationSegments(segments),[[segments[0],segments[1]],[segments[3],segments[4]],[segments[6]]]);
assert.deepEqual(contiguousFinitePrecipitationSegments([{x:0,y:NaN}]),[]);
assert.ok(cockpit.includes('contiguousFinitePrecipitationSegments(probabilityCurvePoints).map(monotoneSvgPath)'));
assert.ok(cockpit.includes('chartPoints.filter(item=>isAvailableProbability(item.point.probability))'));
assert.ok(cockpit.includes('isAvailablePrecipitation(item.point.precipitation)?<rect className="rain-bar"'));
assert.ok(cockpit.includes('shortTermKnownProbabilityLabel(item.probability)'));
assert.ok(!cockpit.includes('probabilityDisplayValue=clamp(Number(point.probability)||0,0,100)'));
assert.equal(completePrecipitationIntervalCoverage([{start:0,end:900000},{start:900000,end:1800000}]),true);
assert.equal(completePrecipitationIntervalCoverage([{start:0,end:900000},{start:1200000,end:1800000}]),false);
assert.equal(completePrecipitationIntervalCoverage([{start:0,end:1200000},{start:900000,end:1800000}]),false);
assert.equal(completePrecipitationIntervalCoverage([{start:0,end:NaN}]),false);
assert.equal(completePrecipitationIntervalCoverage([]),false);
assert.ok(cockpit.includes('completeCoverage?sumCompletePrecipitation'));
assert.ok(cockpit.includes('completeCoverage?maxCompleteProbability'));
assert.ok(cockpit.includes('rainItems.map(item=>item.amount).filter(Number.isFinite)'));
assert.ok(cockpit.includes('Niederschlagsmenge nicht verfügbar`}</title></line>'));
assert.ok(ensemble.includes("?'unknown' as const:'none' as const"),'fehlende Ensemble-Niederschlagsdaten müssen visuell erkennbar bleiben');
assert.ok(ensemble.includes('type===\'unknown\'?<g aria-hidden="true">'),'NoData-Symbol muss einen neutralen kontrastreichen Zustand besitzen');
assert.ok(ensemble.includes("precipVisualType:'none'|'unknown'"),'14d TrendRow muss NoData explizit typisieren');
console.log('MID .386: Niederschlag/PoP NoData, Trace, Raten und 24h-/Ensemble-Consumer geprüft');

// #1045: a missing PoP must survive mapping, both finalizers and the end-stamp shift.
const bundle=await build({stdin:{resolveDir:process.cwd(),contents:`
 export {mapMinutely15} from './src/weather';
 export {applyForecastFusionHours,applyHyperlocalForecastHours,finalizeForecastHours,finalizeForecastMinute15} from './src/forecastFusion';
 export {precipitationPresentationMinutes15,precipitationPresentationProvenance} from './src/precipitationIntervals';
 export {classifyPrecipitationCharacter} from './src/precipitation';
`},write:false,bundle:true,platform:'node',format:'esm'});
const api=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
const time=['2026-03-29T00:45','2026-03-29T01:00'],epoch=Date.parse(time[1]+'Z');
for(const pop of [null,undefined,0,80]){
 const data={latitude:50,longitude:7,timezone:'Europe/Berlin',utc_offset_seconds:0,hourly:{time:[]},
  minutely_15:{time,precipitation:[null,.8],rain:[null,.8],showers:[null,0],snowfall:[null,0],weather_code:[3,61],precipitation_probability:[80,pop]}};
 const rows=api.mapMinutely15(data),result=api.finalizeForecastMinute15(rows,[],[],{now:epoch-900000});
 const slot=api.precipitationPresentationMinutes15(result)[0];
 assert.equal(rows[0].precipitationAvailable,false);
 assert.equal(slot.probabilityAvailable,pop!=null);
 assert.equal(slot.precipitation,pop===0?0:.8);
 const [hour]=api.finalizeForecastHours([{...rows[1],precipitation:.8,rain:.8,code:61,cloud:100}],[],{applyOperationalRadar:false}).hours;
 assert.equal(hour.precipitation,pop===0?0:.8);
}
for(const rain of [undefined,null,NaN,-1,0]){
 assert.equal(api.classifyPrecipitationCharacter({rain,showers:.2,code:61}).directPartition,rain===0);
}
const missing={epoch,time:time[1],timezone:'UTC',precipitation:0,precipitationAvailable:false,probability:0,probabilityAvailable:false,rain:0,showers:0,snowfall:0,code:3};
{
const start={...missing,epoch:epoch-900000,time:time[0],temperature:7};
const absent={...missing,precipitationComponentsAvailable:{rain:false,showers:false,snowfall:false}};
const source='DWD ICON-D2-RUC';
for(const [offset,seconds,amount,expected] of [[0,900,.6,.6],[0,300,.6,.6],[0,300,0,0],[0,900,0,0],[60000,900,.6,null],[0,undefined,.6,null],[0,300,undefined,null],[0,900,null,null]]){
 const rapid={epoch:epoch+offset,time:time[1],source,precipitation:amount,nativePrecipitationSeconds:seconds};
 const result=api.finalizeForecastMinute15([start,absent],[],[],{now:start.epoch,rucRapidMinutes15:[rapid]});
 const [slot,last]=api.precipitationPresentationMinutes15(result),trace=api.precipitationPresentationProvenance(slot);
 for(const sample of [result[1],slot]){
  assert.equal(sample.precipitationAvailable,expected!==null);
  assert.equal(sample.precipitation,expected??0);
  assert.equal(sample.probabilityAvailable,false);
  assert.deepEqual(sample.precipitationComponentsAvailable,absent.precipitationComponentsAvailable);
 }
 assert.equal(slot.temperature,7);
 assert.equal(trace.sourceLabel,expected===null?null:source);
 assert.equal(trace.amountMm,expected);
 assert.equal(trace.sourceEndEpoch,epoch);
 assert.equal(trace.startEpoch,start.epoch);
 assert.equal(trace.endEpoch-trace.startEpoch,900000);
 assert.equal(api.precipitationPresentationProvenance(last).sourceLabel,null);
 assert.equal(last.rucQuarterSourceLabel,undefined);
}
const rapid={epoch,time:time[1],source,precipitation:.6,nativePrecipitationSeconds:900};
for(const options of [{now:epoch-21600001},{now:start.epoch,rucRapidMinutes15:[{...rapid,source:'unknown'}]}]){
 const [sample]=api.finalizeForecastMinute15([absent],[],[],{rucRapidMinutes15:[rapid],...options});
 assert.equal(sample.precipitationAvailable,false);
}
// The end stamp alone cannot turn a 15-minute total into a 10- or 20-minute amount.
for(const gap of [10,20]){
 const pair=[{...start,epoch:epoch-gap*60000},absent];
 const [slot]=api.precipitationPresentationMinutes15(api.finalizeForecastMinute15(pair,[],[],{now:start.epoch,rucRapidMinutes15:[rapid]}));
 assert.equal(api.precipitationPresentationProvenance(slot).amountMm,null);
}
const radar={source:'dwd',provider:'DWD',coverage:true,quality:'high',observedAt:new Date(start.epoch).toISOString(),
 nowcastSeries:[1,2,3].map(i=>({time:new Date(start.epoch+i*300000).toISOString(),rate:8,hitClass:'site',future:true}))};
const localAnchor={active:true,precipitation:2,precipitationMinutes:15,observed:{precipitation:true}};
for(const correction of [{radar},{localAnchor}]){
 const run=rapidRows=>api.finalizeForecastMinute15([start,absent],[],[],{now:start.epoch,...correction,rucRapidMinutes15:rapidRows});
 const trace=rows=>api.precipitationPresentationProvenance(api.precipitationPresentationMinutes15(rows)[0]);
 assert.equal(trace(run([])).amountMm,null);
 const mixed=trace(run([rapid]));
 assert.ok(mixed.amountMm>.6);
 assert.ok(mixed.sourceLabel.includes(source)&&mixed.sourceLabel.includes(correction.radar?'Radar':'Station'));
}
}
const partial={latitude:50,longitude:7,timezone:'UTC',utc_offset_seconds:0,hourly:{time:[]},
 minutely_15:{time,precipitation:[0,.8],rain:[0,null],showers:[0,.2],snowfall:[0,0],weather_code:[3,61],precipitation_probability:[0,80]}};
const mapped=api.mapMinutely15(partial);
const final=api.finalizeForecastMinute15(mapped,[],[],{now:epoch-900000});
const visible=api.precipitationPresentationMinutes15(final)[0];
for(const sample of [mapped[1],final[1],visible]){
 // The display rescales 0.8 mm/15 min to 3.2 mm/h, still stratiform.
 assert.equal(sample.code,sample===visible?63:61);
 assert.equal(sample.showers,.2);
 assert.equal(api.classifyPrecipitationCharacter(sample).directPartition,false);
}

// A station wind correction and a probability-only radar transition cannot
// discard a valid accumulation just because its probability is unknown.
{
 const clock=Date.now;
 try{
  Date.now=()=>epoch;
  const wet={...missing,precipitation:.8,precipitationAvailable:true,rain:.8,code:61,wind:6,gust:15,
   cloud:100,lowCloud:80,temperature:9,apparent:8,humidity:85,pressure:1010,dewPoint:6,direction:150};
  // The receiving client must not import a shifted hourly accumulation either.
  for(const minutes of [-30,0,30]){
   const donor={...wet,epoch:epoch+minutes*60000,sourceId:'gem_global',sourceRole:'repair',
    precipitation:0,rain:0,probabilityAvailable:true,probability:5,code:3,sunshineDuration:0};
   const [row]=api.applyForecastFusionHours([wet],[],[],{active:true,weatherHours:[donor]});
   assert.equal(row.precipitation,minutes===0?0:.8);
   assert.equal(row.probabilityAvailable,minutes===0);
  }
  const station={active:true,wind:9,observed:{wind:true}};
  const radar={source:'dwd',provider:'DWD',coverage:true,quality:'high',radarProbability:0,
   currentRate:0,peakRate:0,observedAt:new Date(epoch).toISOString(),
   nowcastSeries:Array.from({length:36},(_,i)=>({time:new Date(epoch+(i+1)*300000).toISOString(),rate:0,hitClass:'dry',future:true}))};
  for(const [known,pop,expected] of [[false,0,.8],[false,NaN,.8],[true,0,0],[true,80,.8]]){
   const hour={...wet,probabilityAvailable:known,probability:pop};
   const [local]=api.applyHyperlocalForecastHours([hour],station,epoch);
   assert.equal(local.wind,9);
   assert.equal(local.precipitation,expected,'wind-only station correction');
   assert.equal(local.probabilityAvailable,known);
   const target={...hour,epoch:epoch+150*60000};
   const [transition]=api.finalizeForecastHours([target],[],{radar}).hours;
   assert.equal(transition.precipitation,expected,'radar beyond direct amount horizon');
   assert.equal(transition.probabilityAvailable,known);
   if(known&&pop===80)assert.ok(transition.probability<80);
   if(!known){
    const short={...hour,epoch:epoch+3600000,precipitation:.5,rain:.5};
    const [direct]=api.finalizeForecastHours([short],[],{radar}).hours;
    assert.ok(direct.precipitation>0&&direct.precipitation<.5,'direct dry radar still dampens the amount');
    assert.equal(direct.probabilityAvailable,false);
   }
  }
 }finally{Date.now=clock}
}
