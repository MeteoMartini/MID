import {rm,readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {pathToFileURL,fileURLToPath} from 'node:url';
import path from 'node:path';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const outDir=path.join(root,'.hazard-hour-direction-test');
await rm(outDir,{recursive:true,force:true});
const compile=spawnSync('tsc',['--ignoreConfig','src/dwdWarnings.ts','--target','ES2022','--module','ES2022','--moduleResolution','Bundler','--strict','--skipLibCheck','--outDir','.hazard-hour-direction-test'],{cwd:root,stdio:'inherit',shell:process.platform==='win32'});
if(compile.status!==0)process.exit(compile.status??1);
const {summarizeDwdWarnings,formatDwdWarningDetailWithDirection,formatDwdWarningDirection}=await import(`${pathToFileURL(path.join(outDir,'dwdWarnings.js')).href}?v=${Date.now()}`);
const [warnings,weather,pkg,baseline]=await Promise.all([
 readFile(path.join(root,'src','dwdWarnings.ts'),'utf8'),
 readFile(path.join(root,'src','weather.ts'),'utf8'),
 readFile(path.join(root,'package.json'),'utf8'),
 readFile(path.join(root,'MID_BASELINE.json'),'utf8')
]);
const failures=[];
const hour=(clock,direction,gust=54/1.852)=>({time:`2026-07-30T${clock}:00`,epoch:Date.parse(`2026-07-30T${clock}:00:00Z`),temperature:18,apparent:18,precipitation:0,rain:0,showers:0,snowfall:0,gust,direction,code:0,visibility:10000});
const steady=summarizeDwdWarnings([hour('15',270),hour('16',275),hour('17',280)]).find(signal=>signal.kind==='wind');
if(!steady)failures.push('Windwarnung aus echten Hour.direction-Daten fehlt.');
else if(formatDwdWarningDetailWithDirection(steady)!=='Windböen bis 29 kt (54 km/h) aus westlicher Richtung.')failures.push(`Hour.direction wird nicht in den Text übernommen: ${formatDwdWarningDetailWithDirection(steady)}`);
const turning=summarizeDwdWarnings([hour('14',225,70/1.852),hour('15',230,70/1.852),hour('16',315,70/1.852),hour('17',320,70/1.852)]).find(signal=>signal.kind==='wind');
if(!turning)failures.push('Windwarnung mit Richtungswechsel aus Hour.direction fehlt.');
else if(formatDwdWarningDetailWithDirection(turning)!=='Sturmböen bis 38 kt (70 km/h); anfänglich aus südwestlicher, später aus nordwestlicher Richtung.')failures.push(`Hour.direction-Richtungswechsel falsch: ${formatDwdWarningDetailWithDirection(turning)}`);
for(const token of ['direction?:number;','rawWindDirection=isWarningDirection(sample.windDirection)?sample.windDirection:sample.direction','&&isWarningDirection(rawWindDirection)?normaliseWindDirection(rawWindDirection)'])if(!warnings.includes(token))failures.push(`Richtungskompatibilität fehlt: ${token}`);
// The revised expression must preserve true north while rejecting absent directions.
const missing=summarizeDwdWarnings([hour('15',null),hour('16',null),hour('17',null)]).find(signal=>signal.kind==='wind');
if(!missing||/aus (?:nördlicher|östlicher|westlicher|südlicher)/i.test(formatDwdWarningDetailWithDirection(missing)))failures.push('Fehlende Windrichtung darf nicht als echte Nordrichtung erscheinen.');
const north=summarizeDwdWarnings([hour('15',0),hour('16',0),hour('17',0)]).find(signal=>signal.kind==='wind');
if(!north||!formatDwdWarningDetailWithDirection(north).includes('aus nördlicher Richtung'))failures.push('Gemessene 0°-Windrichtung muss als Norden erhalten bleiben.');
// Preserve real Hour.direction fallback, numeric north and legitimate direction changes.
for(const [label,sample,expectedText] of [
 ['primäre echte Nordrichtung',{...hour('15',270),windDirection:0,wind:12},'Aus nördlicher Richtung'],
 ['sekundäre gültige Richtung',{...hour('15',270),windDirection:null,wind:12},'Aus westlicher Richtung'],
 ['sekundäre echte Nordrichtung',{...hour('15',0),windDirection:false,wind:12},'Aus nördlicher Richtung'],
 ['echte Nordrichtung bei 360°',{...hour('15',360),wind:12},'Aus nördlicher Richtung'],
 ['fehlende Richtung',{...hour('15',null),wind:12},''],
 ['boolesche Richtung',{...hour('15',false),wind:12},''],
 ['String-Richtung',{...hour('15','0'),wind:12},''],
 ['Richtung außerhalb des Bereichs',{...hour('15',361),wind:12},''],
 ['negative Richtung',{...hour('15',-1),wind:12},''],
 ['explizite Windstille',{...hour('15',270),wind:0},''],
 ['fehlende Windgeschwindigkeit',{...hour('15',270),wind:null},'']
]){
 const signal=summarizeDwdWarnings([sample]).find(signal=>signal.kind==='wind');
 if(!signal||formatDwdWarningDirection(signal)!==expectedText)failures.push('Hour.direction-Evidenz: '+label);
}
for(const directions of [[0,180],[180,0]]){
 const signal=summarizeDwdWarnings(directions.map((direction,index)=>({...hour(String(15+index),direction),wind:12}))).find(signal=>signal.kind==='wind');
 if(!signal||formatDwdWarningDirection(signal)!=='')failures.push('Gegenläufige Hour.direction-Resultante darf keine Richtung behaupten.');
}
if(!weather.includes('text:formatDwdWarningDetailWithDirection(signal,unit)'))failures.push('Warnkarte verwendet nicht den Inline-Richtungstext.');
if(!pkg.includes('test:hazard-hour-direction'))failures.push('Package-Testeintrag fehlt.');
if(!baseline.includes('scripts/test-hazard-hour-direction-08189.mjs'))failures.push('Baseline-Testeintrag fehlt.');
await rm(outDir,{recursive:true,force:true});
if(failures.length){console.error('Hour-Windrichtungsprüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Hour-Windrichtungsprüfung bestanden: reale Hour.direction-Werte erscheinen direkt im Warntext, einschließlich markanter Drehung.');
