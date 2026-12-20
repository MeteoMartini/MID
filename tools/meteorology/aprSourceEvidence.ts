import {validAprWindow,type AprQualifiedDistribution,type AprGroupCoverage,type AprRunEvidence} from '../../src/adaptivePrecipitationRanges';

/** Exact source roster, defined by a qualified provider adapter, NOT inferred from response counts.
 *  This helper validates the supplied evidence; it does not authenticate a remote response.
 *  Use existing model/independence-group/freshness weights and the canonical weightedQuantile callback.
 */
export type AprSourceRoster=AprRunEvidence&{memberIds:readonly string[];memberWeight:number;native:true;interpolated:false};
export type AprWeightedValue={value:number;weight:number};
export type AprCanonicalQuantile=(values:AprWeightedValue[],p:number)=>number;
const rec=(v:unknown):v is Record<string,unknown>=>typeof v==='object'&&v!==null&&!Array.isArray(v);
const str=(v:unknown):v is string=>typeof v==='string'&&v.length>0&&v===v.trim();
const num=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const epoch=(v:unknown):v is number=>num(v)&&Number.isSafeInteger(v)&&Math.abs(v)<=8.64e15;
const nonneg=(v:unknown):v is number=>num(v)&&v>=0;
const identity=(...s:string[])=>JSON.stringify(s);
/**
 * Input rows from one source run: exact parameter/field/unit/location, explicit interval edges.
 * Missing member rows may be excluded only inside the coverage gate; duplicate identity,
 * overlapping/gapped slots, wrong run/field/window or invalid amount never count as dry.
 * No assumed phase conversions, no new request, no extrapolated interval.
 */
