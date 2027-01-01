import {buildSync} from 'esbuild';
import {fileURLToPath} from 'node:url';

// Legacy isolated-module regressions execute the real shared admission graph.
// This bundles canonical source dependencies; no synthetic coverage implementation.
export function inlineRadarEvidenceDependencies(source){
 for(const [module,globalName] of [['sourceTimeIntegrityEvidence','sourceTimeRegression'],['radarCoverage','radarCoverageRegression'],['precipitationUnits','precipitationUnitsRegression']]){
  const pattern=new RegExp("import \\{([^}]+)\\} from '\\./"+module+"';"),match=source.match(pattern);
  if(!match)continue;
  const bundled=buildSync({entryPoints:[fileURLToPath(new URL('../../src/'+module+'.ts',import.meta.url))],bundle:true,platform:'node',format:'iife',globalName,write:false,logLevel:'silent'}).outputFiles[0].text;
  source=source.replace(pattern,()=>`${bundled}\nconst {${match[1]}}=${globalName};`);
 }
 return source;
}
