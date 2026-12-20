import assert from 'node:assert/strict';
import {transformSync} from 'esbuild';
import {runInNewContext} from 'node:vm';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=relative=>readFile(path.join(root,relative),'utf8');
const [weather,app,cockpit,ensemble,verification]=await Promise.all([read('src/weather.ts'),read('src/App.tsx'),read('src/ForecastCockpit.tsx'),read('src/EnsemblePanel.tsx'),read('src/forecastVerification.ts')]);
const failures=[];const need=(area,text,token)=>{if(!text.includes(token))failures.push(`${area}: ${token}`)};const forbid=(area,text,token)=>{if(text.includes(token))failures.push(`${area}: unerlaubt ${token}`)};
need('DWD-Schwelle',weather,'DWD_PRECIPITATION_PROBABILITY_THRESHOLD_MM=.2');
need('DWD-Schwelle',weather,'DWD_SIGNIFICANT_PRECIPITATION_PROBABILITY_THRESHOLD_MM=5');
need('DWD-Schwelle',weather,'precipitationProbability:weightedProbability(probabilityValues,DWD_PRECIPITATION_PROBABILITY_THRESHOLD_MM,true)');
need('DWD-Schwelle',weather,'precipitationProbabilitySignificant:weightedProbability(probabilityValues,DWD_SIGNIFICANT_PRECIPITATION_PROBABILITY_THRESHOLD_MM,true)');
need('DWD-strikt',weather,'strict?x.value>threshold:x.value>=threshold');
forbid('Alt-Schwelle',weather,'precipitationProbability:weightedProbability(rainVals,.1)');
need('Tagesdaten',weather,"probabilitySource?:'ensemble-members-dwd'|'daily-wet-derived'|'hourly-max-fallback'");
need('Tagesdaten',weather,'probabilitySignificant?:number');
need('Titel',weather,"DWD-Ereigniswahrscheinlichkeit${period?` · ${period}`:''}: >0,2 mm");
need('Sechs-Stunden',weather,'6-h-Zeitfenster');
need('Sechs-Stunden',weather,'windowRainProbabilityVals');
need('Mean/Spread bleibt Schätzung',weather,"precipitationProbabilityQuality?:'native-members'|'estimated-spread'");
need('Kompakt',weather,'precipitationProbabilityWindowCompactLabel(elevated)');
need('Erhöhtes Fenster',weather,'elevatedDwdPrecipitationProbabilityWindow');
need('Fallback',weather,'Max. Stundenwahrscheinlichkeit ${probability}');
need('App',app,'dailyPrecipitationProbabilityCompact(d,allDayHoursForDate)');
need('Shared full-calendar PoP',await read('src/design-recoding/forecastModel.ts'),'dailyPrecipitationProbabilityTitle(day, hours.filter(hour => hour.time.startsWith(day.date)))');
need('Ensemble',ensemble,'precipitationProbabilitySignificant');
need('Verifikation',verification,'reference.precipitation>DWD_PRECIPITATION_PROBABILITY_THRESHOLD_MM?1:0');
if(failures.length){console.error('DWD-Niederschlagswahrscheinlichkeits-Regression fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
// Execute the actual shared helper. Empty data must not depend on a caller's
// conditional spelling; preserve both official strict boundaries and weighting.
const declaration=weather.split('\n').find(line=>line.startsWith('function weightedProbability('));
assert.ok(declaration,'Actual shared probability helper is present');
const context={};runInNewContext(transformSync(declaration+';globalThis.actualProbability=weightedProbability;',{loader:'ts'}).code,context);
const probability=context.actualProbability;
for(const threshold of [.2,5]){
 assert.ok(Number.isNaN(probability([],threshold,true)),'Missing member distribution is unavailable, never 0%');
 assert.ok(Number.isNaN(probability([{value:NaN,weight:1},{value:Infinity,weight:1},{value:10,weight:0}],threshold,true)),'An entirely invalid/zero-weight distribution remains unavailable');
 assert.equal(probability([{value:0,weight:1}],threshold,true),0,'A genuine dry member remains 0%');
 assert.equal(probability([{value:threshold,weight:1}],threshold,true),0,'DWD threshold equality is not an exceedance');
 assert.equal(probability([{value:threshold+.1,weight:1}],threshold,true),100,'A genuine threshold exceedance is retained');
 assert.equal(probability([{value:threshold,weight:1},{value:threshold+.1,weight:3}],threshold,true),75,'Original weighted member fractions remain unchanged');
 assert.equal(probability([{value:threshold,weight:1}],threshold,false),100,'The existing inclusive helper mode is preserved');
}
console.log('DWD-Schwellen >0,2 mm / >5,0 mm für 00–24 h und 6-h-Zeitfenster app-weit geprüft.');
