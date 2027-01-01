import {admittedVisibility,classifyVisibilityPhenomenon,effectiveVisibilityHumidity,finiteVisibilityScalar,visibilityPhenomenonIsFog} from './visibilityPhenomena';

export type ShortTermFogRiskPoint={
 code:number;
 visibility:number;
 temperature:number;
 dewPoint:number;
 humidity:number;
 wind:number;
 cloud:number;
 lowCloud:number;
 isDay:boolean;
 epoch:number;
 precipitation?:number;
};

export type ShortTermFogRiskResult={
 score:number;
 label:'hoch'|'erhöht'|'gering'|'kein signifikantes'|'nicht beurteilbar';
 reason:string;
 assessmentComplete:boolean;
 kind:'fog'|'mist'|'haze'|'restricted-visibility'|'fog-risk'|'none';
};

function clamp(value:number,minimum:number,maximum:number){return Math.min(maximum,Math.max(minimum,value))}
function admittedRange(value:unknown,min:number,max:number){
 const parsed=finiteVisibilityScalar(value);
 return parsed!==undefined&&parsed>=min&&parsed<=max?parsed:NaN;
}
function visibilityScore(kind:ReturnType<typeof classifyVisibilityPhenomenon>['kind'],visibility:number){
 if(visibilityPhenomenonIsFog(kind)){
  if(Number.isFinite(visibility)&&visibility<200)return 100;
  if(Number.isFinite(visibility)&&visibility<500)return 94;
  if(Number.isFinite(visibility)&&visibility<1000)return 86;
  return 56; // expliziter Bodennebel/Nebelbank kann bei VV >1 km vorkommen
 }
 if(kind==='mist'){
  if(visibility<=1500)return 56;
  if(visibility<=3000)return 46;
  if(visibility<=5000)return 36;
  return visibility<=8000?24:0;
 }
 if(kind==='haze'){
  if(visibility<=2000)return 48;
  if(visibility<=3500)return 40;
  return visibility<=5000?30:0;
 }
 if(kind==='restricted-visibility')return visibility<1000?68:30;
 return 0;
}

/**
 * Sichttrübungs-/Nebelrisiko für den 24-h-Ausblick.
 *
 * Ein angezeigtes Phänomen folgt dem WMO/DWD-Sichtvertrag. Sättigung, schwacher
 * Wind und Tageszeit dürfen zusätzlich ein zukünftiges Nebelrisiko erzeugen,
 * aber niemals bei Sicht >1 km einen bereits vorhandenen Nebel behaupten.
 */
export function shortTermFogRisk(point:ShortTermFogRiskPoint,latitude?:number):ShortTermFogRiskResult{
 const visibility=admittedVisibility(point.visibility)??NaN;
 const temperature=finiteVisibilityScalar(point.temperature)??NaN,dewPoint=finiteVisibilityScalar(point.dewPoint)??NaN;
 const humidity=effectiveVisibilityHumidity({humidity:admittedRange(point.humidity,0,100),temperature,dewPoint})??NaN;
 const windKt=admittedRange(point.wind,0,Infinity),cloud=admittedRange(point.cloud,0,100),lowCloud=admittedRange(point.lowCloud,0,100);
 const spread=Number.isFinite(temperature)&&Number.isFinite(dewPoint)?Math.max(0,temperature-dewPoint):NaN;
 const epoch=finiteVisibilityScalar(point.epoch)??NaN,month=new Date(epoch).getUTCMonth()+1,warmSeason=Number(latitude)<0?month>=11||month<=3:month>=5&&month<=9;
 const code=Math.round(finiteVisibilityScalar(point.code)??-1),specialReportedCode=[11,12,40,41].includes(code);
 const saturationComplete=[temperature,dewPoint,humidity,windKt,cloud,lowCloud,month].every(Number.isFinite)&&typeof point.isDay==='boolean';
 const assessmentComplete=Number.isFinite(visibility)&&saturationComplete;
 const phenomenon=classifyVisibilityPhenomenon({visibility,humidity,temperature,dewPoint,weatherCode:code,presentWeather:specialReportedCode?String(code):undefined,trustPresentWeather:specialReportedCode});
 let score=visibilityScore(phenomenon.kind,visibility),reason=phenomenon.label,kind:ShortTermFogRiskResult['kind']=visibilityPhenomenonIsFog(phenomenon.kind)?'fog':phenomenon.kind==='mist'?'mist':phenomenon.kind==='haze'?'haze':phenomenon.kind==='restricted-visibility'?'restricted-visibility':'none';
 const calm=windKt<=5,veryCalm=windKt<=3,nearSaturated=humidity>=97&&spread<=.8,saturated=humidity>=95&&spread<=1.2,borderline=humidity>=92&&spread<=2;
 let saturationScore=0;
 // Forecast visibility follows humidity, so mist accompanies the near saturation that fog needs.
 if((kind==='none'||kind==='mist')&&saturationComplete){
  if(!point.isDay){
   if(nearSaturated&&veryCalm)saturationScore=warmSeason?64:72;
   else if(saturated&&calm)saturationScore=warmSeason?48:58;
   else if(borderline&&veryCalm)saturationScore=warmSeason?22:32;
  }else if(nearSaturated&&veryCalm)saturationScore=warmSeason?8:14;
  // Stratus allein ist kein Nebel. Fast gesättigte, windstille Luft bleibt aber auch
  // unter Wolken „erhöht“ (MID_FOG_RISK_VERIFICATION_2027_01_01.md).
  if(cloud>=90||lowCloud>=90)saturationScore=Math.min(saturationScore,point.isDay?8:nearSaturated&&veryCalm?50:24);
  if(warmSeason&&borderline&&!nearSaturated)saturationScore=Math.min(saturationScore,point.isDay?8:22);
  if(saturationScore>score){score=saturationScore;reason='Nebelrisiko';kind='fog-risk'}
 }
 score=Math.round(clamp(score,0,100));
 return{score,label:score>=60?'hoch':score>=38?'erhöht':score>=20?'gering':assessmentComplete?'kein signifikantes':'nicht beurteilbar',reason,kind,assessmentComplete};
}

