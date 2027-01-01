import {describe,it,expect,vi,afterEach} from 'vitest';
// @ts-expect-error Der Worker wird als geprüftes JavaScript ausgeliefert.
import worker from '../../worker.js';
import {officialAlertValidity} from '../../src/ForecastDisplayPrimitives';
import {alertAltitudeLabel,alertAltitudePlaceText} from '../../src/warningAltitude';
import type {OfficialAlert} from '../../src/weather';

const FT=3280.8399,TOP=9842.5197,square=(c:number)=>({type:'Polygon',coordinates:[[[c-1,46],[c+1,46],[c+1,49],[c-1,49],[c-1,46]]]});
const feature=(id:string,extra:object)=>({type:'Feature',id,geometry:square(10.4),properties:{IDENTIFIER:id,STATUS:'Actual',MSGTYPE:'Alert',EVENT:'STURMBÖEN',HEADLINE:'Amtliche WARNUNG vor STURMBÖEN',DESCRIPTION:'Es treten oberhalb 1500 m Sturmböen auf.',SEVERITY:'Moderate',EC_AREA_COLOR:'251 140 0',ONSET:'2099-01-01T00:00:00Z',EXPIRES:'2099-01-02T00:00:00Z',NAME:'Testort',...extra}});
const call=async(features:object[]|null,capXml='')=>{
 vi.stubGlobal('fetch',vi.fn(async(input:RequestInfo|URL)=>{const url=String(input instanceof Request?input.url:input);
  if(/geoserver/.test(url)){if(!features)throw new TypeError('Ausfall');return Response.json({features})}
  if(capXml&&/feed|rss|atom/i.test(url))return new Response(`<feed><entry><title>x</title><link type="application/cap+xml" href="https://cap.test/a.xml"/></entry></feed>`);
  if(url==='https://cap.test/a.xml')return new Response(capXml);throw new TypeError('Ausfall')}));
 const response=await worker.fetch(new Request('https://mid.test/?mode=alerts&lat=47.6&lon=10.4&country=DE&name=Testort'),{},{waitUntil(){}});return(await response.json()) as {alerts:OfficialAlert[]};
};
afterEach(()=>vi.unstubAllGlobals());

describe('official DWD altitude range',()=>{
 it('converts feet to metres and omits the open 3000 m ceiling',async()=>{
  const {alerts:[alert]}=await call([feature('a',{ALTITUDE:4921.25985,CEILING:TOP})]);
  expect(alert.altitudeMinM).toBe(1500);expect(alert).not.toHaveProperty('altitudeMaxM');
 });
 it('keeps an upper limit',async()=>expect((await call([feature('a',{ALTITUDE:0,CEILING:FT*.8})])).alerts[0]).toMatchObject({altitudeMaxM:800}));
 it.each([[{}],[{ALTITUDE:0,CEILING:TOP}],[{ALTITUDE:null,CEILING:null}],[{ALTITUDE:'abc'}],[{ALTITUDE:TOP,CEILING:FT}]])('makes no claim for %j',async extra=>{const [alert]=(await call([feature('a',extra)])).alerts;expect(alert.altitudeMinM).toBeUndefined();expect(alert.altitudeMaxM).toBeUndefined()});
 it('keeps two warnings that differ only in altitude',async()=>expect((await call([feature('a',{ALTITUDE:FT,CEILING:TOP}),feature('b',{ALTITUDE:4921.25985,CEILING:TOP})])).alerts).toHaveLength(2));
 it('reads the same range from the CAP fallback',async()=>{
  const {alerts}=await call(null,`<alert><identifier>c</identifier><status>Actual</status><msgType>Alert</msgType><info><language>de-DE</language><event>GLÄTTE</event><severity>Minor</severity><expires>2099-01-02T00:00:00Z</expires><headline>Amtliche WARNUNG vor GLÄTTE</headline><description>Es besteht oberhalb 1000 m Glättegefahr.</description><area><areaDesc>polygonal event area</areaDesc><polygon>46,9 46,12 49,12 49,9 46,9</polygon><altitude>${FT}</altitude><ceiling>${TOP}</ceiling></area></info></alert>`);
  expect(alerts[0]).toMatchObject({altitudeMinM:1000});
 });
});

