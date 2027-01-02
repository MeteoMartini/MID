import {niceStep} from './chartMath';
import type {NativeField} from './nativeModelFields';
import {modelMapDisplayFactor,modelMapUnit,modelMapValue} from './modelMapUnits';
import type {WindUnit} from './weather';

export type RasterExtreme={type:'Min'|'Max';lat:number;lon:number;value:number};
export type RasterDisplayExtreme=RasterExtreme&{uniform:boolean};
// Product-specific annotation policy, not a change to the mathematical range.
// Both endpoints remain available to contour generation and quantitative scales.
const extremeModes:Record<NativeField['kind'],'both'|'max'|'none'>={
 temperature:'both',pressure:'both',thetae:'both',cloud:'both',
 precipitation:'max',wind:'max',gust:'max',snowdepth:'max',snowlimit:'both',sigwx:'none'
};
export const rasterExtremeMode=(kind:NativeField['kind'])=>extremeModes[kind];
export const rasterExtremeLabel=(point:RasterDisplayExtreme)=>point.uniform?'Einheitlicher Wert':point.type==='Min'?'Minimum':'Maximum';
export type RasterViewport={south:number;west:number;north:number;east:number};
/** MapLibre longitudes can be unwrapped across the antimeridian. */
function visibleLongitude(lon:number,west:number,east:number){
 const right=east<west?east+360:east;
 if(right-west>=360)return true;
 const wrapped=lon+360*Math.round(((west+right)/2-lon)/360);
 return wrapped>=west-1e-10&&wrapped<=right+1e-10;
}

export type ScalarLine={level:number;label:string;path:number[][]};
// A grid-only contract shared by native forecast fields and complete precipitation sums.
// No fabricated model schema or provenance is assigned to observation products.
export type ScalarRaster=Pick<NativeField,'kind'|'unit'|'time'|'scale'|'lats'|'lons'|'values'>&{
 /** Highest original value and its place, where the raster only samples a finer source grid. */
 peak?:{lat:number;lon:number;value:number};
};
export type NativeAnnotationOptions={lines?:boolean;extremes?:boolean;fill?:boolean};
export const scalarLineName=(kind:NativeField['kind'])=>({temperature:'Isothermen',wind:'Isotachen',gust:'Böen-Isolinien',cloud:'Bewölkungs-Isolinien',thetae:'Theta-E-Isolinien',precipitation:'Niederschlags-Isolinien',pressure:'Isobaren',snowdepth:'Schneehöhen-Isolinien',snowlimit:'Linien gleicher Schneefallgrenze',sigwx:''}[kind]);
/** Extrema of available scalar *cell centres* within the visible map viewport.
 * No temporal interpolation or extrapolation, and numeric zero is valid.
 * Missing fields/empty viewport return no markers rather than fallback global values.
 * The optional bounds preserve whole-export and existing global contour semantics.
 * Stable first-cell ties prevent jitter for otherwise identical grid values.
 */
