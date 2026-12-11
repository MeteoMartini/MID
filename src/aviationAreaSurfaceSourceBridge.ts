import { aviationMetricRank } from './aviationAreaOutlookCore';
import type { ClassifiedHour, PartitionIdentity } from './aviationAreaFullGrid';
import { MAX_NATIVE_CELLS } from './aviationAreaNativeMesh';

/** QA-only bridge from source-side, bitmap-normalized little-endian Float64 fields.
 * The expected manifest hash MUST be obtained independently by a trusted caller.
 * Byte verification is not GRIB provenance authentication or a flight authorization.
 * No finite CEILING sentinel/bitmap absence is inferred to mean cloud-free. */
const HOUR=3600000;
export const SURFACE_SOURCE_FIELDS=['VIS','CEILING','WW','HSURF'] as const;
type Field=typeof SURFACE_SOURCE_FIELDS[number];
const units={VIS:'m',CEILING:'m AMSL',WW:'WMO code',HSURF:'m AMSL'} as const;
type Descriptor={field:Field;unit:string;sourceRunMs:number;validMs:number;sourceUrl:string;sourceSha256:string;decodedSha256:string};
type SourceManifest=PartitionIdentity & {schema:'mid.aviation-surface-source.reference.v1';validMs:number;fields:Record<Field,Descriptor|null>;ceilingSemantics:'numeric-base-only';coordinateSourceSha256:{latitude:string;longitude:string};qualificationContractSha256:string};
type Expected=PartitionIdentity & {validMs:number;manifestSha256:string;terrainDecodedSha256:string|null;terrainValidMs:number|null;qualificationContractSha256:string;coordinateSourceSha256:{latitude:string;longitude:string}};
const hashOK=(x:unknown):x is string=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const hash=async(bytes:Uint8Array)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes as Uint8Array<ArrayBuffer>)),x=>x.toString(16).padStart(2,'0')).join('');
const keys=(x:unknown,expected:string[])=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===[...expected].sort().join(',');
function validateExpected(x:Expected){
  if(!x||!['icon-d2','icon-d2-ruc'].includes(x.model)||!hashOK(x.gridSha256)||!Number.isSafeInteger(x.runMs)||x.runMs<0||x.runMs%(x.model==='icon-d2'?3*HOUR:HOUR)!==0||!Number.isSafeInteger(x.validMs)||x.validMs<x.runMs||x.validMs>x.runMs+17*HOUR||(x.validMs-x.runMs)%HOUR!==0||!Number.isFinite(new Date(x.runMs+18*HOUR).getTime())||!Number.isInteger(x.cellCount)||x.cellCount<1||x.cellCount>MAX_NATIVE_CELLS||!hashOK(x.manifestSha256)||!(x.terrainDecodedSha256===null||hashOK(x.terrainDecodedSha256))||!(x.terrainValidMs===null||Number.isSafeInteger(x.terrainValidMs)&&x.terrainValidMs>=0&&x.terrainValidMs<=x.runMs&&x.terrainValidMs%HOUR===0)||((x.terrainValidMs===null)!==(x.terrainDecodedSha256===null))||!hashOK(x.qualificationContractSha256)||!hashOK(x.coordinateSourceSha256?.latitude)||!hashOK(x.coordinateSourceSha256?.longitude))throw new Error('Invalid independently expected source identity');
}
function validSourceUrl(s:unknown){if(typeof s!=='string'||s.length>1024)return false;try{const u=new URL(s);return u.protocol==='https:'&&u.host==='opendata.dwd.de'&&!u.username&&!u.password&&!u.search&&!u.hash&&u.pathname.startsWith('/weather/nwp/');}catch{return false;}}
function validateManifest(m:SourceManifest,e:Expected){
  if(!keys(m,['schema','model','runMs','gridSha256','cellCount','validMs','fields','ceilingSemantics','coordinateSourceSha256','qualificationContractSha256'])||m.schema!=='mid.aviation-surface-source.reference.v1'||m.model!==e.model||m.runMs!==e.runMs||m.gridSha256!==e.gridSha256||m.cellCount!==e.cellCount||m.validMs!==e.validMs||m.ceilingSemantics!=='numeric-base-only'||m.qualificationContractSha256!==e.qualificationContractSha256||!keys(m.coordinateSourceSha256,['latitude','longitude'])||m.coordinateSourceSha256.latitude!==e.coordinateSourceSha256.latitude||m.coordinateSourceSha256.longitude!==e.coordinateSourceSha256.longitude||!keys(m.fields,[...SURFACE_SOURCE_FIELDS]))throw new Error('Foreign source manifest');
  for(const field of SURFACE_SOURCE_FIELDS){const f=m.fields[field];if(f===null)continue;if(!keys(f,['field','unit','sourceRunMs','validMs','sourceUrl','sourceSha256','decodedSha256'])||f.field!==field||f.unit!==units[field]||f.sourceRunMs!==(field==='HSURF'?e.terrainValidMs:e.runMs)||f.validMs!==(field==='HSURF'?e.terrainValidMs:e.validMs)||!validSourceUrl(f.sourceUrl)||!hashOK(f.sourceSha256)||!hashOK(f.decodedSha256))throw new Error('Invalid source descriptor');}
  if((m.fields.HSURF?.decodedSha256??null)!==e.terrainDecodedSha256)throw new Error('Foreign terrain binding');
}
/** Hash checks before conversion, all field slots explicit. Source manifests and buffers are
 * caller-supplied; do not treat this reference as an externally authenticated API. */
