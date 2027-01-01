import {readDurableStorageValue} from './storageSafety';
import {seasonalMapFrames,seasonalMapKinds} from './nativeSeasonalComposite';
import type {NativeFieldKind,NativeIndex,NativeFrameRef} from './nativeModelFields';
import {UNIFIED_WMS_PARAMETERS,unifiedWmsChoices} from './unifiedWmsCatalog';
import {alphabeticalMapOptions} from './mapOptionOrdering';
import type {WeatherMapCatalog} from './WeatherMapsData';
import type {SynopticIndex} from './nativeSynopticFields';
import {iconSurfaceSources} from './iconSurfaceFields';
import {isOverviewMap,overviewSources} from './iconOverviewCatalog';

export const UNIFIED_MAP_PARAMETERS:{id:string;label:string;detail:string}[]=[
 {id:'synoptic',label:'Synoptik-Komposit',detail:'Theta-E 850 hPa · Höhenlinien 500 hPa · MSL · Feuchte 700 hPa · Strömung 300 hPa'},
 {id:'winter-berge',label:'Winter & Berge · Wetterübersicht',detail:'Regen, Schneeregen, Schnee und gefrierender Regen nach Stärke, Schneehöhe am Boden, Isobaren mit Hoch- und Tiefzentren und Schichtdicke 500–1000 hPa aus einem Modelllauf und Termin. Keine Glätteprognose'},
 {id:'sommer-gewitter',label:'Sommer · Wetterübersicht',detail:'Temperatur 2 m, Bewölkung, Niederschlag nach Phase und Stärke, Gewitter im Modellwetter und Isobaren mit Hoch- und Tiefzentren aus einem Modelllauf und Termin; Böen-Linien zuschaltbar. Keine amtliche Warnung'},
 {id:'temperature',label:'Temperatur · 2 m',detail:'Momentanwert'},
 {id:'precipitation',label:'Niederschlag · 1 h',detail:'Stundensumme bis zum Rastertermin'},
 {id:'totals',label:'Niederschlagssumme',detail:'6 / 12 / 24 / 48 h ab Modelllaufstart'},
 {id:'observed',label:'Gefallener Niederschlag',detail:'RADOLAN · vollständige Messstunden'},
 {id:'wind',label:'Wind · 10 m',detail:'Mittelwind'},
 {id:'gust',label:'Böen · 10 m',detail:'Modelliertes Böenmaximum; das Quellenintervall ist nur bei nachgewiesenen Originalmetadaten anzugeben'},
 {id:'cloud',label:'Gesamtbewölkung',detail:'Bedeckungsgrad'},
 {id:'pressure',label:'Bodendruck · MSL',detail:'Auf Meereshöhe reduzierter Druck'},
 {id:'thetae',label:'ThetaE · 850 hPa',detail:'Luftmassen und barokline Zonen; keine analysierten Fronten'},
 {id:'snowdepth',label:'Schneehöhe',detail:'Modellierte Schneedecke, Mittel der Gitterzelle in cm; keine Messung. Unter 1 cm ohne Farbe. Gletscher führt das Modell mit festen, sehr hohen Werten'},
 {id:'snowlimit',label:'Schneefallgrenze',detail:'Höhe über NN, unter der fallender Schnee im Modell in Regen übergeht – auch ohne Niederschlag angegeben. Ohne Farbe nennt das Modell keine Grenze, meist bei Frost bis zum Boden'},
 {id:'sigwx',label:'Wolken und signifikantes Wetter',detail:'Gleicher Modelllauf und Termin · Wolken mit Wettererscheinungen; keine amtliche Warnung'},
 ...UNIFIED_WMS_PARAMETERS
];
export type UnifiedParameter=typeof UNIFIED_MAP_PARAMETERS[number]['id'];
export function unifiedModelForParameter(parameter:UnifiedParameter){return parameter==='observed'?'radolan':'icon-d2'}
export function availableUnifiedParameters(index:NativeIndex|null,hasTotals:boolean,hasObserved:boolean,rucIndex:NativeIndex|null=null,catalog:WeatherMapCatalog|null=null,synoptic:SynopticIndex|null=null){
 return UNIFIED_MAP_PARAMETERS.filter(p=>seasonalMapKinds(p.id)?((index?.schema!=='mid.ruc.map-fields.v1'&&seasonalMapFrames(index,p.id).length>0)||(rucIndex?.schema==='mid.ruc.map-fields.v1'&&seasonalMapFrames(rucIndex,p.id).length>0)||iconSurfaceSources(synoptic,p.id).length>0||overviewSources(synoptic).length>0):['synoptic','thetae','geopotential','sigwx'].includes(p.id)?true:p.id==='totals'?hasTotals:p.id==='observed'?hasObserved:Boolean(index?.products[p.id as NativeFieldKind]?.frames.length||rucIndex?.products[p.id as NativeFieldKind]?.frames.length)||iconSurfaceSources(synoptic,p.id).length>0||unifiedWmsChoices(catalog).some(c=>c.parameter===p.id));
}
/** Both selectors use this single verified capability matrix. */
export function unifiedSources(parameter:string,index:NativeIndex|null,hasTotals:boolean,hasObserved:boolean,rucIndex:NativeIndex|null=null,catalog:WeatherMapCatalog|null=null,synoptic:SynopticIndex|null=null):{id:string;label:string}[]{
 // The older field pair knows neither phase nor snow depth: it only stands in while no model has the complete overview.
 const complete=isOverviewMap(parameter)?overviewSources(synoptic):[];if(complete.length)return complete;
 if(seasonalMapKinds(parameter))return [...new Map([
  ...(index?.schema!=='mid.ruc.map-fields.v1'&&seasonalMapFrames(index,parameter).length?[{id:'icon-d2',label:'DWD ICON-D2 · geprüfte Felder'}]:[]),
  ...(rucIndex?.schema==='mid.ruc.map-fields.v1'&&seasonalMapFrames(rucIndex,parameter).length?[{id:'icon-d2-ruc',label:'DWD ICON-D2-RUC · geprüfte Felder'}]:[]),
  ...iconSurfaceSources(synoptic,parameter).map(source=>({...source,label:source.label+' · geprüfte Felder'})),
 ].reverse().map(source=>[source.id,source] as const)).values()].reverse();
 if(['synoptic','thetae','geopotential'].includes(parameter))return [];
 const native=parameter==='observed'?hasObserved?{id:'radolan',label:'DWD RADOLAN · Messanalyse'}:null:parameter==='totals'?hasTotals?{id:'icon-d2',label:'DWD ICON-D2'}:null:index?.products[parameter as NativeFieldKind]?.frames.length?{id:'icon-d2',label:'DWD ICON-D2'}:null;
 return [...new Map([...(native?[native]:[]),...(rucIndex?.schema==='mid.ruc.map-fields.v1'&&rucIndex.products[parameter as NativeFieldKind]?.frames.length?[{id:'icon-d2-ruc',label:'DWD ICON-D2-RUC'}]:[]),...iconSurfaceSources(synoptic,parameter),...unifiedWmsChoices(catalog).filter(c=>c.parameter===parameter).map(c=>({id:c.model.id,label:c.model.label}))].map(c=>[c.id,c])).values()];
}
/** Never manufacture an interpolated model frame. The actual term is always labelled. */
export function nearestUnifiedTime(times:string[],target:number){
 if(!Number.isFinite(target))return undefined;
 const nearest=times.filter(time=>Number.isFinite(Date.parse(time))).reduce<string|undefined>((best,time)=>!best||Math.abs(Date.parse(time)-target)<Math.abs(Date.parse(best)-target)?time:best,undefined);
 return nearest&&Math.abs(Date.parse(nearest)-target)<=90*60000?nearest:undefined;
}
/** The term to offer when the model has terms, but none near the chosen time. */
export function missingTermAt(times:string[],target:number){
 if(!Number.isFinite(target)||nearestUnifiedTime(times,target))return undefined;
 return times.filter(time=>Number.isFinite(Date.parse(time))).reduce<string|undefined>((best,time)=>!best||Math.abs(Date.parse(time)-target)<Math.abs(Date.parse(best)-target)?time:best,undefined);
}
export function nearestUnifiedFrame(frames:NativeFrameRef[],target:number){
 if(!Number.isFinite(target))return undefined;
 const nearest=frames.reduce<NativeFrameRef|undefined>((best,next)=>!best||Math.abs(Date.parse(next.time)-target)<Math.abs(Date.parse(best.time)-target)?next:best,undefined);
 return nearest&&Math.abs(Date.parse(nearest.time)-target)<=90*60000?nearest:undefined;
}
export const UNIFIED_MAP_SETTINGS_KEY='mid:unified-map:v1';
export type UnifiedMapSettings={enabled:boolean;parameter:UnifiedParameter;opacity:number;isobars:boolean;hours:number;modelId:string;level:number;selectionMode:'parameter'|'model';presentation:'auto'|'lines'|'fill'};
export function readUnifiedMapSettings():UnifiedMapSettings{
 const defaults:UnifiedMapSettings={enabled:true,parameter:'pressure',opacity:68,isobars:false,hours:24,modelId:'icon-d2',level:500,selectionMode:'parameter',presentation:'auto'};
 try{const d=JSON.parse(readDurableStorageValue(UNIFIED_MAP_SETTINGS_KEY)||'null');if(!d)return defaults;return{enabled:typeof d.enabled==='boolean'?d.enabled:defaults.enabled,parameter:UNIFIED_MAP_PARAMETERS.some(p=>p.id===d.parameter)?d.parameter:defaults.parameter,opacity:Number.isFinite(d.opacity)?Math.min(100,Math.max(15,d.opacity)):68,isobars:d.isobars===true,hours:[1,6,12,24,48].includes(d.hours)?d.hours:24,modelId:['icon-d2','icon-d2-ruc','icon-eu','icon','icon-eps','aicon','gdps','radolan','gfs','ifs'].includes(d.modelId)?d.modelId:'icon-d2',level:Number.isFinite(d.level)?d.level:500,selectionMode:d.selectionMode==='model'?'model':'parameter',presentation:['auto','lines','fill'].includes(d.presentation)?d.presentation:'auto'}}catch{return defaults}
}

