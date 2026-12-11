import { openAviationSurfaceRunWindow, replayAviationSurfaceRunRegion, type SurfaceHourLoader } from './aviationAreaSurfaceRun';
import { buildAviationRegionGeoJson } from './aviationAreaPolygon';
import { MAX_NATIVE_CELLS } from './aviationAreaNativeMesh';
import { validateSurfaceRenderIdentity, encodeSurfaceRenderPacket, readAviationSurfaceRenderPacket, type SurfaceRenderIdentity } from './aviationAreaSurfaceRenderContract';

/** Producer only: qualified regional polygon reference, not a second map renderer or GRIB decoder. */
type RunArgs = Parameters<typeof openAviationSurfaceRunWindow>;
type Geometry = RunArgs[6] & {lonLat:Float64Array};
const MAX_VERTICES=3*MAX_NATIVE_CELLS;
const isHash=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const utf8=new TextEncoder();
const digest=async(bytes:Uint8Array)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes as Uint8Array<ArrayBuffer>)),v=>v.toString(16).padStart(2,'0')).join('');
const littleEndian=new Uint8Array(Uint16Array.of(1).buffer)[0]===1;
function canonicalBytes(a:Float64Array|Uint32Array){
  if(littleEndian)return new Uint8Array(a.buffer,a.byteOffset,a.byteLength);
  const b=new Uint8Array(a.byteLength),v=new DataView(b.buffer);
  if(a instanceof Float64Array){for(let i=0;i<a.length;i++)v.setFloat64(i*8,a[i],true);}
  else for(let i=0;i<a.length;i++)v.setUint32(i*4,a[i],true);
  return b;
}
function snapshotGeometry(g:Geometry){
  if(!g||!isHash(g.gridSha256)||!Number.isInteger(g.vertexCount)||g.vertexCount<3||g.vertexCount>MAX_VERTICES||!(g.lonLat instanceof Float64Array)||g.lonLat.length!==2*g.vertexCount||!(g.triangles instanceof Uint32Array)||!(g.areas instanceof Float64Array)||g.areas.length<1||g.areas.length>MAX_NATIVE_CELLS||g.triangles.length!==3*g.areas.length)throw new Error('Invalid render mesh inventory');
  const copy={gridSha256:g.gridSha256,vertexCount:g.vertexCount,lonLat:Float64Array.from(g.lonLat),triangles:Uint32Array.from(g.triangles),areas:Float64Array.from(g.areas)};
  let min=Infinity,max=-Infinity,total=0;
  for(let i=0;i<copy.lonLat.length;i+=2){
    const lon=copy.lonLat[i],lat=copy.lonLat[i+1];
    if(!Number.isFinite(lon)||!Number.isFinite(lat)||Math.abs(lon)>180||Math.abs(lat)>=90)throw new Error('Invalid native coordinate');
    min=Math.min(min,lon);max=Math.max(max,lon);
  }
  if(max-min>=180)throw new Error('Unsupported regional span');
  const t=copy.triangles,p=copy.lonLat;
  for(let i=0;i<t.length;i+=3){
    const a=2*t[i],b=2*t[i+1],c=2*t[i+2];
    if(a>=p.length||b>=p.length||c>=p.length)throw new Error('Foreign native vertex');
    const u=(p[b]-p[a])*(p[c+1]-p[a+1]),v=(p[b+1]-p[a+1])*(p[c]-p[a]);
    // Canonical directed boundaries require consistent counterclockwise non-degenerate triangles.
    if(u-v<=16*Number.EPSILON*(Math.abs(u)+Math.abs(v)))throw new Error('Invalid native triangle winding');
    const area=copy.areas[i/3];if(!Number.isFinite(area)||area<=0)throw new Error('Invalid physical area');total+=area;
  }
  if(!Number.isFinite(total*9))throw new Error('Invalid physical area inventory');
  return copy;
}
async function geometryDigest(g:Geometry){
  // Domain-separated, endian-stable byte commitments; typed-array offsets do not affect identity.
  const verticesSha256=await digest(canonicalBytes(g.lonLat));
  const trianglesSha256=await digest(canonicalBytes(g.triangles));
  const areasSha256=await digest(canonicalBytes(g.areas));
  return digest(utf8.encode(JSON.stringify({schema:'mid.aviation-render-geometry.reference.v1',gridSha256:g.gridSha256,vertexCount:g.vertexCount,cellCount:g.areas.length,verticesSha256,trianglesSha256,areasSha256})));
}
/** Local producer fingerprint only. External pin must be authenticated independently;
 * this is neither original coordinate attestation nor global spherical mesh validation. */
export async function fingerprintAviationRenderGeometry(geometry:Geometry){return geometryDigest(snapshotGeometry(geometry));}

/** Verify the entire MAP1 pair and native mesh before emitting only the requested surface GeoJSON.
 * No raw source planes or full-grid region membership are serialized for the client. */
