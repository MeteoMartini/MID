import {buildAviationSurfaceRenderPacket,replayAviationSurfaceRenderRegion} from './aviationAreaSurfaceRender';
import {readAviationSurfaceRenderPacket,validateSurfaceRenderIdentity,MAX_SURFACE_RENDER_BYTES,type SurfaceRenderIdentity} from './aviationAreaSurfaceRenderContract';
import {validateSurfaceCatalog,type SurfaceCatalog,type SurfacePin} from './aviationAreaSurfaceClient';
import {MAX_BRIEFING_BYTES,readSurfaceBriefing,type BriefingRequest} from './aviationAreaSurfaceBriefing';
import type {SurfaceHourLoader} from './aviationAreaSurfaceRun';

/** Producer-side reference service. Entire pair verified before exposing catalog; actual
 * immutable publication, authentication, rate limiting, freshness and authorization belong
 * to existing Data/RUC host. Never expose this expensive replay as a public anonymous route. */
type BuildArgs=Parameters<typeof buildAviationSurfaceRenderPacket>;
const MAX_PLAN_BYTES=8192,MAX_CELLS=1_000_000;
function copyBytes(b:Uint8Array,max:number){if(!(b instanceof Uint8Array)||b.length<1||b.length>max)throw new Error('Invalid bounded producer input');return Uint8Array.from(b);}
export async function prepareSurfaceReferencePublication(identity:SurfaceRenderIdentity,planBytes:BuildArgs[1],bundleBytes:BuildArgs[2],windows:BuildArgs[3],geometry:BuildArgs[4],load:SurfaceHourLoader){
  const first=validateSurfaceRenderIdentity(identity);
  if(first.startHour!==0||typeof load!=='function')throw new Error('Expected first reference window and source loader');
  const plan=copyBytes(planBytes,MAX_PLAN_BYTES),bundle=copyBytes(bundleBytes,MAX_PLAN_BYTES);
  if(!Array.isArray(windows)||windows.length!==2)throw new Error('Invalid paired window inventory');
  const max=50+9*(43+Math.ceil(first.cellCount*14/8));const pair=windows.map(w=>copyBytes(w,max));
  if(!geometry||!Number.isInteger(geometry.vertexCount)||geometry.vertexCount<3||geometry.vertexCount>3*MAX_CELLS||!(geometry.triangles instanceof Uint32Array)||geometry.triangles.length!==first.cellCount*3||!(geometry.areas instanceof Float64Array)||geometry.areas.length!==first.cellCount||!(geometry.lonLat instanceof Float64Array)||geometry.lonLat.length!==geometry.vertexCount*2)throw new Error('Invalid publication geometry');
  const g={...geometry,triangles:Uint32Array.from(geometry.triangles),areas:Float64Array.from(geometry.areas),lonLat:Float64Array.from(geometry.lonLat)};
  const artifacts: {pin:SurfacePin;bytes:Uint8Array}[]=[];
  for(const startHour of [0,9] as const){
    const id={...first,startHour},p=await buildAviationSurfaceRenderPacket(id,plan,bundle,pair,g);
    const bytes=copyBytes(p.bytes,MAX_SURFACE_RENDER_BYTES);
    await readAviationSurfaceRenderPacket(bytes,p.sha256,id);
    artifacts.push({pin:{identity:id,sha256:p.sha256,byteLength:bytes.length},bytes});
  }
  const catalog=validateSurfaceCatalog(artifacts.map(x=>x.pin) as unknown as SurfaceCatalog);
  function selected(sha:string){const i=catalog.findIndex(p=>p.sha256===sha);if(i<0)throw new Error('Unknown published surface');return {pin:catalog[i],bytes:artifacts[i].bytes};}
  let busy=false;
  return Object.freeze({catalog,readRender(sha:string){return Uint8Array.from(selected(sha).bytes);},async readBriefing(request:BriefingRequest){
    const {pin,bytes}=selected(request.renderSha256);
    if(JSON.stringify(validateSurfaceRenderIdentity(request.identity))!==JSON.stringify(pin.identity)||!Number.isInteger(request.regionId)||request.regionId<0||request.regionId>=pin.identity.cellCount)throw new Error('Foreign briefing request');
    // In-process safeguard, not distributed rate limiting. No queue or blind retry.
    if(busy)throw new Error('Reference producer busy');busy=true;
    try{const regionId=request.regionId,packet=await readAviationSurfaceRenderPacket(bytes,pin.sha256,pin.identity);
      if(packet.surface.features[regionId]?.id!==regionId)throw new Error('Unknown published region');
      const detail=await replayAviationSurfaceRenderRegion(pin.identity,bytes,pin.sha256,regionId,load,plan,bundle,pair,g);
      const output=new TextEncoder().encode(JSON.stringify(detail));if(output.length>MAX_BRIEFING_BYTES)throw new Error('Briefing budget exceeded');
      readSurfaceBriefing(output,packet,pin.sha256,regionId);return output;
    }finally{busy=false;}
  }});
}
