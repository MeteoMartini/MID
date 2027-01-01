/** Display precision must never turn a positive amount into dry weather. */
export function compactPrecipitationAmount(value:number,_digits=1){
 if(!Number.isFinite(value)||value<0)return '–';
 if(value===0)return '0';
 if(value<.1)return '<0,1';
 return value<1?formatDecimalFixed(value,1):formatDecimalFixed(value,0);
}
/** Shared Neuschnee presentation in whole centimetres; positive traces remain visible. */
export function compactSnowfallAmount(value:unknown){
 if(typeof value!=='number'||!Number.isFinite(value)||value<0)return '–';
 if(value===0)return '0';
 return value<1?'<1':formatDecimalFixed(value,0);
}
function formatDecimalFixed(value:number,fractionDigits=1){return new Intl.NumberFormat('de-DE',{useGrouping:false,minimumFractionDigits:fractionDigits,maximumFractionDigits:fractionDigits}).format(value)}

export type PrecipType='none'|'drizzle'|'freezingDrizzle'|'rain'|'freezingRain'|'showers'|'snow'|'snowGrains'|'snowStars'|'iceCrystals'|'icePellets'|'snowShowers'|'sleet'|'sleetShowers'|'graupelShowers'|'hailShowers'|'wintryAfterThunder'|'thunderstorm'|'thunderstormHail';

export type PrecipSample={
 time?:string;
 epoch?:number;
 timezone?:string;
 precipitationIntervalStartEpoch?:number;
 precipitationIntervalEndEpoch?:number;
 precipitation:number;
 rain:number;
 showers:number;
 snowfall:number;
 probability:number;
 code:number;
 temperature?:number;
 wetBulbTemperature?:number;
 surfaceTemperature?:number;
 dewPoint?:number;
 humidity?:number;
 cloud?:number;
 lowCloud?:number;
 cloudBaseHft?:number;
 ceilingHft?:number;
 cape?:number;
 liftedIndex?:number;
 convectiveInhibition?:number;
 sunshineDuration?:number|null;
 isDay?:boolean;
 precipitationPhenomenonObserved?:boolean;
};

export type PrecipitationVisualIntensity='none'|'light'|'moderate'|'heavy'|'very-heavy';

export type PrecipitationParts={
 total:number;
 type:PrecipType;
 label:string;
 weatherLabel:string;
 code:number;
 displayCode:number;
 intensity:PrecipitationVisualIntensity;
 phenomenon?:string;
};

export const WMO_PRECIP_TYPE:Partial<Record<number,PrecipType>>={
 50:'drizzle',51:'drizzle',52:'drizzle',53:'drizzle',54:'drizzle',55:'drizzle',
 56:'freezingDrizzle',57:'freezingDrizzle',
 58:'rain',59:'rain',60:'rain',61:'rain',62:'rain',63:'rain',64:'rain',65:'rain',
 66:'freezingRain',67:'freezingRain',
 68:'sleet',69:'sleet',
 70:'snow',71:'snow',72:'snow',73:'snow',74:'snow',75:'snow',76:'iceCrystals',77:'snowGrains',78:'snowStars',79:'icePellets',
 80:'showers',81:'showers',82:'showers',
 83:'sleetShowers',84:'sleetShowers',
 85:'snowShowers',86:'snowShowers',
 87:'graupelShowers',88:'graupelShowers',
 89:'hailShowers',90:'hailShowers',
 // 91/92: Regenschauer zum Beobachtungszeitpunkt; Gewitter nur in der vorangegangenen Stunde.
 91:'showers',92:'showers',
 // 93/94: Schnee, Schneeregen, Graupel oder Hagel zum Beobachtungszeitpunkt nach vorangegangenem Gewitter.
 // Die Phase ist im Code absichtlich nicht eindeutiger als diese Sammelkategorie.
 93:'wintryAfterThunder',94:'wintryAfterThunder',
 95:'thunderstorm',97:'thunderstorm',
 96:'thunderstormHail',99:'thunderstormHail'
};

export type ForecastPrecipitationConsistencyInput={
 precipitationComponentsAvailable?:Partial<Record<'rain'|'showers'|'snowfall',boolean>>;
 precipitation:number;
 rain?:number;
 showers?:number;
 snowfall?:number;
 probability:number;
 code:number;
 temperature?:number;
 wetBulbTemperature?:number;
 surfaceTemperature?:number;
 dewPoint?:number;
 cloud?:number;
 lowCloud?:number;
 humidity?:number;
 cape?:number;
 liftedIndex?:number;
 convectiveInhibition?:number;
 sunshineDuration?:number|null;
 isDay?:boolean;
 leadHours?:number;
 observed?:boolean;
 probabilityUnavailable?:boolean;
 intervalSeconds?:number;
};

export type PrecipitationCharacter='convective'|'stratiform'|'mixed'|'indeterminate';
export type PrecipitationCharacterEvidence={
 character:PrecipitationCharacter;
 convectiveScore:number;
 stratiformScore:number;
 convectiveFraction:number;
 directPartition:boolean;
};

export type ForecastPrecipitationConsistency={
 precipitation:number;
 rain:number;
 showers:number;
 snowfall:number;
 probability:number;
 code:number;
 traceSuppressed:boolean;
 suppressionReason?:'probability'|'weak-distant-signal'|'sky-contradiction';
 phaseAdjusted?:boolean;
};

const UNSUPPORTED_FORECAST_MAX_PROBABILITY=5;
const WEAK_FORECAST_AMOUNT_MAX_MM=.35;

