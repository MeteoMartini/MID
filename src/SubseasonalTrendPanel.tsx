import selection from './design-recoding/Selection.module.css'
import {useDisplayPreference,useRawDisplayPreference,displayBoolean} from './useDisplayPreference';
import {formatWeatherValue} from './weatherValueFormat';
import {nativeSubseasonalNumber,hasConsecutiveSubseasonalDates,hasCompleteSubseasonalWeek,aggregateCompleteSubseasonalWeek} from './subseasonalWeekIntegrity';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {Cloud,CloudRain,Gauge,Info,RefreshCw,ThermometerSun,Wind as WindIcon} from 'lucide-react';
import {guardedOpenMeteoFetch} from './openMeteoGuard';
import {formatDecimalFixed} from './format';
import {niceChartScale} from './chartScale';
import type {Location,WindUnit} from './weather';
import {PeriodChart} from './design-recoding/PeriodChart';
import trend from './design-recoding/Trend.module.css';
import {ModuleHead} from './design-recoding/ModuleHead';

type RawMetricKey='temperature_max'|'temperature_min'|'precipitation'|'pressure'|'cloud'|'wind';
type ViewMetric='temperature'|'precipitation'|'pressure'|'cloud'|'wind';
type ModelView='combined'|'ecmwf-ec46'|'noaa-gefs';
type MetricAggregate='mean'|'sum';

interface RawMetricDefinition{
  id:RawMetricKey;
  label:string;
  unit:string;
  api:string;
  aggregate:MetricAggregate;
}

interface ViewMetricDefinition{
  id:ViewMetric;
  label:string;
  buttonLabel:string;
  unit:string;
  icon:typeof ThermometerSun;
}

interface TrendWeekValue{
  mean:number;
  p10:number;
  p25:number;
  p75:number;
  p90:number;
  samples:number[];
  modelCount:number;
}

interface TrendWeek{
  id:string;
  label:string;
  startDate:string;
  endDate:string;
  values:Record<RawMetricKey,TrendWeekValue|null>;
}

interface TrendModel{
  id:'ecmwf-ec46'|'noaa-gefs';
  family:string;
  members:number;
  horizonDays:number;
  gridLabel:string;
  weeks:TrendWeek[];
  runInitialisationTime?:number;
  runAvailabilityTime?:number;
}

interface ModelMetadataPayload{
  last_run_initialisation_time?:number;
  last_run_availability_time?:number;
}

interface ClimateCache{
  created:number;
  values:Record<string,Partial<Record<RawMetricKey,number>>>;
}

interface ClimateWeek{
  id:string;
  label:string;
  startDate:string;
  endDate:string;
  values:Partial<Record<RawMetricKey,number>>;
}

interface TrendBundle{
  models:TrendModel[];
  climateWeeks:ClimateWeek[];
  fetchedAt:string;
  cacheStatus:'live'|'fresh-cache'|'stale-cache'|'mixed-stale';
  cacheAgeMinutes:number;
}

interface ApiPayload{
  daily?:Record<string,unknown>;
  daily_units?:Record<string,string>;
  error?:boolean;
  reason?:string;
}

interface MultiSeriesDefinition{
  id:RawMetricKey;
  label:string;
  color:string;
  climateColor:string;
}

const SEASONAL_ENDPOINT='https://seasonal-api.open-meteo.com/v1/seasonal';
const ENSEMBLE_ENDPOINT='https://ensemble-api.open-meteo.com/v1/ensemble';
const CLIMATE_ENDPOINT='https://archive-api.open-meteo.com/v1/archive';
const CACHE_PREFIX='mid:subseasonal-trend:v8';
const CLIMATE_CACHE_PREFIX='mid:subseasonal-climatology:1991-2020:v3';
const CACHE_MAX_AGE_MS=36*60*60*1000;
const TREND_SOURCE_TIMEOUT_MS=12000;
const TREND_CLIMATE_TIMEOUT_MS=4500;
const CLIMATE_MAX_AGE_MS=180*86400000;
const MODEL_METADATA_BASE='https://api.open-meteo.com/data';

const RAW_METRICS:RawMetricDefinition[]=[
  {id:'temperature_max',label:'Tmax',unit:'°C',api:'temperature_2m_max',aggregate:'mean'},
  {id:'temperature_min',label:'Tmin',unit:'°C',api:'temperature_2m_min',aggregate:'mean'},
  {id:'precipitation',label:'Niederschlag',unit:'mm/Woche',api:'precipitation_sum',aggregate:'sum'},
  {id:'pressure',label:'Luftdruck',unit:'hPa',api:'pressure_msl_mean',aggregate:'mean'},
  {id:'cloud',label:'Bewölkung',unit:'%',api:'cloud_cover_mean',aggregate:'mean'},
  {id:'wind',label:'Wind',unit:'kt',api:'wind_speed_10m_mean',aggregate:'mean'}
];

const VIEW_METRICS:ViewMetricDefinition[]=[
  {id:'temperature',label:'Tmax & Tmin',buttonLabel:'Temperatur',unit:'°C',icon:ThermometerSun},
  {id:'precipitation',label:'Niederschlag',buttonLabel:'Niederschlag',unit:'mm/Woche',icon:CloudRain},
  {id:'pressure',label:'Luftdruck',buttonLabel:'Luftdruck',unit:'hPa',icon:Gauge},
  {id:'cloud',label:'Bewölkung',buttonLabel:'Bewölkung',unit:'%',icon:Cloud},
  {id:'wind',label:'Wind',buttonLabel:'Wind',unit:'kt',icon:WindIcon}
];

const DAILY_VARIABLES=[...new Set(RAW_METRICS.map(metric=>metric.api))];
const FALLBACK_DAILY_VARIABLES=['temperature_2m_max','temperature_2m_min','precipitation_sum','pressure_msl_mean','cloud_cover_mean','wind_speed_10m_mean'];
const CLIMATE_DAILY_VARIABLES=[...DAILY_VARIABLES];
const CLIMATE_TEMPERATURE_VARIABLES=['temperature_2m_max','temperature_2m_min'];
const CLIMATE_ATMOSPHERIC_VARIABLES=['precipitation_sum','pressure_msl_mean','cloud_cover_mean','wind_speed_10m_mean'];

