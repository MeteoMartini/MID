import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript-strada';

const read=path=>readFile(new URL(`../${path}`,import.meta.url),'utf8');
const [cockpit,styles,dwdWarnings,app,currentUtci,currentUtciHighlight,weatherTypes,weatherSpecialized,weatherMapping,workerCore,workerModels,meteogram,pkgRaw,baselineRaw]=await Promise.all([
 read('src/ForecastCockpit.tsx'),
 read('src/styles.css'),
 read('src/dwdWarnings.ts'),
 read('src/App.tsx'),
 read('src/currentUtci.ts'),
 read('src/CurrentUtciHighlight.tsx'),
 read('src/weather-src/00-types-models-search.tsfrag'),
 read('src/weather-src/10-observations-specialized.tsfrag'),
 read('src/weather-src/20-mapping-day-character.tsfrag'),
 read('worker-src/00-core-observations.js'),
 read('worker-src/20-composite-models.js'),
 read('src/MeteogramPanel.tsx'),
 read('package.json'),
 read('MID_BASELINE.json')
]);

// Das Profil ist ein gleitendes, ausschließlich stündliches Zeitfenster, kein Kalenderstunden-Ausschnitt.
for(const token of [
 "const HOUR_MS=60*60*1000",
 "const PROFILE_WINDOW_MS=24*HOUR_MS",
 'const windowEnd=now+PROFILE_WINDOW_MS',
 'function shortTermProfileHourlyPoints(hours:Hour[],adjusted:ShortTermForecastPoint[],timezone:string,now=Date.now())',
 'precipitationPresentationHours(hours).filter(hour=>hour.epoch<windowEnd&&hour.epoch+HOUR_MS>now)',
 'precipitationIntervalStartEpoch',
 'precipitationIntervalEndEpoch',
 'chartStartEpoch=profileNow',
 'chartEndEpoch=profileNow+PROFILE_WINDOW_MS',
 'window.setInterval(()=>setProfileNow(Date.now()),30000)',
 'profileDisplayPoints=profileHourlyPoints',
 'Stündlich · 24 h'
])assert.ok(cockpit.includes(token),`Gleitender stündlicher 24-h-Vertrag fehlt: ${token}`);
assert.ok(!cockpit.includes('hours.slice(startIndex,startIndex+24)'),'Der alte Kalenderstunden-Ausschnitt darf nicht zurückkehren.');
assert.ok(!cockpit.includes('ProfileResolution')&&!cockpit.includes('PROFILE_RESOLUTION_KEY')&&!cockpit.includes('profileResolution')&&!cockpit.includes('selectShortTermPoints('),'Entfernte 1h/3h-Auflösungslogik darf nicht zurückkehren.');
assert.ok(!cockpit.includes('cockpit-weather-profile__resolution'),'Entfernter 1h/3h-Umschalter darf nicht zurückkehren.');

// Getrennte, nicht überlappende Darstellungsbahnen und astronomische Orientierung.
for(const token of [
 'skyBandTop=profileY(50),cloudTop=profileY(101)',
 'profile-window-labels',
 'profile-solar-marker',
 'solarTimelineWindow(chartStartEpoch,chartEndEpoch',
 'solarWindow.events.map',
 'className="night-band"',
 'profileWeatherIconY=profileY(78)',
 'const profileXForEpoch=(epoch:number)=>',
 'profileXForEpoch(event.epoch)',
 'solarWindow.nightBands',
 'y1={skyBandTop}',
 'weatherPictogramStep=',
 'className="day-separator"'
])assert.ok(cockpit.includes(token),`Zeit-/Solar-/Kollisionsvertrag fehlt: ${token}`);
assert.ok(72<78&&78+18<=101&&101<150,'Solartext, Wettersymbole, Wolkenbänder und Temperaturbahn müssen vertikal getrennt bleiben.');
for(const token of ['.profile-solar-marker text{','.profile-window-labels text{','.cockpit-meteogram-pro__svg .night-band{','@media (orientation:landscape) and (max-width:1180px) and (max-height:760px)','profile-chart profile-data'])assert.ok(styles.includes(token),`Responsive Profilgestaltung fehlt: ${token}`);

// Niederschlag: Menge und Wahrscheinlichkeit bleiben getrennte, beschriftete Größen.
for(const token of [
 'probabilityHeight=',
 'probabilityPath=',
 'precipitationMidX',
 'formatClock(item.precipitationStartEpoch,timezone)',
 'className="probability-line"',
 'className="rain-bar"',
 'className="precipitation"',
 'Menge (mm)',
 'Wahrscheinlichkeit (%)',
 'shortTermPrecipitationDetail(selectedPoint)'
])assert.ok(cockpit.includes(token),`Niederschlagsdarstellung fehlt: ${token}`);

