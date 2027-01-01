import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
// The shipped worker runs unchanged; only the HTTP boundary is controlled.
// @ts-expect-error shipped JavaScript bundle without declarations
import worker from '../../worker.js';

const NOW=Date.parse('2026-12-24T21:30:00Z'),UNTIL='2026-12-25T23:00:00Z';
type Route=[RegExp,()=>Response];
const down=()=>{throw new TypeError('Ausfall')};
const xml=(body:string)=>()=>new Response(body,{status:200});
const data=(body:unknown)=>()=>Response.json(body);
async function warnings(query:Record<string,string>,routes:Route[]){
 vi.stubGlobal('fetch',vi.fn(async(input:RequestInfo|URL)=>{const url=String(input instanceof Request?input.url:input),route=routes.find(([pattern])=>pattern.test(url));if(!route)throw new TypeError(`Nicht vorgesehen: ${url}`);return route[1]()}));
 const response=await worker.fetch(new Request(`https://mid.test/?mode=alerts&${new URLSearchParams(query)}`),{},{waitUntil(){}});
 return{status:response.status,body:await response.json() as any};
}

const at={lat:'47.58',lon:'12.17',country:'AT',name:'Kufstein',region:'Tirol',district:'Kufstein'};
const area={featureId:'f1',name:'Kufstein',bb:[[11.75,47.32],[12.36,47.75]]},hazard={featureId:'f1',typeId:10,levelId:2};
const hazards=data({areas:[area],hazards:[hazard]}),calm=data({areas:[],hazards:[]});
const detail=data({warnings:[{id:'w1',featureId:'f1',name:'Kufstein',typeId:10,levelId:2,headline:{de:'Regenwarnung'},description:{de:'Text'},startDate:'2026-12-24T11:00:00Z',endDate:UNTIL}]});
const entry=(severity:string)=>`<entry><cap:areaDesc>Kufstein</cap:areaDesc><cap:event>Rainwarning</cap:event><cap:expires>${UNTIL}</cap:expires><cap:severity>${severity}</cap:severity><cap:status>Actual</cap:status><cap:identifier>w1</cap:identifier><link type="application/cap+xml" href="https://feeds.meteoalarm.org/api/v1/warnings/feeds-austria/w1"/><title>Rain Warning</title></entry>`;
const feed=(body='')=>xml(`<feed xmlns:cap="urn:oasis:names:tc:emergency:cap:1.2">${body}</feed>`);
const FEED=/legacy-atom/,LINK=/\/api\/v1\/warnings\/feeds/,HAZARDS=/live\/hazards/,DETAIL=/live\/features/,TILE=/\.mvt/;

describe('MeteoAlarm: Ausfall ist keine Entwarnung',()=>{
 beforeEach(()=>{vi.useFakeTimers({toFake:['Date'],now:NOW})});afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals()});
 it('bestätigt Warnfreiheit nur mit vollständigen Quellen',async()=>{
  const{status,body}=await warnings(at,[[FEED,feed()],[HAZARDS,calm],[TILE,down]]);
  expect(status).toBe(200);expect(body.alerts).toEqual([]);expect(body.provider).toBe('MeteoAlarm / nationale Wetterbehörde');
 });
 it.each<[string,Route[]]>([
  ['Feed und Gebietsabfrage fallen aus',[[FEED,down],[HAZARDS,down],[TILE,down]]],
  ['nur die Gebietsabfrage fällt aus',[[FEED,feed()],[HAZARDS,down],[TILE,down]]],
  ['nur der Feed fällt aus',[[FEED,down],[HAZARDS,calm],[TILE,down]]],
  ['Gefahr bekannt, Meldungstext fehlt',[[FEED,down],[HAZARDS,hazards],[TILE,down],[DETAIL,down]]],
  ['Gebietsliste ohne Inhalt',[[FEED,feed()],[HAZARDS,data({})],[TILE,down]]],
 ])('meldet Ausfall: %s',async(_name,routes)=>{const{status,body}=await warnings(at,routes);expect(status).toBe(502);expect(body.error).toBeTruthy()});
 it('zeigt bekannte Warnungen bei Teilausfall und benennt die Lücke',async()=>{
  const{status,body}=await warnings(at,[[FEED,down],[HAZARDS,hazards],[TILE,down],[DETAIL,detail]]);
  expect(status).toBe(200);expect(body.alerts.map((alert:any)=>[alert.headline,alert.level])).toEqual([['Regenwarnung','orange']]);expect(body.provider).toContain('Abruf unvollständig');
 });
 it.each([['Moderate','yellow'],['Severe','orange'],['Extreme','red']])('hebt die Stufe %s im Indexeintrag nicht an',async(severity,level)=>{
  const{body}=await warnings(at,[[FEED,feed(entry(severity))],[LINK,down],[HAZARDS,hazards],[TILE,down],[DETAIL,down]]);
  expect(body.alerts.map((alert:any)=>alert.level)).toEqual([level]);
 });
});

