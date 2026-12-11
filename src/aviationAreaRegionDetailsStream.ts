import { aviationMetricRank, frequency } from './aviationAreaOutlookCore';
import type { createAviationAreaFullGrid } from './aviationAreaFullGrid';
import { MAX_NATIVE_CELLS } from './aviationAreaNativeMesh';

type Producer = ReturnType<typeof createAviationAreaFullGrid>;
type Manifest = ReturnType<Producer['seal']>;
type Partition = NonNullable<ReturnType<Producer['nextLayer']>>;
type Hour = {model:Manifest['model'];runMs:number;gridSha256:string;validMs:number;sourceManifestSha256:string;
  visM:Float64Array;ceilingAmslM:Float64Array;ceilingState:Uint8Array;ww:Int16Array;surfaceRank:Int8Array};
const HOUR=3600000, HOURS=9;
const hashOK=(s:unknown)=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const frac=(a:number,b:number)=>Math.min(1,a/b);
type Witness={value:number;nativeCell:number;validMs:number;sourceManifestSha256:string};
type CeilingWitness=Witness & {amslM:number;terrainM:number};
function metric<W extends Witness>(){return {knownCount:0,knownArea:0,absentArea:0,weights:new Float64Array(4),peak:new Float64Array(4),minimum:null as W|null};}
type Metric<W extends Witness>=ReturnType<typeof metric<W>>;
function add<W extends Witness>(m:Metric<W>,a:number,band:number,w:()=>W,hourly:Float64Array,value:number){
  m.knownCount++;m.knownArea+=a;m.weights[band]+=a;hourly[band]+=a;
  if(m.minimum===null||value<m.minimum.value)m.minimum=w();
}
function finish<W extends Witness>(m:Metric<W>,area:number,count:number,kind:'visibility-m'|'ceiling-ft-agl'){
  const total=area*HOURS,complete=m.knownCount===count*HOURS;
  const band=m.minimum===null?null:aviationMetricRank(kind,m.minimum.value);
  return {status:complete?'complete':m.knownCount?'partial':'unavailable',coverage:complete?1:frac(m.knownArea,total),complete,knownCount:m.knownCount,minimum:m.minimum,
    minimumBand:band,minimumBandAreaTime:band===null?null:frac(m.weights[band],total),minimumBandPeakArea:band===null?null:frac(m.peak[band],area),
    minimumBandQualifier:band===null?null:frequency(frac(m.peak[band],area)),bandAreaTimeFractions:Array.from(m.weights,v=>frac(v,total)),absentFraction:frac(m.absentArea,total),
    quantitativeMedianStatus:'not-computed' as const};
}
/** Selected-region reference, O(selected cells + 100 weather bins) retained memory.
 * Only in-process full-grid producer outputs, pinned expected terrain/areas and hourly admitted fields.
 * Source labels are not original-byte attestations. No browser-side full-grid requests implied.
 * Missing float uses NaN only, ceiling state 0 unknown/1 base/2 verified absent; WW -1 unknown.
 * Exact minima and band frequencies, not numeric medians or physical hazard qualification. */