const TEMPERATURE_SERIES:MultiSeriesDefinition[]=[
  {id:'temperature_max',label:'Tmax',color:'var(--param-temperature-max)',climateColor:'var(--param-temperature-max-climate)'},
  {id:'temperature_min',label:'Tmin',color:'var(--param-temperature-min)',climateColor:'var(--param-temperature-min-climate)'}
];

async function withBoundedAbort<T>(parent:AbortSignal,timeoutMs:number,task:(signal:AbortSignal)=>Promise<T>,timeoutMessage:string):Promise<T>{
  const controller=new AbortController();
  let timedOut=false;
  const relay=()=>controller.abort(parent.reason);
  if(parent.aborted)relay();else parent.addEventListener('abort',relay,{once:true});
  const timer=setTimeout(()=>{timedOut=true;controller.abort(new DOMException(timeoutMessage,'TimeoutError'));},timeoutMs);
  try{return await task(controller.signal)}catch(error){if(timedOut&&!parent.aborted)throw new Error(timeoutMessage);throw error}finally{clearTimeout(timer);parent.removeEventListener('abort',relay)}
}

function viewMetricDefinition(metric:ViewMetric){
  return VIEW_METRICS.find(item=>item.id===metric)??VIEW_METRICS[0];
}

function rawMetricDefinition(metric:RawMetricKey){
  return RAW_METRICS.find(item=>item.id===metric)??RAW_METRICS[0];
}

function windUnitLabel(unit:WindUnit){
  return unit==='kmh'?'km/h':unit==='ms'?'m/s':unit==='mph'?'mph':'kt';
}

function finite(values:number[]){
  return values.filter(Number.isFinite);
}

function mean(values:number[]){
  if(!values.length)return NaN;
  return values.reduce((sum,value)=>sum+value,0)/values.length;
}

function quantile(values:number[],position:number){
  if(!values.length)return NaN;
  const sorted=[...values].sort((a,b)=>a-b);
  if(sorted.length===1)return sorted[0];
  const index=(sorted.length-1)*Math.max(0,Math.min(1,position));
  const lower=Math.floor(index);
  const upper=Math.ceil(index);
  if(lower===upper)return sorted[lower];
  const mix=index-lower;
  return sorted[lower]*(1-mix)+sorted[upper]*mix;
}

function summarize(samples:number[],modelCount:number):TrendWeekValue|null{
  const valid=finite(samples);
  if(!valid.length)return null;
  return {mean:mean(valid),p10:quantile(valid,0.1),p25:quantile(valid,0.25),p75:quantile(valid,0.75),p90:quantile(valid,0.9),samples:valid,modelCount};
}


function memberSeries(payload:ApiPayload,key:string){
  const members=new Map<number,number[]>();
  const rows=payload.daily??{};
  Object.entries(rows).forEach(([name,value])=>{
    const match=name.match(new RegExp(`^${key}_member(\\d+)$`));
    if(match&&Array.isArray(value))members.set(Number(match[1]),value.map(nativeSubseasonalNumber));
  });
  const base=Array.isArray(rows[key])?(rows[key] as unknown[]).map(nativeSubseasonalNumber):[];
  return members.size?[...members.values()].sort((a,b)=>a.length-b.length):base.length?[base]:[];
}

function buildWeeks(payload:ApiPayload):TrendWeek[]{
  const time=Array.isArray(payload.daily?.time)?(payload.daily?.time as unknown[]).map(String):[];
  const weeks:TrendWeek[]=[];
  if(!hasConsecutiveSubseasonalDates(time))return weeks;
  // Each native member series is parsed once, not repeatedly per week.
  const seriesByMetric=Object.fromEntries(RAW_METRICS.map(metric=>[metric.id,memberSeries(payload,metric.api)])) as Record<RawMetricKey,number[][]>;
  for(let start=14;start+7<=time.length;start+=7){
    if(!hasCompleteSubseasonalWeek(time.slice(start,start+7)))continue;
    const end=start+6;
    const values=Object.fromEntries(RAW_METRICS.map(metric=>{
      const memberValues=seriesByMetric[metric.id]
        .filter(series=>series.length===time.length)
        .map(series=>aggregateCompleteSubseasonalWeek(series,start,metric.aggregate,metric.id))
        .filter((value):value is number=>value!==null);
      return [metric.id,summarize(memberValues,memberValues.length)] as const;
    })) as Record<RawMetricKey,TrendWeekValue|null>;
    weeks.push({id:`${time[start]}:${time[end]}`,label:`Tag ${start+1}–${end+1}`,startDate:time[start],endDate:time[end],values});
  }
  return weeks;
}

function modelFromPayload(id:TrendModel['id'],family:string,members:number,horizonDays:number,gridLabel:string,payload:ApiPayload):TrendModel{
  const weeks=buildWeeks(payload);
  return {id,family,members,horizonDays,gridLabel,weeks};
}

async function fetchJson(url:string,signal:AbortSignal,refresh:boolean){
  const response=await guardedOpenMeteoFetch(url,{signal,cache:refresh?'reload':'default'},{priority:'normal'});
  let payload:unknown;
  try{payload=await response.json();}catch{throw new Error(`Trendquelle lieferte kein gültiges JSON (HTTP ${response.status}).`);}
  if(!response.ok){
    const reason=payload&&typeof payload==='object'&&'reason' in payload?String((payload as {reason?:unknown}).reason||''):'';
    throw new Error(reason||`Trendquelle HTTP ${response.status}`);
  }
  return payload as ApiPayload;
}

async function fetchModelMetadata(domain:string,signal:AbortSignal,refresh:boolean):Promise<ModelMetadataPayload|null>{
  try{
    const response=await guardedOpenMeteoFetch(`${MODEL_METADATA_BASE}/${domain}/static/meta.json`,{signal,cache:refresh?'reload':'default'},{priority:'background'});
    if(!response.ok)return null;
    const payload=await response.json() as ModelMetadataPayload;
    return Number.isFinite(Number(payload.last_run_initialisation_time))?payload:null;
  }catch{return null;}
}

