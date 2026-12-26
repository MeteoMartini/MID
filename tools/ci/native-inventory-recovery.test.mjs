import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {inventoryIncident as i,inventoryRecoveryPaths as paths,inventoryOriginalJobs,readInventoryRecoveryPin,qualifyInventoryRecovery} from './native-inventory-recovery.mjs';
const repo={id:1305110795,full_name:'MeteoMartini/MID'},head='a'.repeat(40),tree='b'.repeat(40),synthetic='c'.repeat(40),rootSha='d'.repeat(40),blob='e'.repeat(40);
const legacyIncident=i,legacyPaths=paths,legacyJobs=inventoryOriginalJobs;
function content(value,path){const b=Buffer.from(JSON.stringify(value));return{type:'file',path,size:b.length,encoding:'base64',sha:createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),content:b.toString('base64')};}
function fixture(i=legacyIncident,paths=legacyPaths,inventoryOriginalJobs=legacyJobs,profileClaims){
 const pin={schema:'mid.worker-recovery-candidate.v1',pr:i.pr,baseSha:i.main,stableSha:i.stable,headSha:head,treeSha:tree,files:paths.map(path=>({path,sha:blob}))};
 const jobs=inventoryOriginalJobs.map(j=>({...j,status:'completed',run_id:i.installer,run_attempt:1,head_sha:i.main,steps:j.conclusion==='failure'?[{number:12,name:'Signierten Installer-Build vor Regressionen unabhängig prüfen',status:'completed',conclusion:'failure'},{number:13,name:'Regressionen ausführen',status:'completed',conclusion:'skipped'}]:[]}));
 const downstream=['Vollständig geprüften Release sammeln und committen','Geprüften MID-Worker sicher automatisch veröffentlichen','GitHub-Pages-Artefakt parallel vorbereiten','MID auf GitHub Pages veröffentlichen · Versuch 1','Pages-Retry abkühlen · 1','MID auf GitHub Pages veröffentlichen · Versuch 2','Pages-Retry abkühlen · 2','MID auf GitHub Pages veröffentlichen · Versuch 3','Erfolgreichen Pages-/Worker-Release finalisieren','SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren'];
 jobs.push(...downstream.map((name,n)=>({id:9000+n,name,status:'completed',conclusion:'skipped',steps:[],run_id:i.installer,run_attempt:1,head_sha:i.main})));
 const run=(id,path,sha,event,conclusion)=>({id,path,head_sha:sha,event,conclusion,status:'completed',run_attempt:1,repository:repo,head_repository:repo});
 const data={
 'branches/main':{name:'main',protected:true,commit:{sha:i.main}},'branches/mid-stable':{name:'mid-stable',protected:true,commit:{sha:i.stable}},
 ['pulls/'+i.pr]:{number:i.pr,state:'open',merged:false,draft:true,head:{sha:head,ref:i.branch,repo},base:{sha:i.main,ref:'main',repo},merge_commit_sha:synthetic,commits:1,changed_files:paths.length},
 ['git/commits/'+head]:{sha:head,tree:{sha:tree},parents:[{sha:i.main}]},['git/commits/'+synthetic]:{sha:synthetic,tree:{sha:tree},parents:[{sha:i.main},{sha:head}]},['git/commits/'+i.main]:{sha:i.main,tree:{sha:i.tree},parents:[{sha:i.stable}]},
 ['pulls/'+i.originalPr]:{number:i.originalPr,merged:true,merge_commit_sha:i.main,head:{sha:i.originalHead,repo},base:{sha:i.stable,repo},merged_by:{id:333327823}},
 ['pulls/'+i.pr+'/files?per_page=100']:pin.files.map(f=>({filename:f.path,sha:f.sha,status:'modified'})),
 ['compare/'+i.main+'...'+head+'?per_page=100&page=1']:{status:'ahead',base_commit:{sha:i.main},merge_base_commit:{sha:i.main},behind_by:0,ahead_by:1,total_commits:1,commits:[{sha:head,parents:[{sha:i.main}]}],files:pin.files.map(f=>({filename:f.path}))},
 ['actions/runs/'+i.installer]:run(i.installer,'.github/workflows/install-mid.yml',i.main,'workflow_dispatch','failure'),
 ['actions/runs/'+i.installer+'/attempts/1/jobs?per_page=100']:{total_count:23,jobs},
 ['actions/runs/'+i.publisher]:run(i.publisher,'.github/workflows/agent-source-release.yml',i.stable,'workflow_run','success'),
 ['actions/runs/'+i.source]:run(i.source,'.github/workflows/chatgpt-pr-gate.yml',i.originalHead,'pull_request','success'),
 ['branches/'+i.rootBranch]:{name:i.rootBranch,protected:true,commit:{sha:rootSha}},
 'rulesets/28641040':{id:28641040,name:'MID Protected Recovery Root',target:'branch',source:repo.full_name,source_type:'Repository',enforcement:'active',conditions:{ref_name:{exclude:[],include:['refs/heads/'+i.rootBranch]}},rules:[{type:'update'},{type:'deletion'},{type:'non_fast_forward'}],bypass_actors:[{actor_id:75040651,actor_type:'User',bypass_mode:'always'}]},
 ['contents/MID_RELEASE_TARGET.json?ref='+head]:content({fromVersion:i.baseVersion,toVersion:i.version,requireSourceOfTruth:true},'MID_RELEASE_TARGET.json')
 };
 const key='contents/tools/recovery/worker-candidate-pins.json?ref='+rootSha;
 const setPin=p=>data[key]=content({[i.version==='2026.12.26.2'?'claimName2':i.version==='0.9.85.694'?'pagesBaseline694':i.version==='0.9.85.666'?'cssCheckpoint666':i.version==='0.9.85.663'?'runStatus663':i.version==='0.9.85.662'?'dispatchHold662':i.pr===1308?'mapBudget656':i.pr===1286?'inventory649':i.pr===1258?'inventory634':'inventory623']:p},'tools/recovery/worker-candidate-pins.json');setPin(pin);
 const claims=profileClaims??[["refs/tags/mid-cd-claims/v0.9.85.622/e704d173af633ce0464935a3e9f0d7a3b6dac53ac3e6a28a016b338161a938b0","e0d21587403f10ed9f67d288a398708a15cd129f","4da0832f6d341a9bf1cdba8609dcf317a4027bcc","1ebd8290ff6b18d8e7dcd8872662ec2ca0b98272"],["refs/tags/mid-cd-claims/installer-dispatch/dae25b1ca023be3ca849c00739aa64b8e521fce9e2af59f48f43702c0edbe221","649bab3e1b3f4a740f8dd2776907d9c5b123c2de","8d6421155ac2abccd4d91b953c5f69eede736a46","53dda63950427c8ac2648e1ffe8dd9519be8c0e9"]];
 for(const [ref,commit,parent,b]of claims){data['git/ref/'+ref.slice(5)]={ref,object:{type:'commit',sha:commit}};data['commits/'+commit]={sha:commit,parents:[{sha:parent}],author:{id:333327823,type:'Bot',login:'mid-release-bot-meteomartini[bot]'},commit:{verification:{verified:true,reason:'valid'}},files:[{filename:'.mid/cd-claim.json',sha:b}]};}
 let count=0;const get=async p=>{count++;assert.ok(Object.hasOwn(data,p),'Unexpected GET '+p);return structuredClone(data[p]);};
 return {data,jobs,pin,setPin,claims,options:{get,head,synthetic,prNumber:i.pr,event:'pull_request'},count:()=>count};
}
test('exact .623 predeploy inventory incident requires independent owner pins and two complete original observations',async()=>{
 const f=fixture(),r=await qualifyInventoryRecovery(f.options);assert.equal(r.qualificationOnly,true);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),42);
});
for(const [name,mutate]of [
 ['main drift',f=>f.data['branches/main'].commit.sha=head],['unprotected stable',f=>f.data['branches/mid-stable'].protected=false],
 ['foreign candidate',f=>f.data['pulls/'+i.pr].head.repo={id:7,full_name:'foreign/MID'}],['wrong branch',f=>f.data['pulls/'+i.pr].head.ref='chatgpt/unrelated'],
 ['changed synthetic tree',f=>f.data['git/commits/'+synthetic].tree.sha=head],['wrong original merge parent',f=>f.data['git/commits/'+i.main].parents[0].sha=head],
 ['old root',f=>f.data['branches/'+i.rootBranch].commit.sha=i.previousRoot],['disabled root',f=>f.data['rulesets/28641040'].enforcement='disabled'],['App root bypass',f=>f.data['rulesets/28641040'].bypass_actors.push({actor_id:5059236,actor_type:'Integration',bypass_mode:'always'})],
 ['missing file',f=>f.data['pulls/'+i.pr+'/files?per_page=100'].pop()],['different pinned blob',f=>f.data['pulls/'+i.pr+'/files?per_page=100'][0].sha=head],
 ['wrong owner head',f=>{f.pin.headSha=tree;f.setPin(f.pin);}],['extra owner path',f=>{f.pin.files.push({path:'unrelated',sha:blob});f.setPin(f.pin);}],
 ['renamed source',f=>f.data['pulls/'+i.pr+'/files?per_page=100'][0].previous_filename='other'],
 ['retried original installer',f=>f.data['actions/runs/'+i.installer].run_attempt=2],['successful original installer',f=>f.data['actions/runs/'+i.installer].conclusion='success'],
 ['incomplete original jobs',f=>f.data['actions/runs/'+i.installer+'/attempts/1/jobs?per_page=100'].total_count=24],
 ['different failed consumer',f=>f.jobs.find(j=>j.id===154440755495).name='other'],['failed signer',f=>f.jobs.find(j=>j.id===154440491185).conclusion='failure'],
 ['other regression failed',f=>f.jobs.find(j=>j.id===154440755668).conclusion='failure'],['different failure phase',f=>f.jobs.find(j=>j.id===154440755495).steps[0].name='Regressionen ausführen'],
 ['tests started after failure',f=>f.jobs.find(j=>j.id===154440755495).steps[1].conclusion='success'],['deployment started',f=>f.jobs.at(-1).conclusion='success'],
 ['deployment partial steps',f=>f.jobs.at(-1).steps.push({name:'attempt',conclusion:'skipped'})],
 ['malformed target',f=>f.data['contents/MID_RELEASE_TARGET.json?ref='+head]=content({schema:1,fromVersion:i.baseVersion,toVersion:i.version,requireSourceOfTruth:true},'MID_RELEASE_TARGET.json')],
 ['old Source failure',f=>f.data['actions/runs/'+i.source].conclusion='failure'],['changed source claim',f=>f.data['git/ref/'+f.claims[0][0].slice(5)].object.sha=head],
 ['unsigned dispatch claim',f=>f.data['commits/'+f.claims[1][1]].commit.verification.verified=false]
])test('inventory recovery denies '+name,async()=>{const f=fixture();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});
test('second observation catches mutable ref drift; foreign invocation has zero GETs',async()=>{
 const f=fixture(),get=f.options.get;let reads=0;f.options.get=p=>{if(p==='branches/main'&&++reads===2)f.data[p].commit.sha=head;return get(p);};await assert.rejects(qualifyInventoryRecovery(f.options),/DRIFT|REFS/);
 for(const patch of [{prNumber:1232},{event:'workflow_dispatch'},{head:'bad'}]){const x=fixture();await assert.rejects(qualifyInventoryRecovery({...x.options,...patch}));assert.equal(x.count(),0);}
});

