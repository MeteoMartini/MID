import {describe,expect,it} from 'vitest';
import {germanySection,iconSurfaceIndex,iconSurfaceSelection,iconSurfaceSources,validateIconSurfaceField} from '../../src/iconSurfaceFields';
import {availableUnifiedParameters,unifiedSources} from '../../src/unifiedMapCatalog';
import {nativeAt,validateNativeField} from '../../src/nativeModelFields';
import {nativeFieldSvg} from '../../src/nativeModelMapExport';
import {seasonalMaskedPair} from '../../src/nativeSeasonalComposite';
import {nativeSeasonalSvg} from '../../src/nativeSeasonalCompositeExport';
import type {SynopticIndex} from '../../src/nativeSynopticFields';

const run='2026-12-23T12:00:00+00:00',time=(h:number)=>new Date(Date.parse(run)+h*3600000).toISOString().replace('.000Z','+00:00');
const ref=(id:string,kind:string,hour:number,intervalHours:number)=>({hour,time:time(hour),file:`${id}-${kind}-${String(hour).padStart(3,'0')}.bin`,sha256:'a'.repeat(64),bytes:10,decodedBytes:20,encoding:'gzip-json' as const,intervalHours});
const catalogue=():SynopticIndex=>({schema:'mid.synoptic.fields.v1',models:{
 'icon-eu':{label:'DWD ICON-EU',run,resolutionKm:14,license:'CC BY 4.0',frames:[],cloudWeatherFrames:[0,1].map(h=>({...ref('icon-eu','cw',h,0)})),surface:{wind:{unit:'km/h',frames:[ref('icon-eu','wind',1,0)]},gust:{unit:'km/h',frames:[ref('icon-eu','gust',1,1)]},precipitation:{unit:'mm/1 h',frames:[ref('icon-eu','precipitation',1,1)]},temperature:{unit:'°C',frames:[ref('icon-eu','temperature',1,0)]}}},
 icon:{label:'DWD ICON Global',run,resolutionKm:28,license:'CC BY 4.0',frames:[],cloudWeatherFrames:[ref('icon','cw',1,0)],surface:{gust:{unit:'km/h',frames:[ref('icon','gust',1,1)]},precipitation:{unit:'mm/1 h',frames:[ref('icon','precipitation',1,1)]},temperature:{unit:'°C',frames:[ref('icon','temperature',1,0)]}}}
}});
const axis=(a:number,b:number,s:number)=>Array.from({length:Math.round((b-a)/s)+1},(_,i)=>+(a+i*s).toFixed(6)),lats=axis(29.5,70.5,.5),lons=axis(-23.5,62.5,.5),size=lats.length*lons.length;
const wire=(kind:string,unit:string,values:(number|null)[])=>({schema:'mid.icon.surface-field.v1',modelId:'icon',run,time:time(1),kind,unit,scale:.1,sampling:'nearest-native-cell',lats,lons,values,isobars:[]});

