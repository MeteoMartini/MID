import {beforeEach,describe,expect,it,vi} from 'vitest';
import {loadEventFlightHazards,normalizeEventFlightHazardSummary} from '../../src/eventAviation';
import {compareEventPlans,normalizeEventCenterRecord,normalizeStoredFlightPlan} from '../../src/eventCenter';

const boundary=vi.hoisted(()=>({fetch:vi.fn(),fusion:vi.fn(),receipt:vi.fn()}));
vi.mock('../../src/workerClient',()=>({workerBaseCandidates:()=>['https://fixture.invalid'],fetchWorkerJson:(...args:unknown[])=>boundary.fetch(...args),fetchWorkerJsonWithEvidence:(...args:unknown[])=>boundary.receipt(...args)}));
vi.mock('../../src/forecastFusion',()=>({loadForecastFusion:(...args:unknown[])=>boundary.fusion(...args)}));
vi.mock('../../src/openMeteoGuard',()=>({guardedOpenMeteoFetch:()=>{throw new Error('Unexpected provider fetch')}}));

const start=Date.parse('2026-12-31T10:00:00Z'),end=start+30*60_000;
const official=(level:'watch'|'caution'='caution')=>({kind:'ceiling',label:'Wolkenuntergrenze',level,detail:'TAF FIXTURE · Wolkenuntergrenze 300 ft',source:'TAF FIXTURE',value:300,unit:'ft'});
let serial=0;
function configure(height:number|null|undefined,signal=official(),visibility=12000,profileMode:'missing'|'complete'|'partial'='missing'){
 const hourly:Record<string,(number|null)[]>={time:[start/1000],visibility:[visibility],wind_gusts_10m:[4],weather_code:[0],cape:[0],lifted_index:[2],convective_inhibition:[0],cloud_cover_low:[0]};
 if(profileMode!=='missing')for(const [index,pressure] of [1000,925,850,700,500,300].entries()){
  for(const [key,value] of Object.entries({geopotential_height:1000+index*1000,temperature:15-index*3,relative_humidity:40,cloud_cover:20,wind_speed:5,wind_direction:90}))hourly[`${key}_${pressure}hPa`]=[profileMode==='partial'&&key==='relative_humidity'&&index===2?null:value];
 }
 boundary.fusion.mockResolvedValue({weatherHours:height===undefined?[]:[{epoch:start,rucCeilingM:height}]});
 boundary.fetch.mockImplementation(async (mode:string)=>{
  if(mode==='aviation-hazards')return{signals:[signal],sources:[{id:'taf',label:signal.source,status:'used'}],checkedAt:new Date().toISOString()};
  if(mode==='meteogram')return{modelLabel:'FIXTURE',data:{hourly}};
  throw new Error('Unexpected worker mode');
 });
 return loadEventFlightHazards(48+(++serial)*.025,7,0,start,end,undefined,'DE');
}

