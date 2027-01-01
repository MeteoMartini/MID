import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {formatTwinReferenceReadout} from '../../src/twinReferenceReadout';
import {buildForecastVerificationReport,defaultTwinSiteProfile,exportForecastVerificationArchive,importForecastVerificationArchive,readTwinSiteProfile,recordForecastCapture,updateTwinSiteProfile} from '../../src/forecastVerification';
import {weatherTwinLocationKey} from '../../src/weatherTwinLocationIdentity';
import * as twinIdentity from '../../src/weatherTwinLocationIdentity';
import type {Day} from '../../src/weather';

afterEach(()=>{vi.unstubAllGlobals();vi.useRealTimers()});

describe('Wetterzwilling · weltweite Standort- und Höhenbindung',()=>{
 const low={id:1,name:'Standort',latitude:47,longitude:11,elevation:500};
 function storage(){const rows=new Map<string,string>();vi.stubGlobal('localStorage',{get length(){return rows.size},key:(index:number)=>[...rows.keys()][index]??null,getItem:(key:string)=>rows.get(key)??null,setItem:(key:string,value:string)=>rows.set(key,value)});vi.stubGlobal('window',{dispatchEvent:()=>true});return rows}
 it('keeps profiles at the same XY and different target heights separate',()=>{
  storage();
  const first=readTwinSiteProfile('47.00000:11.00000',low);
  const high=readTwinSiteProfile('47.00000:11.00000',{...low,elevation:3000});
  expect(first.elevation).toBe(500);
  expect(high.elevation).toBe(3000);
  expect(first.locationKey).not.toBe(high.locationKey);
 });
 it('keeps unknown height distinct from a measured sea-level or negative elevation',()=>{
  expect(defaultTwinSiteProfile('unknown',{...low,elevation:undefined}).elevation).toBeNull();
  expect(defaultTwinSiteProfile('zero',{...low,elevation:0}).elevation).toBe(0);
  expect(defaultTwinSiteProfile('negative',{...low,elevation:-430}).elevation).toBe(-430);
 });
 it('preserves an old unbound profile without silently reusing its manual settings',()=>{
  const rows=storage(),key='mid:weather-twin:profile:v1:47.00000:11.00000',legacy=JSON.stringify({...defaultTwinSiteProfile('47.00000:11.00000',low),manual:true,elevation:500});rows.set(key,legacy);
  const high=readTwinSiteProfile('47.00000:11.00000',{...low,elevation:3000});
  expect(high.elevation).toBe(3000);expect(high.manual).toBe(false);expect(rows.get(key)).toBe(legacy);
  updateTwinSiteProfile('47.00000:11.00000',{...low,elevation:3000},{terrain:'valley'});
  expect(readTwinSiteProfile('47.00000:11.00000',low).terrain).not.toBe('valley');
 });
 it('distinguishes known, missing and explicit datum heights around the world',()=>{
  for(const [latitude,longitude,elevation] of [[-33.86,151.2,58],[-16.5,-68.15,3640],[27.99,86.93,8848],[-90,0,2835],[31.5,35.5,-430]]){
   const point={latitude,longitude,elevation};
   expect(weatherTwinLocationKey(point)).not.toBe(weatherTwinLocationKey({...point,elevation:0}));
   expect(weatherTwinLocationKey({...point,elevation:undefined})).not.toBe(weatherTwinLocationKey({...point,elevation:0}));
   expect(weatherTwinLocationKey({...point,elevationDatum:'ellipsoid'})).not.toBe(weatherTwinLocationKey({...point,elevationDatum:'EGM96'}));
  }
  expect(weatherTwinLocationKey({...low,longitude:180})).toBe(weatherTwinLocationKey({...low,longitude:-180}));
  for(const value of [91,-91,NaN,Infinity])expect(weatherTwinLocationKey({...low,latitude:value})).toBe('');
 });
 it('archives new captures separately by height while retaining unbound archive bytes',async()=>{
  const rows=storage(),rawKey='mid:forecast-verification:v3:legacy-xyz-captures';
  const legacy=JSON.stringify({version:3,updatedAt:'2026-01-01T00:00:00Z',captures:[],references:[],observations:[]});rows.set(rawKey,legacy);
  vi.useFakeTimers({toFake:['Date']});vi.setSystemTime(new Date('2026-12-28T00:00:00Z'));
  const day={date:'2026-12-29',max:10,min:0,precipitation:0,precipitationProbability:0,code:0} as Day;
  const point={...low,latitude:-16.5,longitude:-68.15,timezone:'America/La_Paz'},high={...point,elevation:4000};
  recordForecastCapture('legacy-xyz-captures',[day],[],point);recordForecastCapture('legacy-xyz-captures',[day],[],high);
  const exported=await exportForecastVerificationArchive();
  for(const place of [point,high]){const key=weatherTwinLocationKey(place);expect(exported.locations[key]?.captures).toHaveLength(1);expect(exported.locations[key].captures[0].siteKey).toBe(key)}
  expect(exported.locations['legacy-xyz-captures']).toBeDefined();expect(rows.get(rawKey)).toBe(legacy);
 });
 it('does not qualify imported captures without the exact site binding',async()=>{
  storage();vi.useFakeTimers({toFake:['Date']});vi.setSystemTime(new Date('2026-12-28T00:00:00Z'));
  const point={...low,latitude:-34.5,longitude:18.5,timezone:'UTC'},key=weatherTwinLocationKey(point);
  const prediction={id:'best_match',label:'Best Match',max:20,min:10,precipitation:0,probability:0};
  const capture={id:'frozen',targetDate:'2026-12-24',issuedAt:'2026-12-23T11:00:00Z',leadHours:25,timezone:'UTC',predictions:[prediction]};
  const reference={date:'2026-12-24',max:20,min:10,precipitation:null,kind:'measured',source:'station',quality:1,coverageHours:24,sources:[{id:'station',label:'station',kind:'measured',quality:1}]};
  const bundle={schema:'mid-weather-twin-archive',version:1,locations:{[key]:{version:3,updatedAt:'2026-12-27T00:00:00Z',captures:[capture],references:[reference],observations:[]}}} as any;
  await importForecastVerificationArchive(bundle);expect(buildForecastVerificationReport(key,[],[],point).samples).toBe(0);
  bundle.locations[key].captures=[{...capture,id:'wrong-height',siteKey:weatherTwinLocationKey({...point,elevation:3000})}];
  await importForecastVerificationArchive(bundle);expect(buildForecastVerificationReport(key,[],[],point).samples).toBe(0);
  bundle.locations[key].captures=[{...capture,id:'qualified',siteKey:key}];await importForecastVerificationArchive(bundle);
  expect(buildForecastVerificationReport(key,[],[],point).samples).toBe(1);
 });
 it('invalidates retained App weather even for a nearby height change',()=>{
  const source=readFileSync(new URL('../../src/App.tsx',import.meta.url),'utf8').split('\n').find(line=>line.startsWith(' function setLoc('))!;
  const changes:string[]=[],context:any={loc:low,normalizeLocation:(v:unknown)=>v,locationsNearlyEquivalent:()=>true,locationsShallowEqual:()=>false,weatherTwinLocationKey,persistSelectedLocation:()=>{},abortAllRequests:()=>{},instantCachedCoreForecast:()=>null,seq:{current:0},selectedDateRef:{current:''},loadedSurface:{current:{requestedKey:weatherTwinLocationKey(low),resolvedKey:weatherTwinLocationKey(low)}}};
  for(const name of new Set(source.match(/set[A-Z]\w*/g)))if(name!=='setLoc')context[name]=()=>changes.push(name);
  for(const name of new Set([...source.matchAll(/(\w+)\.current/g)].map(match=>match[1])))context[name]??={current:null};
  runInNewContext(stripTypeScriptTypes(source)+';setLoc',context)({...low,elevation:600},false);
  expect(changes).toContain('setW');
 });
 it('reloads a changed requested height without re-fetching implicit DEM resolution',()=>{
  const choose=(twinIdentity as any).weatherTwinRequestKey;
  expect(choose).toBeTypeOf('function');
  const unknown={...low,elevation:undefined},requestedKey=weatherTwinLocationKey(unknown),resolvedKey=weatherTwinLocationKey(low),loaded={requestedKey,resolvedKey};
  expect(choose(low,loaded)).toBe(requestedKey);
  expect(choose({...low,elevation:600},loaded)).toBe(weatherTwinLocationKey({...low,elevation:600}));
 });
 it('does not reuse startup requests across different target heights',()=>{
  const source=readFileSync(new URL('../../src/startupPreload.ts',import.meta.url),'utf8').split('\n').find(line=>line.startsWith('function locationKey('))!;
  const key=runInNewContext(stripTypeScriptTypes(source)+';locationKey',{weatherTwinLocationKey});
  expect(key(low)).not.toBe(key({...low,elevation:600}));
 });
 it('keeps the load dependency stable during a forced refresh after DEM resolution',()=>{
  const source=readFileSync(new URL('../../src/App.tsx',import.meta.url),'utf8').match(/loadedSurface\.current=([^;]+);setW\(fw\)/)![0].replace(';setW(fw)','');
  const requestedKey=weatherTwinLocationKey({...low,elevation:undefined}),loadedSurface={current:{requestedKey,resolvedKey:weatherTwinLocationKey(low)}};
  runInNewContext(source,{loc:low,fw:{elevation:500},loadedSurface,...twinIdentity});
  expect(loadedSurface.current.requestedKey).toBe(requestedKey);
 });
 it('does not reuse canonical event hours from a different target height or datum',()=>{
  const source=readFileSync(new URL('../../src/eventWeatherEngine.ts',import.meta.url),'utf8').split('\n').find(line=>line.startsWith('function sameForecastLocation('))!;
  const same=runInNewContext(stripTypeScriptTypes(source)+';sameForecastLocation',{weatherTwinLocationKey});
  expect(same(low,{...low,elevation:3000})).toBe(false);
  expect(same({...low,elevation:undefined},{...low,elevation:0})).toBe(false);
  expect(same({...low,elevationDatum:'EGM96'},{...low,elevationDatum:'ellipsoid'})).toBe(false);
  expect(same(low,{...low})).toBe(true);
 });
 it('ignores a manually requested profile that resolves after the target changes',async()=>{
  const source=readFileSync(new URL('../../src/ForecastVerificationPanel.tsx',import.meta.url),'utf8').split('\n').find(line=>line.startsWith(' const rederiveProfile='))!;
  let resolve!:(profile:any)=>void;const pending=new Promise(done=>{resolve=done}),changes:any[]=[],key=weatherTwinLocationKey(low),activeLocationKey={current:key};
  const handler=runInNewContext(stripTypeScriptTypes(source)+';rederiveProfile',{locationKey:key,location:low,activeLocationKey,manualProfileRequest:{current:null},AbortController,refreshTwinSiteProfileInference:()=>pending,setProfileBusy:()=>{},setError:()=>{},setProfile:(value:any)=>changes.push(value),refreshReport:()=>changes.push('report')});
  handler();activeLocationKey.current=weatherTwinLocationKey({...low,elevation:3000});resolve({locationKey:key,elevation:500});await pending;await Promise.resolve();
  expect(changes).toEqual([]);
 });
});

