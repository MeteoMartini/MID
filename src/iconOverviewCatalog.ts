/** Which models publish the complete overview, and for which terms. */
import type {NativeFrameRef} from './nativeModelFields';
import type {SynopticIndex,SynopticModel} from './nativeSynopticFields';

export type OverviewMapId='winter-berge'|'sommer-gewitter';
export type OverviewModelId='icon-d2'|'icon-eu'|'icon';
const OVERVIEW_MODELS=['icon-d2','icon-eu','icon'] as const;
export const isOverviewMap=(id:string):id is OverviewMapId=>id==='winter-berge'||id==='sommer-gewitter';

/** Terms of the model that may be shown, or none. One damaged reference withdraws the map of that model. */
export function overviewFrames(model:SynopticModel|undefined,id:string):NativeFrameRef[]{
 const frames=model?.overviewFrames,run=Date.parse(model?.run??'');
 return OVERVIEW_MODELS.some(m=>m===id)&&Array.isArray(frames)&&frames.length>0&&frames.length<=40&&new Set(frames.map(f=>f.hour)).size===frames.length&&
  frames.every(f=>Number.isInteger(f.hour)&&f.hour>=1&&f.hour<=180&&Date.parse(f.time)===run+f.hour*3600000&&f.file===`${id}-ov-${String(f.hour).padStart(3,'0')}.bin`&&f.encoding==='gzip-json'&&/^[a-f0-9]{64}$/.test(f.sha256)&&[f.bytes,f.decodedBytes].every(n=>Number.isInteger(n)&&n!>0&&n!<=12000000)&&(f.intervalHours===1||f.intervalHours===3)&&f.intervalHours<=f.hour)?frames:[];
}
export function overviewSources(index:SynopticIndex|null|undefined){
 return OVERVIEW_MODELS.filter(id=>overviewFrames(index?.models[id],id).length).map(id=>({id,label:index!.models[id].label,resolutionKm:index!.models[id].resolutionKm*(id==='icon-d2'?2:1),sourceGrid:'native' as const}));
}
