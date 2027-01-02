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
const WORKER_VERSION='2027.1.2.7';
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
 const rain=Math.max(0,number(context?.rain)??0),showers=Math.max(0,number(context?.showers)??0),liquid=rain+showers,directPartition=Number.isFinite(context?.rain)&&context.rain>=0&&Number.isFinite(context?.showers)&&context.showers>=0&&liquid>=.03,convectiveFraction=directPartition?showers/liquid:0,cape=Math.max(0,number(context?.cape)??0),liftedIndex=number(context?.liftedIndex),cin=Math.abs(number(context?.convectiveInhibition)??NaN),cover=number(context?.cloud),lowCloud=number(context?.lowCloud),humidity=number(context?.humidity),sunshine=number(context?.sunshineDuration),daylight=context?.isDay!==false;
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
// Stufen je Niederschlagsart nach DWD-Wetterlexikon wie precipitationLevels in src/precipitation.ts (mm/h Wasser, Schauer je 10 min mal sechs).
function showerEquivalentCode(code,total,snowfall){if([68,69].includes(code))return total>=1.2?84:83;if([71,73,75,77].includes(code)||snowfall>=.05)return snowfall/.7>=1.2?86:85;if([95,96,97,99].includes(code))return code;return total>=49.8?82:total>=3?81:80}
function stratiformEquivalentCode(code,total,snowfall){if([83,84].includes(code))return total>=1?69:68;if([85,86].includes(code)||snowfall>=.05)return snowfall/.7>=5?75:snowfall/.7>=1?73:71;if([95,96,97,99].includes(code))return code;return total>=10?65:total>=2.5?63:61}
// Anbietervertrag: 1 mm Schmelzwasser = 0,7 cm Neuschnee; mm und cm nie direkt addieren.
const SNOWFALL_CM_PER_MM=.7;
function componentWaterEquivalent(rain,showers,snowfallCm){return rain+showers+snowfallCm/SNOWFALL_CM_PER_MM}
function mixedForecastCode(total,rain,showers,snowCm,code,observed){if(observed||![0,1,2,3,51,53,55,61,63,65,68,69,71,73,75,80,81,82,83,84,85,86].includes(code))return code;const liquid=rain+showers,snowWater=snowCm/.7,sum=liquid+snowWater;if(total<.1||liquid<.05||snowWater<.05||liquid/sum<.1||snowWater/sum<.1||Math.abs(sum-total)>Math.max(.1,total*.2))return code;const showery=[80,81,82,83,84,85,86].includes(code)||showers>rain,moderate=total>=(showery?1.2:1);return showery?(moderate?84:83):(moderate?69:68)}
function reconcileForecastPrecipitation(amount,probability,code,cloud,context={}){
 let precipitation=Math.max(0,number(amount)??0),rain=Math.max(0,number(context?.rain)??0),showers=Math.max(0,number(context?.showers)??0),snowfall=Math.max(0,number(context?.snowfall)??0),chance=Math.max(0,Math.min(100,number(probability)??0)),weatherCode=Math.round(number(code)??3);const wetCode=FORECAST_PRECIPITATION_CODES.has(weatherCode),wetSignal=wetCode||precipitation>=.01||rain>=.01||showers>=.01||snowfall>=.01,lead=Math.max(0,number(context?.leadHours)??0),supportMinimum=lead<=24?10:lead<=72?15:20,weakAmount=Math.max(precipitation,rain,showers,snowfall)<=.35;
 const suppress=()=>{const cover=number(cloud),dryCode=[45,48].includes(weatherCode)?weatherCode:!Number.isFinite(cover)?3:cover<=15?0:cover<=45?1:cover<=80?2:3;return{precipitation:0,rain:0,showers:0,snowfall:0,probability:chance,code:dryCode,traceSuppressed:true}};
 if(wetSignal&&!context?.observed&&(chance<=5||weakAmount&&chance<supportMinimum))return suppress();if(!wetSignal)return{precipitation,rain,showers,snowfall,probability:chance,code:weatherCode,traceSuppressed:false};
 weatherCode=mixedForecastCode(precipitation,rain,showers,snowfall,weatherCode,Boolean(context?.observed));
 const evidence=precipitationCharacter({...context,cloud},weatherCode),total=Math.max(precipitation,rain+showers,snowfall);if(FORECAST_STRATIFORM_CODES.has(weatherCode)&&evidence.character==='convective'&&![56,57,66,67].includes(weatherCode)){weatherCode=showerEquivalentCode(weatherCode,total,snowfall);if(snowfall<.05&&![83,84,85,86].includes(weatherCode)){showers=Math.max(showers,precipitation);rain=0}}else if(FORECAST_SHOWER_CODES.has(weatherCode)&&evidence.character==='stratiform'&&![95,96,97,99].includes(weatherCode)){weatherCode=stratiformEquivalentCode(weatherCode,total,snowfall);if(snowfall<.05&&![68,69,71,73,75].includes(weatherCode)){rain=Math.max(rain,precipitation);showers=0}}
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
// Kept free for ICON-EU and ICON Global: up to two metadata and four data requests each.
const MID_PHASE_FALLBACK_RESERVE=12;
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

async function dwdRucStaticJson(base,key,healthProbe=false,budget=null,read=response=>response.json()){
 try{
  const url=key==='latest.json'?new URL('latest.json',base):dwdRucStaticObjectUrl(base,key);
  if(!url)return null;
  if(healthProbe&&key==='latest.json')url.searchParams.set('mid_ruc_health_probe',String(Date.now()));
  const strictOrigin=base.toString()==='https://meteomartini.github.io/MID-Data/';
  return await midPhaseNativeReadResponse(url.toString(),
   {...(strictOrigin?{redirect:'error',credentials:'omit'}:{}),headers:{Accept:'application/json','Cache-Control':'no-cache'},
    cf:{cacheEverything:key!=='latest.json',cacheTtl:key==='latest.json'?0:31536000}},
   8000,budget,'native',response=>strictOrigin&&(response.redirected||response.url!==url.toString())?null:read(response));
 }catch{return null}
}
async function dwdRucStaticMetadata(base,healthProbe=false,budget=null){
 const pointer=await dwdRucStaticJson(base,'latest.json',healthProbe,budget,healthProbe?undefined:dwdRucStaticPointer);
 if(!pointer)return null;
 if(pointer.dataContract===undefined)return base.toString()==='https://meteomartini.github.io/MID-Data/'?null:pointer;
 if(pointer.dataContract!=='ruc-schema-v1')return null;
 const ref=pointer.snapshot;
 if(!ref||!/^[a-f0-9]{64}$/.test(ref.sha256)||ref.key!==`snapshots/${ref.sha256}.json`||!Number.isInteger(ref.bytes)||ref.bytes<1||ref.bytes>8000000)return null;
 // Snapshots are content-addressed: an unchanged pointer needs no second 1.7 MB download and parse.
 // Health probes always read the published bytes.
 const memoKey=`${base}|${ref.sha256}|${ref.bytes}`,known=()=>!healthProbe&&dwdRucStaticSnapshotMemo?.key===memoKey?{...dwdRucStaticSnapshotMemo.meta,snapshot:ref}:null;
 if(known())return known();
 try{
  const url=new URL(ref.key,base);
  const strictOrigin=base.toString()==='https://meteomartini.github.io/MID-Data/';
  const bytes=await midPhaseNativeReadResponse(url.toString(),{...(strictOrigin?{redirect:'error',credentials:'omit'}:{}),headers:{Accept:'application/json','Accept-Encoding':'identity'},cf:{cacheEverything:true,cacheTtl:31536000}},8000,budget,'native',response=>strictOrigin&&(response.redirected||response.url!==url.toString())?null:readRucCanaryResponse(response,ref.bytes));
  if(!bytes||bytes.byteLength!==ref.bytes)return null;
  // Another request of this isolate may have verified the same snapshot during the download or digest.
  if(known())return known();
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
  if(hash!==ref.sha256)return null;
  if(known())return known();
  const meta=JSON.parse(new TextDecoder().decode(bytes));
  if(meta.schema!=='mid.dwd.ruc.grid.v2')return null;
  const result={...meta,dataContract:'ruc-schema-v1',snapshot:ref};
  if(!healthProbe)dwdRucStaticSnapshotMemo={key:memoKey,meta:result};
  return result;
 }catch{return null}
}
// latest.json repeats the whole 2 MB catalogue although only its contract and snapshot reference are used.
// Keys are sorted: '{' plus the rest from "snapshot" parses only if that key is a direct member of the root.
// Every other layout is parsed completely.
async function dwdRucStaticPointer(response){
 const text=await response.text(),head='{"dataContract":"ruc-schema-v1",',at=text.lastIndexOf('"snapshot":');
 if(text.startsWith(head)&&at>0&&text[at-1]===','&&text.lastIndexOf('"dataContract":')===1){
  try{return{dataContract:'ruc-schema-v1',snapshot:JSON.parse('{'+text.slice(at)).snapshot}}catch{}
 }
 return JSON.parse(text);
}
let dwdRucStaticSnapshotMemo=null;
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
 if(!(/^(?:snapshots\/(?:fast-)?[a-f0-9]{64}\.json|observed\/(?:latest|[a-f0-9]{64})\.json|runs\/[a-zA-Z0-9_./-]+|fast\/(?:paged-shadow\.json|publisher-proof\.v3\.json|pages\/20\d{6}T\d{4}\/(?:lookup|deterministic|rapid-5m|rapid-15m)\/\d{4}(?:\.gzip)?\.bin))$/.test(key))||key.split('/').some(part=>!part||part==='.'||part==='..'))return new Response('Invalid RUC key',{status:400,headers});
 try{
  const immutable=!['observed/latest.json','fast/paged-shadow.json','fast/publisher-proof.v3.json'].includes(key);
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
async function dwdRucStaticContext(lat,lon,env){const current=await dwdRucStaticLatest(env);if(!current)return null;const{base,meta}=current,offset=dwdRucLookupOffset(meta,lat,lon);if(offset===null)return null;const recordIndex=offset/4,cacheKey=`${meta.run}:${recordIndex}`,cached=dwdRucStaticLookupCache.get(cacheKey);if(cached&&Date.now()-cached.at<10*60*1000)return cached.pointIndex<0?null:{base,meta,pointIndex:cached.pointIndex};const lookup=await dwdRucStaticRecord(base,meta.lookup,recordIndex);if(!lookup||lookup.length!==4)return null;const pointIndex=new DataView(lookup.buffer,lookup.byteOffset,4).getUint32(0,true);if(pointIndex===0xffffffff||pointIndex>=Number(meta.pointCount||0))return null;dwdRucStaticLookupCache.set(cacheKey,{at:Date.now(),pointIndex});if(dwdRucStaticLookupCache.size>1024)dwdRucStaticLookupCache.delete(dwdRucStaticLookupCache.keys().next().value);return{base,meta,pointIndex}}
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
  // -1: confirmed outside the native ICON-D2 mask; null stays "not known".
  const resolved=pointIndex===0xffffffff?-1:pointIndex<Number(meta.pointCount||0)?pointIndex:null;
  if(resolved!==null)dwdRucStaticLookupCache.set(cacheKey,{at:Date.now(),pointIndex:resolved});
  return resolved;
 },budget?4:8);
 const lookupByRecord=new Map(uniqueLookupRecords.map((key,i)=>[key,lookupPoints[i]]));
 const pointRefs=lookupOffsets.map(offset=>offset===null?null:lookupByRecord.get(offset/4)??null);
 const gridKnown=lookupOffsets.some(Number.isInteger),outside=pointRefs.map((ref,i)=>gridKnown&&(lookupOffsets[i]===null||ref===-1)),unique=[...new Set(pointRefs.filter(ref=>Number.isInteger(ref)&&ref>=0))];
 const decodedRecords=await dwdRucPhaseBoundedMap(unique,async pointIndex=>{
  const bytes=await dwdRucStaticRecord(base,spec,pointIndex,false,budget,'native');if(!bytes)return null;
  const decoded=dwdRucDecodeI16Record(bytes,spec,spec.times||[]);
  return{rain:decoded.rain?.[timePick.index],snow:decoded.snowfall_water_equivalent?.[timePick.index],graupel:decoded.graupel_water_equivalent?.[timePick.index]};
 },budget?4:8);
 const decodedByPoint=new Map(unique.map((key,i)=>[key,decodedRecords[i]]).filter(([,row])=>row));
 const rain=[],snowfallWaterEquivalent=[],graupelWaterEquivalent=[];let valid=0;for(const pointIndex of pointRefs){const row=decodedByPoint.get(pointIndex);if(row&&[row.rain,row.snow,row.graupel].some(v=>typeof v==='number'&&Number.isFinite(v)&&v>=0))valid++;rain.push(typeof row?.rain==='number'&&Number.isFinite(row.rain)&&row.rain>=0?row.rain:NaN);snowfallWaterEquivalent.push(typeof row?.snow==='number'&&Number.isFinite(row.snow)&&row.snow>=0?row.snow:NaN);graupelWaterEquivalent.push(typeof row?.graupel==='number'&&Number.isFinite(row.graupel)&&row.graupel>=0?row.graupel:NaN)}
 if(valid===0&&!outside.some(Boolean))return null;return{outside,time:new Date(timePick.stamp).toISOString(),run:String(meta.run||''),rain,snowfallWaterEquivalent,graupelWaterEquivalent,valid,total:coordinates.length,source:'DWD ICON-D2-RUC · native 15 min'}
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
function coreForecastTimeZone(value){const candidate=String(value||'').trim();return candidate.length<=80&&coreForecastZone(candidate)?candidate:'auto'}
function coreForecastElevation(value){const parsed=number(value);return Number.isFinite(parsed)?Math.max(-500,Math.min(9000,Math.round(parsed))):undefined}
function coreForecastCacheRequest(lat,lon,elevation,timeZone,version=CORE_FORECAST_EDGE_CACHE_VERSION){const elevationKey=elevation===undefined?'auto':String(elevation),timeZoneKey=encodeURIComponent(timeZone||'auto');return new Request(`https://mid-core-cache.invalid/${version}/${lat.toFixed(3)}/${lon.toFixed(3)}/e${elevationKey}/tz${timeZoneKey}`)}
async function readCoreForecastEdgeCache(lat,lon,elevation,timeZone){try{const cache=globalThis.caches?.default;if(!cache)return null;const response=await cache.match(coreForecastCacheRequest(lat,lon,elevation,timeZone));if(!response)return null;const row=await response.json(),age=Date.now()-Number(row?.storedAt);if(!validCoreForecastPayload(row?.payload,elevation,timeZone)||!Number.isFinite(age)||age<0||age>CORE_FORECAST_EDGE_STALE_MS||row.payload?._mid_core_proxy?.fallback===true||/MET Norway/i.test(String(row.payload?._mid_core_proxy?.provider||'')))return null;return{payload:row.payload,age}}catch{return null}}
async function writeCoreForecastEdgeCache(lat,lon,elevation,timeZone,payload){try{const cache=globalThis.caches?.default;if(!cache)return;const body=JSON.stringify({storedAt:Date.now(),payload});await cache.put(coreForecastCacheRequest(lat,lon,elevation,timeZone),new Response(body,{headers:{'content-type':'application/json; charset=utf-8','cache-control':`public, max-age=${Math.round(CORE_FORECAST_EDGE_STALE_MS/1000)}`}}))}catch{}}
function coreForecastMatchesElevation(payload,elevation){const actual=payload?.elevation;return elevation===undefined||(typeof actual==='number'&&Number.isFinite(actual)&&Math.round(actual)===elevation)}
function coreForecastZone(value){if(typeof value!=='string'||!value||/^[+-]/.test(value))return'';try{const zone=new Intl.DateTimeFormat('en-US',{timeZone:value}).resolvedOptions().timeZone.toLowerCase();return zone==='etc/utc'||zone==='etc/gmt'||zone==='gmt'?'utc':zone==='us/eastern'?'america/new_york':zone}catch{return''}}
function validCoreForecastTimeBasis(value,requested){const zone=coreForecastZone(value.timezone),offset=value.utc_offset_seconds;return !!zone&&Number.isInteger(offset)&&Math.abs(Number(offset))<=50400&&(zone!=='utc'||offset===0)&&(requested==='auto'||zone===coreForecastZone(requested))}
function validCoreForecastPayload(payload,elevation,timeZone){return Boolean(payload&&typeof payload==='object'&&payload.current&&payload.hourly&&payload.daily&&Array.isArray(payload.hourly.time)&&Array.isArray(payload.daily.time)&&coreForecastMatchesElevation(payload,elevation)&&validCoreForecastTimeBasis(payload,timeZone))}
async function openMeteoCoreForecast(url){
 const rawLat=number(url.searchParams.get('lat')),rawLon=number(url.searchParams.get('lon')),refresh=url.searchParams.get('refresh')==='1';
 if(!Number.isFinite(rawLat)||!Number.isFinite(rawLon)||Math.abs(rawLat)>90||Math.abs(rawLon)>180)return json({error:'gültige lat/lon erforderlich',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 const rawElevation=url.searchParams.get('elevation'),elevation=coreForecastElevation(rawElevation);if(rawElevation!==null&&(rawElevation.trim()===''||elevation===undefined))return json({error:'ungültige Best-Match-Zielhöhe',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 const lat=Number(rawLat.toFixed(3)),lon=Number(rawLon.toFixed(3)),timeZone=coreForecastTimeZone(url.searchParams.get('timezone')),cached=await readCoreForecastEdgeCache(lat,lon,elevation,timeZone),cachedMeta=cached?.payload?._mid_core_proxy&&typeof cached.payload._mid_core_proxy==='object'?cached.payload._mid_core_proxy:{},requestMeta={requestedElevation:elevation,requestedTimezone:timeZone,cacheContract:CORE_FORECAST_EDGE_CACHE_VERSION};
 const cachedResponse=(extra={})=>json({...cached.payload,_mid_core_proxy:{...cachedMeta,...requestMeta,provider:'Open-Meteo Best Match',fallback:false,version:WORKER_VERSION,cached:true,ageMs:cached.age,...extra}},200,{'cache-control':'public, max-age=60, stale-while-revalidate=600'});
 if(!refresh&&cached&&cached.age<=CORE_FORECAST_EDGE_FRESH_MS)return cachedResponse({stale:false});
 const query=new URLSearchParams({latitude:String(lat),longitude:String(lon),timezone:timeZone,forecast_days:'14',past_hours:'25',forecast_hours:'336',forecast_minutely_15:'24',past_minutely_15:'4',models:'best_match',wind_speed_unit:'kn',current:CORE_FORECAST_CURRENT,minutely_15:CORE_FORECAST_MINUTELY,hourly:CORE_FORECAST_HOURLY,daily:CORE_FORECAST_DAILY});if(elevation!==undefined)query.set('elevation',String(elevation));
 try{
  const response=await fetchWithDeadline(`${OPEN_METEO_FORECAST}?${query}`,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:120,cacheEverything:true}},18000),body=await response.text();let payload;try{payload=JSON.parse(body)}catch{}
  if(response.ok&&validCoreForecastPayload(payload,elevation,timeZone)){const stored={...payload,_mid_core_proxy:{provider:'Open-Meteo Best Match',fallback:false,checkedAt:new Date().toISOString(),...requestMeta}};await writeCoreForecastEdgeCache(lat,lon,elevation,timeZone,stored);return json({...stored,_mid_core_proxy:{...stored._mid_core_proxy,version:WORKER_VERSION,cached:false}},200,{'cache-control':'public, max-age=120, stale-while-revalidate=600'})}
  const reason=response.ok&&!coreForecastMatchesElevation(payload,elevation)?'Open-Meteo Best Match: Quellhöhe fehlt oder weicht ab.':response.ok&&payload&&!validCoreForecastTimeBasis(payload,timeZone)?'Open-Meteo Best Match: Quellzeitbasis fehlt oder weicht ab.':String(payload?.reason||payload?.error||`Open-Meteo Kernvorhersage HTTP ${response.status}`);if(cached)return cachedResponse({stale:true,upstreamStatus:response.status,upstreamReason:reason});return json({error:'Open-Meteo Best Match vorübergehend nicht erreichbar.',upstreamStatus:response.status,upstreamReason:reason,version:WORKER_VERSION},response.status===429?429:502,{'cache-control':'no-store'})
 }catch(error){const reason='Wetterquelle vorübergehend nicht verfügbar.';if(cached)return cachedResponse({stale:true,upstreamReason:reason});return json({error:'Open-Meteo Best Match vorübergehend nicht erreichbar.',upstreamReason:reason,version:WORKER_VERSION},502,{'cache-control':'no-store'})}
}

async function openMeteoEnsembleProxy(url,env){
 const lat=number(url.searchParams.get('lat')),lon=number(url.searchParams.get('lon')),days=Math.max(1,Math.min(15,Math.ceil(number(url.searchParams.get('forecast_days'))||14))),model=String(url.searchParams.get('model')||'').trim(),requested=String(url.searchParams.get('variables')||'temperature_2m,precipitation').split(',').map(value=>value.trim()).filter(Boolean),allowedVariables=new Set(['temperature_2m','temperature_2m_spread','precipitation','precipitation_spread','sunshine_duration','sunshine_duration_spread','wind_speed_10m','wind_gusts_10m','cloud_cover','cloud_cover_low','cloud_cover_mid','cloud_cover_high']);
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return json({error:'gültige lat/lon erforderlich'},400,{'cache-control':'no-store'});
 if(!/^[a-z0-9_]{3,80}$/i.test(model))return json({error:'ungültiges Ensemblemodell'},400,{'cache-control':'no-store'});
 const rawElevation=url.searchParams.get('elevation'),elevation=coreForecastElevation(rawElevation);if(rawElevation!==null&&(rawElevation.trim()===''||elevation===undefined))return json({error:'ungültige Ensemble-Zielhöhe'},400,{'cache-control':'no-store'});
 const variables=[...new Set(requested.filter(value=>allowedVariables.has(value)))];if(!variables.length)return json({error:'keine zulässigen Ensemblevariablen'},400,{'cache-control':'no-store'});
 if(REGIONAL_ENSEMBLE_ADAPTERS[model]){if(elevation!==undefined)return json({error:'Explizite Zielhöhe für nativen Regionaladapter nicht qualifiziert'},422,{'cache-control':'no-store'});try{return json(await regionalEnsembleAdapterPayload(model,lat,lon,days,variables,env),200,{'cache-control':'public, max-age=600'})}catch(error){return json({error:'Wetterquelle vorübergehend nicht verfügbar.',configured:regionalEnsembleConfigured(model,REGIONAL_ENSEMBLE_ADAPTERS[model],env),required:error?.midRequired||[REGIONAL_ENSEMBLE_ADAPTERS[model].endpoint],model,version:WORKER_VERSION},Number(error?.midStatus)||503,{'cache-control':'no-store'})}}
 const query=new URLSearchParams({latitude:String(lat),longitude:String(lon),timezone:'auto',forecast_days:String(days),models:model,hourly:variables.join(','),wind_speed_unit:'kn'});if(elevation!==undefined)query.set('elevation',String(elevation));
 const response=await fetchWithDeadline(`${OPEN_METEO_ENSEMBLE}?${query}`,{headers:{Accept:'application/json'}},18000),body=await response.text();
 if(!response.ok)return json({error:`Open-Meteo Ensemble HTTP ${response.status}`,upstream:body.slice(0,280)},response.status>=500?502:response.status,{'cache-control':'no-store'});
 try{const payload=JSON.parse(body);if(elevation!==undefined){const actual=payload?.elevation;if(typeof actual!=='number'||!Number.isFinite(actual)||Math.round(actual)!==elevation)return json({error:'Ensemble-Quellhöhe fehlt oder weicht ab'},502,{'cache-control':'no-store'});payload._mid_ensemble_elevation={requestedElevation:elevation,reportedElevation:actual,source:'Open-Meteo Ensemble API'}}return json(payload,200,{'cache-control':'public, max-age=600'})}catch{return json({error:'Ungültige Ensemble-Antwort'},502,{'cache-control':'no-store'})}
}
// Forecast API names and metadata directories differ. A retired directory keeps answering with its
// last run (GEM: May 2026) or 404; this map is the single place that names the current one.
const OPEN_METEO_META_ALIASES={cmc_gem_gdps:['cmc_gem_gdps_15km'],cmc_gem_rdps:['cmc_gem_rdps_10km'],ncep_gfs_global:['ncep_gfs013'],meteofrance_arpege_world:['meteofrance_arpege_world025'],meteofrance_arome_france:['meteofrance_arome_france0025'],meteofrance_arome_france_15min:['meteofrance_arome_france0025_15min'],meteofrance_arome_seamless:['meteofrance_arome_france_hd','meteofrance_arome_france0025'],metno_nordic:['metno_nordic_pp','metno_nordic'],ecmwf_aifs025:['ecmwf_aifs025_single','ecmwf_aifs025'],ecmwf_aifs:['ecmwf_aifs025_single','ecmwf_aifs'],ecmwf_aifs025_single:['ecmwf_aifs025_single']};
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
// `outline`: true outline of a projected regional grid as [latitude, west, east] support points, 0.1° inside the
// edge. Derived from the native grid definitions and checked against the API (01.01.2027): a model asked outside
// its grid costs a failed request and takes a regional slot from a model that does cover the place.
const FORECAST_FUSION_MODELS=[
 {id:'best_match',apiIds:['best_match'],label:'Open-Meteo Best Match',family:'best-match',independenceGroup:'anchor',provider:'Open-Meteo',tier:1,maxDays:14,anchor:true,consensusRole:'anchor'},
 // ICON-D2-RUC ist Stand 02.09.2026 kein Open-Meteo-Modell. MID bezieht den
 // stündlich aktualisierten RUC deshalb ausschließlich über den eigenen DWD→Pages/R2-
 // Punktadapter. Dadurch entstehen weder 404-Capability-Probes noch eine falsche
 // Gleichsetzung mit dem regulären, nur 3-stündlich aktualisierten Open-Meteo ICON-D2.
 {id:'icon_d2_ruc',apiIds:[],label:'DWD ICON-D2-RUC',family:'dwd-icon-ruc',independenceGroup:'dwd-icon',provider:'DWD',tier:1,maxDays:2,maxHours:27,rapidUpdate:true,updateHours:1,resolutionKm:2,bbox:[-3.85,43.18,20.22,58.05],directOnly:true},
 {id:'icon_d2',apiIds:['icon_d2','dwd_icon_d2'],label:'DWD ICON-D2',family:'dwd-icon',independenceGroup:'dwd-icon',provider:'DWD',tier:1,maxDays:2,updateHours:3,resolutionKm:2,countries:['DE','AT','CH'],bbox:[-6,43,26,58],outline:[[43.3,-.4,17.6],[52.3,-2.4,19.2],[57.3,-4.1,20.3],[57.5,-3.7,20.4],[57.7,-1.1,20.4],[57.9,1.6,18.6]]},
 {id:'icon_eu',apiIds:['icon_eu','dwd_icon_eu'],label:'DWD ICON-EU',family:'dwd-icon',independenceGroup:'dwd-icon',provider:'DWD',tier:1,maxDays:5,updateHours:3,resolutionKm:7,bbox:FORECAST_FUSION_EUROPE},
 {id:'icon_global',apiIds:['icon_global','dwd_icon'],label:'DWD ICON Global',family:'dwd-icon',independenceGroup:'dwd-icon',provider:'DWD',tier:3,maxDays:7.5,updateHours:6,resolutionKm:11},
 {id:'knmi_harmonie_europe',apiIds:['knmi_harmonie_arome_europe','knmi_seamless'],label:'KNMI HARMONIE-AROME Europe',family:'knmi-harmonie',independenceGroup:'uwc-west-harmonie',provider:'KNMI',tier:1,maxDays:3,rapidUpdate:true,updateHours:1,resolutionKm:5.5,bbox:[-12,40,32,68],outline:[[39.8,-25,18.1],[45.8,-27.2,21.5],[48.6,-28.5,23.4],[53,-30.7,26.9],[56,-32.5,29.8],[57.8,-33.7,31.8],[60.2,-35.6,34.9],[62.6,-37.8,38.6],[64.4,-39.7,33.2],[66.2,-41.9,26],[67.4,-35.7,19.8],[68.4,-28.6,12.6]]},
 {id:'knmi_harmonie',apiIds:['knmi_harmonie_arome_netherlands','knmi_seamless'],label:'KNMI HARMONIE-AROME NL',family:'knmi-harmonie',independenceGroup:'uwc-west-harmonie',provider:'KNMI',tier:1,maxDays:3,rapidUpdate:true,updateHours:1,resolutionKm:2,countries:['NL','BE','LU'],bbox:[0,49,11.28,56]},
 {id:'meteoswiss_icon_ch1',apiIds:['meteoswiss_icon_ch1'],label:'MeteoSwiss ICON-CH1',family:'meteoswiss-icon',independenceGroup:'meteoswiss-icon',provider:'MeteoSwiss',tier:1,maxDays:1.4,updateHours:3,resolutionKm:1,countries:['CH'],bbox:[3,43,18,50]},
 {id:'meteoswiss_icon_ch2',apiIds:['meteoswiss_icon_ch2'],label:'MeteoSwiss ICON-CH2',family:'meteoswiss-icon',independenceGroup:'meteoswiss-icon',provider:'MeteoSwiss',tier:1,maxDays:5,updateHours:6,resolutionKm:2,countries:['CH'],bbox:[3,43,18,50]},
 {id:'geosphere_arome',apiIds:['geosphere_arome_austria'],label:'GeoSphere AROME Austria',family:'geosphere-arome',independenceGroup:'geosphere-arome',provider:'GeoSphere Austria',tier:1,maxDays:2.5,updateHours:3,resolutionKm:2.5,countries:['AT'],bbox:[8,45,18,50],optionalCapability:true,retired:true},
 {id:'meteofrance_arome',apiIds:['meteofrance_arome_seamless','meteofrance_arome_france'],label:'Météo-France AROME',family:'meteofrance-arome',independenceGroup:'meteofrance',provider:'Météo-France',tier:1,maxDays:2,updateHours:3,resolutionKm:1.5,countries:['FR'],bbox:[-6,41,11,52]},
 {id:'ukmo_ukv',apiIds:['ukmo_uk_deterministic_2km','ukmo_seamless'],label:'UKMO UKV / Seamless',family:'ukmo-ukv',independenceGroup:'ukmo',provider:'UK Met Office',tier:1,maxDays:2,rapidUpdate:true,updateHours:1,resolutionKm:2,latencyHours:4,countries:['GB','IE'],bbox:[-12,48,4,62]},
 {id:'metno_nordic',apiIds:['metno_nordic'],label:'MET Nordic',family:'metno-nordic',independenceGroup:'metno',provider:'MET Norway',tier:1,maxDays:3,rapidUpdate:true,updateHours:1,resolutionKm:1,countries:['NO','SE','DK','FI'],bbox:[0,53,32,72]},
 {id:'hrrr',apiIds:['ncep_hrrr_conus'],label:'NOAA HRRR',family:'noaa-hrrr',independenceGroup:'noaa-nwp',provider:'NOAA/NCEP',tier:1,maxDays:2,rapidUpdate:true,updateHours:1,resolutionKm:3,countries:['US','CA'],bbox:[-130,20,-60,55],outline:[[21.6,-122.7,-72.3],[30.4,-125.6,-69.3],[36.8,-128.2,-66.8],[44,-131.7,-63.3],[47.8,-133.9,-61],[49.2,-128.6,-66.3],[50.6,-121.7,-73.3],[51.6,-114.7,-80.2],[52.2,-108.5,-86.4]]},
 {id:'nam',apiIds:['ncep_nam_conus'],label:'NOAA NAM',family:'noaa-nam',independenceGroup:'noaa-nwp',provider:'NOAA/NCEP',tier:2,maxDays:3.5,updateHours:6,resolutionKm:12,countries:['US','CA'],bbox:[-130,20,-60,55],consensusOnly:true,retired:true,retiredReason:'NOAA NAM seit 03.11.2026 eingestellt.'},
 // NBM ist ein postprozessiertes Multi-Model-Produkt und deshalb keine zusätzliche
 // unabhängige Stimme im Konsens. Es bleibt als lokaler Diagnose-/Reparaturpfad verfügbar.
 {id:'nbm',apiIds:['ncep_nbm_conus'],label:'NOAA NBM',family:'noaa-nbm',independenceGroup:'noaa-postprocessing',provider:'NOAA/NCEP',tier:1,maxDays:11,rapidUpdate:true,updateHours:1,resolutionKm:2.5,countries:['US','CA'],bbox:[-130,20,-60,55],consensusRole:'postprocessing'},
 {id:'dmi_harmonie',apiIds:['dmi_harmonie_arome_europe'],label:'DMI HARMONIE Europe',family:'dmi-harmonie',independenceGroup:'uwc-west-harmonie',provider:'DMI',tier:2,maxDays:2.5,updateHours:3,resolutionKm:2,bbox:[-44,37,41,70]},
 {id:'chmi_aladin_cz',apiIds:['chmi_aladin_cz_1km'],label:'CHMI ALADIN CZ',family:'chmi-aladin-cz',independenceGroup:'chmi-aladin',provider:'CHMI',tier:1,maxDays:3,updateHours:6,resolutionKm:1,countries:['CZ'],bbox:[12,48.5,18.99,51.09],optionalCapability:true},
 {id:'chmi_aladin_ce',apiIds:['chmi_aladin_central_europe_2km','chmi_aladin_seamless'],label:'CHMI ALADIN Mitteleuropa',family:'chmi-aladin-ce',independenceGroup:'chmi-aladin',provider:'CHMI',tier:2,maxDays:3,updateHours:6,resolutionKm:2.3,bbox:[-12,35,35,62],outline:[[39.2,1.3,29.4],[48,-1.3,31.5],[55.4,-4.4,33.9],[55.6,-4.1,34],[56.2,.2,33.8],[56.8,6.4,27.7]],optionalCapability:true},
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
// Wind parameters are independent: only finite nonnegative provider numbers are observations.
function mosmixWindValue(value){return typeof value==='number'&&Number.isFinite(value)&&value>=0?value:undefined}
function mosmixCompleteDay(date,epochs){const first=epochs[0],last=epochs.at(-1),step=3600000;return Number.isFinite(first)&&Number.isFinite(last)&&first%step===0&&mosmixDateKey(first-step)!==date&&mosmixDateKey(last+step)!==date&&epochs.every((epoch,index)=>index===0||epoch===epochs[index-1]+step)}
function mosmixDailyWindCorrection(baseWind,baseGust,day,strength){const wind=Math.max(0,safeFusionValue(baseWind,day?.wind,strength*.62,6)),gustRaw=safeFusionValue(baseGust,day?.gust,strength*.62,9),gust=Number.isFinite(wind)&&Number.isFinite(gustRaw)?Math.max(wind,gustRaw):gustRaw;return{wind,gust}}
// Bright Sky fills single missing parameters from a neighbouring point and names it in fallback_source_ids.
// Such a value must not inherit the primary point's suitability; an unresolvable or unsuitable one stays missing.
// MSL pressure is already reduced to sea level, so only the distance of its point counts.
const MOSMIX_FIELDS={temperature:'temperature',dew_point:'dewPoint',relative_humidity:'humidity',pressure_msl:'pressure',wind_speed:'wind',wind_gust_speed:'gust',wind_direction:'direction',precipitation:'precipitation',precipitation_probability:'precipitationProbability'};
function resolveMosmixFields(row,sourceMap,lat,lon,elevation,fallbacks){
 let fieldQuality;const ids=row.fallback_source_ids;if(!ids||typeof ids!=='object')return{row};
 const resolved={...row};
 for(const[key,field]of Object.entries(MOSMIX_FIELDS)){
  const id=ids[key];if(id==null)continue;
  const source=sourceMap.get(String(id)),site=source&&/forecast/i.test(String(source.observation_type||''))?mosmixSourceQuality(source,lat,lon,key==='pressure_msl'?undefined:elevation):undefined;
  if(!site?.usable){resolved[key]=null;continue}
  if(row[key]==null)continue;
  const quality=Number(site.quality.toFixed(3)),entry=`${field}:${id}`,known=fallbacks.get(entry);
  (fieldQuality||={})[field]=quality;
  if(known)known.hours++;else fallbacks.set(entry,{field,stationName:String(source.station_name||id),stationElevation:site.stationElevation,distanceKm:Number(site.distanceKm.toFixed(1)),quality,hours:1});
 }
 return{row:resolved,fieldQuality};
}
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
  const fallbacks=new Map(),hours=selected.rows.sort((a,b)=>a.epoch-b.epoch).map(source=>{const{row,fieldQuality}=resolveMosmixFields(source,sourceMap,lat,lon,elevation,fallbacks),windKmh=mosmixWindValue(row?.wind_speed),gustKmh=mosmixWindValue(row?.wind_gust_speed),direction=mosmixWindValue(row?.wind_direction),precipitation=number(row?.precipitation),precipitationProbability=number(row?.precipitation_probability);return{time:new Date(row.epoch).toISOString(),epoch:row.epoch,temperature:number(row?.temperature),dewPoint:number(row?.dew_point),humidity:number(row?.relative_humidity),pressure:number(row?.pressure_msl),wind:windKmh===undefined?undefined:windKmh/1.852,gust:gustKmh===undefined?undefined:gustKmh/1.852,direction:direction!==undefined&&direction<=360?direction%360:undefined,precipitation:Number.isFinite(precipitation)?Math.max(0,precipitation):undefined,precipitationProbability:Number.isFinite(precipitationProbability)?clamp(precipitationProbability,0,100):undefined,fieldQuality}}).filter(row=>Number.isFinite(row.temperature));
  const buckets=new Map();for(const hour of hours){const key=mosmixDateKey(hour.epoch),bucket=buckets.get(key)||{date:key,quality:selected.site.quality,epochs:[],temperatures:[],winds:[],gusts:[],precipitation:[]};bucket.epochs.push(hour.epoch);for(const field of['temperature','wind','gust'])bucket.quality=Math.min(bucket.quality,hour.fieldQuality?.[field]??1);bucket.temperatures.push(hour.temperature);if(Number.isFinite(hour.wind))bucket.winds.push(hour.wind);if(Number.isFinite(hour.gust))bucket.gusts.push(hour.gust);if(Number.isFinite(hour.precipitation))bucket.precipitation.push(hour.precipitation);buckets.set(key,bucket)}
  // Tagesextreme nur aus vollständigen Kalendertagen: Resttage kennen das Tagesmaximum oder -minimum oft nicht mehr.
  const days=[...buckets.values()].sort((a,b)=>a.date.localeCompare(b.date)).slice(0,10).map(bucket=>{const complete=mosmixCompleteDay(bucket.date,bucket.epochs);return{date:bucket.date,quality:bucket.quality,max:complete?Math.max(...bucket.temperatures):undefined,min:complete?Math.min(...bucket.temperatures):undefined,wind:complete&&bucket.winds.length===bucket.epochs.length?Math.max(...bucket.winds):undefined,gust:complete&&bucket.gusts.length===bucket.epochs.length?Math.max(...bucket.gusts):undefined,precipitation:bucket.precipitation.length?bucket.precipitation.reduce((sum,value)=>sum+Math.max(0,value),0):undefined}}).filter(day=>[day.max,day.min].every(Number.isFinite));
  const source=selected.source,stationId=String(source?.wmo_station_id||source?.dwd_station_id||source?.id||''),stationName=String(source?.station_name||source?.name||stationId||'MOSMIX-Punkt'),runMeta=await runMetaPromise,shortRun=runMeta?.short,longRun=runMeta?.long;
  return{considered:true,successful:days.length>=2&&hours.length>=18,label:'DWD MOSMIX',family:'mosmix-postprocessing',provider:'DWD Open Data via Bright Sky',reason:days.length>=2?undefined:'MOSMIX-Lieferung unvollständig.',days,hours,quality:Number(selected.site.quality.toFixed(3)),fieldFallbacks:fallbacks.size?[...fallbacks.values()]:undefined,stationId,stationName,distanceKm:Number(selected.site.distanceKm.toFixed(1)),stationElevation:selected.site.stationElevation,elevationDifferenceM:Number.isFinite(selected.site.elevationDifferenceM)?Math.round(selected.site.elevationDifferenceM):undefined,initialisationTime:shortRun?.initialisationTime,availabilityTime:shortRun?.availabilityTime,updateHours:1,runMetaSource:shortRun?.metadataSource,runFreshness:mosmixRunFreshness(shortRun?.initialisationTime,1),shortInitialisationTime:shortRun?.initialisationTime,shortAvailabilityTime:shortRun?.availabilityTime,shortRunMetaSource:shortRun?.metadataSource,longInitialisationTime:longRun?.initialisationTime,longAvailabilityTime:longRun?.availabilityTime,longUpdateHours:6,longRunMetaSource:longRun?.metadataSource,coverageUntil:hours.at(-1)?.time};
 }catch(error){return{considered:true,successful:false,reason:'Wetterquelle vorübergehend nicht verfügbar.',days:[],hours:[]}}
}
// DMI DINI, Open-Meteo DmiDomain.swift cb8253f6. Lambert tangent at 55.5°N,
// central meridian 8°W, sphere 6371229 m. SW centre 39.671°N, 25.421997°W.
// Offsets in metres from the cone apex. Only cells with a centre on the grid.
function inDiniGrid(lat=NaN,lon=NaN){
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat<37||lat>70||lon< -44||lon>41)return false;
 const rad=Math.PI/180,n=Math.sin(55.5*rad),theta=n*(lon+8)*rad;
 const radius=6371229*1.801897704650192/Math.tan(Math.PI/4+lat*rad/2)**n;
 const x=Math.round((radius*Math.sin(theta)+1527524.6244234494)/2000);
 const y=Math.round((5967505.417419675-radius*Math.cos(theta))/2000);
 return x>=0&&x<1906&&y>=0&&y<1606;
}
function fusionModelApplies(model,lat,lon,country){if(model.retired||model.id==='geosphere_arome')return false;if(model.anchor)return true;if(model.bbox){if(model.id==='dmi_harmonie')return inDiniGrid(lat,lon);if(model.outline){const rows=model.outline,index=rows.findIndex(row=>lat<=row[0]);if(index<0||lat<rows[0][0])return false;const b=rows[index],a=rows[index-1]||b,t=b===a?0:(lat-a[0])/(b[0]-a[0]);if(lon<a[1]+(b[1]-a[1])*t||lon>a[2]+(b[2]-a[2])*t)return false}const[minLon,minLat,maxLon,maxLat]=model.bbox;return lon>=minLon&&lon<=maxLon&&lat>=minLat&&lat<=maxLat}if(model.countries?.length)return model.countries.includes(country);return true}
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
 if(Number.isFinite(precipitation)&&Number.isFinite(probability)){const signal=reconcileForecastPrecipitation(precipitation,probability,codeValue,undefined,{rain,showers,snowfall,leadHours});return{precipitation:signal.precipitation,rain:Number.isFinite(rain)?signal.rain:NaN,showers:Number.isFinite(showers)?signal.showers:NaN,snowfall:Number.isFinite(snowfall)?signal.snowfall:NaN,probability:signal.probability,code:signal.code}}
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
// Parsing and inspecting the ~1.3 MB index is the same work for every point of
// one run. The SHA-256 of the fetched bytes is still checked on every call.
let admittedManifest=null;
async function admitPagedFastManifest(manifestBytes,verifiedManifestSha256) {
 const original=asUint8Array(manifestBytes);
 fail(original.byteLength>3_000_000||!SHA.test(verifiedManifestSha256||''),'manifest not release SHA pinned');
 fail(await sha256hex(original)!==verifiedManifestSha256,'paged manifest not SHA admitted');
 if(admittedManifest?.sha!==verifiedManifestSha256){
  const manifest=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(original));
  admittedManifest={sha:verifiedManifestSha256,manifest,...inspect(manifest)};
 }
 return admittedManifest;
}
async function readAdmittedFastPoint({manifest,start,nx,ny},read,lookupGridIndex) {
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

return {sha256hex,admitPagedFastManifest,readAdmittedFastPoint};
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
  const admitted=await midNativeFastPagedReader.admitPagedFastManifest(bytes,trustedFast.sha),meta=admitted.manifest;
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
  const native=await midNativeFastPagedReader.readAdmittedFastPoint(admitted,read,offset/4);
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
 const trust=await dwdRucTrustedFastManifestSha(env);
 const provenFastEpoch=Date.parse(trust?.run?trust.run+'Z':'');
 const fastPoint=async olderEpoch=>{
  const fastPayload=await dwdRucNativeFastPagesPointPayload(lat,lon,env);
  if(!fastPayload)return null;
  const parsed=parseDwdRucPointPayload(fastPayload,model,'dwd_icon_d2_ruc_fast_pages');
  return parsed.successful&&(olderEpoch===null||Date.parse(parsed.initialisationTime||'')>olderEpoch)?
   {...parsed,rapid:fastPayload.rapid,adapter:'MID_DWD_RUC_FAST_PAGES',provider:'DWD ICON-D2-RUC · geprüfte native 0–6h-Fast-Lane'}:null;
 };
 // A proven newer Fast run replaces the whole static point. Read it first, so
 // that the ten static products are decoded only when Fast is not usable.
 let fastTried=false;
 if(!full&&Number.isFinite(provenFastEpoch)){
  const staticEpoch=Date.parse((await dwdRucStaticLatest(env))?.meta?.run+'Z');
  if(provenFastEpoch>staticEpoch){
   fastTried=true;
   const fast=await fastPoint(staticEpoch);
   if(fast)return fast;
  }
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
 const fullEpoch=Date.parse(full?.initialisationTime||'');
 if(trust&&!fastTried&&(!full||!Number.isFinite(fullEpoch)||!Number.isFinite(provenFastEpoch)||provenFastEpoch>fullEpoch)){
  const fast=await fastPoint(full?fullEpoch:null);
  if(fast)return fast;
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
function applyRucRapidUpdateWeatherHours(weatherHours,successful,mosmix,rucEps){const ruc=successful.find(result=>result.id==='icon_d2_ruc'&&result.successful&&result.hours?.length);if(!ruc)return weatherHours;const now=Date.now(),window=rucSourceWindow(ruc);if(!rucWindowFresh(window,now))return weatherHours;const mosmixQuality=clamp(number(mosmix?.quality)??0,0,1),epsWindow=rucEps?.successful?rucSourceWindow(rucEps):null,epsReady=rucWindowFresh(epsWindow,now);return weatherHours.map(hour=>{const leadHours=(hour.epoch-window.initialisationEpoch)/3600000;if(hour.epoch<now-.5*3600000||leadHours<0||leadHours>27||hour.epoch>window.maxEpoch)return hour;const rapid=forecastHourAt(ruc,hour.epoch),weight=rapid?rucRapidWeight(leadHours,rapid):0;if(!rapid||weight<=0)return hour;const mosmixHour=mosmix?.successful?forecastHourAt(mosmix,hour.epoch):undefined,rucEpsHour=epsReady&&hour.epoch>=epsWindow.initialisationEpoch&&hour.epoch<=epsWindow.maxEpoch?forecastHourAt(rucEps,hour.epoch):undefined,precipConsensus=rucPrecipitationConsensus(leadHours,hour,rapid,mosmixHour,rucEpsHour,mosmixHour?.fieldQuality?.precipitation??mosmixQuality),precipitation=precipConsensus.amount,probability=clamp(number(hour.probability)??0,0,100),cloud=clamp(blendRapidValue(hour.cloud,rapid.cloud,weight,45),0,100),lowCloud=clamp(blendRapidValue(hour.lowCloud,rapid.lowCloud,weight,45),0,100),humidity=clamp(blendRapidValue(hour.humidity,rapid.humidity,weight,25),0,100),cape=Math.max(0,blendRapidValue(hour.cape,rapid.cape,weight,1200)),convectiveInhibition=Math.max(0,blendRapidValue(hour.convectiveInhibition,rapid.convectiveInhibition,weight,180)),temperature=blendRapidValue(hour.temperature,rapid.temperature,weight*.7,3),dewPoint=blendRapidValue(hour.dewPoint,rapid.dewPoint,weight*.65,4),pressure=blendRapidValue(hour.pressure,rapid.pressure,weight*.45,6),wind=Math.max(0,blendRapidValue(hour.wind,rapid.wind,weight*.65,8)),gust=Math.max(0,blendRapidValue(hour.gust,rapid.gust,weight*.65,12)),direction=Number.isFinite(number(rapid.direction))?rapid.direction:hour.direction,baseRain=Math.max(0,number(hour.rain)??0),baseShowers=Math.max(0,number(hour.showers)??0),baseSnowfall=Math.max(0,number(hour.snowfall)??0),componentTotal=componentWaterEquivalent(baseRain,baseShowers,baseSnowfall),componentScale=componentTotal>.001?precipitation/componentTotal:0,rain=componentTotal>.001?baseRain*componentScale:precipitation>.001&&![80,81,82,83,84,85,86,95,96,97,99].includes(Math.round(number(hour.code)??0))&&temperature>1?precipitation:0,showers=componentTotal>.001?baseShowers*componentScale:precipitation>.001&&[80,81,82,83,84,95,96,97,99].includes(Math.round(number(hour.code)??0))?precipitation:0,snowfall=componentTotal>.001?baseSnowfall*componentScale:precipitation>.001&&(temperature<=1||[71,73,75,77,85,86].includes(Math.round(number(hour.code)??0)))?precipitation*SNOWFALL_CM_PER_MM:0,signal=reconcileForecastPrecipitation(precipitation,probability,hour.code,cloud,{rain,showers,snowfall,lowCloud,humidity,cape,liftedIndex:hour.liftedIndex,convectiveInhibition,sunshineDuration:hour.sunshineDuration,isDay:hour.isDay,leadHours}),code=rapidForecastWeatherCode(signal.code,rapid.code);return{...hour,baseTemperature:hour.temperature,temperature,dewPoint,pressure,wind,gust,direction,precipitation:signal.precipitation,rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall,probability:signal.probability,code,cloud,lowCloud,humidity,cape,convectiveInhibition,sourceId:'icon_d2_ruc',sourceLabel:'MID-Kurzfristfusion · DWD ICON-D2-RUC + Niederschlagskonsens',sourceFamily:'dwd-icon-ruc',sourceRole:'rapid-update',rucApplied:true,rucWeight:Number(weight.toFixed(3)),rucPrecipitationWeight:Number(precipConsensus.rapidWeight.toFixed(3)),rucPrecipitationSupport:Number(precipConsensus.support.toFixed(3)),rucPrecipitationOvershootRatio:Number(precipConsensus.overshootRatio.toFixed(3)),rucEpsUpperTailPenalty:Number(precipConsensus.epsUpperTailPenalty.toFixed(3)),localPrecipitationReferenceMm:Number(precipConsensus.localReference.toFixed(3)),basePrecipitationMm:Number(precipConsensus.anchorAmount.toFixed(3)),rucRawPrecipitationMm:Number(precipConsensus.rapidAmount.toFixed(3)),mosmixPrecipitationMm:Number.isFinite(precipConsensus.mosmixAmount)?Number(precipConsensus.mosmixAmount.toFixed(3)):undefined,mosmixPrecipitationWeight:Number(precipConsensus.mosmixWeight.toFixed(3)),rucEpsProbability:Number.isFinite(precipConsensus.epsProbability)?Number(precipConsensus.epsProbability.toFixed(1)):undefined,rucEpsSignificantProbability:Number.isFinite(precipConsensus.epsSignificantProbability)?Number(precipConsensus.epsSignificantProbability.toFixed(1)):undefined,rucEpsQ75Mm:Number.isFinite(precipConsensus.epsQ75Mm)?Number(precipConsensus.epsQ75Mm.toFixed(2)):undefined}})}
function applyRucEpsProbabilityHours(weatherHours,rucEps){if(!rucEps?.successful||!rucEps.hours?.length)return weatherHours;const now=Date.now(),window=rucSourceWindow(rucEps);if(!rucWindowFresh(window,now))return weatherHours;return weatherHours.map(hour=>{const lead=(hour.epoch-window.initialisationEpoch)/3600000;if(hour.epoch<now-.5*3600000||lead<0||lead>27||hour.epoch>window.maxEpoch)return hour;const best=forecastHourAt(rucEps,hour.epoch);if(!best)return hour;const weight=lead<=3?.68:lead<=6?.58:lead<=10?.46:lead<=14?.34:rucLeadTransition(lead,14,27,.34,0);if(weight<=0)return hour;const probability=clamp(blendRapidValue(hour.probability,best.probability,weight,35),0,100),signal=reconcileForecastPrecipitation(hour.precipitation,probability,hour.code,hour.cloud,{rain:hour.rain,showers:hour.showers,snowfall:hour.snowfall,lowCloud:hour.lowCloud,humidity:hour.humidity,cape:hour.cape,liftedIndex:hour.liftedIndex,convectiveInhibition:hour.convectiveInhibition,sunshineDuration:hour.sunshineDuration,isDay:hour.isDay,leadHours:lead});return{...hour,precipitation:signal.precipitation,rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall,probability:signal.probability,code:signal.code,sourceLabel:hour.rucApplied?'MID-Kurzfristfusion · DWD ICON-D2-RUC/RUC-EPS + Niederschlagskonsens':hour.sourceLabel,rucEpsApplied:true,rucEpsWeight:Number(weight.toFixed(3)),rucEpsMemberCount:best.memberCount||rucEps.memberCount||0,rucEpsSignificantProbability:Number.isFinite(number(best.significantProbability))?Number(number(best.significantProbability).toFixed(1)):undefined,rucEpsQ75Mm:Number.isFinite(number(best.q75Mm))?Number(number(best.q75Mm).toFixed(2)):undefined}})}

async function fetchForecastFusionModel(model,lat,lon,elevation,env,refresh=false){
 if(model.retired||model.id==='geosphere_arome'||model.apiIds?.includes('geosphere_arome_austria'))return{...model,successful:false,reason:model.retiredReason||'GeoSphere AROME seit 04.11.2026 eingestellt.',days:[],hours:[]};
 let lastError='nicht verfügbar',transient=false;
 if(model.id==='icon_d2_ruc'){try{const adapted=await fetchDwdRucPointAdapter(model,lat,lon,elevation,env);if(adapted?.successful)return adapted;if(adapted?.reason)lastError=adapted.reason}catch(error){lastError='Wetterquelle vorübergehend nicht verfügbar.'}return{...model,successful:false,reason:lastError,days:[],hours:[]}}
 for(const apiId of model.apiIds){
  if(model.optionalCapability&&forecastCapabilityBlocked(apiId)){lastError=`${apiId}: Capability derzeit nicht verfügbar`;continue}
  const rapidHours=model.rapidUpdate&&Number.isFinite(Number(model.maxHours))?Math.max(1,Math.min(14,Math.floor(Number(model.maxHours)))):null,query=new URLSearchParams({latitude:String(lat),longitude:String(lon),timezone:rapidHours?'GMT':'auto',models:apiId,hourly:FORECAST_FUSION_HOURLY,wind_speed_unit:'kn',temperature_unit:'celsius',precipitation_unit:'mm',cell_selection:'land'});if(rapidHours)query.set('forecast_hours',String(rapidHours));else{query.set('forecast_days',String(Math.min(14,Math.ceil(model.maxDays||14))));query.set('daily',FORECAST_FUSION_DAILY)}if(Number.isFinite(elevation))query.set('elevation',String(clamp(elevation,-500,9000)));
  try{
   const response=await fetchWithDeadline(`${OPEN_METEO_FORECAST}?${query}`,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`,...(refresh?{'Cache-Control':'no-cache'}:{})},cf:refresh?{cacheEverything:false}:{cacheTtl:1200,cacheEverything:true}},15500),body=await response.text();let payload={};try{payload=JSON.parse(body)}catch{}
   if(!response.ok||payload?.error){transient=response.status===429||response.status>=500;lastError=String(payload?.reason||payload?.error||`HTTP ${response.status}`);if(model.optionalCapability)rememberUnsupportedForecastModel(apiId,lastError);if(response.status===429)break;continue}
   if(!payload?.daily?.time?.length){lastError='keine Tagesdaten';continue}
   // A retry must retain the same meteorological fields as a named batch response.
   const result=parseForecastFusionModelPayload(payload,model,apiId,false);
   // An answer without usable values must not hide the next id of the same model.
   if(!result.successful){lastError=result.reason||lastError;continue}
   const hours=result.hours;
   return{...result,weatherBundleReady:hours.length>=12&&hours.filter(row=>Number.isFinite(row.cloud)&&Number.isFinite(row.probability)&&fusionPrecipitationBundleComplete(row)).length>=12};
  }catch(error){transient=true;lastError='Wetterquelle vorübergehend nicht verfügbar.'}
 }
 return{...model,successful:false,transient,reason:lastError,days:[],hours:[]};
}
function normalizedModelSuffix(value){return String(value||'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'')}
function forecastModelSeriesEntry(section,variable,model,allowPlain=false){
 if(!section||typeof section!=='object')return undefined;
 // UWC-West models share related physics, not interchangeable response ownership.
 if(['dmi_harmonie','knmi_harmonie','knmi_harmonie_europe'].includes(model.id)){
  const requested=model.apiId||model.apiIds?.[0];
  if(!requested||!model.apiIds?.includes(requested))return undefined;
  if(allowPlain&&Array.isArray(section[variable]))return{key:variable,values:section[variable]};
  const key=variable+'_'+requested;return Array.isArray(section[key])?{key,values:section[key]}:undefined;
 }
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
 const hours=hourTimes.map((time,index)=>{const epoch=rucHourlyEpoch(time,offsetSeconds),rawPrecipitation=fusionHourlyAmount(at(h.precipitation,index)),probability=fusionHourlyProbability(at(h.probability,index)),cloud=number(at(h.cloud,index)),sunshine=fusionNullableSunshine(at(h.sunshine,index),3600);if(!Number.isFinite(epoch)||(!model.anchor&&!Number.isFinite(probability))||(suffixed&&!Number.isFinite(cloud)))return null;const rain=fusionHourlyAmount(at(h.rain,index)),showers=fusionHourlyAmount(at(h.showers,index)),snowfall=fusionHourlyAmount(at(h.snowfall,index)),lowCloud=number(at(h.lowCloud,index)),humidity=number(at(h.humidity,index)),cape=Math.max(0,number(at(h.cape,index))??0),liftedIndex=number(at(h.liftedIndex,index)),convectiveInhibition=number(at(h.convectiveInhibition,index)),isDay=number(at(h.isDay,index))===1,signal=!Number.isFinite(probability)||!Number.isFinite(rawPrecipitation)?{precipitation:rawPrecipitation,probability,rain,showers,snowfall,code:number(at(h.code,index))}:reconcileForecastPrecipitation(rawPrecipitation,probability,at(h.code,index),cloud,{rain,showers,snowfall,lowCloud,humidity,cape,liftedIndex,convectiveInhibition,sunshineDuration:sunshine,isDay,leadHours:(epoch-Date.now())/3600000}),temperature=nativeWidgetTemperatureValue(at(h.temperature,index))??NaN,dewPoint=number(at(h.dewPoint,index)),pressure=number(at(h.pressure,index)),wind=nativeWidgetWindValue(at(h.wind,index))??NaN,gust=nativeWidgetWindValue(at(h.gust,index))??NaN,direction=nativeWidgetWindDirection(at(h.direction,index))??NaN;return{time:String(time),epoch,temperature,dewPoint,pressure,wind,gust,direction:Number.isFinite(direction)?((direction%360)+360)%360:NaN,precipitation:Number.isFinite(rawPrecipitation)?signal.precipitation:NaN,rain:Number.isFinite(rain)?signal.rain:NaN,showers:Number.isFinite(showers)?signal.showers:NaN,snowfall:Number.isFinite(snowfall)?signal.snowfall:NaN,probability:signal.probability,code:signal.code,cloud:Number.isFinite(cloud)?clamp(cloud,0,100):NaN,lowCloud,humidity,cape,liftedIndex,convectiveInhibition,sunshineDuration:sunshine,isDay}}).filter(Boolean);
 const days=dates.map((date,index)=>{const precipitationHours=fusionHourlyAmount(at(d.precipitationHours,index)),leadHours=(index+.5)*24,signal=fusionDailyPrecipitation(at(d.precipitation,index),at(d.probability,index),at(d.code,index),at(d.rain,index),at(d.showers,index),at(d.snowfall,index),leadHours),direction=nativeWidgetWindDirection(at(d.direction,index))??NaN;return{date:String(date),code:signal.code,max:nativeWidgetTemperatureValue(at(d.max,index))??NaN,min:nativeWidgetTemperatureValue(at(d.min,index))??NaN,precipitation:signal.precipitation,rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall,precipitationHours,probability:signal.probability,wind:nativeWidgetWindValue(at(d.wind,index))??NaN,gust:nativeWidgetWindValue(at(d.gust,index))??NaN,direction:Number.isFinite(direction)?((direction%360)+360)%360:NaN,sunshineDuration:fusionNullableSunshine(at(d.sunshine,index))}}).filter(day=>day.date&&[day.max,day.min].some(Number.isFinite));
 const successful=days.length>=1||model.id==='icon_d2_ruc'&&hours.length>=6;return{...model,apiId,successful,weatherBundleReady:hours.length>=6&&hours.filter(row=>Number.isFinite(row.cloud)&&Number.isFinite(row.probability)&&fusionPrecipitationBundleComplete(row)).length>=6,reason:successful?undefined:'keine verwertbaren Tages-/Stundendaten',timezone:String(payload?.timezone||'UTC'),days,hours,multiModelSuffixes:suffixed,suffixFields:[...suffixFields]};
}
async function fetchForecastFusionModels(models,lat,lon,elevation,env,refresh=false){
 // Direkte Quellen (insbesondere DWD ICON-D2-RUC) und optionale Modell-Capabilities
 // werden nie in die gemeinsame Open-Meteo-Anfrage gemischt. Ein nicht von Open-Meteo
 // bereitgestellter Modellpfad darf den Multi-Model-Request weder verzögern noch blockieren.
 models=models.filter(model=>!model.retired&&model.id!=='geosphere_arome');
 const batchModels=models.filter(model=>!model.directOnly&&!model.optionalCapability),requested=batchModels.map(model=>({...model,apiId:model.apiIds?.[0]||model.id}));let parsed=[];
 if(requested.length){const query=new URLSearchParams({latitude:String(lat),longitude:String(lon),timezone:'auto',forecast_days:'14',models:requested.map(model=>model.apiId).join(','),daily:FORECAST_FUSION_DAILY,hourly:FORECAST_FUSION_HOURLY,wind_speed_unit:'kn',temperature_unit:'celsius',precipitation_unit:'mm',cell_selection:'land'});if(Number.isFinite(elevation))query.set('elevation',String(clamp(elevation,-500,9000)));
  // A short concurrency limit is waited out once. An exhausted quota is not answered with one request per
  // model: that would empty the next window as well. Only the lead forecast is then fetched on its own.
  for(const started=Date.now(),retry=[true];;){let limited=false;
   try{const response=await fetchWithDeadline(`${OPEN_METEO_FORECAST}?${query}`,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`,...(refresh?{'Cache-Control':'no-cache'}:{})},cf:refresh?{cacheEverything:false}:{cacheTtl:1200,cacheEverything:true}},19000),body=await response.text();let payload={};try{payload=JSON.parse(body)}catch{}
    limited=response.status===429;
    if(response.ok&&!payload?.error){
     // One coordinate per request. Never assign anonymous locations to models by array index.
     const point=Array.isArray(payload)?(payload.length===1?payload[0]:null):payload;
     if(point&&!point.error)parsed=requested.map(model=>parseForecastFusionModelPayload(point,model,model.apiId,requested.length>1));
    }}catch{}
   if(!limited)break;
   const wait=(openMeteoQuotaCooldownByOrigin.get(new URL(OPEN_METEO_FORECAST).origin)||0)-Date.now()+50;
   if(retry.pop()&&wait<=8100&&Date.now()-started<3000){await new Promise(resolve=>setTimeout(resolve,Math.max(0,wait)));continue}
   parsed=models.filter(model=>!model.anchor&&!model.directOnly).map(model=>({...model,successful:false,transient:true,reason:'Abrufkontingent vorübergehend erschöpft.',days:[],hours:[]}));break;
  }}
 const byId=new Map(parsed.map(result=>[result.id,result])),missing=models.filter(model=>!byId.get(model.id)?.successful&&!byId.get(model.id)?.transient),fallback=missing.length?await mapConcurrent(missing,3,model=>fetchForecastFusionModel(model,lat,lon,elevation,env,refresh)):[];for(const result of fallback)byId.set(result.id,result);const successful=[...byId.values()].filter(result=>result?.successful&&!result.anchor),freshnessRows=await mapConcurrent(successful,6,async result=>({id:result.id,...await forecastFusionFreshness(result)}));for(const meta of freshnessRows){const row=byId.get(meta.id);if(row)byId.set(meta.id,{...row,runFreshness:meta.factor,initialisationTime:row.initialisationTime||meta.initialisationTime,availabilityTime:row.availabilityTime||meta.availabilityTime})}// AROME is isolated from the shared MultiDomains request so an eventual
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
function fusionHorizonEligible(model,horizon){const leadHours=Math.max(0,horizon*24),hardHours=Number(model.maxHours),maxHours=Number.isFinite(hardHours)&&hardHours>0?hardHours:Math.max(24,(Number(model.maxDays)||1)*24);return leadHours<=maxHours+3}
function independentFusionRows(rows,horizon){
 const groups=new Map(),anchor=[];
 for(const row of rows){if(row.model?.anchor){anchor.push(row);continue}if(row.model?.consensusRole==='postprocessing'||!fusionHorizonEligible(row.model,horizon))continue;const group=row.model?.independenceGroup||row.model?.family||row.family||row.model?.id,items=groups.get(group)||[];items.push(row);groups.set(group,items)}
 const selected=[...anchor];for(const[group,items]of groups){const families=new Map();for(const row of items){const family=row.model?.family||row.model?.id,current=families.get(family);if(!current||row.weight>current.weight||(row.weight===current.weight&&(row.model?.resolutionKm||99)<(current.model?.resolutionKm||99)))families.set(family,row)}const representatives=[...families.values()],budget=Math.max(...representatives.map(row=>row.weight)),total=representatives.reduce((sum,row)=>sum+Math.max(0,row.weight),0)||1;for(const row of representatives)selected.push({...row,independenceGroup:group,groupBudget:budget,rawWeight:row.weight,weight:budget*Math.max(0,row.weight)/total})}return selected
}
function fusionConfidence(families,tempSpread,precipValues,horizon){const wet=precipValues.filter(value=>value>=.2).length,dry=precipValues.length-wet,wetAgreement=precipValues.length?Math.max(wet,dry)/precipValues.length:.5;const spreadScore=clamp(100-tempSpread*21,22,100),familyScore=clamp((families-1)*23,20,92),horizonPenalty=Math.max(0,horizon-7)*2.3;return Math.round(clamp(familyScore*.46+spreadScore*.34+wetAgreement*100*.2-horizonPenalty,0,100))}
function safeFusionValue(anchor,consensus,strength,cap){if(!Number.isFinite(consensus))return anchor;return anchor+clamp(consensus-anchor,-cap,cap)*strength}
function forecastHourAt(result,epoch){return result?.hours?.find(row=>row.epoch===epoch)}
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
 // Bewölkung am Stundenende widerlegt keine Sonnensumme der vorangegangenen Stunde.
 if(isDay&&[51,53,55,61,63,65].includes(code)&&precipitation>=.1&&sunshine>=2400&&cloud<45&&(Number.isFinite(lowCloud)?lowCloud<35:true)&&showers<.05&&cape<180)issues.push('stratiformer Regen ohne tragfähige Bewölkung');
 if([0,1].includes(code)&&cloud>=88)issues.push('Himmelszustand widerspricht Bewölkung');if(code===3&&cloud<=15&&sunshine>=2400)issues.push('Bedeckt-Code widerspricht Sonnenschein');
 return issues;
}
function weatherRepairDistance(anchor,candidate,rank){const phase=value=>FORECAST_PRECIPITATION_CODES.has(Math.round(number(value)||0))?1:0;return rank*2+Math.abs((number(candidate.cloud)??50)-(number(anchor.cloud)??50))/25+Math.abs((number(candidate.probability)??0)-(number(anchor.probability)??0))/30+Math.abs((number(candidate.sunshineDuration)??0)-(number(anchor.sunshineDuration)??0))/1800+Math.abs((number(candidate.precipitation)??0)-(number(anchor.precipitation)??0))*2+Math.abs(phase(candidate.code)-phase(anchor.code))*1.5}
// Ein Ersatz enthält Stundensummen. Nur dasselbe Intervallende ist zulässig.
function selectWeatherRepair(successful,anchor,epoch,country){const leadHours=(epoch-Date.now())/3600000,candidates=[];for(const[result,rank]of repairAuthorityCandidates(successful,leadHours,country).map((result,index)=>[result,index])){const hour=forecastHourAt(result,epoch);if(!hour||weatherBundleIssues(hour).length)continue;candidates.push({result,hour,score:weatherRepairDistance(anchor,hour,rank)})}return candidates.sort((a,b)=>a.score-b.score)[0]}
// Open-Meteo kennt gefrierenden Niederschlag nur bei Modellen mit eigenem Feld. Allen anderen fehlt der Code:
// Ihr „Regen“ bei Frost widerlegt das Glatteissignal der Basisstunde nicht.
const FREEZING_CODE_MODELS=new Set(['icon_d2','icon_eu','icon_global','italiameteo_icon2i','geosphere_arome','gfs','hrrr','nam']);
function repairKeepsFreezingCode(anchor,repair){return[56,57,66,67].includes(anchor?.code)&&!FREEZING_CODE_MODELS.has(repair.result.id)&&[51,53,55,61,63,65,80,81,82].includes(repair.hour.code)&&repair.hour.precipitation>=.1&&repair.hour.temperature<3}
function coherentWeatherHours(successful,anchorResult,country){return(anchorResult?.hours??[]).map(anchor=>{const issues=weatherBundleIssues(anchor),repair=issues.length?selectWeatherRepair(successful,anchor,anchor.epoch,country):undefined,source=repair?.result??anchorResult,hour=repair?.hour??anchor,repaired=Boolean(repair),keepsFreezing=repaired&&repairKeepsFreezingCode(anchor,repair);return{time:hour.time,epoch:hour.epoch,temperature:hour.temperature,dewPoint:hour.dewPoint,pressure:hour.pressure,wind:hour.wind,gust:hour.gust,direction:hour.direction,precipitation:hour.precipitation,rain:hour.rain,showers:hour.showers,snowfall:hour.snowfall,probability:hour.probability,code:keepsFreezing?anchor.code:hour.code,baseProbability:anchor.probability,baseCode:anchor.code,cloud:hour.cloud,lowCloud:hour.lowCloud,humidity:hour.humidity,cape:hour.cape,liftedIndex:hour.liftedIndex,convectiveInhibition:hour.convectiveInhibition,sunshineDuration:hour.sunshineDuration,isDay:hour.isDay,sourceId:source.id,sourceLabel:repaired?`${source.label} · Best-Match-Reparatur`:source.label,sourceFamily:source.family,sourceRole:repaired?'repair':'best-match',repairReason:repaired?[...issues,...(keepsFreezing?['Glatteissignal der Basisstunde erhalten']:[])].join('; '):undefined,originalSourceId:'best_match',originalSourceLabel:'Open-Meteo Best Match'}}).filter(hour=>Number.isFinite(hour.epoch)&&Number.isFinite(hour.probability)&&fusionPrecipitationBundleComplete(hour))}

