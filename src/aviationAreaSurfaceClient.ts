import {readAviationSurfaceRenderPacket,validateSurfaceRenderIdentity,MAX_SURFACE_RENDER_BYTES,type SurfaceRenderIdentity} from './aviationAreaSurfaceRenderContract';

/** Reference-only client. Pins must come from an independently trusted catalog, not the response itself.
 * No network endpoint, polling, raw mesh, GPU owner or production admission is established here. */
export type SurfaceWindow=0|9;
export type SurfacePin={identity:SurfaceRenderIdentity;sha256:string;byteLength:number};
export type SurfaceCatalog=readonly [SurfacePin,SurfacePin];
export type SurfacePacket=Awaited<ReturnType<typeof readAviationSurfaceRenderPacket>>;
export type SurfaceFeature=SurfacePacket['surface']['features'][number];
export type SurfaceLoader=(pin:Readonly<SurfacePin>,signal:AbortSignal)=>Promise<Uint8Array>;
export type SurfaceClientState={window:SurfaceWindow;status:'idle'|'loading'|'ready'|'error';packet:SurfacePacket|null;selectedRegion:number|null};
const hash=(v:unknown)=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
function copyPin(p:SurfacePin,startHour:SurfaceWindow):SurfacePin{
  if(!p||!hash(p.sha256)||!Number.isSafeInteger(p.byteLength)||p.byteLength<1||p.byteLength>MAX_SURFACE_RENDER_BYTES)throw new Error('Invalid render pin');
  const identity=validateSurfaceRenderIdentity(p.identity);
  if(identity.startHour!==startHour)throw new Error('Invalid render window order');
  return Object.freeze({identity:Object.freeze(identity),sha256:p.sha256,byteLength:p.byteLength});
}
export function validateSurfaceCatalog(c:SurfaceCatalog):SurfaceCatalog{
  if(!Array.isArray(c)||c.length!==2)throw new Error('Expected two pinned windows');
  const a=copyPin(c[0],0),b=copyPin(c[1],9);
  const x=a.identity,y=b.identity;
  if(x.model!==y.model||x.runMs!==y.runMs||x.gridSha256!==y.gridSha256||x.cellCount!==y.cellCount||x.planSha256!==y.planSha256||x.bundleSha256!==y.bundleSha256||x.geometrySha256!==y.geometrySha256||a.sha256===b.sha256)throw new Error('Inconsistent paired render catalog');
  return Object.freeze([a,b] as const);
}
// Wire bytes must be bounded by the transport too; this adapter checks the exact count before decoding.
// A loader must not accept URLs or pin changes from the packet. Cancellation is advisory to the loader;
// request generation additionally prevents stale responses, even when cancellation is ignored.
export function createSurfaceClient(catalog:SurfaceCatalog,load:SurfaceLoader){
  const pins=validateSurfaceCatalog(catalog);
  if(typeof load!=='function')throw new Error('Missing render loader');
  let state:SurfaceClientState=Object.freeze({window:0,status:'idle',packet:null,selectedRegion:null}),generation=0,controller:AbortController|null=null,disposed=false;
  const listeners=new Set<()=>void>();
  const publish=(next:SurfaceClientState)=>{state=Object.freeze(next);for(const listener of [...listeners])listener();};
  const invalidate=()=>{generation++;controller?.abort();controller=null;};
  // The parsed reference packet contains only JSON arrays and records. Freeze to prevent a consumer
  // mutating data after its byte verification. No extra copy or mesh allocation.
  const freezePacket=(p:SurfacePacket)=>{for(const f of p.surface.features){for(const ring of f.geometry.coordinates){for(const xy of ring)Object.freeze(xy);Object.freeze(ring);}Object.freeze(f.geometry.coordinates);Object.freeze(f.geometry);Object.freeze(f.properties);Object.freeze(f);}Object.freeze(p.surface.features);Object.freeze(p.surface);for(const s of p.sampleSources)Object.freeze(s);Object.freeze(p.sampleSources);Object.freeze(p.identity);return Object.freeze(p);};
  async function show(window:SurfaceWindow,force=false){
    if(disposed)return;
    if(window!==0&&window!==9)throw new Error('Invalid selected window');
    if(!force&&state.window===window&&(state.status==='ready'||state.status==='loading'))return;
    invalidate();const token=generation,abort=new AbortController();controller=abort;
    const pin=pins[window===0?0:1];
    publish({window,status:'loading',packet:null,selectedRegion:null});
    try{
      const bytes=await load(pin,abort.signal);
      if(disposed||generation!==token||abort.signal.aborted)return;
      if(!(bytes instanceof Uint8Array)||bytes.length!==pin.byteLength)throw new Error('Render length mismatch');
      const packet=await readAviationSurfaceRenderPacket(bytes,pin.sha256,pin.identity);
      if(disposed||generation!==token||abort.signal.aborted)return;
      controller=null;publish({window,status:'ready',packet:freezePacket(packet),selectedRegion:null});
    }catch{
      if(disposed||generation!==token||abort.signal.aborted)return;
      controller=null;publish({window,status:'error',packet:null,selectedRegion:null});
    }
  }
  return {
    getSnapshot:()=>state,
    subscribe(listener:()=>void){if(disposed)return()=>{};listeners.add(listener);return()=>{listeners.delete(listener);};},
    show,
    retry:()=>show(state.window,true),
    select(regionId:number,renderSha256:string){
      if(disposed||state.status!=='ready'||!state.packet||renderSha256!==pins[state.window===0?0:1].sha256||!Number.isInteger(regionId)||regionId<0||state.packet.surface.features[regionId]?.id!==regionId)return false;
      if(state.selectedRegion!==regionId)publish({...state,selectedRegion:regionId});return true;
    },
    clearSelection(){if(!disposed&&state.selectedRegion!==null)publish({...state,selectedRegion:null});},
    close(){if(disposed)return;invalidate();publish({window:state.window,status:'idle',packet:null,selectedRegion:null});},
    dispose(){if(disposed)return;disposed=true;invalidate();state=Object.freeze({window:state.window,status:'idle',packet:null,selectedRegion:null});listeners.clear();},
    currentSha:()=>state.status==='ready'?pins[state.window===0?0:1].sha256:null,
  };
}
export type SurfaceClient=ReturnType<typeof createSurfaceClient>;

/** Non-color encoding for legend, map and accessible list. These are MID diagnostic ranks,
 * never flight rules or official warnings. No local threshold calculation. */
export function surfaceRegionLabel(feature:SurfaceFeature){
  const p=feature.properties;
  if(p.status==='unavailable')return 'Keine Daten';
  if(p.status==='partial')return `Unvollständig · höchste bekannte Stufe ${p.knownWorst!+1}`;
  return `Vorherrschende Stufe ${p.mapRank!+1} · höchste Stufe ${p.knownWorst!+1}`;
}
