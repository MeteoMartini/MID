import {describe,expect,it} from 'vitest';
import lifts from './fixtures/mountain-lifts-soelden-pitztal.json';
import {MOUNTAIN_PROFILE_REVISION,applyMountainProfile,defaultMountainConfig,mountainProfileOutdated,normalizeMountainConfig,selectMountainProfileCandidates} from '../../src/mountainSports';

type Area={loc:{name:string;latitude:number;longitude:number;elevation:number};rows:(string|number)[][]};
const rad=Math.PI/180,metres=(a:number,b:number,c:number,d:number)=>12_742_000*Math.asin(Math.sqrt(Math.sin((c-a)*rad/2)**2+Math.cos(a*rad)*Math.cos(c*rad)*Math.sin((d-b)*rad/2)**2));
const pick=(area:Area)=>selectMountainProfileCandidates(area.loc as never,area.loc.elevation,area.rows.map(([name,latitude,longitude,elevation,part,liftId])=>({name,latitude,longitude,elevation,kind:part==='station'?'station':'lift-end',role:part==='Tal'?'valley':part==='Berg'?'summit':undefined,liftId:liftId||undefined,source:'OSM',distanceM:metres(area.loc.latitude,area.loc.longitude,Number(latitude),Number(longitude))})) as never);
const soelden=lifts.Soelden as Area,mandarfen=lifts.Mandarfen as Area;

describe('Höhenprofil: Skigebiet am Ort',()=>{
 it('takes the summit from the skiing area of Sölden, not from the higher Pitztal glacier 2.2 km beyond its last lift',()=>{
  const found=pick(soelden)!;expect(found.valley.name).toContain('Giggijoch');expect(found.summit.name).not.toContain('Wildspitz');
  expect(found.summit.elevation).toBeGreaterThan(3200);expect(found.summit.longitude).toBeGreaterThan(10.9);
  // Close enough for the station Rettenbachferner (2970 m): within 5 km and 350 m.
  expect(metres(46.9326,10.9368,found.summit.latitude,found.summit.longitude)).toBeLessThan(5000);expect(Math.abs(Number(found.summit.elevation)-2970)).toBeLessThanOrEqual(350);
 });
 it('prefers the area at the place over a higher one in the next valley',()=>{
  const found=pick(mandarfen)!;expect(found.valley.distanceM).toBeLessThan(1000);expect(found.summit.longitude).toBeLessThan(10.9);
 });
});
describe('Höhenprofil: gespeicherte Profile',()=>{
 const loc=soelden.loc as never,level=(role:string,elevation:number,latitude:number,longitude:number)=>({role,name:role,latitude,longitude,elevation,source:'OSM'});
 const profile={levels:[level('valley',1352,46.9725,11.0087),level('summit',3244,46.9206,10.9185)],source:'OpenStreetMap + Copernicus',confidence:'high',checkedAt:'2026-12-26T16:00:00Z'} as never;
 it('renews an automatic profile of the old rule once and leaves manual ones alone',()=>{
  const old={...defaultMountainConfig(loc),enabled:true,profileSource:'osm-dem' as const};
  expect(mountainProfileOutdated(old)).toBe(true);expect(mountainProfileOutdated({...old,enabled:false})).toBe(false);
  for(const profileSource of ['manual','derived'] as const)expect(mountainProfileOutdated({...old,profileSource})).toBe(false);
  // The mark survives saving and loading, otherwise the search would run at every start.
  const renewed=normalizeMountainConfig(JSON.parse(JSON.stringify(applyMountainProfile(loc,old,profile))),loc);
  expect(renewed.profileRevision).toBe(MOUNTAIN_PROFILE_REVISION);expect(renewed.summitElevation).toBe(3244);expect(mountainProfileOutdated(renewed)).toBe(false);
 });
});