function climateDateKey(date:string){return String(date).slice(5,10)}
function climateCacheKey(location:Location){return `${CLIMATE_CACHE_PREFIX}:${(Math.round(location.latitude*20)/20).toFixed(2)}:${(Math.round(location.longitude*20)/20).toFixed(2)}:${Math.round(Number(location.elevation??0)/100)*100}`}
function datesInWeek(startDate:string,endDate:string){const values:string[]=[];const start=new Date(`${startDate}T12:00:00Z`),end=new Date(`${endDate}T12:00:00Z`);for(let cursor=new Date(start);cursor<=end;cursor.setUTCDate(cursor.getUTCDate()+1))values.push(cursor.toISOString().slice(0,10));return values}

async function fetchClimateArchive(location:Location,variables:string[],model:'era5_seamless'|'era5_land'|'era5',signal:AbortSignal,refresh:boolean){
  const params=new URLSearchParams({latitude:String(location.latitude),longitude:String(location.longitude),start_date:'1991-01-01',end_date:'2020-12-31',daily:variables.join(','),timezone:'auto',models:model,cell_selection:'land',temperature_unit:'celsius',precipitation_unit:'mm',wind_speed_unit:'kn'});
  if(Number.isFinite(location.elevation))params.set('elevation',String(location.elevation));
  return fetchJson(`${CLIMATE_ENDPOINT}?${params}`,signal,refresh);
}

function mergeClimatePayloads(temperature:ApiPayload,atmosphere:ApiPayload):ApiPayload{
  const temperatureDaily=temperature.daily??{},atmosphereDaily=atmosphere.daily??{};
  const time=Array.isArray(temperatureDaily.time)?temperatureDaily.time:Array.isArray(atmosphereDaily.time)?atmosphereDaily.time:[];
  return{daily:{...temperatureDaily,...atmosphereDaily,time},daily_units:{...(temperature.daily_units??{}),...(atmosphere.daily_units??{})}};
}

async function loadClimateWeeks(location:Location,weeks:TrendWeek[],signal:AbortSignal,refresh:boolean):Promise<ClimateWeek[]>{
  const key=climateCacheKey(location),now=Date.now();
  let cache:ClimateCache|null=null;
  try{const raw=localStorage.getItem(key);if(raw){const parsed=JSON.parse(raw) as ClimateCache;if(parsed?.values&&now-Number(parsed.created)<=CLIMATE_MAX_AGE_MS)cache=parsed}}catch{}
  if(!cache||refresh){
    let payload:ApiPayload;
    try{
      payload=await fetchClimateArchive(location,CLIMATE_DAILY_VARIABLES,'era5_seamless',signal,refresh);
    }catch{
      const [temperature,atmosphere]=await Promise.all([
        fetchClimateArchive(location,CLIMATE_TEMPERATURE_VARIABLES,'era5_land',signal,refresh),
        fetchClimateArchive(location,CLIMATE_ATMOSPHERIC_VARIABLES,'era5',signal,refresh)
      ]);
      payload=mergeClimatePayloads(temperature,atmosphere);
    }
    const times=Array.isArray(payload.daily?.time)?(payload.daily!.time as unknown[]).map(String):[];
    const buckets=new Map<string,Record<RawMetricKey,number[]>>();
    for(let index=0;index<times.length;index++){
      const dateKey=climateDateKey(times[index]);
      const bucket=buckets.get(dateKey)??Object.fromEntries(RAW_METRICS.map(metric=>[metric.id,[] as number[]])) as Record<RawMetricKey,number[]>;
      for(const metric of RAW_METRICS){const source=payload.daily?.[metric.api];const raw=Array.isArray(source)?source[index]:undefined;const value=raw===null||raw===undefined?Number.NaN:Number(raw);if(Number.isFinite(value))bucket[metric.id].push(value)}
      buckets.set(dateKey,bucket);
    }
    const values:Record<string,Partial<Record<RawMetricKey,number>>>={};
    buckets.forEach((bucket,dateKey)=>{const row:Partial<Record<RawMetricKey,number>>={};for(const metric of RAW_METRICS){const samples=bucket[metric.id];if(samples.length>=20)row[metric.id]=mean(samples)}if(Object.keys(row).length)values[dateKey]=row});
    if(!values['02-29']&&values['02-28']&&values['03-01']){const row:Partial<Record<RawMetricKey,number>>={};for(const metric of RAW_METRICS){const before=values['02-28'][metric.id],after=values['03-01'][metric.id];if(Number.isFinite(before)&&Number.isFinite(after))row[metric.id]=(Number(before)+Number(after))/2}values['02-29']=row}
    cache={created:now,values};try{localStorage.setItem(key,JSON.stringify(cache))}catch{}
  }
  const climateCache=cache;
  if(!climateCache)return [];
  return weeks.map(week=>{const dates=datesInWeek(week.startDate,week.endDate),values:Partial<Record<RawMetricKey,number>>={};for(const metric of RAW_METRICS){const samples=dates.map(date=>climateCache.values[climateDateKey(date)]?.[metric.id]).filter(Number.isFinite) as number[];if(samples.length===7)values[metric.id]=metric.aggregate==='sum'?samples.reduce((sum,value)=>sum+value,0):mean(samples)}return{id:week.id,label:week.label,startDate:week.startDate,endDate:week.endDate,values}});
}

async function fetchEcmwf(latitude:number,longitude:number,signal:AbortSignal,refresh:boolean){
  const request=async(dailyVars:string[])=>{const params=new URLSearchParams({latitude:String(latitude),longitude:String(longitude),timezone:'GMT',models:'ecmwf_ec46',forecast_days:'46',cell_selection:'nearest',wind_speed_unit:'kn',daily:dailyVars.join(',')});return fetchJson(`${SEASONAL_ENDPOINT}?${params}`,signal,refresh)};
  let payload:ApiPayload;try{payload=await request(DAILY_VARIABLES)}catch{payload=await request(FALLBACK_DAILY_VARIABLES)}
  const metadata=await fetchModelMetadata('ecmwf_ec46',signal,refresh);
  return {...modelFromPayload('ecmwf-ec46','ECMWF EC46',51,46,'ECMWF O320 · ca. 36 km',payload),runInitialisationTime:Number(metadata?.last_run_initialisation_time)||undefined,runAvailabilityTime:Number(metadata?.last_run_availability_time)||undefined};
}

