/** Strict boundary for an official GeoSphere snow-depth observation. Missing is never zero. */
export type GeoSphereSnowResponse={available?:boolean;valueCm?:number|null;stationName?:string;stationId?:string;stationElevation?:number|null;distanceKm?:number|null;heightDifferenceM?:number|null;observedAt?:string;provider?:string;parameter?:string;rawUnit?:string;qcLabel?:string};
export type ValidatedMountainSnowObservation={valueCm:number;stationName:string;stationId?:string;stationElevation?:number;distanceKm:number;heightDifferenceM:number;observedAt:string;provider:string;parameter:'SCHNEE';rawUnit:'cm';qcLabel:'Rohdaten, nicht qualitätsgeprüft'};
const finiteNumber=(value:unknown):number|undefined=>typeof value==='number'&&Number.isFinite(value)?value:undefined;

export function validatedGeoSphereSnowMeasurement(raw:unknown,targetElevation:number,nowMs=Date.now()):ValidatedMountainSnowObservation|undefined{
 if(!raw||typeof raw!=='object'||!Number.isFinite(targetElevation)||!Number.isFinite(nowMs))return undefined;
 const response=raw as GeoSphereSnowResponse;
 if(response.available!==true||response.parameter!=='SCHNEE'||response.rawUnit!=='cm'||response.qcLabel!=='Rohdaten, nicht qualitätsgeprüft')return undefined;
 const value=finiteNumber(response.valueCm),distanceKm=finiteNumber(response.distanceKm),heightDifferenceM=finiteNumber(response.heightDifferenceM),stationElevation=finiteNumber(response.stationElevation);
 if(value===undefined||value<0||value>1000||distanceKm===undefined||distanceKm<0||distanceKm>25||heightDifferenceM===undefined||Math.abs(heightDifferenceM)>350||stationElevation===undefined||stationElevation< -500||stationElevation>9000)return undefined;
 if(Math.abs(stationElevation-targetElevation-heightDifferenceM)>2)return undefined;
 const observedAt=typeof response.observedAt==='string'?response.observedAt:'';
 // Worker returns canonical UTC; reject timezone-free and calendar-normalised dates.
 const utc=/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d{1,3}))?Z$/.exec(observedAt);
 if(!utc)return undefined;
 const observedMs=Date.parse(observedAt),ageMs=nowMs-observedMs;
 if(!Number.isFinite(observedMs)||new Date(observedMs).toISOString()!==`${utc[1]}.${(utc[2]??'').padEnd(3,'0')}Z`)return undefined;
 if(ageMs< -15*60_000||ageMs>3*60*60_000)return undefined;
 const stationId=typeof response.stationId==='string'?response.stationId.trim():'';
 if(!stationId)return undefined;
 return {valueCm:value,stationName:typeof response.stationName==='string'&&response.stationName.trim()?response.stationName:'GeoSphere-Schneestation',stationId,stationElevation,distanceKm,heightDifferenceM,observedAt,provider:'GeoSphere Austria / TAWES · Rohdaten, nicht qualitätsgeprüft',parameter:'SCHNEE',rawUnit:'cm',qcLabel:'Rohdaten, nicht qualitätsgeprüft'};
}