test('read-only GitHub ruleset response may omit write-protected bypass actors, while visible contradictory actors still fail',async()=>{
 const f=fixture();delete f.data['rulesets/28641040'].bypass_actors;
 const observed=await qualifyInventoryRecovery(f.options);assert.equal(observed.qualificationOnly,true);assert.equal(observed.releaseAuthorized,false);assert.equal(observed.writeAuthorized,false);
 for(const actors of [null,[],[{actor_id:5059236,actor_type:'Integration',bypass_mode:'always'}]]){
  const bad=fixture();bad.data['rulesets/28641040'].bypass_actors=actors;await assert.rejects(qualifyInventoryRecovery(bad.options),/ROOT_POLICY/);
 }
});

import {inventory634Incident as i634,inventory634Paths as paths634,inventory634OriginalJobs as jobs634,inventory634Claims as claims634} from './native-inventory-recovery.mjs';
function fixture634(){const f=fixture(i634,paths634,jobs634,claims634);const j=f.jobs.find(j=>j.conclusion==='failure');j.steps=[{number:12,name:'Signierten Installer-Build vor Regressionen unabhängig prüfen',status:'completed',conclusion:'failure'},{number:13,name:'Unveränderliche Consumerquittung übertragen',status:'completed',conclusion:'skipped'},{number:14,name:'Disjunkten Core-Regressionsanteil ohne Testsprung prüfen',status:'completed',conclusion:'skipped'}];return f;}
test('exact .634 qualification double-reads the new incident without granting writes or release',async()=>{const f=fixture634(),r=await qualifyInventoryRecovery(f.options);assert.equal(r.qualificationOnly,true);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),42);});
for(const [name,mutate] of [
 ['main drift',f=>f.data['branches/main'].commit.sha=head],
 ['old .623 root',f=>f.data['branches/'+i634.rootBranch].commit.sha=i634.previousRoot],
 ['missing owner pin',f=>f.setPin(undefined)],
 ['old pin namespace',f=>{f.data['contents/tools/recovery/worker-candidate-pins.json?ref='+rootSha]=content({inventory623:f.pin},'tools/recovery/worker-candidate-pins.json');}],
 ['wrong head pin',f=>{f.pin.headSha=tree;f.setPin(f.pin);}],
 ['extra file pin',f=>{f.pin.files.push({path:'src/App.tsx',sha:blob});f.setPin(f.pin);}],
 ['incomplete original jobs',f=>f.jobs.pop()],
 ['original attempt replay',f=>f.data['actions/runs/'+i634.installer].run_attempt=2],
 ['failed signer',f=>f.jobs.find(j=>j.id===155303685784).conclusion='failure'],
 ['different consumer',f=>f.jobs.find(j=>j.id===155303946691).name='Release-Core-Regression · core-1/4'],
 ['regression started',f=>f.jobs.find(j=>j.id===155303946691).steps[2].conclusion='success'],
 ['receipt started',f=>f.jobs.find(j=>j.id===155303946691).steps[1].conclusion='success'],
 ['missing regression evidence',f=>f.jobs.find(j=>j.id===155303946691).steps.pop()],
 ['deployment started',f=>f.jobs.at(-1).conclusion='success'],
 ['foreign candidate',f=>f.data['pulls/'+i634.pr].head.repo={id:1,full_name:'foreign/MID'}],
 ['renamed candidate',f=>f.data['pulls/'+i634.pr].head.ref='codex/unrelated'],
 ['original Source changed',f=>f.data['actions/runs/'+i634.source].conclusion='failure'],
 ['original claim changed',f=>f.data['git/ref/'+claims634[0][0].slice(5)].object.sha=head],
 ['unsigned dispatch',f=>f.data['commits/'+claims634[1][1]].commit.verification.verified=false]
])test('.634 qualification rejects '+name,async()=>{const f=fixture634();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});
test('.634 rejects drift between observations and manual/foreign invocation before reads',async()=>{const f=fixture634(),get=f.options.get;let reads=0;f.options.get=p=>{if(p==='branches/main'&&++reads===2)f.data[p].commit.sha=head;return get(p);};await assert.rejects(qualifyInventoryRecovery(f.options),/REFS|DRIFT/);for(const patch of [{prNumber:1259},{event:'workflow_dispatch'},{head:'bad'}]){const x=fixture634();await assert.rejects(qualifyInventoryRecovery({...x.options,...patch}));assert.equal(x.count(),0);}});