// Partial Best Match hours are available for field-wise fallback only. Never
// admit them to coherent exchanges, rapid/EPS corrections or source counts.
function weatherFallbackHours(anchor,complete){
 const rows=anchor?.hours;
 if(!rows?.length||rows.length===complete.length)return;
 const published=new Set(complete.map(row=>row.epoch)),partial=[];
 for(const row of rows){
  if(!Number.isFinite(row.epoch)||published.has(row.epoch))continue;
  const precipitationAvailable=Number.isFinite(row.precipitation),probabilityAvailable=Number.isFinite(row.probability);
  partial.push({...row,sourceId:anchor.id,sourceLabel:anchor.label,sourceFamily:anchor.family,sourceRole:'partial',
   precipitationAvailable,probabilityAvailable,precipitationComponentsAvailable:{rain:Number.isFinite(row.rain),showers:Number.isFinite(row.showers),snowfall:Number.isFinite(row.snowfall)}});
 }
 return partial.length?partial:undefined;
}
async function forecastFusionResponse(url,env){
 const lat=number(url.searchParams.get('lat')),lon=number(url.searchParams.get('lon')),elevation=number(url.searchParams.get('elevation')),country=directCountryCode(url.searchParams.get('country')),refresh=url.searchParams.get('refresh')==='1';
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return json({schema:'mid.forecast-fusion.v1',version:9,active:false,error:'gültige lat/lon erforderlich',sources:[],days:[],modelDays:[],hours:[],weatherHours:[]},400,{'cache-control':'no-store'});
 const selected=forecastFusionSelection(lat,lon,country),[modelFetch,mosmix,rucEps]=await Promise.all([fetchForecastFusionModels(selected,lat,lon,elevation,env,refresh),fetchMosmixForecast(lat,lon,elevation,country,refresh),fusionModelApplies({bbox:[-3.85,43.18,20.22,58.05]},lat,lon,country)?fetchDwdRucEpsProbabilityAdapter(lat,lon,elevation,env):Promise.resolve({successful:false,configured:false,hours:[],reason:'außerhalb ICON-D2-RUC'})]),results=modelFetch.results,successful=results.filter(result=>result.successful),anchorResult=successful.find(result=>result.anchor),anchorDays=anchorResult?.days??[],baseWeatherHours=coherentWeatherHours(successful,anchorResult,country),rucWeatherHours=applyRucRapidUpdateWeatherHours(baseWeatherHours,successful,mosmix,rucEps),rucSpecialistHours=applyRucSpecialistHourly(rucWeatherHours,successful),weatherHours=applyRucEpsProbabilityHours(rucSpecialistHours,rucEps),rapidMinutes15=rucRapidMinute15Rows(successful);
 const transientGaps=results.filter(result=>result.transient).length,degraded=transientGaps*4>results.length||!anchorResult&&transientGaps>0,sources=results.map(result=>({id:result.id,label:result.label,family:result.family,independenceGroup:result.independenceGroup||result.family,precipitationProbabilitySource:result.precipitationProbabilitySource,precipitationProbabilityIndependenceGroup:result.precipitationProbabilityIndependenceGroup,weatherRepairEligible:result.weatherRepairEligible!==false,consensusRole:result.consensusRole==='postprocessing'?'postprocessing':result.anchor?'diagnostic':'independent',tier:result.tier,provider:result.provider,successful:Boolean(result.successful),reason:result.successful?undefined:result.reason,rapidUpdate:Boolean(result.rapidUpdate),updateHours:Number(result.updateHours)||undefined,resolutionKm:Number(result.resolutionKm)||undefined,maxHours:Number(result.maxHours)||undefined,runFreshness:Number(result.runFreshness)||undefined,initialisationTime:result.initialisationTime,availabilityTime:result.availabilityTime}));
 if(rucEps.configured||rucEps.successful)sources.push({id:'icon_d2_ruc_eps',label:'DWD ICON-D2-RUC-EPS',family:'dwd-icon-ruc',independenceGroup:'dwd-icon',consensusRole:'diagnostic',tier:1,provider:'DWD',successful:Boolean(rucEps.successful),reason:rucEps.successful?undefined:rucEps.reason,rapidUpdate:true,updateHours:1,resolutionKm:2,maxHours:rucEps.maxHours,initialisationTime:rucEps.initialisationTime,availabilityTime:rucEps.availabilityTime});
 if(mosmix.considered)sources.push({id:'dwd_mosmix',label:'DWD MOSMIX-S/L',family:'mosmix-postprocessing',independenceGroup:'dwd-postprocessing',consensusRole:'postprocessing',tier:1,provider:'DWD Open Data via Bright Sky',successful:Boolean(mosmix.successful),reason:mosmix.successful?undefined:mosmix.reason,rapidUpdate:true,updateHours:1,maxHours:240,initialisationTime:mosmix.shortInitialisationTime,availabilityTime:mosmix.shortAvailabilityTime,runFreshness:mosmix.runFreshness});
 const mosmixPrecipitationCoverageHours=Array.isArray(mosmix.hours)?mosmix.hours.filter(hour=>Number.isFinite(number(hour?.precipitation))).length:0,mosmixMeta={available:Boolean(mosmix.successful),applied:false,quality:Number(mosmix.quality)||0,fieldFallbacks:mosmix.fieldFallbacks,stationId:mosmix.stationId,stationName:mosmix.stationName,distanceKm:mosmix.distanceKm,stationElevation:mosmix.stationElevation,elevationDifferenceM:mosmix.elevationDifferenceM,coverageHours:Array.isArray(mosmix.hours)?mosmix.hours.length:0,coverageDays:Array.isArray(mosmix.days)?mosmix.days.length:0,coverageUntil:mosmix.coverageUntil,initialisationTime:mosmix.shortInitialisationTime,availabilityTime:mosmix.shortAvailabilityTime,updateHours:1,runFreshness:mosmix.runFreshness,runMetaSource:mosmix.shortRunMetaSource,shortInitialisationTime:mosmix.shortInitialisationTime,shortAvailabilityTime:mosmix.shortAvailabilityTime,shortRunMetaSource:mosmix.shortRunMetaSource,longInitialisationTime:mosmix.longInitialisationTime,longAvailabilityTime:mosmix.longAvailabilityTime,longUpdateHours:6,longRunMetaSource:mosmix.longRunMetaSource,precipitationConsensusAvailable:mosmixPrecipitationCoverageHours>0,precipitationCoverageHours:mosmixPrecipitationCoverageHours,source:'DWD MOSMIX via Bright Sky'};
 if(!anchorDays.length){const inactiveSources=sources.map(source=>({...source,usedInCanonical:false,usedDays:0,usedHours:0,usageDetail:source.successful?'Lauf geladen und geprüft, wegen fehlender Leitprognose aber nicht übernommen.':'Lauf für diesen Prognosestand nicht geladen.'}));return json({schema:'mid.forecast-fusion.v1',version:9,generatedAt:new Date().toISOString(),active:false,summary:'Mehrquellen-Prognose derzeit nicht verfügbar.',strategy:'Best Match bleibt unverändert.',timezone:anchorResult?.timezone||'UTC',sources:inactiveSources,days:[],modelDays:[],hours:mosmix.successful?mosmix.hours:[],weatherHours:[],rapidMinutes15:[],mosmix:mosmixMeta,error:'Best-Match-Anker fehlt.',degraded:degraded||undefined},200,{'cache-control':refresh?'no-store':degraded?'public, max-age=60':'public, max-age=300, stale-while-revalidate=1800'});}
 // Optional day fields stay absent on the wire so clients can retain a valid local value.
 const optionalDayValue=(value,digits=2)=>Number.isFinite(value)?Number(value.toFixed(digits)):undefined;
 const rows=anchorDays.map((anchor,index)=>{
  const horizon=index+1,regime=fusionWeatherRegime(anchor),context={lat,lon,country,regime},available=successful.filter(result=>result.days.some(day=>day.date===anchor.date)),rawRows=available.map(result=>{const day=result.days.find(item=>item.date===anchor.date),factors=fusionWeightFactors(result,horizon,context);return day?{model:result,family:result.family,independenceGroup:result.independenceGroup||result.family,weight:factors.weight,factors,day}:null}).filter(Boolean),fieldRows=field=>independentFusionRows(rawRows.filter(row=>Number.isFinite(row.day[field])),horizon),weightedRows=fieldRows('max'),windRows=fieldRows('wind'),gustRows=fieldRows('gust'),nonAnchor=weightedRows.filter(row=>!row.model.anchor),families=new Set(nonAnchor.map(row=>row.independenceGroup)).size,tempSpread=fusionSpread(nonAnchor.map(row=>(row.day.max+row.day.min)/2)),precipValues=nonAnchor.map(row=>row.day.precipitation).filter(Number.isFinite),confidence=fusionConfidence(families,tempSpread,precipValues,horizon),confidenceLabel=confidence>=72?'high':confidence>=52?'medium':'low',horizonStrength=horizon<=2?.5:horizon<=7?.58:.38,strength=families>=2&&confidence>=45?clamp(horizonStrength*(confidence/82),.16,.68):0,groupsOf=rows=>new Set(rows.filter(row=>!row.model.anchor).map(row=>row.independenceGroup)).size,/* Ein Modell ohne Feldwert verbraucht kein Gruppenbudget; eine einzelne Gruppe ist kein Vergleich. */consensus=(field,rows)=>groupsOf(rows)<2?NaN:weightedConsensus(rows.map(row=>({value:row.day[field],weight:row.weight}))),share=(rows,id)=>{const own=rows.find(row=>row.model.id===id)?.weight||0,total=rows.reduce((sum,row)=>sum+(row.model.anchor?0:Math.max(0,row.weight)),0);return total>0?Number((100*own/total).toFixed(1)):0},weatherDay=anchor,weatherSource=anchorResult,totalWeight=nonAnchor.reduce((sum,row)=>sum+Math.max(0,row.weight),0)||1,weighting={date:anchor.date,horizonDays:horizon,regime,independentFamilies:families,contributors:nonAnchor.map(row=>({id:row.model.id,label:row.model.label,independenceGroup:row.independenceGroup,normalizedWeight:Number((100*Math.max(0,row.weight)/totalWeight).toFixed(1)),windWeight:share(windRows,row.model.id),gustWeight:share(gustRows,row.model.id),rawWeight:Number((row.rawWeight??row.weight).toFixed(3)),groupBudget:Number((row.groupBudget??row.weight).toFixed(3)),rapidUpdate:Boolean(row.model.rapidUpdate),tier:row.model.tier,resolutionKm:Number(row.model.resolutionKm)||undefined,factors:Object.fromEntries(Object.entries(row.factors||{}).filter(([key])=>key!=='weight').map(([key,value])=>[key,Number(Number(value).toFixed(3))]))}))};
  const maxConsensus=consensus('max',weightedRows),minConsensus=consensus('min',weightedRows),windConsensus=consensus('wind',windRows),gustConsensus=consensus('gust',gustRows),guardedStrength=confidence>=65&&families>=2?Math.min(.46,strength):0,initialMax=Math.abs(maxConsensus-anchor.max)>=1.4?safeFusionValue(anchor.max,maxConsensus,guardedStrength,horizon<=2?1.5:2):anchor.max,initialMin=Math.abs(minConsensus-anchor.min)>=1.2?safeFusionValue(anchor.min,minConsensus,guardedStrength,horizon<=2?1.4:1.8):anchor.min,initialWind=Math.abs(windConsensus-anchor.wind)>=3?Math.max(0,safeFusionValue(anchor.wind,windConsensus,guardedStrength,5)):anchor.wind,initialGust=Math.max(Number.isFinite(initialWind)?initialWind:0,Math.abs(gustConsensus-anchor.gust)>=4?safeFusionValue(anchor.gust,gustConsensus,guardedStrength,8):anchor.gust);
  // Eingeflossen ist ein Modell erst, wenn sein Feld einen Tageswert tatsächlich verändert hat.
  weighting.changed=[initialMax!==anchor.max||initialMin!==anchor.min?'temperature':'',initialWind!==anchor.wind?'wind':'',initialGust!==anchor.gust&&Number.isFinite(anchor.gust)?'gust':''].filter(Boolean);
  const contributors=[...new Set([...nonAnchor.map(row=>row.model.label),weatherSource?.label].filter(Boolean))],sunshineDuration=fusionNullableSunshine(weatherDay.sunshineDuration??anchor.sunshineDuration),baseRow={date:anchor.date,max:Number(initialMax.toFixed(2)),min:Number(initialMin.toFixed(2)),precipitation:Number(Math.max(0,weatherDay.precipitation).toFixed(2)),rain:optionalDayValue(weatherDay.rain),showers:optionalDayValue(weatherDay.showers),snowfall:optionalDayValue(weatherDay.snowfall),precipitationHours:optionalDayValue(weatherDay.precipitationHours,1),probability:Math.round(clamp(weatherDay.probability,0,100)),code:optionalDayValue(weatherDay.code,0),wind:Number(initialWind.toFixed(2)),gust:Number(initialGust.toFixed(2)),sunshineDuration:sunshineDuration==null?null:Math.round(sunshineDuration),weatherSourceId:weatherSource?.id||'best_match',weatherSourceLabel:weatherSource?.label||'Open-Meteo Best Match',confidence,confidenceLabel,strength:Number(strength.toFixed(3)),families,applied:guardedStrength>0,mosmixApplied:false,contributors};
  const mosmixDay=mosmix.successful?mosmix.days.find(day=>day.date===anchor.date):undefined,mosmixBase=horizon<=2?.52:horizon<=7?.42:0,mosmixStrength=mosmixDay&&confidence>=52?mosmixBase*clamp(Number(mosmixDay.quality)||0,0,1):0,mosmixApplied=mosmixStrength>=.12;
  const max=mosmixApplied?safeFusionValue(initialMax,mosmixDay.max,mosmixStrength,horizon<=2?1.6:2.2):initialMax,min=mosmixApplied?safeFusionValue(initialMin,mosmixDay.min,mosmixStrength,horizon<=2?1.5:2):initialMin,{wind,gust}=mosmixApplied?mosmixDailyWindCorrection(initialWind,initialGust,mosmixDay,mosmixStrength):{wind:initialWind,gust:initialGust};
  const finalRow={...baseRow,max:Number(max.toFixed(2)),min:Number(min.toFixed(2)),wind:Number(wind.toFixed(2)),gust:Number(gust.toFixed(2)),strength:Number(Math.max(guardedStrength,mosmixStrength).toFixed(3)),applied:baseRow.applied||mosmixApplied,mosmixApplied,contributors:[...contributors,...(mosmixApplied?['DWD MOSMIX (Temperatur/Wind)']:[])]};
  return{model:baseRow,final:finalRow,weighting}
 }),modelDays=rows.map(row=>row.model),days=rows.map(row=>row.final),weightingByDate=rows.map(row=>row.weighting),applied=days.filter(day=>day.applied),mosmixAppliedDays=days.filter(day=>day.mosmixApplied).length,repairedHours=weatherHours.filter(hour=>hour.sourceRole==='repair').length,rucAppliedHours=weatherHours.filter(hour=>hour.rucApplied).length,rucEpsAppliedHours=weatherHours.filter(hour=>hour.rucEpsApplied).length,mosmixPrecipitationAppliedHours=weatherHours.filter(hour=>Number(hour.mosmixPrecipitationWeight)>0).length,repairSources=[...new Set(weatherHours.filter(hour=>hour.sourceRole==='repair').map(hour=>hour.sourceLabel))],meanConfidence=applied.length?Math.round(applied.reduce((sum,day)=>sum+day.confidence,0)/applied.length):0,active=weatherHours.length>=18||applied.length>=1||mosmixAppliedDays>0;
 mosmixMeta.applied=mosmixAppliedDays>0;mosmixMeta.precipitationConsensusApplied=mosmixPrecipitationAppliedHours>0;
 const usedDaysById=new Map(),repairHoursById=new Map(),comparedDaysById=new Map();for(const{weighting}of rows)for(const contributor of weighting.contributors){const weight={temperature:contributor.normalizedWeight,wind:contributor.windWeight,gust:contributor.gustWeight};comparedDaysById.set(contributor.id,(comparedDaysById.get(contributor.id)||0)+1);if(weighting.changed.some(field=>weight[field]>0))usedDaysById.set(contributor.id,(usedDaysById.get(contributor.id)||0)+1)}for(const hour of weatherHours)if(hour.sourceRole==='repair'&&hour.sourceId)repairHoursById.set(hour.sourceId,(repairHoursById.get(hour.sourceId)||0)+1);
 const dayCount=value=>`${value} ${value===1?'Tag':'Tagen'}`,canonicalSources=sources.map(source=>{let usedDays=usedDaysById.get(source.id)||0,usedHours=repairHoursById.get(source.id)||0;if(source.id==='best_match'){usedDays=anchorDays.length;usedHours=weatherHours.filter(hour=>hour.sourceRole==='best-match').length}if(source.id==='icon_d2_ruc')usedHours=Math.max(usedHours,rucAppliedHours);if(source.id==='icon_d2_ruc_eps')usedHours=rucEpsAppliedHours;if(source.id==='dwd_mosmix'){usedDays=mosmixAppliedDays;usedHours=Math.max(usedHours,weatherHours.filter(hour=>Number(hour.mosmixPrecipitationWeight)>0).length)};const usedInCanonical=usedDays>0||usedHours>0;let usageDetail;if(source.id==='best_match'&&usedInCanonical)usageDetail=`Leitprognose · ${usedHours} h stündliche Basis · ${usedDays} Tage`;else if(source.id==='icon_d2_ruc'&&usedInCanonical)usageDetail=`Kurzfristgewichtung in ${usedHours} h`;else if(source.id==='icon_d2_ruc_eps'&&usedInCanonical)usageDetail=`Niederschlagswahrscheinlichkeit in ${usedHours} h gestützt`;else if(source.id==='dwd_mosmix'&&usedInCanonical)usageDetail=[usedDays?`Temperatur und Wind an ${dayCount(usedDays)} lokal angepasst`:'',usedHours?`RR1c-Niederschlagskonsens in ${usedHours} h`:''].filter(Boolean).join(' · ');else if(usedInCanonical)usageDetail=[usedHours?`${usedHours} h als stündliche Reparaturquelle`:'',usedDays?`Tageswerte an ${dayCount(usedDays)} angepasst`:'' ].filter(Boolean).join(' · ');else usageDetail=source.successful?comparedDaysById.has(source.id)?`Im Tagesvergleich an ${dayCount(comparedDaysById.get(source.id))} berücksichtigt, ohne einen Tageswert zu verändern.`:'Lauf geladen und geprüft, in diesem kanonischen Prognosestand aber nicht benötigt.':'Lauf für diesen Prognosestand nicht geladen.';return{...source,usedInCanonical,usedDays,usedHours,usageDetail}});
 return json({schema:'mid.forecast-fusion.v1',version:9,generatedAt:new Date().toISOString(),active,summary:`Best Match als Hauptprognose · ${weatherHours.length} geprüfte Modellstunden · ${rucAppliedHours} h RUC · ${rucEpsAppliedHours} h RUC-EPS · ${repairedHours} notwendige Bündelreparaturen${mosmixAppliedDays?` · MOSMIX lokal an ${mosmixAppliedDays} Tagen`:''}`,strategy:'Best Match bleibt die kohärente Basis; innerhalb des DWD-RUC-Gebiets kalibriert ICON-D2-RUC die kanonischen Stunden innerhalb der tatsächlichen nativen Laufabdeckung bis +27 h seit UTC-Initialisierung; die begrenzte MID-Heuristik gewichtet frühe Laufstunden am stärksten und läuft bis +27 h gegen null aus. Dies ist keine empirische Gütekalibrierung. Bei deutlich nasserem RUC wird die Mengenwirkung kontinuierlich gegen Best Match, DWD MOSMIX-RR1c und RUC-EPS gestützt; ein nasser RUC erhöht sein eigenes Niederschlagsgewicht nicht mehr. MOSMIX bleibt korreliertes DWD-Postprocessing und keine zusätzliche unabhängige Modellstimme. RUC-EPS stützt die Niederschlagswahrscheinlichkeit innerhalb seiner eigenen geprüften Laufabdeckung; native Rapid-Produkte bleiben auf +6 h und der Extremwetter-Ausblick auf +14 h begrenzt. Nur intern unvollständige Best-Match-Stunden werden als vollständiges Bündel repariert. Temperatur, Taupunkt, Druck und Wind bleiben eng begrenzt. Radar, beobachtete Blitze und Stationen bleiben nachgelagerte hyperlokale Korrekturen. Der Blitznachweis klassifiziert aktuelle Radar-/KONRAD3D-Zellen, sperrt aber keine numerische Gewitterprognose; Rapid-Konvektion wird aus mehreren physikalisch unabhängigen Zutaten statt aus einem Einzelparameter bewertet.',sources:canonicalSources,days,modelDays,hours:mosmix.successful?mosmix.hours:[],weatherHours,rapidMinutes15,weatherFallbackHours:weatherFallbackHours(anchorResult,weatherHours),mosmix:mosmixMeta,diagnostics:{bestMatchPreferred:true,repairedHours,rucAppliedHours,rucEpsAppliedHours,rucEpsMemberCount:rucEps.memberCount||0,mosmixPrecipitationAppliedHours,repairSources,multiModelSuffixes:Boolean(modelFetch.multiModelSuffixes),modelSuffixes:modelFetch.modelSuffixes||{},forceRefreshed:refresh,weightingByDate,independenceBudget:'one-budget-per-independence-group',localSkillStage:'weather-twin-on-device'},degraded:degraded||undefined,timezone:anchorResult?.timezone||'UTC'},200,{'cache-control':refresh?'no-store':degraded?'public, max-age=60':'public, max-age=1200, stale-while-revalidate=21600'});
}