export function deriveAprSourceEvidence(window:unknown,rosters:readonly AprSourceRoster[],raw:unknown,issuedAt:number,quantile:AprCanonicalQuantile,wetThreshold?:number):AprQualifiedDistribution|null{
 if(!validAprWindow(window)||!epoch(issuedAt)||!Array.isArray(rosters)||rosters.length<2||rosters.length>64||!Array.isArray(raw)||raw.length>8192||typeof quantile!=='function'||(wetThreshold!==undefined&&!nonneg(wetThreshold)))return null;
 const rosterByModel=new Map<string,AprSourceRoster>(),groups=new Set<string>();
 for(const r of rosters){
  if(!rec(r)||r.native!==true||r.interpolated!==false||!str(r.modelId)||!str(r.group)||!str(r.runId)||!str(r.fieldId)||!str(r.sourceRef)||!str(r.fieldDefinitionRef)||r.parameter!==window.parameter||r.unit!==window.unit||!epoch(r.initialisationEpoch)||!epoch(r.availableEpoch)||!epoch(r.maxAgeMs)||r.maxAgeMs<=0||!epoch(r.initialisationEpoch+r.maxAgeMs)||r.initialisationEpoch>r.availableEpoch||r.availableEpoch>issuedAt||r.initialisationEpoch>window.startEpoch||r.availableEpoch>window.startEpoch||issuedAt-r.initialisationEpoch>=r.maxAgeMs||!num(r.memberWeight)||r.memberWeight<=0||!Array.isArray(r.memberIds)||r.memberIds.length<1||r.memberIds.length>512||r.memberIds.some(id=>!str(id))||new Set(r.memberIds).size!==r.memberIds.length||rosterByModel.has(r.modelId)||groups.has(r.group))return null;
  rosterByModel.set(r.modelId,{modelId:r.modelId,group:r.group,runId:r.runId,initialisationEpoch:r.initialisationEpoch,availableEpoch:r.availableEpoch,maxAgeMs:r.maxAgeMs,fieldId:r.fieldId,parameter:window.parameter,unit:window.unit,sourceRef:r.sourceRef,fieldDefinitionRef:r.fieldDefinitionRef,memberIds:r.memberIds.filter(str),memberWeight:r.memberWeight,native:true,interpolated:false});groups.add(r.group);
 }
 const members=new Map<string,{roster:AprSourceRoster;total:number}>();
 const seen=new Set<string>();
 for(const row of raw){
  if(!rec(row)||!str(row.modelId)||!str(row.runId)||!str(row.memberId))return null;
  const r=rosterByModel.get(row.modelId);
  if(!r||row.runId!==r.runId||!r.memberIds.includes(row.memberId)||row.group!==r.group||row.fieldId!==r.fieldId||row.parameter!==window.parameter||row.unit!==window.unit||row.locationKey!==window.locationKey||row.native!==true||row.interpolated!==false)return null;
  const key=identity(r.modelId,r.runId,row.memberId);
  if(seen.has(key))return null;
  seen.add(key);
  if(!Array.isArray(row.intervals)||row.intervals.length<1||row.intervals.length>2048)continue;
  const intervals:{start:number;end:number;value:number}[]=[];
  let invalid=false;
  for(const slot of row.intervals){
   if(!rec(slot)||!epoch(slot.startEpoch)||!epoch(slot.endEpoch)||slot.endEpoch<=slot.startEpoch||!nonneg(slot.value)){invalid=true;break}
   intervals.push({start:slot.startEpoch,end:slot.endEpoch,value:slot.value});
  }
  if(invalid)continue;
  intervals.sort((a,b)=>a.start-b.start);
  let edge=window.startEpoch,total=0;
  for(const slot of intervals){if(slot.start!==edge||slot.end>window.endEpoch){invalid=true;break}edge=slot.end;total+=slot.value;if(!Number.isFinite(total)){invalid=true;break}}
  if(!invalid&&edge===window.endEpoch)members.set(key,{roster:r,total});
 }
 const counts:AprGroupCoverage[]=rosters.map(r=>({group:r.group,expectedMembers:r.memberIds.length,validMembers:0}));
 const coverageByGroup=new Map(counts.map(c=>[c.group,c]));
 const weighted:AprWeightedValue[]=[];
 for(const m of members.values()){coverageByGroup.get(m.roster.group)!.validMembers++;weighted.push({value:m.total,weight:m.roster.memberWeight})}
 if(counts.some(c=>c.validMembers<Math.ceil(.8*c.expectedMembers))||weighted.length<6)return null;
 // Scale weights first to avoid overflow while retaining relative weights and effective sample size.
 const maxWeight=Math.max(...weighted.map(x=>x.weight)),scaled=weighted.map(x=>({value:x.value,weight:x.weight/maxWeight}));
 if(scaled.some(x=>!Number.isFinite(x.weight)||x.weight<=0))return null;
 const sum=scaled.reduce((s,x)=>s+x.weight,0),sumSquares=scaled.reduce((s,x)=>s+x.weight*x.weight,0);
 const effectiveN=Math.min(weighted.length,sum*sum/sumSquares);
 if(!Number.isFinite(effectiveN)||effectiveN<6-1e-9)return null;
 const n=effectiveN<6?6:effectiveN;
 const observedValues=new Set(scaled.map(x=>x.value));
 const q=(p:number)=>{const value=quantile(scaled.map(x=>({...x})),p);return observedValues.has(value)?value:NaN;};
 const p25=q(.25),p50=q(.5),p75=q(.75);
 if(!nonneg(p25)||!nonneg(p50)||!nonneg(p75)||p25>p50||p50>p75)return null;
 const quantiles:AprQualifiedDistribution['quantiles']={p25,p50,p75};
 if(weighted.length>=10&&n>=10-1e-9){
  const p10=q(.1),p90=q(.9);if(!nonneg(p10)||!nonneg(p90)||p10>p25||p90<p75)return null;
  quantiles.p10=p10;quantiles.p90=p90;
 }
 const runs:AprRunEvidence[]=[...rosterByModel.values()].map(({modelId,group,runId,fieldId,parameter,unit,sourceRef,fieldDefinitionRef,initialisationEpoch,availableEpoch,maxAgeMs})=>({modelId,group,runId,fieldId,parameter,unit,sourceRef,fieldDefinitionRef,initialisationEpoch,availableEpoch,maxAgeMs}));
 const result:AprQualifiedDistribution={window:{...window},provenance:{qualifiedAtEpoch:issuedAt,expiresAtEpoch:Math.min(...runs.map(r=>r.initialisationEpoch+r.maxAgeMs)),runs},memberMaximum:Math.max(...weighted.map(x=>x.value)),sourceKind:'native-members',qualityStatus:'valid',groups:counts,effectiveN:n>=10-1e-9&&weighted.length>=10?Math.max(n,10):n,quantiles};
 if(wetThreshold!==undefined)result.wetTail={threshold:wetThreshold,weightedFraction:Math.min(1,scaled.filter(x=>x.value>wetThreshold).reduce((s,x)=>s+x.weight,0)/sum)};
 return result;
}
