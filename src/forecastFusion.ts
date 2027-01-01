import {radarIntervalEvidence} from './radarCoverage';
import {fullCalendarDayHourlyPrecipitationCoverage} from './fullCalendarForecastDay';
import {fetchWorkerJson} from './workerClient';
import {reconcileForecastPrecipitation} from './precipitation';
import {componentWaterEquivalent,SNOWFALL_CM_PER_MM} from './precipitationUnits';
import {precipitationPresentationHours} from './precipitationIntervals';
import {readStoredJsonCache,writeBoundedStorage} from './cachePolicy';
import type {Day,Hour,MappedMinute15,Minute15,RadarNowcast,RadarNowcastFrame,RadarNowcastInterval,ThunderstormNowcast} from './weather';
import {sunshineAfterSkyCorrection,boundedSunshineSeconds,canonicalSunshineDaySeconds,coherentSunshineDurationSeconds,daylightSecondsFromLocalTimes} from './sunshineDuration';
import {classifyVisibilityPhenomenon,finiteVisibilityScalar,forecastVisibility} from './visibilityPhenomena';
import {utciFromOutdoorState} from './utci';
import {forecastTemperatureMoisture} from './forecastThermalConsistency';
import {dwdHumidityFromDewPoint,dwdDewPointFromHumidity} from './currentMoistureConsistency';

export type ForecastFusionTier=1|2|3|4;

/** Visibility and fog symbol follow the final humidity and precipitation of the hour. */
function withForecastVisibility(hours:Hour[]):Hour[]{
 let changed=false;
 const result=hours.map(hour=>{
  if(hour.providerVisibility===undefined||Math.round(hour.code)===11||Math.round(hour.code)===12)return hour;
  const visibility=forecastVisibility({...hour,precipitation:hour.precipitationAvailable===false?undefined:hour.precipitation,provider:hour.providerVisibility});
  let code=hour.code;
  if(hour.precipitation<.01&&!(hour.probability>=30)&&!precipitationWeatherCode(code))code=classifyVisibilityPhenomenon({...hour,visibility,weatherCode:code}).displayCode??([5,10,45,48].includes(Math.round(code))?drySkyCode({...hour,code:3}):code);
  if(Object.is(visibility,hour.visibility)&&code===hour.code)return hour;
  changed=true;return{...hour,visibility,code};
 });
 return changed?result:hours;
}
function withCanonicalUtci(hour:Hour):Hour{
 const result=utciFromOutdoorState({temperatureC:hour.temperature,windKnots:hour.wind,humidityPercent:hour.humidity,cloudPercent:hour.cloud,uvIndex:hour.thermalUv??hour.uvIndex,isDay:Boolean(hour.isDay),elevationM:Number(hour.elevation)||0});
 if(result)return{...hour,apparent:result.utci,apparentKind:'utci'};
 // Ein früherer UTCI gehört nicht zum geänderten Zustand; Anbieterwerte behalten ihre Kennzeichnung.
 return hour.apparentKind==='utci'?{...hour,apparent:Number.NaN,apparentKind:undefined}:hour;
}


export type ForecastFusionConfidence='high'|'medium'|'low';
export type ForecastFusionSource={
 id:string;
 label:string;
 family:string;
 independenceGroup?:string;
 consensusRole?:'independent'|'postprocessing'|'diagnostic';
 tier:ForecastFusionTier;
 provider:string;
 successful:boolean;
 reason?:string;
 rapidUpdate?:boolean;
 updateHours?:number;
 resolutionKm?:number;
 maxHours?:number;
 runFreshness?:number;
 initialisationTime?:string;
 availabilityTime?:string;
 usedInCanonical?:boolean;
 usedDays?:number;
 usedHours?:number;
 usageDetail?:string;
};
export type ForecastFusionHour={
 time:string;
 epoch:number;
 temperature:number;
 dewPoint?:number;
 humidity?:number;
 pressure?:number;
 wind:number;
 gust:number;
 direction?:number;
 precipitation?:number;
 precipitationProbability?:number;
 /** Only for values taken from a substitute point; otherwise the point quality applies. */
 fieldQuality?:Partial<Record<'temperature'|'dewPoint'|'humidity'|'pressure'|'wind'|'gust'|'direction'|'precipitation'|'precipitationProbability',number>>;
};
export type ForecastWeatherBundleHour={
 time:string;
 epoch:number;
 precipitation:number;
 rain:number;
 showers:number;
 snowfall:number;
 probability:number;
 code:number;
 cloud:number;
 lowCloud?:number;
 midCloud?:number;
 highCloud?:number;
 visibility?:number;
 rucCeilingM?:number;
 rucFreezingLevelM?:number;
 rucSnowlineM?:number;
 rucSurfaceTemperatureC?:number;
 rucSnowDepthM?:number;
 humidity?:number;
 cape?:number;
 liftedIndex?:number;
 convectiveInhibition?:number;
 sunshineDuration?:number|null;
 isDay?:boolean;
 sourceId:string;
 sourceLabel:string;
 sourceFamily:string;
 sourceRole?:'best-match'|'repair'|'rapid-update';
 repairReason?:string;
 originalSourceId?:string;
 originalSourceLabel?:string;
 rucApplied?:boolean;
 rucWeight?:number;
 rucPrecipitationWeight?:number;
 rucPrecipitationSupport?:number;
 rucPrecipitationOvershootRatio?:number;
 rucEpsUpperTailPenalty?:number;
 localPrecipitationReferenceMm?:number;
 basePrecipitationMm?:number;
 rucRawPrecipitationMm?:number;
 mosmixPrecipitationMm?:number;
 mosmixPrecipitationWeight?:number;
 rucEpsProbability?:number;
 rucEpsSignificantProbability?:number;
 rucEpsQ75Mm?:number;
};
export type ForecastFusionMosmix={
 available:boolean;
 applied:boolean;
 quality:number;
 initialisationTime?:string;
 availabilityTime?:string;
 updateHours?:number;
 runFreshness?:number;
 runMetaSource?:string;
 shortInitialisationTime?:string;
 shortAvailabilityTime?:string;
 shortRunMetaSource?:string;
 longInitialisationTime?:string;
 longAvailabilityTime?:string;
 longUpdateHours?:number;
 longRunMetaSource?:string;
 coverageUntil?:string;
 stationId?:string;
 stationName?:string;
 distanceKm?:number;
 stationElevation?:number;
 elevationDifferenceM?:number;
 fieldFallbacks?:{field:string;stationName:string;stationElevation?:number;distanceKm:number;quality:number;hours:number}[];
 coverageHours:number;
 coverageDays:number;
 precipitationConsensusAvailable?:boolean;
 precipitationConsensusApplied?:boolean;
 precipitationCoverageHours?:number;
 source:string;
};
export type ForecastFusionDay={
 date:string;
 max:number;
 min:number;
 precipitation:number;
 rain?:number;
 showers?:number;
 snowfall?:number;
 precipitationHours?:number;
 probability:number;
 wind:number;
 gust:number;
 sunshineDuration:number|null;
 code?:number;
 weatherSourceId?:string;
 weatherSourceLabel?:string;
 confidence:number;
 confidenceLabel:ForecastFusionConfidence;
 strength:number;
 families:number;
 applied:boolean;
 contributors:string[];
 mosmixApplied?:boolean;
};
export type ForecastFusionWeightFactors={tierFactor:number;horizonFactor:number;regionalFactor:number;regimeFactor:number;rapidFactor:number;latencyFactor:number;freshnessFactor:number};
export type ForecastFusionWeightContributor={id:string;label:string;independenceGroup:string;normalizedWeight:number;windWeight?:number;gustWeight?:number;rawWeight:number;groupBudget:number;rapidUpdate:boolean;tier:ForecastFusionTier;resolutionKm?:number;factors:ForecastFusionWeightFactors};
export type ForecastFusionWeighting={date:string;horizonDays:number;regime:string;independentFamilies:number;changed?:('temperature'|'wind'|'gust')[];contributors:ForecastFusionWeightContributor[]};

export type ForecastLocalAnchorField='temperature'|'apparent'|'humidity'|'dewPoint'|'pressure'|'wind'|'gust'|'direction'|'cloud'|'lowCloud'|'visibility'|'precipitation'|'code';
export type ForecastLocalAnchor={
 active?:boolean;
 sourceLabel?:string;
 observed?:Partial<Record<ForecastLocalAnchorField,boolean>>;
 temperature?:number;
 temperatureObservedAt?:number;
 apparent?:number;
 humidity?:number;
 dewPoint?:number;
 pressure?:number;
 wind?:number;
 gust?:number;
 direction?:number;
 cloud?:number;
 lowCloud?:number;
 visibility?:number;
 precipitation?:number;
 precipitationMinutes?:number;
 rain?:number;
 showers?:number;
 snowfall?:number;
 cloudBaseHft?:number;
 ceilingHft?:number;
 code?:number;
 precipitationPhenomenonObserved?:boolean;
 isDay?:boolean;
};
export type ForecastFusionRapidMinute15={time:string;epoch:number;precipitation?:number;cape?:number;convectiveInhibition?:number;peakRateMmh?:number;dbzCmax?:number;rain?:number;snowfallWaterEquivalent?:number;graupelWaterEquivalent?:number;capeMu?:number;capeMuEpoch?:number;cinMu?:number;cinMuEpoch?:number;lpi?:number;lpiMax?:number;uhMax?:number;uhMaxLow?:number;uhMaxMed?:number;echoTopM?:number;hailGsp?:number;lapseRate?:number;srh?:number;windShearU?:number;windShearV?:number;updraftMax?:number;vorticityMax?:number;shortwaveNet?:number;shortwaveDirect?:number;shortwaveDiffuse?:number;temperature?:number;dewPoint?:number;humidity?:number;pressure?:number;wind?:number;gust?:number;direction?:number;cloud?:number;lowCloud?:number;midCloud?:number;highCloud?:number;visibility?:number;ceilingM?:number;freezingLevelM?:number;snowlineM?:number;surfaceTemperatureC?:number;source?:string;nativePrecipitationSeconds?:number;nativeStateSeconds?:number;nativeVisibilitySeconds?:number;nativeCeilingSeconds?:number};
export type ForecastFusionResult={
 schema:'mid.forecast-fusion.v1';
 version:number;
 generatedAt:string;
 active:boolean;
 summary:string;
 strategy:string;
 sources:ForecastFusionSource[];
 days:ForecastFusionDay[];
 modelDays?:ForecastFusionDay[];
 hours?:ForecastFusionHour[];
 weatherHours?:ForecastWeatherBundleHour[];
 rapidMinutes15?:ForecastFusionRapidMinute15[];
 mosmix?:ForecastFusionMosmix;
 /** More than a quarter of the models is missing for transient reasons (quota, timeout). */
 degraded?:boolean;
 diagnostics?:{bestMatchPreferred?:boolean;repairedHours?:number;rucAppliedHours?:number;rucEpsAppliedHours?:number;rucEpsMemberCount?:number;mosmixPrecipitationAppliedHours?:number;repairSources?:string[];multiModelSuffixes?:boolean;modelSuffixes?:Record<string,string[]>;forceRefreshed?:boolean;weightingByDate?:ForecastFusionWeighting[];independenceBudget?:string;localSkillStage?:string};
 error?:string;
 cached?:boolean;
};

const CACHE_PREFIX='mid:forecast-fusion:v11:';
const FRESH_MS=35*60*1000;
const STALE_MS=8*60*60*1000;

function clamp(value:number,min:number,max:number){return Math.max(min,Math.min(max,value))}
function smoothLeadTransition(leadHours:number,startHours:number,endHours:number,startWeight:number,endWeight:number){const span=Math.max(.001,endHours-startHours),t=clamp((leadHours-startHours)/span,0,1),smooth=t*t*(3-2*t);return startWeight+(endWeight-startWeight)*smooth}
export function mosmixHourlyLeadStrength(leadHours:number){const lead=Math.max(0,Number(leadHours)||0);if(lead<=3)return .18;if(lead<12)return smoothLeadTransition(lead,3,12,.18,.38);if(lead<=42)return .38;if(lead<60)return smoothLeadTransition(lead,42,60,.38,.3);if(lead<=108)return .3;if(lead<132)return smoothLeadTransition(lead,108,132,.3,.16);return .16}
// Share of the hourly MOSMIX strength per parameter; used by the correction and by its disclosure.
const MOSMIX_SHARE={temperature:1,dewPoint:.7,pressure:.35,wind:.58,gust:.58} as const;
export type MosmixContributionField=keyof typeof MOSMIX_SHARE;
export type MosmixContribution={hours:number;min:number;max:number};
function mosmixFieldQuality(hour:ForecastFusionHour|undefined,field:keyof NonNullable<ForecastFusionHour['fieldQuality']>,pointQuality:number){return clamp(Number(hour?.fieldQuality?.[field]??pointQuality)||0,0,1)}
function mosmixFusionUsable(fusion?:ForecastFusionResult|null){return Boolean(fusion?.active&&fusion.mosmix?.available&&fusion.mosmix.applied&&fusion.hours?.length&&clamp(Number(fusion.mosmix.quality)||0,0,1)>=.42)}
/** Actually applied hourly blend shares before the value caps; absent fields are not part of the result. */
export function mosmixContributions(fusion:ForecastFusionResult|null|undefined,maxLeadHours:number,now=Date.now()){
 const result:Partial<Record<MosmixContributionField|'precipitation',MosmixContribution>>={},add=(field:MosmixContributionField|'precipitation',share:number)=>{const row=result[field];if(row){row.hours++;row.min=Math.min(row.min,share);row.max=Math.max(row.max,share)}else result[field]={hours:1,min:share,max:share}};
 const inside=(epoch:number)=>epoch>=now-1800000&&epoch<=now+maxLeadHours*3600000,quality=clamp(Number(fusion?.mosmix?.quality)||0,0,1);
 if(mosmixFusionUsable(fusion))for(const hour of fusion?.hours??[])if(inside(hour.epoch))for(const field of Object.keys(MOSMIX_SHARE) as MosmixContributionField[])if(mosmixValueAvailable(hour[field],field==='wind'||field==='gust'))add(field,mosmixHourlyLeadStrength((hour.epoch-now)/3600000)*MOSMIX_SHARE[field]*mosmixFieldQuality(hour,field,quality));
 for(const hour of fusion?.active?fusion.weatherHours??[]:[])if(inside(hour.epoch)&&Number(hour.mosmixPrecipitationWeight)>0)add('precipitation',Number(hour.mosmixPrecipitationWeight));
 return result;
}

type HourlyDayFusionAdjustment={temperatureScale:number;temperatureOffset:number;windScale:number;gustScale:number};
function dayFusionAdjustment(base:Day|undefined,fused:Pick<Day,'max'|'min'|'wind'|'gust'>|undefined):HourlyDayFusionAdjustment|undefined{if(!base||!fused||base===fused)return undefined;const baseCenter=(base.max+base.min)/2,fusedCenter=(fused.max+fused.min)/2,baseRange=Math.max(2,base.max-base.min),temperatureScale=fused.max===base.max&&fused.min===base.min?1:clamp((fused.max-fused.min)/baseRange,.78,1.24),temperatureOffset=fusedCenter-baseCenter*temperatureScale,windScale=base.wind>=2&&typeof fused.wind==='number'&&Number.isFinite(fused.wind)&&fused.wind>=0?clamp(fused.wind/base.wind,.72,1.38):1,gustScale=base.gust>=3&&typeof fused.gust==='number'&&Number.isFinite(fused.gust)&&fused.gust>=0?clamp(fused.gust/base.gust,.72,1.38):1;return{temperatureScale,temperatureOffset,windScale,gustScale}}
function blendDayFusionAdjustment(a:HourlyDayFusionAdjustment,b:HourlyDayFusionAdjustment,t:number):HourlyDayFusionAdjustment{const f=clamp(t,0,1),mix=(x:number,y:number)=>x+(y-x)*f;return{temperatureScale:mix(a.temperatureScale,b.temperatureScale),temperatureOffset:mix(a.temperatureOffset,b.temperatureOffset),windScale:mix(a.windScale,b.windScale),gustScale:mix(a.gustScale,b.gustScale)}}
function localHourFraction(time:string){const match=/T(\d{2})(?::(\d{2}))?/.exec(time);if(!match)return 12;return clamp(Number(match[1])+(Number(match[2])||0)/60,0,23.999)}
function temporalDayFusionAdjustment(time:string,date:string,orderedDates:string[],adjustments:Map<string,HourlyDayFusionAdjustment>):HourlyDayFusionAdjustment|undefined{const current=adjustments.get(date);if(!current)return undefined;const index=orderedDates.indexOf(date),hour=localHourFraction(time);if(index<0)return current;if(hour<12&&index>0){const previous=adjustments.get(orderedDates[index-1]);if(previous)return blendDayFusionAdjustment(previous,current,(hour+12)/24)}if(hour>=12&&index<orderedDates.length-1){const next=adjustments.get(orderedDates[index+1]);if(next)return blendDayFusionAdjustment(current,next,(hour-12)/24)}return current}

