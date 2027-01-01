import {execFileSync,spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {regressionSuite} from './regression-suite.mjs';
import {mapBrowserCases,mapBrowserRunPlan,mapBrowserMemoryProbe,mapBrowserCaseConcurrency,mapBrowserSurroundingsCases} from './map-browser-shards.mjs';
import {REGRESSION_HEAVY_SHARDS,REGRESSION_SHARD_NAMES,regressionShardPlan} from './regression-shards.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const tests=await regressionSuite(root),plan=await regressionShardPlan(root),assigned=REGRESSION_SHARD_NAMES.flatMap(name=>plan.shards[name]);
assert.equal(assigned.length,tests.length,'Shard-Summe muss exakt dem vollständigen Regressionsinventar entsprechen.');
assert.equal(new Set(assigned).size,tests.length,'Kein Regressionstest darf in zwei Shards liegen.');
assert.deepEqual(new Set(assigned),new Set(tests),'Kein Regressionstest darf durch Sharding fehlen.');
const mapKey=row=>`${row.width}:${row.theme}:${row.design}`;
const fullMap=mapBrowserCases(),groups=['1/3','2/3','3/3'],partition=groups.flatMap(mapBrowserCases);
assert.equal(fullMap.length,12,'6 Breiten und zwei Themes im einzigen erreichbaren Design bleiben verpflichtend.');
assert.equal(partition.length,12,'Kein Karten-Browserfall darf beim Laufzeit-Balancing entfallen.');
assert.equal(new Set(partition.map(mapKey)).size,12,'Alle Browserfälle müssen genau einem Job zugeordnet sein.');
assert.deepEqual(new Set(partition.map(mapKey)),new Set(fullMap.map(mapKey)),'Vollständige Browsermatrix muss erhalten bleiben.');
assert.deepEqual(mapBrowserRunPlan(),groups,'Alle drei Pflichtgruppen bleiben aktiv.');
assert.equal(mapBrowserMemoryProbe('1/3'),true,'20 Reload-/GC-Memory-Zyklen bleiben zwingend vorhanden.');
for(const group of ['2/3','3/3'])assert.equal(mapBrowserMemoryProbe(group),false,'Memory-Probe darf nicht doppelt laufen.');
assert.equal(groups.filter(group=>mapBrowserMemoryProbe(group)).length,1,'Exactly one full 20-cycle memory probe, never omitted or duplicated');
for(const width of [320,390,412,844,1024,1440])assert.equal(mapBrowserCaseConcurrency(width),2,'Bounded GPU concurrency contract');
const surroundings=groups.flatMap(group=>mapBrowserSurroundingsCases(mapBrowserCases(group)));
const expectedSurroundings=fullMap.filter(row=>row.design==='next'&&row.width<1024);
assert.equal(surroundings.length,expectedSurroundings.length);
assert.deepEqual(new Set(surroundings.map(mapKey)),new Set(expectedSurroundings.map(mapKey)),'Every mobile/tablet surroundings theme exactly once');

assert.deepEqual(REGRESSION_HEAVY_SHARDS['heavy-browser-state'],['test-favorite-selection-browser-0985189.mjs','test-forecast-display-persistence-0985166.mjs','test-fourteen-css-lazy-0985339.mjs','test-ensemble-plot-browser-0952.mjs'],'Real Recharts and full ShortTerm UTCI QA must run exactly once in existing mandatory browser-state shard, never bypassed or duplicated');
assert.deepEqual(REGRESSION_HEAVY_SHARDS['heavy-native-map'],['test-adaptive-native-maps-0985141.mjs']);
assert.deepEqual(REGRESSION_HEAVY_SHARDS['heavy-unified-map'],['test-unified-map-layers-0985167.mjs','test-geosphere-inca-nowcast.mjs']);
assert.deepEqual(REGRESSION_HEAVY_SHARDS['heavy-mountain-visual'],['test-mountain-visual-acceptance-18213.mjs']);
for(const name of Object.values(REGRESSION_HEAVY_SHARDS).flat())assert.ok(!plan.shards.core.includes(name),name+' darf nicht zusätzlich im Core-Shard laufen.');

const [canonical,active]=await Promise.all([
 readFile(path.join(root,'ci/github/workflows/chatgpt-pr-gate.yml'),'utf8'),
 readFile(path.join(root,'.github/workflows/chatgpt-pr-gate.yml'),'utf8')
]);
assert.equal(canonical,active,'Kanonischer und aktiver Source-Gate-Workflow müssen bytegleich sein.');
// The full existing ShortTerm browser matrix gains one real mandatory caller.
// Browser assertions still execute natively; this contract protects discovery and
// the narrow seven-file evidence boundary, not a simulated rendering result.
const ts=createRequire(import.meta.url)('typescript-strada'),printer=ts.createPrinter({removeComments:true});
const shorttermWrapper=await readFile(path.join(root,'scripts/verify-shortterm-utci-browser-artifacts.mjs'),'utf8');
const browserAnchor=await readFile(path.join(root,'scripts/test-forecast-display-persistence-0985166.mjs'),'utf8');
const browserTarget='./verify-shortterm-utci-browser-artifacts.mjs',browserImport="import '"+browserTarget+"';";
function mandatoryBrowserImport(source){
 const ast=ts.createSourceFile('browser-anchor.mjs',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
 if(ast.parseDiagnostics.length)return false;
 const imports=ast.statements.filter(node=>ts.isImportDeclaration(node)&&ts.isStringLiteral(node.moduleSpecifier)&&node.moduleSpecifier.text===browserTarget);
 return imports.length===1&&!imports[0].importClause;
}
assert.ok(mandatoryBrowserImport(browserAnchor),'Existing mandatory browser-state wrapper must execute the full artifact verifier through one static import.');
for(const mutation of [
 browserAnchor.replace(browserImport,''),
 browserAnchor.replace(browserImport,'/* '+browserImport+' */'),
 browserAnchor.replace(browserImport,'if(false){ await import('+JSON.stringify(browserTarget)+'); }'),
 browserAnchor.replace(browserImport,'function deferred(){ return import('+JSON.stringify(browserTarget)+'); }'),
 browserAnchor.replace(browserImport,browserImport+'\n'+browserImport),
 browserAnchor.replace(browserImport,"import './unused-verifier.mjs';"),
]){
 assert.notEqual(mutation,browserAnchor,'Effective browser-caller mutation required');
 assert.equal(mandatoryBrowserImport(mutation),false,'Missing, commented, conditional, deferred, duplicate or redirected browser verification must fail closed.');
}
const shorttermArtifacts=[
 'results.json',
 'shortterm-390-dark-next-utci.png',
 'shortterm-390-dark-next-provider.png',
 'shortterm-390-dark-next-missing.png',
 'shortterm-1024-light-classic-utci.png',
 'shortterm-1024-light-classic-provider.png',
 'shortterm-1024-light-classic-missing.png',
];
// Compare the parsed executable program, not filenames in comments or unused
// arrays. This binds the awaited original verifier, exact seven-file loop,
// fresh identity, per-file read, nonempty check and PNG bytes without Chromium.
const requiredArtifactProgram=[
 "import assert from 'node:assert/strict';",
 "import {readFile} from 'node:fs/promises';",
 "import {readShortTermBrowserIdentity,verifyShortTermUtciBrowser} from './verify-shortterm-utci-browser.mjs';",
 'await verifyShortTermUtciBrowser();',
 'const identity=await readShortTermBrowserIdentity();',
 "const artifacts=new URL('../artifacts/shortterm-utci-browser/',import.meta.url);",
 'const files=[',...shorttermArtifacts.map(name=>" '"+name+"',"),'];',
 'for(const name of files){',
 ' const bytes=await readFile(new URL(name,artifacts));',
 ' assert.ok(bytes.length>0,`Missing or empty ShortTerm browser artifact: ${name}`);',
 " if(name==='results.json'){",
 "  const report=JSON.parse(bytes.toString('utf8'));",
 "  assert.equal(report.schema,'mid.shortterm-utci-browser-results.v1','ShortTerm browser report schema must be explicit');",
 "  for(const key of ['head','sourceHead','eventSha','provenance'])assert.deepEqual(report[key],identity[key],`ShortTerm browser report identity mismatch: ${key}`);",
 "  assert.equal(report.profiles,24,'All ShortTerm browser profiles remain required');",
 "  assert.equal(report.scenarios,168,'All ShortTerm browser scenarios remain required');",
 ' }',
 " if(name.endsWith('.png'))assert.deepEqual([...bytes.subarray(0,8)],[137,80,78,71,13,10,26,10],`Invalid PNG artifact: ${name}`);",
 '}',
 "console.log('All seven original ShortTerm browser artifacts and their checkout/event identities are consistent; independent native artifact binding remains required.');",
].join('\n');
function artifactProgram(source){
 const ast=ts.createSourceFile('browser-artifacts.mjs',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
 return ast.parseDiagnostics.length?null:printer.printFile(ast);
}
function artifactReadLoopFailClosed(source){const actual=artifactProgram(source),expected=artifactProgram(requiredArtifactProgram);return actual!==null&&expected!==null&&actual===expected;}
assert.ok(artifactReadLoopFailClosed(shorttermWrapper),'Every original artifact must be read, nonempty and, for screenshots, have the PNG signature after the full real browser verifier.');
const wrapperAst=ts.createSourceFile('browser-artifacts.mjs',shorttermWrapper,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
const readLoop=wrapperAst.statements.find(node=>ts.isForOfStatement(node));
assert.ok(readLoop,'The required file-read loop must be a top-level statement');
const withoutReadLoop=shorttermWrapper.slice(0,readLoop.getStart(wrapperAst))+shorttermWrapper.slice(readLoop.end);
for(const mutation of [
 withoutReadLoop,
 shorttermWrapper.replace('for(const name of files)','for(const name of [])'),
 shorttermWrapper.replace('for(const name of files)','if(false)for(const name of files)'),
 shorttermWrapper.replace('await readFile(new URL(name,artifacts))',"Buffer.from('fake')"),
 shorttermWrapper.replace('new URL(name,artifacts)',"new URL('results.json',artifacts)"),
 shorttermWrapper.replace('bytes.length>0','bytes.length>=0'),
 shorttermWrapper.replace("name.endsWith('.png')",'false'),
 shorttermWrapper.replace('[...bytes.subarray(0,8)]','[137,80,78,71,13,10,26,10]'),
 shorttermWrapper.replace('[137,80,78,71,13,10,26,10]','[137,80,78,71,13,10,26,11]'),
 shorttermWrapper.replace('for(const name of files)','process.exit(0);for(const name of files)'),
 shorttermWrapper.slice(0,readLoop.getStart(wrapperAst))+'try{'+readLoop.getText(wrapperAst)+'}catch{}'+shorttermWrapper.slice(readLoop.end),
 shorttermWrapper.replace('await verifyShortTermUtciBrowser();',''),
 shorttermWrapper.replace('await verifyShortTermUtciBrowser();','void verifyShortTermUtciBrowser();'),
 shorttermWrapper.replace('await verifyShortTermUtciBrowser();','if(false)await verifyShortTermUtciBrowser();'),
 shorttermWrapper.replace('await verifyShortTermUtciBrowser();','await verifyShortTermUtciBrowser();await verifyShortTermUtciBrowser();'),
 shorttermWrapper.replace("if(name==='results.json')",'if(false)'),
 shorttermWrapper.replace('identity[key]','report[key]'),
]){
 assert.notEqual(mutation,shorttermWrapper,'Effective artifact-read/PNG mutation required');
 assert.equal(artifactReadLoopFailClosed(mutation),false,'Missing, bypassed, forged or caught artifact checks must fail closed.');
}
// Importing the real shared reader must have no browser, process, server or file
// side effects. The child's traps fail before any accidental install can occur.
const browserVerifierUrl=pathToFileURL(path.join(root,'scripts/verify-shortterm-utci-browser.mjs')).href;
const importProbe=spawnSync(process.execPath,['--input-type=module','-e',[
 "import assert from 'node:assert/strict'; import cp from 'node:child_process'; import fs from 'node:fs/promises';",
 "import http from 'node:http'; import https from 'node:https'; import net from 'node:net'; import {syncBuiltinESMExports} from 'node:module';",
 "const blocked=()=>{throw Error('Reader import executed a verifier side effect')};",
 "for(const key of ['execFileSync','execSync','spawnSync','spawn','execFile','exec','fork'])cp[key]=blocked;",
 "for(const key of ['open','readFile','writeFile','mkdir','realpath'])fs[key]=blocked; http.createServer=blocked; https.createServer=blocked; net.createServer=blocked; syncBuiltinESMExports();",
 'const module=await import('+JSON.stringify(browserVerifierUrl)+');',
 "assert.equal(typeof module.readShortTermBrowserIdentity,'function'); assert.equal(typeof module.verifyShortTermUtciBrowser,'function'); console.log('READER_IMPORT_ONLY');",
].join('\n')],{cwd:root,encoding:'utf8',timeout:10000,env:{...process.env,PATH:'',GITHUB_ACTIONS:'true',GITHUB_EVENT_PATH:'/nonexistent-shortterm-import-event.json'}});
assert.equal(importProbe.status,0,importProbe.stderr||importProbe.error?.message);
assert.equal(importProbe.stdout.trim(),'READER_IMPORT_ONLY','Shared reader import must not execute the browser verifier');
// Execute the actual lifecycle after dependency/server creation with failing
// resource doubles. No Chromium, socket or install is needed to prove cleanup.
const browserSource=await readFile(path.join(root,'scripts/verify-shortterm-utci-browser.mjs'),'utf8');
const browserAst=ts.createSourceFile('browser-verifier.mjs',browserSource,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
assert.equal(browserAst.parseDiagnostics.length,0,'Browser verifier must remain valid JavaScript');
const browserEntry=browserAst.statements.find(node=>ts.isFunctionDeclaration(node)&&node.name?.text==='verifyShortTermUtciBrowser');
const serverStatement=browserEntry?.body?.statements.find(node=>ts.isVariableStatement(node)&&node.declarationList.declarations.some(declaration=>ts.isIdentifier(declaration.name)&&declaration.name.text==='server'));
assert.ok(serverStatement,'Lifecycle probes must begin immediately after the actual Vite server creation');
const lifecycle=new (async function(){}).constructor('server','pw','executablePath','console',browserSource.slice(serverStatement.end,browserEntry.body.end-1));
let lifecycleCases=0;
for(const [stage,browserCloseFails,serverCloseFails] of [
 ['listen',false,false],['launch',false,false],['verify',false,false],
 ['verify',true,false],['verify',false,true],['verify',true,true],
 ['launch',false,true],['listen',false,true],
]){
 const calls=[],primary=new Error('fixture '+stage),browserCloseError=new Error('fixture browser close'),serverCloseError=new Error('fixture server close');
 const server={httpServer:{address:()=>({port:12345})},async listen(){calls.push('listen');if(stage==='listen')throw primary;},async close(){calls.push('server.close');if(serverCloseFails)throw serverCloseError;}};
 const browser={version:()=> 'fixture',async newContext(){calls.push('verify');throw primary;},async close(){calls.push('browser.close');if(browserCloseFails)throw browserCloseError;}};
 const pw={chromium:{async launch(){calls.push('launch');if(stage==='launch')throw primary;return browser;}}};
 let observed;try{await lifecycle(server,pw,'',{log(){}});}catch(error){observed=error;}
 const expectedCalls=stage==='listen'?['listen','server.close']:stage==='launch'?['listen','launch','server.close']:['listen','launch','verify','browser.close','server.close'];
 assert.deepEqual(calls,expectedCalls,'Every started server must close even when listen, launch, verification or browser cleanup fails');
 const expectedErrors=[primary,...(browserCloseFails?[browserCloseError]:[]),...(serverCloseFails?[serverCloseError]:[])];
 if(expectedErrors.length===1)assert.equal(observed,primary,'A single original failure must retain its identity');
 else{assert.ok(observed instanceof AggregateError,'Cleanup must not mask an existing verification failure');assert.deepEqual(observed.errors,expectedErrors,'All primary and cleanup failures remain visible in occurrence order');}
 lifecycleCases++;
}
// Run the real per-profile listeners and the real empty-error assertion. Their
// direct placement before navigation is part of this guard, not a detached mock.
const profileBodies=[];
function findProfileBody(node){
 if(ts.isBlock(node)&&node.statements.some(statement=>ts.isVariableStatement(statement)&&statement.declarationList.declarations.some(declaration=>ts.isIdentifier(declaration.name)&&declaration.name.text==='externalDataRequests')))profileBodies.push(node);
 ts.forEachChild(node,findProfileBody);
}
findProfileBody(browserEntry);
assert.equal(profileBodies.length,1,'Runtime error probes must bind the actual browser profile body');
const profileStatements=[...profileBodies[0].statements];
const directCall=statement=>ts.isExpressionStatement(statement)?(ts.isAwaitExpression(statement.expression)?statement.expression.expression:statement.expression):null;
const isMethod=(call,object,method)=>call&&ts.isCallExpression(call)&&ts.isPropertyAccessExpression(call.expression)&&ts.isIdentifier(call.expression.expression)&&call.expression.expression.text===object&&call.expression.name.text===method;
const listeners=profileStatements.filter(statement=>isMethod(directCall(statement),'page','on'));
assert.deepEqual(listeners.map(statement=>directCall(statement).arguments[0].text),['pageerror','console'],'Both actual page errors and error-level console messages must be captured');
const navigationIndex=profileStatements.findIndex(statement=>isMethod(directCall(statement),'page','goto'));
assert.ok(navigationIndex>=0&&listeners.every(statement=>profileStatements.indexOf(statement)<navigationIndex),'Every listener must be installed before actual page navigation');
const runtimeAssertion=profileStatements.find(statement=>{const call=directCall(statement);return isMethod(call,'assert','deepEqual')&&ts.isIdentifier(call.arguments[0])&&call.arguments[0].text==='errors';});
assert.ok(runtimeAssertion,'The actual profile must assert the captured error array after all scenarios');
const scenarioIndex=profileStatements.findIndex(statement=>ts.isForOfStatement(statement));
assert.ok(scenarioIndex>=0&&profileStatements.indexOf(runtimeAssertion)>scenarioIndex,'Error acceptance must follow the complete scenario loop');
const installListeners=new Function('page','errors',listeners.map(statement=>statement.getText(browserAst)).join('\n'));
const assertRuntimeErrors=new Function('assert','errors',runtimeAssertion.getText(browserAst));
const runtimeMessages=['plain browser failure','React reported a <title> rendering error','Failed to load resource: net::ERR_FAILED','','duplicate error','duplicate error'];
for(const message of runtimeMessages){
 const errors=[],handlers=new Map();installListeners({on:(event,handler)=>handlers.set(event,handler)},errors);
 for(const type of ['log','info','warning','debug'])handlers.get('console')({type:()=>type,text:()=>message});
 assertRuntimeErrors(assert,errors);
 handlers.get('console')({type:()=> 'error',text:()=>message});
 assert.deepEqual(errors,[message],'Console errors must retain their exact text without filtering or masking');
 assert.throws(()=>assertRuntimeErrors(assert,errors),{name:'AssertionError',code:'ERR_ASSERTION',message:/^No browser runtime errors/},'Every actual console error must fail the real profile assertion');
 handlers.get('console')({type:()=> 'error',text:()=>message});
 assert.deepEqual(errors,[message,message],'Repeated console errors must not be deduplicated away');
}
const pageErrors=[],pageHandlers=new Map();installListeners({on:(event,handler)=>pageHandlers.set(event,handler)},pageErrors);
pageHandlers.get('pageerror')(new Error('uncaught page exception'));
assert.deepEqual(pageErrors,['uncaught page exception']);
assert.throws(()=>assertRuntimeErrors(assert,pageErrors),{name:'AssertionError',code:'ERR_ASSERTION',message:/^No browser runtime errors/},'The previous uncaught-page-error coverage must remain active');
console.log(`ShortTerm harness: ${lifecycleCases} actual lifecycle failures, ${runtimeMessages.length} unfiltered console-error cases and preserved pageerror rejection checked without Chromium.`);
// Exercise the actual bootstrap, Vite options and routed-resource admission.
// Only external dependencies are doubled; no install, browser or socket starts.
function shorttermAdmissionAst(source){
 const ast=ts.createSourceFile('shortterm-admission.mjs',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
 assert.equal(ast.parseDiagnostics.length,0);
 const entry=ast.statements.find(node=>ts.isFunctionDeclaration(node)&&node.name?.text==='verifyShortTermUtciBrowser');
 assert.ok(entry?.body,'The actual browser entry must remain executable');
 const server=entry.body.statements.find(node=>ts.isVariableStatement(node)&&node.declarationList.declarations.some(declaration=>ts.isIdentifier(declaration.name)&&declaration.name.text==='server'));
 assert.ok(server,'Bootstrap probes must include the actual Vite server creation');
 return {ast,entry,server};
}
async function observeShorttermBootstrap(source,{env={},version='1.56.1',npmError=null,realpathError=null}={}){
 const {ast,entry,server}=shorttermAdmissionAst(source),cli='/fixture/runtime/node_modules/playwright/cli.js';
 let prefix=source.slice(entry.body.getStart(ast)+1,server.end);
 for(const [original,replacement] of [["await import('vite')",'deps.vite'],["await import('esbuild')",'deps.esbuild']]){
  assert.equal(prefix.split(original).length,2,'Exactly the existing dependency import must be replaced by a probe double');prefix=prefix.replace(original,replacement);
 }
 prefix=prefix.replaceAll('import.meta.url',JSON.stringify(browserVerifierUrl));
 const observed={calls:[],realpaths:[],required:[],serverOptions:null,error:null};
 const deps={
  readShortTermBrowserIdentity:async()=>({}),fileURLToPath,dirname:path.dirname,join:path.join,assert,fixture:'controlled fixture',
  process:{env,execPath:process.execPath,cwd:()=>'/outside-the-mid-checkout'},
  createRequire:()=>file=>{observed.required.push(file);return file===path.join(path.dirname(cli),'package.json')?{version}:{chromium:{}};},
  realpath:async file=>{observed.realpaths.push(file);if(realpathError)throw realpathError;return cli;},
  execFileSync:(command,args,options)=>{observed.calls.push({command,args:[...args],options:{...options,stdio:Array.isArray(options?.stdio)?[...options.stdio]:options?.stdio}});if(npmError)throw npmError;return cli+'\n';},
  midCssQaBrowserExecutable:()=>'/fixture/chromium',mkdir:async()=>{},
  esbuild:{transform:async()=>({code:'controlled compiled fixture'})},
  vite:{createServer:async options=>{observed.serverOptions={root:options.root,server:{...options.server}};return {};}}
 };
 const run=new (async function(){}).constructor('deps','const {readShortTermBrowserIdentity,fileURLToPath,dirname,join,assert,fixture,process,createRequire,realpath,execFileSync,midCssQaBrowserExecutable,mkdir}=deps;\n'+prefix);
 try{await run(deps);}catch(error){observed.error=error;}
 return observed;
}
async function checkShorttermBootstrap(source){
 const fallback=await observeShorttermBootstrap(source);
 assert.equal(fallback.error,null);assert.equal(fallback.calls.length,1,'Only one bounded fallback resolution is permitted');
 assert.equal(fallback.calls[0].command,'npm');
 assert.deepEqual(fallback.calls[0].args,['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],'Fallback must retain the existing exact Playwright pin');
 assert.equal(fallback.calls[0].options.timeout,90000,'Playwright resolution must retain the existing 90-second bootstrap bound');
 assert.equal(fallback.calls[0].options.cwd,fileURLToPath(new URL('../',browserVerifierUrl)),'Package resolution must use the repository root');
 assert.deepEqual(fallback.calls[0].options.stdio,['ignore','pipe','inherit'],'Bootstrap failures must remain visible');
 const supplied='/already-qualified/playwright/cli.js',explicit=await observeShorttermBootstrap(source,{env:{MID_PLAYWRIGHT_CLI:supplied}});
 assert.equal(explicit.error,null);assert.equal(explicit.calls.length,0,'An existing MID_PLAYWRIGHT_CLI must avoid npm resolution');assert.deepEqual(explicit.realpaths,[supplied]);
 assert.ok(explicit.required.some(file=>file.endsWith('/playwright/package.json')),'The selected runner version must actually be read');
 assert.ok(explicit.required.some(file=>file.endsWith('/playwright/index.js')),'Load the verified runner beside its resolved CLI');
 for(const code of ['ETIMEDOUT','EREGISTRY']){
  const failure=Object.assign(new Error('controlled npm '+code),{code}),observed=await observeShorttermBootstrap(source,{npmError:failure});
  assert.equal(observed.error,failure,'Resolution failures must propagate without a fallback retry');assert.equal(observed.calls.length,1);assert.equal(observed.serverOptions,null,'Failed resolution must not start Vite');
 }
 const mismatch=await observeShorttermBootstrap(source,{version:'1.56.2'});
 assert.match(mismatch.error?.message??'',/^Pinned browser runner required/,'A mismatched Playwright version must fail closed');assert.equal(mismatch.serverOptions,null);
 const failure=new Error('qualified CLI disappeared'),missing=await observeShorttermBootstrap(source,{env:{MID_PLAYWRIGHT_CLI:supplied},realpathError:failure});
 assert.equal(missing.error,failure);assert.equal(missing.calls.length,0,'A broken explicit CLI must not silently trigger npm');assert.equal(missing.serverOptions,null);
 return 6;
}
async function checkShorttermViteRoot(source){
 const observed=await observeShorttermBootstrap(source);
 assert.equal(observed.error,null);
 assert.equal(observed.serverOptions?.root,fileURLToPath(new URL('../',browserVerifierUrl)),'Vite must serve the import.meta.url repository root, independent of caller cwd');
 assert.deepEqual(observed.serverOptions.server,{host:'127.0.0.1',port:0,watch:null},'The existing loopback/ephemeral-port/watch limits remain unchanged');
 return 1;
}
function shorttermAdmissionProfile(source){
 const {ast,entry}=shorttermAdmissionAst(source),bodies=[];
 function visit(node){if(ts.isBlock(node)&&node.statements.some(statement=>ts.isVariableStatement(statement)&&statement.declarationList.declarations.some(declaration=>ts.isIdentifier(declaration.name)&&declaration.name.text==='externalDataRequests')))bodies.push(node);ts.forEachChild(node,visit);}
 visit(entry);assert.equal(bodies.length,1);
 return {ast,statements:[...bodies[0].statements]};
}
async function checkShorttermNetworkAdmission(source){
 const {ast,statements}=shorttermAdmissionProfile(source),routes=statements.filter(statement=>isMethod(directCall(statement),'page','route'));
 assert.equal(routes.length,1,'One actual profile route must enforce resource admission');
 const navigation=statements.findIndex(statement=>isMethod(directCall(statement),'page','goto')),scenario=statements.findIndex(statement=>ts.isForOfStatement(statement));
 assert.ok(navigation>=0&&statements.indexOf(routes[0])<navigation,'Resource admission must precede real navigation');
 const acceptance=statements.find(statement=>{const call=directCall(statement);return isMethod(call,'assert','deepEqual')&&ts.isIdentifier(call.arguments[0])&&call.arguments[0].text==='externalDataRequests';});
 assert.ok(acceptance&&scenario>=0&&statements.indexOf(acceptance)>scenario,'The actual remote-request assertion must follow all scenarios');
 const install=new (async function(){}).constructor('page','base','externalDataRequests',routes[0].getText(ast));
 const accept=new Function('assert','externalDataRequests',acceptance.getText(ast)),base='http://127.0.0.1:1234';
 const allowed=[base,base+'/src/ShortTermForecast.tsx',base+'/@vite/client?source=https://outside.invalid','HTTP://127.0.0.1:1234/style.css','data:image/svg+xml,<svg/>'];
 const resourceTypes=['document','stylesheet','image','media','font','script','texttrack','xhr','fetch','eventsource','websocket','manifest','other','unknown-future-type'];
 const blocked=[...resourceTypes.map(type=>['https://outside.invalid/resource',type]),
  ...[base+'5/resource',base+'@outside.invalid/resource','http://127.0.0.1.outside.invalid:1234/resource','http://user:pass@127.0.0.1:1234/resource','https://127.0.0.1:1234/resource','blob:'+base+'/id','file:///tmp/local-resource','javascript:alert(1)','/relative-resource','not a URL'].map(url=>[url,'image'])];
 for(const [url,resourceType,local] of [...blocked.map(([url,type])=>[url,type,false]),...allowed.map(url=>[url,'document',true])]){
  const requests=[],calls=[];let handler,pattern;
  await install({route:async(glob,callback)=>{pattern=glob;handler=callback;}},base,requests);
  assert.equal(pattern,'**/*');assert.equal(typeof handler,'function');
  await handler({request:()=>({url:()=>url,resourceType:()=>resourceType}),continue:()=>{calls.push({method:'continue'});},abort:()=>{calls.push({method:'abort',recorded:requests.map(row=>({...row}))});}});
  if(local){assert.deepEqual(calls,[{method:'continue'}]);assert.deepEqual(requests,[]);accept(assert,requests);}
  else{
   assert.deepEqual(requests,[{url,resourceType}],'Every non-local resource must be recorded with its exact URL and type');
   assert.deepEqual(calls,[{method:'abort',recorded:[{url,resourceType}]}],'Every non-local resource must be recorded before abort; prefixes are not origins');
   assert.throws(()=>accept(assert,requests),{name:'AssertionError',code:'ERR_ASSERTION',message:/^Controlled component QA makes no remote data requests/});
  }
 }
 return allowed.length+blocked.length;
}
async function checkShorttermMissingAir(source){
 const {ast,statements}=shorttermAdmissionProfile(source),scenario=statements.find(statement=>ts.isForOfStatement(statement));
 assert.ok(scenario&&ts.isBlock(scenario.statement),'The actual scenario loop body must remain a block');
 const branches=scenario.statement.statements.filter(statement=>ts.isIfStatement(statement)&&ts.isBinaryExpression(statement.expression)&&statement.expression.left.getText(ast)==='mode'&&statement.expression.operatorToken.kind===ts.SyntaxKind.EqualsEqualsEqualsToken&&ts.isStringLiteral(statement.expression.right)&&statement.expression.right.text==='missing-air');
 assert.equal(branches.length,1,'Probe the actual missing-air scenario branch');
 const run=new (async function(){}).constructor('assert','profile','short','mode',branches[0].getText(ast));
 const profile={locator:selector=>{if(selector==='circle.temperature-point.active')return {count:async()=>0};if(selector==='path[data-parameter-line="temperature"]')return {getAttribute:async()=>''};throw Error('Unexpected profile selector '+selector);}};
 let cases=0;
 for(const values of [['–','–'],[],['–°'],['–','22°'],['0'],['NaN']]){
  const selectors=[],short={locator:selector=>{selectors.push(selector);return {allTextContents:async()=>[...values]};}};
  if(cases===0)await run(assert,profile,short,'missing-air');
  else await assert.rejects(()=>run(assert,profile,short,'missing-air'),{name:'AssertionError',code:'ERR_ASSERTION',message:values.length?/^Every missing ShortTerm air temperature must be exactly an en dash/:/^Missing-air fixture must render ShortTerm temperature cells/});
  assert.deepEqual(selectors,['.short-term-temperature'],'The real missing-air branch must check every rendered temperature cell');cases++;
 }
 return cases;
}
// BEGIN actual admission checks
const shorttermBootstrapCases=await checkShorttermBootstrap(browserSource),shorttermRootCases=await checkShorttermViteRoot(browserSource),shorttermNetworkCases=await checkShorttermNetworkAdmission(browserSource),shorttermMissingAirCases=await checkShorttermMissingAir(browserSource);
const admissionMutations=[
 ['unbounded npm',browserSource.replace('timeout:90000,',''),checkShorttermBootstrap,/Playwright resolution must retain the existing 90-second bootstrap bound/],
 ['unpinned npm',browserSource.replace('--package=playwright@1.56.1','--package=playwright@latest'),checkShorttermBootstrap,/Fallback must retain the existing exact Playwright pin/],
 ['ignored existing CLI',browserSource.replace('process.env.MID_PLAYWRIGHT_CLI||',''),checkShorttermBootstrap,/An existing MID_PLAYWRIGHT_CLI must avoid npm resolution/],
 ['unverified runner',browserSource.replace("assert.equal(require(join(dirname(cli),'package.json')).version,'1.56.1','Pinned browser runner required');",''),checkShorttermBootstrap,/The selected runner version must actually be read/],
 ['implicit Vite root',browserSource.replace('createServer({root,server:','createServer({server:'),checkShorttermViteRoot,/Vite must serve the import.meta.url repository root/],
 ['XHR-only recording',browserSource.replace('externalDataRequests.push({url,resourceType:request.resourceType()});',"if(['fetch','xhr'].includes(request.resourceType()))externalDataRequests.push({url,resourceType:request.resourceType()});"),checkShorttermNetworkAdmission,/Every non-local resource must be recorded/],
 ['pseudo-local prefix',browserSource.replace("parsed.protocol==='data:'||(parsed.protocol==='http:'&&parsed.origin===base&&!parsed.username&&!parsed.password)","url.startsWith(base)||url.startsWith('data:')"),checkShorttermNetworkAdmission,/Every non-local resource must be recorded/],
 ['missing visible-value assertion',browserSource.replace("assert.deepEqual(temperatures,temperatures.map(()=> '–'),'Every missing ShortTerm air temperature must be exactly an en dash');",''),checkShorttermMissingAir,/Missing expected rejection/],
];
for(const [label,mutant,check,expected] of admissionMutations){assert.notEqual(mutant,browserSource,'Effective admission mutation required: '+label);await assert.rejects(()=>check(mutant),{name:'AssertionError',code:'ERR_ASSERTION',message:expected},label);}
console.log(`ShortTerm admission: ${shorttermBootstrapCases} bootstrap, ${shorttermRootCases} Vite-root, ${shorttermNetworkCases} routed-resource and ${shorttermMissingAirCases} missing-air probes; ${admissionMutations.length} effective guard mutations rejected without browser, socket or installation.`);

const {readShortTermBrowserIdentity}=await import(browserVerifierUrl);
const expectAssertion=message=>({name:'AssertionError',code:'ERR_ASSERTION',message});
const fixtureRoot=await mkdtemp(path.join(tmpdir(),'mid-shortterm-identity-'));
const git=(...args)=>execFileSync('git',['-C',fixtureRoot,'-c','commit.gpgSign=false',...args],{encoding:'utf8',input:'',timeout:5000,stdio:['pipe','pipe','pipe'],env:{...process.env,GIT_AUTHOR_NAME:'MID identity fixture',GIT_AUTHOR_EMAIL:'fixture@example.invalid',GIT_COMMITTER_NAME:'MID identity fixture',GIT_COMMITTER_EMAIL:'fixture@example.invalid'}}).trim();
let identityRejects=0;
try{
 git('init','--quiet');const tree=git('hash-object','-w','-t','tree','--stdin');
 const base=git('commit-tree',tree,'-m','base'),head=git('commit-tree',tree,'-p',base,'-m','head');
 const merge=git('commit-tree',tree,'-p',base,'-p',head,'-m','synthetic'),reversed=git('commit-tree',tree,'-p',head,'-p',base,'-m','reversed parents');
 const own={id:1305110795,full_name:'MeteoMartini/MID'},eventPath=path.join(fixtureRoot,'event.json');
 const prEvent={repository:own,number:1181,pull_request:{number:1181,head:{sha:head,repo:own},base:{sha:base,repo:own},merge_commit_sha:merge}};
 const native={GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'MeteoMartini/MID',GITHUB_REPOSITORY_ID:'1305110795',GITHUB_EVENT_NAME:'pull_request',GITHUB_EVENT_PATH:eventPath,GITHUB_SHA:merge,GITHUB_REF:'refs/pull/1181/merge',HEAD_SHA:'f'.repeat(40)};
 async function observe(checkout,event,env=native){git('update-ref','HEAD',checkout);await writeFile(eventPath,JSON.stringify(event));return readShortTermBrowserIdentity({root:fixtureRoot,env});}
 git('update-ref','HEAD',head);
 const local=await readShortTermBrowserIdentity({root:fixtureRoot,env:{GITHUB_SHA:'f'.repeat(40),HEAD_SHA:'e'.repeat(40)}});
 assert.deepEqual([local.head,local.sourceHead,local.eventSha],[head,head,null],'Local provenance must come from Git, not arbitrary environment hints');
 const direct=await observe(head,prEvent);
 assert.deepEqual([direct.head,direct.sourceHead,direct.eventSha],[head,head,merge],'Draft source checkout and synthetic event remain distinct');
 const synthetic=await observe(merge,prEvent);
 assert.deepEqual([synthetic.head,synthetic.sourceHead,synthetic.eventSha],[merge,head,merge],'Synthetic checkout must bind both PR parents');
 const dispatch=await observe(head,{repository:own,ref:'main',inputs:{expected_event_sha:head}},{...native,GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_SHA:head,GITHUB_REF:'refs/heads/main'});
 assert.deepEqual([dispatch.head,dispatch.sourceHead,dispatch.eventSha],[head,head,head],'Installer/manual dispatch binds its actual event checkout');
 const pushed=await observe(head,{repository:own,after:head,ref:'refs/heads/main'},{...native,GITHUB_EVENT_NAME:'push',GITHUB_SHA:head,GITHUB_REF:'refs/heads/main'});
 assert.deepEqual([pushed.head,pushed.sourceHead,pushed.eventSha],[head,head,head]);
 const scheduledNative={...native,GITHUB_EVENT_NAME:'schedule',GITHUB_SHA:head,GITHUB_REF:'refs/heads/main'};
 for(const schedule of ['17 3 * * *','17 3 * * 1']){
  const scheduled=await observe(head,{repository:own,schedule},scheduledNative);
  assert.deepEqual(scheduled,{head,sourceHead:head,eventSha:head,provenance:{kind:'github-scheduled-checkout',eventName:'schedule',signatureVerified:false,reuseAuthorized:false,releaseAuthorized:false}},'Existing nightly and weekly schedules retain exact Git/event binding without additional authority');
 }
 const scheduledEvent={repository:own,schedule:'17 3 * * *'};
 // The revision resolver deliberately checks released Stable out while the
 // schedule/dispatch event may still name an unpromoted Main commit (#1522).
 // Exercise real Git objects; an arbitrary HEAD_SHA remains insufficient.
 const revisionNative={...scheduledNative,GITHUB_JOB:'revision_regressions',GITHUB_RUN_ID:'52287223859',GITHUB_RUN_ATTEMPT:'1',
  GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/mid-code-revision.yml@refs/heads/main',GITHUB_WORKFLOW_SHA:head,
  MID_BROWSER_RUNTIME_PROFILE:'qualified-immutable-v1',MID_EXPECTED_SOURCE_SHA:base};
 const revision=await observe(base,scheduledEvent,revisionNative);
 assert.deepEqual([revision.head,revision.sourceHead,revision.eventSha],[base,base,head],'Released checkout and original Main event must remain distinct');
 assert.equal(revision.provenance.kind,'github-revision-stable-checkout');
 assert.deepEqual(revision.provenance.revision,{expectedSourceSha:base,runId:'52287223859',runAttempt:'1',job:'revision_regressions',workflowRef:revisionNative.GITHUB_WORKFLOW_REF,workflowSha:head});
 assert.deepEqual([revision.provenance.signatureVerified,revision.provenance.reuseAuthorized,revision.provenance.releaseAuthorized],[false,false,false]);
 // Exercise the ensemble verifier's actual pre-browser boundary on the same
 // real Git fixture; no Playwright resolution, server, socket or copied reader.
 const ensembleSource=await readFile(path.join(root,'scripts/verify-ensemble-plot-browser-0952.mjs'),'utf8');
 const ensembleStart=ensembleSource.indexOf('const pkg='),ensembleEnd=ensembleSource.indexOf('const cli=',ensembleStart);
 assert.ok(ensembleStart>=0&&ensembleEnd>ensembleStart,'Ensemble preflight must precede browser bootstrap');
 const AsyncFunction=Object.getPrototypeOf(async()=>{}).constructor;
 const ensemblePreflight=new AsyncFunction('root','process','assert','execFileSync','readFileSync','join','readShortTermBrowserIdentity',ensembleSource.slice(ensembleStart,ensembleEnd)+'\nreturn identity;');
 const {readFileSync}=await import('node:fs');
 await writeFile(path.join(fixtureRoot,'package.json'),'{"version":"fixture"}');
 async function observeEnsemble(checkout,event,env){
  git('update-ref','HEAD',checkout);await writeFile(eventPath,JSON.stringify(event));
  return ensemblePreflight(fixtureRoot,{env},assert,execFileSync,readFileSync,path.join,options=>readShortTermBrowserIdentity({...options,env}));
 }
 const ensembleRevisionNative={...revisionNative,HEAD_SHA:''};
 const ensembleRevision=await observeEnsemble(base,scheduledEvent,ensembleRevisionNative);
 assert.deepEqual(ensembleRevision,revision,'Ensemble must retain released checkout, triggering Main event and nonauthorizing provenance');
 assert.deepEqual(await observeEnsemble(base,scheduledEvent,{...ensembleRevisionNative,HEAD_SHA:base}),revision,'Explicit pin may confirm, never replace, resolved source');
 await assert.rejects(()=>observeEnsemble(base,scheduledEvent,{...ensembleRevisionNative,HEAD_SHA:head}),expectAssertion(/^Ensemble browser source pin must match observed source/));
 const revisionDispatchEvent={repository:own,ref:'main',inputs:{task:'nightly'}};
 const revisionDispatchNative={...revisionNative,GITHUB_EVENT_NAME:'workflow_dispatch'};
 const revisionDispatch=await observe(base,revisionDispatchEvent,revisionDispatchNative);
 assert.deepEqual([revisionDispatch.head,revisionDispatch.sourceHead,revisionDispatch.eventSha],[base,base,head]);
 assert.equal(revisionDispatch.provenance.kind,'github-revision-stable-checkout');
 assert.deepEqual(await observeEnsemble(base,revisionDispatchEvent,{...revisionDispatchNative,HEAD_SHA:''}),revisionDispatch,'Ensemble dispatch must retain the original revision event');
 const revisionNegatives=[
  ['different checkout',head,scheduledEvent,revisionNative,/^Revision checkout must equal the resolved source SHA/],
  ['missing source',base,scheduledEvent,{...revisionNative,MID_EXPECTED_SOURCE_SHA:''},/^Revision requires the resolved source SHA/],
  ['wrong workflow',base,scheduledEvent,{...revisionNative,GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/install-mid.yml@refs/heads/main'},/^Revision requires its exact native workflow ref/],
  ['wrong workflow commit',base,scheduledEvent,{...revisionNative,GITHUB_WORKFLOW_SHA:base},/^Revision workflow must equal its event commit/],
  ['missing run',base,scheduledEvent,{...revisionNative,GITHUB_RUN_ID:''},/^Revision requires a native run ID/],
  ['invalid attempt',base,scheduledEvent,{...revisionNative,GITHUB_RUN_ATTEMPT:'0'},/^Revision requires a native attempt/],
  ['wrong runtime',base,scheduledEvent,{...revisionNative,MID_BROWSER_RUNTIME_PROFILE:'unknown'},/^Revision requires the qualified browser runtime/],
  ['wrong job',base,scheduledEvent,{...revisionNative,GITHUB_JOB:'source_core'},/^Non-PR browser checkout must equal the event commit/],
  ['unbound override',base,scheduledEvent,{...scheduledNative,HEAD_SHA:base,MID_EXPECTED_SOURCE_SHA:base},/^Non-PR browser checkout must equal the event commit/],
  ['wrong schedule ref',base,scheduledEvent,{...revisionNative,GITHUB_REF:'refs/heads/mid-stable'},/^Scheduled browser evidence requires the native main ref/],
  ['missing schedule',base,{repository:own},revisionNative,/^Scheduled browser evidence requires a nonempty bounded cron payload/],
  ['wrong dispatch task',base,{...revisionDispatchEvent,inputs:{task:'health'}},revisionDispatchNative,/^Revision requires a regression task/],
  ['installer inputs',base,{...revisionDispatchEvent,inputs:{task:'nightly',expected_event_sha:base}},revisionDispatchNative,/^Revision inputs must not alias installer identities/],
  ['wrong dispatch ref',base,{...revisionDispatchEvent,ref:'other'},revisionDispatchNative,/^Dispatch payload and native ref must agree/],
 ];
 for(const [label,checkout,event,env,message] of revisionNegatives){await assert.rejects(()=>observe(checkout,event,env),expectAssertion(message),label);identityRejects++;}
 for(const [label,checkout,event,env,message] of revisionNegatives.filter(([label])=>['wrong workflow','unbound override'].includes(label))){
  await assert.rejects(()=>observeEnsemble(checkout,event,env),expectAssertion(message),'Ensemble '+label);
 }
 console.log('ShortTerm Stable revision: scheduled and dispatched Main/Stable divergence accepted with 14 invalid contexts rejected; original event retained, no release authority.');
 const negatives=[
  ['forged event SHA',head,prEvent,{...native,GITHUB_SHA:'f'.repeat(40)},expectAssertion(/^Direct PR checkout requires an event-bound merge SHA/)],
  ['unrelated PR head',head,{...prEvent,pull_request:{...prEvent.pull_request,head:{sha:'f'.repeat(40),repo:own}}},native,expectAssertion(/^Synthetic PR checkout must equal the event SHA/)],
  ['wrong synthetic base',merge,{...prEvent,pull_request:{...prEvent.pull_request,base:{sha:'f'.repeat(40),repo:own}}},native,expectAssertion(/^Synthetic merge must bind exactly the event base and source head/)],
  ['wrong PR ref',head,prEvent,{...native,GITHUB_REF:'refs/pull/1182/merge'},expectAssertion(/^PR event and merge ref must agree/)],
  ['missing native event',head,prEvent,{...native,GITHUB_EVENT_PATH:path.join(fixtureRoot,'missing.json')},{code:'ENOENT',path:path.join(fixtureRoot,'missing.json')}],
  ['foreign event repository',head,{...prEvent,repository:{...own,id:1}},native,expectAssertion(/^Event repository ID must match the checkout context/)],
  ['wrong PR number',head,{...prEvent,number:1182},native,expectAssertion(/^Native browser evidence requires the matching PR number/)],
  ['missing direct-checkout event binding',head,{...prEvent,pull_request:{...prEvent.pull_request,merge_commit_sha:null}},native,expectAssertion(/^Direct PR checkout requires an event-bound merge SHA/)],
  ['reversed synthetic parents',reversed,{...prEvent,pull_request:{...prEvent.pull_request,merge_commit_sha:reversed}},{...native,GITHUB_SHA:reversed},expectAssertion(/^Synthetic merge must bind exactly the event base and source head/)],
  ['wrong dispatch ref',head,{repository:own,ref:'other',inputs:{}},{...native,GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_SHA:head,GITHUB_REF:'refs/heads/main'},expectAssertion(/^Dispatch payload and native ref must agree/)],
  ['wrong installer event input',head,{repository:own,ref:'main',inputs:{expected_event_sha:'f'.repeat(40)}},{...native,GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_SHA:head,GITHUB_REF:'refs/heads/main'},expectAssertion(/^Installer input must bind the checked-out event commit/)],
  ['wrong push event',head,{repository:own,ref:'refs/heads/main',after:'f'.repeat(40)},{...native,GITHUB_EVENT_NAME:'push',GITHUB_SHA:head,GITHUB_REF:'refs/heads/main'},expectAssertion(/^Push event must bind the checked-out commit/)],
  ['wrong schedule ref',head,scheduledEvent,{...scheduledNative,GITHUB_REF:'refs/heads/mid-stable'},expectAssertion(/^Scheduled browser evidence requires the native main ref/)],
  ['missing cron payload',head,{repository:own},scheduledNative,expectAssertion(/^Scheduled browser evidence requires a nonempty bounded cron payload/)],
  ['empty cron payload',head,{repository:own,schedule:''},scheduledNative,expectAssertion(/^Scheduled browser evidence requires a nonempty bounded cron payload/)],
  ['blank cron payload',head,{repository:own,schedule:' \t '},scheduledNative,expectAssertion(/^Scheduled browser evidence requires a nonempty bounded cron payload/)],
  ['non-string cron payload',head,{repository:own,schedule:17},scheduledNative,expectAssertion(/^Scheduled browser evidence requires a nonempty bounded cron payload/)],
  ['oversized cron payload',head,{repository:own,schedule:'1'.repeat(257)},scheduledNative,expectAssertion(/^Scheduled browser evidence requires a nonempty bounded cron payload/)],
  ['schedule checkout/event drift despite HEAD_SHA hint',base,scheduledEvent,{...scheduledNative,HEAD_SHA:base},expectAssertion(/^Non-PR browser checkout must equal the event commit/)],
  ['foreign schedule event repository',head,{...scheduledEvent,repository:{...own,id:1}},scheduledNative,expectAssertion(/^Event repository ID must match the checkout context/)],
  ['foreign schedule native repository',head,scheduledEvent,{...scheduledNative,GITHUB_REPOSITORY_ID:'1'},expectAssertion(/^Browser evidence must identify the native repository ID/)],
 ];
 for(const [label,checkout,event,env,expectedError] of negatives){assert.ok(expectedError,'Every negative context must identify its intended failure');await assert.rejects(()=>observe(checkout,event,env),expectedError,label);identityRejects++;}
 // Exercise the actual readonly handle, including partial reads and mutation
 // between its two stat calls. No browser, copied reader or arbitrary throw passes.
 const eventFileProbeSource=String.raw`import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {syncBuiltinESMExports} from 'node:module';
const [fixtureRoot,readerUrl,nativeJson,eventJson]=process.argv.slice(1),native=JSON.parse(nativeJson),event=JSON.parse(eventJson);
const {readShortTermBrowserIdentity}=await import(readerUrl);
const originalOpen=fs.open,originalReadFile=fs.readFile,originalWriteFile=fs.writeFile;
const expectAssertion=message=>({name:'AssertionError',code:'ERR_ASSERTION',message});
const limit=4194304,eventPath=native.GITHUB_EVENT_PATH,payload=JSON.stringify(event),results=[];
try{
 for(const mode of ['oversized','partial','boundary','growth-during','growth-at-end','directory','malformed']){
  const contents=mode==='oversized'?payload+' '.repeat(limit+1-Buffer.byteLength(payload)):mode==='boundary'?payload+' '.repeat(limit-Buffer.byteLength(payload)):mode==='malformed'?'{not JSON':payload;
  await originalWriteFile(eventPath,contents);
  let opened=0,closed=0,reads=0,stats=0,totalBytes=0,maxRequested=0;
  fs.readFile=async(file,...args)=>{if(String(file)===eventPath)throw Error('Unbounded native event readFile must not run');return originalReadFile(file,...args);};
  fs.open=async(file,flags)=>{
   assert.equal(flags,'r','Event handle must be readonly');const handle=await originalOpen(file,flags);opened++;
   const stat=handle.stat.bind(handle),read=handle.read.bind(handle),close=handle.close.bind(handle);
   handle.stat=async()=>{
    stats++;
    if(mode==='growth-at-end'&&stats===2)await originalWriteFile(eventPath,payload+' ');
    const observed=await stat();
    if(mode==='growth-during'&&stats===1)await originalWriteFile(eventPath,payload+' ');
    return observed;
   };
   handle.read=async(buffer,offset,length,position)=>{
    reads++;maxRequested=Math.max(maxRequested,length);
    assert.ok(length<=limit+1,'File read request must remain bounded before I/O');
    const result=await read(buffer,offset,mode==='partial'?Math.min(length,7):length,position);totalBytes+=result.bytesRead;return result;
   };
   handle.close=async()=>{closed++;return close();};return handle;
  };
  syncBuiltinESMExports();
  const env=mode==='directory'?{...native,GITHUB_EVENT_PATH:fixtureRoot}:native;
  if(mode==='oversized')await assert.rejects(()=>readShortTermBrowserIdentity({root:fixtureRoot,env}),expectAssertion(/^Native browser event exceeds the bounded input size/));
  else if(mode==='directory')await assert.rejects(()=>readShortTermBrowserIdentity({root:fixtureRoot,env}),expectAssertion(/^Native browser event must be a regular file/));
  else if(mode.startsWith('growth'))await assert.rejects(()=>readShortTermBrowserIdentity({root:fixtureRoot,env}),expectAssertion(/^Native browser event size changed during bounded read/));
  else if(mode==='malformed')await assert.rejects(()=>readShortTermBrowserIdentity({root:fixtureRoot,env}),SyntaxError);
  else{
   const identity=await readShortTermBrowserIdentity({root:fixtureRoot,env});
   assert.deepEqual([identity.head,identity.sourceHead,identity.eventSha],[event.pull_request.head.sha,event.pull_request.head.sha,native.GITHUB_SHA]);
  }
  assert.equal(opened,1);assert.equal(closed,1,'Event handle must close on success and every failure');
  if(mode==='oversized'||mode==='directory')assert.equal(reads,0,'Rejected files must not be read');
  if(mode==='partial')assert.ok(reads>2,'Short reads must exercise the real loop');
  if(mode==='growth-at-end')assert.equal(stats,2,'The same open handle must be restatted after reading');
  assert.ok(totalBytes<=Math.min(Buffer.byteLength(contents),limit)+1,'Actual read bytes must remain bounded');
  results.push({mode,opened,closed,reads,stats,totalBytes,maxRequested});
 }
 console.log(JSON.stringify({cases:results.length,results}));
}finally{fs.open=originalOpen;fs.readFile=originalReadFile;syncBuiltinESMExports();}
`;
 const eventFileProbe=spawnSync(process.execPath,['--input-type=module','-e',eventFileProbeSource,fixtureRoot,browserVerifierUrl,JSON.stringify(native),JSON.stringify(prEvent)],{cwd:root,encoding:'utf8',timeout:15000});
 assert.equal(eventFileProbe.status,0,eventFileProbe.stderr||eventFileProbe.error?.message);
 const eventFileResult=JSON.parse(eventFileProbe.stdout);assert.equal(eventFileResult.cases,7,'Every bounded-file case must execute');
 assert.deepEqual(eventFileResult.results.map(row=>row.mode),['oversized','partial','boundary','growth-during','growth-at-end','directory','malformed']);
 console.log('ShortTerm bounded event file: '+JSON.stringify(eventFileResult));
}finally{await rm(fixtureRoot,{recursive:true,force:true});}
// Exercise the actual wrapper's report checks. Only its expensive browser entry
// is replaced; the shared identity reader still uses this real Git/event context.
const reportIdentity=await readShortTermBrowserIdentity(),artifactRoot=await mkdtemp(path.join(tmpdir(),'mid-shortterm-report-'));
const dataModule=source=>'data:text/javascript;base64,'+Buffer.from(source).toString('base64');
const browserAdapter=dataModule('export {readShortTermBrowserIdentity} from '+JSON.stringify(browserVerifierUrl)+'; export async function verifyShortTermUtciBrowser(){}');
const wrapperProbe=shorttermWrapper.replace("from './verify-shortterm-utci-browser.mjs'",'from '+JSON.stringify(browserAdapter)).replace("new URL('../artifacts/shortterm-utci-browser/',import.meta.url)",JSON.stringify(pathToFileURL(artifactRoot+'/').href));
assert.notEqual(wrapperProbe,shorttermWrapper,'The metadata-only probe must avoid executing Chromium');
let reportRejects=0;
try{
 for(const name of shorttermArtifacts.filter(name=>name.endsWith('.png')))await writeFile(path.join(artifactRoot,name),Buffer.from([137,80,78,71,13,10,26,10]));
 const valid={schema:'mid.shortterm-utci-browser-results.v1',...reportIdentity,profiles:24,scenarios:168};
 async function probe(report,tag){await writeFile(path.join(artifactRoot,'results.json'),typeof report==='string'?report:JSON.stringify(report));return import(dataModule(wrapperProbe+'\n// '+tag));}
 await probe(valid,'valid');
 const mutations=[
  ['missing head',report=>{delete report.head;},expectAssertion(/^ShortTerm browser report identity mismatch: head/)],
  ['missing sourceHead',report=>{delete report.sourceHead;},expectAssertion(/^ShortTerm browser report identity mismatch: sourceHead/)],
  ['missing eventSha',report=>{delete report.eventSha;},expectAssertion(/^ShortTerm browser report identity mismatch: eventSha/)],
  ['foreign head',report=>{report.head='a'.repeat(40);},expectAssertion(/^ShortTerm browser report identity mismatch: head/)],
  ['foreign sourceHead',report=>{report.sourceHead='b'.repeat(40);},expectAssertion(/^ShortTerm browser report identity mismatch: sourceHead/)],
  ['foreign event',report=>{report.eventSha='c'.repeat(40);},expectAssertion(/^ShortTerm browser report identity mismatch: eventSha/)],
  ['forged attestation',report=>{report.provenance.signatureVerified=true;},expectAssertion(/^ShortTerm browser report identity mismatch: provenance/)],
  ['wrong schema',report=>{report.schema='unbound';},expectAssertion(/^ShortTerm browser report schema must be explicit/)],
  ['missing profiles',report=>{report.profiles=23;},expectAssertion(/^All ShortTerm browser profiles remain required/)],
  ['missing scenarios',report=>{report.scenarios=167;},expectAssertion(/^All ShortTerm browser scenarios remain required/)],
 ];
 for(const [label,mutate,expectedError] of mutations){assert.ok(expectedError,'Every negative report must identify its intended failure');const report=structuredClone(valid);mutate(report);assert.notDeepEqual(report,valid,'Effective report mutation required');await assert.rejects(()=>probe(report,label),expectedError,label);reportRejects++;}
 await assert.rejects(()=>probe('{not JSON','malformed JSON'),SyntaxError);reportRejects++;
}finally{await rm(artifactRoot,{recursive:true,force:true});}
console.log(`ShortTerm identity: safe import, seven valid Git/event contexts, ${identityRejects} invalid contexts and ${reportRejects} invalid report bodies checked without Chromium.`);

const abCanonical=await readFile(path.join(root,'ci/github/workflows/build-parity-qualification.yml'),'utf8');
assert.equal(abCanonical,await readFile(path.join(root,'.github/workflows/build-parity-qualification.yml'),'utf8'),'A/B workflow mirrors must remain byte-identical.');
function shorttermArtifactStep(phase){
 const condition=phase==='source'?"matrix.shard == 'heavy-browser-state'":"matrix.slot == 'browser-state'";
 const artifact=phase==='source'?'mid-shortterm-utci-source-${{ github.run_id }}-${{ github.run_attempt }}':'mid-shortterm-utci-ab-${{ github.run_id }}-${{ github.run_attempt }}-${{ matrix.arm }}';
 return [
  '      - name: ShortTerm-UTCI-Browserbelege des exakten Versuchs sichern',
  '        if: ${{ always() && '+condition+' }}',
  '        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2',
  '        with:',
  '          name: '+artifact,
  '          path: |',
  ...shorttermArtifacts.map(name=>'            artifacts/shortterm-utci-browser/'+name),
  '          if-no-files-found: error',
  '          retention-days: 7',
  '          include-hidden-files: false',
 ].join('\n');
}
function exactShorttermArtifactStep(workflow,phase){
 const job=phase==='source'?'heavy_regressions':'ab_regression',jobs=workflow.split('\n  '+job+':\n');
 if(jobs.length!==2)return false;
 const body=jobs[1].split(/\n(?=  [a-z][a-z0-9_]*:)/)[0];
 const marker='      - name: ShortTerm-UTCI-Browserbelege des exakten Versuchs sichern',parts=workflow.split(marker);
 const sourceExecution="        run: |\n          if [ \"$MID_REGRESSION_SHARD\" = 'heavy-browser-state' ]; then\n            node scripts/run-installer-browser-state.mjs source-test\n          else\n            npm run test:regressions\n          fi";
 const execution=body.indexOf(phase==='source'?sourceExecution:'        run: npm run test:regressions');
 return execution>=0&&body.indexOf(marker)>execution&&parts.length===2&&(marker+parts[1].split(/\n(?= {0,6}\S)/)[0]).trimEnd()===shorttermArtifactStep(phase);
}
for(const [phase,workflow] of [['source',canonical],['ab',abCanonical]]){
 assert.ok(exactShorttermArtifactStep(workflow,phase),'Only the exact original ShortTerm artifacts may be uploaded once in the native browser job.');
 const block=shorttermArtifactStep(phase);
 for(const mutation of [
  block.replace('always() && ','always() || '),
  block.replace('          if-no-files-found: error','          if-no-files-found: warn'),
  block.replace('          include-hidden-files: false','          include-hidden-files: true'),
  block.replace('            artifacts/shortterm-utci-browser/results.json','            artifacts/**'),
  block.replace('        uses: actions/upload-artifact@','        continue-on-error: true\n        uses: actions/upload-artifact@'),
  block.replace('mid-shortterm-utci-','mid-build-ab-'),
  block.replace('          retention-days: 7','          retention-days: 8'),
 ]){
  assert.notEqual(mutation,block,'Effective artifact-boundary mutation required');
  assert.equal(exactShorttermArtifactStep(workflow.replace(block,mutation),phase),false,'Artifact scope, mandatory outcome and namespace may not drift.');
 }
 assert.equal(exactShorttermArtifactStep(workflow+'\n'+block,phase),false,'No duplicate evidence step.');
 assert.equal(exactShorttermArtifactStep(workflow.replace(block,'')+'\n  unrelated_job:\n'+block,phase),false,'Evidence must stay inside the existing browser job after actual regressions.');
}

// Keep the existing Playwright/browser binaries on their qualified Linux host.
for(const relative of ['ci/github/workflows/chatgpt-pr-gate.yml','ci/github/workflows/install-mid.yml']){
 const workflow=await readFile(path.join(root,relative),'utf8'),runners=[...workflow.matchAll(/^\s*runs-on:\s*(.+)$/gm)].map(match=>match[1]);
 assert.ok(runners.length>0);assert.ok(runners.every(runner=>runner==='ubuntu-24.04'),relative+': browser/release host must not drift with ubuntu-latest');
}

for(const token of [
 'source_core:','heavy_regressions:','validate_source:',
 'name: Agent-Quellstand vollständig prüfen',
 'fail-fast: false','heavy-browser-state','heavy-native-map','heavy-unified-map','heavy-mountain-visual',
 'core_regressions:','CORE_MATRIX_RESULT: ${{ needs.core_regressions.result }}','MID_REGRESSION_SHARD: \${{ matrix.shard }}',
 'needs.source_core.result','needs.heavy_regressions.result'
])assert.ok(canonical.includes(token),'Source-Gate-Shardingvertrag fehlt: '+token);
assert.ok(canonical.indexOf('source_core:')<canonical.indexOf('validate_source:'),'Required gate must remain the final aggregator.');
assert.ok(canonical.includes('npm run build'),'Jeder Heavy-Shard braucht denselben Produktionsbuild als Browser-QA-Basis.');
const heavy=canonical.split('  heavy_regressions:')[1].split('  validate_source:')[0];
assert.equal((heavy.match(/shard: heavy-browser-state/g)||[]).length,1,'Browser-state wrappers must run exactly once in their own source matrix job.');
assert.equal((heavy.match(/shard: heavy-unified-map/g)||[]).length,3,'All three disjoint map groups must run before source release.');
for(const group of ['1/3','2/3','3/3'])assert.ok(heavy.includes("map_group: '"+group+"'"));
assert.ok(heavy.includes('MID_MAP_QA_SHARD: ${'+'{ matrix.map_group }}'));
// Exactly one pinned advisory upload per matrix may soft-fail; test steps may not.
function matrixRemainsFailClosed(text,kind){
 const artifactName=kind==='core'?'mid-timings-core-shard':'mid-timings';
 const exactUpload="      - name: Laufzeitbericht ohne Freigabewirkung speichern\n        if: always()\n        continue-on-error: true\n        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2\n        with:\n          name: "+artifactName+"-${{ strategy.job-index }}-${{ github.run_id }}-${{ github.run_attempt }}\n          path: ${{ runner.temp }}/mid-regression-*/timings.json\n          if-no-files-found: warn\n          retention-days: 7\n          include-hidden-files: false";
 const parts=text.split(exactUpload);
 return parts.length===2&&!parts.join('').includes('continue-on-error')&&!text.includes('secrets.')&&text.includes('fail-fast: false');
}
assert.ok(matrixRemainsFailClosed(heavy,'heavy'),'Source matrix remains read-only and fail-closed; only the exact advisory timing upload may soft-fail.');
const coreMatrix=canonical.split('  core_regressions:')[1].split('  heavy_regressions:')[0];
for(const index of [1,2,3,4])assert.ok(coreMatrix.includes('shard: core-'+index+'/4'),'Core Teil '+index+' muss isoliert laufen.');
assert.equal((coreMatrix.match(/- shard: core-\d\/4/g)||[]).length,4,'Alle vier Core-Teiljobs sind Pflicht.');
assert.ok(matrixRemainsFailClosed(coreMatrix,'core'),'Keine gescheiterten Core-Teile freigeben.');
for(const [matrix,kind] of [[coreMatrix,'core'],[heavy,'heavy']]){
 for(const mutation of [matrix.replace('fail-fast: false','fail-fast: true'),matrix.replace(kind==='core'?'        run: npm run test:regressions':'        run: |',kind==='core'?'        continue-on-error: true\n        run: npm run test:regressions':'        continue-on-error: true\n        run: |'),matrix.replace('if-no-files-found: warn\n          retention-days: 7','if-no-files-found: warn\n          retention-days: 8'),matrix.replace('if-no-files-found: warn\n          retention-days: 7\n          include-hidden-files: false','if-no-files-found: warn\n          retention-days: 7\n          include-hidden-files: true'),matrix.replace('if-no-files-found: warn','if-no-files-found: ignore'),matrix+'\n    continue-on-error: true']){assert.notEqual(mutation,matrix,'Effective mutation of the intended matrix or timing upload required');assert.equal(matrixRemainsFailClosed(mutation,kind),false,'No soft-fail or drift outside the exact diagnostic block');}
}
assert.ok(canonical.includes('      - core_regressions')&&canonical.includes('needs.core_regressions.result'),'Der finale Freigabegate muss alle Core-Teile abwarten.');
assert.ok(!canonical.split('  source_core:')[1].split('  core_regressions:')[0].includes('MID_REGRESSION_SHARD=core npm run test:regressions'),'Core-Ausführung muss pro isoliertem Job statt in überlangem Source-Step erfolgen.');
console.log('MID v0.9.85.171: Regressionsinventar verlustfrei in Core plus drei isolierte Heavy-Shards partitioniert.');

// Execute the real final gate script: the migration cannot release on a skipped,
// cancelled or failed native 27h qualification, while unrelated PRs stay unchanged.
const gate=canonical.slice(canonical.indexOf('  validate_source:'));
assert.ok(gate.includes('      - ruc27_qualification')&&gate.includes('needs.ruc27_qualification.result'));
assert.ok(gate.includes('      - ruc_native_source_detection')&&gate.includes('      - ruc_native_full_admission'));
assert.ok(gate.includes('needs.ruc_native_source_detection.result')&&gate.includes('needs.ruc_native_full_admission.result'));
assert.ok(gate.includes('RUC_NATIVE_ADMISSION_REQUIRED: ${{ needs.ruc_native_source_detection.outputs.enabled }}'));
assert.ok(gate.includes("RUC27_REQUIRED: ${{ github.head_ref == 'chatgpt/v0.9.85.336-ruc27-qualification' }}"));
const gateScript=gate.split('        run: |\n')[1].split('\n').filter(line=>line.startsWith('          ')).map(line=>line.slice(10)).join('\n');
for(const [required,result,core,heavy,visual,extreme,success] of [
 ['false','skipped','success','success','skipped','false',true],
 ['true','success','success','success','skipped','false',true],
 ...['skipped','failure','cancelled',''].map(result=>['true',result,'success','success','skipped','false',false]),
 ['true','success','failure','success','skipped','false',false],
 ['true','success','success','failure','skipped','false',false],
 ['true','success','success','success','skipped','true',false],
]){
 const run=spawnSync('bash',['-c',gateScript],{encoding:'utf8',env:{...process.env,RUC27_REQUIRED:required,RUC27_RESULT:result,CORE_RESULT:core,CORE_MATRIX_RESULT:'success',HEAVY_RESULT:heavy,VISUAL_RESULT:visual,EXTREME_BRANCH:extreme,RUC_NATIVE_DETECTION_RESULT:'success',RUC_NATIVE_ADMISSION_REQUIRED:'false',RUC_NATIVE_ADMISSION_RESULT:'skipped'}});
 assert.equal(run.status===0,success,`actual final Source gate: required=${required}, ruc=${result}, core=${core}, heavy=${heavy}, visual=${visual}`);
}

// Every skipped/failed/cancelled/missing Core matrix result must block promotion.
for(const result of ['skipped','failure','cancelled','']){
 const run=spawnSync('bash',['-c',gateScript],{encoding:'utf8',env:{...process.env,RUC27_REQUIRED:'false',RUC27_RESULT:'skipped',CORE_RESULT:'success',CORE_MATRIX_RESULT:result,HEAVY_RESULT:'success',VISUAL_RESULT:'skipped',EXTREME_BRANCH:'false',RUC_NATIVE_DETECTION_RESULT:'success',RUC_NATIVE_ADMISSION_REQUIRED:'false',RUC_NATIVE_ADMISSION_RESULT:'skipped'}});
 assert.notEqual(run.status,0,'Incomplete Core matrix must block source release: '+result);
}


// Reproduce the *real* shell gate for the independent original DWD 27h
// native-source admission; do not weaken it to make the old fixture pass.
// Changed native sources require full original codec/contour success;
// unchanged sources require an explicitly skipped admission. Missing or
// contradictory detection/admission values must fail closed.
function runNativeGate(detection,required,admission){
 return spawnSync('bash',['-c',gateScript],{encoding:'utf8',env:{
   ...process.env,RUC27_REQUIRED:'false',RUC27_RESULT:'skipped',
   CORE_RESULT:'success',CORE_MATRIX_RESULT:'success',HEAVY_RESULT:'success',
   VISUAL_RESULT:'skipped',EXTREME_BRANCH:'false',
   RUC_NATIVE_DETECTION_RESULT:detection,
   RUC_NATIVE_ADMISSION_REQUIRED:required,
   RUC_NATIVE_ADMISSION_RESULT:admission
 }});
}
assert.equal(runNativeGate('success','true','success').status,0,'Real original full admission must pass for changed RUC source');
assert.equal(runNativeGate('success','false','skipped').status,0,'Unchanged RUC source must explicitly skip full admission');
for(const detection of ['failure','skipped','cancelled','']){
 assert.notEqual(runNativeGate(detection,'true','success').status,0,'Unverified RUC path detection must block: '+detection);
}
for(const admission of ['failure','skipped','cancelled','']){
 assert.notEqual(runNativeGate('success','true',admission).status,0,'Unsuccessful required original DWD full admission must block: '+admission);
}
for(const required of ['','unknown','TRUE']){
 assert.notEqual(runNativeGate('success',required,'skipped').status,0,'Missing or invalid required-source decision must block: '+required);
}
assert.notEqual(runNativeGate('success','false','success').status,0,'Unexpected RUC admission execution contradicts unchanged source decision');