export function dryForecastWeatherCode(code:number,cloud:unknown){
 if([45,48].includes(code))return code;
 const cover=Number(cloud);
 if(!Number.isFinite(cover))return 3;
 if(cover<=15)return 0;
 if(cover<=45)return 1;
 if(cover<=80)return 2;
 return 3;
}
function deterministicSignalMinimumProbability(leadHours:unknown){
 const lead=Math.max(0,Number(leadHours)||0);
 return lead<=24?10:lead<=72?15:20;
}
function stratiformCode(code:number){return[51,53,55,56,57,61,63,65,66,67,68,69,71,73,75,77].includes(code)}
function showerCode(code:number){return[80,81,82,83,84,85,86,87,88,89,90,91,92,95,96,97,99].includes(code)}
function normalizedIntervalHours(intervalSeconds:unknown){const seconds=Math.min(6*3600,Math.max(60,Number(intervalSeconds)||3600));return seconds/3600}
function rainCodeForAmount(total:number,intervalSeconds=3600){const rate=Math.max(0,total)/normalizedIntervalHours(intervalSeconds);return rate>4?65:rate>.5?63:61}
function snowCodeForAmount(snowfall:number,intervalSeconds=3600){const rate=Math.max(0,snowfall)/normalizedIntervalHours(intervalSeconds);return rate>4?75:rate>.5?73:71}
function showerCodeForAmount(total:number,intervalSeconds=3600){const tenMinute=Math.max(0,total)/(Number(intervalSeconds)||3600)*600;return tenMinute>8?82:tenMinute>=.7?81:80}
function showerEquivalentCode(code:number,total:number,snowfall:number,intervalSeconds=3600){
 if([68,69].includes(code))return Math.max(0,total)/normalizedIntervalHours(intervalSeconds)>.5?84:83;
 if([71,73,75,77].includes(code)||snowfall>=.05)return snowCodeForAmount(snowfall,intervalSeconds)>=75?86:85;
 if([95,96,97,99].includes(code))return code;
 return showerCodeForAmount(total,intervalSeconds);
}
function stratiformEquivalentCode(code:number,total:number,snowfall:number,intervalSeconds=3600){
 if([83,84].includes(code))return Math.max(0,total)/normalizedIntervalHours(intervalSeconds)>.5?69:68;
 if([85,86].includes(code)||snowfall>=.05)return snowCodeForAmount(snowfall,intervalSeconds);
 if([95,96,97,99].includes(code))return code;
 return rainCodeForAmount(total,intervalSeconds);
}
function finiteNumber(value:unknown){if(value==null||value==='')return Number.NaN;const number=Number(value);return Number.isFinite(number)?number:Number.NaN}
function inhibitionMagnitude(value:unknown){const number=finiteNumber(value);return Number.isFinite(number)?Math.abs(number):Number.NaN}
function relativeHumidityFromDewPoint(temperature:number,dewPoint:number){const saturation=(value:number)=>Math.exp(17.625*value/(243.04+value));return Math.max(1,Math.min(100,100*saturation(dewPoint)/saturation(temperature)))}
function approximateWetBulbTemperature(input:Pick<ForecastPrecipitationConsistencyInput,'temperature'|'dewPoint'|'humidity'|'wetBulbTemperature'>){
 const native=finiteNumber(input.wetBulbTemperature);if(Number.isFinite(native))return native;
 const temperature=finiteNumber(input.temperature);if(!Number.isFinite(temperature))return Number.NaN;
 const dewPoint=finiteNumber(input.dewPoint),providedHumidity=finiteNumber(input.humidity),humidity=Number.isFinite(providedHumidity)?Math.max(1,Math.min(100,providedHumidity)):Number.isFinite(dewPoint)?relativeHumidityFromDewPoint(temperature,dewPoint):Number.NaN;
 if(!Number.isFinite(humidity))return Number.NaN;
 // Stull-Näherung (°C) reicht hier ausschließlich zum Erkennen grober warmer
 // Phasenwidersprüche; Grenzlagen werden bewusst nicht umklassifiziert.
 return temperature*Math.atan(.151977*Math.sqrt(humidity+8.313659))+Math.atan(temperature+humidity)-Math.atan(humidity-1.676331)+.00391838*humidity**1.5*Math.atan(.023101*humidity)-4.686035;
}
function warmSurfaceRejectsFrozenPhase(input:Pick<ForecastPrecipitationConsistencyInput,'temperature'|'dewPoint'|'humidity'|'wetBulbTemperature'>){const temperature=finiteNumber(input.temperature);if(!Number.isFinite(temperature))return false;const wetBulb=approximateWetBulbTemperature(input);return temperature>=12||(Number.isFinite(wetBulb)?wetBulb>=4:temperature>=8)}
/** Forecast-only check for a clearly warm freezing-rain signal. Cold surfaces and
 * dry-air evaporative cooling retain the original hazard; no snow is inferred. */
function warmSurfaceRejectsFreezingRain(input:Pick<ForecastPrecipitationConsistencyInput,'temperature'|'dewPoint'|'humidity'|'wetBulbTemperature'|'surfaceTemperature'>,code:number){
 if(![56,57,66,67].includes(code))return false;
 const temperature=finiteNumber(input.temperature),wetBulb=approximateWetBulbTemperature(input);
 const surface=input.surfaceTemperature==null?NaN:finiteNumber(input.surfaceTemperature);
 if(Number.isFinite(surface)&&surface<=.5)return false;
 // Strong, *independent* evidence for a thawed receiving surface can reject a
 // model-only freezing-rain code already near +2 C. Missing ground data never
 // count as an observed warm surface; dry/cold near-freezing cases stay hazardous.
 if(Number.isFinite(surface)&&surface>=1.5&&Number.isFinite(temperature)&&temperature>=1.5&&Number.isFinite(wetBulb)&&wetBulb>=1)return true;
 return Number.isFinite(temperature)&&temperature>=3&&Number.isFinite(wetBulb)&&wetBulb>=2;
}
function warmSurfaceRejectsPrecipitationPhase(input:Pick<ForecastPrecipitationConsistencyInput,'temperature'|'dewPoint'|'humidity'|'wetBulbTemperature'|'surfaceTemperature'>,code:number){
 const surface=input.surfaceTemperature==null?NaN:finiteNumber(input.surfaceTemperature);
 if([56,57,66,67].includes(code)&&Number.isFinite(surface)&&surface<=.5)return false;
 return warmSurfaceRejectsFrozenPhase(input)||warmSurfaceRejectsFreezingRain(input,code);
}
/** Native ICON-D2-RUC phase with the limits of the sleet rule of the MID maps:
 * graupel counts as snow unless it prevails in mild air. Worker twin: rucNativePhaseMix. */
export function nativePhaseMix(rain:number,snow:number,graupel:number,temperature:number){
 if(![rain,snow,graupel,temperature].every(Number.isFinite)||Math.min(rain,snow,graupel)<0)return undefined;
 const frozen=snow+graupel,total=rain+frozen;if(total<.05)return undefined;
 const share=frozen/total;if(share<.1)return undefined;
 if(graupel>snow&&temperature>3)return undefined;
 if(share<=.9&&temperature<-2)return undefined;
 return{frozenShare:share,snow:share>.9};
}

/** Forecast provider weather codes often prioritize snow and do not emit the
 * mixed WMO family. Infer rain/snow only from independent, mass-balanced liquid
 * and snowfall components, never from total water or temperature alone. */
function mixedForecastPrecipitationCode(total:number,rain:number,showers:number,snowCm:number,code:number,observed:boolean,intervalSeconds=3600){
 if(observed||![0,1,2,3,51,53,55,61,63,65,68,69,71,73,75,80,81,82,83,84,85,86].includes(code))return code;
 const liquid=rain+showers,snowWater=snowCm/.7,sum=liquid+snowWater;
 if(total<.1||liquid<.05||snowWater<.05||liquid/sum<.1||snowWater/sum<.1||Math.abs(sum-total)>Math.max(.1,total*.2))return code;
 const showery=[80,81,82,83,84,85,86].includes(code)||showers>rain,moderate=total/normalizedIntervalHours(intervalSeconds)>.5;
 return showery?(moderate?84:83):(moderate?69:68);
}
function warmLiquidEquivalentCode(code:number,total:number,showery:boolean,intervalSeconds=3600){const rate=Math.max(0,total)/normalizedIntervalHours(intervalSeconds);if(showery)return showerCodeForAmount(total,intervalSeconds);if([56,57].includes(code))return rate>=.5?55:rate>=.1?53:51;return rainCodeForAmount(total,intervalSeconds)}