import {inventory649Incident as i649,inventory649Paths as paths649,inventory649OriginalJobs as jobs649,inventory649Claims as claims649} from './native-inventory-recovery.mjs';
function fixture649(){const f=fixture(i649,paths649,jobs649,claims649);const j=f.jobs.find(j=>j.conclusion==='failure');j.steps=[{number:12,name:'Signierten Installer-Build vor Regressionen unabhängig prüfen',status:'completed',conclusion:'failure'},{number:13,name:'Unveränderliche Consumerquittung übertragen',status:'completed',conclusion:'skipped'},{number:14,name:'Disjunkten Core-Regressionsanteil ohne Testsprung prüfen',status:'completed',conclusion:'skipped'}];return f;}
test('exact .649 qualification double-reads the new incident without granting writes or release',async()=>{const f=fixture649(),r=await qualifyInventoryRecovery(f.options);assert.equal(r.qualificationOnly,true);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),42);});
for(const [name,mutate] of [
 ['main drift',f=>f.data['branches/main'].commit.sha=head],
 ['old .623 root',f=>f.data['branches/'+i649.rootBranch].commit.sha=i649.previousRoot],
 ['missing owner pin',f=>f.setPin(undefined)],
 ['old pin namespace',f=>{f.data['contents/tools/recovery/worker-candidate-pins.json?ref='+rootSha]=content({inventory623:f.pin},'tools/recovery/worker-candidate-pins.json');}],
 ['wrong head pin',f=>{f.pin.headSha=tree;f.setPin(f.pin);}],
 ['extra file pin',f=>{f.pin.files.push({path:'src/App.tsx',sha:blob});f.setPin(f.pin);}],
 ['incomplete original jobs',f=>f.jobs.pop()],
 ['original attempt replay',f=>f.data['actions/runs/'+i649.installer].run_attempt=2],
 ['failed signer',f=>f.jobs.find(j=>j.id===156426025989).conclusion='failure'],
 ['different consumer',f=>f.jobs.find(j=>j.id===156426148131).name='Release-Core-Regression · core-1/4'],
 ['regression started',f=>f.jobs.find(j=>j.id===156426148131).steps[2].conclusion='success'],
 ['receipt started',f=>f.jobs.find(j=>j.id===156426148131).steps[1].conclusion='success'],
 ['missing regression evidence',f=>f.jobs.find(j=>j.id===156426148131).steps.pop()],
 ['deployment started',f=>f.jobs.at(-1).conclusion='success'],
 ['foreign candidate',f=>f.data['pulls/'+i649.pr].head.repo={id:1,full_name:'foreign/MID'}],
 ['renamed candidate',f=>f.data['pulls/'+i649.pr].head.ref='codex/unrelated'],
 ['original Source changed',f=>f.data['actions/runs/'+i649.source].conclusion='failure'],
 ['original claim changed',f=>f.data['git/ref/'+claims649[0][0].slice(5)].object.sha=head],
 ['unsigned dispatch',f=>f.data['commits/'+claims649[1][1]].commit.verification.verified=false]
])test('.649 qualification rejects '+name,async()=>{const f=fixture649();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});
test('.649 rejects drift between observations and manual/foreign invocation before reads',async()=>{const f=fixture649(),get=f.options.get;let reads=0;f.options.get=p=>{if(p==='branches/main'&&++reads===2)f.data[p].commit.sha=head;return get(p);};await assert.rejects(qualifyInventoryRecovery(f.options),/REFS|DRIFT/);for(const patch of [{prNumber:1287},{event:'workflow_dispatch'},{head:'bad'}]){const x=fixture649();await assert.rejects(qualifyInventoryRecovery({...x.options,...patch}));assert.equal(x.count(),0);}});

