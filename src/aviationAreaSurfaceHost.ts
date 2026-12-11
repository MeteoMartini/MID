import {validateSurfaceCatalog,type SurfaceCatalog,type SurfaceLoader,type SurfacePin} from './aviationAreaSurfaceClient';
import {MAX_BRIEFING_BYTES,type BriefingLoader,type BriefingRequest} from './aviationAreaSurfaceBriefing';
import {validateSurfaceRenderIdentity,MAX_SURFACE_RENDER_BYTES} from './aviationAreaSurfaceRenderContract';

/** Host transport for the REFERENCE product only. The caller supplies an independently
 * authenticated catalog, approved endpoint and existing authenticated fetch. No discovery,
 * arbitrary URLs, automatic polling, fallback, credentials or production authorization here. */
export type SurfaceHostTransportOptions = {
  catalog: SurfaceCatalog;
  trustedOrigin: string;
  basePath: string;
  fetch: (url: string, init: RequestInit) => Promise<Response>;
};
const sameIdentity=(a:SurfacePin['identity'],b:SurfacePin['identity'])=>JSON.stringify(validateSurfaceRenderIdentity(a))===JSON.stringify(validateSurfaceRenderIdentity(b));
function baseUrl(origin:string,path:string){
  const url=new URL(origin);
  if(url.protocol!=='https:'||url.origin!==origin||url.username||url.password||typeof path!=='string'||!/^\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\/$/.test(path))throw new Error('Unapproved surface endpoint');
  return origin+path;
}
function stopped(signal:AbortSignal){if(signal.aborted)throw new DOMException('Aborted','AbortError');}
async function boundedResponse(response:Response,expectedUrl:string,limit:number,exact:number|null,signal:AbortSignal){
  // Fetch must reject redirects; also independently verify the effective URL. No opaque,
  // partial, unexpected content or unbounded arrayBuffer() allocation.
  const fail=async(message:string)=>{try{await response.body?.cancel();}catch{}throw new Error(message);};
  if(signal.aborted)return fail('Aborted');
  if(response.status!==200||response.redirected||response.url!==expectedUrl||response.type==='opaque'||response.type==='opaqueredirect'||response.headers.has('content-range')||response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json'||!response.body)return fail('Invalid surface HTTP response');
  const length=response.headers.get('content-length'),encoding=response.headers.get('content-encoding');
  // Content-Length describes encoded wire bytes when compressed; count decoded bytes below.
  if(length!==null&&(!/^[0-9]+$/.test(length)||!Number.isSafeInteger(Number(length))||Number(length)<1||Number(length)>limit||((!encoding||encoding==='identity')&&exact!==null&&Number(length)!==exact)))return fail('Invalid surface length header');
  const reader=response.body.getReader(),out=new Uint8Array(exact??limit);let offset=0,success=false;
  const cancel=()=>{void reader.cancel().catch(()=>{});};signal.addEventListener('abort',cancel,{once:true});
  try{
    stopped(signal);
    for(;;){const {done,value}=await reader.read();stopped(signal);if(done)break;if(!(value instanceof Uint8Array)||value.length>out.length-offset)throw new Error('Surface response budget exceeded');out.set(value,offset);offset+=value.length;}
    if(offset===0||(exact!==null&&offset!==exact))throw new Error('Incomplete surface response');
    success=true;return offset===out.length?out:out.slice(0,offset);
  }finally{signal.removeEventListener('abort',cancel);if(!success)void reader.cancel().catch(()=>{});reader.releaseLock();}
}
export function createSurfaceHostTransport(options:SurfaceHostTransportOptions){
  const pins=validateSurfaceCatalog(options.catalog),base=baseUrl(options.trustedOrigin,options.basePath),fetcher=options.fetch;
  if(typeof fetcher!=='function')throw new Error('Missing host fetch');
  function pinned(sha:string,identity:SurfacePin['identity']){const p=pins.find(x=>x.sha256===sha);if(!p||!sameIdentity(p.identity,identity))throw new Error('Unknown surface pin');return p;}
  async function get(url:string,limit:number,exact:number|null,signal:AbortSignal){stopped(signal);return boundedResponse(await fetcher(url,{method:'GET',redirect:'error',cache:'no-store',credentials:'same-origin',referrerPolicy:'no-referrer',headers:{Accept:'application/json'},signal}),url,limit,exact,signal);}
  const load:SurfaceLoader=async(request,signal)=>{const p=pinned(request.sha256,request.identity);if(request.byteLength!==p.byteLength)throw new Error('Foreign surface byte length');return get(`${base}render/${p.sha256}.json`,MAX_SURFACE_RENDER_BYTES,p.byteLength,signal);};
  const loadBriefing:BriefingLoader=async(request:BriefingRequest,signal)=>{const p=pinned(request.renderSha256,request.identity);if(!Number.isInteger(request.regionId)||request.regionId<0||request.regionId>=p.identity.cellCount)throw new Error('Invalid briefing region');return get(`${base}briefing/${p.sha256}/${request.regionId}.json`,MAX_BRIEFING_BYTES,null,signal);};
  return Object.freeze({catalog:pins,load,loadBriefing});
}
