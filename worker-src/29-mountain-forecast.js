/* Gemeinsames Bergwetter-Produkt für einen Punkt mit fester Höhe. Vertrag: MID_MOUNTAIN_FORECAST_CONTRACT.md
 * Abgeleitet aus der kanonischen Prognosefusion, ohne eigene Gewichtung. Fehlende Werte sind null, nie 0. */
const MOUNTAIN_FORECAST_SCHEMA='mid.mountain-forecast.v1',MOUNTAIN_FORECAST_VERSION=1,MOUNTAIN_FORECAST_H=3600000;
const MOUNTAIN_FORECAST_PAST_H=12,MOUNTAIN_FORECAST_AHEAD_H=192,MOUNTAIN_FORECAST_DAYS=14,MOUNTAIN_FORECAST_VALID_MS=30*60000;
const MOUNTAIN_FORECAST_UNITS={temperature:'°C',wind:'kn',gust:'kn',direction:'°',precipitation:'mm',rain:'mm',showers:'mm',snowfall:'cm',probability:'%',code:'wmo',cloud:'%',lowCloud:'%',sunshineDuration:'s'};
const MOUNTAIN_FORECAST_HOUR_FIELDS=['wind','gust','direction','precipitation','rain','showers','snowfall','probability','code','cloud','lowCloud','sunshineDuration'];
const MOUNTAIN_FORECAST_DAY_FIELDS=['min','max','wind','gust','precipitation','snowfall','probability','code','sunshineDuration'];
function mountainForecastValue(row,key){
 const value=row?.[key];
 if(row?.[key+'Available']===false||row?.precipitationComponentsAvailable?.[key]===false)return null;
 return typeof value==='number'&&Number.isFinite(value)?Number(value.toFixed(3)):null;
}
function mountainForecastHour(row){
 // Das RUC-Raster nennt keine Geländehöhe. Seine Temperatur ist deshalb nicht auf die angefragte Höhe bezogen;
 // maßgeblich bleibt der höhenangepasste Wert der Basisprognose.
 const temperature=mountainForecastValue(row.rucApplied?{...row,temperature:row.baseTemperature}:row,'temperature');
 return{epoch:row.epoch,time:row.time,complete:row.sourceRole!=='partial',sourceId:row.sourceId??null,temperature,...Object.fromEntries(MOUNTAIN_FORECAST_HOUR_FIELDS.map(key=>[key,mountainForecastValue(row,key)])),isDay:typeof row.isDay==='boolean'?row.isDay:null};
}
function mountainForecastFromFusion(fusion,point,now=Date.now()){
 const generated=Date.parse(fusion?.generatedAt);
 if(fusion?.schema!=='mid.forecast-fusion.v1'||fusion.active!==true||!Number.isFinite(generated))return null;
 const hours=[...fusion.weatherHours??[],...fusion.weatherFallbackHours??[]].filter(row=>row.epoch>=now-MOUNTAIN_FORECAST_PAST_H*MOUNTAIN_FORECAST_H&&row.epoch<=now+MOUNTAIN_FORECAST_AHEAD_H*MOUNTAIN_FORECAST_H).sort((a,b)=>a.epoch-b.epoch).map(mountainForecastHour);
 if(!hours.some(row=>row.complete))return null;
 return{schema:MOUNTAIN_FORECAST_SCHEMA,version:MOUNTAIN_FORECAST_VERSION,status:fusion.degraded===true?'degraded':'ok',generatedAt:fusion.generatedAt,validUntil:new Date(generated+MOUNTAIN_FORECAST_VALID_MS).toISOString(),
  point,timezone:fusion.timezone,units:MOUNTAIN_FORECAST_UNITS,hours,
  days:(fusion.days??[]).slice(0,MOUNTAIN_FORECAST_DAYS).map(day=>({date:day.date,sourceId:day.weatherSourceId??null,...Object.fromEntries(MOUNTAIN_FORECAST_DAY_FIELDS.map(key=>[key,mountainForecastValue(day,key)])),applied:day.applied===true})),
  basis:{schema:fusion.schema,version:fusion.version,sources:(fusion.sources??[]).filter(source=>source.usedInCanonical).map(({id,label,provider,initialisationTime,availabilityTime,usedHours,usedDays})=>({id,label,provider,initialisationTime,availabilityTime,usedHours,usedDays}))}};
}
function mountainForecastPoint(url){
 const [lat,lon,elevation]=['lat','lon','elevation'].map(key=>number(url.searchParams.get(key)));
 return lat!==undefined&&lon!==undefined&&elevation!==undefined&&Math.abs(lat)<=90&&Math.abs(lon)<=180&&elevation>=-500&&elevation<=9000?{lat,lon,elevation}:null;
}
async function mountainForecastResponse(url,env,ctx){
 const unavailable=(status,reason)=>json({schema:MOUNTAIN_FORECAST_SCHEMA,version:MOUNTAIN_FORECAST_VERSION,status:'unavailable',reason},status,{'cache-control':'no-store',...(status===503?{'retry-after':'60'}:{})});
 const point=mountainForecastPoint(url);if(!point)return unavailable(400,'invalid-request');
 const source=new URL(url);source.searchParams.set('mode','forecast-fusion');
 try{
  const response=await cachedForecastPoint(source,env,ctx,()=>forecastFusionResponse(source,env)),product=mountainForecastFromFusion(await response.json(),point);
  return product?json(product,200,{'cache-control':response.headers.get('cache-control')??'no-store'}):unavailable(503,'forecast-unavailable');
 }catch{return unavailable(503,'upstream-error')}
}
