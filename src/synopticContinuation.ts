/** Later terms of a longer earlier run, e.g. ICON Global 00 UTC (+180 h) behind 06 UTC (+120 h).
 * The runs are never mixed: past the end of the newest run the whole catalogue entry changes. */
import {iconSurfaceSelection} from './iconSurfaceFields';
import {isOverviewMap,overviewFrames} from './iconOverviewCatalog';
import {seasonalMapFrames,seasonalMapKinds} from './nativeSeasonalComposite';
import {modelInstant,modelLeadLabel} from './modelForecastTime';
import {synopticLastTerm,type SynopticIndex} from './nativeSynopticFields';
import type {NativeFieldKind} from './nativeModelFields';

type Catalog={index:SynopticIndex;base:string};
const TERM_TOLERANCE=90*60000; // same as every map's nearest-term rule
/** The catalogue with the earlier run in place of the newest one, or null. */
export function laterRunCatalog(catalog:Catalog|null,id:string):Catalog|null{
 const model=catalog?.index.models[id],later=model?.previous;
 return catalog&&later?{base:catalog.base+'prev-',index:{...catalog.index,models:{...catalog.index.models,[id]:later}}}:null;
}
export function beyondNewestRun(catalog:Catalog|null,id:string,target:number){
 const model=catalog?.index.models[id];return Boolean(model?.previous&&target>synopticLastTerm(model)+TERM_TOLERANCE);
}
/** Valid times this catalogue offers for one map. */
export function synopticMapTerms(catalog:Catalog|null,id:string,parameter:string):string[]{
 const model=catalog?.index.models[id];if(!catalog||!model)return [];
 if(isOverviewMap(parameter)){const frames=overviewFrames(model,id);if(frames.length)return frames.map(f=>f.time)}
 if(parameter==='sigwx')return (model.cloudWeatherFrames??[]).map(f=>f.time);
 if(['synoptic','thetae','geopotential'].includes(parameter))return model.frames.map(f=>f.time);
 const surface=iconSurfaceSelection(catalog.index,id,parameter);
 return (seasonalMapKinds(parameter)?seasonalMapFrames(surface,parameter):surface?.products[parameter as NativeFieldKind]?.frames??[]).map(f=>f.time);
}
/** Names the second run wherever the timeline continues past the newest one. */
export function longerRunNote(shownRun:string|undefined,newestRun:string|undefined,longerRun:string|undefined,lastTime:string|undefined){
 const newest=modelInstant(newestRun),longer=modelInstant(longerRun);
 if(!Number.isFinite(newest)||!Number.isFinite(longer)||longer>=newest||!lastTime)return '';
 const utc=(ms:number)=>`${String(new Date(ms).getUTCHours()).padStart(2,'0')} UTC`;
 return modelInstant(shownRun)===longer?`Aus dem Lauf ${utc(longer)}; der neuere Lauf ${utc(newest)} endet früher`:`Danach bis ${modelLeadLabel(longerRun,lastTime)} aus dem früheren Lauf ${utc(longer)}`;
}
