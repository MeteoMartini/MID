import {readFile} from 'node:fs/promises';
const [cockpit,shortTerm,styles,pkg,baseline]=await Promise.all([
 readFile(new URL('../src/ForecastCockpit.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/ShortTermForecast.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/styles.css',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);
const failures=[];
for(const token of [
 "import {formatDecimalFixed,formatUvi} from './format';",
 'Wolken gesamt / hoch / mittel / tief + UVI',
 'formatUvi(Number(selectedPoint.uvIndex))',
 'return{...first,id:`profile-hour:${start}`'
]) if(!cockpit.includes(token)) failures.push(`ForecastCockpit fehlt: ${token}`);
if(cockpit.includes("uvIndex:mean('uvIndex')")||cockpit.includes('aggregateShortTermBlock('))failures.push('Entfernte 3-h-UVI-/Kurzfristaggregation darf nicht zurückkehren');
for(const token of ['uvIndex?:number;','uvIndex:base.uvIndex']) if(!shortTerm.includes(token)) failures.push(`ShortTermForecast fehlt: ${token}`);
for(const token of [
 '/* MID v0.9.32.19 · flachere 24-h-Leiste auf Handydisplays */'
]) if(!styles.includes(token)) failures.push(`Mobile Styles fehlen: ${token}`);
// "Ab jetzt" uses the shared workspace module since .661; the same intent is checked at its owner.
const shortTermStyles=await readFile(new URL('../src/design-recoding/ShortTermWorkspace.module.css',import.meta.url),'utf8');
for(const token of [' .hour{grid-template-columns:3rem 28px minmax(0,1fr) auto}','.track{flex:1 0 100%;height:4px','.rain{grid-column:1/4;grid-row:2}','.wind{grid-column:4;grid-row:2'])if(!shortTermStyles.includes(token))failures.push(`Mobile Stundenzeile fehlt: ${token}`);
for(const token of ['point.probability','point.precipitation','point.wind','point.gust','point.temperature','point.weatherLabel']) if(!cockpit.includes(token)) failures.push(`Parametervertrag fehlt: ${token}`);
const pv=JSON.parse(pkg).version,bv=JSON.parse(baseline).releaseVersion;
if(pv!==bv) failures.push(`Versionen nicht synchron: ${pv}/${bv}`);
if(failures.length){console.error('MID UVI-/Mobile-24h-Prüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('MID: UVI bleibt über die kanonische Stundenprobe in den Einzeldaten erhalten; mobile 24-h-Leiste ohne Parameterverlust geprüft.');
