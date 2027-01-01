import {currentModelIntervalMinutes} from './currentPrecipitationInterval';
import {precipitationParts} from './precipitation';
import {stationFieldObservationUsable,type Station,type Weather} from './weather';
import {reconcileCurrentMoisture} from './currentMoistureConsistency';
import type {ForecastLocalAnchor,ForecastLocalAnchorField} from './forecastFusion';
import type {StationAnalysisField} from './sourceQuality';
import {classifyVisibilityPhenomenon,finiteVisibilityScalar,forecastVisibility,parseReportedVisibilityPhenomenon} from './visibilityPhenomena';
import {observedPrecipitationForecastCode} from './observationPresentWeather';

function finite(value:unknown){return typeof value==='number'&&Number.isFinite(value)?value:undefined}
function currentNumber(current:Weather['current'],key:string){return finite(current[key])}
function stationFieldObservedEpoch(station:Station|null|undefined,field:StationAnalysisField){
 const candidates=[station?.fieldObservedAt?.[field],station?.fieldSources?.[field]?.[0]?.observedAt,station?.timestamp];
 for(const candidate of candidates){const epoch=Date.parse(String(candidate||''));if(Number.isFinite(epoch))return epoch}
 return undefined
}
function stationWindKnots(value:number|undefined,unit:Station['windUnit']){const number=finite(value);return number===undefined?undefined:unit==='kmh'?number/1.852:number}
function trustedPresentWeather(station:Station|null|undefined,now:number){
 const report=parseReportedVisibilityPhenomenon(station?.presentWeather);if(!report)return false;
 const network=station?.networkClass,provider=String(station?.provider||''),trusted=network==='official'||network==='professional'||/dwd|metar|aviationweather|wmo|geosphere|meteoswiss|knmi|hyperlokalanalyse/i.test(provider);
 const observedAt=Date.parse(String(station?.timestamp||'')),ageMinutes=Number.isFinite(observedAt)?Math.max(0,(now-observedAt)/60000):Infinity,distanceM=Number(station?.distance),distanceKm=Number.isFinite(distanceM)?Math.max(0,distanceM/1000):Infinity,localLimitKm=report.geometryException?15:report.kind==='fog'||report.kind==='freezing-fog'?20:25;
 return trusted&&ageMinutes<=120&&(!Number.isFinite(distanceM)||distanceKm<=localLimitKm);
}
function trustedPrecipitationPresentWeather(station:Station|null|undefined,now:number){
 const code=observedPrecipitationForecastCode(station?.presentWeather);if(code===undefined)return undefined;
 const network=station?.networkClass,provider=String(station?.presentWeatherProvider??station?.provider??''),trusted=network==='official'||network==='professional'||provider.startsWith('Eigene ')||/dwd|metar|aviationweather|wmo|geosphere|meteoswiss|knmi/i.test(provider);
 const observedAt=Date.parse(String(station?.presentWeatherObservedAt??station?.timestamp??'')),ageMinutes=Number.isFinite(observedAt)?Math.max(0,(now-observedAt)/60000):Infinity,distanceM=Number(station?.presentWeatherDistance??station?.distance),distanceKm=Number.isFinite(distanceM)?Math.max(0,distanceM/1000):Infinity;
 // Niederschlagscharakter ist deutlich lokaler/kurzlebiger als Sicht oder Bewölkung.
 // Die Grenzen entsprechen bewusst dem strengen MID-Niederschlagsanker statt
 // einer pauschalen Stationsfrische: max. 40 min und max. 20 km.
 return trusted&&ageMinutes<=40&&Number.isFinite(distanceM)&&distanceKm<=20?code:undefined;
}
/** Current model visibility from the model's own humidity and rate; its delivered value is only fog evidence. */
export function currentModelVisibility(current:Weather['current'],state:{humidity?:number;temperature?:number;dewPoint?:number}={}){const perHour=60/currentModelIntervalMinutes(current.interval),rate=(key:string)=>{const value=currentNumber(current,key);return value===undefined?undefined:value*perHour},value=forecastVisibility({humidity:current.relative_humidity_2m,temperature:current.temperature_2m,dewPoint:current.dew_point_2m,...state,precipitation:rate('precipitation'),snowfall:rate('snowfall'),provider:current.visibility});return Number.isFinite(value)?value:undefined}
function observedSkyCode(fallback:number,cloud:number|undefined,lowCloud:number|undefined,visibility:number|undefined,humidity:number|undefined,temperature:number|undefined,dewPoint:number|undefined,presentWeather:string|undefined,trustPresentWeather:boolean){
 const covers=[cloud,lowCloud].map(value=>finiteVisibilityScalar(value)??Number.NaN).filter(Number.isFinite),cover=covers.length?Math.max(...covers):Number.NaN,visibilityState=classifyVisibilityPhenomenon({weatherCode:fallback,visibility,humidity,temperature,dewPoint,presentWeather,trustPresentWeather});
 if(visibilityState.displayCode!==undefined)return visibilityState.displayCode;
 if(!Number.isFinite(cover))return 2;
 if(cover>=87.5)return 3;if(cover>=37.5)return 2;if(cover>=12.5)return 1;return 0;
}

