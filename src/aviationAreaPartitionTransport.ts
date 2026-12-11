import { AREA_PARTITION_LAYERS, createAviationAreaFullGrid, type ClassifiedHour, type PartitionIdentity } from './aviationAreaFullGrid';

/** QA-only transport of classified hourly planes, not a meteorological or release attestation. */
const MAGIC = [77, 65, 80, 49] as const; // MAP1
const HEADER = 50, HOUR = 3600000, HOURS = 9, MAX_CELLS = 1_000_000;
const widths = [3, 3, 3, 2, 3] as const;
const maxima = [3, 4, 4, 1, 4] as const;
type Expected = PartitionIdentity & {startHour: 0 | 9};
type Geometry = Parameters<typeof createAviationAreaFullGrid>[2];
const hashOK = (v: unknown): v is string => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
function validate(id: Expected) {
  if (!id || !['icon-d2','icon-d2-ruc'].includes(id.model) || !hashOK(id.gridSha256) || !Number.isSafeInteger(id.runMs) || id.runMs < 0 || id.runMs % (id.model === 'icon-d2' ? 3*HOUR : HOUR) || !Number.isFinite(new Date(id.runMs+18*HOUR).getTime()) || !Number.isInteger(id.cellCount) || id.cellCount < 1 || id.cellCount > MAX_CELLS || (id.startHour!==0 && id.startHour!==9)) throw new Error('Invalid transport identity');
}
function hashBytes(hash:string) { if(!hashOK(hash))throw new Error('Invalid hash');return Uint8Array.from({length:32},(_,i)=>parseInt(hash.slice(i*2,i*2+2),16)); }
function hex(bytes:Uint8Array){return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');}
function maximumBytes(n:number){return HEADER+HOURS*(33+5+widths.reduce((sum,w)=>sum+Math.max(1,Math.ceil(n*w/8)),0));}
function plane(row:Int8Array,index:number,n:number){
  if(!(row instanceof Int8Array)||row.length!==n)throw new Error('Invalid plane length');
  let constant=true;const first=row[0];
  for(const v of row){if(v< -1||v>maxima[index])throw new Error('Invalid classified rank');if(v!==first)constant=false;}
  if(constant)return Uint8Array.of(0,first+1);
  const w=widths[index],out=new Uint8Array(1+Math.ceil(n*w/8));out[0]=1;
  let acc=0,bits=0,pos=1;
  for(const v of row){acc|=(v+1)<<bits;bits+=w;if(bits>=8){out[pos++]=acc&255;acc>>>=8;bits-=8;}}
  if(bits)out[pos]=acc;
  return out;
}
/** Caller must provide canonical classified values from upstream, in hour order. Copy at push. */
export function createAviationPartitionEncoder(identity:Expected){
  validate(identity);const id={...identity};const header=new Uint8Array(HEADER),view=new DataView(header.buffer);
  header.set(MAGIC);header[4]=id.model==='icon-d2'?0:1;header[5]=id.startHour;view.setUint32(6,id.cellCount,true);view.setFloat64(10,id.runMs,true);header.set(hashBytes(id.gridSha256),18);
  const chunks=[header];let hours=0,finished=false;
  return {
    push(slot:ClassifiedHour|null){
      if(finished||hours>=HOURS)throw new Error('Window already full');
      if(slot===null)chunks.push(Uint8Array.of(0));
      else {
        if(!slot||slot.model!==id.model||slot.runMs!==id.runMs||slot.gridSha256!==id.gridSha256||slot.cellCount!==id.cellCount||slot.validMs!==id.runMs+(id.startHour+hours)*HOUR||!hashOK(slot.sourceManifestSha256)||!slot.layers)throw new Error('Foreign transport slot');
        const h=new Uint8Array(33);h[0]=1;h.set(hashBytes(slot.sourceManifestSha256),1);
        const rows=AREA_PARTITION_LAYERS.map((k,i)=>plane(slot.layers[k],i,id.cellCount)); // validate all before mutation
        chunks.push(h,...rows);
      }
      hours++;
    },
    finish(){
      if(finished||hours!==HOURS)throw new Error('Expected nine explicit snapshots');finished=true;
      const out=new Uint8Array(chunks.reduce((s,c)=>s+c.length,0));let pos=0;for(const c of chunks){out.set(c,pos);pos+=c.length;}chunks.length=0;return out;
    }
  };
}
/** Synchronous bounded decoder/replay. No output until all bytes parsed and exact EOF checked.
 * Expected identity must come from an independently trusted manifest. A hash label alone is not evidence.
 * Call verified variant for payload digest verification. Native geometry is a separate trusted input. */
export function decodeAviationPartitionWindow(bytes:Uint8Array,expected:Expected,geometry:Geometry){
  validate(expected);const id={...expected};
  if(!(bytes instanceof Uint8Array)||bytes.length<HEADER+HOURS||bytes.length>maximumBytes(id.cellCount))throw new Error('Invalid transport size');
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if(MAGIC.some((b,i)=>bytes[i]!==b)||bytes[4]!== (id.model==='icon-d2'?0:1)||bytes[5]!==id.startHour||view.getUint32(6,true)!==id.cellCount||view.getFloat64(10,true)!==id.runMs||hex(bytes.subarray(18,50))!==id.gridSha256)throw new Error('Foreign or unsupported transport header');
  let pos=HEADER;
  const take=(n:number)=>{if(pos+n>bytes.length)throw new Error('Truncated transport');const v=bytes.subarray(pos,pos+n);pos+=n;return v;};
  const readPlane=(i:number)=>{
    const mode=take(1)[0],n=id.cellCount,max=maxima[i]+1;
    if(mode===0){const v=take(1)[0];if(v>max)throw new Error('Invalid constant rank');return new Int8Array(n).fill(v-1);}
    if(mode!==1)throw new Error('Unsupported plane mode');
    const w=widths[i],packed=take(Math.ceil(n*w/8)),mask=(1<<w)-1,row=new Int8Array(n);
    let acc=0,bits=0,j=0,constant=true;
    for(let c=0;c<n;c++){while(bits<w){acc|=packed[j++]<<bits;bits+=8;}const v=acc&mask;acc>>>=w;bits-=w;if(v>max)throw new Error('Invalid packed rank');row[c]=v-1;if(c&&row[c]!==row[0])constant=false;}
    if(acc!==0||constant)throw new Error('Noncanonical padding or constant plane');
    return row;
  };
  const producer=createAviationAreaFullGrid(id,id.startHour,geometry);
  for(let h=0;h<HOURS;h++){
    const mode=take(1)[0];if(mode===0){producer.push(null);continue;}if(mode!==1)throw new Error('Invalid hour marker');
    const sourceManifestSha256=hex(take(32)),layers={} as Record<typeof AREA_PARTITION_LAYERS[number],Int8Array>;
    for(let i=0;i<AREA_PARTITION_LAYERS.length;i++)layers[AREA_PARTITION_LAYERS[i]]=readPlane(i);
    producer.push({...id,validMs:id.runMs+(id.startHour+h)*HOUR,sourceManifestSha256,layers});
  }
  if(pos!==bytes.length)throw new Error('Trailing transport bytes');
  return {manifest:producer.seal(),nextLayer:()=>producer.nextLayer()};
}
/** Digest verification before decoding. Caller must pin expected hash from a trusted source;
 * neither transport hash nor grid label authenticates the original GRIB or geometry by itself. */
export async function decodeVerifiedAviationPartitionWindow(bytes:Uint8Array,expected:Expected,geometry:Geometry,expectedSha256:string){
  validate(expected);if(!hashOK(expectedSha256)||!(bytes instanceof Uint8Array)||bytes.length<HEADER+HOURS||bytes.length>maximumBytes(expected.cellCount))throw new Error('Invalid digest or transport size');
  const copy=Uint8Array.from(bytes),id={...expected};
  const digest=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',copy)));
  if(digest!==expectedSha256)throw new Error('Transport SHA-256 mismatch');
  return decodeAviationPartitionWindow(copy,id,geometry);
}
