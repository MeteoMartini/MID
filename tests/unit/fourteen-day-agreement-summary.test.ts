import {describe,expect,it} from 'vitest';
import {assessEnsembleDay,modelAgreementSummary,type EnsembleEvidence,type ParameterCoverage} from '../../src/ensembleAssessment';

const NOW=Date.parse('2026-12-23T06:00:00Z');
const formatDay=(date:string)=>date.slice(8)+'.'+date.slice(5,7)+'.';
const day=(offset:number)=>new Date(Date.parse('2026-12-24T00:00:00Z')+offset*86400000).toISOString().slice(0,10);
const fresh:ParameterCoverage={members:80,expectedMembers:80,families:3,expectedFamilies:3,freshFamilies:3,oldestInitialisation:'2026-12-23T00:00:00Z',freshUntil:'2026-12-23T18:00:00Z',maxAgeHours:6};
const stale={...fresh,freshUntil:'2026-12-22T18:00:00Z'};
const evidence=(core=fresh,sunshine=fresh):EnsembleEvidence=>({
 temperature:{low:4,high:4.4,secondaryLow:0,secondaryHigh:.4,coverage:core},
 precipitation:{low:0,high:.1,eventProbability:3,coverage:core},
 wind:{low:5,high:6,secondaryLow:9,secondaryHigh:10,coverage:core},
 sunshine:{low:.5,high:.52,coverage:sunshine}
});
const good=(offset:number)=>assessEnsembleDay({date:day(offset),consistencyEvidence:evidence()},NOW);
const limited=(offset:number)=>assessEnsembleDay({date:day(offset),consistencyEvidence:evidence(fresh,stale)},NOW);
const poor=(offset:number)=>assessEnsembleDay({date:day(offset),consistencyEvidence:evidence(stale,stale)},NOW);
const unknown=(offset:number)=>assessEnsembleDay({date:day(offset)},NOW);

describe('14-day model agreement summary',()=>{
 it('uses the real assessor states it is meant to describe',()=>{
  expect([good(0),limited(0),poor(0),unknown(0)].map(item=>[item.agreement,item.dataQuality])).toEqual([['high','good'],['high','limited'],['high','poor'],['unknown','missing']]);
 });
 it('describes close agreement without promising forecast certainty',()=>{
  expect(modelAgreementSummary([good(0),good(1),good(2)],formatDay)).toBe('Modelle liegen durchgehend eng beieinander · keine Vorhersagegarantie.');
 });
 it('never turns missing evidence into confidence',()=>{
  expect(modelAgreementSummary([unknown(0),unknown(1)],formatDay)).toBe('Modellstreuung derzeit nicht belastbar bewertbar.');
  for(const days of [[unknown(0),good(1)],[good(0),unknown(1),good(2)],[good(0),unknown(1),good(2),unknown(3)]])expect(modelAgreementSummary(days,formatDay)).toBe('Modellvergleich lückenhaft · Aussagegrenzen je Tag beachten.');
 });
 it('names the last evaluated day at the ensemble edge, independent of input order',()=>{
  expect(modelAgreementSummary([unknown(3),good(1),unknown(2),good(0)],formatDay)).toBe('Modelle liegen bis 25.12. eng beieinander, danach nicht bewertbar · keine Vorhersagegarantie.');
 });
 it('keeps the weakest data basis visible',()=>{
  expect(modelAgreementSummary([good(0),limited(1)],formatDay)).toContain('Datenbasis teils eingeschränkt');
  expect(modelAgreementSummary([limited(0),poor(1)],formatDay)).toContain('Datenbasis teils schwach');
  expect(modelAgreementSummary([limited(0),limited(1)],formatDay)).toContain('· Datenbasis eingeschränkt.');
  expect(modelAgreementSummary([poor(0),poor(1)],formatDay)).toContain('· Datenbasis schwach.');
 });
});
