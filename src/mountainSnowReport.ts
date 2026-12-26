import {fetchWorkerJson} from './workerClient';

/** Gemessene Schneehöhen je Höhenstufe und ihre Entwicklung. Herleitung und Prüfung:
 * docs/meteorology/MID_MOUNTAIN_SNOW_REPORT_2026_12_25.md */
export type MountainSnowKind='automatic'|'daily'|'manual'|'resort';
export type MountainSnowStation={id:string;name:string;provider:string;url:string;license:string;kind:MountainSnowKind;lat:number;lon:number;elevation:number;distanceKm:number;series:[epoch:number,cm:number][]};
type StationValue={name:string;elevation:number;epoch:number;value:number};
export type MountainConditions={temperature?:StationValue&{humidity?:number};wind?:StationValue&{gust?:number}};
export type MountainResortReport={name:string;url:string;checkedAt:number;snowLowCm?:number;snowHighCm?:number;liftsOpen?:number;liftsTotal?:number;slopesOpenKm?:number;slopesTotalKm?:number};
export type MountainSnowReport={resort?:MountainResortReport;conditions:MountainConditions[];levels:(MountainSnowStation|null)[];nearby:MountainSnowStation[];unavailable:string[]};
export type MountainSnowHour={epoch:number;temperature:number;snowfall:number};
export type MountainSnowPoint={epoch:number;value:number;low:number;high:number};
export type MountainSnowOutlook={points:MountainSnowPoint[];days:Partial<Record<1|3|7,MountainSnowPoint>>&Record<number,MountainSnowPoint>};

const H=3600000,DAY=24*H,KINDS:MountainSnowKind[]=['automatic','daily','manual','resort'];
const finite=(value:unknown,low:number,high:number):value is number=>typeof value==='number'&&Number.isFinite(value)&&value>=low&&value<=high;
const text=(value:unknown):value is string=>typeof value==='string'&&value.length>0&&value.length<=160;
function validStation(raw:unknown):MountainSnowStation|null{
 if(!raw||typeof raw!=='object')return null;
 const s=raw as MountainSnowStation;
 if(![s.id,s.name,s.provider,s.license].every(text)||typeof s.url!=='string'||!s.url.startsWith('https://')||!KINDS.includes(s.kind)||!finite(s.lat,-90,90)||!finite(s.lon,-180,180)||!finite(s.elevation,-100,5000)||!finite(s.distanceKm,0,25)||!Array.isArray(s.series)||!s.series.length||s.series.length>40)return null;
 let previous=-Infinity;
 for(const point of s.series){if(!Array.isArray(point)||!finite(point[0],0,4e12)||point[0]<=previous||!finite(point[1],0,1000))return null;previous=point[0]}
 return s;
}
function validValue(raw:unknown,low:number,high:number):StationValue|undefined{
 const v=raw as StationValue|null|undefined;
 return v&&text(v.name)&&finite(v.elevation,-100,5000)&&finite(v.epoch,0,4e12)&&finite(v.value,low,high)?{name:v.name,elevation:v.elevation,epoch:v.epoch,value:v.value}:undefined;
}
function validConditions(raw:unknown):MountainConditions{
 const source=raw as {temperature?:{humidity?:unknown};wind?:{gust?:unknown}}|null|undefined,temperature=validValue(source?.temperature,-60,45),wind=validValue(source?.wind,0,300),humidity=source?.temperature?.humidity,gust=source?.wind?.gust;
 return{...(temperature?{temperature:{...temperature,...(finite(humidity,0,100)?{humidity}:{})}}:{}),...(wind?{wind:{...wind,...(finite(gust,wind.value,400)?{gust}:{})}}:{})};
}
function validResort(raw:unknown):MountainResortReport|undefined{
 const r=raw as MountainResortReport|null|undefined;
 if(!r||!text(r.name)||typeof r.url!=='string'||!r.url.startsWith('https://')||!finite(r.checkedAt,0,4e12))return undefined;
 const pair=(low:unknown,high:unknown):[number,number]|[undefined,undefined]=>finite(low,0,1000)&&finite(high,low,1000)?[low,high]:[undefined,undefined],[snowLowCm,snowHighCm]=pair(r.snowLowCm,r.snowHighCm),[liftsOpen,liftsTotal]=pair(r.liftsOpen,r.liftsTotal),[slopesOpenKm,slopesTotalKm]=pair(r.slopesOpenKm,r.slopesTotalKm);
 return snowHighCm===undefined&&liftsTotal===undefined&&slopesTotalKm===undefined?undefined:{name:r.name,url:r.url,checkedAt:r.checkedAt,snowLowCm,snowHighCm,liftsOpen,liftsTotal,slopesOpenKm,slopesTotalKm};
}
export function validMountainSnowReport(raw:unknown,levelCount:number):MountainSnowReport|undefined{
 const report=raw as MountainSnowReport&{schema?:string}|null;
 if(report?.schema!=='mid-mountain-snow-v1'||!Array.isArray(report.levels)||report.levels.length!==levelCount||!Array.isArray(report.nearby))return undefined;
 const conditions=Array.isArray(report.conditions)?report.conditions as unknown[]:[];
 return{resort:validResort(report.resort),conditions:report.levels.map((_,index)=>validConditions(conditions[index])),levels:report.levels.map(validStation),nearby:report.nearby.map(validStation).filter((s):s is MountainSnowStation=>s!==null),unavailable:Array.isArray(report.unavailable)?report.unavailable.filter(text):[]};
}
export async function loadMountainSnowReport(points:{latitude:number;longitude:number;elevation:number}[],signal?:AbortSignal){
 const raw=await fetchWorkerJson<{error?:string}>('mountain-snow',{points:points.map(p=>`${p.latitude.toFixed(4)},${p.longitude.toFixed(4)},${Math.round(p.elevation)}`).join(';')},{purpose:'general',signal,timeoutMs:20000,maxAgeMs:10*60000,staleIfErrorMs:3*H});
 const report=validMountainSnowReport(raw,points.length);if(!report)throw new Error('Schneemessungen nicht verfügbar');
 return report;
}
export const mountainSnowLatest=(station:MountainSnowStation|null|undefined)=>station?.series.at(-1);
/** Messwert vor n Tagen; höchstens 18 Stunden neben dem gesuchten Zeitpunkt. */
export function mountainSnowPast(station:MountainSnowStation|null|undefined,now:number,days:number):number|undefined{
 const target=now-days*DAY,best=(station?.series??[]).reduce<[number,number]|undefined>((found,point)=>!found||Math.abs(point[0]-target)<Math.abs(found[0]-target)?point:found,undefined);
 return best&&Math.abs(best[0]-target)<=18*H?best[1]:undefined;
}