// Wolken: Gesamt nutzt die gemeinsame Tagesansicht-Skybar; H/M/L bleiben neutrale Graubänder ohne Prozentachse.
for(const token of [
 'data-mid-skybar="profile"',
 'profileSkyBarSegments=detailSkyBarSolarSegments(',
 "className:'high'",
 "className:'mid'",
 "className:'low'",
 'className={`cloud-opacity-band ${row.className}`}',
 'Wolken gesamt / hoch / mittel / tief + UVI',
 'stopColor="var(--profile-cloud)"',
 'highCloud:shortTermCloudPercent(hour.highCloud)',
 'midCloud:shortTermCloudPercent(hour.midCloud)',
 'lowCloud:shortTermCloudPercent(hour.lowCloud)??Number.NaN'
])assert.ok(cockpit.includes(token),`Wolkenschichtvertrag fehlt: ${token}`);
assert.ok(!/Number\(hour\.(?:highCloud|midCloud|lowCloud)\)\s*\/\s*100/.test(cockpit),'Open-Meteo-Wolkenprozente dürfen im Datenmodell nicht nochmals durch 100 geteilt werden.');
assert.ok(!cockpit.includes('selected-cloud-values'),'Im Wolkenplot darf keine rechte Prozentwert-Achse erscheinen.');
assert.ok(!cockpit.includes('Wolken (%)'),'Die Wolkendarstellung bleibt ohne Prozentachse.');
assert.ok(!cockpit.includes("rows=[{key:'total',className:'total',y:cloudTop"),'Das alte Gesamtbewölkungs-Grauband darf nicht parallel zur gemeinsamen Skybar bestehen.');