/**
 * Trennt konvektive und stratiforme Niederschlagssignale aus mehreren
 * unabhängigen Modellfamilien. Die explizite Modellaufteilung `showers` zu
 * `rain` ist das stärkste Signal; CAPE, Lifted Index und CIN dürfen eine
 * fehlende direkte Aufteilung nur stützen, niemals allein eine Schauerlage
 * erzwingen. Bewölkung, Feuchte und Sonnenscheindauer stützen großräumigen
 * stratiformen Niederschlag beziehungsweise eine tiefe Stratuslage.
 */
function liquidComponentsKnown(input:Pick<ForecastPrecipitationConsistencyInput,'rain'|'showers'|'precipitationComponentsAvailable'>){
 return input.precipitationComponentsAvailable?.rain!==false&&input.precipitationComponentsAvailable?.showers!==false&&
  typeof input.rain==='number'&&Number.isFinite(input.rain)&&input.rain>=0&&
  typeof input.showers==='number'&&Number.isFinite(input.showers)&&input.showers>=0;
}
export function classifyPrecipitationCharacter(input:Pick<ForecastPrecipitationConsistencyInput,'precipitationComponentsAvailable'|'rain'|'showers'|'code'|'cloud'|'lowCloud'|'humidity'|'cape'|'liftedIndex'|'convectiveInhibition'|'sunshineDuration'|'isDay'>):PrecipitationCharacterEvidence{
 const rain=Math.max(0,finiteNumber(input.rain)||0),showers=Math.max(0,finiteNumber(input.showers)||0),liquid=rain+showers,directPartition=liquid>=.03&&liquidComponentsKnown(input),convectiveFraction=directPartition?showers/liquid:0,code=Math.round(finiteNumber(input.code)||0),cloud=finiteNumber(input.cloud),lowCloud=finiteNumber(input.lowCloud),humidity=finiteNumber(input.humidity),cape=Math.max(0,finiteNumber(input.cape)||0),liftedIndex=finiteNumber(input.liftedIndex),cin=inhibitionMagnitude(input.convectiveInhibition),sunshine=finiteNumber(input.sunshineDuration),daylight=input.isDay!==false;
 let convectiveScore=0,stratiformScore=0;
 if(directPartition){
  if(showers>=.05&&convectiveFraction>=.65)convectiveScore+=6;
  else if(showers>=.03&&convectiveFraction>=.4)convectiveScore+=4;
  else if(showers>=.01&&convectiveFraction>=.25)convectiveScore+=2;
  if(rain>=.05&&convectiveFraction<=.2)stratiformScore+=6;
  else if(rain>=.03&&convectiveFraction<=.4)stratiformScore+=4;
  else if(rain>=.01&&convectiveFraction<.65)stratiformScore+=2;
 }
 if(showerCode(code))convectiveScore+=2;
 if(stratiformCode(code))stratiformScore+=2;
 if(cape>=1500)convectiveScore+=3;else if(cape>=800)convectiveScore+=2;else if(cape>=300)convectiveScore+=1;
 if(Number.isFinite(liftedIndex)){if(liftedIndex<=-4)convectiveScore+=2;else if(liftedIndex<=-1)convectiveScore+=1;else if(liftedIndex>=2)stratiformScore+=.5}
 if(Number.isFinite(cin)&&cape>=300){if(cin<=25)convectiveScore+=1;else if(cin<=75)convectiveScore+=.5;else if(cin>=200)convectiveScore-=1.5}
 const lowStratus=(Number.isFinite(lowCloud)&&lowCloud>=72)||(Number.isFinite(cloud)&&cloud>=88);
 if(lowStratus)stratiformScore+=1.5;
 if(Number.isFinite(humidity)&&humidity>=90)stratiformScore+=1;
 if(daylight&&Number.isFinite(sunshine)&&sunshine<=600)stratiformScore+=.5;
 if(Number.isFinite(cloud)&&cloud>=25&&cloud<82&&!lowStratus&&cape>=300)convectiveScore+=.5;
 let character:PrecipitationCharacter='indeterminate';
 if(directPartition&&rain>=.03&&showers>=.03&&convectiveFraction>=.3&&convectiveFraction<=.7)character='mixed';
 else if(directPartition&&showers>=.05&&convectiveFraction>=.6&&convectiveScore>=stratiformScore-1)character='convective';
 else if(directPartition&&rain>=.05&&convectiveFraction<=.25&&stratiformScore>=convectiveScore-1)character='stratiform';
 else if(convectiveScore>=5&&convectiveScore>=stratiformScore+2)character='convective';
 else if(stratiformScore>=5&&stratiformScore>=convectiveScore+2)character='stratiform';
 return{character,convectiveScore:Number(convectiveScore.toFixed(2)),stratiformScore:Number(stratiformScore.toFixed(2)),convectiveFraction:Number(convectiveFraction.toFixed(3)),directPartition};
}

/**
 * Hält den gesamten Wetterzustand einer Stunde zusammen. Menge, Phase,
 * Wettercode, Bewölkung und Wahrscheinlichkeit dürfen nicht aus voneinander
 * unabhängigen Modellpfaden zu einer scheinbar präzisen, aber physikalisch
 * widersprüchlichen Aussage zusammengesetzt werden.
 *
 * Kleine deterministische Signale benötigen mit wachsendem Vorhersagehorizont
 * eine stärkere probabilistische Stützung. Das ist keine zeitliche Glättung:
 * Die Rohwahrscheinlichkeit bleibt erhalten; nur eine nicht belastbare Menge
 * und der daraus abgeleitete Niederschlagszustand werden nicht als sicherer
 * Stundenwert ausgegeben. Beobachtete/radargestützte Werte sind ausgenommen.
 */
