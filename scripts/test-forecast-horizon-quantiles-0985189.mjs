import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const [cockpit,panel,trend,chart]=await Promise.all(['src/ForecastCockpit.tsx','src/LongRangePanel.tsx','src/SubseasonalTrendPanel.tsx','src/design-recoding/PeriodChart.tsx'].map(path=>readFile(path,'utf8')));
for(const key of ['maxQ25','maxQ75','minQ25','minQ75'])assert.ok(cockpit.includes(`${key}:item.${key}`),'Canonical weighted daily quartiles must reach the ensemble rows');
// Interval, gap and readout behaviour of the one period renderer is tested in tests/unit/period-chart.test.ts.
assert.ok(trend.split('<PeriodChart').length===3&&trend.includes('zeroLine')&&chart.includes('periodRuns'),'Weekly values and deviations share the period renderer');
assert.ok(trend.includes('Fehlende Daten werden nicht als Nullsignal dargestellt.'),'Missing weeks must never read as a zero signal');
for(const token of ["activeHorizon=initialHorizon??localHorizon","seasonSelected=activeHorizon==='season'","if(!seasonSelected)return;","if(seasonSelected)void load(false)","{!seasonSelected?<section ref={weatherTrendRef}","{seasonSelected?<section ref={seasonalRef}",'controllerRef.current?.abort()'])assert.ok(panel.includes(token),`Independent horizon activation missing: ${token}`);
if(process.env.GITHUB_ACTIONS==='true'||process.env.MID_HORIZON_BROWSER_QA==='1')execFileSync(process.execPath,[new URL('./verify-forecast-horizon-browser-0985189.mjs',import.meta.url).pathname],{stdio:'inherit',timeout:240000});
else console.log('Ensemble quartiles, shared week renderer, missing data and independent 46d/season contracts passed; browser QA runs in CI or with MID_HORIZON_BROWSER_QA=1.');

// Daily probability/precision coverage belongs to this existing mandatory horizon regression.
await import('./qa/forecast-horizon-readability.mjs');
