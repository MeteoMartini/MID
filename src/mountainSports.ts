import {inDiniGrid} from './dmiDomain';
import type {Location} from './weather';
import {fetchWorkerJson} from './workerClient';
import {validatedMountainObservations,currentMountainObservations,hasMountainObservations,type MountainObservationSet,type AlpineSnowObservation,type AlpineWeatherObservation,type ValidatedMountainSnowObservation} from './mountainSnowObservation';
import {guardedOpenMeteoFetch,guardedOpenMeteoJson} from './openMeteoGuard';
import {utciFromOutdoorState,solarElevationCosine} from './utci';
import {MOUNTAIN_FORECAST_PLAN,fetchMountainForecastProduct,mountainForecastProductApplies} from './mountainForecastProduct';

export type MountainSeason='auto'|'summer'|'winter';
export type MountainLevelRole='valley'|'middle'|'summit';
export type MountainProfileSource='manual'|'osm-dem'|'derived';
export type MountainProfileConfidence='high'|'medium'|'low';

export type MountainConfig={
 schemaVersion:2;
 enabled:boolean;
 season:MountainSeason;
 middleEnabled:boolean;
 valleyElevation:number;
 middleElevation:number;
 summitElevation:number;
 valleyName:string;
 middleName:string;
 summitName:string;
 valleyLatitude?:number;
 valleyLongitude?:number;
 middleLatitude?:number;
 middleLongitude?:number;
 summitLatitude?:number;
 summitLongitude?:number;
 profileSource:MountainProfileSource;
 profileConfidence:MountainProfileConfidence;
 profileUpdatedAt?:string;
 profileRevision?:number;
};

export type MountainProfileLevel={role:MountainLevelRole;name:string;latitude:number;longitude:number;elevation:number;source?:string};
export type MountainProfileResult={levels:MountainProfileLevel[];source:string;confidence:MountainProfileConfidence;checkedAt?:string;diagnostics?:Record<string,unknown>};
export type MountainPointWeather={latitude:number;longitude:number;elevation:number;columnElevation?:number;timezone:string;timezone_abbreviation?:string;utc_offset_seconds?:number;hourly_units?:Record<string,string>;current_units?:Record<string,string>;current:Record<string,number|string|null>;hourly:Record<string,(number|string|null)[]>};
export type MountainSnowMeasurement=ValidatedMountainSnowObservation|AlpineSnowObservation;
export type MountainRegionalCoverage={
 hourlyEpochs:Record<string,number[]>;currentFields:string[];
 windPairs:{epoch:number;bestMatchGustKt:number;regionalGustKt:number}[];
};
export type MountainLevelForecast={role:MountainLevelRole;name:string;latitude:number;longitude:number;elevation:number;weather:MountainPointWeather;modelSnowDepthCm:number;measuredSnowDepthCm:number;snowMeasurement?:MountainSnowMeasurement;nearbySnowMeasurement?:AlpineSnowObservation;weatherMeasurement?:AlpineWeatherObservation;pastSnow24Cm:number;newSnow24Cm:number;newSnow48Cm:number;regionalContribution?:{modelId:string;label:string;fields:string[];hours:number;coverage?:MountainRegionalCoverage};snowfallWindows?:{referenceEpoch:number;past24?:{startEpoch:number;endEpoch:number};next24?:{startEpoch:number;endEpoch:number};next48?:{startEpoch:number;endEpoch:number}}};
export type MountainDailySummary={role:MountainLevelRole;elevation:number;date:string;temperatureMinC:number;temperatureMaxC:number;apparentMinC:number;apparentMaxC:number;windMaxKt:number;gustMaxKt:number;windDirectionDeg:number;precipitationMm:number;precipitationProbabilityMax:number;snowfallCm:number;sunshineHours:number;freezingLevelMedianM:number;snowfallLimitMedianM:number;completePrecipitation:boolean;completeSnowfall:boolean;completeSunshine:boolean};
export type MountainSnowLineModelPoint={epoch:number;time:string;mean:number;spread:number;low:number;high:number};
export type MountainSnowLineModel={id:string;label:string;provider:string;independenceGroup:string;members:number;maxDays:number;points:MountainSnowLineModelPoint[]};
export type MountainSnowLineEnsemblePoint={epoch:number;time:string;median:number;p25:number;p75:number;p10:number;p90:number;modelCount:number;memberEquivalent:number};
export type MountainSnowLineEnsemble={models:MountainSnowLineModel[];points:MountainSnowLineEnsemblePoint[];source:string};
export type MountainForecastCoreSource={id:string;label:string;provider:string;resolutionKm?:number;updateHours?:number;horizonHours?:number;used:boolean;usage:string};
export type MountainSportsForecast={levels:MountainLevelForecast[];season:Exclude<MountainSeason,'auto'>;source:string;coreSources:MountainForecastCoreSource[];horizontalSpanKm:number;snowLineEnsemble?:MountainSnowLineEnsemble};
export type MountainForecastEnrichment='mountain-diagnostics'|'snow-measurements'|'snow-line-ensemble'|'regional-forecast';
export type MountainForecastUpdate=
 | {type:'cache';hit:boolean;ageMs:number}
 | {type:'enrichment';enrichment:MountainForecastEnrichment;status:'loading'|'ready'|'unavailable';forecast?:MountainSportsForecast};
type CachedMountainForecast={forecast:MountainSportsForecast;cachedAt:number;diagnosticsStatus:'loading'|'ready'|'unavailable';regionalStatus:'loading'|'ready'|'unavailable';snowMeasurementsResolved:boolean;snowLineEnsembleResolved:boolean};
const MOUNTAIN_FORECAST_CACHE_TTL_MS=3*60*1000;
const MOUNTAIN_FORECAST_CACHE_LIMIT=16;
const mountainForecastCache=new Map<string,CachedMountainForecast>();
export const MOUNTAIN_CLOUD_PROFILE_LEVELS=[1000,950,925,900,850,800,700,600] as const;

type MountainCandidate={latitude:number;longitude:number;elevation?:number;name:string;role?:MountainLevelRole;source:string;distanceM:number;kind:'station'|'lift-end';liftId?:string};

const OVERPASS_ENDPOINTS=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter'];
const ELEVATION_ENDPOINT='https://api.open-meteo.com/v1/elevation';
const FORECAST_ENDPOINT='https://api.open-meteo.com/v1/forecast';
const ENSEMBLE_ENDPOINT='https://ensemble-api.open-meteo.com/v1/ensemble';
const SNOWLINE_ENSEMBLE_MODELS=[
 {id:'meteoswiss_icon_ch1_ensemble_mean',label:'ICON-CH1 EPS',provider:'MeteoSwiss',independenceGroup:'meteoswiss',members:11,maxDays:1.4,bbox:[3,43,18,50] as const},
 {id:'meteoswiss_icon_ch2_ensemble_mean',label:'ICON-CH2 EPS',provider:'MeteoSwiss',independenceGroup:'meteoswiss',members:21,maxDays:5,bbox:[3,43,18,50] as const},
 {id:'dwd_icon_eps_ensemble_mean_seamless',label:'ICON-EPS',provider:'DWD',independenceGroup:'dwd',members:40,maxDays:7},
 {id:'ecmwf_ifs_europe_ensemble_mean',label:'IFS ENS',provider:'ECMWF',independenceGroup:'ecmwf',members:51,maxDays:15},
 {id:'ecmwf_aifs_europe_ensemble_mean',label:'AIFS ENS',provider:'ECMWF',independenceGroup:'ecmwf',members:51,maxDays:15},
 {id:'ncep_gefs_ensemble_mean_seamless',label:'GEFS',provider:'NOAA',independenceGroup:'noaa',members:31,maxDays:14},
 {id:'cmc_gem_geps_ensemble_mean',label:'GEPS',provider:'CMC',independenceGroup:'cmc',members:21,maxDays:14},
 {id:'ukmo_global_ensemble_mean_20km',label:'MOGREPS-G',provider:'UKMO',independenceGroup:'ukmo',members:18,maxDays:8},
 {id:'google_weathernext2_ensemble_mean',label:'WeatherNext 2',provider:'Google',independenceGroup:'google',members:64,maxDays:15}
] as const;
const LIFT_TYPES=new Set(['cable_car','gondola','chair_lift','mixed_lift','drag_lift','t-bar','j-bar','platter','magic_carpet','funicular']);
const PROFILE_SEARCH_RADIUS_M=18000;
/** Größter Abstand zwischen Liften eines Skigebiets. Zwischen Sölden (Tiefenbachferner) und dem Pitztaler Gletscher liegen 2,2 km ohne Verbindung. */
const PROFILE_CLUSTER_LINK_M=2000;
/** Eine Talstation in diesem Umkreis kennzeichnet das Skigebiet am Ort; es geht einem höheren, entfernteren vor. */
const PROFILE_HOME_VALLEY_M=3000;
/** Stand der automatischen Wahl. Ältere gespeicherte Profile können Stationen eines Nachbargebiets enthalten. */
export const MOUNTAIN_PROFILE_REVISION=2;
const PROFILE_MAX_SPAN_M=18000;
const PROFILE_MIN_GAIN_M=250;
const PROFILE_MAX_GAIN_M=2200;

type MountainRegionalModelPlan={id:string;label:string;provider:string;resolutionKm:number;updateHours:number;horizonHours:number;countries:string[];bbox?:readonly[number,number,number,number];retired?:boolean};
const MOUNTAIN_REGIONAL_MODELS:MountainRegionalModelPlan[]=[
 {id:'geosphere_arome_austria',label:'GeoSphere AROME Austria',provider:'GeoSphere Austria',resolutionKm:2.5,updateHours:3,horizonHours:60,countries:['AT'],bbox:[8,45,18,50],retired:true},
 {id:'meteoswiss_icon_ch1',label:'MeteoSwiss ICON-CH1',provider:'MeteoSwiss',resolutionKm:1,updateHours:3,horizonHours:33,countries:['CH'],bbox:[3,43,18,50]},
 {id:'icon_d2',label:'DWD ICON-D2',provider:'DWD',resolutionKm:2,updateHours:3,horizonHours:48,countries:['DE'],bbox:[-6,43,26,58]},
 {id:'meteofrance_arome_france_hd',label:'Météo-France AROME HD',provider:'Météo-France',resolutionKm:1.5,updateHours:3,horizonHours:48,countries:['FR'],bbox:[-6,41,11,52]},
 {id:'italia_meteo_arpae_icon_2i',label:'ItaliaMeteo ICON-2I',provider:'ItaliaMeteo/ARPAE',resolutionKm:2,updateHours:12,horizonHours:72,countries:['IT'],bbox:[5,35,20,49]},
 {id:'chmi_aladin_cz_1km',label:'CHMI ALADIN CZ',provider:'CHMI',resolutionKm:1,updateHours:6,horizonHours:72,countries:['CZ'],bbox:[11,47,20,52]},
 {id:'knmi_harmonie_arome_netherlands',label:'KNMI HARMONIE-AROME',provider:'KNMI',resolutionKm:2,updateHours:1,horizonHours:60,countries:['NL','BE','LU'],bbox:[-2,48,12,56]},
 {id:'dmi_harmonie_arome_europe',label:'DMI HARMONIE-AROME',provider:'DMI',resolutionKm:2,updateHours:3,horizonHours:60,countries:['DK','IS'],bbox:[-44,37,41,70]},
 {id:'metno_nordic',label:'MET Nordic',provider:'MET Norway',resolutionKm:1,updateHours:1,horizonHours:60,countries:['NO','SE','FI'],bbox:[0,53,32,72]},
 {id:'ukmo_uk_deterministic_2km',label:'UKMO UKV',provider:'UK Met Office',resolutionKm:2,updateHours:1,horizonHours:48,countries:['GB','IE'],bbox:[-12,48,4,62]}
];
function mountainCountryCode(loc:Location){const value=String(loc.country_code||loc.country||'').trim().toUpperCase();if(value==='GERMANY'||value==='DEUTSCHLAND')return'DE';if(value==='AUSTRIA'||value==='ÖSTERREICH'||value==='OSTERREICH')return'AT';if(value==='SWITZERLAND'||value==='SCHWEIZ')return'CH';if(value==='FRANCE'||value==='FRANKREICH')return'FR';if(value==='ITALY'||value==='ITALIEN'||value==='ITALIA')return'IT';if(value==='CZECHIA'||value==='TSCHECHIEN')return'CZ';if(value==='NETHERLANDS'||value==='NIEDERLANDE')return'NL';if(value==='BELGIUM'||value==='BELGIEN')return'BE';if(value==='LUXEMBOURG'||value==='LUXEMBURG')return'LU';if(value==='ICELAND'||value==='ISLAND')return'IS';if(value==='DENMARK'||value==='DÄNEMARK'||value==='DANEMARK')return'DK';if(value==='NORWAY'||value==='NORWEGEN')return'NO';if(value==='SWEDEN'||value==='SCHWEDEN')return'SE';if(value==='FINLAND'||value==='FINNLAND')return'FI';if(value==='UNITED KINGDOM'||value==='GROSSBRITANNIEN'||value==='UK')return'GB';if(value==='IRELAND'||value==='IRLAND')return'IE';return/^[A-Z]{2}$/.test(value)?value:''}
function mountainRegionalModel(loc:Location,points:{latitude:number;longitude:number}[]){const country=mountainCountryCode(loc);return MOUNTAIN_REGIONAL_MODELS.find(model=>!model.retired&&model.countries.includes(country)&&[loc,...points].every(point=>Number.isFinite(point.latitude)&&Number.isFinite(point.longitude)&&(model.id==='dmi_harmonie_arome_europe'?inDiniGrid(point.latitude,point.longitude):!model.bbox||(point.longitude>=model.bbox[0]&&point.latitude>=model.bbox[1]&&point.longitude<=model.bbox[2]&&point.latitude<=model.bbox[3]))))}
/** Ohne eigenes Regionalmodell, etwa in Österreich, ergänzt das gemeinsame MID-Produkt dieselben Werte, die auch angebundene Apps zeigen. */
function mountainSharedPlan(points:{latitude:number;longitude:number}[]):MountainRegionalModelPlan|undefined{return mountainForecastProductApplies(points)?{...MOUNTAIN_FORECAST_PLAN,countries:[]}:undefined}
function mountainProfileHorizontalSpanKm(points:{latitude:number;longitude:number}[]){let max=0;for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++)max=Math.max(max,distanceMeters(points[i].latitude,points[i].longitude,points[j].latitude,points[j].longitude)/1000);return Number(max.toFixed(1))}

