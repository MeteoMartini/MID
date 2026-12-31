import {climateDayFrequenciesValid,countClimateDay,emptyClimateDayFrequencies,type ClimateDayFrequencies} from './climateDayFrequencies';
import {formatWeatherAmount} from './weatherValueFormat';
import {pruneStorageEntries,touchMapEntry,writeBoundedMapEntry,writeBoundedStorage} from './cachePolicy';
import {guardedOpenMeteoFetch} from './openMeteoGuard';
import {fetchWorkerJson} from './workerClient';
import {travelFieldStats,type TravelFieldRule,type TravelFieldCoverage} from './travelPeriodIntegrity';
export type TravelPreference='balanced'|'dry'|'warm'|'cold'|'sunny'|'snow'|'calm';

export type TravelReferenceCoverage={expectedYears:number;minimumYears:number;duplicateYears:number;valid:Record<string,number>};
export type TravelClimateDay={
 /** Historical daily-field sample counts, distinct from travel interval coverage. */
 referenceCoverage?:TravelReferenceCoverage;
 key:string;
 maxMean:number;
 minMean:number;
 meanMean:number;
 /** Original ERA5 24-hour 2m temperature mean; never derived from daily Tmax/Tmin. Unset until provider evidence is available. */
 nativeMean2mClimatology?:number;
 maxP25:number;
 maxP75:number;
 minP25:number;
 minP75:number;
 precipitationMean:number;
 /** Historical frequency of local calendar days with >=1 mm total precipitation, not generic forecast PoP. */
 wetProbability:number;
 sunshineMeanHours:number;
 daylightMeanHours:number;
 windMaxMean:number;
 windMean?:number;
 gustMaxMean?:number;
 gustRecordMax?:number;
 windDirection?:number;
 snowfallMean:number;
 snowProbability?:number;
 snowDepthMean?:number;
 snowCoverProbability?:number;
 /** Independent reference-year evidence for sampled daily snow-depth maxima. */
 snowDepthEvidence?:SnowDepthEvidence;
 cloudMean:number;
 weatherCode:number;
 years:number;
 /** Optional travel-fusion diagnostics; values remain meteorological data, not UI state. */
 forecastShare?:number;
 forecastSource?:string;
};

export type TravelClimateDataset={
 dailyReferenceSchema?:'mid-reference-years-v1';
 dailyTimeBasis?:SnowTimeBasis;
 createdAt:number;
 latitude:number;
 longitude:number;
 elevation?:number;
 timezone:string;
 source:string;
 referencePeriod:string;
 days:Record<string,TravelClimateDay>;
 /** Echte Tageshäufigkeiten je Monat für Bewölkung und Windrose. */
 dayFrequencies?:ClimateDayFrequencies;
 snowDepthIncluded:boolean;
 snowDepthWarning?:string;
};

export type TravelDatePoint=TravelClimateDay&{date:string};

export type TravelSummary={
 /** Coverage of the selected travel days, not the underlying climate reference years. Absent in legacy snapshots. */
 coverage?:Record<string,TravelFieldCoverage>;
 /** Persisted evidence marker; legacy summaries without it require reanalysis. */
 wetDayBasis?:'climatology-ge1mm';
 start:string;
 end:string;
 days:number;
 avgMax:number;
 avgMin:number;
 avgMean:number;
 avgMaxP25:number;
 avgMaxP75:number;
 precipitationTotal:number;
 wetDaysExpected:number;
 sunshineTotal:number;
 sunshinePerDay:number;
 daylightPerDay:number;
 windMaxMean:number;
 snowfallTotal:number;
 snowDepthMean?:number;
 snowCoverDaysExpected?:number;
 cloudMean:number;
};

export type TravelConstraints={
 minAvgMax?:number;
 maxAvgMax?:number;
 maxWetDays?:number;
 minSunHoursPerDay?:number;
 /** Canonical MID wind unit: knots. */
 maxWindKt?:number;
 /** Legacy compatibility for pre-v0.9.65.2 callers. */
 maxWindKmh?:number;
 maxWindLabel?:string;
 minSnowDepthCm?:number;
};

export type TravelWindowResult={
 start:string;
 end:string;
 points:TravelDatePoint[];
 summary:TravelSummary;
 score:number;
 meetsAll:boolean;
 unmet:string[];
};

type HistoricalDailyPayload={
 latitude?:number;
 longitude?:number;
 elevation?:number;
 timezone?:string;
 utc_offset_seconds?:number;
 daily_units?:Record<string,string>;
 daily?:Record<string,(string|number|null)[]>;
 error?:boolean;
 reason?:string;
};

type HistoricalHourlyPayload={
 latitude?:number;
 longitude?:number;
 timezone?:string;
 utc_offset_seconds?:number;
 hourly_units?:Record<string,string>;
 hourly?:Record<string,(string|number|null)[]>;
 error?:boolean;
 reason?:string;
};

export type TravelWaterClimatology={
 temperature:number;
 gridDistanceKm:number;
 referencePeriod:string;
 days:number;
 source:string;
};

type TravelWaterPeriodCache={
 createdAt:number;
 latitude:number;
 longitude:number;
 available:boolean;
 gridDistanceKm:number;
 temperature:number|null;
 days:number;
 referencePeriod:string;
 source:string;
};

type TravelWaterWorkerPayload={
 schema?:string;
 available?:boolean;
 temperature?:number|null;
 gridDistanceKm?:number|null;
 grid?:{latitude?:number;longitude?:number};
 days?:number;
 referencePeriod?:string;
 source?:string;
 reason?:string;
 version?:string;
 error?:string;
};

type Bucket={
 max:number[];
 min:number[];
 mean:number[];
 precipitation:number[];
 wet:number;
 snow:number;
 sunshine:number[];
 daylight:number[];
 wind:number[];
 windMean:number[];
 gust:number[];
 windDirection:number[];
 snowfall:number[];
 cloud:number[];
 codes:Map<number,number>;
};

const BASE_CACHE_PREFIX='mid:travel-climate:1991-2020:v11:';
const SNOW_CACHE_PREFIX='mid:travel-snow-depth:1991-2020:v5:';
const WATER_CACHE_PREFIX='mid:travel-water-climate:noaa-oisst-1991-2020:v5:';
const CACHE_MAX_AGE=3*365*86400000;
const CLIMATE_GRID_DEGREES=.1;
const WATER_GRID_DEGREES=.01;
const COASTAL_WATER_MAX_DISTANCE_KM=80;
const CLIMATE_ELEVATION_STEP=250;
const DAILY_VARIABLES_BASE=['weather_code','temperature_2m_max','temperature_2m_min','precipitation_sum','sunshine_duration','daylight_duration','wind_speed_10m_max','wind_speed_10m_mean','wind_direction_10m_dominant','cloud_cover_mean','snowfall_sum'];
const DAILY_GUST_VARIABLE='wind_gusts_10m_max';
const DAILY_VARIABLES=[...DAILY_VARIABLES_BASE,DAILY_GUST_VARIABLE].join(',');
const DAILY_VARIABLES_WITHOUT_GUST=DAILY_VARIABLES_BASE.join(',');
const memoryCache=new Map<string,unknown>();
const inFlightRequests=new Map<string,Promise<unknown>>();
const TRAVEL_MEMORY_CACHE_LIMIT=32;
const TRAVEL_STORAGE_CACHE_LIMIT=24;
const TRAVEL_CACHE_PREFIXES=[BASE_CACHE_PREFIX,'mid:travel-climate:1991-2020:v10:','mid:travel-climate:1991-2020:v9:','mid:travel-climate:1991-2020:v8:','mid:travel-climate:1991-2020:v7:',SNOW_CACHE_PREFIX,'mid:travel-snow-depth:1991-2020:v4:','mid:travel-snow-depth:1991-2020:v3:',WATER_CACHE_PREFIX];
let storagePruned=false;

