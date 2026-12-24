import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';

const require=createRequire(import.meta.url),ts=require('typescript-strada');
const [thermal,weather,app,pkgRaw,baselineRaw]=await Promise.all([
 readFile(new URL('../src/hyperlocalThermal.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/weather.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);

const compiled=ts.transpileModule(thermal,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022,strict:true},reportDiagnostics:true,fileName:'hyperlocalThermal.ts'});
assert.equal(compiled.diagnostics?.length??0,0,'Die stabile-Nacht-Temperaturlogik muss transpilerbar sein.');
const module=await import(`data:text/javascript;base64,${Buffer.from(compiled.outputText).toString('base64')}`);

const samples=[
 {distanceKm:2.5,observedTemperature:18.9,backgroundTemperature:20.8,relevance:.94},
 {distanceKm:6.8,observedTemperature:19.4,backgroundTemperature:20.7,relevance:.82},
 {distanceKm:14.2,observedTemperature:21.0,backgroundTemperature:21.0,relevance:.83},
 {distanceKm:19.5,observedTemperature:21.3,backgroundTemperature:21.0,relevance:.61}
];
const stable=module.detectStableNightThermalRegime({isDay:0,windKt:3.2,cloudCover:18,samples});
assert.equal(stable.active,true,'Klare/schwachwindige Nacht mit rund 2 K lokaler Streuung muss als entkoppelt erkannt werden.');
// Contract change #1045: the per-station night weight had no measurable benefit in the DWD leave-one-out
// (8,263 stable-night cases) and was retired. The cautious response in such nights remains mandatory.
assert.equal(module.stableNightThermalWeightFactor,undefined,'Das wirkungslose Nachtgewicht je Station darf nicht unbemerkt zurückkehren.');
assert.equal(module.detectStableNightThermalRegime({isDay:1,windKt:3.2,cloudCover:18,samples}).active,false,'Tagsüber darf die Nachtlokalisierung nicht greifen.');
assert.equal(module.detectStableNightThermalRegime({isDay:0,windKt:10,cloudCover:18,samples}).active,false,'Bei guter nächtlicher Durchmischung darf die Sondergewichtung nicht greifen.');
assert.equal(module.detectStableNightThermalRegime({isDay:0,windKt:3.2,cloudCover:92,samples}).active,false,'Bei geschlossener Bewölkung darf die stabile-Nacht-Lokalisierung nicht allein aus Temperaturstreuung aktiviert werden.');
const uniform=samples.map((sample,index)=>({...sample,observedTemperature:20-index*.05,backgroundTemperature:20.3-index*.05}));
assert.equal(module.detectStableNightThermalRegime({isDay:0,windKt:2.5,cloudCover:10,samples:uniform}).active,false,'Ohne tatsächliche räumliche Temperatur-/Residualstreuung darf keine Sondergewichtung aktiviert werden.');

for(const token of [
 "detectStableNightThermalRegime({isDay:target.isDay,windKt:target.windSpeed,cloudCover:target.cloudCover",
 "thermalRegime.active?STABLE_NIGHT_RESPONSE_SCALE:undefined",
 "STABLE_NIGHT_RESPONSE_SCALE=.78",
 "thermalRegime:thermalRegime.active?'stable-night':undefined",
 "stabile Nacht vorsichtig korrigiert"
])assert.ok(weather.includes(token),`Integration der stabilen Nacht fehlt: ${token}`);
assert.ok(!thermal.includes('observedTemperature-2')&&!thermal.includes('backgroundTemperature-2'),'Es darf keinen festen Nacht-Temperaturabschlag geben.');
assert.ok(app.includes("st?.thermalRegime==='stable-night'"),'Die aktive Nachtlokalisierung muss in der Hyperlokal-Info erkennbar sein.');
assert.ok(app.includes('es wird kein pauschaler Nachtabschlag angewendet'),'Die UI muss die nicht-pauschale Korrekturlogik transparent machen.');

const pkg=JSON.parse(pkgRaw),baseline=JSON.parse(baselineRaw);
assert.equal(pkg.version,baseline.releaseVersion,'Version und Baseline müssen übereinstimmen.');
assert.ok(baseline.requiredRegressionTests.includes('scripts/test-stable-night-hyperlocal-temperature-09536.mjs'),'Stabile-Nacht-Regression muss Required sein.');
console.log(`MID v${pkg.version}: stabile, schwachwindige Nächte werden temperaturseitig vorsichtiger korrigiert; Tages-/Wind-/Bewölkungs-Gegenproben bestanden.`);