export function reconcileForecastPrecipitation(input:ForecastPrecipitationConsistencyInput):ForecastPrecipitationConsistency{
 let precipitation=Math.max(0,Number(input.precipitation)||0),rain=Math.max(0,Number(input.rain)||0),showers=Math.max(0,Number(input.showers)||0),snowfall=Math.max(0,Number(input.snowfall)||0),probability=Math.max(0,Math.min(100,Number(input.probability)||0)),code=Math.round(Number(input.code)||0);
 const wetCode=Boolean(WMO_PRECIP_TYPE[code]),wetSignal=wetCode||precipitation>=.01||rain>=.01||showers>=.01||snowfall>=.01;
 if(!wetSignal)return{precipitation,rain,showers,snowfall,probability,code,traceSuppressed:false};
 const suppress=(reason:ForecastPrecipitationConsistency['suppressionReason']):ForecastPrecipitationConsistency=>({precipitation:0,rain:0,showers:0,snowfall:0,probability,code:dryForecastWeatherCode(code,input.cloud),traceSuppressed:true,suppressionReason:reason});
 if(!input.observed&&!input.probabilityUnavailable&&probability<=UNSUPPORTED_FORECAST_MAX_PROBABILITY)return suppress('probability');
 const supportMinimum=deterministicSignalMinimumProbability(input.leadHours),weakAmount=Math.max(precipitation,rain,showers,snowfall)<=WEAK_FORECAST_AMOUNT_MAX_MM;
 if(!input.observed&&!input.probabilityUnavailable&&weakAmount&&probability<supportMinimum)return suppress('weak-distant-signal');
 let phaseAdjusted=false;
 const frozenCode=[56,57,66,67,68,69,71,73,75,77,83,84,85,86].includes(code),frozenSignal=frozenCode||snowfall>=.05;
 const warmPhaseProtected=[76,77,78,79,87,88,89,90,93,94,96,99].includes(code);
 if(!input.observed&&frozenSignal&&!warmPhaseProtected&&warmSurfaceRejectsPrecipitationPhase(input,code)){
  const total=Math.max(precipitation,rain+showers),showery=[83,84,85,86].includes(code)||showers>Math.max(.02,rain);
  code=warmLiquidEquivalentCode(code,total,showery,input.intervalSeconds);snowfall=0;
  if(showery){showers=Math.max(showers,precipitation);rain=0}else{rain=Math.max(rain,precipitation);showers=0}
  phaseAdjusted=true;
 }
 const mixedCode=mixedForecastPrecipitationCode(precipitation,rain,showers,snowfall,code,Boolean(input.observed),input.intervalSeconds);if(mixedCode!==code){code=mixedCode;phaseAdjusted=true}
 const evidence=classifyPrecipitationCharacter({...input,code}),cloud=Number(input.cloud),lowCloud=Number(input.lowCloud),humidity=Number(input.humidity),rawSunshine=Number(input.sunshineDuration),sunshine=Number.isFinite(rawSunshine)?Math.max(0,rawSunshine):Number.NaN,daylight=input.isDay!==false;
 const stratiformSupport=evidence.character==='stratiform'||(Number.isFinite(cloud)&&cloud>=82)||(Number.isFinite(lowCloud)&&lowCloud>=65)||(Number.isFinite(humidity)&&humidity>=92)||(daylight&&Number.isFinite(sunshine)&&sunshine<=600);
 const convectiveSupport=evidence.character==='convective';
 if(!input.observed&&stratiformCode(code)&&convectiveSupport&&![56,57,66,67].includes(code)){
  const total=Math.max(precipitation,rain+showers,snowfall),nextCode=showerEquivalentCode(code,total,snowfall,input.intervalSeconds);
  if(![83,84,85,86].includes(nextCode)&&snowfall<.05){showers=Math.max(showers,precipitation);rain=0}
  code=nextCode;phaseAdjusted=true;
 }else if(!input.observed&&showerCode(code)&&evidence.character==='stratiform'&&![87,88,89,90,91,92,95,96,97,99].includes(code)){
  const total=Math.max(precipitation,rain+showers,snowfall),nextCode=stratiformEquivalentCode(code,total,snowfall,input.intervalSeconds);
  if(![68,69,71,73,75].includes(nextCode)&&snowfall<.05){rain=Math.max(rain,precipitation);showers=0}
  code=nextCode;phaseAdjusted=true;
 }else if(!input.observed&&stratiformCode(code)&&!stratiformSupport&&!convectiveSupport&&weakAmount){
  return suppress('sky-contradiction');
 }else if(!input.observed&&showerCode(code)&&!convectiveSupport&&!stratiformSupport&&weakAmount){
  return suppress('sky-contradiction');
 }
 return{precipitation,rain,showers,snowfall,probability,code,traceSuppressed:false,phaseAdjusted};
}

const PRECIP_LABEL:Record<Exclude<PrecipType,'none'>,string>={
 drizzle:'Sprühregen',
 freezingDrizzle:'Gefrierender Sprühregen',
 rain:'Regen',
 freezingRain:'Gefrierender Regen',
 showers:'Regenschauer',
 snow:'Schneefall',
 snowGrains:'Schneegriesel',
 snowStars:'Vereinzelte Schneesterne',
 iceCrystals:'Eisnadeln',
 icePellets:'Eiskörner',
 snowShowers:'Schneeschauer',
 sleet:'Schneeregen',
 sleetShowers:'Schneeregenschauer',
 graupelShowers:'Graupelschauer',
 hailShowers:'Hagelschauer',
 wintryAfterThunder:'Winterlicher Niederschlag nach Gewitter',
 thunderstorm:'Gewitterniederschlag',
 thunderstormHail:'Gewitter mit Graupel oder Hagel'
};

/**
 * Bestimmt die Niederschlagsform für Diagramm, Legende und Stunden-Tooltip.
 * Ein vorhandener WMO-Wettercode ist die maßgebliche Phasenangabe und wird
 * deshalb nicht durch parallel gelieferte Mengenfelder umgedeutet. Das ist
 * besonders für Schnee wichtig: precipitation enthält dort das flüssige
 * Wasseräquivalent und darf nicht als zusätzlicher Regenanteil gelten.
 */
function finiteOrNaN(value:unknown){if(value==null||value==='')return Number.NaN;const number=Number(value);return Number.isFinite(number)?number:Number.NaN}

function estimatedCloudBaseFt(h:PrecipSample){
 // Messwerte stehen in Hundert Fuß (hft), Näherung und Schwelle in Fuß.
 const observed=[finiteOrNaN(h.ceilingHft),finiteOrNaN(h.cloudBaseHft)].filter(Number.isFinite);
 if(observed.length)return Math.min(...observed)*100;
 const temperature=finiteOrNaN(h.temperature),dewPoint=finiteOrNaN(h.dewPoint);
 // Näherung für die konvektive Kondensationshöhe: ca. 400 ft je Kelvin T−Td.
 return Number.isFinite(temperature)&&Number.isFinite(dewPoint)?Math.max(0,(temperature-dewPoint)*400):Number.NaN;
}

function lowStratusSignal(h:PrecipSample,{humidityMinimum,lowCloudMinimum}:{humidityMinimum:number;lowCloudMinimum:number}){
 const humidity=finiteOrNaN(h.humidity),lowCloud=finiteOrNaN(h.lowCloud),cloud=finiteOrNaN(h.cloud),baseFt=estimatedCloudBaseFt(h);
 const humidEnough=Number.isFinite(humidity)&&humidity>=humidityMinimum;
 const lowCloudEnough=Number.isFinite(lowCloud)?lowCloud>=lowCloudMinimum:Number.isFinite(cloud)&&cloud>=92;
 const lowCloudDominant=Number.isFinite(lowCloud)&&Number.isFinite(cloud)?lowCloud>=Math.max(lowCloudMinimum,cloud*.72):lowCloudEnough;
 const sufficientlyLow=Number.isFinite(baseFt)?baseFt<=3000:humidEnough&&humidity>=97&&lowCloudEnough;
 return humidEnough&&lowCloudEnough&&lowCloudDominant&&sufficientlyLow;
}