function rounded(value:number,step:number){return Math.round(value/step)*step}
function normalizedClimateLocation(location:{latitude:number;longitude:number;elevation?:number}){return{latitude:rounded(location.latitude,CLIMATE_GRID_DEGREES),longitude:rounded(location.longitude,CLIMATE_GRID_DEGREES),elevation:Number.isFinite(location.elevation)?rounded(Number(location.elevation),CLIMATE_ELEVATION_STEP):undefined}}
function normalizedWaterLocation(location:{latitude:number;longitude:number}){return{latitude:rounded(location.latitude,WATER_GRID_DEGREES),longitude:rounded(location.longitude,WATER_GRID_DEGREES)}}
// Auto uses provider terrain; known zero requests sea-level support. Versioned keys isolate ambiguous legacy entries.
function cacheKey(prefix:string,latitude:number,longitude:number,elevation?:number){return`${prefix}${latitude.toFixed(1)}:${longitude.toFixed(1)}:${Number.isFinite(elevation)?'known:'+Math.round(Number(elevation)):'auto'}`}
function waterCacheKey(prefix:string,latitude:number,longitude:number){return`${prefix}${latitude.toFixed(2)}:${longitude.toFixed(2)}`}
function prepareStorage(){if(storagePruned||typeof localStorage==='undefined')return;storagePruned=true;try{pruneStorageEntries(localStorage,TRAVEL_CACHE_PREFIXES,TRAVEL_STORAGE_CACHE_LIMIT,CACHE_MAX_AGE)}catch{}}
function readCache<T>(key:string):T|null{prepareStorage();const memory=touchMapEntry(memoryCache,key) as ({createdAt?:number}&T)|undefined;if(memory&&Number.isFinite(memory.createdAt)&&Date.now()-Number(memory.createdAt)<=CACHE_MAX_AGE)return memory;if(memory)memoryCache.delete(key);try{const raw=localStorage.getItem(key);if(!raw)return null;const parsed=JSON.parse(raw) as {createdAt?:number}&T;if(!Number.isFinite(parsed.createdAt)||Date.now()-Number(parsed.createdAt)>CACHE_MAX_AGE){localStorage.removeItem(key);return null}writeBoundedMapEntry(memoryCache,key,parsed,TRAVEL_MEMORY_CACHE_LIMIT);return parsed}catch{return null}}
function writeCache(key:string,value:unknown){writeBoundedMapEntry(memoryCache,key,value,TRAVEL_MEMORY_CACHE_LIMIT);try{writeBoundedStorage(localStorage,key,value,TRAVEL_CACHE_PREFIXES,TRAVEL_STORAGE_CACHE_LIMIT,CACHE_MAX_AGE)}catch{}}
async function sharedRequest<T>(key:string,load:()=>Promise<T>):Promise<T>{const active=touchMapEntry(inFlightRequests,key) as Promise<T>|undefined;if(active)return active;const request=load().finally(()=>inFlightRequests.delete(key));writeBoundedMapEntry(inFlightRequests,key,request,TRAVEL_MEMORY_CACHE_LIMIT);return request}
async function waitForShared<T>(promise:Promise<T>,signal?:AbortSignal):Promise<T>{if(!signal)return promise;if(signal.aborted)throw abortError();return new Promise<T>((resolve,reject)=>{const abort=()=>reject(abortError());signal.addEventListener('abort',abort,{once:true});promise.then(value=>{signal.removeEventListener('abort',abort);resolve(value)},error=>{signal.removeEventListener('abort',abort);reject(error)})})}
function numberAt(values:unknown[],index:number){const raw=values[index];if(raw===null||raw===undefined||raw==='')return Number.NaN;return typeof raw==='number'&&Number.isFinite(raw)?raw:Number.NaN}
function mean(values:number[]){const finite=values.filter(Number.isFinite);return finite.length?finite.reduce((sum,value)=>sum+value,0)/finite.length:Number.NaN}
function pairedDailyWindDirection(direction:number,meanWind:number,units?:Record<string,string>){return units?.time==='iso8601'&&units.wind_speed_10m_mean==='kn'&&units.wind_direction_10m_dominant==='°'&&Number.isFinite(meanWind)&&meanWind>0&&Number.isFinite(direction)&&direction>=0&&direction<=360?direction:NaN}
function circularMean(values:number[]){const finite=values.filter(value=>Number.isFinite(value)&&value>=0&&value<=360);if(!finite.length)return Number.NaN;const vector=finite.reduce((sum,value)=>({x:sum.x+Math.sin(value*Math.PI/180),y:sum.y+Math.cos(value*Math.PI/180)}),{x:0,y:0});/* Numerical cancellation only: no physical concentration threshold. */if(Math.hypot(vector.x,vector.y)/finite.length<=32*Number.EPSILON)return Number.NaN;return(Math.atan2(vector.x,vector.y)*180/Math.PI+360)%360}
function quantile(values:number[],q:number){const finite=values.filter(Number.isFinite).sort((a,b)=>a-b);if(!finite.length)return Number.NaN;const position=(finite.length-1)*q,lower=Math.floor(position),upper=Math.ceil(position);return lower===upper?finite[lower]:finite[lower]+(finite[upper]-finite[lower])*(position-lower)}
function mode(codes:Map<number,number>){let best=3,count=-1;for(const[code,next]of codes)if(next>count){best=code;count=next}return best}
function dateKey(value:string){return String(value).slice(5,10)}
function emptyBucket():Bucket{return{max:[],min:[],mean:[],precipitation:[],wet:0,snow:0,sunshine:[],daylight:[],wind:[],windMean:[],gust:[],windDirection:[],snowfall:[],cloud:[],codes:new Map()}}
function addFinite(array:number[],value:number){if(Number.isFinite(value))array.push(value)}
function abortError(){return new DOMException('Abgebrochen','AbortError')}
async function fetchJson<T>(url:string):Promise<T>{const controller=new AbortController(),timer=globalThis.setTimeout(()=>controller.abort(new DOMException('Historische Wetterdaten haben das Zeitlimit überschritten.','TimeoutError')),30000);try{const response=await guardedOpenMeteoFetch(url,{signal:controller.signal,cache:'force-cache',headers:{Accept:'application/json'}},{priority:'normal'}),payload=await response.json().catch(()=>({}));if(!response.ok||(payload as {error?:boolean}).error)throw new Error(String((payload as {reason?:string}).reason||`Open-Meteo HTTP ${response.status}`));return payload as T}finally{globalThis.clearTimeout(timer)}}