/* Eine fertige Punktprognose kostet viel Rechenzeit und gilt laut Antwort 20 Minuten. Sie wird höchstens zehn Minuten
 * vorgehalten: im Speicher der Instanz und im Edge-Cache. Das Alter zählt bei der restlichen Gültigkeit mit;
 * refresh=1, no-store und Fehler werden nie gespeichert. */
const FORECAST_POINT_CACHE_SECONDS=600,FORECAST_POINT_MEMO_LIMIT=8,forecastPointMemo=new WeakMap();
function forecastPointCacheUrl(url){
 const value=key=>number(url.searchParams.get(key)),lat=value('lat'),lon=value('lon'),elevation=value('elevation');
 if(lat===undefined||lon===undefined||url.searchParams.get('refresh')==='1')return null;
 return new URL('/__mid-cache/forecast-point-v1/'+encodeURIComponent([WORKER_VERSION,url.searchParams.get('mode'),lat.toFixed(5),lon.toFixed(5),elevation??'',directCountryCode(url.searchParams.get('country'))].join('|')),url.origin).toString();
}
function storedForecastPoint(entry,now){
 const age=Math.floor((now-Number(entry?.at))/1000);
 return age>=0&&age<entry.ttl?new Response(entry.body,{headers:{...CORS,'cache-control':entry.control.replace(/max-age=\d+/,()=>'max-age='+Math.max(0,entry.maxAge-age))}}):null;
}
async function cachedForecastPoint(url,env,ctx,produce){
 const key=forecastPointCacheUrl(url);if(!key||!env||typeof env!=='object')return produce();
 const memo=forecastPointMemo.get(env)??new Map(),edge=globalThis.caches?.default,now=Date.now();forecastPointMemo.set(env,memo);
 const remember=entry=>{memo.delete(key);memo.set(key,entry);if(memo.size>FORECAST_POINT_MEMO_LIMIT)memo.delete(memo.keys().next().value)};
 const held=memo.has(key)&&storedForecastPoint(memo.get(key),now);if(held)return held;
 try{
  const hit=await edge?.match(key),entry=hit&&{at:Number(hit.headers.get('x-mid-at')),ttl:Number(hit.headers.get('x-mid-ttl')),maxAge:Number(hit.headers.get('x-mid-max-age')),control:hit.headers.get('x-mid-control')||'',body:await hit.text()},stored=entry&&storedForecastPoint(entry,now);
  if(stored){remember(entry);return stored}
 }catch{}
 const response=await produce(),control=response.headers.get('cache-control')||'',maxAge=Number(/(?:^|[ ,])max-age=(\d+)/.exec(control)?.[1]);
 if(response.status!==200||/no-store/.test(control)||!(maxAge>0))return response;
 const entry={at:Date.now(),ttl:Math.min(maxAge,FORECAST_POINT_CACHE_SECONDS),maxAge,control,body:await response.text()};remember(entry);
 const write=Promise.resolve().then(()=>edge?.put(key,new Response(entry.body,{headers:{'content-type':'application/json','cache-control':'public, max-age='+entry.ttl,'x-mid-at':String(entry.at),'x-mid-ttl':String(entry.ttl),'x-mid-max-age':String(maxAge),'x-mid-control':control}}))).catch(()=>{});
 if(typeof ctx?.waitUntil==='function')ctx.waitUntil(write);else await write;
 return storedForecastPoint(entry,entry.at);
}

