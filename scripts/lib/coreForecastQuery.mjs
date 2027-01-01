/** Runs the app's own request builder and returns what it really sends to Open-Meteo.
 * Checks on this result do not depend on how the field lists are written in the source. */
import {createRequire} from 'node:module';
const ts=createRequire(import.meta.url)('typescript-strada');
const NAMES=['forecastCoreTimeZone','ensembleRequestElevation','coreForecastZone','forecastCoreDimensions','forecastQuery'];

export function coreForecastQuery(source,lat=49.95,lon=7.26,options={}){
 const file=ts.createSourceFile('weather.ts',source,ts.ScriptTarget.Latest,true),found=new Map();
 file.forEachChild(node=>{if(ts.isFunctionDeclaration(node)&&NAMES.includes(node.name?.text))found.set(node.name.text,node.getText(file))});
 const missing=NAMES.filter(name=>!found.has(name));if(missing.length)throw new Error(`Abfragebaustein fehlt: ${missing.join(', ')}`);
 const code=ts.transpileModule([...found.values()].join('\n'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None}}).outputText;
 return new Function(`${code}\nreturn forecastQuery`)()(lat,lon,options);
}
export function requestedFields(source,block){return String(coreForecastQuery(source).get(block)??'').split(',')}
export function missingFields(source,block,fields){const sent=requestedFields(source,block);return fields.filter(field=>!sent.includes(field))}
