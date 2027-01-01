import {describe,expect,it} from 'vitest';
import {flightProfileValue,flightTargetHeightHft,hazardRuns,routeOverview,timeBoundRoute,verticalHazardRuns,type CrossLevel,type CrossPoint,type CrossSectionData} from '../../src/flightRouteBriefing';

const level=(pressure:number,height:number|null,extra:Partial<CrossLevel>={}):CrossLevel=>({pressure,height,temperature:5,humidity:40,cloud:0,windSpeed:10,windDirection:270,...extra});
const calm=[level(1000,100),level(900,1000),level(800,2000),level(700,3000),level(600,4200),level(500,5600)];
const point=(levels:CrossLevel[],extra:Partial<CrossPoint>={}):CrossPoint=>({fraction:0,distanceKm:0,latitude:50,longitude:8,elevation:50,validTime:'2027-01-01T12:00:00Z',precipitation:0,visibility:20000,weatherCode:1,cape:0,freezingLevel:2500,levels,...extra});
const route=(levels:CrossLevel[],extra:Partial<CrossPoint>={},flightLevel=80)=>({points:[0,.5,1].map(fraction=>point(levels,{...extra,fraction})),waypoints:[],flightLevel,startTime:'2027-01-01T11:00:00Z',endTime:'2027-01-01T13:00:00Z'}) as unknown as CrossSectionData;
const replace=(pressure:number,extra:Partial<CrossLevel>)=>calm.map(row=>row.pressure===pressure?{...row,...extra}:row);

describe('Streckenbriefing: fehlende und ungültige Profile',()=>{
 it('describes a complete calm route without hazards or gaps',()=>{
  const data=route(calm),overview=routeOverview(data,hazardRuns(data));
  expect(hazardRuns(data)).toEqual([]);expect(verticalHazardRuns(data)).toEqual([]);expect(overview).toMatchObject({missingProfile:false,missingVertical:false,maxWind:10,meanCloud:0});
 });
 it('notices a missing level above the flight level for the vertical statement only',()=>{
  for(const gap of [{humidity:null},{windSpeed:null},{height:null}]){const data=route(replace(500,gap));expect(routeOverview(data,[])).toMatchObject({missingProfile:false,missingVertical:true})}
 });
 it('gives no wind or cloud figure where the route has none',()=>{
  const data=route(calm.map(row=>({...row,windSpeed:null,cloud:null})));expect(routeOverview(data,[])).toMatchObject({missingProfile:true,maxWind:null,meanCloud:null});
  // The mean covers known points only: a gap is not a clear sky.
  const part=route(replace(700,{cloud:80}).map(row=>row.pressure===800?{...row,cloud:80}:row));part.points[1]=point(calm.map(row=>({...row,cloud:null})),{fraction:.5});expect(routeOverview(part,[]).meanCloud).toBe(80);
 });
 it('refuses heights that do not rise with falling pressure',()=>{
  const broken=replace(700,{height:1500});expect(flightTargetHeightHft(point(broken),80)).toBeNull();expect(flightProfileValue(point(broken),80,'windSpeed')).toBeNull();
  const storm=broken.map((row,i)=>({...row,windSpeed:i%2?110:0}));expect(verticalHazardRuns(route(storm))).toEqual([]);expect(routeOverview(route(storm),[])).toMatchObject({missingProfile:true,missingVertical:true});
 });
 it('takes no shear from levels below the terrain, and keeps real shear above it',()=>{
  const below=calm.map(row=>row.pressure>=800?{...row,windSpeed:110}:row),kinds=(levels:CrossLevel[],elevation:number)=>hazardRuns(route(levels,{elevation},80)).map(run=>run.kind);
  expect(kinds(below,2100)).not.toContain('turbulence');expect(kinds(below,50)).toContain('turbulence');
 });
});
describe('Streckenbriefing: Schichten',()=>{
 const wet={humidity:96,cloud:90,temperature:-5};
 it('says that a band has gaps instead of filling them',()=>{
  const split=verticalHazardRuns(route(replace(900,wet).map(row=>row.pressure===700?{...row,...wet}:row))),solid=verticalHazardRuns(route(calm.map(row=>[900,800,700].includes(row.pressure)?{...row,...wet}:row)));
  for(const kind of ['cloud','icing'])expect([split,solid].map(runs=>runs.find(run=>run.kind===kind)!.detail.includes('nicht durchgehend'))).toEqual([true,false]);
 });
 it('does not write an unknown cloud amount as 0 %',()=>{
  const damp=verticalHazardRuns(route(replace(800,{...wet,cloud:null}))),single=hazardRuns(route(calm.map(row=>({...row,...wet,cloud:null}))));
  for(const run of [...damp,...single])expect(run.detail).not.toMatch(/Wolken 0 %|max\. 0 %/);expect(damp.find(run=>run.kind==='cloud')!.detail).toContain('Feuchte');expect(single.find(run=>run.kind==='icing')!.detail).toContain('RH 96 %');
 });
});
describe('Streckenbriefing: Gültigkeitszeit',()=>{
 const at=(validTime:string,stormy=true)=>{const data=route(calm,{validTime,weatherCode:stormy?95:1,precipitation:2,corridorSamples:[{offsetKm:10,latitude:50,longitude:8,elevation:50,validTime,precipitation:2,weatherCode:95,cape:900,visibility:9000,levels:calm}]});return timeBoundRoute(data)};
 it('keeps values of the hour that is flown, also where the service sends UTC without a zone',()=>{
  for(const time of ['2027-01-01T12:00','2027-01-01T12:00:00Z'])expect(at(time).points.map(p=>p.precipitation)).toEqual([2,2,2]);
 });
 it('drops values of another time instead of describing the flight with them',()=>{
  for(const time of ['2027-01-01T06:00','2027-01-01T18:00','','keine Zeit']){const data=at(time);expect(data.points.every(p=>p.precipitation===null&&p.weatherCode===null&&!p.levels.length&&!p.corridorSamples!.some(c=>c.levels.length||c.weatherCode!==null))).toBe(true);expect(hazardRuns(data)).toEqual([]);expect(routeOverview(data,[])).toMatchObject({missingProfile:true,missingVertical:true})}
 });
 it('judges every route point on its own',()=>{const data=route(calm,{validTime:'2027-01-01T11:00'});data.endTime='2027-01-01T17:00:00Z';expect(timeBoundRoute(data).points.map(p=>p.levels.length>0)).toEqual([true,false,false])});
});