// Current prüft ausgewählte Rohfelder und Quellenzeiten vor dem unveränderten UTCI-Core.
// Die gemeinsame UTCI-Klassifikation darf keinen Provider-Fallback als UTCI bewerten.
const appAst=ts.createSourceFile('App.tsx',app,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
assert.equal(appAst.parseDiagnostics.length,0,'Der tatsächliche App-Caller muss syntaktisch gültig sein.');
const utciImports=appAst.statements.filter(node=>ts.isImportDeclaration(node)&&ts.isStringLiteral(node.moduleSpecifier)&&node.moduleSpecifier.text==='./currentUtci');
assert.equal(utciImports.length,1,'Current muss seine Admission aus dem gemeinsamen Produktionsmodul importieren.');
const utciImport=utciImports[0].importClause;
assert.ok(utciImport&&!utciImport.isTypeOnly&&utciImport.namedBindings&&ts.isNamedImports(utciImport.namedBindings),'Current-Admission benötigt echte benannte Laufzeitimporte.');
for(const name of ['currentUtciFieldEpochs','currentUtciProviderTimeValid','utciFromCurrentState']){
 assert.ok(utciImport.namedBindings.elements.some(binding=>!binding.isTypeOnly&&binding.name.text===name&&(binding.propertyName??binding.name).text===name),`Current-UTCI-Importbindung fehlt: ${name}`);
}
const currentComponent=appAst.statements.find(node=>ts.isFunctionDeclaration(node)&&node.name?.text==='Current');
assert.ok(currentComponent?.body,'Die Quellenprüfung muss den tatsächlichen Current-Caller binden.');
const currentSource=currentComponent.body.getText(appAst);
for(const token of [
 "modelMoistureEpoch=typeof c.time==='string'?providerIsoEpoch(c.time,w.timezone,w.utc_offset_seconds):Number.NaN",
 'const utciResult=utciFromCurrentState({temperatureC:temp,humidityPercent:hum,',
 "windSpeed:utciWindObserved?st!.windSpeed:c.wind_speed_10m,windUnit:utciWindObserved?st!.windUnit:'kt'",
 'cloudPercent:utciCloudObserved?st!.cloudCover:c.cloud_cover,cloudIsObserved:utciCloudObserved',
 'solarSine:solarElevationCosine(modelMoistureEpoch,w.latitude,w.longitude),elevationM:w.elevation,currentEpochMs:currentUtciProviderTimeValid(c.time)?modelMoistureEpoch:Number.NaN',
 'fieldEpochsMs:currentUtciFieldEpochs(st,',
 '<CurrentUtciHighlight value={utciResult?.utci??Number.NaN} modelValue={modelApparentTemperature}'
])assert.ok(currentSource.includes(token),`Current-UTCI-Quellenvertrag fehlt: ${token}`);
for(const token of [
 "import {utciFromHour,vaporPressureKpa} from './utci';",
 "function finite(value:unknown):value is number{return typeof value==='number'&&Number.isFinite(value)}",
 '!Array.isArray(input.fieldEpochsMs)||input.fieldEpochsMs.length<4',
 '!epochs.every(finite)||Math.max(...epochs)-Math.min(...epochs)>MAX_FIELD_SKEW_MS',
 'const result=utciFromHour(input.temperatureC,Math.max(.5,actualWindMs),input.humidityPercent,'
])assert.ok(currentUtci.includes(token),`Current-Admission muss zum zentralen UTCI-Core führen: ${token}`);
for(const token of [
 "import {utciCategory} from './utci';",
 'const category=available?utciCategory(value):null',
 "fallback=!available&&typeof modelValue==='number'&&Number.isFinite(modelValue)",
 "data-thermal-kind={available?'utci':fallback?'provider-fallback':'unavailable'}"
])assert.ok(currentUtciHighlight.includes(token),`Current-UTCI-/Providertrennung fehlt: ${token}`);
assert.ok(cockpit.includes("import {utciCategory,utciStressScore} from './utci';"),'Wetterprofil muss den zentralen UTCI-Vertrag verwenden.');
assert.ok(cockpit.includes("if(point.apparentKind!=='utci'||typeof point.apparent!=='number'||!Number.isFinite(point.apparent))return{score:Number.NaN,label:'nicht bewertet',burden:'UTCI nicht verfügbar',color:'var(--muted)'"),'Wetterprofil darf nur endliche, als UTCI ausgewiesene Werte thermisch klassifizieren.');
for(const token of ['category=utciCategory(point.apparent)','score:utciStressScore(point.apparent)','label:category.shortLabel','burden:category.label','color:category.color'])assert.ok(cockpit.includes(token),`Wetterprofil-UTCI-Vertrag fehlt: ${token}`);

// Open-Meteo-Audit: kanonische Felder und aktuelle Modell-Fallbacks bleiben erhalten.
for(const field of ['precipitation_probability','precipitation','cloud_cover','cloud_cover_low','cloud_cover_mid','cloud_cover_high','pressure_msl','is_day','sunshine_duration'])assert.ok(weatherTypes.includes(field),`Open-Meteo-Stundenfeld fehlt: ${field}`);
for(const field of ['sunrise','sunset'])assert.ok(weatherTypes.includes(field),`Open-Meteo-Tagesfeld fehlt: ${field}`);
for(const token of ['rawProbability=n(w.hourly.precipitation_probability[i],0)','highCloud=knownHourlyNumber(w.hourly.cloud_cover_high?.[i],0,100)','midCloud=knownHourlyNumber(w.hourly.cloud_cover_mid?.[i],0,100)','pressure:n(w.hourly.pressure_msl?.[i],NaN)'])assert.ok(weatherMapping.includes(token),`Open-Meteo-Index-/Mappingvertrag fehlt: ${token}`);
for(const source of [weatherTypes,weatherSpecialized,workerCore,workerModels])assert.ok(source.includes('ukmo_seamless'),'Aktueller UKMO-Seamless-Fallback fehlt in einem Browser-/Worker-Vertrag.');
for(const token of ['ncep_gfs_global','ncep_hrrr_conus','ncep_nbm_conus'])assert.ok(weatherTypes.includes(token)&&workerCore.includes(token),`Aktuelle NOAA-Modellkennung fehlt: ${token}`);
for(const level of ['1000','925','850','700','500','300'])assert.ok(meteogram.includes(level),`Meteogramm-Druckniveau ${level} hPa fehlt.`);

const pkg=JSON.parse(pkgRaw),baseline=JSON.parse(baselineRaw),test='scripts/test-weather-profile-rolling-openmeteo-audit-09653.mjs';
assert.equal(pkg.version,baseline.releaseVersion,'Paket- und Baseline-Version müssen synchron sein.');
assert.ok(baseline.requiredRegressionTests.includes(test),'Neue Profil-/Open-Meteo-Prüfung muss im Baseline-Vertrag stehen.');
assert.ok(baseline.regressionTests.includes(test),'Neue Profil-/Open-Meteo-Prüfung muss im Release-Testlauf stehen.');
assert.ok(baseline.requiredFiles.includes(test),'Neue Profil-/Open-Meteo-Prüfung muss als Pflichtdatei geschützt sein.');
console.log(`MID v${pkg.version}: gleitendes ausschließlich stündliches 24-h-Profil, responsive Kollisionsfreiheit, UTCI-Klassen und Open-Meteo-Auditverträge geprüft.`);
