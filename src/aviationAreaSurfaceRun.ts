import { buildAviationSurfaceSourceHour } from './aviationAreaSurfaceSourceBridge';
import { createAviationPartitionEncoder, decodeAviationPartitionWindow } from './aviationAreaPartitionTransport';
import type { PartitionIdentity } from './aviationAreaFullGrid';
import { createAviationRegionDetailsStream } from './aviationAreaRegionDetailsStream';

/** Shadow run assembly: exactly two coherent MAP1 windows, no public writes or flight authorization. */
const HOUR=3600000, HOURS=18, MAX_MANIFEST=8192, MAX_CELLS=1_000_000;
type HourInput=Parameters<typeof buildAviationSurfaceSourceHour>;
type Geometry=Parameters<typeof decodeAviationPartitionWindow>[2];
type Plan=PartitionIdentity & {schema:'mid.aviation-surface-run-plan.reference.v1';qualificationContractSha256:string;coordinateSourceSha256:{latitude:string;longitude:string};terrainDecodedSha256:string|null;terrainValidMs:number|null;hours:(string|null)[]};
type Artifact={startHour:0|9;sha256:string;byteLength:number};
type Bundle={schema:'mid.aviation-surface-run-bundle.reference.v1';planSha256:string;windows:Artifact[];originalBytesVerified:false;geometryQualified:false;meteorologicalDiagnosisVerified:false;releaseAuthorized:false;flightAuthorization:false};
const isHash=(x:unknown):x is string=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const exact=(x:unknown,k:string[])=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===[...k].sort().join(',');
const digest=async(b:Uint8Array)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b as Uint8Array<ArrayBuffer>)),v=>v.toString(16).padStart(2,'0')).join('');
const utf8=new TextEncoder();
const parse=(b:Uint8Array)=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b));
function validatePlan(p:Plan){
  if(!exact(p,['schema','model','runMs','gridSha256','cellCount','qualificationContractSha256','coordinateSourceSha256','terrainDecodedSha256','terrainValidMs','hours'])||p.schema!=='mid.aviation-surface-run-plan.reference.v1'||!['icon-d2','icon-d2-ruc'].includes(p.model)||!Number.isSafeInteger(p.runMs)||p.runMs<0||p.runMs%(p.model==='icon-d2'?3*HOUR:HOUR)!==0||!Number.isFinite(new Date(p.runMs+HOURS*HOUR).getTime())||!isHash(p.gridSha256)||!Number.isInteger(p.cellCount)||p.cellCount<1||p.cellCount>MAX_CELLS||!isHash(p.qualificationContractSha256)||!exact(p.coordinateSourceSha256,['latitude','longitude'])||!isHash(p.coordinateSourceSha256.latitude)||!isHash(p.coordinateSourceSha256.longitude)||!(p.terrainDecodedSha256===null||isHash(p.terrainDecodedSha256))||!(p.terrainValidMs===null||Number.isSafeInteger(p.terrainValidMs)&&p.terrainValidMs>=0&&p.terrainValidMs<=p.runMs&&p.terrainValidMs%HOUR===0)||((p.terrainDecodedSha256===null)!==(p.terrainValidMs===null))||!Array.isArray(p.hours)||p.hours.length!==HOURS||Array.from(p.hours).some(x=>x!==null&&!isHash(x)))throw new Error('Invalid run plan');
  const known=p.hours.filter(x=>x!==null);if(new Set(known).size!==known.length)throw new Error('Repeated source manifest across distinct hours');
}
function snapshotManifest(bytes:Uint8Array,sha:string){
  if(!isHash(sha)||!(bytes instanceof Uint8Array)||bytes.length<1||bytes.length>MAX_MANIFEST)throw new Error('Invalid pinned manifest input');return Uint8Array.from(bytes);
}
async function readPlan(copy:Uint8Array,expectedSha:string):Promise<Plan>{
  if(await digest(copy)!==expectedSha)throw new Error('Run plan digest mismatch');const p=parse(copy) as Plan;validatePlan(p);return p;
}
function identity(p:Plan):PartitionIdentity{return {model:p.model,runMs:p.runMs,gridSha256:p.gridSha256,cellCount:p.cellCount};}
function expectedHour(p:Plan,h:number,sha:string):HourInput[2]{return {...identity(p),validMs:p.runMs+h*HOUR,manifestSha256:sha,qualificationContractSha256:p.qualificationContractSha256,coordinateSourceSha256:{...p.coordinateSourceSha256},terrainDecodedSha256:p.terrainDecodedSha256,terrainValidMs:p.terrainValidMs};}
export type SurfaceHourLoader=(hour:number,manifestSha256:string)=>Promise<{manifestBytes:HourInput[0];payloads:HourInput[1]}>;
/** Sequential source bridge and encoder. No callbacks exposing provisional windows, no internal retries.
 * Loader must read immutable pinned local source artifacts; explicit null slots do not invoke it.
 * A failure rejects the entire run, including a previously encoded first window. */
