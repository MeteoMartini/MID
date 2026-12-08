import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const [weather,worker,app,contract,pkgRaw,baselineRaw]=await Promise.all([
 readFile(new URL('../src/weather.ts',import.meta.url),'utf8'),
 readFile(new URL('../worker/metar-proxy.js',import.meta.url),'utf8'),
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
 readFile(new URL('../MID_HYPERLOCAL_DOWNSCALING_CONTRACT.md',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);

// DWD native high-frequency observations, including the urban network.
for(const token of [
 "temperature:{path:'air_temperature/now/',prefix:'10minutenwerte_TU_'",
 "urban_temperature:{base:'https://opendata.dwd.de/climate_environment/CDC/observations_germany/climate_urban/10_minutes/'",
 "wind:{path:'wind/now/',prefix:'10minutenwerte_wind_'",
 "extreme_wind:{path:'extreme_wind/now/',prefix:'10minutenwerte_extrema_wind_'",
 "precipitation:{path:'precipitation/now/',prefix:'10minutenwerte_nieder_'",
 "new DecompressionStream('deflate-raw')",
 "fieldTemporalResolutionMinutes:{temperature:10,humidity:10,dewPoint:10}",
 "if(kind==='extreme_wind')",
 "fieldTemporalResolutionMinutes:{windGust:10}",
 "const kinds=['temperature','urban_temperature','wind','extreme_wind','precipitation']"
])assert.ok(worker.includes(token),`DWD-Hochfrequenzvertrag fehlt: ${token}`);

// Fine-grained terrain/morphology instead of a binary city/country switch.
for(const token of [
 'type TerrainMorphology=',
 'terrainMorphologyFromElevations',
 'slopeDeg',
 'aspectDeg',
 'reliefM',
 'positionIndexM',
 'https://api.open-meteo.com/v1/elevation',
 'morphologyCompatibility(field',
 '*morphologyCompatibility(field,s,morphology)',
 "morphologyCompatibility('windDirection',station,morphology)",
 "'Copernicus DEM GLO-90 · 8-Sektor-Exposition'"
])assert.ok(weather.includes(token),`DEM-/Morphologievertrag fehlt: ${token}`);

// Land surface / roughness: exact GIS adapter or explicitly lower-confidence OSM proxy.
for(const token of [
 "MID_SURFACE_CONTEXT_POINT_ENDPOINT",
 "source:'OpenStreetMap-Morphologieproxy'",
 "quality:'proxy'",
 "quality:'gis'",
 'imperviousnessPercent',
 'roughnessLengthM'
])assert.ok(worker.includes(token)||weather.includes(token),`Oberflächenvertrag fehlt: ${token}`);
assert.ok(weather.includes("context.surface.quality==='gis'"),'Versiegelung darf nicht aus einem OSM-Proxy als exakte GIS-Evidenz behandelt werden.');
assert.ok(weather.includes('context.isDay===false&&weakWind?19'),'UHI-Repräsentativität wird nachts/schwachwindig nicht stärker differenziert.');
assert.ok(weather.includes("field==='windSpeed'||field==='windDirection'||field==='windGust'?Math.exp(-logDiff/.88)"),'Rauigkeitsunterschiede dämpfen Windrestfelder nicht ausreichend.');

// No second blanket lapse-rate correction after elevation-downscaled model background.
assert.ok(!weather.includes('-0.65')&&!weather.includes('-.65'),'Pauschale doppelte −0,65-K/100-m-Korrektur darf nicht im Hyperlokalpfad stehen.');
assert.ok(weather.includes("elevation:selected.map"),'Ziel- und Stationshöhen müssen an den lokalen Modellhintergrund übergeben werden.');
assert.ok(weather.includes("current:['temperature_2m'" )&&weather.includes("'is_day'].join(',')"),'Lokaler Modellhintergrund inklusive Tages-/Nachtregime fehlt.');
assert.ok(app.includes('surfaceContextMissing=!value.surfaceClass'),'Schnellanalyse muss bei fehlendem Oberflächenkontext eine Qualitätsanreicherung auslösen.');

for(const phrase of [
 'Modellhintergrund vor pauschaler Höhenkorrektur',
 'DEM-/Reliefprofil',
 'Landnutzung, Versiegelung, LCZ und Rauigkeit',
 'Stadtwärmeeffekte werden nicht als pauschaler Temperaturzuschlag erfunden',
 'Das logarithmische Windprofil darf **nicht** blind',
 'Statistisches Downscaling statt Doppelkorrektur'
])assert.ok(contract.includes(phrase),`Downscaling-Vertrag unvollständig: ${phrase}`);

const pkg=JSON.parse(pkgRaw),baseline=JSON.parse(baselineRaw);
assert.equal(pkg.version,baseline.releaseVersion,'Version und Baseline müssen übereinstimmen.');
assert.ok(baseline.requiredRegressionTests.includes('scripts/test-hyperlocal-downscaling-09520.mjs'),'Downscaling-Regression muss Required sein.');
console.log(`MID v${pkg.version}: DWD-10-Minuten-Echtzeit, DEM-Morphologie, Oberflächen-/Rauigkeitsgewichtung und Doppelkorrekturschutz geprüft.`);

// Executable DEM raw-admission, persistence and mixed-batch regression (Data 1.9).
const {createRequire}=await import('node:module');
const ts=createRequire(import.meta.url)('typescript-strada');
const demNames=["finiteTerrainNumber","decodeTerrainProfiles","validTerrainProfile","validTerrainCacheTime","readStoredTerrainMorphology","writeStoredTerrainMorphology","rememberTerrainMorphology","offsetPoint","bearingOffsetPoint","terrainMorphologyKey","terrainMorphologyFromElevations","terrainMorphologyForPoints"];
const demSource=demNames.map(name=>{const lines=weather.split('\n').filter(l=>l.startsWith('function '+name+'(')||l.startsWith('async function '+name+'('));assert.equal(lines.length,1,name+' source uniqueness');return lines[0]}).join('\n');
const demPrelude="const TERRAIN_MORPHOLOGY_STORAGE_PREFIX='mid:terrain-morphology:v1:',TERRAIN_MORPHOLOGY_TTL=14*86400000,TERRAIN_MORPHOLOGY_MEMORY_LIMIT=80,TERRAIN_EXPOSURE_BEARINGS=[0,45,90,135,180,225,270,315],terrainMorphologyCache=new Map<string,{at:number;value:TerrainMorphology}>(),storage=new Map();let response,requests=0;\nconst localStorage={getItem:k=>storage.get(k)??null};const writeBoundedStorage=(_s,k,v)=>storage.set(k,JSON.stringify(v));const clampNumber=(v,a,b)=>Math.max(a,Math.min(b,v));const j=async(_url,signal)=>{requests++;if(signal?.aborted)throw Error('aborted');if(response instanceof Error)throw response;return {elevation:response}};\nconst URLSearchParams=class{constructor(record){this.record=record}toString(){return Object.entries(this.record).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&')}};";
const demTypes='type TerrainMorphology={elevation?:number;slopeDeg:number;aspectDeg?:number;reliefM:number;positionIndexM:number;exposure:number;directionalExposure:number[]};';
const demCase="let n=0;const check=(value,message)=>{if(!value)throw Error(message);n++};const good=Array(21).fill(1000),bad=[null,undefined,false,true,'',' ','0','1000',[],[1],{},NaN,Infinity,-Infinity];\nfor(let i=0;i<21;i++)for(const value of bad){const a=good.slice();a[i]=value;check(decodeTerrainProfiles(a,1)[0]===undefined,'invalid value '+i)}\nfor(const value of [0,-430,1000,8849,12.25])for(let i=0;i<21;i++){const a=good.slice();a[i]=value;check(decodeTerrainProfiles(a,1)[0]?.[i]===value,'valid value '+i)}\nconst sparse=good.slice();delete sparse[0];check(decodeTerrainProfiles(sparse,1)[0]===undefined,'sparse');for(const v of [null,{},[],good.slice(1),[...good,1]])check(decodeTerrainProfiles(v,1).length===0,'shape');\nconst corrupt=good.slice();corrupt[1]=null;const legacy=terrainMorphologyFromElevations(corrupt.map(Number)),flat=terrainMorphologyFromElevations(good);check(legacy.slopeDeg>55&&legacy.slopeDeg<56,'old defect');check(flat.slopeDeg===0,'flat');\nconst mixed=decodeTerrainProfiles([...corrupt,...good],2);check(mixed[0]===undefined&&mixed[1]?.[0]===1000,'mixed');\nconst key='1.0000:2.0000',storageKey=TERRAIN_MORPHOLOGY_STORAGE_PREFIX+key,now=Date.now();\nstorage.set(storageKey,JSON.stringify({at:now,value:flat}));check(readStoredTerrainMorphology(key)===null,'legacy');writeStoredTerrainMorphology(key,flat,now);check(readStoredTerrainMorphology(key)?.value.elevation===1000,'v2');\nfor(const at of [null,String(now),now+100000,now-TERRAIN_MORPHOLOGY_TTL]){storage.set(storageKey,JSON.stringify({schema:2,at,value:flat}));check(readStoredTerrainMorphology(key)===null,'bad time')}\nfor(const value of [{...flat,elevation:null},{...flat,slopeDeg:91},{...flat,aspectDeg:360},{...flat,reliefM:-1},{...flat,positionIndexM:null},{...flat,exposure:2},{...flat,directionalExposure:[...Array(7).fill(.5),null]},{...flat,directionalExposure:Array(7).fill(.5)}]){storage.set(storageKey,JSON.stringify({schema:2,at:now,value}));check(readStoredTerrainMorphology(key)===null,'bad cache')}\nstorage.clear();terrainMorphologyCache.clear();response=[...corrupt,...good];const points=[{lat:1,lon:2},{lat:3,lon:4}];let out=await terrainMorphologyForPoints(points);check(!out.has(0)&&out.get(1)?.elevation===1000,'actual mixed batch');check(requests===1,'one request');check(storage.size===1,'valid cache only');\nresponse=[...good,3];out=await terrainMorphologyForPoints(points);check(!out.has(0)&&out.has(1),'malformed batch keeps cached point');check(requests===2,'one additional normal request');\nresponse=Array(21).fill(0);out=await terrainMorphologyForPoints(points);check(out.get(0)?.elevation===0&&out.get(1)?.elevation===1000,'zero and cached');check(requests===3,'one request');out=await terrainMorphologyForPoints(points);check(out.size===2&&requests===3,'warm no request');\nfor(let i=0;i<100;i++)rememberTerrainMorphology('k'+i,{at:now,value:flat});check(terrainMorphologyCache.size===80,'bounded memory');\nresponse=Array(21).fill(Number.MAX_VALUE);out=await terrainMorphologyForPoints([{lat:6,lon:7}]);check(!out.has(0),'derived overflow rejected');\nresponse=new Error('provider');let failed=false;try{await terrainMorphologyForPoints([{lat:6,lon:7}])}catch{failed=true}check(failed,'provider rejection preserved');\nlet abortFailed=false;try{await terrainMorphologyForPoints([{lat:8,lon:9}],{aborted:true} as AbortSignal)}catch{abortFailed=true}check(abortFailed,'abort rejection preserved');return n;";
const demCompiled=ts.transpileModule(demTypes+'\n'+demPrelude+'\n'+demSource+'\nexport async function verify(){'+demCase+'}',{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022},reportDiagnostics:true,fileName:'dem-admission-regression.ts'});
assert.equal(demCompiled.diagnostics?.length??0,0,'DEM regression compilation');
const dem=await import('data:text/javascript;base64,'+Buffer.from(demCompiled.outputText).toString('base64'));
assert.equal(await dem.verify(),434,'DEM raw-admission, cache and actual batch regressions');
console.log('DEM evidence:',434,'assertions passed');
