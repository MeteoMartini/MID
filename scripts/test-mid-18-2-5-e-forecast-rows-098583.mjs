import {verifyUnifiedForecastContract} from './qa/verifyUnifiedForecastContract.mjs';
verifyUnifiedForecastContract();
import {readPresentationEntrySources} from './lib/presentationEntrySources.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=path=>readFile(new URL(`../${path}`,import.meta.url),'utf8');
const [cockpit,styles,main,pkgRaw,baselineRaw]=await Promise.all([
  read('src/ForecastCockpit.tsx'),
  read('src/midC18ForecastRows.css'),
  readPresentationEntrySources(),
  read('package.json'),
  read('MID_BASELINE.json')
]);
const pkg=JSON.parse(pkgRaw),baseline=JSON.parse(baselineRaw);
const testPath='scripts/test-mid-18-2-5-e-forecast-rows-098583.mjs';

assert.ok(/^0\.9\.85\.(?:8[3-9]|9\d|\d{3,})$/.test(pkg.version),'Arbeitspaket E benötigt MID v0.9.85.83 oder neuer.');
assert.ok(cockpit.includes('horizon={7}')&&cockpit.includes('horizon={14}'),'Both horizons share the new row owner');
assert.ok(cockpit.includes('daySkybarCalendarWindow(date,timezone)')&&cockpit.includes('daySkybarUnavailableRanges(dayHours,window)'),'Both horizons keep the full local calendar and missing hours');
for(const token of [
  '.mid-forecast-row',
  '.mid-forecast-row-detail',
  '.cockpit-seven-grid>.cockpit-day.mid-forecast-row',
  '.cockpit-fourteen-card.mid-forecast-row',
  '@media(max-width:1100px)',
  '@media(max-width:720px)',
  '@media(max-width:430px)',
  '@media(max-width:850px) and (orientation:landscape)',
  'prefers-reduced-motion'
]) assert.ok(styles.includes(token),`Responsive E-Designregel fehlt: ${token}`);

assert.ok(styles.includes('grid-auto-flow:row!important')&&styles.includes('overflow:visible!important'),'Forecast-Listen dürfen nicht als horizontale Kartenkarussells fortbestehen.');
assert.ok(main.indexOf("import './midC18ForecastRows.css';")>main.indexOf("import './midC18TodayProfile.css';"),'E-Designlayer muss nach dem D/D.2-Profil-Layer geladen werden.');

for(const key of ['requiredRegressionTests','regressionTests','requiredTests','activeRegressionSuite']){
  assert.ok((baseline[key]||[]).includes(testPath),`${testPath} fehlt in ${key}`);
}
for(const file of [testPath,'src/midC18ForecastRows.css','MID_E_FORECAST_ROWS_0.9.85.83.md']){
  assert.ok((baseline.requiredFiles||[]).includes(file),`${file} fehlt in requiredFiles`);
}

console.log(`MID ${pkg.version} · Arbeitspaket E: gemeinsame responsive 7-/14-Tage-ForecastRows mit genau einer Inline-Erweiterung geschützt.`);