export type RapidThunderSample={
 time?:string;
 nativePrecipitationSeconds?:number;
 epoch?:number;
 precipitation?:number;
 cape?:number;
 convectiveInhibition?:number;
 peakRateMmh?:number;
 dbzCmax?:number;
 capeMu?:number;
 capeMuEpoch?:number;
 cinMu?:number;
 cinMuEpoch?:number;
 lpi?:number;
 lpiMax?:number;
 uhMax?:number;
 uhMaxLow?:number;
 uhMaxMed?:number;
 echoTopM?:number;
 updraftMax?:number;
 source?:string;
};

export type RapidThunderRiskLevel='possible'|'likely'|'high';
export type RapidThunderRisk={
 level:RapidThunderRiskLevel;
 /** Diagnostic signal strength (0–100), not a calibrated event probability. */
 signalScore:number;
 support:number;
 signals:string[];
 peakTime?:string;
 peakEpoch?:number;
 sample:RapidThunderSample;
 diagnostics:{
  capeMu:number;
  cin:number;
  dbzCmax?:number;
  peakRateMmh:number;
  lpi?:number;
  uhMax?:number;
  echoTopM?:number;
  updraftMax?:number;
  instabilitySupport:number;
  triggerSupport:number;
  electricalSupport:number;
  organizationSupport:number;
  muIngredientFresh:boolean;
  muIngredientAgeMinutes?:number;
 };
};

function rapidThunderFinite(value:unknown,fallback=Number.NaN){const number=Number(value);return Number.isFinite(number)?number:fallback}
function rapidThunderClamp(value:number,min:number,max:number){return Math.min(max,Math.max(min,value))}
function maximumFinite(...values:unknown[]){const numbers=values.map(value=>rapidThunderFinite(value)).filter(Number.isFinite);return numbers.length?Math.max(...numbers):Number.NaN}
function minimumFinite(...values:unknown[]){const numbers=values.map(value=>rapidThunderFinite(value)).filter(Number.isFinite);return numbers.length?Math.min(...numbers):Number.NaN}
function rapidTimedIngredient(value:unknown,valueEpoch:unknown,sampleEpoch:unknown,maxAgeMinutes=35){const numeric=rapidThunderFinite(value),valid=rapidThunderFinite(valueEpoch),target=rapidThunderFinite(sampleEpoch),ageMinutes=Number.isFinite(valid)&&Number.isFinite(target)?Math.abs(valid-target)/60000:Number.POSITIVE_INFINITY;return{value:Number.isFinite(numeric)&&ageMinutes<=maxAgeMinutes?numeric:Number.NaN,ageMinutes:Number.isFinite(ageMinutes)?ageMinutes:undefined,fresh:Number.isFinite(numeric)&&ageMinutes<=maxAgeMinutes}}

/**
 * Ingredient-based ICON-D2-RUC thunderstorm diagnostic.
 *
 * The diagnostic deliberately does not use a single hard threshold as a
 * thunderstorm authority. Instability + inhibition + a resolved trigger form
 * the physical core. Lightning potential and storm-organisation diagnostics
 * (LPI, UH, echo top, updraft) can strengthen that core, but cannot create a
 * thunderstorm signal on their own. This keeps the result useful even when
 * optional rapid fields are absent and prevents a lone noisy field from
 * dominating the canonical forecast.
 */
export function rapidThunderRisk(sample:RapidThunderSample):RapidThunderRisk|null{
 const cape=Math.max(0,rapidThunderFinite(sample.cape,0)),sampleEpoch=rapidThunderFinite(sample.epoch),muCape=rapidTimedIngredient(sample.capeMu,sample.capeMuEpoch,sampleEpoch),muCin=rapidTimedIngredient(sample.cinMu,sample.cinMuEpoch,sampleEpoch),capeMu=muCape.fresh?Math.max(cape,Math.max(0,muCape.value)):cape,cin=minimumFinite(Math.abs(rapidThunderFinite(sample.convectiveInhibition)),muCin.fresh?Math.abs(muCin.value):Number.NaN),effectiveCin=Number.isFinite(cin)?cin:120,muIngredientFresh=muCape.fresh||muCin.fresh,muIngredientAgeMinutes=Math.min(muCape.ageMinutes??Number.POSITIVE_INFINITY,muCin.ageMinutes??Number.POSITIVE_INFINITY);
 const precipitation=Math.max(0,rapidThunderFinite(sample.precipitation,0)),peakRate=Math.max(0,rapidThunderFinite(sample.peakRateMmh,precipitation*4)),dbz=rapidThunderFinite(sample.dbzCmax),lpi=maximumFinite(sample.lpiMax,sample.lpi),uh=maximumFinite(sample.uhMax,sample.uhMaxMed,sample.uhMaxLow),echoTop=Math.max(0,rapidThunderFinite(sample.echoTopM,0)),updraft=Math.max(0,rapidThunderFinite(sample.updraftMax,0));

 // Continuous ingredient scaling. The numbers are normalisation ranges rather
 // than categorical DWD warning thresholds.
 const instabilitySupport=rapidThunderClamp((capeMu-200)/1200,0,1),cinGate=effectiveCin<=25?1:effectiveCin<=75?.86:effectiveCin<=150?.56:effectiveCin<=220?.26:.08;
 const reflectivitySupport=Number.isFinite(dbz)?rapidThunderClamp((dbz-30)/25,0,1):0,rateSupport=rapidThunderClamp((peakRate-3)/22,0,1),amountSupport=rapidThunderClamp((precipitation-.05)/1.45,0,1),triggerSupport=Math.max(reflectivitySupport,rateSupport,amountSupport*.82);
 const electricalSupport=Number.isFinite(lpi)?rapidThunderClamp(lpi/300,0,1):0,uhSupport=Number.isFinite(uh)?rapidThunderClamp(uh/120,0,1):0,echoSupport=rapidThunderClamp((echoTop-4500)/7500,0,1),updraftSupport=rapidThunderClamp(updraft/12,0,1),organizationSupport=Math.max(uhSupport,echoSupport,updraftSupport);
 const core=instabilitySupport*cinGate*triggerSupport,support=rapidThunderClamp(core*(.70+.18*electricalSupport+.12*organizationSupport),0,1);
 const independentGroups=[instabilitySupport>=.2,triggerSupport>=.2,electricalSupport>=.12||organizationSupport>=.22].filter(Boolean).length;
 if(core<.16||independentGroups<2)return null;

 let level:RapidThunderRiskLevel|null=null;
 if(support>=.72&&(electricalSupport>=.30||organizationSupport>=.55||reflectivitySupport>=.88))level='high';
 else if(support>=.52&&(electricalSupport>=.12||organizationSupport>=.30||reflectivitySupport>=.72))level='likely';
 else if(support>=.24)level='possible';
 if(!level)return null;

 const signalScore=level==='high'?rapidThunderClamp(Math.round(73+support*22),80,94):level==='likely'?rapidThunderClamp(Math.round(48+support*34),60,82):rapidThunderClamp(Math.round(24+support*38),30,59),signals:string[]=[];
 if(instabilitySupport>=.2)signals.push(`${muCape.fresh&&capeMu>cape?'MU-CAPE':'ML-CAPE'} ${Math.round(capeMu)} J/kg`);
 if(Number.isFinite(cin))signals.push(`CIN ${Math.round(effectiveCin)} J/kg`);
 if(Number.isFinite(dbz)&&reflectivitySupport>=.15)signals.push(`modellierte Reflektivität ${Math.round(dbz)} dBZ`);
 if(sample.nativePrecipitationSeconds===300&&Number.isFinite(rapidThunderFinite(sample.peakRateMmh))&&peakRate>=5)signals.push(`5-min-Peak ${Math.round(peakRate)} mm/h`);
 if(Number.isFinite(lpi)&&electricalSupport>=.08)signals.push(`LPI ${Math.round(lpi)}`);
 if(Number.isFinite(uh)&&uhSupport>=.08)signals.push(`UH ${Math.round(uh)} m²/s²`);
 if(echoTop>=4500)signals.push(`EchoTop ${Math.round(echoTop/100)/10} km`);
 if(updraft>=3)signals.push(`Aufwind ${Math.round(updraft*10)/10} m/s`);
 return{level,signalScore,support:Number(support.toFixed(3)),signals,peakTime:sample.time,peakEpoch:Number.isFinite(rapidThunderFinite(sample.epoch))?rapidThunderFinite(sample.epoch):undefined,sample,diagnostics:{capeMu,cin:effectiveCin,dbzCmax:Number.isFinite(dbz)?dbz:undefined,peakRateMmh:peakRate,lpi:Number.isFinite(lpi)?lpi:undefined,uhMax:Number.isFinite(uh)?uh:undefined,echoTopM:echoTop||undefined,updraftMax:updraft||undefined,instabilitySupport:Number(instabilitySupport.toFixed(3)),triggerSupport:Number(triggerSupport.toFixed(3)),electricalSupport:Number(electricalSupport.toFixed(3)),organizationSupport:Number(organizationSupport.toFixed(3)),muIngredientFresh,muIngredientAgeMinutes:Number.isFinite(muIngredientAgeMinutes)?Number(muIngredientAgeMinutes.toFixed(1)):undefined}};
}

export function significantRapidThunderRisk(samples:RapidThunderSample[]|undefined,now=Date.now(),horizonHours=3):RapidThunderRisk|null{
 if(!Array.isArray(samples)||!samples.length)return null;
 const end=now+Math.max(1,horizonHours)*3600000,rows=samples.filter(sample=>{const epoch=rapidThunderFinite(sample.epoch);return Number.isFinite(epoch)&&epoch>=now-10*60000&&epoch<=end}).map(sample=>rapidThunderRisk(sample)).filter((risk):risk is RapidThunderRisk=>Boolean(risk));
 if(!rows.length)return null;
 return rows.reduce((best,row)=>row.signalScore>best.signalScore||(row.signalScore===best.signalScore&&row.support>best.support)?row:best,rows[0]);
}

/**
 * Only a well-supported multi-parameter rapid diagnosis may synthesize a WMO
 * thunderstorm forecast code. Severe/hail subcodes remain reserved for direct
 * model weather interpretation or additional explicit evidence.
 */
export function rapidThunderForecastCode(currentCode:number,risk:RapidThunderRisk|null){
 const code=Math.round(rapidThunderFinite(currentCode,0));
 if([95,96,97,98,99].includes(code))return code;
 if(risk&&(risk.level==='likely'||risk.level==='high'))return 95;
 return code;
}

export type RadarBlendMode='direct'|'transition'|'proximity'|'dry';
export type RadarHitClass='site'|'nearby'|'dry';
type RadarFrameEvidenceClass=RadarHitClass|'missing';
export type RadarTargetBlend={
 amount:number;
 probability:number;
 radarRateMmh?:number;
 radarAmount?:number;
 radarWeight:number;
 probabilityWeight:number;
 mode:RadarBlendMode;
 hitClass:RadarHitClass;
 nearbyOnly?:boolean;
 nearestWetKm?:number;
 siteSupport?:number;
 frameCount?:number;
 siteFrameCount?:number;
 interrupted?:boolean;
 intervalStartAt?:string;
 intervalEndAt?:string;
};

type RadarTargetBlendInput={
 radar:RadarNowcast|null|undefined;
 targetEpoch:number;
 intervalMinutes:number;
 modelAmount:number;
 modelProbability:number;
 now?:number;
};

const DIRECT_RADAR_HORIZON_MINUTES=120;
const TRANSITION_RADAR_HORIZON_MINUTES=180;

function radarFinite(value:unknown,fallback=0){const numeric=Number(value);return Number.isFinite(numeric)?numeric:fallback}
function siteThreshold(radar:RadarNowcast){return Math.max(.02,radarFinite(radar.siteEchoThreshold,.05))}
function nearbyThreshold(radar:RadarNowcast){return Math.max(siteThreshold(radar),radarFinite(radar.nearbyEchoThreshold,Math.max(.08,siteThreshold(radar)*1.8)))}
function qualityBase(radar:RadarNowcast){return radar.quality==='high'?.92:radar.quality==='medium'?.76:.52}
function probabilityBase(radar:RadarNowcast){return radar.quality==='high'?.95:radar.quality==='medium'?.80:.58}
function rateCap(radar:RadarNowcast){
 let cap=radar.quality==='high'?160:radar.quality==='medium'?105:70;
 if(radar.rateApproximate)cap=Math.min(cap,90);
 if(radar.rateUncertain)cap=Math.min(cap,60);
 return cap;
}
function leadAmountFactor(minutes:number){
 if(minutes<=0)return 1;
 if(minutes<=60)return 1-.08*(minutes/60);
 if(minutes<=DIRECT_RADAR_HORIZON_MINUTES)return .92-.50*((minutes-60)/60);
 return 0;
}
function leadProbabilityFactor(minutes:number){
 if(minutes<=0)return 1;
 if(minutes<=60)return 1-.06*(minutes/60);
 if(minutes<=DIRECT_RADAR_HORIZON_MINUTES)return .94-.42*((minutes-60)/60);
 if(minutes<=TRANSITION_RADAR_HORIZON_MINUTES)return .32*(1-(minutes-DIRECT_RADAR_HORIZON_MINUTES)/60);
 return 0;
}
function rateProbability(rate:number,threshold:number,nearbyOnly:boolean){
 const scaled=threshold>0?rate/threshold:0,base=nearbyOnly?18:48,span=nearbyOnly?24:46;
 return clamp(base+Math.log1p(Math.max(0,scaled))*span,0,nearbyOnly?55:98);
}
// Niederschlagsmengen und -wahrscheinlichkeiten sind bei Open-Meteo und DWD/MOSMIX
// rückblickende Akkumulationsintervalle: der Zeitstempel bezeichnet das INTERVALLENDE.
// Instantane Felder (T, Td, Wind, Druck ...) bleiben dagegen punktbezogen.
function intervalBounds(targetEpoch:number,intervalMinutes:number){const span=Math.max(1,intervalMinutes)*60000;return{start:targetEpoch-span,end:targetEpoch}}
function radarFrameClass(frame:RadarNowcastFrame,radar:RadarNowcast):RadarFrameEvidenceClass{if(frame.dataAvailable===false||frame.hitClass==='missing')return'missing';if(frame.hitClass==='site'||frame.hitClass==='nearby'||frame.hitClass==='dry')return frame.hitClass;const siteRate=Math.max(0,radarFinite(frame.rate)),nearbyRate=Math.max(siteRate,radarFinite(frame.nearbyRate));return siteRate>=siteThreshold(radar)?'site':nearbyRate>=nearbyThreshold(radar)?'nearby':'dry'}
function parseInterval(interval:RadarNowcastInterval):(RadarNowcastInterval&{start:number;end:number})|null{const start=Date.parse(interval.startAt),end=Date.parse(interval.endAt);return Number.isFinite(start)&&Number.isFinite(end)?{...interval,start,end}:null}
function overlappingSiteIntervals(radar:RadarNowcast,targetEpoch:number,intervalMinutes:number){const bounds=intervalBounds(targetEpoch,intervalMinutes);return(radar.siteIntervals??[]).map(parseInterval).filter((interval):interval is NonNullable<ReturnType<typeof parseInterval>>=>Boolean(interval&&interval.end>=bounds.start&&interval.start<=bounds.end))}
function intervalIso(targetEpoch:number,intervalMinutes:number){const bounds=intervalBounds(targetEpoch,intervalMinutes);return{startAt:new Date(bounds.start).toISOString(),endAt:new Date(bounds.end).toISOString()}}
function nearestWetDistance(frames:Array<RadarNowcastFrame&{epoch:number}>,radar:RadarNowcast){const distances=frames.map(frame=>Number(frame.nearestWetKm)).filter(Number.isFinite);const fallback=Number(radar.nearestWetKm);return distances.length?Math.min(...distances):Number.isFinite(fallback)?fallback:undefined}
function aggregateSiteFallback(radar:RadarNowcast,targetEpoch:number,intervalMinutes:number,now:number,threshold:number){
 if((radar.nowcastSeries?.length??0)>0||(radar.siteIntervals?.length??0)>0||radar.arrivalKind==='nearby'||radar.arrivalKind==='approximate')return null;
 const current=Math.max(0,radarFinite(radar.currentRate)),peak=Math.max(current,radarFinite(radar.peakRate)),nearest=Number(radar.nearestWetKm),summary=String(radar.summary||'').toLowerCase(),sitePlausible=(!Number.isFinite(nearest)||nearest<=1.5)&&!/(umfeld|entfernt|kein standorttreffer)/.test(summary);
 if(!sitePlausible||peak<threshold)return null;
 const arrival=Math.max(0,radarFinite(radar.arrivalMinutes,current>=threshold?0:Number.NaN)),endRaw=radarFinite(radar.endMinutes,Number.NaN);
 if(!Number.isFinite(arrival))return null;
 const end=Number.isFinite(endRaw)?Math.max(arrival,endRaw):Math.max(arrival+Math.max(5,intervalMinutes),current>=threshold?intervalMinutes:arrival+5);
 const bounds=intervalBounds(targetEpoch,intervalMinutes),wetStart=now+arrival*60000,wetEnd=now+end*60000,overlapMinutes=Math.max(0,(Math.min(bounds.end,wetEnd)-Math.max(bounds.start,wetStart))/60000);
 if(overlapMinutes<=0)return null;
 const representativeRate=current>=threshold&&arrival<=0?Math.max(current,peak*.72):peak;
 return{peak:representativeRate,amount:clamp(representativeRate,0,rateCap(radar))*Math.min(intervalMinutes,overlapMinutes)/60,support:clamp(overlapMinutes/Math.max(5,intervalMinutes),.2,1),frameCount:Math.max(1,Math.round(overlapMinutes/5))};
}

