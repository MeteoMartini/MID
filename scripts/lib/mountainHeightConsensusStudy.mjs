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

// Fixed anchored variant, declared before viewing the spatial/temporal holdout.
// Neither a selected weight nor a passing screen qualifies an operational model.
const anchoredPredictors={tl:v=>.8*v[1]+.2*v[3],ffx:v=>Math.max(v[1],.6*v[1]+.4*v[3])};
function scoreAnchored(rows,sites){
 const result={};
 for(const parameter of ['tl','ffx']){
  const predict=anchoredPredictors[parameter],paired=rows.filter(r=>r.parameter===parameter),base=studyCandidates.bestMatch,errors=[];
  const measure=rs=>({baseline:scorePairs(rs,base),candidate:scorePairs(rs,predict)});
  const aggregate=measure(paired),stations=Object.fromEntries(sites.map(site=>[site,measure(paired.filter(r=>r.station===site))]));
  if(aggregate.candidate.mae>aggregate.baseline.mae)errors.push('aggregate-mae');
  for(const [site,values] of Object.entries(stations))if(values.candidate.mae>values.baseline.mae)errors.push('station-'+site+'-mae');
  const extremes=parameter==='ffx'?{baseline:thresholdScores(paired,base,20),candidate:thresholdScores(paired,predict,20)}:null;
  if(extremes){
   if(!extremes.baseline.n)errors.push('no-extreme-samples');
   if(extremes.candidate.miss>extremes.baseline.miss)errors.push('miss-20');
   if(extremes.candidate.falseAlarm>extremes.baseline.falseAlarm)errors.push('false-alarm-20');
  }
  result[parameter]={aggregate,stations,extremes,passesScreen:errors.length===0,reasons:errors};
 }
 return {operationallyQualified:false,bestMatchEqualsD2:rows.every(r=>r.models[0]===r.models[1]),metrics:result};
}
export function evaluateAlpineAnchoredPrior(csv){return scoreAnchored(parseAlpineDay1Pairs(csv),benchmarkSites)}
const holdoutSites=[
 {station:17901,latitude:46.82555,longitude:12.80639,elevation:661},
 {station:14812,latitude:47.20889,longitude:11.46222,elevation:2251},
 {station:17320,latitude:46.91278,longitude:10.86167,elevation:3437}
],holdoutStart=Date.parse('2026-12-01T00:00:00Z'),holdoutHours=216;
function alpinePairs({observations,forecasts},rowModels,allowMissing=false){
 const rows=[];
 if(!Array.isArray(forecasts)||forecasts.length!==holdoutSites.length||observations?.features?.length!==holdoutSites.length||
 !Array.isArray(observations.timestamps)||observations.timestamps.length!==holdoutHours||
 !observations.timestamps.every((time,j)=>typeof time==='string'&&Date.parse(time)===holdoutStart+j*HOUR))throw Error('Invalid alpine holdout observation axis');
 for(const [i,site] of holdoutSites.entries()){
  const f=forecasts[i],matches=observations.features.filter(o=>o.properties?.station===site.station),o=matches[0];
  if(matches.length!==1||o.geometry?.coordinates?.[0]!==site.latitude||o.geometry?.coordinates?.[1]!==site.longitude||
   !eligiblePoint(f)||f.elevation!==site.elevation||Math.abs(f.latitude-site.latitude)>.04||Math.abs(f.longitude-site.longitude)>.04||
   f.utc_offset_seconds!==0||f.hourly_units?.time!=='iso8601'||f.hourly?.time?.length!==holdoutHours||
   !f.hourly.time.every((t,j)=>typeof t==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(t)&&Date.parse(t+'Z')===holdoutStart+j*HOUR))throw Error('Invalid alpine holdout site/axis');
  const inputs=o.properties.parameters;
  for(const [parameter,prefix,unit] of [['tl','temperature_2m_previous_day1_','°C'],['ffx','wind_gusts_10m_previous_day1_','m/s']]){
   const measured=inputs[parameter],flags=inputs[parameter+'_flag'],arrays=rowModels.map(id=>f.hourly[prefix+id]);
   if(measured?.unit!==unit||flags?.unit!=='code'||!Array.isArray(measured.data)||measured.data.length!==holdoutHours||
    !Array.isArray(flags.data)||flags.data.length!==holdoutHours||!rowModels.every((id,j)=>f.hourly_units[prefix+id]===unit&&Array.isArray(arrays[j])&&arrays[j].length===holdoutHours))throw Error('Invalid alpine holdout units/shape');
   for(let j=0;j<holdoutHours;j++){
    const observed=measured.data[j],models=arrays.map(a=>a[j]);
    // Fail closed on completeness for this fixed benchmark; never select a favorable subset.
    if(flags.data[j]!==10||!num(observed)||!num(models[0])||models.some(v=>!num(v)&&!(allowMissing&&v===null))||
       (parameter==='ffx'&&[observed,...models].some(v=>num(v)&&v<0)))throw Error('Invalid or incomplete alpine holdout pair');
    rows.push({station:site.station,epoch:holdoutStart+j*HOUR,parameter,observed,models});
   }
  }
 }
 return rows;
}
export function evaluateAlpineAnchoredHoldout(input){
 const rows=alpinePairs(input,['best_match','icon_d2','meteoswiss_icon_ch2','italia_meteo_arpae_icon_2i']);
 const pairedCsv=rows.map(r=>[r.station,r.parameter,(r.epoch-holdoutStart)/HOUR,r.observed,...r.models].join(',')).join('\n')+'\n';
 return {...scoreAnchored(rows,holdoutSites.map(s=>s.station)),pairedCsv};
}