function drizzlePlausible(h:PrecipSample,total:number){
 const intervalHours=precipitationSampleIntervalSeconds(h)/3600,rate=Math.max(0,total)/Math.max(1/60,intervalHours),showerRate=Math.max(0,Number(h.showers)||0)/Math.max(1/60,intervalHours);
 // DWD/WMO: Sprühregen ist kleintropfiger, schwacher stratiformer Niederschlag.
 // Eine 15-min-Menge darf deshalb nie wie eine Stundenmenge bewertet werden.
 const weakStratiformRate=rate<=.5&&showerRate<.08;
 return lowStratusSignal(h,{humidityMinimum:93,lowCloudMinimum:84})&&weakStratiformRate;
}

function snowGrainsPlausible(h:PrecipSample,total:number){
 const weakNonConvective=total<=.5&&Math.max(0,Number(h.showers)||0)<.03;
 return lowStratusSignal(h,{humidityMinimum:88,lowCloudMinimum:75})&&weakNonConvective;
}

export type PrecipitationIntensityLevel=1|2|3|4;
export type PrecipitationIntensityDescriptor={
 level:PrecipitationIntensityLevel;
 label:'leicht'|'mäßig'|'stark'|'sehr stark';
 rateMmh:number;
 snowRateCmh:number;
 tenMinuteMm:number;
 basis:string;
};

// Only finite timestamps are usable; coercing false or whitespace to 0
// would turn an incomplete 2026 accumulation interval into a 1970-anchored one.
const precipitationIntervalEpoch=(value:unknown):number=>{
 if(typeof value==='number')return Number.isFinite(value)?value:NaN;
 if(typeof value==='string'&&value.trim()!==''){
  const parsed=Number(value);
  return Number.isFinite(parsed)?parsed:NaN;
 }
 return NaN;
};
export function precipitationSampleIntervalSeconds(sample:Pick<PrecipSample,'precipitationIntervalStartEpoch'|'precipitationIntervalEndEpoch'>,fallbackSeconds=3600){
 const start=precipitationIntervalEpoch(sample.precipitationIntervalStartEpoch),end=precipitationIntervalEpoch(sample.precipitationIntervalEndEpoch);
 const seconds=Number.isFinite(start)&&Number.isFinite(end)&&end>start?(end-start)/1000:Number(fallbackSeconds);
 return Math.min(6*3600,Math.max(60,Number.isFinite(seconds)&&seconds>0?seconds:3600));
}

/**
 * Gemeinsame Intensitätsklassifikation für Piktogramme, Texte und Skybar.
 * Die Schwellen folgen der DWD-Bodenbeobachtung: Dauerregen <=0,5 / >0,5–4 /
 * >4 mm/h; Regenschauer <0,4 / 0,7–<2 / 2–8 / >8 mm je 10 min. Der in der
 * DWD-Mengentabelle nicht eindeutig klassifizierte Bereich 0,4–<0,7 mm/10 min
 * bleibt bei reiner Mengenableitung konservativ leicht; ein expliziter Code 81/92
 * hebt auf mindestens mäßig an. Schnee <=0,5 / >0,5–4 / >4 cm/h Schneedeckenzuwachs.
 * Sprühregen nutzt die DWD/WMO-Stufen bzw. 0,1/0,5 mm/h, wenn kein belastbarer
 * Intensitätscode vorliegt.
 */
