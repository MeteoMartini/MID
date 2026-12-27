// Offline study only. No imports from the forecast consumer, no live requests,
// no activation authority. Source plans must be bound to independently checked
// original adapter/domain/run evidence before using real observations.
import {stableModelIdentity,modelPredictionIsLearnable} from '../../src/modelFamilyContract.ts';
const HOUR=3600000;
const utc=value=>{
 if(typeof value!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(value))return NaN;
 const epoch=Date.parse(value);
 return Number.isFinite(epoch)&&new Date(epoch).toISOString()===value.replace(/(\d\d:\d\d:\d\d)Z$/,'$1.000Z')?epoch:NaN;
};
const num=value=>typeof value==='number'&&Number.isFinite(value);
const samePoint=(a,b)=>a&&b&&['latitude','longitude','elevation'].every(key=>num(a[key])&&a[key]===b[key]);
const eligiblePoint=p=>p&&num(p.latitude)&&Math.abs(p.latitude)<=90&&num(p.longitude)&&Math.abs(p.longitude)<=180&&num(p.elevation);
const artifact=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
const mean=values=>values.reduce((sum,value)=>sum+value,0)/values.length;

function independentRows(plans,rows,point,issuedAt,validAt){
 const issue=utc(issuedAt),valid=utc(validAt);
 if(!eligiblePoint(point)||!num(issue)||!num(valid)||valid<issue)return [];
 const planById=new Map();
 for(const plan of plans){
  if(!plan?.id||planById.has(plan.id))throw Error('Missing/duplicate model plan');
  planById.set(plan.id,plan);
 }
 return rows.flatMap(row=>{
  const plan=planById.get(row?.sourceId);
  if(!plan||plan.retired===true||plan.consensusRole!=='independent'||!modelPredictionIsLearnable(plan)||
   !plan.family||!plan.independenceGroup||!artifact(plan.adapterEvidenceSha256)||!artifact(row.artifactSha256)||
   !num(plan.horizonHours)||plan.horizonHours<=0||!num(plan.maxRunAgeHours)||plan.maxRunAgeHours<=0||
   !num(plan.resolutionKm)||plan.resolutionKm<=0||row.validAt!==validAt||!samePoint(row.point,point))return [];
  const run=utc(row.runAt),available=utc(row.availableAt);
  if(!num(run)||!num(available)||run>available||available>issue||(issue-run)/HOUR>plan.maxRunAgeHours||
    (valid-run)/HOUR>plan.horizonHours)return [];
  const identity=stableModelIdentity(plan);
  if(!identity.independenceGroup||identity.independenceGroup==='unknown')return [];
  return [{row,plan,run,group:identity.independenceGroup}];
 });
}
function familyVotes(rows,check){
 // One actual forecast per independence group, not one vote per ensemble
 // member/model alias. Resolution priority is an explicit study baseline,
 // NOT a skill-derived operational weight.
 const groups=new Map();
 for(const candidate of rows.filter(vote=>check(vote.row))){
  const entries=groups.get(candidate.group)||[];
  entries.push(candidate);groups.set(candidate.group,entries);
 }
 return [...groups.values()].flatMap(entries=>{
  entries.sort((a,b)=>a.plan.resolutionKm-b.plan.resolutionKm||b.run-a.run||a.plan.id.localeCompare(b.plan.id));
  const first=entries[0];
  // Ambiguous duplicates are not silently resolved using request order.
  if(entries.filter(e=>e.plan.id===first.plan.id&&e.run===first.run).length!==1)return [];
  return [first];
 }).sort((a,b)=>a.group.localeCompare(b.group));
}
const trace=votes=>votes.map(({row,plan,group})=>({sourceId:plan.id,independenceGroup:group,weight:1/votes.length,runAt:row.runAt,availableAt:row.availableAt,artifactSha256:row.artifactSha256}));
const thermal=row=>row.units?.temperature==='°C'&&row.units?.dewPoint==='°C'&&num(row.temperatureC)&&num(row.dewPointC)&&row.dewPointC<=row.temperatureC;
const wind=row=>row.units?.windSpeed==='kn'&&row.units?.gust==='kn'&&row.units?.direction==='°'&&num(row.windKt)&&row.windKt>=0&&num(row.gustKt)&&row.gustKt>=row.windKt&&num(row.directionDeg)&&row.directionDeg>=0&&row.directionDeg<=360;

/** An explicitly non-operational equal-family baseline at one requested
 * height and verification time. Inputs must identify actual original runs.
 * Best Match is never a vote; fewer than two groups yields no consensus.
 * No inferred lapse rate, precip/snow correction or artificial data fill. */