const REQUIRED_DAILY_FIELDS=['weather_code','temperature_2m_max','temperature_2m_min','precipitation_sum','sunshine_duration','daylight_duration','wind_speed_10m_max','snowfall_sum'] as const;
const REQUIRED_DAILY_UNITS={weather_code:'wmo code',temperature_2m_max:'°C',temperature_2m_min:'°C',precipitation_sum:'mm',sunshine_duration:'s',daylight_duration:'s',wind_speed_10m_max:'kn',snowfall_sum:'cm'} as const;
const OPTIONAL_DAILY_UNITS={wind_speed_10m_mean:'kn',wind_direction_10m_dominant:'°',cloud_cover_mean:'%',wind_gusts_10m_max:'kn'} as const;
function finiteShare(values:unknown[],count:number){if(!count)return 0;let finite=0;for(let index=0;index<count;index++){const raw=values[index];if(typeof raw==='number'&&Number.isFinite(raw))finite++}return finite/count}
/** Provider boundary: require actual units and aligned required arrays; isolate unsupported optional fields. */
export function assertTravelHistoricalPayload(payload:HistoricalDailyPayload):HistoricalDailyPayload{
 const daily=payload.daily??{},units=payload.daily_units,times=daily.time;
 if(units?.time!=='iso8601'||!Array.isArray(times))throw new Error('Historische Klimadaten: Zeitachse oder Einheit nicht belegt.');
 const count=times.length;if(count<9000)throw new Error('Die historische Klimareihe ist unvollständig. Bitte später erneut versuchen.');
 for(const field of REQUIRED_DAILY_FIELDS){
  const values=daily[field];
  if(units[field]!==REQUIRED_DAILY_UNITS[field])throw new Error(`Historische Klimadaten: Einheit nicht kompatibel (${field}).`);
  if(!Array.isArray(values)||values.length!==count||finiteShare(values,count)<.9)throw new Error(`Historische Klimadaten unvollständig (${field}).`);
 }
 const sunshine=daily.sunshine_duration,daylight=daily.daylight_duration,wind=daily.wind_speed_10m_max;
 const hasDaylight=daylight.some(value=>typeof value==='number'&&value>6*3600),hasSunshine=sunshine.some(value=>typeof value==='number'&&value>0),hasWind=wind.some(value=>typeof value==='number'&&value>.05);
 if(hasDaylight&&!hasSunshine)throw new Error('Historische Sonnenscheindauer ist für diese Quelle unplausibel (durchgehend 0 h).');
 if(!hasWind)throw new Error('Historische Windreihe ist für diese Quelle unplausibel (durchgehend 0).');
 const qualifiedDaily={...daily};
 for(const [field,unit] of Object.entries(OPTIONAL_DAILY_UNITS)){
  const values=daily[field];
  if(units[field]!==unit||!Array.isArray(values)||values.length!==count)delete qualifiedDaily[field];
 }
 return {...payload,daily:qualifiedDaily};
}

export function aggregateTravelClimate(payload:HistoricalDailyPayload):TravelClimateDataset{
 const daily=payload.daily??{},times=daily.time??[],indices=new Map<string,number>(),duplicates=new Map<string,number>(),buckets=new Map<string,Bucket>(),dayFrequencies=emptyClimateDayFrequencies();
 for(let index=0;index<times.length;index++){
  const date=times[index];
  if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<'1991-01-01'||date>'2020-12-31')continue;
  const epoch=Date.parse(date+'T00:00:00Z');
  if(!Number.isFinite(epoch)||new Date(epoch).toISOString().slice(0,10)!==date)continue;
  if(indices.has(date)){if(indices.get(date)!==-1){const key=dateKey(date);duplicates.set(key,(duplicates.get(key)??0)+1)}indices.set(date,-1)}
  else indices.set(date,index);
 }
 const nonnegative=(value:number)=>value>=0?value:NaN;
 const percentage=(value:number)=>value>=0&&value<=100?value:NaN;
 for(const [date,index] of indices){
  if(index<0)continue;
  const key=dateKey(date),bucket=buckets.get(key)??emptyBucket();
  let max=numberAt(daily.temperature_2m_max??[],index),min=numberAt(daily.temperature_2m_min??[],index);
  if(Number.isFinite(max)&&Number.isFinite(min)&&max<min){max=NaN;min=NaN}
  const precipitation=nonnegative(numberAt(daily.precipitation_sum??[],index)),sunshine=nonnegative(numberAt(daily.sunshine_duration??[],index)),daylight=nonnegative(numberAt(daily.daylight_duration??[],index)),wind=nonnegative(numberAt(daily.wind_speed_10m_max??[],index)),windMean=nonnegative(numberAt(daily.wind_speed_10m_mean??[],index)),gust=nonnegative(numberAt(daily.wind_gusts_10m_max??[],index)),windDirection=numberAt(daily.wind_direction_10m_dominant??[],index),cloud=percentage(numberAt(daily.cloud_cover_mean??[],index)),snowfall=nonnegative(numberAt(daily.snowfall_sum??[],index)),code=numberAt(daily.weather_code??[],index),meanValue=Number.isFinite(max)&&Number.isFinite(min)?max/2+min/2:NaN;
  addFinite(bucket.max,max);addFinite(bucket.min,min);addFinite(bucket.mean,meanValue);addFinite(bucket.precipitation,precipitation);addFinite(bucket.sunshine,sunshine/3600);addFinite(bucket.daylight,daylight/3600);addFinite(bucket.wind,wind);addFinite(bucket.windMean,windMean);addFinite(bucket.gust,gust);addFinite(bucket.windDirection,pairedDailyWindDirection(windDirection,windMean,payload.daily_units));addFinite(bucket.snowfall,snowfall);addFinite(bucket.cloud,cloud);
  countClimateDay(dayFrequencies,Number(date.slice(5,7)),{cloud,direction:pairedDailyWindDirection(windDirection,windMean,payload.daily_units),wind:windMean,gust});
  if(Number.isFinite(precipitation)&&precipitation>=1)bucket.wet++;
  if(Number.isFinite(snowfall)&&snowfall>=.1)bucket.snow++;
  if(Number.isInteger(code)&&code>=0&&code<=99)bucket.codes.set(code,(bucket.codes.get(code)??0)+1);
  buckets.set(key,bucket);
 }
 const days:Record<string,TravelClimateDay>={};
 for(const[key,bucket]of buckets){
  const expectedYears=key==='02-29'?8:30,minimumYears=Math.ceil(expectedYears*.8),codeYears=[...bucket.codes.values()].reduce((sum,n)=>sum+n,0);
  const valid={max:bucket.max.length,min:bucket.min.length,pairedMean:bucket.mean.length,precipitation:bucket.precipitation.length,sunshine:bucket.sunshine.length,daylight:bucket.daylight.length,wind:bucket.wind.length,windMean:bucket.windMean.length,gust:bucket.gust.length,windDirection:bucket.windDirection.length,snowfall:bucket.snowfall.length,cloud:bucket.cloud.length,weatherCode:codeYears};
  const admitted=(values:number[])=>values.length>=minimumYears?values:[];
  const amount=admitted(bucket.precipitation),snow=admitted(bucket.snowfall),max=admitted(bucket.max),min=admitted(bucket.min),gust=admitted(bucket.gust);
  const years=Math.max(...Object.values(valid));
  days[key]={key,maxMean:mean(max),minMean:mean(min),meanMean:mean(admitted(bucket.mean)),maxP25:quantile(max,.25),maxP75:quantile(max,.75),minP25:quantile(min,.25),minP75:quantile(min,.75),precipitationMean:mean(amount),wetProbability:amount.length?bucket.wet/amount.length*100:NaN,sunshineMeanHours:mean(admitted(bucket.sunshine)),daylightMeanHours:mean(admitted(bucket.daylight)),windMaxMean:mean(admitted(bucket.wind)),windMean:mean(admitted(bucket.windMean)),gustMaxMean:gust.length?mean(gust):undefined,gustRecordMax:gust.length?Math.max(...gust):undefined,windDirection:circularMean(admitted(bucket.windDirection)),snowfallMean:mean(snow),snowProbability:snow.length?bucket.snow/snow.length*100:NaN,cloudMean:mean(admitted(bucket.cloud)),weatherCode:codeYears>=minimumYears?mode(bucket.codes):NaN,years,referenceCoverage:{expectedYears,minimumYears,duplicateYears:duplicates.get(key)??0,valid}};
 }
 return{createdAt:Date.now(),latitude:Number(payload.latitude),longitude:Number(payload.longitude),elevation:typeof payload.elevation==='number'&&Number.isFinite(payload.elevation)?payload.elevation:undefined,timezone:String(payload.timezone||'auto'),source:'Open-Meteo ERA5-Seamless · ERA5-Land + ERA5',referencePeriod:'1991–2020',dailyReferenceSchema:'mid-reference-years-v1',dailyTimeBasis:dailySnowBasis(payload),days,dayFrequencies,snowDepthIncluded:false};
}