const de={lat:'47.60',lon:'10.41',country:'DE',name:'Wertach',region:'Bayern',district:'Oberallgäu'};
const ring=(south:number,west:number,north:number,east:number)=>`${south},${west} ${south},${east} ${north},${east} ${north},${west} ${south},${west}`;
const cap=(id:number,event:string,polygon:string,extra='',exclude='')=>`<alert xmlns="urn:oasis:names:tc:emergency:cap:1.2"><identifier>d${id}</identifier><sent>2026-12-24T18:00:00Z</sent><status>Actual</status><msgType>Alert</msgType><info><language>de-DE</language><event>${event}</event><severity>Moderate</severity><expires>${UNTIL}</expires><headline>Amtliche WARNUNG vor ${event}</headline><description>Text</description><area><areaDesc>polygonal event area</areaDesc><polygon>${polygon}</polygon>${exclude?`<geocode><valueName>EXCLUDE_POLYGON</valueName><value>${exclude}</value></geocode>`:''}</area>${extra}</info></alert>`;
const here=ring(47.5,10.3,47.7,10.5),away=ring(48.5,11,48.9,11.5),named=(name:string)=>`<area><areaDesc>${name}</areaDesc><geocode><valueName>WARNCELLID</valueName><value>809780145</value></geocode></area>`;
function dwd(documents:(string|null)[]):Route[]{
 return[[/geoserver/,down],[/atom\.xml/,xml(`<feed>${documents.map((_,index)=>`<entry><title>Warnung ${index}</title><link type="application/cap+xml" href="https://www.dwd.de/cap/${index}.xml"/></entry>`).join('')}</feed>`)],
  ...documents.map((document,index):Route=>[new RegExp(`/cap/${index}\\.xml$`),document===null?down:xml(document)])];
}
const events=(body:any)=>body.alerts.map((alert:any)=>alert.event).sort();

describe('DWD-Ersatzweg über CAP',()=>{
 beforeEach(()=>{vi.useFakeTimers({toFake:['Date'],now:NOW})});afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals()});
 it.each([[1,'Deutscher Wetterdienst (DWD)'],[0,'CAP']])('bestimmt ein fehlendes Land über die amtliche Gemeindefläche (%i Treffer)',async(count,provider)=>{
  const{country:_country,...place}=de,{body}=await warnings(place as Record<string,string>,[[/bigdatacloud/,down],[/Warngebiete_Gemeinden/,data({features:Array(count).fill({})})],[/Warnungen_Gemeinden/,data({features:[]})]]);
  expect(body.provider).toBe(provider);expect(body.alerts).toEqual([]);
 });
 it('liest auch Dokumente jenseits der ersten sechzehn',async()=>{
  const documents=[...Array.from({length:20},(_,index)=>cap(index,'DAUERREGEN',away)),cap(20,'SCHWERE STURMBÖEN',here)];
  const{body}=await warnings(de,dwd(documents));expect(events(body)).toEqual(['SCHWERE STURMBÖEN']);expect(body.sourceStatus.complete).toBe(true);
 });
 it('entscheidet nach amtlichem Polygon statt nach ähnlichem Ortsnamen',async()=>{
  const{status,body}=await warnings(de,dwd([cap(1,'GLÄTTE',away,named('Gemeinde Wertach-Nord'))]));expect(status).toBe(200);expect(body.alerts).toEqual([]);
 });
 it('beachtet ausgesparte Flächen',async()=>{
  const{body}=await warnings(de,dwd([cap(1,'STURMBÖEN',here,'',ring(47.58,10.38,47.62,10.44)),cap(2,'WINDBÖEN',here,'',ring(47.52,10.32,47.55,10.35))]));expect(events(body)).toEqual(['WINDBÖEN']);
 });
 it('gibt bei nicht lesbarem oder überzähligem Dokument keine Entwarnung',async()=>{
  expect((await warnings(de,dwd([cap(1,'GLÄTTE',away),null]))).status).toBe(502);
  expect((await warnings(de,dwd(Array.from({length:41},(_,index)=>cap(index,'GLÄTTE',away))))).status).toBe(502);
  const partial=await warnings(de,dwd([cap(1,'GLÄTTE',here),null]));expect(events(partial.body)).toEqual(['GLÄTTE']);expect(partial.body.provider).toContain('Abruf unvollständig');
 });
});
