import {writeRegressionTimings} from './lib/secure-diagnostics.mjs';
import {createExecutionObserver} from './lib/regression-execution-observation.mjs';
import {regressionSuite} from './regression-suite.mjs';
import {regressionExecutionPlan} from './regression-execution.mjs';
import {regressionShard} from './regression-shards.mjs';
import {INSTALLER_BUNDLE_TESTS,sourceGateCredit} from './lib/source-gate-credit.mjs';
import {spawn,execFileSync} from 'node:child_process';
import {readFileSync,realpathSync,statSync,accessSync,constants} from 'node:fs';
import {createRequire} from 'node:module';
import {appendFile} from 'node:fs/promises';
import {availableParallelism} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),directory=path.join(root,'scripts');
const localBin=path.join(root,'node_modules','.bin');
const childEnv={...process.env,PATH:[localBin,process.env.PATH??''].filter(Boolean).join(path.delimiter)};
const completeTests=await regressionSuite(root),shardName=process.env.MID_REGRESSION_SHARD??'all',credit=sourceGateCredit(),assigned=await regressionShard(root,shardName),tests=credit?assigned.filter(name=>INSTALLER_BUNDLE_TESTS.includes(name)):assigned;
if(credit)console.log('Source-Gate '+credit+' bestätigt denselben Git-Tree: '+(assigned.length-tests.length)+' Tests des Shards '+shardName+' nicht wiederholt, '+tests.length+' am Installer-Build ausgeführt.');
if(credit&&!tests.length)process.exit(0);
const plan=await regressionExecutionPlan(root,tests);
const requested=Number.parseInt(process.env.MID_REGRESSION_JOBS??'',10),jobs=Number.isInteger(requested)&&requested>0?Math.min(requested,8):Math.max(1,Math.min(4,availableParallelism()));
const failures=[],timings=[],maxBuffer=16*1024*1024;let completed=0;
const started=performance.now();
// Source and A/B formerly selected different host Chrome versions through the
// CSS helper, and only A/B exported CHROMIUM_PATH. Bind both existing selectors
// from the exact npm-resolved installation before any child or observer starts.
// Synthetic runner fixtures and ordinary local runs retain their own setup.
const nativeWorkflow=/^MeteoMartini\/MID\/\.github\/workflows\/(?:chatgpt-pr-gate|build-parity-qualification|install-mid|mid-code-revision)\.yml@refs\//;
if(!credit&&process.env.GITHUB_ACTIONS==='true'&&process.env.GITHUB_REPOSITORY==='MeteoMartini/MID'&&
 nativeWorkflow.test(process.env.GITHUB_WORKFLOW_REF??'')&&JSON.parse(readFileSync(path.join(root,'package.json'),'utf8')).name==='open-meteo-weather-dashboard'){
 const setupStart=performance.now(),require=createRequire(import.meta.url);
 const cli=realpathSync(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8',timeout:90000,env:childEnv}).trim());
 const packageRoot=path.dirname(cli),version=require(path.join(packageRoot,'package.json')).version;
 if(version!=='1.56.1')throw Error('MID_REGRESSION_PLAYWRIGHT_VERSION');
 execFileSync(process.execPath,[cli,'install','chromium'],{stdio:'inherit',timeout:180000,env:childEnv});
 const playwright=require(path.join(packageRoot,'index.js'));
 const executable=realpathSync(playwright.chromium.executablePath());
 if(!statSync(executable).isFile())throw Error('MID_REGRESSION_BROWSER_TYPE');
 accessSync(executable,constants.X_OK);
 const browsers=JSON.parse(readFileSync(path.join(packageRoot,'../playwright-core/browsers.json'),'utf8'));
 const expectedVersion=browsers.browsers.find(row=>row.name==='chromium')?.browserVersion;
 const actualVersion=execFileSync(executable,['--version'],{encoding:'utf8',timeout:10000}).trim();
 const {bindMidRegressionChromium}=await import('../tools/ci/browser-runtime-admission.mjs');
 const binding=bindMidRegressionChromium({playwrightVersion:version,executable,expectedVersion,actualVersion},childEnv);
 Object.assign(childEnv,binding.env);Object.assign(process.env,{CHROMIUM_PATH:executable,MID_BROWSER_EXECUTABLE:executable});
 console.log('MID_REGRESSION_BROWSER '+JSON.stringify({...binding.observation,setupMs:performance.now()-setupStart}));
}
const observer=credit?null:createExecutionObserver({root,tests,plan,shard:shardName,mapGroup:process.env.MID_MAP_QA_SHARD||''});
function appendLimited(current,chunk){if(current.length>=maxBuffer)return current;return current+chunk.toString('utf8').slice(0,maxBuffer-current.length)}
function runOne(name){return new Promise(resolve=>{const start=performance.now(),child=spawn(process.execPath,[path.join(directory,name)],{cwd:root,env:childEnv,stdio:['ignore','pipe','pipe']});let stdout='',stderr='',spawnError;const live=process.env.MID_REGRESSION_VERBOSE==='1'&&['test-fourteen-css-lazy-0985339.mjs','test-unified-map-layers-0985167.mjs'].includes(name);child.stdout.on('data',chunk=>{stdout=appendLimited(stdout,chunk);if(live)process.stdout.write(chunk)});child.stderr.on('data',chunk=>{stderr=appendLimited(stderr,chunk);if(live)process.stderr.write(chunk)});child.on('error',error=>{spawnError=error});child.on('exit',()=>setTimeout(()=>{child.stdout.destroy();child.stderr.destroy()},10_000).unref());child.on('close',(code,signal)=>resolve({name,status:Number.isInteger(code)?code:1,signal,stdout,stderr,error:spawnError,ms:performance.now()-start}))})}
const runObserved=name=>observer?observer.run(name,runOne):runOne(name);
function record(result){timings.push({name:result.name,ms:result.ms});completed++;if(result.status!==0){failures.push(result.name);console.error('\nFAIL '+result.name+'\n'+(result.stdout??'')+(result.stderr??'')+(result.error??'')+(result.signal?'Signal: '+result.signal+'\n':''))}else if(process.env.MID_REGRESSION_VERBOSE==='1'&&result.name!=='test-fourteen-css-lazy-0985339.mjs')process.stdout.write(result.stdout??'');if(completed%50===0||completed===tests.length)console.log('Regressionen: '+completed+'/'+tests.length+', '+failures.length+' Fehler')}
async function runParallel(names,concurrency){let next=0;async function worker(){while(true){const index=next++;if(index>=names.length)return;record(await runObserved(names[index]))}}await Promise.all(Array.from({length:Math.min(concurrency,names.length||1)},()=>worker()))}
console.log('Regression-Shard: '+shardName+' · '+tests.length+'/'+completeTests.length+' Tests.');
console.log('Regression-Plan: '+plan.parallel.length+' parallel-sicher · '+plan.serial.length+' seriell · maximal '+jobs+' parallele Prozesse.');
await runParallel(plan.parallel,jobs);
for(const name of plan.serial)record(await runObserved(name));
const elapsedMs=performance.now()-started;
console.log('Suite: '+(elapsedMs/1000).toFixed(1)+' s; langsamste Prüfungen: '+timings.sort((a,b)=>b.ms-a.ms).slice(0,5).map(row=>row.name+' '+(row.ms/1000).toFixed(1)+' s').join('; '));
if(process.env.GITHUB_ACTIONS==='true'){
 const report={schema:1,eventSha:process.env.GITHUB_SHA,shard:shardName,mapGroup:process.env.MID_MAP_QA_SHARD||'',tests:tests.length,failures:failures.length,elapsedMs,timings};
 if(observer)report.executionObservation=observer.finish();
 await writeRegressionTimings(report);
 if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,`\n### Regressionen: ${shardName} ${report.mapGroup}\n\n${tests.length} Tests · ${failures.length} Fehler · ${(elapsedMs/1000).toFixed(1)} s\n\n| Test | Sekunden |\n|---|---:|\n${timings.slice(0,10).map(r=>`| ${r.name} | ${(r.ms/1000).toFixed(1)} |`).join('\n')}\n`);
}
if(failures.length){const order=new Map(tests.map((name,index)=>[name,index]));failures.sort((a,b)=>(order.get(a)??0)-(order.get(b)??0));console.error('\n'+failures.length+' von '+tests.length+' Regressionstests fehlgeschlagen: '+failures.join(', '));process.exit(1)}
console.log('\nAlle '+tests.length+' Tests des Shards '+shardName+' bestanden.');
