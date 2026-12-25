import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';

// Drive the real class component without a DOM: React calls the same static and instance methods.
const {outputFiles}=await build({entryPoints:['src/MapErrorBoundary.tsx'],bundle:true,write:false,format:'esm',platform:'node',jsx:'automatic',logLevel:'silent',banner:{js:"import {createRequire} from 'node:module';const require=createRequire(process.cwd()+'/package.json');"}});
const {MapErrorBoundary}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'));
const map={map:true},boundary=new MapErrorBoundary({children:map});boundary.setState=next=>{boundary.state={...boundary.state,...next}};
assert.equal(boundary.render(),map,'A healthy map renders unchanged');
let reloads=0;globalThis.location={reload(){reloads++}};
boundary.setState(MapErrorBoundary.getDerivedStateFromError(new Error('map')));
const shown=()=>JSON.stringify(boundary.render(),(key,value)=>key==='_owner'||key==='_store'?undefined:value);
assert.match(shown(),/"role":"alert"/);assert.match(shown(),/Karte erneut laden/);
boundary.retry();assert.equal(boundary.render(),map,'The first retry rebuilds the map');assert.equal(reloads,0);
boundary.setState(MapErrorBoundary.getDerivedStateFromError(new Error('again')));
assert.match(shown(),/MID neu laden/);boundary.retry();assert.equal(reloads,1,'A repeated failure reloads instead of looping');
const panel=await readFile('src/MapWorkspacePanel.tsx','utf8');
assert.match(panel,/<MapErrorBoundary>\s*<Suspense[^\n]*<MemoLazyUnifiedWeatherMap[^\n]*<\/Suspense>\s*<\/MapErrorBoundary>/,'The guard surrounds loading and rendering of the map');
console.log('Kartenfehler bleibt im Kartenbereich: Aufbau, erneuter Versuch und Neuladen geprüft.');