const clamp=(value:number,min:number,max:number)=>Math.min(max,Math.max(min,value));
const finite=(value:unknown)=>value!==null&&value!==undefined&&value!==''&&Number.isFinite(Number(value));
const numeric=(value:unknown)=>{if(value===null||value===undefined||value==='')return undefined;const number=Number(value);return Number.isFinite(number)?number:undefined};
const toRad=(value:number)=>value*Math.PI/180;
export const DWD_SNOWFALL_LIMIT_GRADIENT_K_PER_100M=.65;
export const DWD_SNOWFALL_LIMIT_TEMPERATURE_C=2;
export type DwdSnowfallLimitInput={temperature850?:number|null;geopotentialHeight850?:number|null;freezingLevelHeight?:number|null};
/** DWD-Näherung: aus Temperatur + Geopotential in 850 hPa wird mit 0,65 K/100 m
 * die Höhe der üblichen +2-°C-Schneefallgrenze berechnet. Der 850-hPa-Geopotentialwert
 * ist zwingend variabel; eine feste 1500-m-Höhe wird bewusst nicht angenommen. */
export function dwdSnowfallLimit(input:DwdSnowfallLimitInput){const t850=numeric(input.temperature850)??NaN,z850=numeric(input.geopotentialHeight850)??NaN,freezing=numeric(input.freezingLevelHeight)??NaN,gradient=DWD_SNOWFALL_LIMIT_GRADIENT_K_PER_100M/100;if(Number.isFinite(t850)&&Number.isFinite(z850)&&z850>-500&&z850<7000){const value=z850+(t850-DWD_SNOWFALL_LIMIT_TEMPERATURE_C)/gradient;return clamp(value,0,8000)}if(Number.isFinite(freezing)){const value=freezing-DWD_SNOWFALL_LIMIT_TEMPERATURE_C/gradient;return clamp(value,0,8000)}return NaN}

/** Native model snow limit first; no second precipitation-cooling correction. */
export function preferredSnowfallLimit(input:DwdSnowfallLimitInput&{snowfallHeight?:number|null}){
 const native=numeric(input.snowfallHeight);
 return native!==undefined&&native>=0&&native<=8000?native:dwdSnowfallLimit(input);
}

function distanceMeters(lat1:number,lon1:number,lat2:number,lon2:number){const radius=6371000,dLat=toRad(lat2-lat1),dLon=toRad(lon2-lon1),a=Math.sin(dLat/2)**2+Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLon/2)**2;return 2*radius*Math.asin(Math.min(1,Math.sqrt(a)))}
function isPeakLocation(loc:Location){return /gipfel|peak|summit|mountain|bergspitze|mountain_peak/i.test(`${loc.poiCategory||''} ${loc.poiType||''}`)}
function automaticProfileEnvelope(loc:Location,anchorElevation:number,candidate:MountainCandidate){
 const elevation=Number(candidate.elevation),peak=isPeakLocation(loc);
 if(!Number.isFinite(elevation)||candidate.distanceM>PROFILE_SEARCH_RADIUS_M)return false;
 return peak?elevation>=anchorElevation-2200&&elevation<=anchorElevation+600:elevation>=Math.max(-100,anchorElevation-550)&&elevation<=anchorElevation+2200;
}
function automaticConfigPlausible(loc:Location,config:{valleyElevation:number;middleElevation:number;summitElevation:number;middleEnabled:boolean;valleyLatitude?:number;valleyLongitude?:number;middleLatitude?:number;middleLongitude?:number;summitLatitude?:number;summitLongitude?:number}){
 const anchor=Number(loc.elevation),peak=isPeakLocation(loc),valley=Number(config.valleyElevation),summit=Number(config.summitElevation),middle=Number(config.middleElevation);
 if(!Number.isFinite(valley)||!Number.isFinite(summit)||summit-valley<PROFILE_MIN_GAIN_M||summit-valley>PROFILE_MAX_GAIN_M)return false;
 if(Number.isFinite(anchor)&&anchor>0){
  if(peak){if(summit<anchor-500||summit>anchor+650||valley<anchor-2300)return false}
  else if(valley<anchor-550||valley>anchor+500||summit>anchor+2200||summit<anchor+120)return false;
 }
 if(config.middleEnabled&&(!Number.isFinite(middle)||middle<=valley+80||middle>=summit-80))return false;
 const coordinates:[[unknown,unknown],[unknown,unknown],[unknown,unknown]]=[[config.valleyLatitude,config.valleyLongitude],[config.middleLatitude,config.middleLongitude],[config.summitLatitude,config.summitLongitude]];
 for(const[latitude,longitude]of coordinates){if(!finite(latitude)||!finite(longitude))continue;if(distanceMeters(loc.latitude,loc.longitude,Number(latitude),Number(longitude))>PROFILE_SEARCH_RADIUS_M)return false}
 return true;
}
function parseElevation(value:unknown){const match=String(value??'').replace(',','.').match(/-?\d+(?:\.\d+)?/),number=match?Number(match[0]):NaN;return Number.isFinite(number)&&number>=-100&&number<=9000?number:undefined}
function stationRole(value:unknown):MountainLevelRole|undefined{const role=String(value??'').toLowerCase();if(/bottom|lower|valley|tal/.test(role))return'valley';if(/mid|middle|mittel|intermediate|zwischen/.test(role))return'middle';if(/top|upper|summit|berg/.test(role))return'summit';return undefined}
async function fetchJson<T>(url:string,signal?:AbortSignal,init:RequestInit={}):Promise<T>{return guardedOpenMeteoJson<T>(url,{...init,signal,cache:'no-store',headers:{Accept:'application/json',...(init.headers??{})}},{priority:'normal'})}

export function defaultMountainConfig(loc:Location):MountainConfig{const elevation=Math.max(0,Math.round(Number(loc.elevation)||0)),peak=/gipfel|peak|mountain/i.test(`${loc.poiCategory||''} ${loc.poiType||''}`),valley=peak?Math.max(0,elevation-1200):elevation,summit=peak?Math.max(elevation,1):Math.max(elevation+1200,1200);return{schemaVersion:2,enabled:false,season:'auto',middleEnabled:false,valleyElevation:valley,middleElevation:Math.round((valley+summit)/2),summitElevation:summit,valleyName:'Talstation',middleName:'Mittelstation',summitName:'Bergstation',valleyLatitude:loc.latitude,valleyLongitude:loc.longitude,middleLatitude:loc.latitude,middleLongitude:loc.longitude,summitLatitude:loc.latitude,summitLongitude:loc.longitude,profileSource:'derived',profileConfidence:'low'}}

export function normalizeMountainConfig(value:any,loc:Location):MountainConfig{
 const fallback=defaultMountainConfig(loc),season:MountainSeason=['auto','summer','winter'].includes(value?.season)?value.season:'auto',enabled=Boolean(value?.enabled),valley=finite(value?.valleyElevation)?clamp(Number(value.valleyElevation),0,6000):fallback.valleyElevation,summit=finite(value?.summitElevation)?clamp(Number(value.summitElevation),valley+1,7000):Math.max(fallback.summitElevation,valley+1),middleFallback=Math.round((valley+summit)/2),middle=finite(value?.middleElevation)?clamp(Number(value.middleElevation),valley+1,summit-1):middleFallback,source:MountainProfileSource=['manual','osm-dem','derived'].includes(value?.profileSource)?value.profileSource:(value?.profileUpdatedAt?'osm-dem':'derived'),confidence:MountainProfileConfidence=['high','medium','low'].includes(value?.profileConfidence)?value.profileConfidence:(source==='manual'?'medium':'low'),coordinate=(key:string,fallbackValue:number)=>finite(value?.[key])?Number(value[key]):fallbackValue;
 const normalized:MountainConfig={schemaVersion:2,enabled,season,middleEnabled:Boolean(value?.middleEnabled),valleyElevation:valley,middleElevation:middle,summitElevation:summit,valleyName:String(value?.valleyName||fallback.valleyName).trim().slice(0,80)||fallback.valleyName,middleName:String(value?.middleName||fallback.middleName).trim().slice(0,80)||fallback.middleName,summitName:String(value?.summitName||fallback.summitName).trim().slice(0,80)||fallback.summitName,valleyLatitude:coordinate('valleyLatitude',loc.latitude),valleyLongitude:coordinate('valleyLongitude',loc.longitude),middleLatitude:coordinate('middleLatitude',loc.latitude),middleLongitude:coordinate('middleLongitude',loc.longitude),summitLatitude:coordinate('summitLatitude',loc.latitude),summitLongitude:coordinate('summitLongitude',loc.longitude),profileSource:source,profileConfidence:confidence,profileUpdatedAt:String(value?.profileUpdatedAt||'')||undefined,...(finite(value?.profileRevision)?{profileRevision:Number(value.profileRevision)}:{})};
 // Bereits gespeicherte automatische Profile aus älteren Versionen werden nur
 // übernommen, wenn Höhen und Koordinaten noch zum Favoriten passen. Dadurch
 // verschwinden ortsfremde Liftpaare (z. B. 490 m bei einem Ort auf 1.958 m)
 // nach dem Versionswechsel automatisch und werden beim nächsten Öffnen neu gesucht.
 if(source==='osm-dem'&&!automaticConfigPlausible(loc,normalized))return{...fallback,enabled,season};
 return normalized;
}

