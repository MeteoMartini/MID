import { validClouds, validHazard, type CloudLayer, type Hazard, type HazardKind, type VerticalLayer } from './aviationAreaOutlookCore';
import type { createAviationAreaFullGrid } from './aviationAreaFullGrid';
import { MAX_NATIVE_CELLS } from './aviationAreaNativeMesh';

type Producer = ReturnType<typeof createAviationAreaFullGrid>;
type Manifest = ReturnType<Producer['seal']>;
type Partition = NonNullable<ReturnType<Producer['nextLayer']>>;
type Selection = {kind:'clouds'|HazardKind; regionId:number; nativeCell:number; altitude:{reference:'FL'|'ft AMSL';value:number}};
type Evidence = readonly CloudLayer[] | Hazard | null;
type Slot = {model:Manifest['model'];runMs:number;gridSha256:string;validMs:number;sourceManifestSha256:string;cells:readonly Evidence[];hazardRank?:Int8Array};
const HOUR=3600000, HOURS=9;
export const MAX_VERTICAL_LAYERS_PER_CELL=256, MAX_VERTICAL_LAYERS_PER_HOUR=10_000_000;
const hashOK=(v:unknown)=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const frac=(a:number,b:number)=>Math.min(1,a/b);
const kinds=['clouds','icing','turbulence','cb','cat'];
const copyCloud=(x:CloudLayer):CloudLayer=>({cover:x.cover,baseFtAmsl:x.baseFtAmsl,topFtAmsl:x.topFtAmsl});
const copyLayer=(x:VerticalLayer):VerticalLayer=>({severity:x.severity,reference:x.reference,lower:x.lower,upper:x.upper});
/** Reference QA: one selected native region, one layer kind, one altitude and one focus cell.
 * Full-profile admission is upstream. No FL/AMSL conversion, vertical interpolation or layer merging.
 * Input is an in-process admitted hourly row, not an external wire decoder. Source hashes are labels,
 * not attestations. No claim of actual weather, flight authorization or production qualification. */