describe('ICON-EU and ICON Global surface maps',()=>{
 it('closes the wind, gust, cloud and hourly precipitation gaps in the model choice',()=>{
  const ids=(p:string)=>unifiedSources(p,null,false,false,null,null,catalogue()).map(s=>s.id);
  for(const parameter of ['temperature','pressure','wind','gust','cloud','precipitation'])expect(ids(parameter),parameter).toEqual(expect.arrayContaining(['icon-eu','icon']));
  expect(availableUnifiedParameters(null,false,false,null,null,catalogue()).map(p=>p.id)).toEqual(expect.arrayContaining(['gust','cloud','wind','precipitation']));
  // Temperature and ICON-EU precipitation keep their single DWD WMS source; the fields only complete the pairs.
  for(const [parameter,id] of [['temperature','icon-eu'],['temperature','icon'],['precipitation','icon-eu'],['wind','icon']])expect(iconSurfaceSelection(catalogue(),id,parameter),parameter+id).toBeNull();
  for(const parameter of ['winter-berge','sommer-gewitter'])expect(ids(parameter)).toEqual(['icon-eu','icon']);
  const unpaired=catalogue();unpaired.models.icon.surface!.temperature!.frames=[ref('icon','temperature',2,0)];expect(unifiedSources('winter-berge',null,false,false,null,null,unpaired).map(s=>s.id)).toEqual(['icon-eu']);
  expect(iconSurfaceSources(null,'gust')).toEqual([]);expect(iconSurfaceSources(catalogue(),'wind').map(s=>s.id)).toEqual(['icon-eu']);
 });
 it('keeps older catalogues usable and withdraws only a damaged parameter',()=>{
  const old=catalogue();for(const m of Object.values(old.models))delete m.surface;
  expect(Object.keys(iconSurfaceIndex(old,'icon-eu')!.products)).toEqual(['cloud']);expect(iconSurfaceIndex(old,'gfs')).toBeNull();
  const bad=catalogue();bad.models['icon-eu'].surface!.gust!.frames[0].time=time(2);
  expect(Object.keys(iconSurfaceIndex(bad,'icon-eu')!.products)).toEqual(['precipitation','temperature','wind','cloud']);
  expect(iconSurfaceIndex(catalogue(),'icon-eu')!.products.cloud!.frames.map(f=>f.hour)).toEqual([1]);
 });
 it('never shows missing cells as zero and rejects foreign runs, units and impossible values',()=>{
  const index=iconSurfaceIndex(catalogue(),'icon')!,values=Array.from({length:size},(_,i)=>i===0?null:123),frame=index.products.gust!.frames[0];
  const field=validateNativeField(wire('gust','km/h',values),index,frame,'gust');
  expect(field.values[0]).toBeNaN();expect(nativeAt(field,29.5,-23.5)).toBeNull();expect(nativeAt(field,51,10)).toBeCloseTo(12.3);
  for(const bad of [{...wire('gust','km/h',values),run:time(6)},{...wire('gust','m/s',values)},{...wire('gust','km/h',values.map(()=>-1))},{...wire('gust','km/h',values.map(()=>6001))},{...wire('gust','km/h',values.map((v,i)=>i%5?v:null))},{...wire('gust','km/h',values),modelId:'icon-eu'}])expect(()=>validateIconSurfaceField(bad,index,frame,'gust')).toThrow();
 });
 it('reads cloud cover from the already published cloud/weather field',()=>{
  const index=iconSurfaceIndex(catalogue(),'icon')!,cloud=Array.from({length:size},(_,i)=>i%1001);
  const field=validateIconSurfaceField({schema:'mid.cloud-weather.field.v1',model:'icon',run,time:time(1),cloudUnit:'%',cloudScale:.1,lats,lons,cloud},index,index.products.cloud!.frames[0],'cloud');
  expect(field.unit).toBe('%');expect(nativeAt(field,29.5,-23)).toBeCloseTo(.1);
 });
 it('exports the undistorted Germany section under the correct model name',()=>{
  const index=iconSurfaceIndex(catalogue(),'icon')!,values=Array.from({length:size},(_,i)=>i%3000),field=validateIconSurfaceField(wire('gust','km/h',values),index,index.products.gust!.frames[0],'gust'),section=germanySection(field);
  expect([section.lats[0],section.lats.at(-1),section.lons[0],section.lons.at(-1)]).toEqual([47,55,5.5,15.5]);expect(section.values).toHaveLength(section.lats.length*section.lons.length);
  for(const [lat,lon] of [[47,5.5],[51,10],[55,15.5]])expect(nativeAt(section,lat,lon)).toBe(nativeAt(field,lat,lon));
  expect(nativeFieldSvg(section,'Böen','',[],1)).toContain('ICON Global · Lauf');
 });
 it('pairs precipitation with frost temperatures of one run and never fills a gap in either field',()=>{
  const index=iconSurfaceIndex(catalogue(),'icon')!,frame=(k:'precipitation'|'temperature')=>index.products[k]!.frames[0];
  const rain=validateNativeField(wire('precipitation','mm/1 h',Array.from({length:size},(_,i)=>i===5?null:i%40)),index,frame('precipitation'),'precipitation');
  const frost=validateNativeField(wire('temperature','°C',Array.from({length:size},(_,i)=>i===9?null:-125)),index,frame('temperature'),'temperature');
  const pair=seasonalMaskedPair('winter-berge',rain,frost,time(1))!;
  expect(pair.secondary.values[0]).toBe(-125);for(const i of [5,9]){expect(pair.primary.values[i]).toBeNaN();expect(pair.secondary.values[i]).toBeNaN()}
  expect(seasonalMaskedPair('winter-berge',rain,{...frost,modelId:'icon-eu'})).toBeNull();expect(seasonalMaskedPair('winter-berge',rain,{...frost,run:time(6)})).toBeNull();
  expect(()=>validateIconSurfaceField(wire('temperature','°C',Array(size).fill(-1000)),index,frame('temperature'),'temperature')).toThrow();
  const svg=nativeSeasonalSvg('winter-berge',germanySection(pair.primary),germanySection(pair.secondary),'data:image/png;base64,AAAA',[{name:'Test',latitude:51,longitude:10}]);
  expect(svg).toContain('ICON Global · Lauf');expect(svg).toContain('2 m: ');
 });
});