async function fetchGefs(latitude:number,longitude:number,signal:AbortSignal,refresh:boolean){
  const request=async(dailyVars:string[])=>{const params=new URLSearchParams({latitude:String(latitude),longitude:String(longitude),timezone:'GMT',models:'ncep_gefs05',forecast_days:'35',cell_selection:'nearest',wind_speed_unit:'kn',daily:dailyVars.join(',')});return fetchJson(`${ENSEMBLE_ENDPOINT}?${params}`,signal,refresh)};
  let payload:ApiPayload;try{payload=await request(DAILY_VARIABLES)}catch{payload=await request(FALLBACK_DAILY_VARIABLES)}
  const metadata=await fetchModelMetadata('ncep_gefs05',signal,refresh);
  return {...modelFromPayload('noaa-gefs','NOAA GEFS',31,35,'GEFS 0,5° · ca. 50 km',payload),runInitialisationTime:Number(metadata?.last_run_initialisation_time)||undefined,runAvailabilityTime:Number(metadata?.last_run_availability_time)||undefined};
}

async function loadTrend(location:Location,signal:AbortSignal,refresh:boolean):Promise<TrendBundle>{
  const cacheKey=`${CACHE_PREFIX}:${location.latitude.toFixed(4)}:${location.longitude.toFixed(4)}`;
  const now=Date.now();
  const readCache=()=>{
    try{
      const raw=localStorage.getItem(cacheKey);
      if(!raw)return null;
      const parsed=JSON.parse(raw) as {savedAt:number;data:TrendBundle};
      if(!parsed?.savedAt||!parsed?.data?.models?.length)return null;
      return parsed;
    }catch{return null;}
  };
  const cached=readCache();
  if(cached&&!refresh&&now-cached.savedAt<=60*60*1000)return {...cached.data,cacheStatus:'fresh-cache',cacheAgeMinutes:Math.max(1,Math.round((now-cached.savedAt)/60000))};
  try{
    const settled=await Promise.allSettled([
      withBoundedAbort(signal,TREND_SOURCE_TIMEOUT_MS,child=>fetchEcmwf(location.latitude,location.longitude,child,refresh),'ECMWF EC46 antwortete nicht rechtzeitig.'),
      withBoundedAbort(signal,TREND_SOURCE_TIMEOUT_MS,child=>fetchGefs(location.latitude,location.longitude,child,refresh),'NOAA GEFS antwortete nicht rechtzeitig.')
    ]);
    if(signal.aborted)throw new DOMException('Aborted','AbortError');
    const models=settled.flatMap(result=>result.status==='fulfilled'?[result.value]:[]);
    if(!models.length){
      const rejection=settled.find(result=>result.status==='rejected') as PromiseRejectedResult|undefined;
      throw rejection?.reason instanceof Error?rejection.reason:new Error('Keine Subseasonal-Daten verfügbar.');
    }
    const referenceWeeks=combineWeeks(models);
    // Die 30-jährige ERA5-Klimatologie darf die bereits geladenen EC46/GEFS-Werte niemals blockieren.
    // Nach einem kurzen Budget wird der Trend sofort ohne Klimakurve gezeigt; vorhandene Klimacaches bleiben nutzbar.
    const climateWeeks=await withBoundedAbort(signal,TREND_CLIMATE_TIMEOUT_MS,child=>loadClimateWeeks(location,referenceWeeks,child,refresh),'Klimatologie lädt im Hintergrund weiter.').catch(()=>[]);
    const bundle:TrendBundle={models,climateWeeks,fetchedAt:new Date().toISOString(),cacheStatus:settled.every(result=>result.status==='fulfilled')?'live':'mixed-stale',cacheAgeMinutes:0};
    try{localStorage.setItem(cacheKey,JSON.stringify({savedAt:now,data:bundle}));}catch{}
    return bundle;
  }catch(error){
    if(cached&&now-cached.savedAt<=CACHE_MAX_AGE_MS)return {...cached.data,cacheStatus:'stale-cache',cacheAgeMinutes:Math.max(1,Math.round((now-cached.savedAt)/60000))};
    throw error;
  }
}

function resample(samples:number[],count=51){
  if(!samples.length)return [];
  const sorted=[...samples].sort((a,b)=>a-b);
  if(sorted.length===1)return Array.from({length:count},()=>sorted[0]);
  return Array.from({length:count},(_,index)=>quantile(sorted,index/(count-1))).filter(Number.isFinite);
}

function combineWeeks(models:TrendModel[]):TrendWeek[]{
  const ids=new Map<string,{label:string;startDate:string;endDate:string}>();
  models.forEach(model=>model.weeks.forEach(week=>ids.set(week.id,{label:week.label,startDate:week.startDate,endDate:week.endDate})));
  return [...ids.entries()]
    .sort((a,b)=>a[1].startDate.localeCompare(b[1].startDate))
    .map(([id,meta])=>{
      const values={} as Record<RawMetricKey,TrendWeekValue|null>;
      for(const metric of RAW_METRICS){
        const contributors=models.flatMap(model=>{
          const value=model.weeks.find(week=>week.id===id)?.values[metric.id];
          return value?.samples.length?[value.samples]:[];
        });
        values[metric.id]=contributors.length?summarize(contributors.flatMap(samples=>resample(samples)),contributors.length):null;
      }
      return {id,...meta,values};
    });
}

function formatDate(value:string){
  if(!value)return '–';
  const [year,month,day]=value.split('-').map(Number);
  if(!year||!month||!day)return value;
  return `${String(day).padStart(2,'0')}.${String(month).padStart(2,'0')}.`;
}

