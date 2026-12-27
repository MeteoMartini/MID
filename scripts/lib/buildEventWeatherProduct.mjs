import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

/** Bundle the actual app algorithms, replacing browser-only transports, never their calculations. */
export async function buildEventWeatherProduct(){
 const root=fileURLToPath(new URL('../../',import.meta.url));
 const result=await build({absWorkingDir:root,entryPoints:['src/eventWeatherProduct.ts'],bundle:true,write:false,metafile:true,format:'iife',globalName:'MIDEventWeatherProduct',platform:'neutral',target:'es2022',legalComments:'none',plugins:[{name:'event-weather-server-transports',setup(b){
  b.onResolve({filter:/^\.\/(openMeteoGuard|workerClient|weather|seasonalForecast)$/},args=>({path:args.path.slice(2),namespace:'mid-event-transport'}));
  b.onLoad({filter:/.*/,namespace:'mid-event-transport'},args=>({resolveDir:root+'src',contents:args.path==='openMeteoGuard'?`import {assertEventEc46Payload} from './eventWeatherProductBoundary';export const guardedOpenMeteoFetch=async(url,init)=>{try{const res=await midEventWeatherTransport.fetch(url,init);if(new URL(url).hostname==='seasonal-api.open-meteo.com'){if(!res.ok)throw Error('EC46 unavailable');midEventWeatherTransport.evidence.weekly=assertEventEc46Payload(await res.clone().json(),url);}return res;}catch(error){if(new URL(url).hostname==='seasonal-api.open-meteo.com')midEventWeatherTransport.evidence.failed=true;throw error;}};`:args.path==='workerClient'?`export const fetchWorkerJson=()=>{throw new Error('Unsupported event product transport')};`:args.path==='weather'?`export const forecast=()=>{throw new Error('Use MID forecast-fusion for medium range')};export const ensembles=forecast;export const mapDays=forecast;`:`export const loadSeasonalForecast=()=>{throw new Error('Seasonal daily event forecast is not part of this product')};`,loader:'js'}));
 }}]});
 const hash=createHash('sha256');for(const file of Object.keys(result.metafile.inputs).filter(p=>!p.includes(':')).sort()){hash.update(file+'\0');hash.update(await readFile(root+file));hash.update('\0');}hash.update(JSON.stringify(result.metafile.inputs));hash.update(result.outputFiles[0].text);
 return '/* Generated from canonical MID travelPlanner/travelForecastFusion. Do not edit. */\nconst MID_EVENT_WEATHER_SOURCE_DIGEST='+JSON.stringify(hash.digest('hex'))+';\nfunction createMidEventWeatherRuntime(upstreamTransport){\nconst midEventWeatherTransport={fetch:(...args)=>upstreamTransport.fetch(...args),evidence:{}};\n'+result.outputFiles[0].text+'\nreturn {...MIDEventWeatherProduct,eventWeatherProduct:(location,date,signal)=>MIDEventWeatherProduct.eventWeatherProduct(location,date,signal,midEventWeatherTransport.evidence,MID_EVENT_WEATHER_SOURCE_DIGEST)};\n}\n';
}
