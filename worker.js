const AWC_API='https://aviationweather.gov/api/data/metar';
const AWC_DATA_API='https://aviationweather.gov/api/data/';
const WIFS_API='https://aviationweather.gov/wifs/api/';
const KNMI_OPEN_DATA_API='https://api.dataplatform.knmi.nl/open-data/v1/';
const NWS_ALERTS='https://api.weather.gov/alerts/active';
const DWD_WFS_PRIMARY='https://maps.dwd.de/geoserver/dwd/ows';
const DWD_WFS_BACKUP='https://brz-maps.dwd.de/geoserver/dwd/ows';
const DWD_POLLEN_WFS='https://maps.dwd.de/geoserver/dwd/ows';
const POLLEN_TYPES=['Hasel','Erle','Esche','Birke','Gräser','Roggen','Beifuss','Ambrosia'];
// Below the 50-subrequest limit of a Worker call, including both WFS servers and the feed itself.
const DWD_CAP_MAX_DOCUMENTS=40;
const DWD_CAP_FEED='https://www.dwd.de/DWD/warnungen/cap-feed/de/atom.xml';
const METEOALARM_FEEDS='https://feeds.meteoalarm.org/feeds/';
const METEOALARM_VIS='https://visservice.meteoalarm.org/api/v1/';
const TWC_NEAR='https://api.weather.com/v3/location/near';
const TWC_PWS='https://api.weather.com/v2/pws/observations/current';
const BIGDATA_REVERSE='https://api.bigdatacloud.net/data/reverse-geocode-client';
const OVERPASS_ENDPOINTS=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter'];
const NETATMO_PUBLIC='https://api.netatmo.com/api/getpublicdata';
const SYNOPTIC_LATEST='https://api.synopticdata.com/v2/stations/latest';
const XWEATHER_OBS='https://data.api.xweather.com/observations/closest';
const GEOSPHERE_META='https://dataset.api.hub.geosphere.at/v1/station/current/tawes-v1-10min/metadata';
const GEOSPHERE_CURRENT='https://dataset.api.hub.geosphere.at/v1/station/current/tawes-v1-10min';
const BRIGHTSKY_CURRENT='https://api.brightsky.dev/current_weather';
const BRIGHTSKY_WEATHER='https://api.brightsky.dev/weather';
const DWD_MOSMIX_L_INDEX='https://opendata.dwd.de/weather/local_forecasts/mos/MOSMIX_L/all_stations/kml/';
const DWD_MOSMIX_S_INDEX='https://opendata.dwd.de/weather/local_forecasts/mos/MOSMIX_S/all_stations/kml/';
const DWD_SYNOPTIC_STATIONLIST='https://opendata.dwd.de/weather/weather_reports/stationlist_synoptic_germany.csv';
const DWD_POI_ROOT='https://opendata.dwd.de/weather/weather_reports/poi/';
const DWD_CDC_10MIN_ROOT='https://opendata.dwd.de/climate_environment/CDC/observations_germany/climate/10_minutes/';
const DWD_CDC_10MIN_DATASETS={
 temperature:{path:'air_temperature/now/',prefix:'10minutenwerte_TU_',catalog:'zehn_now_tu_Beschreibung_Stationen.txt'},
 urban_temperature:{base:'https://opendata.dwd.de/climate_environment/CDC/observations_germany/climate_urban/10_minutes/',path:'air_temperature/now/',prefix:'10minutenwerte_TU_STADT_',catalog:'zehn_st_now_tu_Beschreibung_Stationen.txt',siteClass:'urban'},
 wind:{path:'wind/now/',prefix:'10minutenwerte_wind_',catalog:'zehn_now_ff_Beschreibung_Stationen.txt'},
 extreme_wind:{path:'extreme_wind/now/',prefix:'10minutenwerte_extrema_wind_',catalog:'zehn_now_fx_Beschreibung_Stationen.txt'},
 precipitation:{path:'precipitation/now/',prefix:'10minutenwerte_nieder_',catalog:'zehn_now_rr_Beschreibung_Stationen.txt'}
};
const SMHI_METOBS_ROOT='https://opendata-download-metobs.smhi.se/api/version/1.0/parameter/';
const FMI_WFS='https://opendata.fmi.fi/wfs';
const NWS_POINTS='https://api.weather.gov/points/';
const ECCC_GEOMET='https://api.weather.gc.ca/collections/swob-realtime/items';
const OPENSENSEMAP_BOXES='https://api.opensensemap.org/boxes';
const DWD_KONRAD3D_ROOTS=['https://opendata.dwd.de/weather/radar/konrad3d/','https://opendatao.dwd.de/weather/radar/konrad3d/'];
const DWD_MESOCYCLONE_ROOTS=['https://opendata.dwd.de/weather/radar/mesocyclones/','https://opendatao.dwd.de/weather/radar/mesocyclones/'];
const EEA_AIR_QUALITY_STATION_ENDPOINTS=['https://air.discomap.eea.europa.eu/arcgis/rest/services/AirQuality/AirQualityDownloadServiceEUMonitoringStations/MapServer/0/query','https://eeha.discomap.eea.europa.eu/arcgis/rest/services/AirQuality/AirQualityDownloadServiceEUMonitoringStations/MapServer/0/query'];
const DWD_RADOLAN_YW_ROOT='https://opendata.dwd.de/weather/radar/radolan/yw/';
const DWD_HYMECNG_ROOTS=['https://opendata.dwd.de/weather/radar/composite/hymecng/','https://opendatao.dwd.de/weather/radar/composite/hymecng/'];
const DWD_HYMECNG_LATEST='composite_HymecNG_LATEST_000-hd5';
const DWD_HG_ROOTS=['https://opendata.dwd.de/weather/radar/composite/hg/','https://opendatao.dwd.de/weather/radar/composite/hg/'];
const DWD_HG_LATEST='HG_LATEST_000.bz2';
const DWD_RS_ROOTS=['https://opendata.dwd.de/weather/radar/composite/rs/','https://opendatao.dwd.de/weather/radar/composite/rs/'];
const DWD_RADOLAN_HISTORY_ROOTS={rw:'https://opendata.dwd.de/weather/radar/radolan/rw/',ry:'https://opendata.dwd.de/weather/radar/radolan/ry/',sf:'https://opendata.dwd.de/weather/radar/radolan/sf/'};
const DWD_KOSTRA_ASC_ROOT='https://opendata.dwd.de/climate_environment/CDC/grids_germany/return_periods/precipitation/KOSTRA/KOSTRA_DWD_2020/asc/';
const OPEN_METEO_FORECAST='https://api.open-meteo.com/v1/forecast';
const OPEN_METEO_ENSEMBLE='https://ensemble-api.open-meteo.com/v1/ensemble';
const MET_NORWAY_LOCATIONFORECAST='https://api.met.no/weatherapi/locationforecast/2.0/complete';
const WORKER_VERSION='0.9.85.690';
const C3S_SEASONAL_POINT_SYSTEMS=[
 {centreId:'ecmwf',originatingCentre:'ecmwf',system:'51',modelKey:'ecmwf-seas5-51',independenceKey:'ecmwf-seas5-51',label:'ECMWF SEAS5'},
 {centreId:'ukmo',originatingCentre:'ukmo',system:'610',modelKey:'ukmo-glosea6-gc51-610',independenceKey:'ukmo-glosea6-gc51-610',label:'UK Met Office GloSea6-GC5.1'},
 {centreId:'meteofrance',originatingCentre:'meteo_france',system:'9',modelKey:'meteofrance-system9',independenceKey:'meteofrance-system9',label:'Météo-France System 9'},
 {centreId:'dwd',originatingCentre:'dwd',system:'22',modelKey:'dwd-gcfs22',independenceKey:'dwd-gcfs22',label:'DWD GCFS2.2'},
 {centreId:'cmcc',originatingCentre:'cmcc',system:'4',modelKey:'cmcc-sps4',independenceKey:'cmcc-sps4',label:'CMCC SPS4'},
 {centreId:'ncep',originatingCentre:'ncep',system:'2',modelKey:'ncep-cfsv2',independenceKey:'ncep-cfsv2',label:'NCEP CFSv2'},
 {centreId:'jma',originatingCentre:'jma',system:'4',modelKey:'jma-cps4',independenceKey:'jma-cps4',label:'JMA CPS4'},
 {centreId:'eccc',originatingCentre:'eccc',system:'4',modelKey:'eccc-canesm51p1bc',independenceKey:'eccc-canesm5-lineage',label:'ECCC CanESM5.1p1bc'},
 {centreId:'eccc',originatingCentre:'eccc',system:'5',modelKey:'eccc-gem52-nemo',independenceKey:'eccc-gem52-nemo',label:'ECCC GEM5.2-NEMO'},
 {centreId:'bom',originatingCentre:'bom',system:'2',modelKey:'bom-access-s2',independenceKey:'bom-access-s2',label:'BOM ACCESS-S2'}
];
const CORS={'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'content-type','cache-control':'public, max-age=180'};
const FEED_SLUGS={
	AD:'andorra',AT:'austria',BE:'belgium',BA:'bosnia-herzegovina',BG:'bulgaria',HR:'croatia',CY:'cyprus',CZ:'czechia',DK:'denmark',EE:'estonia',FI:'finland',FR:'france',DE:'germany',GR:'greece',EL:'greece',HU:'hungary',IS:'iceland',IE:'ireland',IL:'israel',IT:'italy',LV:'latvia',LT:'lithuania',LU:'luxembourg',MT:'malta',MD:'moldova',ME:'montenegro',NL:'netherlands',MK:'republic-of-north-macedonia',NO:'norway',PL:'poland',PT:'portugal',RO:'romania',RS:'serbia',SK:'slovakia',SI:'slovenia',ES:'spain',SE:'sweden',CH:'switzerland',UA:'ukraine',GB:'united-kingdom',UK:'united-kingdom'
};
const COUNTRY_ALIASES={
 DE:'DE',GERMANY:'DE',DEUTSCHLAND:'DE',ALLEMAGNE:'DE',GERMANIA:'DE',
 AT:'AT',AUSTRIA:'AT',OESTERREICH:'AT',OSTERREICH:'AT',ÖSTERREICH:'AT',
 IT:'IT',ITALY:'IT',ITALIA:'IT',ITALIEN:'IT',ITALIE:'IT',
 US:'US',USA:'US','UNITED STATES':'US','UNITED STATES OF AMERICA':'US',VEREINIGTESTAATEN:'US',
 CA:'CA',CANADA:'CA',KANADA:'CA',
 GB:'GB',UK:'GB','UNITED KINGDOM':'GB',GROSSBRITANNIEN:'GB',
 CH:'CH',SWITZERLAND:'CH',SCHWEIZ:'CH',SUISSE:'CH',SVIZZERA:'CH',
 FR:'FR',FRANCE:'FR',FRANKREICH:'FR',
 ES:'ES',SPAIN:'ES',SPANIEN:'ES',ESPANA:'ES',ESPAÑA:'ES',
 PT:'PT',PORTUGAL:'PT',NL:'NL',NETHERLANDS:'NL',NIEDERLANDE:'NL',NIEDERLANDE:'NL',
 BE:'BE',BELGIUM:'BE',BELGIEN:'BE',DK:'DK',DENMARK:'DK',DAENEMARK:'DK',DÄNEMARK:'DK',
 NO:'NO',NORWAY:'NO',NORWEGEN:'NO',SE:'SE',SWEDEN:'SE',SCHWEDEN:'SE',FI:'FI',FINLAND:'FI',
 IE:'IE',IRELAND:'IE',IRLAND:'IE',IS:'IS',ICELAND:'IS',ISLAND:'IS',
 PL:'PL',POLAND:'PL',POLEN:'PL',CZ:'CZ',CZECHIA:'CZ','CZECH REPUBLIC':'CZ',TSCHECHIEN:'CZ',
 SK:'SK',SLOVAKIA:'SK',SLOWAKEI:'SK',SI:'SI',SLOVENIA:'SI',SLOWENIEN:'SI',
 HR:'HR',CROATIA:'HR',KROATIEN:'HR',GR:'GR',EL:'GR',GREECE:'GR',GRIECHENLAND:'GR',
 HU:'HU',HUNGARY:'HU',UNGARN:'HU',RO:'RO',ROMANIA:'RO',RUMAENIEN:'RO',RUMÄNIEN:'RO',
 BG:'BG',BULGARIA:'BG',BULGARIEN:'BG',RS:'RS',SERBIA:'RS',SERBIEN:'RS',
 BA:'BA','BOSNIA AND HERZEGOVINA':'BA',BOSNIENHERZEGOWINA:'BA',ME:'ME',MONTENEGRO:'ME',
 MK:'MK','NORTH MACEDONIA':'MK',NORDMAZEDONIEN:'MK',AL:'AL',ALBANIA:'AL',ALBANIEN:'AL',
 EE:'EE',ESTONIA:'EE',ESTLAND:'EE',LV:'LV',LATVIA:'LV',LETTLAND:'LV',LT:'LT',LITHUANIA:'LT',LITAUEN:'LT',
 LU:'LU',LUXEMBOURG:'LU',LUXEMBURG:'LU',MT:'MT',MALTA:'MT',CY:'CY',CYPRUS:'CY',ZYPERN:'CY',
 UA:'UA',UKRAINE:'UA',MD:'MD',MOLDOVA:'MD',MOLDAU:'MD',IL:'IL',ISRAEL:'IL',AD:'AD',ANDORRA:'AD'
};
function number(v){if(v===null||v===undefined||v==='')return undefined;const n=Number(v);return Number.isFinite(n)?n:undefined}
const FORECAST_PRECIPITATION_CODES=new Set([51,53,55,56,57,61,63,65,66,67,68,69,71,73,75,77,80,81,82,83,84,85,86,95,96,97,99]);
const FORECAST_STRATIFORM_CODES=new Set([51,53,55,56,57,61,63,65,66,67,68,69,71,73,75,77]);
const FORECAST_SHOWER_CODES=new Set([80,81,82,83,84,85,86,95,96,97,99]);
function precipitationCharacter(context={},weatherCode=3){
 const rain=Math.max(0,number(context?.rain)??0),showers=Math.max(0,number(context?.showers)??0),liquid=rain+showers,directPartition=liquid>=.03,convectiveFraction=directPartition?showers/liquid:0,cape=Math.max(0,number(context?.cape)??0),liftedIndex=number(context?.liftedIndex),cin=Math.abs(number(context?.convectiveInhibition)??NaN),cover=number(context?.cloud),lowCloud=number(context?.lowCloud),humidity=number(context?.humidity),sunshine=number(context?.sunshineDuration),daylight=context?.isDay!==false;
 let convectiveScore=0,stratiformScore=0;
 // Explizite Modellkomponenten rain/showers sind die stärkste und kohärenteste Trennung.
 if(directPartition){if(showers>=.05&&convectiveFraction>=.65)convectiveScore+=6;else if(showers>=.03&&convectiveFraction>=.4)convectiveScore+=4;else if(showers>=.01&&convectiveFraction>=.25)convectiveScore+=2;if(rain>=.05&&convectiveFraction<=.2)stratiformScore+=6;else if(rain>=.03&&convectiveFraction<=.4)stratiformScore+=4;else if(rain>=.01&&convectiveFraction<.65)stratiformScore+=2}
 if(FORECAST_SHOWER_CODES.has(weatherCode))convectiveScore+=2;if(FORECAST_STRATIFORM_CODES.has(weatherCode))stratiformScore+=2;
 // Instabilitätsfelder sind nur stützende Evidenz und dürfen ohne Auslösesignal keine Schauer erfinden.
 if(cape>=1500)convectiveScore+=3;else if(cape>=800)convectiveScore+=2;else if(cape>=300)convectiveScore+=1;
 if(Number.isFinite(liftedIndex)){if(liftedIndex<=-4)convectiveScore+=2;else if(liftedIndex<=-1)convectiveScore+=1;else if(liftedIndex>=2)stratiformScore+=.5}
 if(Number.isFinite(cin)&&cape>=300){if(cin<=25)convectiveScore+=1;else if(cin<=75)convectiveScore+=.5;else if(cin>=200)convectiveScore-=1.5}
 const lowStratus=Number.isFinite(lowCloud)&&lowCloud>=72||Number.isFinite(cover)&&cover>=88;if(lowStratus)stratiformScore+=1.5;if(Number.isFinite(humidity)&&humidity>=90)stratiformScore+=1;if(daylight&&Number.isFinite(sunshine)&&sunshine<=600)stratiformScore+=.5;
 let character='indeterminate';if(directPartition&&rain>=.03&&showers>=.03&&convectiveFraction>=.3&&convectiveFraction<=.7)character='mixed';else if(directPartition&&showers>=.05&&convectiveFraction>=.6&&convectiveScore>=stratiformScore-1)character='convective';else if(directPartition&&rain>=.05&&convectiveFraction<=.25&&stratiformScore>=convectiveScore-1)character='stratiform';else if(convectiveScore>=5&&convectiveScore>=stratiformScore+2)character='convective';else if(stratiformScore>=5&&stratiformScore>=convectiveScore+2)character='stratiform';return{character,convectiveFraction,directPartition}
}
function showerEquivalentCode(code,total,snowfall){if([68,69].includes(code))return total>=2.5?84:83;if([71,73,75,77].includes(code)||snowfall>=.05)return snowfall>=2?86:85;if([95,96,97,99].includes(code))return code;return total>=10?82:total>=2.5?81:80}
function stratiformEquivalentCode(code,total,snowfall){if([83,84].includes(code))return total>=2.5?69:68;if([85,86].includes(code)||snowfall>=.05)return snowfall>=2?75:snowfall>=.5?73:71;if([95,96,97,99].includes(code))return code;return total>=10?65:total>=2.5?63:61}
// Anbietervertrag: 1 mm Schmelzwasser = 0,7 cm Neuschnee; mm und cm nie direkt addieren.
const SNOWFALL_CM_PER_MM=.7;
function componentWaterEquivalent(rain,showers,snowfallCm){return rain+showers+snowfallCm/SNOWFALL_CM_PER_MM}
function mixedForecastCode(total,rain,showers,snowCm,code,observed){if(observed||![0,1,2,3,51,53,55,61,63,65,68,69,71,73,75,80,81,82,83,84,85,86].includes(code))return code;const liquid=rain+showers,snowWater=snowCm/.7,sum=liquid+snowWater;if(total<.1||liquid<.05||snowWater<.05||liquid/sum<.1||snowWater/sum<.1||Math.abs(sum-total)>Math.max(.1,total*.2))return code;const showery=[80,81,82,83,84,85,86].includes(code)||showers>rain,moderate=total>.5;return showery?(moderate?84:83):(moderate?69:68)}
function reconcileForecastPrecipitation(amount,probability,code,cloud,context={}){
 let precipitation=Math.max(0,number(amount)??0),rain=Math.max(0,number(context?.rain)??0),showers=Math.max(0,number(context?.showers)??0),snowfall=Math.max(0,number(context?.snowfall)??0),chance=Math.max(0,Math.min(100,number(probability)??0)),weatherCode=Math.round(number(code)??3);const wetCode=FORECAST_PRECIPITATION_CODES.has(weatherCode),wetSignal=wetCode||precipitation>=.01||rain>=.01||showers>=.01||snowfall>=.01,lead=Math.max(0,number(context?.leadHours)??0),supportMinimum=lead<=24?10:lead<=72?15:20,weakAmount=Math.max(precipitation,rain,showers,snowfall)<=.35;
 const suppress=()=>{const cover=number(cloud),dryCode=[45,48].includes(weatherCode)?weatherCode:!Number.isFinite(cover)?3:cover<=15?0:cover<=45?1:cover<=80?2:3;return{precipitation:0,rain:0,showers:0,snowfall:0,probability:chance,code:dryCode,traceSuppressed:true}};
 if(wetSignal&&!context?.observed&&(chance<=5||weakAmount&&chance<supportMinimum))return suppress();if(!wetSignal)return{precipitation,rain,showers,snowfall,probability:chance,code:weatherCode,traceSuppressed:false};
 weatherCode=mixedForecastCode(precipitation,rain,showers,snowfall,weatherCode,Boolean(context?.observed));
 const evidence=precipitationCharacter({...context,rain,showers,cloud},weatherCode),total=Math.max(precipitation,rain+showers,snowfall);if(FORECAST_STRATIFORM_CODES.has(weatherCode)&&evidence.character==='convective'&&![56,57,66,67].includes(weatherCode)){weatherCode=showerEquivalentCode(weatherCode,total,snowfall);if(snowfall<.05&&![83,84,85,86].includes(weatherCode)){showers=Math.max(showers,precipitation);rain=0}}else if(FORECAST_SHOWER_CODES.has(weatherCode)&&evidence.character==='stratiform'&&![95,96,97,99].includes(weatherCode)){weatherCode=stratiformEquivalentCode(weatherCode,total,snowfall);if(snowfall<.05&&![68,69,71,73,75].includes(weatherCode)){rain=Math.max(rain,precipitation);showers=0}}
 return{precipitation,rain,showers,snowfall,probability:chance,code:weatherCode,traceSuppressed:false,precipitationCharacter:evidence.character}
}
function distance(lat1,lon1,lat2,lon2){const r=6371000,t=x=>x*Math.PI/180,dLat=t(lat2-lat1),dLon=t(lon2-lon1),a=Math.sin(dLat/2)**2+Math.cos(t(lat1))*Math.cos(t(lat2))*Math.sin(dLon/2)**2;return 2*r*Math.asin(Math.sqrt(a))}
function bearingTowards(lat1,lon1,lat2,lon2){const toRad=value=>value*Math.PI/180,toDeg=value=>value*180/Math.PI,phi1=toRad(lat1),phi2=toRad(lat2),deltaLon=toRad(lon2-lon1),y=Math.sin(deltaLon)*Math.cos(phi2),x=Math.cos(phi1)*Math.sin(phi2)-Math.sin(phi1)*Math.cos(phi2)*Math.cos(deltaLon);return(toDeg(Math.atan2(y,x))+360)%360}
function destinationPoint(lat,lon,bearingDeg,distanceKm){const radius=6371,angular=Math.max(0,Number(distanceKm)||0)/radius,bearing=Number(bearingDeg)*Math.PI/180,phi1=Number(lat)*Math.PI/180,lambda1=Number(lon)*Math.PI/180,phi2=Math.asin(Math.sin(phi1)*Math.cos(angular)+Math.cos(phi1)*Math.sin(angular)*Math.cos(bearing)),lambda2=lambda1+Math.atan2(Math.sin(bearing)*Math.sin(angular)*Math.cos(phi1),Math.cos(angular)-Math.sin(phi1)*Math.sin(phi2));return{latitude:phi2*180/Math.PI,longitude:((lambda2*180/Math.PI+540)%360)-180}}
function at(v,i){return Array.isArray(v)?v[i]:undefined}
function json(data,status=200,headers={}){return new Response(JSON.stringify(data),{status,headers:{...CORS,...headers}})}
const REGIONAL_ENSEMBLE_ADAPTERS={
 icon_d2_ruc_eps:{endpoint:'MID_DWD_RUC_EPS_POINT_ENDPOINT',token:'MID_DWD_RUC_EPS_POINT_TOKEN',label:'DWD ICON-D2-RUC-EPS'},
 knmi_harmonie_arome_cy43_eps:{endpoint:'MID_KNMI_HARMONIE_EPS_POINT_ENDPOINT',token:'MID_KNMI_HARMONIE_EPS_POINT_TOKEN',label:'KNMI HARMONIE-AROME Cy43 EPS'},
 eccc_reps:{endpoint:'MID_ECCC_REPS_POINT_ENDPOINT',token:'MID_ECCC_REPS_POINT_TOKEN',label:'ECCC REPS'}
};
function dwdRucR2Configured(env){return Boolean(env?.MID_DWD_RUC_DATA&&typeof env.MID_DWD_RUC_DATA.get==='function')}
const DWD_RUC_STATIC_DEFAULT='https://midwx.app/ruc/';
function dwdRucStaticBaseUrl(env){const raw=String(env?.MID_DWD_RUC_STATIC_BASE_URL||DWD_RUC_STATIC_DEFAULT).trim();if(!raw||raw==='disabled')return null;try{const url=new URL(raw);if(url.protocol!=='https:'&&url.protocol!=='http:')return null;url.pathname=url.pathname.replace(/\/?$/,'/');url.search='';url.hash='';return url}catch{return null}}
function dwdRucStaticConfigured(env){return Boolean(dwdRucStaticBaseUrl(env))}
function dwdRucStorageConfigured(env){return dwdRucR2Configured(env)||dwdRucStaticConfigured(env)}
let dwdRucLatestCache=null,dwdRucStaticLatestCache=null;const dwdRucLookupCache=new Map(),dwdRucStaticLookupCache=new Map(),dwdRucStaticObjectCache=new Map();
async function dwdRucR2Json(bucket,key){const object=await bucket.get(key);if(!object)return null;try{return JSON.parse(await object.text())}catch{return null}}
async function dwdRucR2Range(bucket,key,offset,length){const object=await bucket.get(key,{range:{offset,length}});if(!object)return null;return new Uint8Array(await object.arrayBuffer())}
function dwdRucMetaTimestamp(meta){const raw=String(meta?.run||meta?.generatedAt||''),compact=raw.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(?:\d{2})?$/);if(compact)return Date.UTC(Number(compact[1]),Number(compact[2])-1,Number(compact[3]),Number(compact[4]));return Date.parse(/[zZ]|[+-]\d{2}:?\d{2}$/.test(raw)?raw:`${raw}Z`)}
function dwdRucMetaFresh(meta){const stamp=dwdRucMetaTimestamp(meta);return Number.isFinite(stamp)&&stamp<=Date.now()+90*60000&&Date.now()-stamp<=4*3600000}
async function dwdRucR2Latest(bucket){if(dwdRucLatestCache&&Date.now()-dwdRucLatestCache.at<45*1000&&dwdRucMetaFresh(dwdRucLatestCache.meta))return dwdRucLatestCache.meta;const meta=await dwdRucR2Json(bucket,'latest.json');if(!meta||meta.schema!=='mid.dwd.ruc.grid.v2'||!dwdRucMetaFresh(meta))return null;dwdRucLatestCache={at:Date.now(),meta};return meta}
async function dwdRucR2Health(env){
 if(!dwdRucR2Configured(env))return{configured:false,ready:false,fresh:false,schemaValid:false,reason:'MID_DWD_RUC_DATA nicht gebunden'};
 const bucket=env.MID_DWD_RUC_DATA,meta=await dwdRucR2Json(bucket,'latest.json');if(!meta)return{configured:true,ready:false,fresh:false,schemaValid:false,reason:'latest.json fehlt oder ist ungültig'};
 const schemaValid=meta.schema==='mid.dwd.ruc.grid.v2',stamp=dwdRucMetaTimestamp(meta),ageHours=Number.isFinite(stamp)?Math.max(0,(Date.now()-stamp)/3600000):null,fresh=schemaValid&&dwdRucMetaFresh(meta),pointCount=Number(meta.pointCount)||0,memberCount=Number(meta?.eps?.memberCount)||0,required={lookup:meta?.lookup?.key,deterministic:meta?.deterministic?.key,epsSummary:meta?.epsSummary?.key,epsMembers:meta?.eps?.key},keysPresent=Object.fromEntries(Object.entries(required).map(([name,key])=>[name,Boolean(key)])),objectsPresent={...keysPresent};
 if(typeof bucket.head==='function'){await Promise.all(Object.entries(required).map(async([name,key])=>{if(!key){objectsPresent[name]=false;return}try{objectsPresent[name]=Boolean(await bucket.head(key))}catch{objectsPresent[name]=false}}))}
 const objectsReady=Object.values(objectsPresent).every(Boolean),timeCount=Array.isArray(meta.times)?meta.times.length:0,ready=Boolean(schemaValid&&fresh&&pointCount>0&&timeCount>=4&&memberCount>=2&&objectsReady);
 return{configured:true,ready,fresh,schemaValid,backend:'r2',run:String(meta.run||''),generatedAt:String(meta.generatedAt||''),ageHours:ageHours==null?null:Number(ageHours.toFixed(2)),pointCount,timeCount,epsMemberCount:memberCount,nativeEpsMembers:true,objectsPresent,reason:ready?undefined:!schemaValid?'Schema ungültig':!fresh?'RUC-Lauf nicht frisch':!objectsReady?'Laufobjekte unvollständig':'Metadaten unvollständig'}
}
function dwdRucStaticObjectUrl(base,key){const clean=String(key||'');if(!clean||clean.startsWith('/')||clean.includes('..')||!clean.startsWith('runs/'))return null;try{const url=new URL(clean,base);if(url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return null;return url}catch{return null}}

const MID_PHASE_EXTERNAL_SUBREQUEST_CAP=46;
const MID_PHASE_RUC_SUBREQUEST_CAP=30;
const MID_PHASE_LOOKUP_SUBREQUEST_CAP=14;
// Counters are explicitly scoped to one phase-grid invocation, including
// native Pages/codec, model metadata and forecast calls. No global quota state.
function midPhaseRequestBudget(deadlineMs){
 const nativeDeadlineMs=Math.min(deadlineMs-9000,Date.now()+11000);
 return{
  limit:MID_PHASE_EXTERNAL_SUBREQUEST_CAP,nativeLimit:MID_PHASE_RUC_SUBREQUEST_CAP,
  lookupLimit:MID_PHASE_LOOKUP_SUBREQUEST_CAP,used:0,nativeUsed:0,lookupUsed:0,
  providerUsed:0,denied:0,
  remaining(ms,kind){
   const stop=kind==='native'||kind==='lookup'?nativeDeadlineMs:deadlineMs;
   return Math.max(0,Math.min(ms,stop-Date.now()-650));
  },
  claim(kind){
   if(!['native','lookup','provider'].includes(kind)||
      this.remaining(1000,kind)<250||this.used>=this.limit||
      (kind!=='provider'&&this.nativeUsed>=this.nativeLimit)||
      (kind==='lookup'&&this.lookupUsed>=this.lookupLimit)){
    this.denied++;return false;
   }
   this.used++;
   if(kind==='provider')this.providerUsed++;
   else{this.nativeUsed++;if(kind==='lookup')this.lookupUsed++}
   return true;
  }
 };
}
// Phase-only GET with one deadline across headers and decoded body.
// Other MID routes keep their existing transport semantics.
async function midPhaseNativeReadResponse(url,init,timeoutMs,budget,kind,read){
 if(!budget){
  const response=await fetchWithDeadline(url,init,timeoutMs);
  return response.ok?read(response):null;
 }
 const ms=budget.remaining(timeoutMs,kind);
 if(ms<250||!budget.claim(kind))return null;
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(new DOMException('Native phase I/O deadline','TimeoutError')),ms);
 try{
  const response=await fetch(url,{...init,redirect:'manual',signal:controller.signal});
  if(!response.ok)return null;
  return await read(response);
 }finally{clearTimeout(timer)}
}

async function dwdRucStaticJson(base,key,healthProbe=false,budget=null){
 try{
  const url=key==='latest.json'?new URL('latest.json',base):dwdRucStaticObjectUrl(base,key);
  if(!url)return null;
  if(healthProbe&&key==='latest.json')url.searchParams.set('mid_ruc_health_probe',String(Date.now()));
  const strictOrigin=base.toString()==='https://meteomartini.github.io/MID-Data/';
  return await midPhaseNativeReadResponse(url.toString(),
   {...(strictOrigin?{redirect:'error',credentials:'omit'}:{}),headers:{Accept:'application/json','Cache-Control':'no-cache'},
    cf:{cacheEverything:key!=='latest.json',cacheTtl:key==='latest.json'?0:31536000}},
   8000,budget,'native',response=>strictOrigin&&(response.redirected||response.url!==url.toString())?null:response.json());
 }catch{return null}
}
async function dwdRucStaticMetadata(base,healthProbe=false,budget=null){
 const pointer=await dwdRucStaticJson(base,'latest.json',healthProbe,budget);
 if(!pointer)return null;
 if(pointer.dataContract===undefined)return base.toString()==='https://meteomartini.github.io/MID-Data/'?null:pointer;
 if(pointer.dataContract!=='ruc-schema-v1')return null;
 const ref=pointer.snapshot;
 if(!ref||!/^[a-f0-9]{64}$/.test(ref.sha256)||ref.key!==`snapshots/${ref.sha256}.json`||!Number.isInteger(ref.bytes)||ref.bytes<1||ref.bytes>8000000)return null;
 try{
  const url=new URL(ref.key,base);
  const strictOrigin=base.toString()==='https://meteomartini.github.io/MID-Data/';
  const bytes=await midPhaseNativeReadResponse(url.toString(),{...(strictOrigin?{redirect:'error',credentials:'omit'}:{}),headers:{Accept:'application/json','Accept-Encoding':'identity'},cf:{cacheEverything:true,cacheTtl:31536000}},8000,budget,'native',response=>strictOrigin&&(response.redirected||response.url!==url.toString())?null:readRucCanaryResponse(response,ref.bytes));
  if(!bytes||bytes.byteLength!==ref.bytes)return null;
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
  if(hash!==ref.sha256)return null;
  const meta=JSON.parse(new TextDecoder().decode(bytes));
  if(meta.schema!=='mid.dwd.ruc.grid.v2')return null;
  return{...meta,dataContract:'ruc-schema-v1',snapshot:ref};
 }catch{return null}
}
async function midRucDataProxy(request,env){
 const input=new URL(request.url),prefix='/ruc/';
 if(!['www.midwx.app','midwx.app'].includes(input.hostname)||!input.pathname.startsWith(prefix)||!['GET','HEAD'].includes(request.method))return new Response('RUC request not supported',{status:404});
 const base=dwdRucStaticBaseUrl(env);
 if(env?.MID_RUC_DATA_PLANE_MODE!=='independent-v1'||base?.toString()!=='https://meteomartini.github.io/MID-Data/')return new Response('Independent RUC route not qualified',{status:503,headers:{'cache-control':'no-store'}});
 const key=input.pathname.slice(prefix.length),headers={'x-mid-ruc-data-plane':'independent-v1','cache-control':'no-store'};
 if(key==='latest.json'){
  const meta=await dwdRucStaticMetadata(base,true);
  if(!meta)return new Response('RUC catalog unavailable',{status:503,headers});
  return new Response(request.method==='HEAD'?null:JSON.stringify(meta),{headers:{...headers,'content-type':'application/json'}});
 }
 if(!(/^(?:snapshots\/(?:fast-)?[a-f0-9]{64}\.json|runs\/[a-zA-Z0-9_./-]+|fast\/(?:paged-shadow\.json|publisher-proof\.v3\.json|pages\/20\d{6}T\d{4}\/(?:lookup|deterministic|rapid-5m|rapid-15m)\/\d{4}(?:\.gzip)?\.bin))$/.test(key))||key.split('/').some(part=>!part||part==='.'||part==='..'))return new Response('Invalid RUC key',{status:400,headers});
 try{
  const immutable=!['fast/paged-shadow.json','fast/publisher-proof.v3.json'].includes(key);
  const target=new URL(key,base),response=await fetchWithDeadline(target.toString(),{method:request.method,redirect:'error',headers:{Accept:'*/*','Accept-Encoding':'identity'},cf:{cacheEverything:immutable,cacheTtl:immutable?31536000:0}},12000);
  for(const name of ['content-type','etag','last-modified'])if(response.headers.has(name))headers[name]=response.headers.get(name);
  if(response.ok&&immutable)headers['cache-control']='public, max-age=31536000, immutable';
  return new Response(response.body,{status:response.status,headers});
 }catch{return new Response('RUC object unavailable; refresh catalog',{status:502,headers})}
}
async function dwdRucStaticObject(base,key,budget=null,kind='native'){
 const url=dwdRucStaticObjectUrl(base,key);if(!url)return null;
 const cacheKey=url.toString(),cached=dwdRucStaticObjectCache.get(cacheKey);
 if(cached&&Date.now()-cached.at<15*60*1000)return cached.bytes;
 try{
  const bytes=await midPhaseNativeReadResponse(cacheKey,
   {headers:{Accept:'application/octet-stream','Accept-Encoding':'identity'},
    cf:{cacheEverything:true,cacheTtl:31536000}},12000,budget,kind,
   async response=>new Uint8Array(await response.arrayBuffer()));
  if(!bytes)return null;
  dwdRucStaticObjectCache.set(cacheKey,{at:Date.now(),bytes});
  if(dwdRucStaticObjectCache.size>24)dwdRucStaticObjectCache.delete(dwdRucStaticObjectCache.keys().next().value);
  return bytes;
 }catch{return null}
}
function dwdRucStaticPageInfo(spec){const pages=spec?.pages,chunkRecords=Number(pages?.chunkRecords),recordBytes=Number(pages?.recordBytes||spec?.recordBytes),chunkCount=Number(pages?.chunkCount),prefix=String(pages?.prefix||''),chunkKeys=pages?.chunkKeys;if(chunkKeys!==undefined&&(!Array.isArray(chunkKeys)||chunkKeys.length!==chunkCount))return null;return chunkRecords>0&&recordBytes>0&&chunkCount>0&&prefix.startsWith('runs/')?{chunkRecords,recordBytes,chunkCount,prefix,chunkKeys,records:pages.records,losslessV1:pages.losslessV1}:null}
async function dwdRucStaticCodecObject(base,key,limit,parentSignal,budget=null,kind='native'){
 const url=dwdRucStaticObjectUrl(base,key);if(!url)throw Error('RUC codec key');
 const ms=budget?budget.remaining(3000,kind):3000;
 if(budget&&(ms<250||!budget.claim(kind)))throw Error('RUC phase codec budget');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(new DOMException('RUC codec deadline','TimeoutError')),ms);
 const onAbort=()=>controller.abort(parentSignal?.reason||new DOMException('RUC codec parent aborted','AbortError'));
 if(parentSignal?.aborted)onAbort();else parentSignal?.addEventListener('abort',onAbort,{once:true});
 try{const response=await fetch(url.toString(),{signal:controller.signal,redirect:budget?'manual':undefined,headers:{Accept:'application/octet-stream','Accept-Encoding':'identity'},cf:{cacheEverything:true,cacheTtl:31536000}});return await readRucCanaryResponse(response,limit)}
 finally{clearTimeout(timer);parentSignal?.removeEventListener('abort',onAbort)}
}
async function dwdRucStaticRecord(base,spec,recordIndex,allowCodec=false,budget=null,kind='native'){
 if(spec?.compressedPages){
  const loaded=await preparedRucCompressedRecordReader.readRecord(base.toString(),spec,recordIndex,
    (key,limit,signal)=>dwdRucStaticCodecObject(base,key,limit,signal,budget,kind),{enabled:true});
  if(!loaded.bytes)return null;
  const result=loaded.bytes;result.midRucTransport=loaded.transport;result.midRucCodecReason=loaded.reason;
  return result;
 }const page=dwdRucStaticPageInfo(spec);if(!page||!Number.isInteger(recordIndex)||recordIndex<0)return null;const chunkIndex=Math.floor(recordIndex/page.chunkRecords);if(chunkIndex>=page.chunkCount)return null;const key=page.chunkKeys===undefined?`${page.prefix}/${String(chunkIndex).padStart(4,'0')}.bin`:page.chunkKeys[chunkIndex];if(typeof key!=='string'||!key.startsWith(page.prefix.split('/').slice(0,2).join('/')+'/')||key.includes('..')||!key.endsWith('.bin')||/[?#%\\]/.test(key))return null;const loaded=await loadRucDualReadChunk(base,page,chunkIndex,key,()=>dwdRucStaticObject(base,key,budget,kind),(wireKey,limit)=>dwdRucStaticCodecObject(base,wireKey,limit,undefined,budget,kind),allowCodec),bytes=loaded.bytes;if(!bytes)return null;const local=recordIndex%page.chunkRecords,offset=local*page.recordBytes;if(offset+page.recordBytes>bytes.length)return null;const result=bytes.slice(offset,offset+page.recordBytes);if(page.losslessV1){result.midRucTransport=loaded.transport;result.midRucCodecReason=loaded.reason}return result}
function dwdRucSupportedStaticProfile(meta){
 if(meta?.schema!=='mid.dwd.ruc.grid.v2'||meta.dataContract!==undefined&&meta.dataContract!=='ruc-schema-v1')return false;
 if(meta.storageProfile==='pages-free-v1')return true;
 return meta.storageProfile==='pages-lossless-v1'&&meta.migration?.productionEnabled===true&&
   meta.pages?.profile==='pages-lossless-v1'&&meta.pages?.losslessTransport?.profile==='mid.ruc.compressed-pages.v1'&&
   meta.pages.losslessTransport.mode==='replacement'&&meta.pages.losslessTransport.rawRetained===false;
}
async function dwdRucStaticLatest(env,budget=null){const base=dwdRucStaticBaseUrl(env);if(!base)return null;if(dwdRucStaticLatestCache&&dwdRucStaticLatestCache.base===base.toString()&&Date.now()-dwdRucStaticLatestCache.at<45*1000&&dwdRucMetaFresh(dwdRucStaticLatestCache.meta))return{base,meta:dwdRucStaticLatestCache.meta};const meta=await dwdRucStaticMetadata(base,false,budget);if(!dwdRucSupportedStaticProfile(meta)||!dwdRucMetaFresh(meta))return null;dwdRucStaticLatestCache={at:Date.now(),base:base.toString(),meta};return{base,meta}}
async function dwdRucStaticHealth(env){const base=dwdRucStaticBaseUrl(env);if(!base)return{configured:false,ready:false,fresh:false,schemaValid:false,backend:'pages',reason:'statischer RUC-Datenweg deaktiviert'};const meta=await dwdRucStaticMetadata(base,true);if(!meta)return{configured:true,ready:false,fresh:false,schemaValid:false,backend:'pages',reason:'GitHub-Pages latest.json fehlt oder ist ungültig'};const schemaValid=dwdRucSupportedStaticProfile(meta),fresh=schemaValid&&dwdRucMetaFresh(meta),stamp=dwdRucMetaTimestamp(meta),ageHours=Number.isFinite(stamp)?Math.max(0,(Date.now()-stamp)/3600000):null,pointCount=Number(meta.pointCount)||0,timeCount=Array.isArray(meta.times)?meta.times.length:0,memberCount=Number(meta?.eps?.memberCount)||0,objectsPresent={lookup:false,deterministic:false,epsSummary:false,epsMembers:false,rapidPrecip5:false,rapidConvection15:false,rapidExtreme:false,rapidReflectivity15:false,rapidPhase15:false,rapidSevere15:false,rapidSolar15:false,rapidState15:false,specialistHourly:false};if(schemaValid){const probes=[['lookup',meta.lookup],['deterministic',meta.deterministic],['epsSummary',meta.epsSummary],['rapidPrecip5',meta?.rapid?.precip5],['rapidConvection15',meta?.rapid?.convection15],['rapidReflectivity15',meta?.rapid?.reflectivity15],['rapidPhase15',meta?.rapid?.phase15],['rapidSevere15',meta?.rapid?.severe15],['rapidSolar15',meta?.rapid?.solar15],['rapidState15',meta?.rapid?.state15],['specialistHourly',meta?.rapid?.specialistHourly]].filter(([,spec])=>spec);await Promise.all(probes.map(async([name,spec])=>{objectsPresent[name]=Boolean(await dwdRucStaticRecord(base,spec,0))}));objectsPresent.rapidExtreme=Boolean(meta?.rapidExtreme?.key&&await dwdRucStaticJson(base,meta.rapidExtreme.key))}const objectsReady=objectsPresent.lookup&&objectsPresent.deterministic&&objectsPresent.epsSummary&&objectsPresent.rapidPrecip5&&objectsPresent.rapidConvection15&&objectsPresent.rapidExtreme,ready=Boolean(schemaValid&&fresh&&pointCount>0&&timeCount>=4&&memberCount>=2&&objectsReady);const codecPilot=await dwdRucDualReadHealth(base,meta,env);return{configured:true,ready,fresh,schemaValid,codecPilot,fullCodec:meta.storageProfile==='pages-lossless-v1'?{advertised:true,verified:objectsReady,rawRetained:false}:{advertised:false},backend:'pages',dataContract:meta.dataContract||'legacy',dataBaseUrl:base.toString(),storageProfile:String(meta.storageProfile||''),run:String(meta.run||''),generatedAt:String(meta.generatedAt||''),ageHours:ageHours==null?null:Number(ageHours.toFixed(2)),pointCount,timeCount,epsMemberCount:memberCount,nativeEpsMembers:false,objectsPresent,reason:ready?undefined:!schemaValid?'Schema/Pages-Profil ungültig':!fresh?'RUC-Lauf nicht frisch':!objectsReady?'Pages-Laufobjekte unvollständig':'Metadaten unvollständig'}}
async function dwdRucRapidExtremeSnapshot(env){const current=await dwdRucStaticLatest(env);if(!current)return null;const{base,meta}=current,spec=meta?.rapidExtreme,key=String(spec?.key||'');if(!key)return null;const payload=await dwdRucStaticJson(base,key);if(!payload||!['mid.dwd.ruc.rapid-extreme.v1','mid.dwd.ruc.rapid-extreme.v2','mid.dwd.ruc.rapid-extreme.v3','mid.dwd.ruc.rapid-extreme.v4'].includes(payload.schema)||String(payload.run)!==String(meta.run)||!Array.isArray(payload.cells))return null;return payload}
async function dwdRucStorageHealth(env){let r2=null;if(dwdRucR2Configured(env)){r2=await dwdRucR2Health(env);if(r2.ready)return r2}const pages=await dwdRucStaticHealth(env);if(pages.ready)return pages;return r2?.configured?{...r2,fallbackBackend:'pages',fallbackReady:Boolean(pages.ready)}:pages}
function dwdRucLookupOffset(meta,lat,lon){const g=meta?.grid||{},latMin=Number(g.latMin),lonMin=Number(g.lonMin),dy=Number(g.dy),dx=Number(g.dx),ny=Number(g.ny),nx=Number(g.nx);if(![latMin,lonMin,dy,dx,ny,nx].every(Number.isFinite)||dx<=0||dy<=0)return null;const x=Math.round((lon-lonMin)/dx),y=Math.round((lat-latMin)/dy);if(x<0||y<0||x>=nx||y>=ny)return null;return(y*nx+x)*4}
function dwdRucDecodeI16Record(bytes,spec,times){const axis=Array.isArray(spec?.times)&&spec.times.length?spec.times:times,fields=spec?.fields||[],view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),hourly={time:axis};for(let f=0;f<fields.length;f++){const field=fields[f],values=[];for(let t=0;t<axis.length;t++){const raw=view.getInt16((t*fields.length+f)*2,true);values.push(raw===-32768?null:raw*Number(field.scale)+Number(field.offset||0))}hourly[field.name]=values}return hourly}
function dwdRucDecodeI16(bytes,meta){return dwdRucDecodeI16Record(bytes,meta.deterministic,meta.times||[])}
async function dwdRucR2Context(lat,lon,env){if(!dwdRucR2Configured(env))return null;const bucket=env.MID_DWD_RUC_DATA,meta=await dwdRucR2Latest(bucket);if(!meta)return null;const offset=dwdRucLookupOffset(meta,lat,lon);if(offset===null||!meta.lookup?.key)return null;const cacheKey=`${meta.run}:${offset}`,cached=dwdRucLookupCache.get(cacheKey);if(cached&&Date.now()-cached.at<10*60*1000)return{bucket,meta,pointIndex:cached.pointIndex};const lookup=await dwdRucR2Range(bucket,meta.lookup.key,offset,4);if(!lookup||lookup.length!==4)return null;const pointIndex=new DataView(lookup.buffer,lookup.byteOffset,4).getUint32(0,true);if(pointIndex===0xffffffff||pointIndex>=Number(meta.pointCount||0))return null;dwdRucLookupCache.set(cacheKey,{at:Date.now(),pointIndex});if(dwdRucLookupCache.size>1024)dwdRucLookupCache.delete(dwdRucLookupCache.keys().next().value);return{bucket,meta,pointIndex}}
async function dwdRucStaticContext(lat,lon,env){const current=await dwdRucStaticLatest(env);if(!current)return null;const{base,meta}=current,offset=dwdRucLookupOffset(meta,lat,lon);if(offset===null)return null;const recordIndex=offset/4,cacheKey=`${meta.run}:${recordIndex}`,cached=dwdRucStaticLookupCache.get(cacheKey);if(cached&&Date.now()-cached.at<10*60*1000)return{base,meta,pointIndex:cached.pointIndex};const lookup=await dwdRucStaticRecord(base,meta.lookup,recordIndex);if(!lookup||lookup.length!==4)return null;const pointIndex=new DataView(lookup.buffer,lookup.byteOffset,4).getUint32(0,true);if(pointIndex===0xffffffff||pointIndex>=Number(meta.pointCount||0))return null;dwdRucStaticLookupCache.set(cacheKey,{at:Date.now(),pointIndex});if(dwdRucStaticLookupCache.size>1024)dwdRucStaticLookupCache.delete(dwdRucStaticLookupCache.keys().next().value);return{base,meta,pointIndex}}
async function dwdRucR2RapidPayload(context){const{bucket,meta,pointIndex}=context,products=meta?.rapid&&typeof meta.rapid==='object'?meta.rapid:{},rapid={};await Promise.all(Object.entries(products).map(async([id,spec])=>{const recordBytes=Number(spec?.recordBytes);if(!spec?.key||!Number.isFinite(recordBytes)||recordBytes<=0)return;const bytes=await dwdRucR2Range(bucket,spec.key,pointIndex*recordBytes,recordBytes);if(bytes&&bytes.length===recordBytes)rapid[id]=dwdRucDecodeI16Record(bytes,spec,Array.isArray(spec?.times)?spec.times:[])}));return rapid}
async function dwdRucR2PointPayload(lat,lon,env){const context=await dwdRucR2Context(lat,lon,env);if(!context)return null;const{bucket,meta,pointIndex}=context,det=meta.deterministic;if(!det?.key||!Number.isFinite(Number(det.recordBytes)))return null;const bytes=await dwdRucR2Range(bucket,det.key,pointIndex*Number(det.recordBytes),Number(det.recordBytes));if(!bytes||bytes.length!==Number(det.recordBytes))return null;const rapid=await dwdRucR2RapidPayload(context);return{latitude:lat,longitude:lon,timezone:'GMT',utc_offset_seconds:0,hourly:dwdRucDecodeI16(bytes,meta),rapid,mid_ruc:{run:meta.run,generatedAt:meta.generatedAt,source:'DWD ICON-D2-RUC',storage:'R2',rapidProducts:Object.keys(rapid)}}}
async function dwdRucStaticRapidPayload(context){const{base,meta,pointIndex}=context,products=meta?.rapid&&typeof meta.rapid==='object'?meta.rapid:{},rapid={};await Promise.all(Object.entries(products).map(async([id,spec])=>{const bytes=await dwdRucStaticRecord(base,spec,pointIndex);if(bytes)rapid[id]=dwdRucDecodeI16Record(bytes,spec,Array.isArray(spec?.times)?spec.times:[])}));return rapid}
function dwdRucRapidPhaseTimeIndex(spec,targetMs){const times=Array.isArray(spec?.times)?spec.times:[],parsed=times.map(value=>dwdRucMetaTimestamp({run:String(value)}));let best=-1,bestDelta=Infinity;for(let index=0;index<parsed.length;index++){const stamp=parsed[index],delta=Math.abs(stamp-targetMs);if(Number.isFinite(stamp)&&delta<bestDelta){best=index;bestDelta=delta}}return best>=0&&bestDelta<=7.5*60000?{index:best,time:String(times[best]),stamp:parsed[best],deltaMs:bestDelta}:null}
// Strictly bounded phase-grid reads. 247 independent sequential record requests
// exceed the client deadline on a cold Pages cache; never spawn an unbounded
// burst of compressed-part fetch/decode operations. Preserve original cell order.
async function dwdRucPhaseBoundedMap(items,read,limit=8){
 const result=Array(items.length).fill(null);let next=0;
 await Promise.all(Array.from({length:Math.min(limit,items.length)},async()=>{
  while(next<items.length){
   const index=next++;
   try{result[index]=await read(items[index])}catch{result[index]=null}
  }
 }));
 return result;
}
async function dwdRucStaticPhaseGrid(lats,lons,targetMs,env,budget=null){
 const current=await dwdRucStaticLatest(env,budget);if(!current)return null;const{base,meta}=current,spec=meta?.rapid?.phase15,timePick=dwdRucRapidPhaseTimeIndex(spec,targetMs);if(!spec||!timePick||!Array.isArray(spec.times)||spec.times.length<2||spec.times.some((t,i)=>i&&dwdRucMetaTimestamp({run:String(t)})-dwdRucMetaTimestamp({run:String(spec.times[i-1])})!==900000)||!Array.isArray(spec.fields)||!['rain','snowfall_water_equivalent','graupel_water_equivalent'].every(name=>spec.fields.some(x=>x.name===name&&x.unit==='mm'&&Number.isFinite(Number(x.scale))&&Number(x.scale)>0)))return null;
 const coordinates=[];for(const lat of lats)for(const lon of lons)coordinates.push({lat,lon});
 // Original lookup records can repeat where the view grid oversamples ICON-D2.
 // Resolve each native lookup once, with capped I/O. Missing IDs remain Missing.
 const lookupOffsets=coordinates.map(point=>dwdRucLookupOffset(meta,point.lat,point.lon));
 const uniqueLookupRecords=[...new Set(lookupOffsets.filter(Number.isInteger).map(offset=>offset/4))];
 const lookupPoints=await dwdRucPhaseBoundedMap(uniqueLookupRecords,async recordIndex=>{
  const cacheKey=`${meta.run}:${recordIndex}`,cached=dwdRucStaticLookupCache.get(cacheKey);
  if(cached&&Date.now()-cached.at<10*60*1000)return cached.pointIndex;
  const lookup=await dwdRucStaticRecord(base,meta.lookup,recordIndex,false,budget,'lookup');
  if(!lookup||lookup.length!==4)return null;
  const pointIndex=new DataView(lookup.buffer,lookup.byteOffset,4).getUint32(0,true);
  if(pointIndex===0xffffffff||pointIndex>=Number(meta.pointCount||0))return null;
  dwdRucStaticLookupCache.set(cacheKey,{at:Date.now(),pointIndex});
  return pointIndex;
 },budget?4:8);
 const lookupByRecord=new Map(uniqueLookupRecords.map((key,i)=>[key,lookupPoints[i]]));
 const pointRefs=lookupOffsets.map(offset=>offset===null?null:lookupByRecord.get(offset/4)??null);
 const unique=[...new Set(pointRefs.filter(Number.isInteger))];
 const decodedRecords=await dwdRucPhaseBoundedMap(unique,async pointIndex=>{
  const bytes=await dwdRucStaticRecord(base,spec,pointIndex,false,budget,'native');if(!bytes)return null;
  const decoded=dwdRucDecodeI16Record(bytes,spec,spec.times||[]);
  return{rain:decoded.rain?.[timePick.index],snow:decoded.snowfall_water_equivalent?.[timePick.index],graupel:decoded.graupel_water_equivalent?.[timePick.index]};
 },budget?4:8);
 const decodedByPoint=new Map(unique.map((key,i)=>[key,decodedRecords[i]]).filter(([,row])=>row));
 const rain=[],snowfallWaterEquivalent=[],graupelWaterEquivalent=[];let valid=0;for(const pointIndex of pointRefs){const row=decodedByPoint.get(pointIndex);if(row&&[row.rain,row.snow,row.graupel].some(v=>typeof v==='number'&&Number.isFinite(v)&&v>=0))valid++;rain.push(typeof row?.rain==='number'&&Number.isFinite(row.rain)&&row.rain>=0?row.rain:NaN);snowfallWaterEquivalent.push(typeof row?.snow==='number'&&Number.isFinite(row.snow)&&row.snow>=0?row.snow:NaN);graupelWaterEquivalent.push(typeof row?.graupel==='number'&&Number.isFinite(row.graupel)&&row.graupel>=0?row.graupel:NaN)}
 if(valid===0)return null;return{time:new Date(timePick.stamp).toISOString(),run:String(meta.run||''),rain,snowfallWaterEquivalent,graupelWaterEquivalent,valid,total:coordinates.length,source:'DWD ICON-D2-RUC · native 15 min'}
}
async function dwdRucStaticPointPayload(lat,lon,env){const context=await dwdRucStaticContext(lat,lon,env);if(!context)return null;const{base,meta,pointIndex}=context,bytes=await dwdRucStaticRecord(base,meta.deterministic,pointIndex,env?.MID_DWD_RUC_LOSSLESS_READ!=='disabled');if(!bytes)return null;const rapid=await dwdRucStaticRapidPayload(context);return{latitude:lat,longitude:lon,timezone:'GMT',utc_offset_seconds:0,hourly:dwdRucDecodeI16(bytes,meta),rapid,mid_ruc:{run:meta.run,generatedAt:meta.generatedAt,source:'DWD ICON-D2-RUC',storage:'GitHub Pages',rapidProducts:Object.keys(rapid),...(bytes.midRucTransport?{transport:bytes.midRucTransport,codecReason:bytes.midRucCodecReason}:{})}}}
async function dwdRucEpsSummaryR2Payload(lat,lon,env){const context=await dwdRucR2Context(lat,lon,env);if(!context)return null;const{bucket,meta,pointIndex}=context,spec=meta.epsSummary,times=Array.isArray(spec?.times)&&spec.times.length?spec.times:Array.isArray(meta.times)?meta.times:[],recordBytes=Number(spec?.recordBytes);if(!spec?.key||times.length<4||!Number.isFinite(recordBytes)||recordBytes<=0)return null;const bytes=await dwdRucR2Range(bucket,spec.key,pointIndex*recordBytes,recordBytes);if(!bytes||bytes.length!==recordBytes)return null;return{latitude:lat,longitude:lon,timezone:'GMT',utc_offset_seconds:0,hourly:dwdRucDecodeI16Record(bytes,spec,times),mid_ruc:{run:meta.run,generatedAt:meta.generatedAt,source:'DWD ICON-D2-RUC-EPS',storage:'R2',aggregation:'preprocessed',member_count:Number(meta.eps?.memberCount)||0}}}
async function dwdRucEpsSummaryStaticPayload(lat,lon,env){const context=await dwdRucStaticContext(lat,lon,env);if(!context)return null;const{base,meta,pointIndex}=context,spec=meta.epsSummary,times=Array.isArray(spec?.times)&&spec.times.length?spec.times:Array.isArray(meta.times)?meta.times:[],bytes=await dwdRucStaticRecord(base,spec,pointIndex);if(!bytes||times.length<4)return null;return{latitude:lat,longitude:lon,timezone:'GMT',utc_offset_seconds:0,hourly:dwdRucDecodeI16Record(bytes,spec,times),mid_ruc:{run:meta.run,generatedAt:meta.generatedAt,source:'DWD ICON-D2-RUC-EPS',storage:'GitHub Pages',aggregation:'preprocessed',member_count:Number(meta.eps?.memberCount)||0}}}
async function dwdRucEpsR2Payload(lat,lon,env){const context=await dwdRucR2Context(lat,lon,env);if(!context)return null;const{bucket,meta,pointIndex}=context,spec=meta.eps,memberCount=Number(spec?.memberCount)||0,timeCount=Array.isArray(meta.times)?meta.times.length:0,recordBytes=Number(spec?.recordBytes);if(!spec?.key||memberCount<2||timeCount<4||recordBytes!==timeCount*memberCount*2)return null;const bytes=await dwdRucR2Range(bucket,spec.key,pointIndex*recordBytes,recordBytes);if(!bytes||bytes.length!==recordBytes)return null;const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),scale=Number(spec.scale)||.01,hourly={time:meta.times};for(let member=0;member<memberCount;member++)hourly[`precipitation_member${member+1}`]=[];for(let t=0;t<timeCount;t++)for(let member=0;member<memberCount;member++){const raw=view.getUint16((t*memberCount+member)*2,true),value=raw===65535?null:raw*scale;hourly[`precipitation_member${member+1}`].push(value)}return{latitude:lat,longitude:lon,timezone:'GMT',utc_offset_seconds:0,hourly,mid_ruc:{run:meta.run,generatedAt:meta.generatedAt,source:'DWD ICON-D2-RUC-EPS',storage:'R2',aggregation:'native-members-event-only',member_count:memberCount}}}
function regionalEnsembleConfigured(id,definition,env){if(id==='icon_d2_ruc_eps')return dwdRucR2Configured(env)||Boolean(adapterEndpoint(env,definition.endpoint));if(id==='knmi_harmonie_arome_cy43_eps')return knmiEpsProductionConfigured(env)||Boolean(adapterEndpoint(env,definition.endpoint));return Boolean(adapterEndpoint(env,definition.endpoint))}
function regionalEnsembleCapabilities(env){return Object.fromEntries(Object.entries(REGIONAL_ENSEMBLE_ADAPTERS).map(([id,definition])=>[id,{label:definition.label,configured:regionalEnsembleConfigured(id,definition,env),required:id==='icon_d2_ruc_eps'?['MID_DWD_RUC_DATA or MID_DWD_RUC_EPS_POINT_ENDPOINT',`optional ${definition.token}`]:[definition.endpoint,`optional ${definition.token}`]}]))}
async function regionalEnsembleAdapterPayload(model,lat,lon,days,variables,env){const definition=REGIONAL_ENSEMBLE_ADAPTERS[model];if(!definition)return null;if(model==='icon_d2_ruc_eps'){const r2=await dwdRucEpsR2Payload(lat,lon,env);if(r2)return{...r2,_mid_source:definition.label,_mid_adapter:true};}if(model==='knmi_harmonie_arome_cy43_eps'&&knmiEpsProductionConfigured(env))return knmiEpsProductionAdapterPayload(lat,lon,days,variables,env);const endpoint=adapterEndpoint(env,definition.endpoint);if(!endpoint){const error=new Error(`${definition.label}: numerischer Punktadapter nicht konfiguriert`);error.midStatus=503;error.midRequired=model==='icon_d2_ruc_eps'?['MID_DWD_RUC_DATA or MID_DWD_RUC_EPS_POINT_ENDPOINT',`optional ${definition.token}`]:model==='knmi_harmonie_arome_cy43_eps'?['MID_KNMI_API_KEY',definition.endpoint,`optional ${definition.token}`]:[definition.endpoint,`optional ${definition.token}`];throw error}endpoint.searchParams.set('lat',String(lat));endpoint.searchParams.set('lon',String(lon));endpoint.searchParams.set('forecast_days',String(days));endpoint.searchParams.set('forecast_hours',String(Math.min(14,days*24)));endpoint.searchParams.set('variables',variables.join(','));endpoint.searchParams.set('model',model);const headers={Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},token=String(env?.[definition.token]||'').trim();if(token)headers.Authorization=`Bearer ${token}`;const response=await fetchWithDeadline(endpoint.toString(),{headers},30000),text=await response.text();let payload;try{payload=JSON.parse(text)}catch{throw new Error(`${definition.label}: ungültige JSON-Antwort`)}if(!response.ok)throw new Error(String(payload?.error||payload?.detail||`${definition.label} Adapter HTTP ${response.status}`));if(!Array.isArray(payload?.hourly?.time)||payload.hourly.time.length<4)throw new Error(`${definition.label}: keine vollständige Punktzeitreihe`);return{...payload,_mid_source:definition.label,_mid_adapter:true}}
const CORE_FORECAST_CURRENT='temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index,visibility,cape,sunshine_duration';
const CORE_FORECAST_MINUTELY='precipitation_probability,precipitation,rain,showers,snowfall,weather_code,sunshine_duration';
const CORE_FORECAST_HOURLY='temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,precipitation,rain,showers,snowfall,weather_code,cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index,visibility,cape,lifted_index,convective_inhibition,total_column_integrated_water_vapour,is_day,sunshine_duration';
const CORE_FORECAST_DAILY='weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,moonrise,moonset,moon_phase,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_hours,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,uv_index_max,sunshine_duration';
const CORE_FORECAST_EDGE_FRESH_MS=2*60*1000,CORE_FORECAST_EDGE_STALE_MS=18*3600000,CORE_FORECAST_EDGE_CACHE_VERSION='v5';
function coreForecastTimeZone(value){const candidate=String(value||'').trim();if(!candidate||candidate==='auto')return'auto';if(candidate.length<=80)try{new Intl.DateTimeFormat('en-US',{timeZone:candidate}).format(new Date(0));return candidate}catch{}return'auto'}
function coreForecastElevation(value){const parsed=number(value);return Number.isFinite(parsed)?Math.max(-500,Math.min(9000,Math.round(parsed))):undefined}
function coreForecastCacheRequest(lat,lon,elevation,timeZone,version=CORE_FORECAST_EDGE_CACHE_VERSION){const elevationKey=elevation===undefined?'auto':String(elevation),timeZoneKey=encodeURIComponent(timeZone||'auto');return new Request(`https://mid-core-cache.invalid/${version}/${lat.toFixed(3)}/${lon.toFixed(3)}/e${elevationKey}/tz${timeZoneKey}`)}
async function readCoreForecastEdgeCache(lat,lon,elevation,timeZone){try{const cache=globalThis.caches?.default;if(!cache)return null;const response=await cache.match(coreForecastCacheRequest(lat,lon,elevation,timeZone));if(!response)return null;const row=await response.json(),age=Date.now()-Number(row?.storedAt);if(!row?.payload||!Number.isFinite(age)||age<0||age>CORE_FORECAST_EDGE_STALE_MS||row.payload?._mid_core_proxy?.fallback===true||/MET Norway/i.test(String(row.payload?._mid_core_proxy?.provider||'')))return null;return{payload:row.payload,age}}catch{return null}}
async function writeCoreForecastEdgeCache(lat,lon,elevation,timeZone,payload){try{const cache=globalThis.caches?.default;if(!cache)return;const body=JSON.stringify({storedAt:Date.now(),payload});await cache.put(coreForecastCacheRequest(lat,lon,elevation,timeZone),new Response(body,{headers:{'content-type':'application/json; charset=utf-8','cache-control':`public, max-age=${Math.round(CORE_FORECAST_EDGE_STALE_MS/1000)}`}}))}catch{}}
function validCoreForecastPayload(payload){return Boolean(payload&&typeof payload==='object'&&payload.current&&payload.hourly&&payload.daily&&Array.isArray(payload.hourly.time)&&Array.isArray(payload.daily.time))}
function coreFallbackTimeZone(value){const candidate=String(value||'').trim();if(candidate&&candidate.length<=80)try{new Intl.DateTimeFormat('en-US',{timeZone:candidate}).format(new Date());return candidate}catch{}return'UTC'}
function coreFallbackLocalIso(epoch,timeZone){try{const parts=new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(epoch)),part=type=>parts.find(row=>row.type===type)?.value;return`${part('year')}-${part('month')}-${part('day')}T${part('hour')}:${part('minute')}`}catch{return new Date(epoch).toISOString().slice(0,16)}}
function coreFallbackUtcOffsetSeconds(epoch,timeZone){try{const parts=new Intl.DateTimeFormat('en-US',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(epoch)),get=type=>Number(parts.find(row=>row.type===type)?.value),wall=Date.UTC(get('year'),get('month')-1,get('day'),get('hour'),get('minute'),get('second'));return Math.round((wall-epoch)/1000)}catch{return 0}}
function metNorwayWmoCode(symbol){const value=String(symbol||'').toLowerCase();if(!value)return 3;if(value.includes('thunder'))return value.includes('snow')||value.includes('sleet')?95:95;if(value.includes('heavysnowshowers'))return 86;if(value.includes('snowshowers'))return 85;if(value.includes('heavysleetshowers'))return 84;if(value.includes('sleetshowers'))return 83;if(value.includes('heavyrainshowers'))return 82;if(value.includes('rainshowers'))return 81;if(value.includes('heavysnow'))return 75;if(value.includes('lightsnow'))return 71;if(value.includes('snow'))return 73;if(value.includes('heavysleet'))return 69;if(value.includes('lightsleet'))return 68;if(value.includes('sleet'))return 69;if(value.includes('heavyrain'))return 65;if(value.includes('lightrain'))return 61;if(value.includes('rain'))return 63;if(value.includes('fog'))return 45;if(value.includes('cloudy'))return value.includes('partly')?2:3;if(value.includes('fair'))return 1;if(value.includes('clearsky'))return 0;return 3}
function metNorwayIsDay(symbol){const value=String(symbol||'').toLowerCase();if(value.endsWith('_night'))return 0;if(value.endsWith('_day'))return 1;return value.includes('polartwilight')?0:1}
function metNorwayApparentTemperature(temp,rh,windMs){const t=number(temp),humidity=number(rh),wind=Math.max(0,number(windMs)||0);if(!Number.isFinite(t))return undefined;if(!Number.isFinite(humidity))return t;const vapor=humidity/100*6.105*Math.exp(17.27*t/(237.7+t));const apparent=t+.33*vapor-.70*wind-4;return Number.isFinite(apparent)?Number(apparent.toFixed(1)):t}
function circularDirectionMean(values){const rows=values.filter(Number.isFinite);if(!rows.length)return 0;const x=rows.reduce((sum,value)=>sum+Math.cos(value*Math.PI/180),0),y=rows.reduce((sum,value)=>sum+Math.sin(value*Math.PI/180),0);return(Math.atan2(y,x)*180/Math.PI+360)%360}
function metNorwayPeriod(row){return row?.data?.next_1_hours||row?.data?.next_6_hours||row?.data?.next_12_hours||null}
function metNorwayPeriodHours(row){return row?.data?.next_1_hours?1:row?.data?.next_6_hours?6:row?.data?.next_12_hours?12:0}
function metNorwayFallbackPayload(raw,lat,lon,timeZone,elevation){const series=Array.isArray(raw?.properties?.timeseries)?raw.properties.timeseries:[];if(series.length<8)return null;const now=Date.now(),normalised=series.map(row=>{const epoch=Date.parse(String(row?.time||'')),instant=row?.data?.instant?.details||{},period=metNorwayPeriod(row),periodHours=metNorwayPeriodHours(row),symbol=period?.summary?.symbol_code||'',details=period?.details||{},temperature=number(instant.air_temperature),humidity=number(instant.relative_humidity),dewPoint=number(instant.dew_point_temperature),windMs=number(instant.wind_speed),gustMs=number(instant.wind_speed_of_gust),precipitation=number(details.precipitation_amount),probability=number(details.probability_of_precipitation),cloud=number(instant.cloud_area_fraction),low=number(instant.cloud_area_fraction_low),mid=number(instant.cloud_area_fraction_medium),high=number(instant.cloud_area_fraction_high);return{epoch,time:coreFallbackLocalIso(epoch,timeZone),date:coreFallbackLocalIso(epoch,timeZone).slice(0,10),instant,period,periodHours,symbol,temperature,humidity,dewPoint,windMs,gustMs,precipitation,probability,cloud,low,mid,high,code:metNorwayWmoCode(symbol),isDay:metNorwayIsDay(symbol)}}).filter(row=>Number.isFinite(row.epoch)&&Number.isFinite(row.temperature));if(normalised.length<8)return null;const hourlyRows=normalised.filter(row=>row.periodHours===1&&row.epoch>=now-2*3600000&&row.epoch<=now+66*3600000);const hours=hourlyRows.length>=18?hourlyRows:normalised.filter(row=>row.epoch>=now-2*3600000&&row.epoch<=now+66*3600000);if(hours.length<8)return null;const closest=[...hours].sort((a,b)=>Math.abs(a.epoch-now)-Math.abs(b.epoch-now))[0],knots=1.9438444924406,arrays={time:[],temperature_2m:[],relative_humidity_2m:[],dew_point_2m:[],apparent_temperature:[],precipitation_probability:[],precipitation:[],rain:[],showers:[],snowfall:[],weather_code:[],cloud_cover:[],cloud_cover_low:[],cloud_cover_mid:[],cloud_cover_high:[],pressure_msl:[],wind_speed_10m:[],wind_direction_10m:[],wind_gusts_10m:[],uv_index:[],visibility:[],cape:[],lifted_index:[],convective_inhibition:[],total_column_integrated_water_vapour:[],is_day:[],sunshine_duration:[]};for(const row of hours){arrays.time.push(row.time);arrays.temperature_2m.push(row.temperature);arrays.relative_humidity_2m.push(row.humidity??null);arrays.dew_point_2m.push(row.dewPoint??null);arrays.apparent_temperature.push(metNorwayApparentTemperature(row.temperature,row.humidity,row.windMs)??row.temperature);arrays.precipitation_probability.push(row.probability??null);arrays.precipitation.push(row.precipitation??0);arrays.rain.push(0);arrays.showers.push(0);arrays.snowfall.push(0);arrays.weather_code.push(row.code);arrays.cloud_cover.push(row.cloud??0);arrays.cloud_cover_low.push(row.low??null);arrays.cloud_cover_mid.push(row.mid??null);arrays.cloud_cover_high.push(row.high??null);arrays.pressure_msl.push(number(row.instant.air_pressure_at_sea_level)??null);arrays.wind_speed_10m.push(Math.max(0,(row.windMs??0)*knots));arrays.wind_direction_10m.push(number(row.instant.wind_from_direction)??0);arrays.wind_gusts_10m.push(Math.max(0,(row.gustMs??row.windMs??0)*knots));arrays.uv_index.push(null);arrays.visibility.push(null);arrays.cape.push(null);arrays.lifted_index.push(null);arrays.convective_inhibition.push(null);arrays.total_column_integrated_water_vapour.push(null);arrays.is_day.push(row.isDay);arrays.sunshine_duration.push(null)}const groups=new Map();for(const row of normalised){const group=groups.get(row.date)||[];group.push(row);groups.set(row.date,group)}const daily={time:[],weather_code:[],temperature_2m_max:[],temperature_2m_min:[],sunrise:[],sunset:[],precipitation_sum:[],rain_sum:[],showers_sum:[],snowfall_sum:[],precipitation_hours:[],precipitation_probability_max:[],wind_speed_10m_max:[],wind_gusts_10m_max:[],wind_direction_10m_dominant:[],uv_index_max:[],sunshine_duration:[]};for(const[date,rows]of [...groups.entries()].sort(([a],[b])=>a.localeCompare(b)).slice(0,10)){const temps=rows.map(row=>row.temperature).filter(Number.isFinite),wind=rows.map(row=>Math.max(0,(row.windMs??0)*knots)),gust=rows.map(row=>Math.max(0,(row.gustMs??row.windMs??0)*knots)),probs=rows.map(row=>row.probability).filter(Number.isFinite),precipRows=rows.filter(row=>row.periodHours===1||row.periodHours===6&&rows.every(other=>other.periodHours!==1||Math.abs(other.epoch-row.epoch)>5.5*3600000)),precip=precipRows.reduce((sum,row)=>sum+Math.max(0,row.precipitation??0),0),representative=[...rows].sort((a,b)=>(b.probability??0)-(a.probability??0)||(b.precipitation??0)-(a.precipitation??0)||Math.abs(a.epoch-(Date.parse(`${date}T12:00:00Z`)))-Math.abs(b.epoch-(Date.parse(`${date}T12:00:00Z`))))[0]||rows[0];if(!temps.length)continue;daily.time.push(date);daily.weather_code.push(representative?.code??3);daily.temperature_2m_max.push(Math.max(...temps));daily.temperature_2m_min.push(Math.min(...temps));daily.sunrise.push(null);daily.sunset.push(null);daily.precipitation_sum.push(Number(precip.toFixed(2)));daily.rain_sum.push(0);daily.showers_sum.push(0);daily.snowfall_sum.push(0);daily.precipitation_hours.push(rows.filter(row=>row.periodHours===1&&(row.precipitation??0)>=.1).length);daily.precipitation_probability_max.push(probs.length?Math.max(...probs):null);daily.wind_speed_10m_max.push(wind.length?Math.max(...wind):0);daily.wind_gusts_10m_max.push(gust.length?Math.max(...gust):0);daily.wind_direction_10m_dominant.push(circularDirectionMean(rows.map(row=>number(row.instant.wind_from_direction))));daily.uv_index_max.push(null);daily.sunshine_duration.push(null)}if(daily.time.length<2)return null;const probabilityAvailable=normalised.some(row=>Number.isFinite(row.probability)),elevationValue=Number.isFinite(number(elevation))?Number(elevation):Number(raw?.geometry?.coordinates?.[2])||0,currentInstant=closest.instant,current={time:closest.time,interval:3600,temperature_2m:closest.temperature,relative_humidity_2m:closest.humidity??0,dew_point_2m:closest.dewPoint??closest.temperature,apparent_temperature:metNorwayApparentTemperature(closest.temperature,closest.humidity,closest.windMs)??closest.temperature,is_day:closest.isDay,precipitation:closest.precipitation??0,rain:0,showers:0,snowfall:0,weather_code:closest.code,cloud_cover:closest.cloud??0,cloud_cover_low:closest.low??0,cloud_cover_mid:closest.mid??0,cloud_cover_high:closest.high??0,pressure_msl:number(currentInstant.air_pressure_at_sea_level)??0,wind_speed_10m:Math.max(0,(closest.windMs??0)*knots),wind_direction_10m:number(currentInstant.wind_from_direction)??0,wind_gusts_10m:Math.max(0,(closest.gustMs??closest.windMs??0)*knots)};return{latitude:lat,longitude:lon,elevation:elevationValue,timezone:timeZone,timezone_abbreviation:'',utc_offset_seconds:coreFallbackUtcOffsetSeconds(now,timeZone),current,hourly:arrays,daily,_mid_core_proxy:{provider:'MET Norway Locationforecast',fallback:true,sourceUpdatedAt:String(raw?.properties?.meta?.updated_at||''),horizonDays:daily.time.length,precipitationProbabilityAvailable:probabilityAvailable}}}
async function metNorwayCoreForecast(lat,lon,timeZone,elevation){const url=new URL(MET_NORWAY_LOCATIONFORECAST);url.searchParams.set('lat',lat.toFixed(4));url.searchParams.set('lon',lon.toFixed(4));if(Number.isFinite(number(elevation)))url.searchParams.set('altitude',String(Math.round(number(elevation))));const response=await fetchWithDeadline(url.toString(),{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION} https://midwx.app/`},cf:{cacheTtl:600,cacheEverything:true}},18000),text=await response.text();let payload;try{payload=JSON.parse(text)}catch{}if(!response.ok)throw new Error(`MET Norway Locationforecast HTTP ${response.status}`);const mapped=metNorwayFallbackPayload(payload,lat,lon,timeZone,elevation);if(!mapped)throw new Error('MET Norway Locationforecast lieferte keinen belastbaren Kernforecast.');return mapped}
async function openMeteoCoreForecast(url){
 const rawLat=number(url.searchParams.get('lat')),rawLon=number(url.searchParams.get('lon')),refresh=url.searchParams.get('refresh')==='1';
 if(!Number.isFinite(rawLat)||!Number.isFinite(rawLon)||Math.abs(rawLat)>90||Math.abs(rawLon)>180)return json({error:'gültige lat/lon erforderlich',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 const lat=Number(rawLat.toFixed(3)),lon=Number(rawLon.toFixed(3)),elevation=coreForecastElevation(url.searchParams.get('elevation')),timeZone=coreForecastTimeZone(url.searchParams.get('timezone')),cached=await readCoreForecastEdgeCache(lat,lon,elevation,timeZone),cachedMeta=cached?.payload?._mid_core_proxy&&typeof cached.payload._mid_core_proxy==='object'?cached.payload._mid_core_proxy:{},requestMeta={requestedElevation:elevation,requestedTimezone:timeZone,cacheContract:CORE_FORECAST_EDGE_CACHE_VERSION};
 const cachedResponse=(extra={})=>json({...cached.payload,_mid_core_proxy:{...cachedMeta,...requestMeta,provider:'Open-Meteo Best Match',fallback:false,version:WORKER_VERSION,cached:true,ageMs:cached.age,...extra}},200,{'cache-control':'public, max-age=60, stale-while-revalidate=600'});
 if(!refresh&&cached&&cached.age<=CORE_FORECAST_EDGE_FRESH_MS)return cachedResponse({stale:false});
 const query=new URLSearchParams({latitude:String(lat),longitude:String(lon),timezone:timeZone,forecast_days:'14',past_hours:'25',forecast_hours:'336',forecast_minutely_15:'24',past_minutely_15:'4',models:'best_match',wind_speed_unit:'kn',current:CORE_FORECAST_CURRENT,minutely_15:CORE_FORECAST_MINUTELY,hourly:CORE_FORECAST_HOURLY,daily:CORE_FORECAST_DAILY});if(elevation!==undefined)query.set('elevation',String(elevation));
 try{
  const response=await fetchWithDeadline(`${OPEN_METEO_FORECAST}?${query}`,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:120,cacheEverything:true}},18000),body=await response.text();let payload;try{payload=JSON.parse(body)}catch{}
  if(response.ok&&validCoreForecastPayload(payload)){const stored={...payload,_mid_core_proxy:{provider:'Open-Meteo Best Match',fallback:false,checkedAt:new Date().toISOString(),...requestMeta}};await writeCoreForecastEdgeCache(lat,lon,elevation,timeZone,stored);return json({...stored,_mid_core_proxy:{...stored._mid_core_proxy,version:WORKER_VERSION,cached:false}},200,{'cache-control':'public, max-age=120, stale-while-revalidate=600'})}
  const reason=String(payload?.reason||payload?.error||`Open-Meteo Kernvorhersage HTTP ${response.status}`);if(cached)return cachedResponse({stale:true,upstreamStatus:response.status,upstreamReason:reason});return json({error:'Open-Meteo Best Match vorübergehend nicht erreichbar.',upstreamStatus:response.status,upstreamReason:reason,version:WORKER_VERSION},response.status===429?429:502,{'cache-control':'no-store'})
 }catch(error){const reason='Wetterquelle vorübergehend nicht verfügbar.';if(cached)return cachedResponse({stale:true,upstreamReason:reason});return json({error:'Open-Meteo Best Match vorübergehend nicht erreichbar.',upstreamReason:reason,version:WORKER_VERSION},502,{'cache-control':'no-store'})}
}

async function openMeteoEnsembleProxy(url,env){
 const lat=number(url.searchParams.get('lat')),lon=number(url.searchParams.get('lon')),days=Math.max(1,Math.min(15,Math.ceil(number(url.searchParams.get('forecast_days'))||14))),model=String(url.searchParams.get('model')||'').trim(),requested=String(url.searchParams.get('variables')||'temperature_2m,precipitation').split(',').map(value=>value.trim()).filter(Boolean),allowedVariables=new Set(['temperature_2m','temperature_2m_spread','precipitation','precipitation_spread','sunshine_duration','sunshine_duration_spread','wind_speed_10m','wind_gusts_10m','cloud_cover','cloud_cover_low','cloud_cover_mid','cloud_cover_high']);
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return json({error:'gültige lat/lon erforderlich'},400,{'cache-control':'no-store'});
 if(!/^[a-z0-9_]{3,80}$/i.test(model))return json({error:'ungültiges Ensemblemodell'},400,{'cache-control':'no-store'});
 const variables=[...new Set(requested.filter(value=>allowedVariables.has(value)))];if(!variables.length)return json({error:'keine zulässigen Ensemblevariablen'},400,{'cache-control':'no-store'});
 if(REGIONAL_ENSEMBLE_ADAPTERS[model]){try{return json(await regionalEnsembleAdapterPayload(model,lat,lon,days,variables,env),200,{'cache-control':'public, max-age=600'})}catch(error){return json({error:'Wetterquelle vorübergehend nicht verfügbar.',configured:regionalEnsembleConfigured(model,REGIONAL_ENSEMBLE_ADAPTERS[model],env),required:error?.midRequired||[REGIONAL_ENSEMBLE_ADAPTERS[model].endpoint],model,version:WORKER_VERSION},Number(error?.midStatus)||503,{'cache-control':'no-store'})}}
 const query=new URLSearchParams({latitude:String(lat),longitude:String(lon),timezone:'auto',forecast_days:String(days),models:model,hourly:variables.join(','),wind_speed_unit:'kn'});
 const response=await fetchWithDeadline(`${OPEN_METEO_ENSEMBLE}?${query}`,{headers:{Accept:'application/json'}},18000),body=await response.text();
 if(!response.ok)return json({error:`Open-Meteo Ensemble HTTP ${response.status}`,upstream:body.slice(0,280)},response.status>=500?502:response.status,{'cache-control':'no-store'});
 try{return json(JSON.parse(body),200,{'cache-control':'public, max-age=600'})}catch{return json({error:'Ungültige Ensemble-Antwort'},502,{'cache-control':'no-store'})}
}
// Forecast API names and metadata directories differ. A retired directory keeps answering with its
// last run (GEM: May 2026) or 404; this map is the single place that names the current one.
const OPEN_METEO_META_ALIASES={cmc_gem_gdps:['cmc_gem_gdps_15km'],cmc_gem_rdps:['cmc_gem_rdps_10km'],ncep_gfs_global:['ncep_gfs013'],meteofrance_arpege_world:['meteofrance_arpege_world025'],meteofrance_arome_france:['meteofrance_arome_france0025'],meteofrance_arome_france_15min:['meteofrance_arome_france0025_15min'],ecmwf_aifs025:['ecmwf_aifs025_single','ecmwf_aifs025'],ecmwf_aifs:['ecmwf_aifs025_single','ecmwf_aifs'],ecmwf_aifs025_single:['ecmwf_aifs025_single']};
function modelMetaFresh(payload){const raw=number(payload?.last_run_initialisation_time),initMs=Number.isFinite(raw)?(raw>10000000000?raw:raw*1000):NaN,updateSeconds=Math.max(3600,number(payload?.update_interval_seconds)||21600),maximumAgeMs=Math.max(18*3600000,Math.min(72*3600000,updateSeconds*4000+6*3600000));return Number.isFinite(initMs)&&initMs<=Date.now()+2*3600000&&Date.now()-initMs<=maximumAgeMs}
async function openMeteoModelMeta(url){
 const requested=String(url.searchParams.get('model')||'').trim(),kind=url.searchParams.get('kind')==='forecast'?'forecast':'ensemble';if(!/^[a-z0-9_]{3,80}$/i.test(requested))return json({error:'ungültiges Modell'},400,{'cache-control':'no-store'});
 const host=kind==='forecast'?'https://api.open-meteo.com':'https://ensemble-api.open-meteo.com',models=OPEN_METEO_META_ALIASES[requested]||[requested],errors=[];
 for(const model of models){try{const response=await fetchWithDeadline(`${host}/data/${model}/static/meta.json?cache_buster=${Date.now()}`,{headers:{Accept:'application/json'}},9000),body=await response.text();if(!response.ok){errors.push(`${model}: HTTP ${response.status}`);continue}const payload=JSON.parse(body);if(!modelMetaFresh(payload)){errors.push(`${model}: veralteter Modellstand`);continue}return json({...payload,_mid_requested_model:requested,_mid_metadata_model:model,_mid_metadata_source:'Open-Meteo Metadata API'},200,{'cache-control':'public, max-age=300'})}catch(error){errors.push(`${model}: ${'Wetterquelle vorübergehend nicht verfügbar.'}`)}}
 return json({error:`Keine aktuellen Open-Meteo-Modellmetadaten: ${errors.join(' | ')}`},503,{'cache-control':'no-store'});
}

const DWD_RAPID_META={
 'icon-d2-ruc':{path:'https://opendata.dwd.de/weather/nwp/v1/m/icon-d2-ruc/p/TOT_PREC/r/',label:'DWD ICON-D2-RUC',kind:'forecast',resolutionKm:2,forecastHorizonHours:27,temporalResolutionSeconds:300},
 'icon-d2-ruc-eps':{path:'https://opendata.dwd.de/weather/nwp/v1/m/icon-d2-ruc-eps/p/TOT_PREC_D/r/',label:'DWD ICON-D2-RUC-EPS',kind:'ensemble',resolutionKm:2,forecastHorizonHours:27,temporalResolutionSeconds:3600,members:20}
};
function dwdApacheTimestamp(value){const match=String(value||'').match(/(\d{2})-([A-Za-z]{3})-(\d{4})\s+(\d{2}):(\d{2})(?::(\d{2}))?/);if(!match)return NaN;const months={Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11},month=months[match[2]];return Number.isFinite(month)?Date.UTC(Number(match[3]),month,Number(match[1]),Number(match[4]),Number(match[5]),Number(match[6]||0)):NaN}
async function dwdRapidModelMeta(url){
 const requested=String(url.searchParams.get('model')||'icon-d2-ruc').trim().toLowerCase(),config=DWD_RAPID_META[requested];if(!config)return json({error:'unbekanntes DWD-Rapid-Update-Modell'},400,{'cache-control':'no-store'});
 try{
  const response=await fetchWithDeadline(config.path,{headers:{Accept:'text/html','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:300,cacheEverything:true}},9000);if(!response.ok)throw new Error(`DWD Open Data HTTP ${response.status}`);
  const html=await response.text(),runs=[...html.matchAll(/href=["']?(20\d{2}-\d{2}-\d{2}T\d{2}(?::|%3A)00)\/["']?[^\n\r]*?(\d{2}-[A-Za-z]{3}-\d{4}\s+\d{2}:\d{2}(?::\d{2})?)?/gi)].map(match=>({run:match[1].replace(/%3A/ig,':'),modified:match[2]})).sort((a,b)=>a.run.localeCompare(b.run)),latest=runs.at(-1);if(!latest)throw new Error('DWD Rapid-Update-Index enthält keinen aktuellen Lauf.');
  const initMs=Date.parse(`${latest.run}:00Z`),modifiedMs=dwdApacheTimestamp(latest.modified),ageHours=(Date.now()-initMs)/3600000;if(!Number.isFinite(initMs)||ageHours>6)throw new Error(`DWD ${config.label}: letzter Lauf ist zu alt.`);
  let horizon=config.forecastHorizonHours,temporalResolution=config.temporalResolutionSeconds;
  // Der DWD kann Lauflaenge/Zeitschritte anpassen. Für den deterministischen RUC
  // wird deshalb der aktuell veröffentlichte s/-Index ausgewertet statt ein
  // historischer +14-h-Wert dauerhaft fest verdrahtet.
  if(requested==='icon-d2-ruc')try{
   const stepResponse=await fetchWithDeadline(`${config.path}${latest.run}/s/`,{headers:{Accept:'text/html','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:300,cacheEverything:true}},7000);
   if(stepResponse.ok){const stepHtml=await stepResponse.text(),minutes=[...stepHtml.matchAll(/PT(\d{3})H(\d{2})M\.grib2/gi)].map(match=>Number(match[1])*60+Number(match[2])).filter(Number.isFinite).sort((a,b)=>a-b);if(minutes.length){horizon=Math.max(...minutes)/60;const diffs=minutes.slice(1).map((value,index)=>value-minutes[index]).filter(value=>value>0);if(diffs.length)temporalResolution=Math.min(...diffs)*60}}
  }catch{}
  return json({last_run_initialisation_time:initMs/1000,last_run_availability_time:Number.isFinite(modifiedMs)?modifiedMs/1000:undefined,update_interval_seconds:3600,temporal_resolution_seconds:temporalResolution,_mid_requested_model:requested,_mid_metadata_model:requested,_mid_metadata_source:'DWD Open Data',_mid_label:config.label,_mid_rapid_update:true,_mid_resolution_km:config.resolutionKm,_mid_forecast_horizon_hours:horizon,_mid_members:config.members},200,{'cache-control':'public, max-age=300, stale-while-revalidate=300'})
 }catch(error){return json({error:'Wetterquelle vorübergehend nicht verfügbar.'},503,{'cache-control':'no-store'})}
}

const FORECAST_FUSION_DAILY='weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_hours,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,sunshine_duration';
const FORECAST_FUSION_HOURLY='temperature_2m,dew_point_2m,pressure_msl,wind_speed_10m,wind_gusts_10m,wind_direction_10m,precipitation,precipitation_probability,rain,showers,snowfall,weather_code,cloud_cover,cloud_cover_low,relative_humidity_2m,cape,lifted_index,convective_inhibition,sunshine_duration,is_day';
const FORECAST_FUSION_EUROPE=[-25,30,45,72];
const FORECAST_FUSION_MODELS=[
 {id:'best_match',apiIds:['best_match'],label:'Open-Meteo Best Match',family:'best-match',independenceGroup:'anchor',provider:'Open-Meteo',tier:1,maxDays:14,anchor:true,consensusRole:'anchor'},
 // ICON-D2-RUC ist Stand 02.09.2026 kein Open-Meteo-Modell. MID bezieht den
 // stündlich aktualisierten RUC deshalb ausschließlich über den eigenen DWD→Pages/R2-
 // Punktadapter. Dadurch entstehen weder 404-Capability-Probes noch eine falsche
 // Gleichsetzung mit dem regulären, nur 3-stündlich aktualisierten Open-Meteo ICON-D2.
 {id:'icon_d2_ruc',apiIds:[],label:'DWD ICON-D2-RUC',family:'dwd-icon-ruc',independenceGroup:'dwd-icon',provider:'DWD',tier:1,maxDays:2,maxHours:27,rapidUpdate:true,updateHours:1,resolutionKm:2,bbox:[-3.85,43.18,20.22,58.05],directOnly:true},
 {id:'icon_d2',apiIds:['icon_d2','dwd_icon_d2'],label:'DWD ICON-D2',family:'dwd-icon',independenceGroup:'dwd-icon',provider:'DWD',tier:1,maxDays:2,updateHours:3,resolutionKm:2,countries:['DE','AT','CH'],bbox:[-6,43,26,58]},
 {id:'icon_eu',apiIds:['icon_eu','dwd_icon_eu'],label:'DWD ICON-EU',family:'dwd-icon',independenceGroup:'dwd-icon',provider:'DWD',tier:1,maxDays:5,updateHours:3,resolutionKm:7,bbox:FORECAST_FUSION_EUROPE},
 {id:'icon_global',apiIds:['icon_global','dwd_icon'],label:'DWD ICON Global',family:'dwd-icon',independenceGroup:'dwd-icon',provider:'DWD',tier:3,maxDays:7.5,updateHours:6,resolutionKm:11},
 {id:'knmi_harmonie_europe',apiIds:['knmi_harmonie_arome_europe','knmi_seamless'],label:'KNMI HARMONIE-AROME Europe',family:'knmi-harmonie',independenceGroup:'uwc-west-harmonie',provider:'KNMI',tier:1,maxDays:3,rapidUpdate:true,updateHours:1,resolutionKm:5.5,bbox:[-12,40,32,68]},
 {id:'knmi_harmonie',apiIds:['knmi_harmonie_arome_netherlands','knmi_seamless'],label:'KNMI HARMONIE-AROME NL',family:'knmi-harmonie',independenceGroup:'uwc-west-harmonie',provider:'KNMI',tier:1,maxDays:3,rapidUpdate:true,updateHours:1,resolutionKm:2,countries:['NL','BE','LU'],bbox:[-2,48,12,56]},
 {id:'meteoswiss_icon_ch1',apiIds:['meteoswiss_icon_ch1'],label:'MeteoSwiss ICON-CH1',family:'meteoswiss-icon',independenceGroup:'meteoswiss-icon',provider:'MeteoSwiss',tier:1,maxDays:1.4,updateHours:3,resolutionKm:1,countries:['CH'],bbox:[3,43,18,50]},
 {id:'meteoswiss_icon_ch2',apiIds:['meteoswiss_icon_ch2'],label:'MeteoSwiss ICON-CH2',family:'meteoswiss-icon',independenceGroup:'meteoswiss-icon',provider:'MeteoSwiss',tier:1,maxDays:5,updateHours:6,resolutionKm:2,countries:['CH'],bbox:[3,43,18,50]},
 {id:'geosphere_arome',apiIds:['geosphere_arome_austria'],label:'GeoSphere AROME Austria',family:'geosphere-arome',independenceGroup:'geosphere-arome',provider:'GeoSphere Austria',tier:1,maxDays:2.5,updateHours:3,resolutionKm:2.5,countries:['AT'],bbox:[8,45,18,50],optionalCapability:true,retired:true},
 {id:'meteofrance_arome',apiIds:['meteofrance_arome_france_hd_15min','meteofrance_arome_france_hd','meteofrance_arome_france','meteofrance_seamless'],label:'Météo-France AROME / Seamless',family:'meteofrance-arome',independenceGroup:'meteofrance',provider:'Météo-France',tier:1,maxDays:2,updateHours:3,resolutionKm:1.5,countries:['FR'],bbox:[-6,41,11,52]},
 {id:'ukmo_ukv',apiIds:['ukmo_uk_deterministic_2km','ukmo_seamless'],label:'UKMO UKV / Seamless',family:'ukmo-ukv',independenceGroup:'ukmo',provider:'UK Met Office',tier:1,maxDays:2,rapidUpdate:true,updateHours:1,resolutionKm:2,latencyHours:4,countries:['GB','IE'],bbox:[-12,48,4,62]},
 {id:'metno_nordic',apiIds:['metno_nordic','metno_nordic_pp'],label:'MET Nordic',family:'metno-nordic',independenceGroup:'metno',provider:'MET Norway',tier:1,maxDays:3,rapidUpdate:true,updateHours:1,resolutionKm:1,countries:['NO','SE','DK','FI'],bbox:[0,53,32,72]},
 {id:'hrrr',apiIds:['ncep_hrrr_conus'],label:'NOAA HRRR',family:'noaa-hrrr',independenceGroup:'noaa-nwp',provider:'NOAA/NCEP',tier:1,maxDays:2,rapidUpdate:true,updateHours:1,resolutionKm:3,countries:['US','CA'],bbox:[-130,20,-60,55]},
 {id:'nam',apiIds:['ncep_nam_conus'],label:'NOAA NAM',family:'noaa-nam',independenceGroup:'noaa-nwp',provider:'NOAA/NCEP',tier:2,maxDays:3.5,updateHours:6,resolutionKm:12,countries:['US','CA'],bbox:[-130,20,-60,55],consensusOnly:true},
 // NBM ist ein postprozessiertes Multi-Model-Produkt und deshalb keine zusätzliche
 // unabhängige Stimme im Konsens. Es bleibt als lokaler Diagnose-/Reparaturpfad verfügbar.
 {id:'nbm',apiIds:['ncep_nbm_conus'],label:'NOAA NBM',family:'noaa-nbm',independenceGroup:'noaa-postprocessing',provider:'NOAA/NCEP',tier:1,maxDays:11,rapidUpdate:true,updateHours:1,resolutionKm:2.5,countries:['US','CA'],bbox:[-130,20,-60,55],consensusRole:'postprocessing'},
 {id:'dmi_harmonie',apiIds:['dmi_harmonie_arome_europe'],label:'DMI HARMONIE Europe',family:'dmi-harmonie',independenceGroup:'uwc-west-harmonie',provider:'DMI',tier:2,maxDays:2.5,updateHours:3,resolutionKm:2,bbox:[-15,35,32,72]},
 {id:'chmi_aladin_cz',apiIds:['chmi_aladin_cz_1km'],label:'CHMI ALADIN CZ',family:'chmi-aladin-cz',independenceGroup:'chmi-aladin',provider:'CHMI',tier:1,maxDays:3,updateHours:6,resolutionKm:1,countries:['CZ'],bbox:[11,47,20,52],optionalCapability:true},
 {id:'chmi_aladin_ce',apiIds:['chmi_aladin_central_europe_2km','chmi_aladin_seamless'],label:'CHMI ALADIN Mitteleuropa',family:'chmi-aladin-ce',independenceGroup:'chmi-aladin',provider:'CHMI',tier:2,maxDays:3,updateHours:6,resolutionKm:2.3,bbox:[-12,35,35,62],optionalCapability:true},
 {id:'italiameteo_icon2i',apiIds:['italia_meteo_arpae_icon_2i'],label:'ItaliaMeteo ICON-2I',family:'italiameteo-icon2i',independenceGroup:'italiameteo-icon2i',provider:'ItaliaMeteo',tier:1,maxDays:3,updateHours:12,resolutionKm:2,countries:['IT'],bbox:[5,35,20,49]},
 {id:'jma_msm',apiIds:['jma_msm','jma_seamless'],label:'JMA MSM / Seamless',family:'jma-msm',independenceGroup:'jma',provider:'JMA',tier:1,maxDays:4,updateHours:3,resolutionKm:5,countries:['JP','KR'],bbox:[118,20,155,52],consensusOnly:true},
 {id:'gem_hrdps',apiIds:['cmc_gem_hrdps'],label:'GEM HRDPS',family:'gem-hrdps',independenceGroup:'cmc-gem',provider:'Environment Canada',tier:1,maxDays:2,updateHours:6,resolutionKm:2.5,countries:['CA','US'],bbox:[-150,35,-45,72]},
 {id:'gem_rdps',apiIds:['cmc_gem_rdps'],label:'GEM RDPS',family:'gem-rdps',independenceGroup:'cmc-gem',provider:'Environment Canada',tier:2,maxDays:3.5,updateHours:6,resolutionKm:10,countries:['CA','US'],bbox:[-170,20,-35,90]},
 {id:'arpege_europe',apiIds:['meteofrance_arpege_europe'],label:'Météo-France ARPEGE Europe',family:'meteofrance-arpege-eu',independenceGroup:'meteofrance',provider:'Météo-France',tier:2,maxDays:4,updateHours:6,resolutionKm:11,bbox:FORECAST_FUSION_EUROPE},
 {id:'ecmwf_ifs',apiIds:['ecmwf_ifs','ecmwf_ifs025'],label:'ECMWF IFS',family:'ecmwf-ifs',independenceGroup:'ecmwf',provider:'ECMWF',tier:2,maxDays:15,updateHours:6,resolutionKm:9},
 {id:'ecmwf_aifs',apiIds:['ecmwf_aifs025_single'],label:'ECMWF AIFS Single',precipitationProbabilitySource:'ecmwf_aifs025_ensemble',precipitationProbabilityIndependenceGroup:'ecmwf-ensemble',weatherRepairEligible:false,family:'ecmwf-aifs',independenceGroup:'ecmwf',provider:'ECMWF',tier:2,maxDays:15,updateHours:6,resolutionKm:25,consensusOnly:true},
 {id:'gfs',apiIds:['ncep_gfs_global','ncep_gfs013'],label:'NOAA GFS',family:'noaa-gfs',independenceGroup:'noaa-nwp',provider:'NOAA/NCEP',tier:3,maxDays:16,updateHours:6,resolutionKm:13},
 {id:'aigfs',apiIds:['ncep_aigfs025'],label:'NOAA AIGFS',family:'noaa-aigfs',independenceGroup:'noaa-nwp',provider:'NOAA/NCEP',tier:3,maxDays:16,updateHours:6,resolutionKm:25,consensusOnly:true},
 {id:'ukmo_global',apiIds:['ukmo_global_deterministic_10km'],label:'UKMO Global',family:'ukmo-global',independenceGroup:'ukmo',provider:'UK Met Office',tier:2,maxDays:7,updateHours:6,resolutionKm:10,latencyHours:4},
 {id:'gem_global',apiIds:['cmc_gem_gdps'],label:'GEM Global',family:'gem-gdps',independenceGroup:'cmc-gem',provider:'Environment Canada',tier:3,maxDays:10,updateHours:12,resolutionKm:15},
 {id:'jma_gsm',apiIds:['jma_gsm'],label:'JMA GSM',family:'jma-gsm',independenceGroup:'jma',provider:'JMA',tier:4,maxDays:11,updateHours:6,resolutionKm:55,consensusOnly:true},
 {id:'cma_grapes_global',apiIds:['cma_grapes_global'],label:'CMA GRAPES Global',family:'cma-grapes',independenceGroup:'cma',provider:'CMA',tier:3,maxDays:10,updateHours:6,resolutionKm:15,consensusOnly:true},
 {id:'arpege_world',apiIds:['meteofrance_arpege_world'],label:'Météo-France ARPEGE World',family:'meteofrance-arpege-world',independenceGroup:'meteofrance',provider:'Météo-France',tier:3,maxDays:4,updateHours:6,resolutionKm:25,consensusOnly:true}
];

function berlinDateOffset(days=0){const date=new Date(Date.now()+days*86400000);try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(date)}catch{return date.toISOString().slice(0,10)}}
function mosmixDateKey(epoch){try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(epoch))}catch{return new Date(epoch).toISOString().slice(0,10)}}
function dwdMosmixDirectoryTimestamp(value){const match=String(value||'').match(/(\d{2})-([A-Za-z]{3})-(\d{4})\s+(\d{2}):(\d{2}):(\d{2})/);if(!match)return undefined;const months={Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11},month=months[match[2]];if(month===undefined)return undefined;const stamp=Date.UTC(Number(match[3]),month,Number(match[1]),Number(match[4]),Number(match[5]),Number(match[6]));return Number.isFinite(stamp)?new Date(stamp).toISOString():undefined}
function dwdMosmixRunMetaFromIndex(html,product='L'){const kind=product==='S'?'S':'L',rows=[],pattern=kind==='S'?/MOSMIX_S_(\d{10})_240\.kmz/:/MOSMIX_L_(\d{10})\.kmz/;for(const line of String(html||'').split(/\r?\n/)){const run=line.match(pattern);if(!run)continue;const code=run[1],year=Number(code.slice(0,4)),month=Number(code.slice(4,6))-1,day=Number(code.slice(6,8)),hour=Number(code.slice(8,10)),init=Date.UTC(year,month,day,hour);if(!Number.isFinite(init))continue;const availability=dwdMosmixDirectoryTimestamp(line);rows.push({product:`MOSMIX-${kind}`,initialisationTime:new Date(init).toISOString(),availabilityTime:availability,updateHours:kind==='S'?1:6,forecastHorizonHours:kind==='S'?24:240,metadataSource:`DWD Open Data · MOSMIX-${kind} Laufindex`})}return rows.sort((a,b)=>Date.parse(b.initialisationTime)-Date.parse(a.initialisationTime))[0]}
async function fetchDwdMosmixRunIndex(url,product,refresh=false){try{const response=await fetchWithDeadline(url,{headers:{Accept:'text/html','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`,...(refresh?{'Cache-Control':'no-cache'}:{})},cf:refresh?{cacheEverything:false}:{cacheTtl:600,cacheEverything:true}},7000);if(!response.ok)return undefined;return dwdMosmixRunMetaFromIndex(await response.text(),product)}catch{return undefined}}
async function fetchDwdMosmixRunMeta(refresh=false){const[short,long]=await Promise.all([fetchDwdMosmixRunIndex(DWD_MOSMIX_S_INDEX,'S',refresh),fetchDwdMosmixRunIndex(DWD_MOSMIX_L_INDEX,'L',refresh)]);return{short,long}}
function mosmixRunFreshness(initialisationTime,updateHours=1){const init=Date.parse(String(initialisationTime||''));if(!Number.isFinite(init))return undefined;const ageHours=Math.max(0,(Date.now()-init)/3600000),cadence=Math.max(1,Number(updateHours)||1),freshLimit=cadence<=1?2.5:cadence*1.42,staleLimit=cadence<=1?4.5:cadence*2.34;return Number(clamp(ageHours<=freshLimit?1:ageHours<=staleLimit?.72:.4,.4,1).toFixed(2))}
function mosmixSourceQuality(source,lat,lon,elevation){const slat=number(source?.lat??source?.latitude),slon=number(source?.lon??source?.longitude),reportedDistance=number(source?.distance),distanceKm=Number.isFinite(reportedDistance)?reportedDistance/1000:Number.isFinite(slat)&&Number.isFinite(slon)?distance(lat,lon,slat,slon)/1000:999,stationElevation=number(source?.height??source?.elevation),elevationDifferenceM=Number.isFinite(elevation)&&Number.isFinite(stationElevation)?Math.abs(elevation-stationElevation):undefined,distanceScore=clamp(1-distanceKm/60,0,1),elevationScore=Number.isFinite(elevationDifferenceM)?clamp(1-elevationDifferenceM/500,0,1):.72,quality=clamp(distanceScore*.68+elevationScore*.32,0,1);return{distanceKm,stationElevation,elevationDifferenceM,quality,usable:distanceKm<=55&&(!Number.isFinite(elevationDifferenceM)||elevationDifferenceM<=450)&&quality>=.42}}
async function fetchMosmixForecast(lat,lon,elevation,country,refresh=false){
 const considered=directCountryCode(country)==='DE'||inGermanyBounds(lat,lon);if(!considered)return{considered:false,successful:false,reason:'MOSMIX-Punktkorrektur derzeit nur innerhalb Deutschlands aktiviert.',days:[],hours:[]};
 const runMetaPromise=fetchDwdMosmixRunMeta(refresh),query=new URLSearchParams({lat:String(lat),lon:String(lon),date:berlinDateOffset(0),last_date:berlinDateOffset(9),max_dist:'55000'});
 try{
  const response=await fetchWithDeadline(`${BRIGHTSKY_WEATHER}?${query}`,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`,...(refresh?{'Cache-Control':'no-cache'}:{})},cf:refresh?{cacheEverything:false}:{cacheTtl:1200,cacheEverything:true}},12000),body=await response.text();let payload={};try{payload=JSON.parse(body)}catch{}
  if(!response.ok||payload?.error)return{considered:true,successful:false,reason:String(payload?.detail?.[0]?.msg||payload?.error||`Bright Sky HTTP ${response.status}`),days:[],hours:[]};
  const sources=Array.isArray(payload?.sources)?payload.sources:[],weather=Array.isArray(payload?.weather)?payload.weather:[],sourceMap=new Map(sources.map(source=>[String(source?.id),source])),groups=new Map(),now=Date.now()-2*3600000,maxEpoch=Date.now()+241*3600000;
  for(const row of weather){const epoch=Date.parse(String(row?.timestamp||'')),source=sourceMap.get(String(row?.source_id));if(!Number.isFinite(epoch)||epoch<now||epoch>maxEpoch||!source)continue;const forecast=/forecast/i.test(String(source?.observation_type||''))||Date.parse(String(source?.last_record||''))>Date.now()+3600000;if(!forecast)continue;const key=String(source.id),group=groups.get(key)||{source,rows:[]};group.rows.push({...row,epoch});groups.set(key,group)}
  const candidates=[...groups.values()].map(group=>({...group,site:mosmixSourceQuality(group.source,lat,lon,elevation)})).filter(group=>group.rows.length>=18).sort((a,b)=>(b.site.usable-a.site.usable)||(b.site.quality-a.site.quality)||(b.rows.length-a.rows.length)||(a.site.distanceKm-b.site.distanceKm)),selected=candidates[0];
  if(!selected?.site?.usable)return{considered:true,successful:false,reason:selected?`Nächster MOSMIX-Punkt zu weit oder höhenmäßig ungeeignet (${selected.site.distanceKm.toFixed(1)} km).`:'Keine aktuelle MOSMIX-Punktvorhersage gefunden.',days:[],hours:[]};
  // MOSMIX bleibt ein korreliertes DWD-Postprocessing und zählt daher nicht als
  // unabhängige Modellstimme. Für Deutschland darf seine stündliche RR1c-nahe
  // Niederschlagsmenge (Bright-Sky-Feld `precipitation`: vorherige 60 Minuten)
  // aber als lokaler DWD-Konsens / Plausibilitätsanker gegen einen nassen
  // deterministischen ICON-D2-RUC-Ausreißer wirken. Wettercode, Bewölkung und
  // Sonnenschein bleiben weiterhin vollständig im kohärenten Wettermodellbündel.
  const hours=selected.rows.sort((a,b)=>a.epoch-b.epoch).map(row=>{const windKmh=Math.max(0,number(row?.wind_speed)??0),gustKmh=Math.max(windKmh,number(row?.wind_gust_speed)??windKmh),precipitation=number(row?.precipitation),precipitationProbability=number(row?.precipitation_probability);return{time:new Date(row.epoch).toISOString(),epoch:row.epoch,temperature:number(row?.temperature),dewPoint:number(row?.dew_point),humidity:number(row?.relative_humidity),pressure:number(row?.pressure_msl),wind:windKmh/1.852,gust:gustKmh/1.852,direction:((number(row?.wind_direction)??0)%360+360)%360,precipitation:Number.isFinite(precipitation)?Math.max(0,precipitation):undefined,precipitationProbability:Number.isFinite(precipitationProbability)?clamp(precipitationProbability,0,100):undefined}}).filter(row=>Number.isFinite(row.temperature));
  const buckets=new Map();for(const hour of hours){const key=mosmixDateKey(hour.epoch),bucket=buckets.get(key)||{date:key,temperatures:[],winds:[],gusts:[],precipitation:[]};bucket.temperatures.push(hour.temperature);if(Number.isFinite(hour.wind))bucket.winds.push(hour.wind);if(Number.isFinite(hour.gust))bucket.gusts.push(hour.gust);if(Number.isFinite(hour.precipitation))bucket.precipitation.push(hour.precipitation);buckets.set(key,bucket)}
  const days=[...buckets.values()].sort((a,b)=>a.date.localeCompare(b.date)).slice(0,10).map(bucket=>({date:bucket.date,max:Math.max(...bucket.temperatures),min:Math.min(...bucket.temperatures),wind:bucket.winds.length?Math.max(...bucket.winds):0,gust:bucket.gusts.length?Math.max(...bucket.gusts):0,precipitation:bucket.precipitation.length?bucket.precipitation.reduce((sum,value)=>sum+Math.max(0,value),0):undefined})).filter(day=>[day.max,day.min].every(Number.isFinite));
  const source=selected.source,stationId=String(source?.wmo_station_id||source?.dwd_station_id||source?.id||''),stationName=String(source?.station_name||source?.name||stationId||'MOSMIX-Punkt'),runMeta=await runMetaPromise,shortRun=runMeta?.short,longRun=runMeta?.long;
  return{considered:true,successful:days.length>=2&&hours.length>=18,label:'DWD MOSMIX',family:'mosmix-postprocessing',provider:'DWD Open Data via Bright Sky',reason:days.length>=2?undefined:'MOSMIX-Lieferung unvollständig.',days,hours,quality:Number(selected.site.quality.toFixed(3)),stationId,stationName,distanceKm:Number(selected.site.distanceKm.toFixed(1)),stationElevation:selected.site.stationElevation,elevationDifferenceM:Number.isFinite(selected.site.elevationDifferenceM)?Math.round(selected.site.elevationDifferenceM):undefined,initialisationTime:shortRun?.initialisationTime,availabilityTime:shortRun?.availabilityTime,updateHours:1,runMetaSource:shortRun?.metadataSource,runFreshness:mosmixRunFreshness(shortRun?.initialisationTime,1),shortInitialisationTime:shortRun?.initialisationTime,shortAvailabilityTime:shortRun?.availabilityTime,shortRunMetaSource:shortRun?.metadataSource,longInitialisationTime:longRun?.initialisationTime,longAvailabilityTime:longRun?.availabilityTime,longUpdateHours:6,longRunMetaSource:longRun?.metadataSource,coverageUntil:hours.at(-1)?.time};
 }catch(error){return{considered:true,successful:false,reason:'Wetterquelle vorübergehend nicht verfügbar.',days:[],hours:[]}}
}
function fusionModelApplies(model,lat,lon,country){if(model.retired||model.id==='geosphere_arome')return false;if(model.anchor)return true;if(model.bbox){const[minLon,minLat,maxLon,maxLat]=model.bbox;return lon>=minLon&&lon<=maxLon&&lat>=minLat&&lat<=maxLat}if(model.countries?.length)return model.countries.includes(country);return true}
function forecastFusionSelection(lat,lon,country){
 const applicable=FORECAST_FUSION_MODELS.filter(model=>fusionModelApplies(model,lat,lon,country)),chosen=[];
 const add=model=>{if(!model||chosen.some(item=>item.id===model.id))return;chosen.push(model)};
 add(applicable.find(model=>model.anchor));
 // Rapid-/Regionalmodelle werden als kurzreichweitige Autorität mitgeführt. Mehrere
 // Auflösungen derselben Modellfamilie bleiben nur als zeitlich gestaffelte Fallbacks
 // im Request; im eigentlichen Konsens erhält jede Unabhängigkeitsgruppe genau eine Stimme.
 for(const model of applicable.filter(model=>model.rapidUpdate&&!model.anchor).sort((a,b)=>(a.latencyHours||0)-(b.latencyHours||0)||(a.resolutionKm||99)-(b.resolutionKm||99)))if(chosen.filter(item=>item.rapidUpdate).length<3)add(model);
 const locals=applicable.filter(model=>!model.anchor&&(model.countries?.length||model.bbox)).sort((a,b)=>a.tier-b.tier||(a.resolutionKm||99)-(b.resolutionKm||99)||(b.maxDays||0)-(a.maxDays||0));
 const localGroups=new Set();for(const model of locals){const group=model.independenceGroup||model.family,already=localGroups.has(group);if(!already||['dwd-icon','noaa-nwp','cmc-gem','meteofrance','meteoswiss-icon'].includes(group)){add(model);localGroups.add(group)}if(chosen.filter(item=>!item.anchor&&(item.countries?.length||item.bbox)).length>=7)break}
 // Globale Familien ergänzen Regionalmodelle für die mittlere/lange Reichweite.
 // Zuerst wird genau ein Vertreter jeder bislang fehlenden Unabhängigkeitsgruppe
 // ergänzt. Varianten derselben Familie (z. B. IFS/AIFS oder ICON-Auflösungen)
 // kommen erst danach als Reichweiten-/Verfügbarkeitsfallback hinzu und erhalten
 // im Konsens trotzdem keine zweite Stimme.
 const globalIds=['ecmwf_ifs','gfs','icon_global','ukmo_global','gem_global','jma_gsm','cma_grapes_global','arpege_world','ecmwf_aifs','aigfs'],globalRows=globalIds.map(id=>applicable.find(model=>model.id===id)).filter(Boolean),seenGroups=new Set(chosen.filter(model=>!model.anchor).map(model=>model.independenceGroup||model.family));
 for(const model of globalRows){const group=model.independenceGroup||model.family;if(seenGroups.has(group))continue;add(model);seenGroups.add(group)}
 for(const model of globalRows)add(model);
 return chosen.slice(0,20);
}
const forecastModelCapabilityCache=new Map();
const forecastFusionFreshnessCache=new Map();
function forecastCapabilityBlocked(apiId){const until=forecastModelCapabilityCache.get(apiId);return Number.isFinite(until)&&until>Date.now()}
function fusionFreshnessFactor(model,payload){const raw=number(payload?.last_run_initialisation_time),initMs=Number.isFinite(raw)?(raw>10000000000?raw:raw*1000):NaN,availableRaw=number(payload?.last_run_availability_time),availabilityMs=Number.isFinite(availableRaw)?(availableRaw>10000000000?availableRaw:availableRaw*1000):NaN,cycleHours=Math.max(.5,(number(payload?.update_interval_seconds)||Math.max(1,Number(model.updateHours)||6)*3600)/3600),ageHours=(Date.now()-initMs)/3600000;if(!Number.isFinite(ageHours)||ageHours<-.5)return .94;let factor=ageHours<=cycleHours*1.35?1:ageHours<=cycleHours*2?.88:ageHours<=cycleHours*3?.7:.52;if(Number.isFinite(availabilityMs)&&Date.now()-availabilityMs<10*60000)factor*=.97;return clamp(factor,.5,1)}
// An old run is only used as evidence when no current one is found.
async function forecastFusionFreshness(model){let staleRun;const cached=forecastFusionFreshnessCache.get(model.id);if(cached&&Date.now()-cached.at<5*60000)return cached;if(model.directOnly){const initMs=Date.parse(String(model.initialisationTime||'')),availableMs=Date.parse(String(model.availabilityTime||'')),payload={last_run_initialisation_time:Number.isFinite(initMs)?initMs/1000:undefined,last_run_availability_time:Number.isFinite(availableMs)?availableMs/1000:undefined,update_interval_seconds:Math.max(1,Number(model.updateHours)||1)*3600},value={at:Date.now(),factor:fusionFreshnessFactor(model,payload),initialisationTime:Number.isFinite(initMs)?new Date(initMs).toISOString():undefined,availabilityTime:Number.isFinite(availableMs)?new Date(availableMs).toISOString():undefined};forecastFusionFreshnessCache.set(model.id,value);return value}for(const metaId of new Set([...(model.apiIds||[]),model.id].flatMap(id=>OPEN_METEO_META_ALIASES[id]||[id]))){try{const response=await fetchWithDeadline(`https://api.open-meteo.com/data/${metaId}/static/meta.json?cache_buster=${Date.now()}`,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`}},2500);if(!response.ok)continue;const payload=await response.json(),initRaw=number(payload?.last_run_initialisation_time),availableRaw=number(payload?.last_run_availability_time),value={at:Date.now(),factor:fusionFreshnessFactor(model,payload),initialisationTime:Number.isFinite(initRaw)?new Date((initRaw>10000000000?initRaw:initRaw*1000)).toISOString():undefined,availabilityTime:Number.isFinite(availableRaw)?new Date((availableRaw>10000000000?availableRaw:availableRaw*1000)).toISOString():undefined};if(!modelMetaFresh(payload)){staleRun??=value;continue}forecastFusionFreshnessCache.set(model.id,value);return value}catch{}}const fallback=staleRun||{at:Date.now(),factor:.94};forecastFusionFreshnessCache.set(model.id,fallback);return fallback}
// GeoSphere AROME nwp-v1-1h-2500m retirement: the forecast endpoint may still
// return cached future dates after new cycles stop (announced 2026-11-04).
// Never infer a fresh cycle from response generation time or forecast validity.
function geosphereAromeRunAdmissible(metadata,now=Date.now()){
 const init=Date.parse(String(metadata?.initialisationTime||'')),age=now-init;
 return Number.isFinite(now)&&Number.isFinite(init)&&age>=-30*60000&&age<=12*3600000;
}
function fusionNonNegative(value){const parsed=number(value);return Number.isFinite(parsed)?Math.max(0,parsed):NaN}
function fusionNullableSunshine(value,cap=86400){const parsed=number(value);return Number.isFinite(parsed)?clamp(parsed,0,cap):null}
function fusionHourlyAmount(value){return typeof value==='number'&&Number.isFinite(value)&&value>=0?value:NaN}
// Provider PoP is a numeric percentage; never coerce missing or malformed values.
function fusionHourlyProbability(value){return typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=100?value:NaN}
function fusionDailyPrecipitation(rawValue,probabilityValue,codeValue,rainValue,showersValue,snowfallValue,leadHours){
 const amount=value=>typeof value==='number'&&Number.isFinite(value)&&value>=0?value:NaN,rain=amount(rainValue),showers=amount(showersValue),snowfall=amount(snowfallValue),precipitation=amount(rawValue),probability=typeof probabilityValue==='number'&&Number.isFinite(probabilityValue)&&probabilityValue>=0&&probabilityValue<=100?probabilityValue:NaN,code=number(codeValue);
 // A missing mm water-equivalent total must not be fabricated from components (snowfall is cm).
 if(Number.isFinite(precipitation)&&Number.isFinite(probability)){const signal=reconcileForecastPrecipitation(precipitation,probability,codeValue,undefined,{rain:Number.isFinite(rain)?rain:0,showers:Number.isFinite(showers)?showers:0,snowfall:Number.isFinite(snowfall)?snowfall:0,leadHours});return{precipitation:signal.precipitation,rain:Number.isFinite(rain)?signal.rain:NaN,showers:Number.isFinite(showers)?signal.showers:NaN,snowfall:Number.isFinite(snowfall)?signal.snowfall:NaN,probability:signal.probability,code:signal.code}}
 return{precipitation,rain,showers,snowfall,probability:Number.isFinite(probability)?clamp(probability,0,100):NaN,code:Number.isFinite(code)?Math.round(code):NaN}
}
function rememberUnsupportedForecastModel(apiId,message){if(/invalid|unknown|not found|does not exist|model.*not.*available|cannot.*model/i.test(String(message||'')))forecastModelCapabilityCache.set(apiId,Date.now()+6*3600000)}
function dwdRucRunIso(value){const raw=String(value||'').trim(),compact=raw.match(/^(20\d{2})(\d{2})(\d{2})(\d{2})$/),iso=raw.match(/^(20\d{2}-\d{2}-\d{2})T(\d{2})(?::(\d{2}))?/);if(compact)return`${compact[1]}-${compact[2]}-${compact[3]}T${compact[4]}:00:00Z`;if(iso)return`${iso[1]}T${iso[2]}:${iso[3]||'00'}:00Z`;const epoch=Date.parse(raw);return Number.isFinite(epoch)?new Date(epoch).toISOString():undefined}
// Native lead is measured from the source run, never from browser/Worker time.
// Missing rows may leave gaps; duplicate, fractional or out-of-run hours are invalid.
function rucSourceWindow(result){
 const raw=String(result?.midRuc?.run||result?.run||result?.initialisationTime||'').trim();if(!/^(?:20\d{8}|20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{3})?)?(?:Z|[+-]\d{2}:\d{2})?)$/i.test(raw))return null;const iso=/(?:Z|[+-]\d{2}:\d{2})$/i.test(raw)?raw:/^20\d{8}$/.test(raw)?dwdRucRunIso(raw):`${raw}Z`,initialisationEpoch=Date.parse(iso||'');
 if(!Number.isFinite(initialisationEpoch)||initialisationEpoch%3600000!==0||!result?.hours?.length)return null;
 let previous=-Infinity,maxHours=-1;
 for(const hour of result.hours){const epoch=hour.epoch,lead=(epoch-initialisationEpoch)/3600000;if(!Number.isFinite(epoch)||epoch<=previous||!Number.isInteger(lead)||lead<0||lead>27)return null;previous=epoch;maxHours=lead;}
 return{initialisationEpoch,initialisationTime:new Date(initialisationEpoch).toISOString(),maxHours,maxEpoch:previous};
}
function rucWindowFresh(window,now){return Boolean(window&&window.initialisationEpoch<=now+5*60000&&now-window.initialisationEpoch<=4*3600000)}
function rucHourlyEpoch(value,offsetSeconds){const raw=String(value||'');return /(?:Z|[+-]\d{2}:\d{2})$/i.test(raw)?Date.parse(raw):Date.parse(`${raw}Z`)-offsetSeconds*1000}
function parseDwdRucPointPayload(payload,model,apiId='dwd_icon_d2_ruc'){
 const data=payload?.data&&typeof payload.data==='object'?payload.data:payload,hourly=data?.hourly??{},times=Array.isArray(hourly.time)?hourly.time:[],offsetSeconds=number(data?.utc_offset_seconds)||0;
 const hours=times.map((time,index)=>{const epoch=rucHourlyEpoch(time,offsetSeconds);if(!Number.isFinite(epoch))return null;const direction=number(at(hourly.wind_direction_10m,index));return{time:String(time),epoch,temperature:number(at(hourly.temperature_2m,index)),dewPoint:number(at(hourly.dew_point_2m,index)),pressure:number(at(hourly.pressure_msl,index)),wind:fusionNonNegative(at(hourly.wind_speed_10m,index)),gust:fusionNonNegative(at(hourly.wind_gusts_10m,index)),direction:Number.isFinite(direction)?((direction%360)+360)%360:NaN,precipitation:fusionNonNegative(at(hourly.precipitation,index)),rain:NaN,showers:NaN,snowfall:NaN,probability:NaN,code:NaN,cloud:number(at(hourly.cloud_cover,index)),lowCloud:number(at(hourly.cloud_cover_low,index)),humidity:number(at(hourly.relative_humidity_2m,index)),cape:fusionNonNegative(at(hourly.cape,index)),liftedIndex:NaN,convectiveInhibition:fusionNonNegative(at(hourly.convective_inhibition,index)),sunshineDuration:null,isDay:undefined}}).filter(hour=>hour&&Number.isFinite(hour.epoch)&&[hour.temperature,hour.pressure,hour.wind,hour.precipitation,hour.cloud].some(Number.isFinite));
 const axis=rucSourceWindow({hours:times.map(time=>({epoch:rucHourlyEpoch(time,offsetSeconds)})),midRuc:data?.mid_ruc}),window=axis&&rucSourceWindow({hours,midRuc:data?.mid_ruc}),successful=hours.length>=6&&Boolean(window);
 return{...model,apiId,successful,maxHours:window?.maxHours,weatherBundleReady:false,reason:successful?undefined:'RUC-Punktadapter ohne gültige Laufzeitachse und mindestens sechs verwertbare Stunden',timezone:String(data?.timezone||'UTC'),days:[],hours,rapid:data?.rapid&&typeof data.rapid==='object'?data.rapid:{},midRuc:data?.mid_ruc,initialisationTime:window?.initialisationTime,availabilityTime:safeDate(data?.mid_ruc?.generatedAt)};
}
const midNativeFastPagedReader=(()=>{
/* Pages-only original-DWD Fast 0-6h immutable read-only point consumer.
 * SHADOW ONLY. Fetches four <=86kB immutable chunks; checks every fetched
 * SHA-256. Requires the SHA of the full paged manifest from a trusted release,
 * never from a URL parameter or another untrusted HTTP response.
 * No activation, R2 writing, probability fabrication or client SLO claim.
 */
const SCHEMA='mid.ruc.fast-paged-shadow.v1';
const PARTS={'lookup.bin':[4,1], 'deterministic.bin':[168,7], 'rapid-5m.bin':[146,73], 'rapid-15m.bin':[150,25]};
const FIELDS=[
 ['temperature_2m','°C',.01,0],['dew_point_2m','°C',.01,0],['relative_humidity_2m','%',.1,0],
 ['pressure_msl','hPa',.1,0],['wind_speed_10m','kn',.01,0],['wind_direction_10m','°',.1,0],
 ['wind_gusts_10m','kn',.01,0],['precipitation','mm',.01,0],['cloud_cover','%',.1,0],
 ['cloud_cover_low','%',.1,0],['cape','J/kg',.1,0],['convective_inhibition','J/kg',.1,0]
];
const SHA=/^[a-f0-9]{64}$/;
const fail=(condition,reason)=>{if(condition)throw Error(reason)};
function utcRun(value) {
 fail(typeof value!=='string'||!/^20\d{2}-\d\d-\d\dT\d\d:00$/.test(value),'not a canonical DWD UTC run');
 const d=new Date(value+'Z');
 fail(!Number.isFinite(d.getTime())||d.toISOString().slice(0,16)!==value,'invalid native calendar');
 return d.getTime();
}
const isoMinute=(n)=>new Date(n).toISOString().slice(0,16);
async function sha256hex(bytes) {
 fail(!(bytes instanceof Uint8Array)||bytes.byteLength>4_000_000,'unbounded SHA input');
 fail(!globalThis.crypto?.subtle,'SHA-256 runtime unavailable');
 const hash=await globalThis.crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
}
function inspect(manifest) {
 fail(!manifest||manifest.schema!==SCHEMA,'unknown paged Fast schema');
 fail(manifest.storageCodec!==undefined&&manifest.storageCodec!=='gzip-or-raw-v1','unknown Fast storage codec');
 for(const flag of ['productionEnabled','publicationAuthorized','realtimeConsumerEnabled'])
  fail(manifest[flag]!==false,'unapproved Fast activation');
 fail(manifest.epsAvailable!==false||manifest.nativePoints!==542040||manifest.chunkCells!==512,'invalid original Fast/EPS geometry');
 const start=utcRun(manifest.run);
 fail(!SHA.test(manifest.sourceManifestSha256||'')||!SHA.test(manifest.sourceGribSha256||''),'untrusted DWD SHA');
 const expectedAxis=(step,length)=>Array.from({length},(_,i)=>isoMinute(start+step*60_000*i));
 for(const [name,step,length] of [['hourly',60,7],['rapid5',5,73],['rapid15',15,25]])
  fail(JSON.stringify(manifest.timeAxes?.[name])!==JSON.stringify(expectedAxis(step,length)),'invalid model validity or accumulation axis: '+name);
 fail(manifest.fields?.length!==12||FIELDS.some((spec,i)=>spec.some((x,k)=>manifest.fields[i][['name','unit','scale','offset'][k]]!==x)),
  'native field units or scale mismatch');
 const {nx,ny,nativePointCount}=manifest.grid||{};
 fail(!Number.isInteger(nx)||!Number.isInteger(ny)||nx!==964||ny!==596||nativePointCount!==542040,'native projection geometry mismatch');
 fail(Object.keys(manifest.objects||{}).sort().join(',')!==Object.keys(PARTS).sort().join(','),'original Fast object inventory incomplete');
 let total=0;
 const prefix='fast/pages/'+manifest.run.replaceAll('-','').replaceAll(':','')+'/';
 for(const [name,[bytesPerCell]] of Object.entries(PARTS)) {
  const obj=manifest.objects[name],count=name==='lookup.bin'?nx*ny:542040;
  fail(!obj||obj.cellCount!==count||obj.bytesPerCell!==bytesPerCell||!SHA.test(obj.sourceSha256||''),'native part provenance mismatch');
  const all=obj.parts;
  fail(!Array.isArray(all)||all.length!==Math.ceil(count/512)||all.length>2000,'unbounded/incomplete native chunks');
  let next=0;
  for(let i=0;i<all.length;i++){
   const part=all[i],cells=Math.min(512,count-next);
   const compressed=part.encoding==='gzip';
   const key=prefix+name.slice(0,-4)+'/'+String(i).padStart(4,'0')+(compressed?'.gzip.bin':'.bin');
   if(compressed){
    fail(manifest.storageCodec!=='gzip-or-raw-v1'||!Number.isInteger(part.storedBytes)||
      part.storedBytes<=0||part.storedBytes>=part.bytes||!SHA.test(part.storedSha256||''),'invalid compressed chunk metadata');
   } else {
    fail(part.encoding!==undefined||part.storedBytes!==undefined||part.storedSha256!==undefined,'unexpected native chunk encoding');
   }
   fail(part.firstCell!==next||part.cells!==cells||part.bytes!==cells*bytesPerCell||part.key!==key||!SHA.test(part.sha256||''),'tampered chunk index/path/hash');
   next+=cells;
  }
  fail(next!==count,'missing native source cells');total+=count*bytesPerCell;
 }
 fail(total!==manifest.sourceNativeBytes||total!==253804736,'original native binary physical length drift');
 return {start,nx,ny};
}
function asUint8Array(value){
 fail(!(value instanceof Uint8Array),'invalid fetched native chunk');
 return value;
}
async function inflateFastChunk(stored,part) {
 fail(stored.length!==part.storedBytes||await sha256hex(stored)!==part.storedSha256,'stored Fast chunk SHA mismatch');
 const reader=new Blob([stored]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
 const result=new Uint8Array(part.bytes);
 let offset=0;
 try {
  for(;;){
   const {done,value}=await reader.read();
   if(done)break;
   if(offset+value.byteLength>result.byteLength){
    await reader.cancel();
    throw Error('expanded Fast chunk exceeds its original byte count');
   }
   result.set(value,offset);
   offset+=value.byteLength;
  }
 } finally {
  reader.releaseLock();
 }
 fail(offset!==result.byteLength,'expanded Fast chunk is truncated');
 return result;
}
async function fetchNative(manifest,objectName,index,read) {
 const obj=manifest.objects[objectName],n=Math.floor(index/512),part=obj.parts[n];
 fail(!part||index<part.firstCell||index>=part.firstCell+part.cells,'point index beyond native chunk');
 const stored=asUint8Array(await read(part.key));
 fail(stored.byteLength>512*168,'oversized Fast chunk');
 const bytes=part.encoding==='gzip'?await inflateFastChunk(stored,part):stored;
 fail(bytes.length!==part.bytes,'missing/oversized original chunk');
 fail(await sha256hex(bytes)!==part.sha256,'native chunk SHA mismatch');
 return {view:new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),offset:(index-part.firstCell)*obj.bytesPerCell};
}
function numberOrMissing(view,position,field){
 const x=view.getInt16(position,true);
 if(x===-32768)return null;
 const result=x*field[2]+field[3];
 // The GRIB producer, not the consumer, must distinguish true dry hours from
 // negative quantization error. Never silently clamp negative rainfall to zero.
 fail(field[0]==='precipitation'&&result<0,'negative original Fast precipitation is untrusted, not dry');
 return result;
}
async function readPagedFastPointShadow(manifestBytes,verifiedManifestSha256,read,lookupGridIndex) {
 const original=asUint8Array(manifestBytes);
 fail(original.byteLength>3_000_000||!SHA.test(verifiedManifestSha256||''),'manifest not release SHA pinned');
 fail(await sha256hex(original)!==verifiedManifestSha256,'paged manifest not SHA admitted');
 const manifest=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(original));
 const {start,nx,ny}=inspect(manifest);
 fail(typeof read!=='function'||!Number.isSafeInteger(lookupGridIndex)||lookupGridIndex<0||lookupGridIndex>=nx*ny,'unverified native lookup request');
 const found=await fetchNative(manifest,'lookup.bin',lookupGridIndex,read);
 const nativeIndex=found.view.getUint32(found.offset,true);
 if(nativeIndex===0xffffffff)return {available:false,reason:'outside-native-grid',productionAuthorized:false};
 fail(nativeIndex>=542040,'invalid native lookup index');
 const data={};
 for(const [name,[length,count]] of Object.entries(PARTS)){
  if(name==='lookup.bin')continue;
  const {view,offset}=await fetchNative(manifest,name,nativeIndex,read);
  const fields=name==='deterministic.bin'?FIELDS:name==='rapid-5m.bin'?[FIELDS[7]]:[FIELDS[7],FIELDS[10],FIELDS[11]];
  const recordBytes=length/count;
  data[name]=Array.from({length:count},(_,time)=>fields.map((field,index)=>numberOrMissing(view,offset+time*recordBytes+2*index,field)));
 }
 const hours=data['deterministic.bin'].map((values,i)=>({
  validTimeUtc:new Date(start+i*3600000).toISOString(),
  intervalStartUtc:i===0?null:new Date(start+(i-1)*3600000).toISOString(),
  fields:Object.fromEntries(FIELDS.map((f,k)=>[f[0],k===7&&i===0?null:values[k]]))
 }));
 const intervals=(name,step)=>data[name].map((values,i)=>({
  validTimeUtc:new Date(start+i*step*60000).toISOString(),
  intervalStartUtc:i===0?null:new Date(start+(i-1)*step*60000).toISOString(),
  intervalEndUtc:i===0?null:new Date(start+i*step*60000).toISOString(),
  precipitationMm:i===0?null:values[0],...(step===15?{capeJkg:values[1],cinJkg:values[2]}:{})
 }));
 return {schema:'mid.ruc.fast-paged-cell-shadow.v1',available:true,modelRunUtc:new Date(start).toISOString(),
  source:'DWD ICON-D2 RUC original native deterministic',nativeIndex,hours,rapid5Minutes:intervals('rapid-5m.bin',5),
  rapid15Minutes:intervals('rapid-15m.bin',15),epsAvailable:false,productionAuthorized:false,consumerAdoptionVerified:false};
}

return {sha256hex,readPagedFastPointShadow};
})();


// Independent SHA-pinned 0–6h DWD fast Pages point adapter.
// Deliberately disabled until a trusted MID release updates both Worker bindings.
// A digest advertised by Pages, query parameters or the manifest itself is NEVER a proof.
const MID_RUC_FAST_PAGES_ROOT='https://www.midwx.app/ruc/';
const MID_RUC_FAST_SHA256=/^[a-f0-9]{64}$/;
async function midRucFastResponseBytes(response,maxBytes){
 if(!response?.ok)throw Error('Fast Pages HTTP unavailable');
 const advertised=Number(response.headers.get('content-length'));
 if(advertised>maxBytes)throw Error('Fast Pages response size exceeds limit');
 const stream=response.body;
 if(!stream?.getReader){
  const raw=new Uint8Array(await response.arrayBuffer());
  if(raw.byteLength>maxBytes)throw Error('Fast Pages body exceeds limit');
  return raw;
 }
 const reader=stream.getReader(),parts=[];
 let total=0;
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   total+=value.byteLength;
   if(total>maxBytes){
    await reader.cancel();
    throw Error('Fast Pages response streamed beyond limit');
   }
   parts.push(value);
  }
 }finally{reader.releaseLock()}
 const result=new Uint8Array(total);
 let offset=0;
 for(const part of parts){result.set(part,offset);offset+=part.byteLength}
 return result;
}
// A protected Publisher writes this receipt to the existing RUC R2 bucket
// only after a successful public Pages SHA readback. Pages JSON cannot set
// or override the independent trust anchor.
const MID_RUC_FAST_TRUST_KEY='ruc/fast/publisher-trust.v1.json';

// Signed, R2-free MID Fast publisher provenance from GitHub Actions OIDC.
// The JWT audience cryptographically binds the immutable native manifest SHA.
const FAST_OIDC_ISSUER='https://token.actions.githubusercontent.com';
const FAST_OIDC_JWKS=FAST_OIDC_ISSUER+'/.well-known/jwks';
const FAST_OIDC_WORKFLOW='MeteoMartini/MID/.github/workflows/mid-ruc-preprocess.yml@refs/heads/main';
const FAST_OIDC_REPOSITORY_ID='1305110795';
const SHA256_RE=/^[0-9a-f]{64}$/;
const SHA40_RE=/^[0-9a-f]{40}$/;
const RUN_RE=/^20\d{2}-\d{2}-\d{2}T\d{2}:00$/;
const JWT_PART=/^[A-Za-z0-9_-]+$/;
function fastOidcAudience(sha){
 if(!SHA256_RE.test(String(sha)))throw new Error('invalid SHA for Fast OIDC audience');
 return 'mid-ruc-fast-manifest:v1:'+sha;
}
function jwtPart(part){
 if(typeof part!=='string'||part.length>10000||!JWT_PART.test(part))throw new Error('noncanonical Fast OIDC JWT part');
 const padded=part.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-part.length%4)%4);
 return Uint8Array.from(atob(padded),ch=>ch.charCodeAt(0));
}
function jsonJwtPart(part){return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(jwtPart(part)))}
function safeEpoch(value){return Number.isSafeInteger(value)&&value>0?value*1000:NaN}
async function verifyFastOidcProof(proof,jwks,{now=Date.now(),onStage}={}){
 onStage?.('proof-envelope');
 if(!Number.isFinite(now)||!proof||proof.schema!=='mid.ruc.fast-oidc-proof.v1'||
    !SHA256_RE.test(proof.manifestSha256)||!SHA40_RE.test(proof.stableSha)||
    !RUN_RE.test(proof.run)||typeof proof.oidcToken!=='string'||proof.oidcToken.length>12000||
    !Number.isSafeInteger(proof.runId)||proof.runId<=0||
    !Number.isSafeInteger(proof.runAttempt)||proof.runAttempt<=0)return null;
 onStage?.('proof-run-freshness');
 const runMs=Date.parse(proof.run+'Z');
 if(!Number.isFinite(runMs)||new Date(runMs).toISOString().slice(0,16)!==proof.run||
    now<runMs-5*60000||now-runMs>4*3600000)return null;
 onStage?.('proof-claims');
 const parts=proof.oidcToken.split('.');if(parts.length!==3)return null;
 let header,claims,signature;
 try{header=jsonJwtPart(parts[0]);claims=jsonJwtPart(parts[1]);signature=jwtPart(parts[2])}catch{return null}
 if(header?.alg!=='RS256'||typeof header.kid!=='string'||header.kid.length>128||
    claims?.iss!==FAST_OIDC_ISSUER||claims?.aud!==fastOidcAudience(proof.manifestSha256)||
    claims?.repository!=='MeteoMartini/MID'||String(claims?.repository_id)!==FAST_OIDC_REPOSITORY_ID||
    claims?.ref!=='refs/heads/main'||claims?.workflow_ref!==FAST_OIDC_WORKFLOW||
    claims?.sha!==proof.stableSha||String(claims?.run_id)!==String(proof.runId)||
    String(claims?.run_attempt)!==String(proof.runAttempt)||
    !['schedule','workflow_dispatch'].includes(claims?.event_name))return null;
 onStage?.('proof-issuance-window');
 const iat=safeEpoch(claims.iat),exp=safeEpoch(claims.exp),nbf=claims.nbf==null?iat:safeEpoch(claims.nbf);
 if(!Number.isFinite(iat)||!Number.isFinite(exp)||!Number.isFinite(nbf)||
    iat>now+60000||now-iat>4*3600000||exp<iat||exp-iat>15*60000||
    nbf>iat+60000||nbf>now+60000||iat<runMs-5*60000)return null;
 // JWT exp is an issuance-credential lifetime, not the validity of an
 // immutable, signed historical assertion. Meteorological/run freshness above
 // separately limits acceptance to four hours.
 onStage?.('issuer-key-match');
 const keys=Array.isArray(jwks?.keys)?jwks.keys:[];
 const match=keys.filter(k=>k.kid===header.kid&&k.kty==='RSA'&&k.alg==='RS256'&&k.use==='sig'&&
   typeof k.n==='string'&&typeof k.e==='string');
 if(match.length!==1)return null;
 onStage?.('proof-signature');
 try{
  const key=await crypto.subtle.importKey('jwk',match[0],{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  const valid=await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,signature,new TextEncoder().encode(parts[0]+'.'+parts[1]));
  if(!valid)return null;
 }catch{return null}
 return {sha:proof.manifestSha256,run:proof.run,stableSha:proof.stableSha,runId:proof.runId};
}

// Independent reusable-workflow authority, initially a dormant verification
// primitive. Caller must pin the signer commit in promoted policy and bind the
// receipt to the separately verified original publication run; no self-signing.
const midDataAuthorityVerifier=(()=>{
const REPOSITORY='MeteoMartini/MID-Data';
const schema='mid.data.publisher-authority.v1';
const fields=['schema','publisherSha','treeSha','profileSha256','pr','headSha','ownerCommentId','ciRunId','ciRunAttempt','runId','runAttempt','oidcToken'].sort().join(',');
const hex=(v,n)=>typeof v==='string'&&v.length===n&&/^[a-f0-9]+$/.test(v);
const pos=v=>Number.isSafeInteger(v)&&v>0;
const epoch=v=>pos(v)?v*1000:NaN;
const decode=v=>Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-v.length%4)%4)),c=>c.charCodeAt(0));
async function independentPublisherAuthorityAudience(r){
 const bytes=new TextEncoder().encode(JSON.stringify([r.publisherSha,r.treeSha,r.profileSha256,r.pr,r.headSha,r.ownerCommentId,r.ciRunId,r.ciRunAttempt,r.runId,r.runAttempt]));
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 return 'mid-data-publisher-authority:v1:'+hash;
}
async function verifyIndependentPublisherAuthority(receipt,jwks,{signerSha,publisherSha,runId,runAttempt,publicationIssuedAt,now=Date.now()}={}){
 try{
  if(!hex(signerSha,40)||!hex(publisherSha,40)||!pos(runId)||!pos(runAttempt)||!Number.isFinite(now)||!Number.isFinite(publicationIssuedAt)||
    !receipt||typeof receipt!=='object'||Array.isArray(receipt)||Object.keys(receipt).sort().join(',')!==fields||receipt.schema!==schema||
    receipt.publisherSha!==publisherSha||receipt.runId!==runId||receipt.runAttempt!==runAttempt||
    ![receipt.treeSha,receipt.headSha].every(v=>hex(v,40))||!hex(receipt.profileSha256,64)||![receipt.pr,receipt.ownerCommentId,receipt.ciRunId,receipt.ciRunAttempt].every(pos)||
    typeof receipt.oidcToken!=='string'||receipt.oidcToken.length>8000)return null;
  const parts=receipt.oidcToken.split('.');
  if(parts.length!==3||parts.some(p=>!p||p.length>7000||!/^[A-Za-z0-9_-]+$/.test(p)))return null;
  const h=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decode(parts[0]))),c=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decode(parts[1])));
  if(!h||typeof h!=='object'||Array.isArray(h)||!c||typeof c!=='object'||Array.isArray(c)||h.alg!=='RS256'||typeof h.kid!=='string'||!h.kid||h.kid.length>128||
    c.iss!=='https://token.actions.githubusercontent.com'||c.aud!==await independentPublisherAuthorityAudience(receipt)||
    c.repository!==REPOSITORY||String(c.repository_id)!=='1495237160'||c.ref!=='refs/heads/main'||c.workflow_ref!==REPOSITORY+'/.github/workflows/publish.yml@refs/heads/main'||
    c.sha!==publisherSha||c.workflow_sha!==publisherSha||c.event_name!=='workflow_dispatch'||String(c.run_id)!==String(runId)||String(c.run_attempt)!==String(runAttempt)||
    c.job_workflow_sha!==signerSha||c.job_workflow_ref!=='MeteoMartini/MID/.github/workflows/mid-data-publisher-authority.yml@'+signerSha)return null;
  const iat=epoch(c.iat),exp=epoch(c.exp),nbf=c.nbf==null?iat:epoch(c.nbf);
  if(![iat,exp,nbf].every(Number.isFinite)||iat>now+60000||now-iat>14400000||exp<iat||exp-iat>900000||nbf>iat+60000||nbf>now+60000||
     iat>publicationIssuedAt+60000||publicationIssuedAt-iat>3600000||publicationIssuedAt>now+60000||now-publicationIssuedAt>14400000)return null;
  const keys=(Array.isArray(jwks?.keys)?jwks.keys:[]).filter(k=>k.kid===h.kid&&k.kty==='RSA'&&k.alg==='RS256'&&k.use==='sig'&&typeof k.n==='string'&&typeof k.e==='string');
  if(keys.length!==1)return null;
  const key=await crypto.subtle.importKey('jwk',keys[0],{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(parts[2]),new TextEncoder().encode(parts[0]+'.'+parts[1])))return null;
  return {publisherSha,treeSha:receipt.treeSha,profileSha256:receipt.profileSha256,signerSha,runId,runAttempt,ownerCommentId:receipt.ownerCommentId};
 }catch{return null}
}

return {independentPublisherAuthorityAudience,verifyIndependentPublisherAuthority};
})();
async function independentPublisherAuthorityAudience(value){return midDataAuthorityVerifier.independentPublisherAuthorityAudience(value)}
async function verifyIndependentPublisherAuthority(value,keys,opts){return midDataAuthorityVerifier.verifyIndependentPublisherAuthority(value,keys,opts)}

// Git object evidence binds the signed caller SHA to an exact reviewed
// publisher profile. Only the physically isolated observer tree and a regular
// root README may vary. Every other root entry (including all workflow files,
// production tools, configuration and policy) is pinned transitively.
const MID_DATA_PROFILE_SCOPE='mid.data.publisher-profile.v1';
function dataGitHex(bytes){return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')}
function dataGitDecode(value,limit){
 if(typeof value!=='string'||value.length>Math.ceil(limit/3)*4||!/^([A-Za-z0-9+/]{4})*([A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value))throw Error('Publisher Git encoding');
 const binary=atob(value),bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
 if(bytes.length<1||bytes.length>limit||btoa(binary)!==value)throw Error('Publisher Git size/encoding');
 return bytes;
}
async function dataGitObjectSha(type,bytes){
 const head=new TextEncoder().encode(type+' '+bytes.length+'\0'),all=new Uint8Array(head.length+bytes.length);
 all.set(head);all.set(bytes,head.length);
 return dataGitHex(new Uint8Array(await crypto.subtle.digest('SHA-1',all)));
}
function dataGitRootEntries(bytes){
 const rows=[],names=new Set(),decoder=new TextDecoder('utf-8',{fatal:true});
 for(let i=0;i<bytes.length;){
  const space=bytes.indexOf(32,i),nul=bytes.indexOf(0,space+1);
  if(space<=i||nul<=space+1||nul+21>bytes.length)throw Error('Publisher Git tree entry');
  const mode=decoder.decode(bytes.slice(i,space)),name=decoder.decode(bytes.slice(space+1,nul)),oid=dataGitHex(bytes.slice(nul+1,nul+21));
  if(!['40000','100644','100755','120000','160000'].includes(mode)||!/^[A-Za-z0-9._-]{1,128}$/.test(name)||['.','..'].includes(name)||names.has(name)||/^0+$/.test(oid))throw Error('Publisher Git tree identity');
  names.add(name);rows.push([mode,name,oid]);i=nul+21;
  if(rows.length>128)throw Error('Publisher Git tree budget');
 }
 // The reviewed production repository always contains these directories.
 for(const path of ['.github','tools'])if(!rows.some(r=>r[0]==='40000'&&r[1]===path))throw Error('Publisher Git tree incomplete');
 return rows;
}
async function independentPublisherProfile(rootBytes){
 const rows=dataGitRootEntries(rootBytes);
 const kept=rows.filter(([mode,name])=>{
  if(name==='observer'){if(mode!=='40000')throw Error('Publisher observer namespace type');return false}
  if(name==='README.md'){if(mode!=='100644')throw Error('Publisher README type');return false}
  return true;
 }).sort((a,b)=>a[1]<b[1]?-1:a[1]>b[1]?1:0);
 return dataGitHex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([MID_DATA_PROFILE_SCOPE,kept])))));
}
async function verifyIndependentPublisherProfile(evidence,callerSha,allowed){
 try{
  if(!/^[a-f0-9]{40}$/.test(callerSha??'')||!Array.isArray(allowed)||allowed.length<1||allowed.length>4||
     new Set(allowed).size!==allowed.length||allowed.some(v=>typeof v!=="string"||!(/^[a-f0-9]{64}$/.test(v)))||
     !evidence||typeof evidence!=='object'||Array.isArray(evidence)||Object.keys(evidence).sort().join(',')!=='commit,root,schema'||evidence.schema!==MID_DATA_PROFILE_SCOPE)return null;
  const commit=dataGitDecode(evidence.commit,8192),root=dataGitDecode(evidence.root,8192);
  if(await dataGitObjectSha('commit',commit)!==callerSha)return null;
  const line=new TextDecoder('utf-8',{fatal:true}).decode(commit.slice(0,46));
  const match=/^tree ([a-f0-9]{40})\n$/.exec(line);
  if(!match||await dataGitObjectSha('tree',root)!==match[1])return null;
  const profile=await independentPublisherProfile(root);
  return allowed.includes(profile)?profile:null;
 }catch{return null}
}

// Separate trust zone: reviewed MID-Data publisher, never a generic repository allowlist.
function independentFastAudience(manifestSha,decoderSha){
 if(!/^[a-f0-9]{64}$/.test(manifestSha)||!/^[a-f0-9]{40}$/.test(decoderSha))throw Error('Independent Fast audience identity');
 return 'mid-ruc-fast-manifest:v2:'+manifestSha+':'+decoderSha;
}
async function verifyIndependentFastOidcProof(proof,jwks,{publisherSha,previousFast,publisherProfiles,publisherAuthoritySignerSha,now=Date.now()}={}){
 // One explicitly reviewed original may survive the publisher handover for
 // its existing model window. It still needs its original GitHub signature.
 const originalFields=['publisherSha','decoderSha','manifestSha256','run','runId','runAttempt'];
 const retained=previousFast&&typeof previousFast==='object'&&!Array.isArray(previousFast)&&
  Object.keys(previousFast).sort().join(',')===originalFields.slice().sort().join(',')&&
  previousFast.publisherSha!==publisherSha&&
  originalFields.every(key=>previousFast[key]===proof?.[key]);
 const legacyPublisher=proof?.publisherSha===publisherSha?publisherSha:retained?previousFast.publisherSha:null;
 const dynamicallyAuthorized=!legacyPublisher&&proof?.publisherAuthority!==undefined&&typeof publisherAuthoritySignerSha==='string'&&/^[a-f0-9]{40}$/.test(publisherAuthoritySignerSha);
 const profiled=!legacyPublisher&&proof?.publisherProfile!==undefined&&Array.isArray(publisherProfiles);
 if(proof?.publisherAuthority!==undefined&&(!dynamicallyAuthorized||proof.publisherProfile!==undefined))return null;
 const expectedPublisher=legacyPublisher||((profiled||dynamicallyAuthorized)?proof.publisherSha:null);
 if(!/^[a-f0-9]{40}$/.test(publisherSha??'')||proof?.schema!=='mid.ruc.fast-oidc-proof.v2'||
    !/^[a-f0-9]{40}$/.test(expectedPublisher??'')||!/^[a-f0-9]{40}$/.test(proof.decoderSha??'')||
    !/^[a-f0-9]{64}$/.test(proof.manifestSha256??'')||!/^20\d\d-\d\d-\d\dT\d\d:00$/.test(proof.run??'')||
    !Number.isSafeInteger(proof.runId)||proof.runId<1||!Number.isSafeInteger(proof.runAttempt)||proof.runAttempt<1||
    typeof proof.oidcToken!=='string'||proof.oidcToken.length>12000||!Number.isFinite(now))return null;
 const run=Date.parse(proof.run+'Z');
 if(!Number.isFinite(run)||new Date(run).toISOString().slice(0,16)!==proof.run||now<run-300000||now-run>14400000)return null;
 const parts=proof.oidcToken.split('.');if(parts.length!==3||parts.some(p=>!p||p.length>10000||!/^[A-Za-z0-9_-]+$/.test(p)))return null;
 const decode=p=>Uint8Array.from(atob(p.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-p.length%4)%4)),c=>c.charCodeAt(0));
 let header,claims;try{header=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decode(parts[0])));claims=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decode(parts[1])))}catch{return null}
 // Published signed evidence remains valid for the native four-hour model window;
 // exp bounds issuance duration, not a later bearer-token use.
 if(!header||typeof header!=='object'||Array.isArray(header)||!claims||typeof claims!=='object'||Array.isArray(claims))return null;
 if(header.alg!=='RS256'||typeof header.kid!=='string'||!header.kid||header.kid.length>128||
    claims.iss!=='https://token.actions.githubusercontent.com'||claims.aud!==independentFastAudience(proof.manifestSha256,proof.decoderSha)||
    claims.repository!=='MeteoMartini/MID-Data'||String(claims.repository_id)!=='1495237160'||
    claims.ref!=='refs/heads/main'||claims.workflow_ref!=='MeteoMartini/MID-Data/.github/workflows/publish.yml@refs/heads/main'||
    claims.sha!==expectedPublisher||String(claims.run_id)!==String(proof.runId)||String(claims.run_attempt)!==String(proof.runAttempt)||
    claims.event_name!=='workflow_dispatch'||((profiled||dynamicallyAuthorized)&&(claims.workflow_sha!==expectedPublisher||
      claims.environment!=='github-pages')))return null;
 const epoch=x=>Number.isSafeInteger(x)&&x>0?x*1000:NaN;
 const iat=epoch(claims.iat),exp=epoch(claims.exp),nbf=claims.nbf==null?iat:epoch(claims.nbf);
 if(![iat,exp,nbf].every(Number.isFinite)||iat>now+60000||now-iat>14400000||exp<iat||exp-iat>900000||nbf>iat+60000||nbf>now+60000||iat<run-300000)return null;
 const keys=Array.isArray(jwks?.keys)?jwks.keys:[];
 const matched=keys.filter(k=>k.kid===header.kid&&k.kty==='RSA'&&k.alg==='RS256'&&k.use==='sig'&&typeof k.n==='string'&&typeof k.e==='string');
 if(matched.length!==1)return null;
 try{
  const key=await crypto.subtle.importKey('jwk',matched[0],{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(parts[2]),new TextEncoder().encode(parts[0]+'.'+parts[1])))return null;
 }catch{return null}
 let publisherProfileSha256,publisherAuthority;
 if(dynamicallyAuthorized){
  publisherAuthority=await verifyIndependentPublisherAuthority(proof.publisherAuthority,jwks,{signerSha:publisherAuthoritySignerSha,publisherSha:expectedPublisher,runId:proof.runId,runAttempt:proof.runAttempt,publicationIssuedAt:iat,now});
  if(!publisherAuthority)return null;
  publisherProfileSha256=publisherAuthority.profileSha256;
 }
 if(profiled){
  publisherProfileSha256=await verifyIndependentPublisherProfile(proof.publisherProfile,expectedPublisher,publisherProfiles);
  if(!publisherProfileSha256)return null;
 }
 return {sha:proof.manifestSha256,run:proof.run,publisherSha:expectedPublisher,decoderSha:proof.decoderSha,runId:proof.runId,
  ...(publisherProfileSha256?{publisherProfileSha256}:{}),...(publisherAuthority?{publisherAuthority}:{})};
}

// Verify the GitHub-issued Pages proof before consulting legacy R2 trust.
const midFastOidcTrustCache=new WeakMap();
let midFastOidcJwksCache=null;
async function midFastSignedPagesTrust(env,diagnostics){
 if(!env||typeof env!=='object'||env.MID_DWD_RUC_FAST_OIDC_ENABLED==='false')return null;
 const now=Date.now(),cached=midFastOidcTrustCache.get(env);
 if(cached&&now-cached.at<30000){
  if(!cached.trust||rucWindowFresh({initialisationEpoch:Date.parse(cached.trust.run+'Z')},now)){
   if(diagnostics)Object.assign(diagnostics,{stage:cached.stage,httpStatus:cached.httpStatus});
   return cached.trust;
  }
 }
 let trust=null,stage='proof-request',httpStatus=null;
 try{
  // Use the same public Pages entry point and uncached pointer transport as
  // the regular RUC index. The apex redirects to the canonical Pages host.
  const independent=env.MID_RUC_DATA_PLANE_MODE==='independent-v1';
  const dataBase=independent?dwdRucStaticBaseUrl(env):new URL(DWD_RUC_STATIC_DEFAULT);
  if(independent&&dataBase?.toString()!=='https://meteomartini.github.io/MID-Data/')throw Error('Independent Fast origin not qualified');
  const proofUrl=new URL(independent?'fast/publisher-proof.v3.json':'fast/publisher-proof.v2.json',dataBase);
  const proofResponse=await fetchWithDeadline(proofUrl.toString(),
   {headers:{Accept:'application/json','Cache-Control':'no-cache'},cf:{cacheEverything:false,cacheTtl:0}},9000);
  if(proofResponse.status!==200){httpStatus=proofResponse.status;throw Error('No signed Fast Pages proof')}
  stage='proof-format';
  const decoder=new TextDecoder('utf-8',{fatal:true});
  const proof=JSON.parse(decoder.decode(await midRucFastResponseBytes(proofResponse,16000)));
  const header=jsonJwtPart(String(proof?.oidcToken??'').split('.')[0]);
  if(header?.alg!=='RS256'||typeof header.kid!=='string'||!header.kid||header.kid.length>128)
   throw Error('GitHub OIDC key ID invalid');
  let jwks=midFastOidcJwksCache?.value;
  const expired=!jwks||now-midFastOidcJwksCache.at>3600000;
  const authorityHeader=independent&&proof?.publisherAuthority?jsonJwtPart(String(proof.publisherAuthority.oidcToken??'').split('.')[0]):null;
  const unknownKid=jwks&&(!jwks.keys.some(key=>key?.kid===header.kid)||(authorityHeader?.kid&&!jwks.keys.some(key=>key?.kid===authorityHeader.kid)));
  // Rate-limit forced refreshes even if the public proof contains arbitrary key IDs.
  if(expired||(unknownKid&&now-midFastOidcJwksCache.at>=15000)){
   stage='issuer-keys-request';
   // Only the configured GitHub issuer can provide verification keys.
   // Keep redirects as HTTP responses so the existing 200 check rejects them.
   const keysResponse=await fetchWithDeadline(FAST_OIDC_JWKS,
    {redirect:'manual',headers:{Accept:'application/json','Cache-Control':'no-cache'},cf:{cacheTtl:0,cacheEverything:false}},9000);
   if(keysResponse.status!==200){httpStatus=keysResponse.status;throw Error('GitHub OIDC issuer keys unavailable')}
   stage='issuer-keys-format';
   jwks=JSON.parse(decoder.decode(await midRucFastResponseBytes(keysResponse,64000)));
   if(!Array.isArray(jwks?.keys)||jwks.keys.length>30)throw Error('Issuer JWKS invalid');
   midFastOidcJwksCache={at:now,value:jwks};
  }
  stage='proof-verification';
  const verified=independent?await verifyIndependentFastOidcProof(proof,jwks,{now,publisherSha:env.MID_RUC_DATA_PUBLISHER_SHA,publisherProfiles:env.MID_RUC_DATA_PUBLISHER_PROFILES?JSON.parse(env.MID_RUC_DATA_PUBLISHER_PROFILES):undefined,publisherAuthoritySignerSha:env.MID_RUC_DATA_PUBLISHER_AUTHORITY_SIGNER_SHA,previousFast:env.MID_RUC_DATA_PREVIOUS_FAST?JSON.parse(env.MID_RUC_DATA_PREVIOUS_FAST):undefined}):await verifyFastOidcProof(proof,jwks,{now,onStage:value=>{stage=value}});
  if(verified){trust={sha:verified.sha,run:verified.run};stage='verified'}
 }catch{
  // Untrusted Pages, missing GitHub keys and signature mismatch are NoData.
 }
 midFastOidcTrustCache.set(env,{at:now,trust,stage,httpStatus});
 if(diagnostics)Object.assign(diagnostics,{stage,httpStatus});
 return trust;
}

const midRucFastTrustCache=new WeakMap();
async function dwdRucTrustedFastManifestSha(env,diagnostics){
 if(env?.MID_DWD_RUC_FAST_ENABLED==='false')return null;
 if(env?.MID_RUC_DATA_PLANE_MODE==='independent-v1')return midFastSignedPagesTrust(env,diagnostics);
 const explicit=String(env?.MID_DWD_RUC_FAST_MANIFEST_SHA256||'').trim();
 if(env?.MID_DWD_RUC_FAST_ENABLED==='true'&&MID_RUC_FAST_SHA256.test(explicit))return {sha:explicit,run:null};
 const signed=await midFastSignedPagesTrust(env,diagnostics);
 if(signed)return signed;
 const bucket=env?.MID_DWD_RUC_DATA;
 if(!bucket||typeof bucket.get!=='function')return null;
 try{
  const cached=midRucFastTrustCache.get(bucket);
  if(cached&&Date.now()-cached.at<30000){
   if(cached.absent===true)return null;
   if(rucWindowFresh({initialisationEpoch:cached.run},Date.now()))
    return {sha:cached.sha,run:new Date(cached.run).toISOString().slice(0,16)};
  }
  const object=await bucket.get(MID_RUC_FAST_TRUST_KEY);
  if(!object){
   // Only a genuinely absent object gets a negative 30s cache; auth failures
   // and malformed/expired receipts remain fail-closed and are never invented.
   midRucFastTrustCache.set(bucket,{at:Date.now(),absent:true});
   return null;
  }
  if(typeof object.text!=='function')return null;
  const proof=JSON.parse(await object.text());
  if(proof?.schema!=='mid.ruc.fast-publisher-trust.v1'||proof.version!==WORKER_VERSION||
     proof.repository!=='MeteoMartini/MID'||!MID_RUC_FAST_SHA256.test(proof.fastManifestSha256)||
     !/^[a-f0-9]{40}$/.test(proof.stableSha||'')||
     !/^20\d{2}-\d\d-\d\dT\d\d:00$/.test(proof.run||''))return null;
  const run=Date.parse(proof.run+'Z');
  if(!Number.isFinite(run)||!rucWindowFresh({initialisationEpoch:run},Date.now()))return null;
  midRucFastTrustCache.set(bucket,{at:Date.now(),run,sha:proof.fastManifestSha256});
  return {sha:proof.fastManifestSha256,run:proof.run};
 }catch{return null}
}
async function dwdRucNativeFastPagesPointPayload(lat,lon,env){
 const trustedFast=await dwdRucTrustedFastManifestSha(env);
 if(!trustedFast)return null;
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat<40||lat>61||lon<(-7)||lon>24)return null;
 try{
  const fastBase=env?.MID_RUC_DATA_PLANE_MODE==='independent-v1'?dwdRucStaticBaseUrl(env):new URL(MID_RUC_FAST_PAGES_ROOT);
  if(env?.MID_RUC_DATA_PLANE_MODE==='independent-v1'&&fastBase?.toString()!=='https://meteomartini.github.io/MID-Data/')return null;
  const independent=env?.MID_RUC_DATA_PLANE_MODE==='independent-v1';
  const strict=independent?{redirect:'error',credentials:'omit'}:{};
  const manifestUrl=new URL('fast/paged-shadow.json',fastBase);
  const fastPagesPrefix=new URL('fast/pages/',fastBase).pathname;
  const response=await fetchWithDeadline(manifestUrl.toString(),{
   ...strict,headers:{Accept:'application/json'},cf:{cacheTtlByStatus:{'200':30,'201-599':-1},cacheEverything:true}
  },6500);
  if(independent&&(response.redirected||response.url!==manifestUrl.toString()))return null;
  const bytes=await midRucFastResponseBytes(response,3_000_000);
  if(await midNativeFastPagedReader.sha256hex(bytes)!==trustedFast.sha)return null;
  const meta=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  if(trustedFast.run!==null&&meta?.run!==trustedFast.run)return null;
  // Match original DWD run UTC, not response retrieval time or an untrusted cache timestamp.
  const init=typeof meta?.run==='string'&&/^20\d{2}-\d\d-\d\dT\d\d:00$/.test(meta.run)?
   Date.parse(meta.run+'Z'):NaN;
  if(!rucWindowFresh({initialisationEpoch:init},Date.now()))return null;
  const offset=dwdRucLookupOffset(meta,lat,lon);
  if(offset===null)return null;
  const read=async key=>{
   if(!/^fast\/pages\/20\d{6}T\d{4}\/(?:lookup|deterministic|rapid-5m|rapid-15m)\/\d{4}(?:\.gzip)?\.bin$/.test(key)){
    throw Error('Untrusted Fast Pages chunk URL');
   }
   const url=new URL(key,fastBase);
   if(url.origin!==manifestUrl.origin||!url.pathname.startsWith(fastPagesPrefix)){
    throw Error('Fast Pages origin/path mismatch');
   }
   const resource=await fetchWithDeadline(url.toString(),{
    ...strict,headers:{Accept:'application/octet-stream'},cf:{cacheTtl:600,cacheEverything:true}
   },5000);
   if(independent&&(resource.redirected||resource.url!==url.toString()))throw Error('Fast Pages response origin drift');
   return midRucFastResponseBytes(resource,512*168);
  };
  const native=await midNativeFastPagedReader.readPagedFastPointShadow(
   bytes,trustedFast.sha,read,offset/4
  );
  if(!native.available||native.epsAvailable!==false||native.hours.length!==7||
     native.rapid5Minutes.length!==73||native.rapid15Minutes.length!==25||
     !rucWindowFresh({initialisationEpoch:Date.parse(native.modelRunUtc)},Date.now())){
   return null;
  }
  const hourly={time:native.hours.map(hour=>hour.validTimeUtc)};
  const names=[
   'temperature_2m','dew_point_2m','relative_humidity_2m','pressure_msl',
   'wind_speed_10m','wind_direction_10m','wind_gusts_10m','precipitation',
   'cloud_cover','cloud_cover_low','cape','convective_inhibition'
  ];
  for(const name of names)hourly[name]=native.hours.map(hour=>hour.fields[name]??null);
  const rapid={
   precip5:{
    time:native.rapid5Minutes.map(row=>row.validTimeUtc.slice(0,16)),
    precipitation:native.rapid5Minutes.map(row=>row.precipitationMm)
   },
   convection15:{
    time:native.rapid15Minutes.map(row=>row.validTimeUtc.slice(0,16)),
    precipitation:native.rapid15Minutes.map(row=>row.precipitationMm),
    cape:native.rapid15Minutes.map(row=>row.capeJkg),
    convective_inhibition:native.rapid15Minutes.map(row=>row.cinJkg)
   }
  };
  // EPS20 was not ingested and must never be represented as zero probability.
  return {latitude:lat,longitude:lon,timezone:'GMT',utc_offset_seconds:0,
   hourly,rapid,mid_ruc:{run:meta.run,generatedAt:native.modelRunUtc,
    source:'DWD ICON-D2-RUC original native deterministic',
    storage:'SHA-pinned GitHub Pages Fast',epsAvailability:'unavailable',
    fastManifestSha256:trustedFast.sha}};
 }catch{
  // A corrupt, expired or unreachable immutable source is NoData, never dry.
  return null;
 }
}

// Share one opt-in Bonn readback per Worker isolate for two minutes.
let rucFastHealthProbeCache;
function rucFastHealthProbe(env){
 const now=Date.now();
 if(rucFastHealthProbeCache&&rucFastHealthProbeCache.env===env&&now-rucFastHealthProbeCache.at<120000)
  return rucFastHealthProbeCache.result;
 const result=(async()=>{
  const verification={};
  const trust=await dwdRucTrustedFastManifestSha(env,verification);
  const point=trust?await dwdRucNativeFastPagesPointPayload(50.73,7.10,env):null;
  return {configured:env?.MID_DWD_RUC_FAST_ENABLED!=='false',
   signedPagesEnabled:env?.MID_DWD_RUC_FAST_OIDC_ENABLED!=='false',trusted:Boolean(trust),
   run:trust?.run??point?.mid_ruc?.run??null,pointReady:Boolean(point),
   verificationStage:verification?.stage??null,upstreamHttpStatus:verification?.httpStatus??null};
 })();
 rucFastHealthProbeCache={env,at:now,result};
 return result;
}

async function fetchDwdRucPointAdapter(model,lat,lon,elevation,env){
 // Keep the last independently verified full 27h/EPS payload available as a
 // fallback; a newer, SHA-authenticated native 0–6h run may arrive first.
 let full=null;
 const r2Payload=await dwdRucR2PointPayload(lat,lon,env);
 if(r2Payload){
  const parsed=parseDwdRucPointPayload(r2Payload,model,'dwd_icon_d2_ruc_r2');
  if(parsed.successful)full={...parsed,adapter:'MID_DWD_RUC_DATA',provider:'DWD ICON-D2-RUC · R2-Punktadapter'};
 }
 if(!full){
  const staticPayload=await dwdRucStaticPointPayload(lat,lon,env);
  if(staticPayload){
   const parsed=parseDwdRucPointPayload(staticPayload,model,'dwd_icon_d2_ruc_pages');
   if(parsed.successful)full={...parsed,rapid:staticPayload.rapid||{},adapter:'MID_DWD_RUC_STATIC_BASE_URL',provider:'DWD ICON-D2-RUC · GitHub-Pages-Punktadapter'};
  }
 }
 // Cheap independent R2 trust proof may avoid fetching any Fast binary chunks
 // when the full source is already from the same or a newer UTC model run.
 // A manually configured SHA has no run until the pinned manifest is checked.
 const trust=await dwdRucTrustedFastManifestSha(env);
 const fullEpoch=Date.parse(full?.initialisationTime||'');
 const provenFastEpoch=Date.parse(trust?.run?trust.run+'Z':'');
 if(trust&&(!full||!Number.isFinite(fullEpoch)||!Number.isFinite(provenFastEpoch)||provenFastEpoch>fullEpoch)){
  const fastPayload=await dwdRucNativeFastPagesPointPayload(lat,lon,env);
  if(fastPayload){
   const parsed=parseDwdRucPointPayload(fastPayload,model,'dwd_icon_d2_ruc_fast_pages');
   const nativeEpoch=Date.parse(parsed.initialisationTime||'');
   if(parsed.successful&&(!full||(Number.isFinite(nativeEpoch)&&nativeEpoch>fullEpoch))){
    return {...parsed,rapid:fastPayload.rapid,adapter:'MID_DWD_RUC_FAST_PAGES',provider:'DWD ICON-D2-RUC · geprüfte native 0–6h-Fast-Lane'};
   }
  }
 }
 if(full)return full;
 const endpoint=adapterEndpoint(env,'MID_DWD_RUC_POINT_ENDPOINT');if(!endpoint)return null;
 endpoint.searchParams.set('lat',String(lat));endpoint.searchParams.set('lon',String(lon));endpoint.searchParams.set('forecast_hours',String(Math.min(27,Number(model.maxHours)||27)));if(Number.isFinite(elevation))endpoint.searchParams.set('elevation',String(clamp(elevation,-500,9000)));
 const headers={Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},token=String(env?.MID_DWD_RUC_POINT_TOKEN||'').trim();if(token)headers.Authorization=`Bearer ${token}`;
 const response=await fetchWithDeadline(endpoint.toString(),{headers,cf:{cacheTtl:300,cacheEverything:true}},14500),body=await response.text();let payload={};try{payload=JSON.parse(body)}catch{}
 if(!response.ok)throw new Error(`DWD ICON-D2-RUC Point-Adapter HTTP ${response.status}`);if(payload?.error)throw new Error(String(payload.reason||payload.error));const parsed=parseDwdRucPointPayload(payload,model);return{...parsed,adapter:'MID_DWD_RUC_POINT_ENDPOINT',provider:'DWD ICON-D2-RUC · Punktadapter',reason:parsed.successful?undefined:parsed.reason||'Point-Adapter ohne verwertbare Reihen'};
}

function rucEpsProbabilityRows(payload){const data=payload?.data&&typeof payload.data==='object'?payload.data:payload,hourly=data?.hourly??{},times=Array.isArray(hourly.time)?hourly.time:[],offsetSeconds=number(data?.utc_offset_seconds)||0,native=Array.isArray(hourly.precipitation_probability)?hourly.precipitation_probability:null,significant=Array.isArray(hourly.precipitation_probability_significant)?hourly.precipitation_probability_significant:null,q75=Array.isArray(hourly.precipitation_q75)?hourly.precipitation_q75:null,mean=Array.isArray(hourly.precipitation_mean)?hourly.precipitation_mean:null,memberKeys=Object.keys(hourly).filter(key=>/^precipitation(?:_sum)?_member\d+$/i.test(key)&&Array.isArray(hourly[key])),declaredMembers=Math.max(0,number(data?.mid_ruc?.member_count)||0);return times.map((time,index)=>{const epoch=rucHourlyEpoch(time,offsetSeconds);if(!Number.isFinite(epoch))return null;let probability=number(native?.[index]),significantProbability=number(significant?.[index]),q75Mm=number(q75?.[index]),meanMm=number(mean?.[index]),memberCount=Number.isFinite(probability)?declaredMembers:0;if(memberKeys.length&&(!Number.isFinite(probability)||!Number.isFinite(significantProbability)||!Number.isFinite(q75Mm))){const values=memberKeys.map(key=>number(hourly[key][index])).filter(Number.isFinite).sort((a,b)=>a-b);memberCount=values.length;if(values.length){if(!Number.isFinite(probability))probability=100*values.filter(value=>value>.2).length/values.length;if(!Number.isFinite(significantProbability))significantProbability=100*values.filter(value=>value>5).length/values.length;if(!Number.isFinite(q75Mm)){const pos=.75*(values.length-1),lo=Math.floor(pos),hi=Math.ceil(pos),mix=pos-lo;q75Mm=values[lo]*(1-mix)+values[hi]*mix}if(!Number.isFinite(meanMm))meanMm=values.reduce((sum,value)=>sum+value,0)/values.length}}return Number.isFinite(probability)?{time:String(time),epoch,probability:clamp(probability,0,100),significantProbability:Number.isFinite(significantProbability)?clamp(significantProbability,0,100):undefined,q75Mm:Number.isFinite(q75Mm)?Math.max(0,q75Mm):undefined,meanMm:Number.isFinite(meanMm)?Math.max(0,meanMm):undefined,memberCount}:null}).filter(Boolean)}
async function fetchDwdRucEpsProbabilityAdapter(lat,lon,elevation,env){
 const result=(payload,adapter,aggregation)=>{const data=payload?.data&&typeof payload.data==='object'?payload.data:payload,hours=rucEpsProbabilityRows(payload),run=String(data?.mid_ruc?.run||''),axis=rucSourceWindow({hours:(data?.hourly?.time||[]).map(time=>({epoch:rucHourlyEpoch(time,number(data?.utc_offset_seconds)||0)})),run}),window=axis&&rucSourceWindow({hours,run}),successful=hours.length>=4&&Boolean(window);return{successful,configured:true,hours,maxHours:window?.maxHours,memberCount:Number(payload?.mid_ruc?.member_count||Math.max(0,...hours.map(row=>row.memberCount||0)))||0,adapter,aggregation,run,initialisationTime:window?.initialisationTime,availabilityTime:safeDate(data?.mid_ruc?.generatedAt),reason:successful?undefined:'RUC-EPS-Punktadapter ohne gültige Laufzeitachse und verwertbare Wahrscheinlichkeitsreihen'}};
 const summary=await dwdRucEpsSummaryR2Payload(lat,lon,env);if(summary){const parsed=result(summary,'MID_DWD_RUC_DATA','preprocessed');if(parsed.successful)return parsed}
 const staticSummary=await dwdRucEpsSummaryStaticPayload(lat,lon,env);if(staticSummary){const parsed=result(staticSummary,'MID_DWD_RUC_STATIC_BASE_URL','preprocessed-pages');if(parsed.successful)return parsed}
 const r2=await dwdRucEpsR2Payload(lat,lon,env);if(r2){const parsed=result(r2,'MID_DWD_RUC_DATA','native-member-fallback');if(parsed.successful)return parsed}
 const endpoint=adapterEndpoint(env,'MID_DWD_RUC_EPS_POINT_ENDPOINT');if(!endpoint)return{successful:false,configured:dwdRucStorageConfigured(env),hours:[],reason:'RUC-EPS-Punktadapter nicht konfiguriert'};
 endpoint.searchParams.set('lat',String(lat));endpoint.searchParams.set('lon',String(lon));endpoint.searchParams.set('forecast_hours','27');endpoint.searchParams.set('variables','precipitation,precipitation_probability');if(Number.isFinite(elevation))endpoint.searchParams.set('elevation',String(clamp(elevation,-500,9000)));
 const headers={Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},token=String(env?.MID_DWD_RUC_EPS_POINT_TOKEN||'').trim();if(token)headers.Authorization=`Bearer ${token}`;
 try{const response=await fetchWithDeadline(endpoint.toString(),{headers,cf:{cacheTtl:300,cacheEverything:true}},14500),body=await response.text();let payload={};try{payload=JSON.parse(body)}catch{}if(!response.ok||payload?.error)throw new Error(String(payload?.reason||payload?.error||`DWD ICON-D2-RUC-EPS Point-Adapter HTTP ${response.status}`));return result(payload,'MID_DWD_RUC_EPS_POINT_ENDPOINT','point-adapter')}catch(error){return{successful:false,configured:true,hours:[],reason:'Wetterquelle vorübergehend nicht verfügbar.'}}
}
function rucLeadTransition(leadHours,startHours,endHours,startWeight,endWeight){const span=Math.max(.001,endHours-startHours),t=clamp((leadHours-startHours)/span,0,1),smooth=t*t*(3-2*t);return startWeight+(endWeight-startWeight)*smooth}
function rucRapidBaseWeight(leadHours){const lead=Math.max(0,number(leadHours)??0);if(lead<=2)return .7;if(lead<5)return rucLeadTransition(lead,2,5,.7,.58);if(lead<9)return rucLeadTransition(lead,5,9,.58,.43);if(lead<12)return rucLeadTransition(lead,9,12,.43,.3);if(lead<=27)return rucLeadTransition(lead,12,27,.3,0);return 0}
function rucRapidWeight(leadHours,hour){let weight=rucRapidBaseWeight(leadHours);if(!weight)return 0;const convective=(number(hour?.cape)||0)>=400;if(convective)weight=Math.min(.82,weight+.1*(leadHours<=12?1:rucLeadTransition(leadHours,12,27,1,0)));return weight}
function rucPrecipitationAgreement(reference,target){const a=Math.max(0,number(reference)??0),b=Math.max(0,number(target)??0),largest=Math.max(a,b);if(largest<.03)return 1;return clamp(1-Math.abs(a-b)/Math.max(.3,largest*.9),0,1)}
function rucPrecipitationConsensus(leadHours,anchor,rapid,mosmix,rucEps,mosmixQuality=0){
 const anchorAmount=Math.max(0,number(anchor?.precipitation)??0),rapidAmount=Math.max(0,number(rapid?.precipitation)??anchorAmount),baseWeight=rucRapidBaseWeight(leadHours),convective=(number(rapid?.cape)||0)>=400,mosmixAmount=number(mosmix?.precipitation),epsProbability=number(rucEps?.probability),epsSignificantProbability=number(rucEps?.significantProbability),epsQ75Mm=number(rucEps?.q75Mm),safeMosmixQuality=clamp(number(mosmixQuality)??0,0,1),anchorSupport=rucPrecipitationAgreement(anchorAmount,rapidAmount),mosmixSupport=Number.isFinite(mosmixAmount)?rucPrecipitationAgreement(mosmixAmount,rapidAmount):NaN,epsOccurrenceSupport=Number.isFinite(epsProbability)?clamp((epsProbability-20)/70,0,1):.5,localReference=Number.isFinite(mosmixAmount)?Math.max(0,anchorAmount*(1-.5*safeMosmixQuality)+Math.max(0,mosmixAmount)*.5*safeMosmixQuality):anchorAmount;
 let support=1,rapidWeight=baseWeight,overshootRatio=0,epsUpperTailPenalty=1;
 // RUC-EPS bleibt eine Wahrscheinlichkeits-/Streuungsquelle und ersetzt keine
 // deterministische Stundenmenge. Q75 wird nur als obere Plausibilitätsstütze
 // genutzt: liegt der deterministische RUC deutlich oberhalb von Q75 und den
 // lokalen Mengenankern, sinkt sein Gewicht kontinuierlich statt hart gecappt zu werden.
 if(rapidAmount>anchorAmount+.12){const amountSupport=Number.isFinite(mosmixSupport)?anchorSupport*.35+mosmixSupport*.65:anchorSupport,overshoot=Math.max(0,rapidAmount-localReference-.12),overshootScale=Math.max(.25,localReference+.2),overshootPenalty=1/(1+(overshoot/overshootScale)*.75);overshootRatio=overshoot/overshootScale;if(Number.isFinite(epsQ75Mm)&&rapidAmount>Math.max(localReference+.18,epsQ75Mm*1.35+.08)){const epsOvershoot=rapidAmount-Math.max(localReference,epsQ75Mm),epsScale=Math.max(.3,epsQ75Mm+.25);epsUpperTailPenalty=1/(1+(epsOvershoot/epsScale)*.45)}support=clamp(amountSupport*(.84+.12*epsOccurrenceSupport+.04*clamp((number(epsSignificantProbability)??0)/60,0,1))*overshootPenalty*epsUpperTailPenalty,0,1);const floor=convective?.14+.08*epsOccurrenceSupport:.09+.04*epsOccurrenceSupport,guard=clamp(floor+(1-floor)*support,floor,1);rapidWeight=baseWeight*guard}
 let amount=Math.max(0,blendRapidValue(anchorAmount,rapidAmount,rapidWeight,4)),mosmixWeight=0;
 if(Number.isFinite(mosmixAmount)&&safeMosmixQuality>=.42){const leadStrength=leadHours<=6?.28:leadHours<=14?.20:.12,convectiveFactor=convective?.85:1;mosmixWeight=leadStrength*safeMosmixQuality*convectiveFactor;amount=Math.max(0,blendRapidValue(amount,Math.max(0,mosmixAmount),mosmixWeight,2))}
 return{amount,rapidWeight,baseWeight,support,overshootRatio,epsUpperTailPenalty,localReference,mosmixAmount:Number.isFinite(mosmixAmount)?Math.max(0,mosmixAmount):undefined,mosmixWeight,epsProbability:Number.isFinite(epsProbability)?clamp(epsProbability,0,100):undefined,epsSignificantProbability:Number.isFinite(epsSignificantProbability)?clamp(epsSignificantProbability,0,100):undefined,epsQ75Mm:Number.isFinite(epsQ75Mm)?Math.max(0,epsQ75Mm):undefined,anchorAmount,rapidAmount};
}
function rapidForecastWeatherCode(anchorCode,rucCode){const rapid=number(rucCode),anchor=Math.round(number(anchorCode)??0);return Number.isFinite(rapid)?Math.round(rapid):anchor}
function blendRapidValue(base,rapid,weight,maxDelta=Infinity){const a=number(base),b=number(rapid);if(!Number.isFinite(b))return a;if(!Number.isFinite(a))return b;const target=a+(b-a)*weight;return Number.isFinite(maxDelta)?clamp(target,a-maxDelta,a+maxDelta):target}
function rucRapidMinute15Rows(successful){
 const nativeAmount=value=>{const parsed=number(value);return Number.isFinite(parsed)&&parsed>=0?parsed:undefined};
 const ruc=successful.find(result=>result.id==='icon_d2_ruc'&&result.successful),rapid=ruc?.rapid||{},quarter=rapid.convection15||{},times=Array.isArray(quarter.time)?quarter.time:[],five=rapid.precip5||{},fiveTimes=Array.isArray(five.time)?five.time:[],reflectivity=rapid.reflectivity15||{},severe=rapid.severe15||{},solar=rapid.solar15||{},phase=rapid.phase15||{},state=rapid.state15||{},stateTimes=Array.isArray(state.time)?state.time:[],stateIndexByTime=new Map(stateTimes.map((value,index)=>[String(value),index])),specialist=rapid.specialistHourly||{},specialistTimes=Array.isArray(specialist.time)?specialist.time:[],specialistEpochs=specialistTimes.map(value=>Date.parse(`${value}Z`)),fiveRows=fiveTimes.map((time,index)=>({epoch:Date.parse(`${time}Z`),precipitation:nativeAmount(five.precipitation?.[index])})).filter(row=>Number.isFinite(row.epoch)),runEpoch=Date.parse(String(ruc?.initialisationTime||''));
 const nearestSpecialistIndex=epoch=>{let best=-1,distance=Infinity;for(let index=0;index<specialistEpochs.length;index++){const current=specialistEpochs[index],delta=Math.abs(current-epoch);if(Number.isFinite(current)&&delta<distance){best=index;distance=delta}}return best>=0&&distance<=35*60000?best:-1};
 return times.map((time,index)=>{
  const epoch=Date.parse(`${time}Z`);if(!Number.isFinite(epoch))return null;
  const intervalStart=epoch-15*60000,within=fiveRows.filter(row=>row.epoch>intervalStart&&row.epoch<=epoch&&Number.isFinite(row.precipitation)),completeFive=[epoch-600000,epoch-300000,epoch].every(target=>within.some(row=>row.epoch===target)),completedInterval=Number.isFinite(runEpoch)&&epoch>runEpoch,precipitation=completedInterval?nativeAmount(quarter.precipitation?.[index]):undefined,cape=nativeAmount(quarter.cape?.[index]),cinRaw=number(quarter.convective_inhibition?.[index]),convectiveInhibition=Number.isFinite(cinRaw)?Math.max(0,cinRaw):undefined,peakRateMmh=completedInterval&&completeFive?Math.max(...within.map(row=>row.precipitation*12)):undefined,dbzCmax=number(reflectivity.dbz_cmax?.[index]),rain=completedInterval?nativeAmount(phase.rain?.[index]):undefined,snowfallWaterEquivalent=completedInterval?nativeAmount(phase.snowfall_water_equivalent?.[index]):undefined,graupelWaterEquivalent=completedInterval?nativeAmount(phase.graupel_water_equivalent?.[index]):undefined,value=name=>number(severe?.[name]?.[index]),solarValue=name=>number(solar?.[name]?.[index]),stateIndex=stateIndexByTime.get(String(time)),stateValue=name=>{if(stateIndex===undefined)return undefined;const value=number(state?.[name]?.[stateIndex]);return Number.isFinite(value)?value:undefined},specialistIndex=nearestSpecialistIndex(epoch),specialistEpoch=specialistIndex>=0?specialistEpochs[specialistIndex]:undefined,specialistValue=name=>{if(specialistIndex<0)return undefined;const value=number(specialist?.[name]?.[specialistIndex]);return Number.isFinite(value)?value:undefined},visibility=stateValue('visibility'),ceiling=stateValue('ceiling');
  return{time:String(time),epoch,precipitation,cape,convectiveInhibition,peakRateMmh:Number.isFinite(peakRateMmh)?Number(peakRateMmh.toFixed(2)):undefined,dbzCmax:Number.isFinite(dbzCmax)?Number(dbzCmax.toFixed(1)):undefined,rain:Number.isFinite(rain)?Math.max(0,rain):undefined,snowfallWaterEquivalent:Number.isFinite(snowfallWaterEquivalent)?Math.max(0,snowfallWaterEquivalent):undefined,graupelWaterEquivalent:Number.isFinite(graupelWaterEquivalent)?Math.max(0,graupelWaterEquivalent):undefined,capeMu:specialistValue('cape_mu'),capeMuEpoch:Number.isFinite(specialistEpoch)?specialistEpoch:undefined,cinMu:specialistValue('cin_mu'),cinMuEpoch:Number.isFinite(specialistEpoch)?specialistEpoch:undefined,lpi:value('lpi'),lpiMax:value('lpi_max'),uhMax:value('uh_max'),uhMaxLow:value('uh_max_low'),uhMaxMed:value('uh_max_med'),echoTopM:value('echo_top_m'),hailGsp:value('hail_gsp'),lapseRate:value('lapse_rate'),srh:value('srh'),windShearU:value('wind_shear_u'),windShearV:value('wind_shear_v'),updraftMax:value('w_ctmax'),vorticityMax:value('vorw_ctmax'),shortwaveNet:solarValue('asob_s'),shortwaveDirect:solarValue('aswdir_s'),shortwaveDiffuse:solarValue('aswdifd_s'),visibility,ceilingM:ceiling,source:'DWD ICON-D2-RUC',nativePrecipitationSeconds:completedInterval?(completeFive?300:Number.isFinite(precipitation)?900:undefined):undefined,nativeVisibilitySeconds:Number.isFinite(visibility)?900:undefined,nativeCeilingSeconds:Number.isFinite(ceiling)?900:undefined};
 }).filter(Boolean)
}
function applyRucSpecialistHourly(weatherHours,successful){const ruc=successful.find(result=>result.id==='icon_d2_ruc'&&result.successful),specialist=ruc?.rapid?.specialistHourly||{},times=Array.isArray(specialist.time)?specialist.time:[];if(!times.length)return weatherHours;return weatherHours.map(hour=>{let best=-1,distanceMs=Infinity;for(let index=0;index<times.length;index++){const epoch=Date.parse(`${times[index]}Z`),delta=Math.abs(epoch-hour.epoch);if(delta<distanceMs){best=index;distanceMs=delta}}if(best<0||distanceMs>35*60000)return hour;const pick=name=>number(specialist?.[name]?.[best]),midCloud=pick('cloud_cover_mid'),highCloud=pick('cloud_cover_high'),visibility=pick('visibility'),ceiling=pick('ceiling'),freezingLevel=pick('freezing_level_height'),snowline=pick('snowline_height'),surfaceTemperature=pick('surface_temperature'),snowDepth=pick('snow_depth');return{...hour,midCloud:Number.isFinite(midCloud)?clamp(midCloud,0,100):hour.midCloud,highCloud:Number.isFinite(highCloud)?clamp(highCloud,0,100):hour.highCloud,visibility:Number.isFinite(visibility)?Math.max(0,visibility):hour.visibility,rucCeilingM:Number.isFinite(ceiling)?Math.max(0,ceiling):undefined,rucFreezingLevelM:Number.isFinite(freezingLevel)?Math.max(0,freezingLevel):undefined,rucSnowlineM:Number.isFinite(snowline)?Math.max(0,snowline):undefined,rucSurfaceTemperatureC:Number.isFinite(surfaceTemperature)?surfaceTemperature:undefined,rucSnowDepthM:Number.isFinite(snowDepth)?Math.max(0,snowDepth):undefined}})}
function applyRucRapidUpdateWeatherHours(weatherHours,successful,mosmix,rucEps){const ruc=successful.find(result=>result.id==='icon_d2_ruc'&&result.successful&&result.hours?.length);if(!ruc)return weatherHours;const now=Date.now(),window=rucSourceWindow(ruc);if(!rucWindowFresh(window,now))return weatherHours;const mosmixQuality=clamp(number(mosmix?.quality)??0,0,1),epsWindow=rucEps?.successful?rucSourceWindow(rucEps):null,epsReady=rucWindowFresh(epsWindow,now);return weatherHours.map(hour=>{const leadHours=(hour.epoch-window.initialisationEpoch)/3600000;if(hour.epoch<now-.5*3600000||leadHours<0||leadHours>27||hour.epoch>window.maxEpoch)return hour;const rapid=forecastHourAt(ruc,hour.epoch),weight=rapid?rucRapidWeight(leadHours,rapid):0;if(!rapid||weight<=0)return hour;const mosmixHour=mosmix?.successful?forecastHourAt(mosmix,hour.epoch):undefined,rucEpsHour=epsReady&&hour.epoch>=epsWindow.initialisationEpoch&&hour.epoch<=epsWindow.maxEpoch?forecastHourAt(rucEps,hour.epoch):undefined,precipConsensus=rucPrecipitationConsensus(leadHours,hour,rapid,mosmixHour,rucEpsHour,mosmixQuality),precipitation=precipConsensus.amount,probability=clamp(number(hour.probability)??0,0,100),cloud=clamp(blendRapidValue(hour.cloud,rapid.cloud,weight,45),0,100),lowCloud=clamp(blendRapidValue(hour.lowCloud,rapid.lowCloud,weight,45),0,100),humidity=clamp(blendRapidValue(hour.humidity,rapid.humidity,weight,25),0,100),cape=Math.max(0,blendRapidValue(hour.cape,rapid.cape,weight,1200)),convectiveInhibition=Math.max(0,blendRapidValue(hour.convectiveInhibition,rapid.convectiveInhibition,weight,180)),temperature=blendRapidValue(hour.temperature,rapid.temperature,weight*.7,3),dewPoint=blendRapidValue(hour.dewPoint,rapid.dewPoint,weight*.65,4),pressure=blendRapidValue(hour.pressure,rapid.pressure,weight*.45,6),wind=Math.max(0,blendRapidValue(hour.wind,rapid.wind,weight*.65,8)),gust=Math.max(0,blendRapidValue(hour.gust,rapid.gust,weight*.65,12)),direction=Number.isFinite(number(rapid.direction))?rapid.direction:hour.direction,baseRain=Math.max(0,number(hour.rain)??0),baseShowers=Math.max(0,number(hour.showers)??0),baseSnowfall=Math.max(0,number(hour.snowfall)??0),componentTotal=componentWaterEquivalent(baseRain,baseShowers,baseSnowfall),componentScale=componentTotal>.001?precipitation/componentTotal:0,rain=componentTotal>.001?baseRain*componentScale:precipitation>.001&&![80,81,82,83,84,85,86,95,96,97,99].includes(Math.round(number(hour.code)??0))&&temperature>1?precipitation:0,showers=componentTotal>.001?baseShowers*componentScale:precipitation>.001&&[80,81,82,83,84,95,96,97,99].includes(Math.round(number(hour.code)??0))?precipitation:0,snowfall=componentTotal>.001?baseSnowfall*componentScale:precipitation>.001&&(temperature<=1||[71,73,75,77,85,86].includes(Math.round(number(hour.code)??0)))?precipitation*SNOWFALL_CM_PER_MM:0,signal=reconcileForecastPrecipitation(precipitation,probability,hour.code,cloud,{rain,showers,snowfall,lowCloud,humidity,cape,liftedIndex:hour.liftedIndex,convectiveInhibition,sunshineDuration:hour.sunshineDuration,isDay:hour.isDay,leadHours}),code=rapidForecastWeatherCode(signal.code,rapid.code);return{...hour,temperature,dewPoint,pressure,wind,gust,direction,precipitation:signal.precipitation,rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall,probability:signal.probability,code,cloud,lowCloud,humidity,cape,convectiveInhibition,sourceId:'icon_d2_ruc',sourceLabel:'MID-Kurzfristfusion · DWD ICON-D2-RUC + Niederschlagskonsens',sourceFamily:'dwd-icon-ruc',sourceRole:'rapid-update',rucApplied:true,rucWeight:Number(weight.toFixed(3)),rucPrecipitationWeight:Number(precipConsensus.rapidWeight.toFixed(3)),rucPrecipitationSupport:Number(precipConsensus.support.toFixed(3)),rucPrecipitationOvershootRatio:Number(precipConsensus.overshootRatio.toFixed(3)),rucEpsUpperTailPenalty:Number(precipConsensus.epsUpperTailPenalty.toFixed(3)),localPrecipitationReferenceMm:Number(precipConsensus.localReference.toFixed(3)),basePrecipitationMm:Number(precipConsensus.anchorAmount.toFixed(3)),rucRawPrecipitationMm:Number(precipConsensus.rapidAmount.toFixed(3)),mosmixPrecipitationMm:Number.isFinite(precipConsensus.mosmixAmount)?Number(precipConsensus.mosmixAmount.toFixed(3)):undefined,mosmixPrecipitationWeight:Number(precipConsensus.mosmixWeight.toFixed(3)),rucEpsProbability:Number.isFinite(precipConsensus.epsProbability)?Number(precipConsensus.epsProbability.toFixed(1)):undefined,rucEpsSignificantProbability:Number.isFinite(precipConsensus.epsSignificantProbability)?Number(precipConsensus.epsSignificantProbability.toFixed(1)):undefined,rucEpsQ75Mm:Number.isFinite(precipConsensus.epsQ75Mm)?Number(precipConsensus.epsQ75Mm.toFixed(2)):undefined}})}
function applyRucEpsProbabilityHours(weatherHours,rucEps){if(!rucEps?.successful||!rucEps.hours?.length)return weatherHours;const now=Date.now(),window=rucSourceWindow(rucEps);if(!rucWindowFresh(window,now))return weatherHours;return weatherHours.map(hour=>{const lead=(hour.epoch-window.initialisationEpoch)/3600000;if(hour.epoch<now-.5*3600000||lead<0||lead>27||hour.epoch>window.maxEpoch)return hour;let best,distanceMs=Infinity;for(const row of rucEps.hours){const delta=Math.abs(row.epoch-hour.epoch);if(delta<distanceMs){best=row;distanceMs=delta}}if(!best||distanceMs>35*60000)return hour;const weight=lead<=3?.68:lead<=6?.58:lead<=10?.46:lead<=14?.34:rucLeadTransition(lead,14,27,.34,0);if(weight<=0)return hour;const probability=clamp(blendRapidValue(hour.probability,best.probability,weight,35),0,100),signal=reconcileForecastPrecipitation(hour.precipitation,probability,hour.code,hour.cloud,{rain:hour.rain,showers:hour.showers,snowfall:hour.snowfall,lowCloud:hour.lowCloud,humidity:hour.humidity,cape:hour.cape,liftedIndex:hour.liftedIndex,convectiveInhibition:hour.convectiveInhibition,sunshineDuration:hour.sunshineDuration,isDay:hour.isDay,leadHours:lead});return{...hour,precipitation:signal.precipitation,rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall,probability:signal.probability,code:signal.code,sourceLabel:hour.rucApplied?'MID-Kurzfristfusion · DWD ICON-D2-RUC/RUC-EPS + Niederschlagskonsens':hour.sourceLabel,rucEpsApplied:true,rucEpsWeight:Number(weight.toFixed(3)),rucEpsMemberCount:best.memberCount||rucEps.memberCount||0,rucEpsSignificantProbability:Number.isFinite(number(best.significantProbability))?Number(number(best.significantProbability).toFixed(1)):undefined,rucEpsQ75Mm:Number.isFinite(number(best.q75Mm))?Number(number(best.q75Mm).toFixed(2)):undefined}})}

async function fetchForecastFusionModel(model,lat,lon,elevation,env,refresh=false){
 if(model.retired||model.id==='geosphere_arome'||model.apiIds?.includes('geosphere_arome_austria'))return{...model,successful:false,reason:'GeoSphere AROME seit 04.11.2026 eingestellt.',days:[],hours:[]};
 let lastError='nicht verfügbar';
 if(model.id==='icon_d2_ruc'){try{const adapted=await fetchDwdRucPointAdapter(model,lat,lon,elevation,env);if(adapted?.successful)return adapted;if(adapted?.reason)lastError=adapted.reason}catch(error){lastError='Wetterquelle vorübergehend nicht verfügbar.'}return{...model,successful:false,reason:lastError,days:[],hours:[]}}
 for(const apiId of model.apiIds){
  if(model.optionalCapability&&forecastCapabilityBlocked(apiId)){lastError=`${apiId}: Capability derzeit nicht verfügbar`;continue}
  const rapidHours=model.rapidUpdate&&Number.isFinite(Number(model.maxHours))?Math.max(1,Math.min(14,Math.floor(Number(model.maxHours)))):null,query=new URLSearchParams({latitude:String(lat),longitude:String(lon),timezone:rapidHours?'GMT':'auto',models:apiId,hourly:FORECAST_FUSION_HOURLY,wind_speed_unit:'kn',temperature_unit:'celsius',precipitation_unit:'mm',cell_selection:'land'});if(rapidHours)query.set('forecast_hours',String(rapidHours));else{query.set('forecast_days',String(Math.min(14,model.maxDays||14)));query.set('daily',FORECAST_FUSION_DAILY)}if(Number.isFinite(elevation))query.set('elevation',String(clamp(elevation,-500,9000)));
  try{
   const response=await fetchWithDeadline(`${OPEN_METEO_FORECAST}?${query}`,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`,...(refresh?{'Cache-Control':'no-cache'}:{})},cf:refresh?{cacheEverything:false}:{cacheTtl:1200,cacheEverything:true}},15500),body=await response.text();let payload={};try{payload=JSON.parse(body)}catch{}
   if(!response.ok||payload?.error){lastError=String(payload?.reason||payload?.error||`HTTP ${response.status}`);if(model.optionalCapability)rememberUnsupportedForecastModel(apiId,lastError);continue}
   const daily=payload?.daily??{},dates=Array.isArray(daily.time)?daily.time:[];if(!dates.length){lastError='keine Tagesdaten';continue}
   const offsetSeconds=number(payload?.utc_offset_seconds)||0,hourly=payload?.hourly??{},hourTimes=Array.isArray(hourly.time)?hourly.time:[],hours=hourTimes.map((time,index)=>{
    const epoch=rucHourlyEpoch(time,offsetSeconds),rawPrecipitation=fusionHourlyAmount(at(hourly.precipitation,index)),probability=fusionHourlyProbability(at(hourly.precipitation_probability,index));if(!Number.isFinite(epoch)||!Number.isFinite(probability))return null;
    const cloud=number(at(hourly.cloud_cover,index)),lowCloud=number(at(hourly.cloud_cover_low,index)),humidity=number(at(hourly.relative_humidity_2m,index)),rain=fusionHourlyAmount(at(hourly.rain,index)),showers=fusionHourlyAmount(at(hourly.showers,index)),snowfall=fusionHourlyAmount(at(hourly.snowfall,index)),cape=Math.max(0,number(at(hourly.cape,index))??0),liftedIndex=number(at(hourly.lifted_index,index)),convectiveInhibition=number(at(hourly.convective_inhibition,index)),sunshineDuration=fusionNullableSunshine(at(hourly.sunshine_duration,index),3600),isDay=number(at(hourly.is_day,index))===1,signal=reconcileForecastPrecipitation(rawPrecipitation,probability,at(hourly.weather_code,index),cloud,{rain,showers,snowfall,lowCloud,humidity,cape,liftedIndex,convectiveInhibition,sunshineDuration,isDay,leadHours:(epoch-Date.now())/3600000});
    return{time:String(time),epoch,precipitation:Number.isFinite(rawPrecipitation)?signal.precipitation:NaN,rain:Number.isFinite(rain)?signal.rain:NaN,showers:Number.isFinite(showers)?signal.showers:NaN,snowfall:Number.isFinite(snowfall)?signal.snowfall:NaN,probability:signal.probability,code:signal.code,cloud:Number.isFinite(cloud)?clamp(cloud,0,100):NaN,lowCloud,humidity,cape,liftedIndex,convectiveInhibition,sunshineDuration,isDay};
   }).filter(Boolean);
   const days=dates.map((date,index)=>{
    const precipitationHours=fusionNonNegative(at(daily.precipitation_hours,index)),leadHours=(index+.5)*24,signal=fusionDailyPrecipitation(at(daily.precipitation_sum,index),at(daily.precipitation_probability_max,index),at(daily.weather_code,index),at(daily.rain_sum,index),at(daily.showers_sum,index),at(daily.snowfall_sum,index),leadHours),direction=number(at(daily.wind_direction_10m_dominant,index));
    return{date:String(date),code:signal.code,max:nativeWidgetTemperatureValue(at(daily.temperature_2m_max,index))??NaN,min:nativeWidgetTemperatureValue(at(daily.temperature_2m_min,index))??NaN,precipitation:signal.precipitation,rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall,precipitationHours,probability:signal.probability,wind:fusionNonNegative(at(daily.wind_speed_10m_max,index)),gust:fusionNonNegative(at(daily.wind_gusts_10m_max,index)),direction:Number.isFinite(direction)?((direction%360)+360)%360:NaN,sunshineDuration:fusionNullableSunshine(at(daily.sunshine_duration,index))};
   }).filter(day=>day.date&&[day.max,day.min].some(Number.isFinite));
   return{...model,apiId,successful:days.length>=1,weatherBundleReady:hours.length>=12,reason:days.length?undefined:'keine verwertbaren Tagesdaten',timezone:String(payload?.timezone||'UTC'),days,hours};
  }catch(error){lastError='Wetterquelle vorübergehend nicht verfügbar.'}
 }
 return{...model,successful:false,reason:lastError,days:[],hours:[]};
}
function normalizedModelSuffix(value){return String(value||'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'')}
function forecastModelSeriesEntry(section,variable,model,allowPlain=false){
 if(!section||typeof section!=='object')return undefined;
 const aliases=[model.apiId,model.id,...(model.apiIds||[])].filter(Boolean),keys=[];if(allowPlain||model.anchor)keys.push(variable);for(const alias of aliases)keys.push(`${variable}_${alias}`);
 for(const key of keys)if(Array.isArray(section[key]))return{key,values:section[key]};
 const normalizedAliases=new Set(aliases.map(normalizedModelSuffix)),prefix=`${variable}_`;
 for(const[key,value]of Object.entries(section)){if(!Array.isArray(value)||!key.startsWith(prefix))continue;const suffix=normalizedModelSuffix(key.slice(prefix.length));if(normalizedAliases.has(suffix)||[...normalizedAliases].some(alias=>suffix.endsWith(alias)||alias.endsWith(suffix)))return{key,values:value}}
 return undefined;
}
function forecastModelSeries(section,variable,model,allowPlain=false){return forecastModelSeriesEntry(section,variable,model,allowPlain)?.values}
// Response ownership only: these are existing deterministic ICON aliases, not
// permission to request or label a new native grid, run, EPS or RUC source.
const DWD_ICON_FUSION_RESPONSE_ALIASES=Object.freeze({
 icon_d2:['icon_d2','dwd_icon_d2'],
 icon_eu:['icon_eu','dwd_icon_eu'],
 icon_global:['icon_global','dwd_icon','dwd_icon_global']
});
const DWD_ICON_FUSION_UNQUALIFIED_NATIVE=Object.freeze({
 icon_d2:'dwd_icon_d2_native',icon_eu:'dwd_icon_eu_native',icon_global:'dwd_icon_global_native'
});
function forecastFusionOwnedSeriesEntry(section,variable,owner){
 if(!owner?.suffix||!section||typeof section!=='object')return undefined;
 const key=variable+'_'+owner.suffix;
 return Object.hasOwn(section,key)&&Array.isArray(section[key])?{key,values:section[key]}:undefined;
}
function dwdIconFusionResponseOwner(hourly,daily,model,apiId){
 if(!Object.hasOwn(DWD_ICON_FUSION_RESPONSE_ALIASES,model.id))return undefined;
 const aliases=DWD_ICON_FUSION_RESPONSE_ALIASES[model.id];
 if(!aliases.includes(apiId))return{reason:'ICON: nicht qualifizierte Modellkennung'};
 const sections=[[hourly,FORECAST_FUSION_HOURLY.split(',')],[daily,FORECAST_FUSION_DAILY.split(',')]];
 const seen=new Set(),native=DWD_ICON_FUSION_UNQUALIFIED_NATIVE[model.id];
 for(const [section,fields] of sections)for(const variable of fields){
  for(const suffix of aliases)if(forecastFusionOwnedSeriesEntry(section,variable,{suffix}))seen.add(suffix);
  if(forecastFusionOwnedSeriesEntry(section,variable,{suffix:native}))return{reason:'ICON: native Antwortkennung nicht qualifiziert'};
 }
 if(seen.size!==1)return{reason:seen.size?'ICON: mehrdeutige Antwortkennungen':'ICON: keine belegte Antwortkennung'};
 const owner={suffix:[...seen][0]},legacyModel={...model,apiId};
 // If a former fuzzy match would supply a different field, do not manufacture
 // a missing precipitation/other value by dropping it into the legacy parser.
 // Reject this model batch contribution; the existing single-model fallback
 // remains responsible for recovery. No new request or retry policy is added.
 for(const [section,fields] of sections)for(const variable of fields){
  if(!forecastFusionOwnedSeriesEntry(section,variable,owner)&&forecastModelSeriesEntry(section,variable,legacyModel,false))return{reason:'ICON: fremde Feldkennung in Modellantwort'};
 }
 return owner;
}
function parseForecastFusionModelPayload(payload,model,apiId,suffixed=false){
 const daily=payload?.daily??{},hourly=payload?.hourly??{},dates=Array.isArray(daily.time)?daily.time:[],hourTimes=Array.isArray(hourly.time)?hourly.time:[],suffixFields=new Set(),owner=suffixed?dwdIconFusionResponseOwner(hourly,daily,model,apiId):undefined,series=(section,variable)=>{const entry=owner?forecastFusionOwnedSeriesEntry(section,variable,owner):forecastModelSeriesEntry(section,variable,{...model,apiId},!suffixed);if(entry?.key&&entry.key!==variable)suffixFields.add(entry.key);return entry?.values},offsetSeconds=number(payload?.utc_offset_seconds)||0;
 if(owner?.reason)return{...model,apiId,successful:false,reason:owner.reason,days:[],hours:[],multiModelSuffixes:suffixed};
 if(!dates.length&&!hourTimes.length)return{...model,apiId,successful:false,reason:'keine suffizierten Tages-/Stundenreihen',days:[],hours:[],multiModelSuffixes:suffixed};
 const h={temperature:series(hourly,'temperature_2m'),dewPoint:series(hourly,'dew_point_2m'),pressure:series(hourly,'pressure_msl'),wind:series(hourly,'wind_speed_10m'),gust:series(hourly,'wind_gusts_10m'),direction:series(hourly,'wind_direction_10m'),precipitation:series(hourly,'precipitation'),probability:series(hourly,'precipitation_probability'),rain:series(hourly,'rain'),showers:series(hourly,'showers'),snowfall:series(hourly,'snowfall'),code:series(hourly,'weather_code'),cloud:series(hourly,'cloud_cover'),lowCloud:series(hourly,'cloud_cover_low'),humidity:series(hourly,'relative_humidity_2m'),cape:series(hourly,'cape'),liftedIndex:series(hourly,'lifted_index'),convectiveInhibition:series(hourly,'convective_inhibition'),sunshine:series(hourly,'sunshine_duration'),isDay:series(hourly,'is_day')};
 const d={precipitation:series(daily,'precipitation_sum'),rain:series(daily,'rain_sum'),showers:series(daily,'showers_sum'),snowfall:series(daily,'snowfall_sum'),precipitationHours:series(daily,'precipitation_hours'),probability:series(daily,'precipitation_probability_max'),code:series(daily,'weather_code'),max:series(daily,'temperature_2m_max'),min:series(daily,'temperature_2m_min'),wind:series(daily,'wind_speed_10m_max'),gust:series(daily,'wind_gusts_10m_max'),direction:series(daily,'wind_direction_10m_dominant'),sunshine:series(daily,'sunshine_duration')};
 const hours=hourTimes.map((time,index)=>{const epoch=rucHourlyEpoch(time,offsetSeconds),rawPrecipitation=fusionHourlyAmount(at(h.precipitation,index)),probability=fusionHourlyProbability(at(h.probability,index)),cloud=number(at(h.cloud,index)),sunshine=fusionNullableSunshine(at(h.sunshine,index),3600);if(!Number.isFinite(epoch)||!Number.isFinite(probability)||!Number.isFinite(cloud))return null;const rain=fusionHourlyAmount(at(h.rain,index)),showers=fusionHourlyAmount(at(h.showers,index)),snowfall=fusionHourlyAmount(at(h.snowfall,index)),lowCloud=number(at(h.lowCloud,index)),humidity=number(at(h.humidity,index)),cape=Math.max(0,number(at(h.cape,index))??0),liftedIndex=number(at(h.liftedIndex,index)),convectiveInhibition=number(at(h.convectiveInhibition,index)),isDay=number(at(h.isDay,index))===1,signal=reconcileForecastPrecipitation(rawPrecipitation,probability,at(h.code,index),cloud,{rain,showers,snowfall,lowCloud,humidity,cape,liftedIndex,convectiveInhibition,sunshineDuration:sunshine,isDay,leadHours:(epoch-Date.now())/3600000}),temperature=nativeWidgetTemperatureValue(at(h.temperature,index))??NaN,dewPoint=number(at(h.dewPoint,index)),pressure=number(at(h.pressure,index)),wind=fusionNonNegative(at(h.wind,index)),gust=fusionNonNegative(at(h.gust,index)),direction=number(at(h.direction,index));return{time:String(time),epoch,temperature,dewPoint,pressure,wind,gust,direction:Number.isFinite(direction)?((direction%360)+360)%360:NaN,precipitation:Number.isFinite(rawPrecipitation)?signal.precipitation:NaN,rain:Number.isFinite(rain)?signal.rain:NaN,showers:Number.isFinite(showers)?signal.showers:NaN,snowfall:Number.isFinite(snowfall)?signal.snowfall:NaN,probability:signal.probability,code:signal.code,cloud:clamp(cloud,0,100),lowCloud,humidity,cape,liftedIndex,convectiveInhibition,sunshineDuration:sunshine,isDay}}).filter(Boolean);
 const days=dates.map((date,index)=>{const precipitationHours=fusionNonNegative(at(d.precipitationHours,index)),leadHours=(index+.5)*24,signal=fusionDailyPrecipitation(at(d.precipitation,index),at(d.probability,index),at(d.code,index),at(d.rain,index),at(d.showers,index),at(d.snowfall,index),leadHours),direction=number(at(d.direction,index));return{date:String(date),code:signal.code,max:nativeWidgetTemperatureValue(at(d.max,index))??NaN,min:nativeWidgetTemperatureValue(at(d.min,index))??NaN,precipitation:signal.precipitation,rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall,precipitationHours,probability:signal.probability,wind:fusionNonNegative(at(d.wind,index)),gust:fusionNonNegative(at(d.gust,index)),direction:Number.isFinite(direction)?((direction%360)+360)%360:NaN,sunshineDuration:fusionNullableSunshine(at(d.sunshine,index))}}).filter(day=>day.date&&[day.max,day.min].some(Number.isFinite));
 const successful=days.length>=1||model.id==='icon_d2_ruc'&&hours.length>=6;return{...model,apiId,successful,weatherBundleReady:hours.length>=6,reason:successful?undefined:'keine verwertbaren Tages-/Stundendaten',timezone:String(payload?.timezone||'UTC'),days,hours,multiModelSuffixes:suffixed,suffixFields:[...suffixFields]};
}
async function fetchForecastFusionModels(models,lat,lon,elevation,env,refresh=false){
 // Direkte Quellen (insbesondere DWD ICON-D2-RUC) und optionale Modell-Capabilities
 // werden nie in die gemeinsame Open-Meteo-Anfrage gemischt. Ein nicht von Open-Meteo
 // bereitgestellter Modellpfad darf den Multi-Model-Request weder verzögern noch blockieren.
 models=models.filter(model=>!model.retired&&model.id!=='geosphere_arome');
 const batchModels=models.filter(model=>!model.directOnly&&!model.optionalCapability),requested=batchModels.map(model=>({...model,apiId:model.apiIds?.[0]||model.id}));let parsed=[];
 if(requested.length){const query=new URLSearchParams({latitude:String(lat),longitude:String(lon),timezone:'auto',forecast_days:'14',models:requested.map(model=>model.apiId).join(','),daily:FORECAST_FUSION_DAILY,hourly:FORECAST_FUSION_HOURLY,wind_speed_unit:'kn',temperature_unit:'celsius',precipitation_unit:'mm',cell_selection:'land'});if(Number.isFinite(elevation))query.set('elevation',String(clamp(elevation,-500,9000)));try{const response=await fetchWithDeadline(`${OPEN_METEO_FORECAST}?${query}`,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`,...(refresh?{'Cache-Control':'no-cache'}:{})},cf:refresh?{cacheEverything:false}:{cacheTtl:1200,cacheEverything:true}},19000),body=await response.text();let payload={};try{payload=JSON.parse(body)}catch{}if(response.ok&&!payload?.error){if(Array.isArray(payload))parsed=requested.map((model,index)=>parseForecastFusionModelPayload(payload[index]||{},model,model.apiId,false));else parsed=requested.map(model=>parseForecastFusionModelPayload(payload,model,model.apiId,true))}}catch{}}
 const byId=new Map(parsed.map(result=>[result.id,result])),missing=models.filter(model=>!byId.get(model.id)?.successful),fallback=missing.length?await mapConcurrent(missing,3,model=>fetchForecastFusionModel(model,lat,lon,elevation,env,refresh)):[];for(const result of fallback)byId.set(result.id,result);const successful=[...byId.values()].filter(result=>result?.successful&&!result.anchor),freshnessTargets=successful.slice(0,12),freshnessRows=await mapConcurrent(freshnessTargets,6,async result=>({id:result.id,...await forecastFusionFreshness(result)}));for(const meta of freshnessRows){const row=byId.get(meta.id);if(row)byId.set(meta.id,{...row,runFreshness:meta.factor,initialisationTime:row.initialisationTime||meta.initialisationTime,availabilityTime:row.availabilityTime||meta.availabilityTime})}// AROME is isolated from the shared MultiDomains request so an eventual
 // invalid model does not break Best Match/ICON/ECMWF. An HTTP 200 alone is
 // insufficient: the official per-model cycle must have recent UTC init.
 // The 12h window includes the documented ~4h35 ingestion lag and 3h cadence.
 const arome=byId.get('geosphere_arome');
 if(arome?.successful){
  const evidence=await forecastFusionFreshness(arome);
  if(!geosphereAromeRunAdmissible(evidence)){
   byId.set('geosphere_arome',{...arome,successful:false,days:[],hours:[],runFreshness:0,
    initialisationTime:evidence.initialisationTime,availabilityTime:evidence.availabilityTime,
    reason:'GeoSphere AROME: aktueller Original-Modelllauf nicht bestätigt; andere Regional-/Globalmodelle bleiben verfügbar'});
  }else{
   byId.set('geosphere_arome',{...arome,runFreshness:evidence.factor,
    initialisationTime:evidence.initialisationTime,availabilityTime:evidence.availabilityTime});
  }
 }
 const modelSuffixes=Object.fromEntries(parsed.filter(result=>result.successful&&result.suffixFields?.length).map(result=>[result.id,result.suffixFields]));return{results:models.map(model=>byId.get(model.id)||{...model,successful:false,reason:'nicht verfügbar',days:[],hours:[]}),multiModelSuffixes:parsed.some(result=>result.successful&&result.multiModelSuffixes),modelSuffixes};
}
async function mapConcurrent(items,limit,worker){const output=new Array(items.length);let cursor=0;async function run(){while(cursor<items.length){const index=cursor++;output[index]=await worker(items[index],index)}}await Promise.all(Array.from({length:Math.min(limit,items.length)},run));return output}
function weightedMedian(rows){const sorted=rows.filter(row=>Number.isFinite(row.value)&&row.weight>0).sort((a,b)=>a.value-b.value),total=sorted.reduce((sum,row)=>sum+row.weight,0);if(!total)return NaN;let seen=0;for(const row of sorted){seen+=row.weight;if(seen>=total/2)return row.value}return sorted.at(-1)?.value??NaN}
function weightedMean(rows){const usable=rows.filter(row=>Number.isFinite(row.value)&&row.weight>0),total=usable.reduce((sum,row)=>sum+row.weight,0);return total?usable.reduce((sum,row)=>sum+row.value*row.weight,0)/total:NaN}
function weightedConsensus(rows,transform=value=>value,inverse=value=>value){const usable=rows.map(row=>({value:transform(row.value),weight:row.weight})).filter(row=>Number.isFinite(row.value)&&row.weight>0);if(!usable.length)return NaN;return inverse(weightedMedian(usable)*.68+weightedMean(usable)*.32)}
function fusionSpread(values){const finite=values.filter(Number.isFinite);if(finite.length<2)return 99;const center=finite.sort((a,b)=>a-b)[Math.floor(finite.length/2)],deviations=finite.map(value=>Math.abs(value-center)).sort((a,b)=>a-b);return deviations[Math.floor(deviations.length/2)]}
function fusionWeatherRegime(day){const code=Math.round(number(day?.code)??-1),precipitation=Math.max(0,number(day?.precipitation)??0),gust=Math.max(0,number(day?.gust)??0),minimum=number(day?.min),snow=Math.max(0,number(day?.snowfall)??0),sunshine=Math.max(0,number(day?.sunshineDuration)??0);if([95,96,99].includes(code))return'convection';if(gust>=34)return'storm';if(snow>.05||[71,73,75,77,85,86].includes(code)||Number.isFinite(minimum)&&minimum<=1&&precipitation>.1)return'winter';if([80,81,82].includes(code))return'showers';if([51,53,55,61,63,65,66,67].includes(code)||precipitation>=8)return'precipitation';if([0,1].includes(code)&&sunshine>=6*3600&&precipitation<.2)return'high-pressure';return'changeable'}
function fusionRegionalFactor(model,lat,lon,country){if(model.anchor)return 1;if(model.countries?.includes(country))return 1.18;if(model.bbox){const[minLon,minLat,maxLon,maxLat]=model.bbox;if(lon>=minLon&&lon<=maxLon&&lat>=minLat&&lat<=maxLat)return 1.08}if(model.bbox||model.countries?.length)return .9;return .97}
function fusionRegimeFactor(model,regime,horizon){if(model.anchor)return 1;const resolution=Math.max(.5,Number(model.resolutionKm)||30),regional=Boolean(model.bbox||model.countries?.length),highResolution=resolution<=5,rapid=Boolean(model.rapidUpdate)&&horizon<=1;if(regime==='convection'||regime==='showers')return rapid?1.2:highResolution&&regional?1.13:horizon<=2&&resolution>=20?.9:1;if(regime==='storm')return horizon>=3&&resolution<=15?1.08:rapid?1.05:1;if(regime==='winter')return highResolution&&regional?1.12:resolution>=25?.92:1;if(regime==='precipitation')return regional&&resolution<=12?1.08:1;if(regime==='high-pressure')return horizon>=4&&resolution<=15?1.06:rapid?.96:1;return highResolution&&horizon<=2?1.05:1}
function fusionWeightFactors(model,horizon,context={}){const tierFactor={1:1.34,2:1.16,3:.96,4:.82}[model.tier]||.8;if(model.anchor)return{weight:1.3,tierFactor:1.3,horizonFactor:1,regionalFactor:1,regimeFactor:1,rapidFactor:1,latencyFactor:1,freshnessFactor:1};const leadHours=Math.max(0,horizon*24),rapidEligible=model.rapidUpdate&&leadHours<=Math.max(6,Number(model.maxHours)||Math.min(30,(model.maxDays||2)*24));let rapidFactor=1;if(rapidEligible)rapidFactor=leadHours<=14?1.18:leadHours<=24?1.1:1.03;else if(model.rapidUpdate&&horizon>7)rapidFactor=.8;else if(model.rapidUpdate&&horizon>2)rapidFactor=.94;const latencyFactor=model.latencyHours&&model.latencyHours>=3?.86:1,freshnessFactor=clamp(Number(model.runFreshness)||.94,.5,1),horizonFactor=horizon<=2?(model.tier===1?1.12:model.tier===4?.82:.98):horizon<=7?(model.tier===2?1.1:model.tier===1?.96:1):(model.tier===2?1.12:model.tier===4?1.04:model.tier===1?.78:.94),regionalFactor=fusionRegionalFactor(model,context.lat,context.lon,context.country),regimeFactor=fusionRegimeFactor(model,context.regime,horizon),weight=tierFactor*horizonFactor*rapidFactor*latencyFactor*freshnessFactor*regionalFactor*regimeFactor;return{weight,tierFactor,horizonFactor,regionalFactor,regimeFactor,rapidFactor,latencyFactor,freshnessFactor}}
function fusionBaseWeight(model,horizon,context){return fusionWeightFactors(model,horizon,context).weight}
function fusionHorizonEligible(model,horizon){const leadHours=Math.max(0,horizon*24),hardHours=Number(model.maxHours),maxHours=Number.isFinite(hardHours)&&hardHours>0?hardHours:Math.max(24,(Number(model.maxDays)||1)*24);return leadHours<=maxHours+3}
function independentFusionRows(rows,horizon){
 const groups=new Map(),anchor=[];
 for(const row of rows){if(row.model?.anchor){anchor.push(row);continue}if(row.model?.consensusRole==='postprocessing'||!fusionHorizonEligible(row.model,horizon))continue;const group=row.model?.independenceGroup||row.model?.family||row.family||row.model?.id,items=groups.get(group)||[];items.push(row);groups.set(group,items)}
 const selected=[...anchor];for(const[group,items]of groups){const families=new Map();for(const row of items){const family=row.model?.family||row.model?.id,current=families.get(family);if(!current||row.weight>current.weight||(row.weight===current.weight&&(row.model?.resolutionKm||99)<(current.model?.resolutionKm||99)))families.set(family,row)}const representatives=[...families.values()],budget=Math.max(...representatives.map(row=>row.weight)),total=representatives.reduce((sum,row)=>sum+Math.max(0,row.weight),0)||1;for(const row of representatives)selected.push({...row,independenceGroup:group,groupBudget:budget,rawWeight:row.weight,weight:budget*Math.max(0,row.weight)/total})}return selected
}
function fusionConfidence(families,tempSpread,precipValues,horizon){const wet=precipValues.filter(value=>value>=.2).length,dry=precipValues.length-wet,wetAgreement=precipValues.length?Math.max(wet,dry)/precipValues.length:.5;const spreadScore=clamp(100-tempSpread*21,22,100),familyScore=clamp((families-1)*23,20,92),horizonPenalty=Math.max(0,horizon-7)*2.3;return Math.round(clamp(familyScore*.46+spreadScore*.34+wetAgreement*100*.2-horizonPenalty,0,100))}
function safeFusionValue(anchor,consensus,strength,cap){if(!Number.isFinite(consensus))return anchor;return anchor+clamp(consensus-anchor,-cap,cap)*strength}
function forecastHourAt(result,epoch){let best,distance=Infinity;for(const hour of result?.hours??[]){const delta=Math.abs(Number(hour.epoch)-epoch);if(delta<distance){best=hour;distance=delta}}return distance<=35*60000?best:undefined}
function repairAuthorityCandidates(successful,leadHours,country){
 const independent=successful.filter(result=>!result.anchor&&result.weatherRepairEligible!==false&&result.consensusRole!=='postprocessing'),postprocessing=successful.filter(result=>!result.anchor&&result.weatherRepairEligible!==false&&result.consensusRole==='postprocessing'),rapid=independent.filter(result=>result.rapidUpdate&&leadHours<=Math.max(6,Number(result.maxHours)||Math.min(30,(result.maxDays||2)*24))).sort((a,b)=>(a.latencyHours||0)-(b.latencyHours||0)||(a.resolutionKm||99)-(b.resolutionKm||99));
 const ids=country==='DE'?(leadHours<=18?['icon_d2_ruc','knmi_harmonie_europe','icon_d2','chmi_aladin_ce','icon_eu','ecmwf_ifs','ecmwf_aifs','icon_global','gfs']:leadHours<=54?['icon_d2','knmi_harmonie_europe','chmi_aladin_ce','icon_eu','ecmwf_ifs','ecmwf_aifs','icon_global','gfs']:leadHours<=132?['icon_eu','ecmwf_ifs','ecmwf_aifs','icon_global','gfs']:['ecmwf_ifs','ecmwf_aifs','gfs','icon_global']):independent.sort((a,b)=>a.tier-b.tier).map(result=>result.id),preferred=[...rapid,...ids.map(id=>independent.find(result=>result.id===id)).filter(Boolean)].filter((result,index,rows)=>rows.indexOf(result)===index),remaining=independent.filter(result=>!preferred.includes(result));return[...preferred,...remaining,...postprocessing].filter(result=>leadHours<=Math.max(24,Number(result.maxHours)||0,(result.maxDays||2)*24+6));
}
function fusionPrecipitationBundleComplete(hour){return [hour?.precipitation,hour?.rain,hour?.showers,hour?.snowfall].every(value=>Number.isFinite(fusionHourlyAmount(value)))}
function weatherBundleIssues(hour){
 const issues=[],precipitation=Math.max(0,number(hour?.precipitation)??0),rain=Math.max(0,number(hour?.rain)??0),showers=Math.max(0,number(hour?.showers)??0),snowfall=Math.max(0,number(hour?.snowfall)??0),probability=number(hour?.probability),code=Math.round(number(hour?.code)??-1),cloud=number(hour?.cloud),lowCloud=number(hour?.lowCloud),sunshine=number(hour?.sunshineDuration),cape=Math.max(0,number(hour?.cape)??0),isDay=hour?.isDay!==false,parts=componentWaterEquivalent(rain,showers,snowfall),wet=FORECAST_PRECIPITATION_CODES.has(code);
 if(!Number.isFinite(fusionHourlyAmount(hour?.precipitation)))issues.push('Niederschlagsmenge fehlt');
 if(![hour?.rain,hour?.showers,hour?.snowfall].every(value=>Number.isFinite(fusionHourlyAmount(value))))issues.push('Niederschlagskomponente fehlt');
 if(!Number.isFinite(probability)||!Number.isFinite(cloud)||!Number.isFinite(sunshine)||code<0)issues.push('unvollständiges Wetterbündel');
 if(Number.isFinite(sunshine)&&(sunshine<0||sunshine>3600))issues.push('Sonnenscheindauer außerhalb Stundenintervall');if(!isDay&&Number.isFinite(sunshine)&&sunshine>60)issues.push('Sonnenscheindauer außerhalb Tageslicht');
 if(precipitation>.15&&parts>.01&&Math.abs(parts-precipitation)>Math.max(.18,precipitation*.55))issues.push('Niederschlagsarten widersprechen Gesamtmenge');
 if(wet&&precipitation>=.1&&Number.isFinite(probability)&&probability<=5)issues.push('Niederschlag ohne probabilistische Stützung');
 if(isDay&&Number.isFinite(sunshine)&&Number.isFinite(cloud)&&sunshine>=3000&&cloud>=88)issues.push('Sonne und Gesamtbewölkung widersprüchlich');
 if(isDay&&[51,53,55,61,63,65].includes(code)&&precipitation>=.1&&sunshine>=2400&&cloud<45&&(Number.isFinite(lowCloud)?lowCloud<35:true)&&showers<.05&&cape<180)issues.push('stratiformer Regen ohne tragfähige Bewölkung');
 if([0,1].includes(code)&&cloud>=88)issues.push('Himmelszustand widerspricht Bewölkung');if(code===3&&cloud<=15&&sunshine>=2400)issues.push('Bedeckt-Code widerspricht Sonnenschein');
 return issues;
}
function weatherRepairDistance(anchor,candidate,rank){const phase=value=>FORECAST_PRECIPITATION_CODES.has(Math.round(number(value)||0))?1:0;return rank*2+Math.abs((number(candidate.cloud)??50)-(number(anchor.cloud)??50))/25+Math.abs((number(candidate.probability)??0)-(number(anchor.probability)??0))/30+Math.abs((number(candidate.sunshineDuration)??0)-(number(anchor.sunshineDuration)??0))/1800+Math.abs((number(candidate.precipitation)??0)-(number(anchor.precipitation)??0))*2+Math.abs(phase(candidate.code)-phase(anchor.code))*1.5}
function selectWeatherRepair(successful,anchor,epoch,country){const leadHours=(epoch-Date.now())/3600000,candidates=[];for(const[result,rank]of repairAuthorityCandidates(successful,leadHours,country).map((result,index)=>[result,index])){const hour=forecastHourAt(result,epoch);if(!hour||weatherBundleIssues(hour).length)continue;candidates.push({result,hour,score:weatherRepairDistance(anchor,hour,rank)})}return candidates.sort((a,b)=>a.score-b.score)[0]}
function coherentWeatherHours(successful,anchorResult,country){return(anchorResult?.hours??[]).map(anchor=>{const issues=weatherBundleIssues(anchor),repair=issues.length?selectWeatherRepair(successful,anchor,anchor.epoch,country):undefined,source=repair?.result??anchorResult,hour=repair?.hour??anchor,repaired=Boolean(repair);return{time:hour.time,epoch:hour.epoch,temperature:hour.temperature,dewPoint:hour.dewPoint,pressure:hour.pressure,wind:hour.wind,gust:hour.gust,direction:hour.direction,precipitation:hour.precipitation,rain:hour.rain,showers:hour.showers,snowfall:hour.snowfall,probability:hour.probability,code:hour.code,baseProbability:anchor.probability,baseCode:anchor.code,cloud:hour.cloud,lowCloud:hour.lowCloud,humidity:hour.humidity,cape:hour.cape,liftedIndex:hour.liftedIndex,convectiveInhibition:hour.convectiveInhibition,sunshineDuration:hour.sunshineDuration,isDay:hour.isDay,sourceId:source.id,sourceLabel:repaired?`${source.label} · Best-Match-Reparatur`:source.label,sourceFamily:source.family,sourceRole:repaired?'repair':'best-match',repairReason:repaired?issues.join('; '):undefined,originalSourceId:'best_match',originalSourceLabel:'Open-Meteo Best Match'}}).filter(hour=>Number.isFinite(hour.epoch)&&Number.isFinite(hour.probability)&&fusionPrecipitationBundleComplete(hour))}

async function forecastFusionResponse(url,env){
 const lat=number(url.searchParams.get('lat')),lon=number(url.searchParams.get('lon')),elevation=number(url.searchParams.get('elevation')),country=directCountryCode(url.searchParams.get('country')),refresh=url.searchParams.get('refresh')==='1';
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return json({schema:'mid.forecast-fusion.v1',version:9,active:false,error:'gültige lat/lon erforderlich',sources:[],days:[],modelDays:[],hours:[],weatherHours:[]},400,{'cache-control':'no-store'});
 const selected=forecastFusionSelection(lat,lon,country),[modelFetch,mosmix,rucEps]=await Promise.all([fetchForecastFusionModels(selected,lat,lon,elevation,env,refresh),fetchMosmixForecast(lat,lon,elevation,country,refresh),fusionModelApplies({bbox:[-3.85,43.18,20.22,58.05]},lat,lon,country)?fetchDwdRucEpsProbabilityAdapter(lat,lon,elevation,env):Promise.resolve({successful:false,configured:false,hours:[],reason:'außerhalb ICON-D2-RUC'})]),results=modelFetch.results,successful=results.filter(result=>result.successful),anchorResult=successful.find(result=>result.anchor),anchorDays=anchorResult?.days??[],baseWeatherHours=coherentWeatherHours(successful,anchorResult,country),rucWeatherHours=applyRucRapidUpdateWeatherHours(baseWeatherHours,successful,mosmix,rucEps),rucSpecialistHours=applyRucSpecialistHourly(rucWeatherHours,successful),weatherHours=applyRucEpsProbabilityHours(rucSpecialistHours,rucEps),rapidMinutes15=rucRapidMinute15Rows(successful);
 const sources=results.map(result=>({id:result.id,label:result.label,family:result.family,independenceGroup:result.independenceGroup||result.family,precipitationProbabilitySource:result.precipitationProbabilitySource,precipitationProbabilityIndependenceGroup:result.precipitationProbabilityIndependenceGroup,weatherRepairEligible:result.weatherRepairEligible!==false,consensusRole:result.consensusRole==='postprocessing'?'postprocessing':result.anchor?'diagnostic':'independent',tier:result.tier,provider:result.provider,successful:Boolean(result.successful),reason:result.successful?undefined:result.reason,rapidUpdate:Boolean(result.rapidUpdate),updateHours:Number(result.updateHours)||undefined,resolutionKm:Number(result.resolutionKm)||undefined,maxHours:Number(result.maxHours)||undefined,runFreshness:Number(result.runFreshness)||undefined,initialisationTime:result.initialisationTime,availabilityTime:result.availabilityTime}));
 if(rucEps.configured||rucEps.successful)sources.push({id:'icon_d2_ruc_eps',label:'DWD ICON-D2-RUC-EPS',family:'dwd-icon-ruc',independenceGroup:'dwd-icon',consensusRole:'diagnostic',tier:1,provider:'DWD',successful:Boolean(rucEps.successful),reason:rucEps.successful?undefined:rucEps.reason,rapidUpdate:true,updateHours:1,resolutionKm:2,maxHours:rucEps.maxHours,initialisationTime:rucEps.initialisationTime,availabilityTime:rucEps.availabilityTime});
 if(mosmix.considered)sources.push({id:'dwd_mosmix',label:'DWD MOSMIX-S/L',family:'mosmix-postprocessing',independenceGroup:'dwd-postprocessing',consensusRole:'postprocessing',tier:1,provider:'DWD Open Data via Bright Sky',successful:Boolean(mosmix.successful),reason:mosmix.successful?undefined:mosmix.reason,rapidUpdate:true,updateHours:1,maxHours:240,initialisationTime:mosmix.shortInitialisationTime,availabilityTime:mosmix.shortAvailabilityTime,runFreshness:mosmix.runFreshness});
 const mosmixPrecipitationCoverageHours=Array.isArray(mosmix.hours)?mosmix.hours.filter(hour=>Number.isFinite(number(hour?.precipitation))).length:0,mosmixMeta={available:Boolean(mosmix.successful),applied:false,quality:Number(mosmix.quality)||0,stationId:mosmix.stationId,stationName:mosmix.stationName,distanceKm:mosmix.distanceKm,stationElevation:mosmix.stationElevation,elevationDifferenceM:mosmix.elevationDifferenceM,coverageHours:Array.isArray(mosmix.hours)?mosmix.hours.length:0,coverageDays:Array.isArray(mosmix.days)?mosmix.days.length:0,coverageUntil:mosmix.coverageUntil,initialisationTime:mosmix.shortInitialisationTime,availabilityTime:mosmix.shortAvailabilityTime,updateHours:1,runFreshness:mosmix.runFreshness,runMetaSource:mosmix.shortRunMetaSource,shortInitialisationTime:mosmix.shortInitialisationTime,shortAvailabilityTime:mosmix.shortAvailabilityTime,shortRunMetaSource:mosmix.shortRunMetaSource,longInitialisationTime:mosmix.longInitialisationTime,longAvailabilityTime:mosmix.longAvailabilityTime,longUpdateHours:6,longRunMetaSource:mosmix.longRunMetaSource,precipitationConsensusAvailable:mosmixPrecipitationCoverageHours>0,precipitationCoverageHours:mosmixPrecipitationCoverageHours,source:'DWD MOSMIX via Bright Sky'};
 if(!anchorDays.length){const inactiveSources=sources.map(source=>({...source,usedInCanonical:false,usedDays:0,usedHours:0,usageDetail:source.successful?'Lauf geladen und geprüft, wegen fehlender Leitprognose aber nicht übernommen.':'Lauf für diesen Prognosestand nicht geladen.'}));return json({schema:'mid.forecast-fusion.v1',version:9,generatedAt:new Date().toISOString(),active:false,summary:'Mehrquellen-Prognose derzeit nicht verfügbar.',strategy:'Best Match bleibt unverändert.',timezone:anchorResult?.timezone||'UTC',sources:inactiveSources,days:[],modelDays:[],hours:mosmix.successful?mosmix.hours:[],weatherHours:[],rapidMinutes15:[],mosmix:mosmixMeta,error:'Best-Match-Anker fehlt.'},200,{'cache-control':refresh?'no-store':'public, max-age=300, stale-while-revalidate=1800'});}
 const rows=anchorDays.map((anchor,index)=>{
  const horizon=index+1,regime=fusionWeatherRegime(anchor),context={lat,lon,country,regime},available=successful.filter(result=>result.days.some(day=>day.date===anchor.date)),rawRows=available.map(result=>{const day=result.days.find(item=>item.date===anchor.date),factors=fusionWeightFactors(result,horizon,context);return day?{model:result,family:result.family,independenceGroup:result.independenceGroup||result.family,weight:factors.weight,factors,day}:null}).filter(Boolean),weightedRows=independentFusionRows(rawRows,horizon),nonAnchor=weightedRows.filter(row=>!row.model.anchor),families=new Set(nonAnchor.map(row=>row.independenceGroup)).size,tempSpread=fusionSpread(nonAnchor.map(row=>(row.day.max+row.day.min)/2)),precipValues=nonAnchor.map(row=>row.day.precipitation).filter(Number.isFinite),confidence=fusionConfidence(families,tempSpread,precipValues,horizon),confidenceLabel=confidence>=72?'high':confidence>=52?'medium':'low',horizonStrength=horizon<=2?.5:horizon<=7?.58:.38,strength=families>=2&&confidence>=45?clamp(horizonStrength*(confidence/82),.16,.68):0,consensus=selector=>weightedConsensus(weightedRows.map(row=>({value:selector(row.day),weight:row.weight}))),weatherDay=anchor,weatherSource=anchorResult,totalWeight=nonAnchor.reduce((sum,row)=>sum+Math.max(0,row.weight),0)||1,weighting={date:anchor.date,horizonDays:horizon,regime,independentFamilies:families,contributors:nonAnchor.map(row=>({id:row.model.id,label:row.model.label,independenceGroup:row.independenceGroup,normalizedWeight:Number((100*Math.max(0,row.weight)/totalWeight).toFixed(1)),rawWeight:Number((row.rawWeight??row.weight).toFixed(3)),groupBudget:Number((row.groupBudget??row.weight).toFixed(3)),rapidUpdate:Boolean(row.model.rapidUpdate),tier:row.model.tier,resolutionKm:Number(row.model.resolutionKm)||undefined,factors:Object.fromEntries(Object.entries(row.factors||{}).filter(([key])=>key!=='weight').map(([key,value])=>[key,Number(Number(value).toFixed(3))]))}))};
  const maxConsensus=consensus(day=>day.max),minConsensus=consensus(day=>day.min),windConsensus=consensus(day=>day.wind),gustConsensus=consensus(day=>day.gust),guardedStrength=confidence>=65&&families>=2?Math.min(.46,strength):0,initialMax=Math.abs(maxConsensus-anchor.max)>=1.4?safeFusionValue(anchor.max,maxConsensus,guardedStrength,horizon<=2?1.5:2):anchor.max,initialMin=Math.abs(minConsensus-anchor.min)>=1.2?safeFusionValue(anchor.min,minConsensus,guardedStrength,horizon<=2?1.4:1.8):anchor.min,initialWind=Math.abs(windConsensus-anchor.wind)>=3?Math.max(0,safeFusionValue(anchor.wind,windConsensus,guardedStrength,5)):anchor.wind,initialGust=Math.max(initialWind,Math.abs(gustConsensus-anchor.gust)>=4?safeFusionValue(anchor.gust,gustConsensus,guardedStrength,8):anchor.gust);
  const contributors=[...new Set([...nonAnchor.map(row=>row.model.label),weatherSource?.label].filter(Boolean))],sunshineDuration=fusionNullableSunshine(weatherDay.sunshineDuration??anchor.sunshineDuration),baseRow={date:anchor.date,max:Number(initialMax.toFixed(2)),min:Number(initialMin.toFixed(2)),precipitation:Number(Math.max(0,weatherDay.precipitation).toFixed(2)),rain:Number(Math.max(0,number(weatherDay.rain)??0).toFixed(2)),showers:Number(Math.max(0,number(weatherDay.showers)??0).toFixed(2)),snowfall:Number(Math.max(0,number(weatherDay.snowfall)??0).toFixed(2)),precipitationHours:Number(Math.max(0,number(weatherDay.precipitationHours)??0).toFixed(1)),probability:Math.round(clamp(weatherDay.probability,0,100)),code:Math.round(number(weatherDay.code)??anchor.code),wind:Number(initialWind.toFixed(2)),gust:Number(initialGust.toFixed(2)),sunshineDuration:sunshineDuration==null?null:Math.round(sunshineDuration),weatherSourceId:weatherSource?.id||'best_match',weatherSourceLabel:weatherSource?.label||'Open-Meteo Best Match',confidence,confidenceLabel,strength:Number(strength.toFixed(3)),families,applied:guardedStrength>0,mosmixApplied:false,contributors};
  const mosmixDay=mosmix.successful?mosmix.days.find(day=>day.date===anchor.date):undefined,mosmixBase=horizon<=2?.52:horizon<=7?.42:0,mosmixStrength=mosmixDay&&confidence>=52?mosmixBase*clamp(Number(mosmix.quality)||0,0,1):0,mosmixApplied=mosmixStrength>=.12;
  const max=mosmixApplied?safeFusionValue(initialMax,mosmixDay.max,mosmixStrength,horizon<=2?1.6:2.2):initialMax,min=mosmixApplied?safeFusionValue(initialMin,mosmixDay.min,mosmixStrength,horizon<=2?1.5:2):initialMin,wind=mosmixApplied?Math.max(0,safeFusionValue(initialWind,mosmixDay.wind,mosmixStrength*.62,6)):initialWind,gust=mosmixApplied?Math.max(wind,safeFusionValue(initialGust,mosmixDay.gust,mosmixStrength*.62,9)):initialGust;
  const finalRow={...baseRow,max:Number(max.toFixed(2)),min:Number(min.toFixed(2)),wind:Number(wind.toFixed(2)),gust:Number(gust.toFixed(2)),strength:Number(Math.max(guardedStrength,mosmixStrength).toFixed(3)),applied:baseRow.applied||mosmixApplied,mosmixApplied,contributors:[...contributors,...(mosmixApplied?['DWD MOSMIX (Temperatur/Wind)']:[])]};
  return{model:baseRow,final:finalRow,weighting}
 }),modelDays=rows.map(row=>row.model),days=rows.map(row=>row.final),weightingByDate=rows.map(row=>row.weighting),applied=days.filter(day=>day.applied),mosmixAppliedDays=days.filter(day=>day.mosmixApplied).length,repairedHours=weatherHours.filter(hour=>hour.sourceRole==='repair').length,rucAppliedHours=weatherHours.filter(hour=>hour.rucApplied).length,rucEpsAppliedHours=weatherHours.filter(hour=>hour.rucEpsApplied).length,mosmixPrecipitationAppliedHours=weatherHours.filter(hour=>Number(hour.mosmixPrecipitationWeight)>0).length,repairSources=[...new Set(weatherHours.filter(hour=>hour.sourceRole==='repair').map(hour=>hour.sourceLabel))],meanConfidence=applied.length?Math.round(applied.reduce((sum,day)=>sum+day.confidence,0)/applied.length):0,active=weatherHours.length>=18||applied.length>=1||mosmixAppliedDays>0;
 mosmixMeta.applied=mosmixAppliedDays>0;mosmixMeta.precipitationConsensusApplied=mosmixPrecipitationAppliedHours>0;
 const usedDaysById=new Map(),repairHoursById=new Map();rows.forEach((row,index)=>{if(!modelDays[index]?.applied)return;for(const contributor of row.weighting?.contributors||[])usedDaysById.set(contributor.id,(usedDaysById.get(contributor.id)||0)+1)});for(const hour of weatherHours)if(hour.sourceRole==='repair'&&hour.sourceId)repairHoursById.set(hour.sourceId,(repairHoursById.get(hour.sourceId)||0)+1);
 const canonicalSources=sources.map(source=>{let usedDays=usedDaysById.get(source.id)||0,usedHours=repairHoursById.get(source.id)||0;if(source.id==='best_match'){usedDays=anchorDays.length;usedHours=weatherHours.filter(hour=>hour.sourceRole==='best-match').length}if(source.id==='icon_d2_ruc')usedHours=Math.max(usedHours,rucAppliedHours);if(source.id==='icon_d2_ruc_eps')usedHours=rucEpsAppliedHours;if(source.id==='dwd_mosmix'){usedDays=mosmixAppliedDays;usedHours=Math.max(usedHours,weatherHours.filter(hour=>Number(hour.mosmixPrecipitationWeight)>0).length)};const usedInCanonical=usedDays>0||usedHours>0;let usageDetail;if(source.id==='best_match'&&usedInCanonical)usageDetail=`Leitprognose · ${usedHours} h stündliche Basis · ${usedDays} Tage`;else if(source.id==='icon_d2_ruc'&&usedInCanonical)usageDetail=`Kurzfristkalibrierung in ${usedHours} h`;else if(source.id==='icon_d2_ruc_eps'&&usedInCanonical)usageDetail=`Niederschlagswahrscheinlichkeit in ${usedHours} h kalibriert`;else if(source.id==='dwd_mosmix'&&usedInCanonical)usageDetail=`Lokale Temperatur-/Windanpassung an ${usedDays} Tagen · RR1c-Niederschlagskonsens in ${usedHours} h · MOSMIX-S stündliche Kurzfrist-Aktualität separat von MOSMIX-L (03/09/15/21 UTC) verifiziert`;else if(usedInCanonical)usageDetail=[usedHours?`${usedHours} h als stündliche Reparaturquelle`:'',usedDays?`${usedDays} Tage in der Tageskonsens-Anpassung`:'' ].filter(Boolean).join(' · ');else usageDetail=source.successful?'Lauf geladen und geprüft, in diesem kanonischen Prognosestand aber nicht benötigt.':'Lauf für diesen Prognosestand nicht geladen.';return{...source,usedInCanonical,usedDays,usedHours,usageDetail}});
 return json({schema:'mid.forecast-fusion.v1',version:9,generatedAt:new Date().toISOString(),active,summary:`Best Match als Hauptprognose · ${weatherHours.length} geprüfte Modellstunden · ${rucAppliedHours} h RUC · ${rucEpsAppliedHours} h RUC-EPS · ${repairedHours} notwendige Bündelreparaturen${mosmixAppliedDays?` · MOSMIX lokal an ${mosmixAppliedDays} Tagen`:''}`,strategy:'Best Match bleibt die kohärente Basis; innerhalb des DWD-RUC-Gebiets kalibriert ICON-D2-RUC die kanonischen Stunden innerhalb der tatsächlichen nativen Laufabdeckung bis +27 h seit UTC-Initialisierung; die begrenzte MID-Heuristik gewichtet frühe Laufstunden am stärksten und läuft bis +27 h gegen null aus. Dies ist keine empirische Gütekalibrierung. Bei deutlich nasserem RUC wird die Mengenwirkung kontinuierlich gegen Best Match, DWD MOSMIX-RR1c und RUC-EPS gestützt; ein nasser RUC erhöht sein eigenes Niederschlagsgewicht nicht mehr. MOSMIX bleibt korreliertes DWD-Postprocessing und keine zusätzliche unabhängige Modellstimme. RUC-EPS stützt die Niederschlagswahrscheinlichkeit innerhalb seiner eigenen geprüften Laufabdeckung; native Rapid-Produkte bleiben auf +6 h und der Extremwetter-Ausblick auf +14 h begrenzt. Nur intern unvollständige Best-Match-Stunden werden als vollständiges Bündel repariert. Temperatur, Taupunkt, Druck und Wind bleiben eng begrenzt. Radar, beobachtete Blitze und Stationen bleiben nachgelagerte hyperlokale Korrekturen. Der Blitznachweis klassifiziert aktuelle Radar-/KONRAD3D-Zellen, sperrt aber keine numerische Gewitterprognose; Rapid-Konvektion wird aus mehreren physikalisch unabhängigen Zutaten statt aus einem Einzelparameter bewertet.',sources:canonicalSources,days,modelDays,hours:mosmix.successful?mosmix.hours:[],weatherHours,rapidMinutes15,mosmix:mosmixMeta,diagnostics:{bestMatchPreferred:true,repairedHours,rucAppliedHours,rucEpsAppliedHours,rucEpsMemberCount:rucEps.memberCount||0,mosmixPrecipitationAppliedHours,repairSources,multiModelSuffixes:Boolean(modelFetch.multiModelSuffixes),modelSuffixes:modelFetch.modelSuffixes||{},forceRefreshed:refresh,weightingByDate,independenceBudget:'one-budget-per-independence-group',localSkillStage:'weather-twin-on-device'},timezone:anchorResult?.timezone||'UTC'},200,{'cache-control':refresh?'no-store':'public, max-age=1200, stale-while-revalidate=21600'});
}

function widgetAstronomicalIsDay(time,daily,fallback=true){const stamp=String(time||''),date=stamp.slice(0,10),dates=Array.isArray(daily?.time)?daily.time.map(String):[],index=dates.indexOf(date),sunrise=index>=0?String(at(daily.sunrise,index)||''):'' ,sunset=index>=0?String(at(daily.sunset,index)||''):'';return sunrise&&sunset&&sunset>sunrise?stamp>=sunrise&&stamp<sunset:Boolean(fallback)}
function widgetClockSeconds(value){const match=String(value||'').match(/T(\d{2}):(\d{2})(?::(\d{2}))?/);return match?Number(match[1])*3600+Number(match[2])*60+Number(match[3]||0):NaN}
function widgetDaylightSeconds(daily,index){const sunrise=widgetClockSeconds(at(daily.sunrise,index)),sunset=widgetClockSeconds(at(daily.sunset,index));if(Number.isFinite(sunrise)&&Number.isFinite(sunset)){const duration=sunset>=sunrise?sunset-sunrise:sunset+86400-sunrise;if(duration>0)return Math.min(86400,duration)}return 12*3600}
function widgetIntervalDaylightSeconds(time,daily,intervalSeconds){const stamp=String(time||''),date=stamp.slice(0,10),dates=Array.isArray(daily?.time)?daily.time.map(String):[],index=dates.indexOf(date),end=widgetClockSeconds(stamp),sunrise=index>=0?widgetClockSeconds(at(daily.sunrise,index)):NaN,sunset=index>=0?widgetClockSeconds(at(daily.sunset,index)):NaN;if(!Number.isFinite(end)||!Number.isFinite(sunrise)||!Number.isFinite(sunset)||sunset<=sunrise)return undefined;const start=end-Math.max(60,intervalSeconds);return Math.max(0,Math.min(end,sunset)-Math.max(start,sunrise))}
function widgetSunshineSeconds(value,cap){const parsed=typeof value==='number'?value:typeof value==='string'&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(value.trim())?Number(value):NaN;return Number.isFinite(parsed)?clamp(parsed,0,cap):null}
function coherentWidgetSunshineSeconds(value,cap,context={}){const raw=widgetSunshineSeconds(value,cap);if(raw===null)return null;const explicitDaylight=number(context.daylightSeconds),solarCap=Number.isFinite(explicitDaylight)?clamp(explicitDaylight,0,cap):context.isDay===false?0:cap;if(solarCap<=0)return 0;const code=Math.round(number(context.code)??-1),cloud=number(context.cloud),lowCloud=number(context.lowCloud),probability=number(context.probability),precipitation=Math.max(0,number(context.precipitation)??0),rain=Math.max(0,number(context.rain)??0),showers=Math.max(0,number(context.showers)??0),snowfall=Math.max(0,number(context.snowfall)??0),wetAmount=Math.max(precipitation,rain+showers,snowfall),showery=[80,81,82,83,84,85,86,95,96,97,99].includes(code)||showers>=Math.max(.05,rain*.65),finish=fraction=>Math.min(raw,solarCap*fraction);if([45,48].includes(code)&&(cloud>=82||lowCloud>=72))return finish(1/12);if(code===3&&cloud>=88||cloud>=96&&lowCloud>=88)return finish(1/12);const stratiform=[51,53,55,56,57,61,63,65,66,67,68,69,71,73,75,77].includes(code),wetSupported=!Number.isFinite(probability)||probability>=30,skySupported=cloud>=75||lowCloud>=65||wetAmount>=.3;if(!showery&&stratiform&&wetAmount>=.05&&wetSupported&&skySupported)return finish(wetAmount>=1||cloud>=95||lowCloud>=90||[55,57,65,67,69,75].includes(code)?1/12:1/6);return Math.min(raw,solarCap)}
function widgetWeatherDescriptor(rawCode,isDay=true){const code=Math.round(number(rawCode)??3);if(code===0)return{condition:'Klar',symbolName:isDay?'sun.max.fill':'moon.stars.fill'};if(code<=2)return{condition:code===1?'Überwiegend klar':'Wolken und Sonne',symbolName:isDay?'cloud.sun.fill':'cloud.moon.fill'};if(code===3)return{condition:'Bedeckt',symbolName:'cloud.fill'};if([45,48].includes(code))return{condition:'Nebel',symbolName:'cloud.fog.fill'};if([56,57].includes(code))return{condition:'Gefrierender Sprühregen',symbolName:'cloud.sleet.fill'};if([66,67].includes(code))return{condition:'Gefrierender Regen',symbolName:'cloud.sleet.fill'};if([68,69].includes(code))return{condition:'Schneeregen',symbolName:'cloud.sleet.fill'};if([83,84].includes(code))return{condition:'Schneeregenschauer',symbolName:'cloud.sleet.fill'};if([51,53,55].includes(code))return{condition:'Sprühregen',symbolName:'cloud.drizzle.fill'};if([61,63,65].includes(code))return{condition:'Regen',symbolName:'cloud.rain.fill'};if([71,73,75,77].includes(code))return{condition:'Schnee',symbolName:'cloud.snow.fill'};if([80,81,82].includes(code))return{condition:'Schauer',symbolName:'cloud.heavyrain.fill'};if([85,86].includes(code))return{condition:'Schneeschauer',symbolName:'cloud.snow.fill'};if([95,96,97,99].includes(code))return{condition:'Gewitter',symbolName:'cloud.bolt.rain.fill'};return{condition:'Wolkig',symbolName:'cloud.fill'}}
function nativeWidgetTemperatureValue(...values){for(const value of values){const parsed=typeof value==='number'?value:typeof value==='string'&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(value.trim())?Number(value):NaN;if(Number.isFinite(parsed))return parsed}return null}
function widgetWindUnit(value){return['kn','kmh','ms','mph'].includes(String(value))?String(value):'kn'}
// The daily code is the provider's highest WMO number, so snow (71) hides freezing rain (66).
// Same rule as the app: freezing precipitation names the day from 0.01 mm or 30 %, only thunder leads.
function widgetDayWeatherCode(code,rows){
 if(code>=95)return code;
 const freezing=rows.filter(row=>[56,57,66,67].includes(Math.round(number(row.code)))&&((number(row.precipitation)??0)>=.01||(number(row.probability)??0)>=30)&&!((number(row.temperature)??-Infinity)>=3)).map(row=>Math.round(Number(row.code)));
 return freezing.length?Math.max(...freezing):code;
}
function nativeWidgetDailyPrecipitation(raw,probability,code,rain,showers,snowfall,leadHours){
 const signal=fusionDailyPrecipitation(raw,probability,code,rain,showers,snowfall,leadHours),precipitationAvailable=Number.isFinite(signal.precipitation),probabilityAvailable=Number.isFinite(signal.probability);
 // v1 keeps its numeric decoder fields. Zero is only a wire placeholder when
 // the additive availability flag is false; consumers must display no data.
 return{...signal,code:Number.isFinite(signal.code)?signal.code:3,precipitationAvailable,probabilityAvailable,precipitationSum:precipitationAvailable?signal.precipitation:0,precipitationProbabilityMax:probabilityAvailable?signal.probability:0};
}
// Native hourly feed: a missing amount or PoP must never enter probability-driven
// suppression. Keep the v1 numeric PoP field for old decoders, but carry its mask.
function nativeWidgetHourlyPrecipitation(rawValue,probabilityValue,codeValue,cloud,context={},availability={}){
 const amount=value=>typeof value==='number'&&Number.isFinite(value)&&value>=0?value:NaN;
 const precipitation=availability.precipitationAvailable===false?NaN:amount(rawValue),probability=availability.probabilityAvailable===false?NaN:fusionHourlyProbability(probabilityValue);
 const component=name=>availability.precipitationComponentsAvailable?.[name]===false?NaN:amount(context[name]);
 const rain=component('rain'),showers=component('showers'),snowfall=component('snowfall'),code=typeof codeValue==='number'&&Number.isFinite(codeValue)?Math.round(codeValue):3;
 const precipitationAvailable=Number.isFinite(precipitation),probabilityAvailable=Number.isFinite(probability);
 const signal=precipitationAvailable&&probabilityAvailable?reconcileForecastPrecipitation(precipitation,probability,code,cloud,{...context,rain:Number.isFinite(rain)?rain:0,showers:Number.isFinite(showers)?showers:0,snowfall:Number.isFinite(snowfall)?snowfall:0}):{precipitation,rain,showers,snowfall,probability,code,traceSuppressed:false};
 return{...signal,rain:Number.isFinite(rain)?signal.rain:NaN,showers:Number.isFinite(showers)?signal.showers:NaN,snowfall:Number.isFinite(snowfall)?signal.snowfall:NaN,precipitationAvailable,probabilityAvailable,precipitationProbability:probabilityAvailable?signal.probability:0};
}
async function nativeWidgetFeed(url,env){
 const lat=number(url.searchParams.get('lat')),lon=number(url.searchParams.get('lon')),elevation=number(url.searchParams.get('elevation')),unit=widgetWindUnit(url.searchParams.get('unit')),name=String(url.searchParams.get('name')||'MID-Standort').trim().slice(0,80)||'MID-Standort';
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return json({error:'gültige lat/lon erforderlich',schema:'mid.native.widget.v1',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 const query=new URLSearchParams({latitude:String(lat),longitude:String(lon),timezone:'auto',forecast_hours:'12',forecast_days:'5',models:'best_match',temperature_unit:'celsius',precipitation_unit:'mm',wind_speed_unit:unit,current:'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,rain,showers,snowfall,weather_code,cloud_cover,cloud_cover_low,cape,is_day,sunshine_duration,wind_speed_10m,wind_gusts_10m,wind_direction_10m',hourly:'temperature_2m,relative_humidity_2m,precipitation,precipitation_probability,rain,showers,snowfall,weather_code,cloud_cover,cloud_cover_low,cape,lifted_index,convective_inhibition,sunshine_duration,wind_speed_10m,wind_gusts_10m,wind_direction_10m,is_day',daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_hours,precipitation_probability_max,wind_gusts_10m_max,sunrise,sunset,sunshine_duration'});if(Number.isFinite(elevation))query.set('elevation',String(Math.max(-500,Math.min(9000,elevation))));
 const fusionUrl=new URL('https://mid.internal/?mode=forecast-fusion');fusionUrl.searchParams.set('lat',String(lat));fusionUrl.searchParams.set('lon',String(lon));if(Number.isFinite(elevation))fusionUrl.searchParams.set('elevation',String(elevation));const[response,fusionResponse]=await Promise.all([fetchWithDeadline(`${OPEN_METEO_FORECAST}?${query}`,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:900,cacheEverything:true}},14000),forecastFusionResponse(fusionUrl,env).catch(()=>null)]),body=await response.text();let payload={},fusion={};try{payload=JSON.parse(body)}catch{}if(!response.ok||payload?.error)return json({error:payload?.reason||payload?.error||`Open-Meteo HTTP ${response.status}`,schema:'mid.native.widget.v1',version:WORKER_VERSION},response.status>=500?502:response.status,{'cache-control':'no-store'});if(fusionResponse?.ok)try{fusion=await fusionResponse.json()}catch{}
 const current=payload?.current??{},hourly=payload?.hourly??{},daily=payload?.daily??{},fusionHours=Array.isArray(fusion?.weatherHours)?fusion.weatherHours:[],fusionDays=Array.isArray(fusion?.days)?fusion.days:[],fusionHourByTime=new Map(fusionHours.map(hour=>[String(hour?.time||''),hour])),fusionDayByDate=new Map(fusionDays.map(day=>[String(day?.date||''),day])),currentIsDay=widgetAstronomicalIsDay(current.time,daily,Number(current.is_day)===1),currentSignal=reconcileForecastPrecipitation(current.precipitation,100,current.weather_code,current.cloud_cover,{rain:current.rain,showers:current.showers,snowfall:current.snowfall,lowCloud:current.cloud_cover_low,humidity:current.relative_humidity_2m,cape:current.cape,isDay:currentIsDay,observed:true}),currentDescriptor=widgetWeatherDescriptor(currentSignal.code,currentIsDay),hourTimes=Array.isArray(hourly.time)?hourly.time:[],dayTimes=Array.isArray(daily.time)?daily.time:[],generatedAt=new Date().toISOString(),expiresAt=new Date(Date.now()+30*60000).toISOString();
 const hourRows=hourTimes.slice(0,12).map((time,index)=>{const fused=fusionHourByTime.get(String(time)),isDay=widgetAstronomicalIsDay(time,daily,Number(at(hourly.is_day,index))===1),rawSignal=nativeWidgetHourlyPrecipitation(at(hourly.precipitation,index),at(hourly.precipitation_probability,index),at(hourly.weather_code,index),at(hourly.cloud_cover,index),{rain:at(hourly.rain,index),showers:at(hourly.showers,index),snowfall:at(hourly.snowfall,index),lowCloud:at(hourly.cloud_cover_low,index),humidity:at(hourly.relative_humidity_2m,index),cape:at(hourly.cape,index),liftedIndex:at(hourly.lifted_index,index),convectiveInhibition:at(hourly.convective_inhibition,index),sunshineDuration:at(hourly.sunshine_duration,index),isDay,leadHours:index}),signal=fused?nativeWidgetHourlyPrecipitation(fused.precipitation,fused.probability,fused.code,fused.cloud,{rain:fused.rain,showers:fused.showers,snowfall:fused.snowfall,lowCloud:fused.lowCloud,humidity:fused.humidity,cape:fused.cape,liftedIndex:fused.liftedIndex,convectiveInhibition:fused.convectiveInhibition,sunshineDuration:fused.sunshineDuration,isDay,leadHours:index},fused):rawSignal,descriptor=widgetWeatherDescriptor(signal.code,isDay),rawWind=number(at(hourly.wind_speed_10m,index))??0,rawGust=number(at(hourly.wind_gusts_10m,index)),convertKn=value=>unit==='kn'?value:unit==='kmh'?value*1.852:unit==='ms'?value*.514444:value*1.15078,windSpeed=fused&&Number.isFinite(number(fused.wind))?convertKn(Number(fused.wind)):rawWind,canonicalGust=fused&&Number.isFinite(number(fused.gust))?convertKn(Number(fused.gust)):rawGust,sunshineDurationSeconds=coherentWidgetSunshineSeconds(fused?.sunshineDuration??at(hourly.sunshine_duration,index),3600,{isDay,daylightSeconds:widgetIntervalDaylightSeconds(time,daily,3600),code:signal.code,precipitation:signal.precipitation,rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall,probability:signal.probability,cloud:fused?.cloud??at(hourly.cloud_cover,index),lowCloud:fused?.lowCloud??at(hourly.cloud_cover_low,index)});const temperature=nativeWidgetTemperatureValue(fused?.temperature,at(hourly.temperature_2m,index));return{time:String(time),temperature:temperature??0,temperatureAvailable:temperature!==null,precipitation:signal.precipitation,precipitationAvailable:signal.precipitationAvailable,rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall,precipitationProbability:signal.precipitationProbability,probabilityAvailable:signal.probabilityAvailable,weatherCode:signal.code,condition:descriptor.condition,symbolName:descriptor.symbolName,windSpeed,windGust:Number.isFinite(canonicalGust)?Math.max(windSpeed,canonicalGust):windSpeed,windDirection:((number(fused?.direction)??number(at(hourly.wind_direction_10m,index))??0)%360+360)%360,sunshineDurationSeconds,isDay}});
 const dayRows=dayTimes.slice(0,5).map((date,index)=>{
  const candidate=fusionDayByDate.get(String(date)),fused=fusion.active&&candidate?.applied&&candidate.confidence>=48&&typeof candidate.precipitation==='number'&&Number.isFinite(candidate.precipitation)&&candidate.precipitation>=0?candidate:undefined;
  const dayHours=(fusionHours.length?fusionHours:hourTimes.map((time,row)=>({time,code:at(hourly.weather_code,row),precipitation:at(hourly.precipitation,row),probability:at(hourly.precipitation_probability,row),temperature:at(hourly.temperature_2m,row)}))).filter(hour=>String(hour?.time||'').slice(0,10)===String(date));
  const signal=nativeWidgetDailyPrecipitation(fused?.precipitation??at(daily.precipitation_sum,index),fused?.probability??at(daily.precipitation_probability_max,index),fused?.code??at(daily.weather_code,index),fused?.rain??at(daily.rain_sum,index),fused?.showers??at(daily.showers_sum,index),fused?.snowfall??at(daily.snowfall_sum,index),(index+.5)*24);signal.code=widgetDayWeatherCode(signal.code,dayHours);
  const descriptor=widgetWeatherDescriptor(signal.code,true),sunshineDurationSeconds=widgetSunshineSeconds(at(daily.sunshine_duration,index),widgetDaylightSeconds(daily,index)),rawGust=Math.max(0,number(at(daily.wind_gusts_10m_max,index))??0),canonicalGust=Number.isFinite(number(fused?.gust))?(unit==='kn'?Number(fused.gust):unit==='kmh'?Number(fused.gust)*1.852:unit==='ms'?Number(fused.gust)*.514444:Number(fused.gust)*1.15078):rawGust;
  const temperatureMax=nativeWidgetTemperatureValue(fused?.max,at(daily.temperature_2m_max,index)),temperatureMin=nativeWidgetTemperatureValue(fused?.min,at(daily.temperature_2m_min,index));return{date:String(date),temperatureMax:temperatureMax??0,temperatureMaxAvailable:temperatureMax!==null,temperatureMin:temperatureMin??0,temperatureMinAvailable:temperatureMin!==null,precipitationSum:signal.precipitationSum,precipitationAvailable:signal.precipitationAvailable,rainSum:signal.rain,showersSum:signal.showers,snowfallSum:signal.snowfall,precipitationHours:Number.isFinite(number(fused?.precipitationHours))?Math.max(0,Number(fused.precipitationHours)):Math.max(0,number(at(daily.precipitation_hours,index))??0),precipitationProbabilityMax:signal.precipitationProbabilityMax,probabilityAvailable:signal.probabilityAvailable,weatherCode:signal.code,condition:descriptor.condition,symbolName:descriptor.symbolName,windGustMax:canonicalGust,sunshineDurationSeconds,sunrise:at(daily.sunrise,index)?String(at(daily.sunrise,index)):undefined,sunset:at(daily.sunset,index)?String(at(daily.sunset,index)):undefined};
 });
 const currentTemperature=nativeWidgetTemperatureValue(current.temperature_2m),currentApparentTemperature=nativeWidgetTemperatureValue(current.apparent_temperature),currentWind=number(current.wind_speed_10m)??0,currentRawGust=number(current.wind_gusts_10m);
 return json({schema:'mid.native.widget.v1',version:WORKER_VERSION,generatedAt,expiresAt,location:{name,latitude:lat,longitude:lon,elevation:Number.isFinite(number(payload?.elevation))?number(payload.elevation):elevation,timezone:String(payload?.timezone||url.searchParams.get('timezone')||'UTC')},units:{temperature:'°C',precipitation:'mm',wind:unit,sunshineDuration:'s'},current:{time:String(current.time||generatedAt),temperature:currentTemperature??0,temperatureAvailable:currentTemperature!==null,apparentTemperature:currentApparentTemperature??currentTemperature??0,apparentTemperatureAvailable:currentApparentTemperature!==null,precipitation:currentSignal.precipitation,rain:currentSignal.rain,showers:currentSignal.showers,snowfall:currentSignal.snowfall,weatherCode:currentSignal.code,condition:currentDescriptor.condition,symbolName:currentDescriptor.symbolName,windSpeed:currentWind,windGust:Number.isFinite(currentRawGust)?Math.max(currentWind,currentRawGust):currentWind,windDirection:((number(current.wind_direction_10m)??0)%360+360)%360,sunshineDurationSeconds:coherentWidgetSunshineSeconds(current.sunshine_duration,Math.max(60,number(current.interval)??900),{isDay:currentIsDay,daylightSeconds:widgetIntervalDaylightSeconds(current.time,daily,Math.max(60,number(current.interval)??900)),code:currentSignal.code,precipitation:currentSignal.precipitation,rain:currentSignal.rain,showers:currentSignal.showers,snowfall:currentSignal.snowfall,probability:100,cloud:current.cloud_cover,lowCloud:current.cloud_cover_low}),isDay:currentIsDay},hourly:hourRows,daily:dayRows,source:{provider:fusionHours.length?'MID Forecast Fusion · Open-Meteo':'Open-Meteo',model:fusionHours.length?'Kanonische MID-Ortsprognose':'Best Match',license:'Open-Meteo / jeweilige Modelldaten-Attribution'}},200,{'cache-control':'public, max-age=600, stale-while-revalidate=300'});
}
function openMeteoQuotaResetAt(headers,now=Date.now()){
 const read=name=>{const value=headers.get(name)?.trim();if(!value||!/^\d+(?:\.\d+)?$/.test(value))return NaN;const number=Number(value);return Number.isFinite(number)?number:NaN};
 const limit=read('x-ratelimit-limit'),remaining=read('x-ratelimit-remaining'),window=read('x-ratelimit-window'),reset=read('x-ratelimit-reset'),costText=headers.get('x-ratelimit-cost');
 if(!Number.isFinite(now)||!(limit>0)||remaining!==0||![60,3600,86400].includes(window)||!Number.isInteger(reset))return 0;
 if(costText!==null&&!Number.isFinite(read('x-ratelimit-cost')))return 0;
 const retryAt=reset*1000;
 return retryAt>now&&retryAt-now<=Math.min(86400000,window*1000+1000)?retryAt:0;
}
const openMeteoQuotaCooldownByOrigin=new Map();
function openMeteoQuotaOrigin(input){try{const url=new URL(typeof input==='string'?input:input.url||String(input));return /^\/(?:v1)\//.test(url.pathname)&&/^(?:api|ensemble-api|archive-api|historical-forecast-api|previous-runs-api|single-runs-api|marine-api|climate-api|seasonal-api|satellite-api)\.open-meteo\.com$/.test(url.hostname)?url.origin:null}catch{return null}}
function rememberOpenMeteoQuota(response,origin,now=Date.now()){
 if(!origin)return;
 let retryAt=openMeteoQuotaResetAt(response.headers,now);
 if(response.status===429){const value=response.headers.get('retry-after')?.trim(),seconds=value&&/^\d+(?:\.\d+)?$/.test(value)?Number(value):NaN,stamp=Number.isFinite(seconds)?now+seconds*1000:Date.parse(value||'');retryAt=Math.max(retryAt,Number.isFinite(stamp)&&stamp>now?Math.min(now+86400000,stamp):now+8000)}
 if(retryAt>now)openMeteoQuotaCooldownByOrigin.set(origin,Math.max(openMeteoQuotaCooldownByOrigin.get(origin)||0,retryAt));
}
async function fetchWithDeadline(input,init={},timeoutMs=7000){
 const origin=openMeteoQuotaOrigin(input),now=Date.now(),retryAt=origin?openMeteoQuotaCooldownByOrigin.get(origin)||0:0;
 if(retryAt>now)return new Response(JSON.stringify({error:true,reason:'Open-Meteo rate limit: Kontingent vorübergehend erschöpft.'}),{status:429,headers:{'content-type':'application/json','cache-control':'no-store','retry-after':String(Math.ceil((retryAt-now)/1000))}});
 if(origin)openMeteoQuotaCooldownByOrigin.delete(origin);
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort('timeout'),timeoutMs);
 try{const response=await fetch(input,{...init,signal:controller.signal});rememberOpenMeteoQuota(response,origin);return response}finally{clearTimeout(timer)}
}


const CFSV2_SEASONAL_ROOT='https://www.cpc.ncep.noaa.gov/products/CFSv2';
const CFSV2_GROUPS=['dataInd1','dataInd2','dataInd3'];
const NC_DIMENSION=10,NC_VARIABLE=11,NC_ATTRIBUTE=12;
function ncPad4(value){return(value+3)&~3}
function ncTypeSize(type){return type===1||type===2?1:type===3?2:type===4||type===5?4:type===6?8:0}
function ncString(view,state){const length=view.getUint32(state.offset,false);state.offset+=4;const bytes=new Uint8Array(view.buffer,view.byteOffset+state.offset,length);state.offset+=ncPad4(length);return new TextDecoder().decode(bytes)}
function ncReadScalar(view,offset,type){if(type===1)return view.getInt8(offset);if(type===2)return view.getUint8(offset);if(type===3)return view.getInt16(offset,false);if(type===4)return view.getInt32(offset,false);if(type===5)return view.getFloat32(offset,false);if(type===6)return view.getFloat64(offset,false);return NaN}
function ncAttributeList(view,state){const tag=view.getUint32(state.offset,false);state.offset+=4;if(tag===0){state.offset+=4;return{}}if(tag!==NC_ATTRIBUTE)throw new Error(`NetCDF Attribut-Tag ${tag} unbekannt`);const count=view.getUint32(state.offset,false);state.offset+=4;const attrs={};for(let i=0;i<count;i++){const name=ncString(view,state),type=view.getUint32(state.offset,false),length=view.getUint32(state.offset+4,false);state.offset+=8;const size=ncTypeSize(type);if(!size)throw new Error(`NetCDF Attributtyp ${type} nicht unterstützt`);if(type===2){const bytes=new Uint8Array(view.buffer,view.byteOffset+state.offset,length);attrs[name]=new TextDecoder().decode(bytes).replace(/\0+$/,'')}else{const values=[];for(let j=0;j<length;j++)values.push(ncReadScalar(view,state.offset+j*size,type));attrs[name]=length===1?values[0]:values}state.offset+=ncPad4(length*size)}return attrs}
function parseNetcdfClassic(buffer){const view=new DataView(buffer);if(view.byteLength<32||view.getUint8(0)!==67||view.getUint8(1)!==68||view.getUint8(2)!==70)throw new Error('CFSv2-Datei ist kein NetCDF');const version=view.getUint8(3);if(version!==1&&version!==2)throw new Error(`NetCDF-Version ${version} nicht unterstützt`);const state={offset:8};const dimensions=[];const dimTag=view.getUint32(state.offset,false);state.offset+=4;if(dimTag===0)state.offset+=4;else{if(dimTag!==NC_DIMENSION)throw new Error('NetCDF Dimensionsliste ungültig');const count=view.getUint32(state.offset,false);state.offset+=4;for(let i=0;i<count;i++)dimensions.push({name:ncString(view,state),length:view.getUint32(state.offset,false)}),state.offset+=4}ncAttributeList(view,state);const varTag=view.getUint32(state.offset,false);state.offset+=4;const variables={};if(varTag===0)state.offset+=4;else{if(varTag!==NC_VARIABLE)throw new Error('NetCDF Variablenliste ungültig');const count=view.getUint32(state.offset,false);state.offset+=4;for(let i=0;i<count;i++){const name=ncString(view,state),ndims=view.getUint32(state.offset,false);state.offset+=4,dimids=[];for(let j=0;j<ndims;j++){dimids.push(view.getUint32(state.offset,false));state.offset+=4}const attrs=ncAttributeList(view,state),type=view.getUint32(state.offset,false),vsize=view.getUint32(state.offset+4,false);state.offset+=8;let begin;if(version===1){begin=view.getUint32(state.offset,false);state.offset+=4}else{const high=view.getUint32(state.offset,false),low=view.getUint32(state.offset+4,false);begin=high*4294967296+low;state.offset+=8}variables[name]={name,dimids,attrs,type,vsize,begin}}}return{view,dimensions,variables}}
function ncVariableValues(parsed,variable){const size=ncTypeSize(variable.type),length=variable.dimids.reduce((product,id)=>product*Math.max(1,parsed.dimensions[id]?.length||1),1),values=[];for(let i=0;i<length;i++)values.push(ncReadScalar(parsed.view,variable.begin+i*size,variable.type));return values}
function ncValid(value,attrs){const fill=Number(attrs?._FillValue),missing=Number(attrs?.missing_value);if(!Number.isFinite(value)||Number.isFinite(fill)&&Math.abs(value-fill)<1e-6||Number.isFinite(missing)&&Math.abs(value-missing)<1e-6||Math.abs(value)>1e30)return NaN;const scale=Number(attrs?.scale_factor),offset=Number(attrs?.add_offset);return value*(Number.isFinite(scale)?scale:1)+(Number.isFinite(offset)?offset:0)}
function ncNearestIndex(values,target,circular=false){let best=0,distance=Infinity;for(let i=0;i<values.length;i++){const raw=Number(values[i]);if(!Number.isFinite(raw))continue;let delta=Math.abs(raw-target);if(circular)delta=Math.min(delta,360-delta);if(delta<distance){distance=delta;best=i}}return best}
function ncTimeIso(value,units,index){const text=String(units||''),match=text.match(/(days|hours)\s+since\s+(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}(?::\d{2})?))?/i);if(match){const base=Date.parse(`${match[2]}T${match[3]||'00:00:00'}Z`),mult=/hours/i.test(match[1])?3600000:86400000;if(Number.isFinite(base)&&Number.isFinite(value))return new Date(base+Number(value)*mult).toISOString().slice(0,10)}const now=new Date(),date=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()+index,1));return date.toISOString().slice(0,10)}
function cfsv2PointFromNetcdf(buffer,lat,lon){const parsed=parseNetcdfClassic(buffer),vars=parsed.variables,find=name=>Object.values(vars).find(variable=>String(variable.name).toLowerCase()===name.toLowerCase()),lonVar=find('lon')||find('longitude'),latVar=find('lat')||find('latitude'),timeVar=find('time'),anom=find('anom');if(!lonVar||!latVar||!timeVar||!anom)throw new Error('CFSv2 NetCDF enthält nicht LON/LAT/TIME/anom');const lons=ncVariableValues(parsed,lonVar),lats=ncVariableValues(parsed,latVar),times=ncVariableValues(parsed,timeVar),targetLon=((lon%360)+360)%360,lonIndex=ncNearestIndex(lons,targetLon,true),latIndex=ncNearestIndex(lats,lat,false),dimNames=anom.dimids.map(id=>String(parsed.dimensions[id]?.name||'').toLowerCase()),dimLengths=anom.dimids.map(id=>Math.max(1,parsed.dimensions[id]?.length||1)),values=[];for(let timeIndex=0;timeIndex<times.length;timeIndex++){const indices=dimNames.map(name=>name.includes('lon')?lonIndex:name.includes('lat')?latIndex:name.includes('time')?timeIndex:0);let linear=0;for(let i=0;i<indices.length;i++)linear=linear*dimLengths[i]+indices[i];const size=ncTypeSize(anom.type),raw=ncReadScalar(parsed.view,anom.begin+linear*size,anom.type),value=ncValid(raw,anom.attrs);values.push({date:ncTimeIso(times[timeIndex],timeVar.attrs?.units,timeIndex),value:Number.isFinite(value)?value:null})}return{latitude:Number(lats[latIndex]),longitude:Number(lons[lonIndex])>180?Number(lons[lonIndex])-360:Number(lons[lonIndex]),values,units:String(anom.attrs?.units||'')}}
function ncPointRangePlan(buffer,lat,lon){const parsed=parseNetcdfClassic(buffer),vars=parsed.variables,find=name=>Object.values(vars).find(variable=>String(variable.name).toLowerCase()===name.toLowerCase()),lonVar=find('lon')||find('longitude'),latVar=find('lat')||find('latitude'),timeVar=find('time'),anom=find('anom');if(!lonVar||!latVar||!timeVar||!anom)throw new Error('NMME NetCDF enthält nicht LON/LAT/TIME/anom');for(const variable of[lonVar,latVar,timeVar]){const size=ncTypeSize(variable.type),length=variable.dimids.reduce((product,id)=>product*Math.max(1,parsed.dimensions[id]?.length||1),1);if(variable.begin+length*size>parsed.view.byteLength)throw new Error('NMME Koordinaten liegen außerhalb des Header-Range')}const lons=ncVariableValues(parsed,lonVar),lats=ncVariableValues(parsed,latVar),times=ncVariableValues(parsed,timeVar),targetLon=((lon%360)+360)%360,lonIndex=ncNearestIndex(lons,targetLon,true),latIndex=ncNearestIndex(lats,lat,false),dimNames=anom.dimids.map(id=>String(parsed.dimensions[id]?.name||'').toLowerCase()),dimLengths=anom.dimids.map(id=>Math.max(1,parsed.dimensions[id]?.length||1)),size=ncTypeSize(anom.type),ranges=[];for(let timeIndex=0;timeIndex<times.length;timeIndex++){const indices=dimNames.map(name=>name.includes('lon')?lonIndex:name.includes('lat')?latIndex:name.includes('time')?timeIndex:0);let linear=0;for(let i=0;i<indices.length;i++)linear=linear*dimLengths[i]+indices[i];const start=anom.begin+linear*size;ranges.push({timeIndex,start,end:start+size-1,date:ncTimeIso(times[timeIndex],timeVar.attrs?.units,timeIndex)})}return{latitude:Number(lats[latIndex]),longitude:Number(lons[lonIndex])>180?Number(lons[lonIndex])-360:Number(lons[lonIndex]),ranges,type:anom.type,attrs:anom.attrs,units:String(anom.attrs?.units||'')}}
function bytesIndexOf(haystack,needle,start=0){outer:for(let i=start;i<=haystack.length-needle.length;i++){for(let j=0;j<needle.length;j++)if(haystack[i+j]!==needle[j])continue outer;return i}return-1}
function parseMultipartByteRanges(buffer,contentType){const boundaryMatch=String(contentType||'').match(/boundary=(?:\"([^\"]+)\"|([^;\s]+))/i);if(!boundaryMatch)return new Map();const boundary=new TextEncoder().encode(`--${boundaryMatch[1]||boundaryMatch[2]}`),bytes=new Uint8Array(buffer),decoder=new TextDecoder(),crlfcrlf=new Uint8Array([13,10,13,10]),parts=new Map();let cursor=bytesIndexOf(bytes,boundary,0);while(cursor>=0){const next=bytesIndexOf(bytes,boundary,cursor+boundary.length);if(next<0)break;const headerStart=cursor+boundary.length+(bytes[cursor+boundary.length]===13&&bytes[cursor+boundary.length+1]===10?2:0),headerEnd=bytesIndexOf(bytes,crlfcrlf,headerStart);if(headerEnd>0&&headerEnd<next){const header=decoder.decode(bytes.slice(headerStart,headerEnd)),range=header.match(/content-range:\s*bytes\s+(\d+)-(\d+)\//i);if(range){const bodyStart=headerEnd+4,bodyEnd=next>=2&&bytes[next-2]===13&&bytes[next-1]===10?next-2:next;parts.set(Number(range[1]),bytes.slice(bodyStart,bodyEnd))}}cursor=next}return parts}
async function fetchNetcdfPointRanges(source,lat,lon,seasonalTtl){const baseHeaders={Accept:'application/x-netcdf,application/octet-stream,*/*','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf={cacheTtl:seasonalTtl,cacheEverything:true},headerResponse=await fetchWithDeadline(source,{headers:{...baseHeaders,Range:'bytes=0-262143'},cf},12000);if(!headerResponse.ok)throw new Error(`NMME Range-Header HTTP ${headerResponse.status}`);const headerBuffer=await headerResponse.arrayBuffer();if(headerResponse.status===200)return cfsv2PointFromNetcdf(headerBuffer,lat,lon);let plan;try{plan=ncPointRangePlan(headerBuffer,lat,lon)}catch{const full=await fetchWithDeadline(source,{headers:baseHeaders,cf},18000);if(!full.ok)throw new Error(`NMME Vollfallback HTTP ${full.status}`);return cfsv2PointFromNetcdf(await full.arrayBuffer(),lat,lon)}if(!plan.ranges.length)return{latitude:plan.latitude,longitude:plan.longitude,values:[],units:plan.units};const rangeHeader=`bytes=${plan.ranges.map(range=>`${range.start}-${range.end}`).join(',')}`,valuesResponse=await fetchWithDeadline(source,{headers:{...baseHeaders,Range:rangeHeader},cf},12000);if(!valuesResponse.ok)throw new Error(`NMME Multi-Range HTTP ${valuesResponse.status}`);const valuesBuffer=await valuesResponse.arrayBuffer();if(valuesResponse.status===200)return cfsv2PointFromNetcdf(valuesBuffer,lat,lon);const parts=parseMultipartByteRanges(valuesBuffer,valuesResponse.headers.get('content-type')),values=plan.ranges.map(range=>{const bytes=parts.get(range.start);if(!bytes||bytes.byteLength<ncTypeSize(plan.type))return{date:range.date,value:null};const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),raw=ncReadScalar(view,0,plan.type),value=ncValid(raw,plan.attrs);return{date:range.date,value:Number.isFinite(value)?value:null}});if(values.every(row=>row.value===null)){const full=await fetchWithDeadline(source,{headers:baseHeaders,cf},18000);if(!full.ok)throw new Error(`NMME Multi-Range-Fallback HTTP ${full.status}`);return cfsv2PointFromNetcdf(await full.arrayBuffer(),lat,lon)}return{latitude:plan.latitude,longitude:plan.longitude,values,units:plan.units}}


const NMME_ENSMEAN_ROOT='https://ftp.cpc.ncep.noaa.gov/NMME/realtime_anom/ENSMEAN/';
function nmmeModelLabel(id){const raw=String(id||'');if(/CFSv2/i.test(raw))return'NCEP CFSv2';if(/CanESM5/i.test(raw))return'ECCC CanESM5';if(/GEM5\.2.*NEMO/i.test(raw))return'ECCC GEM5.2-NEMO';if(/NASA.*GEOS|GEOS5v2/i.test(raw))return'NASA GEOS-S2S-2';if(/NCAR.*CCSM4/i.test(raw))return'NCAR CCSM4';if(/NCAR.*CESM1/i.test(raw))return'NCAR CESM1';if(/GFDL.*SPEAR/i.test(raw))return'NOAA GFDL SPEAR';return raw.replace(/_/g,' ').trim()}
async function settleWithConcurrency(items,limit,task){const results=new Array(items.length);let cursor=0;async function run(){for(;;){const index=cursor++;if(index>=items.length)return;try{results[index]={status:'fulfilled',value:await task(items[index],index)}}catch(reason){results[index]={status:'rejected',reason}}}}await Promise.all(Array.from({length:Math.min(Math.max(1,limit),items.length)},()=>run()));return results}
async function nmmeLatestSeasonalModels(lat,lon,refresh=false){const seasonalTtl=refresh?0:21600;const parent=await fetchWithDeadline(NMME_ENSMEAN_ROOT,{headers:{Accept:'text/html','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:seasonalTtl,cacheEverything:true}},12000);if(!parent.ok)throw new Error(`NOAA NMME Index HTTP ${parent.status}`);const parentHtml=await parent.text(),runs=[...parentHtml.matchAll(/href=["']?(20\d{8})\/["']?/gi)].map(match=>match[1]).sort();if(!runs.length)throw new Error('NOAA NMME ohne aktuellen ENSMEAN-Lauf');const run=runs.at(-1),month=run.slice(0,6),directory=`${NMME_ENSMEAN_ROOT}${run}/`,indexResponse=await fetchWithDeadline(directory,{headers:{Accept:'text/html','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:seasonalTtl,cacheEverything:true}},12000);if(!indexResponse.ok)throw new Error(`NOAA NMME ${run} HTTP ${indexResponse.status}`);const html=await indexResponse.text(),tempFiles=[...html.matchAll(/href=["']?([^"'<>\s]+\.tmp2m\.\d{6}\.ENSMEAN\.anom\.nc)["']?/gi)].map(match=>match[1]),models=[];for(const tempFile of tempFiles){const model=tempFile.split('.tmp2m.')[0];if(!model||/^ENSMEAN$/i.test(model))continue;const precipFile=`${model}.prate.${month}.ENSMEAN.anom.nc`;if(html.includes(precipFile))models.push({id:model,tempFile,precipFile})}const selected=models,settled=await settleWithConcurrency(selected,3,async model=>{const [temperature,precipitation]=await Promise.all([fetchNetcdfPointRanges(`${directory}${model.tempFile}`,lat,lon,seasonalTtl),fetchNetcdfPointRanges(`${directory}${model.precipFile}`,lat,lon,seasonalTtl)]),dates=[...new Set([...temperature.values,...precipitation.values].map(row=>row.date))].sort();return{id:model.id,label:nmmeModelLabel(model.id),temperatureUnits:temperature.units,precipitationUnits:precipitation.units,gridPoint:{latitude:temperature.latitude,longitude:temperature.longitude},months:dates.map(date=>({date,temperatureAnomaly:temperature.values.find(row=>row.date===date)?.value??null,precipitationAnomaly:precipitation.values.find(row=>row.date===date)?.value??null}))}}),rows=settled.flatMap(result=>result.status==='fulfilled'?[result.value]:[]);if(!rows.length)throw new Error(`NOAA NMME ${run} ohne lesbare Modelle`);return{run,models:rows}}

async function cfsv2SeasonalPoint(request){const url=new URL(request.url),lat=Number(url.searchParams.get('lat')),lon=Number(url.searchParams.get('lon')),refresh=url.searchParams.get('refresh')==='1',seasonalTtl=refresh?0:21600;if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return json({error:'Gültige lat/lon erforderlich.',version:WORKER_VERSION},400,{'cache-control':'no-store'});const nmme=await nmmeLatestSeasonalModels(lat,lon,refresh).catch(()=>null);if(nmme?.models?.length)return json({provider:'NOAA CPC',model:'NMME ENSMEAN',nmmeRun:nmme.run,nmmeModels:nmme.models,groups:[],generatedAt:new Date().toISOString(),source:'NOAA CPC NMME ENSMEAN monthly spatial anomaly NetCDF · sparse HTTP Multi-Range point extraction',version:WORKER_VERSION},200,{'cache-control':refresh?'no-store':'public, max-age=21600, stale-while-revalidate=21600'});const jobs=[];for(const group of CFSV2_GROUPS)for(const kind of['temperature','precipitation']){const file=kind==='temperature'?'glbT2mMon.nc':'glbPrecMon.nc',source=`${CFSV2_SEASONAL_ROOT}/${group}/${file}`;jobs.push((async()=>{const response=await fetchWithDeadline(source,{headers:{Accept:'application/x-netcdf,application/octet-stream,*/*','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:seasonalTtl,cacheEverything:true}},18000);if(!response.ok)throw new Error(`NOAA CFSv2 ${group} ${kind} HTTP ${response.status}`);return{group,kind,point:cfsv2PointFromNetcdf(await response.arrayBuffer(),lat,lon)}})())}const settled=await Promise.allSettled(jobs),rows=settled.filter(row=>row.status==='fulfilled').map(row=>row.value);if(!rows.length)return json({error:'NOAA CFSv2 Monatsanomalien derzeit nicht verfügbar.',version:WORKER_VERSION},502,{'cache-control':'no-store'});const groups=CFSV2_GROUPS.map(group=>{const temperature=rows.find(row=>row.group===group&&row.kind==='temperature')?.point,precipitation=rows.find(row=>row.group===group&&row.kind==='precipitation')?.point;if(!temperature&&!precipitation)return null;const dates=[...(temperature?.values||[]),...(precipitation?.values||[])].map(row=>row.date),unique=[...new Set(dates)].sort();return{id:group,temperatureUnits:temperature?.units||'',precipitationUnits:precipitation?.units||'',months:unique.map(date=>({date,temperatureAnomaly:temperature?.values.find(row=>row.date===date)?.value??null,precipitationAnomaly:precipitation?.values.find(row=>row.date===date)?.value??null})),gridPoint:{latitude:temperature?.latitude??precipitation?.latitude,longitude:temperature?.longitude??precipitation?.longitude}}}).filter(Boolean);return json({provider:'NOAA CPC',model:'NMME + CFSv2',nmmeRun:nmme?.run,nmmeModels:nmme?.models||[],groups,generatedAt:new Date().toISOString(),source:'NOAA CPC NMME ENSMEAN + CFSv2 monthly spatial anomaly NetCDF',version:WORKER_VERSION},200,{'cache-control':refresh?'no-store':'public, max-age=21600, stale-while-revalidate=21600'})}
function decodeXml(value=''){return String(value).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#39;/g,"'").replace(/&amp;/g,'&')}
function cleanText(value=''){return decodeXml(value).replace(/<br\s*\/?\s*>/gi,'\n').replace(/<[^>]+>/g,' ').replace(/\r/g,'').replace(/[ \t]+/g,' ').replace(/\n\s+/g,'\n').trim()}
function blocks(xml,tag){const re=new RegExp(`<(?:(?:\\w+):)?${tag}\\b[^>]*>([\\s\\S]*?)<\\/(?:(?:\\w+):)?${tag}>`,'gi');return[...String(xml).matchAll(re)].map(m=>m[1])}
function tagValues(xml,tag){const re=new RegExp(`<(?:(?:\\w+):)?${tag}\\b[^>]*>([\\s\\S]*?)<\\/(?:(?:\\w+):)?${tag}>`,'gi');return[...String(xml).matchAll(re)].map(m=>cleanText(m[1])).filter(Boolean)}
function tagValue(xml,tag){return tagValues(xml,tag)[0]||''}
function attrValues(xml,tag,attr){const re=new RegExp(`<(?:(?:\\w+):)?${tag}\\b[^>]*\\b${attr}=["']([^"']+)["'][^>]*>`,'gi');return[...String(xml).matchAll(re)].map(m=>decodeXml(m[1])).filter(Boolean)}
function safeDate(v){if(v===null||v===undefined||v==='')return undefined;let raw=v;if(typeof raw==='string'&&/^\d{10,13}$/.test(raw.trim()))raw=Number(raw);if(typeof raw==='number'&&Number.isFinite(raw))raw=raw<1e12?raw*1000:raw;const d=new Date(raw);return Number.isFinite(d.getTime())?d.toISOString():undefined}
function normalize(value=''){return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function directCountryCode(value=''){
 const raw=String(value||'').trim();if(!raw)return'';const upper=raw.toUpperCase();if(/^[A-Z]{2}$/.test(upper))return upper==='UK'?'GB':upper;
 const key=normalize(raw).toUpperCase();return COUNTRY_ALIASES[key]||COUNTRY_ALIASES[key.replace(/ /g,'')]||'';
}
function namedCountryHeuristic(name='',region=''){
 const text=normalize(`${name} ${region}`);
 if(/cagliari|sardegna|sardinia|sardinien|italia|italien|italy/.test(text))return'IT';
 return'';
}
function coordinateCountryFallback(lat,lon){
 // Nur konservative Rückfälle: breite Länder-Rechtecke würden Grenzregionen falsch zuordnen.
 if(lat>=38.75&&lat<=41.4&&lon>=8.0&&lon<=9.95)return'IT'; // Sardinien
 if(lat>=24&&lat<=50&&lon>=-125&&lon<=-66)return'US';
 return'';
}

function seasonalAdapterUrl(value){try{const url=new URL(String(value||''));return url.protocol==='https:'?url:null}catch{return null}}
function seasonalAdapterConfigured(env,key){return Boolean(seasonalAdapterUrl(env?.[key]))}
function seasonalAdapterHeaders(env,tokenKey){const headers={'content-type':'application/json','accept':'application/json','user-agent':`MID-weather-dashboard/${WORKER_VERSION}`},token=String(env?.[tokenKey]||'').trim();if(token)headers.authorization=`Bearer ${token}`;return headers}
async function callSeasonalAdapter(endpoint,tokenKey,requestBody,env,timeoutMs=50000){const target=seasonalAdapterUrl(env?.[endpoint]);if(!target)return{configured:false,available:false,detail:'Numerischer Serveradapter ist nicht konfiguriert.'};const response=await fetchWithDeadline(target.toString(),{method:'POST',headers:seasonalAdapterHeaders(env,tokenKey),body:JSON.stringify(requestBody)},timeoutMs),text=await response.text();let payload={};try{payload=JSON.parse(text)}catch{throw new Error(`Saisonadapter ${response.status}: keine gültige JSON-Antwort`)}if(!response.ok)throw new Error(String(payload?.error||payload?.detail||`Saisonadapter HTTP ${response.status}`));return{...payload,configured:true}}
function validSeasonalCoordinates(lat,lon){return Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180}
function dwdEpisodesDomain(lat,lon){return lat>=47&&lat<=55.3&&lon>=5&&lon<=15.7}
async function c3sSeasonalPoint(request,env){const url=new URL(request.url),lat=Number(url.searchParams.get('lat')),lon=Number(url.searchParams.get('lon')),refresh=url.searchParams.get('refresh')==='1';if(!validSeasonalCoordinates(lat,lon))return json({error:'Gültige lat/lon erforderlich.',version:WORKER_VERSION},400,{'cache-control':'no-store'});if(!seasonalAdapterConfigured(env,'MID_C3S_SEASONAL_POINT_ENDPOINT'))return json({available:false,configured:false,models:[],detail:'C3S-CDS-Punktdatenpfad vorbereitet; MID_C3S_SEASONAL_POINT_ENDPOINT ist noch nicht gesetzt. Es werden keine Kartenfarben in Zahlen zurückgerechnet.',required:['MID_C3S_SEASONAL_POINT_ENDPOINT','optional MID_C3S_SEASONAL_POINT_TOKEN'],dataset:'seasonal-monthly-single-levels',anomalyDataset:'seasonal-postprocessed-single-levels',systems:C3S_SEASONAL_POINT_SYSTEMS,version:WORKER_VERSION},200,{'cache-control':'public, max-age=900'});try{const payload=await callSeasonalAdapter('MID_C3S_SEASONAL_POINT_ENDPOINT','MID_C3S_SEASONAL_POINT_TOKEN',{schema:'mid-seasonal-point-v1',source:'C3S CDS',dataset:'seasonal-monthly-single-levels',anomalyDataset:'seasonal-postprocessed-single-levels',latitude:lat,longitude:lon,selection:'nearest-grid-point',variables:['2m_temperature','total_precipitation'],representation:['ensemble-members','monthly-anomalies'],leadtimeMonths:['1','2','3','4','5','6','7'],systems:C3S_SEASONAL_POINT_SYSTEMS,processing:'Numerische Memberwerte/Anomalien dekodieren; keine Rekonstruktion aus Kartenfarben.',refresh},env);return json({...payload,available:Array.isArray(payload?.models)&&payload.models.length>0,configured:true,source:payload?.source||'Copernicus Climate Change Service · Climate Data Store',version:WORKER_VERSION},200,{'cache-control':refresh?'no-store':'public, max-age=14400, stale-while-revalidate=14400'})}catch(error){return json({available:false,configured:true,models:[],error:'Wetterquelle vorübergehend nicht verfügbar.',detail:'C3S-CDS-Adapter erreichbar, numerische Punktdaten konnten jedoch nicht geladen werden.',version:WORKER_VERSION},200,{'cache-control':'no-store'})}}
async function dwdGcfsEpisodesPoint(request,env){const url=new URL(request.url),lat=Number(url.searchParams.get('lat')),lon=Number(url.searchParams.get('lon')),refresh=url.searchParams.get('refresh')==='1';if(!validSeasonalCoordinates(lat,lon))return json({error:'Gültige lat/lon erforderlich.',version:WORKER_VERSION},400,{'cache-control':'no-store'});if(!dwdEpisodesDomain(lat,lon))return json({available:false,configured:seasonalAdapterConfigured(env,'MID_DWD_GCFS_EPISODES_POINT_ENDPOINT'),outsideDomain:true,periods:[],detail:'DWD GCFS2.2 / EPISODES wird als Deutschland-Perspektive nur innerhalb des Deutschlandbereichs abgefragt.',version:WORKER_VERSION},200,{'cache-control':'public, max-age=86400'});if(!seasonalAdapterConfigured(env,'MID_DWD_GCFS_EPISODES_POINT_ENDPOINT'))return json({available:false,configured:false,periods:[],modelVersion:'GCFS2.2',downscaling:'EPISODES',referencePeriod:'1991–2020',detail:'DWD-GCFS2.2/EPISODES-Punktdatenpfad vorbereitet; MID_DWD_GCFS_EPISODES_POINT_ENDPOINT ist noch nicht gesetzt. Archivierte GCFS2.1-QA-Karten werden nicht als aktuelle GCFS2.2-Werte ausgegeben.',required:['MID_DWD_GCFS_EPISODES_POINT_ENDPOINT','optional MID_DWD_GCFS_EPISODES_POINT_TOKEN'],version:WORKER_VERSION},200,{'cache-control':'public, max-age=900'});try{const payload=await callSeasonalAdapter('MID_DWD_GCFS_EPISODES_POINT_ENDPOINT','MID_DWD_GCFS_EPISODES_POINT_TOKEN',{schema:'mid-dwd-episodes-point-v1',source:'DWD ClimatePredictionsDE',experiment:'seasonal qa',drivingModel:'GCFS22',modelVersion:'GCFS2.2',downscaling:'EPISODES',domain:'DE-015x01',gridHint:'0.15° × 0.1° · etwa 10 km',latitude:lat,longitude:lon,selection:'nearest-grid-point',aggregation:'3-month',forecastPeriods:['1-3','2-4','3-5','4-6'],variables:['tasAnom','prAnom'],qualityMetrics:['mse','corr_pea','MSESS','RPSS'],referencePeriod:'1991–2020',refresh},env);return json({...payload,available:Array.isArray(payload?.periods)&&payload.periods.length>0,configured:true,modelVersion:payload?.modelVersion||'GCFS2.2',downscaling:payload?.downscaling||'EPISODES',referencePeriod:payload?.referencePeriod||'1991–2020',version:WORKER_VERSION},200,{'cache-control':refresh?'no-store':'public, max-age=14400, stale-while-revalidate=14400'})}catch(error){return json({available:false,configured:true,periods:[],modelVersion:'GCFS2.2',downscaling:'EPISODES',referencePeriod:'1991–2020',error:'Wetterquelle vorübergehend nicht verfügbar.',detail:'DWD-EPISODES-Adapter erreichbar, numerische Punktdaten konnten jedoch nicht geladen werden.',version:WORKER_VERSION},200,{'cache-control':'no-store'})}}

async function resolveCountryCode(value,lat,lon,name='',region=''){
 const direct=directCountryCode(value);if(direct)return direct;
 const named=namedCountryHeuristic(name,region);if(named)return named;
 try{
  const u=new URL(BIGDATA_REVERSE);u.searchParams.set('latitude',String(lat));u.searchParams.set('longitude',String(lon));u.searchParams.set('localityLanguage','en');
  const data=await fetchJson(u.toString());const reverse=directCountryCode(data?.countryCode||data?.countryName);if(reverse)return reverse;
 }catch{}
 return coordinateCountryFallback(lat,lon);
}
const AREA_TERM_GROUPS=[
 ['sardegna','sardinia','sardinien'],
 ['dodekanisa','dodecanese','dodekanes','dodekanisos','rhodes','rodos','rhodos']
];
const AREA_TERM_STOP_WORDS=new Set(['stadt','gemeinde','bezirk','landkreis','kreis','land','region','bundesland','province','prefecture','municipality','district','county','island','islands','north','northern','south','southern','east','eastern','west','western','nord','norden','sud','sueden','ost','osten','westen','aegean','agais','aigaio']);
function termsFor(...values){
 const terms=values.flatMap(value=>{const phrase=normalize(value),words=phrase.split(/\s+/).filter(x=>x.length>=3&&!AREA_TERM_STOP_WORDS.has(x));return phrase?[phrase,...words]:[]}).filter(x=>x.length>=3&&!AREA_TERM_STOP_WORDS.has(x));
 const expanded=new Set(terms);for(const group of AREA_TERM_GROUPS)if(group.some(x=>expanded.has(x)))for(const x of group)expanded.add(x);return[...expanded];
}
function commonPrefixLength(a,b){let index=0,limit=Math.min(a.length,b.length);while(index<limit&&a[index]===b[index])index++;return index}
function fuzzyAreaTokenMatch(a,b){if(a===b)return true;if(a.length<7||b.length<7)return false;const shared=commonPrefixLength(a,b);return shared>=7&&shared>=Math.min(a.length,b.length)-3}
function areaDescriptionMatches(value,terms){const area=normalize(value),tokens=area.split(/\s+/).filter(Boolean);if(!area)return false;return terms.some(term=>{if(area.includes(term))return true;const wanted=term.split(/\s+/).filter(x=>x.length>=3&&!AREA_TERM_STOP_WORDS.has(x));return Boolean(wanted.length&&wanted.every(item=>tokens.some(token=>fuzzyAreaTokenMatch(token,item))))})}
function pointInRing(lat,lon,ring){let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const xi=Number(ring[i]?.[0]),yi=Number(ring[i]?.[1]),xj=Number(ring[j]?.[0]),yj=Number(ring[j]?.[1]);if(![xi,yi,xj,yj].every(Number.isFinite))continue;const hit=((yi>lat)!==(yj>lat))&&(lon<(xj-xi)*(lat-yi)/((yj-yi)||1e-12)+xi);if(hit)inside=!inside}return inside}
function pointInPolygonCoords(lat,lon,rings){if(!Array.isArray(rings)||!rings.length||!pointInRing(lat,lon,rings[0]))return false;return !rings.slice(1).some(r=>pointInRing(lat,lon,r))}
function pointInGeometry(lat,lon,g){if(!g)return false;if(g.type==='Polygon')return pointInPolygonCoords(lat,lon,g.coordinates);if(g.type==='MultiPolygon')return(g.coordinates||[]).some(p=>pointInPolygonCoords(lat,lon,p));if(g.type==='GeometryCollection')return(g.geometries||[]).some(x=>pointInGeometry(lat,lon,x));return false}
function parseCapPolygon(value){return String(value).trim().split(/\s+/).map(pair=>pair.split(',').map(Number)).filter(x=>x.length>=2&&x.every(Number.isFinite)).map(([lat,lon])=>[lon,lat])}
function parseCircle(value){const m=String(value).trim().match(/^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)\s+([\d.]+)$/);return m?{lat:Number(m[1]),lon:Number(m[2]),radiusKm:Number(m[3])}:null}
function officialWarningAreaNamesEquivalent(leftRaw,rightRaw){
 const left=normalize(leftRaw),right=normalize(rightRaw);if(!left||!right)return false;
 if(left===right)return true;
 // Exact members of an administrative list may match, but a locality-name
 // substring must never turn a different warning zone into a point warning.
 if(String(leftRaw).split(/[,;|]/).some(item=>normalize(item)===right)||String(rightRaw).split(/[,;|]/).some(item=>normalize(item)===left))return true;
 return AREA_TERM_GROUPS.some(group=>group.includes(left)&&group.includes(right));
}
function officialAreaDescriptionMatches(areaXml,officialAreaNames){
 const descriptions=tagValues(areaXml,'areaDesc').map(cleanText).filter(Boolean);
 if(!Array.isArray(officialAreaNames))return undefined;
 if(!descriptions.length||!officialAreaNames.length)return false;
 return descriptions.some(description=>officialAreaNames.some(name=>officialWarningAreaNamesEquivalent(description,name)));
}
function localAreaMatch(areaXml,lat,lon,terms,officialAreaNames){
 const polygons=tagValues(areaXml,'polygon').map(parseCapPolygon).filter(x=>x.length>=3);if(polygons.some(p=>pointInRing(lat,lon,p))&&!capExcludedPolygons(areaXml).some(p=>pointInRing(lat,lon,p)))return true;
 const circles=tagValues(areaXml,'circle').map(parseCircle).filter(Boolean);if(circles.some(c=>distance(lat,lon,c.lat,c.lon)<=c.radiusKm*1000))return true;
 if(polygons.length||circles.length)return false;
 // Once a MeteoAlarm point-area preselection exists, verify against those
 // WHOLE official zone labels before falling back to locality text.
 const officialMatch=officialAreaDescriptionMatches(areaXml,officialAreaNames);if(officialMatch!==undefined)return officialMatch;
 const descriptions=tagValues(areaXml,'areaDesc').join(' ');
 return areaDescriptionMatches(descriptions,terms);
}
// DWD CAP carries the exact event polygon plus one name-only area per municipality.
// Names of other municipalities must not widen that geometry ("Au", "München").
function capWarningAreas(xml){const areas=blocks(xml,'area');return areas.some(area=>normalize(tagValue(area,'areaDesc'))==='polygonal event area')?areas.filter(area=>tagValues(area,'polygon').length):areas}
function capExcludedPolygons(areaXml){return blocks(areaXml,'geocode').filter(item=>tagValue(item,'valueName')==='EXCLUDE_POLYGON').map(item=>parseCapPolygon(tagValue(item,'value'))).filter(x=>x.length>=3)}
function localMatch(xml,lat,lon,name='',region='',district='',officialAreaNames){
 const terms=termsFor(name,district||region),areas=capWarningAreas(xml);if(areas.length)return areas.some(area=>localAreaMatch(area,lat,lon,terms,officialAreaNames));
 return localAreaMatch(xml,lat,lon,terms,officialAreaNames);
}
// MeteoAlarm publishes Moderate/Severe/Extreme for yellow/orange/red. Its index entries carry
// only this severity; the DWD scale below (Minor/Moderate/Severe/Extreme) would raise each by one level.
const METEOALARM_SEVERITY_LEVELS={minor:'yellow',moderate:'yellow',severe:'orange',extreme:'red'};
function meteoalarmCapLevel(info,severity){return/awareness_level/i.test(info)?awarenessLevel(info,severity):METEOALARM_SEVERITY_LEVELS[String(severity||'').toLowerCase()]||'unknown'}
function awarenessLevel(xml,severity,explicit){
 const direct=String(explicit??'').toLowerCase();if(['purple','red','orange','yellow'].includes(direct))return direct;
 const n=Number(explicit);if(Number.isFinite(n)){if(n>=4)return'purple';if(n===3)return'red';if(n===2)return'orange';if(n===1)return'yellow'}
 const params=blocks(xml,'parameter');let raw='';for(const p of params){const key=tagValue(p,'valueName').toLowerCase();if(key.includes('awareness_level')||key==='warnlevel'||key.includes('warning level')){raw=tagValue(p,'value');break}}
 const digit=String(raw).match(/\b([1-4])\b/)?.[1];if(digit==='4')return String(raw).toLowerCase().includes('red')?'red':'purple';if(digit==='3')return String(raw).toLowerCase().includes('orange')?'orange':'red';if(digit==='2')return String(raw).toLowerCase().includes('yellow')?'yellow':'orange';if(digit==='1')return'yellow';
 const s=String(severity||'').toLowerCase();if(s==='extreme')return'purple';if(s==='severe')return'red';if(s==='moderate')return'orange';if(s==='minor')return'yellow';return'unknown';
}
function bestInfo(xml,language='de'){
 const infos=blocks(xml,'info');if(!infos.length)return xml;const lang=String(language||'de').toLowerCase();
 return infos.find(x=>tagValue(x,'language').toLowerCase().startsWith(lang))||infos.find(x=>tagValue(x,'language').toLowerCase().startsWith('de'))||infos.find(x=>tagValue(x,'language').toLowerCase().startsWith('en'))||infos[0];
}
function capGeocodes(xml){const codes=new Set();for(const item of blocks(xml,'geocode')){const name=normalize(tagValue(item,'valueName')).replace(/ /g,'_'),value=normalize(tagValue(item,'value')).replace(/ /g,'_');if(value)codes.add(`${name||'code'}:${value}`)}return[...codes].sort()}
function capReferences(xml){const ids=[];for(const value of tagValues(xml,'references'))for(const item of value.split(/\s+/)){const parts=item.split(',');const id=String(parts.length>=2?parts[1]:parts[0]||'').trim();if(id)ids.push(id)}return[...new Set(ids)]}
const EMPTY_ALERT_DESCRIPTION='Für diese amtliche Warnung liegt kein zusätzlicher Meldungstext vor.';
function alertHasOfficialText(alert){const description=cleanText(String(alert?.description||''));return Boolean(description&&description!==EMPTY_ALERT_DESCRIPTION)||Boolean(cleanText(String(alert?.instruction||'')))}
function preferredCapHeadline(info,xml){const headline=tagValue(info,'headline'),event=tagValue(info,'event');return event&&/^(?:yellow|orange|red|purple)\s+warning\s+for\b/i.test(headline)?event:headline||event||tagValue(xml,'title')}
function linkedWarningIdentifier(url=''){try{const parsed=new URL(String(url)),parts=parsed.pathname.split('/').filter(Boolean);return parts.includes('warnings')?decodeURIComponent(parts.at(-1)||''):''}catch{return''}}
function warningProbabilityValue(...values){for(const raw of values){if(raw===undefined||raw===null||raw==='')continue;const text=cleanText(String(raw));if(!text)continue;const percent=text.match(/(-?\d{1,3}(?:[.,]\d+)?)\s*%/);if(percent){const value=Number(percent[1].replace(',','.'));if(Number.isFinite(value))return Math.max(0,Math.min(100,value))}const numeric=Number(text.replace(',','.'));if(Number.isFinite(numeric)&&numeric>=0&&numeric<=100)return numeric;return text.slice(0,80)}return undefined}
function capWarningProbability(info){for(const item of blocks(info,'parameter')){const key=normalize(tagValue(item,'valueName'));if(!/(probability|wahrscheinlichkeit|likelihood|chance)/i.test(key))continue;const parsed=warningProbabilityValue(tagValue(item,'value'));if(parsed!==undefined)return parsed}return undefined}
// Geography is language-independent. A translated area may use the canonical
// area's code, but may not borrow a different area's label or override geometry.
function capLocalMatch(xml,info,lat,lon,name,region,district,officialAreaNames){
 if(localMatch(info,lat,lon,name,region,district,officialAreaNames))return true;
 for(const area of capWarningAreas(info)){if(tagValues(area,'polygon').length||tagValues(area,'circle').length)continue;const codes=capGeocodes(area);if(!codes.length)continue;for(const other of blocks(xml,'info').flatMap(value=>blocks(value,'area'))){if(!capGeocodes(other).some(code=>codes.includes(code)))continue;if(localAreaMatch(other,lat,lon,termsFor(name,district||region),officialAreaNames))return true}}
 return false;
}
function parseCap(xml,source,url,lat,lon,name,region,district,language='de',officialAreaNames){
 const status=tagValue(xml,'status'),msgType=tagValue(xml,'msgType').toLowerCase();if(status&&status.toLowerCase()!=='actual'||msgType==='error')return null;const references=[...new Set([...capReferences(xml),linkedWarningIdentifier(url)].filter(Boolean))],withdrawn=()=>({id:tagValue(xml,'identifier')||tagValue(xml,'guid')||url,references,updatedAt:safeDate(tagValue(xml,'sent')||tagValue(xml,'updated')),_capWithdrawn:true});if(msgType==='cancel')return withdrawn();
 const info=bestInfo(xml,language),expires=safeDate(tagValue(info,'expires')||tagValue(xml,'expires'));if(expires&&new Date(expires).getTime()<Date.now())return msgType==='update'&&references.length?withdrawn():null;
 if(!capLocalMatch(xml,info,lat,lon,name,region,district,officialAreaNames))return(msgType==='update'&&references.length||tagValue(xml,'identifier')&&blocks(info,'area').some(area=>tagValues(area,'polygon').length||tagValues(area,'circle').length))?withdrawn():null;
 const headline=preferredCapHeadline(info,xml);if(!headline)return null;
 const severity=tagValue(info,'severity'),description=cleanText(tagValue(info,'description')||tagValue(xml,'description')||tagValue(xml,'summary')),instruction=cleanText(tagValue(info,'instruction')),areaCodes=capGeocodes(info),messageLanguage=tagValue(info,'language'),probability=capWarningProbability(info);
 return{id:tagValue(xml,'identifier')||tagValue(xml,'guid')||url||headline,headline,description:description||EMPTY_ALERT_DESCRIPTION,instruction:instruction||undefined,language:messageLanguage||undefined,level:/meteoalarm/i.test(source)?meteoalarmCapLevel(info,severity):awarenessLevel(info,severity),severity:severity||undefined,event:tagValue(info,'event')||undefined,source:tagValue(info,'senderName')||source,area:tagValues(info,'areaDesc').join(', ')||undefined,areaCodes:areaCodes.length?areaCodes:undefined,...capAltitudeRange(info,source,lat,lon,termsFor(name,district||region),officialAreaNames),references:references.length?references:undefined,effective:safeDate(tagValue(info,'effective')),onset:safeDate(tagValue(info,'onset')),expires,updatedAt:safeDate(tagValue(xml,'sent')||tagValue(xml,'updated')),url:tagValue(info,'web')||url||undefined,probability};
}
function linkObjects(block){const out=[];for(const m of String(block).matchAll(/<(?:(?:\w+):)?link\b([^>]*)\/?\s*>/gi)){const attrs={};for(const a of m[1].matchAll(/([\w:-]+)=["']([^"']*)["']/g))attrs[a[1].toLowerCase()]=decodeXml(a[2]);if(attrs.href)out.push(attrs)}return out}
function capLink(block,base=''){
 const links=linkObjects(block),contentSrc=attrValues(block,'content','src')[0],raw=links.find(x=>String(x.type||'').toLowerCase().includes('cap+xml'))?.href||links.find(x=>/\/api\/v\d+\/warnings\//i.test(x.href||''))?.href||links.find(x=>/cap|\.xml(?:$|\?)/i.test(x.href||''))?.href||contentSrc||links.find(x=>String(x.rel||'').toLowerCase()==='alternate'&&/^https?:/i.test(x.href||''))?.href||links.find(x=>/^https?:/i.test(x.href||''))?.href||tagValues(block,'link').find(x=>/^https?:/i.test(x));
 if(!raw)return'';try{return new URL(raw,base||undefined).toString()}catch{return raw}
}
function embeddedCap(block){
 const decoded=decodeXml(block);const start=decoded.search(/<(?:\w+:)?alert\b/i);if(start<0)return'';return decoded.slice(start);
}
async function fetchText(url,headers={}){const r=await fetch(url,{headers:{'User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://github.com/MeteoMartini/MID)`,...headers},redirect:'follow'});if(!r.ok)throw new Error(`${url} HTTP ${r.status}`);return r.text()}
async function fetchJson(url,headers={},signal){const r=await fetch(url,{signal,headers:{'User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://github.com/MeteoMartini/MID)`,'Accept':'application/json',...headers},redirect:'follow'});if(!r.ok)throw new Error(`${url} HTTP ${r.status}`);return r.json()}
function meteoalarmVisCountryCode(countryCode){return String(countryCode||'').toUpperCase()==='GB'?'UK':String(countryCode||'').toUpperCase()}
// Public MeteoAlarm map geometry, MVT 2.x. Bboxes only prefilter; they are
// never polygon evidence. Decode only the bounded fields needed by this path.
function meteoalarmMvtFields(bytes){
 let pos=0;const fields=[];
 const uint=()=>{let value=0,factor=1;for(let i=0;i<8;i++){if(pos>=bytes.length)throw new Error('MVT truncated varint');const b=bytes[pos++];value+=(b&127)*factor;if(!Number.isSafeInteger(value))throw new Error('MVT integer overflow');if(b<128)return value;factor*=128}throw new Error('MVT overlong varint')};
 while(pos<bytes.length){if(fields.length>=100000)throw new Error('MVT field budget');const key=uint(),tag=Math.floor(key/8),wire=key%8;if(!tag)throw new Error('MVT invalid tag');let value;
  if(wire===0)value=uint();else if(wire===2){const size=uint();if(size>bytes.length-pos)throw new Error('MVT truncated field');value=bytes.subarray(pos,pos+size);pos+=size}else if(wire===1||wire===5){pos+=wire===1?8:4;if(pos>bytes.length)throw new Error('MVT truncated fixed field')}else throw new Error('MVT unsupported wire');fields.push({tag,wire,value});
 }return fields;
}
function meteoalarmMvtPacked(bytes){
 const values=[];let value=0,factor=1,count=0;for(const b of bytes){value+=(b&127)*factor;if(!Number.isSafeInteger(value)||++count>8)throw new Error('MVT packed integer overflow');if(b<128){values.push(value);if(values.length>200000)throw new Error('MVT vertex budget');value=0;factor=1;count=0}else factor*=128}if(count)throw new Error('MVT truncated packed field');return values;
}
function meteoalarmMvtRings(commands){
 let x=0,y=0,index=0,ring=null;const rings=[],signed=v=>v%2?-(v+1)/2:v/2;
 while(index<commands.length){const command=commands[index++],id=command%8,count=Math.floor(command/8);if(!count||count>100000)throw new Error('MVT invalid command count');
  if(id===7){if(count!==1||!ring||ring.length<3)throw new Error('MVT invalid close');rings.push(ring);ring=null;continue}
  if(id!==1&&id!==2||id===1&&count!==1||id===2&&!ring||index+2*count>commands.length)throw new Error('MVT invalid polygon command');
  for(let i=0;i<count;i++){x+=signed(commands[index++]);y+=signed(commands[index++]);if(id===1){if(ring)throw new Error('MVT unclosed ring');ring=[]}ring.push([x,y])}
 }if(ring)throw new Error('MVT unclosed polygon');return rings;
}
function meteoalarmMvtAreas(bytes){
 if(!bytes.length||bytes.length>2097152)throw new Error('MVT tile size');const text=new TextDecoder(),layers=meteoalarmMvtFields(bytes).filter(f=>f.tag===3&&f.wire===2);let areas;
 for(const item of layers){const fields=meteoalarmMvtFields(item.value),name=fields.find(f=>f.tag===1&&f.wire===2);if(!name||text.decode(name.value)!=='areas')continue;if(areas)throw new Error('MVT duplicate areas layer');const version=fields.find(f=>f.tag===15)?.value,extent=fields.find(f=>f.tag===5)?.value??4096;if(version!==2||!Number.isInteger(extent)||extent<256||extent>65536)throw new Error('MVT unsupported layer');
  const keys=fields.filter(f=>f.tag===3&&f.wire===2).map(f=>text.decode(f.value)),values=fields.filter(f=>f.tag===4&&f.wire===2).map(f=>{const value=meteoalarmMvtFields(f.value).find(v=>v.tag===1&&v.wire===2);return value?text.decode(value.value):undefined});areas=[];
  for(const feature of fields.filter(f=>f.tag===2&&f.wire===2)){const props=meteoalarmMvtFields(feature.value);if(props.find(f=>f.tag===3)?.value!==3)continue;const tags=props.filter(f=>f.tag===2&&f.wire===2).flatMap(f=>meteoalarmMvtPacked(f.value));if(tags.length%2)throw new Error('MVT odd tag list');let featureId='',country='';for(let i=0;i<tags.length;i+=2){if(tags[i]>=keys.length||tags[i+1]>=values.length)throw new Error('MVT invalid dictionary index');if(keys[tags[i]]==='uuid')featureId=values[tags[i+1]];if(keys[tags[i]]==='region_code')country=values[tags[i+1]]}
   if(typeof featureId!=='string'||typeof country!=='string'||!/^[-a-f0-9]{36}$/i.test(featureId)||!/^([A-Z]{2})$/.test(country))throw new Error('MVT area identity missing');const commands=props.filter(f=>f.tag===4&&f.wire===2).flatMap(f=>meteoalarmMvtPacked(f.value)),rings=meteoalarmMvtRings(commands);if(!rings.length)throw new Error('MVT empty polygon');areas.push({featureId,country,extent,rings});
  }
 }if(!areas?.length)throw new Error('MVT areas layer missing or empty');return areas;
}
function meteoalarmTilePoint(lat,lon){
 if(Math.abs(lat)>85.05112878)throw new Error('MeteoAlarm point outside map projection');const z=10,n=2**z,px=(lon+180)/360*n,py=(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*n,x=Math.max(0,Math.min(n-1,Math.floor(px))),y=Math.max(0,Math.min(n-1,Math.floor(py)));return{z,x,y,px:px-x,py:py-y};
}
function meteoalarmTileContains(area,point){
 const x=point.px*area.extent,y=point.py*area.extent;let inside=false;
 for(const ring of area.rings){for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[j],b=ring[i],dx=b[0]-a[0],dy=b[1]-a[1],length=dx*dx+dy*dy,t=length?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/length)):0;if(Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)<=1)return true}if(pointInRing(y,x,ring))inside=!inside}
 return inside;
}
async function meteoalarmPointGeometry(code,lat,lon,referenceDate){
 const point=meteoalarmTilePoint(lat,lon),url=new URL(`https://visservice.meteoalarm.org/stream-buffers/live/tiles/${point.z}/${point.x}/${point.y}.mvt`);url.searchParams.set('preset','timeline');url.searchParams.set('referenceDate',`${referenceDate.slice(0,10)}T00:00:00.000Z`);
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort('MeteoAlarm geometry timeout'),15000);try{const response=await fetch(url.toString(),{signal:controller.signal,headers:{Accept:'*/*'},cf:{cacheTtl:300,cacheEverything:true}});if(!response.ok)throw new Error(`MeteoAlarm geometry HTTP ${response.status}`);
 const reader=response.body?.getReader();if(!reader)throw new Error('MeteoAlarm geometry missing body');const chunks=[];let length=0;try{for(;;){const{done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>2097152)throw new Error('MeteoAlarm geometry size budget');chunks.push(value)}}finally{await reader.cancel().catch(()=>{})}
 const bytes=new Uint8Array(length);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}const areas=meteoalarmMvtAreas(bytes),matches=areas.filter(area=>area.country===code&&meteoalarmTileContains(area,point));return{featureIds:new Set(matches.map(area=>area.featureId)),endpoint:url.toString()};}finally{clearTimeout(timer)}
}
function meteoalarmBoxContains(bb,lat,lon){const west=number(bb?.[0]?.[0]),south=number(bb?.[0]?.[1]),east=number(bb?.[1]?.[0]),north=number(bb?.[1]?.[1]);return[west,south,east,north].every(Number.isFinite)&&lon>=west&&lon<=east&&lat>=south&&lat<=north}
function meteoalarmBoxArea(bb){const west=number(bb?.[0]?.[0]),south=number(bb?.[0]?.[1]),east=number(bb?.[1]?.[0]),north=number(bb?.[1]?.[1]);return[west,south,east,north].every(Number.isFinite)?Math.max(0,east-west)*Math.max(0,north-south):Number.POSITIVE_INFINITY}
function meteoalarmAreaNameScore(area,name='',region='',district=''){const label=cleanText(String(area?.name||''));if(!label)return 0;const normalizedLabel=normalize(label),values=[[district,120],[region,80],[name,45]];let score=0;for(const[value,weight]of values){const normalizedValue=normalize(value);if(!normalizedValue)continue;if(normalizedLabel===normalizedValue)score=Math.max(score,weight+20);else if(areaDescriptionMatches(label,termsFor(value)))score=Math.max(score,weight)}return score}
function meteoalarmBestAreaForHazard(candidates,name,region,district){return[...candidates].sort((a,b)=>{const scoreDiff=meteoalarmAreaNameScore(b,name,region,district)-meteoalarmAreaNameScore(a,name,region,district);if(scoreDiff)return scoreDiff;const areaDiff=meteoalarmBoxArea(a?.bb)-meteoalarmBoxArea(b?.bb);if(areaDiff)return areaDiff;return String(a?.name||'').localeCompare(String(b?.name||''),'en')})[0]}
async function meteoalarmPointContext(countryCode,lat,lon,name='',region='',district=''){
 const code=meteoalarmVisCountryCode(countryCode),referenceDate=new Date().toISOString(),url=new URL(`stream-buffers/live/hazards/${encodeURIComponent(code)}`,METEOALARM_VIS);url.searchParams.set('preset','timeline');url.searchParams.set('referenceDate',referenceDate);url.searchParams.set('language','en');
 const geometryRequest=meteoalarmPointGeometry(code,lat,lon,referenceDate).then(geometry=>({geometry}),error=>({geometryError:'Wetterquelle vorübergehend nicht verfügbar.'}));
 const payload=await fetchJson(url.toString());if(!Array.isArray(payload?.areas)||!Array.isArray(payload?.hazards))throw new Error('MeteoAlarm-Gebietsliste unvollständig');const allAreas=payload.areas,allHazards=payload.hazards,hazardFeatures=new Set(allHazards.map(item=>String(item?.featureId||'')).filter(Boolean)),byFeature=new Map();
 for(const area of allAreas){const featureId=String(area?.featureId||'');if(!featureId||!hazardFeatures.has(featureId)||!meteoalarmBoxContains(area?.bb,lat,lon))continue;const current=byFeature.get(featureId);if(!current||meteoalarmBoxArea(area?.bb)<meteoalarmBoxArea(current?.bb))byFeature.set(featureId,area)}
 const pointAreas=[...byFeature.values()],{geometry,geometryError}=await geometryRequest;if(geometry)for(const featureId of byFeature.keys())if(!geometry.featureIds.has(featureId))byFeature.delete(featureId);const hazardGroups=new Map();for(const item of allHazards){const featureId=String(item?.featureId||''),typeId=number(item?.typeId),levelId=number(item?.levelId);if(!byFeature.has(featureId)||typeId===undefined||levelId===undefined)continue;const key=`${typeId}:${levelId}`,group=hazardGroups.get(key)||[];if(!group.some(row=>String(row.featureId)===featureId))group.push({featureId,typeId,levelId,area:byFeature.get(featureId)});hazardGroups.set(key,group)}
 const selected=[],seenFeatures=new Set();for(const group of hazardGroups.values()){if(geometry){for(const row of group){selected.push(row);seenFeatures.add(row.featureId)}continue}const bestArea=meteoalarmBestAreaForHazard(group.map(row=>row.area),name,region,district);if(!bestArea)continue;const featureId=String(bestArea.featureId),row=group.find(item=>String(item.featureId)===featureId);if(row)selected.push({featureId,row,typeId:row.typeId,levelId:row.levelId,area:bestArea});seenFeatures.add(featureId)}
 const areas=[...seenFeatures].map(featureId=>byFeature.get(featureId)).filter(Boolean).sort((a,b)=>{const scoreDiff=meteoalarmAreaNameScore(b,name,region,district)-meteoalarmAreaNameScore(a,name,region,district);return scoreDiff||meteoalarmBoxArea(a?.bb)-meteoalarmBoxArea(b?.bb)}),hazards=[],seen=new Set();for(const item of selected){const key=`${item.featureId}:${item.typeId}:${item.levelId}`;if(seen.has(key))continue;seen.add(key);hazards.push({featureId:item.featureId,typeId:item.typeId,levelId:item.levelId})}
 const textualMatches=areas.filter(area=>meteoalarmAreaNameScore(area,name,region,district)>0).length;return{code,referenceDate,endpoint:url.toString(),resolved:Boolean(geometry)||areas.length>0,areas,hazards:hazards.slice(0,12),candidateAreas:pointAreas.length,geometryEndpoint:geometry?.endpoint,geometryError,selection:geometry?'official-map-polygon':textualMatches?'local-name-plus-bbox':'smallest-bbox-per-hazard-fallback'};
}
function meteoalarmLanguageOrder(language,value){const requested=String(language||'de').toLowerCase(),base=requested.split('-')[0],keys=value&&typeof value==='object'&&!Array.isArray(value)?Object.keys(value):[];return[...new Set([requested,base,'de','en',...keys].filter(Boolean))]}
function meteoalarmLocalized(value,language){if(typeof value==='string')return{text:cleanText(value),language:undefined};if(!value||typeof value!=='object')return{text:'',language:undefined};for(const key of meteoalarmLanguageOrder(language,value)){const direct=value[key]??Object.entries(value).find(([candidate])=>candidate.toLowerCase()===key||candidate.toLowerCase().startsWith(`${key}-`))?.[1],text=cleanText(String(direct||''));if(text)return{text,language:key}}return{text:'',language:undefined}}
function meteoalarmVisLevel(levelId){return({1:'red',2:'orange',3:'yellow'})[Number(levelId)]||'unknown'}
function meteoalarmVisSeverity(levelId){return({1:'Extreme',2:'Severe',3:'Moderate'})[Number(levelId)]||undefined}
function meteoalarmDirectAlert(warning,area,language){
 const expires=safeDate(warning?.endDate);if(expires&&Date.parse(expires)<Date.now())return null;const description=meteoalarmLocalized(warning?.description,language),headline=meteoalarmLocalized(warning?.headline,description.language||language),instruction=meteoalarmLocalized(warning?.instruction,description.language||language),id=String(warning?.id||`${warning?.featureId||area?.featureId||''}:${warning?.typeId||''}:${warning?.startDate||''}`),featureId=String(warning?.featureId||area?.featureId||''),areaName=cleanText(String(warning?.name||area?.name||''));if(!headline.text&&!description.text)return null;
 return{id,headline:headline.text||'Amtliche Wetterwarnung',description:description.text||EMPTY_ALERT_DESCRIPTION,instruction:instruction.text||undefined,language:description.language||headline.language||undefined,level:meteoalarmVisLevel(warning?.levelId),severity:meteoalarmVisSeverity(warning?.levelId),event:headline.text||undefined,source:cleanText(String(warning?.originator?.name||'MeteoAlarm / nationale Wetterbehörde')),area:areaName||undefined,areaCodes:featureId?[`meteoalarm_feature:${normalize(featureId)}`]:undefined,references:[id],effective:safeDate(warning?.startDate),onset:safeDate(warning?.startDate),expires,updatedAt:safeDate(warning?.sent),url:String(warning?.originator?.url||'https://www.meteoalarm.org/'),probability:warningProbabilityValue(warning?.probability,warning?.likelihood)};
}
async function meteoalarmPointAlerts(context,language,report={}){
 if(!context?.areas?.length||!context?.hazards?.length)return[];const areaByFeature=new Map(context.areas.map(area=>[String(area.featureId),area])),requests=context.hazards.map(async hazard=>{const url=new URL(`stream-buffers/live/features/${encodeURIComponent(hazard.featureId)}/warnings`,METEOALARM_VIS);url.searchParams.set('typeId',String(hazard.typeId));url.searchParams.set('levelId',String(hazard.levelId));url.searchParams.set('language','en');url.searchParams.set('referenceDate',context.referenceDate);url.searchParams.set('preset','timeline');const payload=await fetchJson(url.toString());if(!Array.isArray(payload?.warnings))throw new Error('MeteoAlarm-Warngebiet ohne Warnliste');return payload.warnings.map(warning=>meteoalarmDirectAlert(warning,areaByFeature.get(hazard.featureId),language)).filter(Boolean)}),settled=await Promise.allSettled(requests);report.unread=settled.filter(result=>result.status==='rejected').length;return dedupeAlerts(settled.flatMap(result=>result.status==='fulfilled'?result.value:[]),true);
}
function alertAreaSignature(alert){if(Array.isArray(alert?.areaCodes)&&alert.areaCodes.length)return alert.areaCodes.map(normalize).sort().join(',');return String(alert?.area||'').split(',').map(normalize).filter(Boolean).sort().join(',')}
function alertTimeSignature(value){const date=safeDate(value);return date?date.slice(0,16):''}
function alertSemanticKey(alert){return['semantic',normalize(alert?.event||alert?.headline),alertAreaSignature(alert),alertTimeSignature(alert?.onset||alert?.effective),alertTimeSignature(alert?.expires),String(alert?.level||'unknown'),`${alert?.altitudeMinM??''}-${alert?.altitudeMaxM??''}`].join('|')}
function alertQuality(alert){return String(alert?.description||'').length+String(alert?.instruction||'').length*2+(alert?.areaCodes?.length||0)*20}
function alertShouldReplace(current,candidate){
 const currentUpdated=Date.parse(String(current?.updatedAt||'')),candidateUpdated=Date.parse(String(candidate?.updatedAt||''));
 // A shorter, newer official CAP Update must outrank an older longer notice.
 if(Number.isFinite(currentUpdated)&&Number.isFinite(candidateUpdated)&&currentUpdated!==candidateUpdated)return candidateUpdated>currentUpdated;
 if(Number.isFinite(currentUpdated)!==Number.isFinite(candidateUpdated))return Number.isFinite(candidateUpdated);
 if(Boolean(current?._capWithdrawn)!==Boolean(candidate?._capWithdrawn))return Boolean(candidate?._capWithdrawn);
 return alertQuality(candidate)>alertQuality(current);
}
function dedupeAlerts(alerts,retainWithdrawn=false){
 const rows=alerts.filter(Boolean),parents=rows.map((_,i)=>i),keys=new Map(),root=i=>{while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i]}return i};
 for(let i=0;i<rows.length;i++){const alert=rows[i],identities=[alert.id?`id:${alert.id}`:'',...(alert.references||[]).map(id=>`id:${id}`)].filter(Boolean);for(const key of identities){if(keys.has(key))parents[root(i)]=root(keys.get(key));else keys.set(key,i)}}
 const groups=new Map();for(let i=0;i<rows.length;i++){const key=root(i),current=groups.get(key);if(!current||alertShouldReplace(current,rows[i]))groups.set(key,rows[i])}
 const aliases=new Map();for(let i=0;i<rows.length;i++){const key=root(i),values=aliases.get(key)||new Set();for(const id of [rows[i].id,...(rows[i].references||[])])if(id)values.add(id);aliases.set(key,values)}
 // The map service omits the height range that the CAP copy of the same warning carries.
 const ranges=new Map();for(let i=0;i<rows.length;i++){const {altitudeMinM,altitudeMaxM}=rows[i];if(altitudeMinM!==undefined||altitudeMaxM!==undefined)ranges.set(`${root(i)}|${rows[i].updatedAt||''}`,{...(altitudeMinM===undefined?{}:{altitudeMinM}),...(altitudeMaxM===undefined?{}:{altitudeMaxM})})}
 const resolved=[...groups.entries()].map(([key,alert])=>({...ranges.get(`${key}|${alert.updatedAt||''}`),...alert,references:[...aliases.get(key)]})),semantic=new Map();if(!retainWithdrawn)for(const alert of resolved){if(alert._capWithdrawn)continue;const key=alertSemanticKey(alert),current=semantic.get(key);if(!current||alertShouldReplace(current,alert))semantic.set(key,alert)}
 const order={purple:4,red:3,orange:2,yellow:1,unknown:0};return(retainWithdrawn?resolved:[...semantic.values()]).sort((a,b)=>(order[b.level]??0)-(order[a.level]??0)||String(a.onset||a.effective||'').localeCompare(String(b.onset||b.effective||'')));
}
function featureProp(properties,...keys){if(!properties||typeof properties!=='object')return undefined;const map=new Map(Object.entries(properties).map(([k,v])=>[k.toLowerCase(),v]));for(const k of keys){const v=map.get(k.toLowerCase());if(v!==undefined&&v!==null&&v!=='')return v}return undefined}
function dwdColorLevel(value){const rgb=String(value||'').match(/\d+(?:\.\d+)?/g)?.slice(0,3).map(Number);if(!rgb||rgb.length<3)return undefined;const[r,g,b]=rgb;if((b>120&&b>g)||(r>170&&b>130&&g<190))return'purple';if(r>190&&g<110)return'red';if(r>190&&g>=110&&g<220)return'orange';if(r>170&&g>=170)return'yellow';return undefined}
// DWD publishes the affected height range in feet above sea level: 0 = from sea level,
// 9842.52 ft (3000 m) = no upper limit. Missing or contradictory limits stay undefined.
function dwdAltitudeRange(altitude,ceiling,metresPerUnit=.3048){
 const metres=value=>{const feet=value===null||value===undefined||value===''?NaN:Number(value);return Number.isFinite(feet)&&feet>=0?Math.round(feet*metresPerUnit/10)*10:undefined},low=metres(altitude),high=metres(ceiling);
 if(low!==undefined&&high!==undefined&&low>=high)return{};
 return{...(low>0?{altitudeMinM:low}:{}),...(high<3000?{altitudeMaxM:high}:{})};
}
// Several CAP areas can hit the same place. Only a range shared by all of them is stated.
// MeteoSwiss fills the CAP fields in metres (0, 1800, 3000). Other MeteoAlarm services are unchecked.
function capAltitudeRange(info,source,lat,lon,terms,officialAreaNames){
 const swiss=/^meteo(?:swiss|schweiz|suisse|svizzera)$/i.test(tagValue(info,'senderName').trim());if(/meteoalarm/i.test(source)&&!swiss)return{};
 const areas=capWarningAreas(info),hits=areas.filter(area=>localAreaMatch(area,lat,lon,terms,officialAreaNames)),ranges=(hits.length?hits:areas).map(area=>dwdAltitudeRange(tagValue(area,'altitude'),tagValue(area,'ceiling'),swiss?1:.3048));
 return ranges.length&&ranges.every(range=>JSON.stringify(range)===JSON.stringify(ranges[0]))?ranges[0]:{};
}
function dwdFeatureAlert(feature){
 const p=feature?.properties??{},expires=safeDate(featureProp(p,'EXPIRES'));if(expires&&new Date(expires).getTime()<Date.now())return null;
 const status=String(featureProp(p,'STATUS')||'Actual').toLowerCase(),msgType=String(featureProp(p,'MSGTYPE')||'Alert').toLowerCase();if(status!=='actual'||['cancel','error'].includes(msgType))return null;
 const headline=String(featureProp(p,'HEADLINE','EVENT')||'Amtliche Wetterwarnung'),severity=String(featureProp(p,'SEVERITY')||''),probability=warningProbabilityValue(featureProp(p,'PROBABILITY','PROBABILITY_VALUE','PROBABILITYVALUE','LIKELIHOOD'));
 return{preliminary:/vorabinformation|vorwarnung|preliminary/i.test(headline),id:String(featureProp(p,'IDENTIFIER')||feature?.id||headline),headline,description:cleanText(String(featureProp(p,'DESCRIPTION')||'Für diese amtliche Warnung liegt kein zusätzlicher Meldungstext vor.')),instruction:cleanText(String(featureProp(p,'INSTRUCTION')||''))||undefined,level:awarenessLevel('',severity,dwdColorLevel(featureProp(p,'EC_AREA_COLOR'))||featureProp(p,'WARNLEVEL','WARNING_LEVEL','LEVEL')),severity:severity||undefined,event:String(featureProp(p,'EVENT')||'')||undefined,source:String(featureProp(p,'SENDERNAME','CONTACT')||'Deutscher Wetterdienst (DWD)'),area:String(featureProp(p,'NAME','AREADESC')||'')||undefined,...dwdAltitudeRange(featureProp(p,'ALTITUDE'),featureProp(p,'CEILING')),effective:safeDate(featureProp(p,'EFFECTIVE','SENT')),onset:safeDate(featureProp(p,'ONSET')),expires,url:String(featureProp(p,'WEB')||'https://www.dwd.de/warnungen'),probability};
}
async function dwdWfsFrom(base,lat,lon,signal){
 const delta=.025,u=new URL(base);u.searchParams.set('service','WFS');u.searchParams.set('version','2.0.0');u.searchParams.set('request','GetFeature');u.searchParams.set('typeName','dwd:Warnungen_Gemeinden');u.searchParams.set('outputFormat','application/json');u.searchParams.set('CRS','CRS:84');u.searchParams.set('srsName','CRS:84');u.searchParams.set('bbox',`${(lon-delta).toFixed(5)},${(lat-delta).toFixed(5)},${(lon+delta).toFixed(5)},${(lat+delta).toFixed(5)},CRS:84`);
 const data=await fetchJson(u.toString(),{},signal);if(!Array.isArray(data?.features))throw new Error('DWD-WFS ohne Warnliste');const features=data.features;
 const exact=features.filter(f=>pointInGeometry(lat,lon,f.geometry));return dedupeAlerts((exact.length?exact:features.filter(f=>{const b=f?.bbox;return Array.isArray(b)&&b.length>=4&&lon>=Number(b[0])&&lon<=Number(b[2])&&lat>=Number(b[1])&&lat<=Number(b[3])})).map(dwdFeatureAlert).filter(Boolean));
}
// Both DWD servers publish the same warnings. A slow primary must not use up the app's 12 s limit:
// the second server is asked after 1.5 s (or at once after an error) and the first valid answer wins.
async function dwdWfsAlerts(lat,lon){
 const controllers=[],hedge=new AbortController(),deadline=setTimeout(()=>controllers.forEach(c=>c.abort()),8000);
 const ask=async base=>{const controller=new AbortController();controllers.push(controller);return{alerts:await dwdWfsFrom(base,lat,lon,controller.signal),endpoint:base}};
 const primary=ask(DWD_WFS_PRIMARY),wait=new Promise(resolve=>{const timer=setTimeout(resolve,1500);hedge.signal.addEventListener('abort',()=>{clearTimeout(timer);resolve()})});
 let answered=false;primary.then(()=>{answered=true;hedge.abort()},()=>hedge.abort());
 try{return await Promise.any([primary,wait.then(()=>{if(answered)throw new Error('nicht benötigt');return ask(DWD_WFS_BACKUP)})])}
 finally{clearTimeout(deadline);hedge.abort();controllers.forEach(c=>c.abort())}
}
function entryScore(item,name,region,district){const text=normalize(cleanText(item)),terms=termsFor(name,district,region);let score=0;for(const t of terms){if(text.includes(t))score+=t===normalize(name)?12:5}if(tagValues(item,'polygon').length||tagValues(item,'circle').length)score+=20;const updated=safeDate(tagValue(item,'updated')||tagValue(item,'published')||tagValue(item,'sent'));if(updated)score+=Math.max(0,5-(Date.now()-new Date(updated).getTime())/86400000);return score}
async function capFeedAlerts(feedUrl,source,lat,lon,name,region,district,language='de',maxDocuments=24,officialAreaNames,report={}){
 const xml=await fetchText(feedUrl),rawItems=blocks(xml,'entry').length?blocks(xml,'entry'):blocks(xml,'item'),items=rawItems.map((item,index)=>({item,index,score:entryScore(item,name,region,district),link:capLink(item,feedUrl),embedded:embeddedCap(item)})).sort((a,b)=>b.score-a.score||a.index-b.index),alerts=[],candidates=[];
 for(const x of items){
  const directXml=x.embedded||x.item,fallback=parseCap(directXml,source,x.link,lat,lon,name,region,district,language,officialAreaNames);
  // MeteoAlarm-Atom-Einträge enthalten häufig nur Kennung, Gebiet, Ereignis und
  // Gültigkeit. Der eigentliche amtliche Meldungs- und Verhaltenstext steht im
  // verlinkten CAP-Dokument. Ein passender Indexeintrag darf den CAP-Abruf daher
  // nicht vorzeitig beenden; bei einem Abruffehler bleibt er nur als Fallback.
  if(x.link&&(!x.embedded||!alertHasOfficialText(fallback))){candidates.push({...x,fallback});continue}
  if(fallback)alerts.push(fallback);
 }
 candidates.sort((a,b)=>Number(Boolean(b.fallback))-Number(Boolean(a.fallback))||b.score-a.score||a.index-b.index);
 report.unread=Math.max(0,candidates.length-maxDocuments);
 for(let i=0;i<Math.min(candidates.length,maxDocuments);i+=6){const batch=candidates.slice(i,Math.min(i+6,maxDocuments));const results=await Promise.allSettled(batch.map(async x=>{const capXml=await fetchText(x.link);return parseCap(embeddedCap(capXml)||capXml,source,x.link,lat,lon,name,region,district,language,officialAreaNames)}));for(let index=0;index<results.length;index++){const r=results[index];if(r.status==='fulfilled'&&r.value)alerts.push(r.value);else if(r.status==='rejected'){if(batch[index].fallback)alerts.push(batch[index].fallback);else report.unread++}}}
 return dedupeAlerts(alerts,true);
}
// An empty list is an all-clear only when every required source answered completely.
// Known warnings stay visible after a partial outage and the gap is named.
const WARNING_SOURCE_INCOMPLETE='Abruf unvollständig, weitere Warnungen möglich';
function requireCompleteAllClear(alerts,complete){if(!alerts.length&&!complete)throw new Error('Amtliche Warnlage nicht vollständig abrufbar')}
async function dwdAlerts(lat,lon,name,region,district,language){
 try{const wfs=await dwdWfsAlerts(lat,lon);return{alerts:wfs.alerts,provider:'Deutscher Wetterdienst (DWD)',coverage:'Deutschland · amtliche DWD-WFS-Warnungen auf Gemeindeebene',sourceStatus:{strategy:'single-canonical-provider',primary:'DWD WFS',endpoint:wfs.endpoint,deduplication:'Kennung sowie Ereignis, Gebiet und Gültigkeit'}}}
 catch(wfsError){const report={},alerts=dedupeAlerts(await capFeedAlerts(DWD_CAP_FEED,'Deutscher Wetterdienst (DWD)',lat,lon,name,region,district,language,DWD_CAP_MAX_DOCUMENTS,undefined,report)),complete=!report.unread;requireCompleteAllClear(alerts,complete);return{alerts,provider:`Deutscher Wetterdienst (DWD)${complete?'':` · ${WARNING_SOURCE_INCOMPLETE}`}`,coverage:'Deutschland · amtliche DWD-CAP-Warnungen (Fallback)',sourceStatus:{strategy:'single-canonical-provider',primary:'DWD CAP',complete,fallbackReason:'Wetterquelle vorübergehend nicht verfügbar.',deduplication:'CAP-Kennung/Referenzen sowie Ereignis, Gebiet und Gültigkeit'}}}
}
async function nwsAlerts(lat,lon){
 const u=new URL(NWS_ALERTS);u.searchParams.set('point',`${lat.toFixed(4)},${lon.toFixed(4)}`);u.searchParams.set('status','actual');u.searchParams.set('message_type','alert,update');
 const d=await fetchJson(u.toString(),{'Accept':'application/geo+json'});if(!Array.isArray(d?.features))throw new Error('NWS ohne Warnliste');return d.features.map(f=>{const p=f.properties??{},severity=String(p.severity||'');return{id:String(p.id||f.id||p.headline),headline:String(p.headline||p.event||'Amtliche Wetterwarnung'),description:String(p.description||'Für diese amtliche Warnung liegt kein zusätzlicher Meldungstext vor.'),instruction:p.instruction||undefined,level:awarenessLevel('',severity),severity,event:p.event||undefined,source:p.senderName||'NOAA / National Weather Service',area:p.areaDesc||undefined,effective:safeDate(p.effective),onset:safeDate(p.onset),expires:safeDate(p.expires),url:p['@id']||f.id||undefined,probability:warningProbabilityValue(p.probability,p.likelihood)}});
}
async function officialAlerts(lat,lon,country,name,region,district,language){
 const c=await resolveCountryCode(country,lat,lon,name,region);if(c==='DE'){const result=await dwdAlerts(lat,lon,name,region,district,language);return{...result,countryCode:c}}
 if(c==='US'){const alerts=await nwsAlerts(lat,lon);return{alerts:dedupeAlerts(alerts),provider:'NOAA / National Weather Service',coverage:'USA · amtliche CAP-Warnungen',countryCode:c,sourceStatus:{strategy:'single-canonical-provider',primary:'NOAA/NWS',deduplication:'Kennung sowie Ereignis, Gebiet und Gültigkeit'}}}
 const slug=FEED_SLUGS[c];if(slug){
  const url=`${METEOALARM_FEEDS}meteoalarm-legacy-atom-${slug}`;let pointContext,pointContextError;try{pointContext=await meteoalarmPointContext(c,lat,lon,name,region,district)}catch(error){pointContextError='Wetterquelle vorübergehend nicht verfügbar.'}const officialAreaNames=pointContext?.resolved?pointContext.areas.map(area=>String(area?.name||'')).filter(Boolean):undefined,pointReport={},[capResult,pointResult]=await Promise.allSettled([capFeedAlerts(url,'MeteoAlarm / nationale Wetterbehörde',lat,lon,name,region,district,language,30,officialAreaNames),meteoalarmPointAlerts(pointContext,language,pointReport)]),capAlerts=capResult.status==='fulfilled'?capResult.value:[],pointAlerts=pointResult.status==='fulfilled'?pointResult.value:[],alerts=dedupeAlerts([...capAlerts,...pointAlerts]),complete=Boolean(pointContext)&&capResult.status==='fulfilled'&&!pointReport.unread;requireCompleteAllClear(alerts,complete);
  return{alerts,provider:`MeteoAlarm / nationale Wetterbehörde${complete?'':` · ${WARNING_SOURCE_INCOMPLETE}`}`,coverage:`Europa · amtliche Warnungen des nationalen Wetterdienstes · koordinatengeprüft · ${c}`,countryCode:c,sourceStatus:{strategy:'single-canonical-provider',primary:'MeteoAlarm Live-Warngebiete + Atom/CAP',complete,endpoint:url,areaEndpoint:pointContext?.endpoint||`${METEOALARM_VIS}stream-buffers/live/hazards/${meteoalarmVisCountryCode(c)}`,coordinateAssignment:pointContext?.resolved?`amtliches Warngebiet lokal eingegrenzt (${pointContext.selection==='official-map-polygon'?'amtliche Kartenpolygon-Prüfung':pointContext.selection==='local-name-plus-bbox'?'Orts-/Regionsabgleich + Warngebietsbox als Fallback':'kleinste passende Warngebietsbox je Warnart als Fallback'}; ${pointContext.candidateAreas||pointContext.areas.length} Box-Kandidaten)`:'CAP-Geometrie bzw. vorsichtiger Ortsnamensabgleich (Fallback)',geometryEndpoint:pointContext?.geometryEndpoint,areaResolutionError:pointContextError||pointContext?.geometryError,deduplication:'MeteoAlarm-Warnungskennung/CAP-Referenzen sowie Ereignis, Gebiet und Gültigkeit'}}
 }
 return{alerts:[],provider:'CAP',coverage:'Das Land konnte nicht sicher bestimmt werden oder besitzt keinen im öffentlichen MID-Proxy hinterlegten amtlichen CAP-Feed.',countryCode:c||undefined};
}

const METEOALARM_EDR_COLLECTION='warnings';
const METEOALARM_EDR_LEGACY_QUERY_PATTERNS=[/[?&](?:archive|sent_before|sent_after|active_before|active_after)=/i,/\/archive(?:[/?#]|$)/i];
async function meteoalarmEdrAlerts(env,lat,lon,country,language='de'){
 const endpoint=adapterEndpoint(env,'MID_METEOALARM_EDR_POINT_ENDPOINT');if(!endpoint)return{configured:false,alerts:[]};if(METEOALARM_EDR_LEGACY_QUERY_PATTERNS.some(pattern=>pattern.test(endpoint.toString())))throw new Error('MeteoAlarm-EDR-Adapter nutzt ein veraltetes API-Schema');
 endpoint.searchParams.set('collection',METEOALARM_EDR_COLLECTION);endpoint.searchParams.set('lat',String(lat));endpoint.searchParams.set('lon',String(lon));endpoint.searchParams.set('country',String(country||''));endpoint.searchParams.set('language',language||'de');endpoint.searchParams.set('active','now');
 const token=String(env?.MID_METEOALARM_EDR_TOKEN||'').trim(),headers={Accept:'application/geo+json,application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`};if(token)headers.Authorization=`Bearer ${token}`;
 const response=await fetchWithDeadline(endpoint.toString(),{headers},10000);if(!response.ok)throw new Error(`MeteoAlarm EDR Adapter HTTP ${response.status}`);const raw=await response.json(),rows=Array.isArray(raw?.features)?raw.features.map(feature=>({...feature?.properties,geometry:feature?.geometry})):Array.isArray(raw?.alerts)?raw.alerts:Array.isArray(raw?.data)?raw.data:[];
 const alerts=rows.map((row,index)=>{const p=row?.properties??row,id=String(p?.id??p?.identifier??p?.capIdentifier??`meteoalarm-edr-${index}`),headline=String(p?.headline??p?.event??p?.title??'Amtliche Wetterwarnung'),description=String(p?.description??p?.text??p?.summary??'').trim();if(!headline&&!description)return null;return{id,headline,description:description||'Für diese amtliche Warnung liegt kein zusätzlicher Meldungstext vor.',instruction:p?.instruction||p?.response||undefined,level:meteoalarmCapLevel(p?.awareness_level?`<parameter><valueName>awareness_level</valueName><value>${p.awareness_level}</value></parameter>`:'',String(p?.severity??'')),severity:p?.severity||undefined,event:p?.event||undefined,source:String(p?.senderName??p?.sender??'MeteoAlarm / nationale Wetterbehörde'),area:p?.areaDesc??p?.area??p?.area_name??undefined,effective:safeDate(p?.effective??p?.sent),onset:safeDate(p?.onset),expires:safeDate(p?.expires??p?.ends),url:p?.cap_url??p?.capUrl??p?.url??undefined}}).filter(Boolean);
 return{configured:true,alerts:dedupeAlerts(alerts),provider:'MeteoAlarm OGC EDR / CAP 1.2'};
}
async function officialAlertsWithModernMeteoAlarm(lat,lon,country,name,region,district,language,env){const base=await officialAlerts(lat,lon,country,name,region,district,language);const code=base.countryCode||await resolveCountryCode(country,lat,lon,name,region);if(!FEED_SLUGS[code]||!adapterEndpoint(env,'MID_METEOALARM_EDR_POINT_ENDPOINT'))return base;try{const edr=await meteoalarmEdrAlerts(env,lat,lon,code,language);if(!edr.alerts.length)return{...base,sourceStatus:{...(base.sourceStatus||{}),meteoalarmEdr:'configured-no-active-warning'}};return{...base,alerts:dedupeAlerts([...(base.alerts||[]),...edr.alerts]),provider:`${base.provider} + MeteoAlarm OGC EDR`,sourceStatus:{...(base.sourceStatus||{}),meteoalarmEdr:'active',meteoalarmEdrCollection:METEOALARM_EDR_COLLECTION,cap:'1.2'}}}catch(error){return{...base,sourceStatus:{...(base.sourceStatus||{}),meteoalarmEdr:'fallback-to-national',meteoalarmEdrError:'Wetterquelle vorübergehend nicht verfügbar.'}}}}


function konradTimestamp(filename=''){
 const match=String(filename).match(/KONRAD3D_(\d{8})T(\d{6})\.xml$/i);if(!match)return undefined;
 const date=match[1],time=match[2],value=Date.UTC(Number(date.slice(0,4)),Number(date.slice(4,6))-1,Number(date.slice(6,8)),Number(time.slice(0,2)),Number(time.slice(2,4)),Number(time.slice(4,6)));return Number.isFinite(value)?value:undefined;
}
function latestKonradFilename(indexHtml){
 const now=Date.now(),names=[...String(indexHtml).matchAll(/KONRAD3D_\d{8}T\d{6}\.xml/gi)].map(match=>match[0]),unique=[...new Set(names)].map(name=>({name,time:konradTimestamp(name)})).filter(item=>Number.isFinite(item.time)&&item.time<=now+10*60000&&item.time>=now-36*3600000).sort((a,b)=>b.time-a.time);return unique[0];
}
function tagNumber(xml,tag){const value=number(tagValue(xml,tag));return value!==undefined&&value>-999000000?value:undefined}
function tagNumberAny(xml,...tags){for(const tag of tags){const value=tagNumber(xml,tag);if(value!==undefined)return value}return undefined}
function heightKm(value){const numeric=number(value);if(numeric===undefined||numeric<0)return undefined;return numeric>100?numeric/1000:numeric}
function hailSizeCm(value){const numeric=number(value);if(numeric===undefined||numeric<=0)return undefined;return numeric>20?numeric/10:numeric}
function konradFeatureMatches(xml){return[...String(xml).matchAll(/<(?:(?:\w+):)?feature\b([^>]*)>([\s\S]*?)<\/(?:(?:\w+):)?feature>/gi)]}
function konradAttribute(attrs,name){return decodeXml(String(attrs||'').match(new RegExp(`\\b${name}=["']([^"']+)["']`,'i'))?.[1]||'')}
function konradLengthKm(block,...tags){
 for(const tag of tags){const match=String(block).match(new RegExp(`<(?:(?:\\w+):)?${tag}\\b([^>]*)>([^<]+)<\\/(?:(?:\\w+):)?${tag}>`,'i'));if(!match)continue;const value=number(decodeXml(match[2]));if(value===undefined||value<0)continue;const units=(konradAttribute(match[1],'unit')||konradAttribute(match[1],'units')).toLowerCase();if(/(^|[^k])m($|[^a-z])|meter/.test(units))return value/1000;if(/km|kilometer/.test(units))return value;return value>100?value/1000:value}
 return undefined;
}
function konradAreaKm2(block,...tags){
 for(const tag of tags){const match=String(block).match(new RegExp(`<(?:(?:\\w+):)?${tag}\\b([^>]*)>([^<]+)<\\/(?:(?:\\w+):)?${tag}>`,'i'));if(!match)continue;const value=number(decodeXml(match[2]));if(value===undefined||value<0)continue;const units=(konradAttribute(match[1],'unit')||konradAttribute(match[1],'units')).toLowerCase();if(/km2|km²|square.?kilometer/.test(units))return value;if(/(^|[^k])m2|m²|square.?meter/.test(units))return value/1e6;return value>100000?value/1e6:value}
 return undefined;
}
function konradSpeedKmh(block,...tags){
 for(const tag of tags){const match=String(block).match(new RegExp(`<(?:(?:\\w+):)?${tag}\\b([^>]*)>([^<]+)<\\/(?:(?:\\w+):)?${tag}>`,'i'));if(!match)continue;const value=number(decodeXml(match[2]));if(value===undefined||value<0)continue;const units=(konradAttribute(match[1],'unit')||konradAttribute(match[1],'units')).toLowerCase();if(/m\/?s|meter.*second/.test(units))return value*3.6;if(/kt|knot/.test(units))return value*1.852;return value}
 return undefined;
}
function konradCoordinatePairs(block){const latitudes=tagValues(block,'latitude').map(number),longitudes=tagValues(block,'longitude').map(number),points=[];for(let index=0;index<Math.min(latitudes.length,longitudes.length);index++){const latitude=latitudes[index],longitude=longitudes[index];if(latitude===undefined||longitude===undefined||Math.abs(latitude)>90||Math.abs(longitude)>180)continue;points.push({latitude,longitude})}return points}
function konradFootprint(geometry,latitude,longitude){
 const candidates=[...blocks(geometry,'polygon'),...blocks(geometry,'geodetic_coordinates'),...blocks(geometry,'geodetic_coordinate_list')],rows=[];
 for(const block of candidates){const points=konradCoordinatePairs(block);if(points.length<3)continue;const maximum=Math.max(...points.map(point=>distance(latitude,longitude,point.latitude,point.longitude)/1000));if(!Number.isFinite(maximum)||maximum>80)continue;const unique=points.filter((point,index,list)=>index===0||distance(point.latitude,point.longitude,list[index-1].latitude,list[index-1].longitude)>50);if(unique.length>=3)rows.push(unique)}
 return rows.sort((a,b)=>b.length-a.length)[0]||[];
}
function konradFootprintCenter(points,latitude,longitude){if(!points?.length)return{latitude,longitude};const center={latitude:points.reduce((sum,point)=>sum+point.latitude,0)/points.length,longitude:points.reduce((sum,point)=>sum+point.longitude,0)/points.length};return distance(latitude,longitude,center.latitude,center.longitude)<=18000?center:{latitude,longitude}}
function konradForecasts(feature,lat,lon,referenceMs){
 const rows=[],seen=new Set(),names='centroid_forecast|forecast_centroid|centroid_prediction|forecast_position|predicted_position|position_forecast';
 for(const match of String(feature).matchAll(new RegExp(`<(?:(?:\\w+):)?(?:${names})\\b([^>]*)>([\\s\\S]*?)<\\/(?:(?:\\w+):)?(?:${names})>`,'gi'))){
  const attrs=match[1],block=match[2],coordinate=blocks(block,'geodetic_coordinate')[0]||blocks(block,'coordinate')[0]||blocks(block,'centroid_3d')[0]||blocks(block,'centroid')[0]||blocks(block,'position')[0]||block,clat=tagNumberAny(coordinate,'latitude','lat'),clon=tagNumberAny(coordinate,'longitude','lon');if(clat===undefined||clon===undefined)continue;
  const rawTime=konradAttribute(attrs,'forecast_time')||konradAttribute(attrs,'valid_time')||konradAttribute(attrs,'time')||tagValue(block,'forecast_time')||tagValue(block,'valid_time')||tagValue(block,'time'),parsedTime=safeDate(rawTime),parsedMs=parsedTime?Date.parse(parsedTime):NaN,rawLead=number(konradAttribute(attrs,'lead_time_minutes')||konradAttribute(attrs,'forecast_minutes')||konradAttribute(attrs,'lead_time')||tagValue(block,'lead_time_minutes')||tagValue(block,'forecast_minutes')||tagValue(block,'lead_time')||tagValue(block,'time_offset')),leadMinutes=rawLead===undefined?NaN:rawLead>90&&rawLead<=7200?rawLead/60:rawLead,minutes=Number.isFinite(parsedMs)?Math.round((parsedMs-referenceMs)/60000):Number.isFinite(leadMinutes)?Math.round(leadMinutes):NaN;if(!Number.isFinite(minutes)||minutes<0||minutes>90)continue;
  const ellipse=blocks(block,'uncertainty_ellipse')[0]||blocks(block,'position_uncertainty')[0]||blocks(block,'ellipse')[0]||'',majorAxis=Math.max(0,konradLengthKm(ellipse,'semi_major_axis','major_axis','uncertainty_major_axis')||0),minorAxis=Math.max(0,konradLengthKm(ellipse,'semi_minor_axis','minor_axis','uncertainty_minor_axis')||majorAxis),orientation=tagNumberAny(ellipse,'orientation','azimuth','angle'),time=parsedTime||new Date(referenceMs+minutes*60000).toISOString(),key=`${minutes}:${clat.toFixed(5)}:${clon.toFixed(5)}`;if(seen.has(key))continue;seen.add(key);const rawDistanceKm=distance(lat,lon,clat,clon)/1000;rows.push({time,minutes,latitude:clat,longitude:clon,distanceKm:rawDistanceKm,effectiveDistanceKm:Math.max(0,rawDistanceKm-majorAxis),uncertaintyKm:majorAxis,uncertaintyMinorKm:minorAxis,uncertaintyOrientationDeg:orientation});
 }
 return rows.sort((a,b)=>a.minutes-b.minutes);
}

function parseKonradCells(xml,lat,lon,observedAt){
 const referenceMs=Date.parse(observedAt),cells=[];for(const match of konradFeatureMatches(xml)){
  const attrs=match[1],feature=match[2],geometry=blocks(feature,'geometry')[0]||feature,centroid=blocks(geometry,'centroid_3d')[0]||geometry,coordinate=blocks(centroid,'geodetic_coordinate')[0]||centroid,clat=tagNumber(coordinate,'latitude'),clon=tagNumber(coordinate,'longitude');if(clat===undefined||clon===undefined)continue;
  const currentFootprint=konradFootprint(geometry,clat,clon),displayCenter=konradFootprintCenter(currentFootprint,clat,clon),displayLatitude=displayCenter.latitude,displayLongitude=displayCenter.longitude,intensity=blocks(feature,'intensity')[0]||feature,hymec=blocks(feature,'hymec')[0]||'',lightning=blocks(feature,'lightning')[0]||'',tracking=blocks(feature,'tracking')[0]||'',radar=blocks(feature,'radar')[0]||blocks(feature,'radar_attributes')[0]||feature,qpe=blocks(feature,'qpe')[0]||blocks(feature,'precipitation')[0]||'',environment=blocks(feature,'nwp')[0]||blocks(feature,'environment')[0]||blocks(feature,'atmosphere')[0]||'',currentDistanceKm=distance(lat,lon,displayLatitude,displayLongitude)/1000,forecasts=konradForecasts(feature,lat,lon,referenceMs),bestForecast=forecasts.reduce((best,row)=>!best||row.distanceKm<best.distanceKm?row:best,undefined),bestEffectiveForecast=forecasts.reduce((best,row)=>!best||row.effectiveDistanceKm<best.effectiveDistanceKm?row:best,undefined),trackForecast=forecasts.filter(row=>row.minutes>=10).at(-1)||forecasts.at(-1),centerApproaching=Boolean(bestForecast&&bestForecast.distanceKm+2<currentDistanceKm),relevanceDistanceKm=Math.min(currentDistanceKm,bestEffectiveForecast?.effectiveDistanceKm??Infinity),arrivalMinutes=currentDistanceKm<=20?0:centerApproaching&&bestForecast&&bestForecast.distanceKm<=35?bestForecast.minutes:undefined;
  const severityRaw=tagNumberAny(intensity,'severity','severity_category')||0,severity=Math.max(0,Math.min(3,Math.round(severityRaw))),severityPrecise=tagNumberAny(intensity,'severity_precise','severity_value','severity_index'),trend=Math.max(-2,Math.min(2,Math.round(tagNumber(intensity,'severity_trend_category')||0))),hailFlag=Math.max(0,Math.min(3,Math.round(tagNumber(intensity,'hail_flag')||0))),heavyRainFlag=Math.max(0,Math.min(3,Math.round(tagNumber(intensity,'heavy_rain_flag')||0))),gustFlagRaw=tagNumber(intensity,'gust_flag'),gustFlag=gustFlagRaw===undefined?undefined:Math.max(0,Math.min(3,Math.round(gustFlagRaw))),lightningRate=Math.max(0,tagNumber(lightning,'lightning_rate')||0),areaHail=Math.max(0,tagNumber(hymec,'area_hail')||0),areaLargeHail=Math.max(0,tagNumber(hymec,'area_large_hail')||0),speedKmh=Math.max(0,konradSpeedKmh(tracking,'cell_speed','speed')||0),trackingDirection=tagNumber(tracking,'cell_direction')??tagNumber(tracking,'cell_motion_direction')??tagNumber(tracking,'direction'),maxReflectivityDbz=tagNumberAny(radar,'maximum_reflectivity','max_reflectivity','reflectivity_max','max_dbz'),meanReflectivityDbz=tagNumberAny(radar,'mean_reflectivity','average_reflectivity'),echoTopKm=heightKm(tagNumberAny(radar,'echo_top_18dbz','echo_top','etop_18dbz','maximum_echo_top')),echoBottomKm=heightKm(tagNumberAny(radar,'echo_bottom_18dbz','echo_bottom','ebase_18dbz','minimum_echo_bottom')),vilKgM2=tagNumberAny(radar,'vil','vertically_integrated_liquid'),vilDensityGm3=tagNumberAny(radar,'vil_density','vertically_integrated_liquid_density'),cellAreaKm2=konradAreaKm2(geometry,'covered_area','cell_area','area_km2'),detectionCount=tagNumberAny(feature,'detection_count','number_of_detections','n_detections'),rainAmountMm=tagNumberAny(qpe,'precipitation_amount','rain_amount','maximum_precipitation','qpe_amount'),maxHailSizeCm=hailSizeCm(tagNumberAny(hymec,'maximum_hail_size','max_hail_size','hail_size')),windGustKmh=tagNumberAny(intensity,'maximum_gust_kmh','gust_speed_kmh','max_gust_kmh'),nearGroundClass=tagNumberAny(hymec,'near_ground_class','ground_hail_class','hail_class_ground'),muCapeJkg=tagNumberAny(environment,'mu_cape','mucape','most_unstable_cape'),windShear06Ms=tagNumberAny(environment,'wind_shear_0_6km','bulk_shear_0_6km','deep_layer_shear');
  const currentImpactRadiusKm=Math.max(3,Math.min(18,Number.isFinite(cellAreaKm2)&&cellAreaKm2>0?Math.sqrt(cellAreaKm2/Math.PI):Math.max(4,Math.min(12,Number(trackForecast?.uncertaintyKm)||6)))),trackForecasts=forecasts.map(row=>({time:row.time,minutes:row.minutes,latitude:row.latitude,longitude:row.longitude,distanceKm:row.distanceKm,effectiveDistanceKm:row.effectiveDistanceKm,uncertaintyKm:row.uncertaintyKm,uncertaintyMinorKm:row.uncertaintyMinorKm,uncertaintyOrientationDeg:row.uncertaintyOrientationDeg}));
  cells.push({id:konradAttribute(attrs,'identifier')||tagValue(feature,'identifier')||`cell-${cells.length+1}`,latitude:clat,longitude:clon,displayLatitude,displayLongitude,currentFootprint,currentDistanceKm,siteBearingDeg:Number(bearingTowards(lat,lon,clat,clon).toFixed(1)),relevanceDistanceKm,currentImpactRadiusKm,trackForecasts,forecastDistanceKm:bestForecast?.distanceKm,forecastEffectiveDistanceKm:bestEffectiveForecast?.effectiveDistanceKm,forecastUncertaintyKm:bestForecast?.uncertaintyKm,forecastTime:bestForecast?.time,forecastLatitude:bestForecast?.latitude,forecastLongitude:bestForecast?.longitude,trackForecastTime:trackForecast?.time,trackForecastLatitude:trackForecast?.latitude,trackForecastLongitude:trackForecast?.longitude,trackForecastUncertaintyKm:trackForecast?.uncertaintyKm,motionDirectionDeg:trackForecast?Number(bearingTowards(clat,clon,trackForecast.latitude,trackForecast.longitude).toFixed(1)):bestForecast?Number(bearingTowards(clat,clon,bestForecast.latitude,bestForecast.longitude).toFixed(1)):Number.isFinite(trackingDirection)?Number((((trackingDirection%360)+360)%360).toFixed(1)):undefined,arrivalMinutes,isApproaching:centerApproaching,severity,severityPrecise,trend,hailFlag,heavyRainFlag,gustFlag,lightningRate,areaHail,areaLargeHail,speedKmh,maxReflectivityDbz,meanReflectivityDbz,echoTopKm,echoBottomKm,vilKgM2,vilDensityGm3,cellAreaKm2,detectionCount,rainAmountMm,maxHailSizeCm,windGustKmh,nearGroundClass,muCapeJkg,windShear06Ms});
 }
 // A trajectory is only publishable when KONRAD3D supplied a real multi-point
 // association. Motion vectors alone must never be expanded into a route.
 for(const cell of cells){const official=(cell.trackForecasts||[]).filter(point=>Number(point?.minutes)>0);cell.trackQuality=official.length>=2&&Number(official.at(-1)?.minutes)-Number(official[0]?.minutes)>=10?'official':'insufficient'}
 const deduped=[];for(const cell of cells.sort((a,b)=>a.relevanceDistanceKm-b.relevanceDistanceKm)){const key=String(cell.id||'').trim().toLowerCase(),existing=deduped.find(row=>String(row.id||'').trim().toLowerCase()===key&&key);if(!existing)deduped.push(cell);else if((cell.severity||0)>(existing.severity||0)||Number(cell.maxReflectivityDbz||0)>Number(existing.maxReflectivityDbz||0))Object.assign(existing,cell)}return deduped;
}
function mesocycloneTimestamp(filename=''){const match=String(filename).match(/meso_(\d{8})_(\d{4})\.xml$/i);if(!match)return undefined;const date=match[1],time=match[2];return Date.UTC(Number(date.slice(0,4)),Number(date.slice(4,6))-1,Number(date.slice(6,8)),Number(time.slice(0,2)),Number(time.slice(2,4)))}
function latestMesocycloneFilename(indexHtml){const now=Date.now(),names=[...String(indexHtml).matchAll(/meso_\d{8}_\d{4}\.xml/gi)].map(match=>match[0]);return[...new Set(names)].map(name=>({name,time:mesocycloneTimestamp(name)})).filter(item=>Number.isFinite(item.time)&&item.time<=now+10*60000&&item.time>=now-36*3600000).sort((a,b)=>b.time-a.time)[0]}
function parseMesocycloneDetections(xml){
 const events=[...String(xml).matchAll(/<(?:(?:\w+):)?event\b([^>]*)>([\s\S]*?)<\/(?:(?:\w+):)?event>/gi)];
 if(events.length)return events.map((match,index)=>{const attrs=match[1],event=match[2],moving=blocks(event,'moving-point')[0]||blocks(event,'moving_point')[0]||blocks(event,'geodetic_coordinate')[0]||event,latitude=tagNumberAny(moving,'latitude','lat'),longitude=tagNumberAny(moving,'longitude','lon');if(latitude===undefined||longitude===undefined)return null;const parameters=blocks(event,'nowcast-parameters')[0]||blocks(event,'nowcast_parameters')[0]||event,ellipse=blocks(event,'ellipse')[0]||event,polarMotion=blocks(moving,'polar_motion')[0]||blocks(moving,'polar-motion')[0]||moving,rawTime=tagValue(event,'time'),observedAt=safeDate(rawTime&&/([zZ]|[+-]\d{2}:?\d{2})$/.test(rawTime)?rawTime:rawTime?`${rawTime}Z`:undefined),level=tagNumberAny(parameters,'meso_intensity','mesocyclone_intensity','rank'),bottom=heightKm(tagNumberAny(parameters,'mesocyclone_base','bottom_height','base_height','mesocyclone_bottom')),top=heightKm(tagNumberAny(parameters,'mesocyclone_top','top_height','upper_height')),diameter=tagNumberAny(parameters,'mesocyclone_diameter','diameter','diameter_km')??tagNumberAny(ellipse,'major_axis'),diameterEquivalent=tagNumberAny(parameters,'mesocyclone_diameter_equivalent'),echoTop=heightKm(tagNumberAny(parameters,'mesocyclone_echotop','echo_top')),vil=tagNumberAny(parameters,'mesocyclone_vil','vil'),meanReflectivity=tagNumberAny(parameters,'mean_dbz','mean_reflectivity'),maxReflectivity=tagNumberAny(parameters,'max_dbz','max_reflectivity'),shearMean=tagNumberAny(parameters,'mesocyclone_shear_mean'),shearMax=tagNumberAny(parameters,'mesocyclone_shear_max'),momentumMean=tagNumberAny(parameters,'mesocyclone_momentum_mean'),momentumMax=tagNumberAny(parameters,'mesocyclone_momentum_max'),shearVectors=tagNumberAny(parameters,'mesocyclone_shear_vectors'),shearFeatures=tagNumberAny(parameters,'mesocyclone_shear_features'),velocityMax=tagNumberAny(parameters,'mesocyclone_velocity_max'),rotationalVelocityMax=tagNumberAny(parameters,'mesocyclone_velocity_rotational_max'),rotationalVelocityMean=tagNumberAny(parameters,'mesocyclone_velocity_rotational_mean'),rotationalVelocityGround=tagNumberAny(parameters,'mesocyclone_velocity_rotational_max_closest_to_ground'),motionSpeedKmh=tagNumberAny(polarMotion,'speed'),orientationDeg=tagNumberAny(ellipse,'orientation'),tornado=tagNumberAny(parameters,'tornado_probability','tornado_probability_percent','tornado_prob');return{id:konradAttribute(attrs,'ID')||tagValue(event,'identifier')||`meso-${index+1}`,latitude,longitude,observedAt,level,bottom,top,diameter,diameterEquivalent,echoTop,vil,meanReflectivity,maxReflectivity,shearMean,shearMax,momentumMean,momentumMax,shearVectors,shearFeatures,velocityMax,rotationalVelocityMax,rotationalVelocityMean,rotationalVelocityGround,motionSpeedKmh,orientationDeg,tornado}}).filter(Boolean);
 const blocksFound=[...blocks(xml,'mesocyclone'),...blocks(xml,'detection'),...blocks(xml,'feature')],rows=blocksFound.length?blocksFound:[String(xml)];return rows.map((block,index)=>{const coordinate=blocks(block,'geodetic_coordinate')[0]||blocks(block,'centroid')[0]||block,latitude=tagNumberAny(coordinate,'latitude','lat'),longitude=tagNumberAny(coordinate,'longitude','lon');if(latitude===undefined||longitude===undefined)return null;const level=tagNumberAny(block,'rank','mesocyclone_rank','severity','strength_class','meso_class'),bottom=heightKm(tagNumberAny(block,'bottom_height','base_height','mesocyclone_bottom','lower_height')),top=heightKm(tagNumberAny(block,'top_height','mesocyclone_top','upper_height')),diameter=tagNumberAny(block,'diameter','diameter_km','mesocyclone_diameter'),tornado=tagNumberAny(block,'tornado_probability','tornado_probability_percent','tornado_prob');return{id:tagValue(block,'identifier')||tagValue(block,'id')||`meso-${index+1}`,latitude,longitude,level,bottom,top,diameter,tornado}}).filter(Boolean)
}
async function latestMesocycloneDetections(){for(const root of DWD_MESOCYCLONE_ROOTS){try{const index=await fetchText(root,{'Accept':'text/html,application/xhtml+xml'}),latest=latestMesocycloneFilename(index);if(!latest||Date.now()-latest.time>35*60000)continue;const xml=await fetchText(new URL(latest.name,root).toString(),{'Accept':'application/xml,text/xml,*/*'});return parseMesocycloneDetections(xml)}catch{}}return[]}
function attachMesocyclones(cells,detections){return cells.map(cell=>{let nearest,nearestDistance=Infinity;for(const detection of detections){const current=distance(cell.latitude,cell.longitude,detection.latitude,detection.longitude)/1000;if(current<nearestDistance){nearest=detection;nearestDistance=current}}if(!nearest||nearestDistance>30)return cell;return{...cell,mesocycloneDetected:true,mesocycloneObservedAt:nearest.observedAt,mesocycloneLevel:nearest.level,mesocycloneBottomKm:nearest.bottom,mesocycloneTopKm:nearest.top,mesocycloneDiameterKm:nearest.diameter,mesocycloneDiameterEquivalentKm:nearest.diameterEquivalent,mesocycloneEchoTopKm:nearest.echoTop,mesocycloneVilKgM2:nearest.vil,mesocycloneMeanReflectivityDbz:nearest.meanReflectivity,mesocycloneMaxReflectivityDbz:nearest.maxReflectivity,mesocycloneShearMean:nearest.shearMean,mesocycloneShearMax:nearest.shearMax,mesocycloneMomentumMean:nearest.momentumMean,mesocycloneMomentumMax:nearest.momentumMax,mesocycloneShearVectors:nearest.shearVectors,mesocycloneShearFeatures:nearest.shearFeatures,mesocycloneVelocityMaxMs:nearest.velocityMax,mesocycloneVelocityRotationalMaxMs:nearest.rotationalVelocityMax,mesocycloneVelocityRotationalMeanMs:nearest.rotationalVelocityMean,mesocycloneVelocityRotationalGroundMs:nearest.rotationalVelocityGround,mesocycloneMotionSpeedKmh:nearest.motionSpeedKmh,mesocycloneOrientationDeg:nearest.orientationDeg,tornadoProbabilityPercent:nearest.tornado,mesocycloneDistanceKm:nearestDistance}})}

const stormPlaceCatalogCache=new Map();
const stormReversePlaceCache=new Map();
function stormPlaceTypePriority(value=''){return({city:6,town:5,village:4,hamlet:3,suburb:2,neighbourhood:1,reference:7,locality:2}[String(value).toLowerCase()]??0)}
function stormPlaceWindow(observedAt,minutes,marginMinutes){const base=Date.parse(String(observedAt||''));if(!Number.isFinite(base))return{};const center=base+Math.max(0,minutes)*60000,margin=Math.max(0,marginMinutes)*60000;return{arrivalAt:new Date(center).toISOString(),arrivalWindowStartAt:new Date(center-margin).toISOString(),arrivalWindowEndAt:new Date(center+margin).toISOString()}}
function normalizeStormPlaceName(value=''){return String(value||'').trim().replace(/\s+/g,' ')}
function stormMotionEstimate(cell,actualTrack){
 const declaredDirection=number(cell.motionDirectionDeg),declaredSpeed=number(cell.speedKmh);
 if(declaredDirection!==undefined&&declaredSpeed!==undefined&&declaredSpeed>0)return{direction:(declaredDirection+360)%360,speedKmh:Math.min(180,Math.max(5,declaredSpeed)),source:'product'};
 const last=actualTrack.at(-1),previous=actualTrack.length>1?actualTrack.at(-2):undefined;
 if(last&&previous&&Number(last.minutes)>Number(previous.minutes)){const elapsedHours=(Number(last.minutes)-Number(previous.minutes))/60,travelKm=distance(previous.latitude,previous.longitude,last.latitude,last.longitude)/1000;if(elapsedHours>0&&travelKm>.1)return{direction:bearingTowards(previous.latitude,previous.longitude,last.latitude,last.longitude),speedKmh:Math.min(180,Math.max(5,travelKm/elapsedHours)),source:'track'}}
 return{direction:declaredDirection!==undefined?(declaredDirection+360)%360:0,speedKmh:declaredSpeed!==undefined?Math.min(180,Math.max(5,declaredSpeed)):35,source:'fallback'}
}
function stormTrackPoints(cell){
 const originLatitude=number(cell.latitude),originLongitude=number(cell.longitude);if(originLatitude===undefined||originLongitude===undefined)return[];
 const actual=[{latitude:originLatitude,longitude:originLongitude,minutes:0,time:undefined,uncertaintyKm:0,synthetic:false},...(Array.isArray(cell.trackForecasts)?cell.trackForecasts:[]).map(row=>({latitude:number(row?.latitude),longitude:number(row?.longitude),minutes:number(row?.minutes),time:row?.time,uncertaintyKm:Math.max(0,number(row?.uncertaintyKm)||0),synthetic:false})).filter(row=>row.latitude!==undefined&&row.longitude!==undefined&&row.minutes!==undefined&&row.minutes>0&&row.minutes<=90)].sort((a,b)=>a.minutes-b.minutes);
 const deduped=[];for(const point of actual){const existing=deduped.find(row=>Math.abs(row.minutes-point.minutes)<.5);if(existing){if(point.uncertaintyKm<existing.uncertaintyKm)Object.assign(existing,point)}else deduped.push(point)}
 const motion=stormMotionEstimate(cell,deduped),last=deduped.at(-1)||deduped[0],remainingStart=Math.max(10,Math.ceil((Number(last.minutes)+.1)/10)*10);
 for(let minutes=remainingStart;minutes<=60;minutes+=10){const elapsedMinutes=minutes-Number(last.minutes),projected=destinationPoint(last.latitude,last.longitude,motion.direction,motion.speedKmh*elapsedMinutes/60),uncertaintyKm=Math.min(22,Math.max(Number(last.uncertaintyKm)||0,1.4+minutes*.13));deduped.push({...projected,minutes,time:undefined,uncertaintyKm,synthetic:true})}
 return deduped.sort((a,b)=>a.minutes-b.minutes)
}
function stormCorridorBounds(cell){const points=stormTrackPoints(cell);if(!points.length)return null;const impact=Math.max(3,Number(cell.currentImpactRadiusKm)||6),padding=Math.max(impact,...points.map(point=>impact+Math.max(0,Number(point.uncertaintyKm)||0)),8),latitudes=points.map(point=>point.latitude),longitudes=points.map(point=>point.longitude),midLat=latitudes.reduce((sum,value)=>sum+value,0)/Math.max(1,latitudes.length),latPad=padding/111,lonPad=padding/(111*Math.max(.25,Math.cos(midLat*Math.PI/180)));return{south:Math.max(-89.9,Math.min(...latitudes)-latPad),west:Math.max(-179.9,Math.min(...longitudes)-lonPad),north:Math.min(89.9,Math.max(...latitudes)+latPad),east:Math.min(179.9,Math.max(...longitudes)+lonPad),paddingKm:padding}}
function stormCatalogCacheKey(track,impact){return`${track.filter((_,index)=>index===0||index===track.length-1||index%2===0).map(point=>`${point.latitude.toFixed(2)},${point.longitude.toFixed(2)},${Math.round(point.minutes)}`).join('|')}:${Math.round(impact)}`}
function stormTrackQuerySamples(track){const samples=[];for(const point of track){if(point.minutes===0||point.minutes>=60||Math.round(point.minutes)%10===0)samples.push(point)}return samples.slice(0,8)}
function parseOverpassStormPlaces(raw){return(Array.isArray(raw?.elements)?raw.elements:[]).map(element=>{const latitude=number(element?.lat??element?.center?.lat),longitude=number(element?.lon??element?.center?.lon),name=normalizeStormPlaceName(element?.tags?.['name:de']||element?.tags?.name),placeType=String(element?.tags?.place||'').toLowerCase(),population=number(String(element?.tags?.population||'').replace(/[^0-9.]/g,''));if(latitude===undefined||longitude===undefined||!name)return null;return{name,latitude,longitude,placeType,population,countryCode:String(element?.tags?.['addr:country']||element?.tags?.['is_in:country_code']||'').toUpperCase()||undefined}}).filter(Boolean)}
async function overpassStormPlaces(track,impact){
 const key=stormCatalogCacheKey(track,impact),cached=stormPlaceCatalogCache.get(key);if(cached&&cached.expires>Date.now())return cached.places;
 const clauses=[];for(const point of stormTrackQuerySamples(track)){const radius=Math.round(Math.max(4500,(impact+Math.max(0,Number(point.uncertaintyKm)||0)+2)*1000)),center=`${radius},${Number(point.latitude).toFixed(5)},${Number(point.longitude).toFixed(5)}`;for(const kind of ['node','way','relation'])clauses.push(`${kind}["place"~"^(city|town|village|hamlet|suburb)$"](around:${center});`)}
 const query=`[out:json][timeout:6];(${clauses.join('')});out center tags;`,body=new URLSearchParams({data:query}).toString();
 const requests=OVERPASS_ENDPOINTS.map(async endpoint=>{const response=await fetchWithDeadline(endpoint,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded;charset=UTF-8','User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://github.com/MeteoMartini/MID)`},body},6000);if(!response.ok)throw new Error(`${new URL(endpoint).hostname}: HTTP ${response.status}`);return parseOverpassStormPlaces(await response.json())});
 let places;try{places=await Promise.any(requests)}catch(error){throw new Error(`Ortsdaten nicht erreichbar: ${'Wetterquelle vorübergehend nicht verfügbar.'}`)}
 stormPlaceCatalogCache.set(key,{expires:Date.now()+6*3600000,places});if(stormPlaceCatalogCache.size>32)stormPlaceCatalogCache.delete(stormPlaceCatalogCache.keys().next().value);return places
}
function localTrackCoordinates(origin,point){const meanLat=(origin.latitude+point.latitude)*.5*Math.PI/180;return{x:(point.longitude-origin.longitude)*111.32*Math.max(.2,Math.cos(meanLat)),y:(point.latitude-origin.latitude)*110.57}}
function closestStormTrackProjection(place,track,impactRadiusKm){
 const origin=track[0],target=localTrackCoordinates(origin,place);let best=null;
 if(track.length===1){const distanceKm=distance(origin.latitude,origin.longitude,place.latitude,place.longitude)/1000;return{score:distanceKm-impactRadiusKm*.15,distanceKm,minutes:0,uncertaintyKm:0,latitude:origin.latitude,longitude:origin.longitude}}
 for(let index=0;index<track.length-1;index++){const a=track[index],b=track[index+1],pa=localTrackCoordinates(origin,a),pb=localTrackCoordinates(origin,b),dx=pb.x-pa.x,dy=pb.y-pa.y,lengthSquared=dx*dx+dy*dy,t=lengthSquared>0?Math.max(0,Math.min(1,((target.x-pa.x)*dx+(target.y-pa.y)*dy)/lengthSquared)):0,x=pa.x+t*dx,y=pa.y+t*dy,distanceKm=Math.hypot(target.x-x,target.y-y),minutes=Number(a.minutes)+t*(Number(b.minutes)-Number(a.minutes)),uncertaintyKm=Math.max(0,Number(a.uncertaintyKm)||0)+t*(Math.max(0,Number(b.uncertaintyKm)||0)-Math.max(0,Number(a.uncertaintyKm)||0)),score=distanceKm-(minutes<=2?impactRadiusKm*.15:0);if(!best||score<best.score)best={score,distanceKm,minutes,uncertaintyKm,latitude:a.latitude+t*(b.latitude-a.latitude),longitude:a.longitude+t*(b.longitude-a.longitude)}}
 return best
}
function stormPlaceStatus(projection,currentDistanceKm,impactRadiusKm){if(Number.isFinite(currentDistanceKm)&&currentDistanceKm<=impactRadiusKm)return'now';if(!projection||projection.minutes<=2)return null;if(projection.distanceKm<=impactRadiusKm*.68)return'likely';if(projection.distanceKm<=impactRadiusKm)return'possible';if(projection.distanceKm<=impactRadiusKm+projection.uncertaintyKm)return'corridor';return null}
function stormStatusRank(status){return({now:4,likely:3,possible:2,corridor:1}[status]||0)}
function stormPlaceArrivalMargin(status,projection,cell){if(status==='now')return 0;const speed=Math.max(15,Number(cell.speedKmh)||35),uncertaintyMinutes=Math.max(0,Number(projection?.uncertaintyKm)||0)/speed*60;return Math.round(Math.min(30,Math.max(status==='likely'?5:status==='possible'?9:12,uncertaintyMinutes)))}
function dedupeStormPlaces(rows){const result=[];for(const row of rows.sort((a,b)=>a.arrivalMinutes-b.arrivalMinutes||stormStatusRank(b.status)-stormStatusRank(a.status)||stormPlaceTypePriority(b.placeType)-stormPlaceTypePriority(a.placeType)||(b.population||0)-(a.population||0))){const key=normalize(row.name).replace(/\s+/g,''),existing=result.find(item=>normalize(item.name).replace(/\s+/g,'')===key&&distance(item.latitude,item.longitude,row.latitude,row.longitude)<=35000);if(!existing){result.push(row);continue}const reference=Boolean(existing.isReferenceLocation||row.isReferenceLocation);if(stormStatusRank(row.status)>stormStatusRank(existing.status)||row.arrivalMinutes<existing.arrivalMinutes)Object.assign(existing,row);existing.isReferenceLocation=reference}return result}
function compactStormRouteSummary(places){const ordered=places.filter(place=>place.status!=='corridor').slice(0,8),names=[...new Set(ordered.map(place=>place.name))];if(!names.length)return'';if(names.length===1)return names[0];if(names.length===2)return`von ${names[0]} nach ${names[1]}`;return`von ${names[0]} über ${names.slice(1,-1).slice(0,3).join(', ')} nach ${names.at(-1)}`}
function reverseStormPlaceName(data){const administrative=Array.isArray(data?.localityInfo?.administrative)?data.localityInfo.administrative:[],administrativeName=administrative.map(item=>normalizeStormPlaceName(item?.name)).filter(Boolean).reverse().find(name=>name!==normalizeStormPlaceName(data?.principalSubdivision));return normalizeStormPlaceName(data?.locality||data?.city||administrativeName||data?.principalSubdivision)}
async function reverseStormPlace(latitude,longitude){
 const key=`${Number(latitude).toFixed(3)}:${Number(longitude).toFixed(3)}`,cached=stormReversePlaceCache.get(key);if(cached&&cached.expires>Date.now())return cached.place;
 const url=new URL(BIGDATA_REVERSE);url.searchParams.set('latitude',Number(latitude).toFixed(5));url.searchParams.set('longitude',Number(longitude).toFixed(5));url.searchParams.set('localityLanguage','de');const response=await fetchWithDeadline(url.toString(),{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://github.com/MeteoMartini/MID)`},cf:{cacheTtl:21600,cacheEverything:true}},5500);if(!response.ok)throw new Error(`HTTP ${response.status}`);const data=await response.json(),name=reverseStormPlaceName(data);if(!name)return null;const place={name,latitude:Number(latitude),longitude:Number(longitude),placeType:'locality',countryCode:String(data?.countryCode||'').toUpperCase()||undefined};stormReversePlaceCache.set(key,{expires:Date.now()+6*3600000,place});if(stormReversePlaceCache.size>160)stormReversePlaceCache.delete(stormReversePlaceCache.keys().next().value);return place
}
async function mapStormPlacesConcurrent(items,limit,mapper){const results=new Array(items.length),workers=Array.from({length:Math.min(Math.max(1,limit),items.length)},async(_,workerIndex)=>{for(let index=workerIndex;index<items.length;index+=Math.min(Math.max(1,limit),items.length)){try{results[index]=await mapper(items[index],index)}catch{results[index]=null}}});await Promise.all(workers);return results.filter(Boolean)}
async function fallbackStormPlaces(cell,lat,lon,observedAt){
 const track=stormTrackPoints(cell),impact=Math.max(3,Number(cell.currentImpactRadiusKm)||6);if(!track.length)return[];const direction=stormMotionEstimate(cell,track).direction,samples=[];
 for(const point of stormTrackQuerySamples(track)){samples.push({...point,status:point.minutes<=2?'now':'likely',distanceToTrackKm:0});if(point.minutes<=2||Math.round(point.minutes)%20===0){for(const side of [-1,1])samples.push({...destinationPoint(point.latitude,point.longitude,direction+side*90,impact*(point.minutes<=2?.65:.82)),minutes:point.minutes,status:point.minutes<=2?'now':'possible',uncertaintyKm:point.uncertaintyKm,distanceToTrackKm:impact*(point.minutes<=2?.65:.82)})}}
 const targetProjection=closestStormTrackProjection({latitude:lat,longitude:lon},track,impact),targetStatus=stormPlaceStatus(targetProjection,distance(lat,lon,cell.latitude,cell.longitude)/1000,impact);if(targetStatus)samples.push({latitude:lat,longitude:lon,minutes:targetStatus==='now'?0:targetProjection.minutes,status:targetStatus,uncertaintyKm:targetProjection?.uncertaintyKm||0,distanceToTrackKm:targetProjection?.distanceKm||0,isReferenceLocation:true});
 const places=await mapStormPlacesConcurrent(samples.slice(0,20),4,async sample=>{const reverse=await reverseStormPlace(sample.latitude,sample.longitude);if(!reverse)return null;const margin=stormPlaceArrivalMargin(sample.status,sample,cell);return{...reverse,status:sample.status,arrivalMinutes:Math.max(0,Math.round(sample.minutes||0)),distanceToTrackKm:Number(sample.distanceToTrackKm)||0,corridorWidthKm:impact+Math.max(0,Number(sample.uncertaintyKm)||0),confidence:sample.status==='now'?'high':sample.status==='likely'?'medium':'low',source:sample.status==='now'?'radar-footprint':sample.status==='corridor'?'uncertainty-corridor':'forecast-track',isReferenceLocation:Boolean(sample.isReferenceLocation),...stormPlaceWindow(observedAt,Number(sample.minutes)||0,margin)}});return dedupeStormPlaces(places).slice(0,30)
}
async function enrichStormAffectedPlaces(cell,lat,lon,observedAt){
 if(cell.trackQuality!=='official')return{...cell,trackForecasts:(cell.trackForecasts||[]).filter(point=>Number(point?.minutes)>0),affectedPlaces:[],affectedPlacesTotal:0,currentAffectedPlaceCount:0,futureAffectedPlaceCount:0,routeSummary:'',placeSource:'keine bestätigte KONRAD3D-Mehrpunkt-Zugspur'};
 const impact=Math.max(3,Number(cell.currentImpactRadiusKm)||6),track=stormTrackPoints(cell);if(!track.length)return cell;let catalog=[];try{catalog=await overpassStormPlaces(track,impact)}catch{}
 let rows=catalog.map(place=>{const currentDistanceKm=distance(cell.latitude,cell.longitude,place.latitude,place.longitude)/1000,projection=closestStormTrackProjection(place,track,impact),status=stormPlaceStatus(projection,currentDistanceKm,impact);if(!status)return null;const arrivalMinutes=status==='now'?0:Math.max(0,Math.round(projection.minutes)),margin=stormPlaceArrivalMargin(status,projection,cell);return{...place,status,arrivalMinutes,distanceToTrackKm:status==='now'?currentDistanceKm:projection.distanceKm,corridorWidthKm:impact+Math.max(0,projection.uncertaintyKm),confidence:status==='now'?'high':status==='likely'?'medium':status==='possible'?'medium':'low',source:status==='now'?'radar-footprint':status==='corridor'?'uncertainty-corridor':'forecast-track',...stormPlaceWindow(observedAt,arrivalMinutes,margin)}}).filter(Boolean);
 const siteCurrentDistanceKm=distance(cell.latitude,cell.longitude,lat,lon)/1000,siteProjection=closestStormTrackProjection({latitude:lat,longitude:lon},track,impact),siteStatus=stormPlaceStatus(siteProjection,siteCurrentDistanceKm,impact);if(siteStatus){let siteName='Bezugsort',siteCountry='';try{const reverse=await reverseStormPlace(lat,lon);if(reverse){siteName=reverse.name||siteName;siteCountry=reverse.countryCode||''}}catch{}const arrivalMinutes=siteStatus==='now'?0:Math.max(0,Math.round(siteProjection.minutes)),margin=stormPlaceArrivalMargin(siteStatus,siteProjection,cell);rows.push({name:siteName,latitude:lat,longitude:lon,placeType:'reference',countryCode:siteCountry||undefined,status:siteStatus,arrivalMinutes,distanceToTrackKm:siteStatus==='now'?siteCurrentDistanceKm:siteProjection.distanceKm,corridorWidthKm:impact+Math.max(0,siteProjection?.uncertaintyKm||0),confidence:siteStatus==='now'?'high':siteStatus==='likely'?'medium':siteStatus==='possible'?'medium':'low',source:'reference-location',isReferenceLocation:true,...stormPlaceWindow(observedAt,arrivalMinutes,margin)})}
 rows=dedupeStormPlaces(rows);const nonReferenceRows=rows.filter(place=>!place.isReferenceLocation),futureRows=rows.filter(place=>place.status!=='now');let fallbackUsed=false;if(rows.length<3||nonReferenceRows.length<2||futureRows.length<2){const fallback=await fallbackStormPlaces(cell,lat,lon,observedAt);if(fallback.length){rows=dedupeStormPlaces([...rows,...fallback]);fallbackUsed=true}}
 const total=rows.length,nowPlaces=rows.filter(place=>place.status==='now'),futurePlaces=rows.filter(place=>place.status!=='now'),selected=[...nowPlaces.slice(0,12),...futurePlaces.slice(0,30)].slice(0,36),routeSummary=compactStormRouteSummary(selected),placeSource=catalog.length?(fallbackUsed?'OpenStreetMap/Overpass + BigDataCloud · ergänzter KONRAD3D-Zugbahnkorridor':'OpenStreetMap/Overpass · geometrischer KONRAD3D-Zugbahnkorridor'):'BigDataCloud-Fallback · gesampelter KONRAD3D-Zugbahnkorridor';return{...cell,trackForecasts:track.filter(point=>point.minutes>0).map(point=>({...point,derived:Boolean(point.synthetic)})),affectedPlaces:selected,affectedPlacesTotal:total,routeSummary,currentAffectedPlaceCount:nowPlaces.length,futureAffectedPlaceCount:futurePlaces.length,placeSource}
}

function konradSummary(cell){const level=cell.severity>=3?'stark':cell.severity>=2?'moderat':'schwach',trend=cell.trend>0?'verstärkend':cell.trend<0?'abschwächend':'stabil',currentDistance=Number(cell.currentDistanceKm),forecastDistance=Number(cell.forecastDistanceKm),near=Number.isFinite(currentDistance)&&currentDistance<=20,atSite=Number.isFinite(currentDistance)&&currentDistance<1,arrival=!near&&cell.isApproaching&&Number.isFinite(cell.arrivalMinutes)&&Number(cell.arrivalMinutes)>0?` · mögliche Annäherung in etwa ${Math.round(cell.arrivalMinutes)} min`:Number.isFinite(forecastDistance)&&forecastDistance>currentDistance+2?' · Zellzentrum zieht voraussichtlich nicht näher heran':'';return`${atSite?'KONRAD3D-Zelle unmittelbar am Standort':`KONRAD3D-Zelle ${Math.max(1,Math.round(currentDistance))} km entfernt`}${arrival} · ${level} · ${trend}.`}
async function dwdKonrad3dNowcast(lat,lon,country=''){
 if(!inGermanyBounds(lat,lon)&&normalizeCountryCode(country)!=='DE')return{available:false,coverage:false,provider:'DWD KONRAD3D',product:'KONRAD3D',cellsFound:0,nearbyCells:[],summary:'KONRAD3D ist auf Deutschland und das unmittelbare Umfeld begrenzt.',temporalResolutionMinutes:5,license:'Daten: Deutscher Wetterdienst'};
 const errors=[];let staleResult=null;
 for(const root of DWD_KONRAD3D_ROOTS){try{
  const index=await fetchText(root,{'Accept':'text/html,application/xhtml+xml'}),latest=latestKonradFilename(index);if(!latest)throw new Error('kein Produkt im Verzeichnis');
  const observedAt=new Date(latest.time).toISOString(),ageMinutes=Math.round((Date.now()-latest.time)/60000);
  if(ageMinutes>35||ageMinutes<-10){staleResult={available:false,coverage:true,temporaryUnavailable:true,provider:'DWD KONRAD3D',product:'KONRAD3D',observedAt,observationTimeStatus:'stale',ageMinutes,cellsFound:0,nearbyCells:[],summary:`Der jüngste erreichbare KONRAD3D-Zelllauf ist ${ageMinutes} Minuten alt.`,temporalResolutionMinutes:5,license:'Daten: Deutscher Wetterdienst',error:'KONRAD3D-Datenstand veraltet.'};continue}
  const xml=await fetchText(new URL(latest.name,root).toString(),{'Accept':'application/xml,text/xml,*/*'}),baseCells=parseKonradCells(xml,lat,lon,observedAt),mesocyclones=await latestMesocycloneDetections().catch(()=>[]),cells=attachMesocyclones(baseCells,mesocyclones),nearbyCells=cells.filter(cell=>cell.relevanceDistanceKm<=80).slice(0,8),nearestBase=nearbyCells[0],nearest=nearestBase?await enrichStormAffectedPlaces(nearestBase,lat,lon,observedAt):undefined,enrichedNearbyCells=nearest?[nearest,...nearbyCells.slice(1)]:nearbyCells;
  return{available:true,coverage:true,provider:'DWD KONRAD3D',product:'KONRAD3D',observedAt,observationTimeStatus:'confirmed',ageMinutes,cellsFound:cells.length,nearbyCells:enrichedNearbyCells,nearest,summary:nearest?konradSummary(nearest):'Keine relevante KONRAD3D-Zelle im Umkreis von 80 km.',temporalResolutionMinutes:5,license:'Daten: Deutscher Wetterdienst',diagnostics:{sourceRoot:new URL(root).hostname,placeSource:nearest?.placeSource}};
 }catch(error){errors.push(`${new URL(root).hostname}: ${'Wetterquelle vorübergehend nicht verfügbar.'}`)}}
 if(staleResult)return{...staleResult,diagnostics:{errors}};
 throw new Error(`KONRAD3D nicht erreichbar: ${errors.join(' | ')}`);
}
function stationSiteClass(name='',provider=''){
 const text=normalize(`${name} ${provider}`);if(/innenstadt|stadtmitte|city center|urban/.test(text))return'urban';if(/vorstadt|suburban/.test(text))return'suburban';if(/flughafen|airport|flugplatz|feld|warte|berg|gipfel|forst|wald/.test(text))return'rural';return'unknown';
}
function inGermanyBounds(lat,lon){return lat>=47.0&&lat<=55.3&&lon>=5.4&&lon<=15.7}
function radolanYwTimestamp(filename){const match=String(filename).match(/^raa01-yw_10000-(\d{10})-dwd---bin\.hdf5$/i);if(!match)return undefined;const value=match[1],year=2000+Number(value.slice(0,2)),month=Number(value.slice(2,4))-1,day=Number(value.slice(4,6)),hour=Number(value.slice(6,8)),minute=Number(value.slice(8,10)),time=Date.UTC(year,month,day,hour,minute);return Number.isFinite(time)?time:undefined}
function radolanYwProxyUrl(request,filename){const url=new URL(request.url);url.search='';url.searchParams.set('mode','radolan-yw-file');url.searchParams.set('file',filename);return url.toString()}
function radolanProductTimestamp(filename,product){const match=String(filename).match(new RegExp(`^raa01-${product}_10000-(\\d{10})-dwd---bin\\.hdf5$`,'i'));if(!match)return undefined;const value=match[1],year=2000+Number(value.slice(0,2)),month=Number(value.slice(2,4))-1,day=Number(value.slice(4,6)),hour=Number(value.slice(6,8)),minute=Number(value.slice(8,10)),time=Date.UTC(year,month,day,hour,minute);return Number.isFinite(time)?time:undefined}
function radolanHistoryProxyUrl(request,product,filename){const url=new URL(request.url);url.search='';url.searchParams.set('mode','radolan-history-file');url.searchParams.set('product',product);url.searchParams.set('file',filename);return url.toString()}
async function radolanDirectoryFiles(product,lookbackHours=30){const root=DWD_RADOLAN_HISTORY_ROOTS[product];if(!root)throw new Error(`Unbekanntes RADOLAN-Produkt ${product}`);const html=await fetchText(root,{Accept:'text/html,application/xhtml+xml'}),now=Date.now(),pattern=new RegExp(`href=["'](raa01-${product}_10000-\\d{10}-dwd---bin\\.hdf5)["']`,'gi');return[...html.matchAll(pattern)].map(match=>match[1]).map(name=>({name,time:radolanProductTimestamp(name,product)})).filter(item=>Number.isFinite(item.time)&&item.time<=now+15*60000&&item.time>=now-lookbackHours*3600000).sort((a,b)=>a.time-b.time)}
async function radolanHistoryMetadata(request,lat,lon){if(!inGermanyBounds(lat,lon))return{coverage:false,provider:'DWD RADOLAN',hour:null,day:null,summary:'Außerhalb des deutschen RADOLAN-Rasters.'};const now=Date.now(),[rwResult,ryResult,sfResult]=await Promise.allSettled([radolanDirectoryFiles('rw',4),radolanDirectoryFiles('ry',4),radolanDirectoryFiles('sf',30)]),rw=rwResult.status==='fulfilled'?rwResult.value:[],ry=ryResult.status==='fulfilled'?ryResult.value:[],sf=sfResult.status==='fulfilled'?sfResult.value:[],latestRw=rw.at(-1),latestSf=sf.at(-1),rwAge=latestRw?Math.round((now-latestRw.time)/60000):Infinity,sfAge=latestSf?Math.round((now-latestSf.time)/60000):Infinity;let hour=null;if(latestRw&&rwAge>=-10&&rwAge<=55)hour={mode:'single',product:'RW',adjusted:true,label:'RADOLAN RW · angeeichte 1-h-Summe',observedAt:new Date(latestRw.time).toISOString(),frames:[{time:new Date(latestRw.time).toISOString(),fileUrl:radolanHistoryProxyUrl(request,'rw',latestRw.name)}]};else{const latestRy=ry.at(-1),latestRyTime=latestRy?.time??NaN,frames=ry.filter(item=>Number.isFinite(latestRyTime)&&item.time>latestRyTime-65*60000&&item.time<=latestRyTime+60000).slice(-13).map(item=>({time:new Date(item.time).toISOString(),fileUrl:radolanHistoryProxyUrl(request,'ry',item.name)}));if(frames.length)hour={mode:'sum',product:'RY',adjusted:false,label:'RADOLAN RY · nicht angeeichte 5-min-Summen',observedAt:frames.at(-1).time,frames}}const day=latestSf&&sfAge>=-10&&sfAge<=150?{mode:'single',product:'SF',adjusted:true,label:'RADOLAN SF · angeeichte gleitende 24-h-Summe',observedAt:new Date(latestSf.time).toISOString(),frames:[{time:new Date(latestSf.time).toISOString(),fileUrl:radolanHistoryProxyUrl(request,'sf',latestSf.name)}]}:null;return{coverage:Boolean(hour||day),provider:'DWD RADOLAN',hour,day,license:'DWD Open Data',diagnostics:{rwAgeMinutes:Number.isFinite(rwAge)?rwAge:undefined,sfAgeMinutes:Number.isFinite(sfAge)?sfAge:undefined,rwFiles:rw.length,ryFiles:ry.length,sfFiles:sf.length,errors:[rwResult,ryResult,sfResult].map((result,index)=>result.status==='rejected'?`${['RW','RY','SF'][index]}: ${'Wetterquelle vorübergehend nicht verfügbar.'}`:'').filter(Boolean)}}}
async function radolanHistoryFileResponse(request){const url=new URL(request.url),product=String(url.searchParams.get('product')||'').toLowerCase(),filename=String(url.searchParams.get('file')||''),root=DWD_RADOLAN_HISTORY_ROOTS[product],time=radolanProductTimestamp(filename,product),maxAge=product==='sf'?31*3600000:product==='rw'?6*3600000:4*3600000;if(!root||!time||Math.abs(Date.now()-time)>maxAge)return json({error:'Ungültige oder veraltete RADOLAN-Rückschau-Datei.',version:WORKER_VERSION},400,{'cache-control':'no-store'});const upstream=new URL(filename,root).toString(),response=await fetch(upstream,{headers:{Accept:'application/x-hdf5,application/octet-stream,*/*','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:product==='sf'?3600:900,cacheEverything:true}});if(!response.ok)return json({error:`DWD RADOLAN ${product.toUpperCase()} HTTP ${response.status}`,version:WORKER_VERSION},response.status,{'cache-control':'no-store'});return new Response(response.body,{status:200,headers:{'content-type':'application/x-hdf5','content-disposition':`inline; filename="${filename}"`,'access-control-allow-origin':'*','cache-control':product==='sf'?'public, max-age=3600':'public, max-age=900','x-mid-worker-version':WORKER_VERSION,'x-mid-source':`DWD RADOLAN ${product.toUpperCase()}`}})}
async function radolanYwMetadata(request,lat,lon){if(!inGermanyBounds(lat,lon))return{coverage:false,provider:'DWD RADOLAN',product:'YW',frames:[],summary:'Außerhalb des deutschen RADOLAN-Rasters.'};const html=await fetchText(DWD_RADOLAN_YW_ROOT,{Accept:'text/html,application/xhtml+xml'}),now=Date.now(),files=[...html.matchAll(/href=["'](raa01-yw_10000-\d{10}-dwd---bin\.hdf5)["']/gi)].map(match=>match[1]).map(name=>({name,time:radolanYwTimestamp(name)})).filter(item=>Number.isFinite(item.time)&&item.time<=now+10*60000&&item.time>=now-8*3600000).sort((a,b)=>a.time-b.time);const frames=files.slice(-76).map(item=>({time:new Date(item.time).toISOString(),fileUrl:radolanYwProxyUrl(request,item.name)}));if(!frames.length)throw new Error('Keine aktuellen RADOLAN-YW-Dateien gefunden.');return{coverage:true,provider:'DWD RADOLAN',product:'YW – quasi-angeeichte 5-Minuten-Niederschlagshöhe',observedAt:frames.at(-1).time,temporalResolutionMinutes:5,nativeResolutionKm:1,license:'DWD Open Data',frames}}
async function radolanYwFileResponse(request){const url=new URL(request.url),filename=String(url.searchParams.get('file')||''),time=radolanYwTimestamp(filename);if(!time||Math.abs(Date.now()-time)>9*3600000)return json({error:'Ungültige oder veraltete RADOLAN-YW-Datei.',version:WORKER_VERSION},400,{'cache-control':'no-store'});const upstream=new URL(filename,DWD_RADOLAN_YW_ROOT).toString(),response=await fetch(upstream,{headers:{Accept:'application/x-hdf5,application/octet-stream,*/*','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:21600,cacheEverything:true}});if(!response.ok)return json({error:`DWD RADOLAN YW HTTP ${response.status}`,version:WORKER_VERSION},response.status,{'cache-control':'no-store'});return new Response(response.body,{status:200,headers:{'content-type':'application/x-hdf5','content-disposition':`inline; filename="${filename}"`,'access-control-allow-origin':'*','cache-control':'public, max-age=21600','x-mid-worker-version':WORKER_VERSION,'x-mid-source':'DWD RADOLAN YW'}})}
function dwdRsTimestamp(filename){const match=String(filename).match(/^composite_rs_(\d{8})_(\d{4})\.tar$/i);if(!match)return undefined;const date=match[1],clock=match[2],time=Date.UTC(Number(date.slice(0,4)),Number(date.slice(4,6))-1,Number(date.slice(6,8)),Number(clock.slice(0,2)),Number(clock.slice(2,4)));return Number.isFinite(time)?time:undefined}
function dwdRsProxyUrl(request,tar,lead){const url=new URL(request.url);url.search='';url.searchParams.set('mode','rs-file');url.searchParams.set('tar',tar);url.searchParams.set('lead',String(lead));return url.toString()}
async function dwdRsLatestTar(){const now=Date.now(),errors=[];for(const root of DWD_RS_ROOTS){try{const html=await fetchText(root,{Accept:'text/html,application/xhtml+xml'}),rows=[...html.matchAll(/href=["'](composite_rs_\d{8}_\d{4}\.tar)["']/gi)].map(match=>match[1]).map(name=>({name,time:dwdRsTimestamp(name),root})).filter(row=>Number.isFinite(row.time)&&row.time<=now+10*60000&&row.time>=now-3*3600000).sort((a,b)=>a.time-b.time),latest=rows.at(-1);if(latest)return latest;errors.push(`${new URL(root).hostname}: kein aktuelles RS-TAR`)}catch(error){errors.push(`${new URL(root).hostname}: ${'Wetterquelle vorübergehend nicht verfügbar.'}`)}}throw new Error(`DWD RS nicht verfügbar: ${errors.join(' | ')}`)}
async function dwdRsMetadata(request,lat,lon){if(!inGermanyBounds(lat,lon))return{coverage:false,provider:'DWD',product:'RS',frames:[],summary:'Außerhalb des deutschen RS-Rasters.'};const latest=await dwdRsLatestTar(),ageMinutes=Math.round((Date.now()-latest.time)/60000);if(ageMinutes>35||ageMinutes<-10)throw new Error(`Jüngster DWD-RS-Lauf ist ${ageMinutes} Minuten alt.`);const frames=[60,120].map(leadMinutes=>({leadMinutes,fileUrl:dwdRsProxyUrl(request,latest.name,leadMinutes)}));return{coverage:true,provider:'DWD',product:'RS · 1-h-Niederschlagsakkumulation',observedAt:new Date(latest.time).toISOString(),temporalResolutionMinutes:5,forecastHorizonMinutes:120,nativeResolutionKm:1,license:'DWD Open Data',tar:latest.name,frames,summary:'Amtliche 1-h-Akkumulationsanker für +60 und +120 Minuten.'}}
function tarText(bytes,start,length){let end=start;while(end<start+length&&bytes[end]!==0)end++;return new TextDecoder().decode(bytes.slice(start,end)).trim()}
function tarOctal(bytes,start,length){const text=tarText(bytes,start,length).replace(/[^0-7].*$/,'').trim();const value=parseInt(text||'0',8);return Number.isFinite(value)?value:0}
function tarEntries(buffer){const bytes=new Uint8Array(buffer),entries=[];let offset=0;while(offset+512<=bytes.length){let nonZero=false;for(let i=offset;i<offset+512;i++)if(bytes[i]!==0){nonZero=true;break}if(!nonZero)break;const name=tarText(bytes,offset,100),prefix=tarText(bytes,offset+345,155),fullName=prefix?`${prefix}/${name}`:name,size=tarOctal(bytes,offset+124,12),dataStart=offset+512,dataEnd=dataStart+size;if(!fullName||dataEnd>bytes.length)break;entries.push({name:fullName,size,dataStart,dataEnd});offset=dataStart+Math.ceil(size/512)*512}return{bytes,entries}}
async function dwdRsFileResponse(request){const url=new URL(request.url),tar=String(url.searchParams.get('tar')||''),lead=Math.round(Number(url.searchParams.get('lead'))),time=dwdRsTimestamp(tar);if(!time||![60,120].includes(lead)||Math.abs(Date.now()-time)>4*3600000)return json({error:'Ungültige oder veraltete DWD-RS-Dateianforderung.',version:WORKER_VERSION},400,{'cache-control':'no-store'});let buffer,lastStatus=502,lastError='';for(const root of DWD_RS_ROOTS){try{const response=await fetch(new URL(tar,root).toString(),{headers:{Accept:'application/x-tar,application/octet-stream,*/*','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:300,cacheEverything:true}});lastStatus=response.status;if(!response.ok)continue;buffer=await response.arrayBuffer();if(buffer.byteLength<1024){lastError='RS-TAR unerwartet klein';buffer=undefined;continue}break}catch(error){lastError='Wetterquelle vorübergehend nicht verfügbar.'}}if(!buffer)return json({error:`DWD RS TAR HTTP ${lastStatus}${lastError?` · ${lastError}`:''}`,version:WORKER_VERSION},lastStatus,{'cache-control':'no-store'});const parsed=tarEntries(buffer),desired=String(lead).padStart(3,'0'),matches=parsed.entries.map(entry=>{const match=entry.name.match(/composite_rs_\d{8}_\d{4}_(\d{3})-hd5$/i);return match?{entry,lead:Number(match[1])}:null}).filter(Boolean),selected=matches.find(row=>row.lead===lead)||matches.sort((a,b)=>Math.abs(a.lead-lead)-Math.abs(b.lead-lead))[0];if(!selected||Math.abs(selected.lead-lead)>10)return json({error:`DWD RS enthält keinen ${desired}-Minuten-Vorhersageschritt.`,version:WORKER_VERSION},404,{'cache-control':'no-store'});const body=parsed.bytes.slice(selected.entry.dataStart,selected.entry.dataEnd),filename=selected.entry.name.split('/').at(-1)||`composite_rs_${desired}-hd5`;return new Response(body,{status:200,headers:{'content-type':'application/x-hdf5','content-disposition':`inline; filename="${filename}"`,'access-control-allow-origin':'*','cache-control':'public, max-age=300, stale-while-revalidate=180','x-mid-worker-version':WORKER_VERSION,'x-mid-source':'DWD RS','x-mid-rs-lead':String(selected.lead)}})}
function kostraDurationCode(value){const duration=Number(value);return duration===30?'D00030':duration===60?'D00060':duration===360?'D00360':''}
async function kostraFileResponse(request){const url=new URL(request.url),code=kostraDurationCode(url.searchParams.get('duration'));if(!code)return json({error:'KOSTRA-Dauer muss 30, 60 oder 360 Minuten betragen.',version:WORKER_VERSION},400,{'cache-control':'no-store'});const filename=`StatRR_KOSTRA-DWD-2020_${code}_ASC.zip`,upstream=new URL(filename,DWD_KOSTRA_ASC_ROOT).toString(),response=await fetch(upstream,{headers:{Accept:'application/zip,application/octet-stream,*/*','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:604800,cacheEverything:true}});if(!response.ok)return json({error:`DWD KOSTRA HTTP ${response.status}`,version:WORKER_VERSION},response.status,{'cache-control':'no-store'});return new Response(response.body,{status:200,headers:{'content-type':'application/zip','content-disposition':`inline; filename="${filename}"`,'access-control-allow-origin':'*','cache-control':'public, max-age=604800','x-mid-worker-version':WORKER_VERSION,'x-mid-source':'KOSTRA-DWD-2020'}})}
function offsetKm(lat,lon,northKm,eastKm){return{lat:lat+northKm/111,lon:lon+eastKm/(111*Math.max(.25,Math.cos(lat*Math.PI/180)))}}
function csvCells(line,delimiter=';'){const out=[];let value='',quoted=false;for(let i=0;i<String(line).length;i++){const ch=line[i];if(ch==='"'){if(quoted&&line[i+1]==='"'){value+='"';i++}else quoted=!quoted;continue}if(ch===delimiter&&!quoted){out.push(value.trim());value='';continue}value+=ch}out.push(value.trim());return out}
function localeNumber(value){const raw=String(value??'').trim();if(!raw||raw==='---'||raw==='-999'||raw==='-999.0')return undefined;return number(raw.replace(',','.'))}
function csvObject(headers,cells){return Object.fromEntries(headers.map((header,index)=>[header,cells[index]]))}
function bboxAround(lat,lon,radiusKm){const radius=Math.max(1,Number(radiusKm)||1),dLat=radius/111,dLon=radius/(111*Math.max(.25,Math.cos(lat*Math.PI/180)));return[lon-dLon,lat-dLat,lon+dLon,lat+dLat]}
function officialObservationRow(row,provider,sourceType='official-surface'){return{...row,provider,networkClass:'official',sourceType,qcStatus:2,trustFactor:sourceType==='road-weather'?90:99,qcLabel:row?.qcLabel||(sourceType==='road-weather'?'Amtliche spezialisierte Straßenwettermessung':'Amtliche nationale Beobachtung')}}
let dwdCdcCatalogCache={expires:0,catalogs:{}};
function dwdCdcTimestamp(value){const raw=String(value||'').replace(/\D/g,'');if(raw.length<12)return undefined;const time=Date.UTC(Number(raw.slice(0,4)),Number(raw.slice(4,6))-1,Number(raw.slice(6,8)),Number(raw.slice(8,10)),Number(raw.slice(10,12)));return Number.isFinite(time)?new Date(time).toISOString():undefined}
function dwdCdcStationCatalogText(text){const rows=[];for(const rawLine of String(text||'').split(/\r?\n/)){const line=rawLine.trim();if(!/^\d{1,6}\s+\d{8}\s+\d{8}\s+/.test(line))continue;const parts=line.split(/\s+/),id=String(parts[0]||'').padStart(5,'0'),elevation=localeNumber(parts[3]),lat=localeNumber(parts[4]),lon=localeNumber(parts[5]);if(lat===undefined||lon===undefined)continue;rows.push({id,name:parts.slice(6).join(' ')||`DWD ${id}`,lat,lon,elevation})}return rows}
async function dwdCdcCatalog(kind){const cfg=DWD_CDC_10MIN_DATASETS[kind];if(!cfg)return[];if(dwdCdcCatalogCache.expires>Date.now()&&Array.isArray(dwdCdcCatalogCache.catalogs[kind]))return dwdCdcCatalogCache.catalogs[kind];const root=cfg.base||DWD_CDC_10MIN_ROOT,text=await fetchText(`${root}${cfg.path}${cfg.catalog}`,{Accept:'text/plain,*/*'}),rows=dwdCdcStationCatalogText(text);dwdCdcCatalogCache.catalogs={...dwdCdcCatalogCache.catalogs,[kind]:rows};dwdCdcCatalogCache.expires=Date.now()+6*3600000;return rows}
function zipU16(view,offset){return view.getUint16(offset,true)}
function zipU32(view,offset){return view.getUint32(offset,true)}
async function unzipFirstText(bytes){const array=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes),view=new DataView(array.buffer,array.byteOffset,array.byteLength);let eocd=-1;for(let i=array.length-22;i>=Math.max(0,array.length-65557);i--){if(zipU32(view,i)===0x06054b50){eocd=i;break}}if(eocd<0)throw new Error('ZIP-Endverzeichnis fehlt');const entries=zipU16(view,eocd+10),centralOffset=zipU32(view,eocd+16);let ptr=centralOffset;for(let index=0;index<entries&&ptr+46<=array.length;index++){if(zipU32(view,ptr)!==0x02014b50)break;const method=zipU16(view,ptr+10),compressedSize=zipU32(view,ptr+20),nameLength=zipU16(view,ptr+28),extraLength=zipU16(view,ptr+30),commentLength=zipU16(view,ptr+32),localOffset=zipU32(view,ptr+42),name=new TextDecoder().decode(array.slice(ptr+46,ptr+46+nameLength));ptr+=46+nameLength+extraLength+commentLength;if(!/\.txt$/i.test(name)||/^meta_data/i.test(name)||/Beschreibung_Stationen/i.test(name))continue;if(localOffset+30>array.length||zipU32(view,localOffset)!==0x04034b50)continue;const localNameLength=zipU16(view,localOffset+26),localExtraLength=zipU16(view,localOffset+28),start=localOffset+30+localNameLength+localExtraLength,end=start+compressedSize;if(end>array.length)continue;const compressed=array.slice(start,end);let raw;if(method===0)raw=compressed;else if(method===8){const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw'));raw=new Uint8Array(await new Response(stream).arrayBuffer())}else continue;return new TextDecoder().decode(raw)}throw new Error('Keine lesbare Produktdatei im ZIP')}
function dwdCdcRecentRecords(text){const lines=String(text||'').split(/\r?\n/).filter(Boolean);if(lines.length<2)return [];const headers=csvCells(lines[0]).map(x=>String(x).trim()),records=[];for(const line of lines.slice(1)){const row=csvObject(headers,csvCells(line)),time=dwdCdcTimestamp(row.MESS_DATUM??row.MESS_DATUM_ENDE??row.DATUM);if(!time)continue;records.push({row,time,epoch:Date.parse(time)})}return records.filter(item=>Number.isFinite(item.epoch)&&item.epoch<=Date.now()+15*60000&&item.epoch>=Date.now()-3*3600000).sort((a,b)=>b.epoch-a.epoch)}
/** Highest gust of the hour ending at the newest valid report, the period used by the models and DWD SYNOP (#1045). */
function dwdCdcHourlyGust(records){const rows=records.map(({row,time,epoch})=>({time,epoch,gust:localeNumber(row.FX_10??row.FX_10M)})).filter(item=>item.gust!==undefined&&item.gust>=0),latest=rows[0];return latest?{time:latest.time,gust:Math.max(...rows.filter(item=>item.epoch>latest.epoch-3600000).map(item=>item.gust))}:null}
async function dwdCdcProduct(station,kind,targetLat,targetLon){const cfg=DWD_CDC_10MIN_DATASETS[kind];if(!cfg)return null;const filename=`${cfg.prefix}${station.id}_now.zip`,root=cfg.base||DWD_CDC_10MIN_ROOT,url=`${root}${cfg.path}${filename}`,response=await fetchWithDeadline(url,{headers:{Accept:'application/zip,application/octet-stream,*/*','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:75,cacheEverything:true}},8000);if(response.status===404)return null;if(!response.ok)throw new Error(`DWD CDC ${kind} ${station.id} HTTP ${response.status}`);const records=dwdCdcRecentRecords(await unzipFirstText(new Uint8Array(await response.arrayBuffer()))),record=records[0];if(!record)return null;const r=record.row,base={stationId:station.id,name:station.name,lat:station.lat,lon:station.lon,elevation:station.elevation,distance:distance(targetLat,targetLon,station.lat,station.lon),reportTime:record.time,windUnit:'kmh',fieldObservedAt:{},fieldTemporalResolutionMinutes:{},temporalResolutionMinutes:10,siteClass:cfg.siteClass||stationSiteClass(station.name,'DWD CDC')};if(kind==='temperature'||kind==='urban_temperature'){const temp=localeNumber(r.TT_10),humidity=localeNumber(r.RF_10),dewp=localeNumber(r.TD_10);if(temp===undefined&&humidity===undefined&&dewp===undefined)return null;return{...base,temp,relativeHumidity:humidity,dewp,fieldObservedAt:{temperature:record.time,humidity:record.time,dewPoint:record.time},fieldTemporalResolutionMinutes:{temperature:10,humidity:10,dewPoint:10}}}if(kind==='wind'){const speed=localeNumber(r.FF_10),direction=localeNumber(r.DD_10);if(speed===undefined&&direction===undefined)return null;return{...base,windSpeed:speed===undefined?undefined:speed*3.6,windDirection:direction,fieldObservedAt:{windSpeed:record.time,windDirection:record.time},fieldTemporalResolutionMinutes:{windSpeed:10,windDirection:10}}}if(kind==='extreme_wind'){const hour=dwdCdcHourlyGust(records);if(!hour)return null;return{...base,reportTime:hour.time,windGust:hour.gust*3.6,fieldObservedAt:{windGust:hour.time},fieldTemporalResolutionMinutes:{windGust:10}}}if(kind==='precipitation'){const precipitation=localeNumber(r.RWS_10??r.RWS_10_MN);if(precipitation===undefined)return null;return{...base,precipitation:Math.max(0,precipitation),precipitationMinutes:10,fieldObservedAt:{precipitation:record.time},fieldTemporalResolutionMinutes:{precipitation:10}}}return null}
function mergeDwdCdcProducts(rows){const map=new Map();for(const row of rows.filter(Boolean)){const key=String(row.stationId),previous=map.get(key)??{},constTime=(a,b)=>Date.parse(String(a||''))>=Date.parse(String(b||''))?a:b;map.set(key,{...previous,...row,fieldObservedAt:{...(previous.fieldObservedAt||{}),...(row.fieldObservedAt||{})},fieldTemporalResolutionMinutes:{...(previous.fieldTemporalResolutionMinutes||{}),...(row.fieldTemporalResolutionMinutes||{})},reportTime:constTime(row.reportTime,previous.reportTime)})}return[...map.values()]}
async function configuredSurfaceContext(env,lat,lon){const endpoint=adapterEndpoint(env,'MID_SURFACE_CONTEXT_POINT_ENDPOINT');if(!endpoint)return null;endpoint.searchParams.set('lat',String(lat));endpoint.searchParams.set('lon',String(lon));const response=await fetchWithDeadline(endpoint.toString(),{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`}},9000);if(!response.ok)throw new Error(`Surface-Context Adapter HTTP ${response.status}`);const raw=await response.json(),value=raw?.data&&typeof raw.data==='object'?raw.data:raw,n=v=>number(v);return{surfaceClass:String(value?.surfaceClass||value?.surface_class||value?.lcz||'').trim()||undefined,lcz:String(value?.lcz||value?.localClimateZone||'').trim()||undefined,imperviousnessPercent:n(value?.imperviousnessPercent??value?.imperviousness??value?.sealedPercent),builtFraction:n(value?.builtFraction??value?.built_fraction),roughnessLengthM:n(value?.roughnessLengthM??value?.z0??value?.roughness),source:String(value?.source||'Konfigurierter GIS-Oberflächenadapter')}}
const CDSE_TOKEN_URL='https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token';
const CDSE_STATS_URL='https://sh.dataspace.copernicus.eu/statistics/v1';
const CLMS_LCM10_COLLECTION='828f6b20-8ffd-48f8-a1da-fefd271456db';
let cdseTokenCache={token:'',expiresAt:0};
function clmsConfigured(env){return Boolean(String(env?.MID_CDSE_CLIENT_ID||'').trim()&&String(env?.MID_CDSE_CLIENT_SECRET||'').trim())}
async function cdseAccessToken(env){if(cdseTokenCache.token&&cdseTokenCache.expiresAt>Date.now()+60000)return cdseTokenCache.token;const clientId=String(env?.MID_CDSE_CLIENT_ID||'').trim(),secret=String(env?.MID_CDSE_CLIENT_SECRET||'').trim();if(!clientId||!secret)return'';const form=new URLSearchParams({grant_type:'client_credentials',client_id:clientId,client_secret:secret});const response=await fetchWithDeadline(CDSE_TOKEN_URL,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded',Accept:'application/json'},body:form.toString()},9000);if(!response.ok)throw new Error(`CDSE OAuth HTTP ${response.status}`);const payload=await response.json(),token=String(payload?.access_token||''),expires=Math.max(120,number(payload?.expires_in)||600);if(!token)throw new Error('CDSE OAuth ohne Access-Token');cdseTokenCache={token,expiresAt:Date.now()+expires*1000};return token}
const CLMS_LCM_CODES=[10,20,30,40,50,60,70,80,90,100,110];
function clmsSurfaceFromClass(code,share){const table={10:{surfaceClass:'wooded',roughnessLengthM:.8,imperviousnessPercent:4,builtFraction:.02},20:{surfaceClass:'open-shrub',roughnessLengthM:.25,imperviousnessPercent:3,builtFraction:.01},30:{surfaceClass:'open',roughnessLengthM:.03,imperviousnessPercent:2,builtFraction:.01},40:{surfaceClass:'rural',roughnessLengthM:.1,imperviousnessPercent:4,builtFraction:.02},50:{surfaceClass:'open-wetland',roughnessLengthM:.05,imperviousnessPercent:1,builtFraction:0},60:{surfaceClass:'wooded-wetland',roughnessLengthM:.8,imperviousnessPercent:1,builtFraction:0},70:{surfaceClass:'open',roughnessLengthM:.02,imperviousnessPercent:1,builtFraction:0},80:{surfaceClass:'open',roughnessLengthM:.01,imperviousnessPercent:1,builtFraction:0},90:{surfaceClass:'built',roughnessLengthM:.8,imperviousnessPercent:Math.round(clamp(65+share*25,65,92)),builtFraction:clamp(.55+share*.35,.55,.9)},100:{surfaceClass:'water',roughnessLengthM:.0002,imperviousnessPercent:0,builtFraction:0},110:{surfaceClass:'open-snow',roughnessLengthM:.003,imperviousnessPercent:0,builtFraction:0}};return table[code]||null}
async function clmsSurfaceContext(env,lat,lon){if(!clmsConfigured(env))return null;const token=await cdseAccessToken(env);if(!token)return null;const radiusM=90,latDelta=radiusM/111000,lonDelta=radiusM/(111000*Math.max(.25,Math.cos(lat*Math.PI/180))),year=String(env?.MID_CLMS_LCM_YEAR||'2020').replace(/[^0-9]/g,'').slice(0,4)||'2020',evalscript=`//VERSION=3
function setup(){return{input:[{bands:["LCM10","dataMask"]}],output:[{id:"classes",bands:${CLMS_LCM_CODES.length},sampleType:"FLOAT32"},{id:"dataMask",bands:1}]}}
function evaluatePixel(s){return{classes:[${CLMS_LCM_CODES.map(code=>`s.LCM10===${code}?1:0`).join(',')}],dataMask:[s.dataMask]}}`;
 const body={input:{bounds:{bbox:[lon-lonDelta,lat-latDelta,lon+lonDelta,lat+latDelta],properties:{crs:'http://www.opengis.net/def/crs/EPSG/0/4326'}},data:[{type:`byoc-${CLMS_LCM10_COLLECTION}`,dataFilter:{mosaickingOrder:'mostRecent'}}]},aggregation:{timeRange:{from:`${year}-01-01T00:00:00Z`,to:`${Number(year)+1}-01-01T00:00:00Z`},aggregationInterval:{of:'P1Y'},evalscript,resx:.00009,resy:.00009}};
 const response=await fetchWithDeadline(CDSE_STATS_URL,{method:'POST',headers:{Authorization:`Bearer ${token}`,'content-type':'application/json',Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},body:JSON.stringify(body)},12500);if(!response.ok){const text=await response.text().catch(()=>String(response.status));throw new Error(`CLMS Statistical API HTTP ${response.status}: ${text.slice(0,160)}`)}const payload=await response.json(),bands=payload?.data?.[0]?.outputs?.classes?.bands??{},shares=CLMS_LCM_CODES.map((code,index)=>({code,share:clamp(number(bands?.[`B${index}`]?.stats?.mean)||0,0,1)})).sort((a,b)=>b.share-a.share),dominant=shares[0];if(!dominant||dominant.share<=0)return null;const mapped=clmsSurfaceFromClass(dominant.code,dominant.share);if(!mapped)return null;return{...mapped,clmsClass:dominant.code,clmsClassShare:dominant.share,source:`Copernicus CLMS LCM10 ${year} · CDSE Statistical API`}}
function surfaceElementPoint(element){const lat=number(element?.lat??element?.center?.lat),lon=number(element?.lon??element?.center?.lon);return lat===undefined||lon===undefined?null:{lat,lon}}
async function osmSurfaceContext(lat,lon){const radius=650,query=`[out:json][timeout:6];(way(around:450,${lat.toFixed(5)},${lon.toFixed(5)})["building"];way(around:${radius},${lat.toFixed(5)},${lon.toFixed(5)})["landuse"~"residential|commercial|industrial|retail|forest|farmland|meadow|grass|orchard"];way(around:${radius},${lat.toFixed(5)},${lon.toFixed(5)})["natural"~"wood|scrub|grassland|water|wetland"];way(around:${radius},${lat.toFixed(5)},${lon.toFixed(5)})["leisure"="park"];);out center 700;`,body=`data=${encodeURIComponent(query)}`;let payload=null,lastError;for(const endpoint of OVERPASS_ENDPOINTS){try{const response=await fetchWithDeadline(endpoint,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded;charset=UTF-8','User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://github.com/MeteoMartini/MID)`},body,cf:{cacheTtl:21600,cacheEverything:true}},7000);if(!response.ok)throw new Error(`${new URL(endpoint).hostname}: HTTP ${response.status}`);payload=await response.json();break}catch(error){lastError=error}}if(!payload)throw lastError??new Error('OSM-Oberflächenkontext nicht verfügbar');let buildings=0,residential=0,commercial=0,forest=0,open=0,water=0;for(const element of Array.isArray(payload?.elements)?payload.elements:[]){const point=surfaceElementPoint(element);if(!point||distance(lat,lon,point.lat,point.lon)>radius)continue;const tags=element?.tags||{},landuse=String(tags.landuse||''),natural=String(tags.natural||''),leisure=String(tags.leisure||'');if(tags.building&&distance(lat,lon,point.lat,point.lon)<=450)buildings++;if(/residential/.test(landuse))residential++;if(/commercial|industrial|retail/.test(landuse))commercial++;if(/forest/.test(landuse)||/wood|scrub/.test(natural))forest++;if(/farmland|meadow|grass|orchard/.test(landuse)||/grassland/.test(natural)||leisure==='park')open++;if(/water|wetland/.test(natural))water++}const builtIntensity=clamp(buildings/150+(residential?0.15:0)+(commercial?0.22:0),0,1),surfaceClass=water&&buildings<5?'water':forest>=2&&buildings<20?'wooded':builtIntensity>=.75?'dense-built':builtIntensity>=.25?'built':open>=2?'open':'mixed',roughnessLengthM=surfaceClass==='water'?.0002:surfaceClass==='open'?.04:surfaceClass==='mixed'?.15:surfaceClass==='built'?.55:surfaceClass==='dense-built'?1.2:1.0;return{surfaceClass,builtIntensity:Number(builtIntensity.toFixed(3)),roughnessLengthM,buildingCount:buildings,landuseSignals:{residential,commercial,forest,open,water},source:'OpenStreetMap-Morphologieproxy'}}
async function localSurfaceContext(lat,lon,env){const [configured,clms,osm]=await Promise.allSettled([configuredSurfaceContext(env,lat,lon),clmsSurfaceContext(env,lat,lon),osmSurfaceContext(lat,lon)]),exact=configured.status==='fulfilled'?configured.value:null,land=clms.status==='fulfilled'?clms.value:null,proxy=osm.status==='fulfilled'?osm.value:null,primary=exact||land;if(primary){const impervious=number(primary.imperviousnessPercent),built=number(primary.builtFraction);return{...proxy,...land,...exact,builtIntensity:Number.isFinite(impervious)?clamp(impervious/100,0,1):Number.isFinite(built)?clamp(built,0,1):proxy?.builtIntensity,source:[exact?.source,land?.source,proxy?.source].filter(Boolean).join(' + '),quality:'gis'}}if(proxy)return{...proxy,quality:'proxy'};const reasons=[configured,clms].filter(result=>result.status==='rejected').map(result=>'Wetterquelle vorübergehend nicht verfügbar.');throw new Error(`Kein Oberflächenkontext verfügbar${reasons.length?`: ${reasons.join('; ')}`:''}`)}
async function dwdCdc10MinRows(lat,lon,radiusKm){if(!inGermanyBounds(lat,lon))return[];const kinds=['temperature','urban_temperature','wind','extreme_wind','precipitation'],catalogs=await Promise.all(kinds.map(kind=>dwdCdcCatalog(kind).catch(()=>[]))),jobs=[];for(let i=0;i<kinds.length;i++){const kind=kinds[i],nearby=(catalogs[i]||[]).map(station=>({...station,distance:distance(lat,lon,station.lat,station.lon)})).filter(station=>station.distance<=Math.min(radiusKm,75)*1000).sort((a,b)=>a.distance-b.distance).slice(0,kind==='urban_temperature'?3:4);for(const station of nearby)jobs.push(dwdCdcProduct(station,kind,lat,lon))}const settled=await Promise.allSettled(jobs),merged=mergeDwdCdcProducts(settled.flatMap(result=>result.status==='fulfilled'&&result.value?[result.value]:[]));return merged.map(row=>officialObservationRow({...row,qcLabel:'DWD CDC · native 10-Minuten-Beobachtung'},'DWD CDC 10-Minuten')).sort((a,b)=>a.distance-b.distance).slice(0,15)}
let dwdSynopticCatalogCache={expires:0,stations:[]};
async function dwdSynopticCatalog(){if(dwdSynopticCatalogCache.expires>Date.now()&&dwdSynopticCatalogCache.stations.length)return dwdSynopticCatalogCache.stations;const text=await fetchText(DWD_SYNOPTIC_STATIONLIST,{'Accept':'text/csv,text/plain,*/*'}),lines=text.split(/\r?\n/).filter(Boolean),headers=csvCells(lines.shift()||'').map(value=>value.replace(/^#/,'').trim()),stations=lines.map(line=>{const row=csvObject(headers,csvCells(line)),lat=localeNumber(row.Geog_Breite),lon=localeNumber(row.Geog_Laenge),id=String(row.Kennung||'').trim();return id&&lat!==undefined&&lon!==undefined?{id,name:String(row.Stationsname||`DWD ${id}`),lat,lon,elevation:localeNumber(row.Stationshoehe)}:null}).filter(Boolean);dwdSynopticCatalogCache={expires:Date.now()+6*3600000,stations};return stations}
function dwdPoiCloudCover(value,unit=''){const raw=localeNumber(value);if(raw===undefined)return undefined;const normalized=String(unit||'').toLowerCase(),octas=/1\s*\/\s*8|achtel|okta|octa/.test(normalized)||raw>=0&&raw<=9;if(octas){if(raw===9)return undefined;if(raw>=0&&raw<=8)return raw*12.5}return raw>=0&&raw<=100?raw:undefined}
function dwdPoiCloudObservation(cloudCover){if(!Number.isFinite(cloudCover))return undefined;return Number(cloudCover)<=6.25?'clear':'layers'}
function dwdPoiTimestamp(date,time){const match=String(date||'').match(/^(\d{2})\.(\d{2})\.(\d{2,4})$/),clock=String(time||'').match(/^(\d{1,2}):(\d{2})$/);if(!match||!clock)return undefined;let year=Number(match[3]);if(year<100)year+=year>=70?1900:2000;return new Date(Date.UTC(year,Number(match[2])-1,Number(match[1]),Number(clock[1]),Number(clock[2]))).toISOString()}
async function dwdPoiObservation(station,targetLat,targetLon){const response=await fetchWithDeadline(`${DWD_POI_ROOT}${encodeURIComponent(station.id)}-BEOB.csv`,{headers:{Accept:'text/csv,text/plain,*/*','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:90,cacheEverything:true}},9000);if(!response.ok)throw new Error(`DWD POI ${station.id} HTTP ${response.status}`);const text=await response.text(),lines=text.split(/\r?\n/).filter(Boolean);if(lines.length<4)return null;const parameters=csvCells(lines[0]).slice(2),units=csvCells(lines[1]).slice(2),unitByParameter=Object.fromEntries(parameters.map((parameter,index)=>[parameter,units[index]||''])),dataHeaders=['date','time',...parameters],records=[];for(const line of lines.slice(3)){const row=csvObject(dataHeaders,csvCells(line)),reportTime=dwdPoiTimestamp(row.date,row.time),temp=localeNumber(row.dry_bulb_temperature_at_2_meter_above_ground),epoch=reportTime?Date.parse(reportTime):NaN;if(!reportTime||temp===undefined||!Number.isFinite(epoch))continue;const age=Date.now()-epoch;if(age>4*3600000||age<-45*60000)continue;records.push({row,reportTime,epoch,temp})}const latest=records.sort((a,b)=>b.epoch-a.epoch)[0];if(!latest)return null;const{row,reportTime,temp}=latest,cloudBaseM=localeNumber(row.height_of_base_of_lowest_cloud_above_station),visibilityKm=localeNumber(row.horizontal_visibility),cloudCover=dwdPoiCloudCover(row.cloud_cover_total,unitByParameter.cloud_cover_total),cloudObservation=dwdPoiCloudObservation(cloudCover);return officialObservationRow({stationId:station.id,name:station.name,lat:station.lat,lon:station.lon,elevation:station.elevation,reportTime,temp,dewp:localeNumber(row.dew_point_temperature_at_2_meter_above_ground),relativeHumidity:localeNumber(row.relative_humidity),pressureMsl:localeNumber(row.pressure_reduced_to_mean_sea_level),windDirection:localeNumber(row['mean_wind_direction_during_last_10 min_at_10_meters_above_ground']),windSpeed:localeNumber(row['mean_wind_speed_during last_10_min_at_10_meters_above_ground']),windGust:localeNumber(row.maximum_wind_speed_last_hour),visibility_m:visibilityKm===undefined?undefined:visibilityKm*1000,cloudCover,cloudObservation,cloudBaseFt:cloudBaseM===undefined?undefined:cloudBaseM*3.28084,precipitation:localeNumber(row.precipitation_amount_last_hour),precipitationMinutes:60,temporalResolutionMinutes:60,fieldTemporalResolutionMinutes:{temperature:60,dewPoint:60,humidity:60,pressure:60,windSpeed:10,windDirection:10,windGust:60,visibility:60,cloudCover:60,cloudBaseHft:60,precipitation:60},presentWeather:localeNumber(row.present_weather),distance:distance(targetLat,targetLon,station.lat,station.lon),windUnit:'kmh',siteClass:stationSiteClass(station.name,'DWD SYNOP')},'DWD SYNOP / OpenData POI')}
async function dwdSynopRows(lat,lon,radiusKm){if(!inGermanyBounds(lat,lon))return[];const catalog=await dwdSynopticCatalog(),nearby=catalog.map(station=>({...station,distance:distance(lat,lon,station.lat,station.lon)})).filter(station=>station.distance<=Math.min(180,radiusKm)*1000).sort((a,b)=>a.distance-b.distance).slice(0,10),settled=await Promise.allSettled(nearby.map(station=>dwdPoiObservation(station,lat,lon)));return settled.flatMap(result=>result.status==='fulfilled'&&result.value?[result.value]:[]).sort((a,b)=>a.distance-b.distance)}
function adapterEndpoint(env,key){try{const url=new URL(String(env?.[key]||''));return url.protocol==='https:'?url:null}catch{return null}}
const METEOSWISS_SMN_STAC_COLLECTION='ch.meteoschweiz.ogd-smn';
const KNMI_10MIN_EDR_COLLECTION='10-minute-in-situ-meteorological-observations';
const KNMI_10MIN_EDR_COLLECTION_URL='https://api.dataplatform.knmi.nl/edr/v1/collections/10-minute-in-situ-meteorological-observations';
const KNMI_LEGACY_OBSERVATION_PATTERNS=[/Actuele10mindataKNMIstations/i,/10_minute_observation_variables/i,/\/edr\/v1\/collections\/observations(?:[/?#]|$)/i];
function officialAdapterResolution(provider,sourceType){if(sourceType==='road-weather')return 15;if(/MeteoSwiss|KNMI 10-min/i.test(provider))return 10;return undefined}
function officialAdapterMaxAgeMinutes(provider,sourceType){if(sourceType==='road-weather')return 90;if(/MeteoSwiss|KNMI 10-min/i.test(provider))return 90;if(/Météo-France/i.test(provider))return 120;if(/WMO WIS2/i.test(provider))return 180;return 180}
function officialAdapterTime(item){return safeDate(item?.reportTime??item?.observedAt??item?.observed_at??item?.timestamp??item?.time??item?.validTime??item?.valid_time)}
function officialAdapterFresh(item,provider,sourceType){const observedAt=officialAdapterTime(item);if(!observedAt)return false;const epoch=Date.parse(observedAt),ageMinutes=(Date.now()-epoch)/60000,maxAge=officialAdapterMaxAgeMinutes(provider,sourceType);return Number.isFinite(epoch)&&ageMinutes>=-20&&ageMinutes<=maxAge}
function applyOfficialAdapterContract(endpoint,provider){const href=endpoint.toString();if(/MeteoSwiss/i.test(provider)){endpoint.searchParams.set('source','swissmetnet-stac');endpoint.searchParams.set('collection',METEOSWISS_SMN_STAC_COLLECTION);endpoint.searchParams.set('resolution_minutes','10')}if(/KNMI 10-min/i.test(provider)){if(KNMI_LEGACY_OBSERVATION_PATTERNS.some(pattern=>pattern.test(href)))throw new Error('KNMI-Beobachtungsadapter verweist auf eine stillgelegte 10-Minuten-Quelle');endpoint.searchParams.set('source','knmi-edr');endpoint.searchParams.set('collection',KNMI_10MIN_EDR_COLLECTION);endpoint.searchParams.set('collection_url',KNMI_10MIN_EDR_COLLECTION_URL);endpoint.searchParams.set('resolution_minutes','10')}return endpoint}
async function officialPointAdapterRows(env,key,provider,lat,lon,radiusKm,country,sourceType='official-surface'){const rawEndpoint=adapterEndpoint(env,key);if(!rawEndpoint)return[];const endpoint=applyOfficialAdapterContract(rawEndpoint,provider);const wis2=provider==='WMO WIS2 normalized observations';if(wis2)endpoint.searchParams.set('schema','mid-official-observation-v1');endpoint.searchParams.set('lat',String(lat));endpoint.searchParams.set('lon',String(lon));endpoint.searchParams.set('radius_km',String(radiusKm));endpoint.searchParams.set('country',country);const response=await fetchWithDeadline(endpoint.toString(),{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`}},12000);if(!response.ok)throw new Error(`${provider} Adapter HTTP ${response.status}`);const raw=await response.json();if(wis2&&raw&&!Array.isArray(raw)&&raw.schema!==undefined&&raw.schema!=='mid-official-observation-v1')throw new Error('WIS2 Normalizer: unbekanntes MID-Observation-Schema');const rows=Array.isArray(raw)?raw:Array.isArray(raw?.data)?raw.data:[],defaultResolution=officialAdapterResolution(provider,sourceType);return rows.map(item=>{const slat=number(item?.lat??item?.latitude),slon=number(item?.lon??item?.longitude);if(slat===undefined||slon===undefined||!officialAdapterFresh(item,provider,sourceType))return null;const dist=number(item?.distance)??distance(lat,lon,slat,slon);if(dist>radiusKm*1000)return null;const reportTime=officialAdapterTime(item);return officialObservationRow({...item,reportTime,lat:slat,lon:slon,distance:dist,temporalResolutionMinutes:number(item?.temporalResolutionMinutes??item?.temporal_resolution_minutes)??defaultResolution},provider,sourceType)}).filter(Boolean)}
const SMHI_PARAMETERS=[['45','temp','temperature',1],['43','relativeHumidity','humidity',1],['44','pressureMsl','pressure',1],['47','windSpeed','windSpeed',1],['48','windDirection','windDirection',1],['51','visibility_m','visibility',1],['50','cloudCover','cloudCover',5],['39','dewp','dewPoint',60],['7','precipitation','precipitation',60],['21','windGust','windGust',60]];
function smhiStationRows(payload){return Array.isArray(payload?.station)?payload.station:Array.isArray(payload?.stations)?payload.stations:Array.isArray(payload)?payload:[]}
function smhiLatestValue(station){const values=Array.isArray(station?.value)?station.value:Array.isArray(station?.values)?station.values:[];return values.map(item=>({value:localeNumber(item?.value??item),time:safeDate(item?.date??item?.time??item?.timestamp),quality:String(item?.quality||'')})).filter(item=>item.value!==undefined).sort((a,b)=>Date.parse(b.time||'')-Date.parse(a.time||''))[0]}
async function smhiRows(lat,lon,radiusKm){const settled=await Promise.allSettled(SMHI_PARAMETERS.map(async([id,key,field,resolutionMinutes])=>{const response=await fetchWithDeadline(`${SMHI_METOBS_ROOT}${id}/station-set/all/period/latest-hour/data.json`,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:60,cacheEverything:true}},9000);if(!response.ok)throw new Error(`SMHI ${id} HTTP ${response.status}`);return{key,field,resolutionMinutes,payload:await response.json()}})),map=new Map();for(const result of settled){if(result.status!=='fulfilled')continue;const{key,field,resolutionMinutes,payload}=result.value;for(const station of smhiStationRows(payload)){const slat=number(station?.latitude??station?.lat),slon=number(station?.longitude??station?.lon);if(slat===undefined||slon===undefined)continue;const dist=distance(lat,lon,slat,slon);if(dist>Math.min(120,radiusKm)*1000)continue;const latest=smhiLatestValue(station);if(!latest)continue;const id=String(station?.key??station?.id??station?.stationId??`${slat}:${slon}`),row=map.get(id)??{stationId:id,name:String(station?.name??id),lat:slat,lon:slon,elevation:number(station?.height??station?.elevation),distance:dist,windUnit:'kmh',reportTime:latest.time,qcLabel:'SMHI quality-controlled observation',fieldTemporalResolutionMinutes:{},fieldObservedAt:{}};row[key]=(key==='windSpeed'||key==='windGust')?latest.value*3.6:latest.value;row.fieldTemporalResolutionMinutes[field]=resolutionMinutes;if(latest.time)row.fieldObservedAt[field]=latest.time;if(key==='precipitation')row.precipitationMinutes=60;if(latest.time&&(!row.reportTime||Date.parse(latest.time)>Date.parse(row.reportTime)))row.reportTime=latest.time;if(latest.quality)row.qcLabel=`SMHI QC ${latest.quality}`;map.set(id,row)}}return[...map.values()].filter(row=>number(row.temp)!==undefined||number(row.windSpeed)!==undefined||number(row.pressureMsl)!==undefined).sort((a,b)=>a.distance-b.distance).slice(0,18).map(row=>officialObservationRow(row,'SMHI MetObs'))}

function nwsMeasurement(value,scale=1){const raw=number(value?.value??value);return raw===undefined?undefined:raw*scale}
async function nwsRows(lat,lon,radiusKm){const point=await fetchJson(`${NWS_POINTS}${lat.toFixed(4)},${lon.toFixed(4)}`,{'Accept':'application/geo+json'}),stationsUrl=point?.properties?.observationStations;if(!stationsUrl)return[];const stationsPayload=await fetchJson(stationsUrl,{'Accept':'application/geo+json'}),stations=(Array.isArray(stationsPayload?.features)?stationsPayload.features:[]).map(feature=>{const coordinates=feature?.geometry?.coordinates??[],slon=number(coordinates[0]),slat=number(coordinates[1]);return slat===undefined||slon===undefined?null:{id:String(feature?.properties?.stationIdentifier??feature?.id?.split('/').at(-1)??''),name:String(feature?.properties?.name??feature?.properties?.stationIdentifier??'NWS station'),lat:slat,lon:slon,elevation:nwsMeasurement(feature?.properties?.elevation),distance:distance(lat,lon,slat,slon)}}).filter(station=>station&&station.id&&station.distance<=radiusKm*1000).sort((a,b)=>a.distance-b.distance).slice(0,7),settled=await Promise.allSettled(stations.map(async station=>{const payload=await fetchJson(`https://api.weather.gov/stations/${encodeURIComponent(station.id)}/observations/latest`,{'Accept':'application/geo+json'}),p=payload?.properties??{},clouds=Array.isArray(p?.cloudLayers)?p.cloudLayers:undefined;return officialObservationRow({stationId:station.id,name:station.name,lat:station.lat,lon:station.lon,elevation:station.elevation,reportTime:safeDate(p?.timestamp),temp:nwsMeasurement(p?.temperature),dewp:nwsMeasurement(p?.dewpoint),relativeHumidity:nwsMeasurement(p?.relativeHumidity),pressureMsl:(nwsMeasurement(p?.seaLevelPressure)??nwsMeasurement(p?.barometricPressure))/100,windDirection:nwsMeasurement(p?.windDirection),windSpeed:nwsMeasurement(p?.windSpeed,3.6),windGust:nwsMeasurement(p?.windGust,3.6),visibility_m:nwsMeasurement(p?.visibility),precipitation:nwsMeasurement(p?.precipitationLastHour,1000),precipitationMinutes:60,clouds,distance:station.distance,windUnit:'kmh',siteClass:stationSiteClass(station.name,'NWS')},'US National Weather Service / MADIS')}));return settled.flatMap(result=>result.status==='fulfilled'&&result.value?[result.value]:[])}
function propertyNumber(properties,...keys){for(const key of keys){const value=featureProp(properties,key);const parsed=localeNumber(value);if(parsed!==undefined)return parsed}return undefined}
async function ecccRows(lat,lon,radiusKm){const [west,south,east,north]=bboxAround(lat,lon,Math.min(180,radiusKm)),url=new URL(ECCC_GEOMET);url.searchParams.set('bbox',[west,south,east,north].map(value=>value.toFixed(5)).join(','));url.searchParams.set('limit','80');url.searchParams.set('f','json');const payload=await fetchJson(url.toString(),{'Accept':'application/geo+json'}),features=Array.isArray(payload?.features)?payload.features:[];return features.map(feature=>{const p=feature?.properties??{},coordinates=feature?.geometry?.coordinates??[],slon=number(coordinates[0]??featureProp(p,'longitude','lon')),slat=number(coordinates[1]??featureProp(p,'latitude','lat'));if(slat===undefined||slon===undefined)return null;const dist=distance(lat,lon,slat,slon);if(dist>radiusKm*1000)return null;const temp=propertyNumber(p,'air_temp','air_temperature','temperature','temp','tc'),windMs=propertyNumber(p,'avg_wnd_spd_10m_pst10mts','wind_speed','wnd_spd','ws'),gustMs=propertyNumber(p,'max_wnd_spd_10m_pst1hr','wind_gust','gust','wsg');if(temp===undefined&&windMs===undefined)return null;return officialObservationRow({stationId:String(featureProp(p,'stn_id','station_id','wmo_id','climate_id')||feature.id||`${slat}:${slon}`),name:String(featureProp(p,'stn_nam','station_name','name')||'ECCC SWOB'),lat:slat,lon:slon,elevation:propertyNumber(p,'elevation','stn_elev','elev'),reportTime:safeDate(featureProp(p,'date_tm','observation_time','timestamp','valid_time','datetime')),temp,dewp:propertyNumber(p,'dew_point','dewpoint','td'),relativeHumidity:propertyNumber(p,'rel_hum','relative_humidity','rh'),pressureMsl:propertyNumber(p,'mslp','sea_level_pressure','pres_msl','pressure'),windDirection:propertyNumber(p,'avg_wnd_dir_10m_pst10mts','wind_direction','wnd_dir','wd'),windSpeed:windMs===undefined?undefined:windMs*3.6,windGust:gustMs===undefined?undefined:gustMs*3.6,visibility_m:(()=>{const km=propertyNumber(p,'visibility','vis','horizontal_visibility');return km===undefined?undefined:km>1000?km:km*1000})(),precipitation:propertyNumber(p,'pcpn_amt_pst1hr','precipitation_1h','precipitation','rainfall'),precipitationMinutes:60,distance:dist,windUnit:'kmh'},'Environment and Climate Change Canada / SWOB-GeoMet')}).filter(Boolean).sort((a,b)=>a.distance-b.distance).slice(0,20)}
function aemetCoordinate(value){const raw=String(value??'').trim().toUpperCase();const direct=localeNumber(raw);if(direct!==undefined&&/^-?\d+(?:[.,]\d+)?$/.test(raw))return direct;const match=raw.match(/^(\d{2,3})(\d{2})(\d{2})?([NSEW])$/);if(!match)return undefined;const degrees=Number(match[1]),minutes=Number(match[2]),seconds=Number(match[3]||0),sign=/[SW]/.test(match[4])?-1:1;return sign*(degrees+minutes/60+seconds/3600)}
async function aemetRows(lat,lon,radiusKm,env){const key=String(env?.MID_AEMET_API_KEY||env?.AEMET_API_KEY||'').trim();if(!key)return[];const response=await fetchWithDeadline('https://opendata.aemet.es/opendata/api/observacion/convencional/todas',{headers:{Accept:'application/json',api_key:key,'User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`}},10000);if(!response.ok)throw new Error(`AEMET OpenData HTTP ${response.status}`);const meta=await response.json(),dataUrl=String(meta?.datos||'');if(!/^https:\/\//i.test(dataUrl))throw new Error('AEMET OpenData ohne Daten-URL');const dataResponse=await fetchWithDeadline(dataUrl,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`}},12000);if(!dataResponse.ok)throw new Error(`AEMET Daten HTTP ${dataResponse.status}`);const raw=await dataResponse.json(),items=Array.isArray(raw)?raw:[];return items.map(item=>{const slat=aemetCoordinate(item?.lat),slon=aemetCoordinate(item?.lon);if(slat===undefined||slon===undefined)return null;const dist=distance(lat,lon,slat,slon);if(dist>radiusKm*1000)return null;const temp=localeNumber(item?.ta),wind=localeNumber(item?.vv),gust=localeNumber(item?.vmax);if(temp===undefined&&wind===undefined)return null;return officialObservationRow({stationId:String(item?.idema||item?.indicativo||`${slat}:${slon}`),name:String(item?.ubi||item?.nombre||item?.idema||'AEMET'),lat:slat,lon:slon,elevation:localeNumber(item?.alt),reportTime:safeDate(item?.fint??item?.fecha),temp,relativeHumidity:localeNumber(item?.hr),pressureMsl:localeNumber(item?.pres),windDirection:localeNumber(item?.dv),windSpeed:wind===undefined?undefined:wind*3.6,windGust:gust===undefined?undefined:gust*3.6,precipitation:localeNumber(item?.prec),precipitationMinutes:60,distance:dist,windUnit:'kmh'},'AEMET OpenData')}).filter(Boolean).sort((a,b)=>a.distance-b.distance).slice(0,20)}
function fmiMembers(xml){const matches=[...String(xml).matchAll(/<wfs:member\b[^>]*>([\s\S]*?)<\/wfs:member>/gi)];return matches.map(match=>match[1])}
async function fmiRows(lat,lon,radiusKm){const [west,south,east,north]=bboxAround(lat,lon,Math.min(160,radiusKm)),url=new URL(FMI_WFS);url.searchParams.set('service','WFS');url.searchParams.set('version','2.0.0');url.searchParams.set('request','getFeature');url.searchParams.set('storedquery_id','fmi::observations::weather::simple');url.searchParams.set('bbox',`${west.toFixed(5)},${south.toFixed(5)},${east.toFixed(5)},${north.toFixed(5)}`);url.searchParams.set('parameters','temperature,dewpoint,humidity,windspeedms,winddirection,windgust,pressure,visibility,precipitation1h,totalcloudcover');const xml=await fetchText(url.toString(),{'Accept':'application/xml,text/xml,*/*'}),map=new Map();for(const member of fmiMembers(xml)){const parameter=tagValue(member,'ParameterName'),value=localeNumber(tagValue(member,'ParameterValue')),time=safeDate(tagValue(member,'Time')),pos=tagValue(member,'pos').split(/\s+/).map(Number),slat=number(pos[0]),slon=number(pos[1]);if(!parameter||value===undefined||slat===undefined||slon===undefined)continue;const dist=distance(lat,lon,slat,slon);if(dist>radiusKm*1000)continue;const id=String(tagValue(member,'Geoid')||tagValue(member,'Location')||`${slat.toFixed(4)}:${slon.toFixed(4)}`),row=map.get(id)??{stationId:id,name:String(tagValue(member,'Location')||`FMI ${id}`),lat:slat,lon:slon,distance:dist,windUnit:'kmh',reportTime:time};const key=normalize(parameter).replace(/ /g,'');if(key.includes('temperature')&&!key.includes('dew'))row.temp=value;else if(key.includes('dewpoint'))row.dewp=value;else if(key.includes('humidity'))row.relativeHumidity=value;else if(key.includes('winddirection'))row.windDirection=value;else if(key.includes('windgust'))row.windGust=value*3.6;else if(key.includes('windspeed'))row.windSpeed=value*3.6;else if(key.includes('pressure'))row.pressureMsl=value;else if(key.includes('visibility'))row.visibility_m=value;else if(key.includes('precipitation')){row.precipitation=value;row.precipitationMinutes=60}else if(key.includes('cloud'))row.cloudCover=value;if(time&&(!row.reportTime||Date.parse(time)>Date.parse(row.reportTime)))row.reportTime=time;map.set(id,row)}return[...map.values()].filter(row=>number(row.temp)!==undefined||number(row.windSpeed)!==undefined).sort((a,b)=>a.distance-b.distance).slice(0,20).map(row=>officialObservationRow(row,'Finnish Meteorological Institute / Open Data'))}
async function brightSkyRows(lat,lon,radiusKm){
 if(!inGermanyBounds(lat,lon))return[];
 const reach=Math.min(48,Math.max(14,radiusKm*.42)),points=[[0,0],[reach*.33,0],[-reach*.33,0],[0,reach*.33],[0,-reach*.33],[reach*.7,reach*.35],[reach*.7,-reach*.35],[-reach*.7,reach*.35],[-reach*.7,-reach*.35]].map(([n,e])=>offsetKm(lat,lon,n,e));
 const settled=await Promise.allSettled(points.map(async point=>{const u=new URL(BRIGHTSKY_CURRENT);u.searchParams.set('lat',point.lat.toFixed(5));u.searchParams.set('lon',point.lon.toFixed(5));u.searchParams.set('max_dist',String(Math.round(Math.min(90000,radiusKm*1000))));return fetchJson(u.toString())}));
 const rows=[],seen=new Set();for(const result of settled){if(result.status!=='fulfilled')continue;const d=result.value,w=d?.weather,sources=Array.isArray(d?.sources)?d.sources:[];if(!w)continue;const source=sources.find(x=>String(x?.id??x?.source_id)===String(w?.source_id))||sources[0]||{},slat=number(source?.lat??source?.latitude),slon=number(source?.lon??source?.longitude);if(slat===undefined||slon===undefined)continue;const id=String(source?.dwd_station_id??source?.wmo_station_id??source?.id??`${slat.toFixed(4)}:${slon.toFixed(4)}`);if(seen.has(id))continue;seen.add(id);const dist=distance(lat,lon,slat,slon);if(dist>radiusKm*1000)continue;const temp=number(w?.temperature);if(temp===undefined)continue;rows.push({stationId:id,name:source?.station_name??source?.name??`DWD ${id}`,lat:slat,lon:slon,elevation:number(source?.height??source?.elevation),reportTime:safeDate(w?.timestamp??w?.observation_time),temp,dewp:number(w?.dew_point),relativeHumidity:number(w?.relative_humidity),pressureMsl:number(w?.pressure_msl),windDirection:number(w?.wind_direction_10??w?.wind_direction),windSpeed:number(w?.wind_speed_10??w?.wind_speed),windGust:number(w?.wind_gust_speed_10??w?.wind_gust_speed),cloudCover:number(w?.cloud_cover),precipitation:number(w?.precipitation_10??w?.precipitation),precipitationMinutes:w?.precipitation_10!==undefined&&w?.precipitation_10!==null?10:60,provider:'DWD Open Data / Bright Sky',distance:dist,windUnit:'kmh',qcStatus:2,trustFactor:98,networkClass:'official',sourceType:'official-surface',qcLabel:'DWD-Wert über Bright-Sky-Fallback',siteClass:stationSiteClass(source?.station_name??source?.name,source?.observation_type??'DWD')});}
 return rows.sort((a,b)=>a.distance-b.distance).slice(0,18);
}
function senseMetricKey(title='',unit=''){const text=normalize(`${title} ${unit}`);if(/temperatur|temperature|lufttemperatur|air temp/.test(text)&&!/boden|soil|wasser|water/.test(text))return'temp';if(/luftfeuchte|humidity|relative humidity/.test(text))return'relativeHumidity';if(/taupunkt|dew point/.test(text))return'dewp';return''}
async function openSenseMapRows(lat,lon,radiusKm){
 const radius=Math.min(22,Math.max(6,radiusKm*.18)),dLat=radius/111,dLon=radius/(111*Math.max(.25,Math.cos(lat*Math.PI/180))),u=new URL(OPENSENSEMAP_BOXES);u.searchParams.set('bbox',`${(lon-dLon).toFixed(5)},${(lat-dLat).toFixed(5)},${(lon+dLon).toFixed(5)},${(lat+dLat).toFixed(5)}`);u.searchParams.set('exposure','outdoor');u.searchParams.set('minimal','false');
 const raw=await fetchJson(u.toString()),boxes=Array.isArray(raw)?raw:Array.isArray(raw?.data)?raw.data:[],rows=[];
 for(const box of boxes.slice(0,120)){const coords=box?.currentLocation?.coordinates??box?.loc??box?.location?.coordinates,slon=number(coords?.[0]??box?.lon),slat=number(coords?.[1]??box?.lat);if(slat===undefined||slon===undefined)continue;const dist=distance(lat,lon,slat,slon);if(dist>radius*1000)continue;const row={stationId:String(box?._id??box?.id??`${slat}:${slon}`),name:String(box?.name??box?.title??'senseBox'),lat:slat,lon:slon,elevation:number(coords?.[2]??box?.elevation),provider:'openSenseMap / senseBox (ODbL)',distance:dist,windUnit:'kmh',qcStatus:1,trustFactor:42,networkClass:'citizen',siteClass:'unknown'};let newest=0;
  for(const sensor of Array.isArray(box?.sensors)?box.sensors:[]){const measurement=sensor?.lastMeasurement??sensor?.last_measurement??{},value=number(measurement?.value??sensor?.value),timestamp=safeDate(measurement?.createdAt??measurement?.timestamp??sensor?.updatedAt),key=senseMetricKey(sensor?.title??sensor?.phenomenon,sensor?.unit);if(!key||value===undefined||!timestamp)continue;const age=Date.now()-new Date(timestamp).getTime();if(age<0||age>50*60000)continue;if(key==='temp'&&(value<-45||value>55))continue;if(key==='relativeHumidity'&&(value<0||value>100))continue;if(key==='dewp'&&(value<-60||value>40))continue;row[key]=value;newest=Math.max(newest,new Date(timestamp).getTime());}
  if(number(row.temp)===undefined)continue;row.reportTime=new Date(newest).toISOString();rows.push(row);
 }
 return rows.sort((a,b)=>a.distance-b.distance).slice(0,32);
}
function awcMetarBboxes(lat,lon,radiusKm){
 const dLat=radiusKm/111,dLon=radiusKm/(111*Math.max(.25,Math.cos(lat*Math.PI/180))),lat0=Math.max(-89.9,lat-dLat),lat1=Math.min(89.9,lat+dLat),lon0=lon-dLon,lon1=lon+dLon,box=(a,b,c,d)=>[a,b,c,d].map(value=>Number(value).toFixed(3)).join(',');
 if(lon0>=-180&&lon1<=180)return[box(lat0,lon0,lat1,lon1)];
 if(lon0<-180)return[box(lat0,lon0+360,lat1,180),box(lat0,-180,lat1,lon1)];
 return[box(lat0,lon0,lat1,180),box(lat0,-180,lat1,lon1-360)];
}
function metarReportTime(row){const value=safeDate(row?.reportTime??row?.obsTime??row?.observation_time??row?.receiptTime);return value?Date.parse(value):0}
function latestMetarRows(rows){const map=new Map();for(const row of rows){const key=String(row?.icaoId??row?.icao_id??row?.station_id??`${row?.lat??row?.latitude}:${row?.lon??row?.longitude}`);const previous=map.get(key);if(!previous||metarReportTime(row)>=metarReportTime(previous))map.set(key,row)}return[...map.values()]}
async function awcMetarBoxRows(bbox){
 const api=new URL(AWC_API);api.searchParams.set('format','json');api.searchParams.set('hours','3');api.searchParams.set('bbox',bbox);
 const response=await fetch(api,{headers:{'User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://github.com/MeteoMartini/MID)`,'Accept':'application/json'},cf:{cacheTtl:60,cacheEverything:true}});
 if(response.status===204)return[];if(!response.ok)throw new Error(`AviationWeather HTTP ${response.status}`);
 const raw=await response.json();return Array.isArray(raw)?raw:raw?.data??[];
}
async function metarRows(lat,lon,radiusKm){
 const settled=await Promise.allSettled(awcMetarBboxes(lat,lon,radiusKm).map(awcMetarBoxRows)),failures=settled.filter(result=>result.status==='rejected');
 if(failures.length===settled.length)throw failures[0].reason;
 const raw=latestMetarRows(settled.flatMap(result=>result.status==='fulfilled'?result.value:[]));
 return raw.map(r=>{const rlat=number(r.lat??r.latitude),rlon=number(r.lon??r.longitude);if(rlat===undefined||rlon===undefined)return null;const dist=distance(lat,lon,rlat,rlon);if(dist>radiusKm*1000)return null;return{icaoId:r.icaoId??r.icao_id??r.station_id,name:r.name??r.site??r.icaoId??r.station_id,lat:rlat,lon:rlon,elevation:number(r.elev??r.elevation??r.elevation_m),reportTime:safeDate(r.reportTime??r.obsTime??r.observation_time??r.receiptTime),temp:number(r.temp??r.temperature??r.temp_c),dewp:number(r.dewp??r.dewPoint??r.dewpoint_c),relativeHumidity:number(r.relativeHumidity??r.humidity),windDirection:number(r.wdir??r.windDirection??r.wind_dir_degrees),windSpeed:number(r.wspd??r.windSpeed??r.wind_speed_kt),windGust:number(r.wgst??r.windGust??r.wind_gust_kt),pressure:number(r.altim??r.pressureMsl??r.sea_level_pressure_mb),visibility:r.visib??r.visibility??r.visibility_statute_mi,cloudCover:number(r.cloudCover),clouds:Array.isArray(r.clouds)?r.clouds:Array.isArray(r.cloudLayers)?r.cloudLayers:undefined,vertVis:number(r.vertVis??r.verticalVisibility),rawOb:r.rawOb??r.raw_text,provider:'NOAA AviationWeather / METAR-WMO',distance:dist,windUnit:'kt',qcStatus:2,trustFactor:92,networkClass:'professional',sourceType:'aviation',qcLabel:'Amtliche/operative Flugplatzbeobachtung',siteClass:stationSiteClass(r.name??r.site??r.icaoId??r.station_id,'METAR airport')}}).filter(Boolean);
}

let geoSphereMetadataCache={expires:0,stations:[]};
function geoSphereApplies(lat,lon){return lat>=46.35&&lat<=49.05&&lon>=9.45&&lon<=17.3}
function geoSphereStationArray(data){if(Array.isArray(data?.stations))return data.stations;if(Array.isArray(data?.station_metadata))return data.station_metadata;if(Array.isArray(data?.metadata?.stations))return data.metadata.stations;if(Array.isArray(data?.data?.stations))return data.data.stations;return[]}
function geoSphereSnowNumeric(value){if(typeof value==='number')return Number.isFinite(value)?value:undefined;if(typeof value!=='string'||!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(value))return undefined;const n=Number(value);return Number.isFinite(n)?n:undefined}
async function geoSphereMetadata(){
 if(geoSphereMetadataCache.expires>Date.now()&&geoSphereMetadataCache.stations.length)return geoSphereMetadataCache.stations;
 const raw=await fetchJson(GEOSPHERE_META),stations=geoSphereStationArray(raw).map(st=>({id:String(st?.id??st?.station_id??''),name:String(st?.name??st?.station_name??st?.id??'GeoSphere-Station'),lat:number(st?.lat??st?.latitude),lon:number(st?.lon??st?.longitude),elevation:number(st?.altitude??st?.height??st?.elevation),snowGeometryQualified:[st?.lat??st?.latitude,st?.lon??st?.longitude,st?.altitude??st?.height??st?.elevation].every(v=>geoSphereSnowNumeric(v)!==undefined),active:st?.is_active!==false})).filter(st=>st.id&&st.active&&st.lat!==undefined&&st.lon!==undefined);
 geoSphereMetadataCache={expires:Date.now()+6*60*60*1000,stations};return stations;
}
function geoSphereLast(value){const raw=value?.data??value?.values??value?.value??value;if(Array.isArray(raw)){for(let i=raw.length-1;i>=0;i--){const n=number(raw[i]);if(n!==undefined)return n}return undefined}return number(raw)}
function geoSphereParam(feature,name){const props=feature?.properties??feature,parameters=props?.parameters??props?.parameter??props;return geoSphereLast(parameters?.[name]??parameters?.[name.toLowerCase()]??parameters?.[name.toUpperCase()])}
function geoSphereFeatureId(feature){const station=feature?.properties?.station;return String(feature?.properties?.station_id??(station&&typeof station==='object'?station.id:station)??feature?.station_id??feature?.id??'')}
function plausibleQff(value,height,stationPressure){const qff=number(value),elevation=number(height),surface=number(stationPressure);if(qff===undefined||qff<870||qff>1085)return false;if(elevation!==undefined&&elevation>=600&&qff<950)return false;if(elevation!==undefined&&surface!==undefined&&elevation>=150){const expectedLift=Math.min(155,Math.max(12,elevation*.055));if(qff-surface<expectedLift)return false}return true}
async function geoSphereRows(lat,lon,radiusKm){
 if(!geoSphereApplies(lat,lon))return[];
 const meta=await geoSphereMetadata(),nearby=meta.map(st=>({...st,distance:distance(lat,lon,st.lat,st.lon)})).filter(st=>st.distance<=Math.min(120,radiusKm)*1000).sort((a,b)=>a.distance-b.distance).slice(0,14);if(!nearby.length)return[];
 const current=new URL(GEOSPHERE_CURRENT);current.searchParams.set('parameters','TL,TP,RF,PRED,P,FF,DD,FFX,RR');current.searchParams.set('station_ids',nearby.map(st=>st.id).join(','));current.searchParams.set('output_format','geojson');
 let raw;try{raw=await fetchJson(current.toString())}catch{current.searchParams.set('parameters','TL,RR,FF');raw=await fetchJson(current.toString())}
 const features=Array.isArray(raw?.features)?raw.features:Array.isArray(raw?.data)?raw.data:Array.isArray(raw)?raw:[],byId=new Map(nearby.map(st=>[st.id,st])),timestamp=safeDate(Array.isArray(raw?.timestamps)?raw.timestamps.at(-1):raw?.timestamp);
 return features.map(feature=>{const id=geoSphereFeatureId(feature),metaStation=byId.get(id),coordinates=feature?.geometry?.coordinates??[],slon=metaStation?.lon??number(coordinates[0]),slat=metaStation?.lat??number(coordinates[1]);if(!metaStation||slat===undefined||slon===undefined)return null;const temp=geoSphereParam(feature,'TL');if(temp===undefined)return null;const stationPressure=geoSphereParam(feature,'P'),pred=geoSphereParam(feature,'PRED'),pressureMsl=plausibleQff(pred,metaStation.elevation,stationPressure)?pred:undefined;return{stationId:id,name:metaStation.name,lat:slat,lon:slon,elevation:metaStation.elevation,reportTime:timestamp??safeDate(feature?.properties?.timestamp),temp,dewp:geoSphereParam(feature,'TP'),relativeHumidity:geoSphereParam(feature,'RF'),pressureMsl,pressure:stationPressure,windSpeed:(()=>{const v=geoSphereParam(feature,'FF');return v===undefined?undefined:v*3.6})(),windDirection:geoSphereParam(feature,'DD'),windGust:(()=>{const v=geoSphereParam(feature,'FFX');return v===undefined?undefined:v*3.6})(),precipitation:geoSphereParam(feature,'RR'),precipitationMinutes:10,temporalResolutionMinutes:10,fieldTemporalResolutionMinutes:{temperature:10,dewPoint:10,humidity:10,pressure:10,windSpeed:10,windDirection:10,windGust:10,precipitation:10},provider:'GeoSphere Austria / TAWES',distance:metaStation.distance,windUnit:'kmh',qcStatus:1,trustFactor:98,networkClass:'official',sourceType:'official-surface',qcLabel:'GeoSphere TAWES amtliche Beobachtung'}}).filter(Boolean);
}


function geoSphereSnowSample(raw,feature,now=Date.now()){
 const times=raw?.timestamps,field=feature?.properties?.parameters?.SCHNEE,values=field?.data;
 if(!Number.isFinite(now)||!Array.isArray(times)||!times.length||field?.unit!=='cm'||!Array.isArray(values)||values.length!==times.length)return undefined;
 let previous=-Infinity;
 for(const time of times){
  if(typeof time!=='string')return undefined;
  const match=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/.exec(time);
  if(!match)return undefined;
  const [,ys,ms,ds,hs,mins,ss,zone]=match,y=Number(ys),m=Number(ms),d=Number(ds),h=Number(hs),min=Number(mins),s=Number(ss??0),check=new Date(Date.UTC(y,m-1,d,h,min,s));
  if(check.getUTCFullYear()!==y||check.getUTCMonth()!==m-1||check.getUTCDate()!==d||check.getUTCHours()!==h||check.getUTCMinutes()!==min||check.getUTCSeconds()!==s)return undefined;
  if(zone!=='Z'&&(Number(zone.slice(1,3))>18||Number(zone.slice(4,6))>59||(Number(zone.slice(1,3))===18&&Number(zone.slice(4,6))!==0)))return undefined;
  const epoch=Date.parse(time);if(!Number.isFinite(epoch)||epoch<=previous)return undefined;previous=epoch;
 }
 const value=values.at(-1),age=now-previous;
 if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>1000||age< -15*60000||age>3*3600000)return undefined;
 return{valueCm:value,observedAt:new Date(previous).toISOString()};
}
async function geoSphereSnowMeasurement(lat,lon,elevation){
 const provider='GeoSphere Austria / TAWES',targetElevation=typeof elevation==='number'&&Number.isFinite(elevation)?elevation:undefined;
 if(!geoSphereApplies(lat,lon))return{available:false,provider,reason:'außerhalb Österreichs'};
 if(!Number.isFinite(targetElevation)||targetElevation< -500||targetElevation>9000)return{available:false,provider,reason:'keine qualifizierte Zielhöhe'};
 try{
  const meta=await geoSphereMetadata(),nearby=meta.filter(st=>st.snowGeometryQualified===true&&Number.isFinite(st.lat)&&Math.abs(st.lat)<=90&&Number.isFinite(st.lon)&&Math.abs(st.lon)<=180&&Number.isFinite(st.elevation)&&st.elevation>=-500&&st.elevation<=9000).map(st=>({...st,distanceM:distance(lat,lon,st.lat,st.lon),heightDifferenceM:st.elevation-targetElevation})).filter(st=>Number.isFinite(st.distanceM)&&st.distanceM>=0&&st.distanceM<=25000&&Math.abs(st.heightDifferenceM)<=350).sort((a,b)=>(a.distanceM+Math.abs(a.heightDifferenceM)*45)-(b.distanceM+Math.abs(b.heightDifferenceM)*45)).slice(0,18);
  if(!nearby.length)return{available:false,provider,reason:'keine Station innerhalb 25 km und ±350 m Höhenunterschied'};
  const byId=new Map(nearby.map(st=>[st.id,st]));
  if(byId.size!==nearby.length)return{available:false,provider,reason:'mehrdeutige Stationsmetadaten'};
  const url=new URL(GEOSPHERE_CURRENT);url.searchParams.set('parameters','SCHNEE');url.searchParams.set('station_ids',nearby.map(st=>st.id).join(','));url.searchParams.set('output_format','geojson');
  const raw=await fetchJson(url.toString()),features=raw?.type==='FeatureCollection'&&Array.isArray(raw.features)?raw.features:[],seen=new Set(),duplicates=new Set(),candidates=[],now=Date.now();
  for(const feature of features){const id=geoSphereFeatureId(feature);if(seen.has(id))duplicates.add(id);seen.add(id)}
  for(const feature of features){
   const id=geoSphereFeatureId(feature),station=byId.get(id),coords=feature?.geometry?.coordinates;
   if(!station||duplicates.has(id)||feature?.geometry?.type!=='Point'||!Array.isArray(coords)||!Number.isFinite(coords[0])||!Number.isFinite(coords[1])||coords[0]< -180||coords[0]>180||coords[1]< -90||coords[1]>90)continue;
   const offset=distance(station.lat,station.lon,coords[1],coords[0]);if(!Number.isFinite(offset)||offset>1000)continue;
   const sample=geoSphereSnowSample(raw,feature,now);if(!sample)continue;
   candidates.push({available:true,...sample,stationName:station.name,stationId:station.id,stationElevation:station.elevation,distanceKm:station.distanceM/1000,heightDifferenceM:station.heightDifferenceM,provider:provider+' · Rohdaten, nicht qualitätsgeprüft',parameter:'SCHNEE',rawUnit:'cm',qcLabel:'Rohdaten, nicht qualitätsgeprüft'});
  }
  candidates.sort((a,b)=>(a.distanceKm*1000+Math.abs(a.heightDifferenceM)*45)-(b.distanceKm*1000+Math.abs(b.heightDifferenceM)*45)||Date.parse(b.observedAt)-Date.parse(a.observedAt)||a.stationId.localeCompare(b.stationId));
  if(candidates.length)return candidates[0];
 }catch(error){return{available:false,provider,reason:'Schneemessung nicht verfügbar',error:'Wetterquelle vorübergehend nicht verfügbar.'}}
 return{available:false,provider,reason:'keine aktuelle, höhennahe Schneehöhenmessung'};
}

/** ALBINA local Tirol feed, CC BY 4.0, automatic unverified station values.
 * Deliberately excludes unsupported operators and never treats HSD_24 as fresh snow. */
const ALPINE_OBSERVATION_URL='https://static.avalanche.report/weather_stations/linea.geojson';
const ALPINE_OBSERVATION_TTL=5*60_000,ALPINE_OBSERVATION_MAX_BYTES=1024*1024;
const ALPINE_OBSERVATION_OPERATORS=new Set(['LWD Tirol','HD Tirol']);
const alpineNumber=(value,lo,hi)=>typeof value==='number'&&Number.isFinite(value)&&value>=lo&&value<=hi?value:undefined;
function alpineObservationTime(value){
 if(typeof value!=='string')return undefined;
 const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/.exec(value);
 if(!m)return undefined;
 const [,y,mo,d,h,mi,se,z]=m,check=new Date(Date.UTC(+y,+mo-1,+d,+h,+mi,+se));
 if(check.getUTCFullYear()!==+y||check.getUTCMonth()!==+mo-1||check.getUTCDate()!==+d||check.getUTCHours()!==+h||check.getUTCMinutes()!==+mi||check.getUTCSeconds()!==+se||z!=='Z'&&(+z.slice(1,3)>18||+z.slice(4,6)>59||+z.slice(1,3)===18&&+z.slice(4,6)!==0))return undefined;
 const t=Date.parse(value);return Number.isFinite(t)?t:undefined;
}
function alpineObservationRows(raw){
 if(raw?.type!=='FeatureCollection'||!Array.isArray(raw.features)||raw.features.length>1000)return [];
 const counts=new Map();
 for(const f of raw.features)if(typeof f?.id==='string')counts.set(f.id,(counts.get(f.id)??0)+1);
 return raw.features.flatMap(f=>{
  const p=f?.properties,c=f?.geometry?.coordinates,id=f?.id;
  if(f?.type!=='Feature'||f.geometry?.type!=='Point'||!Array.isArray(c)||c.length!==3||typeof id!=='string'||!id||id.length>128||counts.get(id)!==1||!ALPINE_OBSERVATION_OPERATORS.has(p?.operator)||typeof p.name!=='string'||!p.name.trim()||p.name.length>150)return [];
  if(p.operatorLicense!=null&&p.operatorLicense!=='CC BY 4.0'&&p.operatorLicense!=='CC-BY-4.0')return [];
  const [lon,lat,stationElevation]=c,ms=alpineObservationTime(p.date);
  if(alpineNumber(lat,-90,90)===undefined||alpineNumber(lon,-180,180)===undefined||alpineNumber(stationElevation,-500,9000)===undefined||ms===undefined)return [];
  const depth=alpineNumber(p.HS,0,20),change=alpineNumber(p.HSD_24,-20,20),ta=alpineNumber(p.TA,190,340),rh=alpineNumber(p.RH,0,1),vw=alpineNumber(p.VW,0,120),vg=alpineNumber(p.VW_MAX,0,150);
  return [{stationId:id,stationName:p.name.trim(),stationElevation,lat,lon,operator:p.operator,provider:'ALBINA / Lawinen.report',qcLabel:'Rohdaten, nicht qualitätsgeprüft',observedAt:new Date(ms).toISOString(),valueCm:depth===undefined?undefined:depth*100,change24Cm:depth===undefined||change===undefined?undefined:change*100,temperatureC:ta===undefined?undefined:ta-273.15,humidityPercent:rh===undefined?undefined:rh*100,windKmh:vw===undefined?undefined:vw*3.6,windMaxKmh:vg===undefined||vw!==undefined&&vg<vw?undefined:vg*3.6}];
 });
}
function alpineObservationsAt(rows,lat,lon,elevation,now){
 const result={snow:undefined,nearbySnow:undefined,weather:undefined};
 if(alpineNumber(lat,-90,90)===undefined||alpineNumber(lon,-180,180)===undefined||alpineNumber(elevation,-500,9000)===undefined||!Number.isFinite(now))return result;
 const candidates=rows.flatMap(row=>{
  const age=now-Date.parse(row.observedAt),distanceKm=distance(lat,lon,row.lat,row.lon)/1000,heightDifferenceM=row.stationElevation-elevation;
  if(!Number.isFinite(age)||age< -300_000||age>3*3600_000||!Number.isFinite(distanceKm)||distanceKm<0||distanceKm>25)return [];
  return [{...row,distanceKm,heightDifferenceM,age}];
 }).sort((a,b)=>(a.distanceKm+Math.abs(a.heightDifferenceM)*.045)-(b.distanceKm+Math.abs(b.heightDifferenceM)*.045)||a.age-b.age||a.stationId.localeCompare(b.stationId));
 const comparable=r=>Math.abs(r.heightDifferenceM)<=350;
 const snowRow=candidates.find(r=>comparable(r)&&r.valueCm!==undefined);
 const contextual=snowRow?undefined:candidates.find(r=>r.valueCm!==undefined&&r.distanceKm<=10&&Math.abs(r.heightDifferenceM)<=800);
 const meteo=candidates.find(r=>comparable(r)&&r.age<=2*3600_000&&[r.temperatureC,r.humidityPercent,r.windKmh,r.windMaxKmh].some(v=>v!==undefined));
 const station=r=>({stationId:r.stationId,stationName:r.stationName,stationElevation:r.stationElevation,lat:r.lat,lon:r.lon,operator:r.operator,provider:r.provider,qcLabel:r.qcLabel,observedAt:r.observedAt,distanceKm:r.distanceKm,heightDifferenceM:r.heightDifferenceM});
 const snow=r=>r?{...station(r),available:true,parameter:'HS',rawUnit:'m',valueCm:r.valueCm,change24Cm:r.change24Cm}:undefined;
 return {snow:snow(snowRow),nearbySnow:snow(contextual),weather:meteo?{...station(meteo),temperatureC:meteo.temperatureC,humidityPercent:meteo.humidityPercent,windKmh:meteo.windKmh,windMaxKmh:meteo.windMaxKmh}:undefined};
}
let alpineFeedMemo={expiresAt:0,rows:[]},alpineFeedPending;
async function alpineObservationFeed(origin){
 const now=Date.now();
 if(now<alpineFeedMemo.expiresAt&&alpineFeedMemo.expiresAt-now<=ALPINE_OBSERVATION_TTL)return alpineFeedMemo.rows;
 if(alpineFeedPending)return alpineFeedPending;
 alpineFeedPending=(async()=>{
  const cache=globalThis.caches?.default,key=new Request(new URL('/__mid-cache/albina-stations-v1',origin));
  try{
   const hit=await cache?.match(key);
   if(hit){const r=await hit.json();if(Number.isFinite(r?.storedAt)&&now-r.storedAt>=0&&now-r.storedAt<ALPINE_OBSERVATION_TTL){const rows=alpineObservationRows(r.payload);if(rows.length){alpineFeedMemo={expiresAt:r.storedAt+ALPINE_OBSERVATION_TTL,rows};return rows}}}
  }catch{}
  try{
   const r=await fetch(ALPINE_OBSERVATION_URL,{headers:{Accept:'application/geo+json, application/json'},redirect:'error',signal:AbortSignal.timeout(8000)});
   if(!r.ok||!r.body||Number(r.headers.get('content-length'))>ALPINE_OBSERVATION_MAX_BYTES)throw Error('ALBINA feed unavailable');
   const reader=r.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let length=0,body='';
   try{while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>ALPINE_OBSERVATION_MAX_BYTES)throw Error('ALBINA feed exceeds byte limit');body+=decoder.decode(value,{stream:true})}body+=decoder.decode()}finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
   const payload=JSON.parse(body),rows=alpineObservationRows(payload),storedAt=Date.now();
   if(!rows.length)throw Error('ALBINA station schema unavailable');
   alpineFeedMemo={expiresAt:storedAt+ALPINE_OBSERVATION_TTL,rows};
   try{await cache?.put(key,new Response(JSON.stringify({storedAt,payload}),{headers:{'content-type':'application/json','cache-control':'public, max-age=300'}}))}catch{}
   return rows;
  }catch{alpineFeedMemo={expiresAt:Date.now()+60_000,rows:[]};return []}
 })();
 try{return await alpineFeedPending}finally{alpineFeedPending=undefined}
}
async function mountainObservationResponse(origin,lat,lon,elevation){
 const schema='mid-mountain-observations-v1';
 if(alpineNumber(lat,-90,90)===undefined||alpineNumber(lon,-180,180)===undefined||alpineNumber(elevation,-500,9000)===undefined)return {schema};
 // Only the directly qualified Tirol operator region; no global full-feed fanout.
 const inRegion=lat>=46.3&&lat<=48.2&&lon>=9.4&&lon<=13.5;
 const result=inRegion?alpineObservationsAt(await alpineObservationFeed(origin),lat,lon,elevation,Date.now()):{};
 const snow=result.snow??await geoSphereSnowMeasurement(lat,lon,elevation);
 return {schema,snow:snow.available===true?snow:undefined,nearbySnow:result.nearbySnow,weather:result.weather};
}

async function weatherUndergroundRows(lat,lon,radiusKm,apiKey){
 if(!apiKey)return[];
 const near=new URL(TWC_NEAR);near.searchParams.set('geocode',`${lat.toFixed(5)},${lon.toFixed(5)}`);near.searchParams.set('product','pws');near.searchParams.set('format','json');near.searchParams.set('apiKey',apiKey);
 const nr=await fetch(near);if(!nr.ok)return[];const nd=await nr.json(),loc=nd?.location??nd,ids=loc?.stationId??[],rows=[];
 for(let i=0;i<Math.min(8,Array.isArray(ids)?ids.length:0);i++){
  if(Number(at(loc?.qcStatus,i))===0)continue;
  const stationId=String(ids[i]??'');if(!stationId)continue;
  const stationLat=number(at(loc?.latitude,i)),stationLon=number(at(loc?.longitude,i)),dist=number(at(loc?.distanceKm,i));
  if(dist!==undefined&&dist>radiusKm)continue;
  const current=new URL(TWC_PWS);current.searchParams.set('stationId',stationId);current.searchParams.set('format','json');current.searchParams.set('units','m');current.searchParams.set('numericPrecision','decimal');current.searchParams.set('apiKey',apiKey);
  try{
   const cr=await fetch(current);if(!cr.ok)continue;const cd=await cr.json(),o=(cd?.observations??cd?.observation??[])[0]??cd,metric=o?.metric??{};
   rows.push({stationId,name:at(loc?.stationName,i)||stationId,lat:stationLat??number(o?.lat),lon:stationLon??number(o?.lon),elevation:number(o?.elev??o?.elevation),reportTime:o?.obsTimeUtc??o?.obsTimeLocal??at(loc?.updateTimeUtc,i),temp:number(metric?.temp??o?.temp),dewp:number(metric?.dewpt??o?.dewpt),relativeHumidity:number(o?.humidity),windDirection:number(o?.winddir),windSpeed:number(metric?.windSpeed??o?.windSpeed),windGust:number(metric?.windGust??o?.windGust),pressure:number(metric?.pressure??o?.pressure),precipitation:number(metric?.precipTotal??metric?.precipRate),provider:'Weather Underground PWS (lizenzierter API-Zugang)',distance:dist===undefined&&stationLat!==undefined&&stationLon!==undefined?distance(lat,lon,stationLat,stationLon):dist===undefined?undefined:dist*1000,windUnit:'kmh',qcStatus:Number(at(loc?.qcStatus,i))});
  }catch{}
 }
 return rows;
}
function latestNetatmoMeasure(measures){
 const out={timestamp:0};for(const module of Object.values(measures||{})){const types=Array.isArray(module?.type)?module.type:[],res=module?.res&&typeof module.res==='object'?module.res:{},latest=Object.keys(res).map(Number).filter(Number.isFinite).sort((a,b)=>b-a)[0];if(!latest)continue;const values=res[String(latest)]??res[latest]??[];if(latest<out.timestamp)continue;out.timestamp=latest;types.forEach((type,i)=>{const v=number(values?.[i]);if(v!==undefined)out[String(type).toLowerCase()]=v});for(const key of['rain_60min','rain_24h','rain_live','wind_strength','wind_angle','gust_strength','gust_angle']){const v=number(module?.[key]);if(v!==undefined)out[key]=v}}
 return out;
}
async function netatmoRows(lat,lon,radiusKm,accessToken){
 if(!accessToken)return[];const r=Math.min(45,Math.max(8,radiusKm)),dLat=r/111,dLon=r/(111*Math.max(.25,Math.cos(lat*Math.PI/180))),u=new URL(NETATMO_PUBLIC);u.searchParams.set('lat_ne',String(lat+dLat));u.searchParams.set('lon_ne',String(lon+dLon));u.searchParams.set('lat_sw',String(lat-dLat));u.searchParams.set('lon_sw',String(lon-dLon));u.searchParams.set('filter','true');u.searchParams.set('required_data','temperature');
 const response=await fetch(u,{headers:{Authorization:`Bearer ${accessToken}`,Accept:'application/json'}});if(!response.ok)throw new Error(`Netatmo HTTP ${response.status}`);const raw=await response.json(),stations=raw?.body??raw?.data??[];
 return(Array.isArray(stations)?stations:[]).map(st=>{const location=st?.place?.location??st?.location??[],slon=number(location?.[0]??st?.lon),slat=number(location?.[1]??st?.lat);if(slat===undefined||slon===undefined)return null;const dist=distance(lat,lon,slat,slon);if(dist>r*1000)return null;const m=latestNetatmoMeasure(st?.measures),temp=number(m.temperature);if(temp===undefined||!m.timestamp)return null;return{stationId:st?._id??st?.id,name:st?.place?.city||st?.place?.street||'Netatmo PWS',lat:slat,lon:slon,elevation:number(st?.place?.altitude),reportTime:new Date(m.timestamp*1000).toISOString(),temp,relativeHumidity:number(m.humidity),pressure:number(m.pressure),windSpeed:number(m.wind_strength),windDirection:number(m.wind_angle),windGust:number(m.gust_strength),precipitation:number(m.rain_60min??m.rain_live),provider:'Netatmo Weathermap PWS (autorisierter API-Zugang)',distance:dist,windUnit:'kmh',qcStatus:1}}).filter(Boolean).slice(0,35);
}
function synopticObservation(observations,names){for(const name of names){const key=Object.keys(observations||{}).find(k=>k===name||k.startsWith(`${name}_value`));if(!key)continue;const raw=observations[key],value=number(raw?.value??raw?.[0]?.value??raw),date=raw?.date_time??raw?.[0]?.date_time; if(value!==undefined)return{value,date}}return{};}
async function synopticRows(lat,lon,radiusKm,token){
 if(!token)return[];const miles=Math.min(60,Math.max(8,radiusKm))*0.621371,u=new URL(SYNOPTIC_LATEST);u.searchParams.set('token',token);u.searchParams.set('radius',`${lat.toFixed(5)},${lon.toFixed(5)},${miles.toFixed(1)}`);u.searchParams.set('limit','35');u.searchParams.set('within','120');u.searchParams.set('status','active');u.searchParams.set('vars','air_temp,relative_humidity,dew_point_temperature,sea_level_pressure,pressure,wind_speed,wind_direction,wind_gust,precip_accum_one_hour');u.searchParams.set('units','temp|C,speed|kts,pres|mb,height|m,precip|mm');u.searchParams.set('qc','on');u.searchParams.set('qc_checks','synopticlabs');u.searchParams.set('qc_remove_data','on');u.searchParams.set('output','json');
 const response=await fetch(u,{headers:{Accept:'application/json'}});if(!response.ok)throw new Error(`Synoptic HTTP ${response.status}`);const raw=await response.json();if(Number(raw?.SUMMARY?.RESPONSE_CODE)===200)throw new Error('Synoptic-Token nicht autorisiert');
 return(Array.isArray(raw?.STATION)?raw.STATION:[]).map(st=>{const slat=number(st?.LATITUDE),slon=number(st?.LONGITUDE);if(slat===undefined||slon===undefined)return null;const obs=st?.OBSERVATIONS??{},temp=synopticObservation(obs,['air_temp']),hum=synopticObservation(obs,['relative_humidity']),dew=synopticObservation(obs,['dew_point_temperature']),pressure=synopticObservation(obs,['sea_level_pressure','pressure','altimeter']),wind=synopticObservation(obs,['wind_speed']),direction=synopticObservation(obs,['wind_direction']),gust=synopticObservation(obs,['wind_gust']),precip=synopticObservation(obs,['precip_accum_one_hour']),dist=number(st?.DISTANCE)!==undefined?number(st.DISTANCE)*1609.344:distance(lat,lon,slat,slon);if(temp.value===undefined||dist>Math.min(60,radiusKm)*1000)return null;return{stationId:st?.STID,name:st?.NAME||st?.STID,lat:slat,lon:slon,elevation:number(st?.ELEVATION),reportTime:temp.date||hum.date||wind.date,temp:temp.value,dewp:dew.value,relativeHumidity:hum.value,pressure:pressure.value,windSpeed:wind.value,windDirection:direction.value,windGust:gust.value,precipitation:precip.value,precipitationMinutes:60,provider:`Synoptic Data / MesoWest-MADIS${st?.MNET_ID?` (${st.MNET_ID})`:''}`,distance:dist,windUnit:'kt',qcStatus:st?.QC_FLAGGED?1:2}}).filter(Boolean);
}
async function xweatherRows(lat,lon,radiusKm,clientId,clientSecret){
 if(!clientId||!clientSecret)return[];const u=new URL(XWEATHER_OBS);u.searchParams.set('p',`${lat.toFixed(5)},${lon.toFixed(5)}`);u.searchParams.set('limit','20');u.searchParams.set('filter','pws');u.searchParams.set('client_id',clientId);u.searchParams.set('client_secret',clientSecret);
 const response=await fetch(u,{headers:{Accept:'application/json'}});if(!response.ok)throw new Error(`Xweather HTTP ${response.status}`);const raw=await response.json();if(raw?.success===false)throw new Error(raw?.error?.description||'Xweather-Abruf fehlgeschlagen');const list=Array.isArray(raw?.response)?raw.response:raw?.response?[raw.response]:[];
 return list.map(st=>{const ob=st?.ob??{},slat=number(st?.loc?.lat),slon=number(st?.loc?.long);if(slat===undefined||slon===undefined)return null;const dist=number(st?.relativeTo?.distanceKM)!==undefined?number(st.relativeTo.distanceKM)*1000:distance(lat,lon,slat,slon),trust=number(ob?.trustFactor),qc=number(ob?.QCcode);if(dist>Math.min(60,radiusKm)*1000||qc===0||(trust!==undefined&&trust<65))return null;return{stationId:st?.id,name:st?.place?.name||st?.id,lat:slat,lon:slon,elevation:number(st?.profile?.elevM),reportTime:ob?.dateTimeISO||st?.obDateTime,temp:number(ob?.tempC),dewp:number(ob?.dewpointC),relativeHumidity:number(ob?.humidity),pressure:number(ob?.pressureMB),windSpeed:number(ob?.windSpeedKTS),windDirection:number(ob?.windDirDEG),windGust:number(ob?.windGustKTS),cloudCover:number(ob?.sky),precipitation:number(ob?.precipMM),provider:`Xweather Observations${st?.dataSource?` / ${st.dataSource}`:''} (lizenzierter API-Zugang)`,distance:dist,windUnit:'kt',qcStatus:qc===undefined?1:qc>0?2:0,trustFactor:trust}}).filter(x=>x&&number(x.temp)!==undefined);
}

function dwdPollenNativeIndex(value){
 const valid=typeof value==='number'||(typeof value==='string'&&value.trim()!=='');
 const index=valid?Number(value):NaN;
 return Number.isFinite(index)&&index>=-1&&index<=3?index:-1;
}

async function dwdPollenForecast(){const params=new URLSearchParams({service:'WFS',version:'2.0.0',request:'GetFeature',typeName:'dwd:Pollenflug',outputFormat:'application/json',count:'1296'});const url=`${DWD_POLLEN_WFS}?${params.toString()}`;const response=await fetchWithDeadline(url,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION} https://midwx.app/`}},20000);if(!response.ok)throw new Error(`DWD Pollenflug WFS HTTP ${response.status}`);const text=await response.text();let payload;try{payload=JSON.parse(text)}catch{throw new Error('DWD Pollenflug WFS: ungültige JSON-Antwort')}
const features=payload?.features||[];
const regionsMap=new Map(),forecasts=[];
for(const feature of features){const props=feature?.properties||{};
const cellId=Number(props.CELL_ID),regionName=String(props.GEN||''),pollenType=String(props.PARAMETER_NAME||''),pollenValue=String(props.PARAMETER_VALUE??''),pollenInt=dwdPollenNativeIndex(props.POLLENINT),forecastDate=String(props.FORECAST_DATE||''),expires=String(props.EXPIRES||''),effective=String(props.EFFECTIVE||'');
if(!regionsMap.has(cellId))regionsMap.set(cellId,{id:cellId,name:regionName,geometry:feature?.geometry||null});
forecasts.push({regionId:cellId,regionName,pollenType,pollenValue,pollenInt,forecastDate,expires,effective});}
const regions=[...regionsMap.values()].sort((a,b)=>a.id-b.id),effectiveTimes=forecasts.map(row=>Date.parse(row.effective)).filter(Number.isFinite),expiresTimes=forecasts.map(row=>Date.parse(row.expires)).filter(Number.isFinite),productUpdatedAt=effectiveTimes.length?new Date(Math.max(...effectiveTimes)).toISOString():undefined,productExpiresAt=expiresTimes.length?new Date(Math.max(...expiresTimes)).toISOString():undefined;
return{regions,pollenTypes:POLLEN_TYPES,forecasts,provider:'Deutscher Wetterdienst',source:'DWD Geoserver WFS - dwd:Pollenflug',productUpdatedAt,productExpiresAt}}
const KNMI_EPS_TAR_INDEX_SCHEMA='mid.knmi.harmonie-eps.tar-index.v1';
const KNMI_EPS_TAR_CACHE_PREFIX='cache:knmi-eps:tar-index:v1:';
const KNMI_EPS_TAR_INDEX_TTL_SECONDS=72*60*60;
const KNMI_EPS_TAR_MEMORY_TTL_MS=10*60*1000;
const KNMI_EPS_RANGE_PARTS_PER_REQUEST=16;
const knmiEpsTarMemoryCache=new Map(),knmiEpsTarInflight=new Map();

const KNMI_EPS_DATASET='harmonie_arome_cy43_p4a';
const KNMI_EPS_DATASET_VERSION='1.0';
const KNMI_EPS_ROLLING_BATCHES=6;
const KNMI_EPS_MEMBERS_PER_BATCH=5;
const KNMI_EPS_MAX_VALID_LEAD_HOURS=54;
const KNMI_EPS_LISTING_MEMORY_TTL_MS=5*60*1000;
let knmiEpsListingMemory=null;

function knmiEpsOpenDataKey(env){return String(env?.MID_KNMI_API_KEY||env?.KNMI_OPEN_DATA_API_KEY||'').trim()}
function knmiEpsDecoderEndpoint(env){try{const url=new URL(String(env?.MID_KNMI_HARMONIE_EPS_POINT_ENDPOINT||''));return url.protocol==='https:'?url:null}catch{return null}}
function knmiEpsProductionConfigured(env){return Boolean(knmiEpsOpenDataKey(env)&&knmiEpsDecoderEndpoint(env))}
async function knmiEpsOpenDataJson(url,env){const key=knmiEpsOpenDataKey(env);if(!key){const error=new Error('KNMI HARMONIE EPS: MID_KNMI_API_KEY nicht gesetzt');error.midStatus=503;error.midRequired=['MID_KNMI_API_KEY','MID_KNMI_HARMONIE_EPS_POINT_ENDPOINT'];throw error}const response=await fetchWithDeadline(url,{headers:{Accept:'application/json',Authorization:key,'User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`}},12000),text=await response.text();let payload;try{payload=JSON.parse(text)}catch{}if(!response.ok||!payload)throw new Error(`KNMI Open Data API HTTP ${response.status}`);return payload}
function knmiEpsListingEpoch(file){const raw=String(file?.created||file?.lastModified||file?.modified||''),stamp=Date.parse(raw);return Number.isFinite(stamp)?stamp:0}
async function knmiEpsLatestArchiveFiles(env){
 if(knmiEpsListingMemory&&Date.now()-knmiEpsListingMemory.at<KNMI_EPS_LISTING_MEMORY_TTL_MS)return knmiEpsListingMemory.files;
 const url=new URL(`datasets/${KNMI_EPS_DATASET}/versions/${KNMI_EPS_DATASET_VERSION}/files`,KNMI_OPEN_DATA_API);url.searchParams.set('maxKeys','18');url.searchParams.set('orderBy','created');url.searchParams.set('sorting','desc');const payload=await knmiEpsOpenDataJson(url.toString(),env),rows=(Array.isArray(payload?.files)?payload.files:[]).filter(file=>String(file?.filename||'').trim()).sort((a,b)=>knmiEpsListingEpoch(b)-knmiEpsListingEpoch(a));
 const tarRows=rows.filter(file=>/\.tar(?:$|[?#])/i.test(String(file.filename)));const files=(tarRows.length>=KNMI_EPS_ROLLING_BATCHES?tarRows:rows).slice(0,KNMI_EPS_ROLLING_BATCHES);if(files.length<KNMI_EPS_ROLLING_BATCHES)throw new Error(`KNMI HARMONIE EPS: nur ${files.length} statt ${KNMI_EPS_ROLLING_BATCHES} Stundenarchive gefunden`);knmiEpsListingMemory={at:Date.now(),files};return files;
}
async function knmiEpsTemporaryDownloadUrl(env,filename){const url=new URL(`datasets/${KNMI_EPS_DATASET}/versions/${KNMI_EPS_DATASET_VERSION}/files/${encodeURIComponent(filename)}/url`,KNMI_OPEN_DATA_API),payload=await knmiEpsOpenDataJson(url.toString(),env),temporary=String(payload?.temporaryDownloadUrl||'').trim();if(!/^https:\/\//i.test(temporary))throw new Error(`KNMI HARMONIE EPS: keine HTTPS-Download-URL für ${filename}`);return temporary}
async function knmiEpsStrictSingleRange(url,offset,length){const start=Math.max(0,Math.floor(Number(offset))),bytes=Math.max(1,Math.floor(Number(length))),end=start+bytes-1,response=await fetchWithDeadline(url,{headers:{Accept:'application/octet-stream',Range:`bytes=${start}-${end}`}},12000);if(response.status!==206){try{await response.body?.cancel()}catch{}throw new Error(`KNMI HARMONIE EPS: Range-Abruf muss HTTP 206 liefern (erhalten ${response.status})`)}const contentRange=String(response.headers.get('content-range')||'');if(contentRange&&!new RegExp(`^bytes\\s+${start}-${end}/`,'i').test(contentRange)){try{await response.body?.cancel()}catch{}throw new Error('KNMI HARMONIE EPS: unerwarteter Content-Range')}const buffer=new Uint8Array(await response.arrayBuffer());if(buffer.length!==bytes)throw new Error(`KNMI HARMONIE EPS: Range-Länge ${buffer.length} statt ${bytes}`);return buffer}
async function knmiEpsIndexedArchive(env,file){const filename=String(file?.filename||'').trim(),identity={dataset:KNMI_EPS_DATASET,version:KNMI_EPS_DATASET_VERSION,archive:filename},cached=await knmiReadTarIndexCache(env,identity);if(cached.record)return{filename,record:cached.record,cacheSource:cached.source,temporaryDownloadUrl:await knmiEpsTemporaryDownloadUrl(env,filename)};const temporaryDownloadUrl=await knmiEpsTemporaryDownloadUrl(env,filename),built=await knmiCachedTarIndex(env,identity,()=>knmiBuildTarIndex(identity,(offset,length)=>knmiEpsStrictSingleRange(temporaryDownloadUrl,offset,length)));return{filename,record:built.record,cacheSource:built.source,temporaryDownloadUrl}}
function knmiEpsRollingArchivePlan(indexedArchives,forecastHours=KNMI_EPS_MAX_VALID_LEAD_HOURS){
 const rows=(Array.isArray(indexedArchives)?indexedArchives:[]).map(row=>{const times=Array.isArray(row?.record?.initialTimes)?row.record.initialTimes:[],initializationTime=times.length?[...times].sort()[0]:undefined,epoch=Date.parse(String(initializationTime||''));return{...row,initializationTime,epoch}}).filter(row=>Number.isFinite(row.epoch)).sort((a,b)=>b.epoch-a.epoch),unique=[];for(const row of rows)if(!unique.some(item=>item.epoch===row.epoch))unique.push(row);const selected=unique.slice(0,KNMI_EPS_ROLLING_BATCHES);if(selected.length<KNMI_EPS_ROLLING_BATCHES)throw new Error(`KNMI HARMONIE EPS: ${selected.length}/6 unterschiedliche Initialisierungen verfügbar`);const latestEpoch=selected[0].epoch,horizon=Math.max(1,Math.min(KNMI_EPS_MAX_VALID_LEAD_HOURS,Math.floor(Number(forecastHours)||KNMI_EPS_MAX_VALID_LEAD_HOURS))),archives=selected.map((row,batchIndex)=>{const ageHours=Math.round((latestEpoch-row.epoch)/3600000);if(ageHours!==batchIndex)throw new Error(`KNMI HARMONIE EPS: Rolling-Serie ist nicht lückenlos (${row.initializationTime}, Abstand ${ageHours} h)`);const firstMember=batchIndex*KNMI_EPS_MEMBERS_PER_BATCH+1,members=Array.from({length:KNMI_EPS_MEMBERS_PER_BATCH},(_,index)=>firstMember+index),entries=(Array.isArray(row.record?.entries)?row.record.entries:[]).filter(entry=>Number.isFinite(entry?.leadHours)).map(entry=>{const validLeadHours=Number(entry.leadHours)-ageHours;return{name:String(entry.name),dataOffset:Number(entry.dataOffset),byteLength:Number(entry.byteLength),leadHours:Number(entry.leadHours),validLeadHours,validTime:new Date(latestEpoch+validLeadHours*3600000).toISOString()}}).filter(entry=>entry.validLeadHours>=0&&entry.validLeadHours<=horizon);if(!entries.length)throw new Error(`KNMI HARMONIE EPS: keine nutzbaren Leads in ${row.filename}`);const rangePacks=knmiPackSparseRanges(entries.map(entry=>({offset:entry.dataOffset,length:entry.byteLength,tag:entry.name}))).map(pack=>({rangeHeader:pack.rangeHeader,parts:pack.parts,requestedBytes:pack.requestedBytes,tags:pack.ranges.flatMap(range=>range.tags)}));return{filename:row.filename,initializationTime:row.initializationTime,ageHours,members,cacheSource:row.cacheSource||'unknown',temporaryDownloadUrl:row.temporaryDownloadUrl,entries,rangePacks}});return{schema:'mid.knmi.harmonie-eps.rolling-manifest.v1',dataset:KNMI_EPS_DATASET,datasetVersion:KNMI_EPS_DATASET_VERSION,latestInitialization:new Date(latestEpoch).toISOString(),forecastHours:horizon,memberCount:KNMI_EPS_ROLLING_BATCHES*KNMI_EPS_MEMBERS_PER_BATCH,archives};
}
async function knmiEpsProductionManifest(env,forecastHours=KNMI_EPS_MAX_VALID_LEAD_HOURS){const files=await knmiEpsLatestArchiveFiles(env),indexed=[];for(const file of files)indexed.push(await knmiEpsIndexedArchive(env,file));return knmiEpsRollingArchivePlan(indexed,forecastHours)}
async function knmiEpsProductionAdapterPayload(lat,lon,days,variables,env){
 const endpoint=knmiEpsDecoderEndpoint(env);if(!endpoint){const error=new Error('KNMI HARMONIE EPS: numerischer Decoder-Endpunkt nicht konfiguriert');error.midStatus=503;error.midRequired=['MID_KNMI_HARMONIE_EPS_POINT_ENDPOINT'];throw error}const forecastHours=Math.min(KNMI_EPS_MAX_VALID_LEAD_HOURS,Math.max(1,Math.floor(Number(days)||1)*24)),manifest=await knmiEpsProductionManifest(env,forecastHours),headers={Accept:'application/json','Content-Type':'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},token=String(env?.MID_KNMI_HARMONIE_EPS_POINT_TOKEN||'').trim();if(token)headers.Authorization=`Bearer ${token}`;const response=await fetchWithDeadline(endpoint.toString(),{method:'POST',headers,body:JSON.stringify({schema:'mid.knmi.harmonie-eps.point-decode-request.v1',model:'knmi_harmonie_arome_cy43_eps',latitude:lat,longitude:lon,forecastHours,variables,manifest})},30000),text=await response.text();let payload;try{payload=JSON.parse(text)}catch{}if(!response.ok||!payload)throw new Error(String(payload?.error||payload?.detail||`KNMI HARMONIE EPS Decoder HTTP ${response.status}`));if(!Array.isArray(payload?.hourly?.time)||payload.hourly.time.length<4)throw new Error('KNMI HARMONIE EPS Decoder: keine vollständige Punktzeitreihe');return{...payload,_mid_source:'KNMI HARMONIE-AROME Cy43 EPS',_mid_adapter:true,_mid_orchestration:'worker-rolling-manifest-v1',_mid_latest_initialization:manifest.latestInitialization,_mid_member_count:manifest.memberCount}}

function knmiEpsCacheBinding(env){
 const kv=env?.MID_PUSH_SUBSCRIPTIONS;
 return kv&&typeof kv.get==='function'&&typeof kv.put==='function'?{kv,binding:'MID_PUSH_SUBSCRIPTIONS'}:null;
}
function knmiTarText(bytes,start,length){return new TextDecoder().decode(bytes.slice(start,start+length)).replace(/\0.*$/s,'').trim()}
function knmiTarOctal(bytes,start,length){const raw=knmiTarText(bytes,start,length).replace(/^0+/,''),value=Number.parseInt(raw||'0',8);return Number.isFinite(value)&&value>=0?value:0}
function knmiTarZeroBlock(bytes){if(!(bytes instanceof Uint8Array)||bytes.length<512)return false;for(let i=0;i<512;i++)if(bytes[i]!==0)return false;return true}
function knmiTarHeader(bytes,headerOffset=0){
 if(!(bytes instanceof Uint8Array)||bytes.length<512||knmiTarZeroBlock(bytes))return null;
 const name=knmiTarText(bytes,0,100),prefix=knmiTarText(bytes,345,155),path=[prefix,name].filter(Boolean).join('/'),byteLength=knmiTarOctal(bytes,124,12),typeFlag=String.fromCharCode(bytes[156]||0),dataOffset=headerOffset+512,paddedLength=Math.ceil(byteLength/512)*512,nextHeaderOffset=dataOffset+paddedLength;
 if(!path)return null;return{name:path,headerOffset,dataOffset,byteLength,paddedLength,nextHeaderOffset,typeFlag:typeFlag==='\0'?'':typeFlag};
}
function knmiTarLeadHours(name){const match=String(name||'').match(/_(\d{5})_GB(?:$|[./])/i);return match?Number(match[1]):undefined}
function knmiTarInitialTime(name){const match=String(name||'').match(/_(\d{12})_\d{5}_GB(?:$|[./])/i);if(!match)return undefined;const stamp=match[1],year=Number(stamp.slice(0,4)),month=Number(stamp.slice(4,6))-1,day=Number(stamp.slice(6,8)),hour=Number(stamp.slice(8,10)),minute=Number(stamp.slice(10,12)),epoch=Date.UTC(year,month,day,hour,minute);return Number.isFinite(epoch)?new Date(epoch).toISOString():undefined}
function knmiNormaliseTarIdentity(identity={}){
 const dataset=String(identity.dataset||'harmonie_arome_cy43_p4a').trim(),version=String(identity.version||'1.0').trim(),archive=String(identity.archive||identity.filename||'').trim();if(!archive)throw new Error('KNMI-TAR-Identität benötigt archive/filename');
 return{dataset,version,archive};
}
async function knmiEpsTarCacheKey(identity){const normal=knmiNormaliseTarIdentity(identity),source=`${normal.dataset}\n${normal.version}\n${normal.archive}`,digest=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(source))),hex=[...digest].map(value=>value.toString(16).padStart(2,'0')).join('');return`${KNMI_EPS_TAR_CACHE_PREFIX}${hex}`}
function knmiEpsTarIndexValid(record,identity){
 if(!record||record.schema!==KNMI_EPS_TAR_INDEX_SCHEMA||!Array.isArray(record.entries))return false;let normal;try{normal=knmiNormaliseTarIdentity(identity)}catch{return false}return record.dataset===normal.dataset&&record.version===normal.version&&record.archive===normal.archive&&record.entries.every(entry=>Number.isFinite(entry?.dataOffset)&&Number.isFinite(entry?.byteLength)&&typeof entry?.name==='string');
}
function knmiEpsTarIndexRecord(identity,entries,extra={}){
 const normal=knmiNormaliseTarIdentity(identity),leads=[...new Set(entries.map(entry=>entry.leadHours).filter(Number.isFinite))].sort((a,b)=>a-b),initialTimes=[...new Set(entries.map(entry=>entry.initialTime).filter(Boolean))].sort();return{schema:KNMI_EPS_TAR_INDEX_SCHEMA,...normal,createdAt:new Date().toISOString(),entryCount:entries.length,leadHours:leads,initialTimes,entries,...extra};
}
async function knmiBuildTarIndex(identity,fetchRange,{maxEntries=2048,maxHeaderRequests=2200}={}){
 if(typeof fetchRange!=='function')throw new Error('KNMI-TAR-Index benötigt fetchRange(offset,length)');const entries=[];let headerOffset=0,zeroBlocks=0,requests=0;
 while(entries.length<maxEntries&&requests<maxHeaderRequests){const chunk=await fetchRange(headerOffset,512);requests++;const bytes=chunk instanceof Uint8Array?chunk:new Uint8Array(chunk||0);if(bytes.length<512)break;if(knmiTarZeroBlock(bytes)){zeroBlocks++;headerOffset+=512;if(zeroBlocks>=2)break;continue}zeroBlocks=0;const header=knmiTarHeader(bytes,headerOffset);if(!header)break;const regular=!header.typeFlag||header.typeFlag==='0';if(regular)entries.push({...header,leadHours:knmiTarLeadHours(header.name),initialTime:knmiTarInitialTime(header.name)});headerOffset=header.nextHeaderOffset;}
 if(!entries.length)throw new Error('KNMI-TAR enthält keinen verwertbaren regulären Dateieintrag');return knmiEpsTarIndexRecord(identity,entries,{headerRequests:requests,terminalOffset:headerOffset});
}
async function knmiReadTarIndexCache(env,identity){
 const key=await knmiEpsTarCacheKey(identity),memory=knmiEpsTarMemoryCache.get(key);if(memory&&Date.now()-memory.at<KNMI_EPS_TAR_MEMORY_TTL_MS&&knmiEpsTarIndexValid(memory.record,identity))return{record:memory.record,source:'memory',key};
 const binding=knmiEpsCacheBinding(env);if(!binding)return{record:null,source:'none',key};const record=await binding.kv.get(key,{type:'json'}).catch(()=>null);if(!knmiEpsTarIndexValid(record,identity))return{record:null,source:'miss',key,binding:binding.binding};knmiEpsTarMemoryCache.set(key,{at:Date.now(),record});return{record,source:'kv',key,binding:binding.binding};
}
async function knmiWriteTarIndexCache(env,identity,record){
 if(!knmiEpsTarIndexValid(record,identity))throw new Error('Ungültiger KNMI-TAR-Index');const key=await knmiEpsTarCacheKey(identity);knmiEpsTarMemoryCache.set(key,{at:Date.now(),record});const binding=knmiEpsCacheBinding(env);if(!binding)return{stored:false,key,binding:null};await binding.kv.put(key,JSON.stringify(record),{expirationTtl:KNMI_EPS_TAR_INDEX_TTL_SECONDS});return{stored:true,key,binding:binding.binding};
}
async function knmiCachedTarIndex(env,identity,builder){
 const cached=await knmiReadTarIndexCache(env,identity);if(cached.record)return{...cached,cacheHit:true};if(typeof builder!=='function')return{...cached,cacheHit:false};if(knmiEpsTarInflight.has(cached.key))return knmiEpsTarInflight.get(cached.key);
 const pending=(async()=>{const record=await builder();const stored=await knmiWriteTarIndexCache(env,identity,record);return{record,source:stored.stored?'built-kv':'built-memory',key:stored.key,binding:stored.binding,cacheHit:false}})();knmiEpsTarInflight.set(cached.key,pending);try{return await pending}finally{knmiEpsTarInflight.delete(cached.key)}}
function knmiNormaliseSparseRanges(ranges){
 const rows=(Array.isArray(ranges)?ranges:[]).map((row,index)=>({offset:Math.max(0,Math.floor(Number(row?.offset))),length:Math.max(0,Math.floor(Number(row?.length))),tag:row?.tag??index})).filter(row=>Number.isFinite(row.offset)&&Number.isFinite(row.length)&&row.length>0).sort((a,b)=>a.offset-b.offset||a.length-b.length),merged=[];
 for(const row of rows){const previous=merged.at(-1);if(previous&&row.offset<=previous.offset+previous.length){const end=Math.max(previous.offset+previous.length,row.offset+row.length);previous.length=end-previous.offset;previous.tags.push(row.tag)}else merged.push({offset:row.offset,length:row.length,tags:[row.tag]})}return merged;
}
function knmiPackSparseRanges(ranges,{maxParts=KNMI_EPS_RANGE_PARTS_PER_REQUEST,maxHeaderBytes=1800}={}){
 const normalized=knmiNormaliseSparseRanges(ranges),packs=[];let current=[];const flush=()=>{if(!current.length)return;const rangeHeader=`bytes=${current.map(row=>`${row.offset}-${row.offset+row.length-1}`).join(',')}`;packs.push({rangeHeader,ranges:current,requestedBytes:current.reduce((sum,row)=>sum+row.length,0),parts:current.length});current=[]};
 for(const row of normalized){const candidate=[...current,row],header=`bytes=${candidate.map(item=>`${item.offset}-${item.offset+item.length-1}`).join(',')}`;if(current.length&&(candidate.length>Math.max(1,maxParts)||header.length>Math.max(128,maxHeaderBytes)))flush();current.push(row)}flush();return packs;
}
function knmiEpsTarCacheHealth(env){const binding=knmiEpsCacheBinding(env),openDataConfigured=Boolean(knmiEpsOpenDataKey(env)),decoderConfigured=Boolean(knmiEpsDecoderEndpoint(env));return{schema:KNMI_EPS_TAR_INDEX_SCHEMA,configured:Boolean(binding),persistent:Boolean(binding),binding:binding?.binding||null,keyPrefix:KNMI_EPS_TAR_CACHE_PREFIX,ttlHours:KNMI_EPS_TAR_INDEX_TTL_SECONDS/3600,memoryTtlMinutes:KNMI_EPS_TAR_MEMORY_TTL_MS/60000,openDataConfigured,decoderConfigured,productionReady:openDataConfigured&&decoderConfigured,pushNamespaceIsolation:'Push-Scheduler listet ausschließlich sub:-Keys; KNMI-Index liegt unter cache:knmi-eps:.',rangePacking:{maxPartsPerRequest:KNMI_EPS_RANGE_PARTS_PER_REQUEST,mode:'HTTP multi-range; keine vollständigen TAR-/GRIB-Downloads'},archivePolicy:'Ein persistenter kompakter TAR-Index je KNMI-Stundenarchiv; Neuaufbau nur bei Cache-Miss.',rollingPolicy:'Sechs lückenlose Stundenarchive × fünf zeitabhängig zugeordnete Member; gemeinsamer gültiger Horizont maximal 54 h.',decoderPolicy:'Cloudflare Worker dekodiert kein GRIB. Er liefert dem konfigurierten HTTPS-Punktdecoder ausschließlich einen kurzlebigen Rolling-/Range-Manifestvertrag.'}}
export {knmiBuildTarIndex,knmiCachedTarIndex,knmiEpsProductionAdapterPayload,knmiEpsProductionConfigured,knmiEpsRollingArchivePlan,knmiEpsTarCacheHealth,knmiPackSparseRanges,knmiTarHeader};
/* Generated RUC codec sources: isolated canary and bounded dual-read. */
/**
 * MID RUC lossless transport CANDIDATE decoder. Not wired into production.
 * Matches tools/ruc/lossless_codec_pilot.py (v1). Runs in browser,
 * WKWebView, Cloudflare Worker and Node without an npm dependency.
 * Unknown wire always rejects; never reinterpret as v2 raw records.
 */
const RUC_CANDIDATE_SCHEMA = 'mid.ruc.lossless-candidate.v1';
const RUC_MAX_DECODED_BYTES = 2_000_000;
const RUC_MAX_WIRE_BYTES = 2_100_000;
const CODECS = new Set(['gzip', 'byteplanes-gzip', 'delta-byteplanes-gzip']);
const FIELDS = ['schema', 'codec', 'decodedBytes', 'encodedBytes', 'decodedSha256', 'encodedSha256'];
const HASH = /^[0-9a-f]{64}$/;

function requireManifest(manifest, wire) {
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest) ||
      Object.keys(manifest).sort().join(',') !== [...FIELDS].sort().join(',')) {
    throw new Error('RUC codec: invalid manifest fields');
  }
  const {schema, codec, decodedBytes, encodedBytes, decodedSha256, encodedSha256} = manifest;
  if (schema !== RUC_CANDIDATE_SCHEMA || !CODECS.has(codec)) throw new Error('RUC codec: unknown schema or codec');
  if (!Number.isSafeInteger(decodedBytes) || decodedBytes < 1 || decodedBytes > RUC_MAX_DECODED_BYTES ||
      (codec !== 'gzip' && decodedBytes % 2)) throw new Error('RUC codec: invalid decoded length/alignment');
  if (!Number.isSafeInteger(encodedBytes) || encodedBytes < 1 || encodedBytes > RUC_MAX_WIRE_BYTES ||
      !(wire instanceof Uint8Array) || wire.byteLength !== encodedBytes) throw new Error('RUC codec: invalid wire length');
  if (!HASH.test(decodedSha256) || !HASH.test(encodedSha256)) throw new Error('RUC codec: invalid SHA-256');
}

async function sha256Hex(bytes) {
  if (!globalThis.crypto?.subtle?.digest) throw new Error('RUC codec: SHA-256 unavailable');
  const hash = new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', bytes));
  return Array.from(hash, value => value.toString(16).padStart(2, '0')).join('');
}

function restoreByteplanes(shaped) {
  const half = shaped.length / 2;
  const original = new Uint8Array(shaped.length);
  for (let i = 0; i < half; i++) {
    original[i * 2] = shaped[i];
    original[i * 2 + 1] = shaped[half + i];
  }
  return original;
}

function restoreDeltaByteplanes(shaped) {
  const half = shaped.length / 2;
  const original = new Uint8Array(shaped.length);
  let word = 0;
  for (let i = 0; i < half; i++) {
    const delta = shaped[i] | (shaped[half + i] << 8);
    word = (word + delta) & 0xffff;
    original[2 * i] = word & 0xff;
    original[2 * i + 1] = word >>> 8;
  }
  return original;
}

/** Decode verified bytes with an explicit bound BEFORE weather data parsing. */
async function decodeRucLosslessCandidate(manifest, wire) {
  requireManifest(manifest, wire);
  if (await sha256Hex(wire) !== manifest.encodedSha256) throw new Error('RUC codec: wire SHA-256 mismatch');
  if (typeof globalThis.DecompressionStream !== 'function' || typeof globalThis.ReadableStream !== 'function') {
    throw new Error('RUC codec: gzip streaming unavailable');
  }
  const source = new ReadableStream({start(controller) {controller.enqueue(wire); controller.close();}});
  const reader = source.pipeThrough(new DecompressionStream('gzip')).getReader();
  const shaped = new Uint8Array(manifest.decodedBytes);
  let consumed = 0;
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      if (!(value instanceof Uint8Array) || consumed + value.length > shaped.length) {
        throw new Error('RUC codec: decompression exceeds declared length');
      }
      shaped.set(value, consumed);
      consumed += value.length;
    }
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw new Error('RUC codec: invalid or oversized gzip (' + String(error?.message || error) + ')');
  } finally {
    reader.releaseLock();
  }
  if (consumed !== shaped.length) throw new Error('RUC codec: truncated decoded payload');
  const decoded = manifest.codec === 'gzip' ? shaped :
    manifest.codec === 'byteplanes-gzip' ? restoreByteplanes(shaped) : restoreDeltaByteplanes(shaped);
  if (await sha256Hex(decoded) !== manifest.decodedSha256) throw new Error('RUC codec: decoded SHA-256 mismatch');
  return decoded;
}
// Generated by tools/ruc/build_lossless_transport_canary.py.
const CANARY_MANIFEST={"candidates":[{"key":"1db4efe1f24d27f9e3733293b29e43fc730bb02ab9c15a9a7bd1ea51052c0830.gzip.bin","manifest":{"codec":"gzip","decodedBytes":131072,"decodedSha256":"68e419472d25e0b85e9917ccf692fd58245c5e95e9a46f07d1df81d2e9da246b","encodedBytes":118987,"encodedSha256":"1db4efe1f24d27f9e3733293b29e43fc730bb02ab9c15a9a7bd1ea51052c0830","schema":"mid.ruc.lossless-candidate.v1"}},{"key":"be4022a9f8950fba70e7f77f4086f557ebe7cb902cfbd3ac5eb79ef2923fa7fa.byteplanes-gzip.bin","manifest":{"codec":"byteplanes-gzip","decodedBytes":131072,"decodedSha256":"68e419472d25e0b85e9917ccf692fd58245c5e95e9a46f07d1df81d2e9da246b","encodedBytes":1172,"encodedSha256":"be4022a9f8950fba70e7f77f4086f557ebe7cb902cfbd3ac5eb79ef2923fa7fa","schema":"mid.ruc.lossless-candidate.v1"}},{"key":"260a5d0f5c7ee14f24d25b5c4c0f1091e520fbfead1897caefc7e932a4542cdb.delta-byteplanes-gzip.bin","manifest":{"codec":"delta-byteplanes-gzip","decodedBytes":131072,"decodedSha256":"68e419472d25e0b85e9917ccf692fd58245c5e95e9a46f07d1df81d2e9da246b","encodedBytes":162,"encodedSha256":"260a5d0f5c7ee14f24d25b5c4c0f1091e520fbfead1897caefc7e932a4542cdb","schema":"mid.ruc.lossless-candidate.v1"}}],"pattern":"all-int16-little-endian","productionEnabled":false,"raw":{"bytes":14,"key":"3fdd93862442149f46c9eb1d2213031aa242b70732d1fcc67f48679d54469a41.raw.bin","sha256":"3fdd93862442149f46c9eb1d2213031aa242b70732d1fcc67f48679d54469a41"},"schema":"mid.ruc.transport-canary.v1","synthetic":true};
const CANARY_MANIFEST_SHA="d80163e0274ed5c82163773838443e832f9b7d27701e0791b70ebe874c38b650";
/** Isolated read-only probe. Never consumes or changes production RUC metadata. */
const RUC_CANARY_BASE='https://midwx.app/diagnostics/ruc-codec-v1/';
async function readRucCanaryResponse(response,limit){
 if(!response.ok||!response.body)throw Error('RUC canary: HTTP '+response.status);
 const reader=response.body.getReader(),parts=[];let count=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;count+=value.byteLength;if(count>limit)throw Error('RUC canary: response exceeds bound');parts.push(value)}}catch(error){await reader.cancel().catch(()=>{});throw error}finally{reader.releaseLock()}
 const bytes=new Uint8Array(count);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.byteLength}return bytes;
}
async function rucCanarySha(bytes){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')}
/** base is supplied only by the diagnostic harness; Worker route always uses fixed origin. */
async function runRucTransportCanary(base=RUC_CANARY_BASE){
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(new DOMException('RUC canary deadline','TimeoutError')),20000);
 const fetchCanary=async(key,limit)=>{const response=await fetch(new URL(key,base),{signal:abort.signal,cache:'no-store'});return {bytes:await readRucCanaryResponse(response,limit),headers:response.headers}};
 try{
  const index=await fetchCanary('index.json',8192);if(await rucCanarySha(index.bytes)!==CANARY_MANIFEST_SHA)throw Error('RUC canary: manifest SHA mismatch');
  const original=await fetchCanary(CANARY_MANIFEST.raw.key,CANARY_MANIFEST.raw.bytes);
  if(original.bytes.length!==CANARY_MANIFEST.raw.bytes||await rucCanarySha(original.bytes)!==CANARY_MANIFEST.raw.sha256)throw Error('RUC canary: original SHA/length mismatch');
  const expected=new Uint8Array(65536*2),words=new DataView(expected.buffer);for(let i=0;i<65536;i++)words.setUint16(i*2,i,true);
  const rows=[];
  for(const {key,manifest} of CANARY_MANIFEST.candidates){
   const start=performance.now(),fetched=await fetchCanary(key,manifest.encodedBytes),decoded=await decodeRucLosslessCandidate(manifest,fetched.bytes);
   if(decoded.length!==expected.length||decoded.some((value,i)=>value!==expected[i]))throw Error('RUC canary: byte equality mismatch');
   rows.push({codec:manifest.codec,receivedBytes:fetched.bytes.length,decodedBytes:decoded.length,contentEncoding:fetched.headers.get('content-encoding')||'identity',etag:fetched.headers.get('etag'),cacheControl:fetched.headers.get('cache-control'),verified:true,fetchAndDecodeMs:Math.round((performance.now()-start)*100)/100});
  }
  return {schema:CANARY_MANIFEST.schema,synthetic:true,productionEnabled:false,legacyRawSha256:CANARY_MANIFEST.raw.sha256,originalSha256:CANARY_MANIFEST.candidates[0].manifest.decodedSha256,int16Patterns:65536,missingSentinelPreserved:true,rawContentEncoding:original.headers.get('content-encoding')||'identity',candidates:rows};
 }finally{clearTimeout(timer)}
}
const rucDualVerified = new Map(), rucDualRejected = new Map(), rucDualInFlight = new Map();
const RUC_DUAL_SCHEMA = 'mid.ruc.dual-read.v1';
async function rucDualSha(bytes){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')}
function rucDualEntry(page,index,rawKey){
 const envelope=page.losslessV1;
 if(envelope?.schema!==RUC_DUAL_SCHEMA||envelope.active!==true||!envelope.chunks||Array.isArray(envelope.chunks)||Object.keys(envelope.chunks).length!==1||!Object.hasOwn(envelope.chunks,String(index)))throw Error('descriptor-invalid');
 const entry=envelope.chunks[String(index)],m=entry?.manifest,root=page.prefix.split('/').slice(0,2).join('/');
 const records=page.records,remaining=records-index*page.chunkRecords;
 if(!entry||Object.keys(entry).sort().join(',')!=='key,manifest,rawKey'||!m||Object.keys(m).sort().join(',')!=='codec,decodedBytes,decodedSha256,encodedBytes,encodedSha256,schema'||m.schema!=='mid.ruc.lossless-candidate.v1'||!Number.isSafeInteger(m.encodedBytes)||m.encodedBytes<1||m.encodedBytes>2100000||!Number.isSafeInteger(m.decodedBytes)||m.decodedBytes<1||m.decodedBytes%2||![records,page.chunkRecords,page.recordBytes].every(x=>Number.isSafeInteger(x)&&x>0)||remaining<=0||entry.rawKey!==rawKey||m.codec!=='byteplanes-gzip'||m.decodedBytes!==Math.min(page.chunkRecords,remaining)*page.recordBytes||m.decodedBytes>524288||typeof m.encodedSha256!=='string'||typeof m.decodedSha256!=='string'||entry.key!==root+'/lossless-v1/'+m.encodedSha256+'.bin'||!/^[a-f0-9]{64}$/.test(m.encodedSha256)||!/^[a-f0-9]{64}$/.test(m.decodedSha256))throw Error('descriptor-invalid');
 return entry;
}
async function rucDualRaw(readRaw,entry){
 const bytes=await readRaw();
 if(entry&&bytes&&(bytes.length!==entry.manifest.decodedBytes||await rucDualSha(bytes)!==entry.manifest.decodedSha256))return null;
 return bytes;
}
/** Only explicit, same-run, SHA-bound pilot descriptors may select compressed data. */
async function loadRucDualReadChunk(base,page,index,rawKey,readRaw,readWire,allowCodec=true){
 if(!allowCodec||!page.losslessV1||page.losslessV1.active===false||!Object.hasOwn(page.losslessV1.chunks||{},String(index)))return {bytes:await readRaw(),transport:'raw'};
 let entry;
 try{entry=rucDualEntry(page,index,rawKey)}catch{return {bytes:await readRaw(),transport:'raw-fallback',reason:'descriptor-invalid'}}
 const key=base.toString()+'|'+rawKey+'|'+JSON.stringify(entry.manifest);
 const cached=rucDualVerified.get(key);if(cached)return {bytes:cached,transport:'byteplanes-gzip'};
 let reason='codec-rejected';
 if(!rucDualRejected.has(key)||Date.now()-rucDualRejected.get(key)>30000){
  let pending=rucDualInFlight.get(key);
  if(!pending){
   if(rucDualInFlight.size>=2)return {bytes:await rucDualRaw(readRaw,entry),transport:'raw-fallback',reason:'codec-busy'};
   pending=(async()=>{const wire=await readWire(entry.key,entry.manifest.encodedBytes),bytes=await decodeRucLosslessCandidate(entry.manifest,wire);rucDualVerified.set(key,bytes);if(rucDualVerified.size>2)rucDualVerified.delete(rucDualVerified.keys().next().value);rucDualRejected.delete(key);return bytes})();
   rucDualInFlight.set(key,pending);
  }
  try{return {bytes:await pending,transport:'byteplanes-gzip'}}
  catch{rucDualRejected.set(key,Date.now());if(rucDualRejected.size>4)rucDualRejected.delete(rucDualRejected.keys().next().value)}
  finally{if(rucDualInFlight.get(key)===pending)rucDualInFlight.delete(key)}
 }else reason='codec-retry-backoff';
 return {bytes:await rucDualRaw(readRaw,entry),transport:'raw-fallback',reason};
}
/** Prepared record reader. Not imported by the production Worker/publisher.
 * Explicit opt-in per call; no raw fallback exists in a replacement profile.
 * Transport must obey the supplied size limit and AbortSignal.
 */
const RUC_FULL_PAGE_SCHEMA='mid.ruc.compressed-pages.v1';
const RUC_FULL_HASH=/^[a-f0-9]{64}$/;
const RUC_FULL_MAX=524288,RUC_FULL_MAX_WIRE=524800;
function rucFullPositive(n){return Number.isSafeInteger(n)&&n>0;}
function rucFullSelectedPart(spec,index){
 const page=spec?.compressedPages;
 if(spec?.dtype!=='int16-le'||page?.schema!==RUC_FULL_PAGE_SCHEMA||Object.keys(page).sort().join(',')!=='parts,prefix,recordBytes,records,schema'||typeof page.prefix!=='string'||!rucFullPositive(page.records)||page.records>10000000||!rucFullPositive(page.recordBytes)||page.recordBytes>RUC_FULL_MAX||page.recordBytes%2||page.recordBytes!==spec.recordBytes||!/^runs\/[A-Za-z0-9_-]+$/.test(page.prefix)||!Array.isArray(page.parts)||!page.parts.length||page.parts.length>8192||!Number.isSafeInteger(index)||index<0||index>=page.records)throw Error('descriptor-invalid');
 let next=0,found;
 for(const part of page.parts){
  const m=part?.manifest;
  if(!part||Object.keys(part).sort().join(',')!=='firstRecord,key,manifest,recordCount'||part.firstRecord!==next||!rucFullPositive(part.recordCount)||part.recordCount>Math.floor(RUC_FULL_MAX/page.recordBytes)||!m||Object.keys(m).sort().join(',')!=='codec,decodedBytes,decodedSha256,encodedBytes,encodedSha256,schema'||m.schema!=='mid.ruc.lossless-candidate.v1'||m.codec!=='byteplanes-gzip'||m.decodedBytes!==part.recordCount*page.recordBytes||!rucFullPositive(m.encodedBytes)||m.encodedBytes>RUC_FULL_MAX_WIRE||!RUC_FULL_HASH.test(m.encodedSha256)||!RUC_FULL_HASH.test(m.decodedSha256)||part.key!==page.prefix+'/lossless-v2/'+m.encodedSha256+'.bin')throw Error('descriptor-invalid');
  next+=part.recordCount;if(next>page.records)throw Error('descriptor-invalid');
  if(index>=part.firstRecord&&index<next)found=part;
 }
 if(next!==page.records||!found)throw Error('descriptor-invalid');
 return {page,part:found};
}

function createRucCompressedRecordReader({deadlineMs=3000}={}){
 if(!rucFullPositive(deadlineMs)||deadlineMs>3000)throw Error('deadline must be 1..3000 ms');
 const verified=new Map(),rejected=new Map(),pending=new Map(),queue=[];
 let active=0;
 function rememberFailure(key){rejected.set(key,Date.now());if(rejected.size>4)rejected.delete(rejected.keys().next().value);}
 function settle(item,result){if(!item.settled){item.settled=true;clearTimeout(item.timer);item.resolve(result);}}
 async function run(item){
  active++;item.started=true;
  try{
   const wire=await item.readWire(item.part.key,item.part.manifest.encodedBytes,item.controller.signal);
   if(item.expired)return;
   const bytes=await decodeRucLosslessCandidate(item.part.manifest,wire);
   if(item.expired)return;
   verified.delete(item.key);verified.set(item.key,bytes);if(verified.size>2)verified.delete(verified.keys().next().value);
   rejected.delete(item.key);settle(item,{bytes,transport:'byteplanes-gzip'});
  }catch{
   rememberFailure(item.key);settle(item,{bytes:null,reason:item.expired?'deadline':'codec-rejected'});
  }finally{
   active--;clearTimeout(item.timer);if(pending.get(item.key)===item)pending.delete(item.key);drain();
  }
 }
 function drain(){while(active<2&&queue.length){const item=queue.shift();if(!item.expired)void run(item);}}
 function load(base,part,readWire){
  const m=part.manifest;
  const key=[base,part.key,m.schema,m.codec,m.decodedBytes,m.encodedBytes,m.decodedSha256,m.encodedSha256].join('|');
  if(verified.has(key)){const bytes=verified.get(key);verified.delete(key);verified.set(key,bytes);return Promise.resolve({bytes,transport:'byteplanes-gzip'});}
  const old=pending.get(key);if(old)return old.promise;
  if(rejected.has(key)&&Date.now()-rejected.get(key)<30000)return Promise.resolve({bytes:null,reason:'codec-retry-backoff'});
  if(active>=2&&queue.length>=32)return Promise.resolve({bytes:null,reason:'queue-full'});
  const item={key,part,readWire,controller:new AbortController(),started:false,expired:false,settled:false};
  item.promise=new Promise(resolve=>item.resolve=resolve);
  item.timer=setTimeout(()=>{
   item.expired=true;item.controller.abort();
   if(!item.started){const i=queue.indexOf(item);if(i>=0)queue.splice(i,1);if(pending.get(key)===item)pending.delete(key);}
   else rememberFailure(key);
   settle(item,{bytes:null,reason:item.started?'deadline':'queue-deadline'});
   // An uncooperative transport keeps its active slot until it finishes: do
   // not start unlimited background I/O after caller timeouts.
  },deadlineMs);
  pending.set(key,item);queue.push(item);drain();return item.promise;
 }
 return {
  async readRecord(base,spec,index,readWire,{enabled=false}={}){
   if(!enabled)return {bytes:null,reason:'profile-disabled'};
   let page,part,url;
   try{({page,part}=rucFullSelectedPart(spec,index));url=new URL(base);if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.search||url.hash||typeof readWire!=='function')throw Error();}
   catch{return {bytes:null,reason:'descriptor-invalid'};}
   const loaded=await load(url.toString(),part,readWire);
   if(!loaded.bytes)return loaded;
   const offset=(index-part.firstRecord)*page.recordBytes;
   return {bytes:loaded.bytes.slice(offset,offset+page.recordBytes),transport:loaded.transport};
  },
 };
}

// Future runtime integration must reuse this singleton per isolate.
const preparedRucCompressedRecordReader=createRucCompressedRecordReader();
async function dwdRucDualReadHealth(base,meta,env){
 const spec=meta.deterministic,page=spec?.pages,descriptor=page?.losslessV1;
 if(!descriptor)return {advertised:false};
 const keys=Object.keys(descriptor.chunks||{}),enabled=env?.MID_DWD_RUC_LOSSLESS_READ!=='disabled'&&descriptor.active===true;
 if(keys.length!==1||!/^\d+$/.test(keys[0])||Number(keys[0])>=page.chunkCount)return {advertised:true,verified:false,reason:'descriptor-invalid'};
 const index=Number(keys[0]),record=await dwdRucStaticRecord(base,spec,index*page.chunkRecords,enabled);
 return {advertised:true,readEnabled:enabled,verified:record?.midRucTransport==='byteplanes-gzip',transport:record?.midRucTransport||'unavailable',reason:record?.midRucCodecReason,chunkIndex:index,rawRetained:meta.pages?.losslessTransport?.rawRetained===true};
}
// --- Radar-Nowcast v0.7.13 --------------------------------------------------
const DWD_RADAR_WMS_PRIMARY='https://maps.dwd.de/geoserver/wms';
const DWD_RADAR_WMS_WORKSPACE='https://maps.dwd.de/geoserver/dwd/wms';
const DWD_RADAR_WMS_BACKUP='https://brz-maps.dwd.de/geoserver/wms';
const DWD_RADAR_WMS_BACKUP_WORKSPACE='https://brz-maps.dwd.de/geoserver/dwd/wms';
const DWD_RADAR_WMS_BASES=[DWD_RADAR_WMS_PRIMARY,DWD_RADAR_WMS_BACKUP,DWD_RADAR_WMS_WORKSPACE,DWD_RADAR_WMS_BACKUP_WORKSPACE];
// Das explizite RV-Produkt steht zuerst, weil nur seine eigene Zeitdimension
// zuverlässig Beobachtungen und den Nowcast bis +2 Stunden beschreibt.
const DWD_RADAR_LAYERS=['dwd:Radar_rv_product_1x1km_ger','dwd:Niederschlagsradar'];
const RAINVIEWER_META='https://api.rainviewer.com/public/weather-maps.json';
// Enable only when RainViewer has approved MID's actual server-side use.
function rainViewerUseApproved(env){return env?.MID_RAINVIEWER_USE_APPROVED==='true'}
const RADAR_RATE_LIMIT=400;
function clamp(v,min,max){return Math.max(min,Math.min(max,v))}
function dwdWorkspaceEndpoint(base){return /\/geoserver\/dwd\/wms(?:$|\?)/i.test(String(base||''))}
function dwdLayerForEndpoint(layer,base){return dwdWorkspaceEndpoint(base)?String(layer||'').replace(/^dwd:/i,''):String(layer||'')}
// DWD weather radars. Within 130 km the RV analysis has no gaps; forecasts lose coverage at the edge first.
const DWD_RADAR_SITES=[[54.0043,10.0468],[51.1246,13.7686],[49.5407,12.4028],[53.3387,7.0237],[51.4056,6.9671],[47.8736,8.0036],[51.3112,8.802],[52.4601,9.6945],[48.1747,12.1018],[48.0421,10.2192],[50.5001,11.135],[50.1097,6.5485],[49.9847,8.7129],[52.6487,13.8582],[54.1757,12.0581],[48.5853,9.7827],[52.1601,11.1761],[47.8015,11.0092]];
// [distance km, minutes]: longest lead with at most about 2 % of the cells without data (96 runs, 22.–24.12.2026).
const DWD_DRY_LEADS=[[60,115],[70,110],[80,100],[90,90],[100,80],[110,70],[120,55],[130,45]];
function dwdRadarDryLeadMinutes(lat,lon){const km=Math.min(...DWD_RADAR_SITES.map(site=>distance(lat,lon,site[0],site[1])))/1000;return DWD_DRY_LEADS.find(row=>km<=row[0])?.[1]??0}
function dwdRadarApplies(lat,lon,country=''){return directCountryCode(country)==='DE'||dwdRadarDryLeadMinutes(lat,lon)>0}
function operaRadarApplies(lat,lon){return lat>=31.5&&lat<=72.5&&lon>=-30.5&&lon<=50.5}
function isoFloor5(epochMs=Date.now()){return new Date(Math.floor(epochMs/300000)*300000).toISOString().replace('.000Z','Z')}
function mmhFromDbz(dbz){const z=10**(dbz/10);return Math.max(0,(z/200)**(1/1.6))}
function validRadarRate(value){const v=number(value);return v===undefined||v<0||v>RADAR_RATE_LIMIT?undefined:v}
function radarRateLabel(rate){if(rate>=50)return'extremes Radarecho';if(rate>=20)return'sehr stark';if(rate>=8)return'stark';if(rate>=2.5)return'mäßig';if(rate>=.5)return'leicht';if(rate>=.1)return'sehr leicht';return'kein messbarer Niederschlag'}
function normaliseDwdRate(value,key='',mapRate){
 const v=number(value);if(v===undefined||v<0)return undefined;const k=String(key).toLowerCase();
  // Modern RV bands contain native millimetres per 5-minute interval,
 // unlike generic legacy rate bands (mm/h). RV_ANALYSIS is the actual
 // current GeoServer band name, including forecast slices.
 if(/^(?:<(?:[^:>]+:)?)?rv_(analysis|forecast|prediction)\b/i.test(k))return validRadarRate(v*12);
 if(k.includes('dbz'))return validRadarRate(mmhFromDbz(v));
 // GeoServer bezeichnet ein einzelnes Rasterband generisch als GRAY_INDEX.
 // Für RV sind die Nutzwerte mm/h; reservierte/auffällige Bandwerte werden
 // nur akzeptiert, wenn sie zur sichtbaren Kartenfarbe plausibel sind.
 if(/gray_index|grayindex|rain.?rate|precip|rate|^rv$/i.test(k)){
  if(v<=120)return validRadarRate(v);
  if(Number.isFinite(mapRate)&&Number(mapRate)>=20&&v<=RADAR_RATE_LIMIT)return Math.min(80,Number(mapRate));
 }
 return undefined;
}
function dwdRateFromFeatureInfo(data,text='',mapRate){
 const propertySets=[];
 if(Array.isArray(data?.features))for(const feature of data.features)if(feature?.properties&&typeof feature.properties==='object')propertySets.push(feature.properties);
 if(data?.properties&&typeof data.properties==='object')propertySets.push(data.properties);
 if(data&&typeof data==='object'&&!Array.isArray(data))propertySets.push(data);
 for(const properties of propertySets){
  const entries=Object.entries(properties);
  const preferred=entries.find(([key,value])=>/^(RV_ANALYSIS|RV_FORECAST|RV_PREDICTION|GRAY_INDEX|GRAYINDEX|RAIN_RATE|RAINRATE|RATE|PRECIPITATION|RV)$/i.test(key)&&number(value)!==undefined)
   ||entries.find(([key,value])=>/(gray.?index|rain.?rate|precip|(?:^|_)rate(?:$|_)|^rv$)/i.test(key)&&number(value)!==undefined);
  if(preferred){const rate=normaliseDwdRate(preferred[1],preferred[0],mapRate);if(rate!==undefined)return rate}
 }
 const raw=String(text);
 const match=raw.match(/(?:RV_ANALYSIS|RV_FORECAST|RV_PREDICTION|GRAY_INDEX|GRAYINDEX|RAIN_RATE|RAINRATE|PRECIPITATION|RATE|RV)\s*(?:<\/[^>]+>\s*<[^>]+>|["':= ]+)\s*(-?\d+(?:\.\d+)?)/i)
  ||raw.match(/<(?:[^:>]+:)?(?:RV_ANALYSIS|RV_FORECAST|RV_PREDICTION|GRAY_INDEX|GRAYINDEX|RAIN_RATE|RAINRATE|PRECIPITATION|RATE|RV)[^>]*>\s*(-?\d+(?:\.\d+)?)\s*</i);
 return match?normaliseDwdRate(Number(match[1]),match[0],mapRate):undefined;
}
function parseIsoDurationMs(value){const m=String(value||'').match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/i);if(!m)return 0;return((Number(m[1]||0)*24+Number(m[2]||0))*60+Number(m[3]||0))*60000+Number(m[4]||0)*1000}
function xmlLayerBlock(xml,layer){
 const source=String(xml||''),tokens=/<\/?Layer\b[^>]*>|<Name>\s*([^<]+?)\s*<\/Name>/gi,stack=[];let match;
 while((match=tokens.exec(source))){const token=match[0];if(/^<Layer\b/i.test(token)){stack.push({start:match.index,names:[]})}else if(/^<\/Layer/i.test(token)){const item=stack.pop();if(item&&item.names.includes(layer))return source.slice(item.start,tokens.lastIndex)}else if(match[1]&&stack.length){stack.at(-1).names.push(match[1].trim())}}
 return'';
}
function wmsLayerNameMatches(value,target){const a=String(value||'').trim().toLowerCase(),b=String(target||'').trim().toLowerCase();return a===b||a.replace(/^dwd:/,'')===b.replace(/^dwd:/,'')}
function parseWmsTimeContent(block){const times=[];for(const match of String(block||'').matchAll(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?Z/gi)){const t=Date.parse(match[0]);if(Number.isFinite(t))times.push(t)}for(const part of String(block||'').split(',')){const fields=part.trim().split('/');if(fields.length!==3)continue;const start=Date.parse(fields[0]),end=Date.parse(fields[1]),step=parseIsoDurationMs(fields[2]);if(!Number.isFinite(start)||!Number.isFinite(end)||step<60000||step>6*3600000)continue;const steps=Math.floor((end-start)/step),first=Math.max(0,steps-2497);for(let index=first;index<=steps;index++)times.push(start+index*step)}return[...new Set(times)].sort((a,b)=>a-b)}
function dwdTimesFromCapabilities(xml,layer=''){
 const source=String(xml||'').replace(/<(?:\w+:)?(?:Dimension|Extent)\b[^>]*\/\s*>/gi,'');if(!layer){const blocks=[...source.matchAll(/<(?:\w+:)?(?:Dimension|Extent)\b([^>]*)>([\s\S]*?)<\/(?:\w+:)?(?:Dimension|Extent)>/gi)].filter(match=>/\bname\s*=\s*["']time["']/i.test(match[1]||''));return[...new Set(blocks.flatMap(match=>parseWmsTimeContent(match[2])))].sort((a,b)=>a-b)}
 // WMS-Zeitdimensionen dürfen vererbt werden. Der Parser sammelt deshalb nur
 // die Dimensionen des Ziel-Layers und seiner tatsächlichen Eltern. Ein
 // früherer Rückfall auf die gesamte Capabilities-Datei vermischte Zeitachsen
 // verschiedener Produkte und erzeugte dadurch leere Karten mit falscher Zeit.
 const token=/<(?:\w+:)?Layer\b[^>]*>|<\/(?:\w+:)?Layer>|<(?:\w+:)?Name>\s*([^<]+?)\s*<\/(?:\w+:)?Name>|<(?:\w+:)?(?:Dimension|Extent)\b([^>]*)>([\s\S]*?)<\/(?:\w+:)?(?:Dimension|Extent)>/gi,stack=[];let match;
 while((match=token.exec(source))){const raw=match[0];if(/^<(?:\w+:)?Layer\b/i.test(raw)){stack.push({name:'',times:[]});continue}if(/^<\/(?:\w+:)?Layer/i.test(raw)){const current=stack.at(-1);if(wmsLayerNameMatches(current?.name,layer))return[...new Set(stack.flatMap(item=>item.times))].sort((a,b)=>a-b);stack.pop();continue}if(match[1]&&stack.length){if(!stack.at(-1).name)stack.at(-1).name=decodeXml(match[1]).trim();continue}if(match[2]&&stack.length&&/\bname\s*=\s*["']time["']/i.test(match[2]))stack.at(-1).times.push(...parseWmsTimeContent(match[3]))
 }
 return[];
}
function dwdDimensionContentsFromCapabilities(xml,layer,dimensionName){
 const source=String(xml||''),target=String(dimensionName||'').toLowerCase(),token=/<(?:\w+:)?Layer\b[^>]*>|<\/(?:\w+:)?Layer>|<(?:\w+:)?Name>\s*([^<]+?)\s*<\/(?:\w+:)?Name>|<(?:\w+:)?(?:Dimension|Extent)\b([^>]*)>([\s\S]*?)<\/(?:\w+:)?(?:Dimension|Extent)>/gi,stack=[];let match;
 while((match=token.exec(source))){const raw=match[0];if(/^<(?:\w+:)?Layer\b/i.test(raw)){stack.push({name:'',dimensions:[]});continue}if(/^<\/(?:\w+:)?Layer/i.test(raw)){const current=stack.at(-1);if(wmsLayerNameMatches(current?.name,layer))return stack.flatMap(item=>item.dimensions);stack.pop();continue}if(match[1]&&stack.length){if(!stack.at(-1).name)stack.at(-1).name=decodeXml(match[1]).trim();continue}if(match[2]&&stack.length){const name=String(match[2]).match(/\bname\s*=\s*["']([^"']+)["']/i)?.[1]?.toLowerCase();if(name===target)stack.at(-1).dimensions.push(decodeXml(match[3]).trim())}
 }
 return[];
}
function dwdDimensionTimesFromCapabilities(xml,layer,dimensionName){return[...new Set(dwdDimensionContentsFromCapabilities(xml,layer,dimensionName).flatMap(parseWmsTimeContent))].sort((a,b)=>a-b)}
function parseNumericDimensionContent(content){const values=[];for(const part of String(content||'').split(',')){const fields=part.trim().split('/').map(Number);if(fields.length===3&&fields.every(Number.isFinite)&&fields[2]!==0){const direction=fields[1]>=fields[0]?1:-1,step=Math.abs(fields[2])*direction;for(let value=fields[0];direction>0?value<=fields[1]:value>=fields[1];value+=step){values.push(value);if(values.length>=200)break}}else{const value=Number(part.trim());if(Number.isFinite(value))values.push(value)}}return values}
function dwdElevationsFromCapabilities(xml,layer){return[...new Set(dwdDimensionContentsFromCapabilities(xml,layer,'elevation').flatMap(parseNumericDimensionContent))].filter(value=>Number.isFinite(value)&&value>=0&&value<=1200).sort((a,b)=>b-a)}
function generatedDwdTimes(now=Date.now()){const base=Math.floor(now/300000)*300000,out=[];for(let minute=-60;minute<=120;minute+=5)out.push(base+minute*60000);return out}
function selectDwdTimes(times,now=Date.now()){
 // DWD RV wird nativ im 5-Minuten-Raster bis +2 h geführt. Für die Standort-
 // entscheidung bleiben alle Zukunftsschritte erhalten; nur flächige GetMap-
 // Analysen werden separat ausgedünnt.
 const usable=(times.length?times:generatedDwdTimes(now)).filter(t=>t>=now-60*60000&&t<=now+120*60000).sort((a,b)=>a-b),observed=usable.filter(t=>t<=now+90000).slice(-13),future=usable.filter(t=>t>now+90000);
 return[...new Set([...observed,...future])].sort((a,b)=>a-b);
}
function dwdAnalysisTimes(times,now,validatedTime){const observed=times.filter(t=>t<=now+90000),future=times.filter(t=>t>now+90000),sample=[...observed.filter((_,i)=>i%2===0||i===observed.length-1),...future.filter((_,i)=>i%2===0||i===future.length-1),validatedTime].filter(Number.isFinite).sort((a,b)=>a-b);if(sample.length<=12)return[...new Set(sample)];const step=Math.ceil(sample.length/12),reduced=sample.filter((_,i)=>i%step===0);if(reduced.at(-1)!==sample.at(-1))reduced.push(sample.at(-1));return[...new Set(reduced)].slice(0,12)}
function dwdCapabilitiesUrl(base){const u=new URL(base);u.searchParams.set('service','WMS');u.searchParams.set('version','1.3.0');u.searchParams.set('request','GetCapabilities');return u.toString()}
async function dwdAvailableTimes(base,layer){const response=await fetch(dwdCapabilitiesUrl(base),{headers:{Accept:'application/xml,text/xml,*/*'},cf:{cacheTtl:300,cacheEverything:true}});if(!response.ok)throw new Error(`DWD Capabilities HTTP ${response.status}`);const text=await response.text(),times=dwdTimesFromCapabilities(text,layer);if(!times.length)throw new Error('DWD Capabilities ohne passende Zeitdimension');return times}
function rgbHsl(r,g,b){r/=255;g/=255;b/=255;const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));if(max===r)h=60*((g-b)/d%6);else if(max===g)h=60*((b-r)/d+2);else h=60*((r-g)/d+4);if(h<0)h+=360}return{h,s,l}}
function dwdPixelRate(r,g,b,a){
 if(a<18)return 0;const{h,s,l}=rgbHsl(r,g,b),max=Math.max(r,g,b),min=Math.min(r,g,b);
 // transparente/nahezu graue Hintergrund- und NoData-Pixel
 if(s<.12&&(max-min<28||l<.18||l>.94))return 0;
 // Vereinfachte Dekodierung der DWD-RV-Layerfarben. Sie dient nur als
 // Rückfall, wenn GetFeatureInfo für einen sichtbaren Pixel keinen Nutzwert liefert.
 if(h>=255&&h<340)return 50;
 if(h<18||h>=340)return 25;
 if(h<43)return 12;
 if(h<68)return 6;
 if(h<155)return 2.5;
 if(h<195)return 1.2;
 if(h<255)return l<.42?1:.35;
 return .2;
}
function precipitationCentroid(image,rateAt,kmPerPixelX,kmPerPixelY){const cx=(image.width-1)/2,cy=(image.height-1)/2,step=Math.max(2,Math.round(Math.min(image.width,image.height)/70));let total=0,east=0,north=0,wetPixels=0;for(let y=0;y<image.height;y+=step)for(let x=0;x<image.width;x+=step){const rate=rateAt(x,y);if(!Number.isFinite(rate)||rate<.1)continue;const weight=Math.sqrt(Math.min(80,rate));total+=weight;east+=(x-cx)*kmPerPixelX*weight;north+=(cy-y)*kmPerPixelY*weight;wetPixels++}return total>0&&wetPixels>=3?{centroidEastKm:east/total,centroidNorthKm:north/total,precipMass:total,wetPixels}:{} }
function precipitationAnchors(image,rateAt,lat,lon,latDelta,lonDelta,maxAnchors=18,minimumRate=.12){const columns=7,rows=7,anchors=[];for(let row=1;row<rows-1;row++)for(let column=1;column<columns-1;column++){const x0=Math.floor(column*image.width/columns),x1=Math.max(x0+1,Math.floor((column+1)*image.width/columns)),y0=Math.floor(row*image.height/rows),y1=Math.max(y0+1,Math.floor((row+1)*image.height/rows)),step=Math.max(1,Math.floor(Math.min(x1-x0,y1-y0)/8));let total=0,weightedX=0,weightedY=0,peak=0,samples=0;for(let y=y0;y<y1;y+=step)for(let x=x0;x<x1;x+=step){const rate=rateAt(x,y);if(!Number.isFinite(rate)||rate<minimumRate)continue;const weight=Math.sqrt(Math.min(80,rate));total+=weight;weightedX+=x*weight;weightedY+=y*weight;peak=Math.max(peak,rate);samples++}if(total<=0||samples<3)continue;const px=weightedX/total,py=weightedY/total,anchorLat=lat+((image.height/2-py)/(image.height/2))*latDelta,anchorLon=lon+((px-image.width/2)/(image.width/2))*lonDelta;anchors.push({lat:Number(anchorLat.toFixed(5)),lon:Number(anchorLon.toFixed(5)),rate:Number(peak.toFixed(2))})}return anchors.sort((a,b)=>b.rate-a.rate).slice(0,maxAnchors)}
function precipitationAnchorsKm(image,rateAt,lat,lon,kmPerPixelX,kmPerPixelY,maxAnchors=14,minimumRate=.12){const latDelta=image.height/2*kmPerPixelY/111,lonDelta=image.width/2*kmPerPixelX/(111*Math.max(.25,Math.cos(lat*Math.PI/180)));return precipitationAnchors(image,rateAt,lat,lon,latDelta,lonDelta,maxAnchors,minimumRate)}
function dwdMapSample(image,lat,lon,latDelta,lonDelta,echoProfile=seasonalEchoProfile(lat)){
 const cx=Math.floor(image.width/2),cy=Math.floor(image.height/2),sample=(x,y)=>{x=clamp(Math.round(x),0,image.width-1);y=clamp(Math.round(y),0,image.height-1);const i=(y*image.width+x)*4;return dwdPixelRate(image.rgba[i],image.rgba[i+1],image.rgba[i+2],image.rgba[i+3])},center=sample(cx,cy),kmPerPixelX=Math.max(.05,2*lonDelta*111*Math.cos(lat*Math.PI/180)/image.width),kmPerPixelY=Math.max(.05,2*latDelta*111/image.height),near=[];let nearestWetKm=Infinity,supportWet=0,supportTotal=0;
 for(let y=0;y<image.height;y+=2)for(let x=0;x<image.width;x+=2){const rate=sample(x,y),km=Math.hypot((x-cx)*kmPerPixelX,(y-cy)*kmPerPixelY);if(km<=12&&rate>=echoProfile.nearbyThreshold)nearestWetKm=Math.min(nearestWetKm,km);if(km<=1.25){supportTotal++;if(rate>=echoProfile.siteThreshold)supportWet++}}
 for(const km of[2,4,7]){const ox=km/kmPerPixelX,oy=km/kmPerPixelY;for(const[x,y]of[[cx+ox,cy],[cx-ox,cy],[cx,cy+oy],[cx,cy-oy],[cx+ox*.7,cy+oy*.7],[cx-ox*.7,cy+oy*.7]])near.push(sample(x,y))}
 return{center,nearby:Math.max(...near,0),nearestWetKm:Number.isFinite(nearestWetKm)?Number(nearestWetKm.toFixed(2)):undefined,siteSupport:supportTotal?Number((supportWet/supportTotal).toFixed(2)):0,visible:center>=echoProfile.siteThreshold||near.some(v=>v>=echoProfile.nearbyThreshold),motionAnchors:precipitationAnchors(image,sample,lat,lon,latDelta,lonDelta,20,echoProfile.anchorThreshold),...precipitationCentroid(image,sample,kmPerPixelX,kmPerPixelY)};
}
async function dwdMapFrame(base,layer,lat,lon,time){
 const latDelta=.075,lonDelta=.075/Math.max(.35,Math.cos(lat*Math.PI/180)),u=new URL(base);u.searchParams.set('service','WMS');u.searchParams.set('version','1.1.1');u.searchParams.set('request','GetMap');u.searchParams.set('layers',layer);u.searchParams.set('styles','');u.searchParams.set('srs','EPSG:4326');u.searchParams.set('bbox',`${lon-lonDelta},${lat-latDelta},${lon+lonDelta},${lat+latDelta}`);u.searchParams.set('width','129');u.searchParams.set('height','129');u.searchParams.set('format','image/png');u.searchParams.set('transparent','true');u.searchParams.set('exceptions','application/vnd.ogc.se_xml');if(Number.isFinite(time))u.searchParams.set('time',new Date(time).toISOString());
 const response=await fetch(u.toString(),{headers:{Accept:'image/png,*/*'},cf:{cacheTtl:120,cacheEverything:true}});if(!response.ok)throw new Error(`DWD GetMap HTTP ${response.status}`);const type=String(response.headers.get('content-type')||'');const buffer=await response.arrayBuffer();if(!type.includes('image/png')&&new Uint8Array(buffer)[0]!==137)throw new Error('DWD GetMap liefert kein PNG');const echoProfile=seasonalEchoProfile(lat,Number.isFinite(time)?time:Date.now()),sampled=dwdMapSample(await decodePng(buffer),lat,lon,latDelta,lonDelta,echoProfile);return{...sampled,time:Number.isFinite(time)?time:Math.floor(Date.now()/300000)*300000};
}
function motionGrid(image,sample,size=81,minimumRate=.08,scale=1){const safeScale=clamp(Number(scale)||1,.18,1),margin=(1-safeScale)/2,values=new Array(size*size).fill(0);for(let row=0;row<size;row++)for(let column=0;column<size;column++){const x=(margin+(column/(size-1))*safeScale)*(image.width-1),y=(margin+(row/(size-1))*safeScale)*(image.height-1),rate=sample(x,y);values[row*size+column]=Number.isFinite(rate)&&rate>=minimumRate?Math.sqrt(Math.min(80,rate)):0}return{size,values,scale:safeScale}}
function gridMotionPair(previous,current){if(!previous?.grid||!current?.grid||previous.grid.size!==current.grid.size)return null;const size=previous.grid.size,a=previous.grid.values,b=current.grid.values,elapsedHours=(current.time-previous.time)/3600000;if(!Number.isFinite(elapsedHours)||elapsedHours<.15||elapsedHours>1.1)return null;let best=null;for(let dy=-8;dy<=8;dy++)for(let dx=-8;dx<=8;dx++){let dot=0,normA=0,normB=0,wet=0;for(let y=Math.max(0,-dy);y<Math.min(size,size-dy);y++)for(let x=Math.max(0,-dx);x<Math.min(size,size-dx);x++){const av=a[y*size+x],bv=b[(y+dy)*size+x+dx];if(av<=0&&bv<=0)continue;dot+=av*bv;normA+=av*av;normB+=bv*bv;if(av>0&&bv>0)wet++}if(wet<10||normA<=0||normB<=0)continue;const score=dot/Math.sqrt(normA*normB),shift=Math.hypot(dx,dy);if(shift<.35)continue;if(!best||score>best.score)best={dx,dy,score,wet}}if(!best||best.score<.42)return null;const gridScale=clamp(Number(current.grid?.scale)||1,.18,1),eastKm=best.dx*(2*current.lonDelta*gridScale*111*Math.cos(current.lat*Math.PI/180))/(size-1),northKm=-best.dy*(2*current.latDelta*gridScale*111)/(size-1),eastPerHour=eastKm/elapsedHours,northPerHour=northKm/elapsedHours,speed=Math.hypot(eastPerHour,northPerHour);if(!Number.isFinite(speed)||speed<2||speed>160)return null;return{eastPerHour,northPerHour,speed,score:best.score,wet:best.wet,elapsedHours}}
function radarMotionFromFields(fields){const ordered=fields.filter(field=>field?.grid&&Number.isFinite(field.time)).sort((a,b)=>a.time-b.time),pairs=[];for(let end=1;end<ordered.length;end++)for(let start=0;start<end;start++){const elapsed=(ordered[end].time-ordered[start].time)/60000;if(elapsed<15||elapsed>50)continue;const pair=gridMotionPair(ordered[start],ordered[end]);if(pair)pairs.push(pair)}if(!pairs.length)return{};pairs.sort((a,b)=>b.score-a.score);const selected=pairs.slice(0,Math.min(6,pairs.length)),weightSum=selected.reduce((sum,row)=>sum+row.score**3,0),east=selected.reduce((sum,row)=>sum+row.eastPerHour*row.score**3,0)/weightSum,north=selected.reduce((sum,row)=>sum+row.northPerHour*row.score**3,0)/weightSum,speed=Math.hypot(east,north);if(!Number.isFinite(speed)||speed<2||speed>160)return{};const direction=(Math.atan2(east,north)*180/Math.PI+360)%360,meanScore=selected.reduce((sum,row)=>sum+row.score,0)/selected.length,confidence=ordered.length>=5&&selected.length>=3&&meanScore>=.62?'high':ordered.length>=3&&selected.length>=2&&meanScore>=.5?'medium':'low';return{motionDirectionDeg:Number(direction.toFixed(1)),motionSpeedKmh:Number(speed.toFixed(1)),motionConfidence:confidence,motionSource:'multi-frame-grid-correlation',motionFrameCount:ordered.length,motionPairCount:selected.length,motionFit:Number(meanScore.toFixed(2)),motionDirectionConvention:'towards'}}
function radarGrowthDecayFromFields(fields){const ordered=fields.filter(field=>field?.localGrid&&Number.isFinite(field.time)).sort((a,b)=>a.time-b.time).map(field=>{const values=field.localGrid.values||[],mass=values.reduce((sum,value)=>sum+Number(value||0)**2,0),wet=values.reduce((sum,value)=>sum+(Number(value)>0?1:0),0),mean=wet?mass/wet:0;return{time:field.time,mass,mean,wet}}).filter(row=>row.wet>=8&&row.mass>0);if(ordered.length<3)return{};const t0=ordered[0].time,x=ordered.map(row=>(row.time-t0)/3600000),y=ordered.map(row=>Math.log1p(row.mass)),meanX=x.reduce((a,b)=>a+b,0)/x.length,meanY=y.reduce((a,b)=>a+b,0)/y.length,variance=x.reduce((sum,value)=>sum+(value-meanX)**2,0);if(variance<=0)return{};const slope=x.reduce((sum,value,index)=>sum+(value-meanX)*(y[index]-meanY),0)/variance,predicted=x.map(value=>meanY+slope*(value-meanX)),sse=y.reduce((sum,value,index)=>sum+(value-predicted[index])**2,0),sst=y.reduce((sum,value)=>sum+(value-meanY)**2,0),fit=sst>0?clamp(1-sse/sst,0,1):0,rate=clamp(slope,-.9,.45),trend=rate<=-.10?'decaying':rate>=.10?'growing':'steady',confidence=ordered.length>=4&&fit>=.55?'high':fit>=.3?'medium':'low';return{growthRatePerHour:Number(rate.toFixed(3)),growthTrend:trend,growthConfidence:confidence,growthFit:Number(fit.toFixed(2)),growthFrames:ordered.length,growthMassRatio:Number((ordered.at(-1).mass/ordered[0].mass).toFixed(2))}}
function preferredFieldMotion(globalMotion,localMotion){const valid=value=>Number.isFinite(Number(value?.motionDirectionDeg))&&Number.isFinite(Number(value?.motionSpeedKmh))&&Number(value.motionSpeedKmh)>=2,globalValid=valid(globalMotion),localValid=valid(localMotion);if(!localValid)return globalMotion;if(!globalValid)return{...localMotion,motionSource:'local-140km-grid-correlation'};const localFit=Number(localMotion.motionFit)||0,globalFit=Number(globalMotion.motionFit)||0,difference=angularDifference(localMotion.motionDirectionDeg,globalMotion.motionDirectionDeg);if(localFit>=.46&&difference<=70){const blended=blendMotionVectors(localMotion,globalMotion,.78);return{...localMotion,...blended,motionConfidence:localMotion.motionConfidence==='high'||globalMotion.motionConfidence==='high'?'high':'medium',motionSource:'local-140km+regional-grid-correlation',regionalDirectionDeg:globalMotion.motionDirectionDeg,regionalSpeedKmh:globalMotion.motionSpeedKmh}}if(localFit>=globalFit+.12)return{...localMotion,motionSource:'local-140km-grid-correlation',regionalDirectionDeg:globalMotion.motionDirectionDeg,regionalSpeedKmh:globalMotion.motionSpeedKmh};return{...globalMotion,localDirectionDeg:localMotion.motionDirectionDeg,localSpeedKmh:localMotion.motionSpeedKmh,localMotionFit:localMotion.motionFit}}
async function dwdMotionField(base,layer,lat,lon,time,echoProfile=seasonalEchoProfile(lat,time)){const latDelta=2.35,lonDelta=latDelta/Math.max(.35,Math.cos(lat*Math.PI/180)),u=new URL(base);u.searchParams.set('service','WMS');u.searchParams.set('version','1.1.1');u.searchParams.set('request','GetMap');u.searchParams.set('layers',layer);u.searchParams.set('styles','');u.searchParams.set('srs','EPSG:4326');u.searchParams.set('bbox',`${lon-lonDelta},${lat-latDelta},${lon+lonDelta},${lat+latDelta}`);u.searchParams.set('width','257');u.searchParams.set('height','257');u.searchParams.set('format','image/png');u.searchParams.set('transparent','true');u.searchParams.set('exceptions','application/vnd.ogc.se_xml');if(Number.isFinite(time))u.searchParams.set('time',new Date(time).toISOString());const response=await fetch(u.toString(),{headers:{Accept:'image/png,*/*'},cf:{cacheTtl:120,cacheEverything:true}});if(!response.ok)throw new Error(`DWD Bewegungsfeld HTTP ${response.status}`);const image=await decodePng(await response.arrayBuffer()),sample=(x,y)=>{x=clamp(Math.round(x),0,image.width-1);y=clamp(Math.round(y),0,image.height-1);const index=(y*image.width+x)*4;return dwdPixelRate(image.rgba[index],image.rgba[index+1],image.rgba[index+2],image.rgba[index+3])},grid=motionGrid(image,sample,81,echoProfile.motionThreshold,1),localGrid=motionGrid(image,sample,65,echoProfile.motionThreshold*.9,.34);return{time:Number.isFinite(time)?time:Date.now(),lat,lon,latDelta,lonDelta,anchors:precipitationAnchors(image,sample,lat,lon,latDelta,lonDelta,20,echoProfile.anchorThreshold),grid,localGrid}}
async function dwdPointRate(base,layer,lat,lon,time,mapRate,fast=false){
 const delta=.018;
 for(const infoFormat of(fast?['application/json']:['application/json','text/plain','text/html'])){const u=new URL(base);u.searchParams.set('service','WMS');u.searchParams.set('version','1.1.1');u.searchParams.set('request','GetFeatureInfo');u.searchParams.set('layers',layer);u.searchParams.set('query_layers',layer);u.searchParams.set('styles','');u.searchParams.set('srs','EPSG:4326');u.searchParams.set('bbox',`${lon-delta},${lat-delta},${lon+delta},${lat+delta}`);u.searchParams.set('width','101');u.searchParams.set('height','101');u.searchParams.set('x','50');u.searchParams.set('y','50');u.searchParams.set('format','image/png');u.searchParams.set('info_format',infoFormat);u.searchParams.set('feature_count','1');u.searchParams.set('exceptions','application/vnd.ogc.se_xml');if(Number.isFinite(time))u.searchParams.set('time',new Date(time).toISOString());
  try{const response=await fetch(u.toString(),{headers:{Accept:`${infoFormat},application/json,text/plain,text/html,*/*`},cf:{cacheTtl:60,cacheEverything:true}});if(!response.ok)continue;const text=await response.text();if(/ServiceException|ExceptionReport/i.test(text))continue;let parsed=null;try{parsed=JSON.parse(text)}catch{}const rate=dwdRateFromFeatureInfo(parsed,text,mapRate);if(rate!==undefined)return{rate,source:'feature-info',intervalStartAt:Number.isFinite(time)?new Date(time-5*60000).toISOString():undefined,intervalEndAt:Number.isFinite(time)?new Date(time).toISOString():undefined}}catch{}
 }
 return{rate:validRadarRate(mapRate)??0,source:'map-fallback'};
}
async function findDwdQuery(lat,lon,now=Date.now()){
 const errors=[];
 for(const base of[DWD_RADAR_WMS_PRIMARY,DWD_RADAR_WMS_BACKUP])for(const layer of DWD_RADAR_LAYERS){
  let times=[],fromCapabilities=true;try{times=await dwdAvailableTimes(base,layer)}catch(error){fromCapabilities=false;errors.push(`${new URL(base).hostname}/${layer}: ${'Wetterquelle vorübergehend nicht verfügbar.'}`)}
  const selected=selectDwdTimes(times,now),observedCandidates=selected.filter(t=>t<=now+90000).slice(-3).reverse();
  for(const time of observedCandidates){try{const sample=await dwdMapFrame(base,layer,lat,lon,time);return{base,layer,times:selected,validatedTime:time,validatedSample:sample,fromCapabilities,errors}}catch(error){errors.push(`${new URL(base).hostname}/${layer}/GetMap: ${'Wetterquelle vorübergehend nicht verfügbar.'}`)}}
  // Die WMS-Voreinstellung liefert den aktuellsten Frame und ist ein robuster
  // letzter DWD-Test, falls die Zeitdimension verzögert oder anders formatiert ist.
  try{const sample=await dwdMapFrame(base,layer,lat,lon,undefined);return{base,layer,times:[sample.time],validatedTime:sample.time,validatedSample:sample,fromCapabilities:false,errors}}catch(error){errors.push(`${new URL(base).hostname}/${layer}/GetMap-default: ${'Wetterquelle vorübergehend nicht verfügbar.'}`)}
 }
 throw new Error(`DWD-Radarkarte nicht lesbar${errors.length?`: ${errors.slice(-4).join(' | ')}`:''}`);
}
// DWD RV via Bright Sky: one small native-grid request replaces sparse colour probes.
function brightSkyRvFrames(data,now=Date.now()){
 const x=Math.round(Number(data?.latlon_position?.x)),y=Math.round(Number(data?.latlon_position?.y));
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<0)return[];
 const rows=Array.isArray(data?.radar)?data.radar:[],valid=rows.filter(row=>/^(?:RADARCOMP|RADOLAN)::RV::/.test(String(row.source||''))),runs=valid.map(row=>Date.parse(String(row.source).split('::').at(-1))).filter(time=>Number.isFinite(time)&&time<=now+90000),baseTime=Math.max(...runs);
 if(!Number.isFinite(baseTime)||now-baseTime>20*60000)return[];
 const frames=new Map();
 for(const row of valid){const time=Date.parse(row.timestamp),run=Date.parse(String(row.source).split('::').at(-1)),value=row.precipitation_5?.[y]?.[x];
  if(!Number.isFinite(time)||time<baseTime-65*60000||time>baseTime+120*60000||time>baseTime&&run!==baseTime)continue;
  const available=typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=32766,center=available?value*.01*12:0;
  frames.set(time,{time,intervalStartAt:new Date(time-300000).toISOString(),intervalEndAt:new Date(time).toISOString(),center,nearby:0,siteSupport:center>0?1:0,future:time>baseTime,validPoints:available?1:0,rateSource:available?'brightsky-rv-native':'missing',dataAvailable:available});
 }
 return [...frames.values()].sort((a,b)=>a.time-b.time);
}
// Bright Sky encodes cells without radar data as 0. Beyond the established lead a zero is therefore unknown, not dry.
function dwdFramesWithinReach(frames,dryLeadMinutes){
 const base=Math.max(...frames.filter(frame=>!frame.future).map(frame=>frame.time));
 return frames.map(frame=>frame.future&&frame.center===0&&frame.time-base>dryLeadMinutes*60000?{...frame,validPoints:0,rateSource:'radar-edge',dataAvailable:false}:frame);
}
async function brightSkyRvPointSeries(lat,lon,now=Date.now()){
 const bucket=Math.floor(now/300000)*300000,u=new URL('https://api.brightsky.dev/radar');u.searchParams.set('lat',String(lat));u.searchParams.set('lon',String(lon));u.searchParams.set('distance','1000');u.searchParams.set('format','plain');u.searchParams.set('date',new Date(bucket-90*60000).toISOString());u.searchParams.set('last_date',new Date(bucket+125*60000).toISOString());
 const response=await fetchWithDeadline(u.toString(),{headers:{Accept:'application/json','Accept-Encoding':'gzip'},cf:{cacheTtl:60,cacheEverything:true}},7000);
 if(!response.ok)throw new Error(`Bright Sky RV HTTP ${response.status}`);
 const frames=brightSkyRvFrames(await response.json(),now);if(!frames.some(frame=>!frame.future&&frame.dataAvailable)||!frames.some(frame=>frame.future&&frame.dataAvailable))throw new Error('Bright Sky RV ohne frische Beobachtungs-/Prognosereihe');return frames;
}
async function dwdRadarNowcast(lat,lon,fast=false,dryLeadMinutes=Infinity){
 const now=Date.now(),abroad=dryLeadMinutes<Infinity,series=await brightSkyRvPointSeries(lat,lon,now).catch(()=>[]),nativeFrames=abroad?dwdFramesWithinReach(series,dryLeadMinutes):series,nativeByTime=new Map(nativeFrames.map(frame=>[frame.time,frame]));
 if(abroad&&!nativeFrames.length)throw new Error('DWD RV außerhalb Deutschlands ohne native Punktreihe.');
 if(nativeFrames.length&&(abroad||fast||nativeFrames.filter(frame=>frame.future&&frame.dataAvailable!==false).length>=24)){const result=radarResultFromFrames('dwd','DWD RV · native 5-Minuten-Werte via Bright Sky',abroad?'medium':'high',nativeFrames,'Daten: Deutscher Wetterdienst · Bereitstellung: Bright Sky',{rateApproximate:false,latitude:lat});return{...result,timeline:nativeFrames.map(frame=>new Date(frame.time).toISOString()),diagnostics:{...result.diagnostics,fast:false,detailLimited:true,nativePointSeries:true,pointProvider:'Bright Sky / DWD RV'}}}
 const query=await findDwdQuery(lat,lon,now),selectedTimes=selectDwdTimes(query.times,now),mapTimes=dwdAnalysisTimes(selectedTimes,now,query.validatedTime),observed=mapTimes.filter(time=>time<=now+90000),future=mapTimes.filter(time=>time>now+90000),analysisTimes=fast?[...observed.slice(-3),...future.slice(0,4)]:mapTimes;let featureInfoHits=0,mapFallbacks=0,exactPointFrames=0;
 const mapRows=await Promise.all(analysisTimes.map(async time=>{let sample;if(time===query.validatedTime)sample=query.validatedSample;else{try{sample=await dwdMapFrame(query.base,query.layer,lat,lon,time)}catch{return null}}let precise;const native=nativeByTime.get(time);if(native?.dataAvailable){precise={rate:native.center,source:'feature-info',intervalStartAt:native.intervalStartAt,intervalEndAt:native.intervalEndAt}}else if(fast){precise={rate:validRadarRate(sample.center)??0,source:'map-fast'}}else{try{precise=await dwdPointRate(query.base,query.layer,lat,lon,time,sample.center,false)}catch{precise={rate:validRadarRate(sample.center)??0,source:'map-fallback'}}}if(precise.source==='feature-info')featureInfoHits++;else mapFallbacks++;return{time,intervalStartAt:precise.intervalStartAt,intervalEndAt:precise.intervalEndAt,center:precise.rate,nearby:sample.nearby,nearestWetKm:sample.nearestWetKm,siteSupport:sample.siteSupport,centroidEastKm:sample.centroidEastKm,centroidNorthKm:sample.centroidNorthKm,precipMass:sample.precipMass,motionAnchors:sample.motionAnchors,future:time>now+90000,validPoints:19,rateSource:precise.source}}));
 const mapped=new Map(mapRows.filter(Boolean).map(row=>[row.time,row]));for(const frame of nativeFrames){const context=mapped.get(frame.time)||{};mapped.set(frame.time,{...context,...frame,nearby:context.nearby??0})}const missing=nativeFrames.length?[]:fast?[]:selectedTimes.filter(time=>!mapped.has(time));for(let offset=0;offset<missing.length;offset+=12){const batch=missing.slice(offset,offset+12),exact=await Promise.all(batch.map(async time=>{try{const precise=await dwdPointRate(query.base,query.layer,lat,lon,time,undefined,false);if(precise.source!=='feature-info')return null;exactPointFrames++;featureInfoHits++;return{time,intervalStartAt:precise.intervalStartAt,intervalEndAt:precise.intervalEndAt,center:precise.rate,nearby:0,nearestWetKm:undefined,siteSupport:precise.rate>0?1:0,future:time>now+90000,validPoints:1,rateSource:'feature-info'}}catch{return null}}));for(const row of exact)if(row)mapped.set(row.time,row)}
 const pointTimes=nativeFrames.length?[...new Set(nativeFrames.map(frame=>frame.time))]:selectedTimes;const frames=(fast?[...mapped.values()]:pointTimes.map(time=>mapped.get(time)??{time,center:0,nearby:0,future:time>now+90000,validPoints:0,rateSource:'missing',dataAvailable:false})).map(frame=>frame.dataAvailable===false?frame:{...frame,dataAvailable:true}).sort((a,b)=>a.time-b.time),analysedFrames=frames.filter(frame=>frame.dataAvailable!==false).length,missingFrames=frames.filter(frame=>frame.dataAvailable===false).length;if(!analysedFrames)throw new Error('DWD-Radar liefert keine verwertbare Kartenzeitreihe.');
 const [meteorologicalContext,konrad]=fast?[{},null]:await Promise.all([radarMeteorologicalContext(lat,lon).catch(()=>({})),dwdKonrad3dNowcast(lat,lon,'DE').catch(()=>null)]),echoProfile=seasonalEchoProfile(lat,frames.filter(row=>!row.future).at(-1)?.time||now,meteorologicalContext),result=radarResultFromFrames('dwd','DWD-RV Punkt-Nowcast · −1 h bis +2 h',query.fromCapabilities?'high':'medium',frames,'Daten: Deutscher Wetterdienst; MID-Punkt- und Rasterauswertung',{rateApproximate:false,latitude:lat,echoProfile,meteorologicalContext});
 const observedMotionTimes=fast?[]:[...new Set((query.times.length?query.times:frames.map(row=>row.time)).filter(time=>time<=now+90000))].sort((a,b)=>a-b).filter((_,index,rows)=>index===rows.length-1||index%2===0).slice(-4),motionFields=fast?[]:(await Promise.all(observedMotionTimes.map(time=>dwdMotionField(query.base,query.layer,lat,lon,time,echoProfile).catch(()=>null)))).filter(Boolean),regionalFieldMotion=radarMotionFromFields(motionFields),localMotionFields=motionFields.map(field=>({...field,grid:field.localGrid})).filter(field=>field.grid),localFieldMotion=radarMotionFromFields(localMotionFields),fieldMotion=preferredFieldMotion(regionalFieldMotion,localFieldMotion),growth=radarGrowthDecayFromFields(motionFields),latestMotionField=motionFields.at(-1),motionAnchors=latestMotionField?.anchors?.length?latestMotionField.anchors:(result.motionAnchors??[]),baseMotion=fieldMotion.motionDirectionDeg!==undefined?fieldMotion:{motionDirectionDeg:result.motionDirectionDeg,motionSpeedKmh:result.motionSpeedKmh,motionConfidence:result.motionConfidence,motionSource:result.motionSource,motionFrameCount:result.motionFrameCount,motionFit:result.motionFit,motionDirectionConvention:'towards'},steeringMotion=steeringMotionFromContext(meteorologicalContext,result.peakRate),cell=konrad?.nearbyCells?.find(row=>Number.isFinite(Number(row.motionDirectionDeg))&&Number.isFinite(Number(row.speedKmh))&&Number(row.speedKmh)>=2&&Number(row.relevanceDistanceKm)<=100),konradMotion=cell?{motionDirectionDeg:Number(cell.motionDirectionDeg),motionSpeedKmh:Number(cell.speedKmh),motionConfidence:'medium',motionSource:'KONRAD3D-Zellverlagerung',motionDirectionConvention:'towards',konradCellId:cell.id}:null,resolvedMotion=hybridRadarMotion(baseMotion,steeringMotion,konradMotion),konradTrend=Number(cell?.trend),growthAdjusted=Number.isFinite(konradTrend)&&konradTrend!==0?{...growth,growthRatePerHour:konradTrend<0?Math.min(Number(growth.growthRatePerHour)||0,-.12):Math.min(.22,Math.max(Number(growth.growthRatePerHour)||0,.08)),growthTrend:konradTrend<0?'decaying':'growing',growthSource:`${growth.growthFrames?'radar-mass-trend+':''}KONRAD3D`}:{...growth,growthSource:growth.growthFrames?'radar-mass-trend':undefined};
 const fullRadarMethod={method:nativeFrames.length?'Native DWD-RV-Fünfminutenwerte via Bright Sky; DWD GetMap für Umfeld und Bewegungsdiagnostik':'DWD RV GetFeatureInfo am exakten Standort in allen verfügbaren 5-Minuten-Schritten; GetMap nur für Umfeld, lokale/regional gekoppelte Bewegungsdiagnostik und Wachstum/Zerfall'},displayTimes=query.fromCapabilities&&query.times.length>1?query.times:frames.map(x=>x.time);return{...result,...resolvedMotion,...growthAdjusted,motionAnchors,radarLayer:query.layer,timeline:[...new Set(displayTimes)].sort((a,b)=>a-b).map(x=>new Date(x).toISOString()),diagnostics:{...(result.diagnostics||{}),endpoint:query.base,layer:query.layer,method:fast?'schneller DWD-WMS-Punktpfad; Vollauflösung wird nachgeladen':fullRadarMethod.method,fullMethod:fullRadarMethod.method,fast,nativePointSeries:nativeFrames.length>0,pointProvider:nativeFrames.length?'Bright Sky / DWD RV':'DWD WMS',featureInfoHits,mapFallbacks,exactPointFrames,analysedFrames,missingFrames,motionAnchorCount:motionAnchors.length,motionFieldFrames:motionFields.length,motionPairCount:fieldMotion.motionPairCount||0,regionalMotion:regionalFieldMotion,localMotion:localFieldMotion,growth:growthAdjusted,steeringMotion,konradMotion,meteorologicalContext,seasonalEchoProfile:echoProfile,capabilitiesTimeAxis:query.fromCapabilities,displayWindowMinutes:[-60,120],queryErrors:query.errors.slice(-8)}};
}
async function dwdRvAccumulation(lat,lon){if(!inGermanyBounds(lat,lon))return{coverage:false,provider:'DWD RV',product:'Niederschlags-Nowcast',forecast30:0,forecast60:0,forecast120:0,frames:[]};const now=Date.now(),query=await findDwdQuery(lat,lon,now);let available=query.times;try{available=await dwdAvailableTimes(query.base,query.layer)}catch{}const baseTime=available.filter(time=>time<=now).at(-1)??query.validatedTime,future=[...new Set(available.filter(time=>time>baseTime+60000&&time<=baseTime+121*60000))].sort((a,b)=>a-b);if(!future.length)return{coverage:true,provider:'DWD RV',product:'Niederschlags-Nowcast',observedAt:new Date(baseTime).toISOString(),forecast30:0,forecast60:0,forecast120:0,frames:[],approximate:true,license:'DWD Open Data',summary:'Keine zukünftigen RV-Zeitschritte verfügbar.'};const selected=future.filter((time,index)=>index===0||time-future[index-1]>=4*60000),batches=[];for(let index=0;index<selected.length;index+=4)batches.push(selected.slice(index,index+4));const frames=[];for(const batch of batches){const values=await Promise.all(batch.map(async time=>{let precise=await dwdPointRate(query.base,query.layer,lat,lon,time,undefined);if(precise.source!=='feature-info'){try{const map=await dwdMapFrame(query.base,query.layer,lat,lon,time);precise=await dwdPointRate(query.base,query.layer,lat,lon,time,map.center)}catch{}}const leadMinutes=Math.max(0,(time-baseTime)/60000);return{time:new Date(time).toISOString(),leadMinutes,rateMmH:Math.max(0,Number(precise.rate)||0),source:precise.source}}));frames.push(...values)}frames.sort((a,b)=>a.leadMinutes-b.leadMinutes);let previousLead=0;for(const frame of frames){const interval=Math.max(0,Math.min(15,frame.leadMinutes-previousLead||5));frame.amountMm=frame.rateMmH*interval/60;previousLead=frame.leadMinutes}const total=minutes=>frames.filter(frame=>frame.leadMinutes<=minutes+1).reduce((sum,frame)=>sum+frame.amountMm,0);return{coverage:true,provider:'DWD RV',product:'Radar-Nowcast bis +120 Minuten',observedAt:new Date(baseTime).toISOString(),forecast30:total(30),forecast60:total(60),forecast120:total(120),frames,approximate:true,license:'DWD Open Data',diagnostics:{endpoint:query.base,layer:query.layer}}}
async function dwdRainStation(lat,lon){
 if(!inGermanyBounds(lat,lon))return{available:false,provider:'DWD Open Data / Bright Sky'};
 const url=new URL(BRIGHTSKY_CURRENT);url.searchParams.set('lat',lat.toFixed(5));url.searchParams.set('lon',lon.toFixed(5));url.searchParams.set('max_dist','15000');
 const data=await fetchJson(url.toString()),weather=data?.weather,sources=Array.isArray(data?.sources)?data.sources:[],source=sources.find(item=>String(item?.id??item?.source_id)===String(weather?.source_id))||sources[0]||{},stationLat=number(source?.lat??source?.latitude),stationLon=number(source?.lon??source?.longitude),observedAt=safeDate(weather?.timestamp??weather?.observation_time),amount10m=number(weather?.precipitation_10);
 if(!weather||stationLat===undefined||stationLon===undefined||!observedAt||amount10m===undefined)return{available:false,provider:'DWD Open Data / Bright Sky',summary:'Keine frische DWD-10-Minuten-Niederschlagsstation im Umfeld.'};
 const ageMs=Date.now()-Date.parse(observedAt),distanceM=distance(lat,lon,stationLat,stationLon);if(!Number.isFinite(ageMs)||ageMs< -5*60000||ageMs>30*60000||distanceM>15000)return{available:false,provider:'DWD Open Data / Bright Sky',summary:'Keine frische DWD-10-Minuten-Niederschlagsstation innerhalb 15 km.'};
 return{available:true,name:source?.station_name??source?.name??'DWD-Niederschlagsstation',stationId:String(source?.dwd_station_id??source?.wmo_station_id??source?.id??''),observedAt,distanceKm:Number((distanceM/1000).toFixed(2)),amount10m:Math.max(0,amount10m),intervalMinutes:10,provider:'DWD Open Data / Bright Sky'};
}
function u32(bytes,o){return((bytes[o]<<24)|(bytes[o+1]<<16)|(bytes[o+2]<<8)|bytes[o+3])>>>0}
function paeth(a,b,c){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c}
async function decodePng(buffer){
 const bytes=new Uint8Array(buffer);if(bytes.length<24||bytes[0]!==137||bytes[1]!==80)throw new Error('Ungültige PNG-Kachel');let pos=8,width=0,height=0,bitDepth=8,colorType=6,palette=null,transparency=null,idat=[];
 while(pos+12<=bytes.length){const len=u32(bytes,pos),type=String.fromCharCode(...bytes.slice(pos+4,pos+8)),data=bytes.slice(pos+8,pos+8+len);pos+=12+len;if(type==='IHDR'){width=u32(data,0);height=u32(data,4);bitDepth=data[8];colorType=data[9]}else if(type==='PLTE')palette=data;else if(type==='tRNS')transparency=data;else if(type==='IDAT')idat.push(data);else if(type==='IEND')break}
 if(bitDepth!==8||!width||!height)throw new Error('PNG-Format nicht unterstützt');const compressed=new Uint8Array(idat.reduce((n,x)=>n+x.length,0));let off=0;for(const chunk of idat){compressed.set(chunk,off);off+=chunk.length}const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate')),raw=new Uint8Array(await new Response(stream).arrayBuffer()),bpp=colorType===6?4:colorType===2?3:colorType===4?2:1,stride=width*bpp,out=new Uint8Array(height*stride);let rp=0;
 for(let y=0;y<height;y++){const filter=raw[rp++],row=raw.slice(rp,rp+stride);rp+=stride;for(let x=0;x<stride;x++){const left=x>=bpp?out[y*stride+x-bpp]:0,up=y?out[(y-1)*stride+x]:0,upLeft=y&&x>=bpp?out[(y-1)*stride+x-bpp]:0,v=row[x];out[y*stride+x]=filter===0?v:filter===1?(v+left)&255:filter===2?(v+up)&255:filter===3?(v+Math.floor((left+up)/2))&255:filter===4?(v+paeth(left,up,upLeft))&255:v}}
 const rgba=new Uint8Array(width*height*4);for(let i=0;i<width*height;i++){let r=0,g=0,b=0,a=255;if(colorType===6){r=out[i*4];g=out[i*4+1];b=out[i*4+2];a=out[i*4+3]}else if(colorType===2){r=out[i*3];g=out[i*3+1];b=out[i*3+2]}else if(colorType===3){const idx=out[i];r=palette?.[idx*3]??0;g=palette?.[idx*3+1]??0;b=palette?.[idx*3+2]??0;a=transparency?.[idx]??255}else if(colorType===4){r=g=b=out[i*2];a=out[i*2+1]}else{r=g=b=out[i]}rgba.set([r,g,b,a],i*4)}return{width,height,rgba};
}
// Offizielle Schlüsselstufen der RainViewer-Farbskala 2 (Universal Blue).
// Die öffentliche API liefert nur eingefärbte PNGs; die Rate ist daher eine
// aus der nächstgelegenen Palettenfarbe und Marshall-Palmer abgeleitete Näherung.
const RAINVIEWER_BLUE=[
 [-10,99,97,89,20],[-5,114,110,97,46],[0,130,123,105,73],[5,146,136,113,100],[10,210,196,139,160],[13,216,221,238,255],[16,81,197,232,255],[19,0,163,224,255],[20,0,163,224,255],[25,0,136,191,255],[30,0,85,136,255],[35,255,238,0,255],[40,255,170,0,255],[45,255,102,0,255],[50,193,0,0,255],[52,214,0,13,255],[54,215,0,19,255],[55,255,79,255,255],[57,255,95,255,255],[59,255,111,255,255],[60,255,98,255,255],[63,255,88,255,255],[66,245,231,251,255],[70,255,255,255,255]
];
function rainViewerPixelDbz(r,g,b,a){if(a<10)return undefined;let best=null,bestDistance=Infinity;for(const [dbz,pr,pg,pb,pa]of RAINVIEWER_BLUE){const distance=(r-pr)**2+(g-pg)**2+(b-pb)**2+.18*(a-pa)**2;if(distance<bestDistance){bestDistance=distance;best=dbz}}return bestDistance>30000?undefined:best}
function rainViewerPixelRate(r,g,b,a){const dbz=rainViewerPixelDbz(r,g,b,a);return dbz===undefined||dbz<10?0:validRadarRate(mmhFromDbz(dbz))??0}
function sampleRadarTile(image,lat,lon,echoProfile=seasonalEchoProfile(lat)){const cx=Math.floor(image.width/2),cy=Math.floor(image.height/2),kmPerPixel=156.54303392*Math.cos(lat*Math.PI/180)/(2**7),sample=(x,y)=>{x=clamp(Math.round(x),0,image.width-1);y=clamp(Math.round(y),0,image.height-1);const i=(y*image.width+x)*4;return rainViewerPixelRate(image.rgba[i],image.rgba[i+1],image.rgba[i+2],image.rgba[i+3])},center=sample(cx,cy),offsets=[3,5,8].map(k=>Math.max(1,k/kmPerPixel)),near=[];for(const o of offsets)for(const[a,b]of[[o,0],[-o,0],[0,o],[0,-o],[o*.7,o*.7],[-o*.7,o*.7]])near.push(sample(cx+a,cy+b));return{center,nearby:Math.max(...near,0),motionAnchors:precipitationAnchorsKm(image,sample,lat,lon,kmPerPixel,kmPerPixel,14,echoProfile.anchorThreshold),...precipitationCentroid(image,sample,kmPerPixel,kmPerPixel)}}
async function rainViewerRadarNowcast(lat,lon){
 const meteorologicalContext=await radarMeteorologicalContext(lat,lon).catch(()=>({})),echoProfile=seasonalEchoProfile(lat,Date.now(),meteorologicalContext),meta=await rainViewerMetadata(),past=meta.radar.past.slice(-6),host=meta.host;if(!host||!past.length)throw new Error('RainViewer ohne aktuelle Frames.');
 const coverageUrl=`${host}/v2/coverage/0/256/7/${lat.toFixed(5)}/${lon.toFixed(5)}/0/0_0.png`,coverageResponse=await fetch(coverageUrl,{cf:{cacheTtl:86400,cacheEverything:true}});if(coverageResponse.ok){try{const coverage=await decodePng(await coverageResponse.arrayBuffer()),i=(Math.floor(coverage.height/2)*coverage.width+Math.floor(coverage.width/2))*4;if(coverage.rgba[i+3]>200&&coverage.rgba[i]<20&&coverage.rgba[i+1]<20&&coverage.rgba[i+2]<20)throw new Error('Keine RainViewer-Radarabdeckung.')}catch(error){if(String(error).includes('Keine RainViewer'))throw error}}
 const frames=[];for(const frame of past){const url=`${host}${frame.path}/256/7/${lat.toFixed(5)}/${lon.toFixed(5)}/2/0_0.png`,response=await fetch(url,{cf:{cacheTtl:600,cacheEverything:true}});if(!response.ok)continue;const sampled=sampleRadarTile(await decodePng(await response.arrayBuffer()),lat,lon,echoProfile);frames.push({time:Number(frame.time)*1000,center:sampled.center,nearby:sampled.nearby,centroidEastKm:sampled.centroidEastKm,centroidNorthKm:sampled.centroidNorthKm,precipMass:sampled.precipMass,motionAnchors:sampled.motionAnchors,future:false})}
 if(!frames.length)throw new Error('RainViewer-Kacheln nicht auswertbar.');const fresh=Date.now()-frames.at(-1).time<25*60000,quality=fresh&&frames.length>=5?'medium':'low';const result=radarResultFromFrames('rainviewer','RainViewer-Radarnäherung',quality,frames,'Weather data by RainViewer; MID-Bewegungsnäherung',{rateApproximate:true,latitude:lat,echoProfile,meteorologicalContext}),steering=steeringMotionFromContext(meteorologicalContext,result.peakRate),resolved=hybridRadarMotion(result,steering,null);return{...result,...resolved,diagnostics:{...(result.diagnostics||{}),seasonalEchoProfile:echoProfile,steeringMotion:steering}};
}

async function rainViewerMetadata(){
 const response=await fetch(RAINVIEWER_META,{headers:{Accept:'application/json'},cf:{cacheTtl:120,cacheEverything:true}});if(!response.ok)throw new Error(`RainViewer Metadata HTTP ${response.status}`);const data=await response.json(),host=safeRainViewerHost(data?.host),normalise=rows=>(Array.isArray(rows)?rows:[]).map(row=>({time:Number(row?.time),path:safeRainViewerPath(row?.path)})).filter(row=>Number.isFinite(row.time)&&row.path).sort((a,b)=>a.time-b.time);
 const past=normalise(data?.radar?.past).filter(frame=>frame.time<=Math.floor(Date.now()/1000)).slice(-12);
 if(!host||!past.length)throw new Error('RainViewer liefert aktuell keine nutzbaren Radarframes.');
 return{host,generated:Number(data?.generated)||undefined,radar:{past,nowcast:[]},coverage:'RainViewer-Radarbeobachtungen',historyMinutes:120,forecastMinutes:0};
}
function safeRainViewerHost(value){try{const url=new URL(String(value||''));const host=url.hostname.toLowerCase();if(url.protocol!=='https:'||!(host==='rainviewer.com'||host.endsWith('.rainviewer.com')))return'';return url.origin}catch{return''}}
function safeRainViewerPath(value){const path=String(value||'');return /^\/[A-Za-z0-9._/-]+$/.test(path)&&!path.includes('..')&&!path.includes('//')?path:''}
function tileCoordinates(url,maxZoom=14){const z=Number(url.searchParams.get('z')),x=Number(url.searchParams.get('x')),y=Number(url.searchParams.get('y')),limit=Number.isInteger(z)&&z>=0&&z<=maxZoom?2**z:0;if(!limit||!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=limit||y>=limit)return null;return{z,x,y}}
async function rainViewerTileResponse(request){const url=new URL(request.url),time=Math.round(Number(url.searchParams.get('time'))),tile=tileCoordinates(url,7);if(!Number.isFinite(time)||time<Math.floor(Date.now()/1000)-2*3600||time>Math.floor(Date.now()/1000)||!tile)return json({error:'Ungültige RainViewer-Kachelanforderung.',version:WORKER_VERSION},400,{'cache-control':'no-store'});const meta=await rainViewerMetadata(),frame=meta.radar.past.find(row=>Math.round(Number(row.time))===time),host=safeRainViewerHost(meta.host),path=safeRainViewerPath(frame?.path);if(!frame||!host||!path)return json({error:'RainViewer-Frame ist nicht mehr im bestätigten Produktkatalog.',version:WORKER_VERSION},404,{'cache-control':'no-store'});const upstream=await fetch(`${host}${path}/256/${tile.z}/${tile.x}/${tile.y}/2/1_1.png`,{headers:{Accept:'image/png,*/*'},cf:{cacheTtl:300,cacheEverything:true}});if(!upstream.ok)return json({error:`RainViewer-Kachel HTTP ${upstream.status}`,version:WORKER_VERSION},upstream.status,{'cache-control':'no-store'});return new Response(upstream.body,{status:200,headers:{'content-type':upstream.headers.get('content-type')||'image/png','cache-control':'public, max-age=300, stale-while-revalidate=120','access-control-allow-origin':'*','x-mid-source':'RainViewer tile via MID','x-mid-worker-version':WORKER_VERSION}})}
const OPENFREEMAP_VECTOR_ROOT='https://tiles.openfreemap.org/planet/latest/';
const OPENFREEMAP_GLYPH_ROOT='https://tiles.openfreemap.org/fonts/';
async function openFreeMapVectorTileResponse(request){const url=new URL(request.url),tile=tileCoordinates(url,14);if(!tile)return json({error:'Ungültige Kartenbasis-Kachelanforderung.',version:WORKER_VERSION},400,{'cache-control':'no-store'});const upstream=await fetch(`${OPENFREEMAP_VECTOR_ROOT}${tile.z}/${tile.x}/${tile.y}.pbf`,{headers:{Accept:'application/x-protobuf,application/vnd.mapbox-vector-tile,*/*'},cf:{cacheTtl:86400,cacheEverything:true}});if(!upstream.ok)return json({error:`OpenFreeMap-Kachel HTTP ${upstream.status}`,version:WORKER_VERSION},upstream.status,{'cache-control':'no-store'});return new Response(upstream.body,{status:200,headers:{'content-type':upstream.headers.get('content-type')||'application/x-protobuf','cache-control':'public, max-age=86400, stale-while-revalidate=604800','access-control-allow-origin':'*','x-mid-source':'OpenFreeMap vector tile via MID','x-mid-worker-version':WORKER_VERSION}})}
async function openFreeMapGlyphResponse(request){const url=new URL(request.url),fontstack=String(url.searchParams.get('fontstack')||''),range=String(url.searchParams.get('range')||'');if(!fontstack||fontstack.length>120||!/^[A-Za-z0-9 _.,-]+$/.test(fontstack)||!/^\d{1,5}-\d{1,5}$/.test(range))return json({error:'Ungültige Kartenbasis-Schriftanforderung.',version:WORKER_VERSION},400,{'cache-control':'no-store'});const upstream=await fetch(`${OPENFREEMAP_GLYPH_ROOT}${encodeURIComponent(fontstack)}/${range}.pbf`,{headers:{Accept:'application/x-protobuf,*/*'},cf:{cacheTtl:604800,cacheEverything:true}});if(!upstream.ok)return json({error:`OpenFreeMap-Glyph HTTP ${upstream.status}`,version:WORKER_VERSION},upstream.status,{'cache-control':'no-store'});return new Response(upstream.body,{status:200,headers:{'content-type':upstream.headers.get('content-type')||'application/x-protobuf','cache-control':'public, max-age=604800, stale-while-revalidate=2592000','access-control-allow-origin':'*','x-mid-source':'OpenFreeMap glyph via MID','x-mid-worker-version':WORKER_VERSION}})}


function coherentDisplayRate(frame){const center=validRadarRate(frame?.center)??0,nearby=validRadarRate(frame?.nearby)??0;if(center>=120&&nearby<Math.max(8,center*.12))return{rate:Math.max(nearby,50),raw:center,uncertain:true};return{rate:center,raw:center,uncertain:center>=50}}
function contiguousWetEvent(future,firstIndex,wet){const event=[];let dryCount=0;for(let i=firstIndex;i<future.length;i++){const frame=future[i];if(wet(frame)){event.push(frame);dryCount=0}else if(event.length&&++dryCount>1)break}return event}
function radarFrameEnd(frames,index){const current=Number(frames[index]?.time),next=Number(frames[index+1]?.time),previous=Number(frames[index-1]?.time),forward=next-current,backward=current-previous,step=Number.isFinite(forward)&&forward>0&&forward<=30*60000?forward:Number.isFinite(backward)&&backward>0&&backward<=30*60000?backward:5*60000;return current+step}
function ongoingWetEnd(future,wet,observedTime){if(!future.length)return{};let firstDryTime,consecutiveDry=0,lastWetTime=observedTime;
 for(const frame of future){if(frame.dataAvailable===false)continue;if(wet(frame)){lastWetTime=frame.time;firstDryTime=undefined;consecutiveDry=0;continue}if(firstDryTime===undefined)firstDryTime=frame.time;consecutiveDry++;if(consecutiveDry>=2)return{endAt:firstDryTime,endMinutes:Math.max(5,Math.round((firstDryTime-observedTime)/60000)),endOpenEnded:false}}
 if(firstDryTime!==undefined)return{endAt:firstDryTime,endMinutes:Math.max(5,Math.round((firstDryTime-observedTime)/60000)),endOpenEnded:false,endUncertain:true};
 const horizon=future.at(-1)?.time;return Number.isFinite(horizon)?{endAt:horizon,endMinutes:Math.max(5,Math.round((horizon-observedTime)/60000)),endOpenEnded:true}:{}
}
function seasonalEchoProfile(lat,atMs=Date.now(),context={}){
 const date=new Date(atMs),month=date.getUTCMonth()+1,north=lat>=0,winterCalendar=north?(month>=10||month<=3):(month>=4&&month<=9),transitionCalendar=north?[4,9].includes(month):[3,10].includes(month),wetBulb=Number(context.wetBulb),temperature=Number(context.temperature),snowfall=Number(context.snowfall),code=Number(context.weatherCode),frozenSignal=(Number.isFinite(wetBulb)&&wetBulb<=2.5)||(Number.isFinite(temperature)&&temperature<=1.5)||snowfall>0||[71,73,75,77,85,86].includes(code);
 const mode=frozenSignal||winterCalendar?'winter-sensitive':transitionCalendar?'transition':'summer-filter';
 const siteThreshold=mode==='winter-sensitive'?.025:mode==='transition'?.04:.06,nearbyThreshold=mode==='winter-sensitive'?.09:mode==='transition'?.14:.20,motionThreshold=mode==='winter-sensitive'?.045:mode==='transition'?.065:.09,anchorThreshold=mode==='winter-sensitive'?.06:mode==='transition'?.09:.13;
 return{mode,siteThreshold,nearbyThreshold,motionThreshold,anchorThreshold,calendarHalf:winterCalendar?'winter':'summer',wetBulb:Number.isFinite(wetBulb)?wetBulb:undefined,temperature:Number.isFinite(temperature)?temperature:undefined,snowfall:Number.isFinite(snowfall)?snowfall:undefined,weatherCode:Number.isFinite(code)?code:undefined,label:mode==='winter-sensitive'?'winterlich empfindliche Echobewertung':mode==='transition'?'Übergangsprofil':'sommerliche Schwachecho-Filterung'};
}
async function radarMeteorologicalContext(lat,lon){
 const profileLevels=[950,925,900,850,800,700,600,500,400,300],profileVariables=profileLevels.flatMap(level=>[`wind_speed_${level}hPa`,`wind_direction_${level}hPa`,`cloud_cover_${level}hPa`,`relative_humidity_${level}hPa`,`geopotential_height_${level}hPa`]),url=new URL(OPEN_METEO_FORECAST);url.searchParams.set('latitude',String(lat));url.searchParams.set('longitude',String(lon));url.searchParams.set('hourly',['temperature_2m','wet_bulb_temperature_2m','snowfall','weather_code','cape',...profileVariables].join(','));url.searchParams.set('past_hours','2');url.searchParams.set('forecast_hours','4');url.searchParams.set('timezone','GMT');url.searchParams.set('wind_speed_unit','kmh');url.searchParams.set('cell_selection','nearest');
 const data=await fetchJson(url.toString()),hourly=data?.hourly??{},times=Array.isArray(hourly.time)?hourly.time:[];if(!times.length)return{};const now=Date.now(),index=times.reduce((best,value,i)=>{const epoch=Date.parse(`${String(value).replace(/Z$/,'')}Z`),delta=Math.abs(epoch-now);return delta<best.delta?{index:i,delta}:best},{index:0,delta:Infinity}).index,read=name=>number(hourly?.[name]?.[index]);return{observedAt:safeDate(`${String(times[index]).replace(/Z$/,'')}Z`),temperature:read('temperature_2m'),wetBulb:read('wet_bulb_temperature_2m'),snowfall:read('snowfall'),weatherCode:read('weather_code'),cape:read('cape'),levels:profileLevels.map(level=>({level,speed:read(`wind_speed_${level}hPa`),directionFrom:read(`wind_direction_${level}hPa`),cloud:read(`cloud_cover_${level}hPa`),humidity:read(`relative_humidity_${level}hPa`),height:read(`geopotential_height_${level}hPa`)})).filter(row=>Number.isFinite(row.speed)&&Number.isFinite(row.directionFrom))};
}
function vectorFromTowards(direction,speed){const rad=direction*Math.PI/180;return{east:Math.sin(rad)*speed,north:Math.cos(rad)*speed}}
function directionFromVector(east,north){return(Math.atan2(east,north)*180/Math.PI+360)%360}
function angularDifference(a,b){const difference=Math.abs((((a-b)+540)%360)-180);return difference}
function steeringMotionFromContext(context,peakRate=0){
 const levels=Array.isArray(context?.levels)?context.levels.filter(row=>Number.isFinite(Number(row?.speed))&&Number.isFinite(Number(row?.directionFrom))):[];if(levels.length<2)return{};const convective=Number(context?.cape)>=300||Number(peakRate)>=8||[95,96,97,99].includes(Number(context?.weatherCode));
 const weighted=levels.map(row=>{const cloud=clamp(Number(row.cloud)||0,0,100),humidity=clamp(Number(row.humidity)||0,0,100),cloudSignal=clamp((cloud-20)/80,0,1),humiditySignal=clamp((humidity-72)/28,0,1),convectiveBoost=convective&&Number(row.level)<=700&&Number(row.level)>=400 ? .18 : 0,weight=Math.max(0,cloudSignal*.72+humiditySignal*.28+convectiveBoost);return{...row,cloud,humidity,weight}}),cloudRows=weighted.filter(row=>row.weight>=.16),profileRows=cloudRows.length>=2?cloudRows:weighted.map(row=>({...row,weight:Math.max(.04,({950:.05,925:.08,900:.10,850:.18,800:.18,700:.17,600:.10,500:.08,400:.04,300:.02}[row.level]||.03))}));
 let east=0,north=0,total=0,cloudWeighted=0,pressureWeighted=0;const directions=[];for(const row of profileRows){const weight=Number(row.weight)||0;if(weight<=0)continue;const towards=(Number(row.directionFrom)+180)%360,vector=vectorFromTowards(towards,Number(row.speed));east+=vector.east*weight;north+=vector.north*weight;total+=weight;cloudWeighted+=Number(row.cloud||0)*weight;pressureWeighted+=Number(row.level)*weight;directions.push(towards)}if(total<=0)return{};east/=total;north/=total;const speed=Math.hypot(east,north),direction=directionFromVector(east,north),spread=directions.length?directions.reduce((sum,value)=>sum+angularDifference(value,direction),0)/directions.length:180;if(!Number.isFinite(speed)||speed<2)return{};const cloudCenter=pressureWeighted/total,cloudActive=cloudRows.length>=2,activeLevels=(cloudActive?cloudRows:profileRows).map(row=>Number(row.level)).filter(Number.isFinite),cloudBase=activeLevels.length?Math.max(...activeLevels):undefined,cloudTop=activeLevels.length?Math.min(...activeLevels):undefined,coverage=cloudWeighted/total;return{motionDirectionDeg:Number(direction.toFixed(1)),motionSpeedKmh:Number(speed.toFixed(1)),motionConfidence:cloudActive&&profileRows.length>=3&&spread<=42?'medium':'low',motionSource:cloudActive?'cloud-weighted-vertical-steering':'vertical-steering-fallback',motionFit:Number(Math.max(0,1-spread/180).toFixed(2)),motionDirectionConvention:'towards',steeringLevels:activeLevels,steeringSpreadDeg:Number(spread.toFixed(1)),steeringCloudCenterHpa:Number(cloudCenter.toFixed(0)),steeringCloudBaseHpa:cloudBase,steeringCloudTopHpa:cloudTop,steeringCloudCoverage:Number(coverage.toFixed(0)),steeringProfileMode:cloudActive?'cloud-weighted':'fallback'};
}
function blendMotionVectors(primary,secondary,primaryWeight=.72){const a=vectorFromTowards(Number(primary.motionDirectionDeg),Number(primary.motionSpeedKmh)),b=vectorFromTowards(Number(secondary.motionDirectionDeg),Number(secondary.motionSpeedKmh)),east=a.east*primaryWeight+b.east*(1-primaryWeight),north=a.north*primaryWeight+b.north*(1-primaryWeight),speed=Math.hypot(east,north);return{motionDirectionDeg:Number(directionFromVector(east,north).toFixed(1)),motionSpeedKmh:Number(speed.toFixed(1))}}
function hybridRadarMotion(radar,steering,konrad){
 const valid=value=>Number.isFinite(Number(value?.motionDirectionDeg))&&Number.isFinite(Number(value?.motionSpeedKmh))&&Number(value.motionSpeedKmh)>=2;
 const radarValid=valid(radar),steeringValid=valid(steering),konradValid=valid(konrad);
 const steeringMeta=steeringValid?{steeringDirectionDeg:steering.motionDirectionDeg,steeringSpeedKmh:steering.motionSpeedKmh,steeringCloudCenterHpa:steering.steeringCloudCenterHpa,steeringCloudBaseHpa:steering.steeringCloudBaseHpa,steeringCloudTopHpa:steering.steeringCloudTopHpa,steeringCloudCoverage:steering.steeringCloudCoverage,steeringProfileMode:steering.steeringProfileMode,steeringSpreadDeg:steering.steeringSpreadDeg,steeringLevels:steering.steeringLevels}:{};
 if(radarValid){
  let result={...radar,...steeringMeta};
  if(konradValid&&angularDifference(radar.motionDirectionDeg,konrad.motionDirectionDeg)<=55)result={...result,...blendMotionVectors(radar,konrad,.72),motionConfidence:radar.motionConfidence==='high'?'high':'medium',motionSource:`${radar.motionSource}+KONRAD3D`,...steeringMeta};
  if(steeringValid){
   const difference=angularDifference(result.motionDirectionDeg,steering.motionDirectionDeg);
   if(difference<=65)result={...result,...blendMotionVectors(result,steering,.78),motionConfidence:result.motionConfidence==='high'?'high':'medium',motionSource:`${result.motionSource}+Schwerpunktströmung`,...steeringMeta};
   else if(difference>=125&&result.motionConfidence==='low'&&konradValid)result={...konrad,motionConfidence:'medium',motionSource:'KONRAD3D statt widersprüchlicher Radarverschiebung',...steeringMeta};
  }
  return result;
 }
 if(konradValid){
  if(steeringValid&&angularDifference(konrad.motionDirectionDeg,steering.motionDirectionDeg)<=70)return{...konrad,...blendMotionVectors(konrad,steering,.72),motionConfidence:'medium',motionSource:'KONRAD3D+Schwerpunktströmung',...steeringMeta};
  return{...konrad,motionConfidence:'medium',motionSource:'KONRAD3D-Zellverlagerung',...steeringMeta};
 }
 if(steeringValid)return{...steering,motionConfidence:steering.motionConfidence||'low',...steeringMeta};
 return{};
}
function radarMotionFromFrames(frames){
 const usable=frames.filter(frame=>!frame.future&&Number.isFinite(frame.time)&&Number.isFinite(frame.centroidEastKm)&&Number.isFinite(frame.centroidNorthKm)&&Number(frame.precipMass)>=3).sort((a,b)=>a.time-b.time);if(usable.length<2)return{};
 const first=usable[0],last=usable.at(-1),spanHours=(last.time-first.time)/3600000;if(!Number.isFinite(spanHours)||spanHours<1/6)return{};
 const weightedMean=(key)=>usable.reduce((sum,frame)=>sum+Number(frame[key]||0)*Math.max(1,Math.sqrt(Number(frame.precipMass)||1)),0)/usable.reduce((sum,frame)=>sum+Math.max(1,Math.sqrt(Number(frame.precipMass)||1)),0);
 const meanTime=usable.reduce((sum,frame)=>sum+frame.time,0)/usable.length,meanEast=weightedMean('centroidEastKm'),meanNorth=weightedMean('centroidNorthKm');
 let covEast=0,covNorth=0,varTime=0;
 for(const frame of usable){const weight=Math.max(1,Math.sqrt(Number(frame.precipMass)||1)),dt=(frame.time-meanTime)/3600000;varTime+=weight*dt*dt;covEast+=weight*dt*(Number(frame.centroidEastKm)-meanEast);covNorth+=weight*dt*(Number(frame.centroidNorthKm)-meanNorth)}
 if(varTime<=0)return{};
 const eastPerHour=covEast/varTime,northPerHour=covNorth/varTime,speed=Math.hypot(eastPerHour,northPerHour),distance=speed*spanHours;
 if(!Number.isFinite(speed)||speed<2||speed>160||distance<1)return{};
 const residualRatio=(()=>{let sse=0,sst=0;for(const frame of usable){const weight=Math.max(1,Math.sqrt(Number(frame.precipMass)||1)),dt=(frame.time-meanTime)/3600000,predEast=meanEast+eastPerHour*dt,predNorth=meanNorth+northPerHour*dt;sse+=weight*((Number(frame.centroidEastKm)-predEast)**2+(Number(frame.centroidNorthKm)-predNorth)**2);sst+=weight*((Number(frame.centroidEastKm)-meanEast)**2+(Number(frame.centroidNorthKm)-meanNorth)**2)}return sst>0?Math.max(0,Math.min(1,1-sse/sst)):0})();
 const direction=(Math.atan2(eastPerHour,northPerHour)*180/Math.PI+360)%360,confidence=usable.length>=5&&distance>=5&&residualRatio>=.55?'high':usable.length>=3&&distance>=2.5&&residualRatio>=.3?'medium':'low';
 return{motionDirectionDeg:Number(direction.toFixed(1)),motionSpeedKmh:Number(speed.toFixed(1)),motionConfidence:confidence,motionSource:'radar-centroid-regression',motionFrameCount:usable.length,motionFit:Number(residualRatio.toFixed(2)),motionDirectionConvention:'towards'}
}
function radarSiteIntervals(frames,wet){
 const intervals=[];let active=null;
 for(let index=0;index<frames.length;index++){
  const frame=frames[index];if(frame.dataAvailable===false)continue;const isWet=wet(frame),frameEnd=radarFrameEnd(frames,index),rate=coherentDisplayRate(frame).rate,amount=rate*Math.max(1,(frameEnd-frame.time)/60000)/60;
  if(isWet){
   if(!active)active={startAt:frame.time,endAt:frameEnd,peakRate:rate,frameCount:1,amountMm:amount};
   else if(frame.time-active.endAt<=7.5*60000){active.endAt=frameEnd;active.peakRate=Math.max(active.peakRate,rate);active.frameCount++;active.amountMm+=amount}
   else{intervals.push(active);active={startAt:frame.time,endAt:frameEnd,peakRate:rate,frameCount:1,amountMm:amount}}
  }else if(active){intervals.push(active);active=null}
 }
 if(active)intervals.push(active);
 return intervals.map(item=>({startAt:new Date(item.startAt).toISOString(),endAt:new Date(item.endAt).toISOString(),peakRate:Number(item.peakRate.toFixed(3)),frameCount:item.frameCount,amountMm:Number(item.amountMm.toFixed(3))}));
}
function radarResultFromFrames(source,provider,quality,frames,license,options={}){
 frames=frames.filter(x=>Number.isFinite(x.time)).sort((a,b)=>a.time-b.time);const echoProfile=options.echoProfile||seasonalEchoProfile(Number(options.latitude)||50,Date.now(),options.meteorologicalContext||{}),siteThreshold=Number(echoProfile.siteThreshold)||.05,nearbyThreshold=Number(echoProfile.nearbyThreshold)||.18,observed=frames.filter(x=>!x.future&&x.dataAvailable!==false),latestObserved=observed.at(-1)||frames.find(x=>x.dataAvailable!==false),future=frames.filter(x=>x.future),siteWet=x=>x.dataAvailable!==false&&Number(x.center)>=siteThreshold,nearbyWet=x=>x.dataAvailable!==false&&Number(x.nearby)>=nearbyThreshold;let radarProbability=5,arrivalMinutes,endMinutes,arrivalStartAt,arrivalEndAt,endAt,endOpenEnded=false,endUncertain=false,arrivalKind,peakRate=0,rateUncertain=false,summary='Kein relevantes Radarecho am Standort.';
 const current=coherentDisplayRate(latestObserved),siteIntervals=radarSiteIntervals(future,siteWet),firstInterval=siteIntervals[0],lastInterval=siteIntervals.at(-1),interruptionMinutes=siteIntervals.length>1?siteIntervals.slice(1).reduce((sum,item,index)=>sum+Math.max(0,Math.round((Date.parse(item.startAt)-Date.parse(siteIntervals[index].endAt))/60000)),0):0,nearestWetKm=frames.reduce((best,frame)=>Number.isFinite(Number(frame.nearestWetKm))?Math.min(best,Number(frame.nearestWetKm)):best,Infinity);
 if(current.rate>=siteThreshold){radarProbability=98;arrivalMinutes=0;arrivalKind='site';peakRate=Math.max(current.rate,...siteIntervals.map(item=>item.peakRate));rateUncertain=current.uncertain;const ending=ongoingWetEnd(future,siteWet,latestObserved.time);endAt=lastInterval?.endAt||(ending.endAt?new Date(ending.endAt).toISOString():undefined);endMinutes=endAt?Math.max(0,Math.round((Date.parse(endAt)-latestObserved.time)/60000)):ending.endMinutes;endOpenEnded=Boolean(ending.endOpenEnded);endUncertain=Boolean(ending.endUncertain);summary=`Niederschlag am Standort erkannt: ${radarRateLabel(current.rate)}.`}
 else if(firstInterval){arrivalMinutes=Math.max(0,Math.round((Date.parse(firstInterval.startAt)-latestObserved.time)/60000));arrivalKind='site';arrivalStartAt=firstInterval.startAt;arrivalEndAt=firstInterval.endAt;endAt=lastInterval?.endAt;endMinutes=endAt?Math.max(arrivalMinutes,Math.round((Date.parse(endAt)-latestObserved.time)/60000)):undefined;peakRate=Math.max(...siteIntervals.map(item=>item.peakRate));rateUncertain=future.filter(siteWet).map(coherentDisplayRate).some(x=>x.uncertain);const persistence=Math.min(1,siteIntervals.reduce((sum,item)=>sum+item.frameCount,0)/3);radarProbability=clamp(Math.round(78+18*persistence-arrivalMinutes*.25),42,96);summary=siteIntervals.length>1?`Mehrphasiger Standorttreffer mit ${siteIntervals.length} Niederschlagsabschnitten bis +${endMinutes} Minuten.`:`Radarecho erreicht den Standort voraussichtlich in etwa ${arrivalMinutes} Minuten · ${radarRateLabel(peakRate)}.`}
 else{const nearbyFrame=[...future,...observed.slice(-2)].find(nearbyWet);if(nearbyFrame){peakRate=validRadarRate(nearbyFrame.nearby)??0;rateUncertain=true;radarProbability=clamp(Math.round(18+Math.min(20,peakRate*2)),12,42);arrivalKind='nearby';summary=`Niederschlagsfeld${Number.isFinite(Number(nearbyFrame.nearestWetKm))?` etwa ${Number(nearbyFrame.nearestWetKm).toFixed(1)} km entfernt`: ' in der Umgebung'}; im direkten DWD-RV-Punkt-Nowcast kein Standorttreffer.`}else if(observed.length>=2&&Number(observed.at(-2).center)>=siteThreshold){radarProbability=12;summary='Das Radarecho hat den Standort zuletzt verlassen; kurzfristig nur geringes Wiederholungsrisiko.'}}
 const motion=radarMotionFromFrames(frames.filter(frame=>frame.dataAvailable!==false)),nowcastSeries=frames.map(frame=>{const available=frame.dataAvailable!==false,rate=available?Number(coherentDisplayRate(frame).rate.toFixed(3)):0,nearbyRate=available?Number((validRadarRate(frame.nearby)??0).toFixed(3)):0;return{time:new Date(frame.time).toISOString(),intervalStartAt:frame.intervalStartAt,intervalEndAt:frame.intervalEndAt,rate,nearbyRate,nearestWetKm:Number.isFinite(Number(frame.nearestWetKm))?Number(frame.nearestWetKm):undefined,siteSupport:Number.isFinite(Number(frame.siteSupport))?Number(frame.siteSupport):undefined,hitClass:!available?'missing':rate>=siteThreshold?'site':nearbyRate>=nearbyThreshold?'nearby':'dry',dataAvailable:available,future:Boolean(frame.future)}}),latestAnchors=Array.isArray(latestObserved?.motionAnchors)?latestObserved.motionAnchors:[];return{source,provider,quality,radarProbability,currentRate:current.rate,seasonalEchoProfile:echoProfile.mode,seasonalEchoLabel:echoProfile.label,siteEchoThreshold:siteThreshold,nearbyEchoThreshold:nearbyThreshold,rawCurrentRate:current.raw,peakRate,rateApproximate:Boolean(options.rateApproximate),rateUncertain,arrivalMinutes,endMinutes,arrivalKind,arrivalStartAt,arrivalEndAt,endAt,endOpenEnded,endUncertain,siteIntervals,interrupted:siteIntervals.length>1,interruptionMinutes,nearestWetKm:Number.isFinite(nearestWetKm)?Number(nearestWetKm.toFixed(2)):undefined,observedAt:latestObserved?new Date(latestObserved.time).toISOString():undefined,summary,coverage:true,license,nowcastSeries,motionAnchors:latestAnchors,...motion,diagnostics:{frames:frames.length,observedFrames:observed.length,futureFrames:future.length,siteIntervalCount:siteIntervals.length,interruptionMinutes,latestNearbyRate:Number(latestObserved?.nearby||0),nearestWetKm:Number.isFinite(nearestWetKm)?nearestWetKm:undefined,rawCurrentRate:current.raw,seasonalEchoProfile:echoProfile.mode,siteEchoThreshold:siteThreshold,nearbyEchoThreshold:nearbyThreshold,motionFrameCount:motion.motionFrameCount||0,motionAnchorCount:latestAnchors.length}};
}
async function mrmsRadarNowcast(lat,lon,env){const endpoint=adapterEndpoint(env,'MID_NOAA_MRMS_POINT_ENDPOINT');if(!endpoint)return null;endpoint.searchParams.set('lat',String(lat));endpoint.searchParams.set('lon',String(lon));endpoint.searchParams.set('history_minutes','90');endpoint.searchParams.set('source','noaa-mrms');const token=String(env?.MID_NOAA_MRMS_TOKEN||'').trim(),headers={Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`};if(token)headers.Authorization=`Bearer ${token}`;const response=await fetchWithDeadline(endpoint.toString(),{headers},10000);if(!response.ok)throw new Error(`NOAA MRMS Adapter HTTP ${response.status}`);const raw=await response.json(),data=raw?.data&&typeof raw.data==='object'?raw.data:raw;if(!data||typeof data!=='object')throw new Error('NOAA MRMS Adapter ohne nutzbare Daten');return{...data,source:'mrms',provider:String(data.provider||'NOAA / NSSL MRMS'),quality:data.quality||'high',coverage:data.coverage!==false,license:data.license||'NOAA/NWS public data'}}

async function radarNowcastForPoint(lat,lon,country='',stage='all',fast=false,env){
 const errors=[],countryCode=String(country||'').toUpperCase(),dwdExpected=dwdRadarApplies(lat,lon,country),operaExpected=operaRadarApplies(lat,lon),dwdOnly=stage==='dwd',rainViewerOnly=stage==='rainviewer';
 if(!rainViewerOnly&&dwdExpected){try{return await dwdRadarNowcast(lat,lon,fast,directCountryCode(country)==='DE'?Infinity:dwdRadarDryLeadMinutes(lat,lon))}catch(error){errors.push(`DWD: ${'Wetterquelle vorübergehend nicht verfügbar.'}`)}}
 // Das echte OPERA-CIRRUS-HDF5 wird im Frontend strikt zwischen der DWD-Stufe
 // und der RainViewer-Stufe dekodiert und für die Niederschlagswahrscheinlichkeit ausgewertet.
 if(!dwdOnly&&countryCode==='US'&&adapterEndpoint(env,'MID_NOAA_MRMS_POINT_ENDPOINT'))try{const mrms=await mrmsRadarNowcast(lat,lon,env);if(mrms)return{...mrms,diagnostics:{...(mrms.diagnostics||{}),requestedStage:stage,regionalPrimary:'NOAA MRMS'}}}catch(error){errors.push(`MRMS: ${'Wetterquelle vorübergehend nicht verfügbar.'}`)}
 if(!dwdOnly&&rainViewerUseApproved(env))try{const rainViewer=await rainViewerRadarNowcast(lat,lon);return{...rainViewer,diagnostics:{...(rainViewer.diagnostics||{}),requestedStage:stage,fallbackAfter:dwdExpected?'DWD und OPERA CIRRUS':countryCode==='US'&&adapterEndpoint(env,'MID_NOAA_MRMS_POINT_ENDPOINT')?'NOAA MRMS':operaExpected?'OPERA CIRRUS':undefined}}}catch(error){errors.push(`RainViewer: ${'Wetterquelle vorübergehend nicht verfügbar.'}`)}
 const expectedSource=dwdExpected?'DWD-RV / EUMETNET OPERA CIRRUS':operaExpected?'EUMETNET OPERA CIRRUS':undefined;
 return{source:'model',provider:'Open-Meteo Best Match',quality:'low',radarProbability:0,currentRate:0,summary:expectedSource?'Radarabdeckung ist für den Standort grundsätzlich vorhanden, die externe Radarauswertung war vorübergehend nicht abrufbar.':'Für den Standort ist derzeit keine verwertbare Radarabdeckung verfügbar.',coverage:false,coverageExpected:Boolean(expectedSource),temporaryUnavailable:Boolean(expectedSource),expectedSource,diagnostics:{errors,requestedStage:stage}};
}



// Separate official point forecast. It must not enter the radar observation pipeline.
async function geoSphereIncaPrecipitation(lat,lon,now=Date.now()){
 const source='GeoSphere Austria · INCA';
 const unavailable={available:false,source,license:'CC BY 4.0'};
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat<46||lat>49.2||lon<9||lon>17.3)return unavailable;
 const url=new URL('https://dataset.api.hub.geosphere.at/v1/timeseries/forecast/nowcast-v1-15min-1km');
 url.search=new URLSearchParams({lat_lon:`${lat.toFixed(3)},${lon.toFixed(3)}`,parameters:'rr',output_format:'geojson'});
 const response=await fetchWithDeadline(url.toString(),{headers:{Accept:'application/json'},cf:{cacheTtl:120,cacheEverything:true}},7000);
 if(!response.ok)return unavailable;
 const data=await response.json();
 const parseUtc=value=>typeof value==='string'&&/(?:Z|\+00:00)$/.test(value)?Date.parse(value):NaN;
 const run=parseUtc(data?.reference_time);
 const feature=data?.features?.[0];
 const coordinates=feature?.geometry?.coordinates;
 const rr=feature?.properties?.parameters?.rr,times=data?.timestamps;
 if(data?.type!=='FeatureCollection'||data.features?.length!==1||feature?.geometry?.type!=='Point'||
    !Array.isArray(coordinates)||coordinates.length!==2||!coordinates.every(Number.isFinite)||
    Math.hypot((coordinates[0]-lon)*Math.cos(lat*Math.PI/180),coordinates[1]-lat)>.018||
    !Number.isFinite(run)||run>now+60_000||run<now-60*60_000||
    rr?.unit!=='kg m-2'||!Array.isArray(rr.data)||!Array.isArray(times)||
    times.length!==rr.data.length||times.length>13)return unavailable;
 const forecast=[];
 let previous=run;
 for(let i=0;i<times.length;i++){
  const valid=parseUtc(times[i]),amount=rr.data[i],lead=valid-run;
  if(!Number.isFinite(valid)||valid<=previous||lead>3*60*60_000||lead%900_000!==0||
     (amount!==null&&(!Number.isFinite(amount)||amount<0)))return unavailable;
  previous=valid;
  if(valid>now)forecast.push({validAt:new Date(valid).toISOString(),amountMm:amount});
 }
 if(!forecast.some(row=>row.amountMm!==null))return unavailable;
 return {available:true,source,license:'CC BY 4.0',kind:'forecast',run:new Date(run).toISOString(),
  resolutionKm:1,stepMinutes:15,unit:'mm',forecast};
}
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
function lightningNumber(properties,pattern){for(const[key,value]of Object.entries(properties||{}))if(pattern.test(key)&&number(value)!==undefined)return number(value);return undefined}
async function dwdLightningPoints(lat,lon){
 const latSpan=2.1,lonSpan=2.1/Math.max(.28,Math.cos(lat*Math.PI/180)),bbox=[lon-lonSpan,lat-latSpan,lon+lonSpan,lat+latSpan].map(value=>value.toFixed(5)).join(','),errors=[],successful=[];
 const layers=['dwd:Accumulated_Flash_Geometry','dwd:Accumulated_Flash_Area'];
 for(const base of[DWD_WFS_PRIMARY,DWD_WFS_BACKUP])for(const version of['2.0.0','1.0.0'])for(const layer of layers){try{const url=new URL(base);url.searchParams.set('service','WFS');url.searchParams.set('version',version);url.searchParams.set('request','GetFeature');url.searchParams.set(version==='2.0.0'?'typeNames':'typeName',layer);url.searchParams.set('outputFormat','application/json');url.searchParams.set('srsName','EPSG:4326');url.searchParams.set(version==='2.0.0'?'count':'maxFeatures','750');url.searchParams.set('bbox',`${bbox},EPSG:4326`);const response=await fetch(url.toString(),{headers:{Accept:'application/geo+json,application/json'},cf:{cacheTtl:120,cacheEverything:true}});if(!response.ok)throw new Error(`HTTP ${response.status}`);const data=await response.json(),features=Array.isArray(data?.features)?data.features:[],points=[];successful.push(`${new URL(base).hostname}/${version}/${layer}`);
   for(const feature of features){const centre=geometryCentre(feature.geometry);if(!centre)continue;const properties=feature.properties||{},observedAt=lightningTimestamp(feature),count=lightningNumber(properties,/(count|anzahl|flash|stroke|density|number)/i),intensity=lightningNumber(properties,/(intensity|current|amplitude|strength)/i);points.push({id:String(feature.id||`${centre.lat.toFixed(5)}:${centre.lon.toFixed(5)}:${points.length}`),lat:centre.lat,lon:centre.lon,observedAt,count,intensity})}
   if(points.length)return{available:true,empty:false,points:points.slice(0,750),provider:'DWD NowCastMIX',sourceLayer:layer,observedAt:points.map(point=>point.observedAt).filter(Boolean).sort().at(-1),coverage:'Deutschland · DWD-WFS-Blitzgeometrien',diagnostics:{successful}};
  }catch(error){errors.push(`${new URL(base).hostname}/WFS ${version}/${layer}: ${'Wetterquelle vorübergehend nicht verfügbar.'}`)}}
 if(successful.length)return{available:true,empty:true,points:[],provider:'DWD NowCastMIX',sourceLayer:'DWD Accumulated Flash Geometry/Area',coverage:'Deutschland · DWD-WFS erreichbar; derzeit keine Objekte im Abfragegebiet',diagnostics:{successful,errors:errors.slice(-4)}};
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
 if(mtgLightningApplies(lat,lon))tasks.push(firstWmsCapabilities([EUMETSAT_WMS],'EUMETSAT Satellit').then(xml=>{capabilities.eumetsat=xml}).catch(error=>{result.errors.push(`EUMETSAT: ${'Wetterquelle vorübergehend nicht verfügbar.'}`)}));
 if(mtgLightningApplies(lat,lon))tasks.push(wmsCapabilitiesText(DWD_RADAR_WMS_WORKSPACE,'DWD Satellit').then(xml=>{capabilities.dwd=xml}).catch(()=>{}));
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
 {id:'met-nordic-ruc',label:'MET Nordic PP',apiIds:['metno_nordic','metno_nordic_pp'],metaIds:['metno_nordic_pp','metno_nordic'],bbox:[0,53,32,72],resolutionKm:1,rapidUpdate:true,native15:false,maxHours:60},
 {id:'ukv-ruc',label:'UKMO UKV / Seamless',apiIds:['ukmo_uk_deterministic_2km','ukmo_seamless'],metaIds:['ukmo_uk_deterministic_2km','ukmo_seamless'],bbox:[-12,48,4,62],resolutionKm:2,rapidUpdate:true,native15:false,maxHours:48,latencyHours:4},
 {id:'icon-d2',label:'DWD ICON-D2 15 min (Open-Meteo)',apiIds:['dwd_icon_d2','icon_d2'],metaIds:['dwd_icon_d2_15min','dwd_icon_d2','icon_d2'],bbox:[-6,43,26,58],resolutionKm:2,rapidUpdate:false,native15:true,maxHours:48},
 {id:'geosphere-arome',label:'GeoSphere AROME Austria',apiIds:['geosphere_arome_austria'],metaIds:['geosphere_arome_austria'],bbox:[8,45,18,50],resolutionKm:2.5,rapidUpdate:false,native15:false,maxHours:60,retired:true},
 {id:'dmi-harmonie',label:'DMI HARMONIE Europe',apiIds:['dmi_harmonie_arome_europe'],metaIds:['dmi_harmonie_arome_europe'],bbox:[-15,35,32,72],resolutionKm:2,rapidUpdate:false,native15:false,maxHours:60}
];
function precipitationPhaseGridCacheKey(lat,lon,roundedMs){return`${lat.toFixed(2)}:${lon.toFixed(2)}:${roundedMs}`}
function precipitationPhaseRateLimited(message){return /(?:request|rate|minute|minutes|429).*limit|limit.*(?:request|rate|minute|minutes)|too many requests/i.test(String(message||''))}
function precipitationPhaseStale(lat,lon,targetMs){
 const prefix=`${lat.toFixed(2)}:${lon.toFixed(2)}:`,now=Date.now(),candidates=[...precipitationPhaseGridCache.entries()].filter(([key,item])=>key.startsWith(prefix)&&item&&now-item.storedAt<=60*60000&&Math.abs(Date.parse(item.data?.frame?.time||'')-targetMs)<=45*60000).map(([,item])=>item).sort((a,b)=>Math.abs(Date.parse(a.data.frame.time)-targetMs)-Math.abs(Date.parse(b.data.frame.time)-targetMs));return candidates[0]?.data;
}
function rememberPrecipitationPhase(key,data){precipitationPhaseGridCache.set(key,{storedAt:Date.now(),data});if(precipitationPhaseGridCache.size>18){const oldest=[...precipitationPhaseGridCache.entries()].sort((a,b)=>a[1].storedAt-b[1].storedAt).slice(0,precipitationPhaseGridCache.size-18);for(const[item]of oldest)precipitationPhaseGridCache.delete(item)}}
function phaseModelApplies(model,lat,lon){if(model.retired||model.id==='geosphere-arome')return false;const[minLon,minLat,maxLon,maxLat]=model.bbox;return lon>=minLon&&lon<=maxLon&&lat>=minLat&&lat<=maxLat}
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
  const response=await fetch(input,{...init,redirect:budget?'manual':init.redirect,signal:controller.signal});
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
function phaseModelScore(model){const age=Math.max(0,Number(model.ageHours)||0)+Math.max(0,Number(model.latencyHours)||0),resolution=Math.max(.8,Number(model.resolutionKm)||8),rapid=Boolean(model.rapidUpdate),native15=Boolean(model.native15);return 100-age*15-Math.log2(resolution)*9+(rapid?12:0)+(native15?5:0)}
async function orderedPhaseModels(lat,lon){
 const candidates=RAPID_PHASE_MODELS.filter(model=>phaseModelApplies(model,lat,lon)),metas=(await Promise.all(candidates.map(phaseModelMetadata))).filter(Boolean).sort((a,b)=>phaseModelScore(b)-phaseModelScore(a));
 // Der Radar-Phasenlayer benötigt weiterhin ein räumliches JSON-Raster. Der direkte
 // DWD→Pages/R2→Worker-RUC-Punktpfad der Kurzfristfusion ersetzt dieses Flächenraster nicht.
 // Open-Meteo ICON-D2 15 min bleibt hier ein 3-stündlich aktualisierter Regionalfallback;
 // stündliche Rapid-Refresh-Priorität erhalten nur tatsächlich stündlich verfügbare Modelle.
 return metas;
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
  const shortlisted=coordinates.map((point,i)=>!phaseSourceByCell[i]&&phaseModelApplies(model,point.lat,point.lon)?i:null).filter(Number.isInteger);
  if(!shortlisted.length)continue;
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

/* MID Central Europe extreme-weather outlook across the complete ICON-D2 domain. */
const DACH_EXTREME_BOUNDS={south:43.18,west:-3.85,north:58,east:20.21};
const DACH_EXTREME_ANALYSIS_BOUNDS={south:43.45,west:-3.5,north:57.75,east:19.9};
const DACH_EXTREME_ROTATED_DOMAIN={west:-7.5,east:5.5,south:-6.3,north:8,poleLon:-170,poleLat:40};
const DACH_EXTREME_PERIOD_SPECS=[
 {id:'0-6',label:'0–6 h',startHour:0,endHour:6},
 {id:'6-12',label:'+6–12 h',startHour:6,endHour:12},
 {id:'12-24',label:'+12–24 h',startHour:12,endHour:24},
 {id:'24-48',label:'+24–48 h',startHour:24,endHour:48}
];
// Rain and snow use the DWD warning levels of src/dwdWarnings.ts. DWD has no level 1 for rain, and its
// level 1 for snow is any light snowfall: I1 therefore equals I2 there and never appears on its own.
const DACH_EXTREME_THRESHOLDS={
 probability:{bands:[{id:'P0',min:0,max:9,label:'unter 10 %'},{id:'P1',min:10,max:29,label:'10–29 %'},{id:'P2',min:30,max:59,label:'30–59 %'},{id:'P3',min:60,max:79,label:'60–79 %'},{id:'P4',min:80,max:100,label:'ab 80 %'}],overviewMin:40,hazardMin:10,extremeExceptionMin:5},
 intensity:{levels:[{id:1,label:'Wettergefahr'},{id:2,label:'markante Wettergefahr'},{id:3,label:'Unwetterpotenzial'},{id:4,label:'extremes Unwetterpotenzial'}]},
 rain:{unit:'mm',windows:[1,6,12,24],levels:[{intensity:1,values:{1:15,6:20,12:25,24:30}},{intensity:2,values:{1:15,6:20,12:25,24:30}},{intensity:3,values:{1:25,6:35,12:40,24:50}},{intensity:4,values:{1:40,6:60,12:70,24:80}}]},
 wind:{unit:'km/h',terrainBands:[{id:'lowland',label:'Tiefland',maxElevationM:599,levels:[70,90,110,140]},{id:'upland',label:'Mittelgebirge',maxElevationM:1199,levels:[80,100,125,155]},{id:'alpine',label:'Hochlagen',maxElevationM:null,levels:[90,110,140,170]}]},
 snow:{unit:'cm',windows:[6,12,24],mountainAboveM:800,terrainMultipliers:{lowland:1,upland:1,alpine:1},levels:[{intensity:1,values:{6:5,12:10,24:15},mountainValues:{6:5,12:10,24:15}},{intensity:2,values:{6:5,12:10,24:15},mountainValues:{6:5,12:10,24:15}},{intensity:3,values:{6:10,12:15,24:30},mountainValues:{6:20,12:30,24:40}},{intensity:4,values:{6:20,12:25,24:40},mountainValues:{6:30,12:50,24:60}}]},
 ice:{unit:'mm glaze equivalent',levels:[{intensity:1,value:.1},{intensity:2,value:.5},{intensity:3,value:2,durationHours:3},{intensity:4,value:5}]},
 thunderstorm:{capeJkg:[400,800,1500,2500],lapseRateKkm:[5.5,6,6.5,7],shearMs:[5,10,15,22],hailCm:[1,2,5,10],note:'CAPE is evaluated only together with CIN, 850–500-hPa lapse rate, 700-hPa humidity, vector shear, deterministic lift, precipitation and freezing level. Hail sizes are environmental reference classes, not direct forecasts.'}
};
function dachExtremeRotatedToGeographic(rlonDeg,rlatDeg){const domain=DACH_EXTREME_ROTATED_DOMAIN,rlon=rlonDeg*Math.PI/180,rlat=rlatDeg*Math.PI/180,poleLon=domain.poleLon*Math.PI/180,poleLat=domain.poleLat*Math.PI/180,lon=poleLon-Math.atan2(Math.cos(rlat)*Math.sin(rlon),Math.sin(rlat)*Math.cos(poleLat)-Math.sin(poleLat)*Math.cos(rlat)*Math.cos(rlon)),lat=Math.asin(Math.sin(rlat)*Math.sin(poleLat)+Math.cos(rlat)*Math.cos(poleLat)*Math.cos(rlon)),lonDeg=lon*180/Math.PI;return[Number((((lonDeg+540)%360)-180).toFixed(5)),Number((lat*180/Math.PI).toFixed(5))]}
function dachExtremeDomainPolygon(samples=24){const domain=DACH_EXTREME_ROTATED_DOMAIN,points=[];for(let index=0;index<=samples;index++)points.push(dachExtremeRotatedToGeographic(domain.west+(domain.east-domain.west)*index/samples,domain.south));for(let index=1;index<=samples;index++)points.push(dachExtremeRotatedToGeographic(domain.east,domain.south+(domain.north-domain.south)*index/samples));for(let index=1;index<=samples;index++)points.push(dachExtremeRotatedToGeographic(domain.east-(domain.east-domain.west)*index/samples,domain.north));for(let index=1;index<samples;index++)points.push(dachExtremeRotatedToGeographic(domain.west,domain.north-(domain.north-domain.south)*index/samples));return points}
const DACH_EXTREME_MASKS=[dachExtremeDomainPolygon()];
const DACH_EXTREME_REGIONS=[
 ['Nordsee',56.6,2.4],['Nordsee',54.6,2.4],['Deutsche Bucht',54.5,6.6],['Skagerrak/Kattegat',57.7,9.6],['Schottland',56.4,-3.4],['Nordengland',54.6,-1.9],['Mittelengland',52.8,-1.4],['Südostengland',51.4,.3],['Ärmelkanal',50.2,-.6],
 ['Dänemark',56.0,9.4],['Südschweden',57.2,14.6],['Ostsee',56.0,17.4],['Ostsee',54.9,14.4],
 ['Nordniederlande',53.1,6.0],['Niederlande',52.1,5.3],['Belgien',50.8,4.6],['Luxemburg',49.7,6.1],
 ['Nordfrankreich',50.0,2.6],['Normandie',49.0,-.1],['Île-de-France',48.8,2.4],['Loire-Region',47.4,.6],['Zentralfrankreich',46.4,2.6],['Ostfrankreich',48.2,5.2],['Elsass/Vogesen',48.3,7.2],['Champagne/Ardennen',49.4,4.7],['Burgund/Jura',47.0,4.7],['Rhône-Alpen',45.5,4.9],['Südwestfrankreich',44.8,.6],['Südfrankreich',44.4,3.4],['Provence/Seealpen',44.4,6.0],
 ['Schleswig-Holstein',54.25,9.75],['Hamburg/Niedersachsen',52.95,9.35],['Mecklenburg-Vorpommern',53.75,12.45],['Berlin/Brandenburg',52.45,13.35],
 ['Nordrhein-Westfalen',51.35,7.45],['Mitteldeutschland',51.2,10.15],['Thüringen',50.75,11.3],['Sachsen',51.0,13.45],['Rheinland-Pfalz/Saarland',49.65,7.1],['Baden-Württemberg',48.55,9.0],['Nordbayern',50.0,11.25],['Südbayern',48.55,11.65],
 ['Westschweiz',46.7,6.65],['Wallis',46.25,7.5],['Schweizer Mittelland',47.25,8.05],['Zentralschweiz',46.95,8.55],['Tessin',46.2,8.95],['Ostschweiz',47.35,9.25],['Graubünden',46.65,9.75],
 ['Vorarlberg',47.25,9.95],['Tirol',47.2,11.3],['Salzburg/Oberösterreich',48.0,13.45],['Steiermark/Kärnten',46.8,14.45],['Niederösterreich/Wien',48.2,16.15],
 ['Böhmen',50.0,14.2],['Mähren',49.3,17.0],['Pommern',54.0,17.2],['Westpolen',52.3,16.6],['Zentralpolen',52.4,18.8],['Schlesien/Südpolen',50.5,18.2],['Westslowakei',48.6,18.2],['Westungarn',47.2,17.2],
 ['Slowenien',46.1,14.8],['Nordwestkroatien',45.7,16.0],['Slawonien',45.7,17.9],['Nördliche Adria',44.6,13.6],['Kroatische Küste',44.6,15.3],['Bosnien',44.5,17.0],['Piemont/Lombardei',45.2,8.6],['Ligurien',44.4,9.0],['Südtirol/Trentino',46.1,11.1],['Poebene',45.0,11.0],['Venetien/Friaul',45.8,12.9]
];
const DACH_EXTREME_GRID_PROFILES={full:{rows:13,cols:23,batchSize:32,concurrency:2,label:'regionales Analyseraster etwa 75–130 km'},fallback:{rows:11,cols:19,batchSize:32,concurrency:1,label:'resilientes Direktabruf-Raster etwa 90–160 km'}};
const DACH_EXTREME_MIN_DATA_COVERAGE=.65;
const DACH_EXTREME_BATCH_CACHE_MS=6*60*60*1000;
const DACH_EXTREME_BATCH_RETRIES=2;
const dachExtremeOutlookCache=new Map(),dachExtremeBatchCache=new Map();

function dachExtremePointInPolygon(lat,lon,polygon){let inside=false;for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){const xi=polygon[i][0],yi=polygon[i][1],xj=polygon[j][0],yj=polygon[j][1],denominator=Math.abs(yj-yi)<1e-9?(yj>=yi?1e-9:-1e-9):yj-yi,cross=(yi>lat)!==(yj>lat)&&lon<(xj-xi)*(lat-yi)/denominator+xi;if(cross)inside=!inside}return inside}
function dachExtremeInCoverage(lat,lon){return DACH_EXTREME_MASKS.some(polygon=>dachExtremePointInPolygon(lat,lon,polygon))}
function dachExtremeRegion(lat,lon){let best=DACH_EXTREME_REGIONS[0],bestDistance=Infinity;for(const region of DACH_EXTREME_REGIONS){const distance=(lat-region[1])**2+((lon-region[2])*Math.cos(lat*Math.PI/180))**2;if(distance<bestDistance){best=region;bestDistance=distance}}return best[0]}
function dachExtremeGrid(profile='full'){const config=DACH_EXTREME_GRID_PROFILES[profile]||DACH_EXTREME_GRID_PROFILES.full,rows=config.rows,cols=config.cols,analysisBounds=DACH_EXTREME_ANALYSIS_BOUNDS,latStep=(analysisBounds.north-analysisBounds.south)/(rows-1),lonStep=(analysisBounds.east-analysisBounds.west)/(cols-1),points=[];for(let row=0;row<rows;row++){const lat=analysisBounds.north-row*latStep;for(let col=0;col<cols;col++){const lon=analysisBounds.west+col*lonStep;if(!dachExtremeInCoverage(lat,lon))continue;points.push({id:`${row}-${col}`,row,col,lat:Number(lat.toFixed(4)),lon:Number(lon.toFixed(4)),region:dachExtremeRegion(lat,lon)})}}return{profile,config,rows,cols,latStep,lonStep,analysisBounds,points}}
function dachExtremeSeries(point,name){return Array.isArray(point?.hourly?.[name])?point.hourly[name].map(value=>number(value)):[]}
function dachExtremeValue(series,index,fallback=NaN){const value=number(series?.[index]);return Number.isFinite(value)?value:fallback}
function dachExtremeNormalCdf(value){const sign=value<0?-1:1,x=Math.abs(value)/Math.sqrt(2),t=1/(1+.3275911*x),erf=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return .5*(1+sign*erf)}
function dachExtremeExceedance(mean,spread,threshold){if(!Number.isFinite(mean))return 0;if(!Number.isFinite(spread)||spread<.02)return mean>=threshold?100:0;return clamp((1-dachExtremeNormalCdf((threshold-mean)/spread))*100,0,100)}
function dachExtremeBelow(mean,spread,threshold){if(!Number.isFinite(mean))return 0;if(!Number.isFinite(spread)||spread<.02)return mean<=threshold?100:0;return clamp(dachExtremeNormalCdf((threshold-mean)/spread)*100,0,100)}
function dachExtremeProbabilityBand(probability){return probability>=80?'P4':probability>=60?'P3':probability>=30?'P2':probability>=10?'P1':'P0'}
function dachExtremeRoundedProbability(value){return clamp(Math.round(Math.max(0,value)/5)*5,0,100)}
function dachExtremeAny(probabilities){const values=probabilities.filter(Number.isFinite).map(value=>clamp(value/100,0,1)).sort((a,b)=>b-a);if(!values.length)return 0;const maximum=values[0],union=1-values.reduce((product,value)=>product*(1-value),1);return clamp((maximum+.3*(union-maximum))*100,0,100)}
/* ICON-D2-EPS ends before +48 h. A 24-h total may lack its last hours: it is then a
 * lower bound (a sum cannot shrink). Shorter windows need every hour; gaps are never zero. */
function dachExtremeMissingHoursAllowed(windowHours){return windowHours>=24?6:0}
/* Hourly sums and gusts carry the END of their hour: +0–6 h are the steps 1…6. */
function dachExtremeSteps(period){return{start:period.startHour+1,end:period.endHour+1}}
function dachExtremeFieldComplete(row,fields,start,end){return fields.every(field=>{const values=dachExtremeSeries(row,field);for(let index=start;index<end;index++)if(!Number.isFinite(values[index]))return false;return true})}
/* One time origin for all rows, also for batches fetched in another hour or taken from the partial cache. */
function dachExtremeAlignRow(row,originMs){const times=row?.hourly?.time;if(!Array.isArray(times))return null;const shift=times.findIndex(value=>Date.parse(`${value}Z`)===originMs);if(shift<0)return null;if(!shift)return row;return{...row,hourly:Object.fromEntries(Object.entries(row.hourly).map(([key,values])=>[key,Array.isArray(values)?values.slice(shift):values]))}}
/* Longer totals (12/24 h) may begin before the period, but not before now: they count where they end
 * and where at least half of their hours lie. Otherwise steady rain in the first day stays invisible. */
function dachExtremeRolling(means,spreads,start,end,windowHours,earliest=start){const result=[];for(let endIndex=start;endIndex<end;endIndex++){const first=endIndex-windowHours+1;if(!dachExtremeWindowAdmitted(first,endIndex,start,windowHours,earliest))continue;const missing=windowHours-means.slice(first,endIndex+1).filter(Number.isFinite).length;if(missing>dachExtremeMissingHoursAllowed(windowHours))continue;const mean=means.slice(first,endIndex+1).reduce((sum,value)=>sum+(Number.isFinite(value)?Math.max(0,value):0),0),sigma=spreads.slice(first,endIndex+1).map(value=>Number.isFinite(value)?Math.max(0,value):0),variance=(1-.35)*sigma.reduce((sum,value)=>sum+value*value,0)+.35*sigma.reduce((sum,value)=>sum+value,0)**2;result.push({mean,spread:Math.sqrt(Math.max(0,variance)),endIndex})}return result}
function dachExtremeMax(values,start,end){let value=NaN,index=start;for(let i=start;i<end;i++){const candidate=number(values[i]);if(Number.isFinite(candidate)&&(!Number.isFinite(value)||candidate>value)){value=candidate;index=i}}return{value,index}}
function dachExtremeTerrain(elevation){return elevation>=1200?'alpine':elevation>=600?'upland':'lowland'}
function dachExtremeIntensityLabel(intensity){return['','Wettergefahr','markante Wettergefahr','Unwetterpotenzial','extremes Unwetterpotenzial'][intensity]||''}
function dachExtremeSignal(levelProbabilities,metrics,drivers,subhazards=[]){const probabilities=levelProbabilities.map(value=>Math.round(clamp(number(value)||0,0,100)));for(let index=1;index<probabilities.length;index++)probabilities[index]=Math.min(probabilities[index-1],probabilities[index]);let intensity=0,probability=0;for(let level=4;level>=1;level--){const candidate=probabilities[level-1]||0,minimum=level===4?5:10;if(candidate>=minimum){intensity=level;probability=candidate;break}}const displayProbability=dachExtremeRoundedProbability(probability),signal=intensity?{intensity,intensityLabel:dachExtremeIntensityLabel(intensity),probability:displayProbability,probabilityBand:dachExtremeProbabilityBand(displayProbability),drivers,subhazards,metrics}:null;return{signal,probabilities}}
function dachExtremeAttachThresholdEvidence(assessment,kind){if(!assessment?.signal)return assessment;const signal=assessment.signal,intensity=Math.max(1,Math.min(4,Math.round(number(signal.intensity)||1))),metrics={...(signal.metrics||{})};if(kind==='rain'){let window=Math.round(number(metrics.thresholdWindowHours)||number(metrics.windowHours)||6);if(!DACH_EXTREME_THRESHOLDS.rain.levels[intensity-1]?.values?.[window])window=[1,6,12,24].find(value=>DACH_EXTREME_THRESHOLDS.rain.levels[intensity-1]?.values?.[value])||6;metrics.thresholdWindowHours=window;metrics.thresholdMm=DACH_EXTREME_THRESHOLDS.rain.levels[intensity-1].values[window]}else if(kind==='wind'){const terrain=String(metrics.terrain||'lowland'),band=DACH_EXTREME_THRESHOLDS.wind.terrainBands.find(item=>item.id===terrain)||DACH_EXTREME_THRESHOLDS.wind.terrainBands[0];metrics.thresholdGustKmh=band.levels[intensity-1]}else if(kind==='snow'){let window=Math.round(number(metrics.thresholdWindowHours)||number(metrics.windowHours)||6);if(!DACH_EXTREME_THRESHOLDS.snow.levels[intensity-1]?.values?.[window])window=[6,12,24].find(value=>DACH_EXTREME_THRESHOLDS.snow.levels[intensity-1]?.values?.[value])||6;metrics.thresholdWindowHours=window;metrics.thresholdSnowCm=dachExtremeSnowValues(DACH_EXTREME_THRESHOLDS.snow.levels[intensity-1],number(metrics.elevationM)||0)[window]}else if(kind==='ice'){const level=DACH_EXTREME_THRESHOLDS.ice.levels[intensity-1];metrics.thresholdGlazeMm=level.value;if(level.durationHours)metrics.thresholdDurationHours=level.durationHours}else if(kind==='thunderstorm'){metrics.thresholdCapeJkg=DACH_EXTREME_THRESHOLDS.thunderstorm.capeJkg[intensity-1];metrics.thresholdLapseRateKkm=DACH_EXTREME_THRESHOLDS.thunderstorm.lapseRateKkm[intensity-1];metrics.thresholdShearMs=DACH_EXTREME_THRESHOLDS.thunderstorm.shearMs[intensity-1];metrics.thresholdHailCm=DACH_EXTREME_THRESHOLDS.thunderstorm.hailCm[intensity-1]}metrics.thresholdProbability=signal.probability;return{...assessment,signal:{...signal,metrics}}}
function dachExtremeWindVector(speedKmh,directionDeg){if(!Number.isFinite(speedKmh)||!Number.isFinite(directionDeg))return{u:NaN,v:NaN};const radians=directionDeg*Math.PI/180,speed=speedKmh/3.6;return{u:-speed*Math.sin(radians),v:-speed*Math.cos(radians)}}
function dachExtremeShear(speed850,direction850,speed500,direction500){const low=dachExtremeWindVector(speed850,direction850),high=dachExtremeWindVector(speed500,direction500);return Number.isFinite(low.u)&&Number.isFinite(high.u)?Math.hypot(high.u-low.u,high.v-low.v):NaN}
function dachExtremeModelRows(payload,expected,label){const rows=openMeteoRows(payload);if(rows.length!==expected)throw new Error(`${label}: ${rows.length} statt ${expected} Rasterpunkte.`);return rows}
async function dachExtremeFetchJson(url,label,cacheTtl=600){const response=await fetchWithDeadline(url.toString(),{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl,cacheEverything:true}},22000),body=await response.text();let payload={};try{payload=JSON.parse(body)}catch{}if(!response.ok||payload?.error)throw new Error(payload?.reason||payload?.error||`${label} HTTP ${response.status}`);return payload}
// Original model values at model height. With a terrain height the source shifts temperature and turns
// snow into rain (or back), so amounts and height would no longer belong together.
function dachExtremeNativeHeight(points){return points.map(()=>'nan').join(',')}
async function dachExtremeFetchBatch(points){
 const latitudes=points.map(point=>point.lat.toFixed(4)).join(','),longitudes=points.map(point=>point.lon.toFixed(4)).join(','),ensembleUrl=new URL(OPEN_METEO_ENSEMBLE),diagnosticUrl=new URL('https://api.open-meteo.com/v1/dwd-icon');
 for(const url of[ensembleUrl,diagnosticUrl]){url.searchParams.set('latitude',latitudes);url.searchParams.set('longitude',longitudes);url.searchParams.set('elevation',dachExtremeNativeHeight(points));url.searchParams.set('forecast_hours','49');url.searchParams.set('timezone','GMT');url.searchParams.set('cell_selection','nearest');url.searchParams.set('temperature_unit','celsius');url.searchParams.set('wind_speed_unit','kmh');url.searchParams.set('precipitation_unit','mm')}
 ensembleUrl.searchParams.set('models','dwd_icon_d2_eps_ensemble_mean');ensembleUrl.searchParams.set('hourly','precipitation,precipitation_spread,rain,rain_spread,snowfall,snowfall_spread,wind_gusts_10m,wind_gusts_10m_spread,temperature_2m,temperature_2m_spread,wet_bulb_temperature_2m,wet_bulb_temperature_2m_spread,cape,cape_spread,convective_inhibition');
 diagnosticUrl.searchParams.set('models','dwd_icon_d2');diagnosticUrl.searchParams.set('hourly','temperature_500hPa,temperature_850hPa,relative_humidity_700hPa,wind_speed_850hPa,wind_direction_850hPa,wind_speed_500hPa,wind_direction_500hPa,freezing_level_height,wet_bulb_temperature_2m,lightning_potential,updraft,convective_inhibition,cape,weather_code,precipitation,snowfall,wind_gusts_10m');
 const ensemblePayload=await dachExtremeFetchJson(ensembleUrl,'ICON-D2-EPS'),diagnosticResult=await dachExtremeFetchJson(diagnosticUrl,'ICON-D2-Diagnostik').catch(()=>null),ensemble=dachExtremeModelRows(ensemblePayload,points.length,'ICON-D2-EPS'),diagnostic=diagnosticResult?dachExtremeModelRows(diagnosticResult,points.length,'ICON-D2-Diagnostik'):Array(points.length).fill(null);return{ensemble,diagnostic};
}
function dachExtremeBatchKey(points){return points.map(point=>point.id).join(',')}
function dachExtremeSleep(ms){return new Promise(resolve=>setTimeout(resolve,ms))}
async function dachExtremeFetchBatchResilient(points){const key=dachExtremeBatchKey(points),cached=dachExtremeBatchCache.get(key),now=Date.now();let lastError;for(let attempt=0;attempt<=DACH_EXTREME_BATCH_RETRIES;attempt++){try{if(attempt)await dachExtremeSleep(450*attempt);const result=await dachExtremeFetchBatch(points);dachExtremeBatchCache.set(key,{at:Date.now(),result});return{...result,points,fromCache:false}}catch(error){lastError=error}}if(cached&&now-cached.at<DACH_EXTREME_BATCH_CACHE_MS)return{...cached.result,points,fromCache:true,error:lastError};return{points,error:lastError}}
async function dachExtremeFetchBatches(batches,concurrency=2){const results=new Array(batches.length);let cursor=0;async function run(){for(;;){const index=cursor++;if(index>=batches.length)return;results[index]=await dachExtremeFetchBatchResilient(batches[index])}}await Promise.all(Array.from({length:Math.min(concurrency,batches.length)},()=>run()));return results}
async function dachExtremeModelRun(){try{const response=await fetchWithDeadline('https://api.open-meteo.com/data/dwd_icon_d2_eps_ensemble_mean/static/meta.json',{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:600,cacheEverything:true}},7000);if(!response.ok)return undefined;const meta=await response.json(),raw=number(meta?.last_run_initialisation_time),epoch=Number.isFinite(raw)?raw*(raw>1e12?1:1000):NaN;return Number.isFinite(epoch)?new Date(epoch).toISOString():undefined}catch{return undefined}}
function dachExtremeBestWindowEvidence(candidates,threshold,window){const ranked=candidates.map(item=>({...item,window,threshold,exceedance:dachExtremeExceedance(item.mean,item.spread,Number(threshold))})),probability=dachExtremeAny(ranked.map(item=>item.exceedance)),driver=[...ranked].sort((a,b)=>b.exceedance-a.exceedance||b.mean-a.mean)[0];return{probability,driver}}
function dachExtremeEvidenceMetrics(prefix,evidence){const metrics={};for(let index=0;index<evidence.length;index++){const item=evidence[index];if(!item)continue;const level=index+1;metrics[`${prefix}I${level}Mean`]=Number((item.mean||0).toFixed(1));metrics[`${prefix}I${level}Spread`]=Number((item.spread||0).toFixed(1));metrics[`${prefix}I${level}WindowHours`]=item.window;metrics[`${prefix}I${level}Probability`]=Number((item.probability||0).toFixed(1))}return metrics}
/* Where the original members are at hand (long range), amounts are counted instead of approximated. */
function dachExtremeMembers(row,field){return Object.keys(row?.hourly||{}).filter(key=>new RegExp(`^${field}_member\\d{2}$`).test(key)).map(key=>dachExtremeSeries(row,key))}
function dachExtremeWindowAdmitted(first,endIndex,start,windowHours,earliest){return first>=earliest&&(first>=start||windowHours>=12&&2*(endIndex-start+1)>=windowHours)}
/* Share of members that reach the level in any admitted window; evidence is the window most members reach. */
function dachExtremeMemberLevels(members,levels,start,end,minWindow,earliest){
 const hits=levels.map(()=>new Set()),evidence=levels.map(()=>null);
 for(const window of Object.keys(levels[0]).map(Number))if(window>=minWindow)for(let endIndex=start;endIndex<end;endIndex++){
  const first=endIndex-window+1;if(!dachExtremeWindowAdmitted(first,endIndex,start,window,earliest))continue;
  const sums=members.map(member=>{let sum=0,missing=0;for(let index=first;index<=endIndex;index++){const value=member[index];if(Number.isFinite(value))sum+=Math.max(0,value);else missing++}return missing>dachExtremeMissingHoursAllowed(window)?NaN:sum}),valid=sums.filter(Number.isFinite);
  if(valid.length<members.length*.8)continue;
  const mean=valid.reduce((sum,value)=>sum+value,0)/valid.length,spread=Math.sqrt(valid.reduce((sum,value)=>sum+(value-mean)**2,0)/valid.length);
  levels.forEach((values,level)=>{const threshold=Number(values[window]);let count=0;sums.forEach((sum,member)=>{if(sum>=threshold-1e-6){hits[level].add(member);count++}});const best=evidence[level];if(!best||count>best.count||count===best.count&&mean/threshold>best.mean/best.threshold)evidence[level]={mean,spread,window,threshold,count}});
 }
 const levelProbabilities=hits.map(set=>100*set.size/members.length);
 return{levelProbabilities,levelEvidence:evidence.map((item,level)=>item?{...item,probability:levelProbabilities[level]}:null)};
}
function dachExtremeAmountLevels(ensemble,field,levels,start,end,minWindow,earliest){
 const members=dachExtremeMembers(ensemble,field);if(members.length)return dachExtremeMemberLevels(members,levels,start,end,minWindow,earliest);
 const means=dachExtremeSeries(ensemble,field),spreads=dachExtremeSeries(ensemble,`${field}_spread`),levelProbabilities=[],levelEvidence=[];
 for(const values of levels){let best=null;for(const[windowText,threshold]of Object.entries(values)){const window=Number(windowText);if(window<minWindow)continue;const candidates=dachExtremeRolling(means,spreads,start,end,window,earliest);if(!candidates.length)continue;const result=dachExtremeBestWindowEvidence(candidates,Number(threshold),window);if(!best||result.probability>best.probability||result.probability===best.probability&&(result.driver?.mean||0)>(best.driver?.mean||0))best=result}levelProbabilities.push(best?.probability||0);levelEvidence.push(best?.driver?{...best.driver,probability:best.probability}:null)}
 return{levelProbabilities,levelEvidence};
}
function dachExtremeRain(ensemble,start,end,elevation,minWindow=1,earliest=start){const{levelProbabilities,levelEvidence}=dachExtremeAmountLevels(ensemble,Array.isArray(ensemble?.hourly?.rain)?'rain':'precipitation',DACH_EXTREME_THRESHOLDS.rain.levels.map(level=>level.values),start,end,minWindow,earliest);const baseMetrics={elevationM:Math.round(elevation),...dachExtremeEvidenceMetrics('rain',levelEvidence)},assessment=dachExtremeSignal(levelProbabilities,baseMetrics,[elevation>=600?'Ensemble-Niederschlag und orografische Exposition':'Ensemble-Niederschlag in 1-/6-/12-/24-h-Fenstern','EPS-Streuung und zeitlich korrelierte Überschreitung']);if(!assessment.signal)return assessment;const evidence=levelEvidence[assessment.signal.intensity-1],metrics={...assessment.signal.metrics,rainMm:Number((evidence?.mean||0).toFixed(1)),rainSpreadMm:Number((evidence?.spread||0).toFixed(1)),windowHours:evidence?.window||1,evidenceSource:'ICON-D2-EPS'};return{...assessment,signal:{...assessment.signal,metrics}}}
function dachExtremeWind(ensemble,start,end,elevation){const means=dachExtremeSeries(ensemble,'wind_gusts_10m'),spreads=dachExtremeSeries(ensemble,'wind_gusts_10m_spread'),terrain=dachExtremeTerrain(elevation),thresholds=DACH_EXTREME_THRESHOLDS.wind.terrainBands.find(item=>item.id===terrain)?.levels||DACH_EXTREME_THRESHOLDS.wind.terrainBands[0].levels,levelProbabilities=[],levelEvidence=[];for(let level=0;level<4;level++){const threshold=thresholds[level],ranked=Array.from({length:Math.max(0,end-start)},(_,offset)=>{const mean=dachExtremeValue(means,start+offset),spread=dachExtremeValue(spreads,start+offset,0);return{mean,spread,exceedance:dachExtremeExceedance(mean,spread,threshold)}}),probability=dachExtremeAny(ranked.map(item=>item.exceedance)),driver=[...ranked].sort((a,b)=>b.exceedance-a.exceedance||b.mean-a.mean)[0];levelProbabilities.push(probability);levelEvidence.push(driver?{...driver,probability}:null)}const baseMetrics={elevationM:Math.round(elevation),terrain,...dachExtremeEvidenceMetrics('wind',levelEvidence)},assessment=dachExtremeSignal(levelProbabilities,baseMetrics,['ICON-D2-EPS-Böenspitzen','Höhenabhängige Expositionsschwelle','Zeitlich korrelierte Überschreitungswahrscheinlichkeit']);if(!assessment.signal)return assessment;const evidence=levelEvidence[assessment.signal.intensity-1],metrics={...assessment.signal.metrics,gustKmh:Number((evidence?.mean||0).toFixed(0)),gustSpreadKmh:Number((evidence?.spread||0).toFixed(0)),evidenceSource:'ICON-D2-EPS'};return{...assessment,signal:{...assessment.signal,metrics}}}
/* Snow thresholds by DWD: separate values above 800 m. */
function dachExtremeSnowValues(level,elevation){return elevation>DACH_EXTREME_THRESHOLDS.snow.mountainAboveM?level.mountainValues:level.values}
function dachExtremeSnow(ensemble,start,end,elevation,minWindow=6,earliest=start){const terrain=dachExtremeTerrain(elevation),{levelProbabilities,levelEvidence}=dachExtremeAmountLevels(ensemble,'snowfall',DACH_EXTREME_THRESHOLDS.snow.levels.map(level=>dachExtremeSnowValues(level,elevation)),start,end,minWindow,earliest);const baseMetrics={elevationM:Math.round(elevation),terrain,...dachExtremeEvidenceMetrics('snow',levelEvidence)},assessment=dachExtremeSignal(levelProbabilities,baseMetrics,['EPS-Neuschnee in 6-/12-/24-h-Fenstern','Höhenabhängige Wirkungsschwelle','Schneefall-Streuung des Ensembles']);if(!assessment.signal)return assessment;const evidence=levelEvidence[assessment.signal.intensity-1],metrics={...assessment.signal.metrics,snowCm:Number((evidence?.mean||0).toFixed(1)),snowSpreadCm:Number((evidence?.spread||0).toFixed(1)),windowHours:evidence?.window||6,evidenceSource:'ICON-D2-EPS'};return{...assessment,signal:{...assessment.signal,metrics}}}
function dachExtremeIce(ensemble,diagnostic,start,end,elevation){const precipitation=dachExtremeSeries(ensemble,'precipitation'),precipitationSpread=dachExtremeSeries(ensemble,'precipitation_spread'),temperature=dachExtremeSeries(ensemble,'temperature_2m'),temperatureSpread=dachExtremeSeries(ensemble,'temperature_2m_spread'),wetBulb=dachExtremeSeries(ensemble,'wet_bulb_temperature_2m'),wetBulbSpread=dachExtremeSeries(ensemble,'wet_bulb_temperature_2m_spread'),diagnosticWetBulb=dachExtremeSeries(diagnostic,'wet_bulb_temperature_2m'),weatherCode=dachExtremeSeries(diagnostic,'weather_code'),snowfall=dachExtremeSeries(ensemble,'snowfall'),known=index=>[precipitation,temperature].every(values=>Number.isFinite(values[index]));let unknown=false;const hourly=[],glazeMeans=[],glazeSpreads=[];for(let index=start;index<end;index++){const mean=dachExtremeValue(wetBulb,index,dachExtremeValue(diagnosticWetBulb,index,dachExtremeValue(temperature,index))),spread=dachExtremeValue(wetBulbSpread,index,dachExtremeValue(temperatureSpread,index,1)),freeze=dachExtremeBelow(mean,spread,.3),wet=dachExtremeExceedance(dachExtremeValue(precipitation,index,0),dachExtremeValue(precipitationSpread,index,0),.1),code=Math.round(dachExtremeValue(weatherCode,index,-1)),explicit=[56,57,66,67].includes(code),snowWater=Math.max(0,dachExtremeValue(snowfall,index,0))/.7,totalWater=Math.max(0,dachExtremeValue(precipitation,index,0)),liquidWater=Math.max(0,totalWater-snowWater),liquidFraction=totalWater>0?liquidWater/totalWater:0,phase=explicit?clamp(Math.min(freeze,wet)*liquidFraction,0,100):0,rain=liquidWater,rainSpread=Math.max(0,dachExtremeValue(precipitationSpread,index,0));/* Unknown precipitation type matters only where freezing rain is possible at all. */if(!known(index)||code<0&&Math.min(freeze,wet)>=5)unknown=true;hourly.push(phase);glazeMeans.push(rain*phase/100*.7);glazeSpreads.push(rainSpread*phase/100*.7)}if(unknown)return{signal:null,probabilities:null};const base=dachExtremeAny(hourly),glazeMean=glazeMeans.reduce((sum,value)=>sum+value,0),glazeSpread=Math.sqrt(glazeSpreads.reduce((sum,value)=>sum+value*value,0)),durationHours=hourly.filter(value=>value>=30).length,levelProbabilities=DACH_EXTREME_THRESHOLDS.ice.levels.map(level=>{let probability=Math.min(base,dachExtremeExceedance(glazeMean,glazeSpread,level.value));if(level.durationHours&&durationHours>=level.durationHours)probability=Math.max(probability,Math.min(base,45+5*(durationHours-level.durationHours)));return probability}),minimumWetBulb=Math.min(...Array.from({length:Math.max(0,end-start)},(_,offset)=>dachExtremeValue(wetBulb,start+offset,dachExtremeValue(diagnosticWetBulb,start+offset,NaN))).filter(Number.isFinite)),metrics={glazeMm:Number(glazeMean.toFixed(1)),freezingRainHours:durationHours,wetBulbC:Number.isFinite(minimumWetBulb)?Number(minimumWetBulb.toFixed(1)):undefined,elevationM:Math.round(elevation)};return dachExtremeSignal(levelProbabilities,metrics,['Explizite gefrierende ICON-D2-Niederschlagsart erforderlich','Flüssiger Wasseranteil ohne Schneewasser; EPS-Temperaturverteilung','Glatteisäquivalent als Modellindikator, keine gemessene Eisdicke'])}
/* Hypsometric 850–500-hPa thickness (about 4.1 km), not a fixed 3.8 km. */
function dachExtremeLapseRate(t850,t500){if(!Number.isFinite(t850)||!Number.isFinite(t500))return NaN;const thicknessKm=.029271*((t850+t500)/2+273.15)*Math.log(850/500);return(t850-t500)/thicknessKm}
function dachExtremeThunder(ensemble,diagnostic,start,end,elevation){const cape=dachExtremeSeries(ensemble,'cape'),capeSpread=dachExtremeSeries(ensemble,'cape_spread'),ensembleCin=dachExtremeSeries(ensemble,'convective_inhibition'),detCin=dachExtremeSeries(diagnostic,'convective_inhibition'),t850=dachExtremeSeries(diagnostic,'temperature_850hPa'),t500=dachExtremeSeries(diagnostic,'temperature_500hPa'),rh700=dachExtremeSeries(diagnostic,'relative_humidity_700hPa'),wind850=dachExtremeSeries(diagnostic,'wind_speed_850hPa'),direction850=dachExtremeSeries(diagnostic,'wind_direction_850hPa'),wind500=dachExtremeSeries(diagnostic,'wind_speed_500hPa'),direction500=dachExtremeSeries(diagnostic,'wind_direction_500hPa'),lpi=dachExtremeSeries(diagnostic,'lightning_potential'),updraft=dachExtremeSeries(diagnostic,'updraft'),freezingLevel=dachExtremeSeries(diagnostic,'freezing_level_height'),precip=dachExtremeSeries(ensemble,'precipitation'),probabilities=[[],[],[],[]],diagnostics=[];/* Without diagnostics only CAPE too low for I1 proves “no signal”. */let unknown=false;for(let index=start;index<end;index++){const cin=Math.max(0,dachExtremeValue(ensembleCin,index,dachExtremeValue(detCin,index,100))),lapse=dachExtremeLapseRate(dachExtremeValue(t850,index),dachExtremeValue(t500,index)),rh=dachExtremeValue(rh700,index,55),shear=dachExtremeShear(dachExtremeValue(wind850,index),dachExtremeValue(direction850,index),dachExtremeValue(wind500,index),dachExtremeValue(direction500,index)),lift=Math.max(clamp(dachExtremeValue(lpi,index,0)/180,0,1),clamp((dachExtremeValue(updraft,index,0)-.25)/5,0,1),dachExtremeValue(precip,index,0)>.2?.3:.08),cinGate=clamp((210-cin)/190,.08,1),moisture=clamp((rh-30)/55,.12,1);const capeUpper=dachExtremeExceedance(dachExtremeValue(cape,index),dachExtremeValue(capeSpread,index,0),DACH_EXTREME_THRESHOLDS.thunderstorm.capeJkg[0])*cinGate;if(!Number.isFinite(number(cape[index]))||!Number.isFinite(lapse)&&capeUpper>=5)unknown=true;for(let level=0;level<4;level++){const capeProbability=dachExtremeExceedance(dachExtremeValue(cape,index,0),dachExtremeValue(capeSpread,index,0),DACH_EXTREME_THRESHOLDS.thunderstorm.capeJkg[level]),lapseGate=clamp((lapse-(DACH_EXTREME_THRESHOLDS.thunderstorm.lapseRateKkm[level]-1.2))/1.8,.08,1),shearGate=Number.isFinite(shear)?clamp((shear-(DACH_EXTREME_THRESHOLDS.thunderstorm.shearMs[level]-6))/9,.12,1):.35,updraftGate=level<2?.55+.45*lift:.3+.7*lift,probability=capeProbability*cinGate*lapseGate*(.45+.55*moisture)*(.5+.5*shearGate)*updraftGate;probabilities[level].push(probability)}diagnostics.push({index,cape:dachExtremeValue(cape,index,0),cin,lapse,rh,shear,lpi:dachExtremeValue(lpi,index,0),updraft:dachExtremeValue(updraft,index,0),freezingLevel:dachExtremeValue(freezingLevel,index),rain:dachExtremeValue(precip,index,0),score:probabilities[0].at(-1)||0})}if(unknown)return{signal:null,probabilities:null};const levelProbabilities=probabilities.map(dachExtremeAny),best=diagnostics.sort((a,b)=>b.score-a.score)[0],subhazards=[];if(best){const hailScore=clamp((best.cape-700)/1800,0,1)*clamp((best.shear-8)/18,0,1)*clamp((best.lapse-5.8)/1.6,0,1)*(best.freezingLevel>=1700&&best.freezingLevel<=3900?1:.55);if(hailScore>=.25)subhazards.push(`Hagelpotenzial ${hailScore>=.65?'hoch':hailScore>=.42?'erhöht':'vorhanden'} (Umfeldsignal)`);const downburst=clamp((best.cape-500)/1700,0,1)*clamp((best.lapse-6.2)/1.4,0,1)*clamp((75-best.rh)/35,0,1);if(downburst>=.25)subhazards.push(`Downburstpotenzial ${downburst>=.6?'hoch':'erhöht'}`);const heavyRain=clamp((best.rh-55)/35,0,1)*clamp(best.rain/5,0,1)*clamp((35-dachExtremeValue(wind500,best.index,35))/25,0,1);if(heavyRain>=.2)subhazards.push(`Starkregenpotenzial ${heavyRain>=.55?'hoch':'erhöht'}`)}const metrics={capeJkg:Math.round(best?.cape||0),cinJkg:Math.round(best?.cin||0),lapseRateKkm:Number((best?.lapse||0).toFixed(1)),shearMs:Number((best?.shear||0).toFixed(1)),rh700Pct:Math.round(best?.rh||0),updraftMs:Number((best?.updraft||0).toFixed(1)),lpiJkg:Number((best?.lpi||0).toFixed(0)),freezingLevelM:Number.isFinite(best?.freezingLevel)?Math.round(best.freezingLevel):undefined,elevationM:Math.round(elevation)};return dachExtremeSignal(levelProbabilities,metrics,['CAPE und CIN gemeinsam','850–500-hPa-Temperaturgradient und Feuchte','Vektorielle 850–500-hPa-Scherung','ICON-D2-Hebung, LPI und Nullgradgrenze'],subhazards)}
/* The map reads the probability field, so the observation has to raise the field itself. */
function dachExtremeNowcastThunder(assessment,point,snapshot,periodId){
 if(periodId!=='0-6'||!assessment?.signal||!snapshot?.available||!Array.isArray(snapshot.cells)||!snapshot.cells.length)return assessment;
 let nearest=null,nearestKm=Infinity;for(const cell of snapshot.cells){const km=distance(point.lat,point.lon,cell.latitude,cell.longitude)/1000;if(km<nearestKm){nearest=cell;nearestKm=km}}if(!nearest||nearestKm>70)return assessment;
 const lightning=Math.max(0,number(nearest.lightningRate)||0),severity=clamp(number(nearest.severity)||0,0,4),meso=Boolean(nearest.mesocycloneDetected),hazardFlags=(nearest.heavyRainFlag?1:0)+(nearest.hailFlag?1:0)+(nearest.gustFlag?1:0),distanceWeight=clamp(1-nearestKm/90,.18,1),confirmation=clamp((severity*.12+Math.min(.35,lightning*.035)+(meso?.22:0)+hazardFlags*.07)*distanceWeight,0,.65);if(confirmation<=.05)return assessment;
 const raised=assessment.probabilities.map(value=>value>=5?value+(100-value)*confirmation*.45:value),updated=dachExtremeSignal(raised,assessment.signal.metrics,assessment.signal.drivers,assessment.signal.subhazards),signal=updated.signal||assessment.signal,subhazards=[...(signal.subhazards||[])];if(lightning>=1)subhazards.push(`KONRAD3D: elektrische Aktivität beobachtet (${Math.round(nearestKm)} km)`);if(meso)subhazards.push(`DWD-Mesozyklonensignal im Umfeld (${Math.round(nearestKm)} km)`);else if(severity>=2)subhazards.push(`KONRAD3D-Zelle im Umfeld (${Math.round(nearestKm)} km)`);
 return{...assessment,probabilities:updated.probabilities,signal:{...signal,drivers:[...(signal.drivers||[]),'KONRAD3D-/Mesozyklonen-Beobachtung (0–6 h)'],subhazards:[...new Set(subhazards)],metrics:{...(signal.metrics||{}),konradDistanceKm:Number(nearestKm.toFixed(1)),konradSeverity:severity,konradLightningRate:lightning,mesocycloneDetected:meso}}}
}

function dachExtremeNearestRucRapid(point,snapshot){if(!snapshot?.cells?.length)return null;let best=null,bestKm=Infinity;for(const cell of snapshot.cells){const km=distance(point.lat,point.lon,cell.latitude,cell.longitude)/1000;if(km<bestKm){best=cell;bestKm=km}}return best&&bestKm<=140?{cell:best,distanceKm:bestKm}:null}
/* RUC hours count from the RUC run, outlook hours from now: compare valid times. */
function dachExtremeRucLeadOffset(snapshot,period){const raw=String(snapshot?.run||''),run=Date.parse(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw)?`${raw}Z`:raw),start=Date.parse(period?.start||'');return Number.isFinite(run)&&Number.isFinite(start)?(start-run)/3600000-period.startHour:0}
function dachExtremeRucPeriodForOutlook(cell,snapshot,period){if(!cell||!period)return null;if(cell.periods&&typeof cell.periods==='object'){const offset=dachExtremeRucLeadOffset(snapshot,period);let best=null,bestOverlap=0;for(const[id,row]of Object.entries(cell.periods)){const start=number(row?.startHour)-offset,end=number(row?.endHour)-offset;if(!Number.isFinite(start)||!Number.isFinite(end))continue;const overlap=Math.max(0,Math.min(period.endHour,end)-Math.max(period.startHour,start));if(overlap>bestOverlap&&overlap>=(end-start)/2){best={id,...row,startHour:Math.max(0,start),endHour:end,overlapHours:overlap,coverageHours:Math.min(overlap,number(row?.coverageHours)??overlap)};bestOverlap=overlap}}if(best)return best}if(period.id==='0-6'&&['mid.dwd.ruc.rapid-extreme.v1','mid.dwd.ruc.rapid-extreme.v2'].includes(snapshot?.schema))return{id:'0-6',startHour:0,endHour:6,overlapHours:6,coverageHours:6,source:'legacy-native-rapid',precipitationMm:number(cell.precipitation6h),max1hMm:NaN,max15mMm:number(cell.max15m),peak5mRateMmh:number(cell.peak5mRate),cape:number(cell.cape),cin:number(cell.cin),capeMu:number(cell.capeMu),cinMu:number(cell.cinMu),dbzCmax:number(cell.dbzCmax),uhMax:number(cell.uhMax),lpiMax:number(cell.lpiMax),echoTopM:number(cell.echoTopM),hailGspMax:number(cell.hailGspMax)};return null}
function dachExtremeRucSupportProbability(value,threshold){if(!Number.isFinite(value)||!Number.isFinite(threshold)||value<threshold)return 0;const ratio=value/Math.max(.001,threshold);return Math.min(50,20+20*Math.min(1.5,Math.max(0,ratio-1)))}
function dachExtremeRucEpsArray(support,key){const values=support?.[key];return Array.isArray(values)?values.map(value=>number(value)):[]}
function dachExtremeRucEpsWeight(support){const end=number(support?.endHour);return end<=6?.48:end<=12?.36:.22}
function dachExtremeRucLevelMinimum(index){return index===3?5:10}
function dachExtremeRucPreserveEstablished(base,candidate,index){const minimum=dachExtremeRucLevelMinimum(index);return base>=minimum?Math.max(minimum,candidate):candidate}
function dachExtremeRucEpsCalibrate(base,rapidProbability,index,weight){const source=Math.max(0,number(base)||0),rapid=number(rapidProbability);if(!Number.isFinite(rapid))return source;let candidate=source+(rapid-source)*weight;candidate=clamp(candidate,Math.max(0,source-8),Math.min(100,source+18));return clamp(dachExtremeRucPreserveEstablished(source,candidate,index),0,100)}
function dachExtremeRucConditionExisting(base,delta,index,{allowNew=false}={}){const source=Math.max(0,number(base)||0),minimum=dachExtremeRucLevelMinimum(index);let candidate=clamp(source+delta,0,100);if(source>=minimum)candidate=Math.max(minimum,candidate);else if(!allowNew)candidate=Math.min(candidate,Math.max(0,minimum-1));return candidate}
function dachExtremeApplyRucSupport(assessment,point,snapshot,period,kind){
 if(!assessment?.probabilities||!snapshot||!period)return dachExtremeAttachThresholdEvidence(assessment,kind);const hit=dachExtremeNearestRucRapid(point,snapshot);if(!hit)return dachExtremeAttachThresholdEvidence(assessment,kind);const support=dachExtremeRucPeriodForOutlook(hit.cell,snapshot,period);if(!support)return dachExtremeAttachThresholdEvidence(assessment,kind);
 const base=Array.isArray(assessment.probabilities)?assessment.probabilities.map(value=>Math.max(0,number(value)||0)):[0,0,0,0],calibrated=[...base],rapid=[0,0,0,0],rucEvidence=[null,null,null,null],metrics={...(assessment.signal?.metrics||{}),rucDistanceKm:Number(hit.distanceKm.toFixed(1)),rucSupportPeriod:String(support.id),rucSupportStartHour:number(support.startHour),rucSupportEndHour:number(support.endHour),rucCoverageHours:number(support.coverageHours)||number(support.overlapHours)||0};const native=String(support.source||'').includes('rapid'),epsMemberCount=Math.max(0,number(support.epsMemberCount)||0),epsWet=number(support.epsWetProbabilityPct),epsSignificant=number(support.epsSignificantProbabilityPct),epsWeight=dachExtremeRucEpsWeight(support);
 if(epsMemberCount)metrics.rucEpsMemberCount=epsMemberCount;if(Number.isFinite(epsWet))metrics.rucEpsWetProbabilityPct=Math.round(epsWet);if(Number.isFinite(epsSignificant))metrics.rucEpsSignificantProbabilityPct=Math.round(epsSignificant);if(Number.isFinite(number(support.epsMax1hQ75Mm)))metrics.rucEpsMax1hQ75Mm=Number(number(support.epsMax1hQ75Mm).toFixed(1));if(Number.isFinite(number(support.epsTotalQ75Mm)))metrics.rucEpsTotalQ75Mm=Number(number(support.epsTotalQ75Mm).toFixed(1));
 if(Number.isFinite(number(support.precipitationMm)))metrics.rucPrecipitationMm=Number(number(support.precipitationMm).toFixed(1));if(Number.isFinite(number(support.max1hMm)))metrics.rucMax1hMm=Number(number(support.max1hMm).toFixed(1));if(Number.isFinite(number(support.max15mMm)))metrics.rucMax15mMm=Number(number(support.max15mMm).toFixed(2));if(Number.isFinite(number(support.peak5mRateMmh)))metrics.rucPeak5mRateMmh=Number(number(support.peak5mRateMmh).toFixed(1));if(Number.isFinite(number(support.gustKt)))metrics.rucGustKmh=Number((number(support.gustKt)*1.852).toFixed(0));if(Number.isFinite(number(support.windKt)))metrics.rucWindKmh=Number((number(support.windKt)*1.852).toFixed(0));if(Number.isFinite(number(support.cape)))metrics.rucCapeJkg=Math.round(number(support.cape));if(Number.isFinite(number(support.cin)))metrics.rucCinJkg=Math.round(number(support.cin));if(Number.isFinite(number(support.temperatureMinC)))metrics.rucTemperatureMinC=Number(number(support.temperatureMinC).toFixed(1));if(Number.isFinite(number(support.temperatureMaxC)))metrics.rucTemperatureMaxC=Number(number(support.temperatureMaxC).toFixed(1));if(Number.isFinite(number(support.dewPointMaxC)))metrics.rucDewPointMaxC=Number(number(support.dewPointMaxC).toFixed(1));if(Number.isFinite(number(support.rhMaxPct)))metrics.rucRhMaxPct=Math.round(number(support.rhMaxPct));if(Number.isFinite(number(support.freezingLevelMinM)))metrics.rucFreezingLevelMinM=Math.round(number(support.freezingLevelMinM));if(Number.isFinite(number(support.snowlineMinM)))metrics.rucSnowlineMinM=Math.round(number(support.snowlineMinM));if(Number.isFinite(number(support.rainPhaseMm)))metrics.rucRainPhaseMm=Number(number(support.rainPhaseMm).toFixed(1));if(Number.isFinite(number(support.snowPhaseWaterEquivalentMm)))metrics.rucSnowPhaseWaterEquivalentMm=Number(number(support.snowPhaseWaterEquivalentMm).toFixed(1));
 let driver='',epsCalibrationUsed=false;
 if(kind==='rain'){
  // RUC totals include snow; without mostly liquid precipitation they cannot support a rain level.
  const liquidMm=number(support.rainPhaseMm),solidMm=number(support.snowPhaseWaterEquivalentMm),warmest=number(support.temperatureMaxC);
  if(Number.isFinite(liquidMm)&&Number.isFinite(solidMm)?solidMm>liquidMm:Number.isFinite(warmest)&&warmest<=.5)return dachExtremeAttachThresholdEvidence(assessment,kind);
  // The RUC file holds probabilities for 15/25/40/60 mm (1 h) and 20/35/60/90 mm (6 h): pick those of the DWD levels.
  const byLevel=values=>[0,0,1,2].map(index=>values[index]),eps1=byLevel(dachExtremeRucEpsArray(support,'epsRain1hProbabilityPct')),eps6=byLevel(dachExtremeRucEpsArray(support,'epsRain6hProbabilityPct')),total=Math.max(0,number(support.precipitationMm)||0),max1=Math.max(0,number(support.max1hMm)||0),coverage=Math.max(0,number(support.coverageHours)||number(support.overlapHours)||0);
  for(let i=0;i<4;i++){const epsProbability=Math.max(Number.isFinite(eps1[i])?eps1[i]:-1,Number.isFinite(eps6[i])?eps6[i]:-1);if(epsProbability>=0){calibrated[i]=dachExtremeRucEpsCalibrate(base[i],epsProbability,i,epsWeight);epsCalibrationUsed=epsCalibrationUsed||Math.abs(calibrated[i]-base[i])>=.5}const level=DACH_EXTREME_THRESHOLDS.rain.levels[i],one=dachExtremeRucSupportProbability(max1,level.values[1]),six=coverage>=5.9?dachExtremeRucSupportProbability(total,level.values[6]):0;rapid[i]=Math.max(one,six);if(rapid[i]>0)rucEvidence[i]=six>=one?{value:total,window:6}:{value:max1,window:1}}
  metrics.rucEpsCalibrationWeight=Number(epsWeight.toFixed(2));driver=native?'ICON-D2-RUC Niederschlag 5/15 min + RUC-EPS-Kurzfristkalibrierung':'ICON-D2-RUC Zustandskern + RUC-EPS-Kurzfristkalibrierung';
 }
 else if(kind==='wind'){const gust=Math.max(0,number(metrics.rucGustKmh)||0),terrain=String(metrics.terrain||'lowland'),thresholds=DACH_EXTREME_THRESHOLDS.wind.terrainBands.find(item=>item.id===terrain)?.levels||DACH_EXTREME_THRESHOLDS.wind.terrainBands[0].levels;for(let i=0;i<4;i++){rapid[i]=dachExtremeRucSupportProbability(gust,thresholds[i]);if(rapid[i]>0)rucEvidence[i]={value:gust}}driver=`ICON-D2-RUC Böen-Zustandskern (+${support.startHour}–${support.endHour} h)`}
 else if(kind==='thunderstorm'){
  const cape=Math.max(0,number(support.capeMu)??number(support.cape)??0),cin=Math.max(0,number(support.cinMu)??number(support.cin)??999),precip=Math.max(0,number(support.precipitationMm)||0),dbz=number(support.dbzCmax),organized=Math.max(Math.max(0,number(support.uhMax)||0)/100,Math.max(0,number(support.lpiMax)||0)/250,Math.max(0,(number(support.echoTopM)||0)-4500)/6500),cinLimits=[220,180,140,100],occurrence=Number.isFinite(epsWet)?clamp(epsWet/55,.2,1):.7,significantBonus=Number.isFinite(epsSignificant)?clamp((epsSignificant-20)/40,0,1)*4:0;
  for(let i=0;i<4;i++){const threshold=DACH_EXTREME_THRESHOLDS.thunderstorm.capeJkg[i],ingredientGate=cape>=threshold&&cin<=cinLimits[i]&&(i<2?precip>.05||Number.isFinite(dbz):precip>.2||organized>=.25||Number.isFinite(dbz)&&dbz>=35);if(ingredientGate&&base[i]>=5){let candidate=base[i]+(native?10:5)*occurrence+significantBonus;if(!Number.isFinite(epsWet)||epsWet>=20)candidate=Math.max(candidate,15);rapid[i]=Math.min(45,candidate)}}
  driver=native?'ICON-D2-RUC CAPE/CIN + Konvektionsdiagnostik + RUC-EPS-Niederschlag':'ICON-D2-RUC CAPE/CIN-Zustandskern + RUC-EPS-Niederschlag';
 }
 else if(kind==='snow'){
  const elevation=Math.max(-500,number(metrics.elevationM)||0),snowPhase=Math.max(0,number(support.snowPhaseWaterEquivalentMm)||0),tempMin=number(support.temperatureMinC),snowline=number(support.snowlineMinM),freezing=number(support.freezingLevelMinM),coldScore=(snowPhase>=.05?1:0)+(Number.isFinite(tempMin)&&tempMin<=1.5?1:0)+(Number.isFinite(snowline)&&snowline<=elevation+350?1:0)+(Number.isFinite(freezing)&&freezing<=elevation+500?1:0),wetSupport=Number.isFinite(epsWet)?clamp((epsWet-10)/55,0,1):.45,warmContradiction=Number.isFinite(tempMin)&&tempMin>2.5&&(!Number.isFinite(snowline)||snowline>elevation+800);
  for(let i=0;i<4;i++){let delta=0;if(base[i]>=5&&coldScore>=2&&wetSupport>.15)delta=Math.min(10,3+7*wetSupport);if(warmContradiction)delta-=Math.min(8,Math.max(2,base[i]*.22));const allowNew=native&&snowPhase>=.1&&wetSupport>=.3;calibrated[i]=dachExtremeRucConditionExisting(base[i],delta,i,{allowNew});epsCalibrationUsed=epsCalibrationUsed||Math.abs(calibrated[i]-base[i])>=.5}
  metrics.rucSnowPhaseSupport=coldScore;metrics.rucSnowWarmContradiction=warmContradiction;driver=`ICON-D2-RUC Temperatur/Schneefallgrenze${native?' + Niederschlagsphase':''} + RUC-EPS-Niederschlagsstützung`;
 }
 else if(kind==='ice'){
  const elevation=Math.max(-500,number(metrics.elevationM)||0),tempMin=number(support.temperatureMinC),freezing=number(support.freezingLevelMinM),rainPhase=Math.max(0,number(support.rainPhaseMm)||0),precip=Math.max(0,number(support.precipitationMm)||0),rh=number(support.rhMaxPct),wetSupport=Number.isFinite(epsWet)?clamp((epsWet-10)/55,0,1):.4,phaseSupport=(Number.isFinite(tempMin)&&tempMin<=.8?1:0)+(Number.isFinite(freezing)&&freezing<=elevation+650?1:0)+(rainPhase>=.05?1:0)+(Number.isFinite(rh)&&rh>=85?1:0),warmContradiction=Number.isFinite(tempMin)&&tempMin>2.5&&(!Number.isFinite(freezing)||freezing>elevation+1200);
  for(let i=0;i<4;i++){let delta=0;if(base[i]>=dachExtremeRucLevelMinimum(i)&&phaseSupport>=3&&wetSupport>.15)delta=Math.min(8,2+6*wetSupport);if(warmContradiction)delta-=Math.min(6,Math.max(2,base[i]*.18));calibrated[i]=dachExtremeRucConditionExisting(base[i],delta,i,{allowNew:false});epsCalibrationUsed=epsCalibrationUsed||Math.abs(calibrated[i]-base[i])>=.5}
  metrics.rucIcePhaseSupport=phaseSupport;metrics.rucIceWarmContradiction=warmContradiction;driver=`ICON-D2-RUC Temperatur/Nullgradgrenze${native?' + Regenphase':''} + RUC-EPS-Niederschlagsstützung`;
 }
 else return dachExtremeAttachThresholdEvidence(assessment,kind);
 const merged=calibrated.map((value,index)=>Math.max(number(value)||0,rapid[index]||0));if(epsCalibrationUsed)metrics.rucEpsCalibrationApplied=true;if(Number.isFinite(number(support.dbzCmax)))metrics.rucDbzCmax=Number(number(support.dbzCmax).toFixed(1));if(Number.isFinite(number(support.uhMax)))metrics.rucUhMax=Number(number(support.uhMax).toFixed(1));if(Number.isFinite(number(support.lpiMax)))metrics.rucLpiMax=Number(number(support.lpiMax).toFixed(1));if(Number.isFinite(number(support.echoTopM)))metrics.rucEchoTopM=Math.round(number(support.echoTopM));if(Number.isFinite(number(support.hailGspMax)))metrics.rucHailGspMax=Number(number(support.hailGspMax).toFixed(3));
 let updated=dachExtremeSignal(merged,metrics,[...(assessment.signal?.drivers||[]),driver],assessment.signal?.subhazards||[]);if(updated.signal){const index=updated.signal.intensity-1,evidence=rucEvidence[index],epsChanged=Math.abs((calibrated[index]||0)-(base[index]||0))>=.5;if(evidence&&number(rapid[index])>number(calibrated[index])){metrics.evidenceSource=epsMemberCount?'ICON-D2-RUC + RUC-EPS':'ICON-D2-RUC';if(kind==='rain'){metrics.rainMm=Number(number(evidence.value).toFixed(1));metrics.rainSpreadMm=0;metrics.windowHours=number(evidence.window)||1}else if(kind==='wind'){metrics.gustKmh=Number(number(evidence.value).toFixed(0));metrics.gustSpreadKmh=0}}else if(epsChanged)metrics.evidenceSource='ICON-D2-EPS + ICON-D2-RUC-EPS';updated={...updated,signal:{...updated.signal,metrics}}}
 return dachExtremeAttachThresholdEvidence(updated,kind)
}
function dachExtremeDominant(hazards){return Object.entries(hazards).sort((a,b)=>(b[1]?.intensity||0)-(a[1]?.intensity||0)||(b[1]?.probability||0)-(a[1]?.probability||0))[0]?.[0]}
function dachExtremeLastHour(row){const ends=['rain','wind_gusts_10m','snowfall'].map(field=>dachExtremeSeries(row,field).findLastIndex(Number.isFinite)).filter(index=>index>=0);return ends.length?Math.min(...ends):0}
async function dachExtremeOutlookData(profile='full',env={}){
 const now=Date.now(),cacheKey=profile,cachedOutlook=dachExtremeOutlookCache.get(cacheKey);if(cachedOutlook&&now-cachedOutlook.storedAt<30*60000)return cachedOutlook.data;
 try{const [regionalNowcast,rucRapid]=await Promise.all([typeof dwdKonrad3dRegionalSnapshot==='function'?dwdKonrad3dRegionalSnapshot().catch(()=>null):Promise.resolve(null),typeof dwdRucRapidExtremeSnapshot==='function'?dwdRucRapidExtremeSnapshot(env).catch(()=>null):Promise.resolve(null)]),grid=dachExtremeGrid(profile),config=grid.config,batches=[];for(let index=0;index<grid.points.length;index+=config.batchSize)batches.push(grid.points.slice(index,index+config.batchSize));const fetched=await dachExtremeFetchBatches(batches,config.concurrency),ensembleById=new Map(),diagnosticById=new Map();let staleBatches=0,failedBatches=0;for(const batch of fetched){if(!batch?.ensemble){failedBatches++;continue}if(batch.fromCache)staleBatches++;for(let index=0;index<batch.points.length;index++){const id=batch.points[index].id,ensemble=batch.ensemble[index],diagnostic=batch.diagnostic?.[index];if(ensemble)ensembleById.set(id,ensemble);if(diagnostic)diagnosticById.set(id,diagnostic)}}const availablePoints=grid.points.filter(point=>ensembleById.has(point.id)),dataCoverage=availablePoints.length/Math.max(1,grid.points.length);if(dataCoverage<DACH_EXTREME_MIN_DATA_COVERAGE)throw new Error(`ICON-D2-EPS-Datenabdeckung zu gering: ${availablePoints.length}/${grid.points.length} Rasterpunkte (${Math.round(dataCoverage*100)} %).`);const startEpoch=Math.max(...availablePoints.map(point=>Date.parse(`${ensembleById.get(point.id)?.hourly?.time?.[0]}Z`)).filter(Number.isFinite));for(const rows of[ensembleById,diagnosticById])for(const[id,row]of rows){const aligned=dachExtremeAlignRow(row,startEpoch);if(aligned)rows.set(id,aligned);else rows.delete(id)}const lastHours=availablePoints.map(point=>dachExtremeLastHour(ensembleById.get(point.id))).sort((a,b)=>b-a),horizon=Math.min(48,lastHours[Math.ceil(availablePoints.length*DACH_EXTREME_MIN_DATA_COVERAGE)-1]||0);if(!(horizon>=36))throw new Error('ICON-D2-EPS stellt weniger als 36 auswertbare Vorhersagestunden bereit.');const periods=DACH_EXTREME_PERIOD_SPECS.map(period=>({...period,...(period.endHour>horizon?{endHour:horizon,label:`+${period.startHour}–${horizon} h`}:{})})).map(period=>({...period,start:new Date(startEpoch+period.startHour*3600000).toISOString(),end:new Date(startEpoch+period.endHour*3600000).toISOString()})),cells=[];let diagnosticPoints=0;for(const point of availablePoints){const ensemble=ensembleById.get(point.id);if(!ensemble)continue;const diagnostic=diagnosticById.get(point.id),elevation=Math.round(number(ensemble?.elevation)??number(diagnostic?.elevation)??0);if(diagnostic?.hourly)diagnosticPoints++;const periodHazards={};for(const period of periods){const{start,end}=dachExtremeSteps(period),sumEnd=Math.max(end,period.startHour===24?49:0),assessments={thunderstorm:dachExtremeAttachThresholdEvidence(dachExtremeThunder(ensemble,diagnostic,start,end,elevation),'thunderstorm'),rain:dachExtremeAttachThresholdEvidence(dachExtremeRain(ensemble,start,sumEnd,elevation,1,1),'rain'),wind:dachExtremeAttachThresholdEvidence(dachExtremeWind(ensemble,start,end,elevation),'wind'),snow:dachExtremeAttachThresholdEvidence(dachExtremeSnow(ensemble,start,sumEnd,elevation,6,1),'snow'),ice:dachExtremeAttachThresholdEvidence(dachExtremeIce(ensemble,diagnostic,start,end,elevation),'ice')};for(const[kind,fields]of Object.entries({rain:['rain'],wind:['wind_gusts_10m'],snow:['snowfall']}))if(!dachExtremeFieldComplete(ensemble,fields,start,end))assessments[kind]={signal:null,probabilities:null};for(const kind of Object.keys(assessments))assessments[kind]=dachExtremeApplyRucSupport(assessments[kind],point,rucRapid,period,kind);assessments.thunderstorm=dachExtremeAttachThresholdEvidence(dachExtremeNowcastThunder(assessments.thunderstorm,point,regionalNowcast,period.id),'thunderstorm');const hazards={},probabilityFields={};for(const[kind,assessment]of Object.entries(assessments)){if(!assessment?.probabilities)continue;probabilityFields[kind]=assessment.probabilities;if(assessment.signal)hazards[kind]=assessment.signal}periodHazards[period.id]={hazards,probabilityFields,dominant:dachExtremeDominant(hazards)}}cells.push({...point,elevationM:elevation,periods:periodHazards})}const rucEpsExtreme=Boolean(rucRapid?.cells?.some(cell=>Object.values(cell?.periods||{}).some(row=>Number(row?.epsMemberCount)>0))),modelLabel=`DWD ICON-D2-EPS + ICON-D2${rucRapid?` · ICON-D2-RUC${rucEpsExtreme?'/RUC-EPS':''} 0–14 h (Rapid 0–6 h)`:''}${regionalNowcast?.available?' · KONRAD3D/Meso 0–6 h':''}`,modelRun=await dachExtremeModelRun(),coveragePct=Math.round(dataCoverage*100),partial=coveragePct<100||staleBatches>0,partialReason=partial?`${coveragePct} % des Analyserasters aktuell verfügbar${staleBatches?` · ${staleBatches} Batch${staleBatches===1?'':'es'} aus kurzzeitigem Teilcache`:''}${failedBatches?` · ${failedBatches} Batch${failedBatches===1?'':'es'} ausgelassen`:''}.`:undefined,limitations=['Mitteleuropäischer Ausblick über das vollständige ICON-D2-Modellgebiet, keine ortsscharfe Warnung.','Wahrscheinlichkeiten werden aus Ensemble-Mittel und -Streuung angenähert und auf 5 Prozentpunkte gerundet. Höhen und Werte gelten für die Modellzelle, nicht für den genauen Ort.','Hagel, Downbursts und Eisregen sind Umfeld- bzw. Wirkungsindikatoren, keine direkten Beobachtungen.',`12- und 24-h-Summen zählen in dem Zeitraum, in dem sie enden und mindestens zur Hälfte liegen; sie beginnen frühestens jetzt.${horizon<48?` ICON-D2-EPS reicht derzeit bis +${horizon} h; 24-h-Summen sind am Ende Mindestwerte aus den vorhandenen Stunden.`:''}`,'Überfrierende Nässe und Schneeglätte werden nicht bewertet, nur gefrierender Regen.'];if(rucRapid)limitations.splice(2,0,`ICON-D2-RUC ergänzt +0–6 h mit nativen 5-/15-min-Diagnosen, +6–12 h mit dem stündlichen Zustandskern und im +12–24-h-Fenster nur die tatsächlich verfügbare Teilabdeckung +12–14 h.${rucEpsExtreme?' RUC-EPS kalibriert kurzfristig Niederschlagswahrscheinlichkeiten; bei Schnee/Eis dient es nur als Niederschlagsstützung zusammen mit RUC-Phasen-/Temperaturdiagnostik und erzeugt keine eigenständige hohe Intensitätsstufe.':''} Ab +14 h bleibt die EPS/ICON-D2-Basis allein maßgeblich.`);if(partial)limitations.unshift(`Temporär reduzierte Datenabdeckung: ${partialReason}`);const data={scope:'Mitteleuropa',provider:'Eigene MID-Prognose',model:modelLabel,modelRun,checkedAt:new Date().toISOString(),periods,cells,partial,partialReason,grid:{rows:grid.rows,cols:grid.cols,latStep:Number(grid.latStep.toFixed(4)),lonStep:Number(grid.lonStep.toFixed(4)),bounds:DACH_EXTREME_BOUNDS,analysisBounds:grid.analysisBounds,pointCount:grid.points.length,availablePointCount:cells.length},thresholds:DACH_EXTREME_THRESHOLDS,quality:{ensembleMembers:20,probabilityMethod:'Überschreitungswahrscheinlichkeit aus EPS-Mittel und EPS-Streuung; zeitliche Abhängigkeit wird konservativ korreliert. ICON-D2-RUC darf bis +14 h nur bei tatsächlich überschrittener Intensitätsschwelle kurzfristig stützen; subthreshold RUC-Werte erzeugen keine höhere I-Stufe.',modelResolution:'ICON-D2 / ICON-D2-EPS etwa 2 km',displayGrid:`Gesamtes ICON-D2-Gebiet · ${config.label}`,dataCoveragePct:coveragePct,diagnosticCoveragePct:Math.round(diagnosticPoints/Math.max(1,cells.length)*100),rucRapid:rucRapid?{run:rucRapid.run,cells:Number(rucRapid.cells?.length)||0,nativePrecipitationSeconds:Number(rucRapid.nativePrecipitationSeconds)||300,convectiveSeconds:Number(rucRapid.convectiveSeconds)||900,horizonHours:Number(rucRapid.horizonHours)||6,rucEpsCalibrated:rucEpsExtreme,epsMemberCount:rucEpsExtreme?Math.max(0,...rucRapid.cells.flatMap(cell=>Object.values(cell?.periods||{}).map(row=>Number(row?.epsMemberCount)||0))):0}:undefined,nowcastObservation:regionalNowcast?.available?{provider:regionalNowcast.provider,observedAt:regionalNowcast.observedAt,ageMinutes:regionalNowcast.ageMinutes,cells:Number(regionalNowcast.cells?.length)||0}:undefined,limitations},officialWarning:false};dachExtremeOutlookCache.set(cacheKey,{storedAt:Date.now(),data});return data}catch(error){if(cachedOutlook&&now-cachedOutlook.storedAt<2*3600000)return{...cachedOutlook.data,stale:true,staleReason:'Wetterquelle vorübergehend nicht verfügbar.'};throw error}
}

/* Coarse regional potential beyond ICON-D2. No convective/icing inference. */
function dachExtendedMemberStatistics(point,expectedMembers=40){
 const hourly=point?.hourly||{},result={time:hourly.time};
 for(const [input,output]of [['rain','precipitation'],['wind_gusts_10m','wind_gusts_10m'],['snowfall','snowfall']]){
  const members=Object.entries(hourly).filter(([key,value])=>new RegExp(`^${input}(?:_member\\d{2})?$`).test(key)&&Array.isArray(value)).map(([,value])=>value);
  const means=[],spreads=[];for(let index=0;index<(hourly.time?.length||0);index++){
   const values=members.map(member=>number(member[index])).filter(Number.isFinite);
   if(values.length<Math.ceil(expectedMembers*.8)){means.push(null);spreads.push(null);continue}
   const mean=values.reduce((sum,value)=>sum+value,0)/values.length;
   means.push(mean);spreads.push(Math.sqrt(values.reduce((sum,value)=>sum+(value-mean)**2,0)/values.length));
  }result[output]=means;result[`${output}_spread`]=spreads;if(input!=='wind_gusts_10m')members.forEach((member,index)=>{result[`${output}_member${String(index).padStart(2,'0')}`]=member});
 }return{...point,hourly:result};
}
// A common UTC origin is mandatory: asynchronously fetched EPS batches may
// straddle model runs. Never combine their hourly indices as one forecast.
function dachExtendedTimeAxis(row){
 const times=row?.hourly?.time;
 if(!Array.isArray(times)||times.length<72||times.length>169)return undefined;
 const start=Date.parse(`${times[0]}Z`);
 if(!Number.isFinite(start))return undefined;
 for(let i=1;i<times.length;i++)if(Date.parse(`${times[i]}Z`)!==start+i*3600000)return undefined;
 return start;
}
function dachExtendedComplete(row,kind,period){const fields=kind==='rain'?['precipitation','precipitation_spread']:kind==='wind'?['wind_gusts_10m','wind_gusts_10m_spread']:['snowfall','snowfall_spread'];return fields.every(field=>dachExtremeSeries(row,field).slice(period.startHour+1,period.endHour+1).filter(Number.isFinite).length===period.endHour-period.startHour)}
// Two bounded upstream batches run together; missing batches remain missing evidence.
async function dachExtendedEachBatch(points,visit){
 const batches=[];for(let i=0;i<points.length;i+=16)batches.push(points.slice(i,i+16));
 let cursor=0;
 await Promise.all(Array.from({length:Math.min(2,batches.length)},async()=>{
  for(;;){const index=cursor++;if(index>=batches.length)return;await visit(batches[index])}
 }));
}
async function dachExtendedExtremeOutlookData(){
 const key='extended-v4',cached=dachExtremeOutlookCache.get(key);if(cached&&Date.now()-cached.storedAt<6*60*60*1000)return cached.data;
 const grid=dachExtremeGrid('fallback'),points=grid.points.filter(point=>point.row%2===0&&point.col%2===0),byId=new Map();
 await dachExtendedEachBatch(points,async batch=>{const url=new URL(OPEN_METEO_ENSEMBLE);for(const[k,v]of Object.entries({latitude:batch.map(p=>p.lat).join(','),longitude:batch.map(p=>p.lon).join(','),elevation:dachExtremeNativeHeight(batch),models:'dwd_icon_seamless_eps',hourly:'rain,wind_gusts_10m,snowfall',forecast_hours:'169',timezone:'GMT',wind_speed_unit:'kmh',precipitation_unit:'mm',cell_selection:'nearest'}))url.searchParams.set(k,v);
  try{const rows=dachExtremeModelRows(await dachExtremeFetchJson(url,'ICON-EPS Langfrist',6*60*60),batch.length,'ICON-EPS');batch.forEach((p,j)=>byId.set(p.id,dachExtendedMemberStatistics(rows[j])))}catch{ /* Incomplete ICON batches remain unknown; below-65% coverage fails closed. */ }
 });
 if(byId.size<points.length*.65)throw new Error('Regionaler Langfristausblick: zu geringe Datenabdeckung.');
 const runCounts=new Map();
 for(const row of byId.values()){const epoch=dachExtendedTimeAxis(row);if(epoch!==undefined)runCounts.set(epoch,(runCounts.get(epoch)||0)+1)}
 const origin=[...runCounts].sort((a,b)=>b[1]-a[1]||b[0]-a[0])[0]?.[0];
 for(const [id,row] of byId)if(dachExtendedTimeAxis(row)!==origin)byId.delete(id);
 if(byId.size<points.length*.65)throw new Error('Regionaler Langfristausblick: inkonsistente Zeitachsen oder Modellläufe.');
 const first=points.map(point=>byId.get(point.id)).filter(Boolean).sort((a,b)=>b.hourly.time.length-a.hourly.time.length)[0],times=first.hourly?.time||[],startEpoch=origin,specs=[{id:'48-72',label:'+48–72 h',startHour:48,endHour:72},{id:'72-96',label:'+72–96 h',startHour:72,endHour:96},{id:'96-120',label:'+96–120 h',startHour:96,endHour:120},{id:'120-144',label:'Tag 6',startHour:120,endHour:144},{id:'144-168',label:'Tag 7',startHour:144,endHour:168}];
 const periods=specs.filter(p=>times.length>p.endHour&&Number.isFinite(startEpoch)).map(p=>({...p,start:new Date(startEpoch+p.startHour*3600000).toISOString(),end:new Date(startEpoch+p.endHour*3600000).toISOString()}));if(!periods.length)throw new Error('Keine vollständigen Langfrist-Zeitfenster verfügbar.');
 // Retain every real 24-hour period even if its fields are unavailable; missing
 // fields display explicitly as unknown, never as a zero-probability all-clear.
 const anyComplete=periods.some(p=>['rain','wind','snow'].some(kind=>[...byId.values()].filter(row=>dachExtendedComplete(row,kind,p)).length>=points.length*.65));
 if(!anyComplete)throw new Error('Langfristfelder fehlen; Gefahrenstatus nicht bestimmbar.');
 const windById=new Map();
 // Only gusts are supplemented; models are never pooled into an artificial ensemble.
 if(periods.some(p=>[...byId.values()].filter(row=>dachExtendedComplete(row,'wind',p)).length<points.length*.65)){
  await dachExtendedEachBatch(points,async batch=>{const url=new URL(OPEN_METEO_ENSEMBLE);for(const[k,v]of Object.entries({latitude:batch.map(p=>p.lat).join(','),longitude:batch.map(p=>p.lon).join(','),elevation:dachExtremeNativeHeight(batch),models:'ecmwf_ifs025',hourly:'wind_gusts_10m',forecast_hours:'169',timezone:'GMT',wind_speed_unit:'kmh',cell_selection:'nearest'}))url.searchParams.set(k,v);
   try{const rows=dachExtremeModelRows(await dachExtremeFetchJson(url,'ECMWF-EPS Böen',6*60*60),batch.length,'ECMWF-EPS');batch.forEach((p,j)=>{const row=dachExtendedMemberStatistics(rows[j],51);if(JSON.stringify(row.hourly.time)===JSON.stringify(byId.get(p.id)?.hourly.time))windById.set(p.id,row)})}catch{ /* Other fully supported hazards remain available. */ }
  });
 }
 // Memoize per-period EPS admission once; the previous cell loop scanned the
 // entire regional grid for each hazard of each cell (quadratic work).
 const admissionByPeriod=new Map();
 for(const p of periods){
  const kinds={};
  for(const kind of ['rain','wind','snow']){
   const iconComplete=[...byId.values()].filter(row=>dachExtendedComplete(row,kind,p)).length;
   const useIfs=kind==='wind'&&iconComplete<points.length*.65;
   const sourceRows=useIfs?windById:byId;
   const available=(useIfs?[...windById.values()].filter(row=>dachExtendedComplete(row,kind,p)).length:iconComplete)>=points.length*.65;
   kinds[kind]={useIfs,sourceRows,available};
  }
  admissionByPeriod.set(p.id,kinds);
 }
 const cells=[];for(const point of points){const ensemble=byId.get(point.id);if(!ensemble)continue;const elevation=Math.round(number(ensemble.elevation)||0),cellPeriods={};for(const p of periods){const hazards={},probabilityFields={};for(const kind of['rain','wind','snow']){const {useIfs,sourceRows,available}=admissionByPeriod.get(p.id)[kind],source=sourceRows.get(point.id);if(!available||!dachExtendedComplete(source,kind,p))continue;
   const assessment=dachExtremeAttachThresholdEvidence(kind==='rain'?dachExtremeRain(ensemble,p.startHour+1,p.endHour+1,elevation,24):kind==='wind'?dachExtremeWind(source,p.startHour+1,p.endHour+1,elevation):dachExtremeSnow(ensemble,p.startHour+1,p.endHour+1,elevation,24),kind);probabilityFields[kind]=assessment.probabilities;if(assessment.signal)hazards[kind]={...assessment.signal,drivers:[`Regionales ${useIfs?'ECMWF-IFS-EPS':'ICON-EPS'}-Langfristsignal; Lage und Zeitfenster unsicher`],metrics:{...assessment.signal.metrics,evidenceSource:useIfs?'ECMWF-IFS-EPS':'ICON-EPS'}};
  }cellPeriods[p.id]={hazards,probabilityFields,dominant:dachExtremeDominant(hazards)}}cells.push({...point,row:point.row/2,col:point.col/2,elevationM:elevation,periods:cellPeriods})}
 const data={scope:'Mitteleuropa',provider:'Eigene MID-Prognose',model:`DWD ICON-EPS Seamless${windById.size?' + ECMWF-IFS-EPS Böen':''} · regionaler Langfristausblick`,checkedAt:new Date().toISOString(),officialWarning:false,periods,cells,grid:{rows:6,cols:10,latStep:grid.latStep*2,lonStep:grid.lonStep*2,bounds:DACH_EXTREME_BOUNDS,analysisBounds:grid.analysisBounds,pointCount:points.length,availablePointCount:cells.length},thresholds:DACH_EXTREME_THRESHOLDS,quality:{ensembleMembers:40,probabilityMethod:'Unkalibriert: Regen und Schnee als Anteil der EPS-Mitglieder über der Schwelle, Böen als Näherung aus Mittel und Streuung (mindestens 32/40 ICON bzw. 41/51 ECMWF je Stunde; Modelle getrennt); keine gesicherte Eintrittswahrscheinlichkeit.',modelResolution:'ICON-D2-/EU-/Global-EPS etwa 2/6,5/26 km; ECMWF-IFS025 etwa 25 km; stündliche API-Werte können interpoliert sein',displayGrid:'Grobes regionales Raster etwa 180–320 km',dataCoveragePct:Math.round(cells.length/points.length*100),diagnosticCoveragePct:0,limitations:['48–120 h: regionale Vorhinweise. Tag 6–7: unsicherer Gefahrenausblick.','Keine ortsscharfen Warnungen; keine Gewitter-/Eisregenbewertung im Langfristraster.','Böen werden bis Tag 7 nur bei vollständigen Tagesfenstern bewertet. Hinter dem ICON-Böenhorizont ergänzt ECMWF-IFS-EPS; fehlende Ergänzung bleibt eine Datenlücke. Keine Vorhinweise nach +168 h.','Regen und Schnee ausschließlich aus vollständigen 24-h-Summen; keine lokalen Starkregen- oder Eisregenwarnungen. Fehlende Zeitfenster werden nicht als Entwarnung dargestellt.']}};
 dachExtremeOutlookCache.set(key,{storedAt:Date.now(),data});return data;
}

// Every isolate used to recompute the whole grid. One shared result per site saves upstream quota;
// the model itself changes only every three hours.
async function dachShortCachedOutlook(request,env){
 const cache=typeof caches==='undefined'?undefined:caches.default,key=new Request(new URL('/mid-cache/extreme-short-v7',request.url)),cached=cache?await cache.match(key).catch(()=>undefined):undefined;
 let previous;try{previous=cached?await cached.json():undefined}catch{}
 const age=Date.now()-Date.parse(previous?.checkedAt||'');
 if(previous&&age>=0&&age<30*60*1000)return previous;
 try{const data=await dachExtremeOutlookData('full',env);if(cache&&!data.stale)await cache.put(key,new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json','Cache-Control':'public, max-age=10800'}})).catch(()=>{});return data}
 catch(error){if(previous&&age>=0&&age<3*60*60*1000)return{...previous,stale:true,staleReason:'Wetterquelle vorübergehend nicht verfügbar.'};throw error}
}

// Cache the computed regional result independently of isolate lifetime and client query strings.
async function dachExtendedCachedOutlook(request){
 const cache=typeof caches==='undefined'?undefined:caches.default,key=new Request(new URL(`/mid-cache/extreme-extended-v4`,request.url)),cached=cache?await cache.match(key).catch(()=>undefined):undefined;
 let previous;try{previous=cached?await cached.json():undefined}catch{}
 const age=Date.now()-Date.parse(previous?.checkedAt||'');
 if(previous&&age>=0&&age<6*60*60*1000)return previous;
 try{const data=await dachExtendedExtremeOutlookData();if(cache)await cache.put(key,new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json','Cache-Control':'public, max-age=86400'}})).catch(()=>{});return data}
 catch(error){if(previous&&age>=0&&age<24*60*60*1000)return{...previous,stale:true,staleReason:'Aktualisierung derzeit nicht möglich; letzter vollständiger regionaler Ausblick.'};throw error}
}
function pushConfigured(env){return Boolean(env?.MID_PUSH_SUBSCRIPTIONS&&env?.VAPID_PUBLIC_KEY&&env?.VAPID_PRIVATE_KEY&&env?.VAPID_SUBJECT)}
function pushNormaliseOrigin(value){try{const raw=String(value||'').trim();return raw?new URL(raw).origin.toLowerCase():''}catch{return''}}
function pushOrigins(env){const configured=String(env?.MID_ALLOWED_ORIGINS||env?.MID_ALLOWED_ORIGIN||'').split(/[\s,;]+/);return[...new Set([...PUSH_DEFAULT_ORIGINS,...configured].map(pushNormaliseOrigin).filter(Boolean))]}
function pushOriginAllowed(request,env){const origin=pushNormaliseOrigin(request.headers.get('origin'));if(!origin)return false;if(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/i.test(origin))return true;return pushOrigins(env).includes(origin)}
function netatmoNativeOriginAllowed(request,returnUrl){if(String(request.headers.get('origin')||'').toLowerCase()!=='capacitor://localhost')return false;try{const url=new URL(String(returnUrl||''));return url.protocol==='midwx:'&&url.hostname==='oauth'&&url.pathname==='/netatmo'&&!url.username&&!url.password&&!url.port}catch{return false}}
function pushB64Decode(value=''){const normalized=String(value).replace(/-/g,'+').replace(/_/g,'/'),padded=normalized+'='.repeat((4-normalized.length%4)%4),raw=atob(padded),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return bytes}
function pushB64Encode(value){const bytes=value instanceof Uint8Array?value:new Uint8Array(value);let raw='';for(let i=0;i<bytes.length;i++)raw+=String.fromCharCode(bytes[i]);return btoa(raw).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function pushConcat(...parts){const arrays=parts.map(part=>part instanceof Uint8Array?part:new Uint8Array(part)),length=arrays.reduce((sum,item)=>sum+item.length,0),out=new Uint8Array(length);let offset=0;for(const item of arrays){out.set(item,offset);offset+=item.length}return out}
async function pushHmac(key,data){const cryptoKey=await crypto.subtle.importKey('raw',key,{name:'HMAC',hash:'SHA-256'},false,['sign']);return new Uint8Array(await crypto.subtle.sign('HMAC',cryptoKey,data))}
async function pushHkdfExpand(prk,info,length){let result=new Uint8Array(0),previous=new Uint8Array(0),counter=1;while(result.length<length){previous=await pushHmac(prk,pushConcat(previous,info,new Uint8Array([counter++])));result=pushConcat(result,previous)}return result.slice(0,length)}
async function pushHash(value){return pushB64Encode(new Uint8Array(await crypto.subtle.digest('SHA-256',PUSH_ENCODER.encode(String(value)))))}
async function vapidToken(endpoint,env){const publicRaw=pushB64Decode(env.VAPID_PUBLIC_KEY),privateRaw=pushB64Decode(env.VAPID_PRIVATE_KEY);if(publicRaw.length!==65||publicRaw[0]!==4||privateRaw.length!==32)throw new Error('Ungültige VAPID-Schlüssel.');const jwk={kty:'EC',crv:'P-256',x:pushB64Encode(publicRaw.slice(1,33)),y:pushB64Encode(publicRaw.slice(33,65)),d:pushB64Encode(privateRaw),ext:true,key_ops:['sign']},key=await crypto.subtle.importKey('jwk',jwk,{name:'ECDSA',namedCurve:'P-256'},false,['sign']),header=pushB64Encode(PUSH_ENCODER.encode(JSON.stringify({typ:'JWT',alg:'ES256'}))),payload=pushB64Encode(PUSH_ENCODER.encode(JSON.stringify({aud:new URL(endpoint).origin,exp:Math.floor(Date.now()/1000)+12*3600,sub:String(env.VAPID_SUBJECT||'mailto:mid@meteomartini.invalid')}))),unsigned=`${header}.${payload}`,signature=new Uint8Array(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,PUSH_ENCODER.encode(unsigned)));return`${unsigned}.${pushB64Encode(signature)}`}
async function encryptPushPayload(subscription,payload){const clientPublic=pushB64Decode(subscription?.keys?.p256dh),authSecret=pushB64Decode(subscription?.keys?.auth);if(clientPublic.length!==65||authSecret.length<16)throw new Error('Ungültige Push-Abonnementschlüssel.');const clientKey=await crypto.subtle.importKey('raw',clientPublic,{name:'ECDH',namedCurve:'P-256'},false,[]),serverKeys=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']),shared=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:clientKey},serverKeys.privateKey,256)),serverPublic=new Uint8Array(await crypto.subtle.exportKey('raw',serverKeys.publicKey)),prkKey=await pushHmac(authSecret,shared),keyInfo=pushConcat(PUSH_ENCODER.encode('WebPush: info\0'),clientPublic,serverPublic),ikm=await pushHkdfExpand(prkKey,keyInfo,32),salt=crypto.getRandomValues(new Uint8Array(16)),prk=await pushHmac(salt,ikm),cek=await pushHkdfExpand(prk,PUSH_ENCODER.encode('Content-Encoding: aes128gcm\0'),16),nonce=await pushHkdfExpand(prk,PUSH_ENCODER.encode('Content-Encoding: nonce\0'),12),aesKey=await crypto.subtle.importKey('raw',cek,'AES-GCM',false,['encrypt']),record=pushConcat(PUSH_ENCODER.encode(JSON.stringify(payload)),new Uint8Array([2])),ciphertext=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce,tagLength:128},aesKey,record)),header=new Uint8Array(21+serverPublic.length),view=new DataView(header.buffer);header.set(salt,0);view.setUint32(16,4096,false);header[20]=serverPublic.length;header.set(serverPublic,21);return pushConcat(header,ciphertext)}
async function sendWebPush(subscription,payload,env){const body=await encryptPushPayload(subscription,payload),jwt=await vapidToken(subscription.endpoint,env),response=await fetch(subscription.endpoint,{method:'POST',headers:{Authorization:`vapid t=${jwt}, k=${env.VAPID_PUBLIC_KEY}`,'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',TTL:'300',Urgency:'normal'},body});return{ok:response.ok,status:response.status,expired:response.status===404||response.status===410}}
function pushFavoriteUrl(appUrl,favorite){try{const url=new URL(String(appUrl||'https://meteomartini.github.io/MID/'));url.searchParams.set('mid-favorite',String(favorite?.id||''));url.searchParams.set('mid-lat',String(favorite?.latitude??''));url.searchParams.set('mid-lon',String(favorite?.longitude??''));url.searchParams.set('mid-name',String(favorite?.name||'Ort').replace(/^Modelllaufänderung\s*·\s*/i,'').replace(/^Aktueller Standort\s*·\s*/i,''));if(favorite?.country)url.searchParams.set('mid-country',String(favorite.country));return url.toString()}catch{return String(appUrl||'https://meteomartini.github.io/MID/')}}
function pushLocationPayload(favorite){return{favoriteId:String(favorite?.id||''),latitude:number(favorite?.latitude),longitude:number(favorite?.longitude),locationName:String(favorite?.name||'Ort').replace(/^Modelllaufänderung\s*·\s*/i,'').replace(/^Aktueller Standort\s*·\s*/i,''),country:String(favorite?.country||'')}}
function validPushTimeZone(value){const zone=String(value||'').trim();if(!zone||zone.length>64||!/^[A-Za-z0-9_+\/-]+$/.test(zone))return'';try{return new Intl.DateTimeFormat('en-US',{timeZone:zone}).resolvedOptions().timeZone}catch{return''}}
function validPushTimeDisplayMode(value){return value==='absolute'?'absolute':'relative'}
function validPushFavorites(value){return(Array.isArray(value)?value:[]).map(item=>({id:String(item?.id||'').slice(0,100),name:String(item?.name||'Favorit').slice(0,100),latitude:number(item?.latitude),longitude:number(item?.longitude),country:String(item?.country||'').slice(0,40),timeZone:validPushTimeZone(item?.timeZone),rules:{precipitationStart:Boolean(item?.rules?.precipitationStart),thunderstormApproach:Boolean(item?.rules?.thunderstormApproach),forecastMaterialChange:Boolean(item?.rules?.forecastMaterialChange)}})).filter(item=>item.id&&item.latitude!==undefined&&item.longitude!==undefined&&(item.rules.precipitationStart||item.rules.thunderstormApproach||item.rules.forecastMaterialChange))}
const PUSH_NOTIFICATION_INTERVALS=[15,30,60,120,180],PUSH_PRECIPITATION_LEADS=[15,30,45,60,90,120],PUSH_PRECIPITATION_AMOUNTS=[.1,.2,.5,1,2,5],PUSH_PRECIPITATION_DURATIONS=[0,15,30,60,120,180];
function validPushNotificationInterval(value){const minutes=Math.round(Number(value));return PUSH_NOTIFICATION_INTERVALS.includes(minutes)?minutes:60}
function validPushPrecipitationAlert(value){const leadMinutes=Math.round(Number(value?.leadMinutes)),minimumAmountMm=Number(value?.minimumAmountMm),minimumDurationMinutes=Math.round(Number(value?.minimumDurationMinutes));return{leadMinutes:PUSH_PRECIPITATION_LEADS.includes(leadMinutes)?leadMinutes:60,minimumAmountMm:PUSH_PRECIPITATION_AMOUNTS.includes(minimumAmountMm)?minimumAmountMm:.1,minimumDurationMinutes:PUSH_PRECIPITATION_DURATIONS.includes(minimumDurationMinutes)?minimumDurationMinutes:0}}
function pushNotificationReady(lastAt,intervalMinutes,now=Date.now()){const previous=Date.parse(String(lastAt||''));return!Number.isFinite(previous)||now-previous>=validPushNotificationInterval(intervalMinutes)*60000}
function validPushSubscription(value){const endpoint=String(value?.endpoint||''),p256dh=String(value?.keys?.p256dh||''),auth=String(value?.keys?.auth||'');if(!/^https:\/\//i.test(endpoint)||!p256dh||!auth)return null;return{endpoint,expirationTime:value?.expirationTime??null,keys:{p256dh,auth}}}
const PUSH_SCHEDULE_METADATA_SCHEMA='mid-push-schedule-v1',PUSH_SCHEDULE_TICK_MINUTES=5,PUSH_HEARTBEAT_WRITE_MS=30*60*1000,PUSH_SCHEDULE_INDEX_SCHEMA='mid-push-schedule-index-v2',PUSH_SCHEDULE_INDEX_KEY='meta:push-schedule-index:v2';
function pushEntryCadenceMinutes(favorites,ventilation){if(favorites.some(item=>item.rules.precipitationStart||item.rules.thunderstormApproach))return 5;if(ventilation?.roomRules?.length)return 15;if(favorites.some(item=>item.rules.forecastMaterialChange))return 60;return 720}
function pushScheduleMetadata(entry){const favorites=validPushFavorites(entry?.favorites),ventilation=validVentilationPushConfig(entry?.ventilation);return{schema:PUSH_SCHEDULE_METADATA_SCHEMA,cadenceMinutes:pushEntryCadenceMinutes(favorites,ventilation),ruleCount:pushEntryRuleCount(favorites,ventilation)}}
function pushScheduleHash(value){let hash=0;for(const character of String(value||''))hash=(hash*31+character.charCodeAt(0))>>>0;return hash}
function pushScheduleItemDue(item,now=Date.now()){const metadata=item?.metadata,cadence=Math.max(PUSH_SCHEDULE_TICK_MINUTES,Number(metadata?.cadenceMinutes)||PUSH_SCHEDULE_TICK_MINUTES);if(metadata?.schema!==PUSH_SCHEDULE_METADATA_SCHEMA)return true;const slots=Math.max(1,Math.round(cadence/PUSH_SCHEDULE_TICK_MINUTES)),tick=Math.floor(now/(PUSH_SCHEDULE_TICK_MINUTES*60000));return(tick+pushScheduleHash(item?.name))%slots===0}
function putPushEntry(env,key,entry){return env.MID_PUSH_SUBSCRIPTIONS.put(key,JSON.stringify(entry),{metadata:pushScheduleMetadata(entry)})}
function pushScheduleIndexItems(value){return(Array.isArray(value)?value:[]).map(item=>({name:String(item?.name||''),metadata:item?.metadata&&typeof item.metadata==='object'?item.metadata:{}})).filter(item=>item.name.startsWith('sub:')).sort((a,b)=>a.name.localeCompare(b.name))}
function pushScheduleIndexSignature(items){return JSON.stringify(pushScheduleIndexItems(items))}
async function readPushScheduleIndex(env){const value=await env.MID_PUSH_SUBSCRIPTIONS.get(PUSH_SCHEDULE_INDEX_KEY,{type:'json'}).catch(()=>null);if(value?.schema!==PUSH_SCHEDULE_INDEX_SCHEMA||!Array.isArray(value?.items))return null;return{...value,items:pushScheduleIndexItems(value.items)}}
async function writePushScheduleIndex(env,items,existing=null){const normalized=pushScheduleIndexItems(items);if(existing&&pushScheduleIndexSignature(existing.items)===pushScheduleIndexSignature(normalized))return false;await env.MID_PUSH_SUBSCRIPTIONS.put(PUSH_SCHEDULE_INDEX_KEY,JSON.stringify({schema:PUSH_SCHEDULE_INDEX_SCHEMA,items:normalized,updatedAt:new Date().toISOString()}));return true}
function pushScheduleReconcileDue(now=Date.now()){const date=new Date(now);return date.getUTCMinutes()<5&&date.getUTCHours()%6===0}
async function pushScheduleIndexUpsert(env,key,entry){let index=await readPushScheduleIndex(env);if(!index){const listed=await pushSubscriptionKeyList(env);await writePushScheduleIndex(env,listed.keys,null);return true}const metadata=pushScheduleMetadata(entry),items=[...index.items.filter(item=>item.name!==key),{name:key,metadata}];return writePushScheduleIndex(env,items,index)}
async function pushScheduleIndexRemove(env,key){const index=await readPushScheduleIndex(env);if(!index||!index.items.some(item=>item.name===key))return false;return writePushScheduleIndex(env,index.items.filter(item=>item.name!==key),index)}
async function deletePushEntry(env,key){await env.MID_PUSH_SUBSCRIPTIONS.delete(key);await pushScheduleIndexRemove(env,key).catch(()=>undefined)}
function pushRegistrationSignature(entry){return JSON.stringify({subscription:validPushSubscription(entry?.subscription),favorites:validPushFavorites(entry?.favorites),ventilation:validVentilationPushConfig(entry?.ventilation),notificationIntervalMinutes:validPushNotificationInterval(entry?.notificationIntervalMinutes),precipitationAlert:validPushPrecipitationAlert(entry?.precipitationAlert),timeDisplayMode:validPushTimeDisplayMode(entry?.timeDisplayMode),deviceTimeZone:validPushTimeZone(entry?.deviceTimeZone),appUrl:String(entry?.appUrl||'')})}
// Preserve the newest readable registration while applying scheduler/test runtime.
// KV is eventually consistent; this is not an atomic compare-and-swap.
function latestPushTimestamp(...values){return values.filter(value=>Number.isFinite(Date.parse(String(value||'')))).sort((a,b)=>Date.parse(b)-Date.parse(a))[0]||''}
async function savePushRuntime(env,key,entry,next,metadataMissing=false){
 const current=await env.MID_PUSH_SUBSCRIPTIONS.get(key,{type:'json'});
 if(!current)return false; // Never resurrect an unsubscribed device.
 const sameRegistration=pushRegistrationSignature(current)===pushRegistrationSignature(entry);
 const updated={...current,lastNotificationAt:latestPushTimestamp(current.lastNotificationAt,next.lastNotificationAt),lastTestNotificationAt:latestPushTimestamp(current.lastTestNotificationAt,next.lastTestNotificationAt),state:sameRegistration&&next.state!==undefined?next.state:current.state};
 await putPushEntry(env,key,updated);
 if(metadataMissing)await pushScheduleIndexUpsert(env,key,updated).catch(()=>undefined);
 return true;
}
async function pushRegistrationStillCurrent(env,key,signature){const current=await env.MID_PUSH_SUBSCRIPTIONS.get(key,{type:'json'});return Boolean(current&&pushRegistrationSignature(current)===signature)}
async function pushSubscribe(request,env){
 if(!pushConfigured(env))return json({error:'Push-Dienst ist im Worker noch nicht konfiguriert.',version:WORKER_VERSION},503,{'cache-control':'no-store'});
 if(!pushOriginAllowed(request,env))return json({error:'Origin für Push-Verwaltung nicht zugelassen.',version:WORKER_VERSION},403,{'cache-control':'no-store'});
 let body;try{body=await request.json()}catch{return json({error:'Ungültiger JSON-Inhalt.',version:WORKER_VERSION},400,{'cache-control':'no-store'})}
 const subscription=validPushSubscription(body?.subscription);if(!subscription)return json({error:'Ungültiges Push-Abonnement.',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 const key=`sub:${await pushHash(subscription.endpoint)}`,existing=await env.MID_PUSH_SUBSCRIPTIONS.get(key,{type:'json'}).catch(()=>null),notificationIntervalMinutes=validPushNotificationInterval(body?.notificationIntervalMinutes),precipitationAlert=validPushPrecipitationAlert(body?.precipitationAlert),timeDisplayMode=validPushTimeDisplayMode(body?.timeDisplayMode),deviceTimeZone=validPushTimeZone(body?.deviceTimeZone),ventilation=validVentilationPushConfig(body?.ventilation),now=new Date().toISOString(),entry={subscription,favorites:validPushFavorites(body?.favorites),ventilation,notificationIntervalMinutes,precipitationAlert,timeDisplayMode,deviceTimeZone,lastNotificationAt:existing?.lastNotificationAt||'',lastTestNotificationAt:existing?.lastTestNotificationAt||'',appUrl:String(body?.appUrl||env.MID_APP_URL||'https://meteomartini.github.io/MID/').slice(0,500),userAgent:String(existing?.userAgent||body?.userAgent||'').slice(0,300),state:existing?.state&&typeof existing.state==='object'?existing.state:{},createdAt:existing?.createdAt||now,updatedAt:existing?.updatedAt||now},unchanged=Boolean(existing&&pushRegistrationSignature(existing)===pushRegistrationSignature(entry));
 if(!unchanged){entry.updatedAt=now;await putPushEntry(env,key,entry)}await pushScheduleIndexUpsert(env,key,entry);return json({ok:true,unchanged,favorites:entry.favorites.length,ventilationRooms:ventilation?.roomRules?.length||0,notificationIntervalMinutes,precipitationAlert,timeDisplayMode:entry.timeDisplayMode,deviceTimeZone:entry.deviceTimeZone,version:WORKER_VERSION},200,{'cache-control':'no-store'})
}
async function pushUnsubscribe(request,env){
 if(!pushConfigured(env))return json({error:'Push-Dienst ist im Worker noch nicht konfiguriert.',version:WORKER_VERSION},503,{'cache-control':'no-store'});
 if(!pushOriginAllowed(request,env))return json({error:'Origin für Push-Verwaltung nicht zugelassen.',version:WORKER_VERSION},403,{'cache-control':'no-store'});
 let body;try{body=await request.json()}catch{return json({error:'Ungültiger JSON-Inhalt.',version:WORKER_VERSION},400,{'cache-control':'no-store'})}
 const endpoint=String(body?.endpoint||body?.subscription?.endpoint||'');if(!/^https:\/\//i.test(endpoint))return json({error:'Ungültige Push-Abonnementadresse.',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 const key=`sub:${await pushHash(endpoint)}`;await deletePushEntry(env,key);return json({ok:true,version:WORKER_VERSION},200,{'cache-control':'no-store'})
}
function pushEntryRuleCount(favorites,ventilation){return favorites.reduce((sum,item)=>sum+Number(Boolean(item.rules.precipitationStart))+Number(Boolean(item.rules.thunderstormApproach))+Number(Boolean(item.rules.forecastMaterialChange)),0)+(ventilation?.roomRules?.length||0)}
function pushEntryLastError(entry){const state=entry?.state&&typeof entry.state==='object'?entry.state:{};for(const row of Object.values(state))if(row&&typeof row==='object')for(const key of['precipitationError','thunderError','forecastChangeError','ventilationError']){const value=String(row[key]||'').trim();if(value)return value.slice(0,240)}return''}
function pushSchedulerHealth(heartbeat){const stamp=String(heartbeat?.completedAt||heartbeat?.startedAt||''),epoch=Date.parse(stamp),ageMs=Number.isFinite(epoch)?Date.now()-epoch:Number.POSITIVE_INFINITY;return{schedulerHealthy:Number.isFinite(ageMs)&&ageMs>=0&&ageMs<=PUSH_SCHEDULER_HEALTH_MS,schedulerLastRunAt:stamp||undefined,schedulerAgeMs:Number.isFinite(ageMs)?ageMs:undefined}}
async function pushStatus(request,env){
 if(!pushConfigured(env))return json({configured:false,registered:false,schedulerHealthy:false,error:'Push-Dienst ist im Worker noch nicht vollständig konfiguriert.',version:WORKER_VERSION},200,{'cache-control':'no-store'});
 if(!pushOriginAllowed(request,env))return json({error:'Origin für Push-Verwaltung nicht zugelassen.',version:WORKER_VERSION},403,{'cache-control':'no-store'});
 let body;try{body=await request.json()}catch{return json({error:'Ungültiger JSON-Inhalt.',version:WORKER_VERSION},400,{'cache-control':'no-store'})}const endpoint=String(body?.endpoint||'');if(!/^https:\/\//i.test(endpoint))return json({error:'Ungültige Push-Abonnementadresse.',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 const key=`sub:${await pushHash(endpoint)}`,[entry,heartbeat]=await Promise.all([env.MID_PUSH_SUBSCRIPTIONS.get(key,{type:'json'}).catch(()=>null),env.MID_PUSH_SUBSCRIPTIONS.get(PUSH_SCHEDULER_HEARTBEAT_KEY,{type:'json'}).catch(()=>null)]),favorites=entry?validPushFavorites(entry.favorites):[],scheduler=pushSchedulerHealth(heartbeat);return json({ok:true,configured:true,registered:Boolean(entry),timeDisplayMode:entry?validPushTimeDisplayMode(entry.timeDisplayMode):undefined,deviceTimeZone:entry?validPushTimeZone(entry.deviceTimeZone):undefined,activeFavorites:favorites.length,activeRules:pushEntryRuleCount(favorites,validVentilationPushConfig(entry?.ventilation)),updatedAt:entry?.updatedAt,checkedAt:entry?.checkedAt,lastNotificationAt:entry?.lastNotificationAt,lastError:entry?pushEntryLastError(entry):'',...scheduler,schedulerSubscriptions:number(heartbeat?.subscriptions)||0,schedulerComplete:Boolean(heartbeat?.complete),version:WORKER_VERSION},200,{'cache-control':'no-store'})
}
async function pushTest(request,env){
 if(!pushConfigured(env))return json({error:'Push-Dienst ist im Worker noch nicht konfiguriert.',version:WORKER_VERSION},503,{'cache-control':'no-store'});if(!pushOriginAllowed(request,env))return json({error:'Origin für Push-Verwaltung nicht zugelassen.',version:WORKER_VERSION},403,{'cache-control':'no-store'});let body;try{body=await request.json()}catch{return json({error:'Ungültiger JSON-Inhalt.',version:WORKER_VERSION},400,{'cache-control':'no-store'})}const endpoint=String(body?.endpoint||'');if(!/^https:\/\//i.test(endpoint))return json({error:'Ungültige Push-Abonnementadresse.',version:WORKER_VERSION},400,{'cache-control':'no-store'});const key=`sub:${await pushHash(endpoint)}`,entry=await env.MID_PUSH_SUBSCRIPTIONS.get(key,{type:'json'}).catch(()=>null);if(!entry)return json({error:'Dieses Gerät ist im MID-Worker nicht als Push-Empfänger registriert.',version:WORKER_VERSION},404,{'cache-control':'no-store'});const subscription=validPushSubscription(entry.subscription);if(!subscription)return json({error:'Das gespeicherte Push-Abonnement ist ungültig.',version:WORKER_VERSION},409,{'cache-control':'no-store'});const lastTest=Date.parse(String(entry.lastTestNotificationAt||''));if(Number.isFinite(lastTest)&&Date.now()-lastTest<30000)return json({error:'Bitte vor einer weiteren Testmitteilung kurz warten.',version:WORKER_VERSION},429,{'cache-control':'no-store'});const sent=await sendWebPush(subscription,{title:'MID · Testbenachrichtigung',body:'Die MID-Push-Verbindung zu diesem Gerät funktioniert.',tag:'mid-push-test',url:String(entry.appUrl||env.MID_APP_URL||'https://midwx.app/'),timestamp:Date.now(),renotify:false},env);if(sent.expired){if(await pushRegistrationStillCurrent(env,key,pushRegistrationSignature(entry)))await deletePushEntry(env,key);return json({error:'Das Push-Abonnement ist beim Browser nicht mehr gültig. Bitte Benachrichtigungen erneut aktivieren.',version:WORKER_VERSION},410,{'cache-control':'no-store'})}if(!sent.ok)return json({error:`Push-Anbieter meldet HTTP ${sent.status}.`,version:WORKER_VERSION},502,{'cache-control':'no-store'});const sentAt=new Date().toISOString();await savePushRuntime(env,key,entry,{lastTestNotificationAt:sentAt});return json({ok:true,sentAt,version:WORKER_VERSION},200,{'cache-control':'no-store'})
}
function pushPrecipitationRelativeText(value){const minutes=Number(value);if(!Number.isFinite(minutes)||minutes<0)return'';if(minutes<=2)return'in wenigen Minuten';const step=minutes<=30?5:10,rounded=Math.max(step,Math.round(minutes/step)*step),hours=Math.floor(rounded/60),rest=rounded%60;if(!hours)return`in ca. ${rounded} Minuten`;return`in ca. ${hours} ${hours===1?'Stunde':'Stunden'}${rest?` ${rest} Minuten`:''}`}
function pushPrecipitationDurationText(value){const minutes=Number(value);if(!Number.isFinite(minutes)||minutes<=0)return'';const step=minutes<60?5:15,rounded=Math.max(step,Math.round(minutes/step)*step),hours=Math.floor(rounded/60),rest=rounded%60;return hours?`ca. ${hours} ${hours===1?'Stunde':'Stunden'}${rest?` ${rest} Minuten`:''}`:`ca. ${rest} Minuten`}
function pushPrecipitationTiming(event,mode,zone,now=Date.now()){
 const relative=pushPrecipitationRelativeText(event?.upcomingMinutes),fallback={title:relative,body:relative};if(mode!=='absolute'||!validPushTimeZone(zone))return fallback;
 const epoch=Date.parse(String(event?.upcomingAt||''));if(!Number.isFinite(epoch)||epoch<now-60000)return fallback;
 try{const date=new Date(Math.round(epoch/300000)*300000),format={timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'},clock=new Intl.DateTimeFormat('de-DE',format).format(date),key=e=>new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(e)),day=key(epoch)===key(now)?'':new Intl.DateTimeFormat('de-DE',{timeZone:zone,weekday:'short',day:'2-digit',month:'2-digit'}).format(date)+' ',abbreviation=new Intl.DateTimeFormat('de-DE',{timeZone:zone,timeZoneName:'short'}).formatToParts(date).find(p=>p.type==='timeZoneName')?.value||zone;return{title:`ab ca. ${day}${clock} Uhr`,body:`gegen ${day}${clock} Uhr (${abbreviation})`}}
 catch{return fallback}
}
function pushPrecipitationKind(signal){return[56,57,66,67].includes(signal.code)?'Gefrierender Regen':[68,69,83,84].includes(signal.code)?'Schneeregen':signal.snowfall>=.02||[71,73,75,77,85,86].includes(signal.code)?'Schnee':signal.showers>=.02||FORECAST_SHOWER_CODES.has(signal.code)?'Schauer':'Regen'}
function pushPrecipitationAmount(signal){return Math.max(0,number(signal?.precipitation)??0,(number(signal?.rain)??0)+(number(signal?.showers)??0),(number(signal?.snowfall)??0)*.1)}
function pushRadarFrameAmount(frame){const direct=number(frame?.amountMm);if(Number.isFinite(direct))return Math.max(0,direct);const rate=Math.max(0,number(frame?.rate)||0);return rate*5/60}
function pushPrecipitationDurationMinutes(group,stepMinutes=15){if(!group?.length)return 0;const first=Number(group[0].time),last=Number(group.at(-1).time),span=Number.isFinite(first)&&Number.isFinite(last)?Math.round((last-first)/60000):0;return Math.max(stepMinutes,span+stepMinutes)}
function pushPrecipitationEvent(group,alert,stepMinutes){if(!group?.length)return null;const expectedAmountMm=group.reduce((sum,row)=>sum+row.amount,0),durationMinutes=pushPrecipitationDurationMinutes(group,stepMinutes);if(expectedAmountMm<alert.minimumAmountMm||durationMinutes<alert.minimumDurationMinutes)return null;return{upcomingMinutes:Math.max(0,group[0].minutes),upcomingKey:group[0].key,upcomingAt:new Date(group[0].time).toISOString(),expectedAmountMm,durationMinutes,kind:pushPrecipitationKind(group[0].signal)}}
async function pushRadarPrecipitationState(favorite,alert){const radar=await radarNowcastForPoint(favorite.latitude,favorite.longitude,favorite.country,'dwd',true).catch(()=>null);if(!radar||radar.source==='model'||radar.coverage===false||radar.temporaryUnavailable)return null;const threshold=Math.max(.05,number(radar.siteEchoThreshold)||.05),now=Date.now(),active=Math.max(0,number(radar.currentRate)||0)>=threshold,series=Array.isArray(radar.nowcastSeries)?radar.nowcastSeries:[],rows=[];for(const frame of series){const time=Date.parse(String(frame?.time||'')),minutes=Math.round((time-now)/60000),rate=Math.max(0,number(frame?.rate)||0),amount=pushRadarFrameAmount(frame),meaningful=rate>=threshold||amount>=.01;if(!Number.isFinite(time)||minutes<0||minutes>Math.max(180,alert.leadMinutes+90)||!meaningful)continue;rows.push({time,minutes,key:String(frame.time||time),amount,rate,signal:{precipitation:amount,rain:amount,showers:0,snowfall:0,code:61}})}let event;if(!active&&rows.length){const groups=[];for(const row of rows){const last=groups.at(-1),previous=last?.at(-1);if(last&&previous&&row.time-previous.time<=10*60000)last.push(row);else groups.push([row])}event=groups.map(group=>pushPrecipitationEvent(group,alert,5)).find(item=>item&&item.upcomingMinutes<=alert.leadMinutes)}return{active,upcomingMinutes:event?.upcomingMinutes,upcomingKey:event?.upcomingKey||'',upcomingAt:event?.upcomingAt||'',kind:event?.kind||'Niederschlag',expectedAmountMm:event?.expectedAmountMm||0,durationMinutes:event?.durationMinutes||0,leadMinutes:alert.leadMinutes,minimumAmountMm:alert.minimumAmountMm,minimumDurationMinutes:alert.minimumDurationMinutes,source:'radar'}}
async function pushWeatherState(favorite,alertSettings){const alert=validPushPrecipitationAlert(alertSettings),url=new URL('https://api.open-meteo.com/v1/forecast');url.searchParams.set('latitude',String(favorite.latitude));url.searchParams.set('longitude',String(favorite.longitude));url.searchParams.set('timezone','GMT');url.searchParams.set('forecast_minutely_15','24');url.searchParams.set('past_minutely_15','1');url.searchParams.set('current','precipitation,rain,showers,snowfall,weather_code,cloud_cover');url.searchParams.set('minutely_15',CORE_FORECAST_MINUTELY);const[data,radar]=await Promise.all([fetchJson(url.toString()),pushRadarPrecipitationState(favorite,alert)]),current=data?.current??{},currentSignal=reconcileForecastPrecipitation(current.precipitation,100,current.weather_code,current.cloud_cover,{rain:current.rain,showers:current.showers,snowfall:current.snowfall,observed:true}),modelActive=pushPrecipitationAmount(currentSignal)>=.03,times=data?.minutely_15?.time??[],m=data?.minutely_15??{},now=Date.now(),rows=[];for(let i=0;i<times.length;i++){const time=Date.parse(`${times[i]}Z`),minutes=Math.round((time-now)/60000);if(!Number.isFinite(time)||minutes<0||minutes>360)continue;const signal=reconcileForecastPrecipitation(m.precipitation?.[i],m.precipitation_probability?.[i],m.weather_code?.[i],undefined,{rain:m.rain?.[i],showers:m.showers?.[i],snowfall:m.snowfall?.[i],sunshineDuration:m.sunshine_duration?.[i],leadHours:Math.max(0,minutes/60)}),amount=pushPrecipitationAmount(signal),meaningful=amount>=.01||signal.probability>=55&&FORECAST_PRECIPITATION_CODES.has(signal.code);rows.push({time,minutes,key:String(times[i]),signal,amount,meaningful})}let upcomingMinutes,upcomingKey='',upcomingAt='',kind=pushPrecipitationKind(currentSignal),expectedAmountMm=0,durationMinutes=0,source='model';if(!modelActive){const groups=[];for(const row of rows){if(!row.meaningful)continue;const last=groups.at(-1),previous=last?.at(-1);if(last&&previous&&row.time-previous.time<=20*60000)last.push(row);else groups.push([row])}const event=groups.map(group=>pushPrecipitationEvent(group,alert,15)).find(item=>item&&item.upcomingMinutes<=alert.leadMinutes);if(event){upcomingMinutes=event.upcomingMinutes;upcomingKey=event.upcomingKey;upcomingAt=event.upcomingAt;expectedAmountMm=event.expectedAmountMm;durationMinutes=event.durationMinutes;kind=event.kind}}const active=Boolean(radar?.active)||modelActive,radarBetter=radar&&!radar.active&&radar.upcomingMinutes!==undefined&&(upcomingMinutes===undefined||radar.upcomingMinutes<=upcomingMinutes+10||radar.expectedAmountMm>=Math.max(alert.minimumAmountMm,expectedAmountMm));if(radarBetter){upcomingMinutes=radar.upcomingMinutes;upcomingKey=`radar:${radar.upcomingKey}`;upcomingAt=radar.upcomingAt||'';expectedAmountMm=Math.max(expectedAmountMm,radar.expectedAmountMm);durationMinutes=radar.durationMinutes;kind=radar.kind;source='radar'}return{active,upcomingMinutes,upcomingKey,upcomingAt,kind,expectedAmountMm,durationMinutes,leadMinutes:alert.leadMinutes,minimumAmountMm:alert.minimumAmountMm,minimumDurationMinutes:alert.minimumDurationMinutes,source}}
function pushThunderState(result){const candidates=Array.isArray(result?.nearbyCells)?result.nearbyCells:[],eligible=candidates.map(cell=>{const currentDistanceKm=number(cell?.currentDistanceKm),forecastDistanceKm=number(cell?.forecastDistanceKm),effectiveDistanceKm=number(cell?.forecastEffectiveDistanceKm??cell?.relevanceDistanceKm),arrivalMinutes=number(cell?.arrivalMinutes),near=Number.isFinite(currentDistanceKm)&&currentDistanceKm<=20,approaching=Boolean(!near&&cell?.isApproaching&&Number.isFinite(effectiveDistanceKm)&&effectiveDistanceKm<=35&&(!Number.isFinite(arrivalMinutes)||arrivalMinutes<=60));return{cell,currentDistanceKm,forecastDistanceKm,effectiveDistanceKm,arrivalMinutes,near,approaching,rank:near?currentDistanceKm:(effectiveDistanceKm??999)}}).filter(row=>row.near||row.approaching).sort((a,b)=>Number(a.rank)-Number(b.rank)),selected=eligible[0];if(!selected)return{active:false};const{cell,currentDistanceKm,forecastDistanceKm,effectiveDistanceKm,arrivalMinutes,near,approaching}=selected,status=near?(currentDistanceKm<1?'at-site':'near'):'approaching';return{active:true,key:String(cell.id||`${Math.round(Number(cell.latitude)||0)}:${Math.round(Number(cell.longitude)||0)}`),status,currentDistanceKm,forecastDistanceKm,effectiveDistanceKm,arrivalMinutes:approaching&&Number.isFinite(arrivalMinutes)&&arrivalMinutes>0?arrivalMinutes:undefined}}
function pushVisibleLocationName(favorite){return String(favorite?.name||'Ort').replace(/^Modelllaufänderung\s*·\s*/i,'').replace(/^Aktueller Standort\s*·\s*/i,'').trim()||'Ort'}
function pushLocationPhrases(favorite){const tracked=String(favorite?.id||'')==='tracked-location'||/^Aktueller Standort\s*·/i.test(String(favorite?.name||'')),name=pushVisibleLocationName(favorite);return tracked?{at:'am Standort',toward:'dem Standort',from:'vom Standort',name:'Standort'}:{at:`bei ${name}`,toward:name,from:`von ${name}`,name}}
function thunderPushBody(result,favorite){const current=Number(result?.currentDistanceKm),forecast=Number(result?.forecastDistanceKm),arrival=Number(result?.arrivalMinutes);if(result?.status==='at-site'||Number.isFinite(current)&&current<1)return'Gewitterzelle unmittelbar am Standort. Keine amtliche Warnung.';if(result?.status==='near'||Number.isFinite(current)&&current<=20)return`Gewitterzelle aktuell ca. ${Math.max(1,Math.round(current))} km entfernt. Keine amtliche Warnung.`;const currentText=Number.isFinite(current)?` · aktuell ca. ${Math.max(1,Math.round(current))} km`:'',approachText=Number.isFinite(arrival)&&arrival>0?` · Annäherung in ${Math.round(arrival)} min${Number.isFinite(forecast)?` auf ca. ${Math.max(0,Math.round(forecast))} km`:''}`:'';return`Gewitterzelle nähert sich${currentText}${approachText}. Keine amtliche Warnung.`}
function pushForecastRounded(value,digits=1){const n=Number(value);if(!Number.isFinite(n))return 0;const factor=10**digits;return Math.round(n*factor)/factor}
async function pushForecastState(favorite,env){
 const url=new URL('https://mid.internal/?mode=forecast-fusion');url.searchParams.set('lat',String(favorite.latitude));url.searchParams.set('lon',String(favorite.longitude));if(favorite.country)url.searchParams.set('country',String(favorite.country));const response=await forecastFusionResponse(url,env);if(!response.ok)throw new Error(`Kanonische MID-Prognose HTTP ${response.status}`);const data=await response.json(),daily=Array.isArray(data?.days)?data.days:[],hours=Array.isArray(data?.weatherHours)?data.weatherHours:[];if(!daily.length||!hours.length)throw new Error('Kanonische MID-Prognose für Änderungsalarm nicht verfügbar.');const rows=daily.slice(0,3).map(day=>({date:String(day.date),max:pushForecastRounded(day.max),min:pushForecastRounded(day.min),precipitation:pushForecastRounded(day.precipitation),rain:pushForecastRounded(day.rain),showers:pushForecastRounded(day.showers),snowfall:pushForecastRounded(day.snowfall),probability:Math.round(number(day.probability)||0),gust:pushForecastRounded(day.gust)})),now=Date.now()-3600000;let onset='';for(const hour of hours){const epoch=number(hour?.epoch);if(!Number.isFinite(epoch)||epoch<now)continue;if(epoch>now+3*86400000)break;const signal=reconcileForecastPrecipitation(hour.precipitation,hour.probability,hour.code,hour.cloud,{rain:hour.rain,showers:hour.showers,snowfall:hour.snowfall,lowCloud:hour.lowCloud,humidity:hour.humidity,cape:hour.cape,liftedIndex:hour.liftedIndex,convectiveInhibition:hour.convectiveInhibition,sunshineDuration:hour.sunshineDuration,isDay:hour.isDay,leadHours:(epoch-Date.now())/3600000});if(signal.precipitation>=.1||signal.probability>=65){onset=String(hour.time||new Date(epoch).toISOString());break}}const signature=JSON.stringify({rows,onset});return{signature,rows,onset,checkedAt:new Date().toISOString(),source:'canonical-forecast-fusion'}}
function pushForecastChangeEvents(previous,current){if(!previous?.rows?.length||!current?.rows?.length)return[];const before=new Map(previous.rows.map(row=>[row.date,row])),events=[];for(const row of current.rows.slice(0,7)){const old=before.get(row.date);if(!old)continue;const add=(metric,delta,threshold,unit,label)=>{if(Math.abs(delta)>=threshold)events.push({metric,date:row.date,delta,label,text:`${label} ${delta>0?'+':''}${Math.round(delta*10)/10} ${unit}`})};add('tmax',row.max-old.max,2.5,'K','Tmax');add('tmin',row.min-old.min,2.5,'K','Tmin');add('probability',row.probability-old.probability,25,'%-Punkte','Regenwahrscheinlichkeit');add('gust',row.gust-old.gust,12,'kt','Böen');const rainDelta=row.precipitation-old.precipitation,rainReference=Math.max(row.precipitation,old.precipitation);if(Math.abs(rainDelta)>=5&&(rainReference>=5||Math.abs(rainDelta)>=10))events.push({metric:'precipitation',date:row.date,delta:rainDelta,label:'Niederschlag',text:`Niederschlag ${rainDelta>0?'+':''}${Math.round(rainDelta*10)/10} mm`})}if(previous.onset&&current.onset){const delta=(Date.parse(current.onset)-Date.parse(previous.onset))/3600000;if(Number.isFinite(delta)&&Math.abs(delta)>=2)events.push({metric:'onset',delta,label:'Regenbeginn',text:`Regenbeginn ${Math.abs(Math.round(delta))} h ${delta>0?'später':'früher'}`})}else if(previous.onset&&!current.onset)events.push({metric:'onset',delta:0,label:'Regenbeginn',text:'Niederschlag aus dem 8-Tage-Fenster verschwunden'});else if(!previous.onset&&current.onset)events.push({metric:'onset',delta:0,label:'Regenbeginn',text:'Niederschlag neu im 8-Tage-Fenster'});return events.slice(0,8)}
function pushForecastEventText(event){const date=event.date?new Intl.DateTimeFormat('de-DE',{weekday:'short',day:'2-digit',month:'2-digit',timeZone:'UTC'}).format(new Date(`${event.date}T12:00:00Z`)):'Nächster Zeitraum';return`${date}: ${event.text}`}
async function pushMapLimited(items,limit,task){let cursor=0;const workers=Array.from({length:Math.min(limit,items.length)},async()=>{while(cursor<items.length){const index=cursor++;await task(items[index],index)}});await Promise.all(workers)}
async function evaluatePushEntry(key,entry,env,weatherCache,thunderCache,forecastCache,netatmoCache,ventilationForecastCache,metadataMissing=false){
 const registrationSignature=pushRegistrationSignature(entry),subscription=validPushSubscription(entry?.subscription);if(!subscription){if(await pushRegistrationStillCurrent(env,key,registrationSignature))await deletePushEntry(env,key);return}
 const favorites=validPushFavorites(entry?.favorites),state=entry?.state&&typeof entry.state==='object'?entry.state:{},appUrl=String(entry?.appUrl||env.MID_APP_URL||'https://meteomartini.github.io/MID/'),notificationIntervalMinutes=validPushNotificationInterval(entry?.notificationIntervalMinutes),precipitationAlert=validPushPrecipitationAlert(entry?.precipitationAlert),timeDisplayMode=validPushTimeDisplayMode(entry?.timeDisplayMode),deviceTimeZone=validPushTimeZone(entry?.deviceTimeZone),before=JSON.stringify({subscription,favorites,ventilation:validVentilationPushConfig(entry?.ventilation),notificationIntervalMinutes,lastNotificationAt:String(entry?.lastNotificationAt||''),state});let expired=false,changed=false,lastNotificationAt=String(entry?.lastNotificationAt||'');
 const canNotify=()=>pushNotificationReady(lastNotificationAt,notificationIntervalMinutes),markNotificationSent=()=>{lastNotificationAt=new Date().toISOString();changed=true;return lastNotificationAt};
 for(const favorite of favorites){
  const old=state[favorite.id]??{},next={...old};
  if(favorite.rules.precipitationStart){
   const cacheKey=`${favorite.latitude.toFixed(4)}:${favorite.longitude.toFixed(4)}:${precipitationAlert.leadMinutes}:${precipitationAlert.minimumAmountMm}:${precipitationAlert.minimumDurationMinutes}`;let weather=weatherCache.get(cacheKey);if(!weather){weather=pushWeatherState(favorite,precipitationAlert);weatherCache.set(cacheKey,weather)}
   try{
    const result=await weather,eventKey=result.upcomingKey||'',triggerUpcoming=!result.active&&result.upcomingMinutes!==undefined&&!old.rainEventKey,trigger=triggerUpcoming;let advanceState=!trigger;
    if(trigger&&canNotify()){
     if(!await pushRegistrationStillCurrent(env,key,registrationSignature))return;
     const place=pushLocationPhrases(favorite),timeZone=validPushTimeZone(favorite.timeZone)||deviceTimeZone,timing=pushPrecipitationTiming(result,timeDisplayMode,timeZone),amountText=Number(result.expectedAmountMm)>=.1?` · ${Number(result.expectedAmountMm)<1?Number(result.expectedAmountMm).toLocaleString('de-DE',{maximumFractionDigits:1}):Math.round(Number(result.expectedAmountMm))} mm`:'',duration=pushPrecipitationDurationText(result.durationMinutes),durationText=duration?` · Dauer ${duration}`:'',body=`${place.name} · Beginn ${timing.body}${durationText}${amountText}.`,sent=await sendWebPush(subscription,{title:`MID · ${result.kind} ${timing.title}`,body,tag:`mid-rain-${favorite.id}`,url:pushFavoriteUrl(appUrl,favorite),...pushLocationPayload(favorite),timestamp:Date.now(),renotify:true},env);
     if(sent.expired){expired=true;break}
     if(sent.ok){const sentAt=markNotificationSent();next.rainEventKey=eventKey||`active-${sentAt.slice(0,13)}`;next.lastRainNotificationAt=sentAt;advanceState=true}
    }
    if(advanceState){next.precipitationActive=result.active;if(!result.active&&result.upcomingMinutes===undefined)next.rainEventKey=''}
    changed=true
   }catch(error){next.precipitationError='Wetterquelle vorübergehend nicht verfügbar.';changed=true}
  }
  if(favorite.rules.thunderstormApproach&&!expired){
   const cacheKey=`${favorite.latitude.toFixed(4)}:${favorite.longitude.toFixed(4)}:${favorite.country}`;let thunder=thunderCache.get(cacheKey);if(!thunder){thunder=dwdKonrad3dNowcast(favorite.latitude,favorite.longitude,favorite.country);thunderCache.set(cacheKey,thunder)}
   try{
    const result=pushThunderState(await thunder),trigger=result.active&&(!old.thunderActive||result.key!==old.thunderCellKey);let advanceState=!trigger;
    if(trigger&&canNotify()){
     if(!await pushRegistrationStillCurrent(env,key,registrationSignature))return;
     const place=pushLocationPhrases(favorite),sent=await sendWebPush(subscription,{title:`MID · Gewitter ${place.at}`,body:thunderPushBody(result,favorite),tag:`mid-thunder-${favorite.id}`,url:pushFavoriteUrl(appUrl,favorite),...pushLocationPayload(favorite),timestamp:Date.now(),renotify:true},env);
     if(sent.expired){expired=true;break}
     if(sent.ok){next.lastThunderNotificationAt=markNotificationSent();advanceState=true}
    }
    if(advanceState){next.thunderActive=result.active;next.thunderCellKey=result.active?result.key:''}
    changed=true
   }catch(error){next.thunderError='Wetterquelle vorübergehend nicht verfügbar.';changed=true}
  }
  if(favorite.rules.forecastMaterialChange&&!expired){
   const cacheKey=`${favorite.latitude.toFixed(4)}:${favorite.longitude.toFixed(4)}`;let forecast=forecastCache.get(cacheKey);if(!forecast){forecast=pushForecastState(favorite,env);forecastCache.set(cacheKey,forecast)}
   try{
    const result=await forecast,reference=old.forecastReferenceSnapshot||old.forecastSnapshot,events=pushForecastChangeEvents(reference,result),newSignature=result.signature!==old.forecastSnapshot?.signature,trigger=newSignature&&Boolean(reference)&&events.length>0&&old.forecastNotifiedSignature!==result.signature;let advanceState=!trigger;
    if(trigger&&canNotify()){
     if(!await pushRegistrationStillCurrent(env,key,registrationSignature))return;
     const visibleName=favorite.name.replace(/^Modelllaufänderung\s*·\s*/i,''),extra=events.length>2?` · plus ${events.length-2} weitere`:'',sent=await sendWebPush(subscription,{title:`MID · Prognoseänderung bei ${visibleName}`,body:`${events.slice(0,2).map(pushForecastEventText).join(' · ')}${extra}`,tag:`mid-model-change-${favorite.id}`,url:pushFavoriteUrl(appUrl,favorite),...pushLocationPayload(favorite),timestamp:Date.now(),renotify:true},env);
     if(sent.expired){expired=true;break}
     if(sent.ok){next.forecastNotifiedSignature=result.signature;next.forecastReferenceSnapshot=result;next.lastForecastChangeNotificationAt=markNotificationSent();advanceState=true}
    }
    if(newSignature&&advanceState){if(!reference)next.forecastReferenceSnapshot=result;next.forecastSnapshot=result;next.forecastMaterialChanges=events}
    if(newSignature)changed=true
   }catch(error){next.forecastChangeError='Wetterquelle vorübergehend nicht verfügbar.';changed=true}
  }
  state[favorite.id]=next
 }
 const ventilation=validVentilationPushConfig(entry?.ventilation);
 if(ventilation&&!expired){const old=state.__ventilation&&typeof state.__ventilation==='object'?state.__ventilation:{},next={...old};try{const advice=await ventilationAdvice(ventilation.connectionId,ventilation.roomRules,env,netatmoCache,ventilationForecastCache,ventilation.deviceId),candidates=(advice.rooms||[]).filter(room=>room.status==='open'||room.status==='later'&&Number(room.leadHours)>=0&&Number(room.leadHours)<=.75).sort((a,b)=>a.status===b.status?Number(a.leadHours||0)-Number(b.leadHours||0):a.status==='open'?-1:1),room=candidates[0];next.nextWindowKey=room?.windowKey||'';if(room&&room.windowKey!==old.notifiedWindowKey){const imminent=room.status==='open'||Number(room.leadHours)<=.75;if(imminent&&canNotify()){if(!await pushRegistrationStillCurrent(env,key,registrationSignature))return;const target=(()=>{try{const url=new URL(appUrl);url.hash='mid-section-ventilation';return url.toString()}catch{return appUrl}})(),sent=await sendWebPush(subscription,{title:`MID · Lüften · ${room.name}`,body:`${room.status==='open'?'Jetzt':`Ab ${room.startLabel}`} ${room.durationMinutes||15} min · ${(room.reasons||[]).slice(0,2).join(' · ')}`,tag:`mid-ventilation-${room.roomId}`,url:target,timestamp:Date.now(),renotify:false},env);if(sent.expired)expired=true;else if(sent.ok){next.notifiedWindowKey=room.windowKey;next.lastVentilationNotificationAt=markNotificationSent()}}}delete next.ventilationError;changed=true}catch(error){next.ventilationError='Wetterquelle vorübergehend nicht verfügbar.';changed=true}state.__ventilation=next}
 if(expired){if(await pushRegistrationStillCurrent(env,key,registrationSignature))await deletePushEntry(env,key);return}
 const nextEntry={...entry,subscription,favorites,ventilation,notificationIntervalMinutes,lastNotificationAt,state},after=JSON.stringify({subscription,favorites,ventilation,notificationIntervalMinutes,lastNotificationAt,state});if(metadataMissing||changed&&after!==before){await savePushRuntime(env,key,entry,nextEntry,metadataMissing)}
}

function deviceSyncConfigured(env){return Boolean(env?.MID_PUSH_SUBSCRIPTIONS)}
function validDeviceSyncKey(value){const key=String(value||'').replace(/[^A-Za-z0-9_-]/g,'');return key.length>=32&&key.length<=160?key:''}
async function deviceSyncStorageKey(syncKey){return`sync:${await pushHash(`mid-device-sync:${syncKey}`)}`}
async function deviceSyncPush(request,env){
 if(!deviceSyncConfigured(env))return json({error:'Gerätesynchronisation ist im Worker nicht konfiguriert.',version:WORKER_VERSION},503,{'cache-control':'no-store'});
 if(!pushOriginAllowed(request,env))return json({error:'Nicht freigegebener Ursprung.',version:WORKER_VERSION},403,{'cache-control':'no-store'});
 const body=await request.json().catch(()=>null),syncKey=validDeviceSyncKey(body?.syncKey),blob=body?.blob,updatedAt=String(body?.updatedAt||new Date().toISOString());
 if(!syncKey||!blob||typeof blob.iv!=='string'||typeof blob.data!=='string')return json({error:'Ungültiger Synchronisationsstand.',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 if(blob.iv.length>256||blob.data.length>1800000)return json({error:'Synchronisationsstand ist zu groß.',version:WORKER_VERSION},413,{'cache-control':'no-store'});
 const key=await deviceSyncStorageKey(syncKey),entry={schema:'mid-device-sync',version:1,updatedAt,deviceId:String(body?.deviceId||'').slice(0,160),blob:{iv:blob.iv,data:blob.data}};
 await env.MID_PUSH_SUBSCRIPTIONS.put(key,JSON.stringify(entry),{expirationTtl:180*24*3600});
 return json({ok:true,updatedAt,version:WORKER_VERSION},200,{'cache-control':'no-store'});
}
async function deviceSyncPull(request,env){
 if(!deviceSyncConfigured(env))return json({error:'Gerätesynchronisation ist im Worker nicht konfiguriert.',version:WORKER_VERSION},503,{'cache-control':'no-store'});
 if(!pushOriginAllowed(request,env))return json({error:'Nicht freigegebener Ursprung.',version:WORKER_VERSION},403,{'cache-control':'no-store'});
 const body=await request.json().catch(()=>null),syncKey=validDeviceSyncKey(body?.syncKey);if(!syncKey)return json({error:'Ungültiger Synchronisationscode.',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 const entry=await env.MID_PUSH_SUBSCRIPTIONS.get(await deviceSyncStorageKey(syncKey),{type:'json'}).catch(()=>null);if(!entry?.blob)return json({error:'Synchronisationsstand nicht gefunden.',version:WORKER_VERSION},404,{'cache-control':'no-store'});
 return json({ok:true,updatedAt:entry.updatedAt,blob:entry.blob,version:WORKER_VERSION},200,{'cache-control':'no-store'});
}

const DEVICE_SYNC_ARCHIVE_MAX_CHUNKS=24;
const DEVICE_SYNC_ARCHIVE_MAX_CHUNK_CHARS=650000;
function validArchiveRevision(value){const revision=String(value||'').replace(/[^A-Za-z0-9_-]/g,'');return revision.length>=12&&revision.length<=80?revision:''}
async function deviceSyncArchivePrefix(syncKey){return`sync-archive:${await pushHash(`mid-device-sync-archive:${syncKey}`)}:`}
async function deviceSyncArchiveManifestKey(syncKey){return`${await deviceSyncArchivePrefix(syncKey)}manifest`}
async function deviceSyncArchiveChunkKey(syncKey,revision,index){return`${await deviceSyncArchivePrefix(syncKey)}${revision}:${index}`}
async function deviceSyncArchiveChunkPush(request,env){
 if(!deviceSyncConfigured(env))return json({error:'Gerätesynchronisation ist im Worker nicht konfiguriert.',version:WORKER_VERSION},503,{'cache-control':'no-store'});
 if(!pushOriginAllowed(request,env))return json({error:'Nicht freigegebener Ursprung.',version:WORKER_VERSION},403,{'cache-control':'no-store'});
 const body=await request.json().catch(()=>null),syncKey=validDeviceSyncKey(body?.syncKey),revision=validArchiveRevision(body?.revision),index=Number(body?.index),total=Number(body?.total),chunk=String(body?.chunk||'');
 if(!syncKey||!revision||!Number.isInteger(index)||index<0||!Number.isInteger(total)||total<1||total>DEVICE_SYNC_ARCHIVE_MAX_CHUNKS||index>=total||!chunk||chunk.length>DEVICE_SYNC_ARCHIVE_MAX_CHUNK_CHARS||!/^[A-Za-z0-9_-]+$/.test(chunk))return json({error:'Ungültiger Wetterzwilling-Archivteil.',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 await env.MID_PUSH_SUBSCRIPTIONS.put(await deviceSyncArchiveChunkKey(syncKey,revision,index),chunk,{expirationTtl:180*24*3600});
 return json({ok:true,index,total,version:WORKER_VERSION},200,{'cache-control':'no-store'});
}
async function deviceSyncArchiveCommit(request,env){
 if(!deviceSyncConfigured(env))return json({error:'Gerätesynchronisation ist im Worker nicht konfiguriert.',version:WORKER_VERSION},503,{'cache-control':'no-store'});
 if(!pushOriginAllowed(request,env))return json({error:'Nicht freigegebener Ursprung.',version:WORKER_VERSION},403,{'cache-control':'no-store'});
 const body=await request.json().catch(()=>null),syncKey=validDeviceSyncKey(body?.syncKey),revision=validArchiveRevision(body?.revision),iv=String(body?.iv||''),chunks=Number(body?.chunks),bytes=Number(body?.bytes),updatedAt=String(body?.updatedAt||new Date().toISOString());
 if(!syncKey||!revision||!/^[A-Za-z0-9_-]{12,256}$/.test(iv)||!Number.isInteger(chunks)||chunks<1||chunks>DEVICE_SYNC_ARCHIVE_MAX_CHUNKS||!Number.isFinite(bytes)||bytes<1||bytes>DEVICE_SYNC_ARCHIVE_MAX_CHUNKS*DEVICE_SYNC_ARCHIVE_MAX_CHUNK_CHARS)return json({error:'Ungültiges Wetterzwilling-Archivmanifest.',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 const manifestKey=await deviceSyncArchiveManifestKey(syncKey),previous=await env.MID_PUSH_SUBSCRIPTIONS.get(manifestKey,{type:'json'}).catch(()=>null),entry={schema:'mid-device-sync-archive',version:1,updatedAt,revision,iv,chunks,bytes,deviceId:String(body?.deviceId||'').slice(0,160)};
 await env.MID_PUSH_SUBSCRIPTIONS.put(manifestKey,JSON.stringify(entry),{expirationTtl:180*24*3600});
 if(previous?.revision&&previous.revision!==revision&&Number.isInteger(previous.chunks))await Promise.allSettled(Array.from({length:Math.min(DEVICE_SYNC_ARCHIVE_MAX_CHUNKS,previous.chunks)},async(_,index)=>env.MID_PUSH_SUBSCRIPTIONS.delete(await deviceSyncArchiveChunkKey(syncKey,previous.revision,index))));
 return json({ok:true,updatedAt,revision,chunks,bytes,version:WORKER_VERSION},200,{'cache-control':'no-store'});
}
async function deviceSyncArchiveManifest(request,env){
 if(!deviceSyncConfigured(env))return json({error:'Gerätesynchronisation ist im Worker nicht konfiguriert.',version:WORKER_VERSION},503,{'cache-control':'no-store'});
 if(!pushOriginAllowed(request,env))return json({error:'Nicht freigegebener Ursprung.',version:WORKER_VERSION},403,{'cache-control':'no-store'});
 const body=await request.json().catch(()=>null),syncKey=validDeviceSyncKey(body?.syncKey);if(!syncKey)return json({error:'Ungültiger Synchronisationscode.',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 const entry=await env.MID_PUSH_SUBSCRIPTIONS.get(await deviceSyncArchiveManifestKey(syncKey),{type:'json'}).catch(()=>null);if(!entry?.revision)return json({error:'Wetterzwilling-Langzeitarchiv nicht gefunden.',found:false,version:WORKER_VERSION},404,{'cache-control':'no-store'});
 return json({ok:true,found:true,updatedAt:entry.updatedAt,revision:entry.revision,iv:entry.iv,chunks:entry.chunks,bytes:entry.bytes,version:WORKER_VERSION},200,{'cache-control':'no-store'});
}
async function deviceSyncArchiveChunkPull(request,env){
 if(!deviceSyncConfigured(env))return json({error:'Gerätesynchronisation ist im Worker nicht konfiguriert.',version:WORKER_VERSION},503,{'cache-control':'no-store'});
 if(!pushOriginAllowed(request,env))return json({error:'Nicht freigegebener Ursprung.',version:WORKER_VERSION},403,{'cache-control':'no-store'});
 const body=await request.json().catch(()=>null),syncKey=validDeviceSyncKey(body?.syncKey),revision=validArchiveRevision(body?.revision),index=Number(body?.index);if(!syncKey||!revision||!Number.isInteger(index)||index<0||index>=DEVICE_SYNC_ARCHIVE_MAX_CHUNKS)return json({error:'Ungültige Archivteil-Anforderung.',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 const chunk=await env.MID_PUSH_SUBSCRIPTIONS.get(await deviceSyncArchiveChunkKey(syncKey,revision,index)).catch(()=>null);if(!chunk)return json({error:'Wetterzwilling-Archivteil nicht gefunden.',version:WORKER_VERSION},404,{'cache-control':'no-store'});
 return json({ok:true,chunk,index,version:WORKER_VERSION},200,{'cache-control':'no-store'});
}


function netatmoMissing(env){return[['MID_PUSH_SUBSCRIPTIONS',env?.MID_PUSH_SUBSCRIPTIONS],['NETATMO_CLIENT_ID',env?.NETATMO_CLIENT_ID],['NETATMO_CLIENT_SECRET',env?.NETATMO_CLIENT_SECRET],['MID_STATION_TOKEN_KEY',env?.MID_STATION_TOKEN_KEY]].filter(([,value])=>!value).map(([name])=>name)}
function netatmoConfigured(env){return netatmoMissing(env).length===0}
function validStationConnectionId(value){const id=String(value||'').replace(/[^A-Za-z0-9_-]/g,'');return id.length>=24&&id.length<=180?id:''}
function netatmoRedirectUri(request){const url=new URL(request.url);url.search='';url.searchParams.set('mode','netatmo-callback');return url.toString()}
function stationReturnUrl(value,request,env){try{const url=new URL(String(value||'')),origin=url.origin,requestOrigin=String(request.headers.get('origin')||'');if(url.protocol==='midwx:'&&url.hostname==='oauth'&&url.pathname==='/netatmo'&&!url.username&&!url.password&&!url.port)return url.toString();if(!/^https?:$/.test(url.protocol))return'';if(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/i.test(origin))return url.toString();if(origin===requestOrigin||pushOrigins(env).includes(origin))return url.toString()}catch{}return''}
async function stationTokenKey(env){const digest=await crypto.subtle.digest('SHA-256',PUSH_ENCODER.encode(String(env.MID_STATION_TOKEN_KEY)));return crypto.subtle.importKey('raw',digest,{name:'AES-GCM'},false,['encrypt','decrypt'])}
async function stationEncrypt(env,value){const iv=crypto.getRandomValues(new Uint8Array(12)),key=await stationTokenKey(env),cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,PUSH_ENCODER.encode(JSON.stringify(value))));return{iv:pushB64Encode(iv),data:pushB64Encode(cipher)}}
async function stationDecrypt(env,blob){const key=await stationTokenKey(env),plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:pushB64Decode(blob.iv)},key,pushB64Decode(blob.data));return JSON.parse(new TextDecoder().decode(plain))}
async function netatmoStorageKey(connectionId){return`netatmo-token:${await pushHash(`mid-netatmo:${connectionId}`)}`}
async function netatmoOAuthResultKey(connectionId){return`netatmo-oauth-result:${await pushHash(`mid-netatmo-oauth-result:${connectionId}`)}`}
async function netatmoSaveOAuthResult(connectionId,result,env){if(!connectionId)return;await env.MID_PUSH_SUBSCRIPTIONS.put(await netatmoOAuthResultKey(connectionId),JSON.stringify({...result,at:new Date().toISOString()}),{expirationTtl:1800}).catch(()=>undefined)}
async function netatmoLoadOAuthResult(connectionId,env){if(!connectionId)return null;return env.MID_PUSH_SUBSCRIPTIONS.get(await netatmoOAuthResultKey(connectionId),{type:'json'}).catch(()=>null)}
async function netatmoLoadToken(connectionId,env){const entry=await env.MID_PUSH_SUBSCRIPTIONS.get(await netatmoStorageKey(connectionId),{type:'json'}).catch(()=>null);if(!entry?.blob)return null;try{return await stationDecrypt(env,entry.blob)}catch{return null}}
async function netatmoSaveToken(connectionId,token,env){await env.MID_PUSH_SUBSCRIPTIONS.put(await netatmoStorageKey(connectionId),JSON.stringify({schema:'mid-netatmo-token',version:1,updatedAt:new Date().toISOString(),blob:await stationEncrypt(env,token)}),{expirationTtl:365*24*3600})}
async function netatmoTokenRequest(params){const response=await fetchWithDeadline('https://api.netatmo.com/oauth2/token',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(params)},12000),body=await response.text();let data={};try{data=JSON.parse(body)}catch{}if(!response.ok||data?.error)throw new Error(data?.error_description||data?.error||`Netatmo OAuth HTTP ${response.status}`);return data}
async function netatmoAccessToken(connectionId,env){let token=await netatmoLoadToken(connectionId,env);if(!token)return null;if(Number(token.expiresAt)>Date.now()+120000)return token;if(!token.refresh_token)return null;const refreshed=await netatmoTokenRequest({grant_type:'refresh_token',refresh_token:String(token.refresh_token),client_id:String(env.NETATMO_CLIENT_ID),client_secret:String(env.NETATMO_CLIENT_SECRET)}),next={...token,...refreshed,refresh_token:refreshed.refresh_token||token.refresh_token,expiresAt:Date.now()+Math.max(300,Number(refreshed.expires_in)||10800)*1000};await netatmoSaveToken(connectionId,next,env);return next}
function netatmoModuleKind(module){const type=String(module?.type||'');if(type==='NAModule1')return'outdoor';if(type==='NAModule2')return'wind';if(type==='NAModule3')return'rain';if(type==='NAModule4')return'indoor';const dash=module?.dashboard_data||{};return number(dash.Temperature)!==undefined&&(number(dash.CO2)!==undefined||number(dash.Humidity)!==undefined)?'indoor':'other'}
function netatmoDevices(payload){const devices=Array.isArray(payload?.body?.devices)?payload.body.devices:[];return devices.map(device=>({id:String(device?._id||''),name:String(device?.station_name||device?.module_name||'Netatmo Wetterstation'),latitude:number(device?.place?.location?.[1]),longitude:number(device?.place?.location?.[0]),elevation:number(device?.place?.altitude),modules:(Array.isArray(device?.modules)?device.modules:[]).map(module=>({id:String(module?._id||''),name:String(module?.module_name||module?.type||'Modul'),type:String(module?.type||''),kind:netatmoModuleKind(module)}))})).filter(device=>device.id)}
function netatmoEnvironment(payload,deviceId){const devices=Array.isArray(payload?.body?.devices)?payload.body.devices:[],device=devices.find(item=>String(item?._id)===String(deviceId||''))||devices[0];if(!device)return null;const modules=Array.isArray(device.modules)?device.modules:[],sensor=(source,kind,name)=>{const dash=source?.dashboard_data||{},stamp=number(dash.time_utc);return{id:String(source?._id||''),name:String(source?.module_name||name),kind,temperature:number(dash.Temperature),humidity:number(dash.Humidity),co2:number(dash.CO2),noise:number(dash.Noise),pressure:number(dash.Pressure),timestamp:Number.isFinite(stamp)?new Date(stamp*1000).toISOString():undefined}},main=sensor(device,'indoor',device.station_name||'Innen'),rooms=[main,...modules.filter(module=>netatmoModuleKind(module)==='indoor').map(module=>sensor(module,'indoor',module.module_name||'Raum'))].filter(row=>row.id&&(row.temperature!==undefined||row.humidity!==undefined||row.co2!==undefined)),outdoorModule=modules.find(module=>netatmoModuleKind(module)==='outdoor'),outdoor=outdoorModule?sensor(outdoorModule,'outdoor',outdoorModule.module_name||'Außen'):undefined,times=[...rooms.map(row=>Date.parse(String(row.timestamp||''))),Date.parse(String(outdoor?.timestamp||''))].filter(Number.isFinite);return{provider:'Netatmo',stationName:String(device.station_name||'Netatmo Wetterstation'),latitude:number(device?.place?.location?.[1]),longitude:number(device?.place?.location?.[0]),elevation:number(device?.place?.altitude),outdoor,rooms,updatedAt:times.length?new Date(Math.max(...times)).toISOString():new Date().toISOString()}}
function netatmoObservation(payload,deviceId,moduleId){const devices=Array.isArray(payload?.body?.devices)?payload.body.devices:[],device=devices.find(item=>String(item?._id)===String(deviceId))||devices[0];if(!device)return null;const modules=Array.isArray(device.modules)?device.modules:[],outdoor=modules.find(item=>String(item?._id)===String(moduleId))||modules.find(item=>item?.type==='NAModule1')||modules.find(item=>number(item?.dashboard_data?.Temperature)!==undefined),wind=modules.find(item=>item?.type==='NAModule2'),rain=modules.find(item=>item?.type==='NAModule3'),dash=outdoor?.dashboard_data||{},windDash=wind?.dashboard_data||{},rainDash=rain?.dashboard_data||{},main=device.dashboard_data||{},timestamps=[dash.time_utc,windDash.time_utc,rainDash.time_utc,main.time_utc].map(number).filter(Number.isFinite),timestamp=timestamps.length?new Date(Math.max(...timestamps)*1000).toISOString():new Date().toISOString(),windSpeed=number(windDash.WindStrength),windGust=number(windDash.GustStrength);return{name:String(device.station_name||'Eigene Netatmo-Wetterstation'),provider:'Eigene Netatmo-Wetterstation',stationId:String(device._id||''),latitude:number(device?.place?.location?.[1]),longitude:number(device?.place?.location?.[0]),height:number(device?.place?.altitude),timestamp,temperature:number(dash.Temperature),humidity:number(dash.Humidity),pressure:number(main.Pressure),pressureReference:number(main.Pressure)!==undefined?'station':undefined,windSpeed:windSpeed===undefined?undefined:windSpeed/1.852,windGust:windGust===undefined?undefined:windGust/1.852,windDirection:number(windDash.WindAngle),windUnit:'kt',precipitation:number(rainDash.Rain),networkClass:'pws',analysisMethod:'Eigene Netatmo-Wetterstation · plausibilisiert',sourceProviders:['Netatmo Weather API']}}
async function netatmoData(connectionId,env){const token=await netatmoAccessToken(connectionId,env);if(!token?.access_token)throw new Error('Netatmo-Verbindung ist nicht autorisiert.');const response=await fetchWithDeadline('https://api.netatmo.com/api/getstationsdata',{headers:{Accept:'application/json',Authorization:`Bearer ${token.access_token}`}},12000),body=await response.text();let data={};try{data=JSON.parse(body)}catch{}if(response.status===401&&token.refresh_token){token.expiresAt=0;await netatmoSaveToken(connectionId,token,env);const refreshed=await netatmoAccessToken(connectionId,env);if(refreshed?.access_token){const retry=await fetchWithDeadline('https://api.netatmo.com/api/getstationsdata',{headers:{Accept:'application/json',Authorization:`Bearer ${refreshed.access_token}`}},12000);if(retry.ok)return retry.json()}}if(!response.ok||data?.error)throw new Error(data?.error?.message||data?.error||`Netatmo Weather API HTTP ${response.status}`);return data}
function netatmoSafeDetail(value){return String(value||'').replace(/[\r\n<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,240)}
function netatmoRedirectResponse(target){return new Response(null,{status:302,headers:{Location:String(target),'Cache-Control':'no-store, no-cache, must-revalidate, max-age=0','Pragma':'no-cache','Expires':'0','Referrer-Policy':'no-referrer'}})}
function netatmoHtmlEscape(value){return String(value??'').replace(/[&<>\"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[char]||char))}
function netatmoCallbackPage(returnTarget,{ok,title,detail=''}){const safeTarget=netatmoHtmlEscape(returnTarget),safeTitle=netatmoHtmlEscape(title),safeDetail=netatmoHtmlEscape(detail);return new Response(`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="color-scheme" content="light dark"><title>MID · Netatmo</title><style>body{margin:0;font-family:system-ui,-apple-system,BlinkMacSystemFont,"SF Pro Text",sans-serif;background:#eef4f7;color:#12273a;min-height:100dvh;display:grid;place-items:center;padding:24px;box-sizing:border-box}.card{max-width:560px;width:100%;background:#fff;border:1px solid #d7e3eb;border-radius:24px;padding:24px;box-sizing:border-box;box-shadow:0 16px 48px #10233818}.status{font-size:13px;font-weight:800;color:${ok?'#168a61':'#b83d3d'};margin-bottom:10px}h1{font-size:24px;margin:0 0 10px}p{color:#617386;line-height:1.5;margin:0 0 18px}.button{display:block;text-align:center;text-decoration:none;background:#087eea;color:white;padding:14px 18px;border-radius:14px;font-weight:800}@media(prefers-color-scheme:dark){body{background:#07111f;color:#f4f8fc}.card{background:#0e2034;border-color:#29415a}p{color:#a8bacb}}</style></head><body><main class="card"><div class="status">${ok?'VERBUNDEN':'NICHT VERBUNDEN'}</div><h1>${safeTitle}</h1>${safeDetail?`<p>${safeDetail}</p>`:''}<a class="button" href="${safeTarget}">Zurück zu MID</a></main></body></html>`,{status:200,headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store, no-cache, must-revalidate','referrer-policy':'no-referrer','x-frame-options':'DENY'}})}
async function netatmoPrepareAuthorization(request,env,connectionIdValue,returnUrlValue){if(!netatmoConfigured(env))throw Object.assign(new Error('Netatmo ist im Worker noch nicht konfiguriert.'),{status:503});const connectionId=validStationConnectionId(connectionIdValue),returnUrl=stationReturnUrl(returnUrlValue,request,env);if(!connectionId||!returnUrl)throw Object.assign(new Error('Ungültige Stationskennung oder Rücksprungadresse.'),{status:400});const state=pushB64Encode(crypto.getRandomValues(new Uint8Array(32))),stateKey=`netatmo-state:${await pushHash(state)}`;await env.MID_PUSH_SUBSCRIPTIONS.put(stateKey,JSON.stringify({connectionId,returnUrl,createdAt:Date.now()}),{expirationTtl:900});const authorize=new URL('https://api.netatmo.com/oauth2/authorize');authorize.searchParams.set('client_id',String(env.NETATMO_CLIENT_ID));authorize.searchParams.set('redirect_uri',netatmoRedirectUri(request));authorize.searchParams.set('response_type','code');authorize.searchParams.set('scope','read_station');authorize.searchParams.set('state',state);return{authorizeUrl:authorize.toString(),redirectUri:netatmoRedirectUri(request)}}
async function netatmoAuthStart(request,env){const body=await request.json().catch(()=>null);if(!pushOriginAllowed(request,env)&&!netatmoNativeOriginAllowed(request,body?.returnUrl))return json({error:'Nicht freigegebener Ursprung.'},403,{'cache-control':'no-store'});try{return json({...await netatmoPrepareAuthorization(request,env,body?.connectionId,body?.returnUrl),version:WORKER_VERSION},200,{'cache-control':'no-store'})}catch(error){return json({error:'Wetterquelle vorübergehend nicht verfügbar.',requires:netatmoMissing(env),version:WORKER_VERSION},Number(error?.status)||500,{'cache-control':'no-store'})}}
async function netatmoAuthRedirect(request,env){const url=new URL(request.url);try{const prepared=await netatmoPrepareAuthorization(request,env,url.searchParams.get('connectionId'),url.searchParams.get('returnUrl'));return netatmoRedirectResponse(prepared.authorizeUrl)}catch(error){const fallback=stationReturnUrl(url.searchParams.get('returnUrl'),request,env)||pushOrigins(env)[0]||PUSH_DEFAULT_ORIGIN;try{const target=new URL(fallback);target.searchParams.set('mid_station','netatmo-error');target.searchParams.set('mid_station_stage','authorize');target.searchParams.set('mid_station_detail',netatmoSafeDetail('Wetterquelle vorübergehend nicht verfügbar.'));return netatmoRedirectResponse(target.toString())}catch{return json({error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION},Number(error?.status)||500,{'cache-control':'no-store'})}}}
async function netatmoCallback(request,env){const url=new URL(request.url),state=String(url.searchParams.get('state')||''),code=String(url.searchParams.get('code')||''),error=String(url.searchParams.get('error')||''),errorDescription=String(url.searchParams.get('error_description')||''),stateKey=`netatmo-state:${await pushHash(state)}`,entry=state?await env.MID_PUSH_SUBSCRIPTIONS.get(stateKey,{type:'json'}).catch(()=>null):null;if(state)await env.MID_PUSH_SUBSCRIPTIONS.delete(stateKey).catch(()=>undefined);const fallback=pushOrigins(env)[0]||PUSH_DEFAULT_ORIGIN,returnUrl=entry?.returnUrl||fallback,buildTarget=(result,stage,detail)=>{const target=new URL(returnUrl);target.searchParams.set('mid_station',result);if(stage)target.searchParams.set('mid_station_stage',stage);if(entry?.connectionId)target.searchParams.set('mid_station_connection',String(entry.connectionId));if(detail)target.searchParams.set('mid_station_detail',netatmoSafeDetail(detail));return target.toString()},finishFailure=async(stage,detail,denied=false)=>{const safe=netatmoSafeDetail(detail),result=denied?'denied':'error';if(entry?.connectionId)await netatmoSaveOAuthResult(entry.connectionId,{result,stage,detail:safe},env);return netatmoCallbackPage(buildTarget(denied?'netatmo-denied':'netatmo-error',stage,safe),{ok:false,title:denied?'Netatmo-Freigabe abgebrochen':'Netatmo-Verbindung nicht abgeschlossen',detail:safe||'Die Autorisierung konnte nicht abgeschlossen werden.'})};if(error)return finishFailure('authorize',errorDescription||error,error==='access_denied');if(!entry?.connectionId)return finishFailure('state','Die OAuth-Sitzung ist abgelaufen oder konnte nicht zugeordnet werden.');if(!code)return finishFailure('authorize','Netatmo hat keinen Autorisierungscode zurückgegeben.');try{const token=await netatmoTokenRequest({grant_type:'authorization_code',client_id:String(env.NETATMO_CLIENT_ID),client_secret:String(env.NETATMO_CLIENT_SECRET),code,redirect_uri:netatmoRedirectUri(request)});await netatmoSaveToken(entry.connectionId,{...token,expiresAt:Date.now()+Math.max(300,Number(token.expires_in)||10800)*1000},env);await netatmoSaveOAuthResult(entry.connectionId,{result:'connected',stage:'token'},env);return netatmoCallbackPage(buildTarget('netatmo-connected','',''),{ok:true,title:'Netatmo wurde mit MID verbunden',detail:'Die Freigabe wurde übernommen. Du kannst jetzt zu MID zurückkehren; Station und Innenraumsensoren werden dort automatisch eingelesen.'})}catch(error){return finishFailure('token','Wetterquelle vorübergehend nicht verfügbar.')}}
async function netatmoStatus(request,env){if(!netatmoConfigured(env))return json({configured:false,connected:false,message:'Netatmo ist im Worker nicht vollständig konfiguriert.',missing:netatmoMissing(env),requires:['MID_PUSH_SUBSCRIPTIONS','NETATMO_CLIENT_ID','NETATMO_CLIENT_SECRET','MID_STATION_TOKEN_KEY'],redirectUri:netatmoRedirectUri(request),version:WORKER_VERSION},200,{'cache-control':'no-store'});if(!pushOriginAllowed(request,env))return json({error:'Nicht freigegebener Ursprung.'},403,{'cache-control':'no-store'});const body=await request.json().catch(()=>null),connectionId=validStationConnectionId(body?.connectionId);if(!connectionId)return json({error:'Ungültige Stationskennung.'},400,{'cache-control':'no-store'});const oauthResult=await netatmoLoadOAuthResult(connectionId,env),token=await netatmoLoadToken(connectionId,env);if(!token)return json({configured:true,connected:false,provider:'Netatmo',oauthResult,redirectUri:netatmoRedirectUri(request),version:WORKER_VERSION},200,{'cache-control':'no-store'});try{const data=await netatmoData(connectionId,env);return json({configured:true,connected:true,provider:'Netatmo',oauthResult,devices:netatmoDevices(data),environment:netatmoEnvironment(data,body?.deviceId),redirectUri:netatmoRedirectUri(request),version:WORKER_VERSION},200,{'cache-control':'no-store'})}catch(error){return json({configured:true,connected:false,provider:'Netatmo',oauthResult,message:'Wetterquelle vorübergehend nicht verfügbar.',redirectUri:netatmoRedirectUri(request),version:WORKER_VERSION},200,{'cache-control':'no-store'})}}
async function netatmoObservationResponse(request,env){if(!netatmoConfigured(env))return json({error:'Netatmo ist im Worker nicht konfiguriert.'},503,{'cache-control':'no-store'});if(!pushOriginAllowed(request,env))return json({error:'Nicht freigegebener Ursprung.'},403,{'cache-control':'no-store'});const body=await request.json().catch(()=>null),connectionId=validStationConnectionId(body?.connectionId);if(!connectionId)return json({error:'Ungültige Stationskennung.'},400,{'cache-control':'no-store'});try{const data=await netatmoData(connectionId,env),observation=netatmoObservation(data,body?.deviceId,body?.moduleId);if(!observation)return json({error:'Keine Netatmo-Wetterstation gefunden.'},404,{'cache-control':'no-store'});return json({ok:true,observation,devices:netatmoDevices(data),version:WORKER_VERSION},200,{'cache-control':'no-store'})}catch(error){return json({error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION},502,{'cache-control':'no-store'})}}
async function netatmoDisconnect(request,env){if(!pushOriginAllowed(request,env))return json({error:'Nicht freigegebener Ursprung.'},403,{'cache-control':'no-store'});const body=await request.json().catch(()=>null),connectionId=validStationConnectionId(body?.connectionId);if(!connectionId)return json({error:'Ungültige Stationskennung.'},400,{'cache-control':'no-store'});await env.MID_PUSH_SUBSCRIPTIONS?.delete(await netatmoStorageKey(connectionId));return json({ok:true,version:WORKER_VERSION},200,{'cache-control':'no-store'})}

function validVentilationTime(value,fallback){const raw=String(value||'');return/^([01]\d|2[0-3]):[0-5]\d$/.test(raw)?raw:fallback}
function validVentilationRoomRules(value){return(Array.isArray(value)?value:[]).map(row=>({roomId:String(row?.roomId||'').slice(0,120),enabled:row?.enabled!==false,earliest:validVentilationTime(row?.earliest,'00:00'),latest:validVentilationTime(row?.latest,'23:59'),minMinutes:clamp(Math.round(Number(row?.minMinutes)||15),10,45),maxMinutes:clamp(Math.round(Number(row?.maxMinutes)||30),15,60)})).filter(row=>row.roomId&&row.enabled)}
function validVentilationPushConfig(value){if(!value?.enabled)return null;const connectionId=validStationConnectionId(value?.connectionId),roomRules=validVentilationRoomRules(value?.roomRules);return connectionId&&roomRules.length?{enabled:true,connectionId,deviceId:String(value?.deviceId||'').slice(0,120),roomRules}:null}
function ventilationClockMinutes(value){const match=String(value||'').match(/(\d{2}):(\d{2})/);return match?Number(match[1])*60+Number(match[2]):0}
function ventilationAllowedAt(time,earliest,latest){const now=ventilationClockMinutes(String(time).slice(11,16)),start=ventilationClockMinutes(earliest),end=ventilationClockMinutes(latest);return start<=end?now>=start&&now<=end:now>=start||now<=end}
function ventilationAbsoluteHumidity(temperature,humidity){const t=number(temperature),rh=number(humidity);if(t===undefined||rh===undefined)return undefined;const saturation=6.112*Math.exp(17.67*t/(t+243.5)),vapour=saturation*clamp(rh,0,100)/100;return 216.7*vapour/(273.15+t)}
function ventilationEndLabel(startLabel,duration){const total=(ventilationClockMinutes(startLabel)+Math.round(duration))%(24*60);return`${String(Math.floor(total/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`}
function ventilationWeatherSafe(row){const code=number(row.weatherCode),pop=number(row.precipitationProbability),precip=number(row.precipitation),gust=number(row.gustKmh);if([code,pop,precip,gust].some(value=>value===undefined))return false;return![95,96,97,99].includes(code)&&pop<=55&&precip<.4&&gust<=45}
async function ventilationForecast(latitude,longitude,env){const url=new URL('https://mid.internal/?mode=forecast-fusion');url.searchParams.set('lat',String(latitude));url.searchParams.set('lon',String(longitude));const response=await forecastFusionResponse(url,env);if(!response.ok)throw new Error(`Kanonische MID-Wetterprognose nicht verfügbar (${response.status}).`);const data=await response.json(),hours=Array.isArray(data?.weatherHours)?data.weatherHours:[],now=Date.now(),rows=hours.map(hour=>{const epoch=number(hour?.epoch),gustKn=number(hour?.gust);return{time:String(hour?.time||''),epoch,leadHours:Number.isFinite(epoch)?(epoch-now)/3600000:NaN,temperature:number(hour?.temperature),humidity:number(hour?.humidity),precipitationProbability:number(hour?.probability),precipitation:number(hour?.precipitation),weatherCode:number(hour?.code),gustKmh:gustKn===undefined?undefined:Math.max(0,gustKn)*1.852}}).filter(row=>Number.isFinite(row.epoch)&&row.leadHours>=-.75&&row.leadHours<=24.5);if(!rows.length)throw new Error('Kanonische MID-Wetterprognose enthält kein nutzbares 24-h-Lüftungsfenster.');return{timezone:String(data?.timezone||'UTC'),offsetSeconds:0,rows}}
function ventilationRoomAdvice(room,rule,forecast){const timestamp=Date.parse(String(room?.timestamp||'')),sensorAgeMinutes=Number.isFinite(timestamp)?Math.max(0,(Date.now()-timestamp)/60000):Infinity,temperature=number(room?.temperature),humidity=number(room?.humidity),co2=number(room?.co2),indoorAbsoluteHumidity=ventilationAbsoluteHumidity(temperature,humidity);if(sensorAgeMinutes>90)return{roomId:rule.roomId,name:String(room?.name||'Raum'),status:'wait',summary:'Der Innenraumsensor ist für eine belastbare Lüftungsempfehlung zu alt.',reasons:['Innenraummessung älter als 90 Minuten'],temperature,humidity,co2,indoorAbsoluteHumidity};if(temperature===undefined||humidity===undefined||co2===undefined)return{roomId:rule.roomId,name:String(room?.name||'Raum'),status:'wait',summary:'Innenraumdaten unvollständig; Lüftungsbedarf nicht vollständig beurteilbar.',reasons:['Temperatur, Feuchte oder CO₂ fehlen'],temperature,humidity,co2,indoorAbsoluteHumidity};const needsCooling=temperature!==undefined&&temperature>=22.5,needsDrying=humidity!==undefined&&humidity>=60,needsAir=co2!==undefined&&co2>=900;if(!needsCooling&&!needsDrying&&!needsAir)return{roomId:rule.roomId,name:String(room?.name||'Raum'),status:'not-needed',summary:'Raumklima benötigt derzeit keine bevorzugte Lüftungsphase.',reasons:['Temperatur, Feuchte und CO₂ unauffällig'],temperature,humidity,co2,indoorAbsoluteHumidity};let best=null;for(const row of forecast.rows){if(!ventilationAllowedAt(row.time,rule.earliest,rule.latest)||!ventilationWeatherSafe(row))continue;const outdoorAbsoluteHumidity=ventilationAbsoluteHumidity(row.temperature,row.humidity),coolingGain=temperature!==undefined&&row.temperature!==undefined?temperature-row.temperature:0,dryingGain=indoorAbsoluteHumidity!==undefined&&outdoorAbsoluteHumidity!==undefined?indoorAbsoluteHumidity-outdoorAbsoluteHumidity:0,beneficial=needsAir||needsCooling&&coolingGain>=1.5||needsDrying&&dryingGain>=.7;if(!beneficial)continue;let score=Math.max(0,coolingGain)*2.2+Math.max(0,dryingGain)*3+(co2!==undefined&&co2>=1200?10:needsAir?5:0)-(row.precipitationProbability||0)*.04-(row.gustKmh||0)*.04-Math.max(0,row.leadHours)*.08;if(needsCooling&&coolingGain<1.5)score-=5;if(needsDrying&&dryingGain<.7)score-=5;if(!best||(needsAir?row.leadHours<best.row.leadHours:score>best.score))best={row,score,coolingGain,dryingGain,outdoorAbsoluteHumidity}}if(!best)return{roomId:rule.roomId,name:String(room?.name||'Raum'),status:'wait',summary:'Im zulässigen Zeitraum gibt es in den nächsten 24 Stunden kein ausreichend günstiges Wetterfenster.',reasons:['Wetterrisiken, fehlende Daten oder ungünstige Außenluft verhindern eine Empfehlung; erhöhtes CO₂ erfordert weiterhin einen geeigneten Luftwechsel'],temperature,humidity,co2,indoorAbsoluteHumidity};const row=best.row,startLabel=row.time.slice(11,16),duration=clamp(Math.round(15+(needsAir?5:0)+(best.coolingGain>=5?5:0)+(best.dryingGain>=2?5:0)),rule.minMinutes,rule.maxMinutes),status=row.leadHours<=.45?'open':'later',reasons=[];if(best.coolingGain>=1.5)reasons.push(`außen ${best.coolingGain.toFixed(1)} K kühler`);if(best.dryingGain>=.7)reasons.push('Außenluft absolut trockener');if(needsAir)reasons.push(`CO₂ ${Math.round(co2)} ppm`);if((row.precipitationProbability||0)<=25)reasons.push('Regenrisiko niedrig');const summary=status==='open'?`Jetzt ist ein günstiges Lüftungsfenster für etwa ${duration} Minuten.`:`Bestes zulässiges Fenster ab ${startLabel} Uhr für etwa ${duration} Minuten.`;return{roomId:rule.roomId,name:String(room?.name||'Raum'),status,start:row.time,end:ventilationEndLabel(startLabel,duration),startLabel,durationMinutes:duration,summary,reasons,temperature,humidity,co2,indoorAbsoluteHumidity,outdoorTemperature:row.temperature,outdoorHumidity:row.humidity,outdoorAbsoluteHumidity:best.outdoorAbsoluteHumidity,precipitationProbability:row.precipitationProbability,gustKmh:row.gustKmh,leadHours:row.leadHours,windowKey:`${rule.roomId}:${row.time}`}}
async function ventilationAdvice(connectionId,roomRules,env,netatmoCache,forecastCache,deviceId){let dataPromise=netatmoCache?.get(connectionId);if(!dataPromise){dataPromise=netatmoData(connectionId,env);netatmoCache?.set(connectionId,dataPromise)}const data=await dataPromise,environment=netatmoEnvironment(data,deviceId);if(!environment)throw new Error('Netatmo liefert keine Innenraumsensoren.');const latitude=number(environment.latitude),longitude=number(environment.longitude);if(latitude===undefined||longitude===undefined)throw new Error('Netatmo-Station besitzt keine Standortkoordinaten.');const forecastKey=`${latitude.toFixed(4)}:${longitude.toFixed(4)}`;let forecastPromise=forecastCache?.get(forecastKey);if(!forecastPromise){forecastPromise=ventilationForecast(latitude,longitude,env);forecastCache?.set(forecastKey,forecastPromise)}const forecast=await forecastPromise,roomsById=new Map(environment.rooms.map(room=>[String(room.id),room])),rules=validVentilationRoomRules(roomRules),rooms=rules.map(rule=>{const room=roomsById.get(rule.roomId);return room?ventilationRoomAdvice(room,rule,forecast):{roomId:rule.roomId,name:'Raum',status:'wait',summary:'Der zugeordnete Innenraumsensor ist aktuell nicht verfügbar.',reasons:['Sensor nicht erreichbar']}});return{ok:true,generatedAt:new Date().toISOString(),provider:'Netatmo + MID Wetterprognose',stationName:environment.stationName,timezone:forecast.timezone,rooms,outdoor:environment.outdoor}}
async function ventilationAdviceResponse(request,env){if(!netatmoConfigured(env))return json({error:'Netatmo ist im Worker nicht konfiguriert.',version:WORKER_VERSION},503,{'cache-control':'no-store'});if(!pushOriginAllowed(request,env))return json({error:'Nicht freigegebener Ursprung.',version:WORKER_VERSION},403,{'cache-control':'no-store'});const body=await request.json().catch(()=>null),connectionId=validStationConnectionId(body?.connectionId),deviceId=String(body?.deviceId||'').slice(0,120),roomRules=validVentilationRoomRules(body?.roomRules);if(!connectionId||!roomRules.length)return json({error:'Stationsverbindung und mindestens ein Raum sind erforderlich.',version:WORKER_VERSION},400,{'cache-control':'no-store'});try{return json({...await ventilationAdvice(connectionId,roomRules,env,undefined,undefined,deviceId),version:WORKER_VERSION},200,{'cache-control':'no-store'})}catch(error){return json({error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION},502,{'cache-control':'no-store'})}}


const FLIGHT_PROFILE_LEVELS=[1000,975,950,925,900,850,800,700,600,500,400,300,250,200,150,100];
const FLIGHT_MODELS=new Set(['best_match','dwd_icon_eu','ecmwf_ifs','ncep_gfs025','dwd_icon']);
const FLIGHT_CROSS_SECTION_ENABLED=true;
function flightRouteCodes(value){const codes=String(value||'').toUpperCase().split(/[^A-Z0-9]+/).map(item=>item.trim()).filter(Boolean);if(codes.length<2||codes.length>8||codes.some(code=>!/^[A-Z]{4}$/.test(code)))throw new Error('Route muss aus 2 bis 8 gültigen ICAO-Kennungen bestehen.');return codes}
function flightAirportRows(payload){if(Array.isArray(payload))return payload;if(Array.isArray(payload?.data))return payload.data;if(Array.isArray(payload?.features))return payload.features.map(feature=>({...feature?.properties,lat:feature?.geometry?.coordinates?.[1],lon:feature?.geometry?.coordinates?.[0]}));return[]}
function flightAirportId(row){return String(row?.icaoId??row?.icao_id??row?.id??row?.ident??row?.stationId??row?.station_id??'').toUpperCase()}
function flightAirportPoint(row,id){const latitude=number(row?.lat??row?.latitude),longitude=number(row?.lon??row?.longitude),elevationFeet=number(row?.elev??row?.elevation??row?.elevation_ft),elevationMetres=number(row?.elevation_m??row?.elev_m);if(latitude===undefined||longitude===undefined)return null;return{id,name:String(row?.name??row?.site??row?.airportName??row?.stationName??id),latitude,longitude,elevation:elevationMetres??(elevationFeet===undefined?0:elevationFeet*.3048)}}
async function flightResolveAirports(codes){
 const ids=codes.join(','),urls=[`https://aviationweather.gov/api/data/airport?ids=${encodeURIComponent(ids)}&format=json`,`https://aviationweather.gov/api/data/stationinfo?ids=${encodeURIComponent(ids)}&format=json`],byId=new Map();
 for(const url of urls){try{const response=await fetchWithDeadline(url,{headers:{Accept:'application/json','User-Agent':'MID Weather Dashboard/ICAO location lookup'}},12000);if(response.status===204)continue;if(!response.ok)continue;const payload=await response.json();for(const row of flightAirportRows(payload)){const id=flightAirportId(row);if(!id||byId.has(id))continue;const point=flightAirportPoint(row,id);if(point)byId.set(id,point)}if(codes.every(code=>byId.has(code)))break}catch{}}
 const missing=codes.filter(code=>!byId.has(code));if(missing.length)throw new Error(`ICAO-Kennung${missing.length===1?'':'en'} nicht auflösbar: ${missing.join(', ')}.`);return codes.map(code=>byId.get(code));
}
async function icaoLocation(u){
 const code=String(u.searchParams.get('icao')||'').trim().toUpperCase();if(!/^[A-Z]{4}$/.test(code))throw new Error('Ungültiger ICAO Location Indicator.');const airport=(await flightResolveAirports([code]))[0];return{id:900000000+Number.parseInt(code,36),name:airport.name,latitude:airport.latitude,longitude:airport.longitude,elevation:airport.elevation,icao:code,source:'NOAA AviationWeather / ICAO',poiType:'airport',poiCategory:'Flughafen'};
}
function flightRadians(value){return value*Math.PI/180}
function flightDegrees(value){return value*180/Math.PI}
function flightGreatCircle(a,b,fraction){const lat1=flightRadians(a.latitude),lon1=flightRadians(a.longitude),lat2=flightRadians(b.latitude),lon2=flightRadians(b.longitude),delta=2*Math.asin(Math.sqrt(Math.sin((lat2-lat1)/2)**2+Math.cos(lat1)*Math.cos(lat2)*Math.sin((lon2-lon1)/2)**2));if(delta<1e-8)return{latitude:a.latitude,longitude:a.longitude};const sinDelta=Math.sin(delta),wa=Math.sin((1-fraction)*delta)/sinDelta,wb=Math.sin(fraction*delta)/sinDelta,x=wa*Math.cos(lat1)*Math.cos(lon1)+wb*Math.cos(lat2)*Math.cos(lon2),y=wa*Math.cos(lat1)*Math.sin(lon1)+wb*Math.cos(lat2)*Math.sin(lon2),z=wa*Math.sin(lat1)+wb*Math.sin(lat2);return{latitude:flightDegrees(Math.atan2(z,Math.sqrt(x*x+y*y))),longitude:flightDegrees(Math.atan2(y,x))}}
function flightRouteGeometry(airports){
 const segmentKm=[];let totalDistanceKm=0;for(let index=1;index<airports.length;index++){const km=distance(airports[index-1].latitude,airports[index-1].longitude,airports[index].latitude,airports[index].longitude)/1000;segmentKm.push(km);totalDistanceKm+=km}if(totalDistanceKm<1)throw new Error('Die gewählte Route ist zu kurz.');
 const waypointFractions=[];let accumulated=0;for(let index=0;index<airports.length;index++){if(index>0)accumulated+=segmentKm[index-1];waypointFractions.push(accumulated/totalDistanceKm)}
 return{segmentKm,totalDistanceKm,waypoints:airports.map((airport,index)=>({...airport,fraction:waypointFractions[index],distanceKm:waypointFractions[index]*totalDistanceKm}))};
}
function flightRoutePointAtDistance(airports,segmentKm,totalDistanceKm,targetKm){
 const target=Math.max(0,Math.min(totalDistanceKm,targetKm));let passed=0,segmentIndex=0;for(;segmentIndex<segmentKm.length-1;segmentIndex++){if(target<=passed+segmentKm[segmentIndex])break;passed+=segmentKm[segmentIndex]}const local=Math.max(0,Math.min(1,(target-passed)/Math.max(.001,segmentKm[segmentIndex]))),position=flightGreatCircle(airports[segmentIndex],airports[segmentIndex+1],local);return{...position,fraction:totalDistanceKm<=0?0:target/totalDistanceKm,distanceKm:target};
}
function flightRouteSamples(airports,count){
 const geometry=flightRouteGeometry(airports),points=[];for(let index=0;index<count;index++){const fraction=index/(count-1),target=fraction*geometry.totalDistanceKm;points.push(flightRoutePointAtDistance(airports,geometry.segmentKm,geometry.totalDistanceKm,target))}
 return{...geometry,points};
}
function flightRouteBearingAt(points,index){const before=points[Math.max(0,index-1)],after=points[Math.min(points.length-1,index+1)];return bearingTowards(before.latitude,before.longitude,after.latitude,after.longitude)}
function flightCorridorQueryPoints(route,corridorKm){const half=Math.max(0,Number(corridorKm)||0)/2,offsets=half>=1?[-half,0,half]:[0],rows=[];route.points.forEach((point,index)=>{const bearing=flightRouteBearingAt(route.points,index);offsets.forEach(offsetKm=>{const shifted=Math.abs(offsetKm)<.01?{latitude:point.latitude,longitude:point.longitude}:destinationPoint(point.latitude,point.longitude,bearing+(offsetKm<0?-90:90),Math.abs(offsetKm));rows.push({...point,latitude:shifted.latitude,longitude:shifted.longitude,offsetKm,routeIndex:index})})});return rows}
async function flightRegionLabel(point){try{const url=new URL(BIGDATA_REVERSE);url.searchParams.set('latitude',Number(point.latitude).toFixed(5));url.searchParams.set('longitude',Number(point.longitude).toFixed(5));url.searchParams.set('localityLanguage','de');const response=await fetchWithDeadline(url.toString(),{headers:{Accept:'application/json'},cf:{cacheTtl:21600,cacheEverything:true}},7000);if(!response.ok)throw new Error(`Reverse HTTP ${response.status}`);const data=await response.json(),city=String(data?.city||'').trim(),locality=String(data?.locality||'').trim(),admin1=String(data?.principalSubdivision||'').trim(),country=String(data?.countryName||'').trim(),label=city||admin1||locality||country;return label?{fraction:point.fraction,distanceKm:point.distanceKm,latitude:point.latitude,longitude:point.longitude,label,admin1:admin1||undefined,country:country||undefined}:null}catch{return null}}
async function flightRouteRegions(route){const count=Math.min(7,Math.max(3,Math.round(route.totalDistanceKm/180)+2)),fractions=Array.from({length:count},(_,index)=>index/(count-1)),points=fractions.map(fraction=>route.points.reduce((best,row)=>Math.abs(row.fraction-fraction)<Math.abs(best.fraction-fraction)?row:best,route.points[0])),settled=await Promise.allSettled(points.map(flightRegionLabel));return settled.map(result=>result.status==='fulfilled'?result.value:null).filter(Boolean)}
function flightNearestIndex(times,target){let best=0,bestDelta=Infinity;for(let index=0;index<times.length;index++){const parsed=Date.parse(String(times[index]));if(!Number.isFinite(parsed))continue;const delta=Math.abs(parsed-target);if(delta<bestDelta){best=index;bestDelta=delta}}return best}
function flightHourlyValue(hourly,key,index){const value=number(hourly?.[key]?.[index]);return value===undefined?null:value}
function flightBriefingCheckpoints(route,startEpoch,endEpoch){const duration=Math.max(0,endEpoch-startEpoch),fractions=[0,.5,1],labels=['Start','En-route','Ziel'];return fractions.map((fraction,index)=>{const point=route.points.reduce((best,row)=>Math.abs(row.fraction-fraction)<Math.abs(best.fraction-fraction)?row:best,route.points[0]),nearest=route.waypoints.reduce((best,row)=>Math.abs(row.fraction-fraction)<Math.abs(best.fraction-fraction)?row:best,route.waypoints[0]),nearWaypoint=Math.abs(nearest.distanceKm-point.distanceKm)<=Math.max(10,route.totalDistanceKm*.04);return{id:index===0?route.waypoints[0].id:index===2?route.waypoints.at(-1).id:`ENR-${Math.round(fraction*100)}`,label:index===0?`${labels[index]} ${route.waypoints[0].id}`:index===2?`${labels[index]} ${route.waypoints.at(-1).id}`:nearWaypoint?`${labels[index]} ${nearest.id}`:`${labels[index]} ${Math.round(fraction*100)} %`,fraction:point.fraction,distanceKm:point.distanceKm,latitude:point.latitude,longitude:point.longitude,validTime:new Date(startEpoch+duration*point.fraction).toISOString()}})}
async function flightOfficialBriefing(route,startEpoch,endEpoch,env){const checkpoints=flightBriefingCheckpoints(route,startEpoch,endEpoch),settled=await Promise.allSettled(checkpoints.map(async checkpoint=>{const center=Date.parse(checkpoint.validTime),windowStart=center-45*60000,windowEnd=center+75*60000,response=await aviationHazardsResponse(checkpoint.latitude,checkpoint.longitude,windowStart,windowEnd,env);return{...checkpoint,signals:response.signals??[],sources:response.sources??[],checkedAt:response.checkedAt}}));return settled.map((result,index)=>result.status==='fulfilled'?result.value:{...checkpoints[index],signals:[],sources:[{id:'official',label:'Amtliche Flugwetterquellen',status:'unavailable',detail:'Wetterquelle vorübergehend nicht verfügbar.'}]})}
async function flightCrossSection(u,env){
 const codes=flightRouteCodes(u.searchParams.get('route')),airports=await flightResolveAirports(codes),samples=Math.max(17,Math.min(49,Math.round(Number(u.searchParams.get('samples'))||33))),flightLevel=Math.max(0,Math.min(550,Math.round(Number(u.searchParams.get('flight_level'))||100))),corridorKm=Math.max(20,Math.min(120,Math.round(Number(u.searchParams.get('corridor_km'))||40))),modelRaw=String(u.searchParams.get('model')||'best_match'),model=FLIGHT_MODELS.has(modelRaw)?modelRaw:'best_match',startTime=new Date(String(u.searchParams.get('start')||'')),endTime=new Date(String(u.searchParams.get('end')||''));if(!Number.isFinite(startTime.getTime())||!Number.isFinite(endTime.getTime())||endTime<startTime)throw new Error('Ungültiger Start-/Endzeitraum.');if(endTime.getTime()-startTime.getTime()>36*3600000)throw new Error('Der Flugzeitraum darf höchstens 36 Stunden umfassen.');
 const route=flightRouteSamples(airports,samples),queryPoints=flightCorridorQueryPoints(route,corridorKm),variables=['temperature_2m','precipitation','precipitation_probability','visibility','weather_code','cape','freezing_level_height','wind_gusts_10m',...FLIGHT_PROFILE_LEVELS.flatMap(level=>[`temperature_${level}hPa`,`relative_humidity_${level}hPa`,`cloud_cover_${level}hPa`,`wind_speed_${level}hPa`,`wind_direction_${level}hPa`,`geopotential_height_${level}hPa`])],url=new URL(OPEN_METEO_FORECAST);url.searchParams.set('latitude',queryPoints.map(point=>point.latitude.toFixed(5)).join(','));url.searchParams.set('longitude',queryPoints.map(point=>point.longitude.toFixed(5)).join(','));url.searchParams.set('hourly',variables.join(','));url.searchParams.set('start_date',startTime.toISOString().slice(0,10));url.searchParams.set('end_date',endTime.toISOString().slice(0,10));url.searchParams.set('models',model);url.searchParams.set('timezone','GMT');url.searchParams.set('wind_speed_unit','kn');url.searchParams.set('precipitation_unit','mm');url.searchParams.set('cell_selection','nearest');
 const [weatherResponse,officialBriefing,regions]=await Promise.all([fetchWithDeadline(url.toString(),{headers:{Accept:'application/json'}},35000),flightOfficialBriefing(route,startTime.getTime(),endTime.getTime(),env).catch(()=>[]),flightRouteRegions(route).catch(()=>[])]),payload=await weatherResponse.json().catch(()=>({}));if(!weatherResponse.ok)throw new Error(payload?.reason||payload?.error||`Open-Meteo HTTP ${weatherResponse.status}`);const forecasts=Array.isArray(payload)?payload:[payload];if(forecasts.length!==queryPoints.length)throw new Error('Das Wettermodell lieferte keine vollständige Korridorroute.');
 const duration=endTime.getTime()-startTime.getTime(),sampleRows=queryPoints.map((point,index)=>{const raw=forecasts[index],hourly=raw?.hourly??{},target=startTime.getTime()+duration*point.fraction,times=Array.isArray(hourly.time)?hourly.time:[],timeIndex=flightNearestIndex(times,target),validTime=String(times[timeIndex]??new Date(target).toISOString()),levels=FLIGHT_PROFILE_LEVELS.map(pressure=>({pressure,height:flightHourlyValue(hourly,`geopotential_height_${pressure}hPa`,timeIndex),temperature:flightHourlyValue(hourly,`temperature_${pressure}hPa`,timeIndex),humidity:flightHourlyValue(hourly,`relative_humidity_${pressure}hPa`,timeIndex),cloud:flightHourlyValue(hourly,`cloud_cover_${pressure}hPa`,timeIndex),windSpeed:flightHourlyValue(hourly,`wind_speed_${pressure}hPa`,timeIndex),windDirection:flightHourlyValue(hourly,`wind_direction_${pressure}hPa`,timeIndex)}));return{...point,elevation:number(raw?.elevation),validTime,precipitation:flightHourlyValue(hourly,'precipitation',timeIndex),precipitationProbability:flightHourlyValue(hourly,'precipitation_probability',timeIndex),visibility:flightHourlyValue(hourly,'visibility',timeIndex),weatherCode:flightHourlyValue(hourly,'weather_code',timeIndex),cape:flightHourlyValue(hourly,'cape',timeIndex),freezingLevel:flightHourlyValue(hourly,'freezing_level_height',timeIndex),gust:flightHourlyValue(hourly,'wind_gusts_10m',timeIndex),levels}}),points=route.points.map((point,routeIndex)=>{const lanes=sampleRows.filter(row=>row.routeIndex===routeIndex),center=lanes.reduce((best,row)=>Math.abs(row.offsetKm)<Math.abs(best.offsetKm)?row:best,lanes[0]),corridorSamples=lanes.filter(row=>Math.abs(row.offsetKm)>.01).map(({routeIndex:_,...row})=>row),{routeIndex:__,offsetKm:___,...base}=center;return{...base,corridorSamples}});
 const modelLabels={best_match:'Best Match',dwd_icon_eu:'DWD ICON-EU',ecmwf_ifs:'ECMWF IFS',ncep_gfs025:'NOAA GFS 0,25°',dwd_icon:'DWD ICON Global'};return{route:codes.join('_'),waypoints:route.waypoints,points,totalDistanceKm:route.totalDistanceKm,startTime:startTime.toISOString(),endTime:endTime.toISOString(),flightLevel,corridorKm,corridorHalfWidthKm:corridorKm/2,regions,model,modelLabel:modelLabels[model]||model,generatedAt:new Date().toISOString(),source:'Open-Meteo Druckniveaudaten im Routenkorridor · NOAA AviationWeather / ICAO-Produkte',weatherSampleCount:queryPoints.length,officialBriefing};
}


const DWD_SURFACE_ANALYSIS_PAGE='https://www.dwd.de/DE/leistungen/hobbymet_wk_europa/hobbyeuropakarten.html';
let dwdSurfaceAnalysisCache={expires:0,value:null};
function htmlDecode(value){const entities={'&amp;':'&','&quot;':'\"','&#39;':"'"};return String(value||'').replace(/&(?:amp|quot|#39);/g,entity=>entities[entity])}
function absoluteDwdUrl(value,base=DWD_SURFACE_ANALYSIS_PAGE){try{const url=new URL(htmlDecode(value),base);return url.protocol==='https:'&&/(^|\.)dwd\.de$/i.test(url.hostname)?url.toString():''}catch{return''}}
function dwdAnalysisNominalTime(now=Date.now()){const date=new Date(now),hour=date.getUTCHours();date.setUTCMinutes(0,0,0);if(hour>=12)date.setUTCHours(12);else date.setUTCHours(0);return date.toISOString()}
async function discoverDwdSurfaceAnalysis(){
 if(dwdSurfaceAnalysisCache.expires>Date.now()&&dwdSurfaceAnalysisCache.value)return dwdSurfaceAnalysisCache.value;
 const checkedAt=new Date().toISOString(),result={available:false,label:'Amtliche DWD-Bodenanalyse',sourcePage:DWD_SURFACE_ANALYSIS_PAGE,nominalTime:dwdAnalysisNominalTime(),checkedAt,license:'© Deutscher Wetterdienst · Nutzungsbedingungen des DWD'};
 try{
  const response=await fetchWithDeadline(DWD_SURFACE_ANALYSIS_PAGE,{headers:{Accept:'text/html,application/xhtml+xml','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:900,cacheEverything:true}},12000);if(!response.ok)throw new Error(`DWD HTML HTTP ${response.status}`);const html=await response.text(),candidates=[];
  for(const match of html.matchAll(/(?:src|href|data-src)=["']([^"']+\.(?:png|jpe?g)(?:\?[^"']*)?)["']/gi)){const url=absoluteDwdUrl(match[1]);if(!url)continue;const text=url.toLowerCase(),score=(text.includes('/wetterkarten/')?8:0)+(text.includes('boden')?6:0)+(text.includes('ana')?6:0)+(text.includes('analyse')?5:0)+(text.includes('_na_')?3:0)-(text.includes('logo')?20:0)-(text.includes('icon')?2:0);candidates.push({url,score})}
  candidates.sort((a,b)=>b.score-a.score);for(const candidate of candidates.slice(0,12)){try{const probe=await fetchWithDeadline(candidate.url,{headers:{Accept:'image/*','Range':'bytes=0-2047','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:900,cacheEverything:true}},7000),type=String(probe.headers.get('content-type')||'').toLowerCase();if(probe.ok&&(type.startsWith('image/')||/\.(?:png|jpe?g)(?:\?|$)/i.test(candidate.url))){result.available=true;result.sourceUrl=candidate.url;result.publishedAt=safeDate(probe.headers.get('last-modified'));try{await probe.body?.cancel()}catch{}break}}catch{}}
  if(!result.available)result.error='Die aktuelle amtliche Bilddatei konnte auf der DWD-Produktseite nicht eindeutig bestimmt werden.';
 }catch(error){result.error='Wetterquelle vorübergehend nicht verfügbar.'}
 dwdSurfaceAnalysisCache={expires:Date.now()+(result.available?20:5)*60000,value:result};return result;
}
async function dwdSurfaceAnalysisImageResponse(){const source=await discoverDwdSurfaceAnalysis();if(!source.available||!source.sourceUrl)return json({error:source.error||'Keine amtliche DWD-Bodenanalyse verfügbar.',version:WORKER_VERSION},503,{'cache-control':'no-store'});const response=await fetchWithDeadline(source.sourceUrl,{headers:{Accept:'image/png,image/jpeg,image/*,*/*','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:1200,cacheEverything:true}},15000);if(!response.ok)return json({error:`DWD Kartenbild HTTP ${response.status}`,version:WORKER_VERSION},response.status,{'cache-control':'no-store'});const type=String(response.headers.get('content-type')||'image/png');return new Response(response.body,{status:200,headers:{'content-type':type,'access-control-allow-origin':'*','cache-control':'public, max-age=1200','x-mid-worker-version':WORKER_VERSION,'x-mid-source':'Amtliche DWD-Bodenanalyse'}})}
const DWD_PRECIPITATION_TYPE_PAGE='https://www.dwd.de/DE/leistungen/wolken_niederschlagsart/wolken_niederschlagsart.html';
const DWD_PRECIPITATION_TYPE_IMAGE='https://www.dwd.de/DWD/wetter/sat/satwetter/njob_satrad.png';
const DWD_PRECIPITATION_TYPE_RADAR_INDEX=DWD_HYMECNG_ROOTS[0];
const DWD_PRECIPITATION_TYPE_SATELLITE_INDEX='https://opendata.dwd.de/weather/satellite/clouds/TS/';
let dwdPrecipitationTypeSourceIndexCache={expires:0,radar:'',satellite:''};
let dwdHymecNgIndexCache={expires:0,html:'',root:''};
let dwdHymecNgLatestCache={expires:0,value:null};
const DWD_PRECIPITATION_TYPE_COLORS=[
 {label:'großer Hagel',color:'#b000d6',rgb:[176,0,214]},{label:'kleiner Hagel',color:'#d000f5',rgb:[208,0,245]},{label:'Graupel',color:'#ffd633',rgb:[255,214,51]},{label:'gefrierender Regen',color:'#ff1c00',rgb:[255,28,0]},{label:'gefr. Sprühregen',color:'#d80000',rgb:[216,0,0]},{label:'Schnee',color:'#ff21d1',rgb:[255,33,209]},{label:'Schneeregen',color:'#ff70df',rgb:[255,112,223]},{label:'Regen',color:'#00c778',rgb:[0,199,120]},{label:'Sprühregen',color:'#19dca4',rgb:[25,220,164]},{label:'nicht klassifizierbar',color:'#7f7f7f',rgb:[127,127,127]},{label:'kein Niederschlag',color:'#c9c9c9',rgb:[201,201,201]}
];
async function fetchDwdPrecipitationTypeImage(){const response=await fetchWithDeadline(DWD_PRECIPITATION_TYPE_IMAGE,{headers:{Accept:'image/png,image/*,*/*','Referer':'https://www.dwd.de/DE/leistungen/wolken_niederschlagsart/wolken_niederschlagsart.html','User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://github.com/MeteoMartini/MID)`},cf:{cacheTtl:240,cacheEverything:true}},15000);if(!response.ok)throw new Error(`DWD Niederschlagsartenbild HTTP ${response.status}`);return response}
function dwdPrecipitationTypeObservedAt(response){const modified=safeDate(response.headers.get('last-modified'));if(modified)return modified;return new Date(Math.floor(Date.now()/300000)*300000).toISOString()}
function dwdSourceTimestampIso(dateValue,timeValue){const match=String(dateValue||'').match(/^(\d{2})\.(\d{2})\.(\d{4})$/),clock=String(timeValue||'').match(/^(\d{2}):(\d{2})$/);if(!match||!clock)return undefined;const stamp=Date.UTC(Number(match[3]),Number(match[2])-1,Number(match[1]),Number(clock[1]),Number(clock[2]));return Number.isFinite(stamp)?new Date(stamp).toISOString():undefined}
function dwdPrecipitationTypeSourceTimesFromHtml(html){const normalized=String(html||'').replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/gi,'&').replace(/\s+/g,' ').trim(),sat=normalized.match(/(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)?\s*(\d{2}\.\d{2}\.\d{4})\s+(\d{2}:\d{2})\s+UTC\s+(?:Satdaten|Satellitendaten)[^.;]{0,180}?(?:NWCSAF|Wolkenmaske|IR\/VIS)/i),radar=normalized.match(/(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)?\s*(\d{2}\.\d{2}\.\d{4})\s+(\d{2}:\d{2})\s+UTC\s+Radardaten\s+Niederschlagsart[^.;]{0,180}?(?:Komposit|alle\s*5\s*min)/i);return{satelliteAt:sat?dwdSourceTimestampIso(sat[1],sat[2]):undefined,radarAt:radar?dwdSourceTimestampIso(radar[1],radar[2]):undefined}}
function dwdIndexPublishedAt(dateValue,timeValue){const date=String(dateValue||'').match(/^(\d{2})-([A-Za-z]{3})-(\d{4})$/),clock=String(timeValue||'').match(/^(\d{2}):(\d{2}):(\d{2})$/),months={Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11};if(!date||!clock)return NaN;const month=months[date[2][0].toUpperCase()+date[2].slice(1).toLowerCase()];if(month===undefined)return NaN;return Date.UTC(Number(date[3]),month,Number(date[1]),Number(clock[1]),Number(clock[2]),Number(clock[3]))}
function dwdRadarDataTime(filename){const match=String(filename||'').match(/^composite_HymecNG_(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})_000-hd5$/i);if(!match)return NaN;return Date.UTC(Number(match[1]),Number(match[2])-1,Number(match[3]),Number(match[4]),Number(match[5]))}
function dwdSatelliteDataTime(filename){const match=String(filename||'').match(/^TSfc(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})EA\.nc\.bz2$/i);if(!match)return NaN;return Date.UTC(Number(match[1]),Number(match[2])-1,Number(match[3]),Number(match[4]),Number(match[5]))}
function dwdSourceIndexEntries(indexHtml,kind){const text=String(indexHtml||'').replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/\s+/g,' '),pattern=kind==='radar'?/(composite_HymecNG_\d{8}_\d{4}_000-hd5)\s+(\d{2}-[A-Za-z]{3}-\d{4})\s+(\d{2}:\d{2}:\d{2})/g:/(TSfc\d{12}EA\.nc\.bz2)\s+(\d{2}-[A-Za-z]{3}-\d{4})\s+(\d{2}:\d{2}:\d{2})/g,rows=[];let match;while((match=pattern.exec(text))){const dataTime=kind==='radar'?dwdRadarDataTime(match[1]):dwdSatelliteDataTime(match[1]),publishedAt=dwdIndexPublishedAt(match[2],match[3]);if(Number.isFinite(dataTime)&&Number.isFinite(publishedAt))rows.push({filename:match[1],dataTime,publishedAt})}return rows}
function dwdSourceIndexTimeForCutoff(entries,cutoff){const maximum=Number.isFinite(cutoff)?cutoff+90000:Date.now()+90000,eligible=(entries||[]).filter(row=>Number.isFinite(row?.dataTime)&&Number.isFinite(row?.publishedAt)&&row.publishedAt<=maximum&&row.dataTime<=maximum).sort((a,b)=>b.dataTime-a.dataTime);return eligible[0]?.dataTime}
async function dwdSourceIndexHtml(url,label){const response=await fetchWithDeadline(url,{headers:{Accept:'text/html,*/*;q=0.2','User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://github.com/MeteoMartini/MID)`},cf:{cacheTtl:240,cacheEverything:true}},9000);if(!response.ok)throw new Error(`${label} HTTP ${response.status}`);return response.text()}
async function dwdPrecipitationTypeSourceIndexes(){if(dwdPrecipitationTypeSourceIndexCache.expires>Date.now()&&dwdPrecipitationTypeSourceIndexCache.radar&&dwdPrecipitationTypeSourceIndexCache.satellite)return dwdPrecipitationTypeSourceIndexCache;const settled=await Promise.allSettled([dwdSourceIndexHtml(DWD_PRECIPITATION_TYPE_RADAR_INDEX,'DWD HymecNG-Index'),dwdSourceIndexHtml(DWD_PRECIPITATION_TYPE_SATELLITE_INDEX,'DWD NWCSAF-Index')]),radar=settled[0].status==='fulfilled'?settled[0].value:'',satellite=settled[1].status==='fulfilled'?settled[1].value:'';dwdPrecipitationTypeSourceIndexCache={expires:Date.now()+(radar&&satellite?180000:30000),radar,satellite};return dwdPrecipitationTypeSourceIndexCache}
async function dwdPrecipitationTypeSourceTimes(imagePublishedAt){const cutoff=Date.parse(String(imagePublishedAt||'')),pagePromise=fetchWithDeadline(DWD_PRECIPITATION_TYPE_PAGE,{headers:{Accept:'text/html,application/xhtml+xml;q=0.9,*/*;q=0.2','User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://github.com/MeteoMartini/MID)`},cf:{cacheTtl:240,cacheEverything:true}},5000).then(async response=>response.ok?dwdPrecipitationTypeSourceTimesFromHtml(await response.text()):{}).catch(()=>({})),indexesPromise=dwdPrecipitationTypeSourceIndexes(),[pageTimes,indexes]=await Promise.all([pagePromise,indexesPromise]),radarDataTime=dwdSourceIndexTimeForCutoff(dwdSourceIndexEntries(indexes.radar,'radar'),cutoff),satelliteDataTime=dwdSourceIndexTimeForCutoff(dwdSourceIndexEntries(indexes.satellite,'satellite'),cutoff),radarAt=pageTimes.radarAt||(Number.isFinite(radarDataTime)?new Date(radarDataTime).toISOString():undefined),satelliteAt=pageTimes.satelliteAt||(Number.isFinite(satelliteDataTime)?new Date(satelliteDataTime).toISOString():undefined);if(!radarAt||!satelliteAt)throw new Error(`DWD-Quellzeitstempel unvollständig: Radar ${radarAt?'ok':'fehlt'}, Satellit ${satelliteAt?'ok':'fehlt'}`);return{radarAt,satelliteAt,source:'DWD-Produktseite verbindlich; Fallback HymecNG + NWCSAF OpenData'}}
function dwdHymecNgTimestamp(filename){return dwdRadarDataTime(filename)}
function dwdHymecNgEstimatedTime(publishedAt){if(!Number.isFinite(publishedAt))return NaN;const candidate=Math.round((publishedAt-60000)/300000)*300000;return Math.min(candidate,publishedAt)}
function dwdHymecNgFreshAge(ageMinutes){return Number.isFinite(ageMinutes)&&!(ageMinutes>25)&&ageMinutes>=-10}
async function dwdStableRadarFileProbe(root,filename,label){
 const target=new URL(filename,root).toString(),headers={Accept:'application/octet-stream,application/x-hdf5,*/*','Cache-Control':'no-cache','User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://github.com/MeteoMartini/MID)`};let response;
 try{response=await fetchWithDeadline(target,{method:"HEAD",headers,cf:{cacheTtl:30,cacheEverything:false}},7000)}catch{}
 let publishedAt=response?.ok?Date.parse(String(response.headers.get('last-modified')||'')):NaN,etag=response?.ok?String(response.headers.get('etag')||''):'';
 if(!response?.ok||!Number.isFinite(publishedAt)){
  try{const ranged=await fetchWithDeadline(target,{method:'GET',headers:{...headers,Range:'bytes=0-0'},cf:{cacheTtl:30,cacheEverything:false}},8000);response=ranged;publishedAt=ranged.ok?Date.parse(String(ranged.headers.get('last-modified')||'')):NaN;etag=ranged.ok?String(ranged.headers.get('etag')||''):'';try{await ranged.body?.cancel()}catch{}}catch{}
 }
 if(!response?.ok||!Number.isFinite(publishedAt))return{available:false,root,filename,label,status:response?.status||0};
 return{available:true,root,filename,label,publishedAt,etag,contentLength:Number(response.headers.get('content-length'))||undefined};
}
async function dwdHymecNgLatestProbe(){
 if(dwdHymecNgLatestCache.expires>Date.now()&&dwdHymecNgLatestCache.value)return dwdHymecNgLatestCache.value;
 const settled=await Promise.allSettled(DWD_HYMECNG_ROOTS.map(root=>dwdStableRadarFileProbe(root,DWD_HYMECNG_LATEST,'HymecNG LATEST'))),candidates=settled.filter(item=>item.status==='fulfilled'&&item.value.available).map(item=>item.value).sort((a,b)=>b.publishedAt-a.publishedAt),value=candidates[0]||null;
 dwdHymecNgLatestCache={expires:Date.now()+45000,value};return value;
}
async function dwdLegacyHgLatestProbe(){const settled=await Promise.allSettled(DWD_HG_ROOTS.map(root=>dwdStableRadarFileProbe(root,DWD_HG_LATEST,'HG Legacy LATEST'))),candidates=settled.filter(item=>item.status==='fulfilled'&&item.value.available).map(item=>item.value).sort((a,b)=>b.publishedAt-a.publishedAt);return candidates[0]||null}
async function dwdHymecNgIndex(){
 if(dwdHymecNgIndexCache.expires>Date.now()&&dwdHymecNgIndexCache.html)return dwdHymecNgIndexCache;
 const settled=await Promise.allSettled(DWD_HYMECNG_ROOTS.map(async root=>{const response=await fetchWithDeadline(root,{headers:{Accept:'text/html,application/xhtml+xml,*/*;q=0.2','Cache-Control':'no-cache','User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://github.com/MeteoMartini/MID)`},cf:{cacheTtl:60,cacheEverything:true}},9000);if(!response.ok)throw new Error(`${root} HTTP ${response.status}`);const html=await response.text(),entries=dwdHymecNgEntries(html),latest=entries.at(-1);if(!latest)throw new Error(`${root} enthält keine HymecNG-Dateien`);return{root,html,latestTime:latest.dataTime}}));
 const candidates=settled.filter(item=>item.status==='fulfilled').map(item=>item.value).sort((a,b)=>b.latestTime-a.latestTime);
 const selected=candidates[0];if(!selected){const errors=settled.filter(item=>item.status==='rejected').map(item=>'Wetterquelle vorübergehend nicht verfügbar.');throw new Error(`DWD HymecNG-Index nicht verfügbar: ${errors.join(' | ')||'keine Quelle'}`)}
 dwdHymecNgIndexCache={expires:Date.now()+90000,html:selected.html,root:selected.root,latestTime:selected.latestTime};return dwdHymecNgIndexCache;
}
function dwdHymecNgEntries(html){const rows=[],pattern=/(composite_HymecNG_\d{8}_\d{4}_000-hd5)\s+(\d{2}-[A-Za-z]{3}-\d{4})\s+(\d{2}:\d{2}:\d{2})/g,text=String(html||'').replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/\s+/g,' ');let match;while((match=pattern.exec(text))){const dataTime=dwdHymecNgTimestamp(match[1]),publishedAt=dwdIndexPublishedAt(match[2],match[3]);if(Number.isFinite(dataTime))rows.push({filename:match[1],dataTime,publishedAt})}return rows.sort((a,b)=>a.dataTime-b.dataTime)}
function dwdHymecNgProxyUrl(request,filename,root,revision){const url=new URL(request.url);url.search='';url.searchParams.set('mode','dwd-hymecng-file');url.searchParams.set('file',filename);if(root)url.searchParams.set('root',String(DWD_HYMECNG_ROOTS.indexOf(root)));if(revision)url.searchParams.set('rev',String(revision));return url.toString()}
function dwdHymecNgPublicMeta(request,{filename,root,observedAt,publishedAt,ageMinutes,sourceMode,revision}){return{available:true,fresh:true,ageMinutes:Math.max(0,Math.round(ageMinutes)),product:'HymecNG',productName:'DWD HymecNG · Niederschlagsart 2 m',observedAt:new Date(observedAt).toISOString(),publishedAt:Number.isFinite(publishedAt)?new Date(publishedAt).toISOString():undefined,fileUrl:dwdHymecNgProxyUrl(request,filename,root,revision),filename,nativeResolutionM:1000,grid:'1200 × 1100 Deutschland-Komposit',georeferencing:'native-odim-projection',classificationVerified:true,classificationNote:'Aktueller DWD-HymecNG-HDF5-Snapshot; interne HDF5-Zeit, native ODIM-Georeferenzierung und defensive Klassencodierung werden im Client verifiziert.',sourceMode,sourceRoot:root,provider:'Deutscher Wetterdienst',license:'DWD Open Data'}}
async function dwdHymecNgMetadata(request){
 const url=new URL(request.url),targetRaw=url.searchParams.get('target'),target=targetRaw?Date.parse(targetRaw):NaN,now=Date.now(),liveTarget=!Number.isFinite(target)||Math.abs(target-now)<=20*60000;
 if(liveTarget){
  const latest=await dwdHymecNgLatestProbe();
  if(latest?.available){const observedAt=dwdHymecNgEstimatedTime(latest.publishedAt),ageMinutes=(now-observedAt)/60000,targetOffset=Number.isFinite(target)?Math.abs(observedAt-target)/60000:0;if(Number.isFinite(observedAt)&&dwdHymecNgFreshAge(ageMinutes)&&targetOffset<=15)return dwdHymecNgPublicMeta(request,{filename:DWD_HYMECNG_LATEST,root:latest.root,observedAt,publishedAt:latest.publishedAt,ageMinutes,sourceMode:'latest-hdf5',revision:latest.etag||latest.publishedAt})}
 }
 try{
  const index=await dwdHymecNgIndex(),entries=dwdHymecNgEntries(index.html),maximum=Number.isFinite(target)?target+150000:now+600000,minimum=Number.isFinite(target)?target-15*60000:now-25*60000,eligible=entries.filter(row=>row.dataTime<=maximum&&row.dataTime>=minimum),selected=Number.isFinite(target)?eligible.sort((a,b)=>Math.abs(a.dataTime-target)-Math.abs(b.dataTime-target))[0]:eligible.at(-1),latest=entries.at(-1),latestAge=latest?Math.round((now-latest.dataTime)/60000):undefined;
  if(selected){const targetOffset=Number.isFinite(target)?Math.abs(selected.dataTime-target)/60000:0,ageMinutes=(now-selected.dataTime)/60000;if(dwdHymecNgFreshAge(ageMinutes)&&targetOffset<=15)return dwdHymecNgPublicMeta(request,{filename:selected.filename,root:index.root,observedAt:selected.dataTime,publishedAt:selected.publishedAt,ageMinutes,sourceMode:'dated-hdf5',revision:selected.publishedAt||selected.dataTime})}
  const legacy=await dwdLegacyHgLatestProbe(),legacyAge=legacy?.available?(now-legacy.publishedAt)/60000:NaN;
  return{available:false,fresh:false,product:'HymecNG',reason:`Kein frischer DWD-HymecNG-HDF5-Snapshot verfügbar${latestAge!==undefined?`; jüngster datierter HDF5-Stand ${latestAge} min alt`:''}.${legacy?.available&&legacyAge<=60?' DWD Legacy-HG (BUFR/bzip2) ist aktuell erreichbar, wird aber ohne BUFR-Decoder nicht als Kartenersatz missbraucht.':''}`,legacyHgAvailable:Boolean(legacy?.available),legacyHgPublishedAt:legacy?.available?new Date(legacy.publishedAt).toISOString():undefined,legacyHgFormat:legacy?.available?'BUFR/bzip2':undefined,sourceMode:'unavailable',provider:'Deutscher Wetterdienst',license:'DWD Open Data'};
 }catch(error){const legacy=await dwdLegacyHgLatestProbe().catch(()=>null);return{available:false,fresh:false,product:'HymecNG',reason:`DWD HymecNG konnte nicht ermittelt werden: ${'Wetterquelle vorübergehend nicht verfügbar.'}${legacy?.available?' Legacy-HG ist als BUFR/bzip2 erreichbar, aber kein renderbarer HDF5-Ersatz.':''}`,legacyHgAvailable:Boolean(legacy?.available),legacyHgPublishedAt:legacy?.available?new Date(legacy.publishedAt).toISOString():undefined,legacyHgFormat:legacy?.available?'BUFR/bzip2':undefined,sourceMode:'unavailable',provider:'Deutscher Wetterdienst',license:'DWD Open Data'}}
}
async function dwdHymecNgFileResponse(request){
 const url=new URL(request.url),filename=String(url.searchParams.get('file')||''),isLatest=filename===DWD_HYMECNG_LATEST,observedMs=isLatest?NaN:dwdHymecNgTimestamp(filename),rootIndex=Number(url.searchParams.get('root')),preferredRoot=Number.isInteger(rootIndex)&&rootIndex>=0&&rootIndex<DWD_HYMECNG_ROOTS.length?DWD_HYMECNG_ROOTS[rootIndex]:undefined;
 if(!isLatest&&!Number.isFinite(observedMs))return json({error:'Ungültige DWD-HymecNG-Datei.',version:WORKER_VERSION},400,{'cache-control':'no-store'});if(!isLatest&&Math.abs(Date.now()-observedMs)>2*3600000)return json({error:'DWD-HymecNG-Datei ist für den Live-Layer zu alt.',version:WORKER_VERSION},409,{'cache-control':'no-store'});
 const roots=preferredRoot?[preferredRoot,...DWD_HYMECNG_ROOTS.filter(root=>root!==preferredRoot)]:DWD_HYMECNG_ROOTS;let lastStatus=502;
 for(const root of roots){const response=await fetchWithDeadline(new URL(filename,root).toString(),{headers:{Accept:'application/x-hdf5,application/octet-stream,*/*','Cache-Control':'no-cache','User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://github.com/MeteoMartini/MID)`},cf:{cacheTtl:isLatest?45:120,cacheEverything:true}},15000);lastStatus=response.status;if(!response.ok)continue;const modified=Date.parse(String(response.headers.get('last-modified')||'')),headerObserved=isLatest?dwdHymecNgEstimatedTime(modified):observedMs;return new Response(response.body,{status:200,headers:{'content-type':response.headers.get('content-type')||'application/x-hdf5','content-disposition':`inline; filename="${filename}"`,'access-control-allow-origin':'*','cache-control':isLatest?'public, max-age=45, stale-while-revalidate=30':'public, max-age=120, stale-while-revalidate=60','x-mid-worker-version':WORKER_VERSION,'x-mid-source':'DWD HymecNG HDF5','x-mid-observed-at':Number.isFinite(headerObserved)?new Date(headerObserved).toISOString():'','x-mid-published-at':Number.isFinite(modified)?new Date(modified).toISOString():''}})}
 return json({error:`DWD HymecNG HTTP ${lastStatus}`,version:WORKER_VERSION},lastStatus,{'cache-control':'no-store'})
}
async function dwdPrecipitationTypeImageResponse(){try{const response=await fetchDwdPrecipitationTypeImage(),type=String(response.headers.get('content-type')||'image/png'),headers=new Headers(),observedAt=dwdPrecipitationTypeObservedAt(response),publishedAt=safeDate(response.headers.get('last-modified'))||observedAt,sourceTimes=await dwdPrecipitationTypeSourceTimes(publishedAt);headers.set('content-type',type.startsWith('image/')?type:'image/png');headers.set('access-control-allow-origin','*');headers.set('access-control-allow-methods','GET,OPTIONS');headers.set('access-control-expose-headers','last-modified,x-mid-worker-version,x-mid-source,x-mid-observed-at,x-mid-radar-at,x-mid-satellite-at');headers.set('cache-control','public, max-age=240, stale-while-revalidate=180');headers.set('x-mid-worker-version',WORKER_VERSION);headers.set('x-mid-source','DWD Wolken + Niederschlagsart · Originalprodukt');headers.set('x-mid-observed-at',observedAt);headers.set('x-mid-radar-at',sourceTimes.radarAt);headers.set('x-mid-satellite-at',sourceTimes.satelliteAt);const modified=response.headers.get('last-modified');if(modified)headers.set('last-modified',modified);return new Response(response.body,{status:200,headers})}catch(error){return json({error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION},502,{'cache-control':'no-store'})}}
async function dwdPrecipitationTypeMeta(){const response=await fetchDwdPrecipitationTypeImage(),observedAt=dwdPrecipitationTypeObservedAt(response),publishedAt=safeDate(response.headers.get('last-modified'))||observedAt;try{await response.body?.cancel()}catch{}const sourceTimes=await dwdPrecipitationTypeSourceTimes(publishedAt);return{observedAt,publishedAt,radarAt:sourceTimes.radarAt,satelliteAt:sourceTimes.satelliteAt,componentTimeNote:`Verbindliche UTC-Zeitstände der DWD-Quelldaten (${sourceTimes.source}).`,sourcePage:DWD_PRECIPITATION_TYPE_PAGE,checkedAt:new Date().toISOString(),provider:'Deutscher Wetterdienst'}}
function dwdPrecipitationClass(r,g,b){let best=null,bestDistance=Infinity;for(const item of DWD_PRECIPITATION_TYPE_COLORS){const distance=Math.sqrt((r-item.rgb[0])**2+(g-item.rgb[1])**2+(b-item.rgb[2])**2);if(distance<bestDistance){bestDistance=distance;best=item}}if(!best)return null;const saturated=Math.max(r,g,b)-Math.min(r,g,b)>45,grayClass=best.label==='nicht klassifizierbar'||best.label==='kein Niederschlag',threshold=grayClass?22:saturated?72:42;return bestDistance<=threshold?{...best,distance:bestDistance}:null}
function dwdCloudPixelEvidence(r,g,b){const max=Math.max(r,g,b),min=Math.min(r,g,b),chroma=max-min,luma=.2126*r+.7152*g+.0722*b;if(luma>=210&&min>=188&&chroma<=30)return{level:3,luma};if(luma>=184&&min>=168&&chroma<=18)return{level:2,luma};if(luma>=166&&min>=154&&chroma<=12)return{level:1,luma};return{level:0,luma}}
function dwdCloudSignal(samples,precipitation){if(precipitation&&precipitation.label!=='kein Niederschlag')return'durch Niederschlagsfarbe überlagert';const evidence=(Array.isArray(samples)?samples:[]).map(row=>dwdCloudPixelEvidence(Number(row?.[0])||0,Number(row?.[1])||0,Number(row?.[2])||0));if(!evidence.length)return'kein eindeutiges Wolkensignal';const sortedLuma=evidence.map(row=>row.luma).sort((a,b)=>a-b),q=p=>sortedLuma[Math.min(sortedLuma.length-1,Math.max(0,Math.round((sortedLuma.length-1)*p)))],lumaRange=q(.9)-q(.1),positive=evidence.filter(row=>row.level>=1).length/evidence.length,distinct=evidence.filter(row=>row.level>=2).length/evidence.length,dense=evidence.filter(row=>row.level>=3).length/evidence.length,median=q(.5);if(dense>=.48&&positive>=.66&&lumaRange<=58)return'helles / dichtes Wolkensignal';if(distinct>=.46&&positive>=.62&&lumaRange<=52)return'deutliches Wolkensignal';if(positive>=.72&&median>=172&&lumaRange<=40)return'mögliches dünnes Wolkensignal';return'kein eindeutiges Wolkensignal'}
async function dwdPrecipitationTypeInfo(request){const url=new URL(request.url),x=Number(url.searchParams.get('x')),y=Number(url.searchParams.get('y')),lat=Number(url.searchParams.get('lat')),lon=Number(url.searchParams.get('lon')),expected=Date.parse(String(url.searchParams.get('expected')||''));if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>1||y<0||y>1)throw new Error('Ungültiger Bildpunkt');const response=await fetchDwdPrecipitationTypeImage(),observedAt=dwdPrecipitationTypeObservedAt(response),observedMs=Date.parse(observedAt);if(Number.isFinite(expected)&&Number.isFinite(observedMs)&&Math.abs(expected-observedMs)>6*60000){try{await response.body?.cancel()}catch{}throw new Error('Das DWD-Originalprodukt wurde inzwischen aktualisiert. Bitte kurz neu laden.')}const image=await decodePng(await response.arrayBuffer()),cx=clamp(Math.round(x*(image.width-1)),0,image.width-1),cy=clamp(Math.round(y*(image.height-1)),0,image.height-1),counts=new Map(),samples=[],cloudSamples=[];for(let oy=-4;oy<=4;oy++)for(let ox=-4;ox<=4;ox++){const px=clamp(cx+ox,0,image.width-1),py=clamp(cy+oy,0,image.height-1),i=(py*image.width+px)*4,r=image.rgba[i],g=image.rgba[i+1],b=image.rgba[i+2],a=image.rgba[i+3];if(a<30)continue;cloudSamples.push([r,g,b]);if(Math.abs(ox)>2||Math.abs(oy)>2)continue;samples.push([r,g,b]);const classification=dwdPrecipitationClass(r,g,b);if(classification)counts.set(classification.label,(counts.get(classification.label)||0)+1)}let precipitation=null,bestCount=0;for(const[label,count]of counts){if(count>bestCount){bestCount=count;precipitation=DWD_PRECIPITATION_TYPE_COLORS.find(item=>item.label===label)}}const centerIndex=(cy*image.width+cx)*4,center=[image.rgba[centerIndex],image.rgba[centerIndex+1],image.rgba[centerIndex+2]],confidence=bestCount>=12?'high':bestCount>=5?'medium':'low';return{precipitationLabel:precipitation?.label||'kein klassifizierter Niederschlag',precipitationColor:precipitation?.color,cloudLabel:dwdCloudSignal(cloudSamples,precipitation),confidence,observedAt,latitude:Number.isFinite(lat)?lat:undefined,longitude:Number.isFinite(lon)?lon:undefined,rgb:center,note:'Niederschlagsart aus der offiziellen DWD-Farbklasse; Wolkensignal konservativ aus einem 9×9-Originalpixelumfeld. Farbiger Kartenuntergrund und einzelne Beschriftungspixel gelten nicht als Wolkennachweis.'}}
function dwdSurfaceAnalysisPublic(source,request){const proxy=new URL(request.url);proxy.search='';proxy.searchParams.set('mode','dwd-surface-analysis-image');return{available:Boolean(source.available),label:source.label,sourcePage:source.sourcePage,imageUrl:source.available?proxy.toString():undefined,nominalTime:source.nominalTime,publishedAt:source.publishedAt,checkedAt:source.checkedAt,license:source.license,error:source.error}}

const DWD_SYNOPTIC_TEXT_PRODUCTS=[
 {id:'short',label:'DWD Synoptische Übersicht Kurzfrist',url:'https://opendata.dwd.de/weather/text_forecasts/txt/SXDL31_DWAV_LATEST'},
 {id:'medium',label:'DWD Synoptische Übersicht Mittelfrist',url:'https://opendata.dwd.de/weather/text_forecasts/txt/SXDL33_DWAV_LATEST'}
];
const DWD_SYNOPTIC_VOCABULARY=['Höhentrog','Kurzwellentrog','Langwellentrog','Trogvorderseite','Trogrückseite','Trogachse','Trog','Höhenrücken','Rücken','Keil','Frontalzone','Luftmassengrenze','Kaltfront','Warmfront','Okklusion','Konvergenz','Tiefdruckrinne','Hochdruckbrücke','Zwischenhoch','Gradientverschärfung','Zyklogenese','Frontogenese','Warmluftadvektion','Kaltluftadvektion','Advektion','Absinken','Hebung','Labilisierung','Stabilisierung','Staulage','Föhn','Lee','Randtrog'];
function dwdSynopticTerms(text){const clean=String(text||'').replace(/\s+/g,' ');return DWD_SYNOPTIC_VOCABULARY.filter(term=>new RegExp(`(?:^|[^A-Za-zÄÖÜäöüß])${term}(?=$|[^A-Za-zÄÖÜäöüß])`,'i').test(clean)).slice(0,18)}
async function dwdSynopticVocabulary(){const checkedAt=new Date().toISOString(),settled=await Promise.allSettled(DWD_SYNOPTIC_TEXT_PRODUCTS.map(async product=>{const response=await fetchWithDeadline(product.url,{headers:{Accept:'text/plain,*/*','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:900,cacheEverything:true}},10000);if(!response.ok)throw new Error(`${product.label} HTTP ${response.status}`);const buffer=await response.arrayBuffer(),text=new TextDecoder('windows-1252').decode(buffer),terms=dwdSynopticTerms(text);return{...product,terms,available:true}})),products=settled.map((result,index)=>result.status==='fulfilled'?result.value:{...DWD_SYNOPTIC_TEXT_PRODUCTS[index],available:false,terms:[],error:'Wetterquelle vorübergehend nicht verfügbar.'}),terms=[...new Set(products.flatMap(product=>product.terms))].slice(0,18);return{available:products.some(product=>product.available),checkedAt,terms,shortRangeTerms:products.find(product=>product.id==='short')?.terms||[],mediumRangeTerms:products.find(product=>product.id==='medium')?.terms||[],sources:products.map(({id,label,url,available,error})=>({id,label,url,available,error}))}}
const SYNOPTIC_MODELS=[
 {id:'dwd_icon_eu',label:'DWD ICON-EU'},
 {id:'ecmwf_ifs',label:'ECMWF IFS'},
 {id:'ncep_gfs025',label:'NOAA GFS 0,25°'}
];
const SYNOPTIC_FIELDS=['temperature_2m','dew_point_2m','pressure_msl','wind_speed_10m','wind_direction_10m','wind_gusts_10m','precipitation','cloud_cover','wind_speed_850hPa','wind_direction_850hPa'];
function synopticGrid(lat,lon){const latOffsets=[-1.5,0,1.5],lonFactor=1/Math.max(.42,Math.cos(lat*Math.PI/180)),lonOffsets=[-2,-1,0,1,2].map(value=>value*lonFactor);return{rows:latOffsets.length,cols:lonOffsets.length,points:latOffsets.flatMap(latOffset=>lonOffsets.map(lonOffset=>({latitude:lat+latOffset,longitude:lon+lonOffset}))),center:1*lonOffsets.length+2}}
function synopticHourlyValue(row,key,index){return number(row?.hourly?.[key]?.[index])}
function synopticTimeIndex(times,target){let best=0,delta=Infinity;for(let index=0;index<times.length;index++){const value=Date.parse(String(times[index]));if(!Number.isFinite(value))continue;const current=Math.abs(value-target);if(current<delta){delta=current;best=index}}return best}
function circularDelta(a,b){if(!Number.isFinite(a)||!Number.isFinite(b))return 0;return Math.abs(((a-b+540)%360)-180)}
function synopticGradient(rows,grid,key,index){const center=rows[grid.center],west=rows[grid.center-1],east=rows[grid.center+1],south=rows[2],north=rows[grid.center+grid.cols],c=synopticHourlyValue(center,key,index),w=synopticHourlyValue(west,key,index),e=synopticHourlyValue(east,key,index),s=synopticHourlyValue(south,key,index),n=synopticHourlyValue(north,key,index);if([c,w,e,s,n].some(value=>value===undefined))return{magnitude:0,dLat:0,dLon:0};const ewKm=distance(west.latitude,west.longitude,east.latitude,east.longitude)/1000,nsKm=distance(south.latitude,south.longitude,north.latitude,north.longitude)/1000,dLon=(e-w)/Math.max(1,ewKm)*100,dLat=(n-s)/Math.max(1,nsKm)*100;return{magnitude:Math.hypot(dLat,dLon),dLat,dLon}}
function synopticFrontLine(lat,lon,gradient,lengthDeg=3.4){const normal=Math.atan2(gradient.dLon,gradient.dLat),lineAngle=normal+Math.PI/2,dy=Math.cos(lineAngle)*lengthDeg,dx=Math.sin(lineAngle)*lengthDeg/Math.max(.35,Math.cos(lat*Math.PI/180));return[[lat-dy,lon-dx],[lat+dy,lon+dx]]}
function synopticFrontType(tempChange,dewChange,windShift,rain,trough,tempGradient,dewGradient){if(tempChange<=-1.6&&windShift>=20)return'cold';if(tempChange>=1.3&&windShift>=18)return'warm';if(Math.abs(tempChange)<1.8&&dewGradient>=1.2&&rain>=1&&trough>=.6)return'occlusion';if(windShift>=48&&rain>=.3&&tempGradient<1.7)return'convergence';return'trough'}
function synopticConfidence(score){return score>=68?'high':score>=48?'medium':'low'}
async function fetchSynopticModel(model,lat,lon){
 const grid=synopticGrid(lat,lon),url=new URL(OPEN_METEO_FORECAST);url.searchParams.set('latitude',grid.points.map(point=>point.latitude.toFixed(4)).join(','));url.searchParams.set('longitude',grid.points.map(point=>point.longitude.toFixed(4)).join(','));url.searchParams.set('hourly',SYNOPTIC_FIELDS.join(','));url.searchParams.set('models',model.id);url.searchParams.set('timezone','GMT');url.searchParams.set('wind_speed_unit','kn');url.searchParams.set('past_days','1');url.searchParams.set('forecast_days','4');url.searchParams.set('cell_selection','nearest');
 let response=await fetchWithDeadline(url.toString(),{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`}},30000),payload=await response.json().catch(()=>({}));if(!response.ok){url.searchParams.set('hourly',SYNOPTIC_FIELDS.filter(field=>!field.includes('850hPa')).join(','));response=await fetchWithDeadline(url.toString(),{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`}},30000);payload=await response.json().catch(()=>({}))}if(!response.ok)throw new Error(payload?.reason||payload?.error||`${model.label} HTTP ${response.status}`);const rows=openMeteoRows(payload).map((row,index)=>({...row,latitude:number(row?.latitude)??grid.points[index]?.latitude,longitude:number(row?.longitude)??grid.points[index]?.longitude}));if(rows.length<grid.points.length)throw new Error(`${model.label}: unvollständiges Synoptikfeld`);const center=rows[grid.center],times=Array.isArray(center?.hourly?.time)?center.hourly.time:[],now=Date.now(),start=synopticTimeIndex(times,now),runTime=safeDate(center?.generationtime_ms?now:center?.hourly?.time?.[0]);let best=null;
 for(let index=Math.max(3,start);index<times.length-3;index+=3){const valid=Date.parse(String(times[index]));if(!Number.isFinite(valid)||valid<now-2*3600000||valid>now+84*3600000)continue;const before=index-3,after=index+3,temp=synopticHourlyValue(center,'temperature_2m',index),tempBefore=synopticHourlyValue(center,'temperature_2m',before),tempAfter=synopticHourlyValue(center,'temperature_2m',after),dewBefore=synopticHourlyValue(center,'dew_point_2m',before),dewAfter=synopticHourlyValue(center,'dew_point_2m',after),pressure=synopticHourlyValue(center,'pressure_msl',index),pressureBefore=synopticHourlyValue(center,'pressure_msl',before),pressureAfter=synopticHourlyValue(center,'pressure_msl',after),windBefore=synopticHourlyValue(center,'wind_direction_10m',before),windAfter=synopticHourlyValue(center,'wind_direction_10m',after);if([temp,tempBefore,tempAfter,dewBefore,dewAfter,pressure,pressureBefore,pressureAfter].some(value=>value===undefined))continue;const tempGradient=synopticGradient(rows,grid,'temperature_2m',index),dewGradient=synopticGradient(rows,grid,'dew_point_2m',index),tempChange=tempAfter-tempBefore,dewChange=dewAfter-dewBefore,trough=Math.max(0,(pressureBefore+pressureAfter)/2-pressure),windShift=circularDelta(windBefore,windAfter),rain=Array.from({length:5},(_,offset)=>synopticHourlyValue(center,'precipitation',index-2+offset)||0).reduce((sum,value)=>sum+Math.max(0,value),0),cloud=synopticHourlyValue(center,'cloud_cover',index)||0,gustJump=Math.max(0,(synopticHourlyValue(center,'wind_gusts_10m',after)||0)-(synopticHourlyValue(center,'wind_gusts_10m',before)||0)),score=clamp(tempGradient.magnitude*16+dewGradient.magnitude*13+trough*12+windShift*.4+Math.min(17,rain*4)+Math.max(0,cloud-65)*.16+Math.abs(tempChange)*5+gustJump*.3,0,100),type=synopticFrontType(tempChange,dewChange,windShift,rain,trough,tempGradient.magnitude,dewGradient.magnitude),signals=[{key:'thermal-gradient',label:'Temperaturgradient',value:Number(tempGradient.magnitude.toFixed(1)),unit:'K / 100 km',support:clamp(tempGradient.magnitude/3,0,1)},{key:'moisture-gradient',label:'Taupunktgradient',value:Number(dewGradient.magnitude.toFixed(1)),unit:'K / 100 km',support:clamp(dewGradient.magnitude/3,0,1)},{key:'pressure-trough',label:'Druckrinne',value:Number(trough.toFixed(1)),unit:'hPa',support:clamp(trough/3,0,1)},{key:'wind-shift',label:'Winddrehung',value:Math.round(windShift),unit:'°',support:clamp(windShift/90,0,1)},{key:'precipitation',label:'Niederschlag',value:Number(rain.toFixed(1)),unit:'mm / 5 h',support:clamp(rain/5,0,1)}];if(score>=34&&(!best||score>best.score))best={modelId:model.id,modelLabel:model.label,type,arrivalAt:new Date(valid).toISOString(),score:Math.round(score),confidence:synopticConfidence(score),line:synopticFrontLine(lat,lon,tempGradient.magnitude>=dewGradient.magnitude?tempGradient:dewGradient),approachBearingDeg:synopticHourlyValue(center,'wind_direction_850hPa',index)??synopticHourlyValue(center,'wind_direction_10m',index),motionDirectionDeg:(((synopticHourlyValue(center,'wind_direction_850hPa',index)??synopticHourlyValue(center,'wind_direction_10m',index)??0)+180)%360),signals,summary:`MID-Frontkandidat · objektive Modellanalyse: ${type==='cold'?'Kaltfront':type==='warm'?'Warmfront':type==='occlusion'?'Okklusion':type==='convergence'?'Konvergenzlinie':'Trogachse'} aus thermischem und Feuchtegradient, Druckrinne, Winddrehung und Niederschlagsstützung.`,runTime}}
 return best;
}
function synopticAgreement(candidates){if(!candidates.length)return{modelCount:SYNOPTIC_MODELS.length,supportingModels:0,type:'none',typeAgreement:0,meanScore:0,confidence:'low',summary:'Kein ausreichend markanter, modellübergreifend kohärenter Frontkandidat.'};const arrivals=candidates.map(item=>Date.parse(item.arrivalAt)).filter(Number.isFinite).sort((a,b)=>a-b),middle=arrivals.length%2?arrivals[(arrivals.length-1)/2]:(arrivals[arrivals.length/2-1]+arrivals[arrivals.length/2])/2,counts=new Map();for(const candidate of candidates)counts.set(candidate.type,(counts.get(candidate.type)||0)+1);const [type,count]=[...counts.entries()].sort((a,b)=>b[1]-a[1])[0],spreadHours=arrivals.length>1?(arrivals.at(-1)-arrivals[0])/3600000:6,typeAgreement=count/candidates.length,meanScore=candidates.reduce((sum,item)=>sum+item.score,0)/candidates.length,confidence=candidates.length>=3&&spreadHours<=6&&typeAgreement>=.66?'high':candidates.length>=2&&spreadHours<=12?'medium':'low',halfWindow=Math.max(1.5,spreadHours/2+1.5);return{modelCount:SYNOPTIC_MODELS.length,supportingModels:candidates.length,type,typeAgreement:Number(typeAgreement.toFixed(2)),medianArrivalAt:new Date(middle).toISOString(),windowStart:new Date(middle-halfWindow*3600000).toISOString(),windowEnd:new Date(middle+halfWindow*3600000).toISOString(),spreadHours:Number(spreadHours.toFixed(1)),meanScore:Math.round(meanScore),confidence,summary:`${candidates.length} von ${SYNOPTIC_MODELS.length} Modellen stützen den Wetterwechsel; Timing-Spanne ${spreadHours.toFixed(1)} h, Fronttyp-Übereinstimmung ${Math.round(typeAgreement*100)} %.`}}
function synopticBearing(lat1,lon1,lat2,lon2){const rad=Math.PI/180,a=lat1*rad,b=lat2*rad,dLon=(lon2-lon1)*rad,y=Math.sin(dLon)*Math.cos(b),x=Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(dLon);return(Math.atan2(y,x)/rad+360)%360}
function synopticUpstreamBearing(candidates){const directions=candidates.map(item=>number(item.approachBearingDeg)??(number(item.motionDirectionDeg)===undefined?undefined:(number(item.motionDirectionDeg)+180)%360)).filter(Number.isFinite);if(!directions.length)return undefined;const x=directions.reduce((sum,value)=>sum+Math.sin(value*Math.PI/180),0),y=directions.reduce((sum,value)=>sum+Math.cos(value*Math.PI/180),0);return(Math.atan2(x,y)*180/Math.PI+360)%360}
function stationWindKt(row){const value=number(row?.windSpeed);if(value===undefined)return undefined;return row?.windUnit==='kt'?value:value/1.852}
async function synopticObservationCorridor(lat,lon,candidates,agreement){const bearing=synopticUpstreamBearing(candidates),lengthKm=420,widthDeg=62,settled=await Promise.allSettled([brightSkyRows(lat,lon,lengthKm),metarRows(lat,lon,lengthKm)]),raw=settled.flatMap(result=>result.status==='fulfilled'?result.value:[]),arrival=Date.parse(agreement?.medianArrivalAt||''),candidateType=agreement?.type||candidates[0]?.type,stations=[];for(const row of raw){const slat=number(row?.lat),slon=number(row?.lon),distanceM=number(row?.distance);if(slat===undefined||slon===undefined||distanceM===undefined)continue;const stationBearing=synopticBearing(lat,lon,slat,slon),difference=bearing===undefined?0:circularDelta(stationBearing,bearing);if(bearing!==undefined&&difference>widthDeg/2)continue;const temp=number(row?.temp),dew=number(row?.dewp),phase=candidateType==='cold'&&temp!==undefined&&dew!==undefined&&temp-dew<=3?'transition':candidateType==='warm'&&dew!==undefined&&temp!==undefined&&temp-dew<=4?'after':'before';stations.push({id:String(row?.stationId||row?.icaoId||`${slat}:${slon}`),name:String(row?.name||'Station'),provider:String(row?.provider||'Beobachtung'),lat:slat,lon:slon,distanceKm:Number((distanceM/1000).toFixed(1)),observedAt:safeDate(row?.reportTime),temperature:temp,dewPoint:dew,pressure:number(row?.pressureMsl??row?.pressure),windSpeedKt:stationWindKt(row),windDirection:number(row?.windDirection),precipitation:number(row?.precipitation),phase,quality:clamp(number(row?.trustFactor)??80,0,100)});if(stations.length>=18)break}stations.sort((a,b)=>a.distanceKm-b.distanceKm);const transition=stations.filter(item=>item.phase==='transition').length,phaseSupport=stations.length?transition/stations.length:0,summary=bearing===undefined?'Annäherungsrichtung nicht belastbar; die nächstgelegenen offiziellen und professionellen Stationen werden genutzt.':`${stations.length} Stationen im ${lengthKm}-km-Korridor vom Standort zur annähernden Front in Richtung ${Math.round(bearing)}°; ${transition} zeigen bereits Übergangsmerkmale.`;return{bearingDeg:bearing===undefined?undefined:Math.round(bearing),widthDeg,lengthKm,stations,phaseSupport:Number(phaseSupport.toFixed(2)),summary,arrival}}
function synopticTiming(agreement,corridor){if(!agreement.medianArrivalAt)return{observationAdjustmentMinutes:0,radarAdjustmentMinutes:0,confidence:'low',reasons:['Kein modellübergreifendes Fronttiming verfügbar.']};const transitionRatio=number(corridor?.phaseSupport)||0,leadMinutes=(Date.parse(agreement.medianArrivalAt)-Date.now())/60000,observationAdjustmentMinutes=leadMinutes<=18*60?Math.round(clamp((transitionRatio-.3)*-150,-90,60)):0,assimilated=Date.parse(agreement.medianArrivalAt)+observationAdjustmentMinutes*60000,uncertaintyMinutes=Math.max(90,Math.round((agreement.spreadHours||6)*30)),reasons=[observationAdjustmentMinutes?`Der stromaufwärtige Beobachtungskorridor korrigiert die Modellmitte begrenzt um ${observationAdjustmentMinutes} min.`:'Der Beobachtungskorridor erzwingt derzeit keine belastbare Timingkorrektur.'];return{modelMedianAt:agreement.medianArrivalAt,assimilatedAt:new Date(assimilated).toISOString(),windowStart:new Date(assimilated-uncertaintyMinutes*60000).toISOString(),windowEnd:new Date(assimilated+uncertaintyMinutes*60000).toISOString(),observationAdjustmentMinutes,radarAdjustmentMinutes:0,confidence:agreement.confidence,reasons}}
async function synopticAnalysis(request,lat,lon){const [official,settled,dwdVocabulary]=await Promise.all([discoverDwdSurfaceAnalysis(),Promise.allSettled(SYNOPTIC_MODELS.map(model=>fetchSynopticModel(model,lat,lon))),dwdSynopticVocabulary().catch(error=>({available:false,checkedAt:new Date().toISOString(),terms:[],shortRangeTerms:[],mediumRangeTerms:[],sources:DWD_SYNOPTIC_TEXT_PRODUCTS.map(product=>({...product,available:false,error:'Wetterquelle vorübergehend nicht verfügbar.'}))}))]),candidates=settled.flatMap(result=>result.status==='fulfilled'&&result.value?[result.value]:[]),agreement=synopticAgreement(candidates),corridor=await synopticObservationCorridor(lat,lon,candidates,agreement).catch(error=>({widthDeg:62,lengthKm:420,stations:[],phaseSupport:0,summary:`Beobachtungskorridor derzeit nicht verfügbar: ${'Wetterquelle vorübergehend nicht verfügbar.'}`})),timing=synopticTiming(agreement,corridor),generatedAt=new Date().toISOString(),sources=[{label:'Deutscher Wetterdienst · amtliche Bodenanalyse',kind:'official-analysis',dataTime:official.nominalTime,checkedAt:official.checkedAt,detail:'Amtliche, unveränderte Referenzkarte mit Fronten, Isobaren, Druckzentren und Stationsmeldungen.'},...dwdVocabulary.sources.filter(source=>source.available).map(source=>({label:source.label,kind:'official-analysis',checkedAt:dwdVocabulary.checkedAt,detail:'Aktueller DWD-Fachtext; MID übernimmt daraus ausschließlich kontrolliertes meteorologisches Vokabular, keine Textpassagen.'})),...candidates.map(candidate=>({label:candidate.modelLabel,kind:'model',dataTime:candidate.runTime||candidate.arrivalAt,checkedAt:generatedAt,detail:'Objektive MID-Frontdiagnostik aus vollständigem Modellfeld.'})),...corridor.stations.slice(0,3).map(station=>({label:station.provider,kind:'observation',dataTime:station.observedAt,checkedAt:generatedAt,detail:`Beobachtung zur annähernden Front: ${station.name}.`}))];return{officialAnalysis:dwdSurfaceAnalysisPublic(official,request),candidates,agreement,corridor,timing,dwdVocabulary,sources,generatedAt,diagnostics:{modelErrors:settled.map((result,index)=>result.status==='rejected'?`${SYNOPTIC_MODELS[index].label}: ${'Wetterquelle vorübergehend nicht verfügbar.'}`:'').filter(Boolean)}}}

async function pushSubscriptionKeyList(env){const keys=[];let cursor,complete=false,pages=0;do{const listed=await env.MID_PUSH_SUBSCRIPTIONS.list({prefix:'sub:',limit:1000,...(cursor?{cursor}:{})});pages++;keys.push(...(listed.keys??[]));complete=listed.list_complete!==false;cursor=listed.cursor}while(!complete&&cursor);return{keys,complete,pages}}
async function pushSubscriptionScheduleSource(env,now=Date.now()){const index=await readPushScheduleIndex(env);if(index&&!pushScheduleReconcileDue(now))return{keys:index.items,complete:true,pages:0,source:'index'};const listed=await pushSubscriptionKeyList(env);await writePushScheduleIndex(env,listed.keys,index).catch(()=>undefined);return{...listed,source:'list'}}
async function writePushSchedulerHeartbeat(env,payload,force=false){if(!force){const previous=await env.MID_PUSH_SUBSCRIPTIONS.get(PUSH_SCHEDULER_HEARTBEAT_KEY,{type:'json'}).catch(()=>null),previousAt=Date.parse(String(previous?.completedAt||previous?.startedAt||''));if(Number.isFinite(previousAt)&&Date.now()-previousAt<PUSH_HEARTBEAT_WRITE_MS)return false}await env.MID_PUSH_SUBSCRIPTIONS.put(PUSH_SCHEDULER_HEARTBEAT_KEY,JSON.stringify({...payload,version:WORKER_VERSION}));return true}
async function pushKvOperationsAudit(request,env){if(!env?.MID_PUSH_SUBSCRIPTIONS)return json({error:'KV-Binding MID_PUSH_SUBSCRIPTIONS fehlt.',version:WORKER_VERSION},503,{'cache-control':'no-store'});if(!pushOriginAllowed(request,env))return json({error:'Origin für das Operations-Audit nicht zugelassen.',version:WORKER_VERSION},403,{'cache-control':'no-store'});const[{keys,complete,pages},index]=await Promise.all([pushSubscriptionKeyList(env),readPushScheduleIndex(env)]),cadences={5:0,15:0,60:0,720:0,legacy:0};for(const item of keys){const metadata=item?.metadata;if(metadata?.schema!==PUSH_SCHEDULE_METADATA_SCHEMA){cadences.legacy++;continue}const cadence=Math.max(5,Number(metadata.cadenceMinutes)||5),bucket=cadence<=5?5:cadence<=15?15:cadence<=60?60:720;cadences[bucket]++}const runsPerDay=288,legacyListOperationsPerDay=runsPerDay*Math.max(1,pages),indexedListOperationsPerDayCeiling=4*Math.max(1,pages),baselineSubscriptionReadsPerDay=keys.length*runsPerDay,scheduledSubscriptionReadsPerDay=cadences[5]*288+cadences[15]*96+cadences[60]*24+cadences[720]*2+cadences.legacy*288,readReductionPercent=baselineSubscriptionReadsPerDay?Math.round(100*(baselineSubscriptionReadsPerDay-scheduledSubscriptionReadsPerDay)/baselineSubscriptionReadsPerDay):0;return json({schema:'mid.kv-operations-audit.v3',generatedAt:new Date().toISOString(),complete,subscriptions:keys.length,listPages:pages,cadences,scheduleIndex:{configured:Boolean(index),entries:index?.items?.length||0,reconciliation:'UTC 00/06/12/18 h plus bootstrap/recovery'},assumptions:{cron:'*/5 * * * *',runsPerDay,kvListPageSize:1000},before:{listOperationsPerDay:legacyListOperationsPerDay,subscriptionReadsPerDay:baselineSubscriptionReadsPerDay,heartbeatWritesPerDay:576,subscriptionWritesPerDayUpperBound:baselineSubscriptionReadsPerDay},after:{listOperationsPerDayCeiling:indexedListOperationsPerDayCeiling,scheduleIndexReadsPerDay:runsPerDay,subscriptionReadsPerDay:scheduledSubscriptionReadsPerDay,heartbeatReadsPerDay:runsPerDay,heartbeatWritesPerDayCeiling:48,subscriptionWrites:'nur Zustandsübergang, Benachrichtigung oder einmalige Metadatenmigration',subscriptionRegistrationWrites:'unveränderte Registrierung: 0 Writes; neue/geänderte Registrierung: 1 Subscription-Write plus Index nur bei tatsächlicher Indexänderung',deviceSyncPagehideWrites:'nur bei ausstehender lokaler Änderung (pendingChangedAt) und nur bei geändertem Inhalts-Hash',oneTimeMetadataMigrationWrites:cadences.legacy},estimatedSubscriptionReadReductionPercent:readReductionPercent,estimatedListReductionPercent:legacyListOperationsPerDay?Math.round(100*(legacyListOperationsPerDay-indexedListOperationsPerDayCeiling)/legacyListOperationsPerDay):0,contracts:['keine Alarmregel entfernt','keine Datenquelle entfernt','5-Minuten-Prüfung für Niederschlag/Gewitter bleibt','15-Minuten-Prüfung für Lüftung','60-Minuten-Prüfung für reine Prognoseänderungen','Scheduler-Index ersetzt reguläre KV-list-Aufrufe','vier automatische Index-Reconciliations pro Tag plus Bootstrap','30-Minuten-Erfolgsheartbeat; Fehlerheartbeat sofort'],version:WORKER_VERSION},200,{'cache-control':'no-store'})}
async function runPushSchedule(env){if(!pushConfigured(env))return{ok:false,reason:'not-configured'};const startedAt=new Date().toISOString(),all=[];try{const listed=await pushSubscriptionScheduleSource(env);all.push(...listed.keys);const due=all.filter(item=>pushScheduleItemDue(item)),weatherCache=new Map(),thunderCache=new Map(),forecastCache=new Map(),netatmoCache=new Map(),ventilationForecastCache=new Map();await pushMapLimited(due,4,async item=>{const entry=await env.MID_PUSH_SUBSCRIPTIONS.get(item.name,{type:'json'}).catch(()=>null);if(entry)await evaluatePushEntry(item.name,entry,env,weatherCache,thunderCache,forecastCache,netatmoCache,ventilationForecastCache,item?.metadata?.schema!==PUSH_SCHEDULE_METADATA_SCHEMA);else await pushScheduleIndexRemove(env,item.name).catch(()=>undefined)});const completedAt=new Date().toISOString(),result={ok:true,subscriptions:all.length,evaluated:due.length,listPages:listed.pages,scheduleSource:listed.source,complete:listed.complete,startedAt,completedAt};await writePushSchedulerHeartbeat(env,result,false);return result}catch(error){const completedAt=new Date().toISOString(),message='Wetterquelle vorübergehend nicht verfügbar.';await writePushSchedulerHeartbeat(env,{ok:false,subscriptions:all.length,complete:false,startedAt,completedAt,error:message.slice(0,300)},true).catch(()=>undefined);throw error}}
function aviationHazardKinds(text=''){
 // IWXXM/WAFS identifiers often use underscores, slashes or URI fragments. Normalize those
 // separators first so the same classifier works for TAC, decoded AWC data and IWXXM.
 const value=String(text).toUpperCase().replace(/[_/.:#-]+/g,' ').replace(/\s+/g,' '),kinds=[];
 const add=kind=>{if(!kinds.includes(kind))kinds.push(kind)};
 if(/\b(?:TS|TSRA|TSGR|CB|CUMULONIMBUS|CONVECT(?:ION|IVE)?|THUNDERSTORM|SQUALL|SQL)\b/.test(value))add('thunderstorm');
 if(/\b(?:FZRA|FREEZING RAIN|FREEZING DRIZZLE|FZDZ)\b/.test(value)){add('freezing-rain');add('icing')}
 if(/\b(?:ICE|ICING|SEV(?:ERE)? ICE|MOD(?:ERATE)? ICE)\b/.test(value))add('icing');
 if(/\b(?:CAT|CLEAR AIR TURB(?:ULENCE)?)\b/.test(value))add('cat');
 if(/\b(?:TURB|TURBULENCE)\b/.test(value)&&!/CLEAR AIR TURB/.test(value))add('turbulence');
 if(/\b(?:MTW|MOUNTAIN WAVE|LEE WAVE)\b/.test(value))add('mountain-wave');
 if(/\b(?:LLWS|LOW LEVEL WIND SHEAR|WIND SHEAR)\b/.test(value))add('llws');
 if(/\b(?:VA|VOLCANIC ASH|VOLCANO|VOLCANIC ERUPTION)\b/.test(value))add('volcanic-ash');
 if(/\b(?:TC|TROPICAL CYCLONE|HURRICANE|TYPHOON)\b/.test(value))add('tropical-cyclone');
 if(/\b(?:DS|SS|DUST STORM|SAND STORM|SANDSTORM)\b/.test(value))add('dust-sand');
 if(/\b(?:RDOACT|RADIOACTIVE|RADIOLOGICAL|NUCLEAR RELEASE|NUCLEAR EMERGENCY)\b/.test(value))add('radiological');
 return kinds;
}
function aviationLevel(text='',source=''){
 const value=String(text).toUpperCase();
 if(/\b(?:SEV|SEVERE|EXTM|EXTREME|FRQ|FREQUENT|HVY|HEAVY|EMBD|SQL|FZRA)\b/.test(value))return'caution';
 if(source==='isigmet'||source==='airsigmet')return'caution';
 return'watch';
}
function aviationFeatureTimes(properties={}){
 const start=safeDate(properties.validTimeFrom??properties.validTimeStart??properties.startTime??properties.validFrom??properties.issueTime??properties.obsTime??properties.reportTime),end=safeDate(properties.validTimeTo??properties.validTimeEnd??properties.endTime??properties.validTo??properties.expireTime);
 return{start:start?Date.parse(start):NaN,end:end?Date.parse(end):NaN};
}
function aviationTimeRelevant(properties,startEpoch,endEpoch,source){
 const times=aviationFeatureTimes(properties),now=Date.now();
 if(Number.isFinite(times.start)||Number.isFinite(times.end)){const from=Number.isFinite(times.start)?times.start:now-3*3600000,to=Number.isFinite(times.end)?times.end:(times.start+6*3600000);return to>=startEpoch-60*60000&&from<=endEpoch+60*60000}
 if(source==='pirep'||source==='metar')return startEpoch<=now+6*3600000&&endEpoch>=now-3*3600000;
 if(source==='taf')return startEpoch<=now+36*3600000;
 return startEpoch<=now+8*3600000;
}
function aviationGeometryDistanceKm(lat,lon,geometry){
 if(!geometry)return Infinity;
 const coords=[];const collect=value=>{if(!Array.isArray(value))return;if(value.length>=2&&typeof value[0]==='number'&&typeof value[1]==='number')coords.push(value);else for(const item of value)collect(item)};collect(geometry.coordinates);
 let best=Infinity;for(const coordinate of coords.slice(0,3000)){const x=number(coordinate[0]),y=number(coordinate[1]);if(x===undefined||y===undefined)continue;best=Math.min(best,distance(lat,lon,y,x)/1000)}return best;
}
function aviationGeometryRelevant(lat,lon,geometry,source){
 if(!geometry)return false;
 if(pointInGeometry(lat,lon,geometry))return true;
 const maxKm=source==='pirep'?220:source==='taf'||source==='metar'?120:source==='cwa'?160:45;
 return aviationGeometryDistanceKm(lat,lon,geometry)<=maxKm;
}
function aviationFeatures(payload){if(Array.isArray(payload))return payload.map(properties=>({type:'Feature',properties,geometry:properties?.geometry||null}));if(Array.isArray(payload?.features))return payload.features;return[]}
function aviationPropertyText(properties={}){return[properties.hazard,properties.hazardType,properties.phenomenon,properties.rawSigmet,properties.rawAirSigmet,properties.rawOb,properties.rawTAF,properties.rawText,properties.text,properties.description,properties.remarks,properties.turbulence,properties.icing].filter(Boolean).join(' ')}
function aviationIssuer(properties={}){return String(properties.icaoId??properties.originator??properties.issuingOffice??properties.mwo??properties.firId??properties.stationId??'').trim()}
function aviationSignalDetail(kind,source,properties,text,distanceKm){
 const issuer=aviationIssuer(properties),levelTop=number(properties.top??properties.altitudeHi??properties.topFt??properties.maxAltitude),levelBottom=number(properties.bottom??properties.altitudeLow??properties.bottomFt??properties.minAltitude),parts=[];
 if(issuer)parts.push(issuer);if(Number.isFinite(distanceKm)&&distanceKm>0)parts.push(`${Math.round(distanceKm)} km entfernt`);if(levelBottom!==undefined||levelTop!==undefined)parts.push(`${levelBottom!==undefined?Math.round(levelBottom):'–'}–${levelTop!==undefined?Math.round(levelTop):'–'} ft`);
 if(source==='isigmet'||source==='airsigmet')parts.unshift('SIGMET');else if(source==='gairmet'||source==='airmet')parts.unshift('AIRMET');else if(source==='pirep')parts.unshift('PIREP/AIREP');else if(source==='taf')parts.unshift('TAF');else if(source==='metar')parts.unshift('METAR');else if(source==='cwa')parts.unshift('CWA');else if(source==='tcf')parts.unshift('TCF');
 if(!parts.length)parts.push(AVIATION_HAZARD_LABELS[kind]||kind);return parts.join(' · ')
}
function aviationEpoch(value){const iso=safeDate(value);return iso?Date.parse(iso):NaN}
function aviationVisibilitySm(value){if(value===null||value===undefined)return undefined;const text=String(value).trim();if(!text)return undefined;if(/^\d+(?:\.\d+)?\+$/.test(text))return Number.parseFloat(text);const n=Number(text);return Number.isFinite(n)?n:undefined}
function aviationVisibilityMetersText(value){if(!Number.isFinite(value))return'nicht verfügbar';if(value<1000)return`${Math.max(50,Math.round(value/50)*50)} m`;if(value<10000)return`${new Intl.NumberFormat('de-DE',{minimumFractionDigits:value<3000?1:0,maximumFractionDigits:1}).format(value/1000)} km`;return'≥ 10 km'}
function aviationCeilingFt(clouds){if(!Array.isArray(clouds))return undefined;const bases=clouds.filter(cloud=>/^(?:BKN|OVC|VV)$/i.test(String(cloud?.cover||''))).map(cloud=>number(cloud?.base)).filter(value=>value!==undefined&&value>=100&&value<=60000);return bases.length?Math.min(...bases):undefined}
function aviationTerminalPeriodSignals(period,{source,label,issuer,distanceKm,startEpoch,endEpoch}){
 const from=aviationEpoch(period?.timeFrom??period?.validTimeFrom??period?.obsTime??period?.reportTime),to=aviationEpoch(period?.timeTo??period?.validTimeTo),now=Date.now();
 const periodFrom=Number.isFinite(from)?from:source==='metar'?now-3*3600000:NaN,periodTo=Number.isFinite(to)?to:Number.isFinite(from)?from+(source==='metar'?90:6*60)*60000:NaN;
 if(Number.isFinite(periodFrom)&&Number.isFinite(periodTo)&&(periodTo<startEpoch-30*60000||periodFrom>endEpoch+30*60000))return[];
 const raw=[period?.wxString,period?.notDecoded,Array.isArray(period?.icgTurb)?period.icgTurb.join(' '):period?.icgTurb].filter(Boolean).join(' '),signals=[],probability=number(period?.probability),probabilistic=source==='taf'&&probability!==undefined&&probability<=40;
 const add=(kind,level,detail,measurement={})=>signals.push({kind,label:AVIATION_HAZARD_LABELS[kind]||kind,level:probabilistic&&level==='caution'?'watch':level,detail:`${source==='taf'?'TAF':'METAR/SPECI'}${issuer?` ${issuer}`:''} · ${detail}${probability!==undefined?` · ${Math.round(probability)} %`:''}`,source:label,issuer:issuer||undefined,validFrom:Number.isFinite(periodFrom)?new Date(periodFrom).toISOString():undefined,validTo:Number.isFinite(periodTo)?new Date(periodTo).toISOString():undefined,distanceKm:Number.isFinite(distanceKm)?Number(distanceKm.toFixed(1)):undefined,...measurement});
 for(const kind of aviationHazardKinds(raw))add(kind,aviationLevel(raw,source),AVIATION_HAZARD_LABELS[kind]||kind);
 const gust=number(period?.wgst);if(gust!==undefined&&gust>=25)add('wind',gust>=35?'caution':'watch',`Böen ${Math.round(gust)} kt`,{value:gust,unit:'kt'});
 const visibility=aviationVisibilitySm(period?.visib),visibilityM=visibility===undefined?undefined:visibility*1609.344;if(visibility!==undefined&&visibility<3)add('visibility',visibility<1?'caution':'watch',`Sicht ${aviationVisibilityMetersText(visibilityM)}`,{value:Number(visibilityM.toFixed(0)),unit:'m'});
 const ceiling=aviationCeilingFt(period?.clouds);if(ceiling!==undefined&&ceiling<3000)add('ceiling',ceiling<1000?'caution':'watch',`Wolkenuntergrenze ${Math.round(ceiling/100)*100} ft`,{value:ceiling,unit:'ft'});
 if(number(period?.wshearHgt)!==undefined||number(period?.wshearSpd)!==undefined)add('llws','caution','Low-Level Windshear');
 return signals;
}
function aviationTerminalSignals(properties,{source,label,distanceKm,startEpoch,endEpoch}){
 const issuer=aviationIssuer(properties),periods=source==='taf'&&Array.isArray(properties?.fcsts)?properties.fcsts:[properties],signals=[];
 for(const period of periods)signals.push(...aviationTerminalPeriodSignals(period,{source,label,issuer,distanceKm,startEpoch,endEpoch}));
 return signals;
}
function aviationSignalsFromPayload(payload,{lat,lon,startEpoch,endEpoch,source,label}){
 const signals=[];
 for(const feature of aviationFeatures(payload)){const properties=feature?.properties||feature||{},geometry=feature?.geometry||properties?.geometry||null;if(!aviationGeometryRelevant(lat,lon,geometry,source))continue;const distanceKm=aviationGeometryDistanceKm(lat,lon,geometry);
  if(source==='taf'||source==='metar'){signals.push(...aviationTerminalSignals(properties,{source,label,distanceKm,startEpoch,endEpoch}));continue}
  if(!aviationTimeRelevant(properties,startEpoch,endEpoch,source))continue;const text=aviationPropertyText(properties),kinds=aviationHazardKinds(text);if(!kinds.length)continue;const level=aviationLevel(text,source),times=aviationFeatureTimes(properties),issuer=aviationIssuer(properties);for(const kind of kinds)signals.push({kind,label:AVIATION_HAZARD_LABELS[kind]||kind,level,detail:aviationSignalDetail(kind,source,properties,text,distanceKm),source:label,issuer:issuer||undefined,validFrom:Number.isFinite(times.start)?new Date(times.start).toISOString():undefined,validTo:Number.isFinite(times.end)?new Date(times.end).toISOString():undefined,distanceKm:Number.isFinite(distanceKm)?Number(distanceKm.toFixed(1)):undefined})}
 return signals;
}
async function aviationAwcGeoJson(path,params={}){
 const url=new URL(path,AWC_DATA_API);url.searchParams.set('format','geojson');for(const[key,value]of Object.entries(params))if(value!==undefined&&value!=='')url.searchParams.set(key,String(value));const response=await fetchWithDeadline(url.toString(),{headers:{Accept:'application/geo+json,application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://github.com/MeteoMartini/MID)`}},12000);if(response.status===204)return{type:'FeatureCollection',features:[]};if(!response.ok)throw new Error(`AWC ${path} HTTP ${response.status}`);return response.json()
}
function aviationBbox(lat,lon,radiusKm=240){const dLat=radiusKm/111,dLon=radiusKm/(111*Math.max(.25,Math.cos(lat*Math.PI/180)));return`${Math.max(-89.9,lat-dLat).toFixed(3)},${Math.max(-179.9,lon-dLon).toFixed(3)},${Math.min(89.9,lat+dLat).toFixed(3)},${Math.min(179.9,lon+dLon).toFixed(3)}`}
function aviationConus(lat,lon){return lat>=24&&lat<=50&&lon>=-126&&lon<=-65}
function aviationAlaska(lat,lon){return lat>=50&&lat<=72&&lon>=-170&&lon<=-129}
async function aviationAwcSource(source,label,lat,lon,startEpoch,endEpoch){
 const params=source==='pirep'?{age:3,bbox:aviationBbox(lat,lon,260)}:source==='metar'?{hours:3,bbox:aviationBbox(lat,lon,140)}:source==='taf'?{bbox:aviationBbox(lat,lon,140)}:source==='tcf'?{}:{};const payload=await aviationAwcGeoJson(source,params);return aviationSignalsFromPayload(payload,{lat,lon,startEpoch,endEpoch,source,label})
}
function knmiAviationKey(env){return String(env?.MID_KNMI_API_KEY||env?.KNMI_OPEN_DATA_API_KEY||'').trim()}
function knmiAirmetCoverage(lat,lon){return lat>=50.70&&lat<=55.85&&lon>=1.90&&lon<=7.35}
async function knmiOpenDataJson(url,key){const response=await fetchWithDeadline(url,{headers:{Accept:'application/json',Authorization:key,'User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://github.com/MeteoMartini/MID)`}},12000);if(!response.ok)throw new Error(`KNMI Open Data HTTP ${response.status}`);return response.json()}
async function knmiProductSignals(dataset,product,lat,lon,startEpoch,endEpoch,env){
 const key=knmiAviationKey(env);if(!key)throw new Error('MID_KNMI_API_KEY nicht gesetzt');if(!knmiAirmetCoverage(lat,lon))return[];if(startEpoch>Date.now()+12*3600000||endEpoch<Date.now()-6*3600000)return[];
 const listUrl=new URL(`datasets/${dataset}/versions/1.0/files`,KNMI_OPEN_DATA_API);listUrl.searchParams.set('maxKeys','8');listUrl.searchParams.set('orderBy','created');listUrl.searchParams.set('sorting','desc');const listing=await knmiOpenDataJson(listUrl.toString(),key),files=Array.isArray(listing?.files)?listing.files:[],signals=[];
 for(const file of files.slice(0,6)){const filename=String(file?.filename||''),created=Date.parse(String(file?.created||file?.lastModified||''));if(!filename||!Number.isFinite(created)||Date.now()-created>8*3600000)continue;const urlMeta=await knmiOpenDataJson(new URL(`datasets/${dataset}/versions/1.0/files/${encodeURIComponent(filename)}/url`,KNMI_OPEN_DATA_API).toString(),key),temporary=String(urlMeta?.temporaryDownloadUrl||'');if(!temporary)continue;const response=await fetchWithDeadline(temporary,{headers:{Accept:'text/plain,*/*'}},10000);if(!response.ok)continue;const text=await response.text();if(/\bNIL\b/i.test(text))continue;const kinds=aviationHazardKinds(text);for(const kind of kinds)signals.push({kind,label:AVIATION_HAZARD_LABELS[kind]||kind,level:aviationLevel(text,product.toLowerCase()),detail:`${product} · Amsterdam FIR`,source:`KNMI · ${product}`,issuer:'KNMI'})
 }
 return signals;
}
async function knmiAirmetSignals(lat,lon,startEpoch,endEpoch,env){return knmiProductSignals('airmet','AIRMET',lat,lon,startEpoch,endEpoch,env)}
async function knmiSigmetSignals(lat,lon,startEpoch,endEpoch,env){return knmiProductSignals('sigmet','SIGMET',lat,lon,startEpoch,endEpoch,env)}
function wifsKey(env){return String(env?.MID_WIFS_API_KEY||env?.WIFS_API_KEY||'').trim()}
async function wifsFetch(url,key,accept='application/json'){const response=await fetchWithDeadline(url,{headers:{Accept:accept,'X-API-Key':key,'User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://github.com/MeteoMartini/MID)`}},16000);if(!response.ok)throw new Error(`WIFS HTTP ${response.status}`);return response}
function wifsTimes(meta){const temporal=meta?.extent?.temporal,values=Array.isArray(temporal?.values)?temporal.values.map(value=>Date.parse(value)).filter(Number.isFinite):[];if(values.length)return values;const interval=Array.isArray(temporal?.interval)?temporal.interval.flat().map(value=>Date.parse(value)).filter(Number.isFinite):[];if(interval.length>=2){const result=[];for(let t=interval[0];t<=interval.at(-1);t+=3*3600000)result.push(t);return result}return[]}
function closestWifsTime(times,target){return times.length?times.reduce((best,value)=>Math.abs(value-target)<Math.abs(best-target)?value:best,times[0]):NaN}
function iwxxmPolygon(text){const match=text.match(/<gml:posList[^>]*>([\s\S]*?)<\/gml:posList>/i);if(!match)return[];const nums=match[1].trim().split(/\s+/).map(Number).filter(Number.isFinite),a=[],b=[];for(let i=0;i+1<nums.length;i+=2){a.push([nums[i+1],nums[i]]);b.push([nums[i],nums[i+1]])}return[a,b]}
function iwxxmPoints(text){const points=[],re=/<gml:pos(?!List)[^>]*>([\s\S]*?)<\/gml:pos>/gi;let match;while((match=re.exec(text))){const nums=match[1].trim().split(/\s+/).map(Number).filter(Number.isFinite);if(nums.length<2)continue;points.push([nums[0],nums[1]],[nums[1],nums[0]])}return points}
function iwxxmGeometryRelevant(lat,lon,window){for(const polygon of iwxxmPolygon(window)){if(polygon.length>=3&&pointInRing(lat,lon,polygon))return true}for(const point of iwxxmPoints(window)){if(distance(lat,lon,point[0],point[1])/1000<=350)return true}return false}
function wifsSignalsFromIwxxm(xml,lat,lon,sourceLabel){
 const signals=[],seen=new Set(),geometry=/<gml:(?:posList|pos)(?:\s|>)[^>]*>[\s\S]*?<\/gml:(?:posList|pos)>/gi;let match;while((match=geometry.exec(xml))){const window=xml.slice(Math.max(0,match.index-5000),Math.min(xml.length,geometry.lastIndex+5000));if(!iwxxmGeometryRelevant(lat,lon,window))continue;
  // Keep XML attributes in the classifier: WAFS/IWXXM frequently carries the hazard and
  // intensity as URI/xlink values rather than visible element text.
  const kinds=aviationHazardKinds(window),level=aviationLevel(window,'wafs');for(const kind of kinds){const key=`${kind}:${level}`;if(seen.has(key))continue;seen.add(key);signals.push({kind,label:AVIATION_HAZARD_LABELS[kind]||kind,level,detail:`WAFS SIGWX · ${level==='caution'?'markantes':'relevantes'} Signal`,source:sourceLabel})}}
 return signals
}
async function aviationWifsCollection(collection,label,lat,lon,startEpoch,endEpoch,key){
 const metaResponse=await wifsFetch(new URL(`collections/${collection}?f=json`,WIFS_API).toString(),key),meta=await metaResponse.json(),times=wifsTimes(meta),target=(startEpoch+endEpoch)/2,valid=closestWifsTime(times,target);if(!Number.isFinite(valid)||Math.abs(valid-target)>4*3600000)return[];const url=new URL(`collections/${collection}/locations/GLOBAL`,WIFS_API);url.searchParams.set('f','iwxxm');url.searchParams.set('datetime',new Date(valid).toISOString().replace('.000Z','Z'));const response=await wifsFetch(url.toString(),key,'application/xml,text/xml,application/iwxxm+xml,*/*'),xml=await response.text();return wifsSignalsFromIwxxm(xml,lat,lon,label)
}
function dedupeAviationSignals(signals){const map=new Map();for(const signal of signals){const key=[signal.kind,signal.source,signal.issuer||'',signal.detail].join('|'),previous=map.get(key);if(!previous||signal.level==='caution')map.set(key,signal)}return[...map.values()]}
async function aviationHazardsResponse(lat,lon,startEpoch,endEpoch,env){
 const tasks=[{id:'icao-sigmet',label:'ICAO SIGMET (nationale MWO) · AWC',fn:()=>aviationAwcSource('isigmet','ICAO SIGMET (nationale MWO) · AWC',lat,lon,startEpoch,endEpoch)}];
 const nearNow=startEpoch<=Date.now()+6*3600000&&endEpoch>=Date.now()-3*3600000;
 if(nearNow){tasks.push({id:'metar',label:'METAR/SPECI · AWC',fn:()=>aviationAwcSource('metar','METAR/SPECI · AWC',lat,lon,startEpoch,endEpoch)},{id:'pirep',label:'PIREP/AIREP · AWC',fn:()=>aviationAwcSource('pirep','PIREP/AIREP · AWC',lat,lon,startEpoch,endEpoch)})}
 if(startEpoch<=Date.now()+36*3600000)tasks.push({id:'taf',label:'TAF (nationale Provider) · AWC',fn:()=>aviationAwcSource('taf','TAF (nationale Provider) · AWC',lat,lon,startEpoch,endEpoch)});
 if(aviationConus(lat,lon)){tasks.push({id:'us-sigmet',label:'US SIGMET · NOAA AWC',fn:()=>aviationAwcSource('airsigmet','US SIGMET · NOAA AWC',lat,lon,startEpoch,endEpoch)},{id:'gairmet',label:'G-AIRMET · NOAA AWC',fn:()=>aviationAwcSource('gairmet','G-AIRMET · NOAA AWC',lat,lon,startEpoch,endEpoch)},{id:'cwa',label:'CWA · NOAA AWC',fn:()=>aviationAwcSource('cwa','CWA · NOAA AWC',lat,lon,startEpoch,endEpoch)},{id:'tcf',label:'Traffic Flow Convective Forecast · NOAA AWC',fn:()=>aviationAwcSource('tcf','TCF · NOAA AWC',lat,lon,startEpoch,endEpoch)});}else if(aviationAlaska(lat,lon))tasks.push({id:'airmet',label:'AIRMET · NOAA AWC',fn:()=>aviationAwcSource('airmet','AIRMET · NOAA AWC',lat,lon,startEpoch,endEpoch)});
 const settled=await Promise.allSettled(tasks.map(task=>task.fn())),sources=[],signals=[];settled.forEach((result,index)=>{const task=tasks[index];if(result.status==='fulfilled'){signals.push(...result.value);sources.push({id:task.id,label:task.label,status:result.value.length?'used':'available'})}else sources.push({id:task.id,label:task.label,status:'unavailable',detail:'Wetterquelle vorübergehend nicht verfügbar.'})});
 if(knmiAirmetCoverage(lat,lon)){if(knmiAviationKey(env)){const knmiTasks=[['knmi-airmet','KNMI · AIRMET Amsterdam FIR',()=>knmiAirmetSignals(lat,lon,startEpoch,endEpoch,env)],['knmi-sigmet','KNMI · SIGMET Amsterdam FIR',()=>knmiSigmetSignals(lat,lon,startEpoch,endEpoch,env)]],knmiSettled=await Promise.allSettled(knmiTasks.map(task=>task[2]()));knmiSettled.forEach((result,index)=>{const[id,label]=knmiTasks[index];if(result.status==='fulfilled'){signals.push(...result.value);sources.push({id,label,status:result.value.length?'used':'available'})}else sources.push({id,label,status:'unavailable',detail:'Wetterquelle vorübergehend nicht verfügbar.'})})}else sources.push({id:'knmi-aviation',label:'KNMI · AIRMET/SIGMET Amsterdam FIR',status:'not-configured',detail:'MID_KNMI_API_KEY nicht gesetzt'})}
 const key=wifsKey(env);if(key&&startEpoch<=Date.now()+54*3600000&&endEpoch>=Date.now()+3*3600000){const wifsTasks=[['kkci_iwxxm_forecasts','WAFC Washington · WAFS SIGWX (IWXXM)'],['egrr_iwxxm_forecasts','WAFC London · WAFS SIGWX (IWXXM)']],wifsSettled=await Promise.allSettled(wifsTasks.map(([collection,label])=>aviationWifsCollection(collection,label,lat,lon,startEpoch,endEpoch,key)));wifsSettled.forEach((result,index)=>{const label=wifsTasks[index][1];if(result.status==='fulfilled'){signals.push(...result.value);sources.push({id:index?'wafs-london':'wafs-washington',label,status:result.value.length?'used':'available'})}else sources.push({id:index?'wafs-london':'wafs-washington',label,status:'unavailable',detail:'Wetterquelle vorübergehend nicht verfügbar.'})})}else sources.push({id:'wafs-sigwx',label:'WAFS SIGWX · WAFC London/Washington (IWXXM)',status:key?'available':'not-configured',detail:key?'außerhalb F06–F48 bzw. kein passender Gültigkeitstermin':'MID_WIFS_API_KEY nicht gesetzt'});
 return{signals:dedupeAviationSignals(signals),sources,checkedAt:new Date().toISOString(),note:'Priorität: amtliche standort- und zeitbezogene ICAO-Produkte sowie WAFS SIGWX; MID-Druckniveaudiagnostik ergänzt, wenn kein amtliches Signal vorliegt.'}
}

const NOAA_OISST_LTM_ASCII='https://psl.noaa.gov/thredds/dodsC/Datasets/noaa.oisst.v2.highres/sst.day.mean.ltm.1991-2020.nc.ascii';
const NOAA_OISST_SCHEMA='mid.travel-water-climate.v1';
const NOAA_OISST_MAX_DISTANCE_KM=80;
const NOAA_OISST_LAT_ORIGIN=-89.875;
const NOAA_OISST_LON_ORIGIN=.125;
const NOAA_OISST_STEP=.25;
const NOAA_OISST_LAT_COUNT=720;
const NOAA_OISST_LON_COUNT=1440;

function travelWaterError(message,status=400){const error=new Error(message);error.midStatus=status;return error}
function travelWaterIsoDate(value){const match=String(value||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!match)return null;const year=Number(match[1]),month=Number(match[2]),day=Number(match[3]),date=new Date(Date.UTC(year,month-1,day));return date.getUTCFullYear()===year&&date.getUTCMonth()===month-1&&date.getUTCDate()===day?date:null}
function oisstDateIndices(date){const month=date.getUTCMonth()+1,day=date.getUTCDate();if(month===2&&day===29)return[58,59];return[Math.round((Date.UTC(2001,month-1,day)-Date.UTC(2001,0,1))/86400000)]}
function travelWaterPeriodDays(start,end){const first=travelWaterIsoDate(start),last=travelWaterIsoDate(end);if(!first||!last)throw travelWaterError('Gültiges start/end im Format JJJJ-MM-TT erforderlich.');const span=Math.round((last-first)/86400000);if(span<0||span>119)throw travelWaterError('Der Wassertemperatur-Zeitraum muss 1 bis 120 Tage umfassen.');return Array.from({length:span+1},(_,index)=>{const date=new Date(first);date.setUTCDate(date.getUTCDate()+index);return oisstDateIndices(date)})}
function contiguousIndexRanges(indices){const sorted=[...new Set(indices)].sort((a,b)=>a-b),ranges=[];for(const value of sorted){const current=ranges[ranges.length-1];if(current&&value===current.end+1)current.end=value;else ranges.push({start:value,end:value})}return ranges}
function normalizedOisstLongitude(value){return((value%360)+360)%360}
function oisstSpatialWindow(lat,lon){const latitude=Math.max(NOAA_OISST_LAT_ORIGIN,Math.min(-NOAA_OISST_LAT_ORIGIN,lat)),latCenter=Math.max(0,Math.min(NOAA_OISST_LAT_COUNT-1,Math.round((latitude-NOAA_OISST_LAT_ORIGIN)/NOAA_OISST_STEP))),lonCenter=Math.max(0,Math.min(NOAA_OISST_LON_COUNT-1,Math.round((normalizedOisstLongitude(lon)-NOAA_OISST_LON_ORIGIN)/NOAA_OISST_STEP))),latRadius=4,cosine=Math.max(.05,Math.cos(latitude*Math.PI/180)),lonRadius=Math.min(72,Math.ceil(NOAA_OISST_MAX_DISTANCE_KM/(111.2*NOAA_OISST_STEP*cosine))+1),latStart=Math.max(0,latCenter-latRadius),latEnd=Math.min(NOAA_OISST_LAT_COUNT-1,latCenter+latRadius),rawStart=lonCenter-lonRadius,rawEnd=lonCenter+lonRadius,lonRanges=[];if(rawStart<0){lonRanges.push({start:0,end:rawEnd});lonRanges.push({start:NOAA_OISST_LON_COUNT+rawStart,end:NOAA_OISST_LON_COUNT-1})}else if(rawEnd>=NOAA_OISST_LON_COUNT){lonRanges.push({start:rawStart,end:NOAA_OISST_LON_COUNT-1});lonRanges.push({start:0,end:rawEnd-NOAA_OISST_LON_COUNT})}else lonRanges.push({start:rawStart,end:rawEnd});return{latStart,latEnd,lonRanges}}
function oisstGridLatitude(index){return NOAA_OISST_LAT_ORIGIN+index*NOAA_OISST_STEP}
function oisstGridLongitude(index){const value=NOAA_OISST_LON_ORIGIN+index*NOAA_OISST_STEP;return value>180?value-360:value}
async function oisstSubset(timeRange,latStart,latEnd,lonRange){const expression=`sst[${timeRange.start}:1:${timeRange.end}][${latStart}:1:${latEnd}][${lonRange.start}:1:${lonRange.end}]`,url=`${NOAA_OISST_LTM_ASCII}?${encodeURIComponent(expression)}`,response=await fetchWithDeadline(url,{headers:{Accept:'text/plain','User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://midwx.app/)`},cf:{cacheTtl:2678400,cacheEverything:true}},30000);if(!response.ok)throw travelWaterError(`NOAA OISST OPeNDAP HTTP ${response.status}`,502);const text=await response.text();if(!text.includes('sst.sst['))throw travelWaterError('NOAA OISST lieferte kein SST-Raster.',502);const rows=[];let inValues=false;for(const line of text.split(/\r?\n/)){if(line.startsWith('sst.sst[')){inValues=true;continue}if(inValues&&line.startsWith('sst.time['))break;if(!inValues)continue;const match=line.match(/^\[(\d+)\]\[(\d+)\],\s*(.+)$/);if(!match)continue;const timeIndex=timeRange.start+Number(match[1]),latIndex=latStart+Number(match[2]),values=match[3].split(',').map(value=>Number(value.trim()));for(let offset=0;offset<values.length;offset++){const value=values[offset];if(Number.isFinite(value)&&value>=-3&&value<=45)rows.push({timeIndex,latIndex,lonIndex:lonRange.start+offset,value})}}return rows}
async function travelWaterClimate(url){const lat=Number(url.searchParams.get('lat')),lon=Number(url.searchParams.get('lon')),start=String(url.searchParams.get('start')||''),end=String(url.searchParams.get('end')||'');if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)throw travelWaterError('Gültige lat/lon erforderlich.');const days=travelWaterPeriodDays(start,end),timeRanges=contiguousIndexRanges(days.flat()),spatial=oisstSpatialWindow(lat,lon),subsets=await Promise.all(timeRanges.flatMap(timeRange=>spatial.lonRanges.map(lonRange=>oisstSubset(timeRange,spatial.latStart,spatial.latEnd,lonRange)))),cells=new Map();for(const rows of subsets)for(const row of rows){const key=`${row.latIndex}:${row.lonIndex}`,cell=cells.get(key)??{latIndex:row.latIndex,lonIndex:row.lonIndex,values:new Map()};cell.values.set(row.timeIndex,row.value);cells.set(key,cell)}let nearest=null;for(const cell of cells.values()){const daily=days.map(indices=>{const values=indices.map(index=>cell.values.get(index)).filter(Number.isFinite);return values.length?values.reduce((sum,value)=>sum+value,0)/values.length:null});if(daily.some(value=>!Number.isFinite(value)))continue;const gridLatitude=oisstGridLatitude(cell.latIndex),gridLongitude=oisstGridLongitude(cell.lonIndex),gridDistanceKm=distance(lat,lon,gridLatitude,gridLongitude)/1000;if(gridDistanceKm>NOAA_OISST_MAX_DISTANCE_KM)continue;const temperature=daily.reduce((sum,value)=>sum+value,0)/daily.length;if(!nearest||gridDistanceKm<nearest.gridDistanceKm)nearest={temperature,gridDistanceKm,latitude:gridLatitude,longitude:gridLongitude}}const common={schema:NOAA_OISST_SCHEMA,referencePeriod:'1991–2020',source:'NOAA OISST v2.1 · tägliches Langzeitmittel',days:days.length,units:{temperature:'°C'},checkedAt:new Date().toISOString()};if(!nearest)return{...common,available:false,temperature:null,gridDistanceKm:null,grid:null,reason:'Kein vollständiges NOAA-Meeresgitter innerhalb von 80 km.'};return{...common,available:true,temperature:Number(nearest.temperature.toFixed(2)),gridDistanceKm:Number(nearest.gridDistanceKm.toFixed(1)),grid:{latitude:Number(nearest.latitude.toFixed(3)),longitude:Number(nearest.longitude.toFixed(3))}}
}

export default{async fetch(request,env){
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:CORS});
 const u=new URL(request.url),mode=u.searchParams.get('mode')||'',lat=Number(u.searchParams.get('lat')),lon=Number(u.searchParams.get('lon'));
 if(u.pathname.startsWith('/ruc/'))return midRucDataProxy(request,env);
 if(mode==='px250-file')return px250FileResponse(request);
 if(mode==='dwd-hymecng-file')return dwdHymecNgFileResponse(request);
 if(mode==='dwd-surface-analysis-image')return dwdSurfaceAnalysisImageResponse();
 if(mode==='dwd-precipitation-type-image')return dwdPrecipitationTypeImageResponse();
 if(mode==='dwd-hymecng-meta'){try{return json({...await dwdHymecNgMetadata(request),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=120, stale-while-revalidate=120'})}catch(error){return json({available:false,error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}}
 if(mode==='dwd-precipitation-type-meta'){try{return json({...await dwdPrecipitationTypeMeta(),version:WORKER_VERSION},200,{'cache-control':'public, max-age=240, stale-while-revalidate=180'})}catch(error){return json({error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION},502,{'cache-control':'no-store'})}}
 if(mode==='dwd-precipitation-type-info'){try{return json({...await dwdPrecipitationTypeInfo(request),version:WORKER_VERSION},200,{'cache-control':'public, max-age=120'})}catch(error){return json({error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION},502,{'cache-control':'no-store'})}}
 if(mode==='dwd-pollen'){try{return json({...await dwdPollenForecast(),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=3600, stale-while-revalidate=3600'})}catch(error){return json({regions:[],pollenTypes:[],forecasts:[],error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}}
 if(mode==='opera-raster-file')return operaRasterFileResponse(request);
 if(mode==='radolan-yw-file')return radolanYwFileResponse(request);
 if(mode==='rs-file')return dwdRsFileResponse(request);
 if(mode==='radolan-history-file')return radolanHistoryFileResponse(request);
 if(mode==='kostra-file')return kostraFileResponse(request);
 if(mode==='dwd-weather-regimes'){if(request.method!=='GET')return json({error:'GET erforderlich.'},405,{'allow':'GET','cache-control':'no-store'});try{return json({...await dwdWeatherRegimeData(),version:WORKER_VERSION},200,{'cache-control':'public, max-age=3600'})}catch{return json({available:false,error:'DWD-Wetterlagen derzeit nicht verfügbar.',version:WORKER_VERSION},503,{'cache-control':'no-store'})}}
 if(mode==='cfsv2-seasonal-point')return cfsv2SeasonalPoint(request);
 if(mode==='c3s-seasonal-point')return c3sSeasonalPoint(request,env);
 if(mode==='dwd-gcfs-episodes-point')return dwdGcfsEpisodesPoint(request,env);
 if(mode==='travel-water-climate'){try{return json({...await travelWaterClimate(u),version:WORKER_VERSION},200,{'cache-control':'public, max-age=2592000, stale-while-revalidate=2592000'})}catch(error){return json({schema:NOAA_OISST_SCHEMA,available:false,error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},Number(error?.midStatus)||502,{'cache-control':'no-store'})}}
 if(mode==='dach-extreme-outlook'){try{return json({...await (u.searchParams.get('range')==='extended'?dachExtendedCachedOutlook(request):dachShortCachedOutlook(request,env)),delivery:'worker',version:WORKER_VERSION},200,{'cache-control':'public, max-age=1800, stale-while-revalidate=21600'})}catch(error){return json({scope:'Mitteleuropa',periods:[],cells:[],error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}}
 if(mode==='precipitation-phase-grid'){try{const u=new URL(request.url),lat=Number(u.searchParams.get('lat')),lon=Number(u.searchParams.get('lon')),target=String(u.searchParams.get('target')||'');if(!Number.isFinite(lat)||!Number.isFinite(lon))throw new Error('Ungültiger Standort für die Niederschlagsart.');return json({...await precipitationPhaseGridData(lat,lon,target,env),version:WORKER_VERSION},200,{'cache-control':'public, max-age=600, stale-while-revalidate=1800'})}catch(error){return json({error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}}
 if(mode==='weather-map-grid'){try{const u=new URL(request.url),lat=Number(u.searchParams.get('lat')),lon=Number(u.searchParams.get('lon')),model=String(u.searchParams.get('model')||'');if(!Number.isFinite(lat)||!Number.isFinite(lon))throw new Error('Ungültiger Rasterkarten-Standort.');return json({...await weatherMapGridData(lat,lon,model),version:WORKER_VERSION},200,{'cache-control':'public, max-age=600, stale-while-revalidate=900'})}catch(error){return json({frames:[],times:[],error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}}
 if(mode==='weather-map-catalog'){try{return json({...await weatherMapCatalogAvailability(),version:WORKER_VERSION},200,{'cache-control':'public, max-age=300, stale-while-revalidate=300'})}catch{return json({schema:'mid.weather-map-catalog.v1',layers:{},providers:{dwd:'unchecked',geomet:'unchecked'},version:WORKER_VERSION},503,{'cache-control':'no-store'})}}
 if(mode==='weather-map-wms')return weatherMapWmsResponse(request);
 if(mode==='weather-map-point')return weatherMapPointResponse(request);
 if(mode==='composite-wms')return compositeWmsResponse(request);
 if(mode==='weather-map-metadata'){try{return json({...await weatherMapMetadata(request),version:WORKER_VERSION},200,{'cache-control':'public, max-age=300, stale-while-revalidate=900'})}catch(error){return json({times:[],referenceTimes:[],elevations:[],error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}}
 if(mode==='composite-diagnostics')return json(await compositeDiagnostics(),200,{'cache-control':'no-store'});
 if(mode==='site-context'){try{return json({...await localSurfaceContext(lat,lon,env),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=21600, stale-while-revalidate=86400'})}catch(error){return json({available:false,error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION},502,{'cache-control':'public, max-age=600'})}}
 if(mode==='ruc-codec-canary'){try{return json({...await runRucTransportCanary(),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'no-store'})}catch(error){return json({schema:CANARY_MANIFEST.schema,synthetic:true,productionEnabled:false,verified:false,error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION},503,{'cache-control':'no-store'})}}
 if(mode==='ruc-health'&&new URL(request.url).searchParams.get('fast')==='1'){
  const health=await dwdRucStorageHealth(env),fast=await rucFastHealthProbe(env);
  return json({...health,fast,version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'no-store'});
 }
 if(mode==='ruc-health')return json({...await dwdRucStorageHealth(env),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'no-store'});
 if(mode==='health')return json({ok:true,version:WORKER_VERSION,services:['stations','country-aware-official-observations','dwd-cdc-10min','dwd-synop-poi','road-weather-adapter','regional-ensemble-adapters','knmi-harmonie-eps-productive-cache','ruc-storage-health','alerts','hyperlocal-networks','model-assisted-local-analysis','terrain-surface-context','copernicus-clms-lcm10','radar-nowcast','px250-proxy','opera-cirrus-raster','dwd-konrad3d-nowcast','radolan-yw-accumulations','dwd-rs-nowcast-anchors','radolan-rw-sf-history','dwd-rv-accumulations','kostra-dwd-2020','dwd-rain-station',...(rainViewerUseApproved(env)?['rainviewer-metadata','rainviewer-tile-proxy']:[]),'openfreemap-basemap-proxy','best-location-lightning','dwd-nowcastmix-lightning','composite-product-times','model-contours','official-dwd-surface-analysis','dwd-precipitation-type-image','dwd-precipitation-type-meta','dwd-precipitation-type-info','dwd-pollen','objective-front-candidates','upstream-observation-corridor','front-timing-assimilation','pressure-level-meteogram','flight-route-hazard-briefing','official-aviation-hazards','wafs-sigwx','icao-location','geosphere-snow-depth','uba-air-quality-v4-adapter','eea-air-quality-stations','pegelonline-rest-v2','bafu-hydrology-graphql','meteoalarm-ogc-edr-cap-adapter','noaa-mrms-regional-adapter','wis2-normalized-observation-ingest','copernicus-marine-subset-adapter','glofas-discharge-outlook','open-meteo-core-forecast-proxy','met-norway-locationforecast-adapter','open-meteo-ensemble-proxy','open-meteo-model-meta','dwd-rapid-model-meta','adaptive-priority-forecast-fusion','dwd-mosmix-postprocessing','web-push-rules','push-kv-operations-audit','device-sync','device-sync-archive','connected-weather-stations','netatmo-oauth','ventilation-assistant','native-widget-feed','model-run-change-alerts','cors-safe-composite-wms','dwd-weather-map-wms','dwd-weather-map-point','dach-extreme-outlook','travel-water-climate','weather-map-grid','precipitation-phase-grid','weather-map-metadata','composite-diagnostics','noaa-cfsv2-seasonal-point','c3s-cds-seasonal-point','dwd-gcfs2.2-episodes-point'],providers:{'C3S CDS seasonal adapter':seasonalAdapterConfigured(env,'MID_C3S_SEASONAL_POINT_ENDPOINT'),'DWD GCFS2.2 / EPISODES adapter':seasonalAdapterConfigured(env,'MID_DWD_GCFS_EPISODES_POINT_ENDPOINT'),'NOAA AviationWeather':true,'WAFS SIGWX / WIFS':Boolean(wifsKey(env)),'KNMI Aviation Open Data':Boolean(knmiAviationKey(env)),'DWD CDC 10-Minuten':true,'GIS surface-context adapter':Boolean(adapterEndpoint(env,'MID_SURFACE_CONTEXT_POINT_ENDPOINT')),'Copernicus CLMS / CDSE':clmsConfigured(env),'DWD ICON-D2-RUC point adapter':dwdRucStorageConfigured(env)||Boolean(adapterEndpoint(env,'MID_DWD_RUC_POINT_ENDPOINT')),'DWD ICON-D2-RUC-EPS point adapter':dwdRucStorageConfigured(env)||Boolean(adapterEndpoint(env,'MID_DWD_RUC_EPS_POINT_ENDPOINT')),'DWD SYNOP / OpenData POI':true,'DWD Open Data / Bright Sky fallback':true,'DWD Straßenwetter / GMA adapter':Boolean(adapterEndpoint(env,'MID_DWD_ROAD_WEATHER_POINT_ENDPOINT')),'GeoSphere Austria':true,'MeteoSwiss SwissMetNet STAC adapter':Boolean(adapterEndpoint(env,'MID_METEOSWISS_OBSERVATION_POINT_ENDPOINT')),'KNMI current 10-min EDR adapter':Boolean(adapterEndpoint(env,'MID_KNMI_OBSERVATION_POINT_ENDPOINT')),'UBA Luftdaten API v4 adapter':Boolean(adapterEndpoint(env,'MID_UBA_AIR_QUALITY_POINT_ENDPOINT')),'MeteoAlarm OGC EDR adapter':Boolean(adapterEndpoint(env,'MID_METEOALARM_EDR_POINT_ENDPOINT')),'NOAA MRMS adapter':Boolean(adapterEndpoint(env,'MID_NOAA_MRMS_POINT_ENDPOINT')),'WMO WIS2 normalizer':Boolean(adapterEndpoint(env,'MID_WIS2_OBSERVATION_POINT_ENDPOINT')),'Copernicus Marine subset adapter':Boolean(adapterEndpoint(env,'MID_COPERNICUS_MARINE_POINT_ENDPOINT')),'GloFAS discharge adapter':Boolean(adapterEndpoint(env,'MID_GLOFAS_POINT_ENDPOINT')),'BAFU Hydrologische Beobachtungen':true,'SMHI MetObs':true,'FMI Open Data':true,'US NWS / MADIS':true,'ECCC SWOB / GeoMet':true,'DWD Pollenflug':true,'AEMET OpenData':Boolean(env?.MID_AEMET_API_KEY||env?.AEMET_API_KEY),'Météo-France observation adapter':Boolean(adapterEndpoint(env,'MID_METEOFRANCE_OBSERVATION_POINT_ENDPOINT')),'KNMI HARMONIE EPS point adapter':Boolean(adapterEndpoint(env,'MID_KNMI_HARMONIE_EPS_POINT_ENDPOINT')),'KNMI HARMONIE EPS productive cache':Boolean(knmiEpsCacheBinding(env)),'ECCC REPS point adapter':Boolean(adapterEndpoint(env,'MID_ECCC_REPS_POINT_ENDPOINT')),'MET Norway Locationforecast':true,'openSenseMap / senseBox':env?.ENABLE_OPENSENSEMAP!=='false','Weather Underground':Boolean(env?.WEATHER_COM_API_KEY||env?.WU_API_KEY),Netatmo:Boolean(env?.NETATMO_ACCESS_TOKEN),NetatmoPersonal:netatmoConfigured(env),'Synoptic Data':Boolean(env?.SYNOPTIC_TOKEN),Xweather:Boolean(env?.XWEATHER_CLIENT_ID&&env?.XWEATHER_CLIENT_SECRET),WebPush:pushConfigured(env),DeviceSync:deviceSyncConfigured(env)},timestamp:new Date().toISOString()});
 if(mode==='knmi-eps-cache-health')return json({...knmiEpsTarCacheHealth(env),version:WORKER_VERSION},200,{'cache-control':'no-store'});
 if(mode==='push-config')return json({enabled:pushConfigured(env),publicKey:pushConfigured(env)?String(env.VAPID_PUBLIC_KEY):'',requires:['MID_PUSH_SUBSCRIPTIONS','VAPID_PUBLIC_KEY','VAPID_PRIVATE_KEY','VAPID_SUBJECT','Cron */5 * * * *'],version:WORKER_VERSION},200,{'cache-control':'no-store'});
 if(mode==='push-subscribe'){if(request.method!=='POST')return json({error:'POST erforderlich',version:WORKER_VERSION},405,{'cache-control':'no-store'});return pushSubscribe(request,env)}
 if(mode==='push-status'){if(request.method!=='POST')return json({error:'POST erforderlich',version:WORKER_VERSION},405,{'cache-control':'no-store'});return pushStatus(request,env)}
 if(mode==='push-kv-operations-audit'){if(request.method!=='POST')return json({error:'POST erforderlich',version:WORKER_VERSION},405,{'cache-control':'no-store'});return pushKvOperationsAudit(request,env)}
 if(mode==='push-test'){if(request.method!=='POST')return json({error:'POST erforderlich',version:WORKER_VERSION},405,{'cache-control':'no-store'});return pushTest(request,env)}
 if(mode==='push-unsubscribe'){if(request.method!=='POST')return json({error:'POST erforderlich',version:WORKER_VERSION},405,{'cache-control':'no-store'});return pushUnsubscribe(request,env)}
 if(mode==='device-sync-push'){if(request.method!=='POST')return json({error:'POST erforderlich',version:WORKER_VERSION},405,{'cache-control':'no-store'});return deviceSyncPush(request,env)}
 if(mode==='device-sync-pull'){if(request.method!=='POST')return json({error:'POST erforderlich',version:WORKER_VERSION},405,{'cache-control':'no-store'});return deviceSyncPull(request,env)}
 if(mode==='device-sync-archive-chunk-push'){if(request.method!=='POST')return json({error:'POST erforderlich',version:WORKER_VERSION},405,{'cache-control':'no-store'});return deviceSyncArchiveChunkPush(request,env)}
 if(mode==='device-sync-archive-commit'){if(request.method!=='POST')return json({error:'POST erforderlich',version:WORKER_VERSION},405,{'cache-control':'no-store'});return deviceSyncArchiveCommit(request,env)}
 if(mode==='device-sync-archive-manifest'){if(request.method!=='POST')return json({error:'POST erforderlich',version:WORKER_VERSION},405,{'cache-control':'no-store'});return deviceSyncArchiveManifest(request,env)}
 if(mode==='device-sync-archive-chunk-pull'){if(request.method!=='POST')return json({error:'POST erforderlich',version:WORKER_VERSION},405,{'cache-control':'no-store'});return deviceSyncArchiveChunkPull(request,env)}
 if(mode==='netatmo-auth-start'){if(request.method!=='POST')return json({error:'POST erforderlich',version:WORKER_VERSION},405,{'cache-control':'no-store'});return netatmoAuthStart(request,env)}
 if(mode==='netatmo-auth-redirect'){if(request.method!=='GET')return json({error:'GET erforderlich',version:WORKER_VERSION},405,{'cache-control':'no-store'});return netatmoAuthRedirect(request,env)}
 if(mode==='netatmo-callback')return netatmoCallback(request,env)
 if(mode==='netatmo-status'){if(request.method!=='POST')return json({error:'POST erforderlich',version:WORKER_VERSION},405,{'cache-control':'no-store'});return netatmoStatus(request,env)}
 if(mode==='netatmo-observation'){if(request.method!=='POST')return json({error:'POST erforderlich',version:WORKER_VERSION},405,{'cache-control':'no-store'});return netatmoObservationResponse(request,env)}
 if(mode==='ventilation-advice'){if(request.method!=='POST')return json({error:'POST erforderlich',version:WORKER_VERSION},405,{'cache-control':'no-store'});return ventilationAdviceResponse(request,env)}
 if(mode==='netatmo-disconnect'){if(request.method!=='POST')return json({error:'POST erforderlich',version:WORKER_VERSION},405,{'cache-control':'no-store'});return netatmoDisconnect(request,env)}
 if(mode==='forecast-core')return openMeteoCoreForecast(u);
 if(mode==='forecast-fusion')return forecastFusionResponse(u,env);
 if(mode==='ensemble-capabilities')return json({ok:true,version:WORKER_VERSION,models:regionalEnsembleCapabilities(env)},200,{'cache-control':'no-store'});
 if(mode==='ensemble-proxy')return openMeteoEnsembleProxy(u,env);
 if(mode==='model-meta')return openMeteoModelMeta(u);
 if(mode==='rapid-model-meta')return dwdRapidModelMeta(u);
 if(mode==='native-widget-feed')return nativeWidgetFeed(u,env);
 if(mode==='icao-location'){try{return json({...await icaoLocation(u),version:WORKER_VERSION},200,{'cache-control':'public, max-age=2592000'})}catch(error){return json({error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION},404,{'cache-control':'public, max-age=3600'})}}
 if(mode==='aviation-hazards'){
  const lat=Number(u.searchParams.get('lat')),lon=Number(u.searchParams.get('lon')),startEpoch=Date.parse(String(u.searchParams.get('start')||'')),endEpoch=Date.parse(String(u.searchParams.get('end')||''));
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||!Number.isFinite(startEpoch)||!Number.isFinite(endEpoch)||endEpoch<startEpoch)return json({error:'lat/lon sowie gültiges start/end erforderlich',version:WORKER_VERSION},400,{'cache-control':'no-store'});
  try{return json({...await aviationHazardsResponse(lat,lon,startEpoch,endEpoch,env),version:WORKER_VERSION},200,{'cache-control':'public, max-age=300, stale-while-revalidate=600'})}
  catch(error){return json({signals:[],sources:[],error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
 }
 if(mode==='flight-cross-section'){if(!FLIGHT_CROSS_SECTION_ENABLED)return json({error:'Streckenbriefing ist deaktiviert.',status:'disabled',version:WORKER_VERSION,checkedAt:new Date().toISOString()},410,{'cache-control':'no-store'});try{return json({...await flightCrossSection(u,env),version:WORKER_VERSION},200,{'cache-control':'public, max-age=600, stale-while-revalidate=600'})}catch(error){return json({error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}}
 if(!Number.isFinite(lat)||!Number.isFinite(lon))return json({error:'lat/lon required',version:WORKER_VERSION},400);
 if(mode==='synoptic-analysis'){
  try{return json({...await synopticAnalysis(request,lat,lon),version:WORKER_VERSION},200,{'cache-control':'public, max-age=900'})}
  catch(error){return json({error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,generatedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
 }
 if(mode==='radolan-history-meta'){
  try{return json({...await radolanHistoryMetadata(request,lat,lon),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=300'})}
  catch(error){return json({coverage:inGermanyBounds(lat,lon),provider:'DWD RADOLAN',hour:null,day:null,error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
 }
 if(mode==='radolan-yw-meta'){
  try{return json({...await radolanYwMetadata(request,lat,lon),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=120'})}
  catch(error){return json({coverage:inGermanyBounds(lat,lon),provider:'DWD RADOLAN',product:'YW',frames:[],error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
 }
 if(mode==='rs-meta'){
  try{return json({...await dwdRsMetadata(request,lat,lon),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=120, stale-while-revalidate=120'})}
  catch(error){return json({coverage:inGermanyBounds(lat,lon),provider:'DWD',product:'RS',frames:[],error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
 }
 if(mode==='rv-accumulation'){
  try{return json({...await dwdRvAccumulation(lat,lon),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=120'})}
  catch(error){return json({coverage:inGermanyBounds(lat,lon),provider:'DWD RV',forecast30:0,forecast60:0,forecast120:0,frames:[],error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
 }
 if(mode==='dwd-rain-station'){
  try{return json({...await dwdRainStation(lat,lon),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=300'})}
  catch(error){return json({available:false,provider:'DWD Open Data / Bright Sky',error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
 }

 if(mode==='geosphere-snow'){
  if(u.searchParams.get('alpine')==='1'){
   const elevation=geoSphereSnowNumeric(u.searchParams.get('elevation')),targetLat=geoSphereSnowNumeric(u.searchParams.get('lat')),targetLon=geoSphereSnowNumeric(u.searchParams.get('lon'));
   return json({...await mountainObservationResponse(u.origin,targetLat,targetLon,elevation),version:WORKER_VERSION},200,{'cache-control':'public, max-age=120'});
  }
  try{const observation=await geoSphereSnowMeasurement(lat,lon,geoSphereSnowNumeric(u.searchParams.get('elevation')));return json({...observation,version:WORKER_VERSION,checkedAt:new Date().toISOString()},observation.error?502:200,{'cache-control':observation.error?'no-store':'public, max-age=300'})}
  catch(error){return json({available:false,provider:'GeoSphere Austria / TAWES',error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
 }

 if((mode==='rainviewer-meta'||mode==='rainviewer-tile')&&!rainViewerUseApproved(env))return json({available:false,code:'RAINVIEWER_USE_NOT_APPROVED',version:WORKER_VERSION},403,{'cache-control':'no-store'});
 if(mode==='rainviewer-tile'){try{return await rainViewerTileResponse(request)}catch(error){return json({error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION},502,{'cache-control':'no-store'})}}
 if(mode==='basemap-vector-tile'){try{return await openFreeMapVectorTileResponse(request)}catch(error){return json({error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION},502,{'cache-control':'no-store'})}}
 if(mode==='basemap-glyph'){try{return await openFreeMapGlyphResponse(request)}catch(error){return json({error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION},502,{'cache-control':'no-store'})}}
 if(mode==='rainviewer-meta'){
  try{return json({...await rainViewerMetadata(),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=120'})}
  catch(error){return json({host:'',radar:{past:[],nowcast:[]},error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
 }
 if(mode==='model-contours'){
  try{return json({...await modelContours(lat,lon,u.searchParams.get('renderer')==='grid'),version:WORKER_VERSION},200,{'cache-control':'public, max-age=1800'})}
  catch(error){return json({frames:[],error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
 }
 if(mode==='meteogram'){
  const refresh=u.searchParams.get('refresh')==='1';
  try{return json({...await meteogramData(lat,lon,String(u.searchParams.get('model')||'best_match'),Number(u.searchParams.get('elevation')),refresh),version:WORKER_VERSION},200,{'cache-control':refresh?'no-store':'public, max-age=900, stale-while-revalidate=2700'})}
  catch(error){return json({error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
 }
 if(mode==='px250-meta'){
  try{return json({...await px250Metadata(request,lat,lon),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=120'})}
  catch(error){return json({available:false,error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
 }
 if(mode==='opera-raster-meta'){
  try{return json({...await operaRasterMetadata(request),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=120'})}
  catch(error){return json({frames:[],error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
 }
 if(mode==='composite-times'){
  try{return json({...await compositeTimes(lat,lon),version:WORKER_VERSION},200,{'cache-control':'public, max-age=60'})}
  catch(error){return json({satelliteDay:[],satelliteIr:[],satellitePrecip:[],mtgLightning:[],dwdLightning:[],dwdRadar:[],dwdRadarLayer:'',serverTime:new Date().toISOString(),error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION},502,{'cache-control':'no-store'})}
 }
 if(mode==='lightning-points'){
  try{return json({...await bestLightningPoints(lat,lon,env),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=60'})}
  catch(error){return json({points:[],error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
 }
 if(mode==='air-quality-current'){
  try{return json({...await ubaAirQualityCurrent(lat,lon,env),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=300, stale-while-revalidate=600'})}
  catch(error){return json({available:false,error:'Wetterquelle vorübergehend nicht verfügbar.',provider:'Umweltbundesamt (UBA) Luftdaten API v4',version:WORKER_VERSION},502,{'cache-control':'no-store'})}
 }
 if(mode==='official-water'){
  try{return json({...await officialWaterStation(lat,lon,u.searchParams.get('country')||''),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=120, stale-while-revalidate=300'})}
  catch(error){return json({available:false,error:'Wetterquelle vorübergehend nicht verfügbar.',provider:'Amtliche Hydrologie (WSV PEGELONLINE / BAFU)',version:WORKER_VERSION},502,{'cache-control':'no-store'})}
 }
 if(mode==='marine-subset'){
  try{const result=await copernicusMarineSubset(lat,lon,u.searchParams.get('timezone')||'auto',env);if(!result.configured)return json({available:false,configured:false,provider:'Copernicus Marine Service',version:WORKER_VERSION},200,{'cache-control':'public, max-age=300'});return json({...result,version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=900, stale-while-revalidate=1800'})}
  catch(error){return json({available:false,error:'Wetterquelle vorübergehend nicht verfügbar.',provider:'Copernicus Marine Service',version:WORKER_VERSION},502,{'cache-control':'no-store'})}
 }
 if(mode==='glofas-discharge'){
  try{return json({...await glofasDischarge(lat,lon,env),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=1800, stale-while-revalidate=3600'})}
  catch(error){return json({available:false,error:'Wetterquelle vorübergehend nicht verfügbar.',provider:'Copernicus EMS GloFAS',modelled:true,measurement:false,officialWarning:false,version:WORKER_VERSION},502,{'cache-control':'no-store'})}
 }
 if(mode==='air-quality-station'){
  try{return json({...await nearestEeaAirQualityStation(lat,lon),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=86400'})}
  catch(error){return json({available:false,error:'Wetterquelle vorübergehend nicht verfügbar.',provider:'European Environment Agency (EEA)',version:WORKER_VERSION},502,{'cache-control':'no-store'})}
 }
 if(mode==='nowcastmix-points'){
  try{return json({...await dwdLightningPoints(lat,lon),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=60'})}
  catch(error){return json({points:[],provider:'DWD NowCastMIX Accumulated Flash Geometry',error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
 }
 if(mode==='geosphere-inca-point'){
  try{return json(await geoSphereIncaPrecipitation(lat,lon),200,{'cache-control':'public, max-age=120'})}
  catch{return json({available:false,source:'GeoSphere Austria · INCA'},502,{'cache-control':'no-store'})}
 }
 if(mode==='radar-nowcast'){
  try{const requestedStage=u.searchParams.get('stage')||'all',stage=['dwd','rainviewer'].includes(requestedStage)?requestedStage:'all',fast=u.searchParams.get('fast')==='1',result=await radarNowcastForPoint(lat,lon,u.searchParams.get('country')||'',stage,fast,env);return json({...result,version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=120'})}
  catch(error){return json({error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
 }
 if(mode==='thunderstorm-nowcast'){
  try{return json({...await dwdKonrad3dNowcast(lat,lon,u.searchParams.get('country')||''),version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=120'})}
  catch(error){return json({available:false,coverage:true,provider:'DWD KONRAD3D',nearbyCells:[],cellsFound:0,error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
 }
 if(mode==='alerts'){
  try{const args=[lat,lon,u.searchParams.get('country')||'',u.searchParams.get('name')||'',u.searchParams.get('region')||'',u.searchParams.get('district')||'',u.searchParams.get('language')||'de'];const result=adapterEndpoint(env,'MID_METEOALARM_EDR_POINT_ENDPOINT')?await officialAlertsWithModernMeteoAlarm(...args,env):await officialAlerts(...args);return json({...result,version:WORKER_VERSION,checkedAt:new Date().toISOString()},200,{'cache-control':'public, max-age=120, stale-while-revalidate=300'})}
  catch(error){return json({alerts:[],error:'Wetterquelle vorübergehend nicht verfügbar.',version:WORKER_VERSION,checkedAt:new Date().toISOString()},502,{'cache-control':'no-store'})}
 }
 const radiusKm=Math.min(250,Math.max(25,Number(u.searchParams.get('radius_km'))||140)),fastStations=u.searchParams.get('fast')==='1',openSenseEnabled=!fastStations&&env?.ENABLE_OPENSENSEMAP!=='false',requestedCountry=directCountryCode(u.searchParams.get('country')),country=requestedCountry||coordinateCountryFallback(lat,lon),dwdEnabled=country==='DE'||inGermanyBounds(lat,lon),dwdCdcPromise=dwdEnabled?dwdCdc10MinRows(lat,lon,radiusKm):Promise.resolve([]),dwdSynopPromise=dwdEnabled?dwdSynopRows(lat,lon,radiusKm):Promise.resolve([]),brightSkyFallbackPromise=dwdEnabled?(async()=>{const direct=await dwdSynopPromise.catch(()=>[]);return direct.length?[]:brightSkyRows(lat,lon,radiusKm)})():Promise.resolve([]),sources=[
  {name:'DWD CDC 10-Minuten',enabled:dwdEnabled,promise:dwdCdcPromise},
  {name:'DWD SYNOP / OpenData POI',enabled:dwdEnabled,promise:dwdSynopPromise},
  {name:'DWD Bright Sky Fallback',enabled:dwdEnabled,promise:brightSkyFallbackPromise},
  {name:'GeoSphere Austria',enabled:country==='AT'||geoSphereApplies(lat,lon),promise:country==='AT'||geoSphereApplies(lat,lon)?geoSphereRows(lat,lon,radiusKm):Promise.resolve([])},
  {name:'MeteoSwiss SwissMetNet',enabled:country==='CH'&&Boolean(adapterEndpoint(env,'MID_METEOSWISS_OBSERVATION_POINT_ENDPOINT')),promise:country==='CH'?officialPointAdapterRows(env,'MID_METEOSWISS_OBSERVATION_POINT_ENDPOINT','MeteoSwiss SwissMetNet',lat,lon,radiusKm,country):Promise.resolve([])},
  {name:'KNMI 10-min In-situ',enabled:country==='NL'&&Boolean(adapterEndpoint(env,'MID_KNMI_OBSERVATION_POINT_ENDPOINT')),promise:country==='NL'?officialPointAdapterRows(env,'MID_KNMI_OBSERVATION_POINT_ENDPOINT','KNMI 10-min In-situ',lat,lon,radiusKm,country):Promise.resolve([])},
  {name:'SMHI MetObs',enabled:country==='SE',promise:country==='SE'?smhiRows(lat,lon,radiusKm):Promise.resolve([])},
  {name:'FMI Open Data',enabled:country==='FI',promise:country==='FI'?fmiRows(lat,lon,radiusKm):Promise.resolve([])},
  {name:'US National Weather Service / MADIS',enabled:country==='US',promise:country==='US'?nwsRows(lat,lon,radiusKm):Promise.resolve([])},
  {name:'ECCC SWOB / GeoMet',enabled:country==='CA',promise:country==='CA'?ecccRows(lat,lon,radiusKm):Promise.resolve([])},
  {name:'AEMET OpenData',enabled:country==='ES'&&Boolean(env?.MID_AEMET_API_KEY||env?.AEMET_API_KEY),promise:country==='ES'?aemetRows(lat,lon,radiusKm,env):Promise.resolve([])},
  {name:'Météo-France observation adapter',enabled:country==='FR'&&Boolean(adapterEndpoint(env,'MID_METEOFRANCE_OBSERVATION_POINT_ENDPOINT')),promise:country==='FR'?officialPointAdapterRows(env,'MID_METEOFRANCE_OBSERVATION_POINT_ENDPOINT','Météo-France Open Data',lat,lon,radiusKm,country):Promise.resolve([])},
  {name:'DWD Straßenwetter / GMA',enabled:dwdEnabled&&Boolean(adapterEndpoint(env,'MID_DWD_ROAD_WEATHER_POINT_ENDPOINT')),promise:dwdEnabled?officialPointAdapterRows(env,'MID_DWD_ROAD_WEATHER_POINT_ENDPOINT','DWD Straßenwetter / GMA',lat,lon,Math.min(radiusKm,55),'DE','road-weather'):Promise.resolve([])},
  {name:'WMO WIS2 normalized observations',enabled:Boolean(adapterEndpoint(env,'MID_WIS2_OBSERVATION_POINT_ENDPOINT'))&&!['DE','AT','CH','NL','SE','FI','US','CA','ES','FR'].includes(country),promise:Boolean(adapterEndpoint(env,'MID_WIS2_OBSERVATION_POINT_ENDPOINT'))&&!['DE','AT','CH','NL','SE','FI','US','CA','ES','FR'].includes(country)?officialPointAdapterRows(env,'MID_WIS2_OBSERVATION_POINT_ENDPOINT','WMO WIS2 normalized observations',lat,lon,radiusKm,country,'official-surface'):Promise.resolve([])},
  {name:'NOAA AviationWeather / METAR',enabled:true,promise:metarRows(lat,lon,radiusKm)},
  {name:'openSenseMap / senseBox',enabled:openSenseEnabled,promise:openSenseEnabled?openSenseMapRows(lat,lon,radiusKm):Promise.resolve([])},
  {name:'Weather Underground',enabled:!fastStations&&Boolean(env?.WEATHER_COM_API_KEY||env?.WU_API_KEY),promise:!fastStations?weatherUndergroundRows(lat,lon,radiusKm,env?.WEATHER_COM_API_KEY||env?.WU_API_KEY):Promise.resolve([])},
  {name:'Netatmo',enabled:!fastStations&&Boolean(env?.NETATMO_ACCESS_TOKEN),promise:!fastStations?netatmoRows(lat,lon,radiusKm,env?.NETATMO_ACCESS_TOKEN):Promise.resolve([])},
  {name:'Synoptic Data',enabled:!fastStations&&Boolean(env?.SYNOPTIC_TOKEN),promise:!fastStations?synopticRows(lat,lon,radiusKm,env?.SYNOPTIC_TOKEN):Promise.resolve([])},
  {name:'Xweather',enabled:!fastStations&&Boolean(env?.XWEATHER_CLIENT_ID&&env?.XWEATHER_CLIENT_SECRET),promise:!fastStations?xweatherRows(lat,lon,radiusKm,env?.XWEATHER_CLIENT_ID,env?.XWEATHER_CLIENT_SECRET):Promise.resolve([])}
 ],settled=await Promise.allSettled(sources.map(x=>x.promise)),rows=settled.flatMap(x=>x.status==='fulfilled'?x.value:[]).sort((a,b)=>(a.distance??999999)-(b.distance??999999)).slice(0,180),errors=settled.map((x,i)=>x.status==='rejected'?`${sources[i].name}: ${'Wetterquelle vorübergehend nicht verfügbar.'}`:'').filter(Boolean),providers=Object.fromEntries(sources.map(x=>[x.name,x.enabled]));
 return json({data:rows,providers,diagnostics:{country:country||undefined,radiusKm,fast:fastStations,rows:rows.length,errors,sourceRows:Object.fromEntries(sources.map((x,i)=>[x.name,settled[i].status==='fulfilled'?settled[i].value.length:0]))},version:WORKER_VERSION},200,{'cache-control':'public, max-age=120, stale-while-revalidate=300'});
 },
 async scheduled(_controller,env,ctx){ctx.waitUntil(runPushSchedule(env))}
};
export {pushThunderState,thunderPushBody};
export {synopticUpstreamBearing};

export {dwdRucNativeFastPagesPointPayload};