import {mapBudget656Incident as i656,mapBudget656Paths as paths656,mapBudget656OriginalJobs as jobs656,mapBudget656Claims as claims656} from './native-inventory-recovery.mjs';
function fixture656(){
 const f=fixture(i656,paths656,jobs656,claims656);
 for(const j of f.jobs.filter(j=>/^(?:Release-Core-Regression|Release-Heavy) ·/.test(j.name))){
  j.steps=[{number:11,name:'Signierten Installer-Build vor Regressionen unabhängig prüfen',status:'completed',conclusion:'success'},
   {number:12,name:'Unveränderliche Consumerquittung übertragen',status:'completed',conclusion:'success'},
   {number:13,name:j.id===157036114733?'Vollständigen Heavy-Anteil des gleichen Releases prüfen':'Originale Regressionen ausführen',status:'completed',conclusion:j.conclusion}];
 }
 return f;
}
test('.656 map-budget incident double-reads the owner pin, all 23 original jobs and both signed consumed claims without write authority',async()=>{
 const f=fixture656(),r=await qualifyInventoryRecovery(f.options);
 assert.equal(r.main,i656.main);assert.equal(r.stable,i656.stable);assert.equal(r.qualificationOnly,true);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),42);
});
for(const [name,mutate] of [
 ['stale Stable',f=>f.data['branches/mid-stable'].commit.sha=head],
 ['unqualified root',f=>f.data['branches/'+i656.rootBranch].commit.sha=i656.previousRoot],
 ['missing owner pin',f=>f.setPin(undefined)],
 ['wrong pinned head',f=>{f.pin.headSha=tree;f.setPin(f.pin);}],
 ['extra product path',f=>{f.pin.files.push({path:'src/App.tsx',sha:blob});f.setPin(f.pin);}],
 ['missing original job',f=>f.jobs.pop()],
 ['retried original Installer',f=>f.data['actions/runs/'+i656.installer].run_attempt=2],
 ['failed signer',f=>f.jobs.find(j=>j.id===157035886497).conclusion='failure'],
 ['different failed shard',f=>f.jobs.find(j=>j.id===157036114733).name='Release-Heavy · heavy-unified-map · 2/3'],
 ['second regression failure',f=>f.jobs.find(j=>j.id===157036114804).conclusion='failure'],
 ['failed signature consumer',f=>f.jobs.find(j=>j.id===157036114733).steps[0].conclusion='failure'],
 ['skipped receipt',f=>f.jobs.find(j=>j.id===157036114693).steps[1].conclusion='skipped'],
 ['missing receipt',f=>f.jobs.find(j=>j.id===157036114733).steps.splice(1,1)],
 ['different failure phase',f=>f.jobs.find(j=>j.id===157036114733).steps[2].name='other'],
 ['started downstream',f=>f.jobs.at(-1).conclusion='success'],
 ['foreign Source',f=>f.data['actions/runs/'+i656.source].head_repository={id:1}],
 ['unsigned old dispatch',f=>f.data['commits/'+claims656[1][1]].commit.verification.verified=false],
 ['different blob',f=>f.data['pulls/'+i656.pr+'/files?per_page=100'][0].sha=head]
])test('.656 map-budget admission rejects '+name,async()=>{const f=fixture656();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});
test('.656 map-budget admission rejects second-read drift and unrelated PRs before any write',async()=>{
 const f=fixture656(),get=f.options.get;let reads=0;f.options.get=p=>{if(p==='branches/main'&&++reads===2)f.data[p].commit.sha=head;return get(p);};await assert.rejects(qualifyInventoryRecovery(f.options),/REFS|DRIFT/);
 const x=fixture656();await assert.rejects(qualifyInventoryRecovery({...x.options,prNumber:1309}));assert.equal(x.count(),0);
});

