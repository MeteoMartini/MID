// @vitest-environment node
import {readFileSync} from 'node:fs';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {loadAndSampleRadolan,radolanGeoreference} from '../../src/RadolanRasterSource';

/** Aufbau wie beim DWD: mehr als acht Ortsattribute liegen „dicht“ und sind für jsfive unsichtbar.
 * Sollzellen wurden unabhängig mit PROJ aus der enthaltenen Projektion berechnet. */
const file=readFileSync(new URL('./fixtures/radolan-dense-where.hdf5',import.meta.url));
const PLACES:[string,number,number,number,number,number][]=[['Köln',50.94,6.96,319,601,1],['Feldberg',47.86,8.03,385,968,2],['Hamburg',53.55,9.99,543,305,3],['München',48.14,11.58,669,935,4],['Görlitz',51.15,14.99,909,567,5]];
const PROJDEF='+proj=stere +lat_0=90 +lat_ts=60 +lon_0=10 +a=6378137 +b=6356752.3142451802 +no_defs +x_0=543196.83521776402 +y_0=3622588.8619310018 +units=m';
const serve=(bytes:Uint8Array)=>vi.stubGlobal('fetch',async()=>new Response(new Uint8Array(bytes)));
const without=(search:string,replacement:string)=>{const copy=Buffer.from(file);for(let at=copy.indexOf(search,0,'latin1');at>=0;at=copy.indexOf(search,at+1,'latin1'))copy.write(replacement,at,'latin1');return copy};
afterEach(()=>vi.unstubAllGlobals());

describe('RADOLAN-Georeferenzierung',()=>{
 it.each(PLACES)('reads the cell of %s, not one 14 km away',async(name,lat,lon,column,row,amountMm)=>{
  serve(file);
  expect(await loadAndSampleRadolan(`https://pruef.invalid/dense-${name}`,lat,lon)).toMatchObject({covered:true,amountMm,column,row});
 });
 it('refuses a file whose projection cannot be determined instead of assuming a sphere',async()=>{
  serve(without('+proj=','+qroj='));
  await expect(loadAndSampleRadolan('https://pruef.invalid/no-projection',50.94,6.96)).rejects.toThrow(/Projektion/);
 });
 it('refuses an unknown grid without readable origin',()=>{
  expect(()=>radolanGeoreference(PROJDEF.replace('543196.8','143196.8'),{},1100,1200,1000,1000)).toThrow(/Ursprung/);
  expect(()=>radolanGeoreference(PROJDEF,{},900,900,1000,1000)).toThrow(/Ursprung/);
 });
 it('uses the origin stated in the file when it is readable',()=>{
  const corner=radolanGeoreference(PROJDEF,{UL_lat:55.86208710824624,UL_lon:1.46330151025666},1100,1200,1000,1000);
  expect(corner.minX).toBeCloseTo(-500,0);expect(corner.maxY).toBeCloseTo(500,0);
  expect(radolanGeoreference(PROJDEF,{LL_x:-7000,UR_y:3000},1100,1200,1000,1000)).toMatchObject({minX:-7000,maxY:3000});
 });
});
