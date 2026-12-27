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