import {dispatchHold662Incident as i662,dispatchHold662Paths as paths662,dispatchHold662Claims as claims662} from './native-inventory-recovery.mjs';
const inventory662='actions/workflows/install-mid.yml/runs?head_sha='+i662.main+'&per_page=100';
const jobs662='actions/runs/'+i662.publisher+'/attempts/1/jobs?per_page=100';
function fixture662(){
 const f=fixture(i662,paths662,[],claims662);
 delete f.data['actions/runs/'+i662.installer];delete f.data['actions/runs/'+i662.installer+'/attempts/1/jobs?per_page=100'];
 f.data['actions/runs/'+i662.publisher].conclusion='failure';
 f.data[inventory662]={total_count:0,workflow_runs:[]};
 const step=(number,name,conclusion)=>({number,name,status:'completed',conclusion});
 f.data[jobs662]={total_count:1,jobs:[{id:158666006778,name:'PR mergen, Release-ZIP erzeugen und Installer starten',run_id:i662.publisher,run_attempt:1,head_sha:i662.stable,status:'completed',conclusion:'failure',steps:[
  step(7,'Geprüften Agent-PR automatisch zusammenführen','success'),step(12,'Mergegebundenen Quelltransport auswählen','success'),
  step(13,'Release-ZIP aus dem aktuellen main-Quellstand erzeugen und committen','skipped'),step(15,'Bewährten MID-Installer explizit starten','failure'),step(16,'Validierte Installerquittung sichern','success')]}]};
 return f;
}
test('.662 dispatch hold double-reads owner pin, both signed claims and the proven absence of any installer without write authority',async()=>{
 const f=fixture662(),r=await qualifyInventoryRecovery(f.options);
 assert.equal(i662.installer,null);assert.equal(r.main,i662.main);assert.equal(r.stable,i662.stable);assert.equal(r.qualificationOnly,true);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),42);
});
const only662=f=>f.data[jobs662].jobs[0];
for(const [name,mutate] of [
 ['any existing installer run',f=>f.data[inventory662]={total_count:1,workflow_runs:[{id:9}]}],
 ['hidden installer inventory',f=>f.data[inventory662]={total_count:1,workflow_runs:[]}],
 ['missing installer inventory',f=>f.data[inventory662]={}],
 ['stale Stable',f=>f.data['branches/mid-stable'].commit.sha=head],['moved Main',f=>f.data['branches/main'].commit.sha=head],
 ['previous root',f=>f.data['branches/'+i662.rootBranch].commit.sha=i662.previousRoot],
 ['missing owner pin',f=>f.setPin(undefined)],['wrong pinned head',f=>{f.pin.headSha=tree;f.setPin(f.pin);}],
 ['extra product path',f=>{f.pin.files.push({path:'src/App.tsx',sha:blob});f.setPin(f.pin);}],
 ['successful publisher',f=>f.data['actions/runs/'+i662.publisher].conclusion='success'],
 ['retried publisher',f=>f.data['actions/runs/'+i662.publisher].run_attempt=2],
 ['second publisher job',f=>f.data[jobs662].total_count=2],
 ['different publisher job',f=>only662(f).id=1],
 ['unmerged original',f=>only662(f).steps[0].conclusion='failure'],
 ['different failure phase',f=>{only662(f).steps[1].conclusion='failure';}],
 ['missing failed step',f=>only662(f).steps.splice(3,1)],
 ['legacy package created',f=>only662(f).steps[2].conclusion='success'],
 ['running step',f=>only662(f).steps[4].status='in_progress'],
 ['failed original Source',f=>f.data['actions/runs/'+i662.source].conclusion='failure'],
 ['foreign claim commit',f=>f.data['git/ref/'+claims662[1][0].slice(5)].object.sha=head],
 ['unsigned dispatch claim',f=>f.data['commits/'+claims662[1][1]].commit.verification.verified=false],
 ['changed claim record',f=>f.data['commits/'+claims662[1][1]].files[0].sha=head]
])test('.662 dispatch hold rejects '+name,async()=>{const f=fixture662();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});
test('.662 rejects an installer that appears between both observations, and unrelated PRs before reads',async()=>{
 const f=fixture662(),get=f.options.get;let reads=0;f.options.get=p=>{if(p===inventory662&&++reads===2)f.data[p]={total_count:1,workflow_runs:[{id:9}]};return get(p);};
 await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);assert.equal(reads,2);
 const x=fixture662();await assert.rejects(qualifyInventoryRecovery({...x.options,prNumber:i662.pr+1}));assert.equal(x.count(),0);
});

