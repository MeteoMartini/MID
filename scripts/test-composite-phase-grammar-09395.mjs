import {readFile} from 'node:fs/promises';

const radar=await readFile(new URL('../src/RadarPanel.tsx',import.meta.url),'utf8');
const legend=await readFile(new URL('../src/RadarPhaseLegend.tsx',import.meta.url),'utf8');
const overlay=await readFile(new URL('../src/RadarModelPrecipTypeOverlay.tsx',import.meta.url),'utf8');
const weatherMaps=await readFile(new URL('../src/WeatherMapsData.ts',import.meta.url),'utf8');
const worker=await readFile(new URL('../worker/metar-proxy.js',import.meta.url),'utf8');
const app=await readFile(new URL('../src/App.tsx',import.meta.url),'utf8');
const sevenDay=await readFile(new URL('../src/SevenDayForecastSummary.tsx',import.meta.url),'utf8');

function assert(condition,message){if(!condition)throw new Error(message)}

// Je Radarquelle genau eine Flächendarstellung: DWD-Radar = gemessene Art (HymecNG) als Muster, OPERA = Echo + Regionalmodell.
// Auftrag des Projekteigentümers vom 01.01.2027; Messung in docs/meteorology/MID_RADAR_PRECIPITATION_TYPE_2027_01_01.md.
assert(radar.includes("activeSource==='dwd'?requestedDwdFrame:undefined")&&radar.includes("showArea={!highResolution&&activeSource==='opera'} freezingOnly={dwdPhase}"),'DWD-Muster und Modellfläche dürfen nie gleichzeitig erscheinen.');
assert(/precipitationTypeMode:'none'\|'radar-model'/.test(radar),'Niederschlagsart muss ausschließlich none/radar-model kennen.');
assert(/LazyRadarModelPrecipTypeOverlay/.test(radar)&&/Niederschlagsart-Symbole · Radar \+ Rapid-\/Regionalmodell/.test(legend)&&radar.includes("lazy(()=>import('./RadarPhaseLegend'))"),'Radar-/Rapidmodell-Symboloverlay und eindeutige Kennzeichnung fehlen.');
assert(!/Hagelsignal im Modell/.test(radar),'Ein unbestätigtes Modell-Hagelsignal darf nicht als Niederschlagsart-Legendenklasse erscheinen.');

assert(/loadOperaRasterData/.test(overlay)&&/loadWeatherPhaseGrid/.test(overlay),'Phasenlayer muss Beobachtungsradar und dynamisches Regionalmodell gemeinsam verwenden.');
assert(/Math\.abs\(targetMs-operaMs\)>12\*60000/.test(overlay),'OPERA-Zeitabstand muss begrenzt sein.');
assert(/maxTimeDelta=grid\.stale\?45\*60000:20\*60000/.test(overlay),'Modell-Zeitabstand muss für Frisch- und Ersatzfelder begrenzt sein.');
assert(overlay.includes("typeof grid.modelAgeHours==='number'&&Number.isFinite(grid.modelAgeHours)&&grid.modelAgeHours>16"),'Nur ein tatsächlich endliches verifiziertes Modelllaufalter darf einen Phasenstatus als frisch bewerten; Missing ist keine 0.');
assert(/phase\.confidence==='eingeschränkt'\)continue/.test(overlay),'Unsichere Phasen müssen ausgeblendet bleiben.');
assert(/HtmlMarker/.test(overlay)&&/CanvasOverlay/.test(overlay)&&!/GeoJsonLayers|fill-opacity/.test(overlay),'Phasenarten verwenden Radar-echogebundene Canvas-Flächen plus die bestehenden sparsamen Symbole, keine pauschalen Rasterpolygone.');
assert(/asSymbolPhase\(phase\.phase\)/.test(overlay),'Nur explizit freigegebene nichtflüssige bzw. gemischte Phasen dürfen Symbole erhalten.');
assert(/explicitHail=\[89,90\]\.includes\(code\)/.test(overlay)&&/explicitGraupelHail=\[96,99\]\.includes\(code\)/.test(overlay)&&/explicitIceCrystals=code===76/.test(overlay)&&/explicitSnowGrains=code===77/.test(overlay)&&/explicitSnowStars=code===78/.test(overlay)&&/explicitIcePellets=code===79/.test(overlay)&&/phase:'graupel-hail'/.test(overlay)&&/phase:'graupel'/.test(overlay),'Hagel, neutral Graupel/Hagel, Schneegriesel, Schneesterne, Eisnadeln, Eiskörner und konservativ abgeleiteter Graupel müssen aus beobachtungsnahen Signalen ableitbar sein.');
assert(/if\(!typed\|\|phase\.confidence==='eingeschränkt'\)continue/.test(overlay),'Reiner flüssiger Niederschlag und unsichere Phasen dürfen kein zusätzliches Symbol erhalten.');

assert(/loadWeatherPhaseGrid/.test(weatherMaps)&&/precipitation-phase-grid/.test(weatherMaps),'Eigener Phasenraster-Endpunkt fehlt.');
assert(/const rows=13,cols=19/.test(worker),'Phasenraster muss das rate-limit-sichere lokale 13×19-Raster verwenden.');
for(const field of ['wet_bulb_temperature_2m','snowfall_height','freezing_level_height','weather_code','precipitation','rain','snowfall'])assert(worker.includes(field),`Phasenrasterfeld fehlt: ${field}`);
assert(/showers:blank\(\)/.test(worker)&&/const count=coordinates\.length,blank=\(\)=>Array\(count\)\.fill\(NaN\)/.test(worker),'Nicht angeforderte Schauer und unbekannte Zellfelder müssen Missing bleiben.');
assert(/const usable=phaseSourceByCell\.filter\(Boolean\)\.length/.test(worker)&&/if\(!usable\)/.test(worker)&&/phaseSourceByCell\[i\]=/.test(worker),'Unvollständige Modellfelder müssen pro Zelle NoData bleiben; gültige Zellen dürfen nicht durch einen globalen Quotenfilter verschwinden.');
assert(/maxRunAgeMs=model\.rapidUpdate\?Math\.max\(5\*3600000/.test(worker),'Worker muss Rapid-Update-Läufe konservativ nach Laufalter begrenzen.');

// Grammar protection for the generated 7-day prose.
assert(sevenDay.includes("mit einer möglichen Tropennacht"),'Tropennacht-Formulierung muss vollständig flektiert sein.');
assert(sevenDay.includes("wechseln Sonne und Wolken, dabei bleibt es überwiegend trocken"),'Mischwetter-Satz braucht vollständige Prädikate und muss die gestützte Trockenqualifikation erhalten.');
assert(sevenDay.includes("${plural?'sind':'ist'} ${event} möglich"),'Nachtzusatz braucht ein finites Verb.');
assert(!sevenDay.includes("event.toLocaleLowerCase('de-DE')"),'Wetterereignisse wie Schauer dürfen nicht kleingeschrieben werden.');

console.log('Komposit-Phasenfusion, Rate-Limit-Schutz und 7-Tage-Grammatik geschützt.');