type SnowTimeBasis={convention:'fixed-offset-iso8601-v1';timezone:string;utcOffsetSeconds:number};
export type SnowDepthEvidence={statistic:'hourly-sampled-daily-max-v1';expectedYears:number;minimumYears:number;years:number;invalidDays:number;absentDays:number;mean:number|null;probability:number|null};
type SnowDepthCache={createdAt:number;basis:SnowTimeBasis;values:Record<string,SnowDepthEvidence>};
function snowBasisValid(basis:SnowTimeBasis|undefined):basis is SnowTimeBasis{
 return !!basis&&basis.convention==='fixed-offset-iso8601-v1'&&typeof basis.timezone==='string'&&basis.timezone.length>0&&basis.timezone!=='auto'&&Number.isInteger(basis.utcOffsetSeconds)&&Math.abs(basis.utcOffsetSeconds)<=14*3600&&basis.utcOffsetSeconds%60===0;
}
function dailySnowBasis(payload:HistoricalDailyPayload):SnowTimeBasis|undefined{
 if(payload.daily_units?.time!=='iso8601'||typeof payload.timezone!=='string'||typeof payload.utc_offset_seconds!=='number')return undefined;
 const basis:SnowTimeBasis={convention:'fixed-offset-iso8601-v1',timezone:payload.timezone,utcOffsetSeconds:payload.utc_offset_seconds};
 return snowBasisValid(basis)?basis:undefined;
}
function snowCalendarKeyValid(key:string):boolean{
 if(!/^\d{2}-\d{2}$/.test(key))return false;
 const epoch=Date.parse('2000-'+key+'T00:00:00Z');
 return Number.isFinite(epoch)&&new Date(epoch).toISOString().slice(5,10)===key;
}
export function snowDepthEvidenceValid(row:SnowDepthEvidence|undefined,key:string):boolean{
 if(!row||!snowCalendarKeyValid(key)||row.statistic!=='hourly-sampled-daily-max-v1')return false;
 const expected=key==='02-29'?8:30;
 if(row.expectedYears!==expected||row.minimumYears!==Math.ceil(expected*.8)||![row.years,row.invalidDays,row.absentDays].every(n=>Number.isInteger(n)&&n>=0&&n<=expected)||row.years+row.invalidDays+row.absentDays!==expected)return false;
 if(row.mean===null&&row.probability===null)return true;
 return row.years>=row.minimumYears&&typeof row.mean==='number'&&Number.isFinite(row.mean)&&row.mean>=0&&typeof row.probability==='number'&&Number.isFinite(row.probability)&&row.probability>=0&&row.probability<=100;
}
export function snowDepthReference(payload:HistoricalHourlyPayload,basis:SnowTimeBasis|undefined):Record<string,SnowDepthEvidence>|null{
 if(!snowBasisValid(basis)||payload.timezone!==basis.timezone||payload.utc_offset_seconds!==basis.utcOffsetSeconds||payload.hourly_units?.time!=='iso8601'||payload.hourly_units?.snow_depth!=='m')return null;
 const time=payload.hourly?.time,values=payload.hourly?.snow_depth;
 // Bound work by the fixed 1991–2020 calendar domain; no coercion or unbounded duplicate data.
 if(!Array.isArray(time)||!Array.isArray(values)||!time.length||time.length!==values.length||time.length>10958*24)return null;
 const rows=new Map<string,{seen:number;valid:number;max:number;duplicate:boolean}>(),FULL=(1<<24)-1;
 for(let i=0;i<time.length;i++){
  const t=time[i];
  if(typeof t!=='string'||!/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):00(?::00)?$/.test(t))return null;
  const date=t.slice(0,10),hour=Number(t.slice(11,13));
  if(date<'1991-01-01'||date>'2020-12-31')return null;
  let row=rows.get(date);
  if(!row){
   const stamp=Date.parse(date+'T00:00:00Z');
   if(!Number.isFinite(stamp)||new Date(stamp).toISOString().slice(0,10)!==date)return null;
   row={seen:0,valid:0,max:0,duplicate:false};rows.set(date,row);
  }
  const bit=1<<hour;
  if(row.seen&bit){row.duplicate=true;continue;}
  row.seen|=bit;
  const v=values[i];
  if(typeof v!=='number'||!Number.isFinite(v)||v<0||!Number.isFinite(v*100))continue;
  row.valid|=bit;row.max=Math.max(row.max,v*100);
 }
 const bins:Record<string,{expectedYears:number;years:number;invalidDays:number;sum:number;cover:number}>=Object.create(null);
 for(let month=1;month<=12;month++){
  const maxDay=new Date(Date.UTC(2000,month,0)).getUTCDate();
  for(let day=1;day<=maxDay;day++){
   const key=String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0');
   bins[key]={expectedYears:key==='02-29'?8:30,years:0,invalidDays:0,sum:0,cover:0};
  }
 }
 for(const [date,row] of rows){
  const b=bins[date.slice(5)];
  if(row.duplicate||row.seen!==FULL||row.valid!==FULL){b.invalidDays++;continue;}
  b.years++;b.sum+=row.max;if(row.max>=1)b.cover++;
 }
 const result:Record<string,SnowDepthEvidence>=Object.create(null);
 for(const [key,b] of Object.entries(bins)){
  const minimumYears=Math.ceil(b.expectedYears*.8),qualified=b.years>=minimumYears&&Number.isFinite(b.sum);
  result[key]={statistic:'hourly-sampled-daily-max-v1',expectedYears:b.expectedYears,minimumYears,years:b.years,invalidDays:b.invalidDays,absentDays:b.expectedYears-b.years-b.invalidDays,mean:qualified?b.sum/b.years:null,probability:qualified?b.cover/b.years*100:null};
 }
 return result;
}

