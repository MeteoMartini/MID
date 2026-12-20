import {verifyUnifiedForecastContract} from './qa/verifyUnifiedForecastContract.mjs';
verifyUnifiedForecastContract();
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../src/ForecastCockpit.tsx',import.meta.url),'utf8');
const styles=readFileSync(new URL('../src/styles.css',import.meta.url),'utf8');
const finalFourteenStyles=readFileSync(new URL('../src/midC18FourteenReplitFluidGrid.css',import.meta.url),'utf8');
const failures=[];
for(const token of ['function InlineWindArrow','renderWindDirection={day=>','<InlineWindArrow direction={day.direction}','unit={unit}']){
 if(!source.includes(token))failures.push('Forecast direction/pictogram source: '+token);
}

for(const token of ['.cockpit-inline-wind-arrow{','.cockpit-fourteen-heading{']){
 if(!styles.includes(token))failures.push(`Styles fehlen: ${token}`);
}
if(!finalFourteenStyles.includes('.cockpit-fourteen-compact-meta'))failures.push('Finaler 14d-Style fehlt: .cockpit-fourteen-compact-meta');
if(failures.length){
 console.error('Forecast-Cockpit-Piktogramm/Wind-Regression fehlgeschlagen:\n- '+failures.join('\n- '));
 process.exit(1);
}
console.log('Forecast-Cockpit-Piktogramme und Windpfeile geprüft.');
