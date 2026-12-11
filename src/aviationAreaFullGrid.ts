import { buildAviationMeshTopology, createAviationRankAccumulator, groupAviationNativeRegions } from './aviationAreaNativeMesh';
import type { Grid } from './aviationAreaOutlookCore';

/** Full-domain classified partition QA. Not GRIB admission, hazard diagnosis, or a wire/flight product. */
export const AREA_PARTITION_LAYERS = ['surface','icing','turbulence','cb','cat'] as const;
export type PartitionLayer = typeof AREA_PARTITION_LAYERS[number];
export type PartitionIdentity = Pick<Grid,'model'|'runMs'|'gridSha256'> & {cellCount:number};
export type ClassifiedHour = PartitionIdentity & {validMs:number;sourceManifestSha256:string;layers:Readonly<Record<PartitionLayer,Int8Array>>};
const HOUR=3600000, HOURS=9;
const nextEdge=(e:number)=>e%3===2?e-2:e+1;
const maxRank=(kind:PartitionLayer)=>kind==='surface'?3:kind==='cb'?1:4;
const hashOK=(v:unknown)=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
type Mesh=ReturnType<typeof buildAviationMeshTopology>;
type Partition={regionOfCell:Int32Array;regionKeys:Uint8Array;regionAreaM2:Float64Array;regionCellCount:Uint32Array;boundaryOffsets:Uint32Array;boundaryEdges:Uint32Array};

