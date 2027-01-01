import type {MountainPointWeather} from './mountainSports';
import {fetchWorkerJson} from './workerClient';

/** Gemeinsames Bergwetter-Produkt aus dem Worker (MID_MOUNTAIN_FORECAST_CONTRACT.md). Ältere, unvollständige
 * oder fremde Antworten werden verworfen; die Basisprognose bleibt dann unverändert. */
export const MOUNTAIN_FORECAST_PLAN={id:'mid_mountain_forecast',label:'MID-Fusion',provider:'MID',resolutionKm:2,updateHours:1,horizonHours:168};
const H=3600000,DOMAIN=[-3.85,43.18,20.22,58.05] as const;
const FIELDS={temperature:['temperature_2m','°C'],wind:['wind_speed_10m','kn'],gust:['wind_gusts_10m','kn'],direction:['wind_direction_10m','°'],precipitation:['precipitation','mm'],rain:['rain','mm'],showers:['showers','mm'],snowfall:['snowfall','cm'],code:['weather_code','wmo code'],cloud:['cloud_cover','%'],lowCloud:['cloud_cover_low','%'],sunshineDuration:['sunshine_duration','s']} as const;
const CONTRACT_UNITS:Record<string,string>={temperature:'°C',wind:'kn',gust:'kn',direction:'°',precipitation:'mm',rain:'mm',showers:'mm',snowfall:'cm',code:'wmo',cloud:'%',lowCloud:'%',sunshineDuration:'s'};
type Point={latitude:number;longitude:number;elevation:number};
type Hour={epoch:number;time:string;complete:boolean}&Record<string,number|string|boolean|null>;
type Product={error?:string;schema?:string;version?:number;status?:string;generatedAt?:string;validUntil?:string;timezone?:string;point?:{lat:number;lon:number;elevation:number};units?:Record<string,string>;hours?:Hour[]};

/** Das Produkt ergänzt nur dort, wo das 1-km-Kurzfristmodell der Fusion alle Höhenpunkte abdeckt. */
export function mountainForecastProductApplies(points:{latitude:number;longitude:number}[]){return points.length>0&&points.every(({latitude,longitude})=>longitude>=DOMAIN[0]&&longitude<=DOMAIN[2]&&latitude>=DOMAIN[1]&&latitude<=DOMAIN[3])}

export function mountainWeatherFromProduct(raw:unknown,point:Point,now=Date.now()):MountainPointWeather|null{
 const product=raw as Product|null,generated=Date.parse(product?.generatedAt??''),until=Date.parse(product?.validUntil??''),hours=product?.hours;
 if(product?.schema!=='mid.mountain-forecast.v1'||product.status!=='ok'||!(generated<=now+5*60000)||!(until>now)||typeof product.timezone!=='string'||!Array.isArray(hours)||!hours.length||hours.length>400)return null;
 const place=product.point;
 if(!place||Math.abs(place.lat-point.latitude)>1e-4||Math.abs(place.lon-point.longitude)>1e-4||Math.abs(place.elevation-point.elevation)>1)return null;
 if(Object.entries(CONTRACT_UNITS).some(([key,unit])=>product.units?.[key]!==unit))return null;
 if(hours.some((hour,index)=>!Number.isSafeInteger(hour?.epoch)||hour.epoch%H!==0||index>0&&hour.epoch<=hours[index-1].epoch))return null;
 // Open-Meteo beschriftet die ganze Reihe mit dem heutigen Zeitversatz; gleiche Achse, damit gleiche Zeitpunkte zusammenfinden.
 const current=hours.reduce((best,hour)=>Math.abs(hour.epoch-now)<Math.abs(best.epoch-now)?hour:best),offset=Date.parse(current.time+'Z')-current.epoch;
 if(!Number.isInteger(offset/60000)||Math.abs(offset)>18*H)return null;
 const entries=Object.entries(FIELDS),hourly:MountainPointWeather['hourly']={time:hours.map(hour=>new Date(hour.epoch+offset).toISOString().slice(0,16))};
 for(const[key,[name]]of entries)hourly[name]=hours.map(hour=>{const value=hour[key];return hour.complete&&typeof value==='number'&&Number.isFinite(value)?value:null});
 return{...point,timezone:product.timezone,utc_offset_seconds:offset/1000,hourly_units:Object.fromEntries(entries.map(([,[name,unit]])=>[name,unit])),current:{},hourly};
}

/** Alle Höhenpunkte oder keiner: Ein Profil aus zwei verschiedenen Ständen wäre kein Höhenprofil. */
export async function fetchMountainForecastProduct(points:Point[],country:string,signal?:AbortSignal):Promise<MountainPointWeather[]>{
 return Promise.all(points.map(async point=>{
  const weather=mountainWeatherFromProduct(await fetchWorkerJson<Product>('mountain-forecast',{lat:point.latitude,lon:point.longitude,elevation:point.elevation,country:country||undefined},{purpose:'general',signal,timeoutMs:22000,maxAgeMs:5*60000}),point);
  if(!weather)throw new Error('MID-Bergwetter nicht verwendbar.');
  return weather;
 }));
}