async function overpassElements(loc:Location,signal?:AbortSignal){
 const query=`[out:json][timeout:24];(nwr(around:${PROFILE_SEARCH_RADIUS_M},${loc.latitude},${loc.longitude})["aerialway"="station"];way(around:${PROFILE_SEARCH_RADIUS_M},${loc.latitude},${loc.longitude})["aerialway"~"^(cable_car|gondola|chair_lift|mixed_lift|drag_lift|t-bar|j-bar|platter|magic_carpet|funicular)$"];);out tags center geom;`,errors:string[]=[];
 for(let round=0;round<2;round++){
  if(round>0)await new Promise<void>((resolve,reject)=>{const abort=()=>{clearTimeout(timer);reject(new DOMException('Abgebrochen','AbortError'))},timer=setTimeout(()=>{signal?.removeEventListener('abort',abort);resolve()},500);signal?.addEventListener('abort',abort,{once:true})});
  for(const endpoint of OVERPASS_ENDPOINTS){try{const data=await fetchJson<{elements?:any[]}>(endpoint,signal,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:`data=${encodeURIComponent(query)}`});if(Array.isArray(data.elements))return data.elements}catch(error){if(signal?.aborted)throw error;errors.push(error instanceof Error?error.message:String(error))}}
 }
 throw new Error(errors.join(' · ')||'OpenStreetMap-Liftstationen sind derzeit nicht erreichbar.');
}
async function fillElevations(candidates:MountainCandidate[],signal?:AbortSignal){const missing=candidates.filter(candidate=>!Number.isFinite(candidate.elevation));for(let offset=0;offset<missing.length;offset+=100){const chunk=missing.slice(offset,offset+100);if(!chunk.length)continue;const url=new URL(ELEVATION_ENDPOINT);url.searchParams.set('latitude',chunk.map(item=>item.latitude).join(','));url.searchParams.set('longitude',chunk.map(item=>item.longitude).join(','));try{const data=await fetchJson<{elevation?:number[]}>(url.toString(),signal),elevations=Array.isArray(data.elevation)?data.elevation:[];chunk.forEach((item,index)=>{const value=numeric(elevations[index]);if(value!==undefined)item.elevation=Math.round(value)})}catch(error){if(signal?.aborted)throw error}}return candidates}
function dedupeCandidates(candidates:MountainCandidate[]){const result:MountainCandidate[]=[];for(const candidate of candidates){const existing=result.find(item=>distanceMeters(item.latitude,item.longitude,candidate.latitude,candidate.longitude)<70);if(!existing){result.push(candidate);continue}if(!existing.role&&candidate.role)existing.role=candidate.role;if(existing.kind!=='station'&&candidate.kind==='station')existing.kind='station';if(existing.name==='Seilbahnstation'&&candidate.name)existing.name=candidate.name;if(!Number.isFinite(existing.elevation)&&Number.isFinite(candidate.elevation))existing.elevation=candidate.elevation;if(!existing.liftId&&candidate.liftId)existing.liftId=candidate.liftId}return result}
function associateStationsWithLiftEnds(candidates:MountainCandidate[]){
 const liftEnds=candidates.filter(candidate=>candidate.kind==='lift-end'&&candidate.liftId);
 for(const station of candidates){if(station.kind!=='station'||station.liftId)continue;const nearest=liftEnds.map(endpoint=>({endpoint,distance:distanceMeters(station.latitude,station.longitude,endpoint.latitude,endpoint.longitude)})).filter(row=>row.distance<=240).sort((a,b)=>a.distance-b.distance)[0];if(!nearest)continue;station.liftId=nearest.endpoint.liftId;if(!station.role)station.role=nearest.endpoint.role}
}
function connectedCandidateGroups(candidates:MountainCandidate[]){
 const parent=candidates.map((_,index)=>index),find=(index:number):number=>parent[index]===index?index:(parent[index]=find(parent[index])),join=(left:number,right:number)=>{const a=find(left),b=find(right);if(a!==b)parent[b]=a};
 for(let left=0;left<candidates.length;left++)for(let right=left+1;right<candidates.length;right++){const a=candidates[left],b=candidates[right],sameLift=Boolean(a.liftId&&a.liftId===b.liftId);if(sameLift||distanceMeters(a.latitude,a.longitude,b.latitude,b.longitude)<=PROFILE_CLUSTER_LINK_M)join(left,right)}
 const groups=new Map<number,MountainCandidate[]>();for(let index=0;index<candidates.length;index++){const root=find(index),rows=groups.get(root)??[];rows.push(candidates[index]);groups.set(root,rows)}return[...groups.values()];
}
async function localElevation(loc:Location,signal?:AbortSignal){let elevation=Math.max(0,Math.round(Number(loc.elevation)||0));if(elevation)return elevation;const url=new URL(ELEVATION_ENDPOINT);url.searchParams.set('latitude',String(loc.latitude));url.searchParams.set('longitude',String(loc.longitude));try{const data=await fetchJson<{elevation?:number[]}>(url.toString(),signal),value=numeric(data.elevation?.[0]);if(value!==undefined)elevation=Math.max(0,Math.round(value))}catch(error){if(signal?.aborted)throw error}return elevation}
async function derivedProfile(loc:Location,signal?:AbortSignal):Promise<MountainProfileResult>{const elevation=await localElevation(loc,signal),summit=Math.max(elevation+600,Math.max(1200,elevation+1200));return{levels:[{role:'valley',name:`${loc.name} · Talniveau`,latitude:loc.latitude,longitude:loc.longitude,elevation,source:'abgeleitet'},{role:'summit',name:`${loc.name} · Bergniveau`,latitude:loc.latitude,longitude:loc.longitude,elevation:summit,source:'abgeleitet'}],source:'Abgeleitete Ausgangswerte',confidence:'low',checkedAt:new Date().toISOString(),diagnostics:{fallback:true}}}

type MountainPairSelection={valley:MountainCandidate;summit:MountainCandidate;middle?:MountainCandidate;sameLift:boolean;areaWide:boolean;groupSize:number;score:number};
function candidateElevation(candidate:MountainCandidate){return Number(candidate.elevation)}
function explicitMiddle(candidate:MountainCandidate){return candidate.role==='middle'||/mittel(?:station)?|middle|intermediate|zwischenstation/i.test(candidate.name)}
function candidateConnectivity(candidate:MountainCandidate,group:MountainCandidate[]){return group.filter(other=>other!==candidate&&(Boolean(candidate.liftId&&candidate.liftId===other.liftId)||distanceMeters(candidate.latitude,candidate.longitude,other.latitude,other.longitude)<=320)).length}
function chooseAreaMiddle(group:MountainCandidate[],valley:MountainCandidate,summit:MountainCandidate){
 const low=candidateElevation(valley),high=candidateElevation(summit),target=low+(high-low)*.44;
 const candidates=group.filter(candidate=>candidate!==valley&&candidate!==summit&&candidateElevation(candidate)>low+140&&candidateElevation(candidate)<high-140&&(candidate.kind==='station'||explicitMiddle(candidate)));
 return candidates.sort((left,right)=>{
  const leftScore=(explicitMiddle(left)?180:0)+(left.kind==='station'?42:0)+candidateConnectivity(left,group)*16-Math.abs(candidateElevation(left)-target)/8-left.distanceM/1000;
  const rightScore=(explicitMiddle(right)?180:0)+(right.kind==='station'?42:0)+candidateConnectivity(right,group)*16-Math.abs(candidateElevation(right)-target)/8-right.distanceM/1000;
  return rightScore-leftScore;
 })[0];
}
export function selectMountainProfileCandidates(loc:Location,anchorElevation:number,input:MountainCandidate[]):MountainPairSelection|undefined{
 const peak=isPeakLocation(loc),candidates=dedupeCandidates(input).filter(candidate=>automaticProfileEnvelope(loc,anchorElevation,candidate)),groups=connectedCandidateGroups(candidates),home=(selection:MountainPairSelection)=>!peak&&selection.valley.distanceM<=PROFILE_HOME_VALLEY_M;let best:MountainPairSelection|undefined;
 for(const group of groups){
  if(group.length<3)continue;
  const nearest=Math.min(...group.map(candidate=>candidate.distanceM));
  if(nearest>9000)continue;
  const valleyPool=group.filter(candidate=>{const elevation=candidateElevation(candidate);if(!Number.isFinite(elevation))return false;if(peak)return elevation>=anchorElevation-2300&&elevation<=anchorElevation-250;return elevation>=anchorElevation-500&&elevation<=anchorElevation+450&&candidate.distanceM<=9000&&candidate.role!=='summit'}).sort((left,right)=>candidateElevation(left)-candidateElevation(right)||(left.role==='valley'?-1:0)-(right.role==='valley'?-1:0)||(left.kind==='station'?-1:0)-(right.kind==='station'?-1:0)||left.distanceM-right.distanceM);
  if(!valleyPool.length)continue;
  for(const valley of valleyPool.slice(0,4)){
   const valleyElevation=candidateElevation(valley),summitPool=group.filter(candidate=>{const elevation=candidateElevation(candidate),gain=elevation-valleyElevation,span=distanceMeters(valley.latitude,valley.longitude,candidate.latitude,candidate.longitude);if(!Number.isFinite(elevation)||candidate===valley||gain<PROFILE_MIN_GAIN_M||gain>PROFILE_MAX_GAIN_M||span>PROFILE_MAX_SPAN_M)return false;if(peak)return elevation>=anchorElevation-500&&elevation<=anchorElevation+650;return elevation>=anchorElevation+120&&elevation<=anchorElevation+2200&&candidate.role!=='valley'}).sort((left,right)=>candidateElevation(right)-candidateElevation(left)||(right.role==='summit'?1:0)-(left.role==='summit'?1:0)||left.distanceM-right.distanceM);
   if(!summitPool.length)continue;
   const summit=summitPool[0],summitElevation=candidateElevation(summit),gain=summitElevation-valleyElevation,span=distanceMeters(valley.latitude,valley.longitude,summit.latitude,summit.longitude),sameLift=Boolean(valley.liftId&&valley.liftId===summit.liftId),middle=chooseAreaMiddle(group,valley,summit),explicitRoles=(valley.role==='valley'?20:0)+(summit.role==='summit'?20:0)+(middle&&explicitMiddle(middle)?30:0),score=gain*.16+(summitElevation-anchorElevation)*.08+(anchorElevation-valleyElevation)*.06+Math.min(90,group.length*5)+explicitRoles-nearest/180-span/1400-valley.distanceM/700;
   const selection={valley,summit,middle,sameLift,areaWide:!sameLift,groupSize:group.length,score};
   if(!best||(home(selection)!==home(best)?home(selection):selection.score>best.score))best=selection;
  }
 }
 return best;
}
async function directMountainProfile(loc:Location,signal?:AbortSignal):Promise<MountainProfileResult>{
 const elements=await overpassElements(loc,signal),anchorElevation=await localElevation(loc,signal),candidates:MountainCandidate[]=[];
 for(const element of elements){const tags=element?.tags??{},type=String(tags.aerialway??''),label=String(tags.name||tags.ref||'').trim(),role=stationRole(tags['aerialway:station']),coordinate=element.type==='node'?{latitude:numeric(element.lat),longitude:numeric(element.lon)}:{latitude:numeric(element.center?.lat),longitude:numeric(element.center?.lon)};
  if(type==='station'&&coordinate.latitude!==undefined&&coordinate.longitude!==undefined)candidates.push({latitude:coordinate.latitude,longitude:coordinate.longitude,elevation:parseElevation(tags.ele),name:label||'Seilbahnstation',role,source:'OpenStreetMap-Station',distanceM:distanceMeters(loc.latitude,loc.longitude,coordinate.latitude,coordinate.longitude),kind:'station'});
  if(element.type==='way'&&LIFT_TYPES.has(type)&&Array.isArray(element.geometry)&&element.geometry.length>=2){const first=element.geometry[0],last=element.geometry.at(-1),firstLat=numeric(first?.lat),firstLon=numeric(first?.lon),lastLat=numeric(last?.lat),lastLon=numeric(last?.lon),liftId=String(element.id??`${label}:${candidates.length}`),base=label||'Lift';if(firstLat!==undefined&&firstLon!==undefined)candidates.push({latitude:firstLat,longitude:firstLon,name:`${base} · Tal`,role:'valley',source:'OpenStreetMap-Liftende',distanceM:distanceMeters(loc.latitude,loc.longitude,firstLat,firstLon),kind:'lift-end',liftId});if(lastLat!==undefined&&lastLon!==undefined)candidates.push({latitude:lastLat,longitude:lastLon,name:`${base} · Berg`,role:'summit',source:'OpenStreetMap-Liftende',distanceM:distanceMeters(loc.latitude,loc.longitude,lastLat,lastLon),kind:'lift-end',liftId})}
 }
 await fillElevations(candidates,signal);
 const byLift=new Map<string,MountainCandidate[]>();for(const candidate of candidates)if(candidate.liftId){const rows=byLift.get(candidate.liftId)??[];rows.push(candidate);byLift.set(candidate.liftId,rows)}for(const rows of byLift.values())if(rows.length===2&&Number(rows[0].elevation)>Number(rows[1].elevation)){rows[0].role='summit';rows[1].role='valley';rows[0].name=rows[0].name.replace(/ · Tal$/,' · Berg');rows[1].name=rows[1].name.replace(/ · Berg$/,' · Tal')}
 associateStationsWithLiftEnds(candidates);
 const selection=selectMountainProfileCandidates(loc,anchorElevation,candidates);if(!selection)return derivedProfile(loc,signal);
 const level=(candidate:MountainCandidate,role:MountainLevelRole):MountainProfileLevel=>({role,name:candidate.name||mountainLevelLabel(role),latitude:candidate.latitude,longitude:candidate.longitude,elevation:Math.round(Number(candidate.elevation)),source:candidate.source}),confidence:MountainProfileConfidence=selection.groupSize>=7&&Number(selection.summit.elevation)-Number(selection.valley.elevation)>=700?'high':selection.groupSize>=4?'medium':'low',levels=[level(selection.valley,'valley'),...(selection.middle?[level(selection.middle,'middle')]:[]),level(selection.summit,'summit')],profileCheck={valleyElevation:levels[0].elevation,middleElevation:levels[1]?.role==='middle'?levels[1].elevation:Math.round((levels[0].elevation+levels.at(-1)!.elevation)/2),summitElevation:levels.at(-1)!.elevation,middleEnabled:levels.some(row=>row.role==='middle'),valleyLatitude:levels[0].latitude,valleyLongitude:levels[0].longitude,middleLatitude:levels.find(row=>row.role==='middle')?.latitude,middleLongitude:levels.find(row=>row.role==='middle')?.longitude,summitLatitude:levels.at(-1)!.latitude,summitLongitude:levels.at(-1)!.longitude};if(!automaticConfigPlausible(loc,profileCheck))return derivedProfile(loc,signal);
 return{levels,source:'OpenStreetMap + Copernicus GLO-90 via Open-Meteo',confidence,checkedAt:new Date().toISOString(),diagnostics:{osmElements:elements.length,candidates:candidates.length,localCandidates:candidates.filter(candidate=>automaticProfileEnvelope(loc,anchorElevation,candidate)).length,anchorElevation,sameLift:selection.sameLift,areaWide:selection.areaWide,clusterSize:selection.groupSize,explicitMiddle:Boolean(selection.middle),selectionScore:Number(selection.score.toFixed(1)),searchRadiusKm:PROFILE_SEARCH_RADIUS_M/1000}};
}