export function nativeRasterExtremes(field:ScalarRaster,viewport?:RasterViewport):RasterExtreme[]{
 if(field.kind==='sigwx')return [];
 if(viewport&&(![viewport.south,viewport.north,viewport.west,viewport.east].every(Number.isFinite)||viewport.south>viewport.north))return [];
 const width=field.lons.length,height=field.lats.length;
 // A malformed raster must not return an arbitrary extreme or convert absent cells into zero.
 if(!width||!height||field.values.length!==width*height||!Number.isFinite(field.scale)||field.lats.some(lat=>!Number.isFinite(lat))||field.lons.some(lon=>!Number.isFinite(lon)))return [];
 const rows=viewport?field.lats.flatMap((lat,row)=>Number.isFinite(lat)&&lat>=viewport.south-1e-10&&lat<=viewport.north+1e-10?[row]:[]):field.lats.map((_,row)=>row);
 const columns=viewport?field.lons.flatMap((lon,col)=>Number.isFinite(lon)&&visibleLongitude(lon,viewport.west,viewport.east)?[col]:[]):field.lons.map((_,col)=>col);
 let lo=-1,hi=-1;
 // Row-major traversal preserves first-cell ties while only touching the visible cells.
 for(const row of rows)for(const col of columns){
  const i=row*width+col,value=field.values[i];
  if(!Number.isFinite(value))continue;
  if(lo<0||value<field.values[lo])lo=i;
  if(hi<0||value>field.values[hi])hi=i;
 }
 if(lo<0)return [];
 return ([['Min',lo],['Max',hi]] as const).map(([type,i])=>({type,lat:field.lats[Math.floor(i/field.lons.length)],lon:field.lons[i%field.lons.length],value:field.values[i]*field.scale}));
}
/** Display-only filtering, shared by interactive viewport markers and exports.
 * A genuine zero maximum is valid; categorical codes have no numeric ranking.
 * Uniform bidirectional fields get one neutral label, not a spurious minimum.
 */
export function nativeDisplayedExtremes(field:ScalarRaster,viewport?:RasterViewport):RasterDisplayExtreme[]{
 const mode=rasterExtremeMode(field.kind);
 if(mode==='none'||!mode)return [];
 const grid=nativeRasterExtremes(field,viewport),peak=field.peak;
 // The published original maximum wins over the sampled grid wherever its place is in view.
 const shown=mode==='max'&&peak&&(!viewport||peak.lat>=viewport.south&&peak.lat<=viewport.north&&visibleLongitude(peak.lon,viewport.west,viewport.east))&&(!grid.length||peak.value>grid[1].value);
 const points:RasterExtreme[]=shown?[grid[0]??{type:'Min',...peak},{type:'Max',...peak}]:grid;
 if(points.length===2&&points[0].value===points[1].value)return [{...points[mode==='max'?1:0],uniform:true}];
 if(mode==='max')return points.filter(p=>p.type==='Max').map(p=>({...p,uniform:false}));
 return points.map(p=>({...p,uniform:false}));
}
/** Piecewise-linear isolines of the published regular grid. No spatial thinning,
 * smoothing or extrapolation. Missing corners exclude the entire quad. A fixed
 * diagonal resolves saddle cells deterministically and retains closed extremes.
 */