describe('MeteoSwiss altitude range',()=>{
 const id='swiss-1',cap=(sender:string,low='0.0',high='1800.0')=>`<alert><identifier>${id}</identifier><status>Actual</status><msgType>Alert</msgType><sent>2026-12-24T00:00:00Z</sent><info><language>de</language><event>Starker Regen</event><severity>Moderate</severity><senderName>${sender}</senderName><onset>2099-01-01T00:00:00Z</onset><expires>2099-01-02T00:00:00Z</expires><headline>Starker Regen</headline><description>Erwartete Mengen: 20 - 30 mm</description><parameter><valueName>awareness_level</valueName><value>2; yellow; Moderate</value></parameter><area><areaDesc>Testort</areaDesc><polygon>46,9 46,12 48,12 48,9 46,9</polygon><altitude>${low}</altitude><ceiling>${high}</ceiling></area></info></alert>`;
 const swiss=async(capXml:string)=>{
  vi.stubGlobal('fetch',vi.fn(async(input:RequestInfo|URL)=>{const url=String(input instanceof Request?input.url:input);
   if(/legacy-atom/.test(url))return new Response('<feed><entry><title>x</title><cap:areaDesc>Testort</cap:areaDesc><link type="application/cap+xml" href="https://cap.test/a.xml"/></entry></feed>');
   if(url==='https://cap.test/a.xml')return new Response(capXml);throw new TypeError('Ausfall')}));
  const response=await worker.fetch(new Request('https://mid.test/?mode=alerts&lat=46.8&lon=9.8&country=CH&name=Testort'),{},{waitUntil(){}});return((await response.json()) as {alerts:OfficialAlert[]}).alerts;
 };
 it('reads metres, not feet',async()=>{const [alert]=await swiss(cap('MeteoSwiss'));expect(alert.altitudeMaxM).toBe(1800);expect(alert).not.toHaveProperty('altitudeMinM')});
 it('treats 3000 m as no upper limit',async()=>{const [alert]=await swiss(cap('MeteoSwiss','1800.0','3000.0'));expect(alert.altitudeMinM).toBe(1800);expect(alert).not.toHaveProperty('altitudeMaxM')});
 it('states nothing for services with an unchecked unit',async()=>{const [alert]=await swiss(cap('Other Service'));expect(alert).toBeTruthy();expect(alert).not.toHaveProperty('altitudeMaxM')});
});

describe('altitude wording',()=>{
 const alert=(altitudeMinM?:number,altitudeMaxM?:number)=>({id:'x',headline:'x',description:'',level:'orange',source:'DWD',onset:'2099-01-01T00:00:00Z',altitudeMinM,altitudeMaxM}) as OfficialAlert;
 it.each([[1000,undefined,'oberhalb 1000 m'],[undefined,800,'unterhalb 800 m'],[600,1200,'zwischen 600 und 1200 m'],[undefined,undefined,'']])('%s–%s: %s',(min,max,label)=>expect(alertAltitudeLabel(alert(min,max))).toBe(label));
 it('leads the validity line used by card, timeline and mountain list',()=>{expect(officialAlertValidity(alert(1500),'UTC')).toMatch(/^Nur oberhalb 1500 m · ab /);expect(officialAlertValidity(alert(),'UTC')).not.toContain('Nur')});
 it('relates the range to the place without cancelling the warning',()=>{
  expect(alertAltitudePlaceText(alert(1500),320)).toBe('Der gewählte Ort liegt auf rund 320 m und damit unter diesem Bereich. Höhere Lagen im Warngebiet sind betroffen.');
  expect(alertAltitudePlaceText(alert(1500),1650)).toBe('Der gewählte Ort liegt auf rund 1650 m und damit in diesem Bereich.');
  expect(alertAltitudePlaceText(alert(undefined,800),1200)).toBe('Der gewählte Ort liegt auf rund 1200 m und damit über diesem Bereich. Tiefere Lagen im Warngebiet sind betroffen.');
  expect(alertAltitudePlaceText(alert(1000),940)).toBe('Der gewählte Ort liegt auf rund 940 m, nahe der Höhengrenze.');
  expect(alertAltitudePlaceText(alert(1500),undefined)).toBe('');expect(alertAltitudePlaceText(alert(),320)).toBe('');
 });
});