function formatDateTime(value:string){
  if(!value)return '–';
  try{
    return new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'UTC'}).format(new Date(value));
  }catch{return value;}
}

function formatModelRun(value:number|undefined){
  if(!Number.isFinite(Number(value)))return '';
  try{return new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'UTC'}).format(new Date(Number(value)*1000));}catch{return '';}
}

function convertWind(value:number,unit:WindUnit){
  if(!Number.isFinite(value))return Number.NaN;
  if(unit==='kmh')return value*1.852;
  if(unit==='ms')return value*0.514444;
  if(unit==='mph')return value*1.15078;
  return value;
}

function formatWindMetric(value:number,unit:WindUnit){
  const converted=convertWind(value,unit);
  if(!Number.isFinite(converted))return '–';
  return `${formatDecimalFixed(converted,0)} ${windUnitLabel(unit)}`;
}

function formatMetric(value:number,metric:RawMetricKey,windUnit:WindUnit){
  if(!Number.isFinite(value))return '–';
  if(metric==='wind')return formatWindMetric(value,windUnit);
  if(metric==='cloud')return `${formatDecimalFixed(value,0)} %`;
  if(metric==='pressure')return `${formatDecimalFixed(value,1)} hPa`;
  if(metric==='precipitation')return `${formatWeatherValue(value,'precipitation')} mm`;
  return `${formatDecimalFixed(value,1)} °C`;
}

function climateNumber(climateWeeks:ClimateWeek[],id:string,metric:RawMetricKey){const value=climateWeeks.find(entry=>entry.id===id)?.values[metric];return Number.isFinite(value)?Number(value):Number.NaN;}

function metricRawKeys(metric:ViewMetric):RawMetricKey[]{
  if(metric==='temperature')return ['temperature_max','temperature_min'];
  if(metric==='wind')return ['wind'];
  return [metric];
}

function trendDescription(weeks:TrendWeek[],climateWeeks:ClimateWeek[],metric:ViewMetric,windUnit:WindUnit){
  const keys=metricRawKeys(metric);
  const describeDelta=(key:RawMetricKey,positive:string,negative:string)=>{
    const diffs=weeks.map(week=>{
      const value=week.values[key]?.mean;
      const climate=climateNumber(climateWeeks,week.id,key);
      return Number.isFinite(value)&&Number.isFinite(climate)?Number(value)-climate:Number.NaN;
    }).filter(Number.isFinite) as number[];
    if(!diffs.length)return null;
    const delta=mean(diffs);
    return `${rawMetricDefinition(key).label} ${formatMetric(Math.abs(delta),key,windUnit)} ${delta>=0?positive:negative}`;
  };
  if(metric==='temperature'){
    const maxText=describeDelta('temperature_max','über','unter');
    const minText=describeDelta('temperature_min','über','unter');
    if(maxText&&minText)return `${maxText}, ${minText} dem Klimamittel 1991–2020.`;
  }
  if(metric==='wind'){
    const windText=describeDelta('wind','über','unter');
    if(windText)return `${windText} dem Klimamittel 1991–2020.`;
  }
  const key=keys[0];
  const values=weeks.map(week=>week.values[key]?.mean).filter(Number.isFinite) as number[];
  if(!values.length)return 'Derzeit liegen für diesen Zeitraum keine belastbaren Werte vor.';
  const climateDiffs=weeks.map(week=>{
    const meanValue=week.values[key]?.mean;
    const climateValue=climateNumber(climateWeeks,week.id,key);
    return Number.isFinite(meanValue)&&Number.isFinite(climateValue)?Number(meanValue)-climateValue:Number.NaN;
  }).filter(Number.isFinite) as number[];
  const delta=mean(climateDiffs);
  if(Number.isFinite(delta)){
    if(key==='precipitation')return `Im Mittel ${formatDecimalFixed(Math.abs(delta),1)} mm/Woche ${delta>=0?'nasser':'trockener'} als das Klimamittel 1991–2020.`;
    if(key==='cloud')return `Im Mittel ${formatDecimalFixed(Math.abs(delta),0)} %-Punkte ${delta>=0?'wolkiger':'aufgelockerter'} als das Klimamittel 1991–2020.`;
    if(key==='pressure')return `Im Mittel ${formatMetric(Math.abs(delta),key,windUnit)} ${delta>=0?'über':'unter'} dem Klimamittel 1991–2020.`;
  }
  return `Wochenmittel im Bereich von ${formatMetric(mean(values),key,windUnit)}.`;
}

function niceStep(raw:number){
  if(!Number.isFinite(raw)||raw<=0)return 1;
  const power=10**Math.floor(Math.log10(raw));
  const normalized=raw/power;
  const factor=normalized<=1?1:normalized<=2?2:normalized<=2.5?2.5:normalized<=5?5:10;
  return factor*power;
}

function niceTicks(min:number,max:number,count:number){
  if(!Number.isFinite(min)||!Number.isFinite(max))return [0,1];
  if(min===max){
    const padding=Math.abs(min||1)*0.15||1;
    return [min-padding,min,min+padding];
  }
  const step=niceStep((max-min)/Math.max(1,count-1));
  const start=Math.floor(min/step)*step;
  const end=Math.ceil(max/step)*step;
  const ticks:number[]=[];
  for(let value=start;value<=end+step*0.5;value+=step)ticks.push(Number(value.toFixed(6)));
  return ticks;
}

function valueToDisplay(value:number,metric:RawMetricKey,windUnit:WindUnit){
  if(!Number.isFinite(value))return Number.NaN;
  return metric==='wind'?convertWind(value,windUnit):value;
}