import {runStatus663Incident as i663,runStatus663Paths as paths663,runStatus663OriginalJobs as jobs663,runStatus663Claims as claims663} from './native-inventory-recovery.mjs';
function fixture663(){
 const f=fixture(i663,paths663,jobs663,claims663);
 for(const j of f.jobs.filter(j=>j.conclusion==='failure')){
  const step=(number,name,conclusion)=>({number,name,status:'completed',conclusion});
  j.steps=[step(11,'Signierten Installer-Build vor Regressionen unabhängig prüfen','failure'),step(12,'Unveränderliche Consumerquittung übertragen','skipped'),step(13,j.name.includes('Heavy')?'Vollständigen Heavy-Anteil des gleichen Releases prüfen':'Disjunkten Core-Regressionsanteil ohne Testsprung prüfen','skipped')];
 }
 return f;
}
const failed663=f=>f.jobs.filter(j=>j.conclusion==='failure');
test('.663 run-status incident double-reads five pre-regression consumer failures without write authority',async()=>{
 const f=fixture663();assert.equal(failed663(f).length,5);const r=await qualifyInventoryRecovery(f.options);
 assert.equal(r.main,i663.main);assert.equal(r.stable,i663.stable);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),42);
});
for(const [name,mutate] of [
 ['stale Stable',f=>f.data['branches/mid-stable'].commit.sha=head],['moved Main',f=>f.data['branches/main'].commit.sha=head],
 ['previous root',f=>f.data['branches/'+i663.rootBranch].commit.sha=i663.previousRoot],['missing owner pin',f=>f.setPin(undefined)],
 ['extra product path',f=>{f.pin.files.push({path:'src/App.tsx',sha:blob});f.setPin(f.pin);}],
 ['retried installer',f=>f.data['actions/runs/'+i663.installer].run_attempt=2],['successful installer',f=>f.data['actions/runs/'+i663.installer].conclusion='success'],
 ['sixth failed consumer',f=>f.jobs.find(j=>j.name.includes('core-1/4')).conclusion='failure'],['only four failures',f=>failed663(f)[0].conclusion='success'],
 ['failed signer',f=>f.jobs.find(j=>j.name==='Installer-Build unabhängig prüfen und signieren').conclusion='failure'],
 ['regression actually ran',f=>failed663(f)[2].steps[2].conclusion='success'],['regression actually failed',f=>failed663(f)[2].steps[2].conclusion='failure'],
 ['receipt already issued',f=>failed663(f)[1].steps[1].conclusion='success'],['missing regression step',f=>failed663(f)[4].steps.pop()],
 ['deployment started',f=>f.jobs.at(-1).conclusion='success'],['failed original Source',f=>f.data['actions/runs/'+i663.source].conclusion='failure'],
 ['failed publisher',f=>f.data['actions/runs/'+i663.publisher].conclusion='failure'],
 ['foreign dispatch claim',f=>f.data['git/ref/'+claims663[1][0].slice(5)].object.sha=head],['unsigned source claim',f=>f.data['commits/'+claims663[0][1]].commit.verification.verified=false]
])test('.663 run-status incident rejects '+name,async()=>{const f=fixture663();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});

