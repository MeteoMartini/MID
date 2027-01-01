import {readFile} from 'node:fs/promises';
const app=await readFile(new URL('../src/App.tsx',import.meta.url),'utf8');
const failures=[];
const safe='<RadarNowcastTimeline radar={radar} timezone={timezone} site={site}/>';
if(!app.includes(safe))failures.push(`Nullsichere Nowcast-Zeitzone fehlt: ${safe}`);
if(app.includes('<RadarNowcastTimeline radar={radarAnalysis} timezone={w.timezone}/>'))failures.push('Nicht-nullgesicherter Zugriff auf w.timezone ist wieder vorhanden.');
if(!app.includes('showProbabilityTimeline&&radarChartRelevant(radar,probability)'))failures.push('Bedingte Nowcast-Einblendung fehlt.');
if(failures.length){console.error('Radar-Nowcast-Nullbarkeitsprüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Radar-Nowcast-Nullbarkeit geprüft: ausgewählte app-weite Zeitbasis wird während des initialen Ladens nullsicher übergeben.');