export async function assembleAviationSurfaceRun(planBytes:Uint8Array,expectedPlanSha256:string,load:SurfaceHourLoader){
  const copy=snapshotManifest(planBytes,expectedPlanSha256);
  if(typeof load!=='function')throw new Error('Missing source loader');
  const p=await readPlan(copy,expectedPlanSha256),windows:Uint8Array[]=[],records:Artifact[]=[];
  for(const startHour of [0,9] as const){
    const encoder=createAviationPartitionEncoder({...identity(p),startHour});
    for(let h=startHour;h<startHour+9;h++){
      const sha=p.hours[h];if(sha===null){encoder.push(null);continue;}
      const slot=await load(h,sha);
      if(!slot)throw new Error('Missing declared source hour');
      const verified=await buildAviationSurfaceSourceHour(slot.manifestBytes,slot.payloads,expectedHour(p,h,sha));
      encoder.push(verified.classified);
    }
    const bytes=encoder.finish();windows.push(bytes);records.push({startHour,sha256:await digest(bytes),byteLength:bytes.length});
  }
  const manifest:Bundle={schema:'mid.aviation-surface-run-bundle.reference.v1',planSha256:expectedPlanSha256,windows:records,originalBytesVerified:false,geometryQualified:false,meteorologicalDiagnosisVerified:false,releaseAuthorized:false,flightAuthorization:false};
  const manifestBytes=utf8.encode(JSON.stringify(manifest));
  return {manifestBytes,manifestSha256:await digest(manifestBytes),windows};
}
function validateBundle(b:Bundle,planSha:string,p:Plan){
  // The transport bound is deliberately conservative; the canonical decoder enforces the exact bound.
  const limit=50+9*(38+Math.ceil(p.cellCount*14/8)+5);
  if(!exact(b,['schema','planSha256','windows','originalBytesVerified','geometryQualified','meteorologicalDiagnosisVerified','releaseAuthorized','flightAuthorization'])||b.schema!=='mid.aviation-surface-run-bundle.reference.v1'||b.planSha256!==planSha||b.originalBytesVerified!==false||b.geometryQualified!==false||b.meteorologicalDiagnosisVerified!==false||b.releaseAuthorized!==false||b.flightAuthorization!==false||!Array.isArray(b.windows)||b.windows.length!==2||Array.from(b.windows).some((w,i)=>!exact(w,['startHour','sha256','byteLength'])||w.startHour!==9*i||!isHash(w.sha256)||!Number.isSafeInteger(w.byteLength)||w.byteLength<59||w.byteLength>limit))throw new Error('Invalid run bundle');
}
/** Selected-window replay verifies the whole pair's byte identity before exposing any layer.
 * Geometry is a trusted in-process reference (copied before any await), NOT a GRIB attestation.
 * The unselected window is hash-verified, not decoded; selecting it independently replays it. */