export function mountainHeightConsensusStudy({plans,rows,point,issuedAt,validAt}){
 const candidates=independentRows(plans,rows,point,issuedAt,validAt),t=familyVotes(candidates,thermal),w=familyVotes(candidates,wind);
 let thermodynamic=null,windConsensus=null;
 if(t.length>=2){
  const temperatureC=mean(t.map(v=>v.row.temperatureC)),dewPointC=mean(t.map(v=>v.row.dewPointC));
  // Magnus over liquid water is an approximate diagnostic only, limited to
  // a conservative study range; wet bulb needs independently valid pressure.
  const es=x=>Math.exp(17.62*x/(243.12+x));
  const relativeHumidityPct=t.every(v=>v.row.temperatureC<=50&&v.row.dewPointC>=-45)?100*es(dewPointC)/es(temperatureC):null;
  thermodynamic={temperatureC,dewPointC,relativeHumidityPct,temperatureRangeC:[Math.min(...t.map(v=>v.row.temperatureC)),Math.max(...t.map(v=>v.row.temperatureC))],votes:trace(t)};
 }
 if(w.length>=2){
  const windKt=mean(w.map(v=>v.row.windKt)),gustKt=mean(w.map(v=>v.row.gustKt)),gustUpperKt=Math.max(...w.map(v=>v.row.gustKt));
  const rad=Math.PI/180,x=mean(w.map(v=>v.row.windKt*Math.cos(v.row.directionDeg*rad))),y=mean(w.map(v=>v.row.windKt*Math.sin(v.row.directionDeg*rad)));
  const directionalAgreement=windKt>0?Math.hypot(x,y)/windKt:0;
  // Do not assign arbitrary direction to calm or strongly opposed winds.
  const directionDeg=directionalAgreement>=.25?(Math.atan2(y,x)/rad+360)%360:null;
  windConsensus={windKt,gustKt,gustUpperKt,directionDeg,directionalAgreement,votes:trace(w)};
 }
 return {method:'experimental_equal_independence_group',point,issuedAt,validAt,thermodynamic,wind:windConsensus};
}

// Verification-only input: paired nominal day-1 archive, not exact historical
// issue-time runs. Strict completeness prevents a favourable subset from
// silently becoming the benchmark.
const benchmarkSites=[39,66,213],benchmarkStart=Date.parse('2026-12-12T00:00:00Z');
const benchmarkHours=336;
export function parseAlpineDay1Pairs(csv){
 const rows=[],seen=new Set();
 for(const line of csv.trimEnd().split('\n')){
  const c=line.split(','),[site,time,parameter,qc,...values]=c;
  const station=Number(site),epoch=utc(time?.replace(/Z$/,':00Z'));
  if(c.length!==10||!benchmarkSites.map(String).includes(site)||!['tl','ffx'].includes(parameter)||qc!=='10'||
    !num(epoch)||epoch<benchmarkStart||epoch>=benchmarkStart+benchmarkHours*HOUR||(epoch-benchmarkStart)%HOUR!==0||
    values.some(v=>! /^-?\d+\.\d$/.test(v)||!num(Number(v)))||
    (parameter==='ffx'&&values.some(v=>Number(v)<0)))throw Error('Invalid alpine day-1 pair');
  const key=[site,time,parameter].join('/');
  if(seen.has(key))throw Error('Duplicate alpine day-1 pair');
  seen.add(key);
  rows.push({station,epoch,parameter,observed:Number(values[0]),models:values.slice(1).map(Number)});
 }
 if(rows.length!==benchmarkSites.length*benchmarkHours*2)throw Error('Incomplete alpine day-1 benchmark');
 return rows;
}
const studyCandidates={
 bestMatch:values=>values[0],d2:values=>values[1],ch2:values=>values[2],icon2i:values=>values[3],claef:values=>values[4],
 mean2:values=>mean(values.slice(1,3)),mean3:values=>mean(values.slice(1,4)),mean4:values=>mean(values.slice(1)),
 upper4:values=>Math.max(...values.slice(1))
};
function scorePairs(rows,predict){
 if(!rows.length)return {n:0,mae:null,bias:null,rmse:null};
 const errors=rows.map(row=>predict(row.models)-row.observed);
 return {n:rows.length,mae:mean(errors.map(Math.abs)),bias:mean(errors),rmse:Math.sqrt(mean(errors.map(e=>e*e)))};
}
function thresholdScores(rows,predict,threshold){
 let hit=0,miss=0,falseAlarm=0;
 for(const row of rows){
  const observed=row.observed>=threshold,forecast=predict(row.models)>=threshold;
  if(observed){if(forecast)hit++;else miss++}else if(forecast)falseAlarm++;
 }
 return {threshold,hit,miss,falseAlarm,...scorePairs(rows.filter(r=>r.observed>=threshold),predict)};
}
/** Recalculate the fixed prospective screening comparison without fitting
 * any weights. Passing this screen would NOT qualify a production model:
 * exact issue-time runs, region/lead/season coverage and uncertainty are
 * independent compulsory evidence. upper4 is an exploratory wind scenario,
 * never a central forecast or a calibrated probabilistic product. */