function readSnowCache(key:string,basis:SnowTimeBasis):SnowDepthCache|null{
 const cached=readCache<SnowDepthCache>(key);
 if(!cached||!snowBasisValid(cached.basis)||cached.basis.timezone!==basis.timezone||cached.basis.utcOffsetSeconds!==basis.utcOffsetSeconds||!cached.values||typeof cached.values!=='object'||Array.isArray(cached.values))return null;
 const entries=Object.entries(cached.values);
 return entries.length===366&&entries.every(([key,row])=>snowDepthEvidenceValid(row,key))?cached:null;
}

function readBaseClimateCache(key:string):TravelClimateDataset|null{
 const dataset=readCache<TravelClimateDataset>(key);
 if(!dataset||dataset.dailyReferenceSchema!=='mid-reference-years-v1'||!dataset.days||typeof dataset.days!=='object'||Array.isArray(dataset.days)||!climateDayFrequenciesValid(dataset.dayFrequencies))return null;
 const entries=Object.entries(dataset.days);
 if(!entries.length||entries.length>366||!entries.every(([key,day])=>day?.key===key)||!travelReferenceCoverageValid(entries.map(([,day])=>day)))return null;
 return dataset;
}
export async function fetchTravelClimatology(location:{latitude:number;longitude:number;elevation?:number},includeSnowDepth:boolean,signal?:AbortSignal):Promise<TravelClimateDataset>{
 const climateLocation=normalizedClimateLocation(location),baseKey=cacheKey(BASE_CACHE_PREFIX,climateLocation.latitude,climateLocation.longitude,climateLocation.elevation);let dataset=readBaseClimateCache(baseKey);
 if(!dataset){
  const request=sharedRequest<TravelClimateDataset>(baseKey,async()=>{const cached=readBaseClimateCache(baseKey);if(cached)return cached;const makeParams=(daily:string)=>{const params=new URLSearchParams({latitude:String(climateLocation.latitude),longitude:String(climateLocation.longitude),start_date:'1991-01-01',end_date:'2020-12-31',daily,timezone:'auto',models:'era5_seamless',cell_selection:'land',temperature_unit:'celsius',precipitation_unit:'mm',wind_speed_unit:'kn'});if(Number.isFinite(climateLocation.elevation))params.set('elevation',String(climateLocation.elevation));return params};let payload:HistoricalDailyPayload;try{payload=await fetchJson<HistoricalDailyPayload>(`https://archive-api.open-meteo.com/v1/archive?${makeParams(DAILY_VARIABLES)}`)}catch{payload=await fetchJson<HistoricalDailyPayload>(`https://archive-api.open-meteo.com/v1/archive?${makeParams(DAILY_VARIABLES_WITHOUT_GUST)}`)}const result=aggregateTravelClimate(assertTravelHistoricalPayload(payload));writeCache(baseKey,result);return result});
  dataset=await waitForShared(request,signal);
 }
 if(!includeSnowDepth)return dataset;
 const basis=dataset.dailyTimeBasis;
 if(!snowBasisValid(basis)||basis.timezone!==dataset.timezone)return{...dataset,snowDepthIncluded:false,snowDepthWarning:'Historische Schneehöhe: Zeitbasis der Tagesdaten nicht belegt.'};
 const snowKey=cacheKey(SNOW_CACHE_PREFIX,climateLocation.latitude,climateLocation.longitude,climateLocation.elevation)+':'+encodeURIComponent(basis.timezone)+':'+basis.utcOffsetSeconds;
 let snow=readSnowCache(snowKey,basis)?.values;
 if(!snow){
  try{
   const request=sharedRequest<SnowDepthCache>(snowKey,async()=>{
    const cached=readSnowCache(snowKey,basis);if(cached)return cached;
    const params=new URLSearchParams({latitude:String(climateLocation.latitude),longitude:String(climateLocation.longitude),start_date:'1991-01-01',end_date:'2020-12-31',hourly:'snow_depth',timezone:'auto',models:'era5_land',cell_selection:'land',precipitation_unit:'mm'});
    if(Number.isFinite(climateLocation.elevation))params.set('elevation',String(climateLocation.elevation));
    const values=snowDepthReference(await fetchJson<HistoricalHourlyPayload>(`https://archive-api.open-meteo.com/v1/archive?${params}`),basis);
    if(!values)throw new Error('Zeitbasis, Einheit oder Stundenstruktur nicht kompatibel.');
    const value={createdAt:Date.now(),basis,values};writeCache(snowKey,value);return value;
   });
   snow=(await waitForShared(request,signal)).values;
  }catch(error){if(signal?.aborted)throw abortError();return{...dataset,snowDepthIncluded:false,snowDepthWarning:error instanceof Error?`Historische Schneehöhe nicht verfügbar: ${error.message}`:'Historische Schneehöhe nicht verfügbar.'}}
 }
 const days={...dataset.days};let qualified=0,partial=false;
 for(const[key,day]of Object.entries(days)){
  const row=snow[key];
  if(!row||!snowDepthEvidenceValid(row,key)){partial=true;continue;}
  if(row.mean!==null&&row.probability!==null)qualified++;else partial=true;
  days[key]={...day,snowDepthMean:row.mean??undefined,snowCoverProbability:row.probability??undefined,snowDepthEvidence:row};
 }
 return{...dataset,days,snowDepthIncluded:qualified>0,snowDepthWarning:partial||!qualified?'Historische Schneehöhe: nicht alle Kalendertage erreichen die erforderliche unabhängige Referenzjahrabdeckung.':undefined};
}

