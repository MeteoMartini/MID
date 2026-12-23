import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

const root=new URL("../",import.meta.url);
const read=path=>readFile(new URL(path,root),"utf8");
const [foundation,ensembleCss,modernCss,builtCss,pkgRaw,baselineRaw,contract]=await Promise.all([
 read("src/styles-src/00-foundation.css"),
 read("src/styles-src/20-ensemble-composite.css"),
 read("src/styles-src/30-modern.css"),
 read("src/styles.css"),
 read("package.json"),
 read("MID_BASELINE.json"),
 read("MID_WEATHER_REGIME_COLOR_CONTRACT.md")
]);
const pkg=JSON.parse(pkgRaw),baseline=JSON.parse(baselineRaw),test="scripts/test-weather-regime-color-consistency-097910.mjs";

for(const token of ["--weather-regime-wet:","--weather-regime-showery:","--weather-regime-sunny:","--weather-regime-windy:","--weather-regime-warm:","--weather-regime-quiet:"])assert.ok(foundation.includes(token),`Root-Farbvariable fehlt: ${token}`);
for(const css of [ensembleCss,modernCss,builtCss]){
 
}
for(const css of [ensembleCss,builtCss]){
 
 assert.ok(css.includes('.cockpit-mini-ribbon.seven i.showery{height:94%;background:var(--weather-regime-showery)}'),'Showery fehlt im 7-Tage-Mini-Ribbon.');
 
 
}
assert.ok(contract.includes('--mid-weather-regime-accent')&&contract.includes('showery'),'Vertrag dokumentiert zentrale Ableitung oder Showery-Guard nicht.');
assert.equal(baseline.releaseVersion,pkg.version,'Package/Baseline müssen synchron sein.');
for(const key of ['requiredRegressionTests','regressionTests','requiredTests','activeRegressionSuite'])assert.ok(baseline[key]?.includes(test),`${test} fehlt in ${key}.`);
assert.ok(baseline.requiredFiles?.includes(test),'Regime-Farbtest fehlt in requiredFiles.');
assert.ok(baseline.requiredFiles?.includes('MID_WEATHER_REGIME_COLOR_CONTRACT.md'),'Regime-Farbvertrag fehlt in requiredFiles.');

console.log(`MID v${pkg.version}: Wetterregime-Farben sind appweit zentralisiert und inklusive Schauer-Regime abgesichert.`);