export function nativeScalarLines(field:ScalarRaster,unit:WindUnit='kn'):ScalarLine[]{
 if(field.kind==='pressure'||field.kind==='sigwx')return [];
 const extremes=nativeRasterExtremes(field);if(!extremes.length)return [];
 const factor=modelMapDisplayFactor(field.kind,unit),low=extremes[0].value*factor,high=Math.min(extremes[1].value*factor,field.kind==='snowdepth'?500:Infinity); // glaciers must not set the line spacing
 if(!(high>low))return [];
 const minimum={temperature:2,thetae:2,wind:5,gust:5,cloud:10,precipitation:.5,snowdepth:10,snowlimit:100}[field.kind];
 const step=Math.max(minimum,niceStep((high-low)/12)),out:ScalarLine[]=[],w=field.lons.length,h=field.lats.length;
 for(let visible=Math.ceil(low/step)*step;visible<high;visible+=step){
  // A dry zero is a valid value, but never draw a misleading zero-rain isoline.
  if((field.kind==='precipitation'||field.kind==='snowdepth')&&visible<=0)continue;
  const level=visible/factor,segments:number[][][]=[],adj=new Map<string,number[]>();
  const key=(p:number[])=>p.map(v=>v.toFixed(9)).join(',');
  for(let r=0;r<h-1;r++)for(let c=0;c<w-1;c++){
   const ids=[r*w+c,r*w+c+1,(r+1)*w+c+1,(r+1)*w+c];
   if(ids.some(i=>!Number.isFinite(field.values[i])))continue;
   const vals=ids.map(i=>field.values[i]*field.scale);
   if(level<Math.min(...vals)||level>=Math.max(...vals))continue;
   const points=[[field.lons[c],field.lats[r]],[field.lons[c+1],field.lats[r]],[field.lons[c+1],field.lats[r+1]],[field.lons[c],field.lats[r+1]]];
   for(const triangle of [[0,1,2],[0,2,3]]){
    const hits:number[][]=[];
    for(let e=0;e<3;e++){
     let a=triangle[e],b=triangle[(e+1)%3];if(a>b)[a,b]=[b,a];
     if((vals[a]>level)===(vals[b]>level))continue;
     const t=(level-vals[a])/(vals[b]-vals[a]);
     hits.push([points[a][0]+t*(points[b][0]-points[a][0]),points[a][1]+t*(points[b][1]-points[a][1])]);
    }
    if(hits.length===2&&key(hits[0])!==key(hits[1]))segments.push(hits);
   }
  }
  segments.forEach((s,i)=>s.forEach(p=>{const k=key(p);adj.set(k,[...(adj.get(k)??[]),i])}));
  const used=new Set<number>();
  const walk=(i:number,start:number[])=>{
   const path=[start];let at=start;
   while(!used.has(i)){
    used.add(i);const s=segments[i],next=key(s[0])===key(at)?s[1]:s[0];path.push(next);at=next;
    const following=adj.get(key(at))?.find(j=>!used.has(j));if(following===undefined)break;i=following;
   }
   out.push({level,label:`${modelMapValue(field.kind,level,field.unit,unit)} ${modelMapUnit(field.kind,field.unit,unit)}`,path});
  };
  segments.forEach((s,i)=>{const end=s.find(p=>adj.get(key(p))?.length===1);if(end&&!used.has(i))walk(i,end)});
  segments.forEach((s,i)=>{if(!used.has(i))walk(i,s[0])});
 }
 return out;
}
export function scalarLineFeatures(lines:ScalarLine[]){return {type:'FeatureCollection' as const,features:lines.map(l=>({type:'Feature' as const,properties:{level:l.level,label:l.label},geometry:{type:'LineString' as const,coordinates:l.path}}))}}

export function nativeAnnotationSvg(field:NativeField,unit:WindUnit,options:NativeAnnotationOptions,x:(lon:number)=>number,y:(lat:number)=>number){
 const xml=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]!));
 const lines=options.lines?nativeScalarLines(field,unit):[],extremes=options.extremes===false?[]:nativeDisplayedExtremes(field);
 const text=(lon:number,lat:number,label:string,color='#20384d')=>`<text x="${x(lon).toFixed(1)}" y="${y(lat).toFixed(1)}" text-anchor="middle" font-family="Arial" font-size="10" font-weight="400" fill="${color}" fill-opacity=".52" stroke="white" stroke-opacity=".2" stroke-width="1.4" paint-order="stroke">${xml(label)}</text>`;
 const extremeNumber=(lon:number,lat:number,label:string,point:RasterDisplayExtreme)=>`<text x="${x(lon).toFixed(1)}" y="${y(lat).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-family="Arial" font-size="12" font-weight="600" fill="#fff" stroke="#17232b" stroke-width="2.5" stroke-opacity=".8" paint-order="stroke" role="img" aria-label="${xml(rasterExtremeLabel(point))}: ${xml(label)}">${xml(label)}</text>`;
 return `<g class="native-scalar-annotations">${lines.map(l=>{const p=l.path[Math.floor(l.path.length/2)];return `<path d="${l.path.map(([lon,lat],i)=>`${i?'L':'M'}${x(lon).toFixed(1)},${y(lat).toFixed(1)}`).join(' ')}" fill="none" stroke="#20384d" stroke-width=".7" stroke-opacity=".32"/>${text(p[0],p[1],l.label)}`}).join('')}${extremes.map(p=>extremeNumber(p.lon,p.lat,modelMapValue(field.kind,p.value,field.unit,unit),p)).join('')}</g>`;
}