// Public Forecast API multi-model responses are stitched and give a single
// response-grid coordinate, not per-model raster/run metadata. Explicitly
// separate this exploratory adapter from independentRows (exact-run path).
const regionalModels=['geosphere_claef_austria','chmi_aladin_central_europe_2km','meteoswiss_icon_ch1','meteofrance_arome_france_hd'];
const scenarioModels=['icon_d2','chmi_aladin_cz_1km',...regionalModels,'meteoswiss_icon_ch2','italia_meteo_arpae_icon_2i'];
// Prefer the finer sibling only where the complete bundle is present.
// Reject out-of-grid points even if a response carries an unexpected suffix.
// Tangent spherical Lambert grid, Open-Meteo ChmiDomain.aladin_central_europe_2km.
function aladinProjection(lat,lon){
 const rad=Math.PI/180,phi=46.244*rad,n=Math.sin(phi),theta=n*(lon-17)*rad;
 const rho=6371229*Math.cos(phi)/n*(Math.tan(Math.PI/4+phi/2)/Math.tan(Math.PI/4+lat*rad/2))**n;
 return [rho*Math.sin(theta),-rho*Math.cos(theta)];
}
const [originX,originY]=aladinProjection(38.599,1.334);
function regionalPoint(id,p){
 const {latitude:lat,longitude:lon}=p;
 if(id==='geosphere_claef_austria')return lat>=claefGrid.south&&lat<=claefGrid.north&&lon>=claefGrid.west&&lon<=claefGrid.east;
 if(id==='chmi_aladin_central_europe_2km'){
  const [x,y]=aladinProjection(lat,lon);
  return x>=originX&&x<=originX+1052*2325&&y>=originY&&y<=originY+836*2325;
 }
 if(id==='chmi_aladin_cz_1km')return lat>=48.5&&lat<=51.098&&lon>=12&&lon<=18.995;
 return true;
}
function addScenario(rows,candidate){
 const group=stableModelIdentity(candidate).independenceGroup;
 if(!rows.some(row=>stableModelIdentity(row).independenceGroup===group))rows.push(candidate);
}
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
  const byModel=scenarioModels.filter(id=>regionalPoint(id,point)).map(id=>({id,fields:series(id)}));
  return {point,responseGrid:{latitude:row.latitude,longitude:row.longitude},kind:'unbound-stitched-model-scenarios',operationallyQualified:false,
   hours:axis.map((t,j)=>{
    const thermal=[],wind=[];
    for(const {id,fields} of byModel){
     const at=key=>fields[key]?.[j],temperatureC=at('temperature_2m'),dewPointC=at('dew_point_2m'),humidity=at('relative_humidity_2m'),wetBulb=at('wet_bulb_temperature_2m'),
      windKt=at('wind_speed_10m'),gustKt=at('wind_gusts_10m'),direction=at('wind_direction_10m');
     if([temperatureC,dewPointC,humidity,wetBulb].every(num)&&humidity>=0&&humidity<=100&&dewPointC<=wetBulb&&wetBulb<=temperatureC)addScenario(thermal,{id,temperatureC});
     if([windKt,gustKt,direction].every(num)&&windKt>=0&&gustKt>=windKt&&direction>=0&&direction<=360)addScenario(wind,{id,gustKt});
    }
    return {validAt:t+':00Z',
     thermal:thermal.length>=2?{rangeC:[Math.min(...thermal.map(v=>v.temperatureC)),Math.max(...thermal.map(v=>v.temperatureC))],sources:thermal.map(v=>v.id)}:null,
     wind:wind.length>=2?{gustUpperKt:Math.max(...wind.map(v=>v.gustKt)),sources:wind.map(v=>v.id)}:null};
   })};
 });
}