export async function mountainProfile(loc:Location,signal?:AbortSignal):Promise<MountainProfileResult>{try{return await directMountainProfile(loc,signal)}catch(error){if(signal?.aborted)throw error;const fallback=await derivedProfile(loc,signal);return{...fallback,diagnostics:{...fallback.diagnostics,error:error instanceof Error?error.message:String(error)}}}}
/** Automatisch gewählt, aber mit einer älteren Regel: einmal neu bestimmen. Von Hand gesetzte Profile bleiben unberührt. */
export const mountainProfileOutdated=(config:MountainConfig)=>config.enabled&&config.profileSource==='osm-dem'&&(config.profileRevision??1)<MOUNTAIN_PROFILE_REVISION;
export function applyMountainProfile(loc:Location,config:MountainConfig,profile:MountainProfileResult):MountainConfig{const byRole=new Map(profile.levels.map(level=>[level.role,level])),valley=byRole.get('valley'),middle=byRole.get('middle'),summit=byRole.get('summit');if(!valley||!summit||summit.elevation<=valley.elevation)return config;const automatic=/OpenStreetMap|Copernicus/i.test(profile.source),next:MountainConfig={...config,middleEnabled:Boolean(middle),valleyElevation:Math.round(valley.elevation),middleElevation:Math.round(middle?.elevation??((valley.elevation+summit.elevation)/2)),summitElevation:Math.round(summit.elevation),valleyName:valley.name||'Talstation',middleName:middle?.name||'Mittelstation',summitName:summit.name||'Bergstation',valleyLatitude:valley.latitude,valleyLongitude:valley.longitude,middleLatitude:middle?.latitude??config.middleLatitude,middleLongitude:middle?.longitude??config.middleLongitude,summitLatitude:summit.latitude,summitLongitude:summit.longitude,profileSource:automatic?'osm-dem':'derived',profileConfidence:profile.confidence,profileUpdatedAt:profile.checkedAt||new Date().toISOString(),profileRevision:MOUNTAIN_PROFILE_REVISION};if(automatic&&!automaticConfigPlausible(loc,next))return{...defaultMountainConfig(loc),enabled:config.enabled,season:config.season};return next}
function configuredPoints(loc:Location,config:MountainConfig){const row=(role:MountainLevelRole,name:string,elevation:number,latitude:unknown,longitude:unknown)=>({role,name,latitude:finite(latitude)?Number(latitude):loc.latitude,longitude:finite(longitude)?Number(longitude):loc.longitude,elevation:Math.round(elevation)}),points=[row('valley',config.valleyName,config.valleyElevation,config.valleyLatitude,config.valleyLongitude)];if(config.middleEnabled&&config.middleElevation>config.valleyElevation&&config.middleElevation<config.summitElevation)points.push(row('middle',config.middleName,config.middleElevation,config.middleLatitude,config.middleLongitude));points.push(row('summit',config.summitName,config.summitElevation,config.summitLatitude,config.summitLongitude));return points}
/** Interpret Open-Meteo's offsetless hourly labels ONLY with its explicit fixed response offset.
 * The provider offset is not an IANA calendar rule. Unverifiable times stay missing, never UTC 0. */
export function mountainTimeEpoch(weather:MountainPointWeather,value:unknown){
 if(typeof value!=='string')return NaN;
 const match=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value),offset=weather.utc_offset_seconds;
 if(!match||typeof offset!=='number'||!Number.isInteger(offset)||Math.abs(offset)>18*3600)return NaN;
 const year=Number(match[1]),month=Number(match[2]),day=Number(match[3]),hour=Number(match[4]),minute=Number(match[5]),second=Number(match[6]??0);
 if(month<1||month>12||day<1||day>31||hour>23||minute>59||second>59)return NaN;
 const wall=Date.UTC(year,month-1,day,hour,minute,second),check=new Date(wall);
 if(!Number.isFinite(wall)||check.getUTCFullYear()!==year||check.getUTCMonth()+1!==month||check.getUTCDate()!==day||check.getUTCHours()!==hour||check.getUTCMinutes()!==minute||check.getUTCSeconds()!==second)return NaN;
 return wall-offset*1000;
}
function nearestHourlyIndex(weather:MountainPointWeather){
 const times=(weather.hourly.time??[]) as string[],now=Date.now();let best=-1,bestDistance=Infinity;
 for(let index=0;index<times.length;index++){const epoch=mountainTimeEpoch(weather,times[index]);if(!Number.isFinite(epoch))continue;const distance=Math.abs(epoch-now);if(distance<bestDistance){best=index;bestDistance=distance}}
 return best;
}
function currentValue(weather:MountainPointWeather,key:string){const current=numeric(weather.current?.[key]);if(current!==undefined)return current;const index=nearestHourlyIndex(weather),value=numeric(weather.hourly?.[key]?.[index]);return value??NaN}
function modelMountainSnowDepthCm(weather:MountainPointWeather,now=Date.now()){
 const depth=(raw:unknown,unit:unknown,epoch:number)=>unit==='m'&&typeof raw==='number'&&Number.isFinite(raw)&&raw>=0&&raw<=20&&Number.isFinite(epoch)&&Math.abs(now-epoch)<=2*3600000?raw*100:NaN;
 const current=depth(weather.current?.snow_depth,weather.current_units?.snow_depth,mountainTimeEpoch(weather,weather.current?.time));
 if(Number.isFinite(current))return current;
 const times=weather.hourly?.time??[];let best=-1,bestDistance=Infinity;
 for(let i=0;i<times.length;i++){const epoch=mountainTimeEpoch(weather,times[i]),distance=Math.abs(epoch-now);if(Number.isFinite(distance)&&distance<bestDistance){best=i;bestDistance=distance}}
 return depth(weather.hourly?.snow_depth?.[best],weather.hourly_units?.snow_depth,mountainTimeEpoch(weather,times[best]));
}
/** The displayed column is UTCI: missing inputs stay missing and the differently defined provider
 * value is no substitute. Storm wind is limited so that summit storms remain assessable. */
function mountainWeatherWithUtci(weather:MountainPointWeather):MountainPointWeather{
 const {hourly}=weather,apparent_temperature=((hourly.time??[]) as string[]).map((time,index)=>{
  const value=(key:string)=>hourly[key]?.[index] as number;
  return utciFromOutdoorState({temperatureC:value('temperature_2m'),windKnots:value('wind_speed_10m'),humidityPercent:value('relative_humidity_2m'),cloudPercent:value('cloud_cover'),solarSine:solarElevationCosine(mountainTimeEpoch(weather,time),weather.latitude,weather.longitude),elevationM:weather.elevation},true)?.utci??null;
 });
 return{...weather,hourly:{...hourly,apparent_temperature}};
}
function snowfallSums(weather:MountainPointWeather,now=Date.now()){
 const invalid={past24:NaN,next24:NaN,next48:NaN,windows:{referenceEpoch:now,past24:undefined,next24:undefined,next48:undefined}};
 const offset=weather.utc_offset_seconds,H=3600000,reader=mountainAccumulationReader(weather,'snowfall','cm');
 if(!Number.isSafeInteger(now)||!reader||typeof offset!=='number')return invalid;
 // Open-Meteo stamps the end of the preceding hour. Never distribute a partially elapsed hour.
 const localNow=now+offset*1000,pastEnd=Math.floor(localNow/H)*H-offset*1000,nextStart=Math.ceil(localNow/H)*H-offset*1000;
 const past=reader(pastEnd-24*H,pastEnd),next=reader(nextStart,nextStart+24*H),long=reader(nextStart,nextStart+48*H);
 return {past24:past.amount,next24:next.amount,next48:long.amount,windows:{referenceEpoch:now,past24:past.window,next24:next.window,next48:long.window}};
}
function mountainAccumulationReader(weather:MountainPointWeather,key:string,unit:string){
 const offset=weather.utc_offset_seconds,times=weather.hourly?.time,series=weather.hourly?.[key],H=3600000;
 if(typeof offset!=='number'||!Number.isInteger(offset)||Math.abs(offset)>18*3600||offset%60!==0||typeof weather.timezone!=='string'||!weather.timezone||weather.hourly_units?.[key]!==unit||!Array.isArray(times)||!Array.isArray(series)||times.length!==series.length||!times.length)return undefined;
 const values=new Map<number,unknown>();let previous=-Infinity;
 for(let i=0;i<times.length;i++){const epoch=mountainTimeEpoch(weather,times[i]);if(!Number.isSafeInteger(epoch)||epoch<=previous)return undefined;previous=epoch;values.set(epoch,series[i])}
 let formatter:Intl.DateTimeFormat;try{formatter=new Intl.DateTimeFormat('en-US',{timeZone:weather.timezone,timeZoneName:'longOffset'})}catch{return undefined}
 const sign=offset<0?'-':'+',absolute=Math.abs(offset)/60,expectedOffset='GMT'+sign+String(Math.floor(absolute/60)).padStart(2,'0')+':'+String(absolute%60).padStart(2,'0');
 const zoneMatches=(epoch:number)=>{const zone=formatter.formatToParts(new Date(epoch)).find(part=>part.type==='timeZoneName')?.value;return zone===expectedOffset||(offset===0&&(zone==='GMT'||zone==='UTC'||zone==='GMT-00:00'))};
 return (startEpoch:number,endEpoch:number)=>{
  let amount=0;
  try{
   if(!Number.isSafeInteger(startEpoch)||!Number.isSafeInteger(endEpoch)||endEpoch<=startEpoch||(endEpoch-startEpoch)%H!==0||endEpoch-startEpoch>168*H||!zoneMatches(startEpoch))return {amount:NaN,window:undefined};
   for(let end=startEpoch+H;end<=endEpoch;end+=H){
    if(!zoneMatches(end))return {amount:NaN,window:undefined};
    const value=values.get(end);if(typeof value!=='number'||!Number.isFinite(value)||value<0||key==='sunshine_duration'&&value>3600)amount=NaN;else amount+=value;
   }
  }catch{return {amount:NaN,window:undefined}}
  return {amount:Number.isFinite(amount)?amount:NaN,window:{startEpoch,endEpoch}};
 };
}