export function createAviationVerticalBriefing(manifest:Manifest,partition:Partition,selection:Selection,geometry:{gridSha256:string;areas:Float64Array}){
  if(!manifest||manifest.schema!=='mid.aviation-area-partitions.reference.v1'||manifest.releaseAuthorized!==false||manifest.originalBytesVerified!==false||!['icon-d2','icon-d2-ruc'].includes(manifest.model)||!hashOK(manifest.gridSha256)||!Number.isSafeInteger(manifest.runMs)||manifest.runMs<0||manifest.runMs%(manifest.model==='icon-d2'?3*HOUR:HOUR)!==0||!Number.isFinite(new Date(manifest.runMs+18*HOUR).getTime())||![0,9].includes(manifest.startHour)||manifest.endExclusiveMs!==manifest.runMs+(manifest.startHour+HOURS)*HOUR||!Number.isInteger(manifest.cellCount)||manifest.cellCount<1||manifest.cellCount>MAX_NATIVE_CELLS)throw new Error('Invalid manifest');
  const {model,runMs,gridSha256,startHour,cellCount:n}=manifest;
  if(!selection||!kinds.includes(selection.kind)||!selection.altitude||!['FL','ft AMSL'].includes(selection.altitude.reference)||!Number.isFinite(selection.altitude.value)||selection.kind==='clouds'&&selection.altitude.reference!=='ft AMSL')throw new Error('Invalid vertical selection');
  const {kind,regionId,nativeCell}=selection,altitude={...selection.altitude};
  const expectedKind=kind==='clouds'?'surface':kind;
  if(!partition||partition.kind!==expectedKind||partition.model!==model||partition.runMs!==runMs||partition.gridSha256!==gridSha256||partition.cellCount!==n||partition.startHour!==startHour||partition.releaseAuthorized!==false||!(partition.regionOfCell instanceof Int32Array)||partition.regionOfCell.length!==n||!(partition.regionKeys instanceof Uint8Array)||!(partition.regionCellCount instanceof Uint32Array)||!(partition.regionAreaM2 instanceof Float64Array)||partition.regionKeys.length!==partition.regionCellCount.length||partition.regionKeys.length!==partition.regionAreaM2.length||!Number.isInteger(regionId)||regionId<0||regionId>=partition.regionKeys.length||!Number.isInteger(nativeCell)||nativeCell<0||nativeCell>=n||partition.regionOfCell[nativeCell]!==regionId)throw new Error('Foreign region or focus cell');
  if(!geometry||geometry.gridSha256!==gridSha256||!(geometry.areas instanceof Float64Array)||geometry.areas.length!==n)throw new Error('Foreign geometry');
  if(!Array.isArray(manifest.sampleSources)||manifest.sampleSources.length!==HOURS)throw new Error('Invalid source inventory');
  const sources=Array.from(manifest.sampleSources,(s,h)=>{if(!s||s.validMs!==runMs+(startHour+h)*HOUR||!(s.sourceManifestSha256===null||hashOK(s.sourceManifestSha256)))throw new Error('Invalid source slot');return s.sourceManifestSha256;});
  const count=partition.regionCellCount[regionId];if(count<1||count>n)throw new Error('Invalid region size');
  const cells=new Uint32Array(count),areas=new Float64Array(count);let end=0,area=0;
  for(let c=0;c<n;c++){const r=partition.regionOfCell[c];if(r<0||r>=partition.regionKeys.length)throw new Error('Invalid membership');if(r!==regionId)continue;const a=geometry.areas[c];if(end>=count||!Number.isFinite(a)||a<=0)throw new Error('Invalid cell area');cells[end]=c;areas[end++]=a;area+=a;}
  if(end!==count||!Number.isFinite(area*HOURS)||area<=0||!Number.isFinite(partition.regionAreaM2[regionId])||Math.abs(area-partition.regionAreaM2[regionId])>area*32*Number.EPSILON*(count+1))throw new Error('Contradictory area');
  let expectedCount=0,expectedWeights:Float64Array|null=null,expectedPeaks:Float64Array|null=null;
  if(kind!=='clouds'){
    const rn=partition.regionKeys.length;
    if(partition.bins!==5||!(partition.knownCount instanceof Uint32Array)||partition.knownCount.length!==rn||!(partition.areaTimeFractions instanceof Float64Array)||partition.areaTimeFractions.length!==rn*5||!(partition.peakAreaFractions instanceof Float64Array)||partition.peakAreaFractions.length!==rn*5)throw new Error('Invalid hazard partition statistics');
    expectedCount=partition.knownCount[regionId];expectedWeights=partition.areaTimeFractions.slice(regionId*5,regionId*5+5);expectedPeaks=partition.peakAreaFractions.slice(regionId*5,regionId*5+5);
  }
  type Witness={nativeCell:number;validMs:number;sourceManifestSha256:string;layer:VerticalLayer};
  type Sample={validMs:number;sourceManifestSha256:string|null;profile:Evidence;profileKnown:boolean;presentFraction:number;absentFraction:number;unknownFraction:number;knownMaxSeverity:number|null};
  const snapshots:Sample[]=[];const weights=new Float64Array(5),peaks=new Float64Array(5);
  let knownCount=0,knownArea=0,presentArea=0,absentArea=0,unknownArea=0,peakPresent=0,worst:Witness|null=null,sealed=false;
  return {
    push(slot:Slot|null){
      const h=snapshots.length;if(sealed||h>=HOURS)throw new Error('Window already full');
      const validMs=runMs+(startHour+h)*HOUR,source=sources[h];
      if(slot===null){if(source!==null)throw new Error('Missing declared source');unknownArea+=area;snapshots.push({validMs,sourceManifestSha256:null,profile:null,profileKnown:false,presentFraction:0,absentFraction:0,unknownFraction:1,knownMaxSeverity:null});return;}
      if(!slot||source===null||slot.model!==model||slot.runMs!==runMs||slot.gridSha256!==gridSha256||slot.validMs!==validMs||slot.sourceManifestSha256!==source||!Array.isArray(slot.cells)||slot.cells.length!==n||kind!=='clouds'&&(!(slot.hazardRank instanceof Int8Array)||slot.hazardRank.length!==n))throw new Error('Foreign vertical slot');
      // Entire hour is accumulated in local scalars; malformed input cannot partially advance state.
      let hc=0,ha=0,hp=0,hn=0,hu=0,totalLayers=0,profile:Evidence=null,max:number|null=null,hWorst:Witness|null=null;
      const hw=new Float64Array(5);
      for(let i=0;i<count;i++){
        const c=cells[i],a=areas[i],entry=slot.cells[c];let rank=-1,hit=false,otherReference=false,sliceSeverity=0;
        if(kind==='clouds'){
          if(entry!==null){
            if(!Array.isArray(entry)||entry.length>MAX_VERTICAL_LAYERS_PER_CELL||(totalLayers+=entry.length)>MAX_VERTICAL_LAYERS_PER_HOUR||!validClouds(entry as readonly CloudLayer[]))throw new Error('Invalid or over-budget cloud profile');
            const layers=entry as readonly CloudLayer[];rank=0;
            for(const l of layers)if(l.baseFtAmsl<=altitude.value&&altitude.value<=l.topFtAmsl)hit=true;
            if(c===nativeCell)profile=layers.map(copyCloud);
          }
        }else{
          if(entry!==null){
            const hazard=entry as Hazard;
            if(hazard?.kind==='present'&&(!Array.isArray(hazard.layers)||hazard.layers.length>MAX_VERTICAL_LAYERS_PER_CELL||(totalLayers+=hazard.layers.length)>MAX_VERTICAL_LAYERS_PER_HOUR)||!validHazard(hazard,kind))throw new Error('Invalid or over-budget hazard profile');
            rank=0;
            if(hazard.kind==='present'){
              for(const l of hazard.layers){
                rank=Math.max(rank,l.severity);
                if(l.reference!==altitude.reference)otherReference=true;
                else if(l.lower<=altitude.value&&altitude.value<=l.upper){hit=true;sliceSeverity=Math.max(sliceSeverity,l.severity);}
                if(hWorst===null||l.severity>hWorst.layer.severity)hWorst={nativeCell:c,validMs,sourceManifestSha256:source,layer:copyLayer(l)};
              }
              if(c===nativeCell)profile={kind:'present',layers:hazard.layers.map(copyLayer)};
            }else if(c===nativeCell)profile={kind:'verified-absent'};
          }
          if(slot.hazardRank![c]!==rank)throw new Error('Vertical profile contradicts hourly hazard rank');
        }
        if(rank>=0){hc++;ha+=a;if(kind!=='clouds')hw[rank]+=a;}
        if(rank<0||!hit&&otherReference)hu+=a;
        else if(hit){hp+=a;if(kind!=='clouds')max=Math.max(max??0,sliceSeverity);}
        else hn+=a;
      }
      knownCount+=hc;knownArea+=ha;presentArea+=hp;absentArea+=hn;unknownArea+=hu;peakPresent=Math.max(peakPresent,hp);
      for(let r=0;r<5;r++){weights[r]+=hw[r];peaks[r]=Math.max(peaks[r],hw[r]);}
      if(hWorst!==null&&(worst===null||hWorst.layer.severity>worst.layer.severity))worst=hWorst;
      snapshots.push({validMs,sourceManifestSha256:source,profile,profileKnown:profile!==null,presentFraction:frac(hp,area),absentFraction:frac(hn,area),unknownFraction:frac(hu,area),knownMaxSeverity:max});
    },
    finish(){
      if(sealed||snapshots.length!==HOURS)throw new Error('Expected nine explicit snapshots');sealed=true;
      const total=area*HOURS,tol=64*Number.EPSILON*(count*HOURS+1);
      if(expectedWeights&&expectedPeaks){if(knownCount!==expectedCount)throw new Error('Contradictory hazard count');for(let r=0;r<5;r++){if(!Number.isFinite(expectedWeights[r])||!Number.isFinite(expectedPeaks[r])||Math.abs(expectedWeights[r]-frac(weights[r],total))>tol||Math.abs(expectedPeaks[r]-frac(peaks[r],area))>tol)throw new Error('Contradictory hazard statistics');}}
      return {schema:'mid.aviation-vertical-briefing.reference.v1' as const,model,runMs,gridSha256,startHour,regionId,kind,nativeCell,altitude,nativeCellCount:count,regionAreaM2:area,
        profileCoverage:knownCount===count*HOURS?1:frac(knownArea,total),profileComplete:knownCount===count*HOURS,
        slice:{presentAreaTime:frac(presentArea,total),absentAreaTime:frac(absentArea,total),unknownAreaTime:frac(unknownArea,total),peakPresentArea:frac(peakPresent,area),knownMaxSeverity:kind==='clouds'?null:snapshots.reduce<number|null>((m,s)=>s.knownMaxSeverity===null?m:Math.max(m??0,s.knownMaxSeverity),null)},
        worstObservedLayer:worst,snapshots,originalBytesVerified:false as const,meteorologicalDiagnosisVerified:false as const,releaseAuthorized:false as const,flightAuthorization:false as const};
    }
  };
}
