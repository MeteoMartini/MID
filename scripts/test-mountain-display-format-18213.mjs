import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {build} from 'esbuild';

// Exercise the actual MountainWeather helper and the shared canonical formatter,
// including its real imports, not a separately transpiled standalone approximation.
const dir=await mkdtemp(join(tmpdir(),'mid-mountain-snowfall-'));
try{
 const outfile=join(dir,'mountainDisplay.mjs');
 await build({entryPoints:[fileURLToPath(new URL('../src/mountainDisplay.ts',import.meta.url))],outfile,bundle:true,platform:'node',format:'esm',logLevel:'silent'});
 const {mountainSnowfallLabel,mountainSnowIntensityClass,mountainWindIntensityClass}=await import(pathToFileURL(outfile).href);
 const cases=[
  [0,'0 cm'],[.01,'<0,1 cm'],[.099,'<0,1 cm'],[.1,'0,1 cm'],[.7,'0,7 cm'],[.999,'1 cm'],
  [1,'1 cm'],[1.49,'1,5 cm'],[1.5,'1,5 cm'],[9.8,'9,8 cm'],[9.99,'10 cm'],[10,'10 cm'],[12.6,'13 cm'],[120,'120 cm'],
  ['1.5','1,5 cm'],['0','0 cm'],[null,'–'],[undefined,'–'],['','–'],['  ','–'],[Number.NaN,'–'],[Number.POSITIVE_INFINITY,'–'],[-.2,'–'],[Symbol('missing'),'–'],[false,'–']
 ];
 for(const [input,expected] of cases)assert.equal(mountainSnowfallLabel(input),expected,`Unexpected snow label for ${String(input)}`);
 // Classification continues to use unrounded source values and existing thresholds.
 assert.equal(mountainSnowIntensityClass(.999),'mountain-snow-trace');
 assert.equal(mountainSnowIntensityClass(1),'mountain-snow-light');
 assert.equal(mountainSnowIntensityClass(5),'mountain-snow-moderate');
 assert.equal(mountainSnowIntensityClass(20),'mountain-snow-heavy');
 assert.equal(mountainSnowIntensityClass(NaN),'');
 assert.equal(mountainWindIntensityClass(34,30),'mountain-wind-moderate');
}finally{await rm(dir,{recursive:true,force:true})}
console.log('Mountain snowfall uses canonical accumulation precision, preserves zero/trace/NoData and unrounded intensity thresholds.');
