import type { Grid } from './aviationAreaOutlookCore';

/** QA-only native upper-wind profile screen. Never a jet-axis or CAT detector. */
const HOUR = 3600000, KT = 3600 / 1852;
const P0 = 101325, T0 = 288.15, LAPSE = .0065, G = 9.80665, R = 287.05287;
const T11 = T0 - LAPSE * 11000, P11 = P0 * (T11 / T0) ** (G / (R * LAPSE));
const P20 = P11 * Math.exp(-G * 9000 / (R * T11));
export const UPPER_WIND_SCOPE_PA = [10000, 40000] as const;
export const MAX_WIND_CELLS = 1_000_000;
export const MAX_WIND_LEVELS = 128;
export const WIND_STATUS = { unknown: 0, belowScreen: 1, unresolved: 2, candidate: 3 } as const;
const hashOK = (s: unknown) => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s);
type Identity = Pick<Grid, 'model' | 'runMs' | 'gridSha256'> & {validMs: number; cellCount: number; verticalGridSha256: string};
type Values = Float32Array | Float64Array;
type Field = Identity & { level: number; sourceSha256: string; values: Values; stepType: 'instant' };
export type NativeWindLevel = {u: Field & {parameter:'U'; unit:'m s-1'; orientation:'earth-east-north'}, v: Field & {parameter:'V'; unit:'m s-1'; orientation:'earth-east-north'}, p: Field & {parameter:'P'; unit:'Pa'; verticalLocation:'full-model-level'}};
/** ISA geopotential pressure altitude; no use of geometric or terrain elevation. */
export function pressureFlightLevel(pa: number): number | null {
  if (!Number.isFinite(pa) || pa < P20 || pa > P0) return null;
  const metres = pa >= P11 ? T0 / LAPSE * (1 - (pa / P0) ** (R * LAPSE / G)) : 11000 - R * T11 / G * Math.log(pa / P11);
  return metres / 30.48;
}
export function windFromDegrees(u: number, v: number): number | null {
  if (!Number.isFinite(u) || !Number.isFinite(v) || (u === 0 && v === 0)) return null;
  return (Math.atan2(-u, -v) * 180 / Math.PI + 360) % 360;
}
function validateIdentity(id: Identity) {
  if (!id || !['icon-d2','icon-d2-ruc'].includes(id.model) || !hashOK(id.gridSha256) || !hashOK(id.verticalGridSha256) || !Number.isSafeInteger(id.runMs) || id.runMs < 0 || id.runMs % (id.model === 'icon-d2' ? 3*HOUR : HOUR) || !Number.isSafeInteger(id.validMs) || !Number.isFinite(new Date(id.validMs).getTime()) || id.validMs < id.runMs || id.validMs >= id.runMs+18*HOUR || (id.validMs-id.runMs)%HOUR || !Number.isInteger(id.cellCount) || id.cellCount < 1 || id.cellCount > MAX_WIND_CELLS) throw new Error('Invalid wind identity');
}
/** Caller declares the expected contiguous full-model levels, top to bottom.
 * Original GRIB admission, authoritative level inventory and full spatial footprint are upstream.
 * One level at a time; arrays are never retained. NaN = decoded missing, never zero.
 */
