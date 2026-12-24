import {beforeAll,describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {buildSync} from 'esbuild';

type Profile=Record<string,unknown>;
let weight:(field:string,station:unknown,context:unknown)=>number,profile:(values:number[])=>Profile;
beforeAll(async()=>{
 const source=readFileSync(new URL('../../src/weather.ts',import.meta.url),'utf8');
 const built=buildSync({stdin:{contents:`${source}\nexport {morphologyCompatibility,terrainMorphologyFromElevations};`,resolveDir:fileURLToPath(new URL('../../src',import.meta.url)),loader:'ts'},bundle:true,format:'esm',platform:'node',write:false,logLevel:'error',define:{'import.meta.env':'{}'}});
 const runtime=await import(/* @vite-ignore */`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString('base64')}`);
 weight=runtime.morphologyCompatibility;profile=runtime.terrainMorphologyFromElevations;
});

describe('terrain similarity in station weights (#1045)',()=>{
 const station={name:'Tal'},context=()=>({target:profile([900,...Array(20).fill(700)]),stations:new Map([[station,profile(Array(21).fill(300))]]),targetWindDirection:270});
 it.each(['windSpeed','windGust','windDirection','pressure'])('does not weight %s by terrain',field=>expect(weight(field,station,context())).toBe(1));
 it.each(['temperature','dewPoint','humidity'])('still weights %s by terrain',field=>expect(weight(field,station,context())).toBeLessThan(.5));
 it('still weights wind by a known surface roughness',()=>expect(weight('windSpeed',station,{...context(),surface:{roughnessLengthM:1.5}})).toBeLessThan(1));
});