function buildRange(weeks:TrendWeek[],climateWeeks:ClimateWeek[],metrics:RawMetricKey[],windUnit:WindUnit){
  let values:number[]=[];
  for(const metric of metrics){
    values.push(...weeks.flatMap(week=>{
      const value=week.values[metric];
      return [valueToDisplay(value?.mean??Number.NaN,metric,windUnit),valueToDisplay(value?.p10??Number.NaN,metric,windUnit),valueToDisplay(value?.p25??Number.NaN,metric,windUnit),valueToDisplay(value?.p75??Number.NaN,metric,windUnit),valueToDisplay(value?.p90??Number.NaN,metric,windUnit),valueToDisplay(climateNumber(climateWeeks,week.id,metric),metric,windUnit)];
    }).filter(Number.isFinite) as number[]);
  }
  if(metrics.includes('cloud'))values=[...values,0,100];
  if(metrics.includes('precipitation'))values=[...values,0];
  if(metrics.includes('wind'))values=[...values,0];
  let min=Math.min(...values);
  let max=Math.max(...values);
  if(!Number.isFinite(min)||!Number.isFinite(max)){min=0;max=1;}
  if(metrics.includes('cloud')){min=0;max=100;}
  else if(metrics.includes('precipitation')){min=0;max=Math.max(max,5);}
  else if(metrics.includes('wind')){min=0;max=Math.max(max,10);}
  else if(min===max){const pad=Math.abs(min||1)*0.15||1;min-=pad;max+=pad;}
  else{const pad=(max-min)*0.12;min-=pad;max+=pad;}
  const ticks=niceTicks(min,max,5);
  return {ticks,low:ticks[0],high:ticks[ticks.length-1]};
}

/** Absolute weekly values on the shared period renderer; climate stays a dashed reference. */
function WeeklyTrendChart({weeks,climateWeeks,metric,windUnit,combined}:{weeks:TrendWeek[];climateWeeks:ClimateWeek[];metric:ViewMetric;windUnit:WindUnit;combined:boolean}){
  const keys=metricRawKeys(metric),meanName=combined?'Multi-Modell-Mittel':'Ensemble-Mittel';
  const series=keys.map(key=>{
    const definition=TEMPERATURE_SERIES.find(item=>item.id===key),display=(value:number|undefined)=>valueToDisplay(value??Number.NaN,key,windUnit);
    return {
      id:key,
      label:definition?`${meanName} ${definition.label}`:meanName,
      color:definition?.color??'var(--trend-color)',
      referenceLabel:definition?`Klimamittel ${definition.label} 1991–2020`:'Klimamittel 1991–2020',
      referenceColor:definition?.climateColor??'color-mix(in srgb,var(--trend-color) 72%,var(--muted))',
      format:(value:number)=>key==='wind'?`${formatDecimalFixed(value,0)} ${windUnitLabel(windUnit)}`:formatMetric(value,key,windUnit),
      points:weeks.map(week=>{const value=week.values[key];return {mean:display(value?.mean),low:display(value?.p10),q25:display(value?.p25),q75:display(value?.p75),high:display(value?.p90),reference:display(climateNumber(climateWeeks,week.id,key))};})
    };
  });
  const axisDate=(value:string)=>formatDate(value).replace(/\.$/,'');
  return <PeriodChart
    label={`Witterungstrend ${viewMetricDefinition(metric).label}: absolute Wochenwerte`}
    periods={weeks.map(week=>({id:week.id,label:`${week.label} · ${formatDate(week.startDate)} – ${formatDate(week.endDate)}`,axis:[axisDate(week.startDate),axisDate(week.endDate)] as const}))}
    series={series}
    scale={buildRange(weeks,climateWeeks,keys,windUnit)}
    tickLabel={value=>formatDecimalFixed(value,0)}
  />;
}

function metricSelectorFromStorage(stored:string|null):ViewMetric{
  if(stored==='temperature_max'||stored==='temperature_min')return 'temperature';
  if(stored==='wind')return 'wind';
  if(stored==='precipitation'||stored==='pressure'||stored==='cloud'||stored==='temperature')return stored as ViewMetric;
  return 'temperature';
}

/** A missing model is a transient data-availability fallback, never a saved user choice. */
function parseStoredSubseasonalView(raw:string|null):ModelView|null{return raw==='combined'||raw==='ecmwf-ec46'||raw==='noaa-gefs'?raw:null}
function availableSubseasonalView(preferred:ModelView,models:readonly TrendModel[]):ModelView{return preferred==='combined'||models.some(model=>model.id===preferred)?preferred:'combined'}

/** One row per source, so that models, their mean and the climate reference compare directly. */
function renderComparisonArticle(metric:ViewMetric,week:TrendWeek,models:TrendModel[],climateWeeks:ClimateWeek[],windUnit:WindUnit){
  const keys=metricRawKeys(metric),families=Math.max(0,...keys.map(key=>week.values[key]?.modelCount??0));
  const rows=models.map(model=>({id:model.id,label:model.family,values:model.weeks.find(row=>row.id===week.id)?.values})).filter(row=>keys.some(key=>row.values?.[key]));
  return <tbody key={week.id}>
    <tr><th scope="rowgroup" colSpan={keys.length+1}>{formatDate(week.startDate)} – {formatDate(week.endDate)} <small>{week.label}</small></th></tr>
    {rows.map(row=><tr key={row.id}><th scope="row">{row.label}</th>{keys.map(key=>{const value=row.values?.[key];return <td key={key}>{value?<>{formatMetric(value.mean,key,windUnit)}<small>{formatMetric(value.p10,key,windUnit).split(/\s/)[0]} – {formatMetric(value.p90,key,windUnit).split(/\s/)[0]}</small></>:'–'}</td>})}</tr>)}
    {families?<tr><th scope="row">Multi-Modell <small>{families} {families===1?'Familie':'Familien'}</small></th>{keys.map(key=><td key={key}>{formatMetric(week.values[key]?.mean??Number.NaN,key,windUnit)}</td>)}</tr>:null}
    {keys.some(key=>Number.isFinite(climateNumber(climateWeeks,week.id,key)))?<tr><th scope="row">Klimamittel <small>1991–2020</small></th>{keys.map(key=><td key={key}>{formatMetric(climateNumber(climateWeeks,week.id,key),key,windUnit)}</td>)}</tr>:null}
  </tbody>;
}

