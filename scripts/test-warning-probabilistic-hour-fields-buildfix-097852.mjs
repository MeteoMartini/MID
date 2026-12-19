import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=path=>readFile(new URL(`../${path}`,import.meta.url),'utf8');
const [fragment,aggregate,baselineRaw,pkgRaw]=await Promise.all([
  read('src/weather-src/30-ensemble-climate-hazards.tsfrag'),
  read('src/weather.ts'),
  read('MID_BASELINE.json'),
  read('package.json')
]);

for(const [label,source] of [['fragment',fragment],['aggregate',aggregate]]){
  assert.ok(source.includes("warningFiniteNumber(hour.precipitation,true)"),`${label}: probabilistische Warnlogik muss das Hour-Feld precipitation nutzen.`);
  assert.ok(source.includes("warningFiniteNumber(hour.temperature)"),`${label}: probabilistische Warnlogik muss das Hour-Feld temperature nutzen.`);
  assert.ok(source.includes("key:'precipitation'|'snowfall'"),`${label}: Summen-Helper muss nur gültige Hour-Felder typisieren.`);
  assert.ok(source.includes("sumForward('precipitation',"),`${label}: Regen-Summen müssen precipitation statt eines nicht existierenden precip-Felds nutzen.`);
  assert.doesNotMatch(source,/hour\.precip(?!itation)/,`${label}: veraltetes Hour-Feld precip darf nicht vorkommen.`);
  assert.doesNotMatch(source,/hour\.temp(?!erature)/,`${label}: veraltetes Hour-Feld temp darf nicht vorkommen.`);
 // Exercise the actual production functions in both mirrors; remove only known TS annotations.
 const one=name=>{
   const rows=source.split('\n').filter(row=>row.startsWith('function '+name+'('));
   assert.equal(rows.length,1,'expected exactly one '+name);
   return rows[0];
 };
 const from=source.indexOf('function hazardSupportScore('),to=source.indexOf('\nfunction hazardProbabilisticWindow(',from);
 assert.ok(from>=0&&to>from);
 const code=['warningFiniteNumber','warningEnsembleValue','warningEnsembleHourForEpoch','warningEnsembleWindowSum','hazardThresholdKmh','hazardWindUpperKmh'].map(one).concat(source.slice(from,to)).join('\n')
   .replace('ensemble?:WarningEnsembleSupport|null','ensemble:WarningEnsembleSupport|null')
   .replace(/:WarningEnsembleSupport\|undefined\|null|:WarningEnsembleSupportHour\|null|:WarningEnsembleSupport\|null|:DwdWarningSignal|:Hour\[\]|:Weather|:unknown|:string|:number|:boolean/g,'')
   .replace(/:'precipitationP75'\|'precipitationP90'\|'precipitationNeighborhoodP75'\|'precipitationNeighborhoodP90'|:'precipitation'\|'snowfall'/g,'');
 const {warningFiniteNumber:num,warningEnsembleValue:readValue,warningEnsembleWindowSum:sum,hazardWindUpperKmh:upper,hazardSupportScore:score}=new Function(code+'\nreturn {warningFiniteNumber,warningEnsembleValue,warningEnsembleWindowSum,hazardWindUpperKmh,hazardSupportScore};')();
 const epoch=Date.UTC(2026,11,3,12),hour=3600000;
 const wind={kind:'wind',value:90,thresholdValue:65,validFrom:new Date(epoch).toISOString(),validTo:new Date(epoch+hour).toISOString()};
 const missing=[null,undefined,false,true,'','0','12',NaN,Infinity,-Infinity,[],{}];
 for(const value of missing){
   assert.ok(Number.isNaN(num(value)));
   assert.ok(Number.isNaN(readValue({hourly:{wind_gusts_10m:[value]}},'wind_gusts_10m','',0)));
   assert.equal(upper(wind,{hours:[{epoch,gustP90:value,gustNeighborhoodP90:value}]},false),95);
   assert.equal(score({kind:'fog',thresholdValue:200},[{epoch,visibility:value}],0,false),0);
   assert.equal(score({kind:'frost',thresholdValue:-1,value:-2},[{epoch,temperature:value}],0,false),0);
   assert.ok(Number.isNaN(sum({hours:[{epoch,precipitationP75:value}]},epoch,1,'precipitationP75')));
 }
 assert.equal(num(0,true),0);
 assert.ok(Number.isNaN(num(-1,true)));
 assert.equal(readValue({hourly:{temperature_2m:[-7]}},'temperature_2m','',0),-7);
 assert.ok(Number.isNaN(readValue({hourly:{precipitation:[-1]}},'precipitation','',0)));
 assert.equal(upper(wind,{hours:[{epoch,gustP90:50,gustNeighborhoodP90:null}]},false),50*1.852);
 assert.equal(upper(wind,JSON.parse(JSON.stringify({hours:[{epoch,gustP90:NaN,gustNeighborhoodP90:NaN}]})),false),95);
 assert.equal(score({kind:'fog',thresholdValue:200},[{epoch,visibility:0}],0,false),1);
 assert.ok(score({kind:'frost',thresholdValue:-1,value:-2},[{epoch,temperature:-5}],0,false)>0);
 const eps={hours:[{epoch,precipitationP75:0},{epoch:epoch+hour,precipitationP75:2}]};
 assert.equal(sum(eps,epoch,2,'precipitationP75'),2);
 for(const rows of [[eps.hours[0]],[eps.hours[0],{epoch:epoch+hour,precipitationP75:null}],[eps.hours[0],{epoch:epoch+hour+60000,precipitationP75:2}],[...eps.hours,eps.hours[1]]])assert.ok(Number.isNaN(sum({hours:rows},epoch,2,'precipitationP75')));
 assert.ok(Number.isNaN(sum(eps,epoch,0,'precipitationP75')));
 assert.ok(Number.isNaN(sum(eps,epoch,2.5,'precipitationP75')));
 const rain={kind:'heavyRain',value:4,thresholdValue:2,windowHours:2};
 assert.ok(score(rain,[{epoch,precipitation:2},{epoch:epoch+hour,precipitation:2}],0,false)>0);
 assert.equal(score(rain,[{epoch,precipitation:4},{epoch:epoch+hour,precipitation:null}],0,false),0);
 assert.equal(score(rain,[{epoch,precipitation:4},{epoch:epoch+hour+60000,precipitation:0}],0,false),0);
 assert.equal(score({kind:'snow',value:2,thresholdValue:1,windowHours:2},[{epoch,snowfall:0}],0,false,{hours:[{epoch,temperatureP25:null,precipitationP75:4,temperatureNeighborhoodLowP10:null,precipitationNeighborhoodP90:4}]}),0);

}
const baseline=JSON.parse(baselineRaw),pkg=JSON.parse(pkgRaw),test='scripts/test-warning-probabilistic-hour-fields-buildfix-097852.mjs';
assert.equal(pkg.version,baseline.releaseVersion,'Package-/Baseline-Version müssen synchron sein.');
for(const key of ['requiredRegressionTests','regressionTests','requiredFiles'])assert.ok(baseline[key].includes(test),`${test} fehlt in ${key}.`);
console.log(`MID v${pkg.version}: TS7-Buildfix für probabilistische Warn-Hour-Felder geprüft.`);