/** Setzung 1,2 % je Tag, 77 % des Modellneuschnees, 0,68 cm Schmelze je Grad und Tag. An drei Wintern abgeleitet, an drei anderen geprüft. */
const SETTLING=.012,FRESH=.77,MELT=.68,LAPSE=.0065;
/** Halbe Breite der 80-%-Spanne: Grundwert + Anteil der Änderung + Anteil der Schneehöhe, für 1, 3 und 7 Tage. */
const SPREAD:[day:number,base:number,change:number,depth:number][]=[[0,0,0,0],[1,.58,1.18,.022],[3,.74,.86,.044],[7,2.5,.61,.057]];
function spread(days:number,change:number,depth:number){
 const index=Math.max(1,SPREAD.findIndex(row=>row[0]>=days)),[d0,...low]=SPREAD[index<0?3:index-1],[d1,...high]=SPREAD[index],t=Math.min(1,(days-d0)/(d1-d0)),[base,a,b]=low.map((value,i)=>value+(high[i]-value)*t);
 return base+a*change+b*depth;
}
export function mountainSnowOutlook(station:MountainSnowStation|null|undefined,levelElevation:number,hours:readonly MountainSnowHour[],now:number):MountainSnowOutlook|undefined{
 const latest=mountainSnowLatest(station);if(!station||!latest)return undefined;
 const byEpoch=new Map(hours.map(hour=>[hour.epoch,hour])),start=Math.ceil(latest[0]/H)*H,current=Math.floor(now/H)*H,initial=latest[1],points:MountainSnowPoint[]=[],days:MountainSnowOutlook['days']={};
 let depth=initial,fresh=0,melt=0;
 for(let epoch=start+H;epoch<=current+7*DAY;epoch+=H){
  const hour=byEpoch.get(epoch);if(!hour||!Number.isFinite(hour.temperature)||!Number.isFinite(hour.snowfall)||hour.snowfall<0)break;
  const thaw=MELT*Math.max(0,hour.temperature+LAPSE*(levelElevation-station.elevation))/24,snow=FRESH*hour.snowfall;
  depth=Math.max(0,depth*(1-SETTLING/24)+snow-thaw);fresh+=snow;melt+=thaw;
  if(epoch<=current||(epoch-current)%(3*H)!==0&&epoch!==current+7*DAY-H)continue;
  const lead=(epoch-latest[0])/DAY,half=spread(Math.min(7,lead),fresh+Math.min(melt,Math.max(initial,1)),initial),point={epoch,value:depth,low:Math.max(0,depth-half),high:depth+half};
  points.push(point);
  for(const day of [1,3,7])if(epoch===current+day*DAY||day===7&&epoch===current+7*DAY-H)days[day]=point;
 }
 return points.length?{points,days}:undefined;
}
