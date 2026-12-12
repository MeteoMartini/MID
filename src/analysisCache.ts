const ANALYSIS_CACHE_PREFIX='mid:analysis-cache:';
const ANALYSIS_CACHE_MEMORY=new Map<string,string>();
const STATION_ANALYSIS_CACHE_SCHEMA='v2';
type AnalysisCacheEntry<T>={savedAt:number;value:T;distanceM:number};
function validAnalysisCoordinates(latitude:number,longitude:number){return Number.isFinite(latitude)&&latitude>=-90&&latitude<=90&&Number.isFinite(longitude)&&longitude>=-180&&longitude<=180}
function analysisCacheStorageKind(kind:string){return kind==='station'||kind==='station-provisional'?`${kind}:${STATION_ANALYSIS_CACHE_SCHEMA}`:kind}
function analysisCacheKey(kind:string,latitude:number,longitude:number){const storageKind=analysisCacheStorageKind(kind);return`${ANALYSIS_CACHE_PREFIX}${storageKind}:${latitude.toFixed(3)}:${longitude.toFixed(3)}`}
function analysisCacheCoordinates(kind:string,key:string){const storageKind=analysisCacheStorageKind(kind),prefix=`${ANALYSIS_CACHE_PREFIX}${storageKind}:`;if(!key.startsWith(prefix))return null;const match=key.slice(prefix.length).match(/^(-?\d+(?:\.\d+)?):(-?\d+(?:\.\d+)?)$/);if(!match)return null;const latitude=Number(match[1]),longitude=Number(match[2]);return validAnalysisCoordinates(latitude,longitude)?{latitude,longitude}:null}
function analysisDistanceMeters(latitude:number,longitude:number,otherLatitude:number,otherLongitude:number){const rad=Math.PI/180,dLat=(otherLatitude-latitude)*rad,dLon=(otherLongitude-longitude)*rad,lat1=latitude*rad,lat2=otherLatitude*rad,h=Math.sin(dLat/2)**2+Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;return 12742000*Math.asin(Math.min(1,Math.sqrt(h)))}
function parseAnalysisCacheEntry<T>(raw:string|null,maxAgeMs:number,now:number,distanceM=0):AnalysisCacheEntry<T>|null{try{if(!raw)return null;const parsed=JSON.parse(raw) as{savedAt?:number;value?:T},savedAt=parsed.savedAt;if(typeof savedAt!=='number'||!Number.isFinite(savedAt))return null;const age=now-savedAt;if(age<0||age>maxAgeMs||parsed.value===undefined||parsed.value===null)return null;return{savedAt,value:parsed.value,distanceM}}catch{return null}}
export function readAnalysisCacheEntry<T>(kind:string,latitude:number,longitude:number,maxAgeMs:number,nearbyRadiusM=450):AnalysisCacheEntry<T>|null{
 const now=Date.now();
 // Invalid coordinates or policies must never bypass the local reuse boundary.
 if(!validAnalysisCoordinates(latitude,longitude)||!Number.isFinite(maxAgeMs)||maxAgeMs<0||!Number.isFinite(nearbyRadiusM)||nearbyRadiusM<0||!Number.isFinite(now))return null;
 try{
  const exact=parseAnalysisCacheEntry<T>(ANALYSIS_CACHE_MEMORY.get(analysisCacheKey(kind,latitude,longitude))??null,maxAgeMs,now);if(exact)return exact;
  let best:AnalysisCacheEntry<T>|null=null;const storageKind=analysisCacheStorageKind(kind),prefix=`${ANALYSIS_CACHE_PREFIX}${storageKind}:`;
  for(const[key,raw]of ANALYSIS_CACHE_MEMORY){
   if(!key.startsWith(prefix))continue;const coordinates=analysisCacheCoordinates(kind,key);if(!coordinates)continue;
   const distanceM=analysisDistanceMeters(latitude,longitude,coordinates.latitude,coordinates.longitude);if(!Number.isFinite(distanceM)||distanceM>nearbyRadiusM)continue;
   const entry=parseAnalysisCacheEntry<T>(raw,maxAgeMs,now,distanceM);if(!entry)continue;
   if(!best||entry.savedAt>best.savedAt||entry.savedAt===best.savedAt&&entry.distanceM<best.distanceM)best=entry;
  }
  return best;
 }catch{return null}
}
export function readAnalysisCache<T>(kind:string,latitude:number,longitude:number,maxAgeMs:number,nearbyRadiusM=450):T|null{return readAnalysisCacheEntry<T>(kind,latitude,longitude,maxAgeMs,nearbyRadiusM)?.value??null}
export function writeAnalysisCache<T>(kind:string,latitude:number,longitude:number,value:T|null|undefined){const now=Date.now();if(value===undefined||value===null||!validAnalysisCoordinates(latitude,longitude)||!Number.isFinite(now))return;try{ANALYSIS_CACHE_MEMORY.set(analysisCacheKey(kind,latitude,longitude),JSON.stringify({savedAt:now,value}));const storageKind=analysisCacheStorageKind(kind),prefix=`${ANALYSIS_CACHE_PREFIX}${storageKind}:`,entries:Array<{key:string;savedAt:number}>=[];for(const[key,raw]of ANALYSIS_CACHE_MEMORY){if(!key.startsWith(prefix))continue;try{const savedAt=Number(JSON.parse(raw||'null')?.savedAt)||0;entries.push({key,savedAt})}catch{entries.push({key,savedAt:0})}}if(entries.length>24)for(const entry of entries.sort((a,b)=>b.savedAt-a.savedAt).slice(24))ANALYSIS_CACHE_MEMORY.delete(entry.key)}catch{}}