// GeoSphere's native C-LAEF AlpeAdria v2 timeseries (not the Open-Meteo alias).
// Source-specific, offline admission evidence: no operational requests, no new
// authority, no terrain adjustment and no invented independence between control/EPS.
const claefFamily='geosphere-claef-alpeadria';
const claefGrid={south:43.002,west:5.0317,north:51.498000000000324,east:22.56819999999951,latStep:.009,lonStep:.0135};
const claefControlUnits={'2t':'degree Celsius','2r':'%','10u':'m s-1','10v':'m s-1','10fg':'m s-1',tp:'kg m-2',rain:'kg m-2',sf:'kg m-2',snowlmt:'m'};
const claefPercentileFields={'2t':'degree Celsius','10fg':'m s-1',tp:'kg m-2',sf:'kg m-2'};
const claefPercentiles=[10,50,90];
const claefEpsUnits=Object.fromEntries(Object.entries(claefPercentileFields).flatMap(([key,unit])=>claefPercentiles.map(p=>[key+'_p'+p,unit])));
const nativeUtc=value=>typeof value==='string'&&/^\d{4}-\d\d-\d\dT\d\d:00\+00:00$/.test(value)?utc(value.slice(0,16)+':00Z'):NaN;
const validNonnegative=value=>num(value)&&value>=0;
const nativeGridCoordinate=(value,origin,step)=>origin+Math.round((value-origin)/step)*step;
function nativeClaefSeries(payload,points,units){
 const referenceEpoch=nativeUtc(payload?.reference_time),times=payload?.timestamps,features=payload?.features;
 if(payload?.type!=='FeatureCollection'||payload.version!=='v1'||payload.media_type!=='application/json'||!num(referenceEpoch)||referenceEpoch%(3*HOUR)!==0||
  !Array.isArray(times)||!times.length||times.length>61||!Array.isArray(features)||features.length!==points.length||
  payload.datapoints!==times.length*points.length*Object.keys(units).length)throw Error('Invalid C-LAEF run/response shape');
 const epochs=times.map(nativeUtc);
 if(epochs.some((t,j)=>!num(t)||t<referenceEpoch||t>referenceEpoch+60*HOUR||(j>0&&t!==epochs[j-1]+HOUR)))throw Error('Invalid C-LAEF UTC axis/horizon');
 const used=new Set();
 const rows=features.map((feature,i)=>{
  const point=points[i],coords=feature?.geometry?.coordinates,expectedLon=nativeGridCoordinate(point.longitude,claefGrid.west,claefGrid.lonStep),expectedLat=nativeGridCoordinate(point.latitude,claefGrid.south,claefGrid.latStep);
  if(feature?.type!=='Feature'||feature.geometry?.type!=='Point'||!Array.isArray(coords)||coords.length!==2||
   !coords.every(num)||Math.abs(coords[0]-expectedLon)>1e-6||Math.abs(coords[1]-expectedLat)>1e-6||
   coords[0]<claefGrid.west-1e-6||coords[0]>claefGrid.east+1e-6||coords[1]<claefGrid.south-1e-6||coords[1]>claefGrid.north+1e-6)throw Error('Invalid C-LAEF grid/point identity');
  const gridKey=expectedLon.toFixed(7)+'/'+expectedLat.toFixed(7);
  if(used.has(gridKey))throw Error('Duplicate C-LAEF grid cell cannot represent separate heights');
  used.add(gridKey);
  const fields=feature.properties?.parameters;
  if(!fields||!Object.entries(units).every(([key,unit])=>fields[key]?.unit===unit&&Array.isArray(fields[key].data)&&fields[key].data.length===epochs.length&&fields[key].data.every(v=>v===null||num(v))))throw Error('Invalid C-LAEF units/data shape');
  return {point:{...point},grid:{longitude:coords[0],latitude:coords[1]},gridKey,fields};
 });
 return {referenceEpoch,epochs,rows};
}
function nativeControlHour(row,epoch,index,referenceEpoch){
 const at=key=>row.fields[key].data[index],temperatureC=at('2t'),humidityPct=at('2r'),u=at('10u'),v=at('10v'),gustMs=at('10fg');
 const windMs=num(u)&&num(v)?Math.hypot(u,v):null,interval=epoch>referenceEpoch?{startEpoch:epoch-HOUR,endEpoch:epoch}:null;
 const amount=key=>interval&&validNonnegative(at(key))?at(key):null;
 return {validEpoch:epoch,interval,temperatureC,
  humidityPct:num(humidityPct)&&humidityPct>=0&&humidityPct<=100?humidityPct:null,
  // Endpoint wind and preceding-hour gust are distinct; no synthetic clamp.
  windMs,windDirectionDeg:windMs>0?(Math.atan2(-u,-v)*180/Math.PI+360)%360:null,
  gustMs:interval&&validNonnegative(gustMs)?gustMs:null,
  windBundleCoherent:Boolean(interval&&num(windMs)&&validNonnegative(gustMs)&&gustMs>=windMs),
  precipitationWaterMm:amount('tp'),rainWaterMm:amount('rain'),snowWaterMm:amount('sf'),
  // Datum/density are not established: no snowline or snowfall-depth conversion.
  snowLimitRawM:at('snowlmt')};
}
function nativeEpsHour(row,epoch,index,referenceEpoch){
 const interval=epoch>referenceEpoch?{startEpoch:epoch-HOUR,endEpoch:epoch}:null;
 const quantiles=(key,nonnegative)=>{
  const values=claefPercentiles.map(p=>row.fields[key+'_p'+p].data[index]);
  if((nonnegative&&!interval)||!values.every(nonnegative?validNonnegative:num)||values[0]>values[1]||values[1]>values[2])return null;
  return {p10:values[0],p50:values[1],p90:values[2]};
 };
 // These are provider marginal percentiles, not a calibrated MID distribution;
 // never add quantiles or derive speed from marginal U/V percentiles.
 return {validEpoch:epoch,interval,temperatureC:quantiles('2t',false),gustMs:quantiles('10fg',true),precipitationWaterMm:quantiles('tp',true),snowWaterMm:quantiles('sf',true)};
}
// Offline terrain binding to the provider's pinned CF NetCDF excerpt. The
// underlying full file is checked by the reproducible extraction utility;
// this decoder is not a production authority or a height-transfer model.
const nativeOroSha='ea8111c4219fc078d04405443910a26cea913f7e7d9d4493d01afe2ca0593878';
const nativeStationMetaSha='7f3ccb9bec6fa9e906f8d937d9b2ecc06fdc6539c84f750ed9ccea237af0f8f4';
const near=(a,b)=>num(a)&&num(b)&&Math.abs(a-b)<1e-6;
function bindNativeClaefTerrain(orography,rows){
 const g=orography?.grid,source=orography?.source,cells=orography?.cells;
 if(orography?.kind!=='native-claef-orography-excerpt-v1'||source?.sha256!==nativeOroSha||source?.sizeBytes!==4941005||
  source?.url!=='https://public.hub.geosphere.at/public/resources/misc/nwp_oro-v2-1km.nc'||
  g?.crs!=='EPSG:4326'||g?.heightVariable!=='orog'||g?.heightUnits!=='m'||g?.verticalDatum!==null||
  g?.latitudeCount!==945||g?.longitudeCount!==1300||!near(g?.south,claefGrid.south)||!near(g?.north,claefGrid.north)||
  !near(g?.west,claefGrid.west)||!near(g?.east,claefGrid.east)||!near(g?.latitudeStep,claefGrid.latStep)||!near(g?.longitudeStep,claefGrid.lonStep)||
  !Array.isArray(cells)||!cells.length)throw Error('Invalid C-LAEF orography source/grid');
 const keys=new Set(),ids=new Set();
 for(const c of cells){
  const pt=c?.requestedPoint,grid=c?.grid,i=c?.rowIndex,j=c?.columnIndex;
  if(!eligiblePoint(pt)||!Number.isInteger(i)||i<0||i>=945||!Number.isInteger(j)||j<0||j>=1300||
    !near(grid?.latitude,claefGrid.south+i*claefGrid.latStep)||!near(grid?.longitude,claefGrid.west+j*claefGrid.lonStep)||
    !near(grid?.latitude,nativeGridCoordinate(pt.latitude,claefGrid.south,claefGrid.latStep))||
    !near(grid?.longitude,nativeGridCoordinate(pt.longitude,claefGrid.west,claefGrid.lonStep))||
    !num(c?.gridElevationM)||c.gridElevationM< -500||c.gridElevationM>9000||
    typeof c?.id!=='string'||!c.id||ids.has(c.id)||keys.has(i+'/'+j))throw Error('Invalid or duplicate C-LAEF orography cell');
  ids.add(c.id);keys.add(i+'/'+j);
 }
 return rows.map(row=>{
  const matching=cells.filter(c=>samePoint(c.requestedPoint,row.point)&&near(c.grid.latitude,row.grid.latitude)&&near(c.grid.longitude,row.grid.longitude));
  if(matching.length!==1)throw Error('C-LAEF orography does not bind requested point/grid');
  const cell=matching[0],differenceM=row.point.elevation-cell.gridElevationM;
  return {gridOrographyBound:true,gridElevationM:cell.gridElevationM,nominalHeightDifferenceM:differenceM,
   // A sensitivity only: the standard atmosphere gradient is not an alpine
   // local lapse rate, and the vertical datum is not established.
   temperatureSensitivityOffsetC:-.0065*differenceM,verticalDatumVerified:false};
 });
}
export function mountainNativeClaefEvidence({control,ensemble,points,orography}){
 if(!Array.isArray(points)||!points.length||points.some(p=>!eligiblePoint(p)||p.latitude<claefGrid.south-claefGrid.latStep/2||p.latitude>claefGrid.north+claefGrid.latStep/2||p.longitude<claefGrid.west-claefGrid.lonStep/2||p.longitude>claefGrid.east+claefGrid.lonStep/2))throw Error('Invalid C-LAEF requested points');
 const det=nativeClaefSeries(control,points,claefControlUnits),eps=nativeClaefSeries(ensemble,points,claefEpsUnits);
 const sameRun=det.referenceEpoch===eps.referenceEpoch;
 const equalAxis=det.epochs.length===eps.epochs.length&&det.epochs.every((epoch,j)=>epoch===eps.epochs[j]);
 const sameGrid=det.rows.every((row,i)=>row.gridKey===eps.rows[i].gridKey);
 // A same-run/same-grid pair is one provider family, not two independent votes.
 // Even with a matched run, neither provider grid orography nor historical
 // availability nor calibrated altitude-specific skill is proved here.
 const paired=sameRun&&equalAxis&&sameGrid;
 const terrain=orography===undefined?null:bindNativeClaefTerrain(orography,det.rows);
 return {kind:'native-claef-grid-evidence',family:claefFamily,independentGroups:1,sameRun,equalAxis,sameGrid,
  controlReferenceEpoch:det.referenceEpoch,ensembleReferenceEpoch:eps.referenceEpoch,paired,operationallyQualified:false,
  holdReasons:[...(!sameRun?['run-mismatch']:[]),...(!equalAxis?['axis-mismatch']:[]),...(!sameGrid?['grid-mismatch']:[]),
   ...(terrain?['vertical-datum-not-qualified','height-transfer-not-qualified']:['grid-orography-not-qualified']),
   'run-availability-not-archived','height-specific-skill-not-qualified','provider-forecast-api-prerelease'],
  points:det.rows.map((row,i)=>({requestedPoint:row.point,grid:row.grid,heightQualified:false,...(terrain?terrain[i]:{gridOrographyBound:false}),
   controlHours:det.epochs.map((epoch,j)=>nativeControlHour(row,epoch,j,det.referenceEpoch)),
   ensembleHours:eps.epochs.map((epoch,j)=>nativeEpsHour(eps.rows[i],epoch,j,eps.referenceEpoch)),
   matchedHours:paired?det.epochs.length:0}))};
}

