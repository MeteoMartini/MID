import {readAppFeatureSources} from './lib/appFeatureSources.mjs';
import {rm,readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {pathToFileURL,fileURLToPath} from 'node:url';
import path from 'node:path';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const outDir=path.join(root,'.hazard-wind-direction-test');
await rm(outDir,{recursive:true,force:true});
const compile=spawnSync('tsc',['--ignoreConfig','src/dwdWarnings.ts','--target','ES2022','--module','ES2022','--moduleResolution','Bundler','--strict','--skipLibCheck','--outDir','.hazard-wind-direction-test'],{cwd:root,stdio:'inherit',shell:process.platform==='win32'});
if(compile.status!==0)process.exit(compile.status??1);
const {summarizeDwdWarnings,formatDwdWarningDirection,formatDwdWarningDetailWithDirection,circularMeanDirection,isWarningDirection}=await import(`${pathToFileURL(path.join(outDir,'dwdWarnings.js')).href}?v=${Date.now()}`);
const [warnings,weather,app,ensemble,styles,pkg,baseline]=await Promise.all([
 readFile(path.join(root,'src','dwdWarnings.ts'),'utf8'),
 readFile(path.join(root,'src','weather.ts'),'utf8'),
 readAppFeatureSources(),
 readFile(path.join(root,'src','EnsemblePanel.tsx'),'utf8'),
 readFile(path.join(root,'src','styles.css'),'utf8'),
 readFile(path.join(root,'package.json'),'utf8'),
 readFile(path.join(root,'MID_BASELINE.json'),'utf8')
]);
const failures=[];
const need=(label,text,token)=>{if(!text.includes(token))failures.push(`${label}: ${token}`)};
const sample=(hour,direction,gust=70/1.852)=>({time:`2026-07-30T${String(hour).padStart(2,'0')}:00`,epoch:Date.parse(`2026-07-30T${String(hour).padStart(2,'0')}:00:00Z`),temperature:16,apparent:16,precipitation:0,rain:0,showers:0,snowfall:0,gust,windDirection:direction,code:0,visibility:10000});

const changing=summarizeDwdWarnings([sample(8,225),sample(9,230),sample(10,315),sample(11,320)]).find(signal=>signal.kind==='wind');
if(!changing)failures.push('Windwarnung mit Richtungswechsel fehlt.');
else{if(formatDwdWarningDirection(changing)!=='Anfänglich aus südwestlicher, später aus nordwestlicher Richtung')failures.push(`Richtungswechsel falsch: ${formatDwdWarningDirection(changing)}`);if(formatDwdWarningDetailWithDirection(changing)!=='Sturmböen bis 38 kt (70 km/h); anfänglich aus südwestlicher, später aus nordwestlicher Richtung.')failures.push(`Richtungswechsel nicht im Warntext: ${formatDwdWarningDetailWithDirection(changing)}`)}
const steady=summarizeDwdWarnings([sample(8,220),sample(9,225),sample(10,230)]).find(signal=>signal.kind==='wind');
if(!steady)failures.push('Konstante Windwarnung fehlt.');
else{if(formatDwdWarningDirection(steady)!=='Aus südwestlicher Richtung')failures.push(`Konstante Richtung falsch: ${formatDwdWarningDirection(steady)}`);if(formatDwdWarningDetailWithDirection(steady)!=='Sturmböen bis 38 kt (70 km/h) aus südwestlicher Richtung.')failures.push(`Konstante Richtung nicht im Warntext: ${formatDwdWarningDetailWithDirection(steady)}`)}
const north=summarizeDwdWarnings([sample(8,350),sample(9,5),sample(10,10)]).find(signal=>signal.kind==='wind');
if(!north)failures.push('Nord-Windwarnung fehlt.');
else if(formatDwdWarningDirection(north)!=='Aus nördlicher Richtung')failures.push(`360°-Übergang falsch: ${formatDwdWarningDirection(north)}`);


for(const values of [[0,180],[180,0],[90,270],[0,90,180,270],[null],[false],['0'],[-1],[361],[NaN],[Infinity],[]]){
 if(!Number.isNaN(circularMeanDirection(values)))failures.push('Unbestimmte Richtungsresultante: '+JSON.stringify(values));
}
for(const [values,expected] of [[[0],0],[[360],0],[[355,5],0],[[90,90],90]]){
 const actual=circularMeanDirection(values);
 if(!Number.isFinite(actual)||Math.min(Math.abs(actual-expected),Math.abs(actual-expected-360),Math.abs(actual-expected+360))>1e-8)failures.push('Gültige Richtungsresultante: '+JSON.stringify(values));
}
for(const value of [null,false,'0',-1,361,NaN,Infinity,undefined])if(isWarningDirection(value))failures.push('Ungültige Richtungs-Eingabe zugelassen: '+String(value));
for(const [label,samples] of [
 ['gegenläufig',[sample(8,0),sample(9,180)]],
 ['umgekehrt',[sample(8,180),sample(9,0)]],
 ['fehlend',[sample(8,null)]],
 ['boolesch',[sample(8,false)]],
 ['String',[sample(8,'0')]],
 ['außerhalb',[sample(8,361)]],
 ['Windstille',[{...sample(8,0),wind:0}]]
]){
 const signal=summarizeDwdWarnings(samples).find(signal=>signal.kind==='wind');
 if(!signal||formatDwdWarningDirection(signal)!=='')failures.push('Unbelegte Richtung: '+label);
}
for(const token of ['isWarningDirection(hour.direction)','Number.isSafeInteger(hour.epoch)','hour.wind>0','return circularMeanDirection(values)','new Set(relevant.map(hour=>hour.epoch))'])need('Hybrid-Richtung',weather,token);
if(weather.includes("return Number.isFinite(overall)?`Aus ${hazardDirectionAdjective(overall)} Richtung`:formatDwdWarningDirection(signal)"))failures.push('Unbestimmte Hybridrichtung fällt auf Einzelrichtung zurück');

for(const token of [
 'windDirection?:number;',
 'windDirectionText?:string',
 'function circularMeanDirection(values:number[])',
 'function warningWindDirectionText(occurrences:WarningOccurrence[])',
 'Anfänglich aus ${windDirectionAdjective(early)}, später aus ${windDirectionAdjective(late)} Richtung',
 'export function formatDwdWarningDirection(signal:DwdWarningSignal)',
 'export function formatDwdWarningDetailWithDirection(signal:DwdWarningSignal',
 "windDirectionText:selected.signal.kind==='wind'?warningWindDirectionText(interval.members):undefined"
])need('Warnrichtungs-Berechnung',warnings,token);
for(const token of [
 'formatDwdWarningDetailWithDirection',
 'text:formatDwdWarningDetailWithDirection(signal,unit)'
])need('Hazard-Datenvertrag',weather,token);
for(const token of [
 '<span>{x.displayText||x.text}</span>',
 "detail:[warningLeadLabel(signal.validFrom),formatDwdWarningDetail(signal,unit),formatDwdWarningDirection(signal)].filter(Boolean).join(' ')"
])need('Warnrichtungs-Darstellung',app,token);
for(const forbidden of ['className="hazard-wind-direction"','Modellierte Windrichtung im Warnzeitraum'])if(app.includes(forbidden))failures.push(`Separate Windrichtungs-Kapsel ist weiterhin aktiv: ${forbidden}`);
need('Ensemble-Hazard',ensemble,"formatDwdWarningDirection(signal)");
if(styles.includes('.hazard-wind-direction'))failures.push('Veraltete CSS-Regeln der Windrichtungs-Kapsel sind weiterhin vorhanden.');
need('Package-Test',pkg,'test:hazard-wind-direction');
need('Baseline-Test',baseline,'scripts/test-hazard-wind-direction-08187.mjs');

await rm(outDir,{recursive:true,force:true});
if(failures.length){console.error('Windrichtungs-Warnprüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Eigene Windwarnungen geprüft: konstante Richtung, Richtungswechsel und 360°-Übergang stehen direkt im Warntext; eine separate Richtungskapsel ist entfernt.');