function validDateParts(value:string){const match=String(value).match(/^\d{4}-(\d{2})-(\d{2})$/);return match?{month:Number(match[1]),day:Number(match[2]),monthDay:`${match[1]}-${match[2]}`}:null}
function travelWaterPeriodSignature(start:string,end:string){const a=validDateParts(start),b=validDateParts(end);return a&&b?`${a.monthDay}_${b.monthDay}`:`${start}_${end}`}
async function loadTravelWaterPeriod(location:{latitude:number;longitude:number},start:string,end:string,signal?:AbortSignal):Promise<TravelWaterPeriodCache>{
 const normalized=normalizedWaterLocation(location),signature=travelWaterPeriodSignature(start,end),key=`${waterCacheKey(WATER_CACHE_PREFIX,normalized.latitude,normalized.longitude)}:${signature}`,cached=readCache<TravelWaterPeriodCache>(key);if(cached)return cached;
 const request=sharedRequest<TravelWaterPeriodCache>(key,async()=>{const existing=readCache<TravelWaterPeriodCache>(key);if(existing)return existing;if(!validDateParts(start)||!validDateParts(end))throw new Error('Ungültiger Reisezeitraum für die Wassertemperatur.');
  const payload=await fetchWorkerJson<TravelWaterWorkerPayload>('travel-water-climate',{lat:normalized.latitude,lon:normalized.longitude,start,end},{purpose:'general',signal,timeoutMs:30000,cache:'default',maxAgeMs:12*3600000,staleIfErrorMs:30*86400000,cacheKey:`travel-water:${normalized.latitude.toFixed(2)}:${normalized.longitude.toFixed(2)}:${signature}`});
  if(payload.schema!=='mid.travel-water-climate.v1')throw new Error('Die NOAA-Wassertemperatur ist über den aktuellen MID-Datendienst noch nicht verfügbar.');
  const days=payload.days===null||payload.days===undefined?Number.NaN:Number(payload.days),temperature=payload.temperature===null||payload.temperature===undefined?Number.NaN:Number(payload.temperature),gridDistanceKm=payload.gridDistanceKm===null||payload.gridDistanceKm===undefined?Number.NaN:Number(payload.gridDistanceKm),gridLat=payload.grid?.latitude===null||payload.grid?.latitude===undefined?Number.NaN:Number(payload.grid.latitude),gridLon=payload.grid?.longitude===null||payload.grid?.longitude===undefined?Number.NaN:Number(payload.grid.longitude),referencePeriod=String(payload.referencePeriod||'1991–2020'),source=String(payload.source||'NOAA OISST v2.1');
  if(!payload.available){return{createdAt:Date.now(),latitude:normalized.latitude,longitude:normalized.longitude,available:false,gridDistanceKm:Number.POSITIVE_INFINITY,temperature:null,days:Number.isFinite(days)&&days>0?days:dateRange(start,end).length,referencePeriod,source}}
  if(!Number.isFinite(temperature)||temperature<-3||temperature>45||!Number.isFinite(gridDistanceKm)||gridDistanceKm<0||gridDistanceKm>COASTAL_WATER_MAX_DISTANCE_KM||!Number.isFinite(gridLat)||!Number.isFinite(gridLon))throw new Error('Für diesen Küstenort konnte keine plausible NOAA-Wassertemperatur bestimmt werden.');
  const value={createdAt:Date.now(),latitude:gridLat,longitude:gridLon,available:true,gridDistanceKm,temperature,days:Number.isFinite(days)&&days>0?days:dateRange(start,end).length,referencePeriod,source} satisfies TravelWaterPeriodCache;writeCache(key,value);return value});
 return waitForShared(request,signal);
}

export async function fetchTravelWaterClimatology(location:{latitude:number;longitude:number},start:string,end:string,signal?:AbortSignal):Promise<TravelWaterClimatology|null>{
 const result=await loadTravelWaterPeriod(location,start,end,signal);if(!result.available||result.temperature===null)return null;return{temperature:result.temperature,gridDistanceKm:result.gridDistanceKm,referencePeriod:result.referencePeriod,days:result.days,source:result.source};
}

function parseIsoDate(value:string){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return new Date(Number.NaN);const date=new Date(value+'T12:00:00Z');return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value?date:new Date(Number.NaN)}
function isoDate(date:Date){return date.toISOString().slice(0,10)}
export function addDays(value:string,days:number){const date=parseIsoDate(value);if(!Number.isFinite(date.getTime()))return value;date.setUTCDate(date.getUTCDate()+days);return isoDate(date)}
export function daysBetween(start:string,end:string){const a=parseIsoDate(start),b=parseIsoDate(end);if(!Number.isFinite(a.getTime())||!Number.isFinite(b.getTime()))return Number.NaN;return Math.round((b.getTime()-a.getTime())/86400000)}
export function dateRange(start:string,end:string){const span=daysBetween(start,end);if(!Number.isFinite(span)||span<0||span>366)return[];return Array.from({length:span+1},(_,index)=>addDays(start,index))}
function interpolatedLeapDay(dataset:TravelClimateDataset):TravelClimateDay|undefined{const before=dataset.days['02-28'],after=dataset.days['03-01'];if(!before||!after)return undefined;const mix=(a:number|undefined,b:number|undefined)=>Number.isFinite(a)&&Number.isFinite(b)?(Number(a)+Number(b))/2:undefined;return{...before,key:'02-29',referenceCoverage:undefined,nativeMean2mClimatology:undefined,snowDepthEvidence:undefined,maxMean:mix(before.maxMean,after.maxMean)??NaN,minMean:mix(before.minMean,after.minMean)??NaN,meanMean:mix(before.meanMean,after.meanMean)??NaN,maxP25:mix(before.maxP25,after.maxP25)??NaN,maxP75:mix(before.maxP75,after.maxP75)??NaN,minP25:mix(before.minP25,after.minP25)??NaN,minP75:mix(before.minP75,after.minP75)??NaN,precipitationMean:mix(before.precipitationMean,after.precipitationMean)??NaN,wetProbability:mix(before.wetProbability,after.wetProbability)??NaN,sunshineMeanHours:mix(before.sunshineMeanHours,after.sunshineMeanHours)??NaN,daylightMeanHours:mix(before.daylightMeanHours,after.daylightMeanHours)??NaN,windMaxMean:mix(before.windMaxMean,after.windMaxMean)??NaN,windMean:mix(before.windMean,after.windMean),gustMaxMean:mix(before.gustMaxMean,after.gustMaxMean),gustRecordMax:Number.isFinite(before.gustRecordMax)||Number.isFinite(after.gustRecordMax)?Math.max(Number(before.gustRecordMax??Number.NEGATIVE_INFINITY),Number(after.gustRecordMax??Number.NEGATIVE_INFINITY)):undefined,windDirection:Number.isFinite(before.windDirection)&&Number.isFinite(after.windDirection)&&Number.isFinite(before.windMean)&&Number.isFinite(after.windMean)&&before.windMean!>0&&after.windMean!>0?circularMean([Number(before.windDirection),Number(after.windDirection)]):NaN,snowfallMean:mix(before.snowfallMean,after.snowfallMean)??NaN,snowProbability:mix(before.snowProbability,after.snowProbability),snowDepthMean:mix(before.snowDepthMean,after.snowDepthMean),snowCoverProbability:mix(before.snowCoverProbability,after.snowCoverProbability),cloudMean:mix(before.cloudMean,after.cloudMean)??NaN,weatherCode:before.weatherCode,years:Math.min(before.years,after.years)};}
export function travelClimateForDate(dataset:TravelClimateDataset,date:string):TravelDatePoint|undefined{const key=dateKey(date),value=dataset.days[key]??(key==='02-29'&&dataset.dailyReferenceSchema!=='mid-reference-years-v1'?interpolatedLeapDay(dataset):undefined);return value?{...value,date}:undefined}
export function travelPeriod(dataset:TravelClimateDataset,start:string,end:string){return dateRange(start,end).map(date=>travelClimateForDate(dataset,date)).filter((value):value is TravelDatePoint=>Boolean(value))}