export function evaluateAlpineDay1Pairs(csv){
 const rows=parseAlpineDay1Pairs(csv),result={};
 for(const parameter of ['tl','ffx']){
  const paired=rows.filter(row=>row.parameter===parameter);
  result[parameter]=Object.fromEntries(Object.entries(studyCandidates)
   .filter(([id])=>parameter==='ffx'||id!=='upper4')
   .map(([id,predict])=>[id,{...scorePairs(paired,predict),
    stations:Object.fromEntries(benchmarkSites.map(site=>[site,scorePairs(paired.filter(row=>row.station===site),predict)])),
    weeks:[0,1].map(week=>scorePairs(paired.filter(r=>Math.floor((r.epoch-benchmarkStart)/(168*HOUR))===week),predict)),
    ...(parameter==='ffx'?{extremes:[15,20].map(t=>thresholdScores(paired,predict,t))}:{})
   }]));
 }
 const screen=Object.fromEntries(['mean2','mean3','mean4'].map(id=>{
  const reasons=[];
  for(const parameter of ['tl','ffx']){
   const base=result[parameter].bestMatch,candidate=result[parameter][id];
   if(candidate.mae>base.mae)reasons.push(parameter+':aggregate-mae');
   for(const station of benchmarkSites)if(candidate.stations[station].mae>base.stations[station].mae)reasons.push(parameter+':station-'+station+'-mae');
   if(parameter==='ffx')for(let i=0;i<base.extremes.length;i++){
    if(!base.extremes[i].n)reasons.push('ffx:no-extreme-samples-'+base.extremes[i].threshold);
    if(candidate.extremes[i].miss>base.extremes[i].miss)reasons.push('ffx:miss-'+base.extremes[i].threshold);
    if(candidate.extremes[i].mae>base.extremes[i].mae)reasons.push('ffx:extreme-mae-'+base.extremes[i].threshold);
   }
  }
  return [id,{passesScreen:reasons.length===0,reasons}];
 }));
 return {kind:'nominal-day1-retrospective',operationallyQualified:false,
  bestMatchEqualsD2:rows.every(r=>r.models[0]===r.models[1]),metrics:result,screen};
}

// Public Forecast API multi-model responses are stitched and give a single
// response-grid coordinate, not per-model raster/run metadata. Explicitly
// separate this exploratory adapter from independentRows (exact-run path).
const scenarioModels=['icon_d2','meteoswiss_icon_ch2','italia_meteo_arpae_icon_2i'];
const scenarioUnits={temperature_2m:'°C',dew_point_2m:'°C',relative_humidity_2m:'%',wet_bulb_temperature_2m:'°C',wind_speed_10m:'kn',wind_gusts_10m:'kn',wind_direction_10m:'°'};
export function mountainStitchedModelScenarios({payload,points}){
 if(!Array.isArray(payload)||!Array.isArray(points)||!points.length||payload.length!==points.length||
    points.some(p=>!eligiblePoint(p))||new Set(points.map(p=>[p.latitude,p.longitude,p.elevation].join('/'))).size!==points.length)throw Error('Invalid mountain scenario points');
 return payload.map((row,i)=>{
  const point=points[i],axis=row?.hourly?.time;
  if(!eligiblePoint(row)||row.elevation!==point.elevation||Math.abs(row.latitude-point.latitude)>.04||
     Math.abs(row.longitude-point.longitude)>.04||row.utc_offset_seconds!==0||row.hourly_units?.time!=='iso8601'||!Array.isArray(axis)||!axis.length)throw Error('Invalid mountain scenario response identity');
  const epochs=axis.map(t=>utc(typeof t==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(t)?t+':00Z':null));
  if(epochs.some((t,j)=>!num(t)||t%HOUR!==0||(j>0&&t!==epochs[j-1]+HOUR)))throw Error('Invalid mountain scenario UTC axis');
  const series=id=>Object.fromEntries(Object.entries(scenarioUnits).map(([field,unit])=>{
   const key=field+'_'+id,values=row.hourly[key];
   return [field,row.hourly_units[key]===unit&&Array.isArray(values)&&values.length===axis.length?values:null];
  }));
  const byModel=scenarioModels.map(id=>({id,fields:series(id)}));
  return {point,responseGrid:{latitude:row.latitude,longitude:row.longitude},kind:'unbound-stitched-model-scenarios',operationallyQualified:false,
   hours:axis.map((t,j)=>{
    const thermal=[],wind=[];
    for(const {id,fields} of byModel){
     const at=key=>fields[key]?.[j],temperatureC=at('temperature_2m'),dewPointC=at('dew_point_2m'),humidity=at('relative_humidity_2m'),wetBulb=at('wet_bulb_temperature_2m'),
      windKt=at('wind_speed_10m'),gustKt=at('wind_gusts_10m'),direction=at('wind_direction_10m');
     if([temperatureC,dewPointC,humidity,wetBulb].every(num)&&humidity>=0&&humidity<=100&&dewPointC<=wetBulb&&wetBulb<=temperatureC)thermal.push({id,temperatureC});
     if([windKt,gustKt,direction].every(num)&&windKt>=0&&gustKt>=windKt&&direction>=0&&direction<=360)wind.push({id,gustKt});
    }
    return {validAt:t+':00Z',
     thermal:thermal.length>=2?{rangeC:[Math.min(...thermal.map(v=>v.temperatureC)),Math.max(...thermal.map(v=>v.temperatureC))],sources:thermal.map(v=>v.id)}:null,
     wind:wind.length>=2?{gustUpperKt:Math.max(...wind.map(v=>v.gustKt)),sources:wind.map(v=>v.id)}:null};
   })};
 });
}
