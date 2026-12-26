/* Gemessene Schneehöhen je Höhenstufe eines Berg- oder Skigebiets.
 * Nur frei nutzbare amtliche bzw. offene Quellen; jede Station behält Ort, Höhe und Messzeit. Fehlend bleibt fehlend.
 * Bezugszeiten: GeoSphere, SLF-Messfelder und DWD 06 UTC; SLF-IMIS-Tageswert 18 UTC des Vortags (an 30-Minuten-Werten bestimmt). */
const MOUNTAIN_SNOW_SOURCES={
 T:{provider:'Lawinenwarndienst / Hydrographischer Dienst Tirol',url:'https://lawinen.report/weather/stations',license:'CC BY 4.0',kind:'automatic',maxAgeH:6},
 G:{provider:'GeoSphere Austria',url:'https://data.hub.geosphere.at/dataset/klima-v2-1d',license:'CC BY 4.0',kind:'daily',maxAgeH:36},
 I:{provider:'WSL-Institut für Schnee- und Lawinenforschung SLF',url:'https://www.slf.ch',license:'CC BY 4.0',kind:'automatic',maxAgeH:36},
 P:{provider:'WSL-Institut für Schnee- und Lawinenforschung SLF',url:'https://www.slf.ch',license:'CC BY 4.0',kind:'manual',maxAgeH:36},
 B:{provider:'Wetterdienst der Autonomen Provinz Bozen',url:'https://opendatahub.com',license:'CC0',kind:'automatic',maxAgeH:6},
 O:{provider:'Skigebietsmeldung (LTS / Open Data Hub Südtirol)',url:'https://opendatahub.com',license:'CC0',kind:'resort',maxAgeH:72},
 K:{provider:'Deutscher Wetterdienst',url:'https://opendata.dwd.de/climate_environment/CDC/',license:'CC BY 4.0',kind:'daily',maxAgeH:60},
 R:{provider:'Deutscher Wetterdienst',url:'https://opendata.dwd.de/climate_environment/CDC/',license:'CC BY 4.0',kind:'daily',maxAgeH:60}
};
const MOUNTAIN_SNOW_MAX_KM=15,MOUNTAIN_SNOW_NEARBY_KM=20,MOUNTAIN_SNOW_MAX_DH=350,MOUNTAIN_SNOW_H=3600000;
const mountainSnowValue=value=>{const cm=number(value);return cm!==undefined&&cm>=0&&cm<=1000?Math.round(cm*10)/10:undefined};
function mountainSnowPoints(raw){
 const parts=String(raw||'').split(';');if(parts.length<1||parts.length>3)return null;
 const points=parts.map(part=>{const cells=part.split(',');if(cells.length!==3||cells.some(cell=>!/^-?\d+(\.\d+)?$/.test(cell)))return null;const [lat,lon,elevation]=cells.map(Number);return Math.abs(lat)<=90&&Math.abs(lon)<=180&&elevation>=-100&&elevation<=5000?{lat,lon,elevation}:null});
 return points.every(Boolean)?points:null;
}
function mountainSnowCost(point,row){
 const km=distance(point.lat,point.lon,row.lat,row.lon)/1000,dh=row.elevation-point.elevation;
 return km<=MOUNTAIN_SNOW_MAX_KM&&Math.abs(dh)<=MOUNTAIN_SNOW_MAX_DH?km+Math.abs(dh)*.045+(row.source==='O'?8:0):Infinity; // Messung vor Skigebietsmeldung
}
function mountainSnowCurrent(row,now){
 const last=row.series.at(-1);if(!last)return false;
 const age=now-last[0];return age>=-MOUNTAIN_SNOW_H&&age<=MOUNTAIN_SNOW_SOURCES[row.source].maxAgeH*MOUNTAIN_SNOW_H;
}
/** Eine Station gilt höchstens für eine Höhenstufe, sonst entstünde aus einer Messung scheinbar ein Höhenprofil. */
function mountainSnowAssign(points,rows,now){
 const pairs=points.flatMap((point,level)=>rows.filter(row=>mountainSnowCurrent(row,now)).map(row=>({level,row,cost:mountainSnowCost(point,row)}))).filter(pair=>pair.cost<Infinity).sort((a,b)=>a.cost-b.cost),result=points.map(()=>null),used=new Set();
 for(const {level,row} of pairs){const key=row.source+row.id;if(result[level]||used.has(key))continue;result[level]=row;used.add(key)}
 return result;
}
/** Aktuelle Stationswerte in °C, % und km/h. Mittel und Maximum exakt 0 bei Frost: sehr wahrscheinlich vereister Sensor, daher unbekannt. */
function mountainWeatherReading(epoch,temperature,humidity,wind,gust){
 const within=(value,low,high)=>{const n=number(value);return n!==undefined&&n>=low&&n<=high?n:undefined};
 const t=within(temperature,-60,45),rh=within(humidity,0,100),iced=number(wind)===0&&number(gust)===0&&t!==undefined&&t<=2,mean=iced?undefined:within(wind,0,300),max=iced?undefined:within(gust,mean??0,400);
 return Number.isFinite(epoch)&&(t!==undefined||mean!==undefined)?{epoch,temperature:t,humidity:rh,wind:mean,gust:max}:undefined;
}
/** Temperatur und Wind kommen je Höhenstufe von der jeweils passendsten Station, höchstens drei Stunden alt. */
function mountainWeatherAssign(points,rows,now){
 const pick=key=>{
  const pairs=points.flatMap((point,level)=>rows.filter(row=>row.weather?.[key]!==undefined&&now-row.weather.epoch<=3*MOUNTAIN_SNOW_H&&now-row.weather.epoch>=-MOUNTAIN_SNOW_H).map(row=>({level,row,cost:mountainSnowCost(point,row)}))).filter(pair=>pair.cost<Infinity).sort((a,b)=>a.cost-b.cost),result=points.map(()=>undefined),used=new Set();
  for(const {level,row} of pairs){const id=row.source+row.id;if(result[level]||used.has(id))continue;result[level]=row;used.add(id)}
  return result.map(row=>row&&{name:row.name,elevation:row.elevation,epoch:row.weather.epoch,provider:MOUNTAIN_SNOW_SOURCES[row.source].provider,url:MOUNTAIN_SNOW_SOURCES[row.source].url,license:MOUNTAIN_SNOW_SOURCES[row.source].license,value:row.weather[key],...(key==='wind'?{gust:row.weather.gust}:{humidity:row.weather.humidity})});
 };
 const temperature=pick('temperature'),wind=pick('wind');
 return points.map((_,level)=>({temperature:temperature[level],wind:wind[level]}));
}
function mountainSnowGeoSphereSeries(raw){
 const result=new Map(),times=Array.isArray(raw?.timestamps)?raw.timestamps:[];
 for(const feature of raw?.features??[]){
  // Hand- und Pegelmessung stehen oft an verschiedenen Stellen: je Station nur eine Reihe, die mit dem jüngsten Wert.
  const read=key=>times.flatMap((time,index)=>{const raw=feature?.properties?.parameters?.[key]?.data?.[index],value=raw===-1?0:mountainSnowValue(raw),epoch=Date.parse(String(time).slice(0,10)+'T06:00:00Z');return value===undefined||!Number.isFinite(epoch)?[]:[[epoch,value]]});
  const manual=read('sh_manu'),automatic=read('sh'),series=(manual.at(-1)?.[0]??-Infinity)>=(automatic.at(-1)?.[0]??-Infinity)?manual:automatic;
  result.set(String(feature?.properties?.station),series);
 }
 return result;
}
function mountainSnowImisSeries(daily,live){
 const result=new Map(),add=(id,epoch,value)=>{const cm=mountainSnowValue(value);if(cm===undefined||!Number.isFinite(epoch))return;result.set(id,[...(result.get(id)??[]),[epoch,cm]])};
 for(const row of daily??[])add(row.station_code,Date.parse(String(row.measure_date).slice(0,10)+'T00:00:00Z')-6*MOUNTAIN_SNOW_H,row.HS);
 const latest=new Map();
 for(const row of live??[]){const epoch=Date.parse(row.measure_date);if(mountainSnowValue(row.HS)!==undefined&&epoch>(latest.get(row.station_code)?.[0]??-Infinity))latest.set(row.station_code,[epoch,row.HS])}
 for(const [id,[epoch,value]] of latest)add(id,epoch,value);
 for(const series of result.values())series.sort((a,b)=>a[0]-b[0]);
 return result;
}
function mountainSnowDwdSeries(text,source,now){
 const lines=String(text||'').trim().split(/\r?\n/),header=lines[0]?.split(';').map(cell=>cell.trim())??[],column=header.indexOf(source==='K'?'SHK_TAG':'SH_TAG'),date=header.indexOf('MESS_DATUM');if(column<0||date<0)return[];
 return lines.slice(1).slice(-14).flatMap(line=>{const cells=line.split(';'),day=String(cells[date]).trim(),value=mountainSnowValue(cells[column]?.trim()),epoch=Date.parse(`${day.slice(0,4)}-${day.slice(4,6)}-${day.slice(6,8)}T06:00:00Z`);return value===undefined||!Number.isFinite(epoch)||now-epoch>8.5*24*MOUNTAIN_SNOW_H?[]:[[epoch,value]]});
}
function mountainSnowRomeEpoch(value){
 const text=String(value||'');if(!/^20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}/.test(text))return undefined;
 const utc=Date.parse(text.slice(0,16)+':00Z');if(!Number.isFinite(utc))return undefined;
 for(const offset of [1,2]){const epoch=utc-offset*MOUNTAIN_SNOW_H,local=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome',dateStyle:'short',timeStyle:'short'}).format(epoch);if(local.replace(' ','T')===text.slice(0,16))return epoch}
 return undefined;
}
function mountainSnowBolzanoRows(realtime,points){
 const rows=[],add=(source,id,name,lat,lon,elevation,value,epoch,weather)=>{const cm=value===null||value===''||value==='--'?undefined:mountainSnowValue(value),geo=[lat,lon,elevation].map(number);if(cm===undefined&&!weather||epoch===undefined||geo.some(v=>v===undefined))return;rows.push({source,id:String(id),name:String(name||'Messpunkt').slice(0,80),lat:geo[0],lon:geo[1],elevation:Math.round(geo[2]),series:cm===undefined?[]:[[epoch,cm]],...(weather?{weather}:{})})};
 for(const row of Array.isArray(realtime)?realtime:[]){const epoch=mountainSnowRomeEpoch(row.lastUpdated);add('B',row.id,row.name,row.latitude,row.longitude,row.altitude,row.hs,epoch,mountainWeatherReading(epoch,row.t,row.rh,row.ff,row.wMax))}
 for(const item of points?.Items??[]){const gps=item?.GpsInfo?.[0];if(item?.Active!==false)add('O',item.Id,item.Shortname,gps?.Latitude,gps?.Longitude,gps?.Altitude,item.SnowHeight,mountainSnowRomeEpoch(String(item.LastSnowDate||'').slice(0,10)+'T08:00:00'))}
 return rows;
}
const mountainSnowMemo=new Map();
/** Kleine, auf das Nötige verdichtete Zwischenspeicher je Quelle. Fehler werden nicht gespeichert. */
async function mountainSnowCached(origin,name,ttlSeconds,load){
 const now=Date.now(),memo=mountainSnowMemo.get(name);if(memo&&memo.until>now)return memo.value;
 const cache=globalThis.caches?.default,key=new Request(new URL('/__mid-cache/mountain-snow-v1/'+encodeURIComponent(name),origin));
 try{const hit=await cache?.match(key);if(hit){const value=await hit.json();mountainSnowMemo.set(name,{until:now+60000,value});return value}}catch{}
 const value=await load();if(mountainSnowMemo.size>60)mountainSnowMemo.clear();mountainSnowMemo.set(name,{until:now+Math.min(ttlSeconds,600)*1000,value});
 try{await cache?.put(key,new Response(JSON.stringify(value),{headers:{'content-type':'application/json','cache-control':`public, max-age=${ttlSeconds}`}}))}catch{}
 return value;
}
const mountainSnowJson=url=>fetchJson(url,{},AbortSignal.timeout(9000));
/** Skigebiete mit eigener öffentlicher Kurzmeldung. Gemeldete Werte sind Betreiberangaben, keine Messungen, und ersetzen keine Station. */
const MOUNTAIN_RESORTS=[{name:'Sölden',lat:46.955,lon:10.985,radiusKm:7,feed:'https://www.soelden.com/de/nui/live-info/widget-data?documentId=526',url:'https://www.soelden.com/de/live-infos/schneebericht'}];
const mountainResortFor=points=>MOUNTAIN_RESORTS.find(resort=>points.some(point=>distance(point.lat,point.lon,resort.lat,resort.lon)/1000<=resort.radiusKm));
function mountainResortRow(items){
 if(!Array.isArray(items))return undefined;
 const pair=(icon,pattern)=>{const match=pattern.exec(String(items.find(item=>item?.icon===icon)?.label??'').trim());if(!match)return undefined;const [a,b]=match.slice(1).map(cell=>Number(cell.replace(',','.')));return a<=b&&b<=1000?[a,b]:undefined};
 const snow=pair('snow',/^(\d{1,3})\s*[-–]\s*(\d{1,3})\s*cm$/),lifts=pair('lift',/^(\d{1,3})\s*\/\s*(\d{1,3})$/),slopes=pair('skislope',/^(\d{1,3}(?:,\d)?)\s*\/\s*(\d{1,3}(?:,\d)?)\s*km$/);
 return snow||lifts||slopes?{...(snow?{snowLowCm:snow[0],snowHighCm:snow[1]}:{}),...(lifts?{liftsOpen:lifts[0],liftsTotal:lifts[1]}:{}),...(slopes?{slopesOpenKm:slopes[0],slopesTotalKm:slopes[1]}:{})}:undefined;
}
async function mountainResortReport(origin,points){
 const resort=mountainResortFor(points);if(!resort)return undefined;
 try{const row=await mountainSnowCached(origin,'resort-'+resort.name,1800,async()=>{const parsed=mountainResortRow(await mountainSnowJson(resort.feed));if(!parsed)throw new Error('Skigebietsmeldung nicht lesbar');return{...parsed,checkedAt:Date.now()}});return{name:resort.name,url:resort.url,...row}}catch{return undefined}
}
async function mountainSnowTirol(origin,now){
 const rows=await alpineObservationFeed(origin),series=new Map(rows.map(row=>[row.stationId,[]]));
 await Promise.all([7,3,1].map(async days=>{
  const day=new Date(now-days*24*MOUNTAIN_SNOW_H).toISOString().slice(0,10);
  try{
   const past=await mountainSnowCached(origin,'tirol-'+day,8*86400,async()=>{const raw=await mountainSnowJson(`https://static.avalanche.report/weather_stations/${day}_06-00_linea.geojson`);return alpineObservationRows(raw).filter(row=>row.valueCm!==undefined).map(row=>[row.stationId,Date.parse(row.observedAt),row.valueCm])});
   for(const [id,epoch,value] of past){const cm=mountainSnowValue(value);if(cm!==undefined)series.get(id)?.push([epoch,cm])}
  }catch{}
 }));
 return rows.map(row=>{const cm=mountainSnowValue(row.valueCm),epoch=Date.parse(row.observedAt);return{source:'T',id:row.stationId,name:row.stationName,lat:row.lat,lon:row.lon,elevation:Math.round(row.stationElevation),weather:mountainWeatherReading(epoch,row.temperatureC,row.humidityPercent,row.windKmh,row.windMaxKmh??(row.windKmh===0?0:undefined)),series:cm===undefined?[]:[...series.get(row.stationId).sort((a,b)=>a[0]-b[0]),[epoch,cm]]}});
}
async function mountainSnowReport(origin,points){
 const now=Date.now(),inBox=(south,north,west,east)=>points.some(p=>p.lat>=south&&p.lat<=north&&p.lon>=west&&p.lon<=east),near=row=>Math.min(...points.map(p=>distance(p.lat,p.lon,row.lat,row.lon)/1000));
 // Je Höhenstufe die vier passendsten, dazu die nächsten Stationen für die Übersicht.
 const catalog=MOUNTAIN_SNOW_STATIONS.map(([source,id,name,lat,lon,elevation])=>({source,id,name,lat,lon,elevation,series:[]})).filter(row=>near(row)<=MOUNTAIN_SNOW_NEARBY_KM),picked=new Map();
 for(const point of points)for(const row of catalog.filter(row=>mountainSnowCost(point,row)<Infinity).sort((a,b)=>mountainSnowCost(point,a)-mountainSnowCost(point,b)).slice(0,4))picked.set(row.source+row.id,row);
 for(const row of [...catalog].sort((a,b)=>near(a)-near(b))){if(picked.size>=14)break;picked.set(row.source+row.id,row)}
 const selected=[...picked.values()],ids=source=>selected.filter(row=>row.source===source),failed=[],rows=[];
 const task=async(source,run)=>{try{rows.push(...await run())}catch{failed.push(MOUNTAIN_SNOW_SOURCES[source].provider)}};
 const withSeries=(list,series)=>list.map(row=>({...row,series:series.get(row.id)??[]}));
 let resort;
 await Promise.all([
  mountainResortReport(origin,points).then(value=>{resort=value}),
  inBox(46.3,48.2,9.4,13.5)&&task('T',()=>mountainSnowTirol(origin,now)),
  ids('G').length&&task('G',async()=>{const start=new Date(now-8*24*MOUNTAIN_SNOW_H).toISOString().slice(0,10),end=new Date(now).toISOString().slice(0,10),list=ids('G');return withSeries(list,mountainSnowGeoSphereSeries(await mountainSnowJson(`https://dataset.api.hub.geosphere.at/v1/station/historical/klima-v2-1d?parameters=sh,sh_manu&station_ids=${list.map(row=>row.id).join(',')}&start=${start}&end=${end}`)))}),
  ids('I').length&&task('I',async()=>{const list=ids('I'),daily=await mountainSnowCached(origin,'slf-daily',1800,async()=>(await mountainSnowJson('https://measurement-api.slf.ch/public/api/imis/daily-snow?period_in_days=7')).map(({station_code,measure_date,HS})=>({station_code,measure_date,HS}))),live=await Promise.all(list.map(row=>mountainSnowCached(origin,'slf-live-v2-'+row.id,900,async()=>{const items=await mountainSnowJson(`https://measurement-api.slf.ch/public/api/imis/station/${row.id}/measurements?period_in_days=1`),latest=items.reduce((found,item)=>!found||item.measure_date>found.measure_date?item:found,undefined),kmh=value=>number(value)===undefined?undefined:Math.round(value*36)/10;return{snow:items.filter(item=>item.HS!==null).slice(0,60).map(({station_code,measure_date,HS})=>({station_code,measure_date,HS})),weather:latest&&mountainWeatherReading(Date.parse(latest.measure_date),latest.TA_30MIN_MEAN,latest.RH_30MIN_MEAN,kmh(latest.VW_30MIN_MEAN),kmh(latest.VW_30MIN_MAX))}}).catch(()=>({snow:[]}))));return withSeries(list,mountainSnowImisSeries(daily,live.flatMap(item=>item.snow))).map((row,index)=>({...row,weather:live[index].weather}))}),
  ids('P').length&&task('P',async()=>{const list=ids('P'),result=await Promise.all(list.map(row=>mountainSnowCached(origin,'slf-plot-'+row.id,1800,async()=>(await mountainSnowJson(`https://measurement-api.slf.ch/public/api/study-plot/station/${row.id}/measurements?period_in_days=7`)).map(item=>[Date.parse(item.measure_date),item.HS])).catch(()=>[])));return list.map((row,index)=>({...row,series:result[index].flatMap(([epoch,value])=>{const cm=value===null?undefined:mountainSnowValue(value);return cm===undefined||!Number.isFinite(epoch)?[]:[[epoch,cm]]}).sort((a,b)=>a[0]-b[0])}))}),
  inBox(46.1,47.2,10.2,12.6)&&task('O',()=>mountainSnowCached(origin,'bolzano-v2',900,async()=>{const [realtime,resort]=await Promise.all([mountainSnowJson('https://tourism.api.opendatahub.com/v1/Weather/Realtime').catch(()=>[]),mountainSnowJson('https://tourism.api.opendatahub.com/v1/Weather/Measuringpoint?pagesize=200&fields=Id,Shortname,SnowHeight,LastSnowDate,GpsInfo,Active').catch(()=>({}))]),result=mountainSnowBolzanoRows(realtime,resort);if(!result.length)throw new Error('Südtirol: keine Schneewerte');return result})),
  ...[...ids('K'),...ids('R')].map(row=>task(row.source,async()=>[{...row,series:await mountainSnowCached(origin,`dwd-${row.source}${row.id}`,10800,async()=>{const url=row.source==='K'?`kl/recent/tageswerte_KL_${row.id}_akt.zip`:`more_precip/recent/tageswerte_RR_${row.id}_akt.zip`,response=await fetch('https://opendata.dwd.de/climate_environment/CDC/observations_germany/climate/daily/'+url,{signal:AbortSignal.timeout(9000)});if(!response.ok)throw new Error('DWD CDC HTTP '+response.status);return mountainSnowDwdSeries(await unzipFirstText(await response.arrayBuffer(),name=>/^produkt/i.test(name)),row.source,now)})}]))
 ].filter(Boolean));
 const available=rows.filter(row=>mountainSnowCurrent(row,now)&&near(row)<=MOUNTAIN_SNOW_NEARBY_KM),assigned=mountainSnowAssign(points,available,now);
 const present=(row,point)=>{const {provider,url,license,kind}=MOUNTAIN_SNOW_SOURCES[row.source];return{id:row.source+row.id,name:row.name,provider,url,license,kind,lat:row.lat,lon:row.lon,elevation:row.elevation,distanceKm:Math.round((point?distance(point.lat,point.lon,row.lat,row.lon)/1000:near(row))*10)/10,series:row.series}};
 // Dieselbe Messstelle erscheint bei mehreren Betreibern; für die Übersicht zählt der jüngste Wert.
 const shown=assigned.filter(Boolean),others=[];
 for(const row of available.filter(row=>!shown.includes(row)).sort((a,b)=>near(a)-near(b)||b.series.at(-1)[0]-a.series.at(-1)[0])){
  if(others.length>=10)break;
  if(![...shown,...others].some(other=>Math.abs(other.elevation-row.elevation)<=15&&distance(other.lat,other.lon,row.lat,row.lon)<=600))others.push(row);
 }
 return{schema:'mid-mountain-snow-v1',resort,conditions:mountainWeatherAssign(points,rows,now),levels:points.map((point,index)=>assigned[index]?present(assigned[index],point):null),nearby:others.map(row=>present(row)).sort((a,b)=>b.elevation-a.elevation),unavailable:[...new Set(failed)]};
}
