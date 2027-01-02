import {describe,expect,it} from 'vitest';
import {findSameTravelPlan,type TravelCenterRecord} from '../../src/travelCenter';

const place={id:7,name:'Sölden',latitude:46.9655,longitude:11.0076};
const record={id:'travel:7:a',location:place,mode:'fixed',start:'2027-02-06',end:'2027-02-13',tripDays:8} as unknown as TravelCenterRecord;
const plan={location:place,mode:'fixed' as const,start:'2027-02-06',end:'2027-02-13',tripDays:8};

describe('erneutes Festpinnen derselben Reise',()=>{
 it('findet die gespeicherte Reise mit gleichem Ort, Modus und Zeitraum',()=>{
  expect(findSameTravelPlan([record],plan)?.id).toBe('travel:7:a');
 });
 it('behandelt anderen Ort, Zeitraum oder Modus als eigene Reise',()=>{
  expect(findSameTravelPlan([record],{...plan,start:'2027-02-07'})).toBeUndefined();
  expect(findSameTravelPlan([record],{...plan,end:'2027-02-14'})).toBeUndefined();
  expect(findSameTravelPlan([record],{...plan,mode:'flexible'})).toBeUndefined();
  expect(findSameTravelPlan([record],{...plan,location:{...place,id:8}})).toBeUndefined();
 });
 it('unterscheidet bei flexibler Suche auch die Reisedauer',()=>{
  const flexible={...record,mode:'flexible'} as TravelCenterRecord;
  expect(findSameTravelPlan([flexible],{...plan,mode:'flexible',tripDays:10})).toBeUndefined();
  expect(findSameTravelPlan([record],{...plan,tripDays:14})?.id).toBe('travel:7:a');
 });
 it('vergleicht Orte ohne ID über die Koordinaten',()=>{
  const bare={name:'Punkt',latitude:46.9655,longitude:11.0076};
  const saved={...record,location:bare} as unknown as TravelCenterRecord;
  expect(findSameTravelPlan([saved],{...plan,location:{...bare,name:'Anderer Name'}})?.id).toBe('travel:7:a');
 });
});