export function blendRadarAtTarget({radar,targetEpoch,intervalMinutes,modelAmount,modelProbability,now=Date.now()}:RadarTargetBlendInput):RadarTargetBlend|null{
 if(!radar||radar.source==='model'||radar.coverage===false)return null;
 const leadMinutes=(targetEpoch-now)/60000;
 if(leadMinutes<-30||leadMinutes>TRANSITION_RADAR_HORIZON_MINUTES)return null;
 const safeModelAmount=Math.max(0,radarFinite(modelAmount)),safeModelProbability=clamp(radarFinite(modelProbability),0,100),site=siteThreshold(radar),nearby=nearbyThreshold(radar),evidence=radarIntervalEvidence(radar,targetEpoch,intervalMinutes),frames=evidence.frames.map(frame=>({...frame,epoch:Date.parse(frame.intervalStartAt||frame.time)})),classes=frames.map(frame=>radarFrameClass(frame,radar)),availableFrames=frames.filter((_,index)=>classes[index]!=='missing'),siteFrames=frames.filter((_,index)=>classes[index]==='site'),nearbyFrames=frames.filter((_,index)=>classes[index]==='nearby'),dryFrames=frames.filter((_,index)=>classes[index]==='dry'),siteIntervals=overlappingSiteIntervals(radar,targetEpoch,intervalMinutes),iso=intervalIso(targetEpoch,intervalMinutes),lead=Math.max(0,leadMinutes),amountFactor=leadAmountFactor(lead),probabilityFactor=leadProbabilityFactor(lead),nearestWetKm=nearestWetDistance(availableFrames,radar),interrupted=Boolean(radar.interrupted||(radar.siteIntervals?.length??0)>1);
 const frameStep=5,expectedFrames=Math.max(1,evidence.expectedSlots),siteSupport=siteFrames.length?clamp(siteFrames.reduce((sum,frame)=>sum+clamp(radarFinite(frame.siteSupport,1),0,1),0)/expectedFrames,0,1):0;
 let directAmount=siteFrames.reduce((sum,frame)=>{const calibrated=Number(frame.amountMm);return sum+(Number.isFinite(calibrated)&&calibrated>=0?calibrated:clamp(radarFinite(frame.rate),0,rateCap(radar))*frameStep/60)},0),directPeak=siteFrames.reduce((maximum,frame)=>Math.max(maximum,radarFinite(frame.rate)),0),directFrameCount=siteFrames.length,directSupport=siteSupport;
 if(!directFrameCount&&siteIntervals.length&&(radar.nowcastSeries?.length??0)===0){const intervalAmount=siteIntervals.reduce((sum,interval)=>sum+Math.max(0,radarFinite(interval.amountMm)),0),intervalPeak=siteIntervals.reduce((maximum,interval)=>Math.max(maximum,radarFinite(interval.peakRate)),0),intervalFrames=siteIntervals.reduce((sum,interval)=>sum+Math.max(0,radarFinite(interval.frameCount)),0);directAmount=Math.min(Math.max(intervalAmount,intervalPeak*Math.min(intervalMinutes,5)/60),intervalPeak*intervalMinutes/60);directPeak=intervalPeak;directFrameCount=intervalFrames||1;directSupport=Math.min(1,directFrameCount/expectedFrames)}
 if(!directFrameCount){const aggregate=aggregateSiteFallback(radar,targetEpoch,intervalMinutes,now,site);if(aggregate){directAmount=aggregate.amount;directPeak=aggregate.peak;directFrameCount=aggregate.frameCount;directSupport=aggregate.support}}
 if(directFrameCount&&directPeak>=site){
  const support=Math.max(directSupport,Math.min(1,directFrameCount/expectedFrames)),radarProbability=clamp(Math.max(rateProbability(directPeak,site,false),56+support*40,radarFinite(radar.radarProbability)*.72),0,98),uncertaintyFactor=radar.rateUncertain?.58:radar.rateApproximate?.76:1,amountWeight=evidence.complete?clamp(qualityBase(radar)*amountFactor*uncertaintyFactor*(.72+.28*support),0,.95):0,probabilityWeight=clamp(probabilityBase(radar)*probabilityFactor*(.76+.24*support),0,.97);
  if(leadMinutes<=DIRECT_RADAR_HORIZON_MINUTES){const radarAmount=Math.max(0,directAmount),amount=safeModelAmount*(1-amountWeight)+radarAmount*amountWeight,blendedProbability=safeModelProbability*(1-probabilityWeight)+radarProbability*probabilityWeight,probability=evidence.complete?blendedProbability:Math.max(safeModelProbability,blendedProbability);return{amount:Math.max(0,amount),probability:clamp(probability,0,100),radarRateMmh:clamp(directPeak,0,rateCap(radar)),radarAmount:evidence.complete?radarAmount:undefined,radarWeight:amountWeight,probabilityWeight,mode:'direct',hitClass:'site',siteSupport:support,frameCount:availableFrames.length,siteFrameCount:directFrameCount,nearestWetKm,interrupted,intervalStartAt:iso.startAt,intervalEndAt:iso.endAt}}
  if(probabilityWeight>0){const blendedProbability=safeModelProbability*(1-probabilityWeight)+radarProbability*probabilityWeight,probability=evidence.complete?blendedProbability:Math.max(safeModelProbability,blendedProbability);return{amount:safeModelAmount,probability:clamp(probability,0,100),radarRateMmh:clamp(directPeak,0,rateCap(radar)),radarWeight:0,probabilityWeight,mode:'transition',hitClass:'site',siteSupport:support,frameCount:availableFrames.length,siteFrameCount:directFrameCount,nearestWetKm,interrupted,intervalStartAt:iso.startAt,intervalEndAt:iso.endAt}}
 }
 if(nearbyFrames.length){const nearbyPeak=nearbyFrames.reduce((maximum,frame)=>Math.max(maximum,radarFinite(frame.nearbyRate)),0),localProbability=clamp(Math.min(55,Math.max(rateProbability(nearbyPeak,nearby,true),radarFinite(radar.radarProbability)*.55)),0,55),coverage=clamp(availableFrames.length/expectedFrames,0,1),probabilityWeight=clamp(probabilityBase(radar)*probabilityFactor*(leadMinutes<=DIRECT_RADAR_HORIZON_MINUTES?(.72+.20*coverage):.42),0,leadMinutes<=DIRECT_RADAR_HORIZON_MINUTES?.90:.48),blendedProbability=safeModelProbability*(1-probabilityWeight)+localProbability*probabilityWeight,probability=evidence.complete?blendedProbability:Math.max(safeModelProbability,blendedProbability),siteDryAmountWeight=evidence.complete&&leadMinutes<=DIRECT_RADAR_HORIZON_MINUTES?clamp(qualityBase(radar)*amountFactor*(.76+.19*coverage),0,.90):0,amount=safeModelAmount*(1-siteDryAmountWeight);
  // Nahe Echos dürfen die Eintrittswahrscheinlichkeit stützen, sind aber KEIN Standorttreffer.
  // Innerhalb des direkten Nowcast-Horizonts wird deshalb eine nasse NWP-Stundenmenge
  // am lokal trockenen Radarweg gedämpft, statt unverändert durchzureichen.
  return{amount:Math.max(0,amount),probability:clamp(probability,0,100),radarRateMmh:nearbyPeak,radarWeight:siteDryAmountWeight,probabilityWeight,mode:'proximity',hitClass:'nearby',nearbyOnly:true,nearestWetKm,siteSupport:0,frameCount:availableFrames.length,siteFrameCount:0,interrupted,intervalStartAt:iso.startAt,intervalEndAt:iso.endAt}}
 const exactDryCoverage=evidence.complete&&availableFrames.length>0&&dryFrames.length===availableFrames.length&&dryFrames.every(frame=>frame.rate<site&&(frame.amountMm===undefined||frame.amountMm<site*5/60))&&!siteIntervals.length;
 if(exactDryCoverage&&probabilityFactor>0){const localDryProbability=0,dryWeight=clamp(probabilityBase(radar)*probabilityFactor*(availableFrames.length>=Math.max(1,expectedFrames-1)?1:.72),0,.95),blendedProbability=safeModelProbability*(1-dryWeight)+localDryProbability*dryWeight,probability=safeModelProbability<=5?0:blendedProbability,amountWeight=leadMinutes<=DIRECT_RADAR_HORIZON_MINUTES?clamp(Math.max(dryWeight,qualityBase(radar)*amountFactor*.88),0,.95):0,amount=safeModelAmount*(1-amountWeight);
  // Kein Sonderweg für große Modellmengen: Gerade konvektive NWP-Ausreißer müssen im
  // 0–2-h-Fenster an einer belastbaren trockenen Radar-Strecke korrigiert werden.
  return{amount:Math.max(0,amount),probability:clamp(probability,0,100),radarWeight:amountWeight,probabilityWeight:dryWeight,mode:'dry',hitClass:'dry',nearestWetKm,siteSupport:0,frameCount:availableFrames.length,siteFrameCount:0,interrupted,intervalStartAt:iso.startAt,intervalEndAt:iso.endAt}}
 return null;
}


function localAnchorFinite(value:unknown){return typeof value==='number'&&Number.isFinite(value)?value:undefined}
function localAnchorField(anchor:ForecastLocalAnchor|undefined,key:ForecastLocalAnchorField){if(!anchor||anchor.active===false)return undefined;if(anchor.observed)return anchor.observed[key]?localAnchorFinite(anchor[key]):undefined;return localAnchorFinite(anchor[key])}
function localAdjustmentWeight(offsetMinutes:number,horizonMinutes:number){return clamp(1-offsetMinutes/Math.max(1,horizonMinutes),0,1)}
/**
 * Gemeinsame Abklingfunktion für Taupunkt, Feuchte, Druck, Wind, Böen und Richtung (#1045).
 * An DWD-Messungen kalibriert; endet nach zwölf Stunden stetig bei null. Die Temperatur
 * behält ihre eigene Rückführung (MID_HYPERLOCAL_ANALYSIS_CONTRACT.md, Abschnitt 13).
 */
function localStateCorrectionWeight(leadMinutes:number){const scale=240,horizon=720,lead=Math.max(0,leadMinutes);if(!(lead<horizon))return 0;const end=Math.exp(-horizon/scale);return(Math.exp(-lead/scale)-end)/(1-end)}
function localAssimilatedValue(observed:number|undefined,modelNow:number|undefined,base:number,weight:number,minimum:number,maximum:number,maxCorrection=Infinity){
 const anchor=localAnchorFinite(observed),model=localAnchorFinite(modelNow);if(!Number.isFinite(base))return base;if(anchor===undefined||model===undefined)return clamp(base,minimum,maximum);const correction=clamp(anchor-model,-maxCorrection,maxCorrection);return clamp(base+correction*weight,minimum,maximum)
}
/** Visibility spans orders of magnitude: a station corrects it by ratio. A difference (8 km seen, 24 km
 * modelled) pushed the next, hazier hour below zero and so into fog that nobody reported. */
export function localAssimilatedVisibility(observed:number|undefined,modelNow:number|undefined,base:number,weight:number){
 const anchor=localAnchorFinite(observed);if(!Number.isFinite(base)||anchor===undefined||!(weight>0))return base;
 // A measured 0 m holds at its own time; 50 m bounds the ratio afterwards.
 return clamp(base*(Math.max(anchor,50*(1-weight))/Math.max(50,localAnchorFinite(modelNow)??base))**weight,0,100000);
}
/** Strict point-state reference: no coercion, nearest fallback or bridging a missing native slot. */
function interpolatedForecastTemperature(hours:Hour[],epoch:number,maxSpan=90*60000){
 if(!Number.isSafeInteger(epoch)||!Number.isSafeInteger(maxSpan)||maxSpan<=0)return Number.NaN;
 let exact:Hour|undefined,left:Hour|undefined,right:Hour|undefined,exactCount=0,leftCount=0,rightCount=0;
 for(const hour of hours){
  if(!hour||!Number.isSafeInteger(hour.epoch))return Number.NaN;
  const at=hour.epoch;
  if(at===epoch){exact=hour;exactCount++;continue}
  if(at<epoch){if(!left||at>left.epoch){left=hour;leftCount=1}else if(at===left.epoch)leftCount++}
  else{if(!right||at<right.epoch){right=hour;rightCount=1}else if(at===right.epoch)rightCount++}
 }
 if(exactCount)return exactCount===1&&exact&&Number.isFinite(exact.temperature)?exact.temperature:Number.NaN;
 if(!left||!right||leftCount!==1||rightCount!==1||!Number.isFinite(left.temperature)||!Number.isFinite(right.temperature))return Number.NaN;
 const span=right.epoch-left.epoch;if(span<=0||span>maxSpan)return Number.NaN;
 const fraction=(epoch-left.epoch)/span,value=left.temperature+(right.temperature-left.temperature)*fraction;
 return Number.isFinite(value)?value:Number.NaN;
}
/** Reject missing, future or out-of-window observation time rather than inventing now. */
function qualifiedTemperatureAnchorEpoch(value:unknown,now:number){
 return typeof value==='number'&&Number.isSafeInteger(value)&&Number.isSafeInteger(now)&&value<=now&&now-value<=120*60000?value:Number.NaN;
}
function hyperlocalTemperatureBiasWeight(leadMinutes:number){const lead=Math.max(0,Number(leadMinutes)||0);if(lead<=90)return 1;if(lead>=360)return 0;const x=clamp((lead-90)/270,0,1),smooth=x*x*(3-2*x);return 1-smooth}
/**
 * Temperaturbeobachtungen verschieben kurzfristig das Niveau des Modelltrends,
 * dürfen aber nicht durch ein zu schnelles Ausblenden selbst einen gegensinnigen
 * Stundenknick erzeugen. Die volle Bias-Korrektur bleibt 90 Minuten erhalten,
 * läuft anschließend weich aus und erholt sich höchstens um 0,5 K pro Stunde.
 * In den ersten drei Stunden darf die reine Bias-Rückführung die Richtung eines
 * belastbaren Modell-Stundentrends nicht umkehren.
 */