export async function buildAviationSurfaceRenderPacket(expected:SurfaceRenderIdentity,planBytes:RunArgs[0],bundleBytes:RunArgs[2],windows:RunArgs[4],geometry:Geometry){
  const id=validateSurfaceRenderIdentity(expected),g=snapshotGeometry(geometry);
  if(id.gridSha256!==g.gridSha256||id.cellCount!==g.areas.length)throw new Error('Foreign render geometry');
  // Both functions snapshot the input synchronously before their first await. No provisional
  // output is exposed, and the same immutable geometry is used for partition and polygon.
  const [geometrySha256,run]=await Promise.all([
    geometryDigest(g),
    openAviationSurfaceRunWindow(planBytes,id.planSha256,bundleBytes,id.bundleSha256,windows,id.startHour,g),
  ]);
  if(geometrySha256!==id.geometrySha256)throw new Error('Render geometry digest mismatch');
  const m=run.manifest;
  if(m.model!==id.model||m.runMs!==id.runMs||m.gridSha256!==id.gridSha256||m.cellCount!==id.cellCount||m.startHour!==id.startHour)throw new Error('Foreign render window');
  const layer=run.nextLayer();
  if(!layer||layer.kind!=='surface'||!layer.rankAreaSnapshots)throw new Error('Missing surface partition');
  // Reuse the exact area-snapshot weights from the existing native partition. No reverse
  // reconstruction from rounded fractions, no reclassification or extra polygon engine.
  const geojson=buildAviationRegionGeoJson({...layer,expectedSnapshots:9,rankAreaSnapshots:layer.rankAreaSnapshots,originalBytesVerified:false},{gridSha256:g.gridSha256,lonLat:g.lonLat});
  for(const f of geojson.features){
    const i=f.id,p=f.properties;
    if(p.mapRank!==(layer.mapRank[i]<0?null:layer.mapRank[i])||p.knownWorst!==(layer.worst[i]<0?null:layer.worst[i])||Math.abs(p.coverage-layer.coverage[i])>1e-9)throw new Error('Polygon and surface partition disagree');
    p.coverage=layer.coverage[i];
  }
  return encodeSurfaceRenderPacket(id,geojson,m.sampleSources);
}

/** Producer-side selection bridge. The caller must supply independently authenticated pins,
 * never accept a browser-supplied digest as authority. Only the exact visible region and time
 * can be replayed. Stale/invalid selection is rejected before any source-loader call. */
export async function replayAviationSurfaceRenderRegion(expected:SurfaceRenderIdentity,renderBytes:Uint8Array,renderSha256:string,regionId:number,load:SurfaceHourLoader,planBytes:RunArgs[0],bundleBytes:RunArgs[2],windows:RunArgs[4],geometry:Geometry){
  const id=validateSurfaceRenderIdentity(expected);
  if(!Number.isInteger(regionId)||regionId<0||typeof load!=='function')throw new Error('Invalid render region selection');
  const g=snapshotGeometry(geometry);
  if(id.gridSha256!==g.gridSha256||id.cellCount!==g.areas.length)throw new Error('Foreign render geometry');
  // Snapshot bounded wire inputs before awaiting the selected packet's independent readback.
  const limit=50+9*(43+Math.ceil(id.cellCount*14/8));
  if(!(planBytes instanceof Uint8Array)||planBytes.length<1||planBytes.length>8192||!(bundleBytes instanceof Uint8Array)||bundleBytes.length<1||bundleBytes.length>8192||!Array.isArray(windows)||windows.length!==2||Array.from(windows).some(w=>!(w instanceof Uint8Array)||w.length<59||w.length>limit))throw new Error('Invalid render replay inputs');
  const plan=Uint8Array.from(planBytes),bundle=Uint8Array.from(bundleBytes),pair=Array.from(windows,w=>Uint8Array.from(w));
  const [meshSha,packet]=await Promise.all([geometryDigest(g),readAviationSurfaceRenderPacket(renderBytes,renderSha256,id)]);
  if(meshSha!==id.geometrySha256)throw new Error('Render geometry digest mismatch');
  const feature=packet.surface.features[regionId];
  if(!feature||feature.id!==regionId)throw new Error('Unknown visible region');
  const detail=await replayAviationSurfaceRunRegion(regionId,load,plan,id.planSha256,bundle,id.bundleSha256,pair,id.startHour,g);
  const p=feature.properties,tol=p.areaM2*32*Number.EPSILON*(p.nativeCellCount+1);
  if(detail.regionId!==p.regionId||detail.model!==p.model||detail.runMs!==p.runMs||detail.gridSha256!==p.gridSha256||detail.startHour!==p.startHour||detail.nativeCellCount!==p.nativeCellCount||Math.abs(detail.regionAreaM2-p.areaM2)>tol||detail.sampleSources.some((s,i)=>s.validMs!==packet.sampleSources[i].validMs||s.sourceManifestSha256!==packet.sampleSources[i].sourceManifestSha256))throw new Error('Visible region and replayed details disagree');
  return {renderSha256,identity:id,detail};
}
