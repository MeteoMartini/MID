import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
const source=readFileSync('worker-src/27-mountain-snow-report.js','utf8'),stations=readFileSync('worker-src/26-mountain-snow-stations.generated.js','utf8');
const distance=(a:number,b:number,c:number,d:number)=>{const t=(x:number)=>x*Math.PI/180,h=Math.sin(t(c-a)/2)**2+Math.cos(t(a))*Math.cos(t(c))*Math.sin(t(d-b)/2)**2;return 12742000*Math.asin(Math.sqrt(h))};
type Row={source:string;id:string;name:string;lat:number;lon:number;elevation:number;series:[number,number][]};
type Api=Record<string,(...args:any[])=>any>&{MOUNTAIN_SNOW_STATIONS:[string,string,string,number,number,number][]};
const api=Function('distance','number','WORKER_VERSION',`${stations}\n${source}\nreturn{MOUNTAIN_SNOW_SOURCES,MOUNTAIN_SNOW_STATIONS,mountainSnowPoints,mountainSnowAssign,mountainSnowGeoSphereSeries,mountainSnowImisSeries,mountainSnowDwdSeries,mountainSnowRomeEpoch,mountainSnowCurrent,mountainSnowBolzanoRows,mountainWeatherReading,mountainWeatherAssign}`)(distance,(v:unknown)=>v===null||v===undefined||v===''||!Number.isFinite(Number(v))?undefined:Number(v),'test') as Api;
const now=Date.UTC(2026,11,25,20),H=3600000,row=(source:string,id:string,elevation:number,values:[number,number][],lat=47,lon=11):Row=>({source,id,name:id,lat,lon,elevation,series:values});

