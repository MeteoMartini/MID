// @vitest-environment node
import {readFileSync} from 'node:fs';
import * as h5 from 'jsfive';
import {describe,expect,it} from 'vitest';
import {openRadarFile} from '../../src/radarFile';
import {readChunkedGrid,snapshotRadarFile,type RadarNode} from '../../src/radarGrid';
import {shareFormatters} from '../../src/intlFormatterCache';
import {solarTimelineWindow,sunTimesForDate} from '../../src/astronomy';

const bytes=readFileSync(new URL('./fixtures/radolan-dense-where.hdf5',import.meta.url)),buffer=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length) as ArrayBuffer;
const dataset=()=>new h5.File(buffer,'radolan').get('dataset1/data1/data') as RadarNode;

describe('Radardateien',()=>{
 it('liest jede Zelle wie jsfive',()=>{
  const node=dataset(),fast=readChunkedGrid(node,h5.Filters),slow=node.value as ArrayLike<number>;
  expect(fast).toBeDefined();expect(fast!.length).toBe(slow.length);
  let different=0;for(let index=0;index<slow.length;index++)if(slow[index]!==fast![index])different++;
  expect(different).toBe(0);
 });
 it('gibt bei unbekanntem Filter nichts aus, statt Zellen als trocken zu melden',()=>{
  expect(readChunkedGrid(dataset(),new Map())).toBeUndefined();
 });
 it('entpackt nur die gesuchte Messgröße und meldet fehlende Pfade',async()=>{
  expect(snapshotRadarFile(h5,buffer,/DBZ/)['dataset1/data1/data'].value).toBeUndefined();
  const file=await openRadarFile(buffer,/ACRR|RATE|RR|PRECIP|^$/);
  expect(file.get('dataset1/data1/data').value).toBeDefined();expect(()=>file.get('dataset6/data6/data')).toThrow();
 });
});
describe('Geteilte Formatierer',()=>{
 const Shared=shareFormatters(Intl.DateTimeFormat,options=>typeof options?.timeZone==='string');
 it('teilt gleiche Aufrufe und trennt verschiedene Zeitzonen',()=>{
  const make=(timeZone:string)=>new Shared('de-DE',{timeZone,hour:'2-digit',minute:'2-digit'}),at=new Date('2027-01-01T12:00:00Z');
  expect(make('Europe/Berlin')).toBe(make('Europe/Berlin'));
  expect(make('Europe/Berlin').format(at)).toBe('13:00');expect(make('America/Denver').format(at)).toBe('05:00');
 });
 it('teilt nichts ohne ausdrückliche Zeitzone, weil sich die Gerätezeitzone ändern kann',()=>{
  expect(new Shared('de-DE',{hour:'2-digit'})).not.toBe(new Shared('de-DE',{hour:'2-digit'}));
 });
});
it('Zeitachse nutzt dieselben Sonnenzeiten wie die Tagesübersicht',()=>{
 const place={latitude:50.82,longitude:7.04,elevation:59,timezone:'Europe/Berlin'},start=Date.parse('2026-12-31T23:00:00Z'),{events}=solarTimelineWindow(start,start+86400000,place),day=sunTimesForDate({year:2027,month:1,day:1},50.82,7.04,59,'Europe/Berlin');
 expect(events.map(event=>event.epoch)).toEqual([day.sunrise!.getTime(),day.sunset!.getTime()]);
});
