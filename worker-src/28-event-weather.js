// Central, read-only consumer product. Calculations are generated from the app's canonical modules.
const eventWeatherProducts=new Map(),eventWeatherProductInflight=new Map();
const EVENT_PRODUCT_FRESH_MS=5*60000,EVENT_PRODUCT_STALE_MS=24*3600000,EVENT_PRODUCT_LIMIT=32;
function eventProductRemember(key,value){eventWeatherProducts.delete(key);eventWeatherProducts.set(key,value);while(eventWeatherProducts.size>EVENT_PRODUCT_LIMIT)eventWeatherProducts.delete(eventWeatherProducts.keys().next().value)}
function eventProductQuery(url){
 const rawLat=url.searchParams.get('lat'),rawLon=url.searchParams.get('lon'),date=url.searchParams.get('date')||'',lat=Number(rawLat),lon=Number(rawLon),epoch=Date.parse(date+'T00:00:00Z');
 if(!rawLat?.trim()||!rawLon?.trim()||!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(epoch)||new Date(epoch).toISOString().slice(0,10)!==date||date<'1900-01-01'||date>'2200-12-31')return null;
 return{latitude:lat,longitude:lon,date};
}
function eventProductCacheRequest(key){return new Request('https://mid-event-weather-cache.invalid/'+encodeURIComponent(key))}
async function eventProductEdgeRead(key){try{const response=await globalThis.caches?.default?.match(eventProductCacheRequest(key)),row=response?await response.json():null;return row?.data?.schema==='mid.event-weather.v1'&&Number.isFinite(row.at)&&row.at<=Date.now()&&Date.now()-row.at<=EVENT_PRODUCT_STALE_MS?row:null}catch{return null}}
async function eventProductEdgeWrite(key,row){try{await globalThis.caches?.default?.put(eventProductCacheRequest(key),new Response(JSON.stringify(row),{headers:{'content-type':'application/json','cache-control':'public, max-age=86400'}}))}catch{}}
async function centralEventWeather(query){
 const key=[MID_EVENT_WEATHER_SOURCE_DIGEST,WORKER_VERSION,new Date().toISOString().slice(0,10),query.latitude.toFixed(5),query.longitude.toFixed(5),query.date].join('|');
 const cached=eventWeatherProducts.get(key)||await eventProductEdgeRead(key);
 if(cached?.data&&Date.now()-cached.at<EVENT_PRODUCT_FRESH_MS){eventProductRemember(key,cached);return cached.data}
 if(cached?.failedAt&&Date.now()-cached.failedAt<60000){if(cached.data)return{...cached.data,stale:true};throw Error('Event product cooldown')}
 if(eventWeatherProductInflight.has(key))return eventWeatherProductInflight.get(key);
 if(eventWeatherProductInflight.size>=EVENT_PRODUCT_LIMIT)throw Error('Event product capacity');
 const pending=(async()=>{try{
  const runtime=createMidEventWeatherRuntime({fetch:async(url,init={})=>{const parsed=new URL(url);if(!['archive-api.open-meteo.com','seasonal-api.open-meteo.com','ensemble-api.open-meteo.com'].includes(parsed.hostname)||parsed.protocol!=='https:')throw Error('Event product upstream not allowed');const {cache:unusedCache,...safeInit}=init;void unusedCache;const timeout=AbortSignal.timeout(30000),signal=init.signal?AbortSignal.any([init.signal,timeout]):timeout;return fetch(url,{...safeInit,signal,headers:{Accept:'application/json'},cf:{cacheTtl:parsed.hostname==='archive-api.open-meteo.com'?86400:3600,cacheEverything:true}})}});
  const data={...await runtime.eventWeatherProduct({id:0,name:'Event',latitude:query.latitude,longitude:query.longitude},query.date,AbortSignal.timeout(45000)),version:WORKER_VERSION};
  const row={at:Date.now(),data};eventProductRemember(key,row);await eventProductEdgeWrite(key,row);return data;
 }catch(error){const row={at:cached?.at||0,data:cached?.data||null,failedAt:Date.now()};eventProductRemember(key,row);if(row.data&&Date.now()-row.at<=EVENT_PRODUCT_STALE_MS)return{...row.data,stale:true};throw error}finally{eventWeatherProductInflight.delete(key)}})();
 eventWeatherProductInflight.set(key,pending);return pending;
}
async function eventWeatherProductResponse(request,url){
 if(request.method!=='GET')return json({schema:'mid.event-weather.v1',error:'Nur GET ist zulässig.'},405,{'cache-control':'no-store',Allow:'GET'});
 const query=eventProductQuery(url);if(!query)return json({schema:'mid.event-weather.v1',error:'Gültige Koordinaten und ein Kalenderdatum sind erforderlich.'},400,{'cache-control':'no-store'});
 try{const data=await centralEventWeather(query);return json(data,200,{'cache-control':data.stale?'no-store':'public, max-age=300'})}
 catch{return json({schema:'mid.event-weather.v1',available:false,error:'Das zentrale MID-Wetterprodukt ist vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
}
