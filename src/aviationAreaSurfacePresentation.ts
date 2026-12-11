import {surfaceRegionLabel,type SurfacePacket,type SurfaceFeature} from './aviationAreaSurfaceClient';

/** Host supplies the approved diagnostic palette, not parameter or official-warning colors.
 * Reference QA only; no new global palette or renderer ownership. */
export type SurfacePalette={ranks:readonly [string,string,string,string];missing:string;selection:string};
const rgb=(s:unknown):s is string=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s);
export function validateSurfacePalette(p:SurfacePalette){
  if(!p||!Array.isArray(p.ranks)||p.ranks.length!==4||!Array.from(p.ranks).every(rgb)||!rgb(p.missing)||!rgb(p.selection)||new Set([...p.ranks,p.missing].map(c=>c.toLowerCase())).size!==5)throw new Error('Invalid diagnostic palette');
  return p;
}
const MAX_MERCATOR_LAT=85.0511287798066;
export const SURFACE_REGION_PAGE_SIZE=24;
export function surfaceRegionPage(packet:SurfacePacket,page:number){
  const count=packet.surface.features.length,pages=Math.ceil(count/SURFACE_REGION_PAGE_SIZE);
  if(!Number.isInteger(page)||page<0||page>=pages)throw new Error('Invalid region page');
  return {page,pages,count,features:packet.surface.features.slice(page*SURFACE_REGION_PAGE_SIZE,(page+1)*SURFACE_REGION_PAGE_SIZE)};
}
export function surfaceRegionSummary(feature:SurfaceFeature){
  const p=feature.properties;
  return {regionId:feature.id,label:surfaceRegionLabel(feature),coverage:p.coverage,areaM2:p.areaM2,nativeCellCount:p.nativeCellCount,mapRank:p.mapRank,knownWorst:p.knownWorst,status:p.status};
}
/** Use actual verified geometries. No reprojection/simplification, map extrapolation or thresholds.
 * MapLibre style expressions keep one data source; complete fill is prevailing rank, stroke is worst.
 * Partial regions have neutral fill and dashed worst-rank boundary; unavailable regions neutral only.
 * Renderer uses this alongside text/list access, never color alone. */
export function buildSurfacePresentation(packet:SurfacePacket,palette:SurfacePalette){
  const p=validateSurfacePalette(palette);
  let west=Infinity,south=Infinity,east=-Infinity,north=-Infinity;
  for(const f of packet.surface.features)for(const ring of f.geometry.coordinates)for(const [lon,lat] of ring){west=Math.min(west,lon);east=Math.max(east,lon);south=Math.min(south,lat);north=Math.max(north,lat);}
  // Refuse to render unsupported or ambiguous projection rather than clipping native vertices.
  const bounds=[west,south,east,north].every(Number.isFinite)&&west<east&&south<north&&east-west<180&&south>=-MAX_MERCATOR_LAT&&north<=MAX_MERCATOR_LAT?{west,south,east,north}:null;
  const rankColor=(prop:string)=>['match',['get',prop],0,p.ranks[0],1,p.ranks[1],2,p.ranks[2],3,p.ranks[3],p.missing];
  const complete=['==',['get','status'],'complete'],partial=['==',['get','status'],'partial'],unavailable=['==',['get','status'],'unavailable'];
  return {bounds,data:packet.surface,layers:[
    {id:'surface',type:'fill' as const,paint:{'fill-color':['case',complete,rankColor('mapRank'),p.missing],'fill-opacity':['case',complete,.48,partial,.24,.14]}},
    {id:'complete',type:'line' as const,filter:complete,paint:{'line-color':rankColor('knownWorst'),'line-width':1.5,'line-opacity':.95}},
    {id:'partial',type:'line' as const,filter:partial,paint:{'line-color':rankColor('knownWorst'),'line-width':2,'line-dasharray':[2,2]}},
    {id:'unknown',type:'line' as const,filter:unavailable,paint:{'line-color':p.missing,'line-width':1.5,'line-dasharray':[1,2]}},
  ]};
}
