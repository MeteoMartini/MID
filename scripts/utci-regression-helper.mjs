// Shared dependency shim for legacy isolated-module regression harnesses.
// These tests exercise unrelated forecast/mountain contracts in synthetic data-URL
// or temporary modules. The scientific UTCI implementation itself is covered by
// dedicated UTCI tests; here we preserve the isolated harness without duplicating
// the full UTCI polynomial in every regression script.
const UTCI_IMPORT="import {utciFromOutdoorState} from './utci';";
const UTCI_STUB="const utciFromOutdoorState=input=>{const t=Number(input?.temperatureC);return Number.isFinite(t)?{utci:t}:null;};";
import {buildSync} from 'esbuild';
import {fileURLToPath} from 'node:url';
let thermalDependency,visibilityDependency;

export function inlineUtciRegressionStub(source){
 // Inline the actual shared moisture implementation for legacy isolated modules;
 // no copied formula or new stub. Dedicated integration tests use real UTCI too.
 const moistureImport="import {dwdHumidityFromDewPoint,dwdDewPointFromHumidity} from './currentMoistureConsistency';",thermalImport="import {forecastTemperatureMoisture} from './forecastThermalConsistency';";
 if(source.includes(moistureImport)||source.includes(thermalImport)){
  thermalDependency??=buildSync({stdin:{contents:"export {forecastTemperatureMoisture} from './src/forecastThermalConsistency';export {dwdHumidityFromDewPoint,dwdDewPointFromHumidity} from './src/currentMoistureConsistency';",resolveDir:fileURLToPath(new URL('../',import.meta.url))},bundle:true,platform:'node',format:'iife',globalName:'midThermalRegression',write:false,logLevel:'silent'}).outputFiles[0].text;
  source=thermalDependency+'\nconst {forecastTemperatureMoisture,dwdHumidityFromDewPoint,dwdDewPointFromHumidity}=midThermalRegression;\n'+source.replace(moistureImport,'').replace(thermalImport,'');
 }
 // Likewise the real visibility rules for the forecast fusion module.
 const visibilityImport=source.match(/import \{([^}]*\bforecastVisibility\b[^}]*)\} from '\.\/visibilityPhenomena';/);
 if(visibilityImport){
  visibilityDependency??=buildSync({entryPoints:[fileURLToPath(new URL('../src/visibilityPhenomena.ts',import.meta.url))],bundle:true,platform:'node',format:'iife',globalName:'midVisibilityRegression',write:false,logLevel:'silent'}).outputFiles[0].text;
  source=visibilityDependency+`\nconst {${visibilityImport[1]}}=midVisibilityRegression;\n`+source.replace(visibilityImport[0],'');
 }
 return source.replace(UTCI_IMPORT,UTCI_STUB);
}
