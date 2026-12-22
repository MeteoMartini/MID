import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
// Every release stage must accept the same agent namespaces. A stage that lags
// behind would strand a release after its merge, so partial admission is a bug.
const root=fileURLToPath(new URL('../..',import.meta.url));
const walk=dir=>readdirSync(join(root,dir),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]);
const read=path=>readFileSync(join(root,path),'utf8');
// Closed historical qualification only; never an active release stage.
const historical=new Set(['tools/ci/git-native-shadow/actions-artifact-consumer-shadow.mjs','tools/ci/git-native-shadow/actions-artifact-shadow.mjs']);
const stages=[...walk('tools/ci'),...walk('tools/recovery'),'scripts/verify-installer-browser-image.mjs']
 .filter(path=>path.endsWith('.mjs')&&!/\.(?:test|fixture)\.mjs$/.test(path)&&!/\/test-[^/]+$/.test(path)&&!historical.has(path));
test('active release stages share one namespace set',()=>{
 let admitted=0;
 for(const path of stages){
  const source=read(path);
  assert.doesNotMatch(source,/\((?:\?:)?(?:chatgpt\|codex|codex\|chatgpt)\)/,path+' still admits only two namespaces');
  admitted+=(source.match(/\((?:\?:)?chatgpt\|codex\|claude\)/g)??[]).length;
 }
 assert.equal(admitted,29,'namespace inventory changed; review every release stage');
});
test('publisher and Source gate admit the third namespace in every job and mirror',()=>{
 for(const [name,count] of [['agent-source-release.yml',1],['chatgpt-pr-gate.yml',6]]){
  const source=read(join('ci/github/workflows',name));
  assert.equal(read(join('.github/workflows',name)),source,name+' mirror');
  const zone=prefix=>source.split("'"+prefix+"/')").length-1;
  assert.equal(zone('codex'),count,name);assert.equal(zone('claude'),count,name);assert.equal(zone('chatgpt'),count,name);
 }
 const publisher=read('ci/github/workflows/agent-source-release.yml');
 assert.match(publisher,/- 'chatgpt\/\*\*'\n\s+- 'codex\/\*\*'\n\s+- 'claude\/\*\*'/);
 assert.match(publisher,/chatgpt\/\*\|codex\/\*\|claude\/\*\) ;;/);
});
test('untrusted namespaces stay outside every release stage',()=>{
 for(const path of [...stages,'ci/github/workflows/agent-source-release.yml','ci/github/workflows/chatgpt-pr-gate.yml'])
  assert.doesNotMatch(read(path),/\|(?:replit|copilot|kilo|dependabot)\)|startsWith\([^)]*'(?:replit|copilot|kilo)\//,relative('.',path));
});