function mountainSeriesValue(weather:MountainPointWeather,key:string,index:number){return numeric(weather.hourly?.[key]?.[index])??NaN}
/** Exact local calendar day, or today's remaining complete model hours.
 * Fixed-offset payloads that cross a DST transition fail closed rather than pretending 24 hours. */
export function mountainDayAccumulation(weather:MountainPointWeather,date:string,now=Date.now()){
 const invalid={startEpoch:undefined,endEpoch:undefined,snow:NaN,precipitation:NaN,sunshine:NaN};
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isSafeInteger(now))return invalid;
 const midnight=mountainTimeEpoch(weather,date+'T00:00'),offset=weather.utc_offset_seconds,H=3600000;
 if(!Number.isSafeInteger(midnight)||typeof offset!=='number'||!Number.isInteger(offset))return invalid;
 const endEpoch=midnight+24*H,startEpoch=now>=midnight&&now<endEpoch?Math.ceil((now+offset*1000)/H)*H-offset*1000:midnight;
 if(startEpoch>=endEpoch||now>=endEpoch)return invalid;
 const sum=(key:string,unit:string)=>mountainAccumulationReader(weather,key,unit)?.(startEpoch,endEpoch).amount??NaN;
 return {startEpoch,endEpoch,snow:sum('snowfall','cm'),precipitation:sum('precipitation','mm'),sunshine:sum('sunshine_duration','s')};
}

function mountainIntervalValue(weather:MountainPointWeather,key:string,startIndex:number){const times=(weather.hourly.time??[]) as string[],nextIndex=startIndex+1;if(nextIndex>=times.length)return NaN;const start=mountainTimeEpoch(weather,times[startIndex]),end=mountainTimeEpoch(weather,times[nextIndex]),gap=end-start;if(!Number.isFinite(start)||!Number.isFinite(end)||gap<45*60000||gap>75*60000)return NaN;return mountainSeriesValue(weather,key,nextIndex)}
function mountainMedian(values:number[]){const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b);if(!sorted.length)return NaN;const mid=Math.floor(sorted.length/2);return sorted.length%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2}
export function mountainDailySummaries(level:MountainLevelForecast){const weather=level.weather,times=(weather.hourly.time??[]) as string[];
 // A fabricated or repeated local timestamp must never yield plausible daily extremes or totals.
 let previous=Number.NEGATIVE_INFINITY;
 for(const time of times){const epoch=mountainTimeEpoch(weather,time);if(!Number.isFinite(epoch)||epoch<=previous)return [];previous=epoch}
 const dates=[...new Set(times.map(time=>String(time).slice(0,10)).filter(value=>/^\d{4}-\d{2}-\d{2}$/.test(value)))],summaries:MountainDailySummary[]=[];for(const date of dates){const indices=times.map((time,index)=>String(time).startsWith(date)?index:-1).filter(index=>index>=0);if(!indices.length)continue;const pointValues=(key:string)=>indices.map(index=>mountainSeriesValue(weather,key,index)).filter(Number.isFinite),temps=indices.map(index=>mountainSeriesValue(weather,'temperature_2m',index)).filter(Number.isFinite),apparent=pointValues('apparent_temperature'),winds=pointValues('wind_speed_10m'),gusts=pointValues('wind_gusts_10m'),probabilities=indices.map(index=>mountainIntervalValue(weather,'precipitation_probability',index)).filter(Number.isFinite),precipValues=indices.map(index=>mountainIntervalValue(weather,'precipitation',index)),snowValues=indices.map(index=>mountainIntervalValue(weather,'snowfall',index)),sunValues=indices.map(index=>mountainIntervalValue(weather,'sunshine_duration',index)),completePrecipitation=precipValues.length>0&&precipValues.every(Number.isFinite),completeSnowfall=snowValues.length>0&&snowValues.every(Number.isFinite),completeSunshine=sunValues.length>0&&sunValues.every(Number.isFinite),gustIndex=indices.reduce((best,index)=>mountainSeriesValue(weather,'wind_gusts_10m',index)>mountainSeriesValue(weather,'wind_gusts_10m',best)?index:best,indices[0]),snowLines=indices.map(index=>preferredSnowfallLimit({snowfallHeight:mountainSeriesValue(weather,'snowfall_height',index),temperature850:mountainSeriesValue(weather,'temperature_850hPa',index),geopotentialHeight850:mountainSeriesValue(weather,'geopotential_height_850hPa',index),freezingLevelHeight:mountainSeriesValue(weather,'freezing_level_height',index)})).filter(Number.isFinite),freezingLevels=pointValues('freezing_level_height');summaries.push({role:level.role,elevation:level.elevation,date,temperatureMinC:temps.length?Math.min(...temps):NaN,temperatureMaxC:temps.length?Math.max(...temps):NaN,apparentMinC:apparent.length?Math.min(...apparent):NaN,apparentMaxC:apparent.length?Math.max(...apparent):NaN,windMaxKt:winds.length?Math.max(...winds):NaN,gustMaxKt:gusts.length?Math.max(...gusts):NaN,windDirectionDeg:mountainSeriesValue(weather,'wind_direction_10m',gustIndex),precipitationMm:completePrecipitation?precipValues.reduce((sum,value)=>sum+Math.max(0,value),0):NaN,precipitationProbabilityMax:probabilities.length?Math.max(...probabilities):NaN,snowfallCm:completeSnowfall?snowValues.reduce((sum,value)=>sum+Math.max(0,value),0):NaN,sunshineHours:completeSunshine?sunValues.reduce((sum,value)=>sum+Math.max(0,value),0)/3600:NaN,freezingLevelMedianM:mountainMedian(freezingLevels),snowfallLimitMedianM:mountainMedian(snowLines),completePrecipitation,completeSnowfall,completeSunshine})}return summaries}
function mountainLocalDateAt(weather:MountainPointWeather,epoch:number){try{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:weather.timezone||'UTC',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(epoch)),get=(type:string)=>parts.find(part=>part.type===type)?.value;const value=`${get('year')}-${get('month')}-${get('day')}`;return /^\d{4}-\d{2}-\d{2}$/.test(value)?value:new Date(epoch).toISOString().slice(0,10)}catch{return new Date(epoch).toISOString().slice(0,10)}}
export function mountainSevenDaySummaries(level:MountainLevelForecast,now=Date.now()){const start=mountainLocalDateAt(level.weather,now);return mountainDailySummaries(level).filter(day=>day.date>=start).slice(0,7)}
function autoWinter(latitude:number,levels:MountainLevelForecast[]){const forecastTime=String(levels[0]?.weather?.hourly?.time?.find(value=>typeof value==='string')??''),forecastMonth=Number(forecastTime.match(/^\d{4}-(\d{2})/)?.[1]),month=Number.isFinite(forecastMonth)&&forecastMonth>=1&&forecastMonth<=12?forecastMonth:new Date().getMonth()+1;return latitude>=0?(month>=11||month<=4):(month>=5&&month<=10)}



