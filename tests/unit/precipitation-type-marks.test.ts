import {describe,expect,it} from 'vitest';
import {MARK_GAP,MARK_STEP,placeMarks} from '../../src/precipitationTypeMarks';
import {ZONE} from '../../src/precipitationTypeZones';

const CELL=3,W=100,H=80;
const field=(zone:(x:number,y:number)=>number)=>Uint8Array.from({length:W*H},(_,i)=>zone(i%W,Math.floor(i/W)));
const at=(mask:Uint8Array,mark:{x:number;y:number})=>mask[Math.floor(mark.y/CELL)*W+Math.floor(mark.x/CELL)];

describe('Zeichen der Niederschlagsart',()=>{
 it('lässt Regen und trockene Flächen frei',()=>{
  expect(placeMarks(field(x=>x<50?ZONE.rain:ZONE.none),W,H,CELL)).toEqual([]);
 });
 it('setzt jedes Zeichen in die eigene Zone und hält Abstand',()=>{
  const mask=field((x,y)=>x+y/3<40?ZONE.snow:x<60?ZONE.transition:x<80?ZONE.rain:ZONE.unknown),marks=placeMarks(mask,W,H,CELL);
  expect(new Set(marks.map(mark=>mark.zone))).toEqual(new Set([ZONE.snow,ZONE.transition,ZONE.unknown]));
  for(const mark of marks)expect(at(mask,mark)).toBe(mark.zone);
  for(const[i,a]of marks.entries())for(const b of marks.slice(i+1))expect(Math.hypot(a.x-b.x,a.y-b.y)).toBeGreaterThanOrEqual(MARK_GAP);
 });
 it('zeigt auch ein einzelnes kleines Schneeecho',()=>{
  const marks=placeMarks(field((x,y)=>x===41&&y===33?ZONE.snow:ZONE.none),W,H,CELL);
  expect(marks).toHaveLength(1);expect(marks[0].zone).toBe(ZONE.snow);
 });
 it('unterdrückt gefrierenden Regen und Graupel nie zugunsten häufigerer Arten',()=>{
  const marks=placeMarks(field((x,y)=>x===20&&y===20?ZONE.freezing:x===70&&y===50?ZONE.ice:ZONE.snow),W,H,CELL).map(mark=>mark.zone);
  expect(marks).toContain(ZONE.freezing);expect(marks).toContain(ZONE.ice);
 });
 it('bleibt beim Verschieben der Karte am Ort',()=>{
  const snow=field(()=>ZONE.snow),shift=9,inner=(marks:{x:number;y:number}[],dx:number)=>marks.map(mark=>`${Math.round(mark.x+dx)}:${Math.round(mark.y)}`).filter(key=>{const x=Number(key.split(':')[0]);return x>MARK_STEP*2&&x<W*CELL-MARK_STEP*2}).sort();
  expect(inner(placeMarks(snow,W,H,CELL,shift,0),shift)).toEqual(inner(placeMarks(snow,W,H,CELL,0,0),0));
 });
});