export function hyperlocalTemperatureTrendValues(hours:Hour[],observedTemperature:number|undefined,observedAt:number,referenceHours:Hour[]=hours){
 const anchor=observedTemperature,anchorEpoch=observedAt,baseValues=hours.map(hour=>hour.temperature);if(typeof anchor!=='number'||!Number.isFinite(anchor)||!Number.isSafeInteger(anchorEpoch)||!hours.length)return baseValues;
 const modelAtAnchor=interpolatedForecastTemperature(referenceHours,anchorEpoch);if(!Number.isFinite(modelAtAnchor))return baseValues;
 const bias=clamp(anchor-modelAtAnchor,-8,8);if(Math.abs(bias)<.01)return baseValues;
 let previousEpoch=Number.NaN,previousBase=Number.NaN,previousCorrected=Number.NaN,previousShift=Number.NaN;
 return hours.map((hour,index)=>{
  const epoch=hour.epoch,base=baseValues[index];if(!Number.isSafeInteger(epoch)||!Number.isFinite(base))return base;
  const leadMinutes=(epoch-anchorEpoch)/60000;if(leadMinutes<-60)return base;
  let shift=bias*hyperlocalTemperatureBiasWeight(leadMinutes);
  if(Number.isFinite(previousEpoch)&&epoch>previousEpoch&&epoch-previousEpoch<=90*60000&&Number.isFinite(previousBase)&&Number.isFinite(previousCorrected)&&Number.isFinite(previousShift)){
   const stepHours=(epoch-previousEpoch)/3600000,maxRecovery=.5*stepHours;
   if(bias<0)shift=Math.min(shift,previousShift+maxRecovery);else shift=Math.max(shift,previousShift-maxRecovery);
   if(leadMinutes<=180){
    const baseDelta=base-previousBase,correctedDelta=base+shift-previousCorrected;
    if(baseDelta<-.05&&correctedDelta>0||baseDelta>.05&&correctedDelta<0)shift=previousCorrected-base;
   }
  }
  const corrected=base+shift;previousEpoch=epoch;previousBase=base;previousCorrected=corrected;previousShift=shift;return corrected
 })
}
function localAssimilatedDirection(observed:number|undefined,modelNow:number|undefined,base:number,weight:number){const anchor=localAnchorFinite(observed),model=localAnchorFinite(modelNow);if(anchor===undefined||model===undefined||!Number.isFinite(base))return base;const correction=(((anchor-model+180)%360+360)%360)-180;return((base+correction*weight)%360+360)%360}
// A numeric placeholder in a mapped row is not evidence of a dry forecast.
function missingForecastProbability(row:Pick<Hour,'probability'|'probabilityAvailable'>){
 return row.probabilityAvailable===false||!Number.isFinite(row.probability)||row.probability<0||row.probability>100
}
function localPrecipitationCode(code:number){const rounded=Math.round(Number(code)||0);return rounded>=51&&rounded<=99}
function localObservedSkyCode(fallback:number,cloud:number|undefined,lowCloud:number|undefined,visibility:number|undefined,humidity:number|undefined,temperature:number|undefined){
 const code=Math.round(Number(fallback)||0),vis=Number(visibility),hum=Number(humidity),temp=Number(temperature),covers=[cloud,lowCloud].map(value=>finiteVisibilityScalar(value)??Number.NaN).filter(Number.isFinite),cover=covers.length?Math.max(...covers):Number.NaN;if(Number.isFinite(vis)&&vis<=1000&&Number.isFinite(hum)&&hum>=92)return Number.isFinite(temp)&&temp<=0?48:45;if((code===45||code===48)&&Number.isFinite(vis)&&vis<=2500)return code;if(!Number.isFinite(cover))return 2;if(cover>=81.25)return 3;if(cover>=43.75)return 2;if(cover>=6.25)return 1;return 0
}
function localReconciledWeatherCode(forecastCode:number,anchorCode:number|undefined,cloud:number,lowCloud:number,visibility:number,humidity:number,temperature:number,precipitation:number,probability:number,offsetMinutes:number,localAdjustment:number,observedPrecipitationCode=false){
 const raw=Math.round(Number(forecastCode)||0),observed=Math.round(Number(anchorCode));if(raw===98)return raw;if([95,96,97,99].includes(raw)&&probability>=30)return raw;if(observedPrecipitationCode&&localAdjustment>0&&Number.isFinite(observed)&&localPrecipitationCode(observed)&&offsetMinutes<=30)return observed;if(precipitation>=.01||(localPrecipitationCode(raw)&&probability>=30))return raw;if(localPrecipitationCode(raw)&&probability<30)return localObservedSkyCode(Number.isFinite(observed)?observed:raw,cloud,lowCloud,visibility,humidity,temperature);if(localAdjustment<=0)return raw;return localObservedSkyCode(Number.isFinite(observed)?observed:raw,cloud,lowCloud,visibility,humidity,temperature)
}
function nearestForecastHour<T extends {epoch:number}>(items:T[],epoch:number,maxDistance=90*60000){let best:T|undefined,distance=Infinity;for(const item of items){const current=Math.abs(Number(item.epoch)-epoch);if(current<distance){best=item;distance=current}}return distance<=maxDistance?best:undefined}
function trailingAccumulationHour<T extends {epoch:number}>(items:T[],epoch:number){const sorted=items.filter(item=>Number.isFinite(Number(item.epoch))).sort((left,right)=>Number(left.epoch)-Number(right.epoch));const containing=sorted.find(item=>Number(item.epoch)>=epoch&&Number(item.epoch)-3600000<epoch+1);return containing??nearestForecastHour(sorted,epoch,90*60000)}

function sameLocalForecastValue(a:unknown,b:unknown,tolerance:number,circular=false){
 if(a===b||Object.is(a,b))return true;
 if(typeof a!=='number'||typeof b!=='number'||!Number.isFinite(a)||!Number.isFinite(b))return false;
 const difference=Math.abs(a-b),wrapped=difference%360;
 return (circular?Math.min(wrapped,360-wrapped):difference)<tolerance;
}
function sameLocalForecastWeather(a:Hour,b:Hour){
 return sameLocalForecastValue(a.temperature,b.temperature,.01)
  &&sameLocalForecastValue(a.apparent,b.apparent,.01)&&a.apparentKind===b.apparentKind
  &&sameLocalForecastValue(a.humidity,b.humidity,.1)&&sameLocalForecastValue(a.dewPoint,b.dewPoint,.01)
  &&sameLocalForecastValue(a.pressure,b.pressure,.01)&&sameLocalForecastValue(a.wind,b.wind,.01)
  &&sameLocalForecastValue(a.gust,b.gust,.01)&&sameLocalForecastValue(a.direction,b.direction,.01,true)
  &&sameLocalForecastValue(a.cloud,b.cloud,.1)&&sameLocalForecastValue(a.lowCloud,b.lowCloud,.1)
  &&sameLocalForecastValue(a.visibility,b.visibility,1)
  &&sameLocalForecastValue(a.precipitation,b.precipitation,.001)&&sameLocalForecastValue(a.rain,b.rain,.001)
  &&sameLocalForecastValue(a.showers,b.showers,.001)&&sameLocalForecastValue(a.snowfall,b.snowfall,.001)
  &&sameLocalForecastValue(a.probability,b.probability,.1)&&a.code===b.code
  &&sameLocalForecastValue(a.sunshineDuration??null,b.sunshineDuration??null,1)
  &&Boolean(a.precipitationPhenomenonObserved)===Boolean(b.precipitationPhenomenonObserved);
}

/**
 * Einziger appweiter Pfad für kurzfristige hyperlokale Beobachtungskorrekturen.
 * Die Korrekturen sind feldbezogen, zeitlich ausblendend und dürfen von
 * Darstellungsmodulen nicht noch einmal separat berechnet werden.
 */
export function applyHyperlocalForecastHours(hours:Hour[],anchor:ForecastLocalAnchor|undefined,now=Date.now(),referenceHours:Hour[]=hours){
 if(!hours.length||!anchor?.active)return hours;
 const modelNow=nearestForecastHour(referenceHours,now,90*60000),modelNowPrecipitation=trailingAccumulationHour(referenceHours,now);if(!modelNow)return hours;
 const anchorTemperature=localAnchorField(anchor,'temperature'),temperatureObservedAt=qualifiedTemperatureAnchorEpoch(anchor.temperatureObservedAt,now),temperatureTrend=hyperlocalTemperatureTrendValues(hours,anchorTemperature,temperatureObservedAt,referenceHours),anchorHumidity=localAnchorField(anchor,'humidity'),anchorDewPoint=localAnchorField(anchor,'dewPoint'),anchorPressure=localAnchorField(anchor,'pressure'),anchorWind=localAnchorField(anchor,'wind'),anchorGust=localAnchorField(anchor,'gust'),anchorDirection=localAnchorField(anchor,'direction'),anchorCloud=localAnchorField(anchor,'cloud'),anchorLowCloud=localAnchorField(anchor,'lowCloud'),anchorVisibility=localAnchorField(anchor,'visibility'),anchorPrecipitation=localAnchorField(anchor,'precipitation'),anchorCode=localAnchorField(anchor,'code'),sourceLabel=anchor.sourceLabel||'Hyperlokal angepasst';let changed=false;
 const result=hours.map((hour,index)=>{
  const offsetMinutes=(hour.epoch-now)/60000,stateWindow=offsetMinutes>=-30&&offsetMinutes<=180,lead=Math.max(0,offsetMinutes),stateWeight=offsetMinutes>=-30?localStateCorrectionWeight(lead):0,skyWeight=localAdjustmentWeight(lead,90),temperature=Number.isFinite(temperatureTrend[index])?temperatureTrend[index]:hour.temperature,temperatureShift=Number.isFinite(temperature)&&Number.isFinite(hour.temperature)?temperature-hour.temperature:0,temperatureLeadMinutes=(hour.epoch-temperatureObservedAt)/60000,temperatureAdjustment=Math.abs(temperatureShift)>=.01?Math.max(.01,hyperlocalTemperatureBiasWeight(temperatureLeadMinutes)):0;
  if(!stateWindow&&stateWeight<=0&&temperatureAdjustment<=0)return hour;
  const apparent=hour.apparent+temperatureShift,moisture=temperatureShift?forecastTemperatureMoisture(hour,temperature):hour;
  const humidityAnchor=stateWeight>0&&anchorHumidity!==undefined,dewAnchor=stateWeight>0&&anchorDewPoint!==undefined,moistureChanged=temperatureShift!==0||humidityAnchor||dewAnchor;
  const humidityCandidate=stateWeight?localAssimilatedValue(anchorHumidity,modelNow.humidity,humidityAnchor?hour.humidity:moisture.humidity,stateWeight,0,100,45):moisture.humidity;
  const dewReference=dewAnchor&&Number.isFinite(modelNow.dewPoint)&&Number.isFinite(modelNow.temperature)?forecastTemperatureMoisture(modelNow,modelNow.temperature).dewPoint:modelNow.dewPoint;
  const dewBase=dewAnchor&&Number.isFinite(hour.dewPoint)&&Number.isFinite(hour.temperature)?forecastTemperatureMoisture(hour,hour.temperature).dewPoint:hour.dewPoint;
  const dewCandidate=dewAnchor?localAssimilatedValue(anchorDewPoint,dewReference,dewBase,stateWeight,-90,50,10):moisture.dewPoint;
  // Transfer one moisture state: an RH-only anchor reconciles existing Td; otherwise retain
  // qualified vapor pressure up to saturation and derive RH at the final T.
  const dewPoint=!Number.isFinite(hour.dewPoint)?hour.dewPoint:humidityAnchor&&!dewAnchor&&Number.isFinite(temperature)?dwdDewPointFromHumidity(temperature,humidityCandidate)??Number.NaN:Number.isFinite(dewCandidate)&&Number.isFinite(temperature)?Math.min(dewCandidate,temperature):dewCandidate;
  const humidity=moistureChanged&&(!humidityAnchor||dewAnchor)&&Number.isFinite(temperature)&&Number.isFinite(dewPoint)?dwdHumidityFromDewPoint(temperature,dewPoint)??Number.NaN:humidityCandidate;
  const pressure=stateWeight?localAssimilatedValue(anchorPressure,modelNow.pressure,hour.pressure,stateWeight,850,1100,15):hour.pressure,wind=stateWeight?localAssimilatedValue(anchorWind,modelNow.wind,hour.wind,stateWeight,0,180,35):hour.wind,gustRaw=stateWeight?localAssimilatedValue(anchorGust,modelNow.gust,hour.gust,stateWeight,0,220,45):hour.gust,gust=Number.isFinite(wind)&&Number.isFinite(gustRaw)?Math.max(wind,gustRaw):gustRaw,direction=stateWeight?localAssimilatedDirection(anchorDirection,modelNow.direction,hour.direction,stateWeight):hour.direction,cloud=stateWindow?localAssimilatedValue(anchorCloud,modelNow.cloud,hour.cloud,skyWeight,0,100,100):hour.cloud,/* A single layer never covers more sky than all clouds together. */withinCloud=<T extends number|undefined>(layer:T):T=>stateWindow&&skyWeight>0&&anchorCloud!==undefined&&Number.isFinite(layer)&&Number(layer)>cloud?cloud as T:layer,lowCloud=withinCloud(stateWindow?localAssimilatedValue(anchorLowCloud,modelNow.lowCloud,hour.lowCloud,skyWeight,0,100,100):hour.lowCloud),midCloud=withinCloud(hour.midCloud),highCloud=withinCloud(hour.highCloud),anchoredVisibility=stateWindow?localAssimilatedVisibility(anchorVisibility,modelNow.visibility,hour.visibility,skyWeight):hour.visibility,observedRate=Number(anchorPrecipitation)*60/Math.max(1,Number(anchor.precipitationMinutes)||60),observedHourAmount=Number.isFinite(observedRate)?Math.max(0,observedRate):undefined,precipitation=stateWindow?localAssimilatedValue(observedHourAmount,modelNowPrecipitation?.precipitation,hour.precipitation,localAdjustmentWeight(lead,45),0,250,50):hour.precipitation,probability=stateWindow&&Number(anchorPrecipitation)>.01?Math.max(hour.probability,90*localAdjustmentWeight(lead,45)):hour.probability,stateAdjustment=Math.max(stateWeight*([anchorHumidity,anchorDewPoint,anchorPressure,anchorWind,anchorGust,anchorDirection].some(value=>value!==undefined)?1:0),stateWindow?Math.max(skyWeight*([anchorCloud,anchorLowCloud,anchorVisibility].some(value=>value!==undefined)?1:0),localAdjustmentWeight(lead,45)*(anchorPrecipitation!==undefined?1:0),localAdjustmentWeight(lead,30)*(anchor.precipitationPhenomenonObserved?1:0)):0),localAdjustment=Math.max(temperatureAdjustment,stateAdjustment);
  if(localAdjustment<=0)return hour;
  const ratio=hour.precipitation>.001?precipitation/hour.precipitation:1,rawRain=Math.max(0,hour.rain)*ratio,rawShowers=Math.max(0,hour.showers)*ratio,rawSnowfall=Math.max(0,hour.snowfall)*ratio,/* Without a measured visibility it follows the locally corrected humidity and amount. */visibility=stateWindow&&anchorVisibility===undefined&&hour.providerVisibility!==undefined?forecastVisibility({humidity,temperature,dewPoint,precipitation:hour.precipitationAvailable===false?undefined:precipitation,snowfall:rawSnowfall,provider:hour.providerVisibility,elevation:hour.elevation}):anchoredVisibility,observedPrecipitationCode=Boolean(stateWindow&&Math.max(0,offsetMinutes)<=30&&localPrecipitationCode(Number(anchorCode))&&(anchor.precipitationPhenomenonObserved||anchor.observed?.precipitation)),code=stateWindow?localReconciledWeatherCode(hour.code,anchorCode,cloud,lowCloud,visibility,humidity,temperature,precipitation,probability,Math.max(0,offsetMinutes),localAdjustment,observedPrecipitationCode):hour.code,signal=reconcileForecastPrecipitation({precipitation,rain:rawRain,showers:rawShowers,snowfall:rawSnowfall,precipitationComponentsAvailable:hour.precipitationComponentsAvailable,probability,probabilityUnavailable:missingForecastProbability(hour),code,cloud,lowCloud,humidity,cape:hour.cape,liftedIndex:hour.liftedIndex,convectiveInhibition:hour.convectiveInhibition,sunshineDuration:hour.sunshineDuration,isDay:hour.isDay,leadHours:(hour.epoch-now)/3600000,observed:observedPrecipitationCode});
  const next=withCanonicalUtci({...hour,temperature,apparent,humidity,dewPoint,pressure,wind,gust,direction,cloud,lowCloud,midCloud,highCloud,visibility,sunshineDuration:sunshineAfterSkyCorrection(hour.sunshineDuration,hour.cloud,cloud),precipitation:signal.precipitation,rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall,probability:signal.probability,code:signal.code,precipitationPhenomenonObserved:observedPrecipitationCode,localAdjustment,localAdjustmentSourceLabel:sourceLabel});
  if(sameLocalForecastWeather(next,hour))return hour;changed=true;return next
 });
 return changed?result:hours
}

function rapidStateFinite(value:unknown){return value!==null&&value!==undefined&&Number.isFinite(Number(value))}
function rapidStateBlend(base:unknown,rapid:unknown,weight:number,cap:number,minimum=-Infinity,maximum=Infinity){const a=Number(base),b=Number(rapid);if(!rapidStateFinite(rapid))return rapidStateFinite(base)?a:undefined;if(!rapidStateFinite(base))return clamp(b,minimum,maximum);return clamp(a+clamp(b-a,-cap,cap)*weight,minimum,maximum)}

export type ForecastMinute15FinalizationOptions={radar?:RadarNowcast|null;localAnchor?:ForecastLocalAnchor;now?:number;skyBaseHours?:Hour[];rucRapidMinutes15?:ForecastFusionRapidMinute15[]};
/**
 * Finalisiert die 15-Minuten-Reihe vor jeder sichtbaren Verwendung. Sie übernimmt
 * die Änderungen der kanonischen Stunden als Rahmen, wendet Radar mit derselben
 * Blend-Engine in 15-Minuten-Auflösung an und berücksichtigt beobachteten lokalen
 * Niederschlag. 90-Minuten-Karten und Tagesauswertungen sehen damit dieselbe
 * operative Prognose wie Stundenprofil, Hazards und Events.
 */
