import {readFile} from 'node:fs/promises';

const [app,styles,pkg,baseline]=await Promise.all([
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/styles.css',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);
const failures=[];
const need=(area,text,token)=>{if(!text.includes(token))failures.push(`${area}: ${token}`)};

for(const token of [
 "localStorage.getItem('mid:current-metrics-open')==='1'",
 "localStorage.setItem('mid:current-metrics-open',metricsOpen?'1':'0')",
 'data-mid-current-details-toggle=""',
 'aria-expanded={metricsOpen}',
 'aria-controls="current-weather-metrics"',
 "metricsOpen?'weniger':'mehr'",
 'aria-label={metricsOpen?',
 'id="current-weather-metrics" className="current-weather-metrics" layout="metrics" hidden={!metricsOpen}'
])need('Aktuelles Wetter',app,token);
const workspace=await readFile(new URL('../src/design-recoding/WeatherWorkspace.module.css',import.meta.url),'utf8');
for(const token of ['.workspace[hidden]{display:none!important}','[data-mid-current-details-toggle]{position:static;min-height:var(--mid-ui-touch,44px)'])need('Shared workspace visibility and target',workspace,token);
need('Package-Test',pkg,'test:current-metrics-collapse');
need('Baseline-Test',baseline,'scripts/test-current-metrics-collapse-08240.mjs');

if(failures.length){
 console.error('Ein-/ausklappbare Aktuell-Wetter-Kacheln fehlgeschlagen:\n- '+failures.join('\n- '));
 process.exit(1);
}
console.log('Ein-/ausklappbare und dauerhaft gespeicherte Aktuell-Wetter-Kacheln geprüft.');
