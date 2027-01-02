// --- Kompositbild-Daten v0.7.30 --------------------------------------------
const DWD_PX250_ROOTS=['https://opendata.dwd.de/weather/radar/sites/px250','https://opendatao.dwd.de/weather/radar/sites/px250'];
const DWD_HX_ROOTS=['https://opendata.dwd.de/weather/radar/composite/hx','https://opendatao.dwd.de/weather/radar/composite/hx'];
const DWD_PX250_SITES=[
 {code:'asb',wmo:'10103',name:'Borkum/Emden',lat:53.564011,lon:6.748292},{code:'boo',wmo:'10132',name:'Boostedt',lat:54.004381,lon:10.046899},
 {code:'drs',wmo:'10488',name:'Dresden',lat:51.124639,lon:13.768639},{code:'eis',wmo:'10780',name:'Eisberg',lat:49.540667,lon:12.402788},
 {code:'ess',wmo:'10410',name:'Essen',lat:51.405649,lon:6.967111},{code:'fbg',wmo:'10908',name:'Feldberg',lat:47.873611,lon:8.003611},
 {code:'fld',wmo:'10440',name:'Flechtdorf',lat:51.311197,lon:8.801998},{code:'hnr',wmo:'10339',name:'Hannover',lat:52.460083,lon:9.694533},
 {code:'isn',wmo:'10873',name:'Isen',lat:48.174705,lon:12.101779},{code:'mem',wmo:'10950',name:'Memmingen',lat:48.042145,lon:10.219222},
 {code:'neu',wmo:'10557',name:'Neuhaus',lat:50.500114,lon:11.135034},{code:'nhb',wmo:'10605',name:'Neuheilenbach',lat:50.109656,lon:6.548328},
 {code:'oft',wmo:'10629',name:'Offenthal',lat:49.984745,lon:8.712933},{code:'pro',wmo:'10392',name:'Prötzel',lat:52.648667,lon:13.858212},
 {code:'ros',wmo:'10169',name:'Rostock',lat:54.175660,lon:12.058076},{code:'tur',wmo:'10832',name:'Türkheim',lat:48.585379,lon:9.782675},
 {code:'umd',wmo:'10356',name:'Ummendorf',lat:52.160096,lon:11.176091}
];
function pxTimestamp(raw){const match=String(raw).match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/);return match?new Date(Date.UTC(+match[1],+match[2]-1,+match[3],+match[4],+match[5],+match[6])).toISOString():undefined}
function nearestPxSites(lat,lon,rangeKm=150){return DWD_PX250_SITES.map(site=>({...site,distanceKm:distance(lat,lon,site.lat,site.lon)/1000})).filter(site=>site.distanceKm<=rangeKm).sort((a,b)=>a.distanceKm-b.distanceKm)}
async function pxSiteLatest(site){
 const errors=[];
 for(const root of DWD_PX250_ROOTS){try{const directory=`${root}/${site.code}/`,response=await fetch(directory,{headers:{Accept:'text/html,*/*'},cf:{cacheTtl:120,cacheEverything:true}});if(!response.ok)throw new Error(`HTTP ${response.status}`);const html=await response.text(),pattern=new RegExp(`rab02-tt_${site.wmo}-(\\d{14})-de${site.code}-hd5`,'g'),matches=[...html.matchAll(pattern)].map(match=>({stamp:match[1],file:match[0]})).sort((a,b)=>a.stamp.localeCompare(b.stamp)),latest=matches.at(-1);if(!latest)throw new Error('keine HDF5-Datei');const observedAt=pxTimestamp(latest.stamp),observedMs=observedAt?Date.parse(observedAt):NaN,ageMinutes=Number.isFinite(observedMs)?Math.round((Date.now()-observedMs)/60000):Infinity;return{...site,root,latest,observedAt,observedMs,ageMinutes}}catch(error){errors.push(`${root}: ${'Wetterquelle vorübergehend nicht verfügbar.'}`)}}
 throw new Error(`${site.name}: ${errors.join(' | ')||'PX250-Verzeichnis nicht erreichbar'}`);
}
async function hxLatest(){
 const errors=[];
 for(const root of DWD_HX_ROOTS){try{
  const response=await fetch(`${root}/`,{headers:{Accept:'text/html,*/*'},cf:{cacheTtl:90,cacheEverything:true}});if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const html=await response.text(),matches=[...html.matchAll(/composite_hx_(\d{8})_(\d{4})-hd5/g)].map(match=>({stamp:`${match[1]}${match[2]}00`,file:match[0]})).sort((a,b)=>a.stamp.localeCompare(b.stamp)),latest=matches.at(-1);if(!latest)throw new Error('keine HX-HDF5-Datei');
  const observedAt=pxTimestamp(latest.stamp),observedMs=observedAt?Date.parse(observedAt):NaN,ageMinutes=Number.isFinite(observedMs)?Math.round((Date.now()-observedMs)/60000):Infinity;
  return{root,latest,observedAt,observedMs,ageMinutes};
 }catch(error){errors.push(`${root}: ${'Wetterquelle vorübergehend nicht verfügbar.'}`)}}
 throw new Error(errors.join(' | ')||'DWD-HX-Verzeichnis nicht erreichbar');
}
async function px250Metadata(request,lat,lon){
 // Das nationale HX-Produkt ist das amtliche 250-m-Reflektivitätskomposit.
 // Es wird für Deutschland zuerst verwendet, damit die hochaufgelöste Ansicht
 // denselben flächigen Wetterzustand wie das 1-km-Komposit beschreibt. Lokale
 // PX250-Standortradare bleiben als transparenter Ausweichweg erhalten.
 const rangeKm=150,candidates=nearestPxSites(lat,lon,rangeKm).slice(0,5),diagnostics=[];
 if(inGermanyBounds(lat,lon)){try{const hx=await hxLatest();diagnostics.push(`HX: ${Number.isFinite(hx.ageMinutes)?hx.ageMinutes:'?'} min`);if(Number.isFinite(hx.observedMs)&&hx.ageMinutes<=45&&hx.ageMinutes>=-10){const fileUrl=new URL(request.url);fileUrl.search='';fileUrl.searchParams.set('mode','px250-file');fileUrl.searchParams.set('product','hx');fileUrl.searchParams.set('file',hx.latest.file);return{available:true,product:'hx',productName:'DWD HX 250-m-Deutschlandkomposit',site:'hx',siteName:'Deutschlandkomposit HX',coverage:'Deutschland',distanceKm:0,observedAt:hx.observedAt,ageMinutes:hx.ageMinutes,fileUrl:fileUrl.toString(),nativeResolutionM:250,rangeKm:650,georeferencing:'projected-national',warning:'250-m-Reflektivität wird für die gemeinsame Niederschlagsskala in eine äquivalente Regenrate umgerechnet.'}}}catch(error){diagnostics.push('Wetterquelle vorübergehend nicht verfügbar.')}}
 for(const site of candidates){try{const item=await pxSiteLatest(site);diagnostics.push(`${item.name}: ${Number.isFinite(item.ageMinutes)?item.ageMinutes:'?'} min`);if(!Number.isFinite(item.observedMs)||item.ageMinutes>45||item.ageMinutes<-10)continue;const fileUrl=new URL(request.url);fileUrl.search='';fileUrl.searchParams.set('mode','px250-file');fileUrl.searchParams.set('product','px250');fileUrl.searchParams.set('site',item.code);fileUrl.searchParams.set('file',item.latest.file);return{available:true,product:'px250',productName:'DWD PX250 Standortradar · Fallback',site:item.code,siteName:`${item.name} · Fallback`,stationId:item.wmo,radarLat:item.lat,radarLon:item.lon,distanceKm:Math.round(item.distanceKm*10)/10,observedAt:item.observedAt,ageMinutes:item.ageMinutes,fileUrl:fileUrl.toString(),nativeResolutionM:250,rangeKm,georeferencing:'local-site-fallback',warning:'Das nationale HX-Komposit war nicht aktuell verfügbar; angezeigt wird ersatzweise das nächstgelegene Standortradar.'}}catch(error){diagnostics.push('Wetterquelle vorübergehend nicht verfügbar.')}}
 const nearest=[...DWD_PX250_SITES].sort((a,b)=>distance(lat,lon,a.lat,a.lon)-distance(lat,lon,b.lat,b.lon))[0],distanceKm=distance(lat,lon,nearest.lat,nearest.lon)/1000;
 return{available:false,stale:Boolean(candidates.length),nativeResolutionM:250,rangeKm,site:nearest.code,siteName:nearest.name,distanceKm:Math.round(distanceKm*10)/10,reason:`Kein höchstens 45 Minuten altes HX-Deutschlandkomposit und kein aktuelles lokales PX250-Fallback verfügbar. Nächster Standort ${nearest.name} in ${Math.round(distanceKm)} km. ${diagnostics.slice(0,6).join(' · ')}`};
}