export function finalizeForecastMinute15(minutes15:MappedMinute15[],baseHours:Hour[],finalHours:Hour[],options:ForecastMinute15FinalizationOptions={}):Minute15[]{
 if(!minutes15.length)return minutes15;const now=Number.isFinite(options.now)?Number(options.now):Date.now(),anchor=options.localAnchor,anchorPrecipitation=localAnchorField(anchor,'precipitation'),anchorCode=localAnchorField(anchor,'code');let changed=false;
 const result=minutes15.map(row=>{
  const baseHour=nearestForecastHour(baseHours,row.epoch,45*60000),finalHour=nearestForecastHour(finalHours,row.epoch,45*60000),baseAccumulationHour=trailingAccumulationHour(baseHours,row.epoch)??baseHour,finalAccumulationHour=trailingAccumulationHour(finalHours,row.epoch)??finalHour;let precipitation=Math.max(0,Number(row.precipitation)||0),rain=Math.max(0,Number(row.rain)||0),showers=Math.max(0,Number(row.showers)||0),snowfall=Math.max(0,Number(row.snowfall)||0),probability=clamp(Number(row.probability)||0,0,100),code=Math.round(Number(row.code)||0);
  const missingAmount=row.precipitationAvailable===false||!Number.isFinite(row.precipitation)||row.precipitation<0;
  let replacementSource:string|undefined;
  const probabilityUnavailable=missingForecastProbability(row);
  if(!probabilityUnavailable&&baseAccumulationHour&&finalAccumulationHour&&baseAccumulationHour.probabilityAvailable!==false&&finalAccumulationHour.probabilityAvailable!==false){const probabilityDelta=Number(finalAccumulationHour.probability)-Number(baseAccumulationHour.probability);if(Number.isFinite(probabilityDelta)){if(probabilityDelta>=0)probability=clamp(probability+probabilityDelta,0,100);else if(baseAccumulationHour.probability>0)probability=clamp(probability*(Math.max(0,finalAccumulationHour.probability)/baseAccumulationHour.probability),0,100)}if(finalHour&&baseHour&&finalHour.code!==baseHour.code&&finalAccumulationHour.probability>=Math.max(30,probability-5))code=finalHour.code}
  const rucRapid=nearestForecastHour(options.rucRapidMinutes15??[],row.epoch,8*60000);
  // Only an exact native quarter can supply a missing base. A nearby
  // diagnostic or a modelled probability is not a measured accumulation.
  const nativeQuarter=rucRapid?.epoch===row.epoch&&rucRapid.source==='DWD ICON-D2-RUC'&&
   (rucRapid.nativePrecipitationSeconds===900||rucRapid.nativePrecipitationSeconds===300);
  const rapidAmount=(!missingAmount||nativeQuarter)&&typeof rucRapid?.precipitation==='number'&&Number.isFinite(rucRapid.precipitation)&&rucRapid.precipitation>=0?rucRapid.precipitation:undefined;
  if(rucRapid){
   const leadHours=(row.epoch-now)/3600000,weight=leadHours<=2?.38:leadHours<=4?.62:leadHours<=6?.50:0;
   if(weight>0){
    // Only a verified native accumulation may modify amounts or precipitation phase.
    // Missing amount is neither zero rainfall nor a reason to discard independent
    // CAPE, CIN, reflectivity, peak-rate or lightning diagnostics.
    if(rapidAmount!==undefined){
     if(missingAmount)replacementSource=rucRapid.source;
     const nextAmount=missingAmount?rapidAmount:precipitation+(rapidAmount-precipitation)*weight,total=componentWaterEquivalent(rain,showers,snowfall),scale=total>.001?nextAmount/total:1;
     precipitation=nextAmount;
     if(total>.001){rain*=scale;showers*=scale;snowfall*=scale}
     else if(finalHour?.temperature!=null&&finalHour.temperature<=1)snowfall=nextAmount*SNOWFALL_CM_PER_MM;
     else rain=nextAmount;
     const rapidRain=rapidStateFinite(rucRapid.rain)?Number(rucRapid.rain):NaN,rapidSnow=rapidStateFinite(rucRapid.snowfallWaterEquivalent)?Number(rucRapid.snowfallWaterEquivalent):NaN;
     const phaseTotal=Number.isFinite(rapidRain)&&rapidRain>=0&&Number.isFinite(rapidSnow)&&rapidSnow>=0?rapidRain+rapidSnow:0;
     if(phaseTotal>.001&&nextAmount>.001){const snowShare=Math.max(0,rapidSnow)/phaseTotal;snowfall=nextAmount*snowShare*SNOWFALL_CM_PER_MM;rain=nextAmount*(1-snowShare);showers=0}
    }
    const peak=rapidStateFinite(rucRapid.peakRateMmh)&&Number(rucRapid.peakRateMmh)>=0?Number(rucRapid.peakRateMmh):NaN;
    const cape=rapidStateFinite(rucRapid.cape)&&Number(rucRapid.cape)>=0?Number(rucRapid.cape):NaN;
    const cin=rapidStateFinite(rucRapid.convectiveInhibition)&&Number(rucRapid.convectiveInhibition)>=0?Number(rucRapid.convectiveInhibition):NaN;
    const dbz=rapidStateFinite(rucRapid.dbzCmax)?Number(rucRapid.dbzCmax):NaN;
    const baseConvective=Number.isFinite(cape)&&Number.isFinite(cin)?clamp((cape-250)/1200,0,1)*clamp((220-cin)/200,.08,1)*Math.max(Number.isFinite(peak)?clamp(peak/20,0,1):0,Number.isFinite(dbz)?clamp((dbz-28)/25,0,1):0):0;
    const rapidThunder=rapidThunderRisk(rucRapid),convectiveSupport=Math.max(baseConvective,rapidThunder?.support??0);
    const rapidDry=rapidAmount!==undefined&&rapidAmount<=.005&&Number.isFinite(peak)&&peak<=.05&&(!Number.isFinite(dbz)||dbz<12)&&convectiveSupport<.12;
    if(rapidDry)probability=clamp(probability*(1-weight*.55),0,100);
    else if(rapidAmount!==undefined)probability=Math.max(probability,clamp((rapidAmount>.02?35:10)+rapidAmount*80,0,92));
    // A diagnostic instability score is not a calibrated precipitation PoP.
    // Without a native accumulation, do not alter the canonical PoP; the
    // independent, MID-owned thunder diagnostic can still affect the code.
    // This is an MID-owned diagnostic forecast, never an official warning.
    if(rapidThunder&&(rapidThunder.level==='likely'||rapidThunder.level==='high')&&precipitation>.08&&![68,69,71,73,75,76,77,78,79,83,84,85,86,87,88,89,90,93,94,96,99].includes(code))code=rapidThunderForecastCode(code,rapidThunder);
    else if(convectiveSupport>.55&&precipitation>.08&&![68,69,71,73,75,76,77,78,79,83,84,85,86,87,88,89,90,93,94,96,99].includes(code))code=Math.max(code,82);
   }
  }
  const skyBaseHour=nearestForecastHour(options.skyBaseHours??baseHours,row.epoch,45*60000);
  const correctedCloud=(value:number|undefined,base:number|undefined,final:number|undefined)=>Number.isFinite(value)&&Number.isFinite(base)&&Number.isFinite(final)?clamp(Number(value)+Number(final)-Number(base),0,100):value,quarterCloud=correctedCloud(row.cloud,skyBaseHour?.cloud,finalHour?.cloud),quarterLowCloud=correctedCloud(row.lowCloud,skyBaseHour?.lowCloud,finalHour?.lowCloud);
  const stateLeadHours=Math.max(0,(row.epoch-now)/3600000),rapidStateWeight=stateLeadHours<=2?.86:stateLeadHours<=4?.74:stateLeadHours<=6?.62:0,visibilityWeight=rucRapid&&Number(rucRapid.nativeVisibilitySeconds)===900?rapidStateWeight:0,ceilingWeight=rucRapid&&Number(rucRapid.nativeCeilingSeconds)===900?rapidStateWeight:0,stateVisibility=visibilityWeight?rapidStateBlend(finalHour?.visibility,rucRapid?.visibility,visibilityWeight,80000,50,100000):row.visibility,stateCeiling=ceilingWeight?rapidStateBlend(finalHour?.ceiling,rucRapid?.ceilingM,ceilingWeight,12000,0,15240):row.ceiling;
  // Previous station accumulation is a local model contribution, never an override
  // of the canonical radar/nowcast result. Apply it once before the shared blend.
  if(Number(anchorPrecipitation)>.01){const offsetMinutes=Math.max(0,(row.epoch-now)/60000),weight=localAdjustmentWeight(offsetMinutes,45),observedRate=Number(anchorPrecipitation)*60/Math.max(1,Number(anchor?.precipitationMinutes)||60),observedAmount=Math.max(0,observedRate*.25),modelNow=baseAccumulationHour?Math.max(0,baseAccumulationHour.precipitation*.25):precipitation,localAmount=localAssimilatedValue(observedAmount,modelNow,precipitation,weight,0,80,20);if(localAmount>precipitation){if(replacementSource)replacementSource+=' + Station';const total=componentWaterEquivalent(rain,showers,snowfall),scale=total>.001?localAmount/total:1;precipitation=localAmount;if(total>.001){rain*=scale;showers*=scale;snowfall*=scale}else if(finalHour?.temperature!=null&&finalHour.temperature<=1)snowfall=localAmount*SNOWFALL_CM_PER_MM;else rain=localAmount}probability=Math.max(probability,90*weight);if(Number.isFinite(Number(anchorCode))&&offsetMinutes<=30)code=Math.round(Number(anchorCode))}
  const radarBlend=blendRadarAtTarget({radar:options.radar,targetEpoch:row.epoch,intervalMinutes:15,modelAmount:precipitation,modelProbability:probability,now});if(radarBlend){if(replacementSource&&radarBlend.amount!==precipitation)replacementSource+=' + Radar';const componentTotal=componentWaterEquivalent(rain,showers,snowfall),scale=componentTotal>.001?radarBlend.amount/componentTotal:1;precipitation=radarBlend.amount;probability=radarBlend.probability;if(radarBlend.mode==='dry'&&radarBlend.radarWeight>=.6){precipitation=0;rain=0;showers=0;snowfall=0;code=dryMinute15SkyCode(row,finalHour)}else if(componentTotal>.001){rain*=scale;showers*=scale;snowfall*=scale}else if(finalHour?.temperature!=null&&finalHour.temperature<=1)snowfall=precipitation*SNOWFALL_CM_PER_MM;else rain=precipitation}
  // Ein Modellcode ist keine ortsfeste Beobachtung. Bei 0,0 mm bleibt eine Restwahrscheinlichkeit
  // sichtbar, aber die 90-Minuten-Karte darf daraus keinen Regen erzeugen oder ikonisieren.
  if(precipitation<=.005&&probability<30&&precipitationWeatherCode(code)){rain=0;showers=0;snowfall=0;code=dryMinute15SkyCode(row,finalHour)}
  const observedPrecipitationCode=Boolean(Math.max(0,(row.epoch-now)/60000)<=30&&precipitation>.005&&localPrecipitationCode(Number(anchorCode))&&(anchor?.precipitationPhenomenonObserved||anchor?.observed?.precipitation));if(observedPrecipitationCode)code=Math.round(Number(anchorCode));
  // Preserve absent optional cloud fields from precipitation-only products.
  // An unrelated amount/sky update must not turn absence into explicit NoData.
  const isDay=row.isDay??finalHour?.isDay,signal=reconcileForecastPrecipitation({precipitation,rain,showers,snowfall,precipitationComponentsAvailable:row.precipitationComponentsAvailable,probability,probabilityUnavailable,code,temperature:row.temperature??finalHour?.temperature,dewPoint:row.dewPoint??finalHour?.dewPoint,intervalSeconds:15*60,humidity:row.humidity??finalHour?.humidity,cloud:quarterCloud,lowCloud:quarterLowCloud,cape:finalHour?.cape,liftedIndex:finalHour?.liftedIndex,convectiveInhibition:finalHour?.convectiveInhibition,sunshineDuration:row.sunshineDuration??finalHour?.sunshineDuration,isDay,leadHours:(row.epoch-now)/3600000,observed:observedPrecipitationCode}),sunshineDuration=coherentSunshineDurationSeconds({valueSeconds:sunshineAfterSkyCorrection(row.sunshineDuration,row.cloud,quarterCloud),intervalSeconds:15*60,daylightSeconds:forecastIntervalDaylightSeconds(row.epoch,15*60,finalHour?.sunriseEpoch,finalHour?.sunsetEpoch),isDay,weatherCode:signal.code,precipitation:signal.precipitation,rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall,precipitationProbability:probabilityUnavailable?null:signal.probability,cloudCover:quarterCloud,lowCloudCover:quarterLowCloud}),next={...row,...(replacementSource?{precipitationAvailable:true,rucQuarterSourceLabel:replacementSource}:{}),...(Object.prototype.hasOwnProperty.call(row,'cloud')?{cloud:quarterCloud}:{}),...(Object.prototype.hasOwnProperty.call(row,'lowCloud')?{lowCloud:quarterLowCloud}:{}),precipitation:signal.precipitation,rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall,probability:signal.probability,code:signal.code,visibility:stateVisibility,ceiling:stateCeiling,nativeVisibilitySeconds:visibilityWeight?900:row.nativeVisibilitySeconds,nativeCeilingSeconds:ceilingWeight?900:row.nativeCeilingSeconds,precipitationPhenomenonObserved:observedPrecipitationCode,isDay:row.isDay??finalHour?.isDay,sunshineDuration};if(!replacementSource&&next.cloud===row.cloud&&next.lowCloud===row.lowCloud&&!visibilityWeight&&!ceilingWeight&&Math.abs(next.precipitation-row.precipitation)<.001&&Math.abs(next.probability-row.probability)<.1&&next.code===row.code&&next.sunshineDuration===row.sunshineDuration)return row;changed=true;return next
 });return changed?result:minutes15
}

export const RADAR_DIRECT_HORIZON_MINUTES=DIRECT_RADAR_HORIZON_MINUTES;
export const RADAR_TRANSITION_HORIZON_MINUTES=TRANSITION_RADAR_HORIZON_MINUTES;

function fusionLocalClockMinutes(value:string){const match=String(value||'').match(/T(\d{2}):(\d{2})/);return match?Number(match[1])*60+Number(match[2]):Number.NaN}
export function localForecastDayReferenceEpoch(hours:Hour[]){
 const candidates=hours.filter(hour=>Number.isFinite(Number(hour.epoch)));if(!candidates.length)return Number.NaN;
 return candidates.reduce((best,hour)=>{const bestClock=fusionLocalClockMinutes(best.time),clock=fusionLocalClockMinutes(hour.time),bestDistance=Number.isFinite(bestClock)?Math.abs(bestClock-720):Number.POSITIVE_INFINITY,distance=Number.isFinite(clock)?Math.abs(clock-720):Number.POSITIVE_INFINITY;return distance<bestDistance||distance===bestDistance&&hour.epoch<best.epoch?hour:best}).epoch;
}

/**
 * Assimiliert einen frischen Current-Wert als weiche Brücke in die kanonische
 * Stundenreihe. Der frühere Einpunkt-Ersatz erzeugte bei Beobachtungszeiten
 * zwischen zwei Stunden sichtbare Kerben: z. B. konnte ein Current-Wert von
 * 09:35 ausschließlich die 10-Uhr-Stunde versetzen. Jetzt wird zunächst der
 * Modellwert am echten Beobachtungszeitpunkt linear bestimmt. Die daraus
 * resultierende Abweichung gilt für beide Stunden, die den Messzeitpunkt
 * einschließen, und läuft davor/danach mit einer glatten S-Kurve aus.
 */
function currentTemperatureBridgeWeight(epoch:number,leftEpoch:number,rightEpoch:number){
 if(epoch>=leftEpoch&&epoch<=rightEpoch)return 1;
 const before=epoch<leftEpoch,distance=before?leftEpoch-epoch:epoch-rightEpoch,horizon=(before?120:180)*60000;if(distance>=horizon)return 0;
 const x=clamp(1-distance/horizon,0,1);return x*x*(3-2*x);
}
export function reconcileCurrentTemperatureObservation(hours:Hour[],temperature:number,observedAt=Date.now()){
 if(!hours.length||!Number.isFinite(temperature)||!Number.isFinite(observedAt))return hours;
 const valid=hours.map((hour,index)=>({hour,index,epoch:Number(hour.epoch)})).filter(row=>Number.isFinite(row.epoch)).sort((a,b)=>a.epoch-b.epoch);if(!valid.length)return hours;
 let nearest=valid[0],bestDistance=Math.abs(valid[0].epoch-observedAt),left:(typeof valid)[number]|undefined,right:(typeof valid)[number]|undefined;
 for(const row of valid){const distance=Math.abs(row.epoch-observedAt);if(distance<bestDistance){nearest=row;bestDistance=distance}if(row.epoch<=observedAt)left=row;if(row.epoch>=observedAt&&!right)right=row}
 if(bestDistance>90*60000)return hours;
 left=left&&observedAt-left.epoch<=90*60000?left:nearest;right=right&&right.epoch-observedAt<=90*60000?right:nearest;
 const leftEpoch=left.epoch,rightEpoch=right.epoch,leftTemperature=Number(left.hour.temperature),rightTemperature=Number(right.hour.temperature);if(!Number.isFinite(leftTemperature)||!Number.isFinite(rightTemperature))return hours;
 const span=Math.max(0,rightEpoch-leftEpoch),fraction=span>0?clamp((observedAt-leftEpoch)/span,0,1):0,modelAtObservation=leftTemperature+(rightTemperature-leftTemperature)*fraction,correction=temperature-modelAtObservation;if(Math.abs(correction)<.05)return hours;
 let changed=false;const result=hours.map(hour=>{const epoch=Number(hour.epoch);if(!Number.isFinite(epoch))return hour;const weight=currentTemperatureBridgeWeight(epoch,leftEpoch,rightEpoch);if(weight<=0)return hour;const shift=correction*weight,nextTemperature=Number(hour.temperature)+shift;if(!Number.isFinite(nextTemperature))return hour;changed=true;return withCanonicalUtci({...hour,temperature:nextTemperature,apparent:Number.isFinite(Number(hour.apparent))?Number(hour.apparent)+shift:hour.apparent})});return changed?result:hours;
}