/** Overview cards require complete interval evidence for their displayed metrics. */
const TRAVEL_SUMMARY_REQUIRED_FIELDS=['avgMax','avgMin','avgMean','avgMaxP25','avgMaxP75','precipitationTotal','wetDaysExpected','sunshineTotal','sunshinePerDay','daylightPerDay','windMaxMean','snowfallTotal','cloudMean'];
function travelSummaryFields(snowDepthIncluded:boolean){return snowDepthIncluded?[...TRAVEL_SUMMARY_REQUIRED_FIELDS,'snowDepthMean','snowCoverDaysExpected']:TRAVEL_SUMMARY_REQUIRED_FIELDS}
const REFERENCE_FIELDS=['max','min','pairedMean','precipitation','sunshine','daylight','wind','windMean','gust','windDirection','snowfall','cloud','weatherCode'];
export function travelReferenceCoverageValid(value:unknown,snowDepthIncluded=false):boolean{
 if(!Array.isArray(value)||!value.length)return false;
 return value.every(point=>{
  if(!point||typeof point!=='object'||Array.isArray(point)||typeof point.key!=='string'||!/^\d{2}-\d{2}$/.test(point.key))return false;
  const epoch=Date.parse('2000-'+point.key+'T00:00:00Z');
  if(!Number.isFinite(epoch)||new Date(epoch).toISOString().slice(5,10)!==point.key)return false;
  if('date' in point&&(typeof point.date!=='string'||point.date.slice(5,10)!==point.key))return false;
  const row=point.referenceCoverage,expected=point.key==='02-29'?8:30;
  if(!row||typeof row!=='object'||Array.isArray(row)||row.expectedYears!==expected||row.minimumYears!==Math.ceil(expected*.8)||!Number.isInteger(row.duplicateYears)||row.duplicateYears<0||row.duplicateYears>expected)return false;
  return row.valid&&typeof row.valid==='object'&&!Array.isArray(row.valid)&&REFERENCE_FIELDS.every(field=>Number.isInteger(row.valid[field])&&row.valid[field]>=0&&row.valid[field]<=expected-row.duplicateYears)&&(!snowDepthIncluded||(snowDepthEvidenceValid(point.snowDepthEvidence,point.key)&&(point.snowDepthEvidence.mean===null?point.snowDepthMean==null:point.snowDepthMean===point.snowDepthEvidence.mean)&&(point.snowDepthEvidence.probability===null?point.snowCoverProbability==null:point.snowCoverProbability===point.snowDepthEvidence.probability)));
 });
}
export function travelReferenceCoverageText(points:readonly TravelClimateDay[],field:string):string{
 if(field==='snowDepth'){
  if(!travelReferenceCoverageValid(points,true))return '–';
  return [30,8].map(expected=>{const rows=points.filter(point=>point.snowDepthEvidence?.expectedYears===expected);return rows.length?Math.min(...rows.map(point=>point.snowDepthEvidence!.years))+'/'+expected:null;}).filter(Boolean).join(' · ');
 }
 if(!travelReferenceCoverageValid(points)||!REFERENCE_FIELDS.includes(field))return '–';
 const groups=[30,8].map(expected=>{
  const rows=points.filter(point=>point.referenceCoverage!.expectedYears===expected);
  return rows.length?Math.min(...rows.map(point=>point.referenceCoverage!.valid[field]))+'/'+expected:null;
 }).filter(Boolean);
 return groups.join(' · ');
}

export function travelSummaryCoverageValid(summary:TravelSummary,snowDepthIncluded=false):boolean{
 if(!summary||typeof summary!=='object'||Array.isArray(summary))return false;
 const coverage=summary.coverage;
 if(summary.wetDayBasis!=='climatology-ge1mm'||!Number.isInteger(summary.days)||summary.days<=0||!coverage||typeof coverage!=='object'||Array.isArray(coverage))return false;
 const validRow=(row:TravelFieldCoverage|undefined)=>!!row&&Number.isInteger(row.total)&&row.total===summary.days&&Number.isInteger(row.valid)&&row.valid>=0&&row.valid<=row.total;
 return travelSummaryFields(snowDepthIncluded).every(field=>validRow(coverage[field]))&&Object.values(coverage).every(validRow);
}
export function travelSummaryComplete(summary:TravelSummary,snowDepthIncluded=false):boolean{
 return travelSummaryCoverageValid(summary,snowDepthIncluded)&&travelSummaryFields(snowDepthIncluded).every(field=>{
  const row=summary.coverage![field];
  return row.valid===row.total&&Number.isFinite(summary[field as keyof TravelSummary]);
 });
}

export function summarizeTravelPeriod(points:TravelDatePoint[]):TravelSummary{
 const first=points[0]?.date??'',last=points[points.length-1]?.date??'',coverage:Record<string,TravelFieldCoverage>={};
 const stats=(field:string,key:keyof TravelClimateDay,rule:TravelFieldRule='finite')=>{
  const result=travelFieldStats(points,key,rule);
  // Preserve observed n/N for partial data, but never certify an overflowing complete aggregate.
  const aggregateValid=Number.isFinite(result.sum)&&Number.isFinite(result.mean);
  coverage[field]={valid:result.valid===result.total&&!aggregateValid?0:result.valid,total:result.total};
  return result;
 };
 const sun=stats('sunshinePerDay','sunshineMeanHours','nonnegative');
 coverage.sunshineTotal=coverage.sunshinePerDay;
 const snowDepth=stats('snowDepthMean','snowDepthMean','nonnegative').mean,snowCover=stats('snowCoverDaysExpected','snowCoverProbability','percentage').sum;
 return{start:first,end:last,days:points.length,coverage,wetDayBasis:'climatology-ge1mm',
  avgMax:stats('avgMax','maxMean').mean,avgMin:stats('avgMin','minMean').mean,avgMean:stats('avgMean','meanMean').mean,
  avgMaxP25:stats('avgMaxP25','maxP25').mean,avgMaxP75:stats('avgMaxP75','maxP75').mean,
  precipitationTotal:stats('precipitationTotal','precipitationMean','nonnegative').sum,wetDaysExpected:stats('wetDaysExpected','wetProbability','percentage').sum/100,
  sunshineTotal:sun.sum,sunshinePerDay:sun.mean,daylightPerDay:stats('daylightPerDay','daylightMeanHours','nonnegative').mean,
  windMaxMean:stats('windMaxMean','windMaxMean','nonnegative').mean,snowfallTotal:stats('snowfallTotal','snowfallMean','nonnegative').sum,
  snowDepthMean:Number.isFinite(snowDepth)?snowDepth:undefined,snowCoverDaysExpected:Number.isFinite(snowCover)?snowCover/100:undefined,
  cloudMean:stats('cloudMean','cloudMean','percentage').mean};
}

function scoreSummary(summary:TravelSummary,preference:TravelPreference,snowDepthIncluded:boolean){
 switch(preference){
  case'dry':return-summary.precipitationTotal-summary.wetDaysExpected*4+summary.sunshinePerDay*.6;
  case'warm':return summary.avgMax*4+summary.sunshinePerDay-summary.wetDaysExpected;
  case'cold':return-summary.avgMax*4+(snowDepthIncluded?(summary.snowDepthMean??NaN)*1.5:0)+summary.snowfallTotal;
  case'sunny':return summary.sunshinePerDay*10-summary.cloudMean*.12-summary.wetDaysExpected*1.5;
  case'snow':return (summary.snowDepthMean??NaN)*5+(summary.snowCoverDaysExpected??NaN)*2;
  case'calm':return-summary.windMaxMean*1.852*3-summary.wetDaysExpected+summary.sunshinePerDay*.25;
  default:return-Math.abs(summary.avgMax-24)*2-summary.wetDaysExpected*3+summary.sunshinePerDay*5-summary.windMaxMean*1.852*.3;
 }
}

