import {describe,expect,it} from 'vitest';
import {overviewFrames,overviewSources} from '../../src/iconOverviewCatalog';
import {iconSurfaceSelection,iconSurfaceSubstitute} from '../../src/iconSurfaceFields';
import {nativeAt,validateNativeField} from '../../src/nativeModelFields';
import {overviewAt,overviewPixels,overviewRows,PHASE_STOPS,validateOverviewField,type OverviewField} from '../../src/iconOverviewFields';
import {overviewSvg} from '../../src/iconOverviewExport';
import {availableUnifiedParameters,missingTermAt,unifiedSources} from '../../src/unifiedMapCatalog';
import type {SynopticIndex} from '../../src/nativeSynopticFields';

const run='2026-12-24T00:00:00+00:00',time='2026-12-24T03:00:00+00:00';
const ref=(id='icon',hour=3)=>({hour,time:new Date(Date.parse(run)+hour*3600000).toISOString().replace('.000Z','+00:00'),file:`${id}-ov-${String(hour).padStart(3,'0')}.bin`,sha256:'a'.repeat(64),bytes:10,decodedBytes:20,encoding:'gzip-json' as const,intervalHours:1});
const model=(id='icon',frames=[ref(id)])=>({label:'DWD '+id,run,resolutionKm:id==='icon-d2'?2.2:28,license:'CC BY 4.0',frames:[],overviewFrames:frames});
const index=(...ids:string[]):SynopticIndex=>({schema:'mid.synoptic.fields.v1',models:Object.fromEntries(ids.map(id=>[id,model(id)]))});
const lats=Array.from({length:12},(_,i)=>47+i*.25),lons=Array.from({length:14},(_,i)=>6+i*.25),size=lats.length*lons.length,cell=(row:number,col:number)=>row*lons.length+col;
const line=(level:number)=>({type:'FeatureCollection' as const,features:[{type:'Feature' as const,properties:{level,label:String(level)},geometry:{type:'LineString' as const,coordinates:[[6,47],[7,48],[8,49]]}}]});
const field=(change:Partial<OverviewField>={})=>({schema:'mid.icon.overview.v1',model:'icon',run,time,intervalHours:1,sampling:'nearest-native-cell',units:{rate:'mm/h',temperature:'°C',cloud:'%',gust:'km/h',snowDepth:'cm',pressure:'hPa',thickness:'dam'},lats,lons,
 rate:Array(size).fill(0),phase:Array(size).fill(0),temperature:Array(size).fill(-15),cloud:Array(size).fill(80),gust:Array(size).fill(54),snowDepth:Array(size).fill(0),pressure:line(1012),thickness:line(540),centers:[],...change}) as unknown as OverviewField;
const read=(change:Partial<OverviewField>={})=>validateOverviewField(field(change),'icon',model(),ref());
const set=(base:number,entries:[number,number|null][])=>{const values:(number|null)[]=Array(size).fill(base);for(const [i,v] of entries)values[i]=v;return values};
const pixel=(d:OverviewField,map:'winter-berge'|'sommer-gewitter',row:number,col:number)=>{const p=overviewPixels(d,map),f=(p.width-1)/(lons.length-1),y=p.height-1-Math.round(row*f),o=(y*p.width+Math.round(col*f))*4;return [...p.data.slice(o,o+4)]};

