import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const [app,panel,aviation,worker,envExample]=await Promise.all([
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/EventPlannerPanel.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/eventAviation.ts',import.meta.url),'utf8'),
 readFile(new URL('../worker/metar-proxy.js',import.meta.url),'utf8'),
 readFile(new URL('../.env.example',import.meta.url),'utf8')
]);


assert.match(aviation,/fetchWorkerJsonWithEvidence<OfficialResponse>\('aviation-hazards'/,'Amtliche Flugwetter-Hazards sind im Eventplaner nicht über den Worker angebunden.');
for(const hazard of ['mountain-wave','freezing-rain','volcanic-ash','tropical-cyclone','dust-sand','radiological','llws'])assert.match(aviation,new RegExp(hazard),`Erweiterter Flugwetter-Hazard fehlt: ${hazard}`);
assert.match(aviation,/officialSignalCount/,'Amtliche Flugwetter-Signale werden nicht im Ergebnisvertrag geführt.');
assert.match(aviation,/mergeOfficial/,'Amtliche Signale werden nicht mit der MID-Diagnose fusioniert.');

for(const token of [
 "const AWC_DATA_API='https://aviationweather.gov/api/data/'",
 "const WIFS_API='https://aviationweather.gov/wifs/api/'",
 "source==='metar'",
 "aviationAwcSource('isigmet'",
 "aviationAwcSource('taf'",
 "aviationAwcSource('pirep'",
 "aviationAwcSource('gairmet'",
 "aviationAwcSource('cwa'",
 "aviationAwcSource('tcf'",
 "'kkci_iwxxm_forecasts'",
 "'egrr_iwxxm_forecasts'",
 "MID_WIFS_API_KEY",
 "'X-API-Key':key",
 "MID_KNMI_API_KEY",
 "datasets/${dataset}/versions/1.0/files",
 "mode==='aviation-hazards'",
 "'official-aviation-hazards'",
 "'wafs-sigwx'"
])assert.ok(worker.includes(token),`Amtliche Flugwetterquelle/Route fehlt: ${token}`);
assert.match(worker,/ICAO SIGMET \(nationale MWO\)/,'Nationale Meteorological Watch Offices sind in der SIGMET-Quelle nicht transparent gekennzeichnet.');
assert.match(worker,/WAFS SIGWX · WAFC London\/Washington/,'WAFS-SIGWX-Quelle beider WAFC fehlt.');
assert.match(worker,/iwxxmGeometryRelevant/,'WAFS-SIGWX muss Polygon- und Punktgeometrien standortbezogen auswerten.');
assert.match(worker,/aviationHazardKinds\(window\)/,'IWXXM-Hazardkennungen in XML-/xlink-Attributen dürfen beim SIGWX-Parsing nicht verloren gehen.');
assert.match(worker,/KNMI · AIRMET Amsterdam FIR/,'Direkter nationaler Open-Data-AIRMET-Pfad fehlt.');
assert.match(worker,/KNMI · SIGMET Amsterdam FIR/,'Direkter nationaler Open-Data-SIGMET-Pfad fehlt.');
assert.match(worker,/source==='taf'&&Array\.isArray\(properties\?\.fcsts\)/,'TAF-Hazards müssen zeitfenstergenau aus den dekodierten Forecast-Gruppen gelesen werden.');
assert.match(worker,/wgst/,'METAR/TAF-Böen werden nicht als amtliches Hazard-Signal ausgewertet.');
assert.match(worker,/aviationCeilingFt/,'METAR/TAF-Ceiling wird nicht amtlich ausgewertet.');
assert.match(aviation,/officialOnlySummary/,'Amtliche Hazards müssen auch ohne Druckniveau-Profil sichtbar bleiben.');

assert.match(panel,/Quellen & Priorität/,'Quellenhierarchie fehlt hinter dem Flugwetter-Info-Button.');
assert.match(panel,/ICAO-SIGMET und TAF/,'ICAO-Quellen werden im Info-Popover nicht erklärt.');
assert.match(panel,/WAFS-SIGWX-Daten von WAFC London und WAFC Washington/,'WAFC-SIGWX wird im Info-Popover nicht erklärt.');
assert.match(panel,/Datenbasis der Significant-Weather-Charts/,'Bezug zu den WAFC Significant-Weather-Charts fehlt.');
assert.match(panel,/KNMI AIRMET\/SIGMET/,'Direkte nationale Open-Data-Flugwetterquelle fehlt im Info-Popover.');
assert.match(panel,/nicht zur Weiterverarbeitung freigegebene nationale SWC/,'Zugangsbeschränkte nationale SWC-Produkte werden nicht sauber abgegrenzt.');

assert.match(envExample,/MID_WIFS_API_KEY/,'WIFS-Worker-Secret ist in der Beispielkonfiguration nicht dokumentiert.');
assert.match(envExample,/MID_KNMI_API_KEY/,'KNMI-Worker-Secret ist in der Beispielkonfiguration nicht dokumentiert.');

assert.match((await import('node:fs')).readFileSync('src/EventSummaryValues.tsx','utf8'),/\{wind\(summary\.windMax\?\?Number\.NaN,unit\)\} · G \{wind\(summary\.gustMax/,'Übersicht und Glocke müssen Böen gemeinsam mit G kennzeichnen.');
assert.match(panel,/sources\.map\(source=><li key=\{source\.id\}>[\s\S]{0,260}Zugang nicht eingerichtet/,'Quellenstatus fehlt hinter dem Info-Button.');
console.log('MID v0.9.46.0: G-Böenabkürzung, amtliche ICAO-/AWC-Hazards, WAFS-SIGWX beider WAFC sowie nationale KNMI-AIRMET-/SIGMET-Pfade geprüft.');

// Behaviour: a METAR that contains a hazard has to arrive as a labelled signal. A missing label table
// used to throw and report the whole source as unavailable exactly when a hazard was present.
{
 const {default:proxy}=await import('../worker/metar-proxy.js');
 const realFetch=globalThis.fetch,now=Date.now();
 const metar={type:'FeatureCollection',features:[{type:'Feature',geometry:{type:'Point',coordinates:[7.14,50.87]},properties:{icaoId:'EDDK',obsTime:new Date(now).toISOString(),wxString:'TSRA FZRA',rawOb:'METAR EDDK 24015KT 3000 TSRA FZRA BKN030CB'}}]};
 globalThis.fetch=async input=>String(input?.url??input).includes('aviationweather.gov/api/data/metar')?new Response(JSON.stringify(metar),{headers:{'content-type':'application/json'}}):new Response(JSON.stringify({type:'FeatureCollection',features:[]}));
 try{
  const url=`https://mid.test/?mode=aviation-hazards&lat=50.87&lon=7.14&start=${new Date(now-3600000).toISOString()}&end=${new Date(now+3600000).toISOString()}`;
  const body=await (await proxy.fetch(new Request(url),{})).json();
  assert.notEqual(body.sources.find(source=>source.id==='metar')?.status,'unavailable','METAR mit Gefahr darf die Quelle nicht ausfallen lassen.');
  const labels=Object.fromEntries(body.signals.map(signal=>[signal.kind,signal.label]));
  assert.equal(labels.thunderstorm,'Gewitter');
  assert.equal(labels['freezing-rain'],'Gefrierender Regen');
  assert.equal(labels.icing,'Vereisung');
 }finally{globalThis.fetch=realFetch}
}
// Every hazard kind the classifier can emit needs a readable German label.
{
 const classifier=worker.slice(worker.indexOf('function aviationHazardKinds('),worker.indexOf('function aviationSignalDetail('));
 const table=worker.match(/const AVIATION_HAZARD_LABELS=\{[^}]*\}/)?.[0]??'';
 for(const [,kind] of classifier.matchAll(/add\('([a-z-]+)'\)/g))assert.match(table,new RegExp(`['\\s{,]${kind}'?:'`),`Bezeichnung fehlt: ${kind}`);
}
// Behaviour: outside the German radar domain the nowcast answers "not covered" instead of throwing.
{
 const {default:proxy}=await import('../worker/metar-proxy.js');
 const response=await proxy.fetch(new Request('https://mid.test/?mode=thunderstorm-nowcast&lat=48.21&lon=16.37&country=AT'),{});
 assert.equal(response.status,200);
 assert.equal((await response.json()).coverage,false);
}
