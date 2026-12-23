import './verify-shortterm-utci-provenance.mjs';
import {readFile} from 'node:fs/promises';

const [cockpit,styles,pkg,baseline]=await Promise.all([
  readFile(new URL('../src/ForecastCockpit.tsx',import.meta.url),'utf8'),
  readFile(new URL('../src/styles.css',import.meta.url),'utf8'),
  readFile(new URL('../package.json',import.meta.url),'utf8'),
  readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);

const failures=[];
const need=(label,text,token)=>{if(!text.includes(token))failures.push(`${label}: ${token}`)};
const reject=(label,text,token)=>{if(text.includes(token))failures.push(`${label} sollte fehlen: ${token}`)};

for(const token of [
  "points=useMemo(()=>adjusted.filter(point=>point.source==='hourly'),[adjusted])",
  'className="cockpit-short-insight-grid premium"',
  "cockpit-hourly-preview${hourlyExpanded",
  'shortTermCompactWeatherLabel(point.weatherLabel)',
  'horizon={14}',
  '<small>Wärmster Zeitpunkt</small>',
  '<small>Niederschlagsspitze</small>'
])need('Cockpit-Shortterm-Insight',cockpit,token);
reject('Entfernte 1h/3h-Kurzfristaggregation',cockpit,'selectShortTermPoints(');
reject('Kurzfristkompass',cockpit,'Kurzfristkompass');
reject('Trendhelfer',cockpit,'shortTermTrendLabel(previewPoints)');
reject('Redundanter 14-Tage-Streuungstext',cockpit,'<strong>{uncertaintySummary(series,scenarios)}</strong>');

for(const token of [
  '.cockpit-brief.compact-fourteen{'
])need('CSS',styles,token);

// "Ab jetzt" uses the shared workspace module since .661; the same intent is checked at its owner.
const shortTermStyles=await readFile(new URL('../src/design-recoding/ShortTermWorkspace.module.css',import.meta.url),'utf8');
for(const token of ['.facts{display:grid','.hours{display:grid','.hour{appearance:none;display:grid'])need('Gemeinsames Kurzfrist-CSS',shortTermStyles,token);

need('Package-Test',pkg,'test:cockpit-shortterm-insight');
need('Baseline-Test',baseline,'scripts/test-cockpit-shortterm-insight-09171.mjs');
const packageVersion=JSON.parse(pkg).version,baselineVersion=JSON.parse(baseline).releaseVersion;
if(packageVersion!==baselineVersion)failures.push(`Versionen nicht synchron: package ${packageVersion}, baseline ${baselineVersion}`);

if(failures.length){
  console.error('Kurzfrist-Insight-Cockpit fehlgeschlagen:\n- '+failures.join('\n- '));
  process.exit(1);
}
console.log('Kurzfrist-Cockpit ohne separaten Kompass, mit Spotlights, stündlicher 24-Stunden-Vorschau und ohne 3-h-Auswahl erfolgreich geprüft.');
