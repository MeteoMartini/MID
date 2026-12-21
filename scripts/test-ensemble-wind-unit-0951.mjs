import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source=await readFile(new URL('../src/EnsemblePanel.tsx',import.meta.url),'utf8');
const weather=await readFile(new URL('../src/weather.ts',import.meta.url),'utf8');
assert.match(weather,/export type WindUnit='kn'\|'kmh'\|'ms'\|'mph'/,'Der zentrale WindUnit-Vertrag muss kn verwenden.');
assert.doesNotMatch(source,/(?:formatWind\([^\n]*,['\"]kt['\"]\)|dailyWindLabel\([^,]+,['\"]kt['\"],)/,'EnsemblePanel darf den reinen Anzeige-String kt nicht als WindUnit übergeben.');
assert.match(source,/dailyWindLabel\(row\.bestWind,'kn',row\.forecastLead.*dailyWindLabel\(row\.bestGust,'kn',row\.forecastLead/s,'Wind- und Böenvorschau müssen die gültige interne Einheit kn verwenden.');
// Execute the shared converter as well: presentation kt is never an internal unit.
const {build}=await import('esbuild'),{createRequire}=await import('node:module');
const result=await build({stdin:{contents:"export {dailyWindLabel} from './src/forecastHorizonPrecision';",resolveDir:process.cwd(),loader:'ts'},bundle:true,write:false,format:'cjs',platform:'node',external:['react','react/jsx-runtime'],define:{'import.meta.env':'{}'},logLevel:'silent'});
const module={exports:{}};new Function('require','module','exports',result.outputFiles[0].text)(createRequire(import.meta.url),module,module.exports);
const {dailyWindLabel}=module.exports;
for(const [unit,today,future] of [['kn','23 kt','ca. 25 kt'],['kmh','43 km/h','ca. 40 km/h'],['ms','12 m/s','ca. 12 m/s'],['mph','27 mph','ca. 25 mph']]){
 assert.equal(dailyWindLabel(23.4,unit,0),today);assert.equal(dailyWindLabel(23.4,unit,8),future);
 assert.equal(dailyWindLabel(NaN,unit,8),'–');assert.equal(dailyWindLabel(0,unit,8),'0 '+(unit==='kn'?'kt':unit==='kmh'?'km/h':unit==='ms'?'m/s':'mph'));
}
console.log('MID v0.9.5.1: Ensemble-Windvorschau verwendet den gültigen WindUnit-Vertrag kn; Anzeige bleibt kt.');
