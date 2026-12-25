import {readFile,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const [app,panel,logic,styles,pkg,baseline]=await Promise.all([
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/TravelPlannerPanel.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/travelPlanner.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/styles.css',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);
const failures=[];
const need=(label,text,token)=>{if(!text.includes(token))failures.push(`${label}: ${token}`)};

for(const token of [
 "const LazyTravelPlanner=lazy(()=>import('./TravelPlannerPanel'))",
 'id="travel-planner" title="Reisewetter & Reiseplaner"',
 'summary="Klimatologie und bestes Reisezeitfenster"',
 'defaultOpen={false}',
 '<MemoLazyTravelPlanner initialLocation={loc}',
 "'forecast-verification','travel-planner','meteogram'"
])need('App-Integration',app,token);
if(app.indexOf('id="travel-planner"')<app.indexOf('id="ensemble"'))failures.push('Reiseplaner ist nicht im unteren App-Bereich nach dem Ensemble einsortiert.');

for(const token of [
 'Reisewetter & Reiseplaner',
 'Fester Zeitraum',
 'Bestes Zeitfenster',
 'Anderes Reiseziel suchen',
 'Eigene Bedingungen',
 'Mind. Ø Tageshöchstwert',
 'Max. erwartete Regentage',
 'Mind. Ø Tagesmax.-Schneehöhe',
 'Bestes Reisezeitfenster finden',
 'Schneehöhe ist das Optimierungskriterium',
 'Für Küstenorte bleibt NOAA OISST v2.1 die klimatologische Wassertemperatur-Referenz',
 'operationelle Multi-Modell-Ensembles bis etwa Tag 14',
 'gedämpfte EC46-Wochenanomalien mit GEFS-Gegenprüfung nur bei belegter nativer Klimavergleichbarkeit',
 'searchLocations(value,controller.signal)',
 "useState<Location>(initialLocation)",
 "useState<'current'|'custom'>('current')",
 "destinationSource==='current'?'Aktuell ausgewählter MID-Ort':'Ausgewähltes Reiseziel'",
 "chooseLocation(initialLocation,'current')",
 'Mindestabstand Alternativen',
 'Minimum: 50 % der Reisedauer',
 "snowDepthRequired=mode==='fixed'||",
 'minAlternativeGapDays=Math.max(1,Math.ceil(tripDays/2))',
 'setAlternativeGapDays(next)',
 'Math.abs(daysBetween(existing.start,candidate.start))<alternativeGapDays',
 'Ø Tagesmax.-Schneehöhe (Stundenwerte)',
 'Schneehöhe: Mittel der stündlich ermittelten Tagesmaxima, modelliert; kein kontinuierliches Maximum.',
 'Schneehöhe ≥ 1 cm: mindestens ein entsprechender Stundenwert je vollständiger Tagesreihe.'
])need('Reiseplaner-Oberfläche',panel,token);
// A native GEFS confirmation must not be promised when the comparable climate mean is missing.
if(panel.includes('gedämpfte EC46-Wochenanomalien mit GEFS-Bestätigung'))failures.push('Unbelegte pauschale GEFS-Bestätigung darf nicht im Reiseplaner stehen.');

for(const token of [
 "type TravelPreference='balanced'|'dry'|'warm'|'cold'|'sunny'|'snow'|'calm'",
 "start_date:'1991-01-01'",
 "end_date:'2020-12-31'",
 "models:'era5_seamless'",
 "hourly:'snow_depth'",
 'export function bestTravelWindows(',
 'export function summarizeTravelPeriod(',
 'export function travelNarrative(',
 'Klimatologisch ist der Zeitraum',
 "source:'Open-Meteo ERA5-Seamless · ERA5-Land + ERA5'",
 'CACHE_MAX_AGE=3*365*86400000',
 'CLIMATE_GRID_DEGREES=.1',
 'sharedRequest<T>',
 "const DAILY_VARIABLES_BASE=['weather_code','temperature_2m_max','temperature_2m_min','precipitation_sum','sunshine_duration','daylight_duration','wind_speed_10m_max','wind_speed_10m_mean','wind_direction_10m_dominant','cloud_cover_mean','snowfall_sum'];",
 "const DAILY_GUST_VARIABLE='wind_gusts_10m_max';",
 "const DAILY_VARIABLES=[...DAILY_VARIABLES_BASE,DAILY_GUST_VARIABLE].join(',');",
 "const DAILY_VARIABLES_WITHOUT_GUST=DAILY_VARIABLES_BASE.join(',');"
])need('Reiseplaner-Logik',logic,token);

for(const token of ['<PlanChoices label="Planungsart"','<PlanDisclosure title="Eigene Bedingungen"','<EvidenceValues items={[','<PlanStrip label="Tage im Reisezeitraum">'])need('Reiseplaner-Bausteine',panel,token);
need('Package-Test',pkg,'test:travel-planner');
need('Baseline-Test',baseline,'scripts/test-travel-planner-08190.mjs');

const compileDir=await mkdtemp(path.join(tmpdir(),'mid-travel-test-'));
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
  await writeFile(path.join(compileDir,'workerClientMock.js'),"export async function fetchWorkerJson(){throw new Error('SST ist in diesem Atmosphärenlogiktest nicht aktiv.')}\n");
  const module=await import(`${pathToFileURL(compiledPath).href}?v=${Date.now()}`);
  const daily={time:[],weather_code:[],temperature_2m_mean:[],temperature_2m_max:[],temperature_2m_min:[],precipitation_sum:[],precipitation_hours:[],sunshine_duration:[],daylight_duration:[],wind_speed_10m_max:[],snowfall_sum:[],cloud_cover_mean:[],relative_humidity_2m_mean:[]};
  for(let year=1991;year<=2020;year++)for(let day=1;day<=20;day++){
   const dry=day<=5,warm=day>=11&&day<=15,date=`${year}-01-${String(day).padStart(2,'0')}`;
   daily.time.push(date);daily.weather_code.push(dry?1:day<=10?61:2);daily.temperature_2m_mean.push(warm?24:dry?20:14);daily.temperature_2m_max.push(warm?30:dry?26:18);daily.temperature_2m_min.push(warm?18:dry?14:9);daily.precipitation_sum.push(dry?0:day<=10?6:1.5);daily.precipitation_hours.push(dry?0:4);daily.sunshine_duration.push((dry?9:warm?7:2)*3600);daily.daylight_duration.push(10*3600);daily.wind_speed_10m_max.push(dry?15:28);daily.snowfall_sum.push(0);daily.cloud_cover_mean.push(dry?20:70);daily.relative_humidity_2m_mean.push(dry?55:78);
  }
  const dataset=module.aggregateTravelClimate({latitude:50.8,longitude:7.0,elevation:60,timezone:'Europe/Berlin',daily});
  const windows=module.bestTravelWindows(dataset,'2027-01-01','2027-01-20',5,'dry',{maxWetDays:.5},3);
  if(windows[0]?.start!=='2027-01-01'||windows[0]?.end!=='2027-01-05'||!windows[0]?.meetsAll)failures.push(`Dynamik: trockenes Bestfenster falsch (${JSON.stringify(windows[0])})`);
  const warm=module.bestTravelWindows(dataset,'2027-01-01','2027-01-20',5,'warm',{},1);
  if(warm[0]?.start!=='2027-01-11')failures.push(`Dynamik: warmes Bestfenster falsch (${warm[0]?.start})`);
  const summary=module.summarizeTravelPeriod(module.travelPeriod(dataset,'2027-01-01','2027-01-05'));
  if(Math.round(summary.avgMax)!==26||summary.wetDaysExpected!==0||Math.round(summary.sunshinePerDay)!==9)failures.push(`Dynamik: Periodenmittel falsch (${JSON.stringify(summary)})`);
 }
}finally{await rm(compileDir,{recursive:true,force:true})}

if(failures.length){console.error('Reiseplaner-Prüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Reiseplaner geprüft: eingeklappte Sektion, Zielortsuche, Festzeitraum, flexible Zeitfenster, Bedingungen, ERA5-Seamless-Klimatologie, NOAA-OISST-Workerpfad und schneehöhenbasierte Schneeoptimierung vorhanden.');