// Predeclared single-run terrain sensitivity on stations from the two earlier
// studies, but a new UTC period. Unchecked observations are diagnostic only.
const nativeTerrainStationIds=[39,66,213,17901,14812,17320];
const nativeTerrainStart=Date.parse('2026-12-27T00:00:00Z'),nativeTerrainRun=Date.parse('2026-12-26T21:00:00Z'),nativeTerrainHours=16;
export function evaluateNativeClaefTerrainSensitivity({control,observations,orography}){
 const meta=orography?.stations,source=orography?.stationSource;
 if(source?.sha256!==nativeStationMetaSha||source?.qc10!=='automatisch geprüft'||source?.qc0!=='ungeprüfte Daten'||
  !Array.isArray(meta)||meta.length!==nativeTerrainStationIds.length||
  !nativeTerrainStationIds.every((id,i)=>meta[i]?.id===id))throw Error('Invalid native station metadata');
 const points=meta.map(s=>({latitude:s.lat,longitude:s.lon,elevation:s.altitude}));
 if(points.some(p=>!eligiblePoint(p)))throw Error('Invalid native station coordinates');
 const det=nativeClaefSeries(control,points,{'2t':'degree Celsius','10fg':'m s-1'});
 if(det.referenceEpoch!==nativeTerrainRun||det.epochs.length!==nativeTerrainHours||
  !det.epochs.every((epoch,j)=>epoch===nativeTerrainStart+j*HOUR)||
  observations?.type!=='FeatureCollection'||observations?.version!=='v1'||observations?.media_type!=='application/json'||
  !Array.isArray(observations.timestamps)||observations.timestamps.length!==nativeTerrainHours||
  !observations.timestamps.every((time,j)=>nativeUtc(time)===det.epochs[j])||
  !Array.isArray(observations.features)||observations.features.length!==points.length)throw Error('Invalid native terrain validation run/axis');
 const terrain=bindNativeClaefTerrain(orography,det.rows),pairs=[],counts={tl:{qualified:0,unchecked:0,missing:0,otherQuality:0},ffx:{qualified:0,unchecked:0,missing:0,otherQuality:0}};
 for(const [i,s] of meta.entries()){
  const matching=observations.features.filter(f=>f.properties?.station===s.id),obs=matching[0],pt=points[i],model=det.rows[i];
  if(matching.length!==1||obs.geometry?.type!=='Point'||obs.geometry?.coordinates?.length!==2||
   obs.geometry.coordinates[0]!==pt.latitude||obs.geometry.coordinates[1]!==pt.longitude)throw Error('Invalid native terrain observation station');
  for(const [parameter,key,unit] of [['tl','2t','°C'],['ffx','10fg','m/s']]){
   const field=obs.properties.parameters?.[parameter],flag=obs.properties.parameters?.[parameter+'_flag'];
   if(field?.unit!==unit||flag?.unit!=='code'||!Array.isArray(field.data)||!Array.isArray(flag.data)||
    field.data.length!==nativeTerrainHours||flag.data.length!==nativeTerrainHours||
    !field.data.every(v=>v===null||num(v))||!flag.data.every(v=>v===null||Number.isInteger(v)))throw Error('Invalid native terrain observation units/data');
   for(let j=0;j<nativeTerrainHours;j++){
    const raw=model.fields[key].data[j],observed=field.data[j],qc=flag.data[j],c=counts[parameter];
    if(!num(raw)||!num(observed)||qc===null||(parameter==='ffx'&&(raw<0||observed<0))){c.missing++;continue;}
    const quality=qc===10?'qualified':qc===0?'unchecked':null;
    if(!quality){c.otherQuality++;continue;}
    c[quality]++;
    const models=parameter==='tl'?[raw,raw+terrain[i].temperatureSensitivityOffsetC]:[raw];
    pairs.push({station:s.id,parameter,quality,observed,models});
   }
  }
 }
 const scores=(rows,parameter)=>({raw:scorePairs(rows,v=>v[0]),...(parameter==='tl'?{standardLapse:scorePairs(rows,v=>v[1])}:{})});
 const summary=(parameter,quality)=>{const subset=pairs.filter(r=>r.parameter===parameter&&r.quality===quality);
  return {aggregate:scores(subset,parameter),stations:Object.fromEntries(nativeTerrainStationIds.map(id=>[id,scores(subset.filter(r=>r.station===id),parameter)]))};};
 return {kind:'single-native-run-terrain-sensitivity',operationallyQualified:false,verticalDatumVerified:false,
  runEpoch:det.referenceEpoch,stationCount:points.length,counts,
  // QC=10 and QC=0 are never pooled. No skill or activation claim for either.
  metrics:Object.fromEntries(['tl','ffx'].map(parameter=>[parameter,{qualified:summary(parameter,'qualified'),unchecked:summary(parameter,'unchecked')} ])),
  terrain:terrain.map((t,i)=>({station:meta[i].id,...t})),
  holdReasons:['historical-availability-not-proved','single-run-not-regime-validation','vertical-datum-not-qualified',
   ...(!counts.tl.qualified||!counts.ffx.qualified?['quality-controlled-pairs-missing']:[])]};
}