/** Hazard keys: 0..4 complete, 5..9 partial, 10 unknown. Native edge connectivity only. */
function hazardPartition(mesh:Mesh,areas:Float64Array,slots:Int8Array,kind:PartitionLayer):Partition {
  const n=mesh.cellCount,keys=new Uint8Array(n),ids=new Int32Array(n).fill(-1),queue=new Uint32Array(n);
  for(let c=0;c<n;c++){
    let known=0,worst=-1;
    for(let h=0;h<HOURS;h++){const rank=slots[h*n+c];if(rank>=0){known++;worst=Math.max(worst,rank);}}
    keys[c]=known===0?10:known===HOURS?worst:5+worst;
    if(worst>maxRank(kind))throw new Error('Invalid hazard rank');
  }
  const counts=new Uint32Array(n),regionKeys=new Uint8Array(n),regionAreas=new Float64Array(n);let regions=0;
  for(let c=0;c<n;c++){
    if(ids[c]>=0)continue;
    const r=regions++,key=keys[c];let end=1;queue[0]=c;ids[c]=r;regionKeys[r]=key;
    for(let j=0;j<end;j++){
      const a=queue[j];counts[r]++;regionAreas[r]+=areas[a];
      for(let e=a*3;e<a*3+3;e++){const edge=mesh.neighbourEdge[e];if(edge<0)continue;const b=Math.floor(edge/3);if(ids[b]===-1&&keys[b]===key){ids[b]=r;queue[end++]=b;}}
    }
  }
  const offsets=new Uint32Array(regions+1);
  const boundary=(e:number)=>mesh.neighbourEdge[e]<0||ids[Math.floor(e/3)]!==ids[Math.floor(mesh.neighbourEdge[e]/3)];
  for(let e=0;e<mesh.triangles.length;e++)if(boundary(e))offsets[ids[Math.floor(e/3)]+1]++;
  for(let r=0;r<regions;r++)offsets[r+1]+=offsets[r];
  const cursor=offsets.slice(0,regions),edges=new Uint32Array(offsets[regions]*2);
  for(let e=0;e<mesh.triangles.length;e++)if(boundary(e)){const p=2*cursor[ids[Math.floor(e/3)]]++;edges[p]=mesh.triangles[e];edges[p+1]=mesh.triangles[nextEdge(e)];}
  return {regionOfCell:ids,regionKeys:regionKeys.slice(0,regions),regionAreaM2:regionAreas.slice(0,regions),regionCellCount:counts.slice(0,regions),boundaryOffsets:offsets,boundaryEdges:edges};
}
function layerStats(part:Partition,areas:Float64Array,slots:Int8Array,kind:PartitionLayer){
  const n=areas.length,rn=part.regionKeys.length,bins=kind==='surface'?4:5;
  let exactArea=true,totalArea=0;for(const a of areas){exactArea=exactArea&&Number.isSafeInteger(a);totalArea+=a;}
  exactArea=exactArea&&Number.isSafeInteger(totalArea*HOURS);
  const weights=new Float64Array(rn*bins),peaks=new Float64Array(rn*bins),hourly=new Float64Array(rn*bins),known=new Float64Array(rn),missing=new Float64Array(rn),knownCount=new Uint32Array(rn);
  for(let h=0;h<HOURS;h++){
    hourly.fill(0);
    for(let c=0;c<n;c++){
      const r=part.regionOfCell[c],rank=slots[h*n+c],a=areas[c];
      if(rank<0){missing[r]+=a;continue;}
      known[r]+=a;knownCount[r]++;const i=r*bins+rank;weights[i]+=a;hourly[i]+=a;
    }
    for(let i=0;i<hourly.length;i++)if(hourly[i]>peaks[i])peaks[i]=hourly[i];
  }
  const coverage=new Float64Array(rn),worst=new Int8Array(rn).fill(-1),mapRank=new Int8Array(rn).fill(-1),prevailingLower=new Int8Array(rn).fill(-1),prevailingUpper=new Int8Array(rn).fill(-1);
  for(let r=0;r<rn;r++){
    const area=part.regionAreaM2[r],total=area*HOURS,complete=knownCount[r]===part.regionCellCount[r]*HOURS;
    coverage[r]=complete?1:Math.min(1,known[r]/total);
    for(let s=0;s<bins;s++){
      const i=r*bins+s;if(weights[i]>0)worst[r]=s;
      peaks[i]=Math.min(1,peaks[i]/area);
    }
    if(kind==='surface'){
      // Complete regions share a canonical cell class, with at least one half-snapshot margin.
      if(complete){mapRank[r]=Math.floor(part.regionKeys[r]/4);prevailingLower[r]=mapRank[r];prevailingUpper[r]=mapRank[r];}
      else {
        // For floating area-time exactly at the boundary, conservatively widen the bounds.
        const tolerance=exactArea?0:32*Number.EPSILON*(part.regionCellCount[r]*HOURS+1);
        const median=(assumption:number,threshold:number)=>{let sum=0;for(let s=3;s>=0;s--){sum+=weights[r*bins+s]+(s===assumption?missing[r]:0);if(sum>=threshold*total)return s;}return 0;};
        prevailingLower[r]=median(0,.5+tolerance);prevailingUpper[r]=median(3,.5-tolerance);
      }
    }else if(worst[r]>0||complete)mapRank[r]=worst[r];
    for(let s=0;s<bins;s++)weights[r*bins+s]=Math.min(1,weights[r*bins+s]/total);
  }
  return {bins,coverage,knownCount,worst,mapRank,prevailingLower,prevailingUpper,areaTimeFractions:weights,peakAreaFractions:peaks};
}

/** One 9-hour window, five classified byte planes per hour. -1 unknown; 0 is known rank/absence.
 * Input must be classified by the canonical meteorological admission/diagnosis upstream.
 * The producer retains no raw 3D fields or object frames. Drain layers sequentially and release
 * each result after serialization; retaining every result in the caller is not memory bounded.
 * Source hashes bind declared identity only, not attestations. No VIS/ceiling quantitative
 * details, weather histogram, vertical layer witnesses, jet axes or polygon validation here. */
