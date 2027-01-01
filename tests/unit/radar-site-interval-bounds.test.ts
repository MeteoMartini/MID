import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';

// DWD RV frames are stamped at the END of their five-minute interval.
const source=readFileSync('worker-src/10-radar-nowcast.js','utf8');
const grab=(name:string)=>{const start=source.indexOf(`function ${name}(`),next=source.indexOf('\nfunction ',start+10);return source.slice(start,next)};
const names=['radarFrameStart','radarFrameEnd','radarSiteIntervals','ongoingWetEnd'];
const api=new Function('coherentDisplayRate',`${names.map(name=>source.includes(`function ${name}(`)?grab(name):'').join('\n')};return{radarSiteIntervals,ongoingWetEnd}`)((frame:any)=>({rate:frame.center})) as any;

const T=Date.parse('2027-01-01T12:00:00Z'),at=(minutes:number)=>T+minutes*60000,iso=(minutes:number)=>new Date(at(minutes)).toISOString();
const frame=(minutes:number,center:number)=>({time:at(minutes),intervalStartAt:iso(minutes-5),intervalEndAt:iso(minutes),center});
const wet=(x:any)=>x.center>=.05;

describe('radar phases use the interval a frame describes',()=>{
 it('starts at the beginning of the first wet interval and ends with the last one',()=>{
  const [phase]=api.radarSiteIntervals([frame(5,0),frame(10,1.2),frame(15,2.4),frame(20,0)],wet);
  expect(phase).toMatchObject({startAt:iso(5),endAt:iso(15),frameCount:2,amountMm:.3});
 });
 it('keeps snapshot sources without bounds at their own stamp',()=>{
  const [phase]=api.radarSiteIntervals([{time:at(10),center:1.2},{time:at(20),center:0}],wet);
  expect(phase).toMatchObject({startAt:iso(10),endAt:iso(20)});
 });
 it('ends a running shower where the first dry interval begins',()=>{
  expect(api.ongoingWetEnd([frame(5,1),frame(10,0),frame(15,0)],wet,at(0))).toMatchObject({endAt:at(5),endMinutes:5});
 });
 it('keeps an open end at the last stamp',()=>{
  expect(api.ongoingWetEnd([frame(5,1),frame(10,1)],wet,at(0))).toMatchObject({endAt:at(10),endOpenEnded:true});
 });
});