import {cssCheckpoint666Incident as i666,cssCheckpoint666Paths as paths666,cssCheckpoint666OriginalJobs as jobs666,cssCheckpoint666Claims as claims666} from './native-inventory-recovery.mjs';
const regression666=j=>j.name.includes('Heavy')?'Vollständigen Heavy-Anteil des gleichen Releases prüfen':'Disjunkten Core-Regressionsanteil ohne Testsprung prüfen';
function fixture666(){
 const f=fixture(i666,paths666,jobs666,claims666),step=(number,name,conclusion)=>({number,name,status:'completed',conclusion});
 for(const j of f.jobs.filter(j=>/^(?:Release-Core-Regression|Release-Heavy) ·/.test(j.name)))j.steps=[step(12,'Signierten Installer-Build vor Regressionen unabhängig prüfen','success'),step(13,'Unveränderliche Consumerquittung übertragen','success'),step(14,regression666(j),j.conclusion)];
 return f;
}
const failed666=f=>f.jobs.find(j=>j.conclusion==='failure'),other666=f=>f.jobs.find(j=>j.name.includes('core-2/4'));
test('.666 checkpoint incident double-reads one regression failure after ten verified consumers without write authority',async()=>{
 const f=fixture666();assert.equal(f.jobs.filter(j=>j.conclusion==='failure').length,1);assert.equal(paths666.some(p=>/^(?:src|\.github|ci|tools\/ruc)\//.test(p)),false);
 const r=await qualifyInventoryRecovery(f.options);assert.equal(r.main,i666.main);assert.equal(r.stable,i666.stable);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),42);
});
for(const [name,mutate] of [
 ['stale Stable',f=>f.data['branches/mid-stable'].commit.sha=head],['moved Main',f=>f.data['branches/main'].commit.sha=head],
 ['previous root',f=>f.data['branches/'+i666.rootBranch].commit.sha=i666.previousRoot],['missing owner pin',f=>f.setPin(undefined)],
 ['extra product path',f=>{f.pin.files.push({path:'src/App.tsx',sha:blob});f.setPin(f.pin);}],
 ['retried installer',f=>f.data['actions/runs/'+i666.installer].run_attempt=2],['successful installer',f=>f.data['actions/runs/'+i666.installer].conclusion='success'],
 ['second failed consumer',f=>other666(f).conclusion='failure'],['failed job became green',f=>failed666(f).conclusion='success'],
 ['failed signer',f=>f.jobs.find(j=>j.name==='Installer-Build unabhängig prüfen und signieren').conclusion='failure'],
 ['signature failure in the failed share',f=>failed666(f).steps[0].conclusion='failure'],['missing receipt in another share',f=>other666(f).steps[1].conclusion='skipped'],
 ['regression skipped instead of failed',f=>failed666(f).steps[2].conclusion='skipped'],['failure in a Heavy step',f=>failed666(f).steps[2].name='Vollständigen Heavy-Anteil des gleichen Releases prüfen'],
 ['deployment started',f=>f.jobs.at(-1).conclusion='success'],['failed original Source',f=>f.data['actions/runs/'+i666.source].conclusion='failure'],
 ['failed publisher',f=>f.data['actions/runs/'+i666.publisher].conclusion='failure'],
 ['foreign dispatch claim',f=>f.data['git/ref/'+claims666[1][0].slice(5)].object.sha=head],['unsigned source claim',f=>f.data['commits/'+claims666[0][1]].commit.verification.verified=false]
])test('.666 checkpoint incident rejects '+name,async()=>{const f=fixture666();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});

import {pagesBaseline694Incident as i694,pagesBaseline694Paths as paths694,pagesBaseline694OriginalJobs as jobs694,pagesBaseline694FirstJobs as first694,pagesBaseline694Claims as claims694} from './native-inventory-recovery.mjs';
const check694='Pages-Ausgangsstand vor Installationscommit verifizieren';
function fixture694(){
 const f=fixture(i694,paths694,jobs694,claims694),step=(number,name,conclusion)=>({number,name,status:'completed',conclusion});
 const attempt=(jobs,n)=>({total_count:jobs.length,jobs:jobs.map(j=>({...j,status:'completed',run_id:i694.installer,run_attempt:n,head_sha:i694.main,steps:j.conclusion==='skipped'?[]:j.conclusion==='success'?[step(1,'Set up job','success')]:[step(5,'Event, Manifest, Archiv und alle Dateien verifizieren','success'),step(6,check694,'failure'),step(16,'Produktionsbuild und Worker-Syntax verifizieren','skipped'),step(19,'Unveränderlichen Webpayload übertragen','skipped'),step(21,'Laufzeitbericht ohne Freigabewirkung speichern','success'),step(23,'Unveränderlichen Snapshot übertragen','skipped')]}))});
 const key=n=>'actions/runs/'+i694.installer+'/attempts/'+n+'/jobs?per_page=100';
 f.data[key(1)]=attempt(first694,1);f.data[key(2)]=attempt(jobs694,2);f.data['actions/runs/'+i694.installer].run_attempt=2;
 return {...f,attempt:n=>f.data[key(n)],failed:n=>f.data[key(n)].jobs.find(j=>j.conclusion==='failure')};
}
test('.694 baseline incident reads both prebuild stops twice and grants no write authority',async()=>{
 const f=fixture694();assert.equal(jobs694.length,15);assert.equal(first694.length,15);assert.equal(new Set([...jobs694,...first694].map(j=>j.id)).size,30);
 assert.equal(paths694.some(p=>/^(?:src|\.github|ci|worker|worker-src)\//.test(p)),false);assert.equal(paths694.length,12);
 const r=await qualifyInventoryRecovery(f.options);assert.equal(r.main,i694.main);assert.equal(r.stable,i694.stable);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),44);
});
for(const [name,mutate] of [
 ['stale Stable',f=>f.data['branches/mid-stable'].commit.sha=head],['moved Main',f=>f.data['branches/main'].commit.sha=head],
 ['previous root',f=>f.data['branches/'+i694.rootBranch].commit.sha=i694.previousRoot],['missing owner pin',f=>f.setPin(undefined)],
 ['extra product path',f=>{f.pin.files.push({path:'src/App.tsx',sha:blob});f.setPin(f.pin);}],
 ['unrepeated installer',f=>f.data['actions/runs/'+i694.installer].run_attempt=1],['third installer attempt',f=>f.data['actions/runs/'+i694.installer].run_attempt=3],
 ['successful installer',f=>f.data['actions/runs/'+i694.installer].conclusion='success'],
 ['deployment in the first attempt',f=>f.attempt(1).jobs.at(-1).conclusion='success'],['deployment in the second attempt',f=>f.attempt(2).jobs.at(-1).conclusion='success'],
 ['steps in a skipped job',f=>f.attempt(2).jobs.at(-1).steps=[{number:1,name:'x',status:'completed',conclusion:'success'}]],
 ['missing job',f=>{f.attempt(1).jobs.pop();f.attempt(1).total_count--;}],['foreign attempt',f=>f.attempt(2).jobs[0].run_attempt=1],
 ['second failed step',f=>f.failed(2).steps[0].conclusion='failure'],['other failed step',f=>f.failed(1).steps[1].name='Lockfile und npm-Registry prüfen'],
 ['executed build',f=>f.failed(1).steps[2].conclusion='success'],['transferred payload',f=>f.failed(2).steps[3].conclusion='success'],
 ['failed original Source',f=>f.data['actions/runs/'+i694.source].conclusion='failure'],['failed publisher',f=>f.data['actions/runs/'+i694.publisher].conclusion='failure'],
 ['foreign dispatch claim',f=>f.data['git/ref/'+claims694[1][0].slice(5)].object.sha=head],['unsigned source claim',f=>f.data['commits/'+claims694[0][1]].commit.verification.verified=false]
])test('.694 baseline incident rejects '+name,async()=>{const f=fixture694();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});