function widgetAstronomicalIsDay(time,daily,fallback=true){const stamp=String(time||''),date=stamp.slice(0,10),dates=Array.isArray(daily?.time)?daily.time.map(String):[],index=dates.indexOf(date),sunrise=index>=0?String(at(daily.sunrise,index)||''):'' ,sunset=index>=0?String(at(daily.sunset,index)||''):'';return sunrise&&sunset&&sunset>sunrise?stamp>=sunrise&&stamp<sunset:Boolean(fallback)}
function widgetClockSeconds(value){const match=String(value||'').match(/T(\d{2}):(\d{2})(?::(\d{2}))?/);return match?Number(match[1])*3600+Number(match[2])*60+Number(match[3]||0):NaN}
/* Dated stamps: 00:00 to 00:00 is 24 h in polar day (next date) and 0 h in polar night (same date). */
function widgetDaylightSeconds(daily,index){const seconds=value=>/^20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}/.test(String(value||''))?Date.parse(String(value).slice(0,19).padEnd(19,':00')+'Z')/1000:NaN,duration=seconds(at(daily.sunset,index))-seconds(at(daily.sunrise,index));return Number.isFinite(duration)&&Math.abs(duration)<=86400?(duration<0?duration+86400:duration):12*3600}
function widgetIntervalDaylightSeconds(time,daily,intervalSeconds){const stamp=String(time||''),date=stamp.slice(0,10),dates=Array.isArray(daily?.time)?daily.time.map(String):[],index=dates.indexOf(date),end=widgetClockSeconds(stamp),sunrise=index>=0?widgetClockSeconds(at(daily.sunrise,index)):NaN,sunset=index>=0?widgetClockSeconds(at(daily.sunset,index)):NaN;if(!Number.isFinite(end)||!Number.isFinite(sunrise)||!Number.isFinite(sunset)||sunset<=sunrise)return undefined;const start=end-Math.max(60,intervalSeconds);return Math.max(0,Math.min(end,sunset)-Math.max(start,sunrise))}
function widgetSunshineSeconds(value,cap){const parsed=typeof value==='number'?value:typeof value==='string'&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(value.trim())?Number(value):NaN;return Number.isFinite(parsed)?clamp(parsed,0,cap):null}
function coherentWidgetSunshineSeconds(value,cap,context={}){const raw=widgetSunshineSeconds(value,cap);if(raw===null)return null;const explicitDaylight=number(context.daylightSeconds),solarCap=Number.isFinite(explicitDaylight)?clamp(explicitDaylight,0,cap):context.isDay===false?0:cap;if(solarCap<=0)return 0;const code=Math.round(number(context.code)??-1),cloud=number(context.cloud),lowCloud=number(context.lowCloud),probability=number(context.probability),precipitation=Math.max(0,number(context.precipitation)??0),rain=Math.max(0,number(context.rain)??0),showers=Math.max(0,number(context.showers)??0),snowfall=Math.max(0,number(context.snowfall)??0),wetAmount=Math.max(precipitation,rain+showers,snowfall),showery=[80,81,82,83,84,85,86,95,96,97,99].includes(code)||showers>=Math.max(.05,rain*.65),finish=fraction=>Math.min(raw,solarCap*fraction);if([45,48].includes(code)&&(cloud>=82||lowCloud>=72))return finish(1/12);if(code===3&&cloud>=88||cloud>=96&&lowCloud>=88)return finish(1/12);const stratiform=[51,53,55,56,57,61,63,65,66,67,68,69,71,73,75,77].includes(code),wetSupported=!Number.isFinite(probability)||probability>=30,skySupported=cloud>=75||lowCloud>=65||wetAmount>=.3;if(!showery&&stratiform&&wetAmount>=.05&&wetSupported&&skySupported)return finish(wetAmount>=1||cloud>=95||lowCloud>=90||[55,57,65,67,69,75].includes(code)?1/12:1/6);return Math.min(raw,solarCap)}
function widgetWeatherDescriptor(rawCode,isDay=true){const code=Math.round(number(rawCode)??3);if(code===0)return{condition:'Klar',symbolName:isDay?'sun.max.fill':'moon.stars.fill'};if(code<=2)return{condition:code===1?'Überwiegend klar':'Wolken und Sonne',symbolName:isDay?'cloud.sun.fill':'cloud.moon.fill'};if(code===3)return{condition:'Bedeckt',symbolName:'cloud.fill'};if([45,48].includes(code))return{condition:'Nebel',symbolName:'cloud.fog.fill'};if([56,57].includes(code))return{condition:'Gefrierender Sprühregen',symbolName:'cloud.sleet.fill'};if([66,67].includes(code))return{condition:'Gefrierender Regen',symbolName:'cloud.sleet.fill'};if([68,69].includes(code))return{condition:'Schneeregen',symbolName:'cloud.sleet.fill'};if([83,84].includes(code))return{condition:'Schneeregenschauer',symbolName:'cloud.sleet.fill'};if([51,53,55].includes(code))return{condition:'Sprühregen',symbolName:'cloud.drizzle.fill'};if([61,63,65].includes(code))return{condition:'Regen',symbolName:'cloud.rain.fill'};if([71,73,75,77].includes(code))return{condition:'Schnee',symbolName:'cloud.snow.fill'};if([80,81,82].includes(code))return{condition:'Schauer',symbolName:'cloud.heavyrain.fill'};if([85,86].includes(code))return{condition:'Schneeschauer',symbolName:'cloud.snow.fill'};if([95,96,97,99].includes(code))return{condition:'Gewitter',symbolName:'cloud.bolt.rain.fill'};return{condition:'Wolkig',symbolName:'cloud.fill'}}
function nativeWidgetTemperatureValue(...values){for(const value of values){const parsed=typeof value==='number'?value:typeof value==='string'&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(value.trim())?Number(value):NaN;if(Number.isFinite(parsed))return parsed}return null}
function nativeWidgetWindValue(...values){for(const value of values){const parsed=nativeWidgetTemperatureValue(value);if(parsed!==null&&parsed>=0)return parsed}return null}
function nativeWidgetWindDirection(...values){for(const value of values){const parsed=nativeWidgetWindValue(value);if(parsed!==null&&parsed<=360)return parsed%360}return null}
function nativeWidgetWindFields(speedValue,gustValue,directionValue){
 const speed=nativeWidgetWindValue(speedValue),gust=nativeWidgetWindValue(gustValue),direction=nativeWidgetWindDirection(directionValue);
 return{windSpeed:speed??0,windSpeedAvailable:speed!==null,windGust:gust===null?0:Math.max(speed??0,gust),windGustAvailable:gust!==null,windDirection:direction??0,windDirectionAvailable:direction!==null};
}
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
 const signal=precipitationAvailable&&probabilityAvailable?reconcileForecastPrecipitation(precipitation,probability,code,cloud,{...context,rain,showers,snowfall}):{precipitation,rain,showers,snowfall,probability,code,traceSuppressed:false};
 return{...signal,rain:Number.isFinite(rain)?signal.rain:NaN,showers:Number.isFinite(showers)?signal.showers:NaN,snowfall:Number.isFinite(snowfall)?signal.snowfall:NaN,precipitationAvailable,probabilityAvailable,precipitationProbability:probabilityAvailable?signal.probability:0};
}
async function nativeWidgetFeed(url,env){
 const lat=number(url.searchParams.get('lat')),lon=number(url.searchParams.get('lon')),elevation=number(url.searchParams.get('elevation')),unit=widgetWindUnit(url.searchParams.get('unit')),name=String(url.searchParams.get('name')||'MID-Standort').trim().slice(0,80)||'MID-Standort';
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return json({error:'gültige lat/lon erforderlich',schema:'mid.native.widget.v1',version:WORKER_VERSION},400,{'cache-control':'no-store'});
 const query=new URLSearchParams({latitude:String(lat),longitude:String(lon),timezone:'auto',forecast_hours:'13',forecast_days:'5',models:'best_match',temperature_unit:'celsius',precipitation_unit:'mm',wind_speed_unit:unit,current:'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,rain,showers,snowfall,weather_code,cloud_cover,cloud_cover_low,cape,is_day,sunshine_duration,wind_speed_10m,wind_gusts_10m,wind_direction_10m',hourly:'temperature_2m,relative_humidity_2m,precipitation,precipitation_probability,rain,showers,snowfall,weather_code,cloud_cover,cloud_cover_low,cape,lifted_index,convective_inhibition,sunshine_duration,wind_speed_10m,wind_gusts_10m,wind_direction_10m,is_day',daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_hours,precipitation_probability_max,wind_gusts_10m_max,sunrise,sunset,sunshine_duration'});if(Number.isFinite(elevation))query.set('elevation',String(Math.max(-500,Math.min(9000,elevation))));
 const fusionUrl=new URL('https://mid.internal/?mode=forecast-fusion');fusionUrl.searchParams.set('lat',String(lat));fusionUrl.searchParams.set('lon',String(lon));if(Number.isFinite(elevation))fusionUrl.searchParams.set('elevation',String(elevation));const[response,fusionResponse]=await Promise.all([fetchWithDeadline(`${OPEN_METEO_FORECAST}?${query}`,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:900,cacheEverything:true}},14000),forecastFusionResponse(fusionUrl,env).catch(()=>null)]),body=await response.text();let payload={},fusion={};try{payload=JSON.parse(body)}catch{}if(!response.ok||payload?.error)return json({error:payload?.reason||payload?.error||`Open-Meteo HTTP ${response.status}`,schema:'mid.native.widget.v1',version:WORKER_VERSION},response.status>=500?502:response.status,{'cache-control':'no-store'});if(fusionResponse?.ok)try{fusion=await fusionResponse.json()}catch{}
 const current=payload?.current??{},hourly=payload?.hourly??{},daily=payload?.daily??{},fusionHours=Array.isArray(fusion?.weatherHours)?fusion.weatherHours:[],fusionDays=Array.isArray(fusion?.days)?fusion.days:[],fusionHourByTime=new Map(fusionHours.map(hour=>[String(hour?.time||''),hour])),fusionDayByDate=new Map(fusionDays.map(day=>[String(day?.date||''),day])),currentIsDay=widgetAstronomicalIsDay(current.time,daily,Number(current.is_day)===1),currentSignal=reconcileForecastPrecipitation(current.precipitation,100,current.weather_code,current.cloud_cover,{rain:current.rain,showers:current.showers,snowfall:current.snowfall,lowCloud:current.cloud_cover_low,humidity:current.relative_humidity_2m,cape:current.cape,isDay:currentIsDay,observed:true}),currentDescriptor=widgetWeatherDescriptor(currentSignal.code,currentIsDay),hourTimes=Array.isArray(hourly.time)?hourly.time:[],dayTimes=Array.isArray(daily.time)?daily.time:[],generatedAt=new Date().toISOString(),expiresAt=new Date(Date.now()+30*60000).toISOString();
 // Amounts, probability, sunshine, gusts and the code that reads them are stamped at the
 // END of their hour. The row that starts at `time` therefore takes them from the next stamp.
 const hourRows=hourTimes.slice(0,-1).slice(0,12).map((time,index)=>{const next=index+1,end=hourTimes[next],fused=fusionHourByTime.get(String(time)),ahead=fusionHourByTime.get(String(end)),isDay=widgetAstronomicalIsDay(time,daily,Number(at(hourly.is_day,index))===1),rawSignal=nativeWidgetHourlyPrecipitation(at(hourly.precipitation,next),at(hourly.precipitation_probability,next),at(hourly.weather_code,next),at(hourly.cloud_cover,next),{rain:at(hourly.rain,next),showers:at(hourly.showers,next),snowfall:at(hourly.snowfall,next),lowCloud:at(hourly.cloud_cover_low,next),humidity:at(hourly.relative_humidity_2m,next),cape:at(hourly.cape,next),liftedIndex:at(hourly.lifted_index,next),convectiveInhibition:at(hourly.convective_inhibition,next),sunshineDuration:at(hourly.sunshine_duration,next),isDay,leadHours:index}),signal=ahead?nativeWidgetHourlyPrecipitation(ahead.precipitation,ahead.probability,ahead.code,ahead.cloud,{rain:ahead.rain,showers:ahead.showers,snowfall:ahead.snowfall,lowCloud:ahead.lowCloud,humidity:ahead.humidity,cape:ahead.cape,liftedIndex:ahead.liftedIndex,convectiveInhibition:ahead.convectiveInhibition,sunshineDuration:ahead.sunshineDuration,isDay,leadHours:index},ahead):rawSignal,descriptor=widgetWeatherDescriptor(signal.code,isDay),convertKn=value=>{const parsed=nativeWidgetWindValue(value);return parsed===null?null:unit==='kn'?parsed:unit==='kmh'?parsed*1.852:unit==='ms'?parsed*.514444:parsed*1.15078},wind=nativeWidgetWindFields(nativeWidgetWindValue(convertKn(fused?.wind),at(hourly.wind_speed_10m,index)),nativeWidgetWindValue(convertKn(ahead?.gust),at(hourly.wind_gusts_10m,next)),nativeWidgetWindDirection(fused?.direction,at(hourly.wind_direction_10m,index))),sunshineDurationSeconds=coherentWidgetSunshineSeconds(ahead?.sunshineDuration??at(hourly.sunshine_duration,next),3600,{isDay,daylightSeconds:widgetIntervalDaylightSeconds(end,daily,3600),code:signal.code,precipitation:signal.precipitation,rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall,probability:signal.probability,cloud:ahead?.cloud??at(hourly.cloud_cover,next),lowCloud:ahead?.lowCloud??at(hourly.cloud_cover_low,next)});const temperature=nativeWidgetTemperatureValue(fused?.temperature,at(hourly.temperature_2m,index));return{time:String(time),temperature:temperature??0,temperatureAvailable:temperature!==null,precipitation:signal.precipitation,precipitationAvailable:signal.precipitationAvailable,rain:signal.rain,showers:signal.showers,snowfall:signal.snowfall,precipitationProbability:signal.precipitationProbability,probabilityAvailable:signal.probabilityAvailable,weatherCode:signal.code,condition:descriptor.condition,symbolName:descriptor.symbolName,...wind,sunshineDurationSeconds,isDay}});
 const dayRows=dayTimes.slice(0,5).map((date,index)=>{
  const candidate=fusionDayByDate.get(String(date)),fused=fusion.active&&candidate?.applied&&candidate.confidence>=48&&typeof candidate.precipitation==='number'&&Number.isFinite(candidate.precipitation)&&candidate.precipitation>=0?candidate:undefined;
  const dayHours=(fusionHours.length?fusionHours:hourTimes.map((time,row)=>({time,code:at(hourly.weather_code,row),precipitation:at(hourly.precipitation,row),probability:at(hourly.precipitation_probability,row),temperature:at(hourly.temperature_2m,row)}))).filter(hour=>String(hour?.time||'').slice(0,10)===String(date));
  const signal=nativeWidgetDailyPrecipitation(fused?.precipitation??at(daily.precipitation_sum,index),fused?.probability??at(daily.precipitation_probability_max,index),fused?.code??at(daily.weather_code,index),fused?.rain??at(daily.rain_sum,index),fused?.showers??at(daily.showers_sum,index),fused?.snowfall??at(daily.snowfall_sum,index),(index+.5)*24);signal.code=widgetDayWeatherCode(signal.code,dayHours);
  const descriptor=widgetWeatherDescriptor(signal.code,true),sunshineDurationSeconds=widgetSunshineSeconds(at(daily.sunshine_duration,index),widgetDaylightSeconds(daily,index)),fusedGust=nativeWidgetWindValue(fused?.gust),canonicalGust=nativeWidgetWindValue(fusedGust===null?null:unit==='kn'?fusedGust:unit==='kmh'?fusedGust*1.852:unit==='ms'?fusedGust*.514444:fusedGust*1.15078,at(daily.wind_gusts_10m_max,index));
  const temperatureMax=nativeWidgetTemperatureValue(fused?.max,at(daily.temperature_2m_max,index)),temperatureMin=nativeWidgetTemperatureValue(fused?.min,at(daily.temperature_2m_min,index));return{date:String(date),temperatureMax:temperatureMax??0,temperatureMaxAvailable:temperatureMax!==null,temperatureMin:temperatureMin??0,temperatureMinAvailable:temperatureMin!==null,precipitationSum:signal.precipitationSum,precipitationAvailable:signal.precipitationAvailable,rainSum:signal.rain,showersSum:signal.showers,snowfallSum:signal.snowfall,precipitationHours:Number.isFinite(number(fused?.precipitationHours))?Math.max(0,Number(fused.precipitationHours)):Math.max(0,number(at(daily.precipitation_hours,index))??0),precipitationProbabilityMax:signal.precipitationProbabilityMax,probabilityAvailable:signal.probabilityAvailable,weatherCode:signal.code,condition:descriptor.condition,symbolName:descriptor.symbolName,windGustMax:canonicalGust??0,windGustMaxAvailable:canonicalGust!==null,sunshineDurationSeconds,sunrise:at(daily.sunrise,index)?String(at(daily.sunrise,index)):undefined,sunset:at(daily.sunset,index)?String(at(daily.sunset,index)):undefined};
 });
 const currentTemperature=nativeWidgetTemperatureValue(current.temperature_2m),currentApparentTemperature=nativeWidgetTemperatureValue(current.apparent_temperature),currentWind=nativeWidgetWindFields(current.wind_speed_10m,current.wind_gusts_10m,current.wind_direction_10m);
 return json({schema:'mid.native.widget.v1',version:WORKER_VERSION,generatedAt,expiresAt,location:{name,latitude:lat,longitude:lon,elevation:Number.isFinite(number(payload?.elevation))?number(payload.elevation):elevation,timezone:String(payload?.timezone||url.searchParams.get('timezone')||'UTC')},units:{temperature:'°C',precipitation:'mm',wind:unit,sunshineDuration:'s'},current:{time:String(current.time||generatedAt),temperature:currentTemperature??0,temperatureAvailable:currentTemperature!==null,apparentTemperature:currentApparentTemperature??currentTemperature??0,apparentTemperatureAvailable:currentApparentTemperature!==null,precipitation:currentSignal.precipitation,rain:currentSignal.rain,showers:currentSignal.showers,snowfall:currentSignal.snowfall,weatherCode:currentSignal.code,condition:currentDescriptor.condition,symbolName:currentDescriptor.symbolName,...currentWind,sunshineDurationSeconds:coherentWidgetSunshineSeconds(current.sunshine_duration,Math.max(60,number(current.interval)??900),{isDay:currentIsDay,daylightSeconds:widgetIntervalDaylightSeconds(current.time,daily,Math.max(60,number(current.interval)??900)),code:currentSignal.code,precipitation:currentSignal.precipitation,rain:currentSignal.rain,showers:currentSignal.showers,snowfall:currentSignal.snowfall,probability:100,cloud:current.cloud_cover,lowCloud:current.cloud_cover_low}),isDay:currentIsDay},hourly:hourRows,daily:dayRows,source:{provider:fusionHours.length?'MID Forecast Fusion · Open-Meteo':'Open-Meteo',model:fusionHours.length?'Kanonische MID-Ortsprognose':'Best Match',license:'Open-Meteo / jeweilige Modelldaten-Attribution'}},200,{'cache-control':'public, max-age=600, stale-while-revalidate=300'});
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
function parseNetcdfClassic(buffer){const view=new DataView(buffer);if(view.byteLength<32||view.getUint8(0)!==67||view.getUint8(1)!==68||view.getUint8(2)!==70)throw new Error('CFSv2-Datei ist kein NetCDF');const version=view.getUint8(3);if(version!==1&&version!==2)throw new Error(`NetCDF-Version ${version} nicht unterstützt`);const state={offset:8};const dimensions=[];const dimTag=view.getUint32(state.offset,false);state.offset+=4;if(dimTag===0)state.offset+=4;else{if(dimTag!==NC_DIMENSION)throw new Error('NetCDF Dimensionsliste ungültig');const count=view.getUint32(state.offset,false);state.offset+=4;for(let i=0;i<count;i++)dimensions.push({name:ncString(view,state),length:view.getUint32(state.offset,false)}),state.offset+=4}ncAttributeList(view,state);const varTag=view.getUint32(state.offset,false);state.offset+=4;const variables={};if(varTag===0)state.offset+=4;else{if(varTag!==NC_VARIABLE)throw new Error('NetCDF Variablenliste ungültig');const count=view.getUint32(state.offset,false);state.offset+=4;for(let i=0;i<count;i++){const name=ncString(view,state),ndims=view.getUint32(state.offset,false);state.offset+=4;const dimids=[];for(let j=0;j<ndims;j++){dimids.push(view.getUint32(state.offset,false));state.offset+=4}const attrs=ncAttributeList(view,state),type=view.getUint32(state.offset,false),vsize=view.getUint32(state.offset+4,false);state.offset+=8;let begin;if(version===1){begin=view.getUint32(state.offset,false);state.offset+=4}else{const high=view.getUint32(state.offset,false),low=view.getUint32(state.offset+4,false);begin=high*4294967296+low;state.offset+=8}variables[name]={name,dimids,attrs,type,vsize,begin}}}return{view,dimensions,variables}}
function ncVariableValues(parsed,variable){const size=ncTypeSize(variable.type),length=variable.dimids.reduce((product,id)=>product*Math.max(1,parsed.dimensions[id]?.length||1),1),values=[];for(let i=0;i<length;i++)values.push(ncReadScalar(parsed.view,variable.begin+i*size,variable.type));return values}
function ncValid(value,attrs){const fill=Number(attrs?._FillValue),missing=Number(attrs?.missing_value);if(!Number.isFinite(value)||Number.isFinite(fill)&&Math.abs(value-fill)<1e-6||Number.isFinite(missing)&&Math.abs(value-missing)<1e-6||Math.abs(value)>1e30)return NaN;const scale=Number(attrs?.scale_factor),offset=Number(attrs?.add_offset);return value*(Number.isFinite(scale)?scale:1)+(Number.isFinite(offset)?offset:0)}
function ncNearestIndex(values,target,circular=false){let best=0,distance=Infinity;for(let i=0;i<values.length;i++){const raw=Number(values[i]);if(!Number.isFinite(raw))continue;let delta=Math.abs(raw-target);if(circular)delta=Math.min(delta,360-delta);if(delta<distance){distance=delta;best=i}}return best}
function ncTimeIso(value,units){const text=String(units||''),match=text.match(/(days|hours)\s+since\s+(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}(?::\d{2})?))?/i);if(match){const base=Date.parse(`${match[2]}T${match[3]||'00:00:00'}Z`),mult=/hours/i.test(match[1])?3600000:86400000;if(Number.isFinite(base)&&Number.isFinite(value))return new Date(base+Number(value)*mult).toISOString().slice(0,10)}const months=text.match(/months\s+since\s+(\d{4})-(\d{2})/i);if(months&&Number.isFinite(value))return new Date(Date.UTC(Number(months[1]),Number(months[2])-1+Math.floor(value),1)).toISOString().slice(0,10);
 /* A guessed calendar month would assign real anomalies to the wrong period. */
 throw new Error(`NetCDF-Zeitachse nicht lesbar: ${text||'ohne Einheit'}`)}