export function createAviationAreaFullGrid(identity:PartitionIdentity,startHour:0|9,geometry:{gridSha256:string;vertexCount:number;triangles:Uint32Array;areas:Float64Array}){
  const id={model:identity.model,runMs:identity.runMs,gridSha256:identity.gridSha256,cellCount:identity.cellCount};
  // Reuse canonical native identity and surface rank semantics.
  const rankAcc=createAviationRankAccumulator(id,startHour),n=id.cellCount;
  if(!geometry||geometry.gridSha256!==id.gridSha256||!(geometry.areas instanceof Float64Array)||geometry.areas.length!==n||!(geometry.triangles instanceof Uint32Array)||geometry.triangles.length!==n*3)throw new Error('Foreign geometry');
  const areas=geometry.areas.slice();let total=0;
  for(const a of areas){if(!Number.isFinite(a)||a<=0)throw new Error('Invalid area');total+=a;}
  if(!Number.isFinite(total*HOURS)||total<=0)throw new Error('Invalid total area-time');
  const mesh=buildAviationMeshTopology(id.gridSha256,geometry.vertexCount,geometry.triangles);
  const planes:(Int8Array|null)[]=AREA_PARTITION_LAYERS.map(()=>new Int8Array(n*HOURS).fill(-1));
  const sources:(string|null)[]=[];let sealed=false,layerIndex=0;
  return {
    push(slot:ClassifiedHour|null){
      if(sealed||sources.length>=HOURS)throw new Error('Window already full');
      const h=sources.length;
      if(slot!==null){
        if(!slot||slot.model!==id.model||slot.runMs!==id.runMs||slot.gridSha256!==id.gridSha256||slot.cellCount!==n||slot.validMs!==id.runMs+(startHour+h)*HOUR||!hashOK(slot.sourceManifestSha256)||!slot.layers)throw new Error('Foreign hourly slot');
        // Validate ALL planes before mutation. Failed push never advances the hour.
        for(const kind of AREA_PARTITION_LAYERS){const row=slot.layers[kind];if(!(row instanceof Int8Array)||row.length!==n)throw new Error('Malformed plane');for(const v of row)if(v< -1||v>maxRank(kind))throw new Error('Invalid classification');}
        rankAcc.push({...id,validMs:slot.validMs,ranks:slot.layers.surface});
        AREA_PARTITION_LAYERS.forEach((kind,i)=>planes[i]!.set(slot.layers[kind],h*n));
      }else rankAcc.push(null);
      sources.push(slot?.sourceManifestSha256??null);
    },
    seal(){
      if(sealed||sources.length!==HOURS)throw new Error('Expected nine explicit snapshots');
      sealed=true;
      return {schema:'mid.aviation-area-partitions.reference.v1' as const,...id,startHour,endExclusiveMs:id.runMs+(startHour+HOURS)*HOUR,sampleSources:sources.map((sha,h)=>({validMs:id.runMs+(startHour+h)*HOUR,sourceManifestSha256:sha})),originalBytesVerified:false as const,geometryQualified:false as const,meteorologicalDiagnosisVerified:false as const,releaseAuthorized:false as const,flightAuthorization:false as const};
    },
    nextLayer(){
      if(!sealed)throw new Error('Seal the window first');
      if(layerIndex>=AREA_PARTITION_LAYERS.length)return null;
      const kind=AREA_PARTITION_LAYERS[layerIndex],slots=planes[layerIndex]!;
      let partition:Partition;
      let rankAreaSnapshots:Float64Array|null=null;
      if(kind==='surface'){
        const p=groupAviationNativeRegions(mesh,areas,rankAcc.finish());
        const {regionOfCell,regionKeys,regionAreaM2,regionCellCount,boundaryOffsets,boundaryEdges}=p;
        partition={regionOfCell,regionKeys,regionAreaM2,regionCellCount,boundaryOffsets,boundaryEdges};
        rankAreaSnapshots=p.rankAreaSnapshots;
      }else partition=hazardPartition(mesh,areas,slots,kind);
      const stats=layerStats(partition,areas,slots,kind);
      planes[layerIndex++]=null;
      return {...id,startHour,kind,...partition,...stats,rankAreaSnapshots,geometryStatus:'native-index-boundaries-only' as const,releaseAuthorized:false as const};
    }
  };
}