type SnowLineMeanPayload={utc_offset_seconds?:number;hourly?:Record<string,(string|number|null)[]>;error?:boolean;reason?:string};
/** Open-Meteo timeformat=unixtime is an absolute UTC second, never fixed-offset ISO local time. */
export function snowLineUnixEpoch(value:unknown){return typeof value==='number'&&Number.isSafeInteger(value)&&value>=946684800&&value<4102444800?value*1000:Number.NaN;}
/** Unknown or unordered provider valid-times reject the model, not calendar-shift it. */
export function snowLineUnixAxis(values:unknown){if(!Array.isArray(values)||!values.length)return [];const axis=values.map(snowLineUnixEpoch);return axis.every((epoch,i)=>Number.isFinite(epoch)&&(i===0||epoch>axis[i-1]))?axis:[]}
/** Fractional forecast_days are invalid for Open-Meteo. Use integer current-hour horizon for sub-2-day Alpine models. */
export function snowLineEnsembleHorizon(maxDays:unknown):{forecast_hours:string}|{forecast_days:string}{
 if(typeof maxDays!=='number'||!Number.isFinite(maxDays)||maxDays<=0)throw new Error('Ungültiger Ensemble-Prognosehorizont');
 const bounded=Math.min(14,maxDays);
 return bounded<2?{forecast_hours:String(Math.ceil(bounded*24))}:{forecast_days:String(Math.ceil(bounded))};
}
function snowLineNumber(value:unknown){return typeof value==='number'&&Number.isFinite(value)?value:NaN}
/** A missing spread component cannot be interpreted as physical certainty (sigma=0). */
export function snowLinePhysicalSpread(t850:unknown,z850:unknown,snowSpread:unknown,freezeSpread:unknown,gradient:number){const temperature=snowLineNumber(t850),height=snowLineNumber(z850);if(Number.isFinite(temperature)&&temperature>=0&&Number.isFinite(height)&&height>=0&&Number.isFinite(gradient)&&gradient>0)return Math.sqrt((temperature/gradient)**2+height**2);for(const candidate of [snowSpread,freezeSpread]){const value=snowLineNumber(candidate);if(Number.isFinite(value)&&value>=0)return value;}return Number.NaN;}
/** A 200-OK NoData response must not suppress narrower, potentially valid variable tiers. */
export function snowLineHasUsableMean(hourly:unknown){
 if(!hourly||typeof hourly!=='object')return false;
 const row=hourly as Record<string,unknown>,times=row.time;
 if(!Array.isArray(times)||!times.length)return false;
 const at=(key:string,index:number)=>Array.isArray(row[key])?snowLineNumber((row[key] as unknown[])[index]):Number.NaN;
 for(let i=0;i<times.length;i++){
  const snow=at('snowfall_height',i),freezing=at('freezing_level_height',i),t850=at('temperature_850hPa',i),z850=at('geopotential_height_850hPa',i);
  if((Number.isFinite(snow)&&snow>=0&&snow<=8000)||Number.isFinite(freezing)||(Number.isFinite(t850)&&Number.isFinite(z850)&&z850>-500&&z850<7000))return true;
 }
 return false;
}
async function fetchSnowLineMeanModel(loc:Location,definition:(typeof SNOWLINE_ENSEMBLE_MODELS)[number],signal?:AbortSignal):Promise<MountainSnowLineModel>{
 const variableTiers=[
  ['temperature_850hPa','temperature_850hPa_spread','geopotential_height_850hPa','geopotential_height_850hPa_spread','snowfall_height','snowfall_height_spread','freezing_level_height','freezing_level_height_spread'],
  ['temperature_850hPa','geopotential_height_850hPa','snowfall_height','freezing_level_height'],
  ['snowfall_height','freezing_level_height']
 ] as const;
 let payload:SnowLineMeanPayload|undefined,lastError='';
 for(const variables of variableTiers){
  const params=new URLSearchParams({latitude:String(loc.latitude),longitude:String(loc.longitude),elevation:'nan',timezone:'auto',timeformat:'unixtime',cell_selection:'nearest',models:definition.id,hourly:variables.join(',')});
   for(const [key,value] of Object.entries(snowLineEnsembleHorizon(definition.maxDays)))params.set(key,value);
  try{
   const response=await guardedOpenMeteoFetch(`${ENSEMBLE_ENDPOINT}?${params}`,{signal,cache:'no-store'},{priority:'normal'});
   if(!response.ok){lastError=`HTTP ${response.status}`;continue}
   const candidate=await response.json() as SnowLineMeanPayload;
   if(candidate.error||!candidate.hourly){lastError=candidate.reason||'ohne Ensemble-Mittel';continue}
   if(!snowLineHasUsableMean(candidate.hourly)){lastError='Keine gültigen Schneefallgrenzenfelder';continue}
   payload=candidate;break;
  }catch(error){if(signal?.aborted)throw error;lastError=error instanceof Error?error.message:String(error)}
 }
 if(!payload?.hourly)throw new Error(`${definition.label} ${lastError||'ohne Ensemble-Mittel'}`);
 const hourly=payload.hourly,times=Array.isArray(hourly.time)?hourly.time:[],epochs=snowLineUnixAxis(times),t850=Array.isArray(hourly.temperature_850hPa)?hourly.temperature_850hPa:[],t850Spread=Array.isArray(hourly.temperature_850hPa_spread)?hourly.temperature_850hPa_spread:[],z850=Array.isArray(hourly.geopotential_height_850hPa)?hourly.geopotential_height_850hPa:[],z850Spread=Array.isArray(hourly.geopotential_height_850hPa_spread)?hourly.geopotential_height_850hPa_spread:[],snow=Array.isArray(hourly.snowfall_height)?hourly.snowfall_height:[],snowSpread=Array.isArray(hourly.snowfall_height_spread)?hourly.snowfall_height_spread:[],freezing=Array.isArray(hourly.freezing_level_height)?hourly.freezing_level_height:[],freezingSpread=Array.isArray(hourly.freezing_level_height_spread)?hourly.freezing_level_height_spread:[],points:MountainSnowLineModelPoint[]=[],gradient=DWD_SNOWFALL_LIMIT_GRADIENT_K_PER_100M/100;
 if(!epochs.length)throw new Error(`${definition.label}: ungueltige provider UTC-Zeitachse`);
 for(const [field,values] of Object.entries(hourly))if(field!=='time'&&(!Array.isArray(values)||values.length!==times.length))throw new Error(`${definition.label}: inkonsistente Feld-/Zeitachse ${field}`);
 for(let index=0;index<times.length;index++){
  const epoch=epochs[index],temperature850=snowLineNumber(t850[index]),height850=snowLineNumber(z850[index]),freeze=snowLineNumber(freezing[index]);
  const native=snowLineNumber(snow[index]),nativeUsable=Number.isFinite(native)&&native>=0&&native<=8000,thermalUsable=Number.isFinite(temperature850)&&Number.isFinite(height850)&&height850>-500&&height850<7000;
  const mean=preferredSnowfallLimit({snowfallHeight:native,temperature850,geopotentialHeight850:height850,freezingLevelHeight:freeze});
  if(!Number.isFinite(mean)||!Number.isFinite(epoch))continue;
  // Keep the uncertainty paired with the selected mean. A different field's
  // spread is not evidence for the snowline interval, even when it is finite.
  const spread=nativeUsable?snowLinePhysicalSpread(null,null,snowSpread[index],null,gradient):thermalUsable?snowLinePhysicalSpread(t850Spread[index],z850Spread[index],null,null,gradient):snowLinePhysicalSpread(null,null,null,freezingSpread[index],gradient);
  const sigma=Number.isFinite(spread)?clamp(spread,0,1500):Number.NaN,delta=Number.isFinite(sigma)?1.28155*sigma:Number.NaN;
  points.push({epoch,time:new Date(epoch).toISOString(),mean,spread:sigma,low:Number.isFinite(delta)?Math.max(0,mean-delta):Number.NaN,high:Number.isFinite(delta)?Math.min(8000,mean+delta):Number.NaN});
 }
 if(!points.length)throw new Error(`${definition.label} ohne Schneefallgrenze`);return{id:definition.id,label:definition.label,provider:definition.provider,independenceGroup:definition.independenceGroup,members:definition.members,maxDays:definition.maxDays,points};
}
/** The pseudo-triple quantiles below are indicative model bands, NOT empirical member percentiles. UI labels must say Näherung. */
async function combineSnowLineModels(models:MountainSnowLineModel[]):Promise<MountainSnowLineEnsemble|undefined>{if(!models.length)return undefined;return(await import('./mountainSnowLineCombine')).combineSnowLineModels(models)}
async function mountainSnowLineEnsemble(loc:Location,signal?:AbortSignal){const applicable=SNOWLINE_ENSEMBLE_MODELS.filter(model=>!('bbox'in model)||!model.bbox||(loc.longitude>=model.bbox[0]&&loc.latitude>=model.bbox[1]&&loc.longitude<=model.bbox[2]&&loc.latitude<=model.bbox[3])),settled=await Promise.allSettled(applicable.map(model=>fetchSnowLineMeanModel(loc,model,signal))),models=settled.flatMap(result=>result.status==='fulfilled'?[result.value]:[]);return combineSnowLineModels(models)}

async function mountainObservations(point:{latitude:number;longitude:number;elevation:number},signal?:AbortSignal):Promise<MountainObservationSet>{
 try{
  const response=await fetchWorkerJson<{error?:string;schema?:string;snow?:unknown;nearbySnow?:unknown;weather?:unknown}>('geosphere-snow',{lat:point.latitude,lon:point.longitude,elevation:point.elevation,alpine:1},{purpose:'general',signal,timeoutMs:16000});
  return validatedMountainObservations(response,point);
 }catch{return {}}
}

const MOUNTAIN_SURFACE_VARIABLES=['temperature_2m','apparent_temperature','relative_humidity_2m','dew_point_2m','precipitation_probability','precipitation','rain','showers','snowfall','snowfall_height','snow_depth','weather_code','cloud_cover','cloud_cover_low','visibility','freezing_level_height','wet_bulb_temperature_2m','wind_speed_10m','wind_gusts_10m','wind_direction_10m','uv_index','sunshine_duration','is_day'] as const;
const MOUNTAIN_REGIONAL_PRIMARY_VARIABLES=['temperature_2m','apparent_temperature','relative_humidity_2m','dew_point_2m','precipitation','rain','showers','snowfall','snow_depth','weather_code','cloud_cover','cloud_cover_low','wet_bulb_temperature_2m','wind_speed_10m','wind_gusts_10m','wind_direction_10m','sunshine_duration','is_day'] as const;
const MOUNTAIN_REGIONAL_ESSENTIAL_VARIABLES=['temperature_2m','relative_humidity_2m','dew_point_2m','precipitation','snowfall','weather_code','cloud_cover','wind_speed_10m','wind_gusts_10m','wind_direction_10m','is_day'] as const;
async function fetchMountainRegionalForecast(points:MountainProfileLevel[],plan:MountainRegionalModelPlan,signal?:AbortSignal,country=''):Promise<MountainPointWeather[]>{
 if(plan.id===MOUNTAIN_FORECAST_PLAN.id)return fetchMountainForecastProduct(points,country,signal);
 const request=async(variables:readonly string[])=>{
  const params=new URLSearchParams({latitude:points.map(point=>point.latitude).join(','),longitude:points.map(point=>point.longitude).join(','),elevation:points.map(point=>point.elevation).join(','),cell_selection:'nearest',timezone:'auto',forecast_hours:String(plan.horizonHours),models:plan.id,wind_speed_unit:'kn',current:variables.filter(key=>key!=='sunshine_duration').join(','),hourly:variables.join(',')});
  const response=await guardedOpenMeteoFetch(`${FORECAST_ENDPOINT}?${params}`,{signal,cache:'no-store'},{priority:'normal'});
  if(!response.ok)return undefined;
  const raw=await response.json() as MountainPointWeather[]|MountainPointWeather,rows=Array.isArray(raw)?raw:[raw];
  return rows.length===points.length&&rows.every((row,index)=>Array.isArray(row.hourly?.time)&&typeof row.elevation==='number'&&Number.isFinite(row.elevation)&&Math.abs(row.elevation-points[index].elevation)<=1&&typeof row.latitude==='number'&&typeof row.longitude==='number'&&distanceMeters(row.latitude,row.longitude,points[index].latitude,points[index].longitude)<=2*plan.resolutionKm*1000)?rows:undefined;
 };
 const primary=await request(MOUNTAIN_REGIONAL_PRIMARY_VARIABLES);if(primary)return primary;
 const essential=await request(MOUNTAIN_REGIONAL_ESSENTIAL_VARIABLES);if(essential)return essential;
 throw new Error(`${plan.label} lieferte keine vollständige einheitliche Höhenprognose.`);
}
/** Admit complete, physically related field bundles at an identical verified source instant.
 * Regional enrichment is not an independent multi-model consensus. Missing/invalid bundles retain
 * the complete Best-Match bundle; do not combine phases, unit systems or time labels fieldwise. */
