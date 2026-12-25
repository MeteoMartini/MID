import {readFile,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const [logic,panel,styles,pkg,baseline]=await Promise.all([
 readFile(new URL('../src/travelPlanner.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/TravelPlannerPanel.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/styles.css',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);
const failures=[];
const need=(label,text,token)=>{if(!text.includes(token))failures.push(`${label}: ${token}`)};
for(const token of [
 "const CACHE_MAX_AGE=3*365*86400000;",
 "const CLIMATE_GRID_DEGREES=.1;",
 "const CLIMATE_ELEVATION_STEP=250;",
 "const memoryCache=new Map<string,unknown>();",
 "const inFlightRequests=new Map<string,Promise<unknown>>();",
 "async function sharedRequest<T>",
 "async function waitForShared<T>",
 "const makeParams=(daily:string)=>",
 "makeParams(DAILY_VARIABLES)",
 "makeParams(DAILY_VARIABLES_WITHOUT_GUST)",
 "if(!includeSnowDepth)return dataset;"
])need('Abrufbudget-Logik',logic,token);
for(const forbidden of ['temperature_2m_mean','precipitation_hours'])if(logic.includes(`DAILY_VARIABLES=[`)&&logic.slice(logic.indexOf('DAILY_VARIABLES=['),logic.indexOf('].join',logic.indexOf('DAILY_VARIABLES=['))).includes(forbidden))failures.push(`Unnötige Basisvariable weiterhin aktiv: ${forbidden}`);
for(const token of [
 'Schneehöhe ist das Optimierungskriterium',
 'Kumulierter Schneefall wird separat zusätzlich ausgewiesen',
 "snowDepthRequired=mode==='fixed'||(mode==='flexible'&&(preference==='snow'||Number.isFinite(constraints.minSnowDepthCm)))",
 'const includeSnowDepth=snowDepthRequired',
 'MID lädt nur Quellen, deren Prognosehorizont den gewählten Reisezeitraum tatsächlich erreicht',
 'Für Küstenorte bleibt NOAA OISST v2.1 die klimatologische Wassertemperatur-Referenz'
])need('Abrufbudget-Oberfläche',panel,token);
need('Package-Test',pkg,'test:travel-request-budget');
need('Baseline-Test',baseline,'scripts/test-travel-planner-request-budget-08191.mjs');

const compileDir=await mkdtemp(path.join(tmpdir(),'mid-travel-budget-'));
const tscVersion=spawnSync('tsc',['--version'],{cwd:path.resolve('.'),encoding:'utf8',shell:process.platform==='win32'});
const tscMajor=Number.parseInt((tscVersion.stdout||tscVersion.stderr||'').match(/Version\s+(\d+)/)?.[1]||'0',10);
try{
 const compile=spawnSync('tsc',[...(tscMajor>=7?['--ignoreConfig']:[]),'--pretty','false','--target','ES2022','--module','ESNext','--moduleResolution','Bundler','--strict','--skipLibCheck','--outDir',compileDir,path.resolve('src/vite-env.d.ts'),path.resolve('src/travelPlanner.ts')],{cwd:path.resolve('.'),encoding:'utf8'});
 if(compile.status!==0)failures.push(`TypeScript: ${compile.stdout||compile.stderr}`);
 else{
  const compiledPath=path.join(compileDir,'travelPlanner.js');
  const compiledSource=(await readFile(compiledPath,'utf8'))
   .replace("from './travelPeriodIntegrity'","from './travelPeriodIntegrity.js'").replace("from './climateDayFrequencies'","from './climateDayFrequencies.js'").replace("from './cachePolicy'","from './cachePolicy.js'")
   .replace("from './openMeteoGuard'","from './openMeteoGuard.js'")
   .replace("from './workerClient'","from './workerClientMock.js'").replace("from './weatherValueFormat'","from './weatherValueFormat.js'");
  await writeFile(compiledPath,compiledSource);
  const weatherFormatterPath=path.join(compileDir,'weatherValueFormat.js');
  const weatherFormatter=await readFile(weatherFormatterPath,'utf8');
  if(!weatherFormatter.includes("from './format'")||!weatherFormatter.includes("from './precipitation'"))throw Error('Travel QA: shared formatter import inventory drift');
  await writeFile(weatherFormatterPath,weatherFormatter.replace("from './format'","from './format.js'").replace("from './precipitation'","from './precipitation.js'"));
  await writeFile(path.join(compileDir,'workerClientMock.js'),"export async function fetchWorkerJson(){throw new Error('SST ist in diesem Atmosphären-Abrufbudgettest nicht aktiv.')}\n");
  const module=await import(`${pathToFileURL(compiledPath).href}?v=${Date.now()}`);
  let fetchCount=0,lastUrl='';
  globalThis.fetch=async url=>{
   fetchCount++;lastUrl=String(url);
   const daily={time:[],weather_code:[],temperature_2m_max:[],temperature_2m_min:[],precipitation_sum:[],sunshine_duration:[],daylight_duration:[],wind_speed_10m_max:[],snowfall_sum:[]};
   for(let year=1991;year<=2020;year++)for(let day=0;day<365;day++){
    const date=new Date(Date.UTC(year,0,1+day)).toISOString().slice(0,10);daily.time.push(date);daily.weather_code.push(1);daily.temperature_2m_max.push(25);daily.temperature_2m_min.push(15);daily.precipitation_sum.push(day%17===0?2:0);daily.sunshine_duration.push(8*3600);daily.daylight_duration.push(12*3600);daily.wind_speed_10m_max.push(10);daily.snowfall_sum.push(0);
   }
   return{ok:true,status:200,headers:new Headers(),json:async()=>({latitude:50.8,longitude:7,elevation:0,timezone:'Europe/Berlin',utc_offset_seconds:3600,daily_units:{time:'iso8601',weather_code:'wmo code',temperature_2m_max:'°C',temperature_2m_min:'°C',precipitation_sum:'mm',sunshine_duration:'s',daylight_duration:'s',wind_speed_10m_max:'kn',snowfall_sum:'cm'},daily})};
  };
  const first={latitude:50.81,longitude:7.04,elevation:110},nearby={latitude:50.82,longitude:7.03,elevation:120};
  const [a,b]=await Promise.all([module.fetchTravelClimatology(first,false),module.fetchTravelClimatology(first,false)]);
  if(fetchCount!==1)failures.push(`Parallele identische Abrufe nicht entdoppelt (${fetchCount})`);
  await module.fetchTravelClimatology(nearby,false);
  if(fetchCount!==1)failures.push(`Nahes Ziel nutzte Klimaraster-Cache nicht (${fetchCount})`);
  if(!a.days['07-01']||!b.days['07-01'])failures.push('Klimadatensatz aus Sparabruf unvollständig.');
  const parsedUrl=new URL(lastUrl),query=parsedUrl.searchParams.get('daily')||'';
  if(parsedUrl.searchParams.get('models')!=='era5_seamless')failures.push(`Falsches Klimamodell: ${parsedUrl.searchParams.get('models')}`);
  if(parsedUrl.searchParams.get('wind_speed_unit')!=='kn')failures.push(`Wind nicht in kanonischen MID-Knoten angefordert: ${parsedUrl.searchParams.get('wind_speed_unit')}`);
  if(parsedUrl.searchParams.get('temperature_unit')!=='celsius'||parsedUrl.searchParams.get('precipitation_unit')!=='mm')failures.push('Explizite kanonische Temperatur-/Niederschlagseinheiten fehlen.');
  if(!query.split(',').includes('wind_gusts_10m_max'))failures.push('Optionale Klimaböe fehlt im regulären Basisabruf.');
  for(const forbidden of ['temperature_2m_mean','precipitation_hours','relative_humidity_2m_mean'])if(query.includes(forbidden))failures.push(`Unnötige Variable tatsächlich angefordert: ${forbidden}`);
 }
}finally{await rm(compileDir,{recursive:true,force:true})}

if(failures.length){console.error('Reisewetter-Abrufbudget fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Reisewetter-Abrufbudget geprüft: ein atmosphärischer Basisabruf je Klimaraster, separater NOAA-OISST-Workerpfad, In-Flight-Entdopplung, Dreijahrescache und automatisch geladene Schneehöhe bei Festzeitraum bzw. Schneeoptimierung.');