export async function buildAviationSurfaceSourceHour(manifestBytes:Uint8Array,payloads:Readonly<Record<Field,Uint8Array|null>>,expected:Expected){
  validateExpected(expected);
  const e={...expected,coordinateSourceSha256:{...expected.coordinateSourceSha256}};
  if(!(manifestBytes instanceof Uint8Array)||manifestBytes.byteLength<1||manifestBytes.byteLength>8192||!keys(payloads,[...SURFACE_SOURCE_FIELDS]))throw new Error('Invalid source payload inventory');
  const manifestCopy=Uint8Array.from(manifestBytes);
  // Copy all mutable inputs BEFORE the first await to prevent time-of-check/use changes.
  const copied={} as Record<Field,Uint8Array|null>;
  for(const f of SURFACE_SOURCE_FIELDS){const p=payloads[f];if(p!==null&&(!(p instanceof Uint8Array)||p.byteLength!==e.cellCount*8))throw new Error('Invalid source plane size');copied[f]=p===null?null:Uint8Array.from(p);}
  if(await hash(manifestCopy)!==e.manifestSha256)throw new Error('Source manifest digest mismatch');
  const m=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(manifestCopy)) as SourceManifest;validateManifest(m,e);
  const planes={} as Record<Field,Float64Array>;
  for(const field of SURFACE_SOURCE_FIELDS){
    const p=copied[field],d=m.fields[field];if((p===null)!==(d===null))throw new Error('Missing or undeclared source field');
    const row=new Float64Array(e.cellCount).fill(NaN);
    if(p!==null&&d!==null){
      if(await hash(p)!==d.decodedSha256)throw new Error('Decoded plane digest mismatch');
      const view=new DataView(p.buffer,p.byteOffset,p.byteLength);
      for(let c=0;c<row.length;c++){
        const v=view.getFloat64(c*8,true);
        if(Number.isNaN(v))continue;
        if(!Number.isFinite(v)||(field==='VIS'&&v<0)||(field==='WW'&&(!Number.isInteger(v)||v<0||v>99)))throw new Error('Invalid normalized field value');
        row[c]=v;
      }
    }
    planes[field]=row;
  }
  const ceilingState=new Uint8Array(e.cellCount),ww=new Int16Array(e.cellCount).fill(-1),surfaceRank=new Int8Array(e.cellCount).fill(-1);
  const visM=planes.VIS,ceilingAmslM=planes.CEILING,terrainM=planes.HSURF;
  for(let c=0;c<e.cellCount;c++){
    const b=ceilingAmslM[c],t=terrainM[c],v=visM[c];
    if(!Number.isNaN(planes.WW[c]))ww[c]=planes.WW[c];
    // Finite ceiling values require paired valid terrain. Below-terrain and
    // nonfinite AGL remain unknown; never clip them into false zero-height ceilings.
    if(Number.isFinite(b)&&Number.isFinite(t)&&b>=t&&Number.isFinite((b-t)/.3048))ceilingState[c]=1;
    else ceilingAmslM[c]=NaN;
    if(Number.isFinite(v)&&ceilingState[c]===1)surfaceRank[c]=Math.max(aviationMetricRank('visibility-m',v),aviationMetricRank('ceiling-ft-agl',(b-t)/.3048));
  }
  const base={model:e.model,runMs:e.runMs,gridSha256:e.gridSha256,cellCount:e.cellCount,validMs:e.validMs,sourceManifestSha256:e.manifestSha256};
  // No qualified hazard inputs here: ALL hazard layers stay unknown, never zero.
  const classified:ClassifiedHour={...base,layers:{surface:surfaceRank,icing:new Int8Array(e.cellCount).fill(-1),turbulence:new Int8Array(e.cellCount).fill(-1),cb:new Int8Array(e.cellCount).fill(-1),cat:new Int8Array(e.cellCount).fill(-1)}};
  return {classified,details:{...base,visM,ceilingAmslM,ceilingState,ww,surfaceRank},terrainM,sourceManifest:m,decodedBytesVerified:true as const,originalBytesVerified:false as const,geometryQualified:false as const,meteorologicalDiagnosisVerified:false as const,releaseAuthorized:false as const,flightAuthorization:false as const};
}