function mergeMountainRegionalForecast(base:MountainPointWeather,regional:MountainPointWeather){
 const baseTimes=base.hourly.time,regionalTimes=regional.hourly.time,hourly={...base.hourly};
 const coverage:MountainRegionalCoverage={hourlyEpochs:{},currentFields:[],windPairs:[]};
 if(!Array.isArray(baseTimes)||!Array.isArray(regionalTimes)||!baseTimes.length||!regionalTimes.length||
  base.timezone!==regional.timezone||base.utc_offset_seconds!==regional.utc_offset_seconds)return {weather:base,usedHours:0,fields:[] as string[],coverage};
 const epochs=(weather:MountainPointWeather,times:(number|string|null)[])=>{const values=times.map(time=>mountainTimeEpoch(weather,time));return values.every((epoch,index)=>Number.isFinite(epoch)&&(index===0||epoch>values[index-1]))?values:[]};
 const baseEpochs=epochs(base,baseTimes),regionalEpochs=epochs(regional,regionalTimes);
 if(!baseEpochs.length||!regionalEpochs.length)return {weather:base,usedHours:0,fields:[] as string[],coverage};
 const indexByEpoch=new Map(regionalEpochs.map((epoch,index)=>[epoch,index]));
 const units:Record<string,string>={temperature_2m:'°C',relative_humidity_2m:'%',dew_point_2m:'°C',wet_bulb_temperature_2m:'°C',wind_speed_10m:'kn',wind_gusts_10m:'kn',wind_direction_10m:'°',precipitation:'mm',rain:'mm',showers:'mm',snowfall:'cm',snow_depth:'m',weather_code:'wmo code',cloud_cover:'%',cloud_cover_low:'%',sunshine_duration:'s',is_day:''};
 const groups=[
  ['temperature_2m','dew_point_2m','relative_humidity_2m','wet_bulb_temperature_2m'],
  ['wind_speed_10m','wind_gusts_10m','wind_direction_10m'],
  ['precipitation','rain','showers','snowfall','weather_code','cloud_cover','cloud_cover_low','sunshine_duration'],
  ['snow_depth']
 ];
 const valid=(key:string,value:unknown)=>typeof value==='number'&&Number.isFinite(value)&&(
  key==='temperature_2m'||key==='dew_point_2m'||key==='wet_bulb_temperature_2m'||
  (key==='weather_code'&&Number.isInteger(value)&&[0,1,2,3,45,48,51,53,55,56,57,61,63,65,66,67,68,69,71,73,75,77,80,81,82,83,84,85,86,95,96,97,99].includes(value))||
  (key!=='weather_code'&&value>=0&&(!['relative_humidity_2m','cloud_cover','cloud_cover_low'].includes(key)||value<=100)&&(key!=='wind_direction_10m'||value<=360)&&(key!=='sunshine_duration'||value<=3600)&&(key!=='snow_depth'||value<=20)));
 const complete=(keys:string[],read:(key:string)=>unknown)=>{
  if(!keys.every(key=>valid(key,read(key))))return false;
  const n=(key:string)=>read(key) as number;
  if(keys[0]==='temperature_2m')return n('dew_point_2m')<=n('temperature_2m')&&n('wet_bulb_temperature_2m')<=n('temperature_2m')&&n('wet_bulb_temperature_2m')>=n('dew_point_2m');
  if(keys[0]==='wind_speed_10m')return n('wind_gusts_10m')>=n('wind_speed_10m');
  if(keys[0]==='precipitation'){
   const total=n('precipitation'),rain=n('rain'),showers=n('showers'),snow=n('snowfall');
   // Open-Meteo serializes mm amounts separately to 0.01 mm (SDK Unit.swift
   // significantDigits). Three independent half-step roundings allow 0.015 mm
   // excess at most. Snowfall is cm, not water-equivalent mm: do not add it.
   const liquidRoundingToleranceMm=.015+4*Number.EPSILON*Math.max(1,total,rain,showers);
   if(rain+showers-total>liquidRoundingToleranceMm)return false;
   return total===0?rain===0&&showers===0&&snow===0:rain>0||showers>0||snow>0;
  }
  return true;
 };
 const usable=(keys:string[])=>keys.every(key=>base.hourly_units?.[key]===units[key]&&regional.hourly_units?.[key]===units[key]&&Array.isArray(base.hourly[key])&&base.hourly[key].length===baseTimes.length&&Array.isArray(regional.hourly[key])&&regional.hourly[key].length===regionalTimes.length);
 const fields=new Set<string>(),hours=new Set<number>(),now=Date.now();
 for(const keys of groups){
  if(!usable(keys))continue;
  const selected=new Map<number,number>();
  for(let i=0;i<baseEpochs.length;i++){
   const j=indexByEpoch.get(baseEpochs[i]);if(j===undefined||baseEpochs[i]<now-3600000||!complete(keys,key=>regional.hourly[key][j]))continue;
   // Accumulations and gusts refer to the preceding hour; keep their entire bundles aligned.
   if((keys[0]==='precipitation'||keys[0]==='wind_speed_10m')&&(i===0||j===0||baseEpochs[i]-baseEpochs[i-1]!==3600000||regionalEpochs[j]-regionalEpochs[j-1]!==3600000))continue;
   selected.set(i,j);hours.add(i);
   // A gust comparison needs complete wind bundles and the same original full previous-hour interval.
   // Preserve the alternative even if the selected regional point estimate is lower.
   if(keys[0]==='wind_speed_10m'&&complete(keys,key=>base.hourly[key][i])){
    coverage.windPairs.push({epoch:baseEpochs[i],bestMatchGustKt:base.hourly.wind_gusts_10m[i] as number,regionalGustKt:regional.hourly.wind_gusts_10m[j] as number});
   }
  }
  if(!selected.size)continue;
  coverage.hourlyEpochs[keys[0]]=[...selected.keys()].map(index=>baseEpochs[index]);
  for(const key of keys){fields.add(key);hourly[key]=base.hourly[key].map((value,index)=>{const j=selected.get(index);return j===undefined?value:regional.hourly[key][j]})}
 }
 const current={...base.current},baseCurrentEpoch=mountainTimeEpoch(base,base.current?.time),regionalCurrentEpoch=mountainTimeEpoch(regional,regional.current?.time);
 if(Number.isFinite(baseCurrentEpoch)&&baseCurrentEpoch===regionalCurrentEpoch&&Math.abs(now-baseCurrentEpoch)<=3600000&&base.current.interval===regional.current.interval&&typeof base.current.interval==='number'&&base.current.interval>0){
  for(const keys of groups){
   // Current sunshine is not a provider instantaneous field; keep the original current precipitation bundle.
   if(keys[0]==='precipitation'||!keys.every(key=>fields.has(key)&&base.current_units?.[key]===units[key]&&regional.current_units?.[key]===units[key])||!complete(keys,key=>regional.current[key]))continue;
   for(const key of keys){current[key]=regional.current[key];coverage.currentFields.push(key)}
  }
 }
 return {weather:hours.size?{...base,current,hourly}:base,usedHours:hours.size,fields:[...fields],coverage};
}

/** Describe only the actual displayed height and timestamps. Alternative model gusts are
 * scenarios, not a calibrated range, probability, independent vote or official warning. */
export function mountainRegionalWindow(level:MountainLevelForecast,displayEpochs:number[]){
 const coverage=level.regionalContribution?.coverage,epochs=[...new Set(displayEpochs.filter(Number.isFinite))];
 if(!coverage||!epochs.length)return null;
 const visible=new Set(epochs),intervalEnds=new Set<number>(),axis=(level.weather.hourly.time??[]).map(time=>mountainTimeEpoch(level.weather,time));
 // The displayed amount belongs to [row, row+1h], but the provider stores it at the end.
 for(let index=1;index<axis.length;index++)if(visible.has(axis[index-1])&&axis[index]-axis[index-1]===3600000)intervalEnds.add(axis[index]);
 const counts=Object.fromEntries(Object.entries(coverage.hourlyEpochs).map(([field,times])=>[field,new Set(times.filter(epoch=>(field==='precipitation'?intervalEnds:visible).has(epoch))).size]));
 const pairs=coverage.windPairs.filter(pair=>visible.has(pair.epoch));
 return {hours:epochs.length,counts,currentFields:coverage.currentFields,wind:pairs.length?{
  hours:pairs.length,bestMatchMaxKt:Math.max(...pairs.map(pair=>pair.bestMatchGustKt)),
  regionalMaxKt:Math.max(...pairs.map(pair=>pair.regionalGustKt))
 }:null};
}

async function fetchMountainDiagnostics(points:MountainProfileLevel[],signal?:AbortSignal):Promise<MountainPointWeather[]>{
 const thunderVariables=['lifted_index','convective_inhibition','total_column_integrated_water_vapour'],variables=['cape',...thunderVariables,...MOUNTAIN_CLOUD_PROFILE_LEVELS.flatMap(level=>[`cloud_cover_${level}hPa`,`geopotential_height_${level}hPa`]),'temperature_850hPa'],params=new URLSearchParams({latitude:points.map(point=>point.latitude).join(','),longitude:points.map(point=>point.longitude).join(','),elevation:'nan',cell_selection:'nearest',timezone:'auto',forecast_hours:'168',models:'best_match',wind_speed_unit:'kn',hourly:variables.join(',')}),response=await guardedOpenMeteoFetch(`${FORECAST_ENDPOINT}?${params}`,{signal,cache:'no-store'},{priority:'background'});
 if(!response.ok)throw new Error(`Bergdiagnostik HTTP ${response.status}`);
 const raw=await response.json() as MountainPointWeather[]|MountainPointWeather,rows=Array.isArray(raw)?raw:[raw];
 if(rows.length!==points.length||rows.some(row=>!Array.isArray(row.hourly?.time)))throw new Error('Bergdiagnostik lieferte keine vollständigen Stundenachsen.');
 return rows;
}
function mergeMountainDiagnostics(base:MountainPointWeather,diagnostics:MountainPointWeather):MountainPointWeather{
 const baseTimes=(base.hourly.time??[]) as string[],diagnosticTimes=(diagnostics.hourly.time??[]) as string[];
 if(!baseTimes.length||!diagnosticTimes.length)throw new Error('Stundenachse für Bergdiagnostik fehlt.');
 const diagnosticIndex=new Map(diagnosticTimes.map((time,index)=>[time,index])),hourly={...base.hourly};
 // The diagnostic column has its own elevation and never replaces a height-specific value.
 for(const[key,values]of Object.entries(diagnostics.hourly)){if(key==='time'||key in base.hourly||!Array.isArray(values))continue;hourly[key]=baseTimes.map(time=>{const sourceIndex=diagnosticIndex.get(time);return sourceIndex===undefined?null:values[sourceIndex]??null})}
 return{...base,columnElevation:numeric(diagnostics.elevation),hourly};
}

/** Best Match core is never blocked by an optional regional route. A failed batch is
 * retried once as complete, independent height-point requests; partial/misaligned
 * returns are rejected instead of fabricating any missing parameters. */
async function fetchMountainCoreRows(points:MountainProfileLevel[],params:URLSearchParams,signal?:AbortSignal):Promise<{rows:MountainPointWeather[];splitRequest:boolean}>{
 const load=async(query:URLSearchParams,timeoutMs:number)=>{
  const controller=new AbortController(),forward=()=>controller.abort(signal?.reason),timer=globalThis.setTimeout(()=>controller.abort(new DOMException('Höhenprognose überschreitet das Zeitbudget.','TimeoutError')),timeoutMs);
  if(signal?.aborted)forward();else signal?.addEventListener('abort',forward,{once:true});
  try{
   const response=await guardedOpenMeteoFetch(`${FORECAST_ENDPOINT}?${query}`,{signal:controller.signal,cache:'no-store'},{priority:'foreground',maxRetries:0});
   if(response.status===429)throw new Error('Höhenwetterdienst ist zurzeit ausgelastet (HTTP 429).');
   if(!response.ok)throw new Error(`Höhenprognose HTTP ${response.status}`);
   const raw=await response.json() as MountainPointWeather[]|MountainPointWeather;
   return Array.isArray(raw)?raw:[raw];
  }finally{globalThis.clearTimeout(timer);signal?.removeEventListener('abort',forward)}
 };
 const valid=(rows:MountainPointWeather[],count:number)=>rows.length===count&&rows.every(row=>Array.isArray(row.hourly?.time)&&row.hourly.time.length>=12&&Array.isArray(row.hourly.temperature_2m)&&row.hourly.temperature_2m.length===row.hourly.time.length);
 try{
  const rows=await load(params,9000);if(valid(rows,points.length))return{rows,splitRequest:false};
 }catch(error){
  if(signal?.aborted)throw error;
  if(error instanceof Error&&/429|HTTP 4\d\d/.test(error.message))throw error;
 }
 if(signal?.aborted)throw signal.reason??new DOMException('Abgebrochen','AbortError');
 const individual=await Promise.allSettled(points.map(point=>{
  const query=new URLSearchParams(params);
  query.set('latitude',String(point.latitude));query.set('longitude',String(point.longitude));query.set('elevation',String(point.elevation));
  return load(query,8000);
 }));
 if(signal?.aborted)throw signal.reason??new DOMException('Abgebrochen','AbortError');
 const rows=individual.flatMap(entry=>entry.status==='fulfilled'&&valid(entry.value,1)?entry.value:[]);
 if(!valid(rows,points.length)||!rows.every(row=>row.timezone===rows[0].timezone&&JSON.stringify(row.hourly.time)===JSON.stringify(rows[0].hourly.time)))
  throw new Error('Höhenprognose derzeit nicht verfügbar. Best Match hat den Abruf abgebrochen oder unvollständige Höhen-/Zeitachsen geliefert. Bitte erneut versuchen.');
 return{rows,splitRequest:true};
}