export type ForecastHourFinalizationOptions={
 radar?:RadarNowcast|null;
 thunder?:ThunderstormNowcast|null;
 observedTemperature?:number;
 observedAt?:number;
 applyOperationalRadar?:boolean;
};
export type ForecastHourFinalization={hours:Hour[];radarApplied:boolean;thunderApplied:boolean;observationApplied:boolean;reconciled:boolean};
/**
 * Gemeinsame letzte MID-Prognosestufe für Ortsansicht, Events und weitere
 * standortbezogene Ableitungen. Damit gelten Nowcast-, Konvektiv-, Beobachtungs-
 * und Niederschlags-Plausibilisierung app-weit in derselben Reihenfolge.
 */
export function finalizeForecastHours(hours:Hour[],days:Day[],options:ForecastHourFinalizationOptions={}):ForecastHourFinalization{
 const radarHours=options.applyOperationalRadar===false?hours:applyOperationalNowcastHours(hours,options.radar),radarApplied=radarHours!==hours;
 const thunderHours=applyConvectiveNowcastHours(radarHours,options.thunder),thunderApplied=thunderHours!==radarHours;
 const observationHours=Number.isFinite(options.observedTemperature)?reconcileCurrentTemperatureObservation(thunderHours,Number(options.observedTemperature),Number.isFinite(options.observedAt)?Number(options.observedAt):Date.now()):thunderHours,observationApplied=observationHours!==thunderHours;
 const reconciledHours=withForecastVisibility(reconcileForecastHoursWithDays(observationHours,days));
 return{hours:reconciledHours,radarApplied,thunderApplied,observationApplied,reconciled:reconciledHours!==observationHours};
}
function cacheElevationKey(elevation?:number){const value=Number(elevation);return Number.isFinite(value)?String(Math.max(-500,Math.min(9000,Math.round(value)))):'auto'}
function cacheKey(lat:number,lon:number,elevation?:number,country?:string){return`${CACHE_PREFIX}${lat.toFixed(5)}:${lon.toFixed(5)}:e${cacheElevationKey(elevation)}:c${encodeURIComponent(String(country||'').trim().toUpperCase()||'AUTO')}`}
/** Aggregate generation is distinct from the model runs retained in sources. */
function fusionGenerationTime(value:ForecastFusionResult,maxAge:number,now=Date.now()){
 const raw=value.generatedAt,parts=typeof raw==='string'?raw.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/):null;
 if(!parts)return null;
 // Date.parse normalizes some impossible calendar dates; round-trip the civil part.
 const civil=`${parts[1]}.${(parts[2]?.slice(1)||'').padEnd(3,'0')}Z`,civilTime=Date.parse(civil),time=Date.parse(raw);
 if(!Number.isFinite(civilTime)||new Date(civilTime).toISOString()!==civil)return null;
 return Number.isFinite(now)&&Number.isFinite(time)&&time>=0&&time<=now&&now-time<=maxAge?time:null;
}
function readCache(lat:number,lon:number,elevation:number|undefined,maxAge=STALE_MS,country?:string){
 try{const value=readStoredJsonCache<ForecastFusionResult>(localStorage,cacheKey(lat,lon,elevation,country),maxAge);return value&&fusionGenerationTime(value,maxAge)!==null?{...value,cached:true} satisfies ForecastFusionResult:null}catch{return null}
}
function writeCache(lat:number,lon:number,elevation:number|undefined,value:ForecastFusionResult,time:number,country?:string){try{writeBoundedStorage(localStorage,cacheKey(lat,lon,elevation,country),{at:time,value},[CACHE_PREFIX,'mid:forecast-fusion:v10:','mid:forecast-fusion:v9:'],12,STALE_MS)}catch{}}

export async function loadForecastFusion(lat:number,lon:number,country:string|undefined,elevation:number|undefined,signal?:AbortSignal,forceRefresh=false):Promise<ForecastFusionResult|null>{
 if(signal?.aborted)throw signal.reason instanceof Error?signal.reason:new DOMException('Vorgang abgebrochen.','AbortError');
 const fresh=forceRefresh?null:readCache(lat,lon,elevation,FRESH_MS,country);if(fresh)return fresh;
 try{
  const value=await fetchWorkerJson<ForecastFusionResult>('forecast-fusion',{lat,lon,country,elevation:Number.isFinite(elevation)?Math.round(Number(elevation)):undefined,refresh:forceRefresh?1:undefined},{purpose:'general',signal,timeoutMs:24000,cache:forceRefresh?'no-store':'default',maxAgeMs:forceRefresh?0:FRESH_MS,staleIfErrorMs:STALE_MS,cacheKey:`forecast-fusion:${cacheKey(lat,lon,elevation,country)}`});
  if(signal?.aborted)throw signal.reason instanceof Error?signal.reason:new DOMException('Vorgang abgebrochen.','AbortError');
  if(value.schema!=='mid.forecast-fusion.v1'||!Array.isArray(value.days)||Number(value.version)<1)throw new Error('Ungültige Mehrquellen-Prognose.');
  const time=fusionGenerationTime(value,STALE_MS);if(time===null)throw new Error('Zeitbezug der Mehrquellen-Prognose ist ungültig oder abgelaufen.');
  // Zu viele Modelle fehlen nur vorübergehend: ein vollständiger Stand innerhalb seiner Gültigkeit bleibt maßgeblich.
  if(value.degraded)return readCache(lat,lon,elevation,STALE_MS,country)??value;
  writeCache(lat,lon,elevation,value,time,country);return value;
 }catch(error){
  if(signal?.aborted)throw error;
  return readCache(lat,lon,elevation,STALE_MS,country);
 }
}

function applyForecastFusionDayRows(baseDays:Day[],rows:ForecastFusionDay[]|undefined,active:boolean,hours:Hour[]=[]){
 if(!active||!rows?.length)return baseDays;
 const byDate=new Map(rows.map(day=>[day.date,day]));let changed=false;
 const result=baseDays.map(day=>{
  const fused=byDate.get(day.date);if(!fused?.applied||typeof fused.confidence!=='number'||!Number.isFinite(fused.confidence)||fused.confidence<48||fused.confidence>100)return day;
  const localReference=localForecastDayReferenceEpoch(hours.filter(hour=>hour.time.startsWith(day.date))),leadHours=Number.isFinite(localReference)?(localReference-Date.now())/3600000:undefined;
  const max=fused.max,min=fused.min,precipitation=Number(fused.precipitation);
  const wind=typeof fused.wind==='number'&&Number.isFinite(fused.wind)&&fused.wind>=0?fused.wind:day.wind,gust=typeof fused.gust==='number'&&Number.isFinite(fused.gust)&&fused.gust>=0?(Number.isFinite(wind)?Math.max(wind,fused.gust):fused.gust):day.gust;
  if(typeof fused.precipitation!=='number'||!Number.isFinite(fused.precipitation)||fused.precipitation<0||![max,min,precipitation].every(Number.isFinite)||max<min)return day;
  const component=(value:unknown,fallback:number|undefined)=>typeof value==='number'&&Number.isFinite(value)&&value>=0?value:fallback;
  const rain=component(fused.rain,day.rain),showers=component(fused.showers,day.showers),snowfall=component(fused.snowfall,day.snowfall),precipitationHours=component(fused.precipitationHours,day.precipitationHours);
  const fusedCode=Number.isFinite(Number(fused.code))?Math.round(Number(fused.code)):day.code,precipitationSignal=reconcileForecastPrecipitation({precipitation:Math.max(0,precipitation),rain,showers,snowfall,probability:day.probability,probabilityUnavailable:missingForecastProbability(day),code:fusedCode,leadHours});
  changed=true;
  return{...day,max,min,precipitationAvailable:true,precipitation:precipitationSignal.precipitation,rain:rain===undefined?undefined:precipitationSignal.rain,showers:showers===undefined?undefined:precipitationSignal.showers,snowfall:snowfall===undefined?undefined:precipitationSignal.snowfall,precipitationHours,probability:day.probability,probabilitySource:day.probabilitySource,probabilityMemberCount:day.probabilityMemberCount,probabilityWindows:day.probabilityWindows,probabilitySignificant:day.probabilitySignificant,code:precipitationSignal.code,wind,gust,sunshineDuration:day.sunshineDuration,sunshineDurationMeta:day.sunshineDurationMeta,weatherSourceId:fused.weatherSourceId??day.weatherSourceId,weatherSourceLabel:fused.weatherSourceLabel??day.weatherSourceLabel};
 });
 return changed?result:baseDays;
}
export function applyForecastFusionDays(baseDays:Day[],fusion:ForecastFusionResult|null|undefined,hours:Hour[]=[]){return applyForecastFusionDayRows(baseDays,fusion?.days,Boolean(fusion?.active),hours)}
export function applyForecastFusionModelDays(baseDays:Day[],fusion:ForecastFusionResult|null|undefined,hours:Hour[]=[]){return applyForecastFusionDayRows(baseDays,fusion?.modelDays,Boolean(fusion?.active),hours)}

function precipitationParts(hour:Hour,target:number){
 const precipitation=Math.max(0,target),current=Math.max(0,hour.precipitation),sum=componentWaterEquivalent(Math.max(0,hour.rain),Math.max(0,hour.showers),Math.max(0,hour.snowfall));
 if(sum>.001){const scale=precipitation/sum;return{precipitation,rain:Math.max(0,hour.rain*scale),showers:Math.max(0,hour.showers*scale),snowfall:Math.max(0,hour.snowfall*scale)}}
 if(precipitation<=current+.001)return{precipitation,rain:hour.rain,showers:hour.showers,snowfall:hour.snowfall};
 return hour.temperature<=1?{precipitation,rain:0,showers:0,snowfall:precipitation*SNOWFALL_CM_PER_MM}:{precipitation,rain:precipitation,showers:0,snowfall:0};
}

function nearestFusionHour<T extends {epoch:number}>(hours:T[],epoch:number){let best:T|undefined,distance=Infinity;for(const hour of hours){const delta=Math.abs(Number(hour.epoch)-epoch);if(delta<distance){best=hour;distance=delta}}return distance<=35*60000?best:undefined}
function blendToward(base:number,target:unknown,strength:number,cap:number){if(!Number.isFinite(base)||typeof target!=='number'||!Number.isFinite(target)||!Number.isFinite(strength)||strength<=0||strength>1||!Number.isFinite(cap)||cap<0)return base;return base+clamp(target-base,-cap,cap)*strength}
function mosmixValueAvailable(value:unknown,nonnegative=false):value is number{return typeof value==='number'&&Number.isFinite(value)&&(!nonnegative||value>=0)}

function precipitationWeatherCode(code:number){const value=Math.round(Number(code));return(value>=50&&value<=94)||[95,96,97,99].includes(value)}
function forecastIntervalDaylightSeconds(epoch:number,intervalSeconds:number,sunriseEpoch?:number,sunsetEpoch?:number){if(!Number.isFinite(sunriseEpoch)||!Number.isFinite(sunsetEpoch)||Number(sunsetEpoch)<=Number(sunriseEpoch))return undefined;const start=epoch-Math.max(60,intervalSeconds)*1000;return Math.max(0,(Math.min(epoch,Number(sunsetEpoch))-Math.max(start,Number(sunriseEpoch)))/1000)}
function drySkyCode(hour:Hour){
 const code=Math.round(Number(hour.code));if([45,48].includes(code))return code;
 const cloudValue=hour.cloud,cloud=finiteVisibilityScalar(cloudValue)??Number.NaN;if(!Number.isFinite(cloud))return hour.isDay?2:1;
 if(cloud<6.25)return 0;if(cloud<43.75)return 1;if(cloud<81.25)return 2;return 3;
}
function dryMinute15SkyCode(row:Minute15,reference:Hour|undefined){
 return drySkyCode({code:reference?.code??row.code,cloud:reference?.cloud,isDay:row.isDay??reference?.isDay??true} as Hour);
}

// Full-day coverage is verified against the actual local epoch calendar in fullCalendarForecastDay.

/**
 * Eine Tagesaggregation darf keine bislang nicht vorhandene Niederschlagsstunde
 * erfinden. Für vollständig vorhandene Stundenreihen wird deshalb ausschließlich
 * aus den finalen kohärenten Stunden in den Tageskopf aggregiert – nie umgekehrt.
 */
function reconcileForecastHourPrecipitation(hour:Hour){
 const probabilityUnavailable=missingForecastProbability(hour);
 const signal=reconcileForecastPrecipitation({...hour,probabilityUnavailable,
  cloud:hour.cloud,lowCloud:hour.lowCloud,humidity:hour.humidity,cape:hour.cape,liftedIndex:hour.liftedIndex,convectiveInhibition:hour.convectiveInhibition,sunshineDuration:hour.sunshineDuration,isDay:hour.isDay,leadHours:(hour.epoch-Date.now())/3600000});
 const sunshineDuration=coherentSunshineDurationSeconds({valueSeconds:hour.sunshineDuration,intervalSeconds:3600,daylightSeconds:forecastIntervalDaylightSeconds(hour.epoch,3600,hour.sunriseEpoch,hour.sunsetEpoch),isDay:hour.isDay,weatherCode:signal.code,precipitation:signal.precipitation,rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall,precipitationProbability:probabilityUnavailable?null:signal.probability,cloudCover:hour.cloud,lowCloudCover:hour.lowCloud});
 if(signal.precipitation===hour.precipitation&&signal.rain===hour.rain&&signal.showers===hour.showers&&signal.snowfall===hour.snowfall&&signal.probability===hour.probability&&signal.code===hour.code&&sunshineDuration===hour.sunshineDuration)return hour;
 return{...hour,precipitation:signal.precipitation,rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall,probability:signal.probability,code:signal.code,sunshineDuration};
}

export function reconcileForecastHoursWithDays(hours:Hour[],_days:Day[]){
 if(hours.length===0)return hours;
 // Letzte gemeinsame Forecast-Stufe: Auch Signale, die nach dem ursprünglichen
 // API-Mapping durch Modellbündel, Wetterzwilling oder Nowcast entstanden sind,
 // werden nochmals mit Horizont, Bewölkung und Niederschlagsart abgeglichen.
 const normalized=hours.map(reconcileForecastHourPrecipitation);
 return normalized.some((hour,index)=>hour!==hours[index])?normalized:hours;
}

function dryAdjustedHour(hour:Hour,probability:number,precipitation:number){
 const probabilityUnavailable=missingForecastProbability(hour),dry=!probabilityUnavailable&&probability<=12&&precipitation<=.05,parts=precipitationParts(hour,dry?0:precipitation),code=dry&&precipitationWeatherCode(hour.code)?drySkyCode(hour):hour.code,signal=reconcileForecastPrecipitation({...parts,precipitationComponentsAvailable:hour.precipitationComponentsAvailable,probability,probabilityUnavailable,code,cloud:hour.cloud,lowCloud:hour.lowCloud,humidity:hour.humidity,cape:hour.cape,liftedIndex:hour.liftedIndex,convectiveInhibition:hour.convectiveInhibition,sunshineDuration:hour.sunshineDuration,isDay:hour.isDay,leadHours:(hour.epoch-Date.now())/3600000});
 return{...hour,precipitation:signal.precipitation,rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall,probability:signal.probability,code:signal.code};
}

