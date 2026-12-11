import {aviationMetricRank,frequency} from './aviationAreaOutlookCore';
import type {replayAviationSurfaceRenderRegion} from './aviationAreaSurfaceRender';
import type {SurfacePacket,SurfaceClient} from './aviationAreaSurfaceClient';
import {validateSurfaceRenderIdentity} from './aviationAreaSurfaceRenderContract';

/** On-demand reference details. Host must supply independently authenticated transport and
 * an exact server-side selection bridge; a self-reported response digest is not authority.
 * This readback checks identity and semantic consistency, not original GRIB authenticity. */
export type SurfaceBriefing=Awaited<ReturnType<typeof replayAviationSurfaceRenderRegion>>;
export type BriefingRequest=Readonly<{renderSha256:string;identity:SurfacePacket['identity'];regionId:number}>;
export type BriefingLoader=(request:BriefingRequest,signal:AbortSignal)=>Promise<Uint8Array>;
export const MAX_BRIEFING_BYTES=32*1024;
const exact=(v:unknown,keys:string[])=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(v,k));
const frac=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=1;
const near=(a:number,b:number,tol:number)=>Math.abs(a-b)<=tol;
const hash=(v:unknown)=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const sum=(values:number[])=>values.reduce((a,b)=>a+b,0);
const freeze=<T>(v:T):T=>{if(v!==null&&typeof v==='object'){for(const value of Object.values(v))freeze(value);Object.freeze(v);}return v;};
export function readSurfaceBriefing(bytes:Uint8Array,packet:SurfacePacket,renderSha256:string,regionId:number):SurfaceBriefing{
  const feature=packet.surface.features[regionId];
  if(!hash(renderSha256)||!Number.isInteger(regionId)||regionId<0||!feature||feature.id!==regionId||!(bytes instanceof Uint8Array)||bytes.length<1||bytes.length>MAX_BRIEFING_BYTES)throw new Error('Invalid briefing request');
  const response=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(bytes))) as SurfaceBriefing;
  if(!exact(response,['renderSha256','identity','detail'])||response.renderSha256!==renderSha256||JSON.stringify(validateSurfaceRenderIdentity(response.identity))!==JSON.stringify(validateSurfaceRenderIdentity(packet.identity)))throw new Error('Foreign briefing identity');
  const d=response.detail,p=feature.properties,n=p.nativeCellCount,maxCount=n*9,available=packet.sampleSources.filter(s=>s.sourceManifestSha256!==null).length,limit=available/9;
  const tol=64*Number.EPSILON*(maxCount+1);
  if(!exact(d,['schema','model','runMs','gridSha256','startHour','regionId','nativeCellCount','regionAreaM2','sampleSources','visibility','ceiling','weather','originalBytesVerified','meteorologicalDiagnosisVerified','releaseAuthorized','flightAuthorization'])||d.schema!=='mid.aviation-region-details.reference.v1'||d.model!==p.model||d.runMs!==p.runMs||d.gridSha256!==p.gridSha256||d.startHour!==p.startHour||d.regionId!==regionId||d.nativeCellCount!==n||!Number.isFinite(d.regionAreaM2)||d.regionAreaM2<=0||!near(d.regionAreaM2/p.areaM2,1,tol)||d.originalBytesVerified!==false||d.meteorologicalDiagnosisVerified!==false||d.releaseAuthorized!==false||d.flightAuthorization!==false)throw new Error('Foreign or incorrectly qualified briefing');
  if(!Array.isArray(d.sampleSources)||d.sampleSources.length!==9||d.sampleSources.some((s,i)=>!exact(s,['validMs','sourceManifestSha256'])||s.validMs!==packet.sampleSources[i].validMs||s.sourceManifestSha256!==packet.sampleSources[i].sourceManifestSha256))throw new Error('Foreign briefing sources');
  function metric(m:typeof d.visibility|typeof d.ceiling,kind:'visibility-m'|'ceiling-ft-agl'){
    const ceiling=kind==='ceiling-ft-agl';
    if(!exact(m,['status','coverage','complete','knownCount','minimum','minimumBand','minimumBandAreaTime','minimumBandPeakArea','minimumBandQualifier','bandAreaTimeFractions','absentFraction','quantitativeMedianStatus'])||!frac(m.coverage)||!Number.isInteger(m.knownCount)||m.knownCount<0||m.knownCount>n*available||m.coverage>limit+tol||m.complete!==(m.knownCount===maxCount)||m.status!==(m.complete?'complete':m.knownCount?'partial':'unavailable')||(m.complete?m.coverage!==1:m.knownCount===0?m.coverage!==0:m.coverage<=0||m.coverage>=1)||!frac(m.absentFraction)||(!ceiling&&m.absentFraction!==0)||!Array.isArray(m.bandAreaTimeFractions)||m.bandAreaTimeFractions.length!==4||!m.bandAreaTimeFractions.every(frac)||!near(sum(m.bandAreaTimeFractions)+m.absentFraction,m.coverage,tol)||m.quantitativeMedianStatus!=='not-computed')throw new Error('Invalid metric coverage');
    if(m.minimum===null){if(m.minimumBand!==null||m.minimumBandAreaTime!==null||m.minimumBandPeakArea!==null||m.minimumBandQualifier!==null||m.bandAreaTimeFractions.some(x=>x!==0)||!near(m.absentFraction,m.coverage,tol))throw new Error('Inconsistent missing minimum');return;}
    const w=m.minimum;
    if(!exact(w,ceiling?['value','nativeCell','validMs','sourceManifestSha256','amslM','terrainM']:['value','nativeCell','validMs','sourceManifestSha256'])||!Number.isFinite(w.value)||w.value<0||!Number.isInteger(w.nativeCell)||w.nativeCell<0||w.nativeCell>=packet.identity.cellCount||!hash(w.sourceManifestSha256)||!packet.sampleSources.some(s=>s.validMs===w.validMs&&s.sourceManifestSha256===w.sourceManifestSha256))throw new Error('Invalid minimum witness');
    if(ceiling){const c=w as NonNullable<typeof d.ceiling.minimum>;if(!Number.isFinite(c.amslM)||!Number.isFinite(c.terrainM)||c.amslM<c.terrainM||c.value!==(c.amslM-c.terrainM)/.3048)throw new Error('Invalid AGL witness');}
    const band=aviationMetricRank(kind,w.value);
    if(m.minimumBand!==band||!frac(m.minimumBandAreaTime)||!frac(m.minimumBandPeakArea)||m.minimumBandAreaTime<=0||m.minimumBandPeakArea<=0||!near(m.minimumBandAreaTime,m.bandAreaTimeFractions[band],tol)||m.minimumBandPeakArea+tol<m.minimumBandAreaTime||m.minimumBandPeakArea>9*m.minimumBandAreaTime+tol||m.minimumBandQualifier!==frequency(m.minimumBandPeakArea)||m.bandAreaTimeFractions.slice(band+1).some(x=>x!==0))throw new Error('Inconsistent minimum band');
  }
  metric(d.visibility,'visibility-m');metric(d.ceiling,'ceiling-ft-agl');
  if(p.coverage>Math.min(d.visibility.coverage,d.ceiling.coverage)+tol||p.coverage+tol<Math.max(0,d.visibility.coverage+d.ceiling.coverage-1))throw new Error('Contradictory joint coverage');
  // In a complete region all visibility and ceiling samples participate in its combined rank.
  if(p.status==='complete'&&p.knownWorst!==Math.max(d.visibility.minimumBand??0,d.ceiling.minimumBand??0))throw new Error('Contradictory complete worst rank');
  const w=d.weather;
  if(!exact(w,['coverage','complete','codes'])||!frac(w.coverage)||w.coverage>limit+tol||typeof w.complete!=='boolean'||w.complete!==(w.coverage===1)||!Array.isArray(w.codes)||w.codes.length>100||w.codes.some((c,i)=>!exact(c,['code','areaTime','qualifier'])||!Number.isInteger(c.code)||c.code<0||c.code>99||(i>0&&c.code<=w.codes[i-1].code)||!frac(c.areaTime)||c.areaTime<=0||c.qualifier!==frequency(c.areaTime))||!near(sum(w.codes.map(c=>c.areaTime)),w.coverage,tol))throw new Error('Invalid weather frequencies');
  return freeze(response);
}
export type BriefingState=Readonly<{status:'idle'|'loading'|'ready'|'error';request:BriefingRequest|null;briefing:SurfaceBriefing|null}>;
/** One active request only; never prefetch all regions. No detail can outlive its map selection. */
export function createSurfaceBriefingClient(surface:SurfaceClient,load:BriefingLoader){
  let state:BriefingState=Object.freeze({status:'idle',request:null,briefing:null}),generation=0,abort:AbortController|null=null,disposed=false;
  const listeners=new Set<()=>void>();
  const publish=(s:BriefingState)=>{state=Object.freeze(s);for(const l of [...listeners])l();};
  const current=()=>{const s=surface.getSnapshot(),sha=surface.currentSha();return s.status==='ready'&&s.packet&&sha&&s.selectedRegion!==null?{packet:s.packet,request:Object.freeze({identity:s.packet.identity,renderSha256:sha,regionId:s.selectedRegion})}:null;};
  const same=(a:BriefingRequest|null,b:BriefingRequest|null)=>!!a&&!!b&&a.renderSha256===b.renderSha256&&a.regionId===b.regionId;
  function clear(){generation++;abort?.abort();abort=null;if(state.status!=='idle')publish({status:'idle',request:null,briefing:null});}
  // Explicit show; subscription only invalidates, never starts a hidden network request.
  let off:(()=>void)|null=null;
  function connect(){if(!disposed&&!off)off=surface.subscribe(()=>{if(!same(state.request,current()?.request??null))clear();});}
  async function show(){if(disposed)return;connect();const c=current();if(!c){clear();return;}if(same(state.request,c.request)&&(state.status==='ready'||state.status==='loading'))return;
    clear();const token=generation,a=new AbortController();abort=a;publish({status:'loading',request:c.request,briefing:null});
    const live=()=>!disposed&&token===generation&&!a.signal.aborted&&same(c.request,current()?.request??null);
    try{const bytes=await load(c.request,a.signal);if(!live())return;const briefing=readSurfaceBriefing(bytes,c.packet,c.request.renderSha256,c.request.regionId);if(!live())return;abort=null;publish({status:'ready',request:c.request,briefing});}catch{if(live()){abort=null;publish({status:'error',request:c.request,briefing:null});}}
  }
  return {getSnapshot:()=>state,subscribe(l:()=>void){if(disposed)return()=>{};listeners.add(l);return()=>{listeners.delete(l);};},show,close(){off?.();off=null;clear();},dispose(){off?.();off=null;disposed=true;clear();listeners.clear();}};
}