export async function mountainSportsForecast(loc:Location,config:MountainConfig,signal?:AbortSignal,onUpdate?:(update:MountainForecastUpdate)=>void):Promise<MountainSportsForecast>{
 // Cache the original forecast by meteorological identity, not by a purely presentational season.
 // A season toggle must not discard valid, height-specific original data or initiate a duplicate core GET.
 const points=configuredPoints(loc,config),regionalPlan=mountainRegionalModel(loc,points)??mountainSharedPlan(points),cacheKey=JSON.stringify([loc.latitude,loc.longitude,mountainCountryCode(loc),points.map(({role,name,latitude,longitude,elevation})=>[role,name,latitude,longitude,elevation])]),now=Date.now();
 const stationSet=(level:MountainLevelForecast):MountainObservationSet=>({snow:level.snowMeasurement,nearbySnow:level.nearbySnowMeasurement,weather:level.weatherMeasurement});
 const freshLevels=(forecast:MountainSportsForecast,at=Date.now())=>{
  let levels=forecast.levels;
  for(let index=0;index<forecast.levels.length;index++){
   const level=forecast.levels[index],original=stationSet(level),fresh=currentMountainObservations(original,at);
   if(original.snow===fresh.snow&&original.nearbySnow===fresh.nearbySnow&&original.weather===fresh.weather)continue;
   if(levels===forecast.levels)levels=forecast.levels.slice();
   levels[index]={...level,snowMeasurement:fresh.snow,nearbySnowMeasurement:fresh.nearbySnow,weatherMeasurement:fresh.weather,measuredSnowDepthCm:fresh.snow?.valueCm??NaN};
  }
  return levels;
 };
 const forSeason=(forecast:MountainSportsForecast):MountainSportsForecast=>({...forecast,levels:freshLevels(forecast),season:config.season==='auto'?(autoWinter(loc.latitude,forecast.levels)?'winter':'summer'):config.season});
 for(const[key,value]of mountainForecastCache)if(now-value.cachedAt>=MOUNTAIN_FORECAST_CACHE_TTL_MS)mountainForecastCache.delete(key);
 let cached=mountainForecastCache.get(cacheKey);
 if(cached){mountainForecastCache.delete(cacheKey);mountainForecastCache.set(cacheKey,cached);onUpdate?.({type:'cache',hit:true,ageMs:now-cached.cachedAt})}
 else onUpdate?.({type:'cache',hit:false,ageMs:0});
 const enrich=(entry:CachedMountainForecast)=>{
   const diagnosticsStatus=entry.diagnosticsStatus,regionalStatus=entry.regionalStatus,measurementStatus=entry.snowMeasurementsResolved?(freshLevels(entry.forecast).some(level=>hasMountainObservations(stationSet(level)))?'ready':'unavailable'):'loading',ensembleStatus=entry.snowLineEnsembleResolved?(entry.forecast.snowLineEnsemble?'ready':'unavailable'):'loading';
  onUpdate?.({type:'enrichment',enrichment:'mountain-diagnostics',status:diagnosticsStatus});
  onUpdate?.({type:'enrichment',enrichment:'regional-forecast',status:regionalStatus});
  onUpdate?.({type:'enrichment',enrichment:'snow-measurements',status:measurementStatus});
  onUpdate?.({type:'enrichment',enrichment:'snow-line-ensemble',status:ensembleStatus});
   if(entry.diagnosticsStatus==='loading')void fetchMountainDiagnostics(points,signal).then(diagnosticRows=>{
   if(signal?.aborted)return;
   const current=mountainForecastCache.get(cacheKey);if(current&&current!==entry)return;
   const target=current??entry;
   target.forecast={...target.forecast,levels:target.forecast.levels.map((level,index)=>({...level,weather:mergeMountainDiagnostics(level.weather,diagnosticRows[index])}))};
    target.diagnosticsStatus='ready';
   onUpdate?.({type:'enrichment',enrichment:'mountain-diagnostics',status:'ready',forecast:forSeason(target.forecast)});
   }).catch(()=>{if(!signal?.aborted){const current=mountainForecastCache.get(cacheKey);if(current&&current!==entry)return;const target=current??entry;target.diagnosticsStatus='unavailable';onUpdate?.({type:'enrichment',enrichment:'mountain-diagnostics',status:'unavailable'})}});
  if(!entry.snowMeasurementsResolved)void Promise.all(entry.forecast.levels.map(level=>mountainObservations(level,signal))).then(measurements=>{
   if(signal?.aborted)return;
   const current=mountainForecastCache.get(cacheKey);if(current&&current!==entry)return;
   const target=current??entry;
   target.forecast={...target.forecast,levels:target.forecast.levels.map((level,index)=>{const measurement=measurements[index],snowMeasurement=measurement.snow;return{...level,measuredSnowDepthCm:snowMeasurement?.valueCm??NaN,snowMeasurement,nearbySnowMeasurement:measurement.nearbySnow,weatherMeasurement:measurement.weather}})};
   target.snowMeasurementsResolved=true;
   onUpdate?.({type:'enrichment',enrichment:'snow-measurements',status:measurements.some(m=>hasMountainObservations(currentMountainObservations(m)))?'ready':'unavailable',forecast:forSeason(target.forecast)});
  }).catch(()=>{if(!signal?.aborted)onUpdate?.({type:'enrichment',enrichment:'snow-measurements',status:'unavailable'})});
  if(!entry.snowLineEnsembleResolved)void mountainSnowLineEnsemble(loc,signal).then(snowLineEnsemble=>{
   if(signal?.aborted)return;
   const current=mountainForecastCache.get(cacheKey);if(current&&current!==entry)return;
   const target=current??entry;
   target.forecast={...target.forecast,snowLineEnsemble};
   target.snowLineEnsembleResolved=true;
   onUpdate?.({type:'enrichment',enrichment:'snow-line-ensemble',status:snowLineEnsemble?'ready':'unavailable',forecast:forSeason(target.forecast)});
  }).catch(()=>{if(!signal?.aborted)onUpdate?.({type:'enrichment',enrichment:'snow-line-ensemble',status:'unavailable'})});
  if(regionalPlan&&entry.regionalStatus==='loading')void fetchMountainRegionalForecast(points,regionalPlan,signal,mountainCountryCode(loc)).then(regionalRows=>{
   if(signal?.aborted)return;
   const current=mountainForecastCache.get(cacheKey);if(current&&current!==entry)return;
   const target=current??entry;
   const merged=target.forecast.levels.map(level=>level.weather).map((row,index)=>mergeMountainRegionalForecast(row,regionalRows[index]));
   if(!merged.some(result=>result.usedHours>0)){target.regionalStatus='unavailable';onUpdate?.({type:'enrichment',enrichment:'regional-forecast',status:'unavailable'});return}
   const snowReference=target.forecast.levels[0]?.snowfallWindows?.referenceEpoch??Date.now();
   const updatedLevels=target.forecast.levels.map((level,index)=>{
    const weather=mountainWeatherWithUtci(merged[index].weather),snowfall=snowfallSums(weather,snowReference),depth=modelMountainSnowDepthCm(weather,snowReference);
    return{...level,weather,modelSnowDepthCm:depth,pastSnow24Cm:snowfall.past24,newSnow24Cm:snowfall.next24,newSnow48Cm:snowfall.next48,snowfallWindows:snowfall.windows,regionalContribution:merged[index].usedHours>0?{modelId:regionalPlan.id,label:regionalPlan.label,fields:merged[index].fields,hours:merged[index].usedHours,coverage:merged[index].coverage}:undefined};
   });
   const qualifiedLevels=merged.filter(result=>result.usedHours>0).length,usage=`Regionale Ergänzung an ${qualifiedLevels}/${merged.length} Höhenpunkten; nur vollständige Feldbündel, übrige Werte Best Match`;
   target.regionalStatus='ready';
   target.forecast={...target.forecast,levels:updatedLevels,coreSources:target.forecast.coreSources.map(source=>source.id===regionalPlan.id?{...source,used:true,usage}:source),source:`${regionalPlan.label} · ${usage} · DWD-Schneefallgrenzenverfahren aus 850 hPa · höhenbezogene Koordinaten und Höhen · Amtliche Stationsmessungen bei strenger Nähe-/Höhen-/Aktualitätsprüfung`};
   onUpdate?.({type:'enrichment',enrichment:'regional-forecast',status:'ready',forecast:forSeason(target.forecast)});
  }).catch(()=>{if(!signal?.aborted){const target=mountainForecastCache.get(cacheKey)??entry;if(target!==entry)return;target.regionalStatus='unavailable';onUpdate?.({type:'enrichment',enrichment:'regional-forecast',status:'unavailable'})}});

 };
 if(cached){enrich(cached);return forSeason(cached.forecast)}
 const latitudes=points.map(point=>point.latitude).join(','),longitudes=points.map(point=>point.longitude).join(','),elevations=points.map(point=>point.elevation).join(','),params=new URLSearchParams({latitude:latitudes,longitude:longitudes,elevation:elevations,cell_selection:'nearest',timezone:'auto',forecast_hours:'168',past_hours:'72',models:'best_match',wind_speed_unit:'kn',current:MOUNTAIN_SURFACE_VARIABLES.filter(key=>key!=='precipitation_probability'&&key!=='sunshine_duration'&&key!=='snowfall_height').join(','),hourly:MOUNTAIN_SURFACE_VARIABLES.join(',')}),{rows:baseRows,splitRequest}=await fetchMountainCoreRows(points,params,signal);
 // Optional regional enrichment is launched only AFTER the complete primary response.
 const snowReference=Date.now(),utciRows=baseRows.map(mountainWeatherWithUtci),levels=points.map((point,index)=>{const weather=utciRows[index],snowfall=snowfallSums(weather,snowReference),depth=modelMountainSnowDepthCm(weather,snowReference);return{...point,weather,modelSnowDepthCm:depth,measuredSnowDepthCm:NaN,pastSnow24Cm:snowfall.past24,newSnow24Cm:snowfall.next24,newSnow48Cm:snowfall.next48,snowfallWindows:snowfall.windows} satisfies MountainLevelForecast}),season=config.season==='auto'?(autoWinter(loc.latitude,levels)?'winter':'summer'):config.season,coreSources:MountainForecastCoreSource[]=[{id:'best_match',label:'Open-Meteo Best Match',provider:'Open-Meteo',used:true,usage:splitRequest?'7-Tage-Hauptprognose · einzeln verifizierte Höhenpunkte nach Netzwerkabbruch':'7-Tage-Hauptprognose' },...(regionalPlan?[{id:regionalPlan.id,label:regionalPlan.label,provider:regionalPlan.provider,resolutionKm:regionalPlan.resolutionKm,updateHours:regionalPlan.updateHours,horizonHours:regionalPlan.horizonHours,used:false,usage:'noch nicht ergänzt · Best Match bleibt vollständig erhalten'}]:[])],source=['Open-Meteo Best Match', 'DWD-Schneefallgrenzenverfahren aus 850 hPa','höhenbezogene Koordinaten und Höhen','Amtliche Stationsmessungen bei strenger Nähe-/Höhen-/Aktualitätsprüfung'].filter(Boolean).join(' · '),forecast:MountainSportsForecast={levels,season,source,coreSources,horizontalSpanKm:mountainProfileHorizontalSpanKm(points)};
  cached={forecast,cachedAt:now,diagnosticsStatus:'loading',regionalStatus:regionalPlan?'loading':'unavailable',snowMeasurementsResolved:false,snowLineEnsembleResolved:false};mountainForecastCache.set(cacheKey,cached);
 while(mountainForecastCache.size>MOUNTAIN_FORECAST_CACHE_LIMIT)mountainForecastCache.delete(mountainForecastCache.keys().next().value!);
 enrich(cached);
 return forSeason(forecast);
}

export function mountainLevelLabel(role:MountainLevelRole){return role==='valley'?'Tal':role==='middle'?'Mitte':'Berg'}
export function mountainSeasonLabel(value:MountainSeason|Exclude<MountainSeason,'auto'>){return value==='summer'?'Sommer':value==='winter'?'Winter':'Automatisch'}
export function mountainProfileSourceLabel(config:MountainConfig){if(config.profileSource==='manual')return'Manuell angepasst';if(config.profileSource==='osm-dem')return`Automatisch · ${config.profileConfidence==='high'?'hohe':config.profileConfidence==='medium'?'mittlere':'geringe'} Sicherheit`;return'Abgeleitete Ausgangswerte'}
export function mountainCurrentValue(level:MountainLevelForecast,key:string){return currentValue(level.weather,key)}
