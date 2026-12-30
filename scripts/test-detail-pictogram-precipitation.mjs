import {rm} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const outDir=path.join(root,'.detail-pictogram-test');
await rm(outDir,{recursive:true,force:true});
const compile=spawnSync('tsc',['--ignoreConfig',
 'src/precipitation.ts',
 'src/detailPictograms.ts',
 '--target','ES2022',
 '--module','ES2022',
 '--moduleResolution','Bundler',
 '--strict',
 '--skipLibCheck',
 '--outDir','.detail-pictogram-test'
],{cwd:root,stdio:'inherit',shell:process.platform==='win32'});
if(compile.status!==0)process.exit(compile.status??1);
const precipitationModule=await import(`${pathToFileURL(path.join(outDir,'precipitation.js')).href}?v=${Date.now()}`);
const pictogramModule=await import(`${pathToFileURL(path.join(outDir,'detailPictograms.js')).href}?v=${Date.now()}`);
const {precipitationParts}=precipitationModule;
const {representativeDetailPictograms}=pictogramModule;

const sample=(overrides={})=>({precipitation:0,rain:0,showers:0,snowfall:0,probability:0,code:0,humidity:70,cloud:20,lowCloud:10,...overrides});
const failures=[];

const fallbackRain=precipitationParts(sample({code:3,precipitation:.8,rain:.8,probability:80}));
if(fallbackRain.type!=='rain')failures.push(`Fallback-Regen nicht erkannt: ${fallbackRain.type}`);
if(fallbackRain.displayCode!==63)failures.push(`Fallback-Regen erhält nicht den zur finalen Menge passenden mäßigen Regensymbolcode: ${fallbackRain.displayCode}`);

const hours=Array.from({length:7},(_,index)=>({code:index===3?3:0,probability:index===3?85:0,isDay:true}));
const parts=hours.map((_,index)=>precipitationParts(sample(index===3?{code:3,precipitation:1.2,rain:1.2,probability:85}:{code:0})));
const points=representativeDetailPictograms([0,2,4,6],hours,parts);
if(!points.some(point=>point.sourceIndex===3&&[61,63,65].includes(point.displayCode)))failures.push(`Kurzes Regenereignis wird von den ausgedünnten Piktogrammen übersprungen: ${JSON.stringify(points)}`);

const dryHours=Array.from({length:5},(_,index)=>({code:index===2?3:0,probability:0,isDay:true}));
const dryParts=dryHours.map(hour=>precipitationParts(sample({code:hour.code})));
const dryPoints=representativeDetailPictograms([0,2,4],dryHours,dryParts);
if(!dryPoints.some(point=>point.sourceIndex===2&&point.displayCode===3))failures.push('Trockene bedeckte Wetterlage wird nicht beibehalten.');


// Regression: Array.map passes its second argument as an index, not seconds.
// A verified duration override must be explicit, not positional. All identical
// samples must keep their independently expected text, code and intensity.
const intervalStart=Date.UTC(2026,11,31);
const intervalCases=[
 {name:'1h rain trace',seconds:3600,amount:.1,code:61,intensity:'light',label:'leichter Regen'},
 {name:'1h screenshot',seconds:3600,amount:.9,code:63,intensity:'moderate',label:'mäßiger Regen'},
 {name:'3h block',seconds:10800,amount:2.7,code:63,intensity:'moderate',label:'mäßiger Regen'},
 {name:'2h DST block',seconds:7200,amount:1.8,code:63,intensity:'moderate',label:'mäßiger Regen'},
 {name:'4h DST block',seconds:14400,amount:3.6,code:63,intensity:'moderate',label:'mäßiger Regen'},
 {name:'15min rain',seconds:900,amount:.2,code:63,intensity:'moderate',label:'mäßiger Regen'},
 {name:'1h snow',seconds:3600,amount:.5,fields:{rain:0,snowfall:.8,code:71,temperature:-2},code:73,intensity:'moderate',label:'mäßiger Schneefall'},
 {name:'1h shower',seconds:3600,amount:.9,fields:{rain:0,showers:.9,code:80},code:80,intensity:'light',label:'leichter Regenschauer'},
 {name:'1h actual heavy rain',seconds:3600,amount:5,code:65,intensity:'heavy',label:'starker Regen'},
 {name:'1h explicit WMO82',seconds:3600,amount:.9,fields:{rain:0,showers:.9,code:82},code:82,intensity:'very-heavy',label:'sehr starker Regenschauer'},
 {name:'known dry zero',seconds:3600,amount:0,fields:{code:3},code:3,intensity:'none',label:'kein Niederschlag'}
];
for(const c of intervalCases){
 const count=c.seconds>=7200?8:24;
 const samples=Array.from({length:count},(_,index)=>sample({precipitation:c.amount,rain:c.amount,code:61,probability:90,cloud:100,lowCloud:90,temperature:8,...c.fields,precipitationIntervalStartEpoch:intervalStart+index*c.seconds*1000,precipitationIntervalEndEpoch:intervalStart+(index+1)*c.seconds*1000}));
 // Deliberately invoke the real JS callback as a defense-in-depth regression.
 const actual=samples.map(precipitationParts);
 const icons=representativeDetailPictograms(samples.map((_,index)=>index),samples,actual);
 for(let i=0;i<count;i++){
  const part=actual[i],point=icons[i];
  if(part.displayCode!==c.code||part.intensity!==c.intensity||part.weatherLabel!==c.label||part.total!==c.amount||point.displayCode!==c.code||point.intensity!==c.intensity)
   failures.push(`${c.name}, index ${i}: ${part.weatherLabel}/${part.displayCode}/${part.intensity}/${part.total}; icon ${point.displayCode}/${point.intensity}`);
 }
}
const incompleteInterval=sample({precipitation:.2,rain:.2,code:61,probability:90});
const skybarOverride=precipitationParts(incompleteInterval,{verifiedIntervalSeconds:900});
if(skybarOverride.displayCode!==63||skybarOverride.intensity!=='moderate'||skybarOverride.weatherLabel!=='mäßiger Regen')failures.push('Expliziter 15-min-Skybar-Override ohne vollständige Epoch-Kanten muss mäßigen Regen ergeben.');
if(precipitationParts(incompleteInterval).displayCode!==61)failures.push('Ohne verifizierten Override bleibt die bestehende Stunden-Fallbacksemantik erhalten.');

await rm(outDir,{recursive:true,force:true});
if(failures.length){console.error('Detailpiktogramm-/Niederschlagsprüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Detailpiktogramme geprüft: Stundenmengen des vorangegangenen Intervalls erzeugen passende Niederschlagssymbole; kurze Niederschlagsereignisse werden beim responsiven Ausdünnen nicht übersprungen.');
