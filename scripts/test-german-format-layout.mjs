import fs from 'node:fs';
import {build} from 'esbuild';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const app=fs.readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');
const ensemble=fs.readFileSync(new URL('../src/EnsemblePanel.tsx',import.meta.url),'utf8');
const meteogram=fs.readFileSync(new URL('../src/MeteogramPanel.tsx',import.meta.url),'utf8');
const precipitation=fs.readFileSync(new URL('../src/precipitation.ts',import.meta.url),'utf8');
const format=fs.readFileSync(new URL('../src/format.ts',import.meta.url),'utf8');
const styles=fs.readFileSync(new URL('../src/styles.css',import.meta.url),'utf8');
const radar=fs.readFileSync(new URL('../src/RadarPanel.tsx',import.meta.url),'utf8');
const failures=[];

for(const token of ["new Intl.NumberFormat('de-DE'",'formatDecimalFixed','useGrouping:false'])if(!format.includes(token))failures.push(`Zentrale deutsche Zahlenformatierung fehlt: ${token}`);
for(const [name,source,tokens] of [
 ['Dashboard',app,['precipitationAmountLabel({precipitation:reconciledCurrentPrecipSourceRate','formatUvi(actualCurrentUv)','formatDecimal(model.nativeDominant.value,1,1)','formatDecimal(item.aqi,1,1)','formatDecimal(item.value,1,1)','formatDecimal(value,1,1)',"value===undefined?'–':`${formatDecimal(value,1,1)} µg/m³`",'formatDecimal(loc.latitude,2,2)']],
 ['Ensemble',ensemble,["dailyAmountLabel(value,'precipitation',lead)",'amount(row.bestPrecipitation)','formatDecimalFixed(row.minLow,1)','formatDecimal(Number(value),1)']],
 ['Meteogramm',meteogram,['precipitationAmountLabel({precipitation:amount,snowfall:snow??0})',"`Schneehöhe: ${formatWeatherAmount(depth,'snowDepth')}`",'formatDecimal(item.values[index]!']],
 ['Niederschlagszusammenfassung',precipitation,['compactPrecipitationAmount(precipitation)','compactSnowfallAmount(snowfall)']],
 ['Komposit/Radar',radar,['formatDecimal(lightningData.nativeResolutionKm,1)']]
])for(const token of tokens)if(!source.includes(token))failures.push(`${name}: deutsche Dezimaldarstellung fehlt: ${token}`);

for(const token of ['@media(min-width:1101px)','grid-template-columns:repeat(10,minmax(0,1fr))','.metrics article{min-height:86px'])if(!styles.includes(token))failures.push(`Kompakte Ein-Zeilen-Kacheln fehlen: ${token}`);

const formatter=new Intl.NumberFormat('de-DE',{useGrouping:false,minimumFractionDigits:1,maximumFractionDigits:1});
if(formatter.format(1.4)!=='1,4')failures.push('Intl-Regression: 1.4 wird nicht als 1,4 formatiert');
if(formatter.format(24.9)!=='24,9')failures.push('Intl-Regression: 24.9 wird nicht als 24,9 formatiert');

// Test the production formatter, not a duplicate Intl configuration or the old fixed-decimal implementation.
const dir=fs.mkdtempSync(join(tmpdir(),'mid-german-apr-'));
try{
 const outfile=join(dir,'precipitation.mjs');
 await build({entryPoints:[new URL('../src/precipitation.ts',import.meta.url).pathname],outfile,bundle:true,platform:'node',format:'esm',logLevel:'silent'});
 const {compactSnowfallAmount,precipitationAmountLabel}=await import(pathToFileURL(outfile).href);
 for(const [value,wanted] of [[.03,'<0,1'],[1.4,'1,4'],[9.8,'9,8'],[12.7,'13'],[0,'0'],[null,'–']]){
  if(compactSnowfallAmount(value)!==wanted)failures.push('Neuschnee-Präzision: '+value+' muss '+wanted+' ergeben');
 }
 if(!precipitationAmountLabel({precipitation:.36,snowfall:1.4}).includes('0,4 mm · ❄ 1,4 cm'))failures.push('Niederschlagszusammenfassung: getrennte deutsche Mengenpräzision fehlt');
}finally{fs.rmSync(dir,{recursive:true,force:true})}
if(failures.length){console.error('Format-/Layoutprüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Format und Layout geprüft: sichtbare Dezimalwerte nutzen deutsches Komma; zehn aktuelle Parameter bleiben am Desktop in einer kompakten Zeile.');