// Retrospective comparison, not live learning. For day D select on the three
// complete UTC days [D-5,D-2), separately at each station. Never rank gusts.
export function evaluateAlpineRegionalReplay(input){
 const ids=['best_match',...regionalModels],rows=alpinePairs(input,ids,true);
 const fields={};
 for(const parameter of ['tl','ffx']){
  const paired=rows.filter(r=>r.parameter===parameter);
  fields[parameter]=Object.fromEntries(ids.map((id,i)=>{
   const predict=values=>values[i];
   if(!paired.every(r=>num(predict(r.models))))return [id,null];
   const metrics=scorePairs(paired,predict);
   if(parameter==='ffx')metrics.extremes=thresholdScores(paired,predict,20);
   return [id,metrics];
  }));
 }
 const choices=[],scored=[];
 for(const {station,elevation} of holdoutSites){
  const series=rows.filter(r=>r.station===station&&r.parameter==='tl');
  for(let start=120;start<series.length;start+=24){
   const history=series.slice(start-120,start-48),target=series.slice(start,start+24);
   const ranked=ids.map((id,i)=>{
    const complete=history.every(r=>num(r.models[i]));
    return {id,i,mae:complete?scorePairs(history,v=>v[i]).mae:Infinity};
   }).sort((a,b)=>a.mae-b.mae);
   const index=ranked[0].mae<ranked[1].mae&&target.every(r=>num(r.models[ranked[0].i]))?ranked[0].i:0;
   choices.push({station,elevation,day:new Date(target[0].epoch).toISOString().slice(0,10),model:ids[index]});
   for(const r of target)scored.push({station,observed:r.observed,models:[r.models[0],r.models[index]]});
  }
 }
 const compare=sample=>({baseline:scorePairs(sample,v=>v[0]),adaptive:scorePairs(sample,v=>v[1])});
 const byStation=holdoutSites.map(({station,elevation})=>({station,elevation,...compare(scored.filter(r=>r.station===station))}));
 return {operationallyQualified:false,fields,choices,temperature:{...compare(scored),byStation}};
}