export function createNativeWindScreen(identity: Identity, expectedLevels: readonly number[]) {
  validateIdentity(identity);
  if (!Array.isArray(expectedLevels) || expectedLevels.length < 3 || expectedLevels.length > MAX_WIND_LEVELS || Array.from(expectedLevels).some((v,i)=>!Number.isInteger(v)||v<1||v>MAX_WIND_LEVELS||(i>0&&v!==expectedLevels[i-1]+1))) throw new Error('Invalid contiguous vertical inventory');
  const id={...identity}, levels=[...expectedLevels], n=id.cellCount;
  const bestU=new Float64Array(n).fill(NaN),bestV=new Float64Array(n).fill(NaN),bestP=new Float64Array(n).fill(NaN),bestSpeed=new Float64Array(n).fill(-1),bestIndex=new Int16Array(n).fill(-1);
  const previousP=new Float64Array(n).fill(NaN), firstP=new Float64Array(n).fill(NaN),previousSpeed=new Float64Array(n).fill(NaN),above=new Float64Array(n).fill(NaN),below=new Float64Array(n).fill(NaN);
  const known=new Uint8Array(n), ties=new Uint8Array(n);
  const sources: ({level:number; uSha256:string; vSha256:string; pSha256:string}|null)[]=[];
  let done=false;
  function fieldOK(f:Field,level:number){return f && f.model===id.model && f.runMs===id.runMs && f.validMs===id.validMs && f.gridSha256===id.gridSha256 && f.verticalGridSha256===id.verticalGridSha256 && f.cellCount===n && f.level===level && hashOK(f.sourceSha256) && f.stepType==='instant' && (f.values instanceof Float32Array || f.values instanceof Float64Array) && f.values.length===n;}
  return {
    push(input: NativeWindLevel | null) {
      const k=sources.length, level=levels[k];
      if(done||k>=levels.length)throw new Error('Vertical inventory closed');
      if(input===null){sources.push(null);previousSpeed.fill(NaN);return;}
      if(!input || !fieldOK(input.u,level)||!fieldOK(input.v,level)||!fieldOK(input.p,level)||input.u.parameter!=='U'||input.v.parameter!=='V'||input.p.parameter!=='P'||input.u.unit!=='m s-1'||input.v.unit!=='m s-1'||input.p.unit!=='Pa'||input.u.orientation!=='earth-east-north'||input.v.orientation!=='earth-east-north'||input.p.verticalLocation!=='full-model-level')throw new Error('Foreign or incompatible wind field');
      const u=input.u.values,v=input.v.values,p=input.p.values;
      // Validate before state mutation, including pressure ordering across missing levels.
      for(let c=0;c<n;c++){
        const a=u[c],b=v[c],q=p[c];
        if ((!Number.isNaN(a)&&!Number.isFinite(a))||(!Number.isNaN(b)&&!Number.isFinite(b))||(!Number.isNaN(q)&&(!Number.isFinite(q)||q<=0||q>110000||q<=previousP[c]))|| (Number.isFinite(a)&&Number.isFinite(b)&&!Number.isFinite(Math.hypot(a,b)*KT)))throw new Error('Invalid decoded wind or nonmonotone pressure');
      }
      for(let c=0;c<n;c++){
        const a=u[c],b=v[c],q=p[c];
        if(Number.isFinite(q)){if(Number.isNaN(firstP[c]))firstP[c]=q;previousP[c]=q;}
        const s=Number.isFinite(a)&&Number.isFinite(b)&&Number.isFinite(q)?Math.hypot(a,b):NaN;
        if(bestIndex[c]===k-1&&k>0)below[c]=s;
        if(Number.isFinite(s)){
          known[c]++;
          if(q>=UPPER_WIND_SCOPE_PA[0]&&q<=UPPER_WIND_SCOPE_PA[1]){
            if(s>bestSpeed[c]){bestSpeed[c]=s;bestU[c]=a;bestV[c]=b;bestP[c]=q;bestIndex[c]=k;above[c]=previousSpeed[c];below[c]=NaN;ties[c]=0;}
            else if(s===bestSpeed[c])ties[c]=1;
          }
        }
        previousSpeed[c]=s;
      }
      sources.push({level,uSha256:input.u.sourceSha256,vSha256:input.v.sourceSha256,pSha256:input.p.sourceSha256});
    },
    finish(){
      if(done||sources.length!==levels.length)throw new Error('Expected every explicit level');
      done=true;
      const status=new Uint8Array(n), nativeLevel=new Uint16Array(n),counts=[0,0,0,0];
      for(let c=0;c<n;c++){
        const k=bestIndex[c];
        if(k>=0)nativeLevel[c]=levels[k];
        // Missing or incomplete scope cannot assert below threshold or a unique maximum.
        if(known[c]!==levels.length||!(firstP[c]<UPPER_WIND_SCOPE_PA[0])||!(previousP[c]>UPPER_WIND_SCOPE_PA[1])||k<0)status[c]=WIND_STATUS.unknown;
        else if(bestSpeed[c]*KT<80)status[c]=WIND_STATUS.belowScreen;
        else if(ties[c]||k===0||k===levels.length-1||!(bestSpeed[c]>above[c]&&bestSpeed[c]>below[c]))status[c]=WIND_STATUS.unresolved;
        else status[c]=WIND_STATUS.candidate;
        counts[status[c]]++;
      }
      return {schema:'mid.aviation-native-wind-screen.reference.v1' as const,...id,levels,sources,status,nativeLevel,knownLevelCount:known,uMs:bestU,vMs:bestV,pressurePa:bestP,counts,originalBytesVerified:false as const,verticalInventoryVerified:false as const,nativeSpatialCoverageVerified:false as const,jetAxisVerified:false as const,releaseAuthorized:false as const,flightAuthorization:false as const};
    }
  };
}
type Screen=ReturnType<ReturnType<typeof createNativeWindScreen>['finish']>;
/** Witness from a trusted in-process screen, not an arbitrary wire payload. */
export function nativeWindWitness(screen:Screen,cell:number){
  if(!Number.isInteger(cell)||cell<0||cell>=screen.cellCount)throw new Error('Foreign native cell');
  if(!screen.nativeLevel[cell])return null;
  const u=screen.uMs[cell],v=screen.vMs[cell],p=screen.pressurePa[cell];
  const source=screen.sources[screen.levels.indexOf(screen.nativeLevel[cell])];
  return {cell,level:screen.nativeLevel[cell],validMs:screen.validMs,pressurePa:p,uMs:u,vMs:v,speedKt:Math.hypot(u,v)*KT,flightLevel:pressureFlightLevel(p),windFromDegrees:windFromDegrees(u,v),status:screen.status[cell],source};
}