/**
 * Gemeinsamer Beobachtungsanker für die operative MID-Prognose.
 * Nur feldbezogen verwendbare Messwerte werden als echte lokale Evidenz markiert;
 * Modell-/Current-Fallbacks bleiben Referenzwerte und lösen keine Korrektur aus.
 */
export function forecastLocalAnchorFromCurrent(station:Station|null|undefined,current:Weather['current'],now=Date.now(),elevation?:number):ForecastLocalAnchor{
 const observed:Partial<Record<ForecastLocalAnchorField,boolean>>={},usable=(field:Parameters<typeof stationFieldObservationUsable>[1])=>stationFieldObservationUsable(station,field,now,elevation),useStation=(displayField:ForecastLocalAnchorField,analysisField:Parameters<typeof stationFieldObservationUsable>[1],value:unknown)=>{const available=usable(analysisField)&&finite(value)!==undefined;observed[displayField]=available;return available?finite(value):undefined};
 const modelTemperature=currentNumber(current,'temperature_2m'),stationTemperature=useStation('temperature','temperature',station?.temperature),temperature=stationTemperature??modelTemperature;
 const apparent=currentNumber(current,'apparent_temperature');observed.apparent=false;
 const stationHumidity=useStation('humidity','humidity',station?.humidity),selectedHumidity=stationHumidity??currentNumber(current,'relative_humidity_2m');
 const stationDewPoint=useStation('dewPoint','dewPoint',station?.dewPoint),selectedDewPoint=stationDewPoint??currentNumber(current,'dew_point_2m');
 const moisture=reconcileCurrentMoisture({
  temperature,relativeHumidity:selectedHumidity,dewPoint:selectedDewPoint,
  temperatureOrigin:stationTemperature!==undefined?'station':'model',
  humidityOrigin:stationHumidity!==undefined?'station':'model',
  dewPointOrigin:stationDewPoint!==undefined?'station':'model',
  temperatureEpochMs:stationTemperature!==undefined?stationFieldObservedEpoch(station,'temperature'):undefined,
  humidityEpochMs:stationHumidity!==undefined?stationFieldObservedEpoch(station,'humidity'):undefined,
  dewPointEpochMs:stationDewPoint!==undefined?stationFieldObservedEpoch(station,'dewPoint'):undefined
 });
 const humidity=moisture.relativeHumidity,dewPoint=moisture.dewPoint;
 observed.humidity=Boolean(observed.humidity&&humidity!==undefined);
 observed.dewPoint=Boolean(observed.dewPoint&&moisture.source==='reported');
 const qffPressure=Boolean(usable('pressure')&&(station?.pressureReference==='QFF'||station?.pressureReference==='MSL')&&Number(station?.pressure)>=870&&Number(station?.pressure)<=1085),pressure=qffPressure?Number(station?.pressure):currentNumber(current,'pressure_msl');observed.pressure=qffPressure;
 const stationWind=stationWindKnots(station?.windSpeed,station?.windUnit),stationGust=stationWindKnots(station?.windGust,station?.windUnit),windUsable=usable('windSpeed'),gustUsable=usable('windGust'),wind=windUsable&&stationWind!==undefined?stationWind:currentNumber(current,'wind_speed_10m'),gust=gustUsable&&stationGust!==undefined?stationGust:currentNumber(current,'wind_gusts_10m');observed.wind=Boolean(windUsable&&stationWind!==undefined);observed.gust=Boolean(gustUsable&&stationGust!==undefined);
 const stationDirection=useStation('direction','windDirection',station?.windDirection),direction=stationDirection??currentNumber(current,'wind_direction_10m');
 const stationCloud=useStation('cloud','cloudCover',station?.cloudCover),cloud=stationCloud??currentNumber(current,'cloud_cover'),modelLowCloud=currentNumber(current,'cloud_cover_low'),ceilingUsable=usable('ceilingHft'),cloudBaseUsable=usable('cloudBaseHft'),lowLayerObserved=Boolean(stationCloud!==undefined&&((ceilingUsable&&Number(station?.ceilingHft)<=30)||(cloudBaseUsable&&Number(station?.cloudBaseHft)<=30)||(Number(humidity)>=92&&Number(cloud)>=87.5))),lowCloud=lowLayerObserved?Math.max(Number(stationCloud),Number(modelLowCloud)||0):modelLowCloud;observed.lowCloud=lowLayerObserved;
 const stationVisibility=useStation('visibility','visibility',station?.visibility),visibility=stationVisibility??currentModelVisibility(current);
 const stationPrecipitation=useStation('precipitation','precipitation',station?.precipitation),precipitation=stationPrecipitation??currentNumber(current,'precipitation'),precipitationMinutes=stationPrecipitation!==undefined?Math.max(1,Number(station?.precipitationMinutes)||60):currentModelIntervalMinutes(current.interval);
 const rain=currentNumber(current,'rain')??0,showers=currentNumber(current,'showers')??0,snowfall=currentNumber(current,'snowfall')??0,baseCode=currentNumber(current,'weather_code')??0,observedPrecipitationCode=trustedPrecipitationPresentWeather(station,now);
 const parts=precipitationParts({precipitation:precipitation??0,rain,showers,snowfall,probability:0,code:baseCode,temperature,dewPoint,humidity,cloud,lowCloud,cloudBaseHft:cloudBaseUsable?finite(station?.cloudBaseHft):undefined,ceilingHft:ceilingUsable?finite(station?.ceilingHft):undefined},{verifiedIntervalSeconds:precipitationMinutes*60}),code=observedPrecipitationCode??(parts.type==='none'?observedSkyCode(parts.displayCode,cloud,lowCloud,visibility,humidity,temperature,dewPoint,station?.presentWeather,trustedPresentWeather(station,now)):parts.displayCode);
 observed.code=Boolean(observedPrecipitationCode!==undefined||observed.cloud||observed.lowCloud||observed.visibility||observed.precipitation);
 const active=Object.entries(observed).some(([field,value])=>field!=='apparent'&&value),ownStation=Boolean(station?.provider?.startsWith('Eigene ')||station?.analysisMethod?.startsWith('Eigene ')),sourceLabel=active?(ownStation?'Eigene Station · lokal angepasst':station?.analysisMethod?'Hyperlokal angepasst':'Stationsgestützt angepasst'):'Best Match';
 const temperatureObservedAt=stationTemperature!==undefined?stationFieldObservedEpoch(station,'temperature'):undefined;
 return{active,sourceLabel,observed,temperature,temperatureObservedAt,apparent,humidity,dewPoint,pressure,wind,gust,direction,cloud,lowCloud,visibility,precipitation,precipitationMinutes,rain,showers,snowfall,cloudBaseHft:cloudBaseUsable?finite(station?.cloudBaseHft):undefined,ceilingHft:ceilingUsable?finite(station?.ceilingHft):undefined,code,precipitationPhenomenonObserved:observedPrecipitationCode!==undefined,isDay:Number(current.is_day)===1};
}
