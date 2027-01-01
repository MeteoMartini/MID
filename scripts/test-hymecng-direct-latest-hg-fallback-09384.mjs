import {readFile} from 'node:fs/promises';
const [panel,worker,baseline]=await Promise.all([
 readFile(new URL('../src/RadarPanel.tsx',import.meta.url),'utf8'),
 readFile(new URL('../worker/metar-proxy.js',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);
const failures=[];const need=(where,text,token)=>{if(!text.includes(token))failures.push(`${where}: fehlt ${token}`)},reject=(where,text,token)=>{if(text.includes(token))failures.push(`${where}: unerwünscht ${token}`)};
// Der Dateiabruf versorgt das DWD-Radar; Metadaten und Legacy-HG bleiben Diagnose.
for(const token of [
 "const DWD_HYMECNG_LATEST='composite_HymecNG_LATEST_000-hd5'",
 "const DWD_HG_LATEST='HG_LATEST_000.bz2'",
 "sourceMode:'latest-hdf5'",
 "legacyHgAvailable",
 "if(mode==='dwd-hymecng-meta')"
])need('Worker-HymecNG-Diagnose',worker,token);
// Seit 01.01.2027 nutzt das DWD-Radar die Messung über genau einen nachgeladenen Weg.
need('RadarPanel',panel,"lazy(()=>import('./DwdPrecipitationTypeOverlay'))");
for(const token of ['CompositeHymecNg','HymecNgSource','HymecNgOverlay'])reject('RadarPanel',panel,token);
need('RadarPanel',panel,"precipitationTypeMode:'none'|'radar-model'");
need('RadarPanel',panel,'OPERA-CIRRUS-Echomaske + frischestes geeignetes Rapid-/Regionalmodell als radar-/modellgestützte Phasenklassifikation');
need('Baseline',baseline,'scripts/test-hymecng-direct-latest-hg-fallback-09384.mjs');
if(failures.length){console.error('HymecNG-Diagnose/Radar-Modell-Exklusivität fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('HymecNG zeigt im DWD-Radar die gemessene Niederschlagsart; außerhalb gilt OPERA + Regionalmodell.');