export const UNIFIED_PARAMETER_GROUPS=[
 {label:'Komposit & Synoptik',ids:['synoptic','winter-berge','sommer-gewitter','pressure','thetae','geopotential','omega']},
 {label:'Temperatur & Feuchte',ids:['temperature','height-temperature','temperature-level','humidity']},
 {label:'Niederschlag & Schnee',ids:['snowdepth','snowlimit','precipitation','rain-3h','rain-6h','rain-12h','rain-24h','total-precip','total-solid-precip','totals','observed']},
 {label:'Wind & Böen',ids:['wind','gust','upper-wind']},
 {label:'Wolken & Wetter',ids:['cloud','sigwx']},
 {label:'Ensemble & Wahrscheinlichkeiten',ids:['ensemble-pressure','ensemble-geopotential','temperature-anomaly','ensemble-rain-24h','ensemble-wind','ensemble-upper-wind','gust-probability']}
];
/** Sums over several hours. The one-hour field stays with the radar: it continues the nowcast. */
export const MULTI_HOUR_SUMS:ReadonlySet<string>=new Set(['rain-3h','rain-6h','rain-12h','rain-24h','total-precip','total-solid-precip','ensemble-rain-24h']);
export function groupedUnifiedParameters(parameters:typeof UNIFIED_MAP_PARAMETERS){return UNIFIED_PARAMETER_GROUPS.map(group=>({label:group.label,parameters:alphabeticalMapOptions(group.ids.flatMap(id=>parameters.filter(p=>p.id===id)))})).filter(group=>group.parameters.length)}
