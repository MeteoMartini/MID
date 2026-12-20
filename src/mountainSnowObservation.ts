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

export type AlpineObservationTarget={latitude:number;longitude:number;elevation:number};
type AlpineStation={stationId:string;stationName:string;stationElevation:number;lat:number;lon:number;distanceKm:number;heightDifferenceM:number;operator:'LWD Tirol'|'HD Tirol';provider:'ALBINA / Lawinen.report';qcLabel:'Rohdaten, nicht qualitätsgeprüft';observedAt:string};
export type AlpineSnowObservation=AlpineStation&{valueCm:number;change24Cm?:number;parameter:'HS';rawUnit:'m'};
export type AlpineWeatherObservation=AlpineStation&{temperatureC?:number;humidityPercent?:number;windKmh?:number;windMaxKmh?:number};
export type MountainObservationSet={snow?:ValidatedMountainSnowObservation|AlpineSnowObservation;nearbySnow?:AlpineSnowObservation;weather?:AlpineWeatherObservation};
const bounded=(value:unknown,min:number,max:number):number|undefined=>{const n=finiteNumber(value);return n!==undefined&&n>=min&&n<=max?n:undefined};
function validAlpineStation(raw:unknown,target:AlpineObservationTarget,now:number,context=false,maxAge=3*3600_000):AlpineStation|undefined{
 if(!raw||typeof raw!=='object'||!Number.isFinite(now)||!Number.isFinite(target.elevation)||Math.abs(target.latitude)>90||Math.abs(target.longitude)>180||!Number.isFinite(target.latitude)||!Number.isFinite(target.longitude))return undefined;
 const r=raw as Record<string,unknown>,lat=bounded(r.lat,-90,90),lon=bounded(r.lon,-180,180),stationElevation=bounded(r.stationElevation,-500,9000),distanceKm=bounded(r.distanceKm,0,context?10:25),heightDifferenceM=bounded(r.heightDifferenceM,context?-800:-350,context?800:350);
 if(lat===undefined||lon===undefined||stationElevation===undefined||distanceKm===undefined||heightDifferenceM===undefined||Math.abs(stationElevation-target.elevation-heightDifferenceM)>2||!context&&Math.abs(heightDifferenceM)>350||context&&Math.abs(heightDifferenceM)<=350)return undefined;
 const rad=Math.PI/180,a=Math.sin((lat-target.latitude)*rad/2)**2+Math.cos(lat*rad)*Math.cos(target.latitude*rad)*Math.sin((lon-target.longitude)*rad/2)**2,actualKm=6371*2*Math.asin(Math.min(1,Math.sqrt(Math.max(0,a))));
 if(!Number.isFinite(actualKm)||Math.abs(actualKm-distanceKm)>.15)return undefined;
 const observedAt=typeof r.observedAt==='string'?r.observedAt:'',ms=Date.parse(observedAt);
 if(!Number.isFinite(ms)||new Date(ms).toISOString()!==observedAt||now-ms< -300_000||now-ms>maxAge)return undefined;
 if(r.provider!=='ALBINA / Lawinen.report'||r.qcLabel!=='Rohdaten, nicht qualitätsgeprüft'||(r.operator!=='LWD Tirol'&&r.operator!=='HD Tirol')||typeof r.stationId!=='string'||!r.stationId.trim()||r.stationId.length>128||typeof r.stationName!=='string'||!r.stationName.trim()||r.stationName.length>150)return undefined;
 return {lat,lon,stationElevation,distanceKm,heightDifferenceM,observedAt,provider:r.provider,qcLabel:r.qcLabel,operator:r.operator,stationId:r.stationId,stationName:r.stationName};
}
function validAlpineSnow(raw:unknown,target:AlpineObservationTarget,now:number,context=false):AlpineSnowObservation|undefined{
 const station=validAlpineStation(raw,target,now,context);if(!station)return undefined;
 const r=raw as Record<string,unknown>,valueCm=bounded(r.valueCm,0,2000);
 if(r.available!==true||r.parameter!=='HS'||r.rawUnit!=='m'||valueCm===undefined)return undefined;
 return {...station,valueCm,change24Cm:bounded(r.change24Cm,-2000,2000),parameter:'HS',rawUnit:'m'};
}
export function validatedMountainObservations(raw:unknown,target:AlpineObservationTarget,now=Date.now()):MountainObservationSet{
 if(!raw||typeof raw!=='object')return {};
 const r=raw as Record<string,unknown>;
 if(r.schema!=='mid-mountain-observations-v1')return {snow:validatedGeoSphereSnowMeasurement(raw,target.elevation,now)};
 const snow=validAlpineSnow(r.snow,target,now)??validatedGeoSphereSnowMeasurement(r.snow,target.elevation,now),nearbySnow=validAlpineSnow(r.nearbySnow,target,now,true),station=validAlpineStation(r.weather,target,now,false,2*3600_000);
 let weather:AlpineWeatherObservation|undefined;
 if(station){
  const w=r.weather as Record<string,unknown>,temperatureC=bounded(w.temperatureC,-83.15,66.85),humidityPercent=bounded(w.humidityPercent,0,100),windKmh=bounded(w.windKmh,0,432),maximum=bounded(w.windMaxKmh,0,540),windMaxKmh=maximum!==undefined&&windKmh!==undefined&&maximum<windKmh?undefined:maximum;
  if([temperatureC,humidityPercent,windKmh,windMaxKmh].some(v=>v!==undefined))weather={...station,temperatureC,humidityPercent,windKmh,windMaxKmh};
 }
 return {snow,nearbySnow:snow?undefined:nearbySnow,weather};
}

/** Cached observations may cross their admission limit before the 3-minute forecast cache expires. */
export function currentMountainObservations(set:MountainObservationSet,now=Date.now()):MountainObservationSet{
 const fresh=(value:{observedAt:string;provider:string}|undefined,maxAge:number)=>{const age=now-Date.parse(value?.observedAt??''),maxFuture=value?.provider==='ALBINA / Lawinen.report'?5*60_000:15*60_000;return Number.isFinite(age)&&age>=-maxFuture&&age<=maxAge};
 return {snow:fresh(set.snow,3*3600_000)?set.snow:undefined,nearbySnow:fresh(set.nearbySnow,3*3600_000)?set.nearbySnow:undefined,weather:fresh(set.weather,2*3600_000)?set.weather:undefined};
}
export function hasMountainObservations(set:MountainObservationSet){return Boolean(set.snow||set.nearbySnow||set.weather)}
