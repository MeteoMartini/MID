import {formatDecimal} from './format';
import {formatWeatherAmount} from './weatherValueFormat';

/** APR #1147 – candidate presentation primitives. No source adapter is implied by these types. */
export type AprParameter='total-water'|'liquid'|'snowfall'|'snow-water-equivalent';
export const APR_AMOUNT_BOUNDARIES=Object.freeze([.1,1,3,5,10,20,30,50,75,100] as const);
const valid=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
const unit=(parameter:AprParameter)=>parameter==='snowfall'?'cm':'mm';
const point=(value:unknown,parameter:AprParameter)=>formatWeatherAmount(value,parameter==='snowfall'?'snowfall':'precipitation');
export type AprClass={lower:number;upper:number|null;label:string;accessibleLabel:string};
export function aprAmountClass(value:unknown,parameter:AprParameter):AprClass|null{
 if(!valid(value))return null;
 const u=unit(parameter);
 if(value===0)return {lower:0,upper:0,label:'0 '+u,accessibleLabel:'Mengenklasse: 0 '+u};
 if(value<.1)return {lower:0,upper:.1,label:'<0,1 '+u,accessibleLabel:'Mengenklasse: positive Spur unter 0,1 '+u};
 const i=APR_AMOUNT_BOUNDARIES.findIndex(b=>value<b);
 if(i<0)return {lower:100,upper:null,label:'≥100 '+u,accessibleLabel:'Mengenklasse: mindestens 100 '+u};
 const lower=APR_AMOUNT_BOUNDARIES[i-1],upper=APR_AMOUNT_BOUNDARIES[i];
 return {lower,upper,label:formatDecimal(lower)+'–'+formatDecimal(upper)+' '+u,accessibleLabel:'Mengenklasse: '+formatDecimal(lower)+' bis unter '+formatDecimal(upper)+' '+u};
}
/** A provider adapter must prove these identities and coverage before constructing a distribution. */
export type AprWindow={parameter:AprParameter;unit:'mm'|'cm';locationKey:string;startEpoch:number;endEpoch:number;timeZone:string};
export type AprGroupCoverage={group:string;expectedMembers:number;validMembers:number};
export type AprRunEvidence={modelId:string;group:string;runId:string;fieldId:string;parameter:AprParameter;unit:'mm'|'cm';sourceRef:string;fieldDefinitionRef:string;initialisationEpoch:number;availableEpoch:number;maxAgeMs:number};
export type AprProvenance={qualifiedAtEpoch:number;expiresAtEpoch:number;runs:readonly AprRunEvidence[]};
export type AprQualifiedDistribution={window:AprWindow;provenance:AprProvenance;memberMaximum:number;sourceKind:'native-members';qualityStatus:'valid';groups:readonly AprGroupCoverage[];effectiveN:number;quantiles:{p25:number;p50:number;p75:number;p10?:number;p90?:number};wetTail?:{threshold:number;weightedFraction:number}};
export type AprDisplay={kind:'single'|'unavailable'|'core'|'outer';label:string;accessibleLabel:string;pointLabel:string;medianLabel?:string;outerLabel?:string;tailLabel?:string;extremeLabel?:string};
const sameWindow=(a:AprWindow,b:AprWindow)=>a.parameter===b.parameter&&a.unit===b.unit&&a.locationKey===b.locationKey&&a.startEpoch===b.startEpoch&&a.endEpoch===b.endEpoch&&a.timeZone===b.timeZone;
const record=(v:unknown):v is Record<string,unknown>=>typeof v==='object'&&v!==null&&!Array.isArray(v);
const nonempty=(v:unknown):v is string=>typeof v==='string'&&v.trim().length>0;
const safeInteger=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v);
const isParameter=(v:unknown):v is AprParameter=>v==='total-water'||v==='liquid'||v==='snowfall'||v==='snow-water-equivalent';
export function validAprWindow(w:unknown):w is AprWindow{
 if(!record(w)||!isParameter(w.parameter)||w.unit!==unit(w.parameter)||!nonempty(w.locationKey)||!nonempty(w.timeZone)||!safeInteger(w.startEpoch)||!safeInteger(w.endEpoch)||w.endEpoch<=w.startEpoch||Math.abs(w.startEpoch)>8.64e15||Math.abs(w.endEpoch)>8.64e15)return false;
 try{new Intl.DateTimeFormat('de-DE',{timeZone:w.timeZone});return true}catch{return false}
}
const epoch=(v:unknown):v is number=>safeInteger(v)&&Math.abs(v)<=8.64e15;
const identifier=(v:unknown):v is string=>nonempty(v)&&v===v.trim();
function parseAprProvenance(value:unknown,window:AprWindow,groups:readonly AprGroupCoverage[]):AprProvenance|null{
 if(!record(value)||!epoch(value.qualifiedAtEpoch)||!epoch(value.expiresAtEpoch)||value.expiresAtEpoch<=value.qualifiedAtEpoch||!Array.isArray(value.runs)||value.runs.length!==groups.length||value.runs.length<2||value.runs.length>64)return null;
 const runs:AprRunEvidence[]=[],models=new Set<string>(),seenGroups=new Set<string>();
 for(const r of value.runs){
  if(!record(r)||!identifier(r.modelId)||!identifier(r.group)||!identifier(r.runId)||!identifier(r.fieldId)||!identifier(r.sourceRef)||!identifier(r.fieldDefinitionRef)||r.parameter!==window.parameter||r.unit!==window.unit||!epoch(r.initialisationEpoch)||!epoch(r.availableEpoch)||!safeInteger(r.maxAgeMs)||r.maxAgeMs<=0||r.initialisationEpoch>r.availableEpoch||r.availableEpoch>value.qualifiedAtEpoch||r.availableEpoch>window.startEpoch||models.has(r.modelId)||seenGroups.has(r.group)||!groups.some(g=>g.group===r.group))return null;
  const expiry=r.initialisationEpoch+r.maxAgeMs;
  if(!epoch(expiry)||expiry<=value.qualifiedAtEpoch)return null;
  models.add(r.modelId);seenGroups.add(r.group);
  runs.push({modelId:r.modelId,group:r.group,runId:r.runId,fieldId:r.fieldId,parameter:window.parameter,unit:window.unit,sourceRef:r.sourceRef,fieldDefinitionRef:r.fieldDefinitionRef,initialisationEpoch:r.initialisationEpoch,availableEpoch:r.availableEpoch,maxAgeMs:r.maxAgeMs});
 }
 if(value.expiresAtEpoch!==Math.min(...runs.map(r=>r.initialisationEpoch+r.maxAgeMs)))return null;
 return {qualifiedAtEpoch:value.qualifiedAtEpoch,expiresAtEpoch:value.expiresAtEpoch,runs};
}
/** Structural admission for cache/JSON. This checks shape, not authenticity of upstream provider evidence. */
export function parseAprDistribution(input:unknown):AprQualifiedDistribution|null{
 if(!record(input)||input.sourceKind!=='native-members'||input.qualityStatus!=='valid'||!validAprWindow(input.window)||!Array.isArray(input.groups)||!record(input.quantiles)||!valid(input.effectiveN)||!valid(input.memberMaximum)||input.groups.length>64)return null;
 const groups:AprGroupCoverage[]=[];
 for(const g of input.groups){
  if(!record(g)||!nonempty(g.group)||g.group!==g.group.trim()||!safeInteger(g.expectedMembers)||!safeInteger(g.validMembers)||g.expectedMembers<=0||g.validMembers<0||g.validMembers>g.expectedMembers)return null;
  groups.push({group:g.group,expectedMembers:g.expectedMembers,validMembers:g.validMembers});
 }
 const provenance=parseAprProvenance(input.provenance,input.window,groups);
 if(!provenance)return null;
 const q=input.quantiles;
 if(!valid(q.p25)||!valid(q.p50)||!valid(q.p75)||q.p25>q.p50||q.p50>q.p75)return null;
 const quantiles:AprQualifiedDistribution['quantiles']={p25:q.p25,p50:q.p50,p75:q.p75};
 if(q.p10!==undefined||q.p90!==undefined){
  if(!valid(q.p10)||!valid(q.p90)||q.p10>q.p25||q.p90<q.p75)return null;
  quantiles.p10=q.p10;quantiles.p90=q.p90;
 }
 if(input.memberMaximum<(quantiles.p90??quantiles.p75))return null;
 let wetTail:AprQualifiedDistribution['wetTail'];
 if(input.wetTail!==undefined){
  if(!record(input.wetTail)||!valid(input.wetTail.threshold)||!valid(input.wetTail.weightedFraction)||input.wetTail.weightedFraction>1)return null;
  if((input.memberMaximum>input.wetTail.threshold)!==(input.wetTail.weightedFraction>0))return null;
  wetTail={threshold:input.wetTail.threshold,weightedFraction:input.wetTail.weightedFraction};
 }
 return {window:{...input.window},provenance,memberMaximum:input.memberMaximum,sourceKind:'native-members',qualityStatus:'valid',groups,effectiveN:input.effectiveN,quantiles,...(wetTail?{wetTail}:{})};
}
function bound(v:number,p:AprParameter,upper:boolean){
 if(v===0)return '0';
 if(v<.1)return '<0,1';
 const step=v<(p==='snowfall'?10:1) ? .1 : 1;
 // Decimal representation prevents binary noise at exact display boundaries.
 const scaled=v/step,nearest=Math.round(scaled),stable=Math.abs(scaled-nearest)<=Number.EPSILON*Math.max(1,Math.abs(scaled))*2?nearest:scaled;
 return formatDecimal((upper?Math.ceil(stable):Math.floor(stable))*step,step===.1?1:0);
}
export function aprRangeLabel(low:unknown,high:unknown,p:AprParameter):string|null{
 if(!valid(low)||!valid(high)||low>high)return null;
 if(low===high)return point(low,p);
 const lo=bound(low,p,false),hi=bound(high,p,true);
 return lo===hi?lo+' '+unit(p):lo+'–'+hi+' '+unit(p);
}
/** Validate cached/provider-derived evidence defensively. A deterministic fallback never supplies quantiles. */
export function selectAprDisplay(expected:unknown,bestMatch:unknown,input?:unknown,preferOuter=false,nowEpoch=Date.now()):AprDisplay{
 if(!validAprWindow(expected))return {kind:'unavailable',label:'–',pointLabel:'–',accessibleLabel:'Niederschlagsfenster nicht verfügbar'};
 const pointLabel=point(bestMatch,expected.parameter);
 const fallback:AprDisplay={kind:pointLabel==='–'?'unavailable':'single',label:pointLabel,pointLabel,accessibleLabel:pointLabel==='–'?'Niederschlagsmenge nicht verfügbar':'Best Match '+pointLabel+'; Modellspanne nicht verfügbar'};
 const evidence=parseAprDistribution(input);
 if(!evidence||!sameWindow(expected,evidence.window)||!epoch(nowEpoch)||nowEpoch<evidence.provenance.qualifiedAtEpoch||nowEpoch>=evidence.provenance.expiresAtEpoch)return fallback;
 const groups=evidence.groups,ids=new Set(groups.map(g=>g.group));
 if(groups.length<2||ids.size!==groups.length||groups.some(g=>g.validMembers<Math.ceil(.8*g.expectedMembers)))return fallback;
 const n=groups.reduce((sum,g)=>sum+g.validMembers,0),ne=evidence.effectiveN;
 if(!Number.isSafeInteger(n)||!Number.isFinite(ne)||ne<6||ne>n+1e-9||n<6)return fallback;
 const {p10,p25,p50,p75,p90}=evidence.quantiles;
 if(!valid(p25)||!valid(p50)||!valid(p75)||p25>p50||p50>p75)return fallback;
 if((p10!==undefined||p90!==undefined)&&(!valid(p10)||!valid(p90)||p10>p25||p90<p75))return fallback;
 const core=aprRangeLabel(p25,p75,expected.parameter)!;
 const outer=n>=10&&ne>=10&&valid(p10)&&valid(p90)?aprRangeLabel(p10,p90,expected.parameter):null;
 const kind=preferOuter&&outer?'outer':'core',label=kind==='outer'?outer!:core;
 const tail=evidence.wetTail,tailLabel=tail&&valid(tail.threshold)&&valid(tail.weightedFraction)&&tail.weightedFraction>0&&tail.weightedFraction<=1?(tail.weightedFraction<.001?'<0,1':tail.weightedFraction>.999&&tail.weightedFraction<1?'>99,9':formatDecimal(tail.weightedFraction*100,1))+' % Modellgewicht über '+point(tail.threshold,expected.parameter):undefined;
 const medianLabel=point(p50,expected.parameter);
 const extremeLabel=evidence.memberMaximum>(outer?p90!:p75)?'Höchster zugelassener Modellmember: '+point(evidence.memberMaximum,expected.parameter):undefined;
 return {kind,label,pointLabel,medianLabel,outerLabel:outer??undefined,tailLabel,extremeLabel,accessibleLabel:(kind==='outer'?'Erweiterte Modellspanne P10–P90 ':'Modell-Kernbereich P25–P75 ')+label+(p25===p75?'; Kernbereich fällt zusammen':'')+'; Median '+medianLabel+'; Best Match '+pointLabel+(outer?'; erweiterte Modellspanne '+outer:'')+(tailLabel?'; '+tailLabel:'')+(extremeLabel?'; '+extremeLabel:'')+'; unkalibrierte Modellverteilung, keine garantierten Grenzen'};
}
