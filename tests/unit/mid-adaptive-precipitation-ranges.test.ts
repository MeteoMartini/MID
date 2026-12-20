import {describe,it,expect} from 'vitest';
import {aprAmountClass,aprRangeLabel,selectAprDisplay as select,type AprWindow,type AprQualifiedDistribution} from '../../src/adaptivePrecipitationRanges';
import {formatWeatherAmount} from '../../src/weatherValueFormat';
import {precipitationAmountLabel} from '../../src/precipitation';
const w:AprWindow={parameter:'total-water',unit:'mm',locationKey:'fixture',startEpoch:0,endEpoch:86400000,timeZone:'UTC'};
const selectAprDisplay=(expected:unknown,bestMatch:unknown,input?:unknown,preferOuter=false)=>select(expected,bestMatch,input,preferOuter,0);
const evidence:AprQualifiedDistribution={window:w,provenance:{qualifiedAtEpoch:0,expiresAtEpoch:86400000,runs:['a','b'].map(group=>({modelId:group,group,runId:'fixture-'+group,fieldId:'precipitation',parameter:'total-water',unit:'mm',sourceRef:'synthetic-fixture',fieldDefinitionRef:'synthetic-total-water-mm',initialisationEpoch:-1000,availableEpoch:-500,maxAgeMs:86401000}))},memberMaximum:60,sourceKind:'native-members',qualityStatus:'valid',groups:[{group:'a',expectedMembers:5,validMembers:5},{group:'b',expectedMembers:5,validMembers:5}],effectiveN:10,quantiles:{p10:0,p25:0,p50:1,p75:8,p90:15},wetTail:{threshold:5,weightedFraction:.3}};
describe('APR #1147 candidate primitives',()=>{
 it.each([[0,'0 mm'],[.03,'<0,1 mm'],[.1,'0,1–1 mm'],[.999,'0,1–1 mm'],[1,'1–3 mm'],[3,'3–5 mm'],[5,'5–10 mm'],[99.99,'75–100 mm'],[100,'≥100 mm'],[1000,'≥100 mm']])('classifies unrounded %s', (v,label)=>expect(aprAmountClass(v,'total-water')?.label).toBe(label));
 it.each([null,undefined,NaN,Infinity,-1,'1',false])('rejects invalid %s',v=>expect(aprAmountClass(v,'liquid')).toBeNull());
 it('preserves independent units and traces',()=>{expect(aprAmountClass(3,'snowfall')?.label).toBe('3–5 cm');expect(formatWeatherAmount(.4,'snowDepth')).toBe('<1 cm');expect(formatWeatherAmount(null,'snowDepth')).toBe('–');expect(precipitationAmountLabel({precipitation:1,snowfall:.03})).toContain('<0,1 cm');expect(precipitationAmountLabel({precipitation:1,snowfall:12.7})).toContain('13 cm');});
 it('keeps whole overview snow cm independent from detail precision without inventing dry weather',()=>{
  expect(formatWeatherAmount(.7,'snowfall','overview')).toBe('<1 cm');
  expect(formatWeatherAmount(6.5,'snowfall','overview')).toBe('7 cm');
  expect(formatWeatherAmount(6.5,'snowfall')).toBe('6,5 cm');
  expect(formatWeatherAmount(0,'snowfall','overview')).toBe('0 cm');
  for(const value of [null,undefined,NaN,-.1])expect(formatWeatherAmount(value,'snowfall','overview')).toBe('–');
 });
 it('rounds bounds outward without replacing true zero',()=>{expect(aprRangeLabel(.26,1.26,'total-water')).toBe('0,2–2 mm');expect(aprRangeLabel(0,.03,'total-water')).toBe('0–<0,1 mm');expect(aprRangeLabel(.01,.04,'total-water')).toBe('<0,1 mm');expect(aprRangeLabel(8,3,'liquid')).toBeNull();expect(aprRangeLabel(0,0,'liquid')).toBe('0 mm');});
 it('retains the wet outer tail and independent Best Match',()=>{const result=selectAprDisplay(w,60,evidence);expect(result.label).toBe('0–8 mm');expect(result.pointLabel).toBe('60 mm');expect(result.outerLabel).toBe('0–15 mm');expect(result.tailLabel).toContain('30 %');expect(result.extremeLabel).toContain('60 mm');expect(selectAprDisplay(w,60,evidence,true).kind).toBe('outer');});
 it('keeps collapsed core and wet outer',()=>{const result=selectAprDisplay(w,1,{...evidence,quantiles:{p10:0,p25:0,p50:0,p75:0,p90:30}});expect(result.label).toBe('0 mm');expect(result.outerLabel).toBe('0–30 mm');expect(result.accessibleLabel).toContain('Kernbereich fällt zusammen');});
 it('never promotes missing data or mismatched phase/window to an interval',()=>{expect(selectAprDisplay(w,3).kind).toBe('single');expect(selectAprDisplay(w,null).kind).toBe('unavailable');expect(selectAprDisplay({...w,parameter:'snowfall',unit:'cm'},3,evidence).kind).toBe('single');expect(selectAprDisplay({...w,endEpoch:82800000},3,evidence).kind).toBe('single');});
 it('rejects incomplete group, duplicates, invalid n_eff, inverted quantiles',()=>{for(const bad of [{...evidence,groups:[{group:'a',expectedMembers:10,validMembers:3},evidence.groups[1]]},{...evidence,groups:[evidence.groups[0],evidence.groups[0]]},{...evidence,effectiveN:5},{...evidence,effectiveN:100},{...evidence,quantiles:{p25:5,p50:2,p75:8}},{...evidence,quantiles:{...evidence.quantiles,p90:2}}])expect(selectAprDisplay(w,3,bad).kind).toBe('single');});
 it('fails closed for malformed JSON without throwing',()=>{for(const bad of [{...evidence,window:null},{...evidence,window:undefined},{...evidence,groups:null},{...evidence,groups:[null,evidence.groups[1]]},{...evidence,groups:[{group:42,expectedMembers:5,validMembers:5},evidence.groups[1]]},{...evidence,quantiles:null},{...evidence,quantiles:undefined},{...evidence,effectiveN:'10'},{...evidence,wetTail:null},{...evidence,wetTail:{threshold:5,weightedFraction:2}},{...evidence,window:{...w,timeZone:'No/SuchZone'}}])expect(selectAprDisplay(w,3,bad).kind).toBe('single');expect(selectAprDisplay(null,3,evidence).kind).toBe('unavailable');expect(selectAprDisplay({...w,parameter:'wrong'},3,evidence).kind).toBe('unavailable');});
 it('rejects missing, stale, future or tampered run provenance after JSON roundtrip',()=>{
  const copied=JSON.parse(JSON.stringify(evidence));
  expect(select(w,3,copied,false,1).kind).toBe('core');
  expect(select(w,3,copied,false,86400000).kind).toBe('single');
  expect(select(w,3,copied,false,-1).kind).toBe('single');
  for(const provenance of [undefined,{...evidence.provenance,expiresAtEpoch:86400001},{...evidence.provenance,runs:[evidence.provenance.runs[0],evidence.provenance.runs[0]]},{...evidence.provenance,runs:[{...evidence.provenance.runs[0],parameter:'liquid'},evidence.provenance.runs[1]]},{...evidence.provenance,runs:[{...evidence.provenance.runs[0],fieldDefinitionRef:''},evidence.provenance.runs[1]]}])expect(selectAprDisplay(w,3,{...evidence,provenance}).kind).toBe('single');
  expect(selectAprDisplay(w,3,{...evidence,memberMaximum:2}).kind).toBe('single');
 });
 it('does not turn a positive rare wet tail into zero percent or near certainty into 100 percent',()=>{expect(selectAprDisplay(w,3,{...evidence,wetTail:{threshold:59,weightedFraction:.0001}}).tailLabel).toContain('<0,1 %');expect(selectAprDisplay(w,3,{...evidence,quantiles:{p10:1,p25:2,p50:3,p75:8,p90:15},wetTail:{threshold:0,weightedFraction:.9999}}).tailLabel).toContain('>99,9 %');});
 it('rejects contradictions between the admitted maximum and wet tail',()=>{for(const wetTail of [{threshold:60,weightedFraction:.1},{threshold:5,weightedFraction:0}])expect(selectAprDisplay(w,3,{...evidence,wetTail}).kind).toBe('single');});
 it('allows core without claiming outer where effective sample is insufficient',()=>{const result=selectAprDisplay(w,3,{...evidence,effectiveN:6},true);expect(result.kind).toBe('core');expect(result.outerLabel).toBeUndefined();});
});