export function precipitationIntensityDescriptor(type:PrecipType,amount:number,snowfall:number,intervalSeconds=3600,sourceCode=0):PrecipitationIntensityDescriptor|null{
 if(type==='none'||type==='iceCrystals'||type==='snowStars'||type==='icePellets')return null;
 const seconds=Math.min(6*3600,Math.max(60,Number(intervalSeconds)||3600)),hours=seconds/3600,rateMmh=Math.max(0,Number(amount)||0)/hours,snowRateCmh=Math.max(0,Number(snowfall)||0)/hours,tenMinuteMm=rateMmh/6,code=Math.round(Number(sourceCode)||0);
 const result=(level:PrecipitationIntensityLevel,label:PrecipitationIntensityDescriptor['label'],basis:string):PrecipitationIntensityDescriptor=>({level,label,rateMmh,snowRateCmh,tenMinuteMm,basis});
 if(type==='drizzle'||type==='freezingDrizzle'){
  const amountLevel:PrecipitationIntensityLevel=rateMmh>.5?3:rateMmh>=.1?2:1;
  if(type==='drizzle'&&[50,51,52,53,54,55].includes(code)){const codeLevel:PrecipitationIntensityLevel=[54,55].includes(code)?3:[52,53].includes(code)?2:1,level=Math.max(amountLevel,codeLevel) as PrecipitationIntensityLevel,label:PrecipitationIntensityDescriptor['label']=level>=3?'stark':level>=2?'mäßig':'leicht';return result(level,label,`WMO/DWD-Code ${code} · ${rateMmh.toFixed(rateMmh>=10?0:1)} mm/h`)}
  if(type==='freezingDrizzle'&&[56,57].includes(code)){const codeLevel:PrecipitationIntensityLevel=code===57?2:1,level=Math.max(amountLevel,codeLevel) as PrecipitationIntensityLevel,label:PrecipitationIntensityDescriptor['label']=level>=3?'stark':level>=2?'mäßig':'leicht';return result(level,label,`WMO/DWD-Code ${code} · ${rateMmh.toFixed(rateMmh>=10?0:1)} mm/h`)}
  return rateMmh>.5?result(3,'stark',`${rateMmh.toFixed(rateMmh>=10?0:1)} mm/h`):rateMmh>=.1?result(2,'mäßig',`${rateMmh.toFixed(1)} mm/h`):result(1,'leicht',`${rateMmh.toFixed(1)} mm/h`);
 }
 if(type==='graupelShowers'||type==='hailShowers'){
  // WMO 87/89 = leicht; 88/90 bündeln mäßig und stark. Ohne explizite
  // Beobachtungsintensität darf MID daraus keine künstliche starke Stufe ableiten.
  if([87,89].includes(code))return result(1,'leicht',`WMO/DWD-Code ${code}`);
  if([88,90].includes(code))return result(2,'mäßig',`WMO/DWD-Code ${code} (mäßig bis stark)`);
  return result(2,'mäßig',`WMO/DWD-Phasencode`);
 }
 if(type==='wintryAfterThunder'){
  // WMO 93/94 legen die einzelne Phase (Schnee/Schneeregen/Hagel) nicht fest.
  // Daher nur die kodierte Intensitätsgruppe wiedergeben, nicht aus mm/cm umdeuten.
  if(code===93)return result(1,'leicht',`WMO/DWD-Code ${code}`);
  if(code===94)return result(2,'mäßig',`WMO/DWD-Code ${code} (mäßig bis stark)`);
  return result(2,'mäßig',`WMO/DWD-Sammelcode`);
 }
 if(type==='showers'||type==='thunderstorm'||type==='thunderstormHail'){
  // Schauerintensitäten sind beim DWD auf 10-min-Mengen bezogen. Eine 1-h-
  // Akkumulation darf daher nicht so behandelt werden, als sei der Schauer
  // während der ganzen Stunde gleichmäßig gefallen. Die auf 10 min normierte
  // Intervallmenge ist bei längeren Slots lediglich eine sichere Untergrenze
  // für den stärksten 10-min-Abschnitt; ein expliziter WMO-Code darf dadurch
  // insbesondere nicht von 82 (sehr stark/violent) auf "mäßig" herabgestuft werden.
  const amountLevel:PrecipitationIntensityLevel=tenMinuteMm<.7?1:tenMinuteMm<2?2:tenMinuteMm<=8?3:4;
  // 0,4–<0,7 mm/10 min is not uniquely assigned by the DWD observation table;
  // amount-only classification therefore stays conservatively light. Explicit code 81/92 still raises it.
  const codeFloor:PrecipitationIntensityLevel|0=code===82?4:[97,99].includes(code)?3:[81,92,95,96].includes(code)?2:[80,91].includes(code)?1:0;
  const level=Math.max(amountLevel,codeFloor) as PrecipitationIntensityLevel;
  const label:PrecipitationIntensityDescriptor['label']=level>=4?'sehr stark':level>=3?'stark':level>=2?'mäßig':'leicht';
  const minutes=Math.round(seconds/60),amountBasis=seconds<=20?`${tenMinuteMm.toFixed(tenMinuteMm>=10?0:1)} mm/10 min`:`Untergrenze aus ${minutes} min: ${tenMinuteMm.toFixed(tenMinuteMm>=10?0:1)} mm/10 min`;
  const basis=codeFloor>amountLevel?`WMO/DWD-Code ${code}`:codeFloor===amountLevel&&codeFloor>0?`WMO/DWD-Code ${code} · ${amountBasis}`:amountBasis;
  return result(level,label,basis);
 }
 if(type==='snowGrains'&&snowRateCmh<=0)return null;
 if(type==='snow'||type==='snowShowers'||type==='snowGrains'){
  const basis=`${snowRateCmh.toFixed(snowRateCmh>=10?0:1)} cm/h Schneezuwachs`;
  if(snowRateCmh<=0){if([74,75].includes(code))return result(3,'stark',`WMO/DWD-Code ${code}`);if([72,73,86].includes(code))return result(2,'mäßig',`WMO/DWD-Code ${code}`);return result(1,'leicht',`WMO/DWD-Code ${code||'—'}`)}
  if(snowRateCmh<=.5)return result(1,'leicht',basis);
  if(snowRateCmh<=4)return result(2,'mäßig',basis);
  return result(3,'stark',basis);
 }
 const basis=`${rateMmh.toFixed(rateMmh>=10?0:1)} mm/h`;
 if(rateMmh<=0){if([64,65].includes(code))return result(3,'stark',`WMO/DWD-Code ${code}`);if([57,59,62,63,67,69,84,92].includes(code))return result(2,'mäßig',`WMO/DWD-Code ${code}`);return result(1,'leicht',`WMO/DWD-Code ${code||'—'}`)}
 if(rateMmh<=.5)return result(1,'leicht',basis);
 if(rateMmh<=4)return result(2,'mäßig',basis);
 return result(3,'stark',basis);
}

export function precipitationVisualIntensity(intensity:PrecipitationIntensityDescriptor|null):PrecipitationVisualIntensity{
 if(!intensity)return'none';
 if(intensity.level>=4)return'very-heavy';
 if(intensity.level>=3)return'heavy';
 if(intensity.level>=2)return'moderate';
 return'light';
}

function representativePrecipitationCode(type:PrecipType,intensity:PrecipitationIntensityDescriptor|null,sourceCode=0){
 const level=intensity?.level??1;
 if(type==='drizzle')return level>=3?55:level>=2?53:51;
 if(type==='freezingDrizzle')return level>=2?57:56;
 if(type==='rain'){if([91,92].includes(Math.round(Number(sourceCode)||0)))return level>=2?92:91;return level>=3?65:level>=2?63:61;}
 if(type==='freezingRain')return level>=2?67:66;
 if(type==='showers'){if([91,92].includes(Math.round(Number(sourceCode)||0)))return level>=2?92:91;return level>=4?82:level>=2?81:80;}
 if(type==='snow')return level>=3?75:level>=2?73:71;
 if(type==='iceCrystals')return 76;
 if(type==='snowGrains')return 77;
 if(type==='snowStars')return 78;
 if(type==='icePellets')return 79;
 if(type==='snowShowers')return level>=2?86:85;
 if(type==='sleet')return level>=2?69:68;
 if(type==='sleetShowers')return level>=2?84:83;
 if(type==='graupelShowers')return level>=2?88:87;
 if(type==='hailShowers')return level>=2?90:89;
 if(type==='wintryAfterThunder')return level>=2?94:93;
 if(type==='thunderstormHail')return level>=3?99:96;
 if(type==='thunderstorm')return level>=3?97:95;
 return 3;
}

/**
 * Bestimmt Niederschlagsart, Text und Symbol zentral für die gesamte App.
 * Der WMO-Code bleibt für die Phase (flüssig, gefrierend, gemischt oder fest)
 * maßgeblich. Die Plausibilitätsprüfung korrigiert ausschließlich die seltenen
 * Unterarten Sprühregen und Schneegriesel: fehlt die typische feuchte, tiefe
 * Stratuslage, eine sehr niedrige Wolkenbasis und eine schwache nicht-konvektive
 * Rate, wird innerhalb derselben Phase zu Regen bzw. Schnee verallgemeinert.
 */