function constraintResult(summary:TravelSummary,constraints:TravelConstraints){
 // An unassessable active constraint is neither satisfied nor a known violation.
 if((Number.isFinite(constraints.minAvgMax)||Number.isFinite(constraints.maxAvgMax))&&!Number.isFinite(summary.avgMax)||Number.isFinite(constraints.maxWetDays)&&!Number.isFinite(summary.wetDaysExpected)||Number.isFinite(constraints.minSunHoursPerDay)&&!Number.isFinite(summary.sunshinePerDay)||(Number.isFinite(constraints.maxWindKt)||Number.isFinite(constraints.maxWindKmh))&&!Number.isFinite(summary.windMaxMean)||Number.isFinite(constraints.minSnowDepthCm)&&!Number.isFinite(summary.snowDepthMean))return null;
 const unmet:string[]=[];
 if(Number.isFinite(constraints.minAvgMax)&&summary.avgMax<Number(constraints.minAvgMax))unmet.push(`Ø Höchsttemperatur unter ${constraints.minAvgMax} °C`);
 if(Number.isFinite(constraints.maxAvgMax)&&summary.avgMax>Number(constraints.maxAvgMax))unmet.push(`Ø Höchsttemperatur über ${constraints.maxAvgMax} °C`);
 if(Number.isFinite(constraints.maxWetDays)&&summary.wetDaysExpected>Number(constraints.maxWetDays))unmet.push(`mehr als ${constraints.maxWetDays} erwartete Regentage (Klima)`);
 if(Number.isFinite(constraints.minSunHoursPerDay)&&summary.sunshinePerDay<Number(constraints.minSunHoursPerDay))unmet.push(`weniger als ${constraints.minSunHoursPerDay} Sonnenstunden pro Tag`);
 const maxWindKt=Number.isFinite(constraints.maxWindKt)?Number(constraints.maxWindKt):Number.isFinite(constraints.maxWindKmh)?Number(constraints.maxWindKmh)/1.852:Number.NaN;
 if(Number.isFinite(maxWindKt)&&summary.windMaxMean>maxWindKt)unmet.push(`Ø Windmaximum über ${constraints.maxWindLabel||`${Math.round(maxWindKt)} kt`}`);
 if(Number.isFinite(constraints.minSnowDepthCm)&&(!Number.isFinite(summary.snowDepthMean)||Number(summary.snowDepthMean)<Number(constraints.minSnowDepthCm)))unmet.push(`mittlere Tagesmaximal-Schneehöhe unter ${Math.round(Number(constraints.minSnowDepthCm))} cm`);
 return unmet;
}

export function bestTravelWindows(dataset:TravelClimateDataset,searchStart:string,searchEnd:string,tripDays:number,preference:TravelPreference,constraints:TravelConstraints={},limit=3):TravelWindowResult[]{
 const allDates=dateRange(searchStart,searchEnd),length=Math.max(2,Math.min(42,Math.round(tripDays)));if(allDates.length<length)return[];
 const candidates:TravelWindowResult[]=[];
 for(let startIndex=0;startIndex<=allDates.length-length;startIndex++){
  const start=allDates[startIndex],end=allDates[startIndex+length-1],points=travelPeriod(dataset,start,end);if(points.length!==length)continue;const summary=summarizeTravelPeriod(points),unmet=constraintResult(summary,constraints),score=scoreSummary(summary,preference,dataset.snowDepthIncluded);if(!unmet||!Number.isFinite(score))continue;candidates.push({start,end,points,summary,score:score-unmet.length*1000,meetsAll:unmet.length===0,unmet});
 }
 candidates.sort((a,b)=>Number(b.meetsAll)-Number(a.meetsAll)||b.score-a.score||a.start.localeCompare(b.start));
 const selected:TravelWindowResult[]=[],minimumGap=Math.max(2,Math.floor(length/3));
 for(const candidate of candidates){if(selected.some(existing=>Math.abs(daysBetween(existing.start,candidate.start))<minimumGap))continue;selected.push(candidate);if(selected.length>=limit)break}
 return selected;
}

export function travelNarrative(summary:TravelSummary,preference:TravelPreference,snowDepthIncluded:boolean,sourceMode='Nur Klimatologie'){
 const thermal=Number.isFinite(summary.avgMax)?summary.avgMax>=30?'sehr warm bis heiß':summary.avgMax>=25?'warm':summary.avgMax>=20?'mild bis warm':summary.avgMax>=15?'mild':summary.avgMax>=10?'kühl':'kalt':null;
 const wetShare=summary.days>0&&Number.isFinite(summary.wetDaysExpected)&&Number.isFinite(summary.precipitationTotal)?summary.wetDaysExpected/summary.days:NaN;
 const moisture=Number.isFinite(wetShare)?wetShare<=.03&&summary.precipitationTotal<.2?'trocken':wetShare<=.2?'überwiegend trocken':wetShare<=.4?'eher trocken':wetShare<=.6?'wechselhaft':'häufig niederschlagsanfällig':null;
 const sun=Number.isFinite(summary.sunshinePerDay)?summary.sunshinePerDay>=8?'sehr sonnig':summary.sunshinePerDay>=5?'sonnig':summary.sunshinePerDay>=3?'mit mäßigem Sonnenschein':'eher sonnenarm':null;
 const wind=Number.isFinite(summary.windMaxMean)?summary.windMaxMean>=40/1.852?'oft windig':summary.windMaxMean>=25/1.852?'zeitweise windig':'meist mäßig windig':null;
 const modelled=sourceMode!=='Nur Klimatologie',descriptions=[thermal,modelled?null:moisture,sun].filter((value):value is string=>value!==null),parts:string[]=[];
 if(descriptions.length)parts.push(modelled?'Aus aktueller Modelllage und Klimareferenz ergibt sich für den Zeitraum: '+descriptions.join(', ')+'.':'Klimatologisch ist der Zeitraum '+descriptions.join(', ')+'.');
 const missing=[!thermal?'Temperatur':null,!moisture?'Niederschlag':null,!sun?'Sonnenschein':null,!wind?'Wind':null].filter(Boolean);
 if(missing.length)parts.push('Nicht vollständig belegt: '+missing.join(', ')+'.');
 if(wind)parts.push(wind[0].toUpperCase()+wind.slice(1)+'.');
 if(Number.isFinite(summary.wetDaysExpected)){const roundedWetDays=Math.round(summary.wetDaysExpected);parts.push('Klimatologisch werden im Mittel rund '+roundedWetDays+' Niederschlagstage (≥ 1 mm/Tag) erwartet.');}
 if(preference==='snow'){
  if(snowDepthIncluded&&Number.isFinite(summary.snowDepthMean))parts.push(`Die mittlere modellierte Tagesmaximal-Schneehöhe aus Stundenwerten liegt bei rund ${formatWeatherAmount(summary.snowDepthMean,'snowDepth')}.`);
  else parts.push('Für die Schneehöhenoptimierung fehlen belastbare historische Schneehöhendaten.');
  if(Number.isFinite(summary.snowfallTotal))parts.push('Im Reisezeitraum ergibt sich zusätzlich rund '+formatWeatherAmount(summary.snowfallTotal,'snowfall')+' Schnee.');
 }
 return parts.join(' ');
}