/** Weekly deviation on the shared period renderer; the zero line is the ERA5 climate mean. */
function WeeklyAnomalyChart({weeks,climateWeeks,metric,windUnit}:{weeks:TrendWeek[];climateWeeks:ClimateWeek[];metric:ViewMetric;windUnit:WindUnit}){
  const unit=metric==='temperature'?'K':metric==='cloud'?'Prozentpunkte':metric==='precipitation'?'mm/Woche':metric==='pressure'?'hPa':windUnitLabel(windUnit);
  const signed=(value:number)=>`${value>0?'+':''}${formatDecimalFixed(value,1)}`;
  const series=metricRawKeys(metric).map(key=>{
    const definition=TEMPERATURE_SERIES.find(item=>item.id===key);
    return {
      id:key,
      label:definition?`${definition.label}-Abweichung`:`${viewMetricDefinition(metric).label}-Abweichung`,
      color:definition?.color??'var(--trend-color)',
      format:(value:number)=>`${signed(value)} ${unit}`,
      innerOnly:metric==='temperature',
      points:weeks.map(week=>{
        const value=week.values[key],climate=climateNumber(climateWeeks,week.id,key),difference=(raw:number|undefined)=>raw!==undefined&&Number.isFinite(raw)&&Number.isFinite(climate)?valueToDisplay(raw-climate,key,windUnit):null,mean=difference(value?.mean),q25=difference(value?.p25),q75=difference(value?.p75);
        return {mean,low:difference(value?.p10),high:difference(value?.p90),q25,q75,detail:mean===null?undefined:`${value?.modelCount??0} ${value?.modelCount===1?'Modellfamilie':'Modellfamilien'} · ${q25!==null&&q75!==null&&q25<=0&&q75>=0?'mittlere Bandbreite umfasst Klimamittel':'Richtung im mittleren Ensemblebereich'}`};
      })
    };
  });
  const values=series.flatMap(row=>row.points.flatMap(point=>[point.mean,point.low,point.high,point.q25,point.q75])).filter((value):value is number=>typeof value==='number'&&Number.isFinite(value));
  const note=<p className={trend.note}>Null = ERA5-Klimamittel 1991–2020. Unbereinigte Modellabweichungen zur Reanalyse, keine hindcastkalibrierten Wahrscheinlichkeiten. Ein Intervall über Null lässt die Richtung offen. Fehlende Klimawerte erzeugen keine Null-Anomalie.</p>;
  if(!values.length)return <><p className={trend.note} role="status">Keine vergleichbaren Wochenwerte verfügbar. Fehlende Daten werden nicht als Nullsignal dargestellt.</p>{note}</>;
  const scale=niceChartScale(values,true),axisDate=(value:string)=>formatDate(value).replace(/\.$/,'');
  return <><PeriodChart
    label={`Wochenabweichungen ${viewMetricDefinition(metric).label} gegenüber ERA5 1991–2020 mit Unsicherheit`}
    periods={weeks.map(week=>({id:week.id,label:`${week.label} · ${formatDate(week.startDate)} – ${formatDate(week.endDate)}`,axis:[axisDate(week.startDate),axisDate(week.endDate)] as const}))}
    series={series}
    scale={scale}
    tickLabel={value=>`${value>0?'+':''}${formatDecimalFixed(value,scale.decimals)}${unit==='K'?' K':''}`}
    zeroLine
  />{note}</>;
}
export default function SubseasonalTrendPanel({location,windUnit='kn'}:{location:Location;windUnit?:WindUnit}){
  const [data,setData]=useState<TrendBundle|null>(null);
  const [loading,setLoading]=useState(true);
  const [refreshing,setRefreshing]=useState(false);
  const [error,setError]=useState('');
  const [metric,setMetric]=useState<ViewMetric>(()=>{
    try{return metricSelectorFromStorage(localStorage.getItem('mid:subseasonal-trend:metric'));}catch{return 'temperature';}
  });
  const [view,setView]=useRawDisplayPreference<ModelView>('mid:subseasonal-trend:view','combined',parseStoredSubseasonalView,String);
  const [infoOpen,setInfoOpen]=useState(false);
  const [anomalyMode,setAnomalyMode]=useDisplayPreference('SubseasonalTrendPanel.anomalyMode',true,displayBoolean);
  const controllerRef=useRef<AbortController|null>(null);

  const load=useCallback(async(refresh=false)=>{
    controllerRef.current?.abort();
    const controller=new AbortController();
    controllerRef.current=controller;
    if(refresh)setRefreshing(true);else setLoading(true);
    setError('');
    try{
      const bundle=await loadTrend(location,controller.signal,refresh);
      if(!controller.signal.aborted){
        setData(bundle);
      }
    }catch(reason){
      if(!controller.signal.aborted)setError(reason instanceof Error?reason.message:'Witterungstrend konnte nicht geladen werden.');
    }finally{
      if(controllerRef.current===controller)controllerRef.current=null;
      if(!controller.signal.aborted){setLoading(false);setRefreshing(false);}
    }
  },[location.latitude,location.longitude]);

  useEffect(()=>{load();return()=>controllerRef.current?.abort();},[load]);
  useEffect(()=>{try{localStorage.setItem('mid:subseasonal-trend:metric',metric);}catch{}},[metric]);

  const models=data?.models??[],activeView=availableSubseasonalView(view,models);
  const combined=useMemo(()=>combineWeeks(models),[models]);
  const selectedModel=activeView==='combined'?null:models.find(model=>model.id===activeView)??null;
  const selectedWeeks=selectedModel?.weeks??combined;
  const climateWeeks=data?.climateWeeks??[];
  const selectedLabel=activeView==='combined'?'Multi-Modell':selectedModel?.family??'Multi-Modell';
  const def=viewMetricDefinition(metric);
  const Icon=def.icon;
  const cacheLabel=data?.cacheStatus==='fresh-cache'?`Cache · ${data.cacheAgeMinutes} min`:data?.cacheStatus==='stale-cache'?`Fallback-Cache · ${data.cacheAgeMinutes} min`:data?.cacheStatus==='mixed-stale'?`teilweise Cache · ${data.cacheAgeMinutes} min`:'';

  return <section className={trend.panel} data-metric={metric}>
    <ModuleHead
      title="Wochenentwicklung"
      level={4}
      description={selectedWeeks.length?`${formatDate(selectedWeeks[0].startDate)}${selectedWeeks[0].startDate.slice(0,4)} – ${formatDate(selectedWeeks[selectedWeeks.length-1].endDate)}${selectedWeeks[selectedWeeks.length-1].endDate.slice(0,4)}`:null}
      note={data?`Datenabruf ${formatDateTime(data.fetchedAt)} UTC${cacheLabel?` · ${cacheLabel}`:''}`:null}
      actions={<>
        <button type="button" onClick={()=>load(true)} aria-label="Witterungstrend aktualisieren" disabled={refreshing}>{refreshing?<RefreshCw size={18} className="spin"/>:<RefreshCw size={18}/>}</button>
        <button type="button" onClick={()=>setInfoOpen(open=>!open)} aria-expanded={infoOpen} aria-controls="subseasonal-method-details" aria-label="Methodik und Quellen anzeigen"><Info size={18}/></button>
      </>}
    />

    {loading?<p className="section-status">Witterungstrend wird geladen…</p>:null}
    {!loading&&error?<p className="section-status error">{error}</p>:null}

    {!loading&&models.length?<>
      {view!==activeView?<p className={trend.note} role="status">Das gespeicherte Modell ist vorübergehend nicht verfügbar. Multi-Modell wird als Ersatz angezeigt; die persönliche Auswahl bleibt erhalten.</p>:null}
      <div className={trend.controls}>
        <div className={selection.switch} role="group" aria-label="Modell">
          <button type="button" aria-pressed={activeView==='combined'} onClick={()=>setView('combined')}>Multi-Modell</button>
          {models.map(model=><button key={model.id} type="button" aria-pressed={activeView===model.id} onClick={()=>setView(model.id)}>{model.family}</button>)}
        </div>
        <small>{(selectedModel?[selectedModel]:models).map(model=>`${model.family}: ${model.members} Mitglieder${model.weeks.length?` bis ${formatDate(model.weeks[model.weeks.length-1].endDate)}`:''}`).join(' · ')}{activeView==='combined'&&models.length>1?' · gleich gewichtet':''}</small>
        <div className={selection.chips} role="group" aria-label="Parameter">
          {VIEW_METRICS.map(item=><button key={item.id} type="button" aria-pressed={metric===item.id} onClick={()=>setMetric(item.id)}>{item.buttonLabel}</button>)}
        </div>
      </div>

      {infoOpen?<div className={trend.method} id="subseasonal-method-details">
        <b>Methodik & Hinweise</b>
        <p>ECMWF EC46 liefert 51 Ensemblemitglieder bis Tag 46, NOAA GEFS 31 Ensemblemitglieder bis Tag 35. MID verdichtet beide Quellen auf Wochenblöcke ab Tag 15 und gewichtet Modellfamilien im Multi-Modell unabhängig von der Memberzahl 1:1.</p>
        <p>Temperatur wird konsistent als kombinierte Tmax/Tmin-Grafik gezeigt; Mittelkurven und Unsicherheitsbereiche folgen demselben Farbkonzept wie im 14-Tage-Ensemble. Wind wird als Wochenmittel geführt; nicht belastbar gelieferte Zusatzgrößen werden nicht als eigener Parameter angezeigt.</p>
        <p>Das Klimamittel wird wie im 14-Tage-Ensemble aus der ERA5-Seamless-Reanalyse 1991–2020 am Ort abgeleitet: ERA5-Land für die Landtemperatur, ERA5 für Niederschlag, Luftdruck, Bewölkung und Wind. Alle Größen werden kalendergleich für jeden Wochenblock aggregiert.</p>
        <p>Ab Tag 36 steht derzeit nur EC46 zur Verfügung; der Multi-Modell-Pfad reduziert sich dort automatisch auf die verbleibende Modellfamilie.</p>
        <p>Nur vollständige Sieben-Tage-Zeiträume fließen in Wochenwerte und Klimavergleich ein. Fehlende Tageswerte bleiben Lücken; die letzten vier EC46-Tage (43–46) werden hier nicht als scheinbar vollständige Woche oder mm/Woche dargestellt.</p>
        <div className={trend.sources}>{models.map(model=><div key={model.id}><b>{model.family}</b><small>{model.members} Mitglieder{model.weeks.length?` · bis ${formatDate(model.weeks[model.weeks.length-1].endDate)}`:''} · {model.gridLabel}{formatModelRun(model.runInitialisationTime)?` · Lauf ${formatModelRun(model.runInitialisationTime)} UTC`:''}</small></div>)}</div>
      </div>:null}

      <article className={trend.card}>
          <header>
            <strong><Icon aria-hidden="true"/>{def.label} · {selectedLabel}</strong>
            <small>{trendDescription(selectedWeeks,climateWeeks,metric,windUnit)}</small>
          </header>
          <div className={selection.switch} role="group" aria-label="Darstellung"><button type="button" aria-pressed={anomalyMode} onClick={()=>setAnomalyMode(true)}>Abweichung & Unsicherheit</button><button type="button" aria-pressed={!anomalyMode} onClick={()=>setAnomalyMode(false)}>Absolute Wochenwerte</button></div>
          {anomalyMode?<WeeklyAnomalyChart weeks={selectedWeeks} climateWeeks={climateWeeks} metric={metric} windUnit={windUnit}/>:<WeeklyTrendChart weeks={selectedWeeks} climateWeeks={climateWeeks} metric={metric} windUnit={windUnit} combined={activeView==='combined'}/>}
      </article>

      <details className={`${trend.card} ${trend.weeks}`}>
        <summary><strong>Wochenvergleich nach Modell</strong><small>{combined.length} Wochen · {def.label}</small></summary>
        <table><thead><tr><th scope="col">Mittel und P10–P90</th>{metricRawKeys(metric).map(key=><th scope="col" key={key}>{TEMPERATURE_SERIES.find(item=>item.id===key)?.label??def.label}</th>)}</tr></thead>
          {combined.map(week=>renderComparisonArticle(metric,week,models,climateWeeks,windUnit))}
        </table>
      </details>
    </>:null}
  </section>;
}
