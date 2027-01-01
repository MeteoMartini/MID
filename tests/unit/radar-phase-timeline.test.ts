import {describe,expect,it} from 'vitest';
import {ZONE} from '../../src/precipitationTypeZones';
import {bandSlotText,radarPhaseRuns,radarPhaseSlots,type ModelPhase} from '../../src/radarPhaseTimeline';

const MIN=60000,now=Date.UTC(2027,0,1,13,0),at=(minutes:number)=>now+minutes*MIN;
const measured=(minutes:number,zone:number,carried=zone)=>({time:at(minutes),zone,carried});
const model=(phase:ModelPhase['phase'],later=phase):ModelPhase[]=>[{start:at(-60),end:at(60),phase},{start:at(60),end:at(180),phase:later}];
const phases=(starts:number[],m:any[],hours:ModelPhase[]=[])=>radarPhaseSlots(starts.map(at),m,hours).map(slot=>slot.phase);

describe('Niederschlagsart im Nowcast-Diagramm',()=>{
 it('nimmt in der Rückschau die zeitlich nächste Messung',()=>expect(phases([-60,-35,-10,0],[measured(0,ZONE.snow),measured(-30,ZONE.transition),measured(-60,ZONE.rain)])).toEqual(['rain','transition','snow','snow']));
 it('überbrückt keine Messlücke über 20 min',()=>expect(phases([-60],[measured(0,ZONE.snow)])).toEqual(['unknown']));
 it('schreibt die letzte Messung bis 2 h fort, auch gegen ein gleichbleibend anderes Modell',()=>expect(phases([5,120],[measured(0,ZONE.snow)],model('rain'))).toEqual(['snow','snow']));
 it('nennt einen Wechsel, wenn ihn das Modell selbst erwartet',()=>{
  const[before,after]=radarPhaseSlots([at(30),at(90)],[measured(0,ZONE.snow)],model('snow','rain'));
  expect(before.phase).toBe('snow');expect(after).toMatchObject({phase:'transition',basis:'change',expected:'rain'});
  expect(bandSlotText(after)).toBe('Wechsel zu Regen möglich (Modell)');
 });
 it('zeigt gefrierenden Regen aus dem Modell trotz Messung „Regen“',()=>{
  const[slot]=radarPhaseSlots([at(30)],[measured(0,ZONE.rain)],model('freezing'));
  expect(slot).toMatchObject({phase:'freezing',basis:'model'});expect(bandSlotText(slot)).toBe('gefrierender Regen möglich (Modell)');
 });
 it('schreibt Graupel und Hagel nicht fort',()=>expect(phases([0,30],[measured(0,ZONE.ice,ZONE.rain)])).toEqual(['ice','rain']));
 it('nutzt außerhalb des DWD-Radars das Modell und erfindet ohne Modell nichts',()=>{
  expect(phases([0,90],[],model('rain','snow'))).toEqual(['rain','snow']);
  expect(phases([0],[])).toEqual(['unknown']);
 });
 it('trennt Abschnitte bei Trockenphasen und fasst gemessen und fortgeschrieben zusammen',()=>{
  const runs=radarPhaseRuns(radarPhaseSlots([-5,0,5,20,25].map(at),[measured(0,ZONE.snow)],[]));
  expect(runs.map(run=>[run.start-now,run.end-now,run.phase].map(v=>typeof v==='number'?v/MIN:v))).toEqual([[-5,10,'snow'],[20,30,'snow']]);
 });
});