type GroundLayerState='saturated'|'moist'|'normal'|'dry'|'very-dry';
function groundLayerState(hour:Hour){
 const humidityRaw=Number(hour.humidity),dewSpread=Number.isFinite(hour.temperature)&&Number.isFinite(hour.dewPoint)?Math.max(0,Number(hour.temperature)-Number(hour.dewPoint)):Number.NaN,humidity=Number.isFinite(humidityRaw)?clamp(humidityRaw,0,100):Number.isFinite(dewSpread)?dwdHumidityFromDewPoint(Number(hour.temperature),Number(hour.dewPoint))??Number.NaN:Number.NaN;
 if(Number.isFinite(humidity)&&humidity>=94||Number.isFinite(dewSpread)&&dewSpread<=.8)return{saturation:1,state:'saturated' as GroundLayerState,humidity,dewSpread};
 if(Number.isFinite(humidity)&&humidity>=84||Number.isFinite(dewSpread)&&dewSpread<=2.2)return{saturation:.92,state:'moist' as GroundLayerState,humidity,dewSpread};
 if(Number.isFinite(humidity)&&humidity>=72||Number.isFinite(dewSpread)&&dewSpread<=4.5)return{saturation:.82,state:'normal' as GroundLayerState,humidity,dewSpread};
 if(Number.isFinite(humidity)&&humidity>=60||Number.isFinite(dewSpread)&&dewSpread<=7)return{saturation:.7,state:'dry' as GroundLayerState,humidity,dewSpread};
 return{saturation:.58,state:'very-dry' as GroundLayerState,humidity,dewSpread};
}
function convectivePersistenceFactor(hour:Hour,blend:RadarTargetBlend,leadMinutes:number){
 const showers=Math.max(0,Number(hour.showers)||0),rain=Math.max(0,Number(hour.rain)||0),snowfall=Math.max(0,Number(hour.snowfall)||0),precipitation=Math.max(.01,Number(hour.precipitation)||componentWaterEquivalent(rain,showers,snowfall)),convectiveShare=showers/precipitation,cape=Math.max(0,Number(hour.cape)||0),siteSupport=clamp(Number(blend.siteSupport)||0,0,1);
 let factor=1;
 if((convectiveShare>=.35||cape>=250)&&leadMinutes>20)factor*=siteSupport>=.75?.96:siteSupport>=.5?.9:.82;
 if((convectiveShare>=.55||cape>=500)&&leadMinutes>55)factor*=siteSupport>=.6?.9:.8;
 if((blend.interrupted||siteSupport<.3)&&leadMinutes>25)factor*=.88;
 if(snowfall>.01||Number(hour.temperature)<=1)factor=Math.min(1,factor+.06);
 return clamp(factor,.72,1);
}
function refineOperationalRadarBlend(hour:Hour,radar:RadarNowcast,blend:RadarTargetBlend,leadMinutes:number){
 if(blend.mode==='dry'||blend.radarWeight===0&&blend.radarAmount===undefined)return blend;
 const layer=groundLayerState(hour),
  lowCloudValue=hour.lowCloud,
  cloudValue=hour.cloud,
  lowCloudRaw=finiteVisibilityScalar(lowCloudValue)??Number.NaN,
  cloudRaw=finiteVisibilityScalar(cloudValue)??Number.NaN,
  lowCloud=Number.isFinite(lowCloudRaw)?clamp(lowCloudRaw,0,100):Number.NaN,
  cloud=Number.isFinite(cloudRaw)?clamp(cloudRaw,0,100):Number.NaN,
  snowAware=Math.max(0,Number(hour.snowfall)||0)>.01||Number(hour.temperature)<=1,
  lowCloudBonus=lowCloud>=65?.05:cloud>=88?.03:0,
  evaporationGuard=layer.state==='very-dry'&&Number.isFinite(lowCloud)&&Number.isFinite(cloud)&&lowCloud<25&&cloud<60&&!snowAware ? .92 : 1,
  rateConfidenceGuard=radar.rateUncertain ? .92 : radar.rateApproximate ? .96 : 1,
  groundFactor=clamp(layer.saturation+lowCloudBonus,snowAware ? .62 : .55,1),
  persistenceFactor=convectivePersistenceFactor(hour,blend,leadMinutes),
  amountFactor=clamp(groundFactor*persistenceFactor*evaporationGuard*rateConfidenceGuard,snowAware ? .62 : .5,1),
  probabilityFactor=clamp(1-(1-amountFactor)*.42,.68,1);
 const baseAmount=Math.max(0,Number(hour.precipitation)||0)*(1-clamp(blend.radarWeight,0,1)),amountIncrement=blend.amount-baseAmount,amount=amountIncrement>0?baseAmount+amountIncrement*amountFactor:blend.amount;
 const baseProbability=clamp(Number(hour.probability)||0,0,100)*(1-clamp(blend.probabilityWeight,0,1)),probabilityIncrement=blend.probability-baseProbability,probability=probabilityIncrement>0?baseProbability+probabilityIncrement*probabilityFactor:blend.probability;
 return{...blend,amount:Math.max(0,amount),probability:clamp(probability,0,100)};
}

// An incomplete remote precipitation bundle must not be reconciled into artificial dry values.
// Keep the canonical local hour (including availability flags) unless all required fields are proven numeric.
function fusionWeatherBundleAdmissible(weather:ForecastWeatherBundleHour|undefined):weather is ForecastWeatherBundleHour{
 return Boolean(weather&&[weather.precipitation,weather.rain,weather.showers,weather.snowfall].every(value=>typeof value==='number'&&Number.isFinite(value)&&value>=0)&&typeof weather.probability==='number'&&Number.isFinite(weather.probability)&&weather.probability>=0&&weather.probability<=100&&typeof weather.code==='number'&&Number.isInteger(weather.code)&&weather.code>=0&&weather.code<=99);
}

// Preserve layer provenance: only an unchanged, same-slot Best-Match sky may borrow
// fields omitted by the worker. A replacement/rapid update must not inherit stale layers.
function fusionCloudFields(hour:Hour,weather:ForecastWeatherBundleHour){
 const percent=(value:unknown):number|undefined=>typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=100?value:undefined;
 const sameSourceSlot=weather.sourceId==='best_match'&&(hour.weatherSourceId??'best_match')==='best_match'&&weather.sourceRole!=='repair'&&weather.sourceRole!=='rapid-update'&&weather.epoch===hour.epoch;
 const total=percent(weather.cloud)??(sameSourceSlot&&weather.cloud==null?percent(hour.cloud):undefined);
 const unchangedLayer=(incoming:unknown,previous:unknown)=>incoming==null||(percent(incoming)!==undefined&&percent(incoming)===percent(previous));
 const sameSky=sameSourceSlot&&total!==undefined&&total===percent(hour.cloud)&&unchangedLayer(weather.lowCloud,hour.lowCloud)&&unchangedLayer(weather.midCloud,hour.midCloud)&&unchangedLayer(weather.highCloud,hour.highCloud);
 // Provider layer and total fields can have different vertical/diagnostic semantics
 // (e.g. IFS025 derives clouds from pressure-level humidity). Preserve explicit
 // valid layer values; do not infer, clip or silently drop them using the total.
 const layer=(incoming:unknown,previous:unknown)=>percent(incoming==null&&sameSky?previous:incoming);
 return{cloud:total??Number.NaN,lowCloud:layer(weather.lowCloud,hour.lowCloud)??Number.NaN,midCloud:layer(weather.midCloud,hour.midCloud),highCloud:layer(weather.highCloud,hour.highCloud)};
}

export function applyForecastFusionHours(hours:Hour[],baseDays:Day[],fusedDays:Day[],fusion?:ForecastFusionResult|null){
 if(hours.length===0||fusion&&fusion.active!==true)return hours;
 const mosmixHours=Array.isArray(fusion?.hours)?fusion.hours:[],weatherHours=Array.isArray(fusion?.weatherHours)?fusion.weatherHours:[],mosmixQuality=clamp(Number(fusion?.mosmix?.quality)||0,0,1),mosmixUsable=mosmixFusionUsable(fusion),baseByDate=new Map(baseDays.map(day=>[day.date,day])),fusedByDate=new Map(fusedDays.map(day=>[day.date,day])),orderedAdjustmentDates=baseDays.map(day=>day.date).filter(date=>fusedByDate.has(date)).sort();
 const dayAdjustments=new Map<string,HourlyDayFusionAdjustment>();
 for(const date of orderedAdjustmentDates){const adjustment=dayFusionAdjustment(baseByDate.get(date),fusedByDate.get(date));if(adjustment)dayAdjustments.set(date,adjustment)}
 // modelDays already separates the independent day consensus from MOSMIX.
 // Never feed the MOSMIX-bearing daily result into a parameter corrected hourly.
 const modelAdjustments=new Map(dayAdjustments),mosmixDates=new Set((fusion?.days??[]).filter(row=>row.mosmixApplied).map(row=>row.date));
 // A missing model correction is the identity endpoint, not a calendar hole:
 // otherwise a valid neighboring correction would jump at local midnight.
 for(const date of mosmixDates)if(dayAdjustments.has(date))modelAdjustments.set(date,{temperatureScale:1,temperatureOffset:0,windScale:1,gustScale:1});
 for(const row of fusion?.active?fusion.modelDays??[]:[]){if(!dayAdjustments.has(row.date)||!mosmixDates.has(row.date)||!row.applied||!Number.isFinite(row.confidence)||row.confidence<48||![row.max,row.min].every(Number.isFinite)||row.max<row.min||typeof row.precipitation!=='number'||!Number.isFinite(row.precipitation)||row.precipitation<0)continue;const adjustment=dayFusionAdjustment(baseByDate.get(row.date),row);if(adjustment)modelAdjustments.set(row.date,adjustment)}
 let changed=false;
 const now=Date.now(),result=hours.map(hour=>{
  if(hour.epoch<now-3600000)return hour;
  const date=hour.time.slice(0,10);let next=hour;
  const weather=nearestFusionHour(weatherHours,hour.epoch),admissible=fusionWeatherBundleAdmissible(weather);
  // A shifted bundle cannot supply hourly amounts or corroborate optional cloud layers.
  if(admissible&&weather.epoch!==hour.epoch){
   if(next.midCloud!==undefined||next.highCloud!==undefined){next={...next,midCloud:undefined,highCloud:undefined};changed=true}
  }else if(admissible){
   const signal=reconcileForecastPrecipitation({precipitation:weather.precipitation,rain:weather.rain,showers:weather.showers,snowfall:weather.snowfall,probability:weather.probability,code:weather.code,cloud:weather.cloud,lowCloud:weather.lowCloud,humidity:Number.isFinite(weather.humidity)?Number(weather.humidity):hour.humidity,cape:weather.cape,liftedIndex:Number.isFinite(weather.liftedIndex)?Number(weather.liftedIndex):hour.liftedIndex,convectiveInhibition:Number.isFinite(weather.convectiveInhibition)?Number(weather.convectiveInhibition):hour.convectiveInhibition,sunshineDuration:weather.sunshineDuration,isDay:hour.isDay,leadHours:(hour.epoch-now)/3600000});
   const repaired=weather.sourceRole==='repair'||weather.sourceId!=='best_match';
   // Der Wetter-/Niederschlagszustand bleibt vollständig: Menge, Phase, Wahrscheinlichkeit, Code und relevante Wolken-/Konvektionsfelder wechseln nur als kohärentes Bündel.
   next={...next,precipitationAvailable:true,precipitationComponentsAvailable:{rain:true,showers:true,snowfall:true},probabilityAvailable:true,precipitation:signal.precipitation,rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall,probability:signal.probability,code:signal.code,...fusionCloudFields(next,weather),providerVisibility:next.providerVisibility===undefined?undefined:[45,48].includes(Math.round(signal.code))?900:Number.isFinite(weather.visibility)?Number(weather.visibility):next.providerVisibility,visibility:next.providerVisibility===undefined&&Number.isFinite(weather.visibility)?Number(weather.visibility):next.visibility,ceiling:Number.isFinite(weather.rucCeilingM)?Number(weather.rucCeilingM):next.ceiling,ceilingSourceLabel:Number.isFinite(weather.rucCeilingM)?'DWD ICON-D2-RUC · CEILING':next.ceilingSourceLabel,freezingLevel:Number.isFinite(weather.rucFreezingLevelM)?Number(weather.rucFreezingLevelM):next.freezingLevel,snowline:Number.isFinite(weather.rucSnowlineM)?Number(weather.rucSnowlineM):next.snowline,surfaceTemperature:Number.isFinite(weather.rucSurfaceTemperatureC)?Number(weather.rucSurfaceTemperatureC):next.surfaceTemperature,snowDepth:Number.isFinite(weather.rucSnowDepthM)?Number(weather.rucSnowDepthM):next.snowDepth,cape:Number.isFinite(weather.cape)?Number(weather.cape):next.cape,sunshineDuration:boundedSunshineSeconds(weather.sunshineDuration,3600)??sunshineAfterSkyCorrection(next.sunshineDuration,next.cloud,Number.isFinite(weather.cloud)?weather.cloud:next.cloud),weatherSourceId:weather.sourceId,weatherSourceLabel:weather.sourceLabel,weatherBundleKind:repaired?'coherent-model':'best-match'};changed=true;
  }
  const leadHours=(hour.epoch-now)/3600000,candidate=mosmixUsable&&leadHours>=-.5&&!(leadHours>168)?nearestFusionHour(mosmixHours,hour.epoch):undefined,mosmix=candidate&&([candidate.temperature,candidate.dewPoint,candidate.humidity,candidate.pressure].some(value=>mosmixValueAvailable(value))||mosmixValueAvailable(candidate.wind,true)||mosmixValueAvailable(candidate.gust,true))?candidate:undefined;
  const adjustment=temporalDayFusionAdjustment(hour.time,date,orderedAdjustmentDates,dayAdjustments),modelAdjustment=temporalDayFusionAdjustment(hour.time,date,orderedAdjustmentDates,modelAdjustments);
  if(!adjustment&&!modelAdjustment&&!mosmix)return next===hour?hour:withCanonicalUtci(next);
  const temperatureAdjustment=mosmixValueAvailable(mosmix?.temperature)?modelAdjustment:adjustment,windAdjustment=mosmixValueAvailable(mosmix?.wind,true)?modelAdjustment:adjustment,gustAdjustment=mosmixValueAvailable(mosmix?.gust,true)?modelAdjustment:adjustment;
  const dayTemperature=temperatureAdjustment?next.temperature*temperatureAdjustment.temperatureScale+temperatureAdjustment.temperatureOffset:next.temperature,dayWind=windAdjustment?next.wind*windAdjustment.windScale:next.wind,dayGust=gustAdjustment?next.gust*gustAdjustment.gustScale:next.gust;
  const leadStrength=mosmixHourlyLeadStrength(leadHours),strength=(field:MosmixContributionField)=>leadStrength*MOSMIX_SHARE[field]*mosmixFieldQuality(mosmix,field,mosmixQuality),temperature=blendToward(dayTemperature,mosmix?.temperature,strength('temperature'),3),wind=Math.max(0,blendToward(dayWind,mosmixValueAvailable(mosmix?.wind,true)?mosmix.wind:undefined,strength('wind'),7)),gustRaw=blendToward(dayGust,mosmixValueAvailable(mosmix?.gust,true)?mosmix.gust:undefined,strength('gust'),10),gust=Number.isFinite(wind)&&Number.isFinite(gustRaw)?Math.max(wind,gustRaw):gustRaw;
  const moisture=temperature!==next.temperature&&Number.isFinite(temperature)?forecastTemperatureMoisture(next,temperature):next;
  const rawDewPoint=blendToward(moisture.dewPoint,mosmix?.dewPoint,strength('dewPoint'),4),dewPoint=Number.isFinite(temperature)?Math.min(temperature,rawDewPoint):rawDewPoint,derivedHumidity=dwdHumidityFromDewPoint(temperature,dewPoint),humidity=derivedHumidity??blendToward(moisture.humidity,mosmix?.humidity,leadStrength*.55*mosmixFieldQuality(mosmix,'humidity',mosmixQuality),18),pressure=blendToward(next.pressure,mosmix?.pressure,strength('pressure'),5);
  if(Object.is(temperature,next.temperature)&&Object.is(wind,next.wind)&&Object.is(gust,next.gust)&&Object.is(dewPoint,next.dewPoint)&&Object.is(humidity,next.humidity)&&Object.is(pressure,next.pressure))return next===hour?hour:withCanonicalUtci(next);
  changed=true;return withCanonicalUtci({...next,temperature,apparent:Number.isFinite(next.apparent)?next.apparent+temperature-next.temperature:Number.NaN,humidity,dewPoint,pressure,wind,gust});
 });
 return withForecastVisibility(changed?result:hours);
}

export type DryRadarNowcastProbabilityBlend={probability:number;radarWeight:number;radarProbability:number};
export function dryRadarNowcastProbability(modelProbability:number,radar:RadarNowcast|null|undefined,leadMinutes=0,targetEpoch=Date.now()+leadMinutes*60000,intervalMinutes=60):DryRadarNowcastProbabilityBlend|null{
 const nonnegative=(value:unknown):value is number=>typeof value==='number'&&Number.isFinite(value)&&value>=0;
 // An absent or malformed aggregate is not an evidenced dry radar signal.
 // A summary is never a substitute for complete native target-window evidence.
 if(!radar||radar.source==='model'||radar.coverage!==true||!nonnegative(modelProbability)||modelProbability>100||!nonnegative(radar.radarProbability)||radar.radarProbability>100||!nonnegative(radar.currentRate)||!nonnegative(radar.peakRate)||!Number.isFinite(leadMinutes)||(radar.arrivalMinutes!==undefined&&!nonnegative(radar.arrivalMinutes)))return null;
 const evidence=radarIntervalEvidence(radar,targetEpoch,intervalMinutes);if(!evidence.complete||evidence.frames.some(frame=>radarFrameClass(frame,radar)!=='dry'||frame.rate>.08||frame.amountMm!==undefined&&frame.amountMm>.08*5/60))return null;
 const radarProbability=radar.radarProbability,hasArrival=radar.arrivalMinutes!==undefined,arrival=radar.arrivalMinutes??Number.POSITIVE_INFINITY,rate=Math.max(radar.currentRate,radar.peakRate),dryHorizon=radar.quality==='high'?180:radar.quality==='medium'?150:120,dryThreshold=radar.quality==='high'?12:radar.quality==='medium'?8:4,drySignal=radarProbability<=dryThreshold&&rate<=.08&&(!hasArrival||arrival>dryHorizon),minutes=Math.max(0,leadMinutes);
 if(!drySignal||minutes>dryHorizon)return null;
 const directFactor=minutes<=120?clamp(1-minutes/180,.33,1):clamp(1-(minutes-120)/Math.max(1,dryHorizon-120),0,.33),radarWeight=(radar.quality==='high'?.94:radar.quality==='medium'?.82:.58)*directFactor,safeModelProbability=modelProbability,probability=safeModelProbability<=5&&radarProbability<=5?0:clamp(safeModelProbability*(1-radarWeight)+radarProbability*radarWeight,0,100);
 return{probability,radarWeight,radarProbability};
}