function cfsv2PointFromNetcdf(buffer,lat,lon){const parsed=parseNetcdfClassic(buffer),vars=parsed.variables,find=name=>Object.values(vars).find(variable=>String(variable.name).toLowerCase()===name.toLowerCase()),lonVar=find('lon')||find('longitude'),latVar=find('lat')||find('latitude'),timeVar=find('time')||find('target'),anom=find('anom')||find('fcst');if(!lonVar||!latVar||!timeVar||!anom)throw new Error('CFSv2 NetCDF enthält nicht LON/LAT/TIME/anom');const lons=ncVariableValues(parsed,lonVar),lats=ncVariableValues(parsed,latVar),times=ncVariableValues(parsed,timeVar),targetLon=((lon%360)+360)%360,lonIndex=ncNearestIndex(lons,targetLon,true),latIndex=ncNearestIndex(lats,lat,false),dimNames=anom.dimids.map(id=>String(parsed.dimensions[id]?.name||'').toLowerCase()),dimLengths=anom.dimids.map(id=>Math.max(1,parsed.dimensions[id]?.length||1)),values=[];for(let timeIndex=0;timeIndex<times.length;timeIndex++){const indices=dimNames.map(name=>name.includes('lon')?lonIndex:name.includes('lat')?latIndex:name.includes('time')||name==='target'?timeIndex:0);let linear=0;for(let i=0;i<indices.length;i++)linear=linear*dimLengths[i]+indices[i];const size=ncTypeSize(anom.type),raw=ncReadScalar(parsed.view,anom.begin+linear*size,anom.type),value=ncValid(raw,anom.attrs);values.push({date:ncTimeIso(times[timeIndex],timeVar.attrs?.units),value:Number.isFinite(value)?value:null})}return{latitude:Number(lats[latIndex]),longitude:Number(lons[lonIndex])>180?Number(lons[lonIndex])-360:Number(lons[lonIndex]),values,units:String(anom.attrs?.units||'')}}
function ncPointRangePlan(buffer,lat,lon){const parsed=parseNetcdfClassic(buffer),vars=parsed.variables,find=name=>Object.values(vars).find(variable=>String(variable.name).toLowerCase()===name.toLowerCase()),lonVar=find('lon')||find('longitude'),latVar=find('lat')||find('latitude'),timeVar=find('time')||find('target'),anom=find('anom')||find('fcst');if(!lonVar||!latVar||!timeVar||!anom)throw new Error('NMME NetCDF enthält nicht LON/LAT/TIME/anom');for(const variable of[lonVar,latVar,timeVar]){const size=ncTypeSize(variable.type),length=variable.dimids.reduce((product,id)=>product*Math.max(1,parsed.dimensions[id]?.length||1),1);if(variable.begin+length*size>parsed.view.byteLength)throw new Error('NMME Koordinaten liegen außerhalb des Header-Range')}const lons=ncVariableValues(parsed,lonVar),lats=ncVariableValues(parsed,latVar),times=ncVariableValues(parsed,timeVar),targetLon=((lon%360)+360)%360,lonIndex=ncNearestIndex(lons,targetLon,true),latIndex=ncNearestIndex(lats,lat,false),dimNames=anom.dimids.map(id=>String(parsed.dimensions[id]?.name||'').toLowerCase()),dimLengths=anom.dimids.map(id=>Math.max(1,parsed.dimensions[id]?.length||1)),size=ncTypeSize(anom.type),ranges=[];for(let timeIndex=0;timeIndex<times.length;timeIndex++){const indices=dimNames.map(name=>name.includes('lon')?lonIndex:name.includes('lat')?latIndex:name.includes('time')||name==='target'?timeIndex:0);let linear=0;for(let i=0;i<indices.length;i++)linear=linear*dimLengths[i]+indices[i];const start=anom.begin+linear*size;ranges.push({timeIndex,start,end:start+size-1,date:ncTimeIso(times[timeIndex],timeVar.attrs?.units)})}return{latitude:Number(lats[latIndex]),longitude:Number(lons[lonIndex])>180?Number(lons[lonIndex])-360:Number(lons[lonIndex]),ranges,type:anom.type,attrs:anom.attrs,units:String(anom.attrs?.units||'')}}
function bytesIndexOf(haystack,needle,start=0){outer:for(let i=start;i<=haystack.length-needle.length;i++){for(let j=0;j<needle.length;j++)if(haystack[i+j]!==needle[j])continue outer;return i}return-1}
function parseMultipartByteRanges(buffer,contentType){const boundaryMatch=String(contentType||'').match(/boundary=(?:\"([^\"]+)\"|([^;\s]+))/i);if(!boundaryMatch)return new Map();const boundary=new TextEncoder().encode(`--${boundaryMatch[1]||boundaryMatch[2]}`),bytes=new Uint8Array(buffer),decoder=new TextDecoder(),crlfcrlf=new Uint8Array([13,10,13,10]),parts=new Map();let cursor=bytesIndexOf(bytes,boundary,0);while(cursor>=0){const next=bytesIndexOf(bytes,boundary,cursor+boundary.length);if(next<0)break;const headerStart=cursor+boundary.length+(bytes[cursor+boundary.length]===13&&bytes[cursor+boundary.length+1]===10?2:0),headerEnd=bytesIndexOf(bytes,crlfcrlf,headerStart);if(headerEnd>0&&headerEnd<next){const header=decoder.decode(bytes.slice(headerStart,headerEnd)),range=header.match(/content-range:\s*bytes\s+(\d+)-(\d+)\//i);if(range){const bodyStart=headerEnd+4,bodyEnd=next>=2&&bytes[next-2]===13&&bytes[next-1]===10?next-2:next;parts.set(Number(range[1]),bytes.slice(bodyStart,bodyEnd))}}cursor=next}return parts}
async function fetchNetcdfPointRanges(source,lat,lon,seasonalTtl){const baseHeaders={Accept:'application/x-netcdf,application/octet-stream,*/*','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf={cacheTtl:seasonalTtl,cacheEverything:true},headerResponse=await fetchWithDeadline(source,{headers:{...baseHeaders,Range:'bytes=0-262143'},cf},12000);if(!headerResponse.ok)throw new Error(`NMME Range-Header HTTP ${headerResponse.status}`);const headerBuffer=await headerResponse.arrayBuffer();if(headerResponse.status===200)return cfsv2PointFromNetcdf(headerBuffer,lat,lon);let plan;try{plan=ncPointRangePlan(headerBuffer,lat,lon)}catch{const full=await fetchWithDeadline(source,{headers:baseHeaders,cf},18000);if(!full.ok)throw new Error(`NMME Vollfallback HTTP ${full.status}`);return cfsv2PointFromNetcdf(await full.arrayBuffer(),lat,lon)}if(!plan.ranges.length)return{latitude:plan.latitude,longitude:plan.longitude,values:[],units:plan.units};const rangeHeader=`bytes=${plan.ranges.map(range=>`${range.start}-${range.end}`).join(',')}`,valuesResponse=await fetchWithDeadline(source,{headers:{...baseHeaders,Range:rangeHeader},cf},12000);if(!valuesResponse.ok)throw new Error(`NMME Multi-Range HTTP ${valuesResponse.status}`);const valuesBuffer=await valuesResponse.arrayBuffer();if(valuesResponse.status===200)return cfsv2PointFromNetcdf(valuesBuffer,lat,lon);const parts=parseMultipartByteRanges(valuesBuffer,valuesResponse.headers.get('content-type')),values=plan.ranges.map(range=>{const bytes=parts.get(range.start);if(!bytes||bytes.byteLength<ncTypeSize(plan.type))return{date:range.date,value:null};const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),raw=ncReadScalar(view,0,plan.type),value=ncValid(raw,plan.attrs);return{date:range.date,value:Number.isFinite(value)?value:null}});if(values.every(row=>row.value===null)){const full=await fetchWithDeadline(source,{headers:baseHeaders,cf},18000);if(!full.ok)throw new Error(`NMME Multi-Range-Fallback HTTP ${full.status}`);return cfsv2PointFromNetcdf(await full.arrayBuffer(),lat,lon)}return{latitude:plan.latitude,longitude:plan.longitude,values,units:plan.units}}


const NMME_ENSMEAN_ROOT='https://ftp.cpc.ncep.noaa.gov/NMME/realtime_anom/ENSMEAN/';
function nmmeModelLabel(id){const raw=String(id||'');if(/CFSv2/i.test(raw))return'NCEP CFSv2';if(/CanESM5/i.test(raw))return'ECCC CanESM5';if(/GEM5\.2.*NEMO/i.test(raw))return'ECCC GEM5.2-NEMO';if(/NASA.*GEOS|GEOS5v2/i.test(raw))return'NASA GEOS-S2S-2';if(/NCAR.*CCSM4/i.test(raw))return'NCAR CCSM4';if(/NCAR.*CESM1/i.test(raw))return'NCAR CESM1';if(/GFDL.*SPEAR/i.test(raw))return'NOAA GFDL SPEAR';return raw.replace(/_/g,' ').trim()}
async function settleWithConcurrency(items,limit,task){const results=new Array(items.length);let cursor=0;async function run(){for(;;){const index=cursor++;if(index>=items.length)return;try{results[index]={status:'fulfilled',value:await task(items[index],index)}}catch(reason){results[index]={status:'rejected',reason}}}}await Promise.all(Array.from({length:Math.min(Math.max(1,limit),items.length)},()=>run()));return results}
async function nmmeLatestSeasonalModels(lat,lon,refresh=false){const seasonalTtl=refresh?0:21600;const parent=await fetchWithDeadline(NMME_ENSMEAN_ROOT,{headers:{Accept:'text/html','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:seasonalTtl,cacheEverything:true}},12000);if(!parent.ok)throw new Error(`NOAA NMME Index HTTP ${parent.status}`);const parentHtml=await parent.text(),runs=[...parentHtml.matchAll(/href=["']?(20\d{8})\/["']?/gi)].map(match=>match[1]).sort();if(!runs.length)throw new Error('NOAA NMME ohne aktuellen ENSMEAN-Lauf');const run=runs.at(-1),month=run.slice(0,6),directory=`${NMME_ENSMEAN_ROOT}${run}/`,indexResponse=await fetchWithDeadline(directory,{headers:{Accept:'text/html','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:seasonalTtl,cacheEverything:true}},12000);if(!indexResponse.ok)throw new Error(`NOAA NMME ${run} HTTP ${indexResponse.status}`);const html=await indexResponse.text(),tempFiles=[...html.matchAll(/href=["']?([^"'<>\s]+\.tmp2m\.\d{6}\.ENSMEAN\.anom\.nc)["']?/gi)].map(match=>match[1]),models=[];for(const tempFile of tempFiles){const model=tempFile.split('.tmp2m.')[0];if(!model||/^ENSMEAN$/i.test(model))continue;const precipFile=`${model}.prate.${month}.ENSMEAN.anom.nc`;if(html.includes(precipFile))models.push({id:model,tempFile,precipFile})}const selected=models,settled=await settleWithConcurrency(selected,3,async model=>{const [temperature,precipitation]=await Promise.all([fetchNetcdfPointRanges(`${directory}${model.tempFile}`,lat,lon,seasonalTtl),fetchNetcdfPointRanges(`${directory}${model.precipFile}`,lat,lon,seasonalTtl)]),dates=[...new Set([...temperature.values,...precipitation.values].map(row=>row.date))].sort();/* NOAA delivers precipitation anomalies in mm/s; readers expect a daily rate. */
 const perDay=precipitation.units==='mm/s'?86400:1,precipitationValue=date=>{const value=precipitation.values.find(row=>row.date===date)?.value;return Number.isFinite(value)?value*perDay:null};return{id:model.id,label:nmmeModelLabel(model.id),temperatureUnits:temperature.units,precipitationUnits:perDay===1?precipitation.units:'mm/day',gridPoint:{latitude:temperature.latitude,longitude:temperature.longitude},months:dates.map(date=>({date,temperatureAnomaly:temperature.values.find(row=>row.date===date)?.value??null,precipitationAnomaly:precipitationValue(date)}))}}),rows=settled.flatMap(result=>result.status==='fulfilled'?[result.value]:[]);if(!rows.length)throw new Error(`NOAA NMME ${run} ohne lesbare Modelle`);return{run,models:rows}}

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

// Official municipality areas decide Germany exactly, also next to a border.
async function dwdMunicipalityExists(lat,lon){
 if(lat<47.2||lat>55.1||lon<5.8||lon>15.1)return false;
 for(const endpoint of[DWD_WFS_PRIMARY,DWD_WFS_BACKUP])try{
  const u=new URL(endpoint);for(const[key,value]of Object.entries({service:'WFS',version:'2.0.0',request:'GetFeature',typeName:'dwd:Warngebiete_Gemeinden',outputFormat:'application/json',srsName:'CRS:84',propertyName:'WARNCELLID',count:'1',bbox:`${lon},${lat},${lon+.0001},${lat+.0001},CRS:84`}))u.searchParams.set(key,value);
  const data=await fetchJson(u.toString(),{},AbortSignal.timeout(2500));if(Array.isArray(data?.features))return data.features.length>0;
 }catch{}
 return false;
}
async function resolveCountryCode(value,lat,lon,name='',region=''){
 const direct=directCountryCode(value);if(direct)return direct;
 const named=namedCountryHeuristic(name,region);if(named)return named;
 try{
  const u=new URL(BIGDATA_REVERSE);u.searchParams.set('latitude',String(lat));u.searchParams.set('longitude',String(lon));u.searchParams.set('localityLanguage','en');
  const data=await fetchJson(u.toString());const reverse=directCountryCode(data?.countryCode||data?.countryName);if(reverse)return reverse;
 }catch{}
 if(await dwdMunicipalityExists(lat,lon))return'DE';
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
// DWD WFS serves official polygonal warning areas in CRS:84. A bounding box
// is only a spatial query filter, never proof that the point is affected.
// Require structurally evaluable rings; topology is supplied by the official
// DWD GeoServer. This is not a general OGC topology validator.
// Keep the shared CAP, MeteoAlarm and aviation geometry helpers unchanged.
function dwdRingLocation(lat,lon,ring){
 const valid=p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=180&&Math.abs(p[1])<=90;
 if(!Array.isArray(ring)||ring.length<4||!ring.every(valid)||ring[0][0]!==ring.at(-1)[0]||ring[0][1]!==ring.at(-1)[1])throw new Error('DWD-WFS ungültiger Polygonring');
 const [ox,oy]=ring[0],epsilon=1e-10;let inside=false,boundary=false,area=0;
 for(let i=1;i<ring.length;i++){const [x,y]=ring[i-1],[nx,ny]=ring[i],dx=nx-x,dy=ny-y;
  area+=(x-ox)*(ny-oy)-(nx-ox)*(y-oy);
  if((dx||dy)&&lon>=Math.min(x,nx)-epsilon&&lon<=Math.max(x,nx)+epsilon&&lat>=Math.min(y,ny)-epsilon&&lat<=Math.max(y,ny)+epsilon&&Math.abs((lon-x)*dy-(lat-y)*dx)<=epsilon*Math.hypot(dx,dy))boundary=true;
  if((y>lat)!==(ny>lat)&&lon<(nx-x)*(lat-y)/(ny-y)+x)inside=!inside;
 }
 if(!Number.isFinite(area)||area===0)throw new Error('DWD-WFS flächenloser Polygonring');
 return boundary?2:inside?1:0;
}
function dwdPointInPolygonCoords(lat,lon,rings){
 if(!Array.isArray(rings)||!rings.length)throw new Error('DWD-WFS ohne Polygonringe');
 const [outer,...holes]=rings.map(r=>dwdRingLocation(lat,lon,r));
 return outer!==0&&(outer===2||holes.includes(2)||!holes.includes(1));
}
function dwdPointInGeometry(lat,lon,g){
 if(g?.type==='Polygon')return dwdPointInPolygonCoords(lat,lon,g.coordinates);
 // Validate every member, not only the first matching polygon.
 if(g?.type==='MultiPolygon'&&Array.isArray(g.coordinates)&&g.coordinates.length)return g.coordinates.map(p=>dwdPointInPolygonCoords(lat,lon,p)).some(Boolean);
 if(g?.type==='GeometryCollection'&&Array.isArray(g.geometries)&&g.geometries.length)return g.geometries.map(x=>dwdPointInGeometry(lat,lon,x)).some(Boolean);
 throw new Error('DWD-WFS ohne auswertbare Warngeometrie');
}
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
function meteoalarmTilePoint(lat,lon,z=10){
 if(Math.abs(lat)>85.05112878)throw new Error('MeteoAlarm point outside map projection');const n=2**z,px=(lon+180)/360*n,py=(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*n,x=Math.max(0,Math.min(n-1,Math.floor(px))),y=Math.max(0,Math.min(n-1,Math.floor(py)));return{z,x,y,px:px-x,py:py-y};
}
function meteoalarmTileContains(area,point){
 const x=point.px*area.extent,y=point.py*area.extent;let inside=false;
 for(const ring of area.rings){for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[j],b=ring[i],dx=b[0]-a[0],dy=b[1]-a[1],length=dx*dx+dy*dy,t=length?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/length)):0;if(Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)<=1)return true}if(pointInRing(y,x,ring))inside=!inside}
 return inside;
}
async function meteoalarmPointGeometry(code,lat,lon,referenceDate,zoom=10){
 const point=meteoalarmTilePoint(lat,lon,zoom),url=new URL(`https://visservice.meteoalarm.org/stream-buffers/live/tiles/${point.z}/${point.x}/${point.y}.mvt`);url.searchParams.set('preset','timeline');url.searchParams.set('referenceDate',`${referenceDate.slice(0,10)}T00:00:00.000Z`);
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort('MeteoAlarm geometry timeout'),15000);try{const response=await fetch(url.toString(),{signal:controller.signal,headers:{Accept:'*/*'},cf:{cacheTtl:300,cacheEverything:true}});if(!response.ok)throw new Error(`MeteoAlarm geometry HTTP ${response.status}`);
 const reader=response.body?.getReader();if(!reader)throw new Error('MeteoAlarm geometry missing body');const chunks=[];let length=0;try{for(;;){const{done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>2097152)throw new Error('MeteoAlarm geometry size budget');chunks.push(value)}}finally{await reader.cancel().catch(()=>{})}
 const bytes=new Uint8Array(length);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}// A tile without any warning area is delivered with an empty body (a valid, empty MVT).
 const areas=bytes.length?meteoalarmMvtAreas(bytes).filter(area=>area.country===code):[],matches=areas.filter(area=>meteoalarmTileContains(area,point));return{featureIds:new Set(matches.map(area=>area.featureId)),regionFeatureIds:new Set(areas.map(area=>area.featureId)),empty:!bytes.length,endpoint:url.toString()};}finally{clearTimeout(timer)}
}
async function meteoalarmGeometryServes(code,candidates,referenceDate){
 const tiles=new Map();for(const area of candidates){const[[west,south],[east,north]]=area.bb,lat=(Number(south)+Number(north))/2,lon=(Number(west)+Number(east))/2,tile=meteoalarmTilePoint(lat,lon,6);tiles.set(`${tile.x}/${tile.y}`,{lat,lon})}
 if(tiles.size>4)return false;
 const served=await Promise.all([...tiles.values()].map(({lat,lon})=>meteoalarmPointGeometry(code,lat,lon,referenceDate,6).then(region=>[...region.regionFeatureIds],()=>[]))),known=new Set(served.flat());
 return candidates.every(area=>known.has(String(area.featureId)));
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
 const pointAreas=[...byFeature.values()];let{geometry,geometryError}=await geometryRequest;
 // An empty point tile only excludes candidates whose geometry the same layer demonstrably serves
 // (coarser tile at each candidate's own box centre; the box around the point may lie in another tile).
 // Otherwise the geometry stays unverified and the name fallback applies.
 if(geometry?.empty&&byFeature.size&&!await meteoalarmGeometryServes(code,[...byFeature.values()],referenceDate)){geometry=undefined;geometryError='Wetterquelle vorübergehend nicht verfügbar.'}
 if(geometry)for(const featureId of byFeature.keys())if(!geometry.featureIds.has(featureId))byFeature.delete(featureId);const hazardGroups=new Map();for(const item of allHazards){const featureId=String(item?.featureId||''),typeId=number(item?.typeId),levelId=number(item?.levelId);if(!byFeature.has(featureId)||typeId===undefined||levelId===undefined)continue;const key=`${typeId}:${levelId}`,group=hazardGroups.get(key)||[];if(!group.some(row=>String(row.featureId)===featureId))group.push({featureId,typeId,levelId,area:byFeature.get(featureId)});hazardGroups.set(key,group)}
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
 const exact=[];for(const feature of features){const alert=dwdFeatureAlert(feature);if(alert&&dwdPointInGeometry(lat,lon,feature?.geometry))exact.push(alert)}return dedupeAlerts(exact);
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
function stormCatalogCacheKey(track,impact){return`${track.filter((_,index)=>index===0||index===track.length-1||index%2===0).map(point=>`${point.latitude.toFixed(2)},${point.longitude.toFixed(2)},${Math.round(point.minutes)}`).join('|')}:${Math.round(impact)}`}
function stormTrackQuerySamples(track){const samples=[];for(const point of track){if(point.minutes===0||point.minutes>=60||Math.round(point.minutes)%10===0)samples.push(point)}return samples.slice(0,8)}
function parseOverpassStormPlaces(raw){return(Array.isArray(raw?.elements)?raw.elements:[]).map(element=>{const latitude=number(element?.lat??element?.center?.lat),longitude=number(element?.lon??element?.center?.lon),name=normalizeStormPlaceName(element?.tags?.['name:de']||element?.tags?.name),placeType=String(element?.tags?.place||'').toLowerCase(),population=number(String(element?.tags?.population||'').replace(/[^0-9.]/g,''));if(latitude===undefined||longitude===undefined||!name)return null;return{name,latitude,longitude,placeType,population,countryCode:String(element?.tags?.['addr:country']||element?.tags?.['is_in:country_code']||'').toUpperCase()||undefined}}).filter(Boolean)}
// Overpass reports an aborted query with HTTP 200 and a remark; its empty or partial elements are missing data.
async function readOverpassPayload(response){const payload=await response.json();if(/runtime error/i.test(String(payload?.remark||'')))throw new Error('Overpass-Abfrage abgebrochen');return payload}
async function overpassStormPlaces(track,impact){
 const key=stormCatalogCacheKey(track,impact),cached=stormPlaceCatalogCache.get(key);if(cached&&cached.expires>Date.now())return cached.places;
 const clauses=[];for(const point of stormTrackQuerySamples(track)){const radius=Math.round(Math.max(4500,(impact+Math.max(0,Number(point.uncertaintyKm)||0)+2)*1000)),center=`${radius},${Number(point.latitude).toFixed(5)},${Number(point.longitude).toFixed(5)}`;for(const kind of ['node','way','relation'])clauses.push(`${kind}["place"~"^(city|town|village|hamlet|suburb)$"](around:${center});`)}
 const query=`[out:json][timeout:6];(${clauses.join('')});out center tags;`,body=new URLSearchParams({data:query}).toString();
 const requests=OVERPASS_ENDPOINTS.map(async endpoint=>{const response=await fetchWithDeadline(endpoint,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded;charset=UTF-8','User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://github.com/MeteoMartini/MID)`},body},6000);if(!response.ok)throw new Error(`${new URL(endpoint).hostname}: HTTP ${response.status}`);return parseOverpassStormPlaces(await readOverpassPayload(response))});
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
 if(!inGermanyBounds(lat,lon)&&directCountryCode(country)!=='DE')return{available:false,coverage:false,provider:'DWD KONRAD3D',product:'KONRAD3D',cellsFound:0,nearbyCells:[],summary:'KONRAD3D ist auf Deutschland und das unmittelbare Umfeld begrenzt.',temporalResolutionMinutes:5,license:'Daten: Deutscher Wetterdienst'};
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
async function unzipFirstText(bytes,accept=()=>true){const array=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes),view=new DataView(array.buffer,array.byteOffset,array.byteLength);let eocd=-1;for(let i=array.length-22;i>=Math.max(0,array.length-65557);i--){if(zipU32(view,i)===0x06054b50){eocd=i;break}}if(eocd<0)throw new Error('ZIP-Endverzeichnis fehlt');const entries=zipU16(view,eocd+10),centralOffset=zipU32(view,eocd+16);let ptr=centralOffset;for(let index=0;index<entries&&ptr+46<=array.length;index++){if(zipU32(view,ptr)!==0x02014b50)break;const method=zipU16(view,ptr+10),compressedSize=zipU32(view,ptr+20),nameLength=zipU16(view,ptr+28),extraLength=zipU16(view,ptr+30),commentLength=zipU16(view,ptr+32),localOffset=zipU32(view,ptr+42),name=new TextDecoder().decode(array.slice(ptr+46,ptr+46+nameLength));ptr+=46+nameLength+extraLength+commentLength;if(!/\.txt$/i.test(name)||/^meta_data/i.test(name)||/Beschreibung_Stationen/i.test(name)||!accept(name))continue;if(localOffset+30>array.length||zipU32(view,localOffset)!==0x04034b50)continue;const localNameLength=zipU16(view,localOffset+26),localExtraLength=zipU16(view,localOffset+28),start=localOffset+30+localNameLength+localExtraLength,end=start+compressedSize;if(end>array.length)continue;const compressed=array.slice(start,end);let raw;if(method===0)raw=compressed;else if(method===8){const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw'));raw=new Uint8Array(await new Response(stream).arrayBuffer())}else continue;return new TextDecoder().decode(raw)}throw new Error('Keine lesbare Produktdatei im ZIP')}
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
async function osmSurfaceContext(lat,lon){const radius=650,query=`[out:json][timeout:6];(way(around:450,${lat.toFixed(5)},${lon.toFixed(5)})["building"];way(around:${radius},${lat.toFixed(5)},${lon.toFixed(5)})["landuse"~"residential|commercial|industrial|retail|forest|farmland|meadow|grass|orchard"];way(around:${radius},${lat.toFixed(5)},${lon.toFixed(5)})["natural"~"wood|scrub|grassland|water|wetland"];way(around:${radius},${lat.toFixed(5)},${lon.toFixed(5)})["leisure"="park"];);out center 700;`,body=`data=${encodeURIComponent(query)}`;let payload=null,lastError;for(const endpoint of OVERPASS_ENDPOINTS){try{const response=await fetchWithDeadline(endpoint,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded;charset=UTF-8','User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://github.com/MeteoMartini/MID)`},body,cf:{cacheTtl:21600,cacheEverything:true}},7000);if(!response.ok)throw new Error(`${new URL(endpoint).hostname}: HTTP ${response.status}`);payload=await readOverpassPayload(response);break}catch(error){lastError=error}}if(!payload)throw lastError??new Error('OSM-Oberflächenkontext nicht verfügbar');let buildings=0,residential=0,commercial=0,forest=0,open=0,water=0;for(const element of Array.isArray(payload?.elements)?payload.elements:[]){const point=surfaceElementPoint(element);if(!point||distance(lat,lon,point.lat,point.lon)>radius)continue;const tags=element?.tags||{},landuse=String(tags.landuse||''),natural=String(tags.natural||''),leisure=String(tags.leisure||'');if(tags.building&&distance(lat,lon,point.lat,point.lon)<=450)buildings++;if(/residential/.test(landuse))residential++;if(/commercial|industrial|retail/.test(landuse))commercial++;if(/forest/.test(landuse)||/wood|scrub/.test(natural))forest++;if(/farmland|meadow|grass|orchard/.test(landuse)||/grassland/.test(natural)||leisure==='park')open++;if(/water|wetland/.test(natural))water++}const builtIntensity=clamp(buildings/150+(residential?0.15:0)+(commercial?0.22:0),0,1),surfaceClass=water&&buildings<5?'water':forest>=2&&buildings<20?'wooded':builtIntensity>=.75?'dense-built':builtIntensity>=.25?'built':open>=2?'open':'mixed',roughnessLengthM=surfaceClass==='water'?.0002:surfaceClass==='open'?.04:surfaceClass==='mixed'?.15:surfaceClass==='built'?.55:surfaceClass==='dense-built'?1.2:1.0;return{surfaceClass,builtIntensity:Number(builtIntensity.toFixed(3)),roughnessLengthM,buildingCount:buildings,landuseSignals:{residential,commercial,forest,open,water},source:'OpenStreetMap-Morphologieproxy'}}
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
// Only SMHI's hourly parameters serve station-set/all; the per-minute parameters (43-51) return 404 there.
const SMHI_PARAMETERS=[['1','temp','temperature',60],['6','relativeHumidity','humidity',60],['9','pressureMsl','pressure',60],['4','windSpeed','windSpeed',60],['3','windDirection','windDirection',60],['12','visibility_m','visibility',60],['16','cloudCover','cloudCover',60],['39','dewp','dewPoint',60],['7','precipitation','precipitation',60],['21','windGust','windGust',60]];
function smhiStationRows(payload){return Array.isArray(payload?.station)?payload.station:Array.isArray(payload?.stations)?payload.stations:Array.isArray(payload)?payload:[]}
function smhiLatestValue(station){const values=Array.isArray(station?.value)?station.value:Array.isArray(station?.values)?station.values:[];return values.map(item=>({value:localeNumber(item?.value??item),time:safeDate(item?.date??item?.time??item?.timestamp),quality:String(item?.quality||'')})).filter(item=>item.value!==undefined).sort((a,b)=>Date.parse(b.time||'')-Date.parse(a.time||''))[0]}
// SMHI reports 0.0 m as a placeholder for its ADDITIONAL (partner) stations without a surveyed height.
function smhiElevation(station){const height=number(station?.height??station?.elevation);return height===0&&station?.measuringStations==='ADDITIONAL'?undefined:height}
async function smhiRows(lat,lon,radiusKm){const settled=await Promise.allSettled(SMHI_PARAMETERS.map(async([id,key,field,resolutionMinutes])=>{const response=await fetchWithDeadline(`${SMHI_METOBS_ROOT}${id}/station-set/all/period/latest-hour/data.json`,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`},cf:{cacheTtl:60,cacheEverything:true}},9000);if(!response.ok)throw new Error(`SMHI ${id} HTTP ${response.status}`);return{key,field,resolutionMinutes,payload:await response.json()}})),map=new Map();for(const result of settled){if(result.status!=='fulfilled')continue;const{key,field,resolutionMinutes,payload}=result.value;for(const station of smhiStationRows(payload)){const slat=number(station?.latitude??station?.lat),slon=number(station?.longitude??station?.lon);if(slat===undefined||slon===undefined)continue;const dist=distance(lat,lon,slat,slon);if(dist>Math.min(120,radiusKm)*1000)continue;const latest=smhiLatestValue(station);if(!latest)continue;const id=String(station?.key??station?.id??station?.stationId??`${slat}:${slon}`),row=map.get(id)??{stationId:id,name:String(station?.name??id),lat:slat,lon:slon,elevation:smhiElevation(station),distance:dist,windUnit:'kmh',reportTime:latest.time,qcLabel:'SMHI quality-controlled observation',fieldTemporalResolutionMinutes:{},fieldObservedAt:{}};row[key]=(key==='windSpeed'||key==='windGust')?latest.value*3.6:latest.value;row.fieldTemporalResolutionMinutes[field]=resolutionMinutes;if(latest.time)row.fieldObservedAt[field]=latest.time;if(key==='precipitation')row.precipitationMinutes=60;if(latest.time&&(!row.reportTime||Date.parse(latest.time)>Date.parse(row.reportTime)))row.reportTime=latest.time;if(latest.quality)row.qcLabel=`SMHI QC ${latest.quality}`;map.set(id,row)}}return[...map.values()].filter(row=>number(row.temp)!==undefined||number(row.windSpeed)!==undefined||number(row.pressureMsl)!==undefined).sort((a,b)=>a.distance-b.distance).slice(0,18).map(row=>officialObservationRow(row,'SMHI MetObs'))}

function nwsMeasurement(value,scale=1){const raw=number(value?.value??value);return raw===undefined?undefined:raw*scale}
// Convert by the unit the source declares; an unknown unit yields no value rather than a guessed one.
function declaredKmh(value,unit){const raw=number(value),code=String(unit||'').toLowerCase().replace('wmounit:','');if(raw===undefined)return undefined;if(code==='km/h'||code==='km_h-1')return raw;if(code==='m/s'||code==='m_s-1')return raw*3.6;if(code==='kt'||code==='knot')return raw*1.852;return undefined}
function declaredMillimetres(value,unit){const raw=number(value),code=String(unit||'').toLowerCase().replace('wmounit:','');if(raw===undefined)return undefined;if(code==='mm')return raw;if(code==='m')return raw*1000;return undefined}
async function nwsRows(lat,lon,radiusKm){const point=await fetchJson(`${NWS_POINTS}${lat.toFixed(4)},${lon.toFixed(4)}`,{'Accept':'application/geo+json'}),stationsUrl=point?.properties?.observationStations;if(!stationsUrl)return[];const stationsPayload=await fetchJson(stationsUrl,{'Accept':'application/geo+json'}),stations=(Array.isArray(stationsPayload?.features)?stationsPayload.features:[]).map(feature=>{const coordinates=feature?.geometry?.coordinates??[],slon=number(coordinates[0]),slat=number(coordinates[1]);return slat===undefined||slon===undefined?null:{id:String(feature?.properties?.stationIdentifier??feature?.id?.split('/').at(-1)??''),name:String(feature?.properties?.name??feature?.properties?.stationIdentifier??'NWS station'),lat:slat,lon:slon,elevation:nwsMeasurement(feature?.properties?.elevation),distance:distance(lat,lon,slat,slon)}}).filter(station=>station&&station.id&&station.distance<=radiusKm*1000).sort((a,b)=>a.distance-b.distance).slice(0,7),settled=await Promise.allSettled(stations.map(async station=>{const payload=await fetchJson(`https://api.weather.gov/stations/${encodeURIComponent(station.id)}/observations/latest`,{'Accept':'application/geo+json'}),p=payload?.properties??{},clouds=Array.isArray(p?.cloudLayers)?p.cloudLayers:undefined;return officialObservationRow({stationId:station.id,name:station.name,lat:station.lat,lon:station.lon,elevation:station.elevation,reportTime:safeDate(p?.timestamp),temp:nwsMeasurement(p?.temperature),dewp:nwsMeasurement(p?.dewpoint),relativeHumidity:nwsMeasurement(p?.relativeHumidity),pressureMsl:nwsMeasurement(p?.seaLevelPressure)/100,altim:nwsMeasurement(p?.barometricPressure)/100,windDirection:nwsMeasurement(p?.windDirection),windSpeed:declaredKmh(p?.windSpeed?.value,p?.windSpeed?.unitCode),windGust:declaredKmh(p?.windGust?.value,p?.windGust?.unitCode),visibility_m:nwsMeasurement(p?.visibility),precipitation:declaredMillimetres(p?.precipitationLastHour?.value,p?.precipitationLastHour?.unitCode),precipitationMinutes:60,clouds,distance:station.distance,windUnit:'kmh',siteClass:stationSiteClass(station.name,'NWS')},'US National Weather Service / MADIS')}));return settled.flatMap(result=>result.status==='fulfilled'&&result.value?[result.value]:[])}
function propertyNumber(properties,...keys){for(const key of keys){const value=featureProp(properties,key);const parsed=localeNumber(value);if(parsed!==undefined)return parsed}return undefined}
// SWOB holds weeks of per-minute reports. Without a time filter the first records are old, so the
// query is bounded and sorted by observation time and every row needs a current timestamp.
const ECCC_WINDOW_MINUTES=75,ECCC_FIELDS='date_tm-value,msc_id-value,stn_nam-value,air_temp,air_temp-uom,dwpt_temp,rel_hum,avg_wnd_spd_10m_pst10mts,avg_wnd_spd_10m_pst10mts-uom,avg_wnd_dir_10m_pst10mts,avg_wnd_spd_10m_pst2mts,avg_wnd_spd_10m_pst2mts-uom,avg_wnd_dir_10m_pst2mts,avg_wnd_spd_10m_pst1mt,avg_wnd_spd_10m_pst1mt-uom,avg_wnd_dir_10m_pst1mt,max_wnd_spd_10m_pst1hr,max_wnd_spd_10m_pst1hr-uom,max_wnd_gst_spd_10m_pst10mts,max_wnd_gst_spd_10m_pst10mts-uom,mslp,mslp-uom,pcpn_amt_pst1hr,vis,vis-uom';
// Airport reports carry 2-minute means instead of the 10-minute fields. Speed and direction
// always come from the same averaging period.
function ecccWind(p){for(const [period,minutes] of [['pst10mts',10],['pst2mts',2],['pst1mt',1]]){const speed=declaredKmh(p[`avg_wnd_spd_10m_${period}`],p[`avg_wnd_spd_10m_${period}-uom`]);if(speed!==undefined)return{speed,minutes,direction:number(p[`avg_wnd_dir_10m_${period}`])}}return{}}
async function ecccRows(lat,lon,radiusKm){
 const [west,south,east,north]=bboxAround(lat,lon,Math.min(180,radiusKm)),url=new URL(ECCC_GEOMET),now=Date.now(),stamp=time=>new Date(time).toISOString().slice(0,19)+'Z';
 url.searchParams.set('bbox',[west,south,east,north].map(value=>value.toFixed(5)).join(','));url.searchParams.set('datetime',`${stamp(now-ECCC_WINDOW_MINUTES*60000)}/${stamp(now)}`);url.searchParams.set('sortby','-date_tm-value');url.searchParams.set('properties',ECCC_FIELDS);url.searchParams.set('limit','3000');url.searchParams.set('f','json');
 const payload=await fetchJson(url.toString(),{'Accept':'application/geo+json'}),features=Array.isArray(payload?.features)?payload.features:[],stations=new Map();
 for(const feature of features){
  const p=feature?.properties??{},coordinates=feature?.geometry?.coordinates??[],slon=number(coordinates[0]),slat=number(coordinates[1]),time=safeDate(p['date_tm-value']),age=now-Date.parse(time||''),id=String(p['msc_id-value']||p['stn_nam-value']||'');
  if(!id||slat===undefined||slon===undefined||!(age>=-600000&&age<=(ECCC_WINDOW_MINUTES+15)*60000))continue;
  const previous=stations.get(id);if(previous&&Date.parse(previous.reportTime)>=Date.parse(time))continue;
  const dist=distance(lat,lon,slat,slon);if(dist>radiusKm*1000)continue;
  const temp=String(p['air_temp-uom']||'').endsWith('C')?number(p.air_temp):undefined,wind=ecccWind(p),hourGust=declaredKmh(p.max_wnd_spd_10m_pst1hr,p['max_wnd_spd_10m_pst1hr-uom']),recentGust=declaredKmh(p.max_wnd_gst_spd_10m_pst10mts,p['max_wnd_gst_spd_10m_pst10mts-uom']);if(temp===undefined&&wind.speed===undefined)continue;
  const visibilityUnit=String(p['vis-uom']||'').toLowerCase(),visibility=number(p.vis);
  stations.set(id,officialObservationRow({stationId:id,name:String(p['stn_nam-value']||'ECCC SWOB'),lat:slat,lon:slon,elevation:number(coordinates[2]),reportTime:time,temp,dewp:temp===undefined?undefined:number(p.dwpt_temp),relativeHumidity:number(p.rel_hum),pressureMsl:String(p['mslp-uom']||'').toLowerCase()==='hpa'?number(p.mslp):undefined,windDirection:wind.direction,windSpeed:wind.speed,windGust:hourGust??recentGust,visibility_m:visibility===undefined?undefined:visibilityUnit==='km'?visibility*1000:visibilityUnit==='m'?visibility:undefined,precipitation:number(p.pcpn_amt_pst1hr),precipitationMinutes:60,fieldTemporalResolutionMinutes:{windSpeed:wind.minutes,windDirection:wind.minutes,windGust:hourGust!==undefined?60:10,precipitation:60},distance:dist,windUnit:'kmh'},'Environment and Climate Change Canada / SWOB-GeoMet'));
 }
 return[...stations.values()].sort((a,b)=>a.distance-b.distance).slice(0,20);
}
function aemetCoordinate(value){const raw=String(value??'').trim().toUpperCase();const direct=localeNumber(raw);if(direct!==undefined&&/^-?\d+(?:[.,]\d+)?$/.test(raw))return direct;const match=raw.match(/^(\d{2,3})(\d{2})(\d{2})?([NSEW])$/);if(!match)return undefined;const degrees=Number(match[1]),minutes=Number(match[2]),seconds=Number(match[3]||0),sign=/[SW]/.test(match[4])?-1:1;return sign*(degrees+minutes/60+seconds/3600)}
async function aemetRows(lat,lon,radiusKm,env){const key=String(env?.MID_AEMET_API_KEY||env?.AEMET_API_KEY||'').trim();if(!key)return[];const response=await fetchWithDeadline('https://opendata.aemet.es/opendata/api/observacion/convencional/todas',{headers:{Accept:'application/json',api_key:key,'User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`}},10000);if(!response.ok)throw new Error(`AEMET OpenData HTTP ${response.status}`);const meta=await response.json(),dataUrl=String(meta?.datos||'');if(!/^https:\/\//i.test(dataUrl))throw new Error('AEMET OpenData ohne Daten-URL');const dataResponse=await fetchWithDeadline(dataUrl,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION}`}},12000);if(!dataResponse.ok)throw new Error(`AEMET Daten HTTP ${dataResponse.status}`);const raw=await dataResponse.json(),items=Array.isArray(raw)?raw:[];return items.map(item=>{const slat=aemetCoordinate(item?.lat),slon=aemetCoordinate(item?.lon);if(slat===undefined||slon===undefined)return null;const dist=distance(lat,lon,slat,slon);if(dist>radiusKm*1000)return null;const temp=localeNumber(item?.ta),wind=localeNumber(item?.vv),gust=localeNumber(item?.vmax);if(temp===undefined&&wind===undefined)return null;return officialObservationRow({stationId:String(item?.idema||item?.indicativo||`${slat}:${slon}`),name:String(item?.ubi||item?.nombre||item?.idema||'AEMET'),lat:slat,lon:slon,elevation:localeNumber(item?.alt),reportTime:safeDate(item?.fint??item?.fecha),temp,relativeHumidity:localeNumber(item?.hr),pressureMsl:localeNumber(item?.pres_nmar),pressure:localeNumber(item?.pres),windDirection:localeNumber(item?.dv),windSpeed:wind===undefined?undefined:wind*3.6,windGust:gust===undefined?undefined:gust*3.6,precipitation:localeNumber(item?.prec),precipitationMinutes:60,distance:dist,windUnit:'kmh'},'AEMET OpenData')}).filter(Boolean).sort((a,b)=>a.distance-b.distance).slice(0,20)}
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

/** ALBINA local Tirol feed, automatic unverified station values. The licence of lawinen.report covers only the avalanche
 * services; Land Tirol publishes both operators below as open data (CC BY 4.0, data.gv.at bb43170b-30fb-48aa-893f-51c60d27056f).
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
  const depth=alpineNumber(p.HS,0,20),change=alpineNumber(p.HSD_24,-20,20),ta=alpineNumber(p.TA,190,340),rh=alpineNumber(p.RH,0,1),iced=p.VW===0&&p.VW_MAX===0&&ta!==undefined&&ta<=275.15,vw=iced?undefined:alpineNumber(p.VW,0,120),vg=iced?undefined:alpineNumber(p.VW_MAX,0,150); // vereister Windmesser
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
   const r=await fetch(ALPINE_OBSERVATION_URL,{headers:{Accept:'application/geo+json, application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION} (+https://github.com/MeteoMartini/MID)`},redirect:'error',signal:AbortSignal.timeout(8000)});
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
 return Number.isFinite(index)&&index>=-1&&index<=6?index:-1;
}

/** Die sieben Stufen der amtlichen DWD-Legende (POLLENINT 0 bis 6) als DWD-Code. Der Text gilt zuerst;
 * bei unbekanntem Wortlaut hilft der Index. Eine 0 ohne passenden Text bleibt unbekannt, weil sie auch ein Leerwert sein kann. */
function dwdPollenLevelCode(text,index){
 const codes=['0','0-1','1','1-2','2','2-3','3'],words=['keine','keine bis gering','gering','gering bis mittel','mittel','mittel bis hoch','hoch'];
 const word=text.trim().toLowerCase().replace(/\s*belastung$/,'').replaceAll('geringe','gering').replaceAll('mittlere','mittel').replaceAll('hohe','hoch'),level=words.indexOf(word);
 return level>=0?codes[level]:codes.includes(word)?word:index>0?codes[index]??text:text;
}

/** Der DWD liefert eine Region je nach Lage in mehreren Teilflächen, jeweils als eigenes Feature mit derselben CELL_ID.
 * Jede Teilfläche bleibt als einfaches Polygon erhalten. Flächen mit Löchern stehen am Ende, weil ältere App-Stände Löcher nicht auswerten. */
function dwdPollenRegions(features){
 const seen=new Set(),regions=[];
 for(const feature of features){
  const id=Number(feature?.properties?.CELL_ID),name=String(feature?.properties?.GEN||''),geometry=feature?.geometry;
  const polygons=geometry?.type==='MultiPolygon'?geometry.coordinates:geometry?.type==='Polygon'?[geometry.coordinates]:[];
  for(const coordinates of polygons){const key=`${id}:${JSON.stringify(coordinates)}`;if(seen.has(key))continue;seen.add(key);regions.push({id,name,geometry:{type:'Polygon',coordinates}})}
 }
 return regions.sort((a,b)=>Number(a.geometry.coordinates.length>1)-Number(b.geometry.coordinates.length>1)||a.id-b.id);
}
/** Eine Zeile je Region, Pollenart und Tag. Widersprechen sich Teilflächen, gilt der Wert als fehlend. */
function dwdPollenRows(features){
 const rows=new Map();
 for(const feature of features){
  const props=feature?.properties||{},pollenValue=String(props.PARAMETER_VALUE??''),pollenInt=dwdPollenNativeIndex(props.POLLENINT),row={regionId:Number(props.CELL_ID),regionName:String(props.GEN||''),pollenType:String(props.PARAMETER_NAME||'').replace('ß','ss'),pollenValue:dwdPollenLevelCode(pollenValue,pollenInt),pollenInt,forecastDate:String(props.FORECAST_DATE||'').slice(0,10),expires:String(props.EXPIRES||''),effective:String(props.EFFECTIVE||'')},key=`${row.regionId}|${row.pollenType}|${row.forecastDate}`,known=rows.get(key);
  if(!known)rows.set(key,row);else if(known.pollenValue!==row.pollenValue)rows.set(key,{...known,pollenValue:'-1',pollenInt:-1});
 }
 return[...rows.values()];
}
/** EFFECTIVE enthält nur das Datum. Der Ausgabezeitpunkt steht in SYSTEM_DATE; fehlt er, bleibt der Produktstand offen. */
function dwdPollenIssuedAt(features){
 const times=features.map(feature=>Date.parse(String(feature?.properties?.SYSTEM_DATE||''))).filter(Number.isFinite);
 return times.length?new Date(times.reduce((latest,time)=>Math.max(latest,time))).toISOString():undefined;
}
async function dwdPollenFeatures(params){
 const query=new URLSearchParams({service:'WFS',version:'2.0.0',request:'GetFeature',typeName:'dwd:Pollenflug',outputFormat:'application/json',count:'5000',...params});
 const response=await fetchWithDeadline(`${DWD_POLLEN_WFS}?${query.toString()}`,{headers:{Accept:'application/json','User-Agent':`MID-weather-dashboard/${WORKER_VERSION} https://midwx.app/`}},20000);if(!response.ok)throw new Error(`DWD Pollenflug WFS HTTP ${response.status}`);
 const text=await response.text();let payload;try{payload=JSON.parse(text)}catch{throw new Error('DWD Pollenflug WFS: ungültige JSON-Antwort')}
 const features=Array.isArray(payload?.features)?payload.features:[];if(!features.length)throw new Error('DWD Pollenflug WFS: leere Antwort');return features;
}
/** Die Flächen sind für jede Pollenart und jeden Tag gleich. Darum kommen die Werte ohne Geometrie und die Flächen nur einmal:
 * rund 2 statt 25 MB. Große Antworten bleiben beim DWD zeitweise hängen. */
async function dwdPollenForecast(){
 const valueFeatures=await dwdPollenFeatures({propertyName:'CELL_ID,GEN,PARAMETER_NAME,PARAMETER_VALUE,POLLENINT,FORECAST_DATE,EXPIRES,EFFECTIVE,SYSTEM_DATE'});
 const areaFeatures=await dwdPollenFeatures({cql_filter:`PARAMETER_NAME='${POLLEN_TYPES[0]}' AND FORECAST_DATE='${valueFeatures[0]?.properties?.FORECAST_DATE}'`});
 const regions=dwdPollenRegions(areaFeatures),forecasts=dwdPollenRows(valueFeatures),expiresTimes=forecasts.map(row=>Date.parse(row.expires)).filter(Number.isFinite),productUpdatedAt=dwdPollenIssuedAt(valueFeatures),productExpiresAt=expiresTimes.length?new Date(Math.max(...expiresTimes)).toISOString():undefined;
 return{regions,pollenTypes:POLLEN_TYPES,forecasts,provider:'Deutscher Wetterdienst',source:'DWD Geoserver WFS - dwd:Pollenflug',productUpdatedAt,productExpiresAt}
}