export function precipitationParts(h:PrecipSample,options?:{verifiedIntervalSeconds:number}):PrecipitationParts{
 // Optional verified visual slot duration avoids inconsistent 60m fallback
 // in the Skybar when the provider supplied only one original epoch edge.
 // A named override prevents Array.map indices from being read as seconds.
 const verifiedIntervalSeconds=options?.verifiedIntervalSeconds;
 const intervalSeconds=Number.isFinite(verifiedIntervalSeconds)&&Number(verifiedIntervalSeconds)>0
  ?Math.min(6*3600,Math.max(60,Number(verifiedIntervalSeconds)))
  :precipitationSampleIntervalSeconds(h);
 const total=Math.max(0,Number(h.precipitation)||0);
 const rainValue=Math.max(0,Number(h.rain)||0);
 const showerValue=Math.max(0,Number(h.showers)||0);
 const rawSnowCm=Math.max(0,Number(h.snowfall)||0);
 const code=Math.round(Number(h.code)||0);
 const rawCodedType=WMO_PRECIP_TYPE[code],frozenSignal=['freezingDrizzle','freezingRain','sleet','sleetShowers','snow','snowGrains','snowStars','iceCrystals','icePellets','snowShowers'].includes(String(rawCodedType))||rawSnowCm>=.05,warmPhaseProtected=[76,77,78,79,87,88,89,90,93,94,96,99].includes(code),warmPhaseAdjusted=!h.precipitationPhenomenonObserved&&frozenSignal&&!warmPhaseProtected&&warmSurfaceRejectsPrecipitationPhase(h,code),showeryWarmPhase=['sleetShowers','snowShowers'].includes(String(rawCodedType))||showerValue>Math.max(.02,rainValue),effectiveCode=warmPhaseAdjusted?warmLiquidEquivalentCode(code,total,showeryWarmPhase,intervalSeconds):mixedForecastPrecipitationCode(total,rainValue,showerValue,rawSnowCm,code,Boolean(h.precipitationPhenomenonObserved),intervalSeconds),snowCm=warmPhaseAdjusted?0:rawSnowCm;
 const codedType=WMO_PRECIP_TYPE[effectiveCode],observedCharacter=Boolean(h.precipitationPhenomenonObserved);
 const hasRain=rainValue>=.05;
 const hasShowerAmount=showerValue>=.05;
 const hasSnow=snowCm>=.05;
 let type:PrecipType;

 const character=classifyPrecipitationCharacter(h);
 // A partial liquid split can describe a reported amount without overriding a rain code.
 const hasShowers=showerValue>=.02&&liquidComponentsKnown(h);
 const convectiveLean=character.character==='convective'||hasShowers||((Number(h.cape)||0)>=200&&(Number(h.lowCloud)||0)<75&&total>=.1);
 if(codedType==='drizzle'){
  type=observedCharacter?'drizzle':drizzlePlausible(h,total)?'drizzle':convectiveLean?'showers':'rain';
 }else if(codedType==='freezingDrizzle'){
  type=observedCharacter?'freezingDrizzle':drizzlePlausible(h,total)?'freezingDrizzle':'freezingRain';
 }else if(codedType==='snowGrains'){
  type=observedCharacter?'snowGrains':snowGrainsPlausible(h,total)?'snowGrains':convectiveLean?'snowShowers':'snow';
 }else if(codedType==='rain')type=observedCharacter?'rain':convectiveLean?'showers':'rain';
 else if(codedType==='showers')type=observedCharacter||[91,92].includes(effectiveCode)?'showers':character.character==='stratiform'?'rain':'showers';
 else if(codedType==='snow')type=observedCharacter?'snow':character.character==='convective'?'snowShowers':'snow';
 else if(codedType==='snowShowers')type=observedCharacter?'snowShowers':character.character==='stratiform'?'snow':'snowShowers';
 else if(codedType==='sleet')type=observedCharacter?'sleet':character.character==='convective'?'sleetShowers':'sleet';
 else if(codedType==='sleetShowers')type=observedCharacter?'sleetShowers':character.character==='stratiform'?'sleet':'sleetShowers';
 else if(codedType){
  // Flüssig, gefrierend, gemischt oder fest bleibt phasentreu. Lediglich der
  // objektiv gestützte Charakter Schauer versus großräumig wird korrigiert.
  type=codedType;
 }else if(hasSnow&&hasShowerAmount)type='sleetShowers';
 else if(hasSnow&&hasRain)type='sleet';
 else if(hasSnow)type='snow';
 else if(hasShowerAmount)type='showers';
 else if(hasRain||total>=.01)type='rain';
 else type='none';

 if(type==='none')return{total,type,label:'kein Niederschlag',weatherLabel:'kein Niederschlag',code,displayCode:code,intensity:'none'};
 const amount=type==='snow'||type==='snowShowers'||type==='snowGrains'||type==='snowStars'||type==='iceCrystals'||type==='icePellets'||type==='sleet'||type==='sleetShowers'||type==='wintryAfterThunder'
  ?precipitationAmountLabel({precipitation:total,snowfall:snowCm})
  :`${compactPrecipitationAmount(total)} mm`;
 const intensity=precipitationIntensityDescriptor(type,total,snowCm,intervalSeconds,effectiveCode);
 const intensityWord=intensity?.label??'leicht';
 const combinedCode=[57,59,67,69,81,84,86,88,90,92,94].includes(effectiveCode);
 const adjective=combinedCode&&intensity?.basis.includes('WMO/DWD-Code')
  ?'mäßig bis stark'
  :intensityWord;
 const inflected=adjective==='sehr stark'?'sehr starker':adjective==='stark'?'starker':adjective==='mäßig'?'mäßiger':adjective==='mäßig bis stark'?'mäßiger bis starker':'leichter';
 const weatherLabel=type==='rain'?`${inflected} Regen`
  :type==='drizzle'?`${inflected} Sprühregen`
  :type==='freezingDrizzle'?`${inflected} gefrierender Sprühregen`
  :type==='freezingRain'?`${inflected} gefrierender Regen`
  :type==='showers'?[91,92].includes(effectiveCode)?`${inflected} Regenschauer nach Gewitter`:`${inflected} Regenschauer`
  :type==='iceCrystals'?'Eisnadeln'
  :type==='snowStars'?'Vereinzelte Schneesterne'
  :type==='icePellets'?'Eiskörner'
  :type==='snow'?`${inflected} Schneefall`
  :type==='snowShowers'?`${inflected} Schneeschauer`
  :type==='sleet'?`${inflected} Schneeregen`
  :type==='sleetShowers'?`${inflected} Schneeregenschauer`
  :type==='graupelShowers'?`${inflected} Graupelschauer`
  :type==='hailShowers'?`${inflected} Hagelschauer`
  :type==='wintryAfterThunder'?`${inflected} winterlicher Niederschlag nach Gewitter`
  :PRECIP_LABEL[type];
 // Die sichtbare Intensität folgt bei direkt normierbaren Phasen (z. B. Dauerregen/Schnee)
 // der finalen MID-Rate. Bei Schauern bleibt ein expliziter WMO-Intensitätscode die
 // Mindeststufe; längere Akkumulationsintervalle dürfen ihn nicht künstlich abschwächen.
 // Die Niederschlagsphase selbst bleibt unverändert.
 const displayCode=representativePrecipitationCode(type,intensity,effectiveCode),visualIntensity=precipitationVisualIntensity(intensity);
 const liquidSignal=Math.max(rainValue,showerValue)>=.01;
 const phenomenon=type==='drizzle'?'DZ':type==='freezingDrizzle'?'FZDZ':type==='rain'?'RA':type==='freezingRain'?'FZRA':type==='showers'?'SHRA':type==='snow'?'SN':type==='snowGrains'?'SG':type==='iceCrystals'?'IC':type==='icePellets'?'PL':type==='snowShowers'?'SHSN':type==='sleet'?'RASN':type==='sleetShowers'?'SHRASN':type==='graupelShowers'?'SHGS':type==='hailShowers'?'SHGR':type==='thunderstorm'?(hasSnow&&liquidSignal?'TSRASN':hasSnow?'TSSN':liquidSignal?'TSRA':undefined):undefined;
 // Model-only freezing rain at a positive air/wet-bulb temperature does not
 // establish a frozen ground surface. Retain the WMO phase and icing pictogram
 // (never mislabel it as sleet), but express the conditional forecast honestly.
 const ground=finiteNumber(h.surfaceTemperature),air=finiteNumber(h.temperature),wetBulb=approximateWetBulbTemperature(h);
 const unconfirmedIcing=!observedCharacter&&(type==='freezingRain'||type==='freezingDrizzle')&&Number.isFinite(air)&&air>=1&&Number.isFinite(wetBulb)&&wetBulb>0&&!(Number.isFinite(ground)&&ground<=.5);
 const phaseWording=unconfirmedIcing?`${weatherLabel} möglich`:weatherLabel;
 const label=`${phaseWording} ${amount}`;
 return{total,type,label,weatherLabel:phaseWording,code,displayCode,intensity:visualIntensity,phenomenon};
}

