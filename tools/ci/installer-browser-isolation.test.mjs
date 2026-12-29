import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,mkdirSync,writeFileSync,symlinkSync,rmSync,readdirSync,existsSync,lstatSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {IMAGE,assertInstallerBrowserHost,assertInstallerBrowserImage,assertBrowserQualificationHost,assertSourceBrowserHost,assertSourceBrowserParents} from '../../scripts/verify-installer-browser-image.mjs';
import {browserDockerArgs,assertImageReadback,copyBrowserTiming,copySourceBrowserArtifacts} from '../../scripts/run-installer-browser-state.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url));
const pin=JSON.parse(read('ci/github/ab-system-image.json'));
const sha='a'.repeat(40);
const env={GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'MeteoMartini/MID',GITHUB_REPOSITORY_ID:'1305110795',GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/install-mid.yml@refs/heads/main',GITHUB_WORKFLOW_SHA:sha,GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REF:'refs/heads/main',GITHUB_REF_PROTECTED:'true',GITHUB_JOB:'verify_heavy',GITHUB_SHA:sha,GITHUB_RUN_ID:'49515866348',GITHUB_RUN_ATTEMPT:'1',MID_REGRESSION_SHARD:'heavy-browser-state',MID_MAP_QA_SHARD:'',MID_BROWSER_RUNTIME_PROFILE:'qualified-immutable-v1',MID_INSTALLER_BROWSER_IMAGE:IMAGE,GH_TOKEN:'must-not-cross',GITHUB_TOKEN:'must-not-cross',ACTIONS_ID_TOKEN_REQUEST_TOKEN:'must-not-cross'};
const context={env,head:sha,pin,os:'ID=ubuntu\nVERSION_ID="24.04"\n',node:'v22.23.5',arch:'x64',packages:pin.packages.join('\n')};
const mount={env,workspace:'/home/runner/work/MID/MID',scratch:'/home/runner/work/_temp/mid-browser-isolation-49515866348-1',event:'/home/runner/work/_temp/_github_workflow/event.json',uid:1001,gid:1001};
test('real existing immutable image receipt and package inventory admitted only for protected Installer Heavy browser-state',()=>{assert.equal(assertInstallerBrowserImage(context).image,IMAGE)});
for(const [field,value] of [['GITHUB_REPOSITORY','other/repo'],['GITHUB_REPOSITORY_ID','1'],['GITHUB_REF_PROTECTED','false'],['GITHUB_JOB','verify_core_shards'],['GITHUB_EVENT_NAME','pull_request'],['GITHUB_WORKFLOW_REF','MeteoMartini/MID/.github/workflows/mid-code-revision.yml@refs/heads/main'],['GITHUB_SHA','b'.repeat(40)],['GITHUB_WORKFLOW_SHA','b'.repeat(40)],['MID_REGRESSION_SHARD','heavy-native-map'],['MID_MAP_QA_SHARD','1/3'],['GITHUB_RUN_ATTEMPT','0']])test('reject host '+field,()=>assert.throws(()=>assertInstallerBrowserHost({...env,[field]:value},sha)));
for(const [field,value] of [['qualified',false],['signatureVerified',false],['registryPullVerified',false],['enginesQualified',false],['releaseAuthorized',true],['applicationBuildReused',true],['rootSha','b'.repeat(40)],['runId',1],['image','ubuntu:latest'],['packageSha256','forged']])test('reject image '+field,()=>assert.throws(()=>assertInstallerBrowserImage({...context,pin:{...pin,[field]:value}})));
for(const [field,value] of [['packages',context.packages+'\nforeign=1'],['node','v24.0.0'],['arch','arm64'],['os','ID=debian\nVERSION_ID="12"']])test('reject image runtime '+field,()=>assert.throws(()=>assertInstallerBrowserImage({...context,[field]:value})));
test('native readback must contain exact immutable digest and architecture',()=>{assertImageReadback([{Os:'linux',Architecture:'amd64',RepoDigests:[IMAGE],Id:'sha256:'+'1'.repeat(64)}]);for(const r of [[{Os:'linux',Architecture:'arm64',RepoDigests:[IMAGE]}],[{Os:'linux',Architecture:'amd64',RepoDigests:['ubuntu:latest']}],[]])assert.throws(()=>assertImageReadback(r))});
test('both Docker invocations have only explicit read-only metadata, no privileged mounts or mutable image, original test remains mandatory',()=>{
 for(const mode of ['prepare','test']){
  const args=browserDockerArgs({...mount,mode});
  const asString=args.join(' ');
  for(const key of ['GH_TOKEN=','GITHUB_TOKEN=','ACTIONS_ID_TOKEN_REQUEST_TOKEN=','must-not-cross','--privileged','docker.sock','/home/runner/.docker','--network=host','--ipc=host','--env-file','apt-get','sudo'])assert.ok(!asString.includes(key),key);
  for(const key of ['--pull=never','--cap-drop=ALL','--security-opt=no-new-privileges',IMAGE,'GITHUB_EVENT_PATH=/mid-event.json','RUNNER_TEMP=/mid-browser-state/runtime','--user 1001:1001','node scripts/verify-installer-browser-image.mjs'])assert.ok(asString.includes(key),key);
  assert.equal(args.filter(x=>x==='--mount').length,3);
  assert.ok(asString.includes('target=/mid-event.json,readonly'));
  if(mode==='prepare'){assert.match(asString,/target=\/home\/runner\/work\/MID\/MID,readonly/);assert.match(asString,/node scripts\/prepare-browser-runtimes.mjs$/);assert.ok(!asString.includes('VITE_'))}
  else {assert.doesNotMatch(asString,/source=\/home\/runner\/work\/MID\/MID,target=/);assert.ok(asString.includes('source='+mount.scratch+'/checkout,target='+mount.workspace));assert.match(asString,/npm run test:regressions$/)}
 }
});
test('unknown mode, root, carriage-return and mount injection rejected',()=>{for(const bad of [{mode:'unknown'},{uid:0},{gid:0},{workspace:'/x,readonly'},{scratch:'/x/../y'},{event:'/x y'},{env:{...env,VITE_METAR_PROXY_URL:'x\nsecret'}}])assert.throws(()=>browserDockerArgs({...mount,mode:'test',...bad}))});
const blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
test('reviewed Worker successor exactly retains prior finalizer, isolated Heavy and source/consumer/signature/aggregate/run/attempt gates',()=>{
 const active=read('ci/github/workflows/install-mid.yml'),staged=read('ci/github/staged/browser-isolated-install-mid.yml');
 assert.equal(blob(active),'5becf12e420556d2713c3d922cdbf2caedebe5a8');
 assert.deepEqual(active,staged);
 const originalDelta=["      - name: Bestehende Worker-Health-Version vor 0-Prozent-Staging lesend binden\n        if: needs.install_build.outputs.worker_changed == 'true'\n        id: previous_worker_health\n        shell: bash\n        env:\n          MID_WORKER_HEALTH_URL: ${{ vars.MID_WORKER_HEALTH_URL || vars.VITE_METAR_PROXY_URL || vars.MID_RUC_WORKER_HEALTH_URL }}\n        run: node tools/cloudflare/check_worker_health.mjs --url \"$MID_WORKER_HEALTH_URL\" --allow-existing-version --emit-version --retries 1\n\n", "          PREVIOUS_WORKER_RELEASE: ${{ steps.previous_worker_health.outputs.worker_version }}\n", "--previous-version \"$PREVIOUS_WORKER_RELEASE\" "];
 const predecessor=originalDelta.reduce((value, change)=>{assert.equal(value.split(change).length,2);return value.replace(change,'')},staged.toString());
 assert.equal(blob(Buffer.from(predecessor)),'7850a4e01dbdaf71fb20a779fa582e068285763b');
 const next=predecessor;const range=s=>[s.slice(0,s.indexOf('\n  verify_heavy:\n')),s.slice(s.indexOf('\n  verify_heavy:\n'),s.indexOf('\n  install_build:\n')),s.slice(s.indexOf('\n  install_build:\n'))];
 const [before,newHeavy,after]=range(next);
 const normalize=newHeavy.replace('      packages: read\n','').replace('        env:\n          GH_TOKEN: ${{ github.token }}\n          MID_REGRESSION_SHARD: ${{ matrix.shard }}\n          MID_MAP_QA_SHARD: ${{ matrix.map_group }}\n        run: node scripts/run-installer-browser-state.mjs prepare','        run: node scripts/prepare-browser-runtimes.mjs').replace('          if [ "$MID_REGRESSION_SHARD" = \'heavy-browser-state\' ]; then\n            node scripts/run-installer-browser-state.mjs test\n          else\n            npm run test:regressions\n          fi','          npm run test:regressions');
 // Exact former comparison profile plus the separately exercised finalizer readback.
 assert.equal(blob(Buffer.from((before+normalize+after).replaceAll('node-version: 24.24.0','node-version: 22.23.5'))),'a322ca5b1e38812a28df92f4cab86187c860071b');
 assert.ok(newHeavy.indexOf('installer-reuse-native.mjs consume')<newHeavy.indexOf('run-installer-browser-state.mjs test'));
 assert.equal((newHeavy.match(/shard: heavy-browser-state/g)||[]).length,1);
 assert.match(newHeavy,/name: Verpflichtende Browserlaufzeiten separat vorbereiten\n        if: matrix.shard == 'heavy-browser-state'/);
 for(const p of ['.github/workflows/install-mid.yml','workflow-patches/install-mid.yml','ci/github/staged/native-install-mid.yml'])assert.deepEqual(read(p),active);
 const ab=read('.github/workflows/build-parity-qualification.yml');
 assert.deepEqual(ab,read('ci/github/workflows/build-parity-qualification.yml'));
 assert.match(ab.toString(),/github.event.pull_request.number == 1207/);
 assert.match(ab.toString(),/node scripts\/run-installer-browser-state.mjs qualify/);

});

test('timing transfer copies only original four-wrapper receipt into private destination',()=>{
 const root=mkdtempSync(join(tmpdir(),'mid-isolation-proof-')),runtime=join(root,'runtime'),host=join(root,'host'),reportDir=join(runtime,'mid-regression-proof');
 try{
  mkdirSync(runtime);mkdirSync(host);mkdirSync(reportDir);
  const names=['test-favorite-selection-browser-0985189.mjs','test-forecast-display-persistence-0985166.mjs','test-fourteen-css-lazy-0985339.mjs','test-ensemble-plot-browser-0952.mjs'];
  const report={schema:1,eventSha:sha,shard:'heavy-browser-state',mapGroup:'',tests:4,failures:0,elapsedMs:4,timings:names.map(name=>({name,ms:1}))};
  const file=join(reportDir,'timings.json');writeFileSync(file,JSON.stringify(report));
  const destination=copyBrowserTiming(runtime,host,sha,true);assert.equal(readFileSync(join(destination,'timings.json'),'utf8'),JSON.stringify(report));assert.deepEqual(readdirSync(destination),['timings.json']);
  writeFileSync(join(reportDir,'foreign'),'x');assert.throws(()=>copyBrowserTiming(runtime,host,sha,true));rmSync(join(reportDir,'foreign'));
  for(const changed of [{...report,failures:1},{...report,eventSha:'b'.repeat(40)},{...report,timings:report.timings.slice(1)},{...report,timings:[...report.timings.slice(1),report.timings[1]]}]){
   writeFileSync(file,JSON.stringify(changed));assert.throws(()=>copyBrowserTiming(runtime,host,sha,true));
  }
  rmSync(file);symlinkSync(join(destination,'timings.json'),file);assert.throws(()=>copyBrowserTiming(runtime,host,sha,true));
  rmSync(reportDir,{recursive:true,force:true});symlinkSync(destination,reportDir);assert.throws(()=>copyBrowserTiming(runtime,host,sha,true));
  assert.equal(readdirSync(host).length,1,'no extra host artifact from rejected report');
 }finally{rmSync(root,{recursive:true,force:true});}
});

const qaEnv={...env,GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/build-parity-qualification.yml@refs/pull/1207/merge',GITHUB_EVENT_NAME:'pull_request',GITHUB_REF:'refs/pull/1207/merge',GITHUB_REF_PROTECTED:'false',GITHUB_JOB:'ab_base',GITHUB_HEAD_REF:'codex/v0.9.85.616-native-browser-predeploy-recovery',GITHUB_BASE_REF:'main'};
const qaEvent={number:1207,repository:{id:1305110795},pull_request:{head:{sha:'b'.repeat(40),ref:qaEnv.GITHUB_HEAD_REF,repo:{id:1305110795}},base:{sha:'08d036d9181660527096d81b0b5ec61491e495d5',ref:'main',repo:{id:1305110795}}}};
test('actual PR qualification has distinct event identity and cannot enter production test mode',()=>{
 assert.equal(assertBrowserQualificationHost(qaEnv,sha,qaEvent),true);
 assert.throws(()=>assertInstallerBrowserHost(qaEnv,sha));
 assert.throws(()=>assertBrowserQualificationHost(env,sha,qaEvent));
 for(const mode of ['prepare','test']){
  const args=browserDockerArgs({...mount,env:qaEnv,mode,qualification:true,eventData:qaEvent}),s=args.join(' ');
  assert.match(s,/verify-installer-browser-image.mjs --qualification/);
  assert.match(s,/node scripts\/prepare-browser-runtimes.mjs$/);
  for(const name of ['GH_TOKEN=','GITHUB_TOKEN=','must-not-cross','--privileged','docker.sock','npm run test:regressions','VITE_'])assert.ok(!s.includes(name),name);
  assert.equal(args.filter(x=>x==='--mount').length,3);
  assert.equal(assertInstallerBrowserImage({...context,env:qaEnv,qualification:true,event:qaEvent}).image,IMAGE);
 }
});
for(const [field,value] of [['GITHUB_EVENT_NAME','workflow_dispatch'],['GITHUB_BASE_REF','other'],['GITHUB_WORKFLOW_SHA','b'.repeat(40)],['GITHUB_HEAD_REF','codex/other'],['GITHUB_JOB','verify_heavy'],['GITHUB_REF','refs/pull/1206/merge']])test('qualification rejects '+field,()=>assert.throws(()=>assertBrowserQualificationHost({...qaEnv,[field]:value},sha,qaEvent)));
test('qualification rejects foreign source repository or different failed base',()=>{
 for(const bad of [{...qaEvent,number:1206},{...qaEvent,pull_request:{...qaEvent.pull_request,base:{...qaEvent.pull_request.base,sha:'a'.repeat(40)}}},{...qaEvent,pull_request:{...qaEvent.pull_request,head:{...qaEvent.pull_request.head,repo:{id:7}}}}])assert.throws(()=>assertBrowserQualificationHost(qaEnv,sha,bad));
});

test('timing observation stays diagnostic-only and binds real host identity',()=>{
 const root=mkdtempSync(join(tmpdir(),'mid-isolation-proof-')),runtime=join(root,'runtime'),host=join(root,'host'),reportDir=join(runtime,'mid-regression-proof');
 try{
  mkdirSync(runtime);mkdirSync(host);mkdirSync(reportDir);
  const names=['test-favorite-selection-browser-0985189.mjs','test-forecast-display-persistence-0985166.mjs','test-fourteen-css-lazy-0985339.mjs','test-ensemble-plot-browser-0952.mjs'];
  const report={schema:1,eventSha:sha,shard:'heavy-browser-state',mapGroup:'',tests:4,failures:0,elapsedMs:4,timings:names.map(name=>({name,ms:1}))};
  const base={schema:'mid.regression-execution-observation.v1',signatureVerified:false,reuseAuthorized:false,releaseAuthorized:false};
  const observed={...base,state:'EXECUTION_OBSERVED',phase:'installer',runId:Number(env.GITHUB_RUN_ID),attempt:1,eventSha:sha,workflowSha:env.GITHUB_WORKFLOW_SHA,jobKey:'verify_heavy',shard:report.shard,mapGroup:report.mapGroup,checkoutSha:sha,executionPlanSha256:'c'.repeat(64),results:names.map(name=>({name,sha256:'c'.repeat(64),exitCode:0}))};
  const hold={...base,state:'HOLD_INCOMPLETE_OR_CHANGED_EXECUTION'};
  const file=join(reportDir,'timings.json');
  function transfer(value,hostEnv=env,success=true){writeFileSync(file,JSON.stringify(value));return copyBrowserTiming(runtime,host,sha,success,hostEnv)}
  for(const valid of [report,{...report,executionObservation:observed},{...report,executionObservation:hold}]){
   const destination=transfer(valid);assert.equal(readFileSync(join(destination,'timings.json'),'utf8'),JSON.stringify(valid));
  }
  assert.ok(transfer({...report,failures:1,executionObservation:{...observed,results:observed.results.map((r,n)=>n? r:{...r,exitCode:1})}},env,false));
  const invalid=[
   {...report,schema:999},{...report,releaseAuthorized:true},{...report,executionObservation:null},
   ...Object.entries({schema:999,state:'UNKNOWN',signatureVerified:true,reuseAuthorized:true,releaseAuthorized:true,runId:2,attempt:2,eventSha:'b'.repeat(40),checkoutSha:'b'.repeat(40),workflowSha:'b'.repeat(40),phase:'source',jobKey:'ab_regression',shard:'heavy-native-map',mapGroup:'1/3',executionPlanSha256:'bad',results:observed.results.slice(1),foreign:true}).map(([key,value])=>({...report,executionObservation:{...observed,[key]:value}})),
   {...report,executionObservation:{...observed,results:observed.results.map((r,n)=>n?r:{...r,exitCode:1})}},
   {...report,executionObservation:{...observed,results:observed.results.map((r,n)=>n?r:{...r,sha256:'forged'})}},
   {...report,executionObservation:{...hold,runId:1}},
   {...report,executionObservation:{...hold,releaseAuthorized:true}}
  ];
  for(const bad of invalid)assert.throws(()=>transfer(bad),JSON.stringify(bad));
  for(const hostEnv of [{...env,GITHUB_RUN_ID:'0'},{...env,GITHUB_RUN_ATTEMPT:'01'},{...env,GITHUB_WORKFLOW_SHA:'bad'}])assert.throws(()=>transfer({...report,executionObservation:observed},hostEnv));
  assert.equal(readdirSync(host).length,4,'no host artifact from rejected report');
 }finally{rmSync(root,{recursive:true,force:true});}
});

test('observed native #1211 recovery is separately bound to its exact PR, base, branch and read-only job',()=>{
 const nextEnv={...qaEnv,GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/build-parity-qualification.yml@refs/pull/1211/merge',GITHUB_REF:'refs/pull/1211/merge',GITHUB_HEAD_REF:'codex/v0.9.85.616-native-signer-predeploy-recovery'};
 const nextEvent={...qaEvent,number:1211,pull_request:{...qaEvent.pull_request,head:{...qaEvent.pull_request.head,ref:nextEnv.GITHUB_HEAD_REF},base:{...qaEvent.pull_request.base,sha:'ac7368c82179ddd42027bf787d0705c14f22fe48'}}};
 assert.equal(assertBrowserQualificationHost(nextEnv,sha,nextEvent),true);
 assert.throws(()=>assertInstallerBrowserHost(nextEnv,sha));
 assert.throws(()=>assertBrowserQualificationHost(qaEnv,sha,nextEvent));
 assert.throws(()=>assertBrowserQualificationHost(nextEnv,sha,qaEvent));
 for(const field of ['GITHUB_REF','GITHUB_WORKFLOW_REF','GITHUB_HEAD_REF','GITHUB_JOB','GITHUB_WORKFLOW_SHA'])assert.throws(()=>assertBrowserQualificationHost({...nextEnv,[field]:qaEnv[field]===nextEnv[field]?'different':qaEnv[field]},sha,nextEvent));
 for(const bad of [{...nextEvent,number:1212},{...nextEvent,pull_request:{...nextEvent.pull_request,base:qaEvent.pull_request.base}},{...nextEvent,pull_request:{...nextEvent.pull_request,head:qaEvent.pull_request.head}}])assert.throws(()=>assertBrowserQualificationHost(nextEnv,sha,bad));
 for(const mode of ['prepare','test']){
  const args=browserDockerArgs({...mount,env:nextEnv,mode,qualification:true,eventData:nextEvent}).join(' ');
  assert.match(args,/verify-installer-browser-image.mjs --qualification/);
  assert.doesNotMatch(args,/GH_TOKEN=|GITHUB_TOKEN=|must-not-cross|--privileged|docker.sock|npm run test:regressions|VITE_/);
  assert.equal(assertInstallerBrowserImage({...context,env:nextEnv,qualification:true,event:nextEvent}).image,IMAGE);
 }
});

const sourceEnv={...env,GITHUB_EVENT_NAME:'pull_request',GITHUB_JOB:'heavy_regressions',GITHUB_REF:'refs/pull/1211/merge',GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/chatgpt-pr-gate.yml@refs/pull/1211/merge',GITHUB_HEAD_REF:'codex/v0.9.85.616-native-signer-predeploy-recovery',GITHUB_BASE_REF:'main',MID_REGRESSION_JOBS:'1'};
const sourceRepo={id:1305110795,full_name:'MeteoMartini/MID'};
const sourceEvent={number:1211,repository:sourceRepo,pull_request:{number:1211,draft:false,base:{ref:'main',sha:'b'.repeat(40),repo:sourceRepo},head:{ref:sourceEnv.GITHUB_HEAD_REF,sha:'c'.repeat(40),repo:sourceRepo}}};
test('Source uses exact native non-Draft synthetic event, not installer or A/B authority',()=>{
 assert.ok(assertSourceBrowserHost(sourceEnv,sha,sourceEvent));
 assert.equal(assertInstallerBrowserImage({...context,env:sourceEnv,source:true,event:sourceEvent}).image,IMAGE);
 const parents='tree '+sha+'\nparent '+sourceEvent.pull_request.base.sha+'\nparent '+sourceEvent.pull_request.head.sha+'\n\nmessage';
 assert.doesNotThrow(()=>assertSourceBrowserParents(parents,sourceEvent));
 assert.throws(()=>assertSourceBrowserParents(parents.replace('b'.repeat(40),'d'.repeat(40)),sourceEvent));
 for(const change of [{GITHUB_JOB:'verify_heavy'},{GITHUB_WORKFLOW_SHA:'b'.repeat(40)},{GITHUB_REF:'refs/pull/1212/merge'},{GITHUB_HEAD_REF:'other/x'},{GITHUB_BASE_REF:'other'}])assert.throws(()=>assertSourceBrowserHost({...sourceEnv,...change},sha,sourceEvent));
 for(const mutate of [e=>e.pull_request.draft=true,e=>e.pull_request.number=1212,e=>e.pull_request.head.repo.id=1,e=>e.pull_request.head.sha=sha,e=>e.repository.full_name='other/repo']){const e=structuredClone(sourceEvent);mutate(e);assert.throws(()=>assertSourceBrowserHost(sourceEnv,sha,e));}
 assert.throws(()=>assertInstallerBrowserHost(sourceEnv,sha));assert.throws(()=>assertBrowserQualificationHost(sourceEnv,sha,sourceEvent));
 for(const mode of ['prepare','test']){
  const args=browserDockerArgs({...mount,env:sourceEnv,mode,source:true,eventData:sourceEvent}),str=args.join(' ');
  assert.match(str,/verify-installer-browser-image.mjs --source/);assert.match(str,/MID_REGRESSION_JOBS=1/);
  assert.match(str,mode==='prepare'?/node scripts\/prepare-browser-runtimes.mjs$/:/npm run test:regressions$/);
  for(const name of ['GH_TOKEN=','GITHUB_TOKEN=','must-not-cross','--privileged','docker.sock'])assert.ok(!str.includes(name));
  assert.equal(args.filter(x=>x==='--mount').length,3);
  assert.match(str,mode==='prepare'?/target=\/home\/runner\/work\/MID\/MID,readonly/:/checkout,target=\/home\/runner\/work\/MID\/MID/);
 }
 assert.throws(()=>browserDockerArgs({...mount,env:{...sourceEnv,MID_REGRESSION_JOBS:'2'},mode:'test',source:true,eventData:sourceEvent}));
});
test('Source copies only all seven original UTCI artifacts byte-for-byte, exact native identity and coverage',()=>{
 const root=mkdtempSync(join(tmpdir(),'mid-source-proof-')),copy=join(root,'copy'),workspace=join(root,'host'),from=join(copy,'artifacts','shortterm-utci-browser');
 const names=['results.json',...['390-dark-next','1024-light-classic'].flatMap(x=>['utci','provider','missing'].map(y=>'shortterm-'+x+'-'+y+'.png'))];
 const report={schema:'mid.shortterm-utci-browser-results.v1',head:sha,sourceHead:sourceEvent.pull_request.head.sha,eventSha:sha,provenance:{kind:'github-pr-synthetic-merge',eventName:'pull_request',signatureVerified:false,reuseAuthorized:false,releaseAuthorized:false},profiles:24,scenarios:168};
 try{
  mkdirSync(from,{recursive:true});mkdirSync(workspace);
  const parent=join(workspace,'artifacts');assert.equal(existsSync(parent),false);
  assert.throws(()=>copySourceBrowserArtifacts(copy,workspace,sourceEnv,sourceEvent,true));
  assert.equal(copySourceBrowserArtifacts(copy,workspace,sourceEnv,sourceEvent,false),null);
  const bytes=Buffer.from(JSON.stringify(report)),png=Buffer.from([137,80,78,71,13,10,26,10,0]);
  for(const n of names)writeFileSync(join(from,n),n==='results.json'?bytes:png);
  for(const modify of [r=>r.head='d'.repeat(40),r=>r.sourceHead=sha,r=>r.eventSha='d'.repeat(40),r=>r.profiles=23,r=>r.scenarios=167,r=>r.provenance.releaseAuthorized=true]){
   const r=structuredClone(report);modify(r);writeFileSync(join(from,'results.json'),JSON.stringify(r));assert.throws(()=>copySourceBrowserArtifacts(copy,workspace,sourceEnv,sourceEvent,true));
  }
  writeFileSync(join(from,'results.json'),bytes);
  writeFileSync(join(from,'extra'),png);assert.throws(()=>copySourceBrowserArtifacts(copy,workspace,sourceEnv,sourceEvent,true));rmSync(join(from,'extra'));
  writeFileSync(join(from,names[1]),'bad');assert.throws(()=>copySourceBrowserArtifacts(copy,workspace,sourceEnv,sourceEvent,true));rmSync(join(from,names[1]));
  symlinkSync(join(from,names[2]),join(from,names[1]));assert.throws(()=>copySourceBrowserArtifacts(copy,workspace,sourceEnv,sourceEvent,true));rmSync(join(from,names[1]));writeFileSync(join(from,names[1]),png);
  // A real fresh Actions checkout has no artifacts/ directory. Invalid evidence must not create one.
  assert.equal(existsSync(parent),false);
  const to=copySourceBrowserArtifacts(copy,workspace,sourceEnv,sourceEvent,true);
  assert.equal(lstatSync(parent).mode&0o777,0o700);
  assert.deepEqual(readdirSync(to).sort(),names.sort());for(const n of names)assert.deepEqual(readFileSync(join(to,n)),readFileSync(join(from,n)));
  assert.throws(()=>copySourceBrowserArtifacts(copy,workspace,sourceEnv,sourceEvent,true));
  rmSync(to,{recursive:true});
  assert.equal(copySourceBrowserArtifacts(copy,workspace,sourceEnv,sourceEvent,true),to);
  rmSync(parent,{recursive:true});
  const foreign=join(root,'foreign');mkdirSync(foreign);symlinkSync(foreign,parent);
  assert.throws(()=>copySourceBrowserArtifacts(copy,workspace,sourceEnv,sourceEvent,true));
  assert.deepEqual(readdirSync(foreign),[]);rmSync(parent);
  writeFileSync(parent,'not a directory');
  assert.throws(()=>copySourceBrowserArtifacts(copy,workspace,sourceEnv,sourceEvent,true));
  assert.equal(readFileSync(parent,'utf8'),'not a directory');
 }finally{rmSync(root,{recursive:true,force:true})}
});
test('Source workflow exact mirror and only the browser preparation and execution path changes',()=>{
 const active=read('.github/workflows/chatgpt-pr-gate.yml');assert.deepEqual(active,read('ci/github/workflows/chatgpt-pr-gate.yml'));
 const s=active.toString(),a=s.indexOf('\n  heavy_regressions:\n'),b=s.indexOf('\n  validate_source:\n');assert.ok(a>0&&b>a);
 const heavy=s.slice(a,b);
 const old=heavy.replace('      packages: read\n      attestations: read\n','').replace('        env:\n          GH_TOKEN: ${{ github.token }}\n          MID_REGRESSION_SHARD: ${{ matrix.shard }}\n          MID_MAP_QA_SHARD: ${{ matrix.map_group }}\n        run: node scripts/run-installer-browser-state.mjs source-prepare','        run: node scripts/prepare-browser-runtimes.mjs').replace('        run: |\n          if [ "$MID_REGRESSION_SHARD" = \'heavy-browser-state\' ]; then\n            node scripts/run-installer-browser-state.mjs source-test\n          else\n            npm run test:regressions\n          fi','        run: npm run test:regressions');
 // The third agent namespace is the only other reviewed delta: exactly one
 // added operand in each of the six existing job admissions.
 // 25 Dec 2026: the second, identical run of the original DWD probe left source_core.
 const zone=" || startsWith(github.head_ref, 'claude/')",projected=s.slice(0,a)+old+s.slice(b);assert.equal(projected.split(zone).length-1,6);
 assert.equal(blob(Buffer.from(projected.replaceAll(zone,'').replaceAll('node-version: 24.24.0','node-version: 22.23.5'))),'b30fba429a7081bdddc20f6a1f162054a6cca8e3');
});
