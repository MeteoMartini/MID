import {formatDecimal} from './format';
import {formatWeatherAmount} from './weatherValueFormat';
import type {ParameterEvidence} from './ensembleAssessment';

/** P10–P90 of complete accumulations from native ensemble members, in mm water equivalent. */
export type PrecipitationSpan={low:number;high:number;members:number;families:number};
const valid=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
const MAX_RUN_AGE_MS=48*3_600_000;

/**
 * Admission for the visible daily range (#1147). Mean/spread pseudo-members, incomplete days and
 * missing values never reach this evidence. Too few members, a single model family, large member
 * gaps or outdated runs yield no range; the point forecast then stays a single value.
 */
export function ensemblePrecipitationSpan(evidence:ParameterEvidence|undefined,now=Date.now()):PrecipitationSpan|undefined{
 if(!evidence||!valid(evidence.low)||!valid(evidence.high)||evidence.low>evidence.high)return undefined;
 const {members,expectedMembers,families,oldestInitialisation}=evidence.coverage,oldest=Date.parse(oldestInitialisation??'');
 if(families<2||members<10||expectedMembers<members||members<expectedMembers*.65||(Number.isFinite(oldest)&&now-oldest>MAX_RUN_AGE_MS))return undefined;
 return {low:evidence.low,high:evidence.high,members,families};
}

function bound(v:number,upper:boolean){
 if(v===0)return '0';
 if(v<.1)return '<0,1';
 const step=v<1 ? .1 : 1;
 // Decimal representation prevents binary noise at exact display boundaries.
 const scaled=v/step,nearest=Math.round(scaled),stable=Math.abs(scaled-nearest)<=Number.EPSILON*Math.max(1,Math.abs(scaled))*2?nearest:scaled;
 return formatDecimal((upper?Math.ceil(stable):Math.floor(stable))*step,step===.1?1:0);
}
export function aprRangeLabel(low:unknown,high:unknown,p:'total-water'|'snowfall'):string|null{
 if(!valid(low)||!valid(high)||low>high)return null;
 if(low===high)return formatWeatherAmount(low,p==='snowfall'?'snowfall':'precipitation');
 // New snow uses whole centimetres, rounded outward like the water bounds.
 if(p==='snowfall')return high<1?'<1 cm':Math.floor(low)+'–'+Math.ceil(high)+' cm';
 const lo=bound(low,false),hi=bound(high,true);
 return (lo===hi?lo:lo+'–'+hi)+' mm';
}
