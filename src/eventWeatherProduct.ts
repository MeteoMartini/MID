import {fetchTravelClimatology,travelClimateForDate,addDays,daysBetween,type TravelClimateDay} from './travelPlanner';
import {loadTravelForecastFusion} from './travelForecastFusion';
import {ec46DailyApplicability} from './travelForecastPeriodEvidence';
import type {Location} from './weather';
export {parsePartnerRequest,partnerCapabilities} from './partnerData/partnerContract';

const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const nullable=(v:unknown)=>finite(v)?v:null;
export function eventProductWeek(date:string){const weekday=new Date(date+'T12:00:00Z').getUTCDay(),weekStart=addDays(date,-((weekday+6)%7)),weekEnd=addDays(weekStart,6);return{weekStart,weekEnd,eligibleOn:addDays(weekEnd,-45)}}
function projection(day:TravelClimateDay|undefined,source:string){
 const r=day?.referenceCoverage;
 return{available:finite(day?.minMean)&&finite(day?.maxMean),min:nullable(day?.minMean),max:nullable(day?.maxMean),minP25:nullable(day?.minP25),minP75:nullable(day?.minP75),maxP25:nullable(day?.maxP25),maxP75:nullable(day?.maxP75),precip:nullable(day?.precipitationMean),wet:nullable(day?.wetProbability),wetLabel:'Historisches Niederschlagsrisiko (≥ 1 mm)',gust:nullable(day?.gustMaxMean),snowProbability:nullable(day?.snowProbability),years:r?Math.min(r.valid.min??0,r.valid.max??0):0,expectedYears:r?.expectedYears??null,referenceCoverage:r??null,source:'MID · '+source,reference:'1991–2020'};
}

/** Shared canonical climate and weekly scenario. Medium/hourly remain their existing MID products. */
export async function eventWeatherProduct(location:Location,date:string,signal:AbortSignal,evidence:{weekly?:any;failed?:boolean}={},sourceDigest=''){
 const generatedAt=new Date().toISOString(),requestedOn=generatedAt.slice(0,10),lead=daysBetween(requestedOn,date),week=eventProductWeek(date);
 const dataset=await fetchTravelClimatology(location,false,signal),reference=travelClimateForDate(dataset,date),climate={...projection(reference,dataset.source),generatedAt:new Date(dataset.createdAt).toISOString(),grid:{latitude:dataset.latitude,longitude:dataset.longitude},timeBasis:dataset.dailyTimeBasis??null};
 const outside=lead<14||lead>45,coverageEnd=addDays(requestedOn,45);
 const provenance={delivery:'MID',viaMidService:true,upstream:'Open-Meteo',climateEngine:'travelPlanner',fusionEngine:'travelForecastFusion',sourceDigest,timeBasis:'UTC',parameters:['weekly.temperature_2m_anomaly'],precipitation:'climatology',gust:'climatology'};
 const common={available:false,outside,...week,coverageEnd,requestedOn,provenance};
 if(outside)return{schema:'mid.event-weather.v1',date,generatedAt,provenance,units:{temperature:'°C',precipitation:'mm',wind:'kn'},climate,subseasonal:common};
 // The complete-week rule is the same admission used by applyEc46Week.
 if(week.weekStart<requestedOn||week.weekEnd>coverageEnd)return{schema:'mid.event-weather.v1',date,generatedAt,provenance,units:{temperature:'°C',precipitation:'mm',wind:'kn'},climate,subseasonal:{...common,reason:'target-week-incomplete'}};
 const fusion=await loadTravelForecastFusion(location,dataset,date,date,signal),point=travelClimateForDate(fusion.dataset,date),index=evidence.weekly?.weekly?.time?.indexOf(week.weekStart),anomaly=index>=0?evidence.weekly?.weekly?.temperature_2m_anomaly?.[index]:undefined,temperatureApplied=!!reference&&ec46DailyApplicability({tempMeanAnomaly:anomaly},reference).temperature,applied=temperatureApplied&&point?.forecastSource==='EC46-Wochenanomalie + ERA5-Tagesklima'&&finite(point.forecastShare);
 return{schema:'mid.event-weather.v1',date,generatedAt,provenance,units:{temperature:'°C',precipitation:'mm',wind:'kn'},climate,subseasonal:applied?{...common,...projection(point,'ECMWF EC46 über Open-Meteo · '+point.forecastSource!),available:true,share:point.forecastShare,anomaly,generatedAt,families:fusion.modelFamilyCount,modelSources:fusion.modelSources,sourceStatuses:fusion.sourceStatuses}:{...common,reason:evidence.failed?'source-unavailable':climate.available?'missing-week-signal':'missing-reference'},sourceStatuses:fusion.sourceStatuses};
}