async function px250FileResponse(request){
 const url=new URL(request.url),product=String(url.searchParams.get('product')||'px250').toLowerCase(),file=String(url.searchParams.get('file')||'');
 if(product==='hx'){
  const match=file.match(/^composite_hx_(\d{8})_(\d{4})-hd5$/);if(!match)return json({error:'Ungültige DWD-HX-Dateianforderung.',version:WORKER_VERSION},400,{'cache-control':'no-store'});
  const observedAt=pxTimestamp(`${match[1]}${match[2]}00`),ageMinutes=observedAt?(Date.now()-Date.parse(observedAt))/60000:Infinity;if(!Number.isFinite(ageMinutes)||ageMinutes>45||ageMinutes<-10)return json({error:'Der angeforderte DWD-HX-Stand ist nicht aktuell.',version:WORKER_VERSION,observedAt},409,{'cache-control':'no-store'});
  let lastStatus=502;for(const root of DWD_HX_ROOTS){const upstream=await fetch(`${root}/${file}`,{headers:{Accept:'application/octet-stream,*/*'},cf:{cacheTtl:180,cacheEverything:true}});lastStatus=upstream.status;if(!upstream.ok)continue;const headers=new Headers();headers.set('content-type',upstream.headers.get('content-type')||'application/x-hdf5');headers.set('cache-control','public, max-age=180');headers.set('access-control-allow-origin','*');headers.set('access-control-allow-methods','GET,OPTIONS');const length=upstream.headers.get('content-length');if(length)headers.set('content-length',length);return new Response(upstream.body,{status:200,headers})}return json({error:`DWD-HX-Datei HTTP ${lastStatus}`,version:WORKER_VERSION},lastStatus,{'cache-control':'no-store'});
 }
 const siteCode=String(url.searchParams.get('site')||'').toLowerCase(),site=DWD_PX250_SITES.find(item=>item.code===siteCode),stamp=file.match(/-(\d{14})-/)?.[1],observedAt=stamp?pxTimestamp(stamp):undefined,ageMinutes=observedAt?(Date.now()-Date.parse(observedAt))/60000:Infinity;
 if(!site||!new RegExp(`^rab02-tt_${site.wmo}-\\d{14}-de${site.code}-hd5$`).test(file))return json({error:'Ungültige PX250-Dateianforderung.',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 if(!Number.isFinite(ageMinutes)||ageMinutes>55||ageMinutes<-10)return json({error:'Der angeforderte PX250-Stand ist nicht aktuell und wird nicht als Livebild ausgeliefert.',version:WORKER_VERSION,observedAt},409,{'cache-control':'no-store'});
 let upstream,lastStatus=502;for(const root of DWD_PX250_ROOTS){upstream=await fetch(`${root}/${site.code}/${file}`,{headers:{Accept:'application/octet-stream,*/*'},cf:{cacheTtl:180,cacheEverything:true}});lastStatus=upstream.status;if(upstream.ok)break}if(!upstream?.ok)return json({error:`DWD-PX250-Datei HTTP ${lastStatus}`,version:WORKER_VERSION},lastStatus,{'cache-control':'no-store'});const headers=new Headers();headers.set('content-type',upstream.headers.get('content-type')||'application/x-hdf5');headers.set('cache-control','public, max-age=180');headers.set('access-control-allow-origin','*');headers.set('access-control-allow-methods','GET,OPTIONS');const length=upstream.headers.get('content-length');if(length)headers.set('content-length',length);return new Response(upstream.body,{status:200,headers});
}
// Address named by the official ORD catalogue. The former CloudFerro bucket answers with an empty index.
const OPERA_S3_ROOT='https://s3.r1.cloud.eumetsat.int/openradar-24h';
const OPERA_BACKUP_ROOT='https://object-store.os-api.cci1.ecmwf.int/openradar-24h-backup';
function operaNominalTime(value=Date.now()){const date=new Date(value);date.setUTCSeconds(0,0);date.setUTCMinutes(Math.floor(date.getUTCMinutes()/5)*5);return date.getTime()}
function operaStamp(value){const date=new Date(value),pad=number=>String(number).padStart(2,'0');return`${date.getUTCFullYear()}${pad(date.getUTCMonth()+1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}`}
function operaObjectKey(value){const date=new Date(value),pad=number=>String(number).padStart(2,'0');return`${date.getUTCFullYear()}/${pad(date.getUTCMonth()+1)}/${pad(date.getUTCDate())}/OPERA/COMP/OPERA@${operaStamp(value)}@0@DBZH.h5`}
function operaS3UrlFromKey(key){return`${OPERA_S3_ROOT}/${key}`}
function operaS3Url(value){return operaS3UrlFromKey(operaObjectKey(value))}
function decodeXmlText(value){return String(value||'').replace(/&quot;/g,'\"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&')}
function operaTimeFromKey(key){const match=String(key||'').match(/^(\d{4})\/(\d{2})\/(\d{2})\/OPERA\/COMP\/OPERA@(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})@0@DBZH\.h5$/);if(!match||match[1]!==match[4]||match[2]!==match[5]||match[3]!==match[6])return NaN;const value=Date.UTC(Number(match[4]),Number(match[5])-1,Number(match[6]),Number(match[7]),Number(match[8])),date=new Date(value);return date.getUTCFullYear()===Number(match[4])&&date.getUTCMonth()+1===Number(match[5])&&date.getUTCDate()===Number(match[6])&&date.getUTCHours()===Number(match[7])&&date.getUTCMinutes()===Number(match[8])?value:NaN}
function validOperaKey(key,reference=Date.now()){const time=operaTimeFromKey(key);return Number.isFinite(time)&&time<=reference+10*60000&&time>=reference-30*60*60000}
function operaListPrefix(value){const date=new Date(value),pad=number=>String(number).padStart(2,'0');return`${date.getUTCFullYear()}/${pad(date.getUTCMonth()+1)}/${pad(date.getUTCDate())}/OPERA/COMP/`}
async function operaListDay(value,root){const url=new URL(root);url.searchParams.set('list-type','2');url.searchParams.set('prefix',operaListPrefix(value));url.searchParams.set('max-keys','1000');const response=await fetch(url.toString(),{headers:{Accept:'application/xml,text/xml,*/*'},cf:{cacheTtl:90,cacheEverything:true}});if(!response.ok)throw new Error(`OPERA-S3-Index HTTP ${response.status}`);const xml=await response.text(),keys=[...xml.matchAll(/<Key>([\s\S]*?)<\/Key>/g)].map(match=>decodeXmlText(match[1]).trim()).filter(key=>validOperaKey(key));if(!keys.length)throw new Error('OPERA-S3-Index enthält keine aktuellen DBZH-Objekte.');return keys}
const OPERA_ORD_API='https://api.meteogate.eu/eu-eumetnet-weather-radar/collections/observations/locations/0-20010-0-OPERA';
function operaOrdWindow(reference=Date.now()){const end=operaNominalTime(reference+5*60000),start=end-95*60000;return`${new Date(start).toISOString().replace(/\.000Z$/,'Z')}/${new Date(end).toISOString().replace(/\.000Z$/,'Z')}`}
async function operaOrdFrames(reference=Date.now()){
 const url=new URL(OPERA_ORD_API);url.searchParams.set('datetime',operaOrdWindow(reference));url.searchParams.set('f','CoverageJSON');url.searchParams.set('standard_name','DBZH');url.searchParams.set('format','ODIM');
 const response=await fetch(url.toString(),{headers:{Accept:'application/prs.coverage+json,application/json,*/*'},cf:{cacheTtl:90,cacheEverything:true}});if(response.status===204)throw new Error('OPERA-ORD-API meldet für das aktuelle Zeitfenster keine Daten.');if(!response.ok)throw new Error(`OPERA-ORD-API HTTP ${response.status}`);
 const body=await response.text();
 const decoded=body.replace(/\\u002F/gi,'/').replace(/\\\//g,'/');
 const urls=decoded.match(/https?:[^\s"'<>]+?DBZH\.h5/gi)||[];
 const frames=new Map();
 for(const value of urls){
  try{
   const parsed=new URL(value);
   if(parsed.username||parsed.password)continue;
   for(const [root,storage] of [[OPERA_S3_ROOT,'primary'],[OPERA_BACKUP_ROOT,'backup']]){
    const prefix=new URL(root);
    if(parsed.origin!==prefix.origin||!parsed.pathname.startsWith(prefix.pathname+'/'))continue;
    const key=decodeURIComponent(parsed.pathname.slice(prefix.pathname.length+1));
    if(validOperaKey(key,reference))frames.set(key,{key,time:operaTimeFromKey(key),storage});
   }
  }catch{}
 }
 if(!frames.size)throw new Error('OPERA-ORD-API enthielt keine direkt nutzbaren DBZH-HDF5-Links.');
 return [...frames.values()].sort((a,b)=>a.time-b.time)
}
async function operaIndexedFrames(reference){
 const days=[operaNominalTime(reference),operaNominalTime(reference-24*60*60000)];const frames=[];
 for(const [root,storage] of [[OPERA_S3_ROOT,'primary'],[OPERA_BACKUP_ROOT,'backup']]){
  const listed=await Promise.allSettled(days.map(day=>operaListDay(day,root))),keys=[...new Set(listed.flatMap(result=>result.status==='fulfilled'?result.value:[]))];
  frames.push(...keys.map(key=>({key,time:operaTimeFromKey(key),storage})));
  if(frames.some(frame=>frame.time>=reference-45*60000))break;
 }
 if(!frames.length)throw new Error('OPERA-S3-Index lieferte keine verwertbaren Frames.');return[...new Map([...frames].reverse().map(frame=>[frame.key,frame])).values()].sort((a,b)=>a.time-b.time)
}
async function operaListedFrames(reference=Date.now()){const results=await Promise.allSettled([operaOrdFrames(reference),operaIndexedFrames(reference)]),errors=results.filter(result=>result.status==='rejected').map(result=>'Wetterquelle vorübergehend nicht verfügbar.'),frames=[...new Map([...results].reverse().flatMap(result=>result.status==='fulfilled'?result.value:[]).map(frame=>[frame.key,frame])).values()].sort((a,b)=>a.time-b.time);if(!frames.length)throw new Error(errors.join(' | ')||'OPERA-Datenermittlung lieferte keine verwertbaren Frames.');return frames}
async function operaFrameExists(value){const upstream=operaS3Url(value);try{const probe=await fetch(upstream,{headers:{Accept:'application/octet-stream,*/*','Range':'bytes=0-7'},cf:{cacheTtl:120,cacheEverything:true}}),ok=probe.ok||probe.status===206;try{await probe.body?.cancel()}catch{}return ok}catch{return false}}
async function operaProbedFrames(reference=Date.now()){const start=operaNominalTime(reference),candidates=Array.from({length:19},(_,index)=>start-index*5*60000),frames=[];for(let offset=0;offset<candidates.length;offset+=6){const batch=candidates.slice(offset,offset+6),results=await Promise.all(batch.map(async time=>({time,exists:await operaFrameExists(time)})));for(const result of results)if(result.exists)frames.push({time:result.time,key:operaObjectKey(result.time)})}return frames.sort((a,b)=>a.time-b.time)}
function operaProxyFileUrl(request,frame){const url=new URL(request.url);url.search='';url.searchParams.set('mode','opera-raster-file');url.searchParams.set('key',frame.key);if(frame.storage==='backup')url.searchParams.set('storage','backup');return url.toString()}
async function operaRasterMetadata(request){let frames=[],discovery='ORD API + S3 ListObjectsV2',diagnostics=[];try{frames=await operaListedFrames()}catch(error){diagnostics.push('Wetterquelle vorübergehend nicht verfügbar.')}const hasFresh=()=>frames.some(frame=>frame.time>=Date.now()-45*60000&&frame.time<=Date.now()+90000);if(!hasFresh()){discovery='HDF5 Range-Probe';frames=await operaProbedFrames()}if(!hasFresh())throw new Error(`EUMETNET OPERA CIRRUS liefert im aktuellen Zeitfenster keine erreichbare HDF5-Datei.${diagnostics.length?` ${diagnostics.join(' | ')}`:''}`);const selected=frames.filter(frame=>frame.time>=Date.now()-90*60000&&frame.time<=Date.now()+90000).slice(-13),latest=selected.at(-1).time;return{frames:selected.map(frame=>({time:new Date(frame.time).toISOString(),fileUrl:operaProxyFileUrl(request,frame),product:'DBZH',nativeResolutionKm:1,temporalResolutionMinutes:5})),provider:'EUMETNET OPERA CIRRUS / ORD',product:'DBZH',observedAt:new Date(latest).toISOString(),nativeResolutionKm:1,temporalResolutionMinutes:5,coverage:`Europa · echtes CIRRUS-Maximalreflektivitätskomposit · 1-km-Raster · ${selected.length} reale Produktstände`,license:'CC BY 4.0',discovery,diagnostics}}
async function operaRasterFileResponse(request){const url=new URL(request.url),key=String(url.searchParams.get('key')||''),legacyTime=Date.parse(String(url.searchParams.get('time')||'')),resolvedKey=key||(Number.isFinite(legacyTime)?operaObjectKey(legacyTime):'');if(!resolvedKey||!validOperaKey(resolvedKey))return json({error:'Ungültiger oder veralteter OPERA-Objektschlüssel.',version:WORKER_VERSION},400,{'cache-control':'no-store'});const time=operaTimeFromKey(resolvedKey);
 const roots=url.searchParams.get('storage')==='backup'?[OPERA_BACKUP_ROOT,OPERA_S3_ROOT]:[OPERA_S3_ROOT,OPERA_BACKUP_ROOT];
 let upstream,usedRoot;
 const diagnostics=[];
 for(const root of roots){
  const mirror=root===OPERA_BACKUP_ROOT?'backup':'primary';
  try{
   const response=await fetchWithDeadline(`${root}/${resolvedKey}`,{
    // Workers reject redirect:'error' before sending the request. Only HTTP 200 is accepted below.
    redirect:'manual',
    headers:{Accept:'application/octet-stream,*/*','Cache-Control':'no-cache'},
    cf:{cacheTtlByStatus:{'200-599':-1}}
   },5500);
   const type=response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
   if(response.status===200&&response.body&&['application/x-hdf5','application/hdf5','application/octet-stream','binary/octet-stream'].includes(type)){
    upstream=response;
    usedRoot=root;
    break;
   }
   diagnostics.push({mirror,status:response.status,reason:response.status===200?'invalid-response':'http'});
   await response.body?.cancel().catch(()=>undefined);
  }catch(error){
   diagnostics.push({mirror,reason:error==='timeout'||error?.name==='AbortError'?'timeout':'transport'});
  }
 }
 if(!upstream)return json({error:'OPERA-HDF5 auf beiden offiziellen Speichern nicht verfügbar.',version:WORKER_VERSION,requestedTime:new Date(time).toISOString(),key:resolvedKey,diagnostics},502,{'cache-control':'no-store'});
 const headers=new Headers();headers.set('content-type',upstream.headers.get('content-type')||'application/x-hdf5');headers.set('cache-control','public, max-age=300, stale-while-revalidate=120');headers.set('access-control-allow-origin','*');headers.set('access-control-allow-methods','GET,OPTIONS');headers.set('x-mid-radar-provider','EUMETNET OPERA CIRRUS');headers.set('x-mid-radar-product','DBZH');headers.set('x-mid-opera-key',resolvedKey);headers.set('x-mid-opera-storage',usedRoot===OPERA_BACKUP_ROOT?'backup':'primary');headers.set('x-mid-worker-version',WORKER_VERSION);const length=upstream.headers.get('content-length');if(length)headers.set('content-length',length);return new Response(upstream.body,{status:200,headers})}

function eeaStationQuery(endpoint,lat,lon,strategy='distance'){
 const url=new URL(endpoint),latRadius=75/111,lonRadius=75/(111*Math.max(.25,Math.cos(lat*Math.PI/180)));
 url.searchParams.set('f','json');url.searchParams.set('where','1=1');url.searchParams.set('inSR','4326');url.searchParams.set('outSR','4326');url.searchParams.set('spatialRel','esriSpatialRelIntersects');
 if(strategy==='envelope'){
  url.searchParams.set('geometry',`${lon-lonRadius},${lat-latRadius},${lon+lonRadius},${lat+latRadius}`);url.searchParams.set('geometryType','esriGeometryEnvelope');
 }else{
  url.searchParams.set('geometry',`${lon},${lat}`);url.searchParams.set('geometryType','esriGeometryPoint');url.searchParams.set('distance','75000');url.searchParams.set('units','esriSRUnit_Meter');
 }
 url.searchParams.set('outFields','AirQualityStation,AQStationName,Country,CountryCode,AirQualityStationEoICode,stationClass,PopupInfo');url.searchParams.set('returnGeometry','true');url.searchParams.set('returnZ','false');url.searchParams.set('returnM','false');url.searchParams.set('resultRecordCount','250');
 return url;
}
function eeaStationClass(value){const key=String(value??'').trim();return key==='0'?'all-mandatory-pollutants':key==='1'?'main-pollutants':key==='2'?'some-main-pollutants':key==='3'?'other-pollutants':key}
function parseEeaStations(data,lat,lon){
 const features=Array.isArray(data?.features)?data.features:[];
 return features.map(feature=>{const attributes=feature?.attributes||{},x=number(feature?.geometry?.x),y=number(feature?.geometry?.y);if(x===undefined||y===undefined)return null;const distanceKm=distance(lat,lon,y,x)/1000;if(!Number.isFinite(distanceKm)||distanceKm>90)return null;return{name:String(attributes.AQStationName||attributes.AirQualityStation||attributes.AirQualityStationEoICode||'EEA-Messstation'),stationCode:String(attributes.AirQualityStation||''),eoiCode:String(attributes.AirQualityStationEoICode||''),country:String(attributes.Country||''),countryCode:String(attributes.CountryCode||''),stationClass:eeaStationClass(attributes.stationClass),latitude:y,longitude:x,distanceKm}}).filter(Boolean).sort((a,b)=>a.distanceKm-b.distanceKm);
}
async function nearestEeaAirQualityStation(lat,lon){
 const errors=[],successful=[];
 for(const endpoint of EEA_AIR_QUALITY_STATION_ENDPOINTS)for(const strategy of['distance','envelope']){
  const url=eeaStationQuery(endpoint,lat,lon,strategy),host=new URL(endpoint).hostname;
  try{
   const response=await fetchWithDeadline(url.toString(),{headers:{Accept:'application/json,application/geo+json;q=0.9,*/*;q=0.2','User-Agent':`MID/${WORKER_VERSION} EEA station lookup`,'Referer':'https://airindex.eea.europa.eu/'},cf:{cacheTtl:86400,cacheEverything:true}},12000);
   if(!response.ok)throw new Error(`HTTP ${response.status}`);
   const data=await response.json();if(data?.error)throw new Error(data.error?.message||'ArcGIS-Dienst meldet einen Fehler.');
   const stations=parseEeaStations(data,lat,lon);successful.push(`${host}/${strategy}`);
   if(stations.length){const station=stations[0];return{available:true,...station,distanceKm:Math.round(station.distanceKm*10)/10,provider:'European Environment Agency (EEA)',sourceHost:host,diagnostics:{successful,errors:errors.slice(-4)}}}
  }catch(error){errors.push(`${host}/${strategy}: ${'Wetterquelle vorübergehend nicht verfügbar.'}`)}
 }
 if(successful.length)return{available:false,provider:'European Environment Agency (EEA)',reason:'Im Umkreis von 75 km wurde keine aktuelle EEA-Messstation gefunden.',diagnostics:{successful,errors:errors.slice(-4)}};
 throw new Error(`EEA-Messstationsdienst nicht erreichbar: ${errors.slice(-6).join(' | ')}`);
}

function flattenCoordinatePairs(value,out=[]){if(!Array.isArray(value))return out;if(value.length>=2&&Number.isFinite(Number(value[0]))&&Number.isFinite(Number(value[1]))){out.push([Number(value[0]),Number(value[1])]);return out}for(const child of value)flattenCoordinatePairs(child,out);return out}
function geometryCentre(geometry){const pairs=flattenCoordinatePairs(geometry?.coordinates);if(!pairs.length)return null;const valid=pairs.filter(([lon,lat])=>lon>=-180&&lon<=180&&lat>=-90&&lat<=90);if(!valid.length)return null;return{lon:valid.reduce((sum,p)=>sum+p[0],0)/valid.length,lat:valid.reduce((sum,p)=>sum+p[1],0)/valid.length}}
function lightningTimestamp(feature){const props=feature?.properties&&typeof feature.properties==='object'?feature.properties:{},preferred=Object.entries(props).filter(([key])=>/(time|date|valid|reference|start|end|timestamp)/i.test(key));for(const[,value]of preferred){const parsed=safeDate(value);if(parsed)return parsed}for(const value of[feature?.id,...Object.values(props)]){if(typeof value!=='string')continue;const match=value.match(/20\d{2}-?\d{2}-?\d{2}[T_ -]?\d{2}:?\d{2}(?::?\d{2})?/);if(match){const parsed=safeDate(match[0].replace('_','T'));if(parsed)return parsed}}return undefined}
// Identifiers such as FLASH_ID match the count words but are never a count.
function lightningNumber(properties,pattern){for(const[key,value]of Object.entries(properties||{}))if(!/(^|_)id$/i.test(key)&&pattern.test(key)&&number(value)!==undefined)return number(value);return undefined}
// The DWD layer keeps days of flash groups: query newest first and show only the window the map animates.
const LIGHTNING_MAX_AGE_MINUTES=120;
async function dwdLightningPoints(lat,lon){
 const latSpan=2.1,lonSpan=2.1/Math.max(.28,Math.cos(lat*Math.PI/180)),bbox=[lon-lonSpan,lat-latSpan,lon+lonSpan,lat+latSpan].map(value=>value.toFixed(5)).join(','),errors=[],successful=[];
 const layers=['dwd:Accumulated_Flash_Geometry','dwd:Accumulated_Flash_Area'];
 for(const base of[DWD_WFS_PRIMARY,DWD_WFS_BACKUP])for(const version of['2.0.0','1.0.0'])for(const layer of layers){try{const url=new URL(base);url.searchParams.set('service','WFS');url.searchParams.set('version',version);url.searchParams.set('request','GetFeature');url.searchParams.set(version==='2.0.0'?'typeNames':'typeName',layer);url.searchParams.set('outputFormat','application/json');url.searchParams.set('srsName','EPSG:4326');url.searchParams.set(version==='2.0.0'?'count':'maxFeatures','750');url.searchParams.set('bbox',`${bbox},EPSG:4326`);if(layer==='dwd:Accumulated_Flash_Geometry')url.searchParams.set('sortBy','GROUP_END_TIME D');const response=await fetch(url.toString(),{headers:{Accept:'application/geo+json,application/json'},cf:{cacheTtl:120,cacheEverything:true}});if(!response.ok)throw new Error(`HTTP ${response.status}`);const data=await response.json(),features=Array.isArray(data?.features)?data.features:[],points=[];successful.push(`${new URL(base).hostname}/${version}/${layer}`);
   for(const feature of features){const centre=geometryCentre(feature.geometry);if(!centre)continue;const properties=feature.properties||{},observedAt=lightningTimestamp(feature),age=(Date.now()-Date.parse(observedAt||''))/60000;if(!(age>=-10&&age<=LIGHTNING_MAX_AGE_MINUTES))continue;const count=lightningNumber(properties,/(count|anzahl|flash|stroke|density|number)/i),intensity=lightningNumber(properties,/(intensity|current|amplitude|strength)/i);points.push({id:String(feature.id||`${centre.lat.toFixed(5)}:${centre.lon.toFixed(5)}:${points.length}`),lat:centre.lat,lon:centre.lon,observedAt,count,intensity})}
   if(points.length)return{available:true,empty:false,points:points.slice(0,750),provider:'DWD NowCastMIX',sourceLayer:layer,observedAt:points.map(point=>point.observedAt).filter(Boolean).sort().at(-1),coverage:'Deutschland · DWD-WFS-Blitzgeometrien',diagnostics:{successful}};
   return{available:true,empty:true,points:[],provider:'DWD NowCastMIX',sourceLayer:layer,coverage:'Deutschland · DWD-WFS erreichbar; keine Blitze der letzten 2 Stunden im Abfragegebiet',diagnostics:{successful}};
  }catch(error){errors.push(`${new URL(base).hostname}/WFS ${version}/${layer}: ${'Wetterquelle vorübergehend nicht verfügbar.'}`)}}
 throw new Error(`DWD-NowCastMIX-Objekte nicht verfügbar: ${errors.slice(-4).join(' | ')}`);
}

const XWEATHER_LIGHTNING='https://data.api.xweather.com/lightning/closest';
function mtgLightningApplies(lat,lon){return lat>=-60&&lat<=72&&lon>=-75&&lon<=80}
async function xweatherLightningPoints(lat,lon,clientId,clientSecret,enterprise=false){
 const url=new URL(XWEATHER_LIGHTNING);url.searchParams.set('p',`${lat.toFixed(5)},${lon.toFixed(5)}`);url.searchParams.set('radius','100km');url.searchParams.set('limit',enterprise?'2500':'1000');url.searchParams.set('filter','all');if(enterprise)url.searchParams.set('from','-1hour');url.searchParams.set('format','json');url.searchParams.set('client_id',clientId);url.searchParams.set('client_secret',clientSecret);
 const response=await fetch(url.toString(),{headers:{Accept:'application/json'},cf:{cacheTtl:45,cacheEverything:true}});if(!response.ok)throw new Error(`Xweather Lightning HTTP ${response.status}`);const raw=await response.json();if(raw?.success===false)throw new Error(raw?.error?.description||'Xweather Lightning nicht autorisiert');const rows=Array.isArray(raw?.response)?raw.response:[],points=[];
 for(const row of rows){const plat=number(row?.loc?.lat),plon=number(row?.loc?.long),observedAt=safeDate(row?.ob?.dateTimeISOMS||row?.ob?.dateTimeISO||row?.ob?.timestampMS||Number(row?.ob?.timestamp)*1000);if(plat===undefined||plon===undefined||!observedAt)continue;points.push({id:String(row?.id||`${plat.toFixed(5)}:${plon.toFixed(5)}:${observedAt}`),lat:plat,lon:plon,observedAt,intensity:number(row?.ob?.pulse?.peakamp),pulseType:String(row?.ob?.pulse?.type||''),count:number(row?.ob?.pulse?.numSensors),accuracyKm:1})}
 return{points,provider:'Vaisala Xweather / GLD360',observedAt:points.map(point=>point.observedAt).sort().at(-1),coverage:'Weltweit · lizenzierte Bodenblitzdaten bis 100 km Umkreis',nativeResolutionKm:1,historyMinutes:enterprise?60:5,commercial:true,enterprise};
}
async function mtgLightningAdapterPoints(lat,lon,env){const endpoint=adapterEndpoint(env,'MID_EUMETSAT_LI_POINT_ENDPOINT');if(!endpoint)return null;endpoint.searchParams.set('lat',String(lat));endpoint.searchParams.set('lon',String(lon));endpoint.searchParams.set('radius_km','180');endpoint.searchParams.set('history_minutes','60');endpoint.searchParams.set('product','total-lightning-l2');endpoint.searchParams.set('fci_grid','2km');const token=String(env?.MID_EUMETSAT_LI_POINT_TOKEN||'').trim(),headers={Accept:'application/geo+json,application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`};if(token)headers.Authorization=`Bearer ${token}`;const response=await fetchWithDeadline(endpoint.toString(),{headers},10000);if(!response.ok)throw new Error(`EUMETSAT MTG-LI Adapter HTTP ${response.status}`);const raw=await response.json(),rows=Array.isArray(raw?.features)?raw.features:Array.isArray(raw?.points)?raw.points:Array.isArray(raw?.data)?raw.data:[],points=rows.map((row,index)=>{const properties=row?.properties??row,coordinates=row?.geometry?.coordinates??[],plat=number(properties?.lat??properties?.latitude??coordinates?.[1]),plon=number(properties?.lon??properties?.longitude??coordinates?.[0]),observedAt=safeDate(properties?.observedAt??properties?.observed_at??properties?.time??properties?.timestamp);if(plat===undefined||plon===undefined||!observedAt)return null;return{id:String(properties?.id??row?.id??`mtg-li-${index}-${observedAt}`),lat:plat,lon:plon,observedAt,count:number(properties?.count??properties?.flash_count??properties?.events),intensity:number(properties?.intensity??properties?.radiance??properties?.energy),lightningType:String(properties?.type??properties?.lightning_type??'total-lightning')}}).filter(Boolean);return{points,provider:'EUMETSAT MTG Lightning Imager L2',observedAt:points.map(point=>point.observedAt).sort().at(-1),coverage:'MTG-I1 · Total Lightning (IC/CC/CG) · serverseitig räumlich/zeitlich reduziert',nativeResolutionKm:2,historyMinutes:60,commercial:false,normalized:true}}
async function bestLightningPoints(lat,lon,env){
 if(env?.XWEATHER_CLIENT_ID&&env?.XWEATHER_CLIENT_SECRET){try{return await xweatherLightningPoints(lat,lon,env.XWEATHER_CLIENT_ID,env.XWEATHER_CLIENT_SECRET,env?.XWEATHER_LIGHTNING_ENTERPRISE==='true')}catch(error){if(!inGermanyBounds(lat,lon)&&!mtgLightningApplies(lat,lon))throw error}}
 if(inGermanyBounds(lat,lon)){try{return{...await dwdLightningPoints(lat,lon),nativeResolutionKm:1,historyMinutes:60,commercial:false}}catch(error){if(!mtgLightningApplies(lat,lon))throw error}}
 if(mtgLightningApplies(lat,lon)&&adapterEndpoint(env,'MID_EUMETSAT_LI_POINT_ENDPOINT')){try{const adapted=await mtgLightningAdapterPoints(lat,lon,env);if(adapted?.points?.length)return adapted}catch{}}
 if(mtgLightningApplies(lat,lon))return{points:[],provider:'EUMETSAT MTG-LI AFA',coverage:'Europa, Afrika und angrenzende Ozeane · satellitengestütztes 2-km-Raster',fallback:'mtg-li',nativeResolutionKm:2,historyMinutes:60,commercial:false};
 return{points:[],provider:'Keine freie Echtzeit-Blitzquelle',coverage:'Außerhalb der freien DWD- und MTG-LI-Abdeckung',fallback:'none',reason:'Weltweite Punktdaten benötigen lizenzierte Xweather-/GLD360-, nowcast/LINET- oder Earth-Networks-Zugangsdaten.',commercial:false};
}


const EUMETSAT_WMS='https://view.eumetsat.int/geoserver/wms';
const SATELLITE_DAY_CANDIDATES=[
 {provider:'eumetsat',layer:'mtg_fd:rgb_geocolour',label:'MTG FCI GeoColour',resolutionKm:1,priority:100,maxAgeMinutes:75},
 {provider:'dwd',layer:'dwd:Satellite_meteosat_1km_euat_rgb_day_hrv_and_night_ir108_3h',label:'DWD Meteosat Europa RGB/IR · 3 h',resolutionKm:1,priority:105,maxAgeMinutes:210},
 {provider:'dwd',layer:'dwd:Satellite_meteosat_1km_euat_rgb_clouds_day_and_night',label:'DWD Meteosat Europa Wolken Tag/Nacht',resolutionKm:1,priority:95,maxAgeMinutes:210},
 {provider:'eumetsat',layer:'mtg_fd:vis06_hrfi',label:'MTG FCI VIS 0,6 HRFI',resolutionKm:.5,priority:60,maxAgeMinutes:75},
 {provider:'eumetsat',layer:'msg_fes:rgb_eview',label:'MSG European HRV RGB',resolutionKm:1,priority:50},
 {provider:'dwd',layer:'dwd:SAT_EU_RGB',label:'DWD Meteosat Europa RGB',resolutionKm:1,priority:40,maxAgeMinutes:210}
];
// Für das MID-Produkt "Wolken + Niederschlagsart" wird bewusst zuerst die
// DWD-nahe Meteosat-Darstellung gewählt. GeoColour bleibt ein aktueller Fallback,
// verändert aber nicht mehr unnötig die Anmutung gegenüber der DWD-Referenzkarte.
const DWD_REFERENCE_SATELLITE_CANDIDATES=[
 {provider:'dwd',layer:'dwd:Satellite_meteosat_1km_euat_rgb_clouds_day_and_night',label:'DWD Meteosat Europa Wolken Tag/Nacht',resolutionKm:1,priority:150},
 {provider:'dwd',layer:'dwd:Satellite_meteosat_1km_euat_rgb_day_hrv_and_night_ir108_3h',label:'DWD Meteosat Europa RGB/IR · 3 h',resolutionKm:1,priority:135},
 {provider:'dwd',layer:'dwd:SAT_EU_RGB',label:'DWD Meteosat Europa RGB',resolutionKm:1,priority:120},
 {provider:'eumetsat',layer:'mtg_fd:rgb_geocolour',label:'MTG FCI GeoColour',resolutionKm:1,priority:100,maxAgeMinutes:75},
 {provider:'eumetsat',layer:'msg_fes:rgb_eview',label:'MSG European HRV RGB',resolutionKm:1,priority:70}
];
const SATELLITE_IR_CANDIDATES=[
 {provider:'eumetsat',layer:'mtg_fd:ir105_hrfi',label:'MTG FCI IR 10,5 HRFI',resolutionKm:1},
 {provider:'eumetsat',layer:'msg_fes:ir108',label:'MSG SEVIRI IR 10,8',resolutionKm:3},
 {provider:'dwd',layer:'dwd:Satellite_meteosat_1km_euat_rgb_day_hrv_and_night_ir108_3h',label:'DWD Meteosat Europa RGB/IR · 3 h',resolutionKm:1,priority:105,maxAgeMinutes:210},
 {provider:'dwd',layer:'dwd:Satellite_meteosat_1km_euat_rgb_clouds_day_and_night',label:'DWD Meteosat Europa Tag/Nacht',resolutionKm:1,maxAgeMinutes:210},
 {provider:'dwd',layer:'dwd:SAT_EU_RGB',label:'DWD Meteosat Europa RGB',resolutionKm:1}
];
const SATELLITE_MAX_AGE_MINUTES=75;
const DWD_SATELLITE_MAX_AGE_MINUTES=210;
// H40B ist das operative MTG-FCI-Niederschlagsprodukt. Es wird automatisch
// bevorzugt, sobald EUMETView einen entsprechenden WMS-Layer veröffentlicht.
// Bis dahin ist das öffentlich verfügbare MSG/H SAF H60B der belastbare WMS-Fallback.
const SATELLITE_PRECIP_CANDIDATES=[
 {provider:'eumetsat',layer:'mtg_fd:h40b',label:'H SAF MTG H40B Niederschlagsrate',resolutionKm:2},
 {provider:'eumetsat',layer:'mtg_fd:precipitation_rate',label:'MTG FCI Niederschlagsrate',resolutionKm:2},
 {provider:'eumetsat',layer:'msg_fes:h60b',label:'H SAF Satelliten-Niederschlagsrate',resolutionKm:3}
];
async function wmsCapabilitiesText(base,label,version='1.3.0'){const url=new URL(dwdCapabilitiesUrl(base));url.searchParams.set('version',version);const cacheTtl=base===EUMETSAT_WMS?60:180,response=await fetchWithDeadline(url.toString(),{headers:{Accept:'application/xml,text/xml,*/*','Cache-Control':'no-cache'},cf:{cacheTtl,cacheEverything:true}},6000);if(!response.ok)throw new Error(`${label} Capabilities HTTP ${response.status}`);return response.text()}
async function firstWmsCapabilities(bases,label){const errors=[];for(const base of bases){try{return await wmsCapabilitiesText(base,label)}catch(error){errors.push('Wetterquelle vorübergehend nicht verfügbar.')}}throw new Error(errors.join(' | ')||`${label} Capabilities nicht verfügbar`)}
// GeoServer stellt je Layer ein kleines Capabilities-Dokument bereit (rund 10 KB, unter 1 s). Die Gesamtdokumente
// (DWD rund 1 MB / 13 s, EUMETSAT 280 KB / 7 s) liefen in das 6-s-Limit und hielten damit auch die Radarzeiten auf.
async function wmsLayerCapabilitiesText(base,layer,label){
 const[workspace,name]=layer.split(':'),xml=await wmsCapabilitiesText(`${base.replace(/\/geoserver\/.*$/,'/geoserver')}/${workspace}/${name}/wms`,label);
 // Der virtuelle Dienst nennt den Layer ohne Arbeitsbereich.
 return xml.replace(`<Name>${name}</Name>`,`<Name>${layer}</Name>`);
}
async function satelliteCapabilities(){
 const layers=new Map([...SATELLITE_DAY_CANDIDATES,...SATELLITE_IR_CANDIDATES,...DWD_REFERENCE_SATELLITE_CANDIDATES,{provider:'eumetsat',layer:'mtg_fd:li_afa'}].map(row=>[row.layer,row.provider])),capabilities={};
 await Promise.all([...layers].map(([layer,provider])=>wmsLayerCapabilitiesText(provider==='dwd'?DWD_RADAR_WMS_WORKSPACE:EUMETSAT_WMS,layer,provider==='dwd'?'DWD Satellit':'EUMETSAT Satellit').then(xml=>{capabilities[provider]=(capabilities[provider]||'')+xml}).catch(()=>{})));
 return capabilities;
}
function recentObservedTimes(times,now=Date.now(),historyMinutes=135,maxFrames=28,futureMinutes=10){const unique=[...new Set((times||[]).filter(Number.isFinite).filter(time=>time>=now-historyMinutes*60000&&time<=now+futureMinutes*60000))].sort((a,b)=>a-b);if(unique.length<=maxFrames)return unique;const step=Math.max(1,Math.ceil(unique.length/maxFrames)),selected=unique.filter((_,index)=>index%step===0);if(selected.at(-1)!==unique.at(-1))selected.push(unique.at(-1));return selected.slice(-maxFrames)}
function hasWmsLayer(xml,layer){return tagValues(xml,'Name').some(value=>wmsLayerNameMatches(value,layer))}
function satelliteProduct(capabilities,candidates,now=Date.now()){
 const timed=[],untimedDwd=[];
 for(const candidate of candidates){
  const xml=capabilities[candidate.provider];if(!xml||!hasWmsLayer(xml,candidate.layer))continue;
  const all=dwdTimesFromCapabilities(xml,candidate.layer),latest=all.at(-1),maxAgeMinutes=Math.max(30,Number(candidate.maxAgeMinutes)||(candidate.provider==='dwd'?DWD_SATELLITE_MAX_AGE_MINUTES:SATELLITE_MAX_AGE_MINUTES));
  if(Number.isFinite(latest)&&latest>=now-maxAgeMinutes*60000&&latest<=now+15*60000){
   const times=recentObservedTimes(all,now,Math.max(135,maxAgeMinutes+15),30,2);if(times.length)timed.push({...candidate,times:times.map(time=>new Date(time).toISOString()),latest,fresh:true,timeVerified:true});
   continue;
  }
  // Einige offene DWD-Satellitenlayer liefern im GeoServer zeitweise keine auswertbare
  // TIME-Dimension, obwohl der dokumentierte 3-h-Layer selbst verfügbar ist. In diesem
  // Fall darf MID den Layer nicht komplett verwerfen. Er wird als bewusst untimestamped
  // Latest-Snapshot mit eigener Revision freigegeben. EUMETSAT bleibt dagegen TIME-pflichtig.
  if(candidate.provider==='dwd')untimedDwd.push({...candidate,times:[],fresh:true,timeVerified:false,latestOnly:true,snapshotRevision:new Date(Math.floor(now/300000)*300000).toISOString()});
 }
 const hasRecentHistory=product=>product.latest>=now-30*60000&&product.times.some(time=>Date.parse(time)<=now-80*60000);
 timed.sort((a,b)=>Number(hasRecentHistory(b))-Number(hasRecentHistory(a))||(b.latest-a.latest)||(b.priority??0)-(a.priority??0)||Number(b.provider==='eumetsat')-Number(a.provider==='eumetsat')||(a.resolutionKm??99)-(b.resolutionKm??99));
 const chosen=timed[0];if(chosen){const{latest,...product}=chosen;return{...product,latestTime:new Date(latest).toISOString(),latestOnly:false,fallback:product.provider!=='eumetsat'||(!product.layer.startsWith('mtg_fd:')&&product.layer!=='msg_fes:h60b')}}
 untimedDwd.sort((a,b)=>(b.priority??0)-(a.priority??0)||(a.resolutionKm??99)-(b.resolutionKm??99));
 const fallback=untimedDwd[0];return fallback?{...fallback,fallback:true}:undefined;
}
async function latestDwdSatelliteProductTime(){
 const indexes=await dwdPrecipitationTypeSourceIndexes(),now=Date.now(),entries=dwdSourceIndexEntries(indexes.satellite,'satellite').filter(row=>row.dataTime<=now+5*60000&&row.dataTime>=now-6*3600000),latest=entries.at(-1);return latest&&Number.isFinite(latest.dataTime)?latest.dataTime:NaN
}
function enrichUntimedDwdSatellite(product,sourceTime){if(!product||product.provider!=='dwd'||!product.latestOnly||!Number.isFinite(sourceTime))return product;const frameTime=sourceTime;return{...product,latestTime:new Date(frameTime).toISOString(),sourceSatelliteTime:new Date(sourceTime).toISOString(),timeVerified:true,snapshotRevision:new Date(frameTime).toISOString()}}
async function compositeTimes(lat,lon){
 const now=Date.now(),serverTime=new Date(now).toISOString(),result={satelliteDay:[],satelliteIr:[],satellitePrecip:[],mtgLightning:[],dwdLightning:[],dwdRadar:[],dwdRadarNowcast:[],dwdRadarLayer:'',dwdRadarLatestOnly:false,dwdReferenceSatelliteProduct:undefined,mtgLightningLatestOnly:false,checkedAt:serverTime,serverTime,errors:[]},capabilities={};
 const tasks=[];
 if(mtgLightningApplies(lat,lon))tasks.push(satelliteCapabilities().then(found=>{Object.assign(capabilities,found);if(!found.eumetsat)result.errors.push('EUMETSAT: Wetterquelle vorübergehend nicht verfügbar.')}));
 let dwdRvXml='';
 if(inGermanyBounds(lat,lon))tasks.push(Promise.any([DWD_RADAR_WMS_WORKSPACE,DWD_RADAR_WMS_BACKUP_WORKSPACE].map(async base=>{
  const endpoint=base.replace(/\/wms$/,`/${DWD_RADAR_LAYERS[0].split(':')[1]}/wms`);
  const xml=await wmsCapabilitiesText(endpoint,'DWD Radar RV','1.1.1');
  if(!dwdTimesFromCapabilities(xml,DWD_RADAR_LAYERS[0]).some(time=>time>=now-45*60000&&time<=now+90000))
   throw new Error('Keine aktuelle DWD-RV-Zeitdimension.');
  return xml;
 })).then(xml=>{dwdRvXml=xml}).catch(()=>{result.errors.push('DWD: Radar-Zeitdaten derzeit nicht verfügbar.')}));
 if(tasks.length)await Promise.all(tasks);
 if(mtgLightningApplies(lat,lon)){
  result.satelliteDayProduct=satelliteProduct(capabilities,SATELLITE_DAY_CANDIDATES,now);
  result.satelliteRgbProduct=satelliteProduct(capabilities,SATELLITE_DAY_CANDIDATES.filter(candidate=>candidate.layer==='mtg_fd:rgb_geocolour'),now);
  result.satelliteIrProduct=satelliteProduct(capabilities,SATELLITE_IR_CANDIDATES,now);
  result.dwdReferenceSatelliteProduct=satelliteProduct(capabilities,DWD_REFERENCE_SATELLITE_CANDIDATES,now)||result.satelliteDayProduct;
  if([result.satelliteDayProduct,result.satelliteIrProduct,result.dwdReferenceSatelliteProduct].some(product=>product?.provider==='dwd'&&product?.latestOnly))try{const sourceTime=await latestDwdSatelliteProductTime();result.satelliteDayProduct=enrichUntimedDwdSatellite(result.satelliteDayProduct,sourceTime);result.satelliteIrProduct=enrichUntimedDwdSatellite(result.satelliteIrProduct,sourceTime);result.dwdReferenceSatelliteProduct=enrichUntimedDwdSatellite(result.dwdReferenceSatelliteProduct,sourceTime)}catch(error){result.errors.push(`DWD Satellitenzeit: ${'Wetterquelle vorübergehend nicht verfügbar.'}`)}
  const liTimes=recentObservedTimes(dwdTimesFromCapabilities(capabilities.eumetsat||'','mtg_fd:li_afa'),now,135,28,10);result.satelliteDay=result.satelliteDayProduct?.times||[];result.satelliteIr=result.satelliteIrProduct?.times||[];result.mtgLightning=liTimes.map(time=>new Date(time).toISOString());result.mtgLightningLatestOnly=!liTimes.length;
 }
 if(inGermanyBounds(lat,lon)){
  const dwdXml=dwdRvXml||'',alias='dwd:Niederschlagsradar',timingLayer=hasWmsLayer(dwdXml,'dwd:Radar_rv_product_1x1km_ger')?'dwd:Radar_rv_product_1x1km_ger':hasWmsLayer(dwdXml,alias)?alias:'',all=timingLayer?dwdTimesFromCapabilities(dwdXml,timingLayer):[],observed=recentObservedTimes(all.filter(time=>time<=now+90000),now,75,20,2);
  // Der DWD empfiehlt den stabilen Alias Niederschlagsradar ausdrücklich für Anwendungen.
  // Er rendert immer das aktuell nutzerfreundlichste Radarprodukt (derzeit RV). Die
  // explizite RV-Zeitdimension dient nur zur Zeitangabe; beim Alias wird bewusst kein
  // TIME-Parameter erzwungen, damit der aktuelle Default-Frame sicher sichtbar bleibt.
  result.dwdRadarLayer=alias;result.dwdRadar=observed.map(time=>new Date(time).toISOString());result.dwdRadarLatestOnly=result.dwdRadarLayer===alias||!observed.length;
  // Only the explicit RV layer qualifies forecast terms for the radar map.
  if(timingLayer===DWD_RADAR_LAYERS[0]){
   result.dwdRadarNowcast=all.filter(time=>time>now+90000&&time<=now+120*60000).map(time=>new Date(time).toISOString());
  }
 }
 return result;
}
function diagnosticMapUrl(base,layer,version,bbox){const url=new URL(base),params={service:'WMS',request:'GetMap',version,layers:layer,styles:'',format:'image/png',transparent:'true',bbox,width:'64',height:'64',[version==='1.3.0'?'crs':'srs']:'EPSG:3857'};for(const[key,value]of Object.entries(params))url.searchParams.set(key,value);return url.toString()}
async function compositeProbe(name,url){const started=Date.now();try{const response=await fetchWithDeadline(url,{headers:{Accept:'image/png,image/*,*/*','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cache:'no-store'},7000),type=String(response.headers.get('content-type')||'').toLowerCase();return{name,ok:response.ok&&type.startsWith('image/'),status:response.status,contentType:type,durationMs:Date.now()-started,error:response.ok&&type.startsWith('image/')?'':(await response.text()).slice(0,180).replace(/\s+/g,' ')}}catch(error){return{name,ok:false,status:0,contentType:'',durationMs:Date.now()-started,error:'Wetterquelle vorübergehend nicht verfügbar.'}}}
async function compositeDiagnostics(){const checks=await Promise.all([
 compositeProbe('DWD Niederschlagsradar',diagnosticMapUrl(DWD_RADAR_WMS_PRIMARY,'dwd:Niederschlagsradar','1.1.1','500000,5700000,1700000,7400000')),
 compositeProbe('EUMETSAT GeoColour',diagnosticMapUrl(EUMETSAT_WMS,'mtg_fd:rgb_geocolour','1.3.0','-2000000,3500000,3000000,8500000')),
 compositeProbe('EUMETSAT LI AFA',diagnosticMapUrl(EUMETSAT_WMS,'mtg_fd:li_afa','1.3.0','-2000000,3500000,3000000,8500000'))
 ]);return{ok:checks.every(item=>item.ok),checks,checkedAt:new Date().toISOString(),version:WORKER_VERSION}}

async function sourceAdapterJson(env,endpointKey,tokenKey,lat,lon,params={},timeoutMs=12000){const endpoint=adapterEndpoint(env,endpointKey);if(!endpoint)return null;endpoint.searchParams.set('lat',String(lat));endpoint.searchParams.set('lon',String(lon));for(const[key,value]of Object.entries(params))if(value!==undefined&&value!==null&&value!=='')endpoint.searchParams.set(key,String(value));const token=String(env?.[tokenKey]||'').trim(),headers={Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`};if(token)headers.Authorization=`Bearer ${token}`;const response=await fetchWithDeadline(endpoint.toString(),{headers},timeoutMs);if(!response.ok)throw new Error(`${endpointKey} HTTP ${response.status}`);return response.json()}
function airQualityValue(raw,...keys){for(const key of keys){const input=raw?.[key];if(typeof input!=='number'&&(typeof input!=='string'||!/^\s*[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?\s*$/.test(input)))continue;const value=Number(input);if(Number.isFinite(value)&&value>=0)return value}return undefined}
// The MID adapter must return an explicit absolute time; raw offsetless MEZ is not independently qualified.
function strictUbaObservedAt(raw){
 if(typeof raw!=='string')return undefined;
 const m=/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(?::(\d{2})(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/.exec(raw);
 if(!m)return undefined;
 const zone=m[5];
 if(zone!=='Z'){const h=Number(zone.slice(1,3)),min=Number(zone.slice(4));if(h>14||min>59||(h===14&&min!==0))return undefined;}
 const local=m[1]+'T'+m[2]+':'+(m[3]??'00')+(m[4]??'');
 const wall=Date.parse(local+'Z');
 if(!Number.isFinite(wall)||new Date(wall).toISOString().slice(0,19)!==local.slice(0,19))return undefined;
 const epoch=Date.parse(local+zone);
 return Number.isFinite(epoch)?new Date(epoch).toISOString():undefined;
}
async function ubaAirQualityCurrent(lat,lon,env){if(!inGermanyBounds(lat,lon))return{available:false,notApplicable:true,provider:'Umweltbundesamt (UBA) Luftdaten API v4'};const raw=await sourceAdapterJson(env,'MID_UBA_AIR_QUALITY_POINT_ENDPOINT','MID_UBA_AIR_QUALITY_POINT_TOKEN',lat,lon,{source:'uba-api-v4',api_version:'4',radius_km:75,time_basis:'MEZ'},9000);if(!raw)return{available:false,configured:false,provider:'Umweltbundesamt (UBA) Luftdaten API v4'};const data=raw?.current??raw?.data?.current??raw?.data??raw,observedAt=strictUbaObservedAt(raw?.observedAt??raw?.observed_at??data?.time??raw?.time),observedEpoch=observedAt?Date.parse(observedAt):Number.NaN,ageMinutes=(Date.now()-observedEpoch)/60000;if(!Number.isFinite(observedEpoch)||ageMinutes < -20||ageMinutes>180)return{available:false,configured:true,stale:true,provider:'Umweltbundesamt (UBA) Luftdaten API v4',observedAt,attribution:'Umweltbundesamt mit Daten der Messnetze der Länder und des Bundes'};const pollutants={pm10:airQualityValue(data,'pm10','PM10','pm_10'),pm2_5:airQualityValue(data,'pm2_5','pm25','PM2_5','PM2.5'),nitrogen_dioxide:airQualityValue(data,'nitrogen_dioxide','no2','NO2'),sulphur_dioxide:airQualityValue(data,'sulphur_dioxide','so2','SO2'),ozone:airQualityValue(data,'ozone','o3','O3')},available=Object.values(pollutants).some(value=>value!==undefined),stationRaw=raw?.station??raw?.data?.station??{};return{available,configured:true,provider:'Umweltbundesamt (UBA) Luftdaten API v4',attribution:'Umweltbundesamt mit Daten der Messnetze der Länder und des Bundes',observation:true,preliminary:true,timeBasis:'MEZ',observedAt,station:{id:String(stationRaw?.id??stationRaw?.code??''),name:String(stationRaw?.name??''),latitude:number(stationRaw?.lat??stationRaw?.latitude),longitude:number(stationRaw?.lon??stationRaw?.longitude),distanceKm:number(stationRaw?.distanceKm??stationRaw?.distance_km)},current:Object.fromEntries(Object.entries(pollutants).filter(([,value])=>value!==undefined))}}
const PEGELONLINE_ROOTS=['https://m.pegelonline.wsv.de/webservices/rest-api/v2/','https://www.pegelonline.wsv.de/webservices/rest-api/v2/'];
async function pegelOnlineJson(path,params={},cacheTtl=120){let lastStatus=502,lastError='';for(const root of PEGELONLINE_ROOTS){try{const url=new URL(path,root);for(const[key,value]of Object.entries(params))if(value!==undefined&&value!==null&&value!=='')url.searchParams.set(key,String(value));const response=await fetchWithDeadline(url.toString(),{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl,cacheEverything:true}},9000);lastStatus=response.status;if(!response.ok)continue;return response.json()}catch(error){lastError='Wetterquelle vorübergehend nicht verfügbar.'}}throw new Error(`PEGELONLINE REST v2 HTTP ${lastStatus}${lastError?` · ${lastError}`:''}`)}
function pegelForecastType(value){const raw=String(value||'').toLowerCase();if(raw==='forecast'||raw==='forcast')return'forecast';if(raw==='estimate')return'estimate';return undefined}
function pegelForecastRow(row){const validAt=safeDate(row?.timestamp??row?.time),valueCm=number(row?.value);if(!validAt||valueCm===undefined)return null;return{valueCm,validAt,initializedAt:safeDate(row?.initialized),forecastType:pegelForecastType(row?.type),percentile10:number(row?.percentile10),percentile90:number(row?.percentile90)}}
async function pegelOnlineStation(lat,lon){const rows=await pegelOnlineJson('stations.json',{latitude:lat,longitude:lon,radius:50,includeTimeseries:true,includeCurrentMeasurement:true,includeForecastTimeseries:true},120),stations=(Array.isArray(rows)?rows:[]).map(station=>{const slat=number(station?.latitude),slon=number(station?.longitude);return slat===undefined||slon===undefined?null:{...station,_distance:distance(lat,lon,slat,slon)}}).filter(Boolean).sort((a,b)=>a._distance-b._distance);const station=stations[0];if(!station)return{available:false,provider:'WSV PEGELONLINE REST API v2'};const uuid=String(station.uuid||'');if(!uuid)throw new Error('PEGELONLINE-Station ohne UUID');const series=Array.isArray(station.timeseries)?station.timeseries:[],water=series.find(item=>String(item?.shortname||item?.shortName||'').toUpperCase()==='W'),forecastSeries=series.find(item=>String(item?.shortname||item?.shortName||'').toUpperCase()==='WV'),current=water?.currentMeasurement??station?.currentMeasurement??null;let forecastRows=[];if(forecastSeries){try{const rawForecast=await pegelOnlineJson(`stations/${encodeURIComponent(uuid)}/WV/measurements.json`,{},300),now=Date.now()-5*60000;forecastRows=(Array.isArray(rawForecast)?rawForecast:[]).map(pegelForecastRow).filter(Boolean).filter(item=>Date.parse(item.validAt)>=now).sort((a,b)=>Date.parse(a.validAt)-Date.parse(b.validAt)||Number(a.forecastType==='estimate')-Number(b.forecastType==='estimate')).slice(0,16)}catch{forecastRows=[]}}const forecast=forecastRows[0];return{available:Boolean(current),provider:'WSV PEGELONLINE REST API v2',measurementKind:'official-raw-observation',unverifiedRaw:true,station:{uuid,name:String(station?.longname??station?.shortname??uuid),water:String(station?.water?.longname??station?.water?.shortname??''),latitude:number(station?.latitude),longitude:number(station?.longitude),distanceKm:Number((station._distance/1000).toFixed(1))},current:current?{valueCm:number(current?.value),measuredAt:safeDate(current?.timestamp??current?.time),stateMnwMhw:String(current?.stateMnwMhw||'')||undefined}:undefined,forecast:forecast?{...forecast,timeseries:'WV',official:true,available:true,series:forecastRows}:forecastSeries?{timeseries:'WV',official:true,available:true}:undefined}}

const BAFU_GRAPHQL_ENDPOINT='https://data.bafu.admin.ch/api';
const BAFU_STATION_CACHE={value:null,expires:0,pending:null};
function swissCountry(value){const raw=String(value||'').trim().toLowerCase();return raw==='ch'||raw.includes('schweiz')||raw.includes('switzerland')||raw.includes('suisse')||raw.includes('svizzera')||raw.includes('svizra')}
function inSwitzerlandBounds(lat,lon){return lat>=45.75&&lat<=47.95&&lon>=5.8&&lon<=10.7}
async function bafuGraphql(query,variables={},timeoutMs=9000){const response=await fetchWithDeadline(BAFU_GRAPHQL_ENDPOINT,{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},body:JSON.stringify({query,variables})},timeoutMs);if(!response.ok)throw new Error(`BAFU GraphQL HTTP ${response.status}`);const payload=await response.json();if(Array.isArray(payload?.errors)&&payload.errors.length)throw new Error(`BAFU GraphQL: ${String(payload.errors[0]?.message||'fachlicher Abfragefehler')}`);if(!payload?.data)throw new Error('BAFU GraphQL ohne data-Feld');return payload.data}
async function bafuActiveStations(){const now=Date.now();if(Array.isArray(BAFU_STATION_CACHE.value)&&BAFU_STATION_CACHE.expires>now)return BAFU_STATION_CACHE.value;if(BAFU_STATION_CACHE.pending)return BAFU_STATION_CACHE.pending;BAFU_STATION_CACHE.pending=bafuGraphql(`query MidBafuStations { water { observations { stations(where:{status:{_eq:"Aufgebaut"}},limit:1000){ no name siteName riverName latitude longitude elevation status } } } }`).then(data=>{const rows=data?.water?.observations?.stations,stations=Array.isArray(rows)?rows.filter(row=>number(row?.latitude)!==undefined&&number(row?.longitude)!==undefined):[];BAFU_STATION_CACHE.value=stations;BAFU_STATION_CACHE.expires=Date.now()+6*60*60*1000;return stations}).finally(()=>{BAFU_STATION_CACHE.pending=null});return BAFU_STATION_CACHE.pending}
function latestBafuRow(rows,parameter){return (Array.isArray(rows)?rows:[]).filter(row=>String(row?.parameterName||'').toUpperCase()===parameter&&safeDate(row?.timestamp)&&number(row?.value)!==undefined).sort((a,b)=>Date.parse(b.timestamp)-Date.parse(a.timestamp))[0]||null}
function freshBafuRow(row,maxAgeMinutes=90){if(!row)return null;const epoch=Date.parse(String(row.timestamp||'')),age=(Date.now()-epoch)/60000;return Number.isFinite(epoch)&&age>=-20&&age<=maxAgeMinutes?row:null}
function bafuUnitMap(rows){const result={};for(const row of Array.isArray(rows)?rows:[]){const parameter=String(row?.parameterName||'').toUpperCase(),unit=String(row?.unitSymbol||'').trim();if(parameter&&unit&&!result[parameter])result[parameter]=unit}return result}
async function bafuHydrologyStation(lat,lon){const stations=await bafuActiveStations(),station=stations.map(item=>({...item,_distance:distance(lat,lon,Number(item.latitude),Number(item.longitude))})).sort((a,b)=>a._distance-b._distance)[0];if(!station||station._distance>120000)return{available:false,provider:'BAFU Hydrologische Beobachtungen · GraphQL',measurementKind:'official-live-observation'};const stationNo=String(station.no||'').trim();if(!stationNo)throw new Error('BAFU-Station ohne Stationsnummer');const from=new Date(Date.now()-6*60*60*1000).toISOString(),data=await bafuGraphql(`query MidBafuLive($station:String!,$from:AWSDateTime!){ water { observations { data_live(where:{stationNo:{_eq:$station},timestamp:{_gte:$from}},limit:300){ stationNo parameterName timestamp value releaseStatus } data_10min_mean(where:{station:{no:{_eq:$station}},timestamp:{_gte:$from}},limit:300){ parameterName timestamp unitSymbol } } } }`,{station:stationNo,from}),observations=data?.water?.observations??{},live=Array.isArray(observations.data_live)?observations.data_live:[],units=bafuUnitMap(observations.data_10min_mean),level=freshBafuRow(latestBafuRow(live,'W')),discharge=freshBafuRow(latestBafuRow(live,'Q')),temperature=freshBafuRow(latestBafuRow(live,'WT')),latest=[level,discharge,temperature].filter(Boolean).sort((a,b)=>Date.parse(b.timestamp)-Date.parse(a.timestamp))[0]||null,latestEpoch=latest?Date.parse(latest.timestamp):NaN,ageMinutes=(Date.now()-latestEpoch)/60000;if(!latest||!Number.isFinite(latestEpoch)||ageMinutes < -20||ageMinutes>90)return{available:false,stale:Boolean(latest),provider:'BAFU Hydrologische Beobachtungen · GraphQL',measurementKind:'official-live-observation',station:{uuid:`bafu:${stationNo}`,stationNo,name:String(station.name||station.siteName||stationNo),water:String(station.riverName||''),latitude:number(station.latitude),longitude:number(station.longitude),distanceKm:Number((station._distance/1000).toFixed(1)),elevationM:number(station.elevation)},observedAt:latest?.timestamp};const measuredAt=safeDate(level?.timestamp??discharge?.timestamp??temperature?.timestamp),observedAt=safeDate(latest.timestamp);return{available:true,provider:'BAFU Hydrologische Beobachtungen · GraphQL',attribution:'Bundesamt für Umwelt BAFU · Nationales hydrologisches Messnetz',measurementKind:'official-live-observation',unverifiedRaw:true,liveCadenceMinutes:'5–10',station:{uuid:`bafu:${stationNo}`,stationNo,name:String(station.name||station.siteName||stationNo),water:String(station.riverName||''),latitude:number(station.latitude),longitude:number(station.longitude),distanceKm:Number((station._distance/1000).toFixed(1)),elevationM:number(station.elevation)},current:{levelM:number(level?.value),levelUnit:units.W||'m ü. M.',levelMeasuredAt:safeDate(level?.timestamp),dischargeM3s:number(discharge?.value),dischargeUnit:units.Q||'m³/s',dischargeMeasuredAt:safeDate(discharge?.timestamp),waterTemperatureC:number(temperature?.value),waterTemperatureUnit:units.WT||'°C',waterTemperatureMeasuredAt:safeDate(temperature?.timestamp),measuredAt},observedAt}}
async function officialWaterStation(lat,lon,country=''){const useBafu=swissCountry(country)||(!String(country||'').trim()&&inSwitzerlandBounds(lat,lon));return useBafu?bafuHydrologyStation(lat,lon):pegelOnlineStation(lat,lon)}

async function copernicusMarineSubset(lat,lon,timezone,env){const raw=await sourceAdapterJson(env,'MID_COPERNICUS_MARINE_POINT_ENDPOINT','MID_COPERNICUS_MARINE_TOKEN',lat,lon,{source:'copernicus-marine-toolbox',timezone:timezone||'auto',forecast_days:8,variables:'wave_height,wave_direction,wave_period,wave_peak_period,wind_wave_height,wind_wave_direction,wind_wave_period,swell_wave_height,swell_wave_direction,swell_wave_period,sea_level_height_msl,sea_surface_temperature,ocean_current_velocity,ocean_current_direction'},15000);if(!raw)return{available:false,configured:false,provider:'Copernicus Marine'};const data=raw?.data&&typeof raw.data==='object'?raw.data:raw,usable=data&&typeof data==='object'&&data.hourly&&Array.isArray(data.hourly.time);return{...data,available:Boolean(usable),configured:true,_mid_marine_source:{provider:'Copernicus Marine Service',kind:'model-subset',serverSideSubset:true}}}
async function glofasDischarge(lat,lon,env){const raw=await sourceAdapterJson(env,'MID_GLOFAS_POINT_ENDPOINT','MID_GLOFAS_TOKEN',lat,lon,{source:'glofas',product:'forecast-discharge',modelled:'true'},12000);if(!raw)return{available:false,configured:false,provider:'Copernicus EMS GloFAS',modelled:true,measurement:false,officialWarning:false};const data=raw?.data&&typeof raw.data==='object'?raw.data:raw,series=Array.isArray(data?.series)?data.series:Array.isArray(data?.forecast)?data.forecast:[];return{available:Boolean(series.length||number(data?.dischargeM3s??data?.discharge_m3s)!==undefined),configured:true,provider:'Copernicus EMS GloFAS',modelled:true,measurement:false,officialWarning:false,dischargeM3s:number(data?.dischargeM3s??data?.discharge_m3s??data?.current),observedAt:safeDate(data?.generatedAt??data?.generated_at??data?.time),series}}

function interpolatePoint(a,b,level){const av=Number(a.value),bv=Number(b.value),den=bv-av,ratio=Math.abs(den)<1e-9?.5:clamp((level-av)/den,0,1);return[a.lat+(b.lat-a.lat)*ratio,a.lon+(b.lon-a.lon)*ratio]}
function distanceKm(a,b){const rad=Math.PI/180,lat1=a[0]*rad,lat2=b[0]*rad,dLat=(b[0]-a[0])*rad,dLon=(b[1]-a[1])*rad,h=Math.sin(dLat/2)**2+Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(h)))}
function median(values){const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b);if(!sorted.length)return NaN;const middle=Math.floor(sorted.length/2);return sorted.length%2?sorted[middle]:(sorted[middle-1]+sorted[middle])/2}
function pressureCenters(values,lats,lons){const rows=values.length,cols=values[0]?.length||0,candidates=[];for(let row=1;row<rows-1;row++)for(let col=1;col<cols-1;col++){const value=values[row][col];if(!Number.isFinite(value))continue;const neighbours=[];for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){if(!dr&&!dc)continue;const rr=row+dr,cc=col+dc;if(rr>=0&&rr<rows&&cc>=0&&cc<cols&&Number.isFinite(values[rr][cc]))neighbours.push(values[rr][cc])}if(neighbours.length<8)continue;const max=Math.max(...neighbours),min=Math.min(...neighbours),isHigh=value>=max,isLow=value<=min,prominence=isHigh?value-min:isLow?max-value:0;if((isHigh||isLow)&&prominence>=1.2)candidates.push({type:isHigh?'H':'T',lat:lats[row],lon:lons[col],value:Number(value.toFixed(1)),prominence})}candidates.sort((a,b)=>b.prominence-a.prominence);const selected=[];for(const candidate of candidates){if(selected.some(item=>distanceKm([candidate.lat,candidate.lon],[item.lat,item.lon])<550))continue;selected.push(candidate);if(selected.length>=8)break}return selected.map(({prominence,...item})=>({...item,prominence:Number(prominence.toFixed(1))}))}
function pressureContourStep(values,lats,lons){const gradients=[];for(let row=0;row<values.length;row++)for(let col=0;col<values[row].length;col++){const value=values[row][col];if(!Number.isFinite(value))continue;if(col+1<values[row].length&&Number.isFinite(values[row][col+1])){const km=distanceKm([lats[row],lons[col]],[lats[row],lons[col+1]]);if(km>0)gradients.push(Math.abs(values[row][col+1]-value)/km)}if(row+1<values.length&&Number.isFinite(values[row+1][col])){const km=distanceKm([lats[row],lons[col]],[lats[row+1],lons[col]]);if(km>0)gradients.push(Math.abs(values[row+1][col]-value)/km)}}const changePer100Km=median(gradients)*100;if(!Number.isFinite(changePer100Km))return 4;if(changePer100Km<1.5)return 1;if(changePer100Km<3)return 2;return 4}
function upsampleGrid(values,lats,lons,factor=2){if(factor<=1)return{values,lats,lons};const rows=(values.length-1)*factor+1,cols=(values[0].length-1)*factor+1,out=Array.from({length:rows},()=>Array(cols).fill(NaN)),outLats=Array(rows),outLons=Array(cols);for(let row=0;row<rows;row++){const sourceRow=row/factor,r0=Math.floor(sourceRow),r1=Math.min(values.length-1,r0+1),fy=sourceRow-r0;outLats[row]=lats[r0]+(lats[r1]-lats[r0])*fy;for(let col=0;col<cols;col++){const sourceCol=col/factor,c0=Math.floor(sourceCol),c1=Math.min(values[0].length-1,c0+1),fx=sourceCol-c0;if(row===0)outLons[col]=lons[c0]+(lons[c1]-lons[c0])*fx;const q00=values[r0][c0],q10=values[r0][c1],q01=values[r1][c0],q11=values[r1][c1];if([q00,q10,q01,q11].every(Number.isFinite))out[row][col]=q00*(1-fx)*(1-fy)+q10*fx*(1-fy)+q01*(1-fx)*fy+q11*fx*fy}}return{values:out,lats:outLats,lons:outLons}}
function pointKey(point){return`${point[0].toFixed(5)},${point[1].toFixed(5)}`}
function stitchSegments(segments){if(!segments.length)return[];const endpointMap=new Map();segments.forEach((segment,index)=>segment.forEach(point=>{const key=pointKey(point),items=endpointMap.get(key)||[];items.push(index);endpointMap.set(key,items)}));const used=new Set(),paths=[];for(let seed=0;seed<segments.length;seed++){if(used.has(seed))continue;const segment=segments[seed],aKey=pointKey(segment[0]),bKey=pointKey(segment[1]),start=(endpointMap.get(aKey)?.length||0)===1?segment[0]:(endpointMap.get(bKey)?.length||0)===1?segment[1]:segment[0],path=[start];let current=start;while(true){const candidates=(endpointMap.get(pointKey(current))||[]).filter(index=>!used.has(index));if(!candidates.length)break;const index=candidates[0],nextSegment=segments[index];used.add(index);const next=pointKey(nextSegment[0])===pointKey(current)?nextSegment[1]:nextSegment[0];path.push(next);current=next;if(path.length>segments.length+2)break}if(path.length>1)paths.push(path)}return paths}
function smoothPath(path,iterations=2){if(path.length<3)return path;let result=path.map(point=>[point[0],point[1]]),closed=pointKey(result[0])===pointKey(result[result.length-1]);if(closed)result=result.slice(0,-1);for(let iteration=0;iteration<iterations;iteration++){const next=[];if(!closed)next.push(result[0]);const count=closed?result.length:result.length-1;for(let index=0;index<count;index++){const a=result[index],b=result[(index+1)%result.length];next.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}if(!closed)next.push(result[result.length-1]);result=next}if(closed)result.push(result[0]);return result}
function contourSegments(values,lats,lons,step,maxLevels=90){const interpolated=upsampleGrid(values,lats,lons,2),field=interpolated.values,fieldLats=interpolated.lats,fieldLons=interpolated.lons,finite=field.flat().filter(Number.isFinite);if(!finite.length)return[];const min=Math.min(...finite),max=Math.max(...finite),first=Math.ceil(min/step)*step,levels=[];for(let level=first;level<=max&&levels.length<maxLevels;level+=step){const segments=[];for(let row=0;row<field.length-1;row++)for(let col=0;col<field[row].length-1;col++){const corners=[{lat:fieldLats[row],lon:fieldLons[col],value:field[row][col]},{lat:fieldLats[row],lon:fieldLons[col+1],value:field[row][col+1]},{lat:fieldLats[row+1],lon:fieldLons[col+1],value:field[row+1][col+1]},{lat:fieldLats[row+1],lon:fieldLons[col],value:field[row+1][col]}];if(corners.some(point=>!Number.isFinite(point.value)))continue;const edges=[[0,1],[1,2],[2,3],[3,0]],hits=[];for(const[i,j]of edges){const av=corners[i].value-level,bv=corners[j].value-level;if(av===0&&bv===0)continue;if(av===0||bv===0||av*bv<0)hits.push(interpolatePoint(corners[i],corners[j],level))}if(hits.length===2)segments.push([hits[0],hits[1]]);else if(hits.length>=4){const center=(corners[0].value+corners[1].value+corners[2].value+corners[3].value)/4;if(center>=level){segments.push([hits[0],hits[3]],[hits[1],hits[2]])}else{segments.push([hits[0],hits[1]],[hits[2],hits[3]])}}}const paths=stitchSegments(segments).filter(path=>path.length>2).map(path=>smoothPath(path,2));if(paths.length)levels.push({level:Number(level.toFixed(2)),paths})}return levels}
function openMeteoRows(data){return Array.isArray(data)?data:Array.isArray(data?.results)?data.results:[data]}

function equivalentPotentialTemperature850(temperatureC,relativeHumidity){if(!Number.isFinite(temperatureC)||!Number.isFinite(relativeHumidity))return NaN;const rh=clamp(relativeHumidity,1,100),gamma=Math.log(rh/100)+(17.625*temperatureC)/(243.04+temperatureC),dewPoint=243.04*gamma/(17.625-gamma),t=temperatureC+273.15,td=dewPoint+273.15,e=6.112*Math.exp((17.67*dewPoint)/(dewPoint+243.5)),mixingRatio=.622*e/Math.max(1,850-e),tlcl=1/(1/Math.max(180,td-56)+Math.log(t/td)/800)+56,theta=t*Math.pow(1000/850,.2854*(1-.28*mixingRatio)),thetaE=theta*Math.exp((3376/Math.max(180,tlcl)-2.54)*mixingRatio*(1+.81*mixingRatio));return Number.isFinite(thetaE)?thetaE:NaN}
function weatherGridTime(value){return safeDate(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/.test(value)?value+'Z':value)}
function weatherGridHourlyValue(point,name,index,time){
 const actual=weatherGridTime(point?.hourly?.time?.[index]),raw=point?.hourly?.[name]?.[index];
 if(!actual||Date.parse(actual)!==Date.parse(time)||typeof raw!=='number'||!Number.isFinite(raw))return NaN;
 return raw;
}
async function weatherMapGridData(lat,lon,modelId){
 if(modelId!=='icon-d2')throw new Error('Raster-Wetterkarten sind derzeit für ICON-D2 freigegeben.');
 const rows=9,cols=11,south=Math.max(46.5,lat-3.0),north=Math.min(55.5,lat+3.0),west=Math.max(4.5,lon-4.5),east=Math.min(16,lon+4.5),lats=Array.from({length:rows},(_,index)=>north-index*(north-south)/(rows-1)),lons=Array.from({length:cols},(_,index)=>west+index*(east-west)/(cols-1)),fields='pressure_msl,temperature_850hPa,relative_humidity_850hPa,temperature_2m,relative_humidity_2m,weather_code,precipitation,snowfall',modelCandidates=['dwd_icon_d2','icon_d2'];
 const fetchRowWithModel=async(rowIndex,model)=>{const url=new URL(OPEN_METEO_FORECAST),latitudes=Array.from({length:cols},()=>lats[rowIndex].toFixed(4)),longitudes=lons.map(value=>value.toFixed(4));url.searchParams.set('latitude',latitudes.join(','));url.searchParams.set('longitude',longitudes.join(','));url.searchParams.set('hourly',fields);url.searchParams.set('past_hours','1');url.searchParams.set('forecast_hours','49');url.searchParams.set('models',model);url.searchParams.set('timezone','GMT');url.searchParams.set('cell_selection','nearest');url.searchParams.set('temperature_unit','celsius');url.searchParams.set('precipitation_unit','mm');const response=await fetchWithDeadline(url.toString(),{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:600,cacheEverything:true}},14000),body=await response.text();let payload={};try{payload=JSON.parse(body)}catch{}if(!response.ok||payload?.error)throw new Error(payload?.reason||payload?.error||`Open-Meteo ICON-D2 Raster HTTP ${response.status}`);const points=openMeteoRows(payload);if(points.length!==cols)throw new Error(`ICON-D2 Rasterzeile ${rowIndex+1}: ${points.length} statt ${cols} Punkte.`);if(points.some(point=>point?.error||!point?.hourly?.time?.length))throw new Error(`ICON-D2 Rasterzeile ${rowIndex+1} ist unvollständig.`);return points};
 let selectedModel='',rowSets=[],lastError='';for(const model of modelCandidates){try{const next=[];for(let start=0;start<rows;start+=3){const batch=await Promise.all(Array.from({length:Math.min(3,rows-start)},(_,offset)=>fetchRowWithModel(start+offset,model)));next.push(...batch)}rowSets=next;selectedModel=model;break}catch(error){lastError='Wetterquelle vorübergehend nicht verfügbar.'}}if(!selectedModel||!rowSets.length)throw new Error(`ICON-D2-Datenzugriff fehlgeschlagen${lastError?`: ${lastError}`:''}`);
 const points=rowSets.flat(),allTimes=points[0]?.hourly?.time||[],frameIndices=allTimes.map((_,index)=>index).filter(index=>index<=13||index%3===1),frames=[];
 for(const ti of frameIndices){const stamp=weatherGridTime(allTimes[ti]);if(!stamp)continue;const pressure=Array.from({length:rows},()=>Array(cols).fill(NaN)),thetaE=[],temperature2m=[],relativeHumidity2m=[],weatherCode=[],precipitation=[],snowfall=[];for(let pi=0;pi<points.length;pi++){const row=Math.floor(pi/cols),col=pi%cols,p=weatherGridHourlyValue(points[pi],'pressure_msl',ti,stamp)??NaN,t=weatherGridHourlyValue(points[pi],'temperature_850hPa',ti,stamp),rh=weatherGridHourlyValue(points[pi],'relative_humidity_850hPa',ti,stamp),surfaceT=weatherGridHourlyValue(points[pi],'temperature_2m',ti,stamp),surfaceRh=weatherGridHourlyValue(points[pi],'relative_humidity_2m',ti,stamp),ww=weatherGridHourlyValue(points[pi],'weather_code',ti,stamp),rain=weatherGridHourlyValue(points[pi],'precipitation',ti,stamp),snow=weatherGridHourlyValue(points[pi],'snowfall',ti,stamp);pressure[row][col]=p;thetaE.push(Number.isFinite(t)&&Number.isFinite(rh)?Number(equivalentPotentialTemperature850(t,rh).toFixed(1)):NaN);temperature2m.push(Number.isFinite(surfaceT)?Number(surfaceT.toFixed(1)):NaN);relativeHumidity2m.push(Number.isFinite(surfaceRh)?Number(surfaceRh.toFixed(0)):NaN);weatherCode.push(phaseGridWeatherCode(ww));precipitation.push(phaseGridAmount(rain));snowfall.push(phaseGridAmount(snow))}if(pressure.flat().filter(Number.isFinite).length<rows*cols*.85)continue;const step=pressureContourStep(pressure,lats,lons),isobars=contourSegments(pressure,lats,lons,step,28);frames.push({time:stamp,thetaE,temperature2m,relativeHumidity2m,weatherCode,precipitation,snowfall,isobars})}
 if(!frames.length)throw new Error('ICON-D2 lieferte keine auswertbaren Raster-Zeitschritte.');let referenceTime;try{const metaResponse=await fetchWithDeadline(`https://api.open-meteo.com/data/${selectedModel}/static/meta.json`,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:600,cacheEverything:true}},7000);if(metaResponse.ok){const meta=await metaResponse.json(),initial=number(meta?.last_run_initialisation_time);if(Number.isFinite(initial))referenceTime=new Date(initial*(initial>1e12?1:1000)).toISOString()}}catch{}
 return{modelId:'icon-d2',modelLabel:'DWD ICON-D2',times:frames.map(frame=>frame.time),referenceTime,lats,lons,frames,provider:`DWD ICON-D2 · Open-Meteo (${selectedModel})`,checkedAt:new Date().toISOString()}
}


const precipitationPhaseGridCache=new Map();
const precipitationPhaseModelMetaCache=new Map();
const RAPID_PHASE_MODELS=[
 // Open-Meteo-Modelle werden anhand ihrer eigenen Metadaten ausgewählt.
 // Die authentifizierten DWD-Originalzellen bleiben im MID-Punkt-/Rapidpfad.
 {id:'arome-france-hd-ruc',label:'Météo-France AROME HD 15 min',apiIds:['meteofrance_arome_france_hd_15min'],metaIds:['meteofrance_arome_france_hd_15min','meteofrance_arome_france_hd'],endpoint:'https://api.open-meteo.com/v1/meteofrance',bbox:[-8,40,13,53],resolutionKm:1.5,rapidUpdate:true,native15:true,maxHours:6},
 {id:'arome-france-ruc',label:'Météo-France AROME 15 min',apiIds:['meteofrance_arome_france_15min'],metaIds:['meteofrance_arome_france0025_15min','meteofrance_arome_france0025'],endpoint:'https://api.open-meteo.com/v1/meteofrance',bbox:[-8,40,13,53],resolutionKm:2.5,rapidUpdate:true,native15:true,maxHours:6},
 {id:'hrrr-ruc',label:'NOAA HRRR Rapid Refresh 15 min',apiIds:['ncep_hrrr_conus_15min','ncep_hrrr_conus'],metaIds:['ncep_hrrr_conus_15min','ncep_hrrr_conus'],bbox:[-130,20,-60,55],resolutionKm:3,rapidUpdate:true,native15:true,maxHours:18},
 {id:'knmi-harmonie-europe',label:'KNMI HARMONIE-AROME Europe',apiIds:['knmi_harmonie_arome_europe','knmi_seamless'],metaIds:['knmi_harmonie_arome_europe'],bbox:[-12,40,32,68],resolutionKm:5.5,rapidUpdate:true,native15:false,maxHours:60},
 {id:'knmi-harmonie-nl',label:'KNMI HARMONIE-AROME NL',apiIds:['knmi_harmonie_arome_netherlands','knmi_seamless'],metaIds:['knmi_harmonie_arome_netherlands'],bbox:[-2,48,12,56],resolutionKm:2,rapidUpdate:true,native15:false,maxHours:60},
 {id:'met-nordic-ruc',label:'MET Nordic PP',apiIds:['metno_nordic'],metaIds:['metno_nordic_pp','metno_nordic'],bbox:[0,53,32,72],resolutionKm:1,rapidUpdate:true,native15:false,maxHours:60},
 {id:'ukv-ruc',label:'UKMO UKV / Seamless',apiIds:['ukmo_uk_deterministic_2km','ukmo_seamless'],metaIds:['ukmo_uk_deterministic_2km','ukmo_seamless'],bbox:[-12,48,4,62],resolutionKm:2,rapidUpdate:true,native15:false,maxHours:48,latencyHours:4},
 {id:'icon-d2',label:'DWD ICON-D2 15 min (Open-Meteo)',apiIds:['dwd_icon_d2','icon_d2'],metaIds:['dwd_icon_d2_15min','dwd_icon_d2','icon_d2'],bbox:[-6,43,26,58],resolutionKm:2,rapidUpdate:false,native15:true,maxHours:48},
 {id:'geosphere-arome',label:'GeoSphere AROME Austria',apiIds:['geosphere_arome_austria'],metaIds:['geosphere_arome_austria'],bbox:[8,45,18,50],resolutionKm:2.5,rapidUpdate:false,native15:false,maxHours:60,retired:true},
 {id:'dmi-harmonie',label:'DMI HARMONIE Europe',apiIds:['dmi_harmonie_arome_europe'],metaIds:['dmi_harmonie_arome_europe'],bbox:[-44,37,41,70],resolutionKm:2,rapidUpdate:false,native15:false,maxHours:60}
];
function precipitationPhaseGridCacheKey(lat,lon,roundedMs){return`${lat.toFixed(2)}:${lon.toFixed(2)}:${roundedMs}`}
function precipitationPhaseRateLimited(message){return /(?:request|rate|minute|minutes|429).*limit|limit.*(?:request|rate|minute|minutes)|too many requests/i.test(String(message||''))}
function precipitationPhaseStale(lat,lon,targetMs){
 const prefix=`${lat.toFixed(2)}:${lon.toFixed(2)}:`,now=Date.now(),candidates=[...precipitationPhaseGridCache.entries()].filter(([key,item])=>key.startsWith(prefix)&&item&&now-item.storedAt<=60*60000&&Math.abs(Date.parse(item.data?.frame?.time||'')-targetMs)<=45*60000).map(([,item])=>item).sort((a,b)=>Math.abs(Date.parse(a.data.frame.time)-targetMs)-Math.abs(Date.parse(b.data.frame.time)-targetMs));return candidates[0]?.data;
}
function rememberPrecipitationPhase(key,data){precipitationPhaseGridCache.set(key,{storedAt:Date.now(),data});if(precipitationPhaseGridCache.size>18){const oldest=[...precipitationPhaseGridCache.entries()].sort((a,b)=>a[1].storedAt-b[1].storedAt).slice(0,precipitationPhaseGridCache.size-18);for(const[item]of oldest)precipitationPhaseGridCache.delete(item)}}
function phaseModelApplies(model,lat,lon){if(model.retired||model.id==='geosphere-arome')return false;if(model.id==='dmi-harmonie')return inDiniGrid(lat,lon);const[minLon,minLat,maxLon,maxLat]=model.bbox;return lon>=minLon&&lon<=maxLon&&lat>=minLat&&lat<=maxLat}
function midPhaseProviderEnvelope(wkt){
 // Open-Meteo WGS84 model-grid CRS WKT BBOX is south,west,north,east.
 // This is only a request SHORTLIST, never a valid original-cell bitmap.
 if(typeof wkt!=='string'||!wkt.includes('GEOGCRS'))return null;
 const m=wkt.match(/BBOX\[\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\]/);
 if(!m)return null;
 const [south,west,north,east]=m.slice(1).map(Number);
 if(![south,west,north,east].every(Number.isFinite)||south < -90||north > 90||west < -180||east > 180||south>=north||west>=east)return null;
 return [west,south,east,north];
}
// Phase-only response helper: the same abort signal covers BOTH HTTP headers
// and JSON body. fetchWithDeadline elsewhere intentionally returns a Response;
// its header-only timer must not be treated as a complete phase-field deadline.
async function midPhaseJsonResponse(input,init={},timeoutMs=6000,budget=null){
 const origin=openMeteoQuotaOrigin(input),now=Date.now(),retryAt=origin?openMeteoQuotaCooldownByOrigin.get(origin)||0:0;
 if(retryAt>now){
  const reason='Open-Meteo rate limit: Kontingent vorübergehend erschöpft.';
  return{response:new Response(JSON.stringify({error:true,reason}),{status:429,headers:{'content-type':'application/json','cache-control':'no-store','retry-after':String(Math.ceil((retryAt-now)/1000))}}),payload:{error:true,reason}};
 }
 if(origin)openMeteoQuotaCooldownByOrigin.delete(origin);
 const ms=budget?budget.remaining(timeoutMs,'provider'):timeoutMs;
 if(budget&&(ms<250||!budget.claim('provider')))throw Error('Phasen-Subrequestbudget erreicht; unbestätigte Zellen bleiben NoData');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(new DOMException('Phase JSON body deadline','TimeoutError')),ms);
 try{
  let response=await fetch(input,{...init,redirect:budget?'manual':init.redirect,signal:controller.signal});
  // The provider renames model directories by redirect. One hop on the same host, charged to the same budget and deadline.
  const moved=budget&&[301,302,307,308].includes(response.status)?response.headers.get('location'):null,target=moved?new URL(moved,input):null;
  if(target&&target.origin===new URL(input).origin&&budget.claim('provider'))response=await fetch(target.toString(),{...init,redirect:'manual',signal:controller.signal});
  rememberOpenMeteoQuota(response,origin);
  let payload={};
  try{payload=await response.json()}catch(error){if(controller.signal.aborted)throw error}
  return{response,payload};
 }finally{clearTimeout(timer)}
}
async function phaseModelMetadata(model,deadlineMs=Infinity,budget=null){
 if(model.retired||model.id==='geosphere-arome'||model.apiIds?.includes('geosphere_arome_austria'))return null;
 const cached=precipitationPhaseModelMetaCache.get(model.id);if(cached&&Date.now()-cached.storedAt<10*60000)return cached.value;
 let value=null;for(const metaId of model.metaIds||model.apiIds){try{const timeoutMs=Number.isFinite(deadlineMs)?Math.min(6000,deadlineMs-Date.now()-750):6000;if(timeoutMs<1200)return null;const {response,payload:meta}=await midPhaseJsonResponse(`https://api.open-meteo.com/data/${metaId}/static/meta.json?cache_buster=${Math.floor(Date.now()/300000)}`,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:300,cacheEverything:true}},timeoutMs,budget);if(!response.ok)continue;const raw=number(meta?.last_run_initialisation_time),available=number(meta?.last_run_availability_time),initMs=Number.isFinite(raw)?raw*(raw>1e12?1:1000):NaN,availableMs=Number.isFinite(available)?available*(available>1e12?1:1000):NaN,updateSeconds=Math.max(3600,number(meta?.update_interval_seconds)||Number(model.rapidUpdate?3600:10800)),maxRunAgeMs=model.rapidUpdate?Math.max(5*3600000,(Math.max(0,Number(model.latencyHours)||0)+5)*3600000):Math.max(8*3600000,updateSeconds*2.5*1000);if(!Number.isFinite(initMs)||Date.now()-initMs>maxRunAgeMs)continue;value={...model,metaId,providerEnvelope:midPhaseProviderEnvelope(meta?.crs_wkt),initialisationTime:new Date(initMs).toISOString(),availabilityTime:Number.isFinite(availableMs)?new Date(availableMs).toISOString():undefined,updateIntervalSeconds:updateSeconds,ageHours:Math.max(0,(Date.now()-(Number.isFinite(availableMs)?availableMs:initMs))/3600000)};break}catch{}}
 precipitationPhaseModelMetaCache.set(model.id,{storedAt:Date.now(),value});return value;
}
// Preserve absent/invalid model values through JSON (NaN -> null); real zero remains zero.
function phaseGridAmount(value){return typeof value==='number'&&Number.isFinite(value)&&value>=0?value:NaN}
function phaseGridWeatherCode(value){return typeof value==='number'&&Number.isInteger(value)&&value>=0&&value<=99?value:NaN}
// #683: per-cell original RUC first, then Open-Meteo RUC, D2 -> EU -> ICON global.
// A geographic model BBOX is a shortlist only, never a valid-cell bitmap.
const MID_ICON_PHASE_FALLBACKS=[
 {id:'icon-d2-ruc-open-meteo',label:'DWD ICON-D2-RUC (Open-Meteo)',apiIds:['dwd_icon_d2_ruc_native'],metaIds:['dwd_icon_d2_ruc_native'],bbox:[-3.85,43.18,20.22,58.05],resolutionKm:2,maxHours:27,intervalMinutes:15},
 {id:'icon-d2',label:'DWD ICON-D2',apiIds:['dwd_icon_d2_15min'],metaIds:['dwd_icon_d2_15min'],bbox:[-6,42.9,26,58.5],resolutionKm:2,maxHours:48,intervalMinutes:15},
 {id:'icon-eu',label:'DWD ICON-EU',apiIds:['dwd_icon_eu'],metaIds:['dwd_icon_eu'],bbox:[-25,30,45,75],resolutionKm:7,maxHours:120,intervalMinutes:60},
 {id:'icon-global',label:'DWD ICON Global',apiIds:['dwd_icon'],metaIds:['dwd_icon'],bbox:[-180,-90,180,90],resolutionKm:11,maxHours:180,intervalMinutes:60}
];
function midPhaseMs(s){if(typeof s!=='string'||!s)return NaN;return Date.parse(/Z$|[+-]\d\d:\d\d$/.test(s)?s:s+'Z')}
function midPhaseNumber(v){return typeof v==='number'&&Number.isFinite(v)?v:NaN}
function midPhaseAmount(v){const n=midPhaseNumber(v);return n>=0?n:NaN}
function midPhaseIndex(group,targetMs,minutes){
 const times=group?.time;if(!Array.isArray(times))return null;
 let best=null,deltaBest=Infinity;
 for(let i=0;i<times.length;i++){
  const stamp=midPhaseMs(times[i]);
  // Open-Meteo precipitation/rain/snowfall is END-stamped, not instantaneous:
  // at 17:15 the hourly value 18:00 covers [17:00,18:00], whereas 17:00
  // covers the already elapsed [16:00,17:00] and MUST NOT be borrowed.
  // RUC and D2 15min still require their exact native valid time (<=90s).
  const delta=minutes===15?targetMs-stamp:stamp-targetMs;
  if(!Number.isFinite(stamp)||!(minutes===15?Math.abs(delta)<=90000:delta>0&&delta<=3600000))continue;
  if(Math.abs(delta)<deltaBest){deltaBest=Math.abs(delta);best={index:i,time:new Date(stamp).toISOString(),stamp}}
 }
 return best;
}
function midRucPhaseEnough(rain,snow,graupel){
 // Positive original rain/snow/graupel is valid independent evidence.
 // A dry cell is proven ONLY when all three original phase fields are 0;
 // missing graupel or any other sibling cannot certify a dry RUC cell.
 const liquid=Number.isFinite(rain)&&rain>=0,solid=Number.isFinite(snow)&&snow>=0;
 return(liquid&&rain>0)||(solid&&snow>0)||
       (Number.isFinite(graupel)&&graupel>0)||
       (rain===0&&snow===0&&graupel===0);
}
async function precipitationPhaseGridData(lat,lon,target,env){
 // A 28s browser deadline cannot tolerate 48 sequential 18s provider calls.
 const phaseWallDeadlineMs=Date.now()+24000;
 const phaseFetchBudget=midPhaseRequestBudget(phaseWallDeadlineMs);
 const requested=Date.parse(String(target||'')),targetMs=Number.isFinite(requested)?requested:Date.now(),roundedMs=Math.round(targetMs/900000)*900000;
 const centerLat=Math.round(lat*20)/20,centerLon=Math.round(lon*20)/20,key=precipitationPhaseGridCacheKey(centerLat,centerLon,roundedMs);
 const existing=precipitationPhaseGridCache.get(key);if(existing&&Date.now()-existing.storedAt<=720000)return{...existing.data,cache:'worker-memory'};
 const rows=13,cols=19,south=Math.max(-89.95,centerLat-.65),north=Math.min(89.95,centerLat+.65),west=Math.max(-179.95,centerLon-.95),east=Math.min(179.95,centerLon+.95);
 if(!(south<north&&west<east))throw new Error('Kartenregion ist keine gueltige WGS84-Flaeche.');
 const lats=Array.from({length:rows},(_,r)=>north-r*(north-south)/(rows-1)),lons=Array.from({length:cols},(_,c)=>west+c*(east-west)/(cols-1));
 const coordinates=[];for(const latitude of lats)for(const longitude of lons)coordinates.push({lat:latitude,lon:longitude});
 const count=coordinates.length,blank=()=>Array(count).fill(NaN);
 const frame={time:new Date(roundedMs).toISOString(),temperature2m:blank(),relativeHumidity2m:blank(),wetBulbTemperature2m:blank(),weatherCode:blank(),precipitation:blank(),rain:blank(),showers:blank(),snowfall:blank(),snowfallHeight:blank(),freezingLevelHeight:blank(),elevation:blank(),rucRain:blank(),rucSnowfallWaterEquivalent:blank(),graupelWaterEquivalent:blank()};
 const phaseSourceByCell=Array(count).fill(null),phaseValidTimeByCell=Array(count).fill(null),phaseRunByCell=Array(count).fill(null),phaseIntervalMinutesByCell=Array(count).fill(null);
 const candidateModels=[],errors=[];let ruc=null;
 try{ruc=await dwdRucStaticPhaseGrid(lats,lons,roundedMs,env,phaseFetchBudget)}catch(error){errors.push('RUC nicht verfuegbar: '+'Wetterquelle vorübergehend nicht verfügbar.')}
 if(ruc){
  const valid=midPhaseMs(ruc.time),run=midPhaseMs(ruc.run);
  if(Number.isFinite(valid)&&Math.abs(valid-roundedMs)<=90000&&Number.isFinite(run)&&run<=valid&&Date.now()-run<=4*3600000){
   for(let i=0;i<count;i++){
    const rain=midPhaseAmount(ruc.rain?.[i]),snow=midPhaseAmount(ruc.snowfallWaterEquivalent?.[i]),graupel=midPhaseAmount(ruc.graupelWaterEquivalent?.[i]);
    if(!midRucPhaseEnough(rain,snow,graupel))continue;
    frame.rucRain[i]=rain;frame.rucSnowfallWaterEquivalent[i]=snow;frame.graupelWaterEquivalent[i]=graupel;
    phaseSourceByCell[i]='dwd-icon-d2-ruc';phaseValidTimeByCell[i]=ruc.time;phaseRunByCell[i]=ruc.run;phaseIntervalMinutesByCell[i]=15;
   }
  }else errors.push('RUC Phase15 ausserhalb gepruefter Lauf-/Feldzeit');
 }
 let batches=0,modelPointRequests=0,rateLimited=false;
 const fetchBatch=async(model,apiId,indices)=>{
  const interval=model.intervalMinutes,isQuarter=interval===15,url=new URL(OPEN_METEO_FORECAST),begin=new Date(roundedMs-(isQuarter?900000:7200000)).toISOString().slice(0,16),finish=new Date(roundedMs+(isQuarter?900000:3600000)).toISOString().slice(0,16);
  url.searchParams.set('latitude',indices.map(i=>coordinates[i].lat.toFixed(4)).join(','));url.searchParams.set('longitude',indices.map(i=>coordinates[i].lon.toFixed(4)).join(','));
  if(isQuarter){
   url.searchParams.set('minutely_15','precipitation,rain,snowfall,snowfall_height,freezing_level_height,weather_code');
   url.searchParams.set('start_minutely_15',begin);url.searchParams.set('end_minutely_15',finish);
   // The native D2 15-min dataset does not contain hourly thermodynamics.
   // Do not silently borrow an unverified different run or source here.
  }else{
   url.searchParams.set('hourly',model.id==='icon-global'?'temperature_2m,relative_humidity_2m,weather_code,precipitation,rain,snowfall,freezing_level_height':'temperature_2m,relative_humidity_2m,weather_code,precipitation,rain,snowfall,snowfall_height,freezing_level_height');
   url.searchParams.set('start_hour',begin);url.searchParams.set('end_hour',finish);
  }
  url.searchParams.set('models',apiId);url.searchParams.set('timezone','GMT');url.searchParams.set('cell_selection','nearest');
  url.searchParams.set('temperature_unit','celsius');url.searchParams.set('precipitation_unit','mm');
  const perRequestMs=Math.min(18000,Math.max(0,phaseWallDeadlineMs-Date.now()-750));
  if(perRequestMs<1200)throw new Error('Phasen-Gesamtbudget erreicht; keine weiteren Provider-Requests');
  const {response,payload}=await midPhaseJsonResponse(url.toString(),{headers:{Accept:'application/json','User-Agent':'MID-weather-dashboard/'+WORKER_VERSION},cf:{cacheTtl:900,cacheEverything:true}},perRequestMs,phaseFetchBudget);
  if(!response.ok||payload?.error){const error=new Error(String(payload?.reason||payload?.error||'ICON phase HTTP '+response.status));error.status=response.status;throw error}
  const points=openMeteoRows(payload);if(points.length!==indices.length)throw new Error('ICON model phase missing requested cell records');
  return points;
 };
 for(const model of MID_ICON_PHASE_FALLBACKS){
  // RUC and D2 share one native grid: a cell confirmed outside its mask would only refuse the whole request.
  const shortlisted=coordinates.map((point,i)=>!phaseSourceByCell[i]&&!(ruc?.outside?.[i]&&model.id.startsWith('icon-d2'))&&phaseModelApplies(model,point.lat,point.lon)?i:null).filter(Number.isInteger);
  if(!shortlisted.length)continue;
  // Splitting requests at a ragged D2 edge must leave enough budget for the wider models.
  const reserveReached=()=>model.id.startsWith('icon-d2')&&phaseFetchBudget.used>=phaseFetchBudget.limit-MID_PHASE_FALLBACK_RESERVE;
  if(reserveReached()){errors.push(model.label+': Abrufreserve fuer ICON-EU und ICON Global erreicht');continue}
  const meta=await phaseModelMetadata(model,phaseWallDeadlineMs,phaseFetchBudget);
  if(!meta){errors.push(model.label+': keine verifizierten aktuellen Metadaten');continue}
  // Respect the provider's current grid envelope, including D2's actual
  // northern latitude >58N. Small nearest-cell tolerance avoids false crops.
  // A point inside this envelope is NOT proven valid until its field response.
  const envelope=meta.providerEnvelope,margin=model.intervalMinutes===15?.02:.05;
  const remaining=shortlisted.filter(i=>!envelope||
   (coordinates[i].lon>=envelope[0]-margin&&coordinates[i].lon<=envelope[2]+margin&&
    coordinates[i].lat>=envelope[1]-margin&&coordinates[i].lat<=envelope[3]+margin));
  if(!remaining.length)continue;
  const modelRun=midPhaseMs(meta.initialisationTime);
  if(!Number.isFinite(modelRun)||modelRun>roundedMs||roundedMs-modelRun>model.maxHours*3600000){errors.push(model.label+': ungueltige Lauf-/Geltungszeit');continue}
  // Provider metadata selects eligible model domains; it does not authenticate
  // the individual Forecast API response's run on eventually consistent servers.
  const item={id:model.id,label:model.label,initialisationTime:meta.initialisationTime,intervalMinutes:model.intervalMinutes,source:'Open-Meteo ('+meta.metaId+')',verifiedNativeOriginalCells:false};
  candidateModels.push(item);
  let points=null;
  for(const apiId of model.apiIds){
   const rowsOut=[];let modelBatches=0;
   // Open-Meteo rejects a whole multi-point request if ONE coordinate is outside its
   // native model domain. Isolate confirmed 400/NoData holes, preserve valid cells,
   // and cap all retries: no blind replay on 429/5xx or unlimited API fan-out.
   const requestValid=async(indices)=>{
    if(rateLimited||!indices.length)return[];
    if(Date.now()>=phaseWallDeadlineMs-1200){errors.push(model.label+': Phasen-Gesamtbudget erreicht; fehlende Zellen bleiben NoData');return[]}
    if(reserveReached()){errors.push(model.label+': Abrufreserve fuer ICON-EU und ICON Global erreicht; naechstes Modell uebernimmt');return[]}
    if(batches>=48||modelBatches>=28){errors.push(model.label+': Phasenrequest-Budget erreicht; fehlende Zellen bleiben NoData');return[]}
    modelPointRequests+=indices.length;batches++;modelBatches++;
    try{
     const results=await fetchBatch(model,apiId,indices);
     return results.map((point,j)=>({i:indices[j],point}));
    }catch(error){
     const reason=error instanceof Error?error.message:String(error);
     if(precipitationPhaseRateLimited(reason)){rateLimited=true;errors.push(model.label+': '+'Wetterquelle vorübergehend nicht verfügbar.');return[]}
     const cellOutside=error?.status===400&&/no data is available for this location/i.test(reason);
     if(!cellOutside){errors.push(model.label+': '+'Wetterquelle vorübergehend nicht verfügbar.');return[]}
     if(indices.length===1)return[];
     const half=Math.floor(indices.length/2);
     const left=await requestValid(indices.slice(0,half));
     const right=await requestValid(indices.slice(half));
     return left.concat(right);
    }
   };
   for(let offset=0;offset<remaining.length;offset+=120){
    const part=remaining.slice(offset,offset+120);if(part.length>120||remaining.length>247)throw new Error('Phasen-Raster zu gross');
    rowsOut.push(...await requestValid(part));
    if(rateLimited||batches>=48)break;
   }
   if(rateLimited)break;
   if(rowsOut.length){points=rowsOut;item.apiId=apiId;break}
  }
  if(rateLimited)break;
  if(!points?.length)continue;
  for(const {i,point} of points){
   const interval=model.intervalMinutes,values=interval===15?point?.minutely_15:point?.hourly,choice=midPhaseIndex(values,roundedMs,interval);
   if(!choice)continue;
   const get=name=>values?.[name]?.[choice.index],code=phaseGridWeatherCode(midPhaseNumber(get('weather_code')));
   const precip=midPhaseAmount(get('precipitation')),rain=midPhaseAmount(get('rain')),snow=midPhaseAmount(get('snowfall'));
   // Derived Open-Meteo weather_code alone is not a native rain/snow field:
   // even weather_code=0/71 with all phase amounts Missing is NO DATA, not
   // verified dry/snow coverage. Continue to the next source for this cell.
   // Actual finite zeros remain valid dry-model evidence (never convert null to 0).
   if(![precip,rain,snow].some(Number.isFinite))continue;
   const thermal=interval===15?point?.hourly:values,thermalPick=interval===15?midPhaseIndex(thermal,roundedMs,60):choice,sameTime=thermalPick?.stamp===choice.stamp;
   frame.temperature2m[i]=sameTime?midPhaseNumber(thermal?.temperature_2m?.[thermalPick.index]):NaN;
   frame.relativeHumidity2m[i]=sameTime?midPhaseAmount(thermal?.relative_humidity_2m?.[thermalPick.index]):NaN;
   frame.weatherCode[i]=code;frame.precipitation[i]=precip;frame.rain[i]=rain;frame.snowfall[i]=snow;
   frame.snowfallHeight[i]=midPhaseNumber(get('snowfall_height'));frame.freezingLevelHeight[i]=midPhaseNumber(get('freezing_level_height'));frame.elevation[i]=midPhaseNumber(point?.elevation);
   phaseSourceByCell[i]='dwd-'+model.id;
   phaseValidTimeByCell[i]=choice.time;phaseRunByCell[i]=null;phaseIntervalMinutesByCell[i]=interval;
  }
 }
 if(phaseFetchBudget.denied)errors.push('Gemeinsames Phasen-Subrequest-/Zeitbudget erreicht; unbestätigte Zellen bleiben NoData');
 const usable=phaseSourceByCell.filter(Boolean).length;
 if(!usable){
  if(rateLimited){const stale=precipitationPhaseStale(centerLat,centerLon,roundedMs);if(stale)return{...stale,stale:true,targetTime:new Date(roundedMs).toISOString(),fallbackReason:'Open-Meteo-Minutenlimit: gekennzeichnetes frueheres Phasenfeld'}}
  throw new Error('Keine mit Originalmaske / Modelllauf / Feldzeit gepruefte Phasenzelle: '+errors.slice(0,3).join('; '));
 }
 const sourceCounts=Object.fromEntries(['dwd-icon-d2-ruc',...MID_ICON_PHASE_FALLBACKS.map(model=>'dwd-'+model.id)].map(id=>[id,phaseSourceByCell.filter(s=>s===id).length]));
 const gridSpacingKm=Math.round(Math.max(Math.abs((north-south)/(rows-1))*111.2,Math.abs((east-west)/(cols-1))*111.2*Math.max(.3,Math.cos(centerLat*Math.PI/180)))*10)/10;
 // Only original RUC cells carry authenticated per-cell model runs. Provider
 // metadata never certifies an individual Forecast API response's run.
 const verifiedRunAges=phaseRunByCell.filter(Boolean).map(midPhaseMs).filter(Number.isFinite).map(ms=>Math.max(0,(Date.now()-ms)/3600000));
 const verifiedModelAgeHours=verifiedRunAges.length?Math.round(Math.max(...verifiedRunAges)*100)/100:null;
 const data={modelId:'icon-phase-priority',modelLabel:'ICON-D2-RUC (Originale → Open-Meteo) → ICON-D2 → ICON-EU → ICON Global',targetTime:new Date(roundedMs).toISOString(),referenceTime:phaseRunByCell.find(Boolean),lats,lons,frame,phaseSourceByCell,phaseValidTimeByCell,phaseRunByCell,phaseIntervalMinutesByCell,sourceCounts,provider:'DWD-RUC-Originalzellen via MID Pages; ICON-D2-RUC/D2/EU/Global via Open-Meteo',phaseSource:sourceCounts['dwd-icon-d2-ruc']?ruc?.source:undefined,checkedAt:new Date().toISOString(),gridSpacingKm,coverage:usable+'/'+count+' gueltige Zellen; Maskenluecken bleiben NoData',rapidUpdate:sourceCounts['dwd-icon-d2-ruc']>0,native15:phaseIntervalMinutesByCell.includes(15),updateIntervalSeconds:undefined,modelAgeHours:verifiedModelAgeHours,candidateModels,requestBudget:{locations:count,batches,variables:8,modelPointRequests},phaseFetchBudget:{limit:phaseFetchBudget.limit,used:phaseFetchBudget.used,native:phaseFetchBudget.nativeUsed,lookup:phaseFetchBudget.lookupUsed,provider:phaseFetchBudget.providerUsed,denied:phaseFetchBudget.denied},sourceErrors:errors.slice(0,7),modelLimitWarning:rateLimited};
 rememberPrecipitationPhase(key,data);return data;
}

const METEOGRAM_LEVELS=[1000,975,950,925,900,850,800,700,600,500,400,300,250,200,150,100];
const METEOGRAM_MODELS=new Map([
 ['best_match',{label:'Best Match',hours:168}],
 ['dwd_icon_d2',{label:'DWD ICON-D2',hours:48}],
 ['knmi_harmonie_arome_europe',{label:'KNMI HARMONIE-AROME Europe · Rapid Update',hours:60}],
 ['ukmo_uk_deterministic_2km',{label:'UKMO UKV · Rapid Update',hours:48}],
 ['dwd_icon_eu',{label:'DWD ICON-EU',hours:120}],
 ['meteofrance_arpege_europe',{label:'Météo-France ARPEGE Europa',hours:96}],
 ['jma_msm',{label:'JMA MSM',hours:96}],
 ['jma_seamless',{label:'JMA Seamless',hours:168}],
 ['jma_gsm',{label:'JMA GSM',hours:168}],
 ['ecmwf_ifs',{label:'ECMWF IFS HRES',hours:168}],
 ['ncep_gfs025',{label:'NOAA GFS 0,25°',hours:168}],
 ['dwd_icon',{label:'DWD ICON Global',hours:180}]
]);
const METEOGRAM_SURFACE=['temperature_2m','relative_humidity_2m','pressure_msl','wind_speed_10m','wind_direction_10m','wind_gusts_10m','precipitation','rain','showers','snowfall','snow_depth','weather_code','cloud_cover','cloud_cover_low','freezing_level_height'];
const JMA_METEOGRAM_BBOX=[118,20,155,52];
function inJmaMeteogramArea(lat,lon){const[minLon,minLat,maxLon,maxLat]=JMA_METEOGRAM_BBOX;return lon>=minLon&&lon<=maxLon&&lat>=minLat&&lat<=maxLat}
function effectiveMeteogramModel(requested,lat,lon){return requested==='best_match'&&inJmaMeteogramArea(lat,lon)?'jma_seamless':requested}
function meteogramSurfaceVariables(model){if(!String(model).startsWith('jma_'))return METEOGRAM_SURFACE;const unsupported=new Set(['wind_gusts_10m','cape','lifted_index','convective_inhibition','sunshine_duration']);return METEOGRAM_SURFACE.filter(variable=>!unsupported.has(variable))}
const METEOGRAM_PROFILE=METEOGRAM_LEVELS.flatMap(level=>[`temperature_${level}hPa`,`relative_humidity_${level}hPa`,`cloud_cover_${level}hPa`,`wind_speed_${level}hPa`,`wind_direction_${level}hPa`,`geopotential_height_${level}hPa`]);
async function meteogramData(lat,lon,model,elevation,refresh=false){const meteogramTtl=refresh?0:900;
 const requested=METEOGRAM_MODELS.has(model)?model:'best_match',effective=effectiveMeteogramModel(requested,lat,lon)==='best_match'?'ecmwf_ifs':effectiveMeteogramModel(requested,lat,lon),modelConfig=METEOGRAM_MODELS.get(effective),forecastHours=requested==='best_match'?168:modelConfig?.hours??168,url=new URL('https://api.open-meteo.com/v1/forecast');url.searchParams.set('latitude',String(lat));url.searchParams.set('longitude',String(lon));if(Number.isFinite(elevation))url.searchParams.set('elevation',String(Math.max(-500,Math.min(9000,elevation))));url.searchParams.set('hourly',[...meteogramSurfaceVariables(effective),...METEOGRAM_PROFILE].join(','));url.searchParams.set('forecast_hours',String(forecastHours));url.searchParams.set('models',effective);url.searchParams.set('timezone','GMT');url.searchParams.set('timeformat','unixtime');url.searchParams.set('wind_speed_unit','kn');url.searchParams.set('precipitation_unit','mm');url.searchParams.set('temperature_unit','celsius');url.searchParams.set('cell_selection','nearest');
 const response=await fetch(url.toString(),{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:meteogramTtl,cacheEverything:true}}),text=await response.text();let data={};try{data=JSON.parse(text)}catch{}if(!response.ok||data?.error)throw new Error(data?.reason||data?.error||`Open-Meteo Meteogramm HTTP ${response.status}`);
 let meta=null;try{const metaResponse=await fetch(`https://api.open-meteo.com/data/${effective}/static/meta.json`,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:meteogramTtl,cacheEverything:true}});if(metaResponse.ok)meta=await metaResponse.json()}catch{}
 const initial=number(meta?.last_run_initialisation_time),available=number(meta?.last_run_availability_time),label=requested==='best_match'?`Best Match · ${modelConfig?.label||effective}`:modelConfig?.label;return{data,requestedModel:requested,effectiveModel:effective,modelLabel:label,forecastHours,runInitialisationTime:Number.isFinite(initial)?new Date(initial*1000).toISOString():undefined,runAvailabilityTime:Number.isFinite(available)?new Date(available*1000).toISOString():undefined,checkedAt:new Date().toISOString()};
}
function modelContourDomain(lat,lon){
 if(lat>=30&&lat<=72&&lon>=-30&&lon<=48)return{scope:'Europa',south:33,north:70,west:-23,east:45,rows:17,cols:25,model:'dwd_icon_eu',modelLabel:'DWD ICON-EU',fallbackModel:'dwd_icon',fallbackLabel:'DWD ICON Global'};
 if(lat>=15&&lat<=72&&lon>=-170&&lon<=-45)return{scope:'Nordamerika',south:20,north:68,west:-145,east:-52,rows:17,cols:25,model:'ncep_gfs025',modelLabel:'NOAA GFS 0,25°'};
 const latSpan=34,cos=Math.max(.35,Math.cos(lat*Math.PI/180)),lonSpan=Math.min(90,52/cos),south=Math.max(-80,lat-latSpan/2),north=Math.min(80,lat+latSpan/2),west=Math.max(-180,lon-lonSpan/2),east=Math.min(180,lon+lonSpan/2);return{scope:'Großregion',south,north,west,east,rows:17,cols:25,model:'dwd_icon',modelLabel:'DWD ICON Global'}
}

function synopticQuantile(values,q){const finite=values.filter(Number.isFinite).sort((a,b)=>a-b);if(!finite.length)return NaN;const pos=(finite.length-1)*clamp(q,0,1),lo=Math.floor(pos),hi=Math.ceil(pos),f=pos-lo;return finite[lo]*(1-f)+finite[hi]*f}
function synopticThetaEFrontalZones(thetaE,lats,lons){
 const dense=upsampleGrid(thetaE,lats,lons,2),field=dense.values,ys=dense.lats,xs=dense.lons,rows=field.length,cols=field[0]?.length||0;if(rows<5||cols<5)return[];
 const gradients=Array.from({length:rows},()=>Array(cols).fill(NaN)),finite=[];
 for(let row=1;row<rows-1;row++)for(let col=1;col<cols-1;col++){const west=field[row][col-1],east=field[row][col+1],north=field[row-1][col],south=field[row+1][col];if(![west,east,north,south].every(Number.isFinite))continue;const ewKm=distance(ys[row],xs[col-1],ys[row],xs[col+1])/1000,nsKm=distance(ys[row-1],xs[col],ys[row+1],xs[col])/1000;if(ewKm<1||nsKm<1)continue;const magnitude=Math.hypot((east-west)/ewKm*100,(south-north)/nsKm*100);gradients[row][col]=magnitude;finite.push(magnitude)}
 const threshold=Math.max(1.05,synopticQuantile(finite,.78));if(!Number.isFinite(threshold))return[];
 const active=new Set();for(let row=1;row<rows-1;row++)for(let col=1;col<cols-1;col++)if(Number.isFinite(gradients[row][col])&&gradients[row][col]>=threshold)active.add(`${row}:${col}`);
 const components=[];while(active.size){const seed=active.values().next().value;active.delete(seed);const queue=[seed],cells=[];while(queue.length){const key=queue.shift(),[row,col]=key.split(':').map(Number);cells.push({row,col,gradient:gradients[row][col]});for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const next=`${row+dr}:${col+dc}`;if(active.delete(next))queue.push(next)}}if(cells.length>=4)components.push(cells)}
 return components.map((cells,index)=>{const points=cells.map(cell=>({lat:ys[cell.row],lon:xs[cell.col],gradient:cell.gradient})),meanLat=points.reduce((sum,p)=>sum+p.lat,0)/points.length,meanLon=points.reduce((sum,p)=>sum+p.lon,0)/points.length,cos=Math.max(.35,Math.cos(meanLat*Math.PI/180)),cov=points.reduce((acc,p)=>{const y=p.lat-meanLat,x=(p.lon-meanLon)*cos;acc.xx+=x*x;acc.yy+=y*y;acc.xy+=x*y;return acc},{xx:0,yy:0,xy:0}),angle=.5*Math.atan2(2*cov.xy,cov.xx-cov.yy),dx=Math.cos(angle),dy=Math.sin(angle),ordered=points.slice().sort((a,b)=>(((a.lon-meanLon)*cos*dx+(a.lat-meanLat)*dy)-((b.lon-meanLon)*cos*dx+(b.lat-meanLat)*dy))),line=smoothPath(ordered.map(p=>[p.lat,p.lon]),2),gradient=points.reduce((sum,p)=>sum+p.gradient,0)/points.length,lengthKm=line.length>1?line.slice(1).reduce((sum,p,i)=>sum+distance(line[i][0],line[i][1],p[0],p[1])/1000,0):0,score=clamp(Math.round(42+(gradient-threshold)*17+Math.min(28,lengthKm/28)),35,92);return{type:'frontal-zone',score,gradientKPer100Km:Number(gradient.toFixed(1)),line,basis:'θe 850 hPa',index}}).filter(item=>item.line.length>=4&&item.line.length<900).sort((a,b)=>b.score-a.score).slice(0,4).map(({index,...item})=>item)
}
async function modelContoursFallback(lat,lon){
 const domain=modelContourDomain(lat,lon),{rows,cols,south,north,west,east}=domain,lats=Array.from({length:rows},(_,index)=>north-index*(north-south)/(rows-1)),lons=Array.from({length:cols},(_,index)=>west+index*(east-west)/(cols-1));
 const fetchGrid=async(model,modelLabel)=>{
  // Mehrere Rasterzeilen pro Open-Meteo-Anfrage reduzieren die Latenz der
  // 17×25-Synoptikmatrix deutlich. Die Punktreihenfolge bleibt zeilenweise,
  // sodass Konturen und Beschriftungen unverändert deterministisch bleiben.
  const rowsPerRequest=4,fetchRows=async(start,count)=>{const latitudes=[],longitudes=[];for(let row=start;row<start+count;row++)for(let col=0;col<cols;col++){latitudes.push(lats[row].toFixed(4));longitudes.push(lons[col].toFixed(4))}const url=new URL('https://api.open-meteo.com/v1/forecast');url.searchParams.set('latitude',latitudes.join(','));url.searchParams.set('longitude',longitudes.join(','));url.searchParams.set('hourly','pressure_msl,geopotential_height_500hPa,temperature_850hPa,relative_humidity_850hPa');url.searchParams.set('past_hours','2');url.searchParams.set('forecast_hours','5');url.searchParams.set('models',model);url.searchParams.set('timezone','GMT');url.searchParams.set('cell_selection','nearest');const response=await fetch(url.toString(),{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:1800,cacheEverything:true}}),text=await response.text();let payload={};try{payload=JSON.parse(text)}catch{}if(!response.ok||payload?.error)throw new Error(payload?.reason||payload?.error||`Open-Meteo Modelllinien HTTP ${response.status}`);const points=openMeteoRows(payload),expected=count*cols;if(points.length!==expected)throw new Error(`Open-Meteo lieferte ${points.length} statt ${expected} Rasterpunkte für Zeilen ${start+1}–${start+count}.`);if(points.some(point=>point?.error||!point?.hourly))throw new Error(`Open-Meteo lieferte unvollständige Modelllinien für Zeilen ${start+1}–${start+count}.`);return points};
  const chunks=[];for(let start=0;start<rows;start+=rowsPerRequest)chunks.push([start,Math.min(rowsPerRequest,rows-start)]);const batches=await Promise.all(chunks.map(([start,count])=>fetchRows(start,count)));return{points:batches.flat(),model,modelLabel}
 };
 let selected,primaryError='';try{selected=await fetchGrid(domain.model,domain.modelLabel)}catch(error){primaryError='Wetterquelle vorübergehend nicht verfügbar.';if(!domain.fallbackModel)throw error;selected=await fetchGrid(domain.fallbackModel,domain.fallbackLabel)}
 const points=selected.points,times=points[0]?.hourly?.time||[],frames=[];
 for(let ti=0;ti<times.length;ti++){const pressure=Array.from({length:rows},()=>Array(cols).fill(NaN)),height=Array.from({length:rows},()=>Array(cols).fill(NaN)),thetaE=Array.from({length:rows},()=>Array(cols).fill(NaN));for(let pi=0;pi<points.length;pi++){const row=Math.floor(pi/cols),col=pi%cols;pressure[row][col]=weatherGridHourlyValue(points[pi],'pressure_msl',ti,stamp)??NaN;height[row][col]=number(points[pi]?.hourly?.geopotential_height_500hPa?.[ti])??NaN;const t850=weatherGridHourlyValue(points[pi],'temperature_850hPa',ti,stamp),rh850=weatherGridHourlyValue(points[pi],'relative_humidity_850hPa',ti,stamp);thetaE[row][col]=Number.isFinite(t850)&&Number.isFinite(rh850)?equivalentPotentialTemperature850(t850,rh850):NaN}const stamp=safeDate(times[ti]);if(!stamp)continue;const isobarStep=pressureContourStep(pressure,lats,lons),frontalZones=synopticThetaEFrontalZones(thetaE,lats,lons);frames.push({time:stamp,isobarStep,isoheightStepGpdm:8,isobars:contourSegments(pressure,lats,lons,isobarStep),isoheights:contourSegments(height,lats,lons,80,35),centers:pressureCenters(pressure,lats,lons),frontalZones})}
 if(!frames.length)throw new Error('Open-Meteo lieferte keine auswertbaren Modelllinien.');return{frames,provider:'Open-Meteo',model:selected.modelLabel,resolutionNote:`${domain.scope} · einheitliches ${selected.modelLabel} · ${rows}×${cols} Stützraster, bilinear verdichtet und geglättet`,grid:{rows,cols,latSpan:north-south,lonSpan:east-west,scope:domain.scope,bounds:{south,north,west,east}},contours:{isobars:'dynamisch 1/2/4 hPa nach Druckgradient; Zielabstand ungefähr 100 km',isoheights:'8 gpdm · geglättete MID-Vektoren',fronts:'modell-diagnostische Frontalzonen aus θe-Gradient 850 hPa; typisierte Fronten nur bei zusätzlicher Mehrparametersignatur'},fallback:primaryError?{from:domain.modelLabel,to:selected.modelLabel,reason:primaryError}:undefined,checkedAt:new Date().toISOString()};
}
const SYNOPTIC_WMS_PRODUCTS={isobars:{layer:'dwd:Icon_reg025_fd_sl_PMSL',style:'icon_reg025_fd_sl_pmsl_wmc_isoline_label'},isoheights:{layer:'dwd:Icon_reg025_fd_pl_GH',style:'icon_reg025_fd_pl_gh_wmc_isoline_label',elevation:500}};
function synopticWmsMetadata(xml,now=Date.now()){
 const products=Object.values(SYNOPTIC_WMS_PRODUCTS),times=[],runs=[];
 for(const product of products){
  if(!hasWmsLayer(xml,product.layer))throw new Error(`DWD-Synoptik fehlt: ${product.layer}`);
  const block=xmlLayerBlock(xml,product.layer)||xmlLayerBlock(xml,product.layer.replace(/^dwd:/,''));
  if(!block.includes(`<Name>${product.style}</Name>`))throw new Error('Beschrifteter DWD-Linienstil fehlt.');
  if(product.elevation&&!dwdElevationsFromCapabilities(xml,product.layer).includes(product.elevation))throw new Error('500-hPa-Druckfläche fehlt.');
  times.push(dwdTimesFromCapabilities(xml,product.layer).filter(t=>t>=now-2*3600000&&t<=now+3*3600000));
  runs.push(dwdDimensionTimesFromCapabilities(xml,product.layer,'reference_time').filter(t=>t<=now&&t>=now-24*3600000));
 }
 const common=times[0].filter(t=>times[1].includes(t)),run=runs[0].filter(t=>runs[1].includes(t)).at(-1);
 if(!common.length||!Number.isFinite(run))throw new Error('Keine gemeinsame gültige DWD-Synoptikzeit mit aktuellem Modelllauf.');
 return{frames:common.filter(time=>time>=run).map(time=>({time:new Date(time).toISOString(),isobars:[],isoheights:[]})),wms:{...SYNOPTIC_WMS_PRODUCTS,referenceTime:new Date(run).toISOString()},provider:'Deutscher Wetterdienst · WMS',model:'DWD ICON Global',resolutionNote:'Vorgefertigte beschriftete DWD-Linien · Isobaren und 500-hPa-Isohypsen · gleicher ICON-Lauf',checkedAt:new Date(now).toISOString()};
}
const synopticMetadataCache={value:null,expires:0,pending:null};
async function modelContours(lat,lon,forceGrid=false){
 if(forceGrid)return modelContoursFallback(lat,lon);
 try{
  if(synopticMetadataCache.value&&synopticMetadataCache.expires>Date.now())return synopticMetadataCache.value;
  if(!synopticMetadataCache.pending)synopticMetadataCache.pending=firstWmsCapabilities(DWD_RADAR_WMS_BASES,'DWD Synoptik').then(xml=>{const value=synopticWmsMetadata(xml);if(!value.frames.length)throw new Error('Kein aktueller DWD-Zeitstand');synopticMetadataCache.value=value;synopticMetadataCache.expires=Date.now()+10*60000;return value}).finally(()=>{synopticMetadataCache.pending=null});
  return await synopticMetadataCache.pending;
 }catch(error){const data=await modelContoursFallback(lat,lon);return{...data,fallback:{from:'DWD WMS',to:data.model,reason:'Wetterquelle vorübergehend nicht verfügbar.'}}}
}
const GEOMET_WEATHER_WMS='https://geo.weather.gc.ca/geomet';
const WEATHER_MAP_LAYER_CONFIG=new Map([
 ['GDPS_15km_TotalCloudCover',{forecast:true,provider:'geomet',fillStyles:['CLOUD','CLOUD-50','CloudCover_50-100Pct_Dis']}],
 ['GDPS_15km_PrecipType-Instant',{forecast:true,categorical:true,provider:'geomet',fillStyles:['INSTPRECIPITATIONTYPE','INSTPRECIPITATIONTYPE-FR']}],
 ['dwd:Icon-d2_reg002_fd_sl_QFF',{forecast:true}],
 ['dwd:Icon-d2_reg002_fd_gl_T',{forecast:true,elevation:true}],
 ['dwd:Icon-d2_reg002_fd_sl_TOTPREC01H',{forecast:true}],
 ['dwd:Icon-d2_reg002_fd_sl_TOTPREC03H',{forecast:true}],
 ['dwd:Icon-d2_reg002_fd_sl_UV10M',{forecast:true}],
 ['dwd:Icon-d2_reg002_fd_sl_WW',{forecast:true}],
 ['dwd:Icon-eu_reg00625_fd_sl_QFF',{forecast:true}],
 ['dwd:Icon-eu_reg00625_fd_gl_T',{forecast:true,elevation:true}],
 ['dwd:Icon-eu_reg00625_fd_sl_TOTPREC01H',{forecast:true}],
 ['dwd:Icon-eu_reg00625_fd_sl_TOTPREC03H',{forecast:true}],
 ['dwd:Icon-eu_reg00625_fd_sl_TOTPREC12H',{forecast:true}],
 ['dwd:Icon-eu_reg00625_fd_sl_TOTPREC24H',{forecast:true}],
 ['dwd:Icon-eu_reg00625_fd_sl_TOTPREC',{forecast:true}],
 ['dwd:Icon-eu_reg00625_fd_sl_TOTSNOW',{forecast:true}],
 ['dwd:Icon-eu_reg00625_fd_sl_WW',{forecast:true}],
 ['dwd:Icon_reg025_fd_sl_PMSL',{forecast:true}],
 ['dwd:Icon_reg025_fd_sl_T2M',{forecast:true}],
 ['dwd:Icon_reg025_fd_sl_TOTPREC',{forecast:true}],
 ['dwd:Icon_reg025_fd_sl_TOTPREC03H',{forecast:true}],
 ['dwd:Icon_reg025_fd_sl_TOTPREC06H',{forecast:true}],
 ['dwd:Icon_reg025_fd_sl_TOTPREC12H',{forecast:true}],
 ['dwd:Icon_reg025_fd_sl_TOTPREC24H',{forecast:true}],
 ['dwd:Icon_reg025_fd_sl_UV10M',{forecast:true}],
 ['dwd:Icon_reg025_fd_sl_WW',{forecast:true}],
 ['dwd:Icon_reg025_fd_pl_GH',{forecast:true,elevation:true}],
 ['dwd:Icon_reg025_fd_pl_T',{forecast:true,elevation:true}],
 ['dwd:Icon_reg025_fd_pl_RELHUM',{forecast:true,elevation:true}],
 ['dwd:Icon_reg025_fd_pl_UV',{forecast:true,elevation:true}],
 ['dwd:Icon_reg025_fd_pl_OMEGA',{forecast:true,elevation:true}],
 ['dwd:Icon-eps_reg025_fd_sl_PMSL',{forecast:true}],
 ['dwd:Icon-eps_reg025_fd_pl_GH',{forecast:true,elevation:true}],
 ['dwd:Icon-eps_reg025_fd_pl_TA',{forecast:true,elevation:true}],
 ['dwd:Icon-eps_reg025_fd_pl_SP',{forecast:true,elevation:true}],
 ['dwd:Icon-eps_reg025_fd_pl_SP10M',{forecast:true}],
 ['dwd:Icon-eps_reg025_fd_sl_TOTPREC24H',{forecast:true}],
 ['dwd:Icon-eps_reg025_fd_sl_VMAX10M12H',{forecast:true}],
 ['dwd:Aicon_reg025_fd_sl_PMSL',{forecast:true}],
 ['dwd:Aicon_reg025_fd_sl_T',{forecast:true}],
 ['dwd:Aicon_reg025_fd_sl_TOTPREC',{forecast:true}],
 ['dwd:Aicon_reg025_fd_sl_TOTPREC06H',{forecast:true}],
 ['dwd:Aicon_reg025_fd_sl_UV10M',{forecast:true}],
 ['dwd:Aicon_reg025_fd_sl_WW',{forecast:true}],
 ['dwd:Autowarn_Analyse',{forecast:false}],
 ['dwd:Autowarn_Vorhersage',{forecast:true,shortRange:true}],
 ['dwd:Gewitterzellen',{forecast:false}],
 ['dwd:Gewittercluster',{forecast:false}],
 ['dwd:NCEW_EU',{forecast:true,shortRange:true}]
]);
const WMS_ALLOWED_LAYERS={
 dwd:new Set([...DWD_RADAR_LAYERS,'dwd:Blitzdichte','dwd:NCEW_EU','dwd:Warnungen_Gemeinden_vereinigt',...[...WEATHER_MAP_LAYER_CONFIG.keys()].filter(layer=>WEATHER_MAP_LAYER_CONFIG.get(layer).provider!=='geomet'),...SATELLITE_DAY_CANDIDATES.filter(item=>item.provider==='dwd').map(item=>item.layer),...SATELLITE_IR_CANDIDATES.filter(item=>item.provider==='dwd').map(item=>item.layer)]),
 eumetsat:new Set(['mtg_fd:li_afa',...SATELLITE_DAY_CANDIDATES.filter(item=>item.provider==='eumetsat').map(item=>item.layer),...SATELLITE_IR_CANDIDATES.filter(item=>item.provider==='eumetsat').map(item=>item.layer),...SATELLITE_PRECIP_CANDIDATES.map(item=>item.layer)])
};

function limitedWeatherMapTimes(times,config,now=Date.now()){const minimum=now-(config?.observed?18:36)*3600000,maximum=now+(config?.shortRange?3:config?.forecast?200:2)*3600000,filtered=[...new Set((times||[]).filter(Number.isFinite).filter(value=>value>=minimum&&value<=maximum))].sort((a,b)=>a-b);if(filtered.length<=260)return filtered;const step=Math.ceil(filtered.length/260),sampled=filtered.filter((_,index)=>index%step===0);if(sampled.at(-1)!==filtered.at(-1))sampled.push(filtered.at(-1));return sampled.slice(-260)}
function weatherMapStylesFromCapabilities(xml,layer){
 const block=xmlLayerBlock(xml,layer)||xmlLayerBlock(xml,layer.replace(/^dwd:/,''));
 return [...block.matchAll(/<Style\b[^>]*>([\s\S]*?)<\/Style>/gi)].flatMap(match=>{
  const name=match[1].match(/<Name>\s*([^<]+)\s*<\/Name>/i)?.[1]?.trim(),title=match[1].match(/<Title>\s*([^<]+)\s*<\/Title>/i)?.[1]?.trim();
  return name&&/^[a-zA-Z0-9_:.-]{1,180}$/.test(name)?[{name,title:title||name}]:[];
 });
}
// Query current provider catalogues once per provider, not once per map product.
// An upstream failure leaves its products unchecked; it never declares them absent.
async function weatherMapCatalogAvailability(){
 const checkedAt=new Date().toISOString(),layers={},providers={};
 const targets=[
  {id:'dwd',read:()=>firstWmsCapabilities(DWD_RADAR_WMS_BASES,'DWD Wetterkarten')},
  {id:'geomet',read:async()=>{
   const response=await fetchWithDeadline(GEOMET_WEATHER_WMS+'?service=WMS&version=1.3.0&request=GetCapabilities',{headers:{Accept:'application/xml,text/xml'}},12000);
   if(!response.ok)throw new Error('GeoMet WMS-Katalog nicht erreichbar');
   const xml=await response.text();if(xml.length>2000000)throw new Error('GeoMet WMS-Katalog über Größenlimit');
   return xml;
  }}
 ];
 await Promise.all(targets.map(async provider=>{
  try{
   const xml=await provider.read();
   if(!xml||(!xml.includes('<WMS_Capabilities')&&!xml.includes('<WMT_MS_Capabilities')))throw new Error('Ungültiges WMS-Capabilities-Dokument');
   for(const [layer,config] of WEATHER_MAP_LAYER_CONFIG){
    if((config.provider==='geomet'?'geomet':'dwd')!==provider.id)continue;
    if(!hasWmsLayer(xml,layer)){layers[layer]={status:'absent'};continue}
    const times=limitedWeatherMapTimes(dwdTimesFromCapabilities(xml,layer),config);
    const runs=dwdDimensionTimesFromCapabilities(xml,layer,'reference_time').filter(Number.isFinite);
    const elevations=config.elevation?dwdElevationsFromCapabilities(xml,layer):[];
    layers[layer]={status:'listed',timeCount:times.length,referenceCount:runs.length,elevationCount:elevations.length,
     ...(times.length?{latestTime:new Date(times.at(-1)).toISOString()}:{})};
   }
   providers[provider.id]='verified';
  }catch{providers[provider.id]='unchecked';for(const [layer,config] of WEATHER_MAP_LAYER_CONFIG)if((config.provider==='geomet'?'geomet':'dwd')===provider.id)delete layers[layer]}
 }));
 return{schema:'mid.weather-map-catalog.v1',layers,providers,checkedAt};
}
async function weatherMapMetadata(request){
 const url=new URL(request.url),layer=String(url.searchParams.get('layer')||'').trim(),config=WEATHER_MAP_LAYER_CONFIG.get(layer);if(!config)throw new Error('Nicht freigegebener Wetterkarten-Layer');
 const xml=config.provider==='geomet'?await fetchWithDeadline(`${GEOMET_WEATHER_WMS}?service=WMS&version=1.3.0&request=GetCapabilities&layer=${encodeURIComponent(layer)}`,{headers:{Accept:'application/xml,text/xml'}},12000).then(async response=>{if(!response.ok)throw new Error('GeoMet-Katalog nicht erreichbar');const text=await response.text();if(text.length>2000000)throw new Error('GeoMet-Katalog zu groß');return text}):await firstWmsCapabilities(DWD_RADAR_WMS_BASES,'DWD Wetterkarten');if(!hasWmsLayer(xml,layer))throw new Error(`DWD-WMS-Layer derzeit nicht verfügbar: ${layer}`);
 const times=limitedWeatherMapTimes(dwdTimesFromCapabilities(xml,layer),config),referenceTimes=dwdDimensionTimesFromCapabilities(xml,layer,'reference_time').filter(value=>value>=Date.now()-96*3600000&&value<=Date.now()+12*3600000).slice(-12),elevations=config.elevation?dwdElevationsFromCapabilities(xml,layer):[];
 const pointSpec=weatherMapPointSpec(layer),queryable=/^<Layer\b[^>]*\bqueryable=["']1["']/i.test((xmlLayerBlock(xml,layer)||xmlLayerBlock(xml,layer.replace(/^dwd:/,''))).trim());
 return{layer,styles:weatherMapStylesFromCapabilities(xml,layer).map(style=>config.provider==='geomet'&&config.fillStyles?.includes(style.name)?{...style,rendering:'fill'}:style),times:times.map(value=>new Date(value).toISOString()),referenceTimes:referenceTimes.map(value=>new Date(value).toISOString()),elevations,...(queryable&&pointSpec?{pointUnit:pointSpec.unit}:{}),provider:config.provider==='geomet'?'ECCC · GeoMet':'Deutscher Wetterdienst · WMS',checkedAt:new Date().toISOString()}
}
// Scalar fields verified against DWD GetFeatureInfo and provider legends.
// Wind vectors, probabilities and categorical/symbol images are not guessed.
function weatherMapPointSpec(layer){
 if(!WEATHER_MAP_LAYER_CONFIG.has(layer))return null;
 if(/_(?:T2M|T)$/.test(layer))return{unit:'°C',property:/^Temperature_(?:height_level_above_ground|isobaric_level)$/,minimum:-100,maximum:70};
 if(/_(?:QFF|PMSL)$/.test(layer))return{unit:'hPa',property:/^Pressure_reduced_to_MSL_mean_sea_level$/,minimum:800,maximum:1100};
 if(/_TOTPREC(?:\d\dH)?$/.test(layer))return{unit:'mm',property:/^Total_precipitation(?:-\d+h)?_ground_or_water_surface$/,minimum:0,maximum:6500};
 return null;
}
async function weatherMapPointResponse(request){
 const url=new URL(request.url),layer=url.searchParams.get('layer')||'',spec=weatherMapPointSpec(layer),config=WEATHER_MAP_LAYER_CONFIG.get(layer),lat=Number(url.searchParams.get('lat')),lon=Number(url.searchParams.get('lon')),time=url.searchParams.get('time'),reference=url.searchParams.get('reference_time'),elevation=url.searchParams.get('elevation'),now=Date.now();
 const unavailable=(status=200)=>json({available:false,value:null,version:WORKER_VERSION},status,{'cache-control':'no-store'});
 if(!spec||!url.searchParams.has('lat')||!url.searchParams.has('lon')||!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>85||Math.abs(lon)>180)return unavailable(400);
 const timeMs=Date.parse(time||''),referenceMs=Date.parse(reference||'');
 if(!Number.isFinite(timeMs)||timeMs<now-48*3600000||timeMs>now+204*3600000||!Number.isFinite(referenceMs)||referenceMs<now-120*3600000||referenceMs>now+12*3600000||timeMs<referenceMs)return unavailable(400);
 if((config?.elevation&&(elevation===null||!Number.isFinite(Number(elevation))||Number(elevation)<0||Number(elevation)>1200))||(!config?.elevation&&elevation!==null))return unavailable(400);
 const attempt=async base=>{
  const upstream=new URL(base),name=dwdLayerForEndpoint(layer,base);
  const params={service:'WMS',request:'GetFeatureInfo',version:'1.1.1',layers:name,query_layers:name,styles:'',srs:'EPSG:4326',bbox:`${lon-.01},${lat-.01},${lon+.01},${lat+.01}`,width:'101',height:'101',x:'50',y:'50',format:'image/png',info_format:'application/json',feature_count:'1',time,dim_reference_time:reference,...(elevation!==null?{elevation}:{})};
  for(const[key,value]of Object.entries(params))upstream.searchParams.set(key,value);
  const response=await fetchWithDeadline(upstream.toString(),{headers:{Accept:'application/json'},cache:'no-store'},6000);
  if(!response.ok||!String(response.headers.get('content-type')||'').includes('json')){await response.body?.cancel();throw new Error('Punktwert nicht verfügbar')}
  const reader=response.body?.getReader();if(!reader)throw new Error('Leerer Punktwert');let size=0;const chunks=[],timer=setTimeout(()=>reader.cancel().catch(()=>{}),6000);
  try{for(;;){const{done,value}=await reader.read();if(done)break;size+=value.length;if(size>65536){await reader.cancel();throw new Error('Zu große Punktantwort')}chunks.push(value)}}finally{clearTimeout(timer);reader.releaseLock()}
  const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}
  const body=JSON.parse(new TextDecoder().decode(bytes)),properties=body.features?.length===1?body.features[0]?.properties:null;
  if(!properties||Date.parse(properties.TIME)!==timeMs||Date.parse(properties.REFERENCE_TIME)!==referenceMs||(elevation!==null&&Number(properties.ELEVATION)!==Number(elevation)))throw new Error('Punktwert gehört nicht zum gewählten Termin/Lauf');
  const values=Object.entries(properties).filter(([key,value])=>spec.property.test(key)&&typeof value==='number'&&Number.isFinite(value)&&value>=spec.minimum&&value<=spec.maximum);
  if(values.length!==1)throw new Error('Kein verifizierter Skalarwert');
  return{available:true,value:values[0][1],unit:spec.unit,layer,time,referenceTime:reference,elevation:elevation===null?undefined:Number(elevation),latitude:lat,longitude:lon};
 };
 try{return json({...await Promise.any(DWD_RADAR_WMS_BASES.map(attempt)),version:WORKER_VERSION},200,{'cache-control':'no-store'})}catch{return unavailable()}
}
async function weatherMapWmsResponse(request){
 const url=new URL(request.url),provider=String(url.searchParams.get('provider')||'dwd').toLowerCase();if(!['dwd','geomet'].includes(provider))return json({error:'Ungültiger Wetterkarten-Provider',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 const layers=String(url.searchParams.get('layers')||'').split(',').map(value=>value.trim()).filter(Boolean);if(layers.length!==1||!WEATHER_MAP_LAYER_CONFIG.has(layers[0]))return json({error:'Nicht freigegebener Wetterkarten-Layer',version:WORKER_VERSION},400,{'cache-control':'no-store'});const config=WEATHER_MAP_LAYER_CONFIG.get(layers[0]);if((config.provider||'dwd')!==provider)return json({error:'Provider passt nicht zum freigegebenen Layer',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 const requestedTime=url.searchParams.get('time'),requestedMs=requestedTime?Date.parse(requestedTime):NaN;if(requestedTime&&!Number.isFinite(requestedMs))return json({error:'Ungültiger Wetterkarten-Zeitpunkt',version:WORKER_VERSION},400,{'cache-control':'no-store'});if(provider==='geomet'&&Number.isFinite(requestedMs)&&requestedMs%1000!==0)return json({error:'GeoMet benötigt volle UTC-Sekunden',version:WORKER_VERSION},400,{'cache-control':'no-store'});if(Number.isFinite(requestedMs)){const now=Date.now(),minimum=now-(config?.observed?24:48)*3600000,maximum=now+(config?.shortRange?4:config?.forecast?204:3)*3600000;if(requestedMs<minimum||requestedMs>maximum)return json({error:'Der Wetterkarten-Zeitpunkt liegt außerhalb des zulässigen Produktfensters.',version:WORKER_VERSION},409,{'cache-control':'no-store'})}
 const elevation=url.searchParams.get('elevation');if(elevation!==null&&(!config?.elevation||!Number.isFinite(Number(elevation))||Number(elevation)<0||Number(elevation)>1200))return json({error:'Ungültige Druckfläche',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 const reference=url.searchParams.get('dim_reference_time');if(reference){const referenceMs=Date.parse(reference);if(!Number.isFinite(referenceMs)||referenceMs<Date.now()-120*3600000||referenceMs>Date.now()+12*3600000||provider==='geomet'&&referenceMs%1000!==0)return json({error:'Ungültiger Modelllauf-Zeitpunkt',version:WORKER_VERSION},400,{'cache-control':'no-store'})}
 const allowed=new Set(['service','request','version','layers','styles','format','transparent','crs','srs','bbox','width','height','time','elevation','dim_reference_time','exceptions','bgcolor','tiled']);
 const attempt=async base=>{const upstream=new URL(base);for(const[key,value]of url.searchParams){const normalized=key.toLowerCase();if(!allowed.has(normalized))continue;const outgoing=normalized==='layers'?String(value).split(',').map(layer=>dwdLayerForEndpoint(layer,base)).join(','):provider==='geomet'&&['time','dim_reference_time'].includes(normalized)?new Date(Date.parse(value)).toISOString().replace(/\.000Z$/,'Z'):value;upstream.searchParams.set(normalized,outgoing)}if(provider==='geomet')upstream.searchParams.set('interpolation',layers.some(layer=>WEATHER_MAP_LAYER_CONFIG.get(layer)?.categorical)?'false':'true');if(!upstream.searchParams.has('service'))upstream.searchParams.set('service','WMS');if(!upstream.searchParams.has('request'))upstream.searchParams.set('request','GetMap');if(String(upstream.searchParams.get('request')).toLowerCase()==='getlegendgraphic'){upstream.searchParams.set('layer',dwdLayerForEndpoint(layers[0],base));upstream.searchParams.set('style',url.searchParams.get('styles')||'');upstream.searchParams.delete('layers');upstream.searchParams.delete('styles')}const response=await fetchWithDeadline(upstream.toString(),{headers:{Accept:'image/png,image/webp,image/jpeg,*/*','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`,'Cache-Control':'no-cache'},cache:'no-store'},9000),type=String(response.headers.get('content-type')||'').toLowerCase();if(!response.ok)throw new Error(`${new URL(base).hostname}${new URL(base).pathname} HTTP ${response.status}`);if(!type.startsWith('image/')){await response.body?.cancel().catch(()=>undefined);throw new Error(`WMS_UPSTREAM_CONTENT_TYPE_${response.status}`)}return{response,type,base}};
 try{const{response,type,base}=await Promise.any((provider==='geomet'?[GEOMET_WEATHER_WMS]:DWD_RADAR_WMS_BASES).map(attempt));return new Response(response.body,{status:200,headers:{'content-type':type,'access-control-allow-origin':'*','cache-control':'public, max-age=120, stale-while-revalidate=300','x-mid-wms-provider':provider,'x-mid-wms-layer':layers[0],'x-mid-wms-endpoint':new URL(base).pathname,'x-mid-worker-version':WORKER_VERSION}})}catch{return new Response('Wetterkarte derzeit nicht verfügbar.',{status:502,headers:{'content-type':'text/plain; charset=utf-8','access-control-allow-origin':'*','cache-control':'no-store','x-mid-worker-version':WORKER_VERSION}})}
}

/** Validate bounded OGC WMS GetMap syntax before any upstream fetch.
 * This only admits request geometry; it never proves weather/source coverage. */
function compositeWmsRequestGeometryError(url){
 const protectedKeys=new Set(['service','request','version','provider','layers','styles','format','transparent','crs','srs','bbox','width','height','time','elevation','dim_reference_time','exceptions','bgcolor','tiled']);
 const values=new Map();
 for(const [name,value]of url.searchParams){
  const key=name.toLowerCase();
  if(!protectedKeys.has(key))continue;
  if(values.has(key))return'DUPLICATE_WMS_PARAMETER';
  values.set(key,value);
 }
 if(values.has('service')&&String(values.get('service')).toUpperCase()!=='WMS')return'INVALID_WMS_SERVICE';
 if(values.has('request')&&String(values.get('request')).toLowerCase()!=='getmap')return'INVALID_WMS_OPERATION';
 const version=values.get('version');
 if(version&&version!=='1.1.1'&&version!=='1.3.0')return'INVALID_WMS_VERSION';
 const rawWidth=values.get('width'),rawHeight=values.get('height');
 if(!/^\d{1,4}$/.test(rawWidth||'')||!/^\d{1,4}$/.test(rawHeight||''))return'INVALID_WMS_PIXELS';
 const width=Number(rawWidth),height=Number(rawHeight);
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||
    width>4096||height>4096||width*height>8388608)return'WMS_PIXEL_BUDGET';
 const rawBbox=values.get('bbox');
 if(typeof rawBbox!=='string'||rawBbox.length>160)return'INVALID_WMS_BBOX';
 const parts=rawBbox.split(',');
 if(parts.length!==4||parts.some(value=>!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?$/.test(value.trim())))return'INVALID_WMS_BBOX';
 const [west,south,east,north]=parts.map(Number);
 if(![west,south,east,north].every(Number.isFinite)||west>=east||south>=north||
    [west,south,east,north].some(value=>Math.abs(value)>100000000))return'INVALID_WMS_BBOX';
 return'';
}
async function compositeWmsResponse(request){
 const url=new URL(request.url),paramsByKey=new Map([...url.searchParams].map(([name,value])=>[name.toLowerCase(),value])),provider=String(paramsByKey.get('provider')||'').toLowerCase(),bases=provider==='dwd'?DWD_RADAR_WMS_BASES:provider==='eumetsat'?[EUMETSAT_WMS]:[];
 if(!bases.length)return json({error:'Ungültiger WMS-Provider',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 const layers=String(paramsByKey.get('layers')||'').split(',').map(value=>value.trim()).filter(Boolean),allowedLayers=WMS_ALLOWED_LAYERS[provider];
 if(!layers.length||layers.some(layer=>!allowedLayers?.has(layer)))return json({error:'Nicht freigegebener WMS-Layer',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 const requestedTime=paramsByKey.get('time'),requestedMs=requestedTime?Date.parse(requestedTime):NaN;if(requestedTime&&!Number.isFinite(requestedMs))return json({error:'Ungültiger WMS-Zeitpunkt',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 if(Number.isFinite(requestedMs)){const now=Date.now(),isRadar=layers.some(layer=>DWD_RADAR_LAYERS.includes(layer)),isSynoptic=layers.every(layer=>Object.values(SYNOPTIC_WMS_PRODUCTS).some(product=>product.layer===layer)),isLightning=layers.some(layer=>layer==='dwd:Blitzdichte'||layer==='mtg_fd:li_afa'),isSatellitePrecip=layers.some(layer=>SATELLITE_PRECIP_CANDIDATES.some(item=>item.layer===layer)),isDwdSatellite=provider==='dwd'&&layers.some(layer=>SATELLITE_DAY_CANDIDATES.concat(SATELLITE_IR_CANDIDATES).some(item=>item.layer===layer)),minimum=now-(isRadar?70:isLightning?135:isSatellitePrecip?195:isDwdSatellite?240:195)*60000,maximum=now+(isRadar?125:isSynoptic?180:15)*60000;if(requestedMs<minimum||requestedMs>maximum)return json({error:'Der angeforderte WMS-Zeitpunkt liegt außerhalb des zulässigen Live-/Nowcast-Fensters.',version:WORKER_VERSION,serverTime:new Date(now).toISOString()},409,{'cache-control':'no-store'})}
 const allowed=new Set(['service','request','version','layers','styles','format','transparent','crs','srs','bbox','width','height','time','elevation','dim_reference_time','exceptions','bgcolor','tiled']);
 const requestGeometryError=compositeWmsRequestGeometryError(url);
 if(requestGeometryError)return json({error:requestGeometryError,version:WORKER_VERSION},400,{'cache-control':'no-store'});
 const attempt=async base=>{const upstream=new URL(base);for(const[key,value]of url.searchParams){const normalized=key.toLowerCase();if(!allowed.has(normalized))continue;const outgoing=provider==='dwd'&&normalized==='layers'?String(value).split(',').map(layer=>dwdLayerForEndpoint(layer,base)).join(','):value;upstream.searchParams.set(normalized,outgoing)}if(!upstream.searchParams.has('service'))upstream.searchParams.set('service','WMS');if(!upstream.searchParams.has('request'))upstream.searchParams.set('request','GetMap');const response=await fetchWithDeadline(upstream.toString(),{headers:{Accept:'image/png,image/webp,image/jpeg,*/*','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`,'Cache-Control':'no-cache'},cache:'no-store'},7000),type=String(response.headers.get('content-type')||'').toLowerCase();if(!response.ok)throw new Error(`${new URL(base).hostname}${new URL(base).pathname} HTTP ${response.status}`);if(!type.startsWith('image/')){await response.body?.cancel().catch(()=>undefined);throw new Error(`WMS_UPSTREAM_CONTENT_TYPE_${response.status}`)}return{response,type,base}};
 try{const{response,type,base}=await Promise.any(bases.map(attempt));return new Response(response.body,{status:200,headers:{'content-type':type,'access-control-allow-origin':'*','cache-control':'no-store, no-cache, must-revalidate','pragma':'no-cache','expires':'0','x-mid-wms-provider':provider,'x-mid-wms-layer':layers.join(','),'x-mid-wms-endpoint':new URL(base).pathname,'x-mid-worker-version':WORKER_VERSION}})}catch{return new Response('WMS-Karte derzeit nicht verfügbar.',{status:502,headers:{'content-type':'text/plain; charset=utf-8','access-control-allow-origin':'*','cache-control':'no-store','x-mid-worker-version':WORKER_VERSION}})};
}


const PUSH_DEFAULT_ORIGINS=['https://meteomartini.github.io','https://midwx.app','https://www.midwx.app'];
const PUSH_DEFAULT_ORIGIN=PUSH_DEFAULT_ORIGINS[0];
const PUSH_ENCODER=new TextEncoder();
const PUSH_SCHEDULER_HEARTBEAT_KEY='meta:push-scheduler:v1';
const PUSH_SCHEDULER_HEALTH_MS=41*60*1000;

// DWD objective weather classification: regional circulation context only.
// Original 12 UTC analysis and native forecast leads; never a local MID forecast.
const DWD_WEATHER_REGIME_URL='https://www.dwd.de/DE/leistungen/wetterlagenklassifikation/online_wlkvorhersage.txt?view=nasPublication&nn=16102';
const DWD_WEATHER_REGIME_LEADS=[0,12,24,36,48,60,72,96,120,144,168];
const dwdWeatherRegimeMemory={at:0,value:null,inflight:null};
function dwdWeatherRegimeCode(classId){
 if(!Number.isInteger(classId)||classId<1||classId>40)return null;
 const pressure=Math.floor((classId-1)/10);
 return ['XX','NO','SO','SW','NW'][(classId-1)%5]+(pressure>=2?'Z':'A')+(pressure%2?'Z':'A')+(Math.floor((classId-1)/5)%2?'F':'T');
}
function parseDwdWeatherRegimes(text,now=Date.now()){
 if(typeof text!=='string'||text.length>4000000)throw Error('DWD WLK size limit');
 const rows=text.split(/\r?\n/).filter(line=>/^\s*\d{8}\s/.test(line));
 if(!rows.length)throw Error('DWD WLK has no dated rows');
 const cells=rows.at(-1).trim().split(/\s+/),date=cells[0];
 if(cells.length!==23)throw Error('DWD WLK lead count');
 const stamp=`${date.slice(0,4)}-${date.slice(4,6)}-${date.slice(6,8)}T12:00:00.000Z`,base=Date.parse(stamp);
 if(!Number.isFinite(base)||new Date(base).toISOString()!==stamp||base>now+600000||now-base>48*3600000)throw Error('DWD WLK analysis freshness');
 const frames=DWD_WEATHER_REGIME_LEADS.map((leadHours,index)=>{
  const raw=cells[1+index*2],code=cells[2+index*2],missing=raw==='--'&&code==='-----',classId=missing?null:/^\d{1,2}$/.test(raw)?Number(raw):NaN;
  if(!missing&&dwdWeatherRegimeCode(classId)!==code)throw Error('DWD WLK class/code mismatch');
  return{leadHours,validAt:new Date(base+leadHours*3600000).toISOString(),classId,code:missing?null:code};
 });
 if(!frames.some(frame=>frame.classId!==null&&Date.parse(frame.validAt)>=now))throw Error('DWD WLK has no usable forecast');
 return{schema:'mid.dwd.weather-regimes.v1',available:true,analysisAt:stamp,checkedAt:new Date(now).toISOString(),scope:'Deutschland und benachbarte Gebiete · großräumiger Index',sourceUrl:DWD_WEATHER_REGIME_URL,frames};
}
async function dwdWeatherRegimeData(){
 const now=Date.now();
 if(dwdWeatherRegimeMemory.value&&now-dwdWeatherRegimeMemory.at<3600000&&now-Date.parse(dwdWeatherRegimeMemory.value.analysisAt)<=48*3600000)return dwdWeatherRegimeMemory.value;
 if(dwdWeatherRegimeMemory.inflight)return dwdWeatherRegimeMemory.inflight;
 const pending=(async()=>{
  const response=await fetchWithDeadline(DWD_WEATHER_REGIME_URL,{headers:{Accept:'text/plain','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheEverything:true,cacheTtl:3600}},14000);
  if(!response.ok)throw Error(`DWD WLK HTTP ${response.status}`);
  if(Number(response.headers.get('content-length'))>4000000){await response.body?.cancel();throw Error('DWD WLK size limit')}
  const text=await response.text(),value=parseDwdWeatherRegimes(text);
  value.sourceSha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),byte=>byte.toString(16).padStart(2,'0')).join('');
  dwdWeatherRegimeMemory.at=Date.now();dwdWeatherRegimeMemory.value=value;return value;
 })();
 dwdWeatherRegimeMemory.inflight=pending;
 try{return await pending}finally{if(dwdWeatherRegimeMemory.inflight===pending)dwdWeatherRegimeMemory.inflight=null}
}