import {claimName2Incident as c2,claimName2Paths as pathsC2} from './native-inventory-recovery.mjs';
import {claimIdentity as claimC2} from './cd-atomic-claim.mjs';
const installersC2='actions/workflows/install-mid.yml/runs?head_sha='+c2.main+'&per_page=100',jobsC2='actions/runs/'+c2.publisher+'/attempts/1/jobs?per_page=100',claimPathC2='git/matching-refs/'+c2.absentClaim;
function fixtureC2(){
 const f=fixture(c2,pathsC2,[],[]),step=(name,conclusion)=>({name,status:'completed',conclusion});
 delete f.data['actions/runs/'+c2.installer];delete f.data['actions/runs/'+c2.installer+'/attempts/1/jobs?per_page=100'];
 f.data['actions/runs/'+c2.publisher].conclusion='failure';f.data[installersC2]={total_count:0,workflow_runs:[]};f.data[claimPathC2]=[];
 f.data['pulls/'+c2.originalPr]={number:c2.originalPr,state:'open',merged:false,head:{sha:c2.originalHead,repo},base:{sha:c2.main,ref:'main',repo}};
 f.data[jobsC2]={total_count:1,jobs:[{id:c2.publisherJob,run_id:c2.publisher,run_attempt:1,head_sha:c2.main,status:'completed',conclusion:'failure',steps:[step('MID Release Bot Token erzeugen','success'),step('Geprüften Agent-PR automatisch zusammenführen','failure'),step('Zusammengeführten main-Stand laden','skipped'),step('Mergegebundenen Quelltransport auswählen','skipped'),step('Release-ZIP aus dem aktuellen main-Quellstand erzeugen und committen','skipped'),step('Bewährten MID-Installer explizit starten','skipped')]}]};
 return f;
}
test('2026.12.26.2 claim-name incident proves an unmerged stop without any reservation',async()=>{
 const f=fixtureC2(),r=await qualifyInventoryRecovery(f.options);assert.equal(r.main,c2.main);assert.equal(r.stable,c2.main);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);
 assert.equal('refs/'+c2.absentClaim,claimC2({kind:'source-merge',pr:c2.originalPr,version:c2.baseVersion,epochSha:c2.main,baseSha:c2.main,headSha:c2.originalHead,round:0}).ref);
 assert.equal(pathsC2.length,14);assert.equal(pathsC2.some(p=>/^(?:src|\.github|ci|worker|worker-src|scripts)\//.test(p)),false);
});
for(const [name,mutate] of [
 ['stale Stable',f=>f.data['branches/mid-stable'].commit.sha=head],['moved Main',f=>f.data['branches/main'].commit.sha=head],
 ['previous root',f=>f.data['branches/'+c2.rootBranch].commit.sha=c2.previousRoot],['missing owner pin',f=>f.setPin(undefined)],
 ['extra product path',f=>{f.pin.files.push({path:'src/App.tsx',sha:blob});f.setPin(f.pin);}],
 ['existing reservation',f=>f.data[claimPathC2]=[{ref:'refs/'+c2.absentClaim}]],['unreadable reservation inventory',f=>f.data[claimPathC2]={message:'x'}],
 ['merged original',f=>f.data['pulls/'+c2.originalPr].merged=true],['closed original',f=>f.data['pulls/'+c2.originalPr].state='closed'],['moved original head',f=>f.data['pulls/'+c2.originalPr].head.sha=head],
 ['existing Installer',f=>f.data[installersC2].total_count=1],['successful publisher',f=>f.data['actions/runs/'+c2.publisher].conclusion='success'],['repeated publisher',f=>f.data['actions/runs/'+c2.publisher].run_attempt=2],
 ['failed Source',f=>f.data['actions/runs/'+c2.source].conclusion='failure'],['foreign publisher job',f=>f.data[jobsC2].jobs[0].id++],
 ['merge step success',f=>f.data[jobsC2].jobs[0].steps[1].conclusion='success'],['later failure',f=>f.data[jobsC2].jobs[0].steps[5].conclusion='failure'],['executed dispatch',f=>f.data[jobsC2].jobs[0].steps[5].conclusion='success']
])test('2026.12.26.2 claim-name incident rejects '+name,async()=>{const f=fixtureC2();mutate(f);await assert.rejects(qualifyInventoryRecovery(f.options),/MID_NATIVE_INVENTORY_/);});