async function openRun(planBytes:Uint8Array,expectedPlanSha256:string,bundleBytes:Uint8Array,expectedBundleSha256:string,windows:readonly Uint8Array[],startHour:0|9,geometry:Geometry){
  const planCopy=snapshotManifest(planBytes,expectedPlanSha256),bundleCopy=snapshotManifest(bundleBytes,expectedBundleSha256);
  if(startHour!==0&&startHour!==9)throw new Error('Invalid selected window');
  // Bound allocation before copying data from the caller. Actual per-run sizes checked below.
  const max=50+9*(43+Math.ceil(MAX_CELLS*14/8));
  if(!Array.isArray(windows)||windows.length!==2||Array.from(windows).some(w=>!(w instanceof Uint8Array)||w.length<59||w.length>max))throw new Error('Invalid paired window inventory');
  if(!geometry||!(geometry.triangles instanceof Uint32Array)||geometry.triangles.length>3*MAX_CELLS||!(geometry.areas instanceof Float64Array)||geometry.areas.length>MAX_CELLS)throw new Error('Invalid reference geometry');
  const g={gridSha256:geometry.gridSha256,vertexCount:geometry.vertexCount,triangles:Uint32Array.from(geometry.triangles),areas:Float64Array.from(geometry.areas)};
  const pair=Array.from(windows,w=>Uint8Array.from(w)),p=await readPlan(planCopy,expectedPlanSha256);
  if(await digest(bundleCopy)!==expectedBundleSha256)throw new Error('Run bundle digest mismatch');
  const b=parse(bundleCopy) as Bundle;validateBundle(b,expectedPlanSha256,p);
  for(let i=0;i<2;i++)if(pair[i].length!==b.windows[i].byteLength||await digest(pair[i])!==b.windows[i].sha256)throw new Error('Window digest or byte count mismatch');
  const i=startHour/9;
  const result=decodeAviationPartitionWindow(pair[i],{...identity(p),startHour},g);
  if(result.manifest.sampleSources.some((s,h)=>s.validMs!==p.runMs+(startHour+h)*HOUR||s.sourceManifestSha256!==p.hours[startHour+h]))throw new Error('Window source inventory differs from pinned plan');
  return {result,p,g,windowSha256:b.windows[i].sha256};
}
export async function openAviationSurfaceRunWindow(...args:Parameters<typeof openRun>){return (await openRun(...args)).result;}
/** Selected-region readback from original decoded source payloads. The complete selected MAP1
 * bytes are independently reconstructed, not just the regional histogram. No raw hourly field
 * is retained across iterations; no selection is returned before the exact replay digest agrees. */
export async function replayAviationSurfaceRunRegion(regionId:number,load:SurfaceHourLoader,...args:Parameters<typeof openRun>){
  if(!Number.isInteger(regionId)||regionId<0||typeof load!=='function')throw new Error('Invalid detail selection');
  const {result,p,g,windowSha256}=await openRun(...args),startHour=result.manifest.startHour;
  const surface=result.nextLayer();if(!surface||surface.kind!=='surface')throw new Error('Missing selected surface partition');
  if(regionId>=surface.regionKeys.length)throw new Error('Unknown selected region');
  const encoder=createAviationPartitionEncoder({...identity(p),startHour});
  let stream:ReturnType<typeof createAviationRegionDetailsStream>|null=null;
  const makeStream=(terrainM:Float64Array)=>createAviationRegionDetailsStream(result.manifest,surface,regionId,{gridSha256:g.gridSha256,areas:g.areas,terrainM});
  for(let h=startHour;h<startHour+9;h++){
    const sha=p.hours[h];if(sha===null){encoder.push(null);stream?.push(null);continue;}
    const slot=await load(h,sha);if(!slot)throw new Error('Missing declared detail source hour');
    const verified=await buildAviationSurfaceSourceHour(slot.manifestBytes,slot.payloads,expectedHour(p,h,sha));
    encoder.push(verified.classified);
    if(!stream){stream=makeStream(verified.terrainM);for(let skipped=startHour;skipped<h;skipped++)stream.push(null);}
    stream.push(verified.details);
  }
  if(!stream){stream=makeStream(new Float64Array(p.cellCount).fill(NaN));for(let h=0;h<9;h++)stream.push(null);}
  if(await digest(encoder.finish())!==windowSha256)throw new Error('Exact source-to-MAP1 replay mismatch');
  return stream.finish();
}