describe('stand-in while DWD\'s WMS does not answer',()=>{
 const wire=(change:Partial<OverviewField>={})=>field({rate:set(0,[[0,null],[5,37]]),temperature:set(-15,[[0,null]]),...change});
 it('covers temperature and hourly rain of the same model, and nothing else',()=>{
  const catalogue=index('icon-d2','icon-eu','icon');
  for(const [id,parameter] of [['icon-eu','temperature'],['icon-eu','precipitation'],['icon','temperature']])expect(iconSurfaceSubstitute(catalogue,id,parameter)?.modelId).toBe(id);
  for(const [id,parameter] of [['icon-d2','temperature'],['icon','precipitation'],['icon-eu','rain-3h'],['aicon','temperature'],['gfs','temperature']])expect(iconSurfaceSubstitute(catalogue,id,parameter),id+parameter).toBeNull();
  // The WMS stays the regular source.
  expect(iconSurfaceSelection(catalogue,'icon-eu','temperature')).toBeNull();
  // Three-hour means are no hourly amounts.
  catalogue.models['icon-eu'].overviewFrames=[ref('icon-eu',3),{...ref('icon-eu',6),intervalHours:3}];
  expect(iconSurfaceSubstitute(catalogue,'icon-eu','precipitation')!.products.precipitation!.frames.map(f=>f.hour)).toEqual([3]);
  expect(iconSurfaceSubstitute(catalogue,'icon-eu','temperature')!.products.temperature!.frames).toHaveLength(2);
 });
 it('reads the original values and keeps gaps empty',()=>{
  const catalogue=index('icon-eu'),rain=iconSurfaceSubstitute(catalogue,'icon-eu','precipitation')!,warm=iconSurfaceSubstitute(catalogue,'icon-eu','temperature')!;
  const eu=(change:object={})=>({...wire(),model:'icon-eu',...change});
  const amount=validateNativeField(eu(),rain,rain.products.precipitation!.frames[0],'precipitation');
  expect([amount.unit,nativeAt(amount,lats[0],lons[5]),nativeAt(amount,lats[0],lons[0])]).toEqual(['mm/1 h',3.7,null]);
  const temperature=validateNativeField(eu(),warm,warm.products.temperature!.frames[0],'temperature');
  expect([temperature.unit,nativeAt(temperature,lats[1],lons[1])]).toEqual(['°C',-1.5]);
  for(const bad of [{model:'icon'},{run:time},{intervalHours:3},{units:{rate:'mm/3h'}},{sampling:'mean'}])expect(()=>validateNativeField(eu(bad),rain,rain.products.precipitation!.frames[0],'precipitation')).toThrow();
 });
});
describe('summer and winter overview of the ICON models',()=>{
 it('offers the complete overview per model and withdraws it on a damaged reference',()=>{
  const catalogue=index('icon-d2','icon-eu','icon');
  for(const id of ['winter-berge','sommer-gewitter'])expect(unifiedSources(id,null,false,false,null,null,catalogue).map(s=>s.id)).toEqual(['icon-d2','icon-eu','icon']);
  // The RUC pair (rain and isotherms or gusts) stands in only while no model has the complete overview.
  const pair=(hour:number,intervalHours:number)=>({hour,time:new Date(Date.parse(run)+hour*3600000).toISOString(),file:'f.json',sha256:'a'.repeat(64),bytes:9,intervalHours});
  const ruc={schema:'mid.ruc.map-fields.v1',modelId:'icon-d2-ruc',sampling:'nearest-native-cell',run,products:{precipitation:{unit:'mm/1 h',frames:[pair(1,1)]},temperature:{unit:'°C',frames:[pair(1,0)]}}} as never;
  expect(unifiedSources('winter-berge',null,false,false,ruc).map(s=>s.id)).toEqual(['icon-d2-ruc']);
  expect(unifiedSources('winter-berge',null,false,false,ruc,null,catalogue).map(s=>s.id)).toEqual(['icon-d2','icon-eu','icon']);
  expect(availableUnifiedParameters(null,false,false,null,null,catalogue).map(p=>p.id)).toEqual(expect.arrayContaining(['winter-berge','sommer-gewitter']));
  expect(overviewSources(catalogue)[0].resolutionKm).toBe(4.4);expect(overviewSources(null)).toEqual([]);
  for(const bad of [{file:'icon-ov-004.bin'},{time:run},{intervalHours:2},{sha256:'x'},{bytes:0}])expect(overviewFrames(model('icon',[{...ref(),...bad}]),'icon')).toEqual([]);
  expect(overviewFrames(model('gfs'),'gfs')).toEqual([]);
 });
 it('rejects foreign runs, units, impossible values and an amount without phase',()=>{
  expect(read().phase).toHaveLength(size);
  for(const bad of [{run:time},{intervalHours:3},{units:{rate:'mm'}},{rate:set(0,[[3,5]])},{phase:set(0,[[3,1]])},{phase:set(0,[[3,5]]),rate:set(0,[[3,5]])},{rate:set(0,[[3,null]])},{temperature:Array(size).fill(-1200)},{cloud:Array(size).fill(null)},{thickness:line(300)},{pressure:{...line(1012),features:[{...line(1012).features[0],geometry:{type:'LineString',coordinates:[[0,0],[1,1],[2,2]]}}]}}])expect(()=>read(bad as never),JSON.stringify(bad).slice(0,60)).toThrow();
 });
 it('reads original values and names phase, thunderstorm and missing data in words',()=>{
  const at=cell(4,5),d=read({rate:set(0,[[at,12],[cell(1,1),null]]),phase:set(0,[[at,3],[cell(1,1),null],[cell(2,2),8]]),snowDepth:set(0,[[at,123]])});
  const text=(row:number,col:number,map:'winter-berge'|'sommer-gewitter'='winter-berge')=>overviewRows(overviewAt(d,lats[row],lons[col]),map,'kmh').map(r=>r.text);
  expect(text(4,5)).toEqual(['Schnee 1,2 mm/h','-1,5 °C','12 cm','54 km/h']);expect(text(1,1)[0]).toBe('–');expect(text(2,2,'sommer-gewitter').slice(0,3)).toEqual(['Kein Niederschlag · Gewitter','-1,5 °C','80 %']);
  expect(overviewAt(d,60,10)).toBeNull();expect(overviewRows(null,'winter-berge','kn').every(r=>r.text==='–')).toBe(true);
 });
 it('paints a lone extreme at full strength, keeps phases apart and leaves gaps empty',()=>{
  const peak=cell(5,6),d=read({rate:set(0,[[peak,300],[cell(8,8),10],[cell(2,9),10]]),phase:set(0,[[peak,3],[cell(8,8),4],[cell(2,9),1]]),temperature:set(-15,[[cell(3,3),null]])});
  const strongest=[1,3,5].map(i=>parseInt(PHASE_STOPS[3].at(-1)![1].slice(i,i+2),16));
  expect(pixel(d,'winter-berge',5,6).slice(0,3)).toEqual(strongest);
  const [icing,rain]=[pixel(d,'winter-berge',8,8),pixel(d,'winter-berge',2,9)];expect(icing[0]).toBeGreaterThan(icing[2]);expect(rain[2]).toBeGreaterThan(rain[0]);
  expect(pixel(d,'winter-berge',3,3)[3]).toBe(0);expect(pixel(d,'sommer-gewitter',3,3)[3]).toBe(0);
 });
 it('shows snow cover only in winter and outlines modelled thunderstorms',()=>{
  const d=read({snowDepth:Array(size).fill(500),phase:set(0,[[cell(5,5),8]])}),bare=read();
  expect(pixel(d,'winter-berge',9,9).slice(0,3)).toEqual([255,255,255]);expect(pixel(bare,'winter-berge',9,9)[0]).toBeLessThan(130);expect(pixel(d,'sommer-gewitter',9,9)).toEqual(pixel(bare,'sommer-gewitter',9,9));
  const p=overviewPixels(d,'sommer-gewitter');let outline=0;for(let i=0;i<p.data.length;i+=4)if(p.data[i]===255&&p.data[i+1]===47&&p.data[i+2]===214)outline++;expect(outline).toBeGreaterThan(8);
 });
 it('exports lines, run, interval and place values with safe text',()=>{
  const picture={url:'data:image/png;base64,AAAA',bounds:[[47,6],[49.75,9.25]] as [[number,number],[number,number]]};
  const svg=overviewSvg(read(),'winter-berge','Winter','DWD ICON',picture,[{name:'A<b>',latitude:48,longitude:8}],'kmh',{isobars:true,thickness:true});
  for(const part of ['Lauf 2026-12-24 00:00 UTC','gültig 2026-12-24 03:00 UTC','Mittel der letzten Stunde','keine amtliche Warnung','A&lt;b&gt;','54 km/h'])expect(svg).toContain(part);
  expect(svg.split('#0f9aa8').length).toBeGreaterThan(1);expect(overviewSvg(read(),'sommer-gewitter','Sommer','DWD ICON',picture,[],'kn',{isobars:true,thickness:true})).not.toContain('#0f9aa8');
 });
});
describe('no term at the chosen time',()=>{
 const now=Date.parse('2026-12-25T09:00:00Z'),at=(h:number)=>new Date(now+h*3600000).toISOString();
 it('offers the nearest term only when none is close',()=>{
  expect(missingTermAt([at(9),at(10),at(33)],now)).toBe(at(9));
  expect(missingTermAt([at(-8),at(3),at(9)],now)).toBe(at(3));
  expect(missingTermAt([at(1),at(9)],now)).toBeUndefined();
  expect(missingTermAt([],now)).toBeUndefined();expect(missingTermAt(['kaputt'],now)).toBeUndefined();expect(missingTermAt([at(9)],NaN)).toBeUndefined();
 });
});
