import {readFile} from 'node:fs/promises';

const [cross,briefing,styles,pkg,baseline]=await Promise.all([
  readFile(new URL('../src/CrossSectionPanel.tsx',import.meta.url),'utf8'),
  readFile(new URL('../src/flightRouteBriefing.ts',import.meta.url),'utf8'),
  readFile(new URL('../src/styles.css',import.meta.url),'utf8'),
  readFile(new URL('../package.json',import.meta.url),'utf8'),
  readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);
const failures=[];
const need=(label,text,token)=>{if(!text.includes(token))failures.push(`${label}: ${token}`)};
const forbid=(label,text,token)=>{if(text.includes(token))failures.push(`${label}: Altvertrag noch vorhanden: ${token}`)};

for(const token of [
  'data-mid-view="route-briefing"',
  'Gefahren entlang der Route, am gewählten Flugniveau und passend zu Start- und Landezeit.',
  'Start- und Landezeit müssen gültig sein',
  'label="Flughöhe"',
  "fetchWorkerJson<CrossSectionData>('flight-cross-section'",
  'Wann und in welchem größeren Raum ist etwas zu erwarten?',
  'Amtliche und operative Signale',
  'title="Vertikalprofil"',
  // Unanswered official sources must never read as an all-clear.
  "coverage.state==='none'",'keine Entwarnung.'
])need('Cross-Section-Streckenbriefing',cross,token);

for(const token of ['function pointHazards(','function hazardRuns(','function officialSignals(','Wolkenuntergrenze Start','Wolkenuntergrenze Landung','Turbulenz / vertikale Windscherung','Konvektion / Gewitter','hazardTransitionWindow','verticalHazardRuns'])need('Cross-Section-Fachvertrag',briefing,token);

for(const legacy of [
  'const HORIZONTAL_DENSITY=',
  'const VERTICAL_SUBDIVISIONS=',
  'terrainProfile?:TerrainPoint[]',
  'filter="url(#softCloud)"',
  'filter="url(#cloudShadow)"',
  'terrainAreaPath(',
  'terrainOutlinePath('
])forbid('Grafische Cross Section',cross,legacy);

need('Package-Test',pkg,'test:flight-cross-section-rendering');
need('Baseline-Test',baseline,'scripts/test-flight-cross-section-rendering-08181.mjs');

if(failures.length){console.error('Cross-Section-Streckenbriefing-Prüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Cross Section geprüft: textuelles Streckenbriefing mit Route, FL, Start/Landung, Zeit-/Ortshinweisen und amtlichen Signalen aktiv; alte Grafik bleibt entfernt.');