const PRECIP_TYPE_ORDER:PrecipType[]=['drizzle','freezingDrizzle','rain','freezingRain','showers','sleet','sleetShowers','snow','snowGrains','snowStars','iceCrystals','icePellets','snowShowers','graupelShowers','hailShowers','wintryAfterThunder','thunderstorm','thunderstormHail'];

export function presentPrecipTypes(series:{type:PrecipType}[]){
 return PRECIP_TYPE_ORDER.filter(type=>series.some(item=>item.type===type)) as Exclude<PrecipType,'none'>[];
}

export function precipitationAmountLabel(input:{precipitation?:number;snowfall?:number;precipitationAvailable?:boolean},{snowSymbol=true}:{snowSymbol?:boolean}={}){
 const precipitation=input.precipitationAvailable===false||typeof input.precipitation!=='number'||!Number.isFinite(input.precipitation)||input.precipitation<0?NaN:input.precipitation,snowfall=typeof input.snowfall==='number'&&Number.isFinite(input.snowfall)?Math.max(0,input.snowfall):0,base=`${compactPrecipitationAmount(precipitation)} mm`;
 return snowfall>0?`${base} · ${snowSymbol?'❄ ':''}${compactSnowfallAmount(snowfall)} cm`:base;
}

export function compactPrecipitationTypeLabel(type:PrecipType){
 if(type==='drizzle')return'Sprühregen';
 if(type==='freezingDrizzle')return'Gefr. Sprühregen';
 if(type==='rain')return'Regen';
 if(type==='freezingRain')return'Gefr. Regen';
 if(type==='showers')return'Regenschauer';
 if(type==='snow')return'Schnee';
 if(type==='snowGrains')return'Schneegriesel';
 if(type==='snowStars')return'Schneesterne';
 if(type==='iceCrystals')return'Eisnadeln';
 if(type==='icePellets')return'Eiskörner';
 if(type==='snowShowers')return'Schneeschauer';
 if(type==='sleet')return'Schneeregen';
 if(type==='sleetShowers')return'Schneeregenschauer';
 if(type==='graupelShowers')return'Graupelschauer';
 if(type==='hailShowers')return'Hagelschauer';
 if(type==='wintryAfterThunder')return'Winterl. Niederschlag';
 if(type==='thunderstormHail')return'Gewitter · Graupel/Hagel';
 if(type==='thunderstorm')return'Gewitter';
 return'Kein Niederschlag';
}

/**
 * Glatteis entsteht schon aus Spuren. In Tages- und Nachtsymbolen zählt
 * gefrierender Niederschlag deshalb unabhängig von Menge und Dauer, sobald ein
 * messbarer Betrag oder mindestens 30 % Wahrscheinlichkeit vorliegt. Nur Gewitter
 * geht vor. Warme Fehlcodes sind durch precipitationParts bereits ausgeschlossen.
 * Das ist ein Symbolhinweis der Modellprognose, keine amtliche Warnung.
 */
export function freezingPrecipitationSamples<T extends PrecipSample>(samples:T[]){
 return samples.map(sample=>({sample,part:precipitationParts(sample)}))
  .filter(({sample,part})=>(part.type==='freezingRain'||part.type==='freezingDrizzle')&&(Number(sample.precipitation)>=.01||Number(sample.probability)>=30))
  .sort((a,b)=>b.part.displayCode-a.part.displayCode||b.part.total-a.part.total);
}

export function dominantPrecipitationForm(samples:PrecipSample[]){
 const scored=new Map<Exclude<PrecipType,'none'>,{score:number;code:number}>();
 for(const sample of samples){
  const part=precipitationParts(sample);if(part.type==='none')continue;
  const type=part.type as Exclude<PrecipType,'none'>,probability=Math.max(0,Math.min(100,Number(sample.probability)||0)),liquid=Math.max(0,Number(sample.precipitation)||0),snow=Math.max(0,Number(sample.snowfall)||0);
  if(probability<20&&liquid<.05&&snow<.05)continue;
  const phaseWeight=type==='thunderstormHail'||type==='thunderstorm'?1.6:type==='freezingRain'||type==='freezingDrizzle'?1.45:type==='sleet'||type==='sleetShowers'||type==='wintryAfterThunder'?1.35:type==='snow'||type==='snowShowers'||type==='snowGrains'||type==='snowStars'||type==='iceCrystals'||type==='icePellets'||type==='graupelShowers'||type==='hailShowers'?1.3:type==='showers'?1.15:1;
  const score=(.25+probability/100)*(1+Math.min(3,liquid*1.25+snow*.28))*phaseWeight,current=scored.get(type);
  if(current)current.score+=score;else scored.set(type,{score,code:part.displayCode});
 }
 const winner=[...scored.entries()].sort((a,b)=>b[1].score-a[1].score)[0];
 if(winner?.[0]!=='thunderstorm'&&winner?.[0]!=='thunderstormHail'){const freezing=freezingPrecipitationSamples(samples)[0]?.part;if(freezing)return{type:freezing.type as Exclude<PrecipType,'none'>,label:compactPrecipitationTypeLabel(freezing.type as Exclude<PrecipType,'none'>),code:freezing.displayCode}}
 if(!winner)return null;
 return{type:winner[0],label:compactPrecipitationTypeLabel(winner[0]),code:winner[1].code};
}