/** Short cause beside the visibility class; silent without a finding. Falling snow or rain is itself the cause, mist and haze belong to dry hours. */
export function shortTermFogNote(risk:ShortTermFogRiskResult|undefined,point?:{code:number;precipitation?:number}):string{
 if(!risk||risk.score<20)return'';
 const code=Math.round(Number(point?.code));
 if(risk.kind==='mist'&&Number(point?.precipitation)>=.1)return(code>=71&&code<=77)||code===85||code===86?'durch Schneefall':'durch Niederschlag';
 return{fog:'Nebel',mist:'feuchter Dunst',haze:'trockener Dunst','restricted-visibility':'stark eingeschränkt','fog-risk':`Nebelrisiko ${risk.label}`,none:''}[risk.kind];
}

type FogSlotPoint=ShortTermFogRiskPoint&{precipitationIntervalStartEpoch?:number;precipitationIntervalEndEpoch?:number};
type FogSlot<T extends FogSlotPoint>={point:T;risk:ShortTermFogRiskResult};

/** The maximum refers to a coherent state at its original time, never to a
 * synthetic state assembled from hourly aggregate fields. A complete assessment
 * also needs an exact, non-overlapping tiling of the requested forecast window.
 * Slot coverage is forecast coverage, not continuous observed visibility. */
export function summarizeShortTermFogRisk<T extends FogSlotPoint>(slots:readonly FogSlot<T>[],from:number,to:number){
 let peak:FogSlot<T>|undefined,complete=Number.isFinite(from)&&Number.isFinite(to)&&to>from,cursor=from;
 if(!complete)return{peak,complete,completeThrough:undefined};
 const eligible:{slot:FogSlot<T>;start:number;end:number}[]=[];
 for(const slot of slots){
  const {point}=slot,start=point.precipitationIntervalStartEpoch,end=point.precipitationIntervalEndEpoch;
  if(typeof start!=='number'||typeof end!=='number'||!Number.isFinite(start)||!Number.isFinite(end)||end<=start||point.epoch!==start){
   // An unlocatable or malformed in-window slot cannot establish coverage.
   if(!Number.isFinite(point.epoch)||(point.epoch>=from&&point.epoch<to))complete=false;
   continue;
  }
  if(end<=from||start>=to)continue;
  eligible.push({slot,start,end});
 }
 eligible.sort((a,b)=>a.start-b.start||a.end-b.end);
 for(const {slot,start,end} of eligible){
  const clippedStart=Math.max(from,start),clippedEnd=Math.min(to,end);
  if(clippedStart!==cursor||!slot.risk.assessmentComplete||start<from)complete=false;
  cursor=Math.max(cursor,clippedEnd);
  if(start>=from&&(!peak||slot.risk.score>peak.risk.score))peak=slot;
 }
 // If only the last edge is missing, the continuous assessed prefix can
 // be named explicitly. An internal gap, overlap or invalid state cannot.
 return{peak,complete:complete&&cursor===to,completeThrough:complete&&cursor>from?cursor:undefined};
}

/** Echte Datenlücke im 24-h-Fenster. Die Reihe endet mit der letzten vollen Stunde; der angebrochene Rest von unter einer Stunde ist keine Lücke. */
export function shortTermFogGap(window:{complete:boolean;completeThrough?:number},from:number):'rest'|'all'|undefined{
 if(window.complete||(window.completeThrough??0)>from+23*3600000)return undefined;
 return window.completeThrough?'rest':'all';
}