export function applyOperationalNowcastHours(hours:Hour[],radar:RadarNowcast|null|undefined){
 if(!radar||radar.source==='model'||radar.coverage===false||hours.length===0)return hours;
 const now=Date.now();let changed=false;
 const result=hours.map(hour=>{
  const minutes=(hour.epoch-now)/60000;if(minutes<-30||minutes>RADAR_TRANSITION_HORIZON_MINUTES)return hour;
  // Beyond direct radar coverage only PoP may change. There is no model PoP to blend here.
  if(minutes>RADAR_DIRECT_HORIZON_MINUTES&&missingForecastProbability(hour))return hour;
  const dryBlend=dryRadarNowcastProbability(hour.probability,radar,Math.max(0,minutes),hour.epoch,60);
  if(dryBlend){
   const precipitation=minutes<=RADAR_DIRECT_HORIZON_MINUTES&&hour.precipitation<=.6?hour.precipitation*(1-dryBlend.radarWeight):hour.precipitation,adjusted=dryAdjustedHour(hour,dryBlend.probability,precipitation<.04?0:precipitation);
   if(adjusted.code===hour.code&&Math.abs(adjusted.probability-hour.probability)<.1&&Math.abs(adjusted.precipitation-hour.precipitation)<.01)return hour;
   changed=true;return adjusted;
  }
  const blend=blendRadarAtTarget({radar,targetEpoch:hour.epoch,intervalMinutes:60,modelAmount:hour.precipitation,modelProbability:hour.probability,now});
  if(!blend)return hour;
  const refinedBlend=refineOperationalRadarBlend(hour,radar,blend,Math.max(0,minutes));
  const adjusted=dryAdjustedHour(hour,refinedBlend.probability,refinedBlend.amount),next=refinedBlend.mode==='direct'?{...adjusted,weatherBundleKind:'nowcast' as const}:adjusted;
  if(next.code===hour.code&&Math.abs(next.probability-hour.probability)<.1&&Math.abs(next.precipitation-hour.precipitation)<.01)return hour;
  changed=true;return next;
 });
 return changed?result:hours;
}


/**
 * MID symbol significance, not a WMO hazard scale. Preserve the existing order:
 * thunderstorm, freezing precipitation, supported hail/ice pellets, then
 * heavy, moderate and slight precipitation (wintry before liquid), drizzle, fog, cloud.
 * Equivalent intensity variants share a rank, never a phase/code. For 87/88 and
 * 93/94 use the corresponding wintry ranks without resolving the ambiguous phase;
 * 91/92 reflect current rain, not the preceding thunderstorm. 98 is not a wet code.
 * https://ci.codes.wmo.int/bufr4/codeflag/_0-20-003
 */
const WEATHER_CODE_SIGNIFICANCE=[
 [99],[96],[97],[95],[67],[66],[57],[56],[89,90,79],
 [75,74],[86,88],[84,94],[82],[65,64],[73,72],[69],[81],[63,62,59,92],
 [85,87],[71,70],[83,93],[68],[80],[61,60,58,91],[77,76,78],
 [55,54],[53,52],[51,50],[48],[45],[3],[2],[1],[0],
];
const WEATHER_CODE_RANK=new Map(WEATHER_CODE_SIGNIFICANCE.flatMap((codes,rank)=>codes.map(code=>[code,rank] as const)));
/** Lower is more significant; unknown codes come last. Shared by hourly and day symbols. */
export const weatherCodeRank=(code:number)=>WEATHER_CODE_RANK.get(Math.round(code))??WEATHER_CODE_SIGNIFICANCE.length;

function dailyWeatherCodeFromHours(hours:Hour[]){
 const wet=hours.filter(hour=>precipitationWeatherCode(hour.code)&&(hour.precipitation>=.01||hour.rain>=.01||hour.showers>=.01||hour.snowfall>=.01));
 if(wet.length){
  return[...wet].sort((a,b)=>{const rank=weatherCodeRank(a.code)-weatherCodeRank(b.code);if(rank)return rank;return(b.probability+b.precipitation*8)-(a.probability+a.precipitation*8)})[0].code;
 }
 const daylight=hours.filter(hour=>hour.isDay),sample=daylight.length?daylight:hours,clouds=sample.filter(hour=>hour.cloud!==null&&hour.cloud!==undefined&&String(hour.cloud).trim()!=='').map(hour=>Number(hour.cloud)).filter(Number.isFinite),meanCloud=clouds.length?clouds.reduce((sum,value)=>sum+value,0)/clouds.length:Number.NaN;
 if(!Number.isFinite(meanCloud))return 3;if(meanCloud<6.25)return 0;if(meanCloud<43.75)return 1;if(meanCloud<81.25)return 2;return 3;
}

// Calm hours have a zero vector even without a direction. A missing direction
// during nonzero flow makes the direction of the full-day vector unknown.
function calendarWindDirection(hours:Hour[]):number{
 let x=0,y=0,total=0;
 for(const {wind,direction} of hours){
  if(!Number.isFinite(wind)||wind<0)return NaN;
  if(wind===0)continue;
  if(!Number.isFinite(direction)||direction<0||direction>360)return NaN;
  const radians=direction*Math.PI/180;
  x+=wind*Math.cos(radians);y+=wind*Math.sin(radians);total+=wind;
 }
 // Reject the zero resultant, including floating-point residue of opposite flows.
 return total>0&&Math.hypot(x,y)>total*1e-12?(Math.atan2(y,x)*180/Math.PI+360)%360:NaN;
}
export function reconcileForecastDaysWithHours(days:Day[],hours:Hour[]){
 if(days.length===0||hours.length===0)return days;
 const now=Date.now(),timezone=hours.find(hour=>hour.timezone)?.timezone||'UTC',displayHours=precipitationPresentationHours(hours),hoursByDate=new Map<string,Hour[]>();
 for(const hour of displayHours){const date=hour.time.slice(0,10),bucket=hoursByDate.get(date);if(bucket)bucket.push(hour);else hoursByDate.set(date,[hour])}
 let changed=false;
 const result=days.map(day=>{
  const relevant=hoursByDate.get(day.date);if(!relevant?.length)return day;
  // Local calendar boundaries are epoch-based: 23/24/25 h, no 18-hour shortcut.
  // The end-stamped value at the following local midnight must exist as well.
  const completeCoverage=fullCalendarDayHourlyPrecipitationCoverage(day.date,timezone,relevant,hours);
  const temperatures=relevant.map(hour=>Number(hour.temperature)).filter(Number.isFinite);
  const hourlyMax=temperatures.length?Math.max(...temperatures):Number.NaN,hourlyMin=temperatures.length?Math.min(...temperatures):Number.NaN;
  const max=completeCoverage&&Number.isFinite(hourlyMax)?hourlyMax:Number.isFinite(hourlyMax)?Math.max(day.max,hourlyMax):day.max;
  const min=completeCoverage&&Number.isFinite(hourlyMin)?hourlyMin:Number.isFinite(hourlyMin)?Math.min(day.min,hourlyMin):day.min;
  // Incomplete hours must never replace a complete provider day with the remainder from now.
  // If every hour is present, reconcile the genuinely full 00:00-to-midnight day.
  const sum=(field:'precipitation'|'rain'|'showers'|'snowfall')=>relevant.reduce((total,hour)=>total+Math.max(0,Number(hour[field])||0),0);
  const precipitation=completeCoverage?sum('precipitation'):day.precipitation;
  const sumComponent=(field:'rain'|'showers'|'snowfall')=>completeCoverage&&relevant.every(hour=>hour.precipitationComponentsAvailable?.[field]!==false&&typeof hour[field]==='number'&&Number.isFinite(hour[field])&&hour[field]>=0)?sum(field):day[field];
  const rain=sumComponent('rain'),showers=sumComponent('showers'),snowfall=sumComponent('snowfall');
  const hourlyProbability=Math.max(0,...relevant.map(hour=>clamp(Number(hour.probability)||0,0,100)));
  const probabilityCoverage=completeCoverage&&relevant.every(hour=>!missingForecastProbability(hour));
  const probability=day.probabilitySource==='ensemble-members-dwd'?day.probability:probabilityCoverage?hourlyProbability:day.probability;
  const probabilityAvailable=day.probabilitySource!=='ensemble-members-dwd'&&probabilityCoverage||day.probabilityAvailable!==false&&typeof probability==='number'&&Number.isFinite(probability);
  const precipitationAvailable=completeCoverage||day.precipitationAvailable!==false&&typeof precipitation==='number'&&Number.isFinite(precipitation)&&precipitation>=0;
  const code=completeCoverage?dailyWeatherCodeFromHours(relevant):day.code;
  const rebuild=day.providerDayWindow?.aligned===false&&completeCoverage;
  const finiteMax=(field:'wind'|'gust'|'uvIndex')=>relevant.every(hour=>Number.isFinite(hour[field]))?Math.max(...relevant.map(hour=>hour[field])):NaN;
  const wind=rebuild?finiteMax('wind'):day.wind,gust=rebuild?finiteMax('gust'):day.gust,uvMax=rebuild?finiteMax('uvIndex'):day.uvMax;
  const direction=rebuild?calendarWindDirection(relevant):day.direction;
  const precipitationHours=rebuild?relevant.filter(hour=>hour.precipitation>=.1).length:day.precipitationHours;
  const reference=day.sunshineDurationMeta?day.sunshineDurationMeta.dailyReferenceSeconds:day.sunshineDuration;
  const daylightSeconds=day.sunshineDurationMeta?.daylightSeconds??daylightSecondsFromLocalTimes(day.sunrise,day.sunset);
  const sunshineDurationMeta=canonicalSunshineDaySeconds({hourValues:relevant.map(hour=>hour.sunshineDuration),dailyValue:reference,daylightSeconds,minimumExpectedHours:completeCoverage?relevant.length:26});
  const sunshineDuration=sunshineDurationMeta.valueSeconds;
  // Die Stunden sind bereits geprüft; ohne deren Bewölkung verwürfe die Tagesprüfung kleine Glatteismengen.
  const freezingCloud=[56,57,66,67].includes(code)?Math.max(...relevant.filter(hour=>hour.code===code).map(hour=>Number(hour.cloud)||0)):undefined;
  const signal=completeCoverage?reconcileForecastPrecipitation({precipitation,rain,showers,snowfall,probability,probabilityUnavailable:!probabilityAvailable,code,cloud:freezingCloud,leadHours:(localForecastDayReferenceEpoch(relevant)-now)/3600000}):null;
  const finalPrecipitation=signal?.precipitation??precipitation,finalRain=rain===undefined?undefined:signal?.rain??rain,finalShowers=showers===undefined?undefined:signal?.showers??showers,finalSnowfall=snowfall===undefined?undefined:signal?.snowfall??snowfall,finalProbability=probabilityAvailable?signal?.probability??probability:probability,finalCode=signal?.code??code;
  const source=completeCoverage?relevant.find(hour=>hour.weatherSourceId):undefined;
  const sameOptionalAmount=(left:number|undefined,right:number|undefined)=>left===right||left!==undefined&&right!==undefined&&Number.isFinite(left)&&Number.isFinite(right)&&Math.abs(left-right)<.01;
  const rebuiltFieldsUnchanged=!rebuild||wind===day.wind&&gust===day.gust&&Object.is(direction,day.direction)&&uvMax===day.uvMax&&precipitationHours===day.precipitationHours;
  if(rebuiltFieldsUnchanged&&(day.precipitationAvailable!==false)===precipitationAvailable&&(day.probabilityAvailable!==false&&Number.isFinite(day.probability))===probabilityAvailable&&Math.abs(max-day.max)<.05&&Math.abs(min-day.min)<.05&&Math.abs(finalPrecipitation-day.precipitation)<.01&&sameOptionalAmount(finalRain,day.rain)&&sameOptionalAmount(finalShowers,day.showers)&&sameOptionalAmount(finalSnowfall,day.snowfall)&&Math.abs(finalProbability-day.probability)<.5&&finalCode===day.code&&sunshineDuration===day.sunshineDuration&&JSON.stringify(sunshineDurationMeta)===JSON.stringify(day.sunshineDurationMeta))return day;
  changed=true;return{...day,max,min,wind,gust,direction,uvMax,precipitationHours,providerDayWindow:rebuild?{...day.providerDayWindow!,calendarRebuilt:true}:day.providerDayWindow,precipitation:finalPrecipitation,precipitationAvailable,rain:finalRain,showers:finalShowers,snowfall:finalSnowfall,probability:finalProbability,probabilityAvailable,code:finalCode,sunshineDuration,sunshineDurationMeta,weatherSourceId:source?.weatherSourceId??day.weatherSourceId,weatherSourceLabel:source?.weatherSourceLabel??day.weatherSourceLabel};
 });
 return changed?result:days;
}

type ConvectiveSiteRelevance={relevant:boolean;approaching:boolean;arrival:number};
function convectiveCellSiteRelevance(cell:NonNullable<ThunderstormNowcast['nearest']>):ConvectiveSiteRelevance{
 const currentDistance=Number(cell.currentDistanceKm),forecastDistance=Number(cell.forecastDistanceKm),effectiveDistance=Number(cell.forecastEffectiveDistanceKm??cell.relevanceDistanceKm),arrival=Number(cell.arrivalMinutes),centerGetsCloser=Number.isFinite(currentDistance)&&Number.isFinite(forecastDistance)&&forecastDistance+2<currentDistance,arrivalRelevant=Number.isFinite(arrival)&&arrival>=0&&arrival<=120,approaching=Boolean(cell.isApproaching&&centerGetsCloser&&Number.isFinite(effectiveDistance)&&effectiveDistance<=35&&arrivalRelevant),movingAway=Boolean(!approaching&&Number.isFinite(currentDistance)&&currentDistance>15&&Number.isFinite(forecastDistance)&&forecastDistance>currentDistance+2),referencePlaces=Array.isArray(cell.affectedPlaces)?cell.affectedPlaces.filter(place=>place.isReferenceLocation):[],referenceDirect=referencePlaces.some(place=>place.status==='now'||place.status==='likely'||place.status==='possible'),referenceCorridor=referencePlaces.some(place=>place.status==='corridor')&&Number.isFinite(effectiveDistance)&&effectiveDistance<=20&&arrivalRelevant,nearNow=Number.isFinite(currentDistance)&&currentDistance<=25&&!movingAway,tooDistant=Number.isFinite(currentDistance)&&currentDistance>60&&!approaching&&!referenceDirect&&!referenceCorridor,relevant=Boolean(!movingAway&&!tooDistant&&(currentDistance<1||nearNow||approaching||referenceDirect||referenceCorridor));
 return{relevant,approaching,arrival};
}

export function applyConvectiveNowcastHours(hours:Hour[],thunder:ThunderstormNowcast|null|undefined){
 const cell=thunder?.nearest,relevance=cell?convectiveCellSiteRelevance(cell):null;if(!thunder?.available||!cell||!relevance?.approaching||!relevance.relevant||!Number.isFinite(relevance.arrival)||Number(relevance.arrival)>210)return hours;
 const now=Date.now(),arrival=Math.max(0,Number(relevance.arrival)),severity=clamp(Number(cell.severity)||0,0,10),lightning=Math.max(0,Number(cell.lightningRate)||0),baseSignal=clamp(28+severity*6+Math.min(25,lightning*1.8),35,92);let changed=false;
 const result=hours.map(hour=>{const minutes=(hour.epoch-now)/60000,distance=Math.abs(minutes-arrival);if(minutes<-30||distance>105)return hour;const leadFactor=clamp(1-distance/120,.18,1),capeSupport=clamp((Number(hour.cape)||0)/900,0,1),probability=clamp(Math.max(hour.probability,baseSignal*(.72+.28*capeSupport)*leadFactor),0,100),strong=probability>=58&&(severity>=4||lightning>=4),code=strong&&![95,96,97,98,99].includes(hour.code)?95:hour.code;if(Math.abs(probability-hour.probability)<.1&&code===hour.code)return hour;changed=true;return{...hour,probability,code}});
 return changed?result:hours;
}

export function forecastFusionLabel(fusion:ForecastFusionResult|null|undefined){
 if(!fusion?.active)return'';
 const applied=fusion.days.filter(day=>day.applied&&typeof day.confidence==='number'&&Number.isFinite(day.confidence)&&day.confidence>=0&&day.confidence<=100),confidence=applied.length?Math.round(applied.reduce((sum,day)=>sum+day.confidence,0)/applied.length):0,repaired=Math.max(0,Number(fusion.diagnostics?.repairedHours)||0),repairLabel=repaired?` · ${repaired} h plausibilitätsrepariert`:' · ohne Bündelersatz',rapidChecked=fusion.sources?.some(source=>source.successful&&source.rapidUpdate);
 return`Best Match geprüft${rapidChecked?' · Rapid Update einbezogen':''}${fusion.mosmix?.applied?' + MOSMIX lokal':''}${repairLabel}${confidence?` · Modellvergleich ${Math.round(confidence)}/100`:''}`;
}
