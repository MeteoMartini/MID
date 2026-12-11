import type { buildAviationRegionGeoJson } from './aviationAreaPolygon';
import type { PartitionIdentity } from './aviationAreaFullGrid';

/** Shared compact producer/client wire contract. Browser does not import MAP1 or mesh code. */
export type SurfaceRenderIdentity=PartitionIdentity & {startHour:0|9;planSha256:string;bundleSha256:string;geometrySha256:string};
type GeoJson=ReturnType<typeof buildAviationRegionGeoJson>;
type SourceSample={validMs:number;sourceManifestSha256:string|null};
type Packet={schema:'mid.aviation-surface-render.reference.v1';identity:SurfaceRenderIdentity;startMs:number;endExclusiveMs:number;sampling:'hourly-snapshots';sampleSources:SourceSample[];surface:GeoJson;hazards:'not-included';jets:'not-included';originalBytesVerified:false;geometryQualified:false;meteorologicalDiagnosisVerified:false;releaseAuthorized:false;flightAuthorization:false};
const HOUR=3600000,MAX_FEATURES=20_000,MAX_EDGES=200_000,MAX_RING_EDGES=8192;
// Conservative reference bound, not a measured browser/production budget.
export const MAX_SURFACE_RENDER_BYTES=24*1024*1024;
const hash=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const exact=(v:unknown,keys:string[])=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(v,k));
const eq=(a:SurfaceRenderIdentity,b:SurfaceRenderIdentity)=>a.model===b.model&&a.runMs===b.runMs&&a.gridSha256===b.gridSha256&&a.cellCount===b.cellCount&&a.startHour===b.startHour&&a.planSha256===b.planSha256&&a.bundleSha256===b.bundleSha256&&a.geometrySha256===b.geometrySha256;
export function validateSurfaceRenderIdentity(v:SurfaceRenderIdentity):SurfaceRenderIdentity{
  if(!exact(v,['model','runMs','gridSha256','cellCount','startHour','planSha256','bundleSha256','geometrySha256'])||!['icon-d2','icon-d2-ruc'].includes(v.model)||!Number.isSafeInteger(v.runMs)||v.runMs<0||v.runMs%(v.model==='icon-d2'?3*HOUR:HOUR)!==0||!Number.isFinite(new Date(v.runMs+18*HOUR).getTime())||!Number.isInteger(v.cellCount)||v.cellCount<1||v.cellCount>1_000_000||(v.startHour!==0&&v.startHour!==9)||![v.gridSha256,v.planSha256,v.bundleSha256,v.geometrySha256].every(hash))throw new Error('Invalid surface render identity');
  return {model:v.model,runMs:v.runMs,gridSha256:v.gridSha256,cellCount:v.cellCount,startHour:v.startHour,planSha256:v.planSha256,bundleSha256:v.bundleSha256,geometrySha256:v.geometrySha256};
}
const digest=async(b:Uint8Array)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b as Uint8Array<ArrayBuffer>)),v=>v.toString(16).padStart(2,'0')).join('');
const rank=(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=3;
function validatePacket(p:Packet,id:SurfaceRenderIdentity){
  if(!exact(p,['schema','identity','startMs','endExclusiveMs','sampling','sampleSources','surface','hazards','jets','originalBytesVerified','geometryQualified','meteorologicalDiagnosisVerified','releaseAuthorized','flightAuthorization'])||p.schema!=='mid.aviation-surface-render.reference.v1'||!eq(validateSurfaceRenderIdentity(p.identity),id)||p.startMs!==id.runMs+id.startHour*HOUR||p.endExclusiveMs!==id.runMs+(id.startHour+9)*HOUR||p.sampling!=='hourly-snapshots'||p.hazards!=='not-included'||p.jets!=='not-included'||p.originalBytesVerified!==false||p.geometryQualified!==false||p.meteorologicalDiagnosisVerified!==false||p.releaseAuthorized!==false||p.flightAuthorization!==false)throw new Error('Foreign or incorrectly qualified render packet');
  if(!Array.isArray(p.sampleSources)||p.sampleSources.length!==9||Array.from(p.sampleSources).some((s,i)=>!exact(s,['validMs','sourceManifestSha256'])||s.validMs!==p.startMs+i*HOUR||!(s.sourceManifestSha256===null||hash(s.sourceManifestSha256))))throw new Error('Invalid render source inventory');
  const known=p.sampleSources.flatMap(s=>s.sourceManifestSha256===null?[]:[s.sourceManifestSha256]);
  if(new Set(known).size!==known.length)throw new Error('Duplicate render source identity');
  const s=p.surface;
  if(!exact(s,['type','features','geometryStatus','originalBytesVerified','releaseAuthorized','flightAuthorization'])||s.type!=='FeatureCollection'||s.geometryStatus!=='regional-reference'||s.originalBytesVerified!==false||s.releaseAuthorized!==false||s.flightAuthorization!==false||!Array.isArray(s.features)||s.features.length<1||s.features.length>MAX_FEATURES||s.features.length>id.cellCount)throw new Error('Invalid surface feature inventory');
  let cells=0,edges=0,totalArea=0;
  for(let i=0;i<s.features.length;i++){
    const f=s.features[i],a=f?.properties,g=f?.geometry;
    if(!exact(f,['type','id','geometry','properties'])||f.type!=='Feature'||f.id!==i||!exact(a,['regionId','model','runMs','gridSha256','startHour','status','mapRank','knownWorst','coverage','areaM2','nativeCellCount'])||a.regionId!==i||a.model!==id.model||a.runMs!==id.runMs||a.gridSha256!==id.gridSha256||a.startHour!==id.startHour||!Number.isFinite(a.coverage)||a.coverage<0||a.coverage>1||!Number.isFinite(a.areaM2)||a.areaM2<=0||!Number.isInteger(a.nativeCellCount)||a.nativeCellCount<1||a.nativeCellCount>id.cellCount)throw new Error('Invalid region feature identity');
    const complete=a.status==='complete'&&a.coverage===1&&rank(a.mapRank)&&rank(a.knownWorst)&&a.mapRank<=a.knownWorst;
    const partial=a.status==='partial'&&a.coverage>0&&a.coverage<1&&a.mapRank===null&&rank(a.knownWorst);
    const unavailable=a.status==='unavailable'&&a.coverage===0&&a.mapRank===null&&a.knownWorst===null;
    if(a.coverage>known.length/9+1e-9||(known.length<9&&complete)||(known.length===0&&!unavailable)||(!complete&&!partial&&!unavailable))throw new Error('Invalid region coverage or rank');
    cells+=a.nativeCellCount;totalArea+=a.areaM2;
    if(cells>id.cellCount||!Number.isFinite(totalArea*9))throw new Error('Invalid region totals');
    if(!exact(g,['type','coordinates'])||g.type!=='Polygon'||!Array.isArray(g.coordinates)||g.coordinates.length<1||g.coordinates.length>MAX_RING_EDGES/3)throw new Error('Invalid polygon inventory');
    let featureEdges=0,min=Infinity,max=-Infinity;
    for(const [ringIndex,ring] of g.coordinates.entries()){
      if(!Array.isArray(ring)||ring.length<4||ring.length>MAX_RING_EDGES+1)throw new Error('Invalid polygon ring');
      featureEdges+=ring.length-1;edges+=ring.length-1;
      if(featureEdges>MAX_RING_EDGES||edges>MAX_EDGES)throw new Error('Polygon budget exceeded');
      for(const point of ring){
        if(!Array.isArray(point)||point.length!==2||!Number.isFinite(point[0])||!Number.isFinite(point[1])||Math.abs(point[0])>180||Math.abs(point[1])>=90)throw new Error('Invalid polygon coordinate');
        min=Math.min(min,point[0]);max=Math.max(max,point[0]);
      }
      if(ring[0][0]!==ring[ring.length-1][0]||ring[0][1]!==ring[ring.length-1][1])throw new Error('Open polygon ring');
      const origin=ring[0];let signed=0,magnitude=0;
      for(let j=1;j<ring.length;j++){
        const a=ring[j-1],b=ring[j];if(a[0]===b[0]&&a[1]===b[1])throw new Error('Repeated polygon edge vertex');
        const u=(a[0]-origin[0])*(b[1]-origin[1]),v=(a[1]-origin[1])*(b[0]-origin[0]);signed+=u-v;magnitude+=Math.abs(u)+Math.abs(v);
      }
      if((ringIndex===0?signed:-signed)<=32*Number.EPSILON*ring.length*magnitude)throw new Error('Invalid polygon winding or area');
    }
    if(max-min>=180)throw new Error('Unsupported polygon span');
  }
  if(cells!==id.cellCount)throw new Error('Incomplete region inventory');
  // Full planar topology was checked on the producer; this bounded wire validator does
  // not independently attest spherical geometry, physical area or weather correctness.
  return p;
}
/** Producer only. Never treat a self-generated digest as a trusted producer attestation. */
export async function encodeSurfaceRenderPacket(identity:SurfaceRenderIdentity,surface:GeoJson,sampleSources:SourceSample[]){
  const id=validateSurfaceRenderIdentity(identity);
  const packet:Packet={schema:'mid.aviation-surface-render.reference.v1',identity:id,startMs:id.runMs+id.startHour*HOUR,endExclusiveMs:id.runMs+(id.startHour+9)*HOUR,sampling:'hourly-snapshots',sampleSources,surface,hazards:'not-included',jets:'not-included',originalBytesVerified:false,geometryQualified:false,meteorologicalDiagnosisVerified:false,releaseAuthorized:false,flightAuthorization:false};
  validatePacket(packet,id);
  const bytes=new TextEncoder().encode(JSON.stringify(packet));
  if(bytes.length>MAX_SURFACE_RENDER_BYTES)throw new Error('Render packet byte budget exceeded');
  return {bytes,sha256:await digest(bytes)};
}
/** Browser-safe byte and semantic readback, with independently pinned digest and selection.
 * No raw GRIB, native mesh, MAP1 or producer code required at runtime. */
export async function readAviationSurfaceRenderPacket(bytes:Uint8Array,expectedSha256:string,expected:SurfaceRenderIdentity){
  const id=validateSurfaceRenderIdentity(expected);
  if(!hash(expectedSha256)||!(bytes instanceof Uint8Array)||bytes.length<1||bytes.length>MAX_SURFACE_RENDER_BYTES)throw new Error('Invalid pinned render bytes');
  const copy=Uint8Array.from(bytes);
  if(await digest(copy)!==expectedSha256)throw new Error('Render packet digest mismatch');
  return validatePacket(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(copy)) as Packet,id);
}