describe('MID PDF Audit · independent observed reference does not display NaN or fictitious zero',()=>{
 it('renders a gust-only archived observation day explicitly as two measurement gaps',()=>{
  expect(formatTwinReferenceReadout({max:NaN,min:NaN,precipitation:NaN}))
   .toBe('Temperatur nicht gemessen · Niederschlag nicht gemessen');
 });
 it('distinguishes a genuinely observed 0 mm from missing precipitation',()=>{
  expect(formatTwinReferenceReadout({max:14,min:5,precipitation:0}))
   .toBe('5–14 °C · 0 mm');
  expect(formatTwinReferenceReadout({max:14,min:5,precipitation:null}))
   .toBe('5–14 °C · Niederschlag nicht gemessen');
 });
 it('keeps real rain visible when minimum or maximum temperature is missing',()=>{
  expect(formatTwinReferenceReadout({max:null,min:4,precipitation:2}))
   .toBe('Temperatur nicht gemessen · 2 mm');
  expect(formatTwinReferenceReadout({max:11,min:null,precipitation:0}))
   .toBe('Temperatur nicht gemessen · 0 mm');
 });
 it('rejects unphysical and JavaScript-coercible strings without inventing observations',()=>{
  expect(formatTwinReferenceReadout({max:2,min:12,precipitation:-1}))
   .toBe('Temperatur nicht gemessen · Niederschlag nicht gemessen');
  expect(formatTwinReferenceReadout({max:'15',min:5,precipitation:'0'}))
   .toBe('Temperatur nicht gemessen · Niederschlag nicht gemessen');
 });
 it('preserves valid temperature and extreme precipitation readings unmodified',()=>{
  const result=formatTwinReferenceReadout({max:46,min:-28.5,precipitation:250});
  expect(result).toContain('-29 bis 46 °C');
  expect(result).toContain('250 mm');
  expect(result).not.toContain('nicht gemessen');
 });
 it('uses the formatter on the existing responsive React surface and keeps source provenance',()=>{
  const code=readFileSync(new URL('../../src/ForecastVerificationPanel.tsx',import.meta.url),'utf8');
  expect(code).toContain("import {formatTwinReferenceReadout} from './twinReferenceReadout'");
  expect(code).toContain('value:formatTwinReferenceReadout(latest.reference),meta:latest.reference.source');
  expect(code).not.toContain('Math.round(latest.reference.min)');
  expect(code).not.toContain("formatWeatherValue(latest.reference.precipitation,'precipitation')");
 });
});
