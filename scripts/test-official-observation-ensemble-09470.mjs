import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=path=>readFile(new URL(`../${path}`,import.meta.url),'utf8');
const [pkgText,baselineText,weather,quality,app,worker,env,change]=await Promise.all([
 read('package.json'),read('MID_BASELINE.json'),read('src/weather.ts'),read('src/sourceQuality.ts'),read('src/App.tsx'),read('worker/metar-proxy.js'),read('.env.example'),read('CHANGELOG.md')
]);
// Behaviour: the official adapters convert by the declared unit, never show old or untimed reports
// and read only SMHI resources that exist.
{
 const originalFetch=globalThis.fetch,now=Date.now(),iso=minutes=>new Date(now-minutes*60000).toISOString(),requests=[];
 const swob=(minutes,extra={})=>({geometry:{coordinates:[-114,51.1,1083]},properties:{'date_tm-value':minutes===null?undefined:iso(minutes),'msc_id-value':'3031094','stn_nam-value':'CALGARY TEST','air_temp':-8.8,'air_temp-uom':'°C','dwpt_temp':-12.3,'avg_wnd_spd_10m_pst10mts':10,'avg_wnd_spd_10m_pst10mts-uom':'km/h','max_wnd_spd_10m_pst1hr':5,'max_wnd_spd_10m_pst1hr-uom':'m/s',...extra}});
 try{
  globalThis.fetch=async input=>{
   const url=new URL(String(input instanceof Request?input.url:input));requests.push(url);
   if(url.hostname==='api.weather.gc.ca')return Response.json({features:[swob(2,{'msc_id-value':'3031092','stn_nam-value':'AIRPORT TEST','avg_wnd_spd_10m_pst10mts':undefined,'avg_wnd_dir_10m_pst10mts':90,'avg_wnd_spd_10m_pst2mts':7,'avg_wnd_spd_10m_pst2mts-uom':'km/h','avg_wnd_dir_10m_pst2mts':350,'max_wnd_spd_10m_pst1hr':undefined,'max_wnd_gst_spd_10m_pst10mts':30,'max_wnd_gst_spd_10m_pst10mts-uom':'km/h'}),swob(3),swob(1,{air_temp:-9}),swob(60*24*29,{'msc_id-value':'old'}),swob(null,{'msc_id-value':'untimed'})]});
   if(url.hostname==='api.weather.gov'){
    if(url.pathname.startsWith('/points/'))return Response.json({properties:{observationStations:'https://api.weather.gov/test/stations'}});
    if(url.pathname==='/test/stations')return Response.json({features:[{geometry:{coordinates:[-104.9,39.6]},properties:{stationIdentifier:'KTST'}}]});
    return Response.json({properties:{timestamp:iso(5),temperature:{value:6,unitCode:'wmoUnit:degC'},windSpeed:{value:24,unitCode:'wmoUnit:km_h-1'},windGust:{value:10,unitCode:'wmoUnit:m_s-1'},precipitationLastHour:{value:1.5,unitCode:'wmoUnit:mm'}}});
   }
   if(url.hostname==='opendata-download-metobs.smhi.se'){
    const id=url.pathname.match(/parameter\/(\d+)\//)[1];
    if(!['1','3','4','6','7','9','12','16','21','39'].includes(id))return new Response('',{status:404});
    return Response.json({station:[{key:'1',name:'Kiruna',height:0,measuringStations:'ADDITIONAL',latitude:67.86,longitude:20.23,value:[{date:now-600000,value:'4',quality:'G'}]}]});
   }
   return new Response('',{status:503});
  };
  const built=await import(`../worker/metar-proxy.js?station-units=${now}`);
  const rows=async(query,provider)=>(await(await built.default.fetch(new Request(`https://mid.test/?${query}&fast=1`),{})).json()).data.filter(row=>row.provider.includes(provider));
  const canada=await rows('lat=51.05&lon=-114.07&country=CA','SWOB');
  assert.equal(canada.length,2,'One current row per station; old and untimed reports are dropped.');
  const airportRow=canada.find(row=>row.name==='AIRPORT TEST');assert.equal(airportRow.windSpeed,7);assert.equal(airportRow.windDirection,350,'Direction follows the period of the speed.');assert.equal(airportRow.windGust,30);assert.equal(airportRow.fieldTemporalResolutionMinutes.windSpeed,2,'The mean period travels with the value.');assert.equal(airportRow.fieldTemporalResolutionMinutes.windDirection,2);canada.splice(canada.indexOf(airportRow),1);
  assert.equal(canada[0].temp,-9);assert.equal(canada[0].windSpeed,10);assert.equal(canada[0].windGust,18);assert.equal(canada[0].dewp,-12.3);assert.equal(canada[0].elevation,1083);assert.equal(canada[0].name,'CALGARY TEST');assert.ok(canada[0].reportTime);
  const query=requests.find(url=>url.hostname==='api.weather.gc.ca').searchParams;
  assert.match(query.get('datetime'),/^.+Z\/.+Z$/);assert.equal(query.get('sortby'),'-date_tm-value');
  const usa=await rows('lat=39.7&lon=-105&country=US','National Weather Service');
  assert.equal(usa[0].windSpeed,24,'km/h stays km/h.');assert.equal(usa[0].windGust,36);assert.equal(usa[0].precipitation,1.5,'mm stays mm.');
  const sweden=await rows('lat=67.86&lon=20.23&country=SE','SMHI');
  assert.equal(sweden.length,1);assert.equal(sweden[0].temp,4);assert.equal(sweden[0].windSpeed,14.4);assert.equal(sweden[0].elevation??null,null,'Placeholder height is missing, not sea level.');
 }finally{globalThis.fetch=originalFetch}
}
const pkg=JSON.parse(pkgText),baseline=JSON.parse(baselineText);
const versionParts=String(pkg.version).split('.').map(Number);
assert.ok(versionParts.length===4&&versionParts.every(Number.isFinite),'Ungültige MID-Version.');
const minimum=[0,9,47,0];
assert.ok(versionParts.some((value,index)=>value>minimum[index]&&versionParts.slice(0,index).every((part,partIndex)=>part===minimum[partIndex]))||versionParts.every((value,index)=>value===minimum[index]),'Der amtliche Beobachtungs-/Ensemblevertrag gilt ab MID v0.9.47.0.');
assert.equal(baseline.releaseVersion,pkg.version);

// Direkter DWD-SYNOP-Pfad und echter Bright-Sky-Rückfall.
assert.match(worker,/stationlist_synoptic_germany\.csv/);
assert.match(worker,/weather_reports\/poi\//);
assert.match(worker,/DWD SYNOP \/ OpenData POI/);
assert.match(worker,/direct\.length\?\[\]:brightSkyRows/);
assert.match(worker,/age>4\*3600000\|\|age<-45\*60000/);

// Country-aware amtliche Brokerpfade.
for(const token of ['SMHI MetObs','Finnish Meteorological Institute / Open Data','US National Weather Service / MADIS','Environment and Climate Change Canada / SWOB-GeoMet','AEMET OpenData','MeteoSwiss SwissMetNet','KNMI 10-min In-situ'])assert.ok(worker.includes(token),token);
assert.match(weather,/country:country/);
assert.match(worker,/country==='SE'/);
assert.match(worker,/country==='FI'/);
assert.match(worker,/country==='US'/);
assert.match(worker,/country==='CA'/);

// Straßenwetter ist spezialisierte Quelle und kein universeller Stationssieger.
assert.match(quality,/const ROAD_WEATHER:StationSourcePolicy=/);
assert.match(quality,/road&&\(field==='windSpeed'.*field==='precipitation'\)\)return\{quality:\.08/s);
assert.match(worker,/MID_DWD_ROAD_WEATHER_POINT_ENDPOINT/);
assert.match(worker,/sourceType.*road-weather|road-weather/);

// Parameterweise Herkunft bis zur Oberfläche.
assert.match(weather,/export type StationFieldSource=/);
assert.match(weather,/fieldSources\?:StationFieldSources/);
assert.match(weather,/stationFieldSourcesFromAnalysis/);
assert.match(app,/Messwertquellen/);
assert.match(app,/fieldFresh=\(field:StationAnalysisField\)=>stationFieldObservationUsable/);
assert.match(app,/const fieldSourceInfo=.*fieldSourceRows\(group\.fields\)/);
assert.match(app,/amtliche Bodenbeobachtung/);
assert.match(app,/Straßenwetter/);

// HGEFS nur als Mean/Spread, Regionalensembles als Adaptermodelle mit Familiengruppen.
const fullModelBlock=weather.slice(weather.indexOf('const ensembleModels:'),weather.indexOf('type EnsembleMeanModel'));
const meanModelBlock=weather.slice(weather.indexOf('const meanModels:'),weather.indexOf("const ENSEMBLE_CACHE_PREFIX"));
assert.ok(!fullModelBlock.includes('ncep_hgefs025_ensemble_mean'),'HGEFS darf nicht als Full-Member-Modell geführt werden');
assert.ok(meanModelBlock.includes('ncep_hgefs025_ensemble_mean'));
assert.match(weather,/model.distributionMode==='mean-spread'/);
assert.match(weather,/probabilityQuality='native-members' as const/);
assert.ok(!weather.includes('estimatedRainProbabilityVals'));
assert.match(weather,/memberCount:rows\.length/);
assert.match(weather,/precipitationProbabilityQuality:probabilityQuality/);
assert.match(weather,/days:\[\],models:\[\],runs:\[\],scenarios:\[\],diagnostic/);
assert.match(weather,/knmi_harmonie_arome_cy43_eps.*uwc-west-harmonie-eps.*maxDays:2\.5/);
assert.match(weather,/eccc_reps.*eccc-reps.*maxDays:3/);
assert.match(weather,/DIRECT_REGIONAL_ENSEMBLE_MODELS=new Set\(\['icon_d2_ruc_eps','knmi_harmonie_arome_cy43_eps','eccc_reps'\]\)/);
assert.match(weather,/if\(directRegional\)throw/);
assert.match(worker,/MID_KNMI_HARMONIE_EPS_POINT_ENDPOINT/);
assert.match(worker,/MID_ECCC_REPS_POINT_ENDPOINT/);

// Kein neuer generischer Binärdecoder als Laufzeitabhängigkeit; Adaptervertrag dokumentiert.
for(const forbidden of ['eccodes','bufr-js','grib2-simple','wgrib'])assert.ok(!pkgText.toLowerCase().includes(forbidden),`unerwartete Decoder-Abhängigkeit: ${forbidden}`);
assert.match(env,/bewusst keine rohen BUFR-\/GRIB-Dateien/);
assert.match(change,/# MID v0\.9\.47\.0/);

console.log(`MID v${pkg.version}: amtlicher Beobachtungsbroker, Quellenherkunft und Ensemble-Adaptervertrag geprüft.`);