describe('Gemessene Schneehöhen je Höhenstufe',()=>{
 it('nennt Tirol so, wie es die Lizenz des Landes verlangt, und verlinkt den freigegebenen Datensatz',()=>{
  expect((api as any).MOUNTAIN_SNOW_SOURCES.T).toMatchObject({provider:expect.stringMatching(/^Land Tirol - data\.tirol\.gv\.at \(/),url:'https://www.data.gv.at/katalog/datasets/bb43170b-30fb-48aa-893f-51c60d27056f',license:'CC BY 4.0'});
 });
 it('meldet sich bei lawinen.report mit eigener Kennung',()=>{
  const core=readFileSync('worker-src/00-core-observations.js','utf8'),call=core.slice(core.indexOf('fetch(ALPINE_OBSERVATION_URL'));
  expect(call.slice(0,250)).toContain("'User-Agent':`MID-weather-dashboard/${WORKER_VERSION}");
 });
 it('liest nur vollständige, plausible Höhenpunkte',()=>{
  expect(api.mountainSnowPoints('46.9667,11.0072,1370;46.97,10.97,2500')).toEqual([{lat:46.9667,lon:11.0072,elevation:1370},{lat:46.97,lon:10.97,elevation:2500}]);
  for(const bad of ['','1,2','46,11,abc','99,11,1000','46,11,1000;'.repeat(5)])expect(api.mountainSnowPoints(bad),bad).toBeNull();
 });
 it('teilt jede Station nur einer Höhenstufe zu und wählt die passendste',()=>{
  const points=[{lat:47,lon:11,elevation:1650},{lat:47,lon:11,elevation:1950}],rows=[row('G','a',1772,[[now-14*H,60]]),row('G','b',1600,[[now-14*H,40]])];
  const result=api.mountainSnowAssign(points,rows,now);
  expect(api.mountainSnowAssign(points,rows.slice(0,1),now).filter(Boolean)).toHaveLength(1);
  expect(result.map((station:Row|null)=>station?.id)).toEqual(['b','a']);
 });
 it('nimmt keine zu ferne, zu hohe oder veraltete Messung',()=>{
  const point=[{lat:47,lon:11,elevation:1700}];
  expect(api.mountainSnowAssign(point,[row('T','weit',1700,[[now-H,50]],47.3)],now)).toEqual([null]);
  expect(api.mountainSnowAssign(point,[row('T','hoch',2200,[[now-H,50]])],now)).toEqual([null]);
  expect(api.mountainSnowAssign(point,[row('T','alt',1700,[[now-9*H,50]])],now)).toEqual([null]);
  expect(api.mountainSnowAssign(point,[row('K','gestern',1700,[[now-38*H,50]])],now)[0]?.id).toBe('gestern');
 });
 it('misst an der Bergstation von Sölden im eigenen Skigebiet statt im Nachbartal',()=>{
  // Koordinaten und Höhen aus dem Stationsnetz des Landes Tirol (26.12.2026).
  const at=(id:string,elevation:number,lat:number,lon:number)=>row('T',id,elevation,[[now-H,100]],lat,lon),rows=[at('Sölden',1382,46.96149,11.01289),at('Giggijoch',2532,46.97298,10.96699),at('Rettenbachferner',2970,46.93256,10.93676),at('Daunferner',3120,46.98278,11.10417)];
  for(const [lat,lon,elevation] of [[46.9245,10.9287,3340],[46.9245,10.9287,3249],[46.938,10.966,3040]])expect(api.mountainSnowAssign([{lat:46.966,lon:11.008,elevation:1368},{lat:46.973,lon:10.973,elevation:2284},{lat,lon,elevation}],rows,now).map((station:Row|null)=>station?.id)).toEqual(['Sölden','Giggijoch','Rettenbachferner']);
 });
 it('weitet den Höhenabstand nur im nahen Hochgebirge',()=>{
  expect(api.mountainSnowAssign([{lat:47,lon:11,elevation:3340}],[row('T','fern',2900,[[now-H,50]],47.06)],now)).toEqual([null]);
  expect(api.mountainSnowAssign([{lat:47,lon:11,elevation:2300}],[row('T','Wald',1850,[[now-H,50]])],now)).toEqual([null]);
  expect(api.mountainSnowAssign([{lat:47,lon:11,elevation:3340}],[row('T','zu tief',2700,[[now-H,50]])],now)).toEqual([null]);
 });
 it('zieht eine Messung der Skigebietsmeldung vor',()=>{
  expect(api.mountainSnowAssign([{lat:47,lon:11,elevation:1700}],[row('O','gemeldet',1700,[[now-10*H,90]]),row('T','gemessen',1800,[[now-H,60]])],now)[0]?.id).toBe('gemessen');
 });
 it('hält fehlende Werte fehlend und echte Null als Null',()=>{
  const data={timestamps:['2026-12-23T00:00+00:00','2026-12-24T00:00+00:00','2026-12-25T00:00+00:00'],features:[{properties:{station:7,parameters:{sh:{unit:'cm',data:[12,null,14]},sh_manu:{unit:'cm',data:[20,null,-1]}}}}]};
  expect(api.mountainSnowGeoSphereSeries(data).get('7')).toEqual([[Date.UTC(2026,11,23,6),20],[Date.UTC(2026,11,25,6),0]]);
  data.features[0].properties.parameters.sh_manu.data=[20,null,null] as never;
  expect(api.mountainSnowGeoSphereSeries(data).get('7')).toEqual([[Date.UTC(2026,11,23,6),12],[Date.UTC(2026,11,25,6),14]]);
  const dwd='STATIONS_ID;MESS_DATUM;QN_6;  RS; RSF;SH_TAG;NSH_TAG;eor\n 1346;20261223;1;0.2;8;37;-999;eor\n 1346;20261224;1;3.8;8;-999;-999;eor\n';
  expect(api.mountainSnowDwdSeries(dwd,'R',now)).toEqual([[Date.UTC(2026,11,23,6),37]]);
 });
 it('ordnet SLF-Tageswerte dem Vorabend zu und ergänzt den aktuellen 30-Minuten-Wert',()=>{
  const daily=[{station_code:'DAV2',measure_date:'2026-12-25T00:00:00',HS:76},{station_code:'DAV2',measure_date:'2026-12-24T00:00:00',HS:null}],live=[{station_code:'DAV2',measure_date:'2026-12-25T19:30:00Z',HS:84.2},{station_code:'DAV2',measure_date:'2026-12-25T19:00:00Z',HS:80}];
  expect(api.mountainSnowImisSeries(daily,live).get('DAV2')).toEqual([[Date.UTC(2026,11,24,18),76],[Date.UTC(2026,11,25,19,30),84.2]]);
 });
 it('rechnet die Südtiroler Ortszeit in UTC um',()=>{
  expect(api.mountainSnowRomeEpoch('2026-12-25T20:40:00')).toBe(Date.UTC(2026,11,25,19,40));
  expect(api.mountainSnowRomeEpoch('2027-04-10T12:00:00')).toBe(Date.UTC(2027,3,10,10));
  expect(api.mountainSnowRomeEpoch('0001-01-01T00:00:00')).toBeUndefined();
 });
 it('übernimmt Südtiroler Werte ohne aus Strichen Null zu machen',()=>{
  const rows=api.mountainSnowBolzanoRows([{id:'1',name:'A',latitude:46.5,longitude:11.7,altitude:2055,hs:'85',lastUpdated:'2026-12-25T20:40:00'},{id:'2',name:'B',latitude:46.5,longitude:11.7,altitude:2055,hs:'--',lastUpdated:'2026-12-25T20:40:00'}],{Items:[{Id:'X',Shortname:'Bergstation',SnowHeight:'110',LastSnowDate:'2026-12-25T00:00:00',Active:true,GpsInfo:[{Altitude:2000,Latitude:46.6,Longitude:11.7}]},{Id:'Y',Shortname:'Tal',SnowHeight:null,LastSnowDate:'2026-12-25T00:00:00',Active:true,GpsInfo:[{Altitude:1000,Latitude:46.6,Longitude:11.7}]}]});
  expect(rows.map((r:Row)=>[r.source,r.id,r.series[0][1]])).toEqual([['B','1',85],['O','X',110]]);
 });
 it('führt ein eindeutiges Stationsverzeichnis mit Höhe',()=>{
  const list=api.MOUNTAIN_SNOW_STATIONS;expect(new Set(list.map(s=>s[0]+s[1])).size).toBe(list.length);
  expect(list.every(s=>s[3]>45&&s[3]<55.2&&s[4]>5&&s[4]<17.5&&s[5]>=200&&s[5]<4000)).toBe(true);
 });
});

describe('Aktuelle Stationswerte je Höhenstufe',()=>{
 const reading=(elevation:number,patch:Record<string,unknown>={},id=String(elevation))=>({...row('T',id,elevation,[]),weather:{epoch:now-H/2,temperature:-5,humidity:60,wind:20,gust:40,...patch}});
 it('wertet eine exakte Windstille samt Maximum bei Frost als vereisten Sensor',()=>{
  expect(api.mountainWeatherReading(now,-9.1,97,0,0)).toMatchObject({temperature:-9.1,humidity:97,wind:undefined,gust:undefined});
  expect(api.mountainWeatherReading(now,8,50,0,0)).toMatchObject({wind:0,gust:0});
  expect(api.mountainWeatherReading(now,-9,50,0,12)).toMatchObject({wind:0,gust:12});
 });
 it('verwirft unplausible Werte und Böen unter dem Mittelwind einzeln',()=>{
  expect(api.mountainWeatherReading(now,-80,140,30,10)).toEqual({epoch:now,temperature:undefined,humidity:undefined,wind:30,gust:undefined});
  expect(api.mountainWeatherReading(now,undefined,undefined,undefined,undefined)).toBeUndefined();
  expect(api.mountainWeatherReading(undefined,1,1,1,1)).toBeUndefined();
 });
 it('wählt Temperatur und Wind unabhängig, aber je Station nur für eine Höhenstufe',()=>{
  const points=[{lat:47,lon:11,elevation:2500},{lat:47,lon:11,elevation:3000}],rows=[reading(2530,{wind:undefined,gust:undefined}),reading(2700),reading(2980)];
  const result=api.mountainWeatherAssign(points,rows,now);
  expect(result[0].temperature.elevation).toBe(2530);expect(result[0].wind.elevation).toBe(2700);
  expect(result[1].temperature.elevation).toBe(2980);expect(result[1].wind.elevation).toBe(2980);
 });
 it('nimmt keine veralteten oder zu fernen Werte',()=>{
  const point=[{lat:47,lon:11,elevation:2500}];
  expect(api.mountainWeatherAssign(point,[reading(2500,{epoch:now-4*H}),reading(2900)],now)).toEqual([{temperature:undefined,wind:undefined}]);
 });
 it('liest Südtiroler Wetterwerte auch ohne Schneehöhe',()=>{
  const rows=api.mountainSnowBolzanoRows([{id:'1',name:'A',latitude:46.5,longitude:11.7,altitude:2055,hs:'--',t:'0.3',rh:'97',ff:'5.4',wMax:'18.7',lastUpdated:'2026-12-25T20:40:00'}],{});
  expect(rows).toHaveLength(1);expect(rows[0].series).toEqual([]);expect(rows[0].weather).toMatchObject({temperature:.3,humidity:97,wind:5.4,gust:18.7});
 });
});