// Compare the native grid beside the height-specific ranges. Without grid
// orography and an internal clock it must never change those ranges or weights.
export function compareHungaroMetGrid({payload,points,native}){
 const scenarios=mountainStitchedModelScenarios({payload,points});
 const time=Date.parse(native?.validAt),lead=(time-Date.parse(native?.run))/HOUR;
 if(native?.model!=='hungaromet_arome'||native.operationallyQualified!==false||native.timeSource!=='filename'||
    !Number.isInteger(lead)||lead<0||lead>48||time%HOUR!==0||!Array.isArray(native.samples))throw Error('Invalid HungaroMet evidence');
 return scenarios.map(({point,hours})=>{
  const matches=native.samples.filter(s=>s.latitude===point.latitude&&s.longitude===point.longitude);
  const hour=hours.find(h=>Date.parse(h.validAt)===time);
  if(matches.length!==1||!hour)throw Error('Unmatched HungaroMet point/time');
  const s=matches[0];
  if(s.gridLatitude!==Math.round(point.latitude*40)/40||s.gridLongitude!==Math.round(point.longitude*40)/40||
     s.gridLatitude<44.9||s.gridLatitude>49.5||s.gridLongitude<14.3||s.gridLongitude>24.3)throw Error('Invalid HungaroMet cell');
  const thermal=num(s.temperatureC)&&num(s.dewPointC)&&s.dewPointC<=s.temperatureC;
  return {point,validAt:hour.validAt,thermal:hour.thermal,wind:hour.wind,operationallyQualified:false,
   nativeGrid:{temperatureC:thermal?s.temperatureC:null,windMs:validNonnegative(s.windMs)?s.windMs:null,
    gustMs:validNonnegative(s.gustMs)?s.gustMs:null}};
 });
}