describe('Event-Flugwetter: amtliches Signal bleibt unabhängig von lokalem Modell',()=>{
 beforeEach(()=>{vi.clearAllMocks();boundary.receipt.mockReset().mockImplementation(async (...args:unknown[])=>({data:await boundary.fetch(...args),receivedAt:Date.now(),cache:'network'}))});
 it.each([0,20])('verwirft %i m lokale inkohärente Untergrenze ohne amtliches caution zu löschen',async height=>{
  const result=await configure(height);
  expect(result.ceilingMinFt).toBeNull();
  expect(result.overall).toBe('caution');
  expect(result.items.find(x=>x.id==='ceiling')).toMatchObject({level:'caution',source:'TAF FIXTURE',value:300,official:true});
  expect(result.officialSignals).toEqual([official()]);
  expect(normalizeEventFlightHazardSummary(result)).toEqual(result);
 });
 it('behält schwächeres amtliches watch wenn lokales caution inkohärent ist',async()=>{
  const result=await configure(20,official('watch'));
  expect(result.overall).toBe('watch');
  expect(result.items.find(x=>x.id==='ceiling')).toMatchObject({level:'watch',source:'TAF FIXTURE',value:300,official:true});
 });
 it('behält lokale plausible Warnstufe und unabhängige amtliche Herkunft',async()=>{
  const result=await configure(20,official('watch'),900);
  expect(result.overall).toBe('caution');
  expect(result.ceilingMinFt).toBeCloseTo(65.6168);
  expect(result.officialSignals).toEqual([official('watch')]);
 });
 it('behandelt null als nicht verfügbares RUC-Feld, nicht 0',async()=>{
  const result=await configure(null);
  expect(result.sources?.find(x=>x.id==='dwd-ruc-ceiling')?.status).toBe('unavailable');
  expect(result.overall).toBe('caution');
 });
 it('verwendet exakt die Zeit- und Raumparameter des gemeinsamen Worker-Caches',async()=>{
  await configure(0);
  const [mode,params,options]=boundary.receipt.mock.calls[0];
  expect(mode).toBe('aviation-hazards');
  expect(params).toMatchObject({start:new Date(start).toISOString(),end:new Date(end).toISOString(),lon:7});
  expect(options.cacheKey).toBeUndefined();
  expect(options.maxAgeMs).toBe(10*60_000);
  expect(options.staleIfErrorMs).toBe(60*60_000);
 });
 it('macht stale-if-error nicht zu einer aktuellen amtlichen Meldung',async()=>{
  const now=Date.now(),age=59*60_000;
  boundary.receipt.mockResolvedValueOnce({data:{signals:[official()],sources:[{id:'taf',label:'TAF FIXTURE',status:'used'}],checkedAt:new Date(now-age).toISOString()},receivedAt:now-age,cache:'stale-if-error'});
  const result=await configure(undefined);
  expect(result.officialEvidenceState).toBe('stale');
  expect(result.officialSignalCount).toBe(0);
  expect(result.previousOfficialSignals).toEqual([official()]);
  expect(result.sources?.find(x=>x.id==='taf')?.status).toBe('unavailable');
 });
 it('verwirft fehlerhaftes historisches Signal vor der Darstellung',async()=>{
  const now=Date.now(),age=59*60_000;
  boundary.receipt.mockResolvedValueOnce({data:{signals:[null],sources:[{id:'taf',label:'TAF FIXTURE',status:'used'}],checkedAt:new Date(now-age).toISOString()},receivedAt:now-age,cache:'stale-if-error'});
  const result=await configure(undefined);
  expect(result.officialEvidenceState).toBe('unavailable');
  expect(result.previousOfficialSignals).toBeUndefined();
  expect(result.officialSignalCount).toBe(0);
 });
 it('akzeptiert keine unzeitgestempelte amtliche Antwort als current',async()=>{
  boundary.receipt.mockResolvedValueOnce({data:{signals:[official()],sources:[{id:'taf',label:'TAF FIXTURE',status:'used'}]},receivedAt:Date.now(),cache:'network'});
  const result=await configure(undefined);
  expect(result.officialEvidenceState).toBe('unavailable');
  expect(result.officialSignalCount).toBe(0);
 });
 it('ein WAFS-Platzhalter außerhalb des Gültigkeitsfensters ist keine Entwarnung',async()=>{
  boundary.receipt.mockResolvedValueOnce({data:{signals:[],sources:[{id:'icao-sigmet',label:'SIGMET',status:'unavailable'},{id:'wafs-sigwx',label:'WAFS',status:'available',detail:'außerhalb F06–F48 bzw. kein passender Gültigkeitstermin'}],checkedAt:new Date().toISOString()},receivedAt:Date.now(),cache:'network'});
  const result=await configure(undefined);
  expect(result.officialEvidenceState).toBe('unavailable');
 });
 it('behält gültige amtliche Hinweise bei teilweisem Quellenausfall',async()=>{
  boundary.receipt.mockResolvedValueOnce({data:{signals:[official()],sources:[{id:'taf',label:'TAF FIXTURE',status:'used'},{id:'icao-sigmet',label:'SIGMET',status:'unavailable'}],checkedAt:new Date().toISOString()},receivedAt:Date.now(),cache:'network'});
  const result=await configure(undefined);
  expect(result.officialEvidenceState).toBe('partial');
  expect(result.overall).toBe('caution');expect(result.officialSignalCount).toBe(1);
 });
 it('bewertet einen zuvor aktuellen gespeicherten Flugwettercheck nach Fristablauf nicht weiterhin grün',async()=>{
  boundary.receipt.mockResolvedValueOnce({data:{signals:[],sources:[{id:'taf',label:'TAF FIXTURE',status:'available'}],checkedAt:new Date().toISOString()},receivedAt:Date.now(),cache:'network'});
  const hazards=await configure(1000,official(),12000,'complete'),record=normalizeEventCenterRecord({id:'flight',location:{name:'FIXTURE',latitude:50,longitude:7},activity:'flight',date:'2027-01-01',plan:{activity:'flight',summary:{flightHazards:hazards},advice:{status:'good',headline:'Flugmeteorologisch unauffällig',summary:'Keine markante Einschränkung',tips:[],behavior:[]}}});
  expect(record?.plan?.advice.status).toBe('good');
  expect(hazards.assessmentComplete).toBe(true);
  expect(normalizeStoredFlightPlan(record?.plan??null)?.advice.status).toBe('good');
  expect(normalizeStoredFlightPlan(record?.plan??null,(hazards.officialValidUntil??0)+1)?.advice.status).toBe('watch');
 });
 it.each(['missing','partial'] as const)('kennzeichnet %s Druckniveau-Abdeckung ohne falsche Entwarnung',async mode=>{
  const result=await configure(1000,official(),12000,mode);
  expect(result.assessmentComplete).toBe(false);
  for(const id of ['icing','turbulence','cat'])expect(result.items.find(x=>x.id===id)).toMatchObject({assessmentComplete:false,level:'none',detail:expect.stringMatching(/keine Entwarnung/)});
  expect(result.overall).toBe('caution'); // official signal remains independently positive
 });
 it('erhält nullwertige RUC-Höhe als unbekannt ohne belegte Abdeckung',async()=>{
  const result=await configure(null);
  expect(result.items.find(x=>x.id==='ceiling')?.assessmentComplete).toBe(false);
  expect(result.assessmentComplete).toBe(false);
 });
 it('markiert relevante nicht konfigurierte nationale Quelle als teilweise verfügbar',async()=>{
  boundary.receipt.mockResolvedValueOnce({data:{signals:[official()],sources:[{id:'taf',label:'TAF FIXTURE',status:'used'},{id:'knmi-aviation',label:'KNMI',status:'not-configured'}],checkedAt:new Date().toISOString()},receivedAt:Date.now(),cache:'network'});
  const result=await configure(undefined);
  expect(result.officialEvidenceState).toBe('partial');
  expect(result.officialSignalCount).toBe(1);
 });
 it('verwirft nicht einem bestätigten Quellabruf zuordenbare Signalherkunft',async()=>{
  boundary.receipt.mockResolvedValueOnce({data:{signals:[official()],sources:[{id:'icao-sigmet',label:'SIGMET',status:'used'}],checkedAt:new Date().toISOString()},receivedAt:Date.now(),cache:'network'});
  const result=await configure(undefined);
  expect(result.officialEvidenceState).toBe('unavailable');
  expect(result.officialSignalCount).toBe(0);
 });
 it('bindet tatsächliche KNMI-Lieferantenaliase und behält übrige gültige amtliche Signale',async()=>{
  boundary.receipt.mockResolvedValueOnce({data:{signals:[official(),{...official('watch'),kind:'icing',source:'KNMI · AIRMET'}, {...official(),source:'nicht zuordenbar'}],sources:[{id:'taf',label:'TAF FIXTURE',status:'used'},{id:'knmi-airmet',label:'KNMI · AIRMET Amsterdam FIR',status:'used'}],checkedAt:new Date().toISOString()},receivedAt:Date.now(),cache:'network'});
  const result=await configure(undefined);
  expect(result.officialEvidenceState).toBe('partial');
  expect(result.officialSignals?.map(item=>item.source)).toEqual(['TAF FIXTURE','KNMI · AIRMET']);
  expect(result.overall).toBe('caution');
 });
 it.each(['lowSecond','invalidRuc','midpoint','cinMissing','cinPresent'] as const)('prüft Zeitbindung von RUC und Konvektionsgrößen: %s',async scenario=>{
  const hourly:Record<string,(number|null)[]>={time:[start/1000,(start+3600_000)/1000],visibility:[12000,12000],wind_gusts_10m:[4,4],weather_code:[0,0],cape:[0,0],lifted_index:[2,2],convective_inhibition:[0,0],cloud_cover_low:[0,0]};
  for(const [index,pressure] of [1000,925,850,700,500,300].entries())for(const [key,value] of Object.entries({geopotential_height:1000+index*1000,temperature:15-index*3,relative_humidity:40,cloud_cover:20,wind_speed:5,wind_direction:90}))hourly[`${key}_${pressure}hPa`]=[value,value];
  if(scenario==='lowSecond'||scenario==='invalidRuc'){hourly.geopotential_height_1000hPa[1]=220;hourly.relative_humidity_1000hPa[1]=95;hourly.cloud_cover_1000hPa[1]=80;hourly.cloud_cover_low[1]=85;hourly.visibility[1]=4000;}
  if(scenario==='cinMissing'||scenario==='cinPresent'){hourly.cape[0]=1000;hourly.lifted_index[0]=-3;hourly.convective_inhibition[0]=scenario==='cinMissing'?null:30;}
  boundary.fusion.mockResolvedValue({weatherHours:[{epoch:scenario==='midpoint'?start+30*60_000:start,rucCeilingM:scenario==='invalidRuc'?0:1100}]});
  boundary.fetch.mockImplementation(async (mode:string)=>{if(mode==='meteogram')return{modelLabel:'FIXTURE',data:{hourly}};throw new Error('Unexpected worker mode')});
  boundary.receipt.mockResolvedValueOnce({data:{signals:[],sources:[{id:'taf',label:'TAF FIXTURE',status:'available'}],checkedAt:new Date().toISOString()},receivedAt:Date.now(),cache:'network'});
  const result=await loadEventFlightHazards(48+(++serial)*.025,7,0,start,start+3600_000,undefined,'DE');
  if(scenario==='lowSecond')expect(result.items.find(x=>x.id==='ceiling')).toMatchObject({level:'caution',source:'MID-Druckniveau-Diagnose',assessmentComplete:true});
  if(scenario==='invalidRuc')expect(result.items.find(x=>x.id==='ceiling')).toMatchObject({level:'caution',source:'MID-Druckniveau-Diagnose',assessmentComplete:false});
  if(scenario==='midpoint')expect(result.items.find(x=>x.id==='ceiling')?.assessmentComplete).toBe(false);
  if(scenario==='cinMissing')expect(result.items.find(x=>x.id==='thunderstorm')).toMatchObject({level:'watch',assessmentComplete:false});
  if(scenario==='cinPresent')expect(result.items.find(x=>x.id==='thunderstorm')?.level).toBe('caution');
 });
 it('markiert alte gespeicherte positive Signalanzahl ohne neue Herkunft als erneut zu prüfen',()=>{
  const record=normalizeEventCenterRecord({id:'flight',location:{name:'FIXTURE',latitude:50,longitude:7},activity:'flight',date:'2027-01-01',plan:{activity:'flight',summary:{flightHazards:{available:true,overall:'none',items:[{id:'ceiling',label:'Wolkenuntergrenze',level:'none',detail:'nicht belastbar'}],source:'FIXTURE',officialSignalCount:1}},advice:{status:'good',headline:'Flugmeteorologisch unauffällig',summary:'Keine markante Einschränkung',tips:[],behavior:[]}}});
  expect(record?.plan?.advice.status).toBe('good'); // raw comparison must not mutate on read
  const presentation=normalizeStoredFlightPlan(record?.plan??null);
  expect(presentation?.advice.status).toBe('watch');
  expect(presentation?.advice.headline).toMatch(/erneut prüfen/i);
  expect(presentation?.summary.flightHazards?.items[0].level).toBe('none');
  expect(compareEventPlans(record?.plan,record!.plan!).level).toBe('none');
 });
});