export function createAviationRegionDetailsStream(manifest:Manifest,partition:Partition,regionId:number,geometry:{gridSha256:string;areas:Float64Array;terrainM:Float64Array}){
  if(!manifest||manifest.schema!=='mid.aviation-area-partitions.reference.v1'||manifest.releaseAuthorized!==false||manifest.originalBytesVerified!==false||!['icon-d2','icon-d2-ruc'].includes(manifest.model)||!hashOK(manifest.gridSha256)||!Number.isSafeInteger(manifest.runMs)||manifest.runMs<0||manifest.runMs%(manifest.model==='icon-d2'?3*HOUR:HOUR)!==0||!Number.isFinite(new Date(manifest.runMs+18*HOUR).getTime())||![0,9].includes(manifest.startHour)||manifest.endExclusiveMs!==manifest.runMs+(manifest.startHour+9)*HOUR||!Number.isInteger(manifest.cellCount)||manifest.cellCount<1||manifest.cellCount>MAX_NATIVE_CELLS)throw new Error('Invalid manifest');
  const n=manifest.cellCount,run=manifest.runMs,start=manifest.startHour,model=manifest.model,hash=manifest.gridSha256;
  if(!Array.isArray(manifest.sampleSources)||manifest.sampleSources.length!==HOURS)throw new Error('Invalid source inventory');
  const sources=Array.from(manifest.sampleSources,(s,h)=>{if(!s||s.validMs!==run+(start+h)*HOUR||!(s.sourceManifestSha256===null||hashOK(s.sourceManifestSha256)))throw new Error('Invalid source identity');return s.sourceManifestSha256;});
  if(!partition||partition.kind!=='surface'||partition.model!==model||partition.runMs!==run||partition.gridSha256!==hash||partition.cellCount!==n||partition.startHour!==start||partition.releaseAuthorized!==false||!(partition.regionOfCell instanceof Int32Array)||partition.regionOfCell.length!==n||!(partition.regionKeys instanceof Uint8Array)||!(partition.regionCellCount instanceof Uint32Array)||!(partition.regionAreaM2 instanceof Float64Array)||partition.regionKeys.length!==partition.regionCellCount.length||partition.regionKeys.length!==partition.regionAreaM2.length||!Number.isInteger(regionId)||regionId<0||regionId>=partition.regionKeys.length)throw new Error('Foreign region partition');
  if(!geometry||geometry.gridSha256!==hash||!(geometry.areas instanceof Float64Array)||geometry.areas.length!==n||!(geometry.terrainM instanceof Float64Array)||geometry.terrainM.length!==n)throw new Error('Foreign detail geometry');
  const count=partition.regionCellCount[regionId];if(count<1||count>n)throw new Error('Invalid region count');
  const cells=new Uint32Array(count),areas=new Float64Array(count),terrain=new Float64Array(count);let end=0,area=0;
  for(let c=0;c<n;c++){const r=partition.regionOfCell[c];if(r<0||r>=partition.regionKeys.length)throw new Error('Invalid region membership');if(r!==regionId)continue;
    if(end>=count||!Number.isFinite(geometry.areas[c])||geometry.areas[c]<=0||!(Number.isFinite(geometry.terrainM[c])||Number.isNaN(geometry.terrainM[c])))throw new Error('Invalid native cell');
    cells[end]=c;areas[end]=geometry.areas[c];terrain[end]=geometry.terrainM[c];area+=areas[end++];}
  if(end!==count||!Number.isFinite(area*HOURS)||area<=0||Math.abs(area-partition.regionAreaM2[regionId])>area*32*Number.EPSILON*(count+1)||!Number.isFinite(partition.regionAreaM2[regionId]))throw new Error('Contradictory area');
  if(!(partition.knownCount instanceof Uint32Array)||partition.knownCount.length!==partition.regionKeys.length||!(partition.areaTimeFractions instanceof Float64Array)||partition.areaTimeFractions.length!==4*partition.regionKeys.length||partition.bins!==4)throw new Error('Invalid partition statistics');
  const expectedKnownCount=partition.knownCount[regionId],expectedFractions=partition.areaTimeFractions.slice(4*regionId,4*regionId+4);
  const vis=metric<Witness>(),ceil=metric<CeilingWitness>(),ww=new Float64Array(100);let weatherKnown=0,weatherCount=0,hour=0,sealed=false;
  const classWeights=new Float64Array(4);let classCount=0;
  return {
    push(slot:Hour|null){
      if(sealed||hour>=HOURS)throw new Error('Window already full');
      const validMs=run+(start+hour)*HOUR,source=sources[hour];
      if(slot===null){if(source!==null)throw new Error('Missing declared source');hour++;return;}
      if(!slot||source===null||slot.model!==model||slot.runMs!==run||slot.gridSha256!==hash||slot.validMs!==validMs||slot.sourceManifestSha256!==source||!(slot.visM instanceof Float64Array)||slot.visM.length!==n||!(slot.ceilingAmslM instanceof Float64Array)||slot.ceilingAmslM.length!==n||!(slot.ceilingState instanceof Uint8Array)||slot.ceilingState.length!==n||!(slot.ww instanceof Int16Array)||slot.ww.length!==n||!(slot.surfaceRank instanceof Int8Array)||slot.surfaceRank.length!==n)throw new Error('Foreign detail slot');
      // Validate entire selected footprint before mutating; rejected hour can be corrected.
      for(let i=0;i<count;i++){
        const c=cells[i],v=slot.visM[c],b=slot.ceilingAmslM[c],s=slot.ceilingState[c],w=slot.ww[c];
        if(!(Number.isNaN(v)||Number.isFinite(v)&&v>=0)||s>2||(s===1?(!Number.isFinite(b)||!Number.isFinite(terrain[i])||b<terrain[i]||!Number.isFinite((b-terrain[i])/.3048)):!Number.isNaN(b))||w< -1||w>99)throw new Error('Malformed selected cell details');
        const rank=Number.isNaN(v)||s===0?-1:Math.max(aviationMetricRank('visibility-m',v),s===2?0:aviationMetricRank('ceiling-ft-agl',(b-terrain[i])/.3048));
        if(slot.surfaceRank[c]!==rank)throw new Error('Details contradict hourly surface classification');
      }
      const hv=new Float64Array(4),hc=new Float64Array(4);
      for(let i=0;i<count;i++){
        const c=cells[i],a=areas[i],v=slot.visM[c],b=slot.ceilingAmslM[c],s=slot.ceilingState[c],w=slot.ww[c],r=slot.surfaceRank[c];
        if(r>=0){classWeights[r]+=a;classCount++;}
        if(!Number.isNaN(v))add(vis,a,aviationMetricRank('visibility-m',v),()=>({value:v,nativeCell:c,validMs,sourceManifestSha256:source}),hv,v);
        if(s===2){ceil.knownCount++;ceil.knownArea+=a;ceil.absentArea+=a;}else if(s===1){const v=(b-terrain[i])/.3048;add(ceil,a,aviationMetricRank('ceiling-ft-agl',v),()=>({value:v,nativeCell:c,validMs,sourceManifestSha256:source,amslM:b,terrainM:terrain[i]}),hc,v);}
        if(w>=0){ww[w]+=a;weatherKnown+=a;weatherCount++;}
      }
      for(let b=0;b<4;b++){vis.peak[b]=Math.max(vis.peak[b],hv[b]);ceil.peak[b]=Math.max(ceil.peak[b],hc[b]);}hour++;
    },
    finish(){
      if(sealed||hour!==HOURS)throw new Error('Expected nine explicit snapshots');sealed=true;
      // Cross-check independently accumulated region rank totals with the actual producer output.
      if(expectedKnownCount!==classCount)throw new Error('Contradictory region class count');
      const total=area*HOURS,tol=64*Number.EPSILON*(count*HOURS+1);
      for(let r=0;r<4;r++){const expected=expectedFractions[r];if(!Number.isFinite(expected)||Math.abs(expected-frac(classWeights[r],total))>tol)throw new Error('Contradictory region class totals');}
      return {schema:'mid.aviation-region-details.reference.v1' as const,model,runMs:run,gridSha256:hash,startHour:start,regionId,nativeCellCount:count,regionAreaM2:area,
        sampleSources:sources.map((sourceManifestSha256,h)=>({validMs:run+(start+h)*HOUR,sourceManifestSha256})),visibility:finish(vis,area,count,'visibility-m'),ceiling:finish(ceil,area,count,'ceiling-ft-agl'),
        weather:{coverage:weatherCount===count*HOURS?1:frac(weatherKnown,total),complete:weatherCount===count*HOURS,codes:Array.from(ww,(a,code)=>({code,areaTime:frac(a,total),qualifier:frequency(frac(a,total))})).filter(x=>x.areaTime>0)},
        originalBytesVerified:false as const,meteorologicalDiagnosisVerified:false as const,releaseAuthorized:false as const,flightAuthorization:false as const};
    }
  };
}
