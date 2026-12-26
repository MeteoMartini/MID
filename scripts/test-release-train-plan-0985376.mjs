import '../tools/ci/successor-recheck-native.test.mjs';
import {spawnSync} from 'node:child_process';
import {access,readdir,readFile as readRepositoryFile} from 'node:fs/promises';
import {classifyReleaseFailure} from '../tools/ci/release-self-heal-classify.mjs';
import {inspectRetryEvidence} from '../tools/ci/release-self-heal-evidence.mjs';
import {parseMidVersion,makeProposedVersion,isNextMidVersion,analyzeReleaseVersion,analyzeVerifiedReleaseVersion,verifyProposedTarget} from '../tools/ci/mid-release-version-proposal.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {validateManifest,analyzeCandidates,inspectRemote,inspectRemoteSnapshot,inspectStableVersion,prioritizeBacklog,discoverBacklog} from '../tools/ci/release-train-plan.mjs';
const a='a'.repeat(40),b='b'.repeat(40),c='c'.repeat(40);
const manifest=()=>({schema:1,mainSha:a,stableSha:a,changes:[{pr:501,headSha:b},{pr:502,headSha:c}]});
const prs=()=>[
 {number:501,state:'open',draft:false,merged:false,headSha:b,headRef:'chatgpt/test',headRepo:'MeteoMartini/MID',base:'main',baseSha:a,files:['src/foo.ts','docs/a.md']},
 {number:502,state:'open',draft:false,merged:false,headSha:c,headRef:'chatgpt/test',headRepo:'MeteoMartini/MID',base:'main',baseSha:a,files:['src/bar.ts','docs/b.md']},
];
const current={mainSha:a,stableSha:a,repository:'MeteoMartini/MID'};
test('two independent verified PRs can be proposed for integration review',()=>{
 const m=validateManifest(manifest()),res=analyzeCandidates(m,current,prs());
 assert.equal(res.validForIntegrationReview,true);assert.equal(res.totalChangedFiles,4);
 assert.match(res.notice,/not a test, approval/);
});
test('unexpected stable update or main drift blocks the train',()=>{
 assert.equal(analyzeCandidates(manifest(),{...current,stableSha:b},prs()).validForIntegrationReview,false);
 assert.equal(analyzeCandidates(manifest(),{...current,mainSha:c},prs()).validForIntegrationReview,false);
});
test('head SHA drift, base drift, draft and foreign head are always blockers',()=>{
 for (const patch of [{headSha:a},{baseSha:b},{draft:true},{state:'closed'},{headRepo:'thirdparty/MID'},{merged:true},{draft:undefined},{merged:undefined},{headRef:'dependabot/test'},{headRef:'replit/test'}]) {
   const copies=prs();Object.assign(copies[0],patch);
   assert.equal(analyzeCandidates(manifest(),current,copies).validForIntegrationReview,false,JSON.stringify(patch));
 }
});
test('conflicting paths block combining even if each PR has good metadata',()=>{
 const copies=prs();copies[1].files.push('src/foo.ts');
 const result=analyzeCandidates(manifest(),current,copies);
 assert.equal(result.validForIntegrationReview,false);
 assert.match(result.blockers.join(' '),/Overlapping file/);
});
test('security and data plane paths require special scrutiny',()=>{
 const copies=prs();copies[0].files.push('worker/metar-proxy.js');
 const result=analyzeCandidates(manifest(),current,copies);
 assert.equal(result.observations.length,1);
 assert.match(result.observations[0],/domain-specific review/);
});
test('missing inventory and malicious path fail closed',()=>{
 const copies=prs();copies[0].files=[];
 assert.equal(analyzeCandidates(manifest(),current,copies).validForIntegrationReview,false);
 copies[0].files=['../secret'];
 assert.equal(analyzeCandidates(manifest(),current,copies).validForIntegrationReview,false);
});
test('malformed and duplicate candidate input fails closed',()=>{
 for (const value of [null,{}, {...manifest(),stableSha:b},{...manifest(),changes:[]},
  {...manifest(),changes:[{pr:1,headSha:'abc'}]},
  {...manifest(),changes:[{pr:1,headSha:b},{pr:1,headSha:c}]}]) {
   assert.throws(()=>validateManifest(value));
 }
});
test('network input is repository validated before any request',async()=>{
 await assert.rejects(inspectRemote(manifest(),'https://evil.test',''),/Invalid repository/);
});

test('explicit Draft planning does not require Ready or grant release authorization',()=>{
 const m={...manifest(),candidateMode:'draft-planning'}, copies=prs();
 copies.forEach(p=>p.draft=true);
 const result=analyzeCandidates(m,current,copies);
 assert.equal(result.validForIntegrationReview,true);
 assert.equal(result.releaseAuthorized,false);
 assert.equal(result.candidateMode,'draft-planning');
 assert.equal(result.observations.length,2);
 assert.equal(analyzeCandidates(manifest(),current,copies).validForIntegrationReview,false);
 assert.throws(()=>validateManifest({...manifest(),candidateMode:'auto-merge'}),/mode/);
});

const remoteFixture=()=>{
 const p=prs()[0];
 const pr={number:p.number,state:p.state,draft:p.draft,merged:false,changed_files:2,
  head:{sha:p.headSha,ref:p.headRef,repo:{full_name:p.headRepo}},base:{ref:p.base,sha:p.baseSha}};
 return {pr,files:[{filename:'src/foo.ts',status:'modified'},{filename:'docs/a.md',status:'modified'}]};
};
async function withRemote(fixture,action,mutate=()=>{}) {
 const original=globalThis.fetch;let requests=0;
 try {
  globalThis.fetch=async url=>{
   requests++;mutate(String(url),requests,fixture);
   let data;
   if(String(url).includes('/git/ref/heads/')) data={object:{sha:fixture.refSha??a}};
   else if(String(url).includes('/files?')) data=fixture.files;
   else if(String(url).endsWith('/pulls/501')) data=fixture.pr;
   else throw Error('Unexpected request '+url);
   return {ok:true,json:async()=>structuredClone(data)};
  };
  return await action();
 }finally{globalThis.fetch=original}
}
const one=()=>({...manifest(),changes:[manifest().changes[0]]});
test('remote Draft inventory stays read-only with exact metadata and complete file count',async()=>{
 const f=remoteFixture();f.pr.draft=true;
 const result=await withRemote(f,()=>inspectRemote({...one(),candidateMode:'draft-planning'},current.repository,''));
 assert.equal(result.validForIntegrationReview,true);assert.equal(result.releaseAuthorized,false);
});
test('remote inspection rejects head and Stable races, incomplete inventories and malformed input',async()=>{
 for(const variant of ['head','late-head','stable','count','missing-list']) {
  const f=remoteFixture();
  await assert.rejects(withRemote(f,()=>inspectRemote(one(),current.repository,''),(url,n,f)=>{
   if(variant==='head' && n===5) f.pr.head.sha=c;
   if(variant==='late-head' && n===6) f.pr.head.sha=c;
   if(variant==='stable' && n===6) f.refSha=c;
   if(variant==='count')f.pr.changed_files=3;
   if(variant==='missing-list')f.files={};
  }),/changed|inventory/);
 }
 const original=globalThis.fetch;
 try{globalThis.fetch=()=>{throw Error('Network must not be used')};
  await assert.rejects(inspectRemote({...one(),changes:[null]},current.repository,''),/Invalid PR/);
 }finally{globalThis.fetch=original}
});
test('rename source is included in the conflict inventory',async()=>{
 const f=remoteFixture();f.files[0]={filename:'src/new.ts',status:'renamed',previous_filename:'src/foo.ts'};
 const result=await withRemote(f,()=>inspectRemote(one(),current.repository,''));
 assert.equal(result.totalChangedFiles,3);
 f.files[0].previous_filename='../unsafe';
 await assert.rejects(withRemote(f,()=>inspectRemote(one(),current.repository,'')),/Invalid or duplicate file inventory/);
});


test('remote file inventory fails closed for identity, duplicates and malformed rows',async()=>{
 for(const bad of [
  f=>{f.pr.number=502}, f=>{f.pr.changed_files=0},
  f=>{f.files[1]={...f.files[0]}}, f=>{f.files[0]=null},
  f=>{f.files[0].filename=''}, f=>{f.files[0].filename='src//x'},
  f=>{f.files[0].filename='src/../x'}, f=>{f.files[0].filename='src\\x'},
  f=>{f.files[0].filename='src/\x00x'}, f=>{f.files[0].status='unknown'},
  f=>{f.files[0].status='copied'}, f=>{f.files[0].status='renamed'},
  f=>{f.files[0].previous_filename='../unsafe'},
  f=>{f.files=Array.from({length:101},(_,i)=>({filename:'src/'+i,status:'modified'}));f.pr.changed_files=101}
 ]){
  const f=remoteFixture();bad(f);
  await assert.rejects(withRemote(f,()=>inspectRemote(one(),current.repository,'')),/inventory/);
 }
});
test('copy source is retained and final identity and ref readbacks fail closed',async()=>{
 const f=remoteFixture();f.files[0]={filename:'src/new.ts',status:'copied',previous_filename:'src/foo.ts'};
 const result=await withRemote(f,()=>inspectRemote(one(),current.repository,''));
 assert.equal(result.totalChangedFiles,3);assert.equal(result.releaseAuthorized,false);
 for(const variant of ['number','count','refs']){
  const fixture=remoteFixture();
  await assert.rejects(withRemote(fixture,()=>inspectRemote(one(),current.repository,''),(url,n,data)=>{
   if(n===6){if(variant==='number')data.pr.number=502;if(variant==='count')data.pr.changed_files=3;if(variant==='refs')data.refSha=c;}
  }),/changed/);
 }
});

// MID release version policy: mandatory offline negative and arithmetic tests.
{
const a='a'.repeat(40),b='b'.repeat(40),c='c'.repeat(40);
const live={stableSha:a,mainSha:a,version:'0.9.85.454'};
const one=(impact='maintenance')=>({schema:1,stableSha:a,mainSha:a,baseVersion:'0.9.85.454',
 candidates:[{pr:745,headSha:b,impact,reason:'Checked product impact and actual changed code',changedPaths:['src/example.tsx']}]});

test('MID four-component version is preserved without SemVer conversion',()=>{
 assert.deepEqual(parseMidVersion('0.9.85.454'),[0,9,85,454]);
 assert.throws(()=>parseMidVersion('0.9.85'),/four-component/);
 for(const bad of ['1.01.2.3','0.9.85.454+meta','v0.9.85.454','0.9.85.-1','0.9.85.9007199254740992'])
  assert.throws(()=>parseMidVersion(bad));
});
const NOW=Date.UTC(2026,11,26,8),day='2026.12.26.';
test('first calendar version follows the 0.9.85 line for maintenance and feature alike',()=>{
 for(const impact of ['maintenance','feature']){
  const r=analyzeReleaseVersion(one(impact),live,NOW);
  assert.equal(r.proposedVersion,day+1);assert.equal(r.bump,impact);assert.equal(r.releaseAuthorized,false);
  assert.equal(verifyProposedTarget(r,day+1),true);
 }
});
test('calendar successor rule: daily restart, no gaps, no return to 0.9.85',()=>{
 for(const [from,to,ok] of [
  ['0.9.85.698',day+1,true],[day+1,day+2,true],[day+9,day+10,true],['2026.12.25.3',day+1,true],['2026.12.31.4','2027.1.1.1',true],
  ['0.9.85.698','0.9.85.699',false],[day+1,'0.9.85.699',false],['0.9.85.698',day+2,false],[day+1,day+3,false],[day+2,day+2,false],[day+2,day+1,false],
  [day+1,'2026.12.25.1',false],['2026.12.25.3',day+4,false],[day+1,'2026.12.27.1',false],[day+99,day+100,false],[day+1,'2026.13.1.1',false],
  ['2026.2.1.1','2026.2.30.1',false],['1.1.1.7',day+1,false],['0.9.85',day+1,false],[null,day+1,false],[day+1,undefined,false]])
  assert.equal(isNextMidVersion(from,to,to==='2027.1.1.1'?Date.UTC(2027,0,1):NOW),ok,from+' -> '+to);
 assert.equal(makeProposedVersion(day+7,NOW),day+8);
 assert.equal(makeProposedVersion('2026.12.24.7',NOW),day+1);
 for(const base of [day+99,'2026.12.27.1','1.1.1.7'])assert.throws(()=>makeProposedVersion(base,NOW),/automatic version/);
});
test('mixed maintenance and feature proposals use highest compatible impact',()=>{
 const m=one();m.candidates.push({...m.candidates[0],pr:748,headSha:c,impact:'feature',changedPaths:['src/another.ts']});
 const r=analyzeReleaseVersion(m,live,NOW);
 assert.equal(r.bump,'feature');
});
test('generation, breaking and unknown impact never receive a proposal',()=>{
 for(const impact of ['generation','breaking','unknown']){
  const r=analyzeReleaseVersion(one(impact),live);
  assert.equal(r.proposedVersion,null);
  assert.equal(r.readyForIntegrationReview,false);
  assert.equal(r.releaseAuthorized,false);
  assert.throws(()=>verifyProposedTarget(r,'1.0.0.0'));
 }
});
test('a forged target is forbidden regardless of impact and intent',()=>{
 const r=analyzeReleaseVersion(one('feature'),live,NOW);
 for(const desired of ['1.0.0.0','0.9.86.0','0.9.85.455',day+2,'2026.12.25.1'])
  assert.throws(()=>verifyProposedTarget(r,desired));
});
test('stale source or version blocks, even when candidate evidence says maintenance',()=>{
 for(const changed of [{stableSha:c},{mainSha:c},{version:'0.9.85.455'},null]){
  const r=analyzeReleaseVersion(one(),changed?{...live,...changed}:null);
  assert.equal(r.readyForIntegrationReview,false);
  assert.equal(r.proposedVersion,null);
 }
});
test('malformed evidence and duplicate candidate entries fail closed',()=>{
 const base=one();
 for(const update of [{baseVersion:'0.9.85'}, {stableSha:c},{candidates:[]},{candidates:[null]},
  {candidates:[{...base.candidates[0],changedPaths:['../AGENTS.md']}]},
  {candidates:[{...base.candidates[0],reason:''}]},
  {candidates:[base.candidates[0],base.candidates[0]]}])
  assert.throws(()=>analyzeReleaseVersion({...base,...update},live));
});
}

test('canonical Source gate identity and Draft guard are preserved by QA cleanup',async()=>{
 const canonical=await readRepositoryFile(new URL('../ci/github/workflows/chatgpt-pr-gate.yml',import.meta.url),'utf8');
 const active=await readRepositoryFile(new URL('../.github/workflows/chatgpt-pr-gate.yml',import.meta.url),'utf8');
 assert.equal(active,canonical,'Official Source workflow mirrors must remain byte-identical');
 assert.match(canonical,/name: MID ChatGPT\/Codex Source-PR Gate/);
 assert.match(canonical,/run-name: MID-Agent-Quellstand prüfen/);
 assert.match(canonical,/github\.event\.pull_request\.draft == false/);
 assert.match(canonical,/ready_for_review/);
});

test('retired PR-only historical Draft workflows cannot reappear as generic skipped run noise',async()=>{
 for(const leaf of ['mid-446-bundle-full-readonly-qa.yml','mid-683-draft-full-readonly-qa.yml']){
  for(const prefix of ['../.github/workflows/','../ci/github/workflows/']){
   await assert.rejects(access(new URL(prefix+leaf,import.meta.url)),{code:'ENOENT'},'Obsolete historical workflow must be retired together with its canonical mirror: '+prefix+leaf);
  }
 }
});

// Guard against the exact Actions noise pattern from retired #701/#685 workflows.
// A generic pull_request subscription must not spawn an entirely PR-number-pinned job.
// Path-scoped original-data QA and step-only optional probes remain supported.
function unscopedPrNumberPinnedJobs(source) {
 const lines=source.split(/\r?\n/);
 const on=lines.findIndex(line=>/^(?:on|'on'|"on"):\s*$/.test(line));
 if(on<0)return false;
 const rootEnd=lines.findIndex((line,i)=>i>on && /^[A-Za-z_][\w-]*:\s*(?:#.*)?$/.test(line));
 const events=lines.slice(on+1,rootEnd<0?lines.length:rootEnd);
 const pr=events.findIndex(line=>/^  pull_request(?:_target)?:/.test(line));
 if(pr<0)return false;
 let until=events.findIndex((line,i)=>i>pr && /^  [A-Za-z_][\w-]*:/.test(line));
 if(until<0)until=events.length;
 // Only positive paths are an appropriate trigger scope, not paths-ignore.
 if(events.slice(pr+1,until).some(line=>/^    paths:\s*(?:#.*)?$/.test(line)||/^    paths:\s*\[/.test(line)))return false;
 const jobs=lines.findIndex(line=>/^jobs:\s*$/.test(line));
 if(jobs<0)return false;
 let insideJob=false;
 for(let i=jobs+1;i<lines.length;i++){
  const line=lines[i];
  if(/^\S[^#]*:\s*$/.test(line))break; // End of top-level jobs block.
  if(/^  [\w-]+:\s*(?:#.*)?$/.test(line)){insideJob=true;continue;}
  if(!insideJob || !/^    if:\s*/.test(line))continue; // Job-level condition only.
  const condition=[line];
  for(let j=i+1;j<lines.length && /^ {6,}\S/.test(lines[j]);j++)condition.push(lines[j]);
  if(/\bgithub\.event\.pull_request\.number\s*==\s*(?:[1-9]\d*\b|'[1-9]\d*'|"[1-9]\d*")/.test(condition.join('\n')))
   return true;
 }
 return false;
}

test('workflow-noise policy detects unscoped PR-number-only jobs without rejecting real Source or path-scoped QA',()=>{
 const sample=[
  'name: MID .455 Draft only',
  'on:',
  '  pull_request:',
  '    branches: [main]',
  'jobs:',
  '  check:',
  '    if: >-',
  '      github.event.pull_request.number == 745 &&',
  "      github.event.pull_request.draft == true",
  '    runs-on: ubuntu-latest',
  '    steps:',
  '      - run: echo preflight'
 ].join('\n');
 assert.equal(unscopedPrNumberPinnedJobs(sample),true,'Unrestricted PR run events with #745-only job must be rejected');
 for(const quoted of ["'745'",'"745"']){
  const unscoped=sample.replace('github.event.pull_request.number == 745',
   'github.event.pull_request.number == '+quoted);
  assert.equal(unscopedPrNumberPinnedJobs(unscoped),true,
   'Quoted PR-number pin without a positive path scope must also be rejected');
  const pathScoped=unscoped.replace('    branches: [main]',
   "    branches: [main]\n    paths:\n      - 'tools/ruc/**'");
  assert.equal(unscopedPrNumberPinnedJobs(pathScoped),false,
   'An explicitly path-scoped quoted PR number is not a global workflow trigger');
 }
 assert.equal(unscopedPrNumberPinnedJobs(sample.replace('    branches: [main]',
  "    branches: [main]\n    paths:\n      - 'tools/ruc/**'")),false,'Explicit positive paths scope is allowed');
 assert.equal(unscopedPrNumberPinnedJobs(sample.replace('    if: >-','    if: >-')
  .replace('github.event.pull_request.number == 745','github.event.pull_request.draft == false')),false,'Unpinned central Source gate is allowed');
 const stepOnly=sample.replace('    if: >-','    name: Main CI\n    runs-on: ubuntu-latest\n    steps:\n      - name: Optional original-data QA\n        if: >-')
  .replace('    runs-on: ubuntu-latest\n    steps:\n      - run: echo preflight','        run: echo optional');
 assert.equal(unscopedPrNumberPinnedJobs(stepOnly),false,'Step-only optional checks are not workflow-level restriction');
});

test('current workflow registry does not use globally triggered per-PR-only jobs',async()=>{
 const dir=new URL('../.github/workflows/',import.meta.url);
 const names=(await readdir(dir)).filter(name=>/\.ya?ml$/.test(name));
 const offenders=[];
 for(const name of names){
  const source=await readRepositoryFile(new URL(name,dir),'utf8');
  if(unscopedPrNumberPinnedJobs(source))offenders.push(name);
 }
 assert.deepEqual(offenders,[],'Unscoped per-PR workflow noise must be removed or positively path-scoped');
});

const versionEvidence=()=>({schema:1,mainSha:a,stableSha:a,baseVersion:'0.9.85.454',
 candidates:[{pr:501,headSha:b,impact:'maintenance',reason:'Independent maintenance diff review required',changedPaths:['src/foo.ts','docs/a.md']}]});
const evidenceSnapshot=()=>({
 current:{mainSha:a,stableSha:a,repository:'MeteoMartini/MID'},
 plan:{validForIntegrationReview:true,releaseAuthorized:false},
 verifiedCandidates:[{pr:501,headSha:b,files:['src/foo.ts','docs/a.md']}],
});
const pinnedLive={mainSha:a,stableSha:a,version:'0.9.85.454'};
test('verified GitHub files are required before proposing any MID version',()=>{
 const result=analyzeVerifiedReleaseVersion(versionEvidence(),pinnedLive,evidenceSnapshot(),Date.UTC(2026,11,26));
 assert.equal(result.verifiedDiffInventory,true);
 assert.equal(result.proposedVersion,'2026.12.26.1');
 assert.equal(result.releaseAuthorized,false);
 assert.match(result.notice,/no semantic-impact proof/);
});
test('remote inventory can be verified while update impact remains unapproved',()=>{
 const unknown=versionEvidence();
 unknown.candidates[0].impact='unknown';
 const x=analyzeVerifiedReleaseVersion(unknown,pinnedLive,evidenceSnapshot());
 assert.equal(x.verifiedDiffInventory,true,'Exact immutable GitHub files remain established');
 assert.equal(x.readyForIntegrationReview,false,'Unknown impact still blocks integration');
 assert.equal(x.proposedVersion,null,'No proposal without substantive classification');
 assert.equal(x.releaseAuthorized,false);
 assert.ok(x.blockers.some(t=>t.includes('unknown impact')));
});
test('unrelated remote plan blockers do not erase matching file evidence',()=>{
 const snapshot=evidenceSnapshot();
 snapshot.plan.validForIntegrationReview=false;
 const x=analyzeVerifiedReleaseVersion(versionEvidence(),pinnedLive,snapshot);
 assert.equal(x.verifiedDiffInventory,true,'Independent file identities remain matched');
 assert.equal(x.readyForIntegrationReview,false);
 assert.equal(x.proposedVersion,null);
 assert.equal(x.releaseAuthorized,false);
});
test('no false verified inventory when impact and remote files both fail',()=>{
 const unknown=versionEvidence();
 unknown.candidates[0].impact='unknown';
 const snapshot=evidenceSnapshot();
 snapshot.verifiedCandidates[0].files=['src/foo.ts','docs/missing.md'];
 const x=analyzeVerifiedReleaseVersion(unknown,pinnedLive,snapshot);
 assert.equal(x.verifiedDiffInventory,false);
 assert.equal(x.readyForIntegrationReview,false);
 assert.equal(x.proposedVersion,null);
 assert.equal(x.releaseAuthorized,false);
});
test('version verification fails closed on omitted, added, renamed or duplicated actual paths',()=>{
 const badVariants=[
  ['src/foo.ts'],
  ['src/foo.ts','docs/a.md','extra/path.txt'],
  ['src/foo.ts','docs/new.md'],
  ['src/foo.ts','src/foo.ts'],
 ];
 for(const files of badVariants){
  const snapshot=evidenceSnapshot();
  snapshot.verifiedCandidates[0].files=files;
  const result=analyzeVerifiedReleaseVersion(versionEvidence(),pinnedLive,snapshot);
  assert.equal(result.proposedVersion,null,JSON.stringify(files));
  assert.equal(result.readyForIntegrationReview,false);
  assert.equal(result.releaseAuthorized,false);
 }
});
test('version verification cannot trust forged PR HEAD, missing preflight or fresh Stable drift',()=>{
 for(const change of [
  {verifiedCandidates:[{pr:501,headSha:c,files:['src/foo.ts','docs/a.md']}]},
  {verifiedCandidates:[]},
  {plan:{validForIntegrationReview:false,releaseAuthorized:false}},
  {plan:{validForIntegrationReview:true,releaseAuthorized:true}},
  {current:{mainSha:a,stableSha:c}},
  {verifiedCandidates:[{pr:777,headSha:b,files:['src/foo.ts','docs/a.md']}]},
 ]){
  const r=analyzeVerifiedReleaseVersion(versionEvidence(),pinnedLive,{...evidenceSnapshot(),...change});
  assert.equal(r.proposedVersion,null,JSON.stringify(change));
  assert.equal(r.readyForIntegrationReview,false);
 }
 assert.equal(analyzeVerifiedReleaseVersion(versionEvidence(),pinnedLive,null).proposedVersion,null);
 assert.equal(analyzeVerifiedReleaseVersion(versionEvidence(),{...pinnedLive,version:'0.9.85.455'},evidenceSnapshot()).proposedVersion,null);
});
test('actual remote integration inventory is returned without changing the existing API result',async()=>{
 const fixture=remoteFixture();
 const snapshot=await withRemote(fixture,()=>inspectRemoteSnapshot(one(),current.repository,''));
 assert.equal(snapshot.plan.validForIntegrationReview,true);
 assert.equal(snapshot.plan.releaseAuthorized,false);
 assert.equal(snapshot.current.mainSha,a);
 assert.deepEqual(snapshot.verifiedCandidates,[{pr:501,headSha:b,files:['src/foo.ts','docs/a.md']}]);
});
test('Stable version comes from immutable GitHub SHA-pinned package/baseline/contract mirrors',async()=>{
 const original=globalThis.fetch;
 const observed=[];
 const docs={
  'package.json':{version:'0.9.85.454'},
  'MID_BASELINE.json':{version:'0.9.85.454',releaseVersion:'0.9.85.454'},
  'contracts/index.json':{releaseVersion:'0.9.85.454'},
 };
 try{
  globalThis.fetch=async url=>{
   const u=new URL(String(url));
   assert.equal(u.searchParams.get('ref'),a);
   const path=u.pathname.split('/contents/')[1];
   assert.ok(Object.hasOwn(docs,path),'Only three pinned version mirrors may be read');
   observed.push(path);
   return {ok:true,json:async()=>({type:'file',encoding:'base64',sha:b,
     content:Buffer.from(JSON.stringify(docs[path])).toString('base64')})};
  };
  assert.equal(await inspectStableVersion(current.repository,a,''),'0.9.85.454');
  assert.deepEqual(observed.sort(),Object.keys(docs).sort());
  docs['contracts/index.json'].releaseVersion='0.9.85.455';
  await assert.rejects(inspectStableVersion(current.repository,a,''),/version mirrors disagree/);
  await assert.rejects(inspectStableVersion('evil/../repository',a,''),/Invalid immutable/);
 }finally{globalThis.fetch=original}
});

test('trusted bot never repackages another SHA after approved merge or stale Source replay',async()=>{
 const canonical=await readRepositoryFile(new URL('../ci/github/workflows/agent-source-release.yml',import.meta.url),'utf8');
 const active=await readRepositoryFile(new URL('../.github/workflows/agent-source-release.yml',import.meta.url),'utf8');
 assert.equal(active,canonical);
 assert.match(canonical,/if \[ "\$actual_main_sha" != "\$EXPECTED_MERGE_SHA" \]/);
 assert.match(canonical,/git reset --hard "\$EXPECTED_MERGE_SHA"/);
 assert.match(canonical,/if \[ "\$remote_main" != "\$EXPECTED_MERGE_SHA" \]/);
 assert.match(canonical,/if \[ "\$current_main" != "\$merge_sha" \]/);
 const dispatch=canonical.split('      - name: Bewährten MID-Installer explizit starten\n')[1].split('      - name:')[0];
 const script=dispatch.split('        run: |\n')[1].split('          {\n')[0];
 // Exercise the Legacy shell fixture under both an ordinary and a native host.
 // Only this synthetic child receives Legacy context; real dispatch guards stay intact.
 for(const hostEnv of [process.env,{...process.env,MID_RELEASE_TRANSPORT:'git-tree-v2',MID_RELEASE_IDENTITY_JSON:'outer-production-identity'}])
 for(const [mode,sha,status,writes] of [['converges',a,0,1],['drift',a,1,0],['invalid','bad',1,0]]){
  const mock=[
   'reads=0',
   'sleep() { reads=$((reads+1)); }',
   'gh() {',
   ' if [ "$1" = api ]; then',
   '  if [ "$MODE" = invalid ]; then echo UNEXPECTED_API >&2; echo "$EXPECTED_PACKAGE_SHA"; return; fi',
   '  if [ "$MODE" = drift ] && [ "$reads" -gt 0 ]; then return 1; fi',
   '  if [ "$MODE" = converges ] && [ "$reads" -ge 1 ]; then echo "$EXPECTED_PACKAGE_SHA"; else echo "$OTHER_SHA"; fi',
   ' else',
   '  return 1',
   ' fi',
   '}',
   'node() { echo DISPATCH >&2; echo 123; }',
   'jq() { echo 123; }',
  ].join('\n');
  const result=spawnSync('bash',['-c',mock+'\n'+script],{
   encoding:'utf8',env:{...hostEnv,MID_RELEASE_TRANSPORT:'legacy-zip-v1',MID_RELEASE_IDENTITY_JSON:'',MODE:mode,EXPECTED_PACKAGE_SHA:sha,OTHER_SHA:b,GITHUB_REPOSITORY:'MeteoMartini/MID'},
  });
  assert.equal(result.status,status,mode+': '+result.stderr);
  if(mode==='invalid') assert.doesNotMatch(result.stderr,/UNEXPECTED_API/);
  if(mode==='drift') assert.ok(result.stderr.includes('('+a+'); last read: '+b+'.'));
  assert.equal(result.stderr.split('\n').filter(line=>line==='DISPATCH').length,writes,mode);
 }
 assert.doesNotMatch(canonical,/Release-Paket wird aus dem neuesten main-Stand neu erzeugt/);
});
test('installer dispatch pins each typed transport while preserving optional legacy input',async()=>{
 const bot=await readRepositoryFile(new URL('../ci/github/workflows/agent-source-release.yml',import.meta.url),'utf8');
 const installer=await readRepositoryFile(new URL('../ci/github/workflows/install-mid.yml',import.meta.url),'utf8');
 const installerActive=await readRepositoryFile(new URL('../.github/workflows/install-mid.yml',import.meta.url),'utf8');
 assert.equal(installer,installerActive,'Installer mirrors must remain byte-identical');
 assert.ok(bot.includes('EXPECTED_PACKAGE_SHA: ${{ steps.package.outputs.package_sha || steps.pr.outputs.package_sha }}'));
 const adapter=await readRepositoryFile(new URL('../tools/ci/mid-installer-dispatch.mjs',import.meta.url),'utf8');
 assert.match(adapter,/inputs:\{expected_package_sha:zip\}/);
 assert.match(installer,/expected_package_sha:/);
 assert.match(installer,/required: false/);
 const transport=JSON.parse(await readRepositoryFile(new URL('../tools/ci/release-transport-policy.json',import.meta.url),'utf8')).transport;
 if(transport==='git-tree-v2'){
  assert.match(installer,/if: github\.event_name == 'workflow_dispatch' && inputs\.source_transport != 'git-tree-v2' && inputs\.expected_package_sha != ''/);
  assert.match(installer,/expected_event_sha:/);
  const materializer=await readRepositoryFile(new URL('../tools/ci/native-installer-source.mjs',import.meta.url),'utf8');
  assert.ok(materializer.includes('inputs.expected_event_sha!==env.GITHUB_SHA'),'native event pin must be enforced by the actual input validator');
  assert.match(installer,/if: inputs\.source_transport == 'git-tree-v2'/);
  const native=await readRepositoryFile(new URL('../tools/ci/native-installer-dispatch.mjs',import.meta.url),'utf8');
  assert.ok(native.includes("source_transport:'git-tree-v2',expected_event_sha:identity.mergeSha,release_identity:JSON.stringify(identity)"));
 }else{
  assert.equal(transport,'legacy-zip-v1');
  assert.match(installer,/if: github\.event_name == 'workflow_dispatch' && inputs\.expected_package_sha != ''/);
 }
 assert.match(installer,/\[ "\$EXPECTED_PACKAGE_SHA" != "\$EVENT_SHA" \]/);
});
// Native jq tests validate the actual workflow predicates, not a JS stand-in.
// GitHub ubuntu-24.04 runners provide jq; a Node-only local environment may
// skip this bounded native integration test until jq (>=1.6) is installed.
// In GitHub Actions the test is mandatory and must fail when jq is absent.
const jqPresent=spawnSync('jq',['--version'],{encoding:'utf8'}).status===0;
const nativeJqTest=jqPresent||process.env.GITHUB_ACTIONS==='true'?test:test.skip;
nativeJqTest('failed Installer dispatch can recover only on exact ZIP SHA with independent proof',async()=>{
 const active=await readRepositoryFile(new URL('../.github/workflows/agent-source-release.yml',import.meta.url),'utf8');
 const canonical=await readRepositoryFile(new URL('../ci/github/workflows/agent-source-release.yml',import.meta.url),'utf8');
 assert.equal(active,canonical);
 assert.ok(active.includes('node tools/ci/mid-installer-dispatch.mjs'), 'Installer recovery must use the same immutable claim adapter');
 assert.ok(active.includes('ref: ${{ github.workflow_sha }}\n          path: mid-dispatch-trusted'));
 for(const marker of ['GITHUB_RUN_ATTEMPT','MID_INSTALL_RECOVERY_PREVIOUS_JOB','MID_INSTALL_RECOVERY_ZIP_PROVENANCE','MID_INSTALL_RECOVERY_NO_DUPLICATE','package_recovered != \'true\'','steps.package.outputs.package_sha || steps.pr.outputs.package_sha'])
  assert.ok(active.includes(marker),'Exact recovery protection missing: '+marker);
 const match=(label,re)=>{const x=active.match(re);assert.ok(x,label+' predicate not found');return x[1];};
 const prior=match('prior job',/if ! jq -e --arg name "[^"]+" '([\s\S]*?)' <<<"\$previous_jobs" >\/dev\/null; then/);
 const commitRule=match('package lineage',/if ! jq -e --arg sha "[^"]+" --arg merge "[^"]+" --arg bot "[^"]+" --arg title "[^"]+" '([\s\S]*?)' <<<"\$live_package" >\/dev\/null; then/);
 const inventory=match('no duplicate',/if ! jq -e '([^']+)' <<<"\$installer_runs" >\/dev\/null; then/);
 const jq=(f,input,...args)=>spawnSync('jq',['-e',...args,f],{input:JSON.stringify(input),encoding:'utf8'}).status;
 const title='PR mergen, Release-ZIP erzeugen und Installer starten';
 const good={total_count:1,jobs:[{name:title,conclusion:'failure',steps:[
  {name:'Release-ZIP aus dem aktuellen main-Quellstand erzeugen und committen',conclusion:'success'},
  {name:'Bewährten MID-Installer explizit starten',conclusion:'failure'}]}]};
 const args=['--arg','name',title];
 assert.equal(jq(prior,good,...args),0);
 for(const bad of [{...good,total_count:2},{...good,jobs:[good.jobs[0],good.jobs[0]]},{...good,jobs:[{...good.jobs[0],conclusion:'success'}]},{...good,jobs:[{...good.jobs[0],steps:good.jobs[0].steps.slice(0,1)}]}])
  assert.notEqual(jq(prior,bad,...args),0);
 const merge='a'.repeat(40),zip='b'.repeat(40),bot='mid-release-bot-meteomartini[bot]',msg='Prepare MID agent release from PR #754';
 const zipArgs=['--arg','sha',zip,'--arg','merge',merge,'--arg','bot',bot,'--arg','title',msg];
 const valid={sha:zip,parents:[{sha:merge}],author:{login:bot},committer:{login:bot},commit:{message:msg},files:[{filename:'MID-professional-replacement.zip',status:'modified'}]};
 assert.equal(jq(commitRule,valid,...zipArgs),0);
 assert.equal(jq(commitRule,{...valid,files:[{filename:'MID-professional-replacement.zip',status:'added'}]},...zipArgs),0);
 assert.notEqual(jq(commitRule,{...valid,files:[{filename:'MID-professional-replacement.zip',status:'removed'}]},...zipArgs),0);
 for(const bad of [{...valid,parents:[{sha:zip}]},{...valid,author:{login:'other'}},{...valid,committer:{login:'other'}},{...valid,files:[...valid.files,{filename:'src/main.ts'}]},{...valid,commit:{message:'wrong'}},{...valid,sha:merge}])
  assert.notEqual(jq(commitRule,bad,...zipArgs),0);
 assert.equal(jq(inventory,{total_count:0,workflow_runs:[]}),0);
 for(const bad of [{total_count:1,workflow_runs:[{id:1}]},{total_count:0,workflow_runs:[{id:1}]},{workflow_runs:[]}])
  assert.notEqual(jq(inventory,bad),0);
});
test('serialized workflow_dispatch prevents cancellation of a competing ZIP installer recovery',async()=>{
 const installer=await readRepositoryFile(new URL('../ci/github/workflows/install-mid.yml',import.meta.url),'utf8');
 const active=await readRepositoryFile(new URL('../.github/workflows/install-mid.yml',import.meta.url),'utf8');
 assert.equal(installer,active);
 assert.match(installer,/queue: max\n  cancel-in-progress: false/);
 assert.ok(installer.includes('Stale queued installer event: current main differs from immutable event SHA.'));
 assert.ok(installer.includes('main drifted during Installer; refuse stale Stable promotion.'));
 assert.match(installer,/group: mid-install-\$\{\{ github\.ref \}\}/);
});
test('established trusted SHA-bound bot release workflow mirrors and source-to-installer handoff remain intact',async()=>{
 const canonical=await readRepositoryFile(new URL('../ci/github/workflows/agent-source-release.yml',import.meta.url),'utf8');
 const active=await readRepositoryFile(new URL('../.github/workflows/agent-source-release.yml',import.meta.url),'utf8');
 assert.equal(active,canonical,'The trusted release bot must use byte-identical checked-in workflow mirrors');
 assert.match(canonical,/name: MID Agent Source Release/);
 assert.match(canonical,/MID ChatGPT\/Codex Source-PR Gate/);
 assert.match(canonical,/github\.event\.workflow_run\.conclusion == 'success'/);
 assert.match(canonical,/github\.event\.workflow_run\.event == 'pull_request'/);
 assert.match(canonical,/case "\$RUN_HEAD_BRANCH" in/);
 assert.match(canonical,/chatgpt\/\*\|codex\/\*/);
 assert.match(canonical,/gh api --method PUT "repos\/\$\{GITHUB_REPOSITORY\}\/pulls\/\$\{PR_NUMBER\}\/merge"/);
 assert.match(canonical,/-f sha="\$\{EXPECTED_HEAD_SHA\}"/);
 assert.match(canonical,/node tools\/ci\/mid-installer-dispatch\.mjs/);
 assert.doesNotMatch(canonical,/gh workflow run install-mid\.yml/);
 assert.doesNotMatch(canonical,/pull_request_target:/);
});

const selfHealBrowserJobs=()=>({total_count:2,jobs:[
 {name:'Release-Heavy · heavy-unified-map · 2/3',conclusion:'failure'},
 {name:'Release-Core',conclusion:'success'},
]});
const selfHealTimeoutLog=[
 'page.waitForFunction: Timeout 30000ms exceeded.',
 '  at verifyCase (/home/runner/work/MID/MID/scripts/verify-unified-map-browser-0985167.mjs:283:70)',
 '1 von 1 Regressionstests fehlgeschlagen: test-unified-map-layers-0985167.mjs',
].join('\n');
const selfHealClassify=(overrides={})=>classifyReleaseFailure({
 failedLog:selfHealTimeoutLog,jobs:selfHealBrowserJobs(),attempt:1,...overrides,
});
test('release retry classifier permits only one exact known installer map-browser timeout',()=>{
 assert.deepEqual(selfHealClassify(),{retry:true,reason:'one-time-map-browser-timeout'});
 for(const attempt of [2,3,0]){
  assert.equal(selfHealClassify({attempt}).retry,false,'No repeated or invalid browser-timeout retry');
 }
 for(const altered of [
  selfHealTimeoutLog+' AssertionError',
  selfHealTimeoutLog+'\nRegressionstests fehlgeschlagen: unrelated-test.mjs\nHTTP 503 upstream',
  selfHealTimeoutLog+'\nTest unrelated deterministic check failed',
  selfHealTimeoutLog.replace('verify-unified-map-browser','other-browser'),
  selfHealTimeoutLog.replace('Timeout 30000ms','Timeout 40000ms'),
  selfHealTimeoutLog.replace('1 von 1','2 von 2'),
  selfHealTimeoutLog.replace('test-unified-map-layers-0985167.mjs','other-test.mjs'),
 ]){
  assert.equal(selfHealClassify({failedLog:altered}).retry,false,'Nonmatching/explicit deterministic evidence blocks');
 }
});
test('release self-heal refuses multiple failed jobs, altered job identity or truncated run inventory',()=>{
 assert.equal(selfHealClassify({jobs:{total_count:2,jobs:[
  {name:'Release-Heavy · heavy-unified-map · 2/3',conclusion:'failure'},
  {name:'Another',conclusion:'failure'},
 ]}}).retry,false);
 assert.equal(selfHealClassify({jobs:{total_count:2,jobs:[
  {name:'Another',conclusion:'failure'},{name:'Release-Core',conclusion:'success'},
 ]}}).retry,false);
 assert.equal(selfHealClassify({jobs:{total_count:3,jobs:selfHealBrowserJobs().jobs}}).retry,false);
 assert.equal(selfHealClassify({failedLog:''}).retry,false);
});
test('cancelled installer jobs remain fail-closed with absent or deceptive logs',()=>{
 const cancelled={total_count:12,jobs:[
  {name:'Release-Heavy · heavy-unified-map · 1/3',conclusion:'cancelled'},
  {name:'Release-Heavy · heavy-unified-map · 2/3',conclusion:'cancelled'},
  ...Array.from({length:10},(_,i)=>({name:'Gate '+i,conclusion:'success'})),
 ]};
 for(const failedLog of ['', 'The runner has received a shutdown signal.', 'HTTP 503 upstream'])
  assert.deepEqual(selfHealClassify({jobs:cancelled,failedLog}),
   {retry:false,reason:'cancelled-jobs-require-operator-provenance'});
 assert.deepEqual(selfHealClassify({jobs:{...cancelled,jobs:[
  {name:'Release-Heavy · heavy-unified-map · 1/3',conclusion:'cancelled'},
  {name:'Release-Heavy · heavy-unified-map · 2/3',conclusion:'failure'},
  ...cancelled.jobs.slice(2),
 ]},failedLog:selfHealTimeoutLog}),
  {retry:false,reason:'cancelled-jobs-require-operator-provenance'},
  'Cancelled required job blocks auto-retry even when a parallel browser shard has the exact allowlisted timeout log');
 assert.deepEqual(selfHealClassify({jobs:{...cancelled,total_count:13},failedLog:''}),
  {retry:false,reason:'incomplete-job-inventory'});
 assert.equal(selfHealClassify({jobs:cancelled,attempt:2,failedLog:'HTTP 503'}).retry,false);
});
test('self-heal rejects any additional unqualified job conclusion',()=>{
 for(const conclusion of ['timed_out','action_required','neutral','stale','startup_failure','unknown',null,undefined]){
  const jobs=selfHealBrowserJobs();jobs.jobs[1].conclusion=conclusion;
  for(const failedLog of [selfHealTimeoutLog,'HTTP 503 upstream'])
   assert.deepEqual(selfHealClassify({jobs,failedLog}),{retry:false,reason:'additional-job-conclusion-unqualified'});
 }
 for(const conclusion of ['success','skipped']){
  const jobs=selfHealBrowserJobs();jobs.jobs[1].conclusion=conclusion;
  assert.equal(selfHealClassify({jobs}).retry,true);
  assert.equal(selfHealClassify({jobs,failedLog:'HTTP 503 upstream',attempt:2}).retry,true);
 }
});
test('browser attempt two never retries via a stray HTTP status',()=>{
 assert.equal(selfHealClassify({attempt:2,failedLog:selfHealTimeoutLog+'\nHTTP 503 upstream'}).retry,false);
});
test('a routine codeload URL is not an outage classification',()=>{
 assert.equal(selfHealClassify({failedLog:'Downloaded source from https://codeload.github.com/org/repo/archive.zip'}).retry,false);
 assert.equal(selfHealClassify({failedLog:'codeload.github.com HTTP 503 upstream'}).retry,true);
});
test('release retry preserves existing deterministic-before-network precedence',()=>{
 assert.deepEqual(selfHealClassify({failedLog:'HTTP 503 upstream',attempt:2}),
  {retry:true,reason:'transient'});
 assert.equal(selfHealClassify({failedLog:'TypeError: HTTP 503',attempt:1}).retry,false);
 assert.equal(selfHealClassify({failedLog:'unknown failure'}).retry,false);
});
test('trusted release classifier cannot inherit a write-capable GitHub token',async()=>{
 const active=await readRepositoryFile(new URL('../.github/workflows/release-self-heal.yml',import.meta.url),'utf8');
 const canonical=await readRepositoryFile(new URL('../ci/github/workflows/release-self-heal.yml',import.meta.url),'utf8');
 assert.equal(active,canonical);
 assert.match(active,/env -u GH_TOKEN node tools\/ci\/release-self-heal-classify\.mjs/);
});
test('release self-heal bootstrap rejects pre-promotion untrusted fallback',async()=>{
 const active=await readRepositoryFile(new URL('../.github/workflows/release-self-heal.yml',import.meta.url),'utf8');
 const mirror=await readRepositoryFile(new URL('../ci/github/workflows/release-self-heal.yml',import.meta.url),'utf8');
 assert.equal(active,mirror);
 assert.ok(active.includes('if [ ! -f tools/ci/release-self-heal-classify.mjs ]; then'));
 assert.match(active,/reason=trusted-classifier-not-yet-promoted/);
 assert.match(active,/retry=false/);
 assert.ok(active.includes('ref: ${{ steps.trusted_stable.outputs.sha }}'));
 assert.ok(active.includes('TRUSTED_STABLE_SHA: ${{ steps.trusted_stable.outputs.sha }}'));
 assert.ok(active.includes('protected="$(jq -r'));
});
test('release self-heal continues through its existing workflow only and retains immutable Stable-sourced helper',async()=>{
 const canonical=await readRepositoryFile(new URL('../ci/github/workflows/release-self-heal.yml',import.meta.url),'utf8');
 const active=await readRepositoryFile(new URL('../.github/workflows/release-self-heal.yml',import.meta.url),'utf8');
 assert.equal(active,canonical,'Self-Heal active/canonical mirrors must be identical');
 assert.match(canonical,/name: MID Release Self-Heal/);
 assert.ok(canonical.includes('ref: ${{ steps.trusted_stable.outputs.sha }}'));
 assert.ok(canonical.includes('if [ "$(git rev-parse HEAD)" != "$TRUSTED_STABLE_SHA" ]; then'));
 assert.ok(canonical.includes('Protected Stable SHA missing or inconsistent'));
 assert.match(canonical,/persist-credentials: false/);
 assert.match(canonical,/github\.event\.workflow_run\.conclusion == 'failure'/);
 assert.match(canonical,/github\.event\.workflow_run\.run_attempt < 3/);
 assert.match(canonical,/release-self-heal-classify\.mjs/);
 assert.match(canonical,/rerun-failed-jobs/);
 assert.doesNotMatch(canonical,/force-push|pull_request_target|--force/);
});

test('post-Stable GitHub catalog keeps the original Installer protected and mirrors byte-identical',async()=>{
 const source=await readRepositoryFile(new URL('../ci/github/workflows/install-mid.yml',import.meta.url),'utf8');
 const active=await readRepositoryFile(new URL('../.github/workflows/install-mid.yml',import.meta.url),'utf8');
 assert.equal(source,active,'Canonical and active Installer workflows must match exactly');
 const n=source.indexOf('\n  catalog_release:');
 assert.ok(n>source.indexOf('\n  finalize_release:'));
 const catalog=source.slice(n);
 assert.match(catalog,/needs:\s*\n\s+- install_build\s*\n\s+- finalize_release/);
 assert.ok(catalog.includes("needs.finalize_release.result == 'success'"));
 assert.ok(catalog.includes("github.event_name == 'workflow_dispatch'"));
 assert.ok(catalog.includes("if: ${{ !cancelled() && github.event_name == 'workflow_dispatch' && needs.install_build.result == 'success' && needs.finalize_release.result == 'success' }}"),'Catalog skip guard must preserve exact Installer/Finalizer success checks');
 assert.doesNotMatch(catalog,/if:\s*\$\{\{\s*always\(\)/,'Catalog must not run through cancellation');
 assert.ok(catalog.includes('group: mid-agent-source-release'));
 assert.ok(catalog.includes('queue: max'));
 assert.ok(catalog.includes('cancel-in-progress: false'));
 assert.ok(catalog.includes('ref: ${{ needs.install_build.outputs.commit_sha }}'));
 assert.ok(catalog.includes('STABLE_SHA: ${{ needs.install_build.outputs.commit_sha }}'));
 assert.ok(catalog.includes('MID_CATALOG_RELEASE_NOOP: ${{ needs.install_build.outputs.release_noop }}'));
 assert.ok(source.includes('release_noop: ${{ steps.commit.outputs.release_noop }}'));
 assert.ok(source.includes('echo "release_noop=true" >> "$GITHUB_OUTPUT"'));
 assert.ok(source.includes('echo "release_noop=false" >> "$GITHUB_OUTPUT"'));
 assert.ok(catalog.includes('permission-actions: read'));
 assert.ok(catalog.includes('permission-contents: write'));
 assert.doesNotMatch(catalog,/permission-actions: write/);
 assert.ok(catalog.includes('node tools/release/publish-verified-release-catalog.mjs'));
 const publisher=await readRepositoryFile(new URL('../tools/release/publish-verified-release-catalog.mjs',import.meta.url),'utf8');
 assert.ok(publisher.includes("githubApi('repos/'+REPO+'/git/refs','POST'"));
 assert.ok(publisher.includes('Atomic tag reservation/readback mismatch'));
 assert.ok(publisher.includes("run.path!=='.github/workflows/install-mid.yml'"));
 assert.ok(publisher.includes('No-op requires existing exact verified latest Catalog'));
 assert.ok(publisher.includes("refSha('main')!==sha||refSha('mid-stable')!==sha"));
 assert.ok(catalog.includes('persist-credentials: false'));
 assert.doesNotMatch(catalog,/continue-on-error|pull_request_target|force: true|--force/);
 const prior=source.slice(source.indexOf('\n  finalize_release:'),n);
 assert.ok(prior.includes('mid-stable'),'Original Stable promotion must remain');
 assert.ok(prior.includes("needs.deploy_worker.result == 'success'"),'Finalizer must depend on successful Worker deployment');
 for(const i of [1,2,3])assert.ok(prior.includes("needs.deploy_pages_"+i+".outputs.deployed == 'true'"),'At least one verified Pages deployment remains required');
 assert.ok(prior.includes('group: mid-pages'),'Serialized Stable/Pages finalizer must remain');
 assert.ok(prior.includes('id: stable_guard'),'Original Stable SHA/provenance guard must remain');
 assert.ok(prior.includes('git/refs/heads/mid-stable'),'Stable promotion must use exact ref');
 assert.ok(prior.includes('force=false'),'Stable promotion must not be forceful');
 assert.ok(prior.includes('Finalen Stable-SHA verifizieren und Qualitätsstatus setzen'),'Post-promotion Stable SHA readback must remain');
 assert.ok(!prior.includes('publish-verified-release-catalog.mjs'),'No catalog write before Stable');
});

test('mandatory release diagnostics: native Logicc and DWD regression suites',()=>{
 const files=['tools/handoff/logicc-result.test.mjs','tools/handoff/logicc-delivery.test.mjs','tools/handoff/logicc-github-transport.test.mjs','tools/handoff/logicc-receipt-store.test.mjs','tools/ruc/ruc_extended_directory_coverage.test.mjs'];
 const checked=spawnSync(process.execPath,['--test',...files],{
  cwd:new URL('..',import.meta.url),encoding:'utf8',timeout:30000,maxBuffer:2*1024*1024
 });
 assert.equal(checked.error,undefined,checked.error?.message);
 assert.equal(checked.signal,null);
 assert.equal(checked.status,0,(checked.stdout||'')+(checked.stderr||''));
});

test('mandatory .522 EPS targeted original-index diagnostics: stdlib-only offline Python suite',()=>{
 const checked=spawnSync('python3',['-m','unittest','-v','test_ruc_eps_targeted_gap_probe'],{
  cwd:new URL('../tools/ruc/',import.meta.url),encoding:'utf8',timeout:30000,maxBuffer:2*1024*1024
 });
 assert.equal(checked.error,undefined,checked.error?.message);
 assert.equal(checked.signal,null);
 assert.equal(checked.status,0,(checked.stdout||'')+(checked.stderr||''));
 assert.match(checked.stderr,/Ran [1-9][0-9]* tests?/);
});

test('discovery verifies a pinned main/stable snapshot across paginated issue inventory',async()=>{
 const previous=globalThis.fetch,sha='a'.repeat(40),calls=[];
 try {
  globalThis.fetch=async url=>{
   const path=String(url);calls.push(path);
   const page=Number(new URL(path).searchParams.get('page'));
   const data=path.includes('/git/ref/heads/')?{object:{sha}}:page===1?[
    ...Array.from({length:98},(_,i)=>({number:i+1,state:'open',title:'Unclassified',labels:[]})),
    {number:541,state:'open',title:'[P0][RUC] Native freshness',labels:[]},
    {number:901,state:'open',title:'[P1] Release catalog',labels:[]}
   ]:page===2?[
    {number:987,state:'open',title:'Release PR',labels:[{name:'P2'}],pull_request:{url:'https://api.github.com/repos/MeteoMartini/MID/pulls/987'}}
   ]:null;
   assert.notEqual(data,null,'Unexpected extra inventory page');
   return {ok:true,json:async()=>structuredClone(data)};
  };
  const result=await discoverBacklog('MeteoMartini/MID','');
  assert.equal(result.state,'ADVISORY_STABLE_SNAPSHOT');
  assert.equal(result.mainSha,sha);assert.equal(result.stableSha,sha);
  assert.equal(result.validForIntegrationReview,false);assert.equal(result.releaseAuthorized,false);
  assert.equal(result.backlog.length,101);
  assert.deepEqual(result.backlog.slice(0,3).map(v=>v.number),[541,901,987]);
  assert.deepEqual(result.backlog[2],{number:987,title:'Release PR',labels:['P2'],priority:2,prioritySource:'label',kind:'pull-request'});
  assert.deepEqual(result.backlog[3],{number:1,title:'Unclassified',labels:[],priority:null,prioritySource:'unclassified',kind:'issue'});
  assert.deepEqual(result.backlog.slice(3).map(v=>v.number),Array.from({length:98},(_,i)=>i+1));
  assert.deepEqual(calls.filter(url=>url.includes('/issues?')).map(url=>new URL(url).searchParams.get('page')),['1','2','1','2']);
  assert.equal(calls.length,8);
 }finally{globalThis.fetch=previous;}
});
test('discovery preserves a P0 queue but marks main/stable divergence as an advisory HOLD',async()=>{
 const previous=globalThis.fetch,a='a'.repeat(40),b='b'.repeat(40);
 try{
  globalThis.fetch=async url=>{
   const path=String(url),data=path.endsWith('/git/ref/heads/main')?{object:{sha:b}}:
    path.endsWith('/git/ref/heads/mid-stable')?{object:{sha:a}}:
    [{number:541,state:'open',title:'[P0][RUC] Native freshness',labels:[]}];
   return {ok:true,json:async()=>structuredClone(data)};
  };
  const result=await discoverBacklog('MeteoMartini/MID','');
  assert.equal(result.state,'HOLD_MAIN_STABLE_DIVERGED');
  assert.deepEqual(result.blockers,['MAIN_STABLE_DIVERGED']);
  assert.equal(result.releaseAuthorized,false);assert.equal(result.validForIntegrationReview,false);
  assert.equal(result.backlog[0].number,541);
 }finally{globalThis.fetch=previous;}
});
test('discovery rejects branch drift, duplicate/malformed issue identity, and page overflow',async()=>{
 const previous=globalThis.fetch,a='a'.repeat(40),b='b'.repeat(40);
 let inventoryPages=0;
 const request=async kind=>{
  let reads=0;inventoryPages=0;
  globalThis.fetch=async url=>{
   const path=String(url);
   if(path.includes('/git/ref/heads/')){
    reads++;
    return {ok:true,json:async()=>({object:{sha:kind==='drift'&&reads>2?b:a}})};
   }
   inventoryPages++;
   const item={number:541,state:'open',title:'[P0] RUC',labels:[]};
   const batch=kind==='duplicates'?[item,item]:
    kind==='malformed'?[{...item,labels:null}]:
    kind==='pages'?Array.from({length:100},(_,i)=>({...item,number:(inventoryPages-1)*100+i+1})):[item];
   return {ok:true,json:async()=>batch};
  };
  return discoverBacklog('MeteoMartini/MID','');
 };
 try {
  await assert.rejects(request('drift'),/Main\/Stable changed/);
  await assert.rejects(request('duplicates'),/Invalid or duplicate/);
  await assert.rejects(request('malformed'),/Invalid or duplicate/);
  await assert.rejects(request('pages'),/Incomplete backlog inventory \(10 pages exceeded\)/);
  assert.equal(inventoryPages,11);
 }finally{globalThis.fetch=previous;}
});

test('discovery admits exactly 1000 rows with an empty sentinel, not 1001',async()=>{
 const previous=globalThis.fetch,sha='a'.repeat(40);
 try{
  for(const count of [999,1000,1001]){
   let calls=0;
   globalThis.fetch=async url=>{
    const path=String(url);
    if(path.includes('/git/ref/heads/'))return {ok:true,json:async()=>({object:{sha}})};
    const page=Number(new URL(path).searchParams.get('page'));calls++;
    const start=(page-1)*100;
    const rows=Array.from({length:Math.max(0,Math.min(100,count-start))},(_,i)=>({number:start+i+1,state:'open',title:'[P1] test',labels:[]}));
    return {ok:true,json:async()=>rows};
   };
   if(count===1001){
    await assert.rejects(discoverBacklog('MeteoMartini/MID',''),/10 pages exceeded/);
    assert.equal(calls,11);
   }else{
    const result=await discoverBacklog('MeteoMartini/MID','');
    assert.equal(result.backlog.length,count);assert.equal(result.releaseAuthorized,false);
    assert.equal(calls,count===1000?22:20);
   }
  }
 }finally{globalThis.fetch=previous;}
});
test('discovery accepts repository name casing only, not foreign or malformed PR URLs',async()=>{
 const previous=globalThis.fetch,sha='a'.repeat(40),prefix='https://api.github.com/repos/';
 try{
  for(const url of [prefix+'MeteoMartini/MID/pulls/1',prefix+'METEOMARTINI/mid/pulls/1',prefix+'foreign/MID/pulls/1',prefix+'MeteoMartini/MID/pulls/2',prefix+'MeteoMartini/MID/pulls/1?x=1',prefix+'MeteoMartini/MID/pulls/01','https://evil.example/repos/MeteoMartini/MID/pulls/1',null,1]){
   globalThis.fetch=async path=>({ok:true,json:async()=>String(path).includes('/git/ref/heads/')?{object:{sha}}:[{number:1,state:'open',title:'[P0] test',labels:[],pull_request:{url}}]});
   const result=discoverBacklog('meteomartini/mid','');
   if(url===prefix+'MeteoMartini/MID/pulls/1'||url===prefix+'METEOMARTINI/mid/pulls/1'){
    assert.equal((await result).backlog[0].kind,'pull-request');
   }else await assert.rejects(result,/Invalid or duplicate/);
  }
 }finally{globalThis.fetch=previous;}
});

test('discovery rejects silent page-boundary omissions and metadata drift between complete reads',async()=>{
 const previous=globalThis.fetch,sha='a'.repeat(40);
 const item=number=>({number,state:'open',title:'[P1] test',labels:[]});
 try{
  for(const kind of ['page-omission','addition','title','label','kind']){
   let pages=0;
   globalThis.fetch=async url=>{
    const path=String(url);
    if(path.includes('/git/ref/heads/'))return {ok:true,json:async()=>({object:{sha}})};
    const page=Number(new URL(path).searchParams.get('page'));pages++;
    let batch;
    if(kind==='page-omission'){
     // First page before closure, second page after it: item 101 is silently skipped.
     batch=pages===1?Array.from({length:100},(_,i)=>item(i+1)):
      pages===2?[item(102)]:
      page===1?Array.from({length:100},(_,i)=>item(i+2)):[item(102)];
    }else{
     batch=[item(1)];
     if(pages===2){
      if(kind==='addition')batch.push(item(2));
      if(kind==='title')batch[0].title='[P1] changed';
      if(kind==='label')batch[0].labels=[{name:'P0'}];
      if(kind==='kind')batch[0].pull_request={url:'https://api.github.com/repos/MeteoMartini/MID/pulls/1'};
     }
    }
    return {ok:true,json:async()=>structuredClone(batch)};
   };
   await assert.rejects(discoverBacklog('MeteoMartini/MID',''),/Backlog inventory changed between complete reads/,kind);
   assert.equal(pages,kind==='page-omission'?4:2,'No unbounded retry');
  }
 }finally{globalThis.fetch=previous;}
});
test('discovery ignores ordering changes without changing membership or metadata',async()=>{
 const previous=globalThis.fetch,sha='a'.repeat(40);
 const rows=[{number:1,state:'open',title:'[P1] test',labels:[{name:'P1'},{name:'QA'}]},
  {number:2,state:'open',title:'[P0] test',labels:[]}];
 let calls=0;
 try{
  globalThis.fetch=async url=>{
   if(String(url).includes('/git/ref/heads/'))return {ok:true,json:async()=>({object:{sha}})};
   const batch=structuredClone(rows);
   if(++calls===2){batch.reverse();batch[1].labels.reverse();}
   return {ok:true,json:async()=>batch};
  };
  const result=await discoverBacklog('MeteoMartini/MID','');
  assert.deepEqual(result.backlog.map(row=>row.number),[2,1]);
  assert.deepEqual(result.backlog[1].labels,['P1','QA']);
  assert.equal(result.releaseAuthorized,false);assert.equal(calls,2);
 }finally{globalThis.fetch=previous;}
});

test('queue tags, provenance, explicit unknown and no implied release authority',()=>{
 const items=[
  {number:541,title:'[P0][RUC] Native freshness',labels:[]},
  {number:1021,title:'[QA][P1] Karten',labels:[],pull_request:{url:'https://api.github.com/repos/MeteoMartini/MID/pulls/1021'}},
  {number:1002,title:'[QA DRAFT][P1][Audit 1.5] Missing-as-zero',labels:[]},
  {number:960,title:'[P0] label wins',labels:[{name:'P2'}]},
  {number:982,title:'[P9] out of range',labels:[]},
  {number:983,title:'Context [P0] not-leading',labels:[]},
  {number:984,title:'[P0] label wins',labels:[{name:'priority:p1'}]},
  {number:990,title:'RUC P1–P5',labels:[],body:'[P0] body only'},
  {number:992,title:'[P1][P0] ambiguous',labels:[]},
  {number:994,title:'[P1]joined prose',labels:[]},
  {number:995,title:'[P1][P0]joined prose',labels:[]},
  {number:996,title:'[P1] [P0]joined prose',labels:[]},
  {number:997,title:'[P1] [unfinished',labels:[]},
  {number:998,title:'[P0] conflicting labels',labels:[{name:'P0'},{name:'priority:p3'}]},
  {number:999,title:'[P0] equivalent labels',labels:[{name:'P2'},{name:'priority:p2'}]},
  {number:1000,title:'[QA][P1]: colon delimiter',labels:[]},
 ];
 const result=prioritizeBacklog(items);
 assert.deepEqual(result.map(x=>[x.number,x.priority,x.prioritySource]),[
  [541,0,'title-tag'],[984,1,'label'],[1000,1,'title-tag'],[1002,1,'title-tag'],[1021,1,'title-tag'],[960,2,'label'],[999,2,'label'],
  [982,null,'unclassified'],[983,null,'unclassified'],[990,null,'unclassified'],[992,null,'unclassified'],[994,null,'unclassified'],
  [995,null,'unclassified'],[996,null,'unclassified'],[997,null,'unclassified'],[998,null,'unclassified']]);
 assert.equal(result.find(x=>x.number===998).priorityConflict,'labels');
 assert.deepEqual(result.find(x=>x.number===998).labels,['P0','priority:p3']);
 assert.equal(result.find(x=>x.number===998).title,'[P0] conflicting labels');
 assert.deepEqual(result.find(x=>x.number===960).labels,['P2']);
 assert.equal(result.find(x=>x.number===990).title,'RUC P1–P5');
 assert.ok(result.every(x=>!Object.hasOwn(x,'body')));
 assert.equal(result.find(x=>x.number===992).priorityConflict,'title-tags');
 assert.equal(result.find(x=>x.number===1021).kind,'pull-request');
 assert.ok(result.every(x=>!Object.hasOwn(x,'releaseAuthorized')));
});
test('queue discovery rejects non-open or invalid issue identities, malformed labels and foreign PR markers',async()=>{
 const previous=globalThis.fetch,sha='a'.repeat(40);
 try{
  for(const patch of [{state:'closed'},{number:0},{number:-1},{number:1.5},{number:Number.MAX_SAFE_INTEGER+1},{number:'1'},{labels:[null]},{labels:[{name:3}]},{pull_request:null},{pull_request:{url:'https://api.github.com/repos/foreign/repo/pulls/1'}}]){
   globalThis.fetch=async url=>({ok:true,json:async()=>String(url).includes('/git/ref/heads/')?{object:{sha}}:[{number:1,state:'open',title:'[P0] test',labels:[],...patch}]});
   await assert.rejects(discoverBacklog('MeteoMartini/MID',''),/Invalid or duplicate/);
  }
 }finally{globalThis.fetch=previous}
});
test('manual preflight keeps planning read-only and isolates owner-approved maintenance',async()=>{
 const canonical=await readRepositoryFile(new URL('../ci/github/workflows/release-train-preflight.yml',import.meta.url),'utf8');
 const active=await readRepositoryFile(new URL('../.github/workflows/release-train-preflight.yml',import.meta.url),'utf8');
 assert.equal(active,canonical);
 // Lock complete top-level trigger and permission blocks, not just individual keywords.
 const on=canonical.match(/^on:\n(?:[ \t].*\n|\n)*/m)?.[0].trimEnd();
 assert.equal(on,[
  'on:',
  '  workflow_dispatch:',
  '    inputs:',
  '      mode:',
  "        description: 'SHA-gebundenes Manifest oder rein lesende Backlog-Sichtung'",
  '        type: choice',
  '        options: [manifest, discover, recover, prepare-image]',
  '        default: manifest',
  '      manifest:',
  "        description: 'Schema-1 JSON: stableSha, mainSha, changes:[{pr,headSha}]; optional candidateMode/versioning; impact needs review (NO RELEASE)'",
  '        required: false',
  '        type: string'
 ].join('\n'));
 const permissions=canonical.match(/^permissions:\n(?:[ \t].*\n|\n)*/m)?.[0].trimEnd();
 assert.equal(permissions,'permissions:\n  actions: read\n  contents: read\n  pull-requests: read\n  issues: read');
 assert.equal((canonical.match(/^\s*permissions\s*:/gm)||[]).length,2,'Only the manual protected image job has additional ephemeral permissions');
 assert.doesNotMatch(canonical,/^  schedule:|pull_request_target/m);
 const job=id=>canonical.split('  '+id+':\n')[1]?.split(/^  [a-z_]+:\s*$/m)[0];
 const validate=job('validate'),plan=job('recovery_plan'),recovery=job('protected_recovery'),image=job('protected_ab_image');
 assert.match(validate,/if: inputs.mode == 'manifest' \|\| inputs.mode == 'discover'/);
 assert.doesNotMatch(validate,/secrets\.|create-github-app-token|: write/);
 assert.match(plan,/github.ref == 'refs\/heads\/chatgpt\/v0.9.85.562-protected-recovery'/);
 for(const body of [recovery,image]){assert.match(body,/needs: recovery_plan/);assert.match(body,/environment: mid-release-maintenance/);assert.match(body,/MID_RECOVERY_ENVIRONMENT_ID/);}
 assert.ok(recovery.indexOf('MID_RECOVERY_PHASE: preflight')<recovery.indexOf('uses: actions/create-github-app-token@'));
 assert.match(recovery,/repositories: MID/);assert.match(recovery,/MID_RECOVERY_PHASE: execute/);
 assert.match(image,/packages: write/);assert.match(image,/id-token: write/);assert.match(image,/gh attestation verify/);assert.match(image,/--source-digest \"\$GITHUB_SHA\"/);
 assert.doesNotMatch(image,/MID_RELEASE_APP_PRIVATE_KEY/);
 assert.ok(canonical.includes('PLAN_MODE'));
 assert.ok(canonical.includes('plan=--discover'));
 assert.ok(canonical.includes('manifest mode requires a manifest'));
});

test('retry evidence shadow: exact attempt-specific inventory, one predeploy failure, no authority',()=>{
 const r={id:123,run_attempt:1,repository:{full_name:'example/project'},head_repository:{full_name:'example/project'},path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',head_branch:'main',head_sha:'a'.repeat(40),status:'completed',conclusion:'failure',updated_at:'2026-11-28T10:00:00Z'};
 const names=["Erfolgreichen Pages-/Worker-Release finalisieren","Geprüften MID-Worker sicher automatisch veröffentlichen","GitHub-Pages-Artefakt parallel vorbereiten","MID auf GitHub Pages veröffentlichen · Versuch 1","MID auf GitHub Pages veröffentlichen · Versuch 2","MID auf GitHub Pages veröffentlichen · Versuch 3","Pages-Retry abkühlen · 1","Pages-Retry abkühlen · 2","Release-Core, Build, Audit und iOS prüfen","Release-Core-Regression · core-1/4","Release-Core-Regression · core-2/4","Release-Core-Regression · core-3/4","Release-Core-Regression · core-4/4","Release-Heavy · heavy-browser-state ·","Release-Heavy · heavy-mountain-visual ·","Release-Heavy · heavy-native-map ·","Release-Heavy · heavy-unified-map · 1/3","Release-Heavy · heavy-unified-map · 2/3","Release-Heavy · heavy-unified-map · 3/3","Release-ZIP prüfen und immutable Snapshot vorbereiten","SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren","Vollständig geprüften Release sammeln und committen"];
 const early=name=>name.startsWith('Release-ZIP')||name.startsWith('Release-Core')||name.startsWith('Release-Heavy');
 const failedName='Release-Heavy · heavy-unified-map · 2/3';
 const jobs=names.map((name,i)=>({id:i+1,name,run_id:r.id,run_attempt:1,head_sha:r.head_sha,status:'completed',conclusion:name===failedName?'failure':early(name)?'success':'skipped',steps:[]}));
 const f=jobs.find(j=>j.name===failedName);
 const fixture={repository:'example/project',expectedRunId:123,expectedAttempt:1,before:r,after:{...r},refsBefore:{main:r.head_sha,stable:'b'.repeat(40)},refsAfter:{main:r.head_sha,stable:'b'.repeat(40)},inventory:{total_count:22,jobs},log:{runId:123,attempt:1,jobId:f.id,headSha:r.head_sha,retrievalSucceeded:true,complete:true,text:'HTTP 503 upstream temporarily unavailable'}};
 const inspect=inspectRetryEvidence;
 const result=inspect(fixture);
 assert.equal(result.eligibleForReview,true);
 assert.equal(result.retryAuthorized,false);assert.equal(result.writeAuthorized,false);assert.equal(result.releaseAuthorized,false);
 const mutations=[
  x=>{x.expectedAttempt=2},x=>{x.after.run_attempt=2},x=>{x.before.status='in_progress';x.after.status='in_progress'},
  x=>{x.before.conclusion='success';x.after.conclusion='success'},x=>{x.before.repository.full_name='foreign/repo';x.after.repository.full_name='foreign/repo'},
  x=>{x.before.path='.github/workflows/other.yml';x.after.path=x.before.path},x=>{x.refsAfter.main='c'.repeat(40)},
  x=>{x.refsAfter.stable='c'.repeat(40)},x=>{x.refsBefore.stable=x.refsBefore.main;x.refsAfter.stable=x.refsAfter.main},
  x=>{x.inventory.total_count=23},x=>{x.inventory.jobs.pop()},x=>{x.inventory.jobs[0].run_attempt=2},x=>{x.inventory.jobs[0].run_id=456},
  x=>{x.inventory.jobs[0].head_sha='d'.repeat(40)},x=>{x.inventory.jobs[0].status='in_progress'},
  x=>{x.inventory.jobs[0].name='Unknown job'},x=>{x.inventory.jobs[0].id=x.inventory.jobs[1].id},
  x=>{x.inventory.jobs[0].name=x.inventory.jobs[1].name},x=>{x.inventory.jobs.find(j=>j.name===failedName).conclusion='cancelled'},
  x=>{x.inventory.jobs.find(j=>j.conclusion==='success').conclusion='failure'},x=>{x.inventory.jobs.find(j=>j.conclusion==='success').conclusion='skipped'},
  x=>{x.inventory.jobs.find(j=>j.conclusion==='skipped').conclusion='success'},x=>{x.inventory.jobs.find(j=>j.conclusion==='skipped').steps=[{name:'unexpected'}]},
  x=>{x.log.jobId=999},x=>{x.log.attempt=2},x=>{x.log.complete=false},x=>{x.log.retrievalSucceeded=false},
  x=>{x.log.text='TypeError: HTTP 503'},x=>{x.log.text=''},x=>{x.log=null}
 ];
 for(const mutate of mutations){const x=JSON.parse(JSON.stringify(fixture));mutate(x);const y=inspect(x);assert.equal(y.eligibleForReview,false);assert.equal(y.retryAuthorized,false);assert.equal(y.writeAuthorized,false);assert.equal(y.releaseAuthorized,false);}
});

import '../tools/ci/release-self-heal-collector.test.mjs';

// Shared read-only Installer/catalogue observations: selected #1056 regression suites.
import '../tools/ci/release-broker-shadow.test.mjs';
import '../tools/ci/release-reservation-observation.test.mjs';
import '../tools/ci/release-train-wakeup.test.mjs';

// Review-halt and budget evidence: diagnostic suites, no workflow activation.
import '../tools/ci/review-halt-receipt.test.mjs';
import '../tools/ci/review-halt-consumer.test.mjs';
import '../tools/ci/review-mitigation-budget.test.mjs';


// Explicit successor preparation never grants integration or release authorization.
{
const repo='MeteoMartini/MID',a='a'.repeat(40),b='b'.repeat(40),c='c'.repeat(40),d='d'.repeat(40),e='e'.repeat(40),f='f'.repeat(40);
function fixture(drift=false){
 const manifest={schema:1,stableSha:a,mainSha:drift?d:a,candidateMode:'parallel-preparation',predecessor:{pr:1,headSha:b},changes:[{pr:2,headSha:c}]};
 const p=(n,h,base,draft,merged=false)=>({number:n,state:merged?'closed':'open',draft,merged,head:{sha:h,ref:'chatgpt/v0.9.85.555-'+n,repo:{full_name:repo}},base:{sha:base,ref:'main',repo:{full_name:repo}},merge_commit_sha:merged?e:null});
 const cmp=(target,paths,commits=[{sha:target,parents:[{sha:a}]}])=>({status:'ahead',base_commit:{sha:a},merge_base_commit:{sha:a},behind_by:0,ahead_by:commits.length,total_commits:commits.length,commits,files:paths.map(filename=>({filename,status:'modified',sha:f}))});
 const data={'branches/main':{name:'main',protected:true,commit:{sha:manifest.mainSha}},'branches/mid-stable':{name:'mid-stable',protected:true,commit:{sha:a}},'pulls/1':p(1,b,a,false,drift),'pulls/2':p(2,c,manifest.mainSha,true),['compare/'+a+'...'+b+'?per_page=100&page=1']:cmp(b,['src/a.ts']),['compare/'+a+'...'+c+'?per_page=100&page=1']:cmp(c,['src/b.ts']),['compare/'+a+'...'+d+'?per_page=100&page=1']:cmp(d,['src/a.ts','MID-professional-replacement.zip'],[{sha:e,parents:[{sha:a}]},{sha:d,parents:[{sha:e}]}])};
 data['git/commits/'+b]={sha:b,tree:{sha:f},parents:[{sha:a}]};
 data['git/commits/'+e]={sha:e,tree:{sha:f},parents:[{sha:a}]};
 return {manifest,data,read:async path=>JSON.parse(JSON.stringify(data[path]))};
}
const {inspectParallelPreparation}=await import('../tools/ci/release-train-plan.mjs');
test('parallel successor planning works before merge and during exact predecessor installation',async()=>{for(const drift of [false,true]){const q=fixture(drift),x=await inspectParallelPreparation(q.manifest,repo,q.read);assert.equal(x.plan.validForPreparationReview,true);for(const key of ['validForIntegrationReview','releaseAuthorized','readyAuthorized','writeAuthorized'])assert.equal(x.plan[key],false);assert.equal(x.plan.requiresFreshPromotedStable,true);assert.throws(()=>analyzeCandidates(q.manifest,current,[]),/not integration/);}});
test('parallel successor overlap is fail-closed',async()=>{const q=fixture(true);q.data['compare/'+a+'...'+c+'?per_page=100&page=1'].files[0].filename='src/a.ts';const x=await inspectParallelPreparation(q.manifest,repo,q.read);assert.equal(x.plan.validForPreparationReview,false);assert.equal(x.plan.conflicts.length,1);});
test('parallel mode rejects Ready successor, foreign head, unprotected refs, version reservation, wrong predecessor and incomplete or unsafe comparison',async()=>{for(const mutate of [q=>q.data['pulls/2'].draft=false,q=>q.data['pulls/2'].head.repo.full_name='other/MID',q=>q.data['branches/main'].protected=false,q=>q.manifest.versioning={},q=>q.data['pulls/1'].merge_commit_sha=f,q=>q.data['compare/'+a+'...'+c+'?per_page=100&page=1'].total_commits=100,q=>q.data['compare/'+a+'...'+c+'?per_page=100&page=1'].files[0].filename='../x',q=>q.data['compare/'+a+'...'+d+'?per_page=100&page=1'].commits[1].parents[0].sha=b]){const q=fixture(true);mutate(q);await assert.rejects(inspectParallelPreparation(q.manifest,repo,q.read));}});
test('parallel preparation accepts only pinned PR base snapshots during predecessor transition',async()=>{for(const base of [a,e,d]){const q=fixture(true);q.data['pulls/2'].base.sha=base;const x=await inspectParallelPreparation(q.manifest,repo,q.read);assert.equal(x.plan.validForPreparationReview,true);assert.equal(x.plan.readyAuthorized,false);}const q=fixture(true);q.data['pulls/2'].base.sha=f;await assert.rejects(inspectParallelPreparation(q.manifest,repo,q.read),/outside pinned predecessor chain/);});
test('parallel preparation rejects a changed predecessor squash tree',async()=>{const q=fixture(true);q.data['git/commits/'+e].tree.sha=d;await assert.rejects(inspectParallelPreparation(q.manifest,repo,q.read),/squash tree mismatch/);});
test('parallel preparation detects file-directory conflicts and both rename sides',async()=>{for(const pair of [['src/a.ts','src/a.ts/child'],['src/a.ts/child','src/a.ts'],['src/a.ts','elsewhere']]){const q=fixture(true);q.data['compare/'+a+'...'+b+'?per_page=100&page=1'].files[0].filename=pair[0];const file=q.data['compare/'+a+'...'+c+'?per_page=100&page=1'].files[0];file.filename=pair[1];if(pair[1]==='elsewhere'){file.status='renamed';file.previous_filename=pair[0];}const x=await inspectParallelPreparation(q.manifest,repo,q.read);assert.equal(x.plan.validForPreparationReview,false);assert.equal(x.plan.releaseAuthorized,false);}});
test('parallel preparation detects prefix conflict between successors',async()=>{const q=fixture(true);q.manifest.changes.push({pr:3,headSha:f});q.data['pulls/3']=JSON.parse(JSON.stringify(q.data['pulls/2']));q.data['pulls/3'].number=3;q.data['pulls/3'].head.sha=f;q.data['pulls/3'].head.ref='chatgpt/test-third';const k='compare/'+a+'...'+f+'?per_page=100&page=1';q.data[k]=JSON.parse(JSON.stringify(q.data['compare/'+a+'...'+c+'?per_page=100&page=1']));q.data[k].commits[0].sha=f;q.data[k].files[0].filename='src/b.ts/child';const x=await inspectParallelPreparation(q.manifest,repo,q.read);assert.equal(x.plan.validForPreparationReview,false);assert.equal(x.plan.conflicts.some(v=>v.with===2),true);});
test('parallel preparation discards changed comparison or PR on readback',async()=>{for(const kind of ['compare','pr','refs']){const q=fixture(true),counts=new Map();const path=kind==='compare'?'compare/'+a+'...'+c+'?per_page=100&page=1':kind==='pr'?'pulls/2':'branches/main';const read=async p=>{const x=await q.read(p);counts.set(p,(counts.get(p)||0)+1);if(p===path&&counts.get(p)===2){if(kind==='compare')x.files[0].sha=e;else if(kind==='pr')x.head.sha=f;else x.commit.sha=f;}return x;};await assert.rejects(inspectParallelPreparation(q.manifest,repo,read));}});

test('adaptive preparation keeps disjoint work moving without clearing combined conflict or authorization',async()=>{
 const q=fixture(true),clone=x=>JSON.parse(JSON.stringify(x));
 const add=(pr,head,path)=>{q.manifest.changes.push({pr,headSha:head});q.data['pulls/'+pr]={...clone(q.data['pulls/2']),number:pr};q.data['pulls/'+pr].head.sha=head;q.data['pulls/'+pr].head.ref='chatgpt/test-'+pr;
  const k='compare/'+a+'...'+head+'?per_page=100&page=1';q.data[k]=clone(q.data['compare/'+a+'...'+c+'?per_page=100&page=1']);q.data[k].commits[0].sha=head;q.data[k].files[0].filename=path;};
 q.data['compare/'+a+'...'+c+'?per_page=100&page=1'].files[0].filename='src/a.ts';
 add(3,'1'.repeat(40),'src/b.ts');add(4,'2'.repeat(40),'src/b.ts/child');add(5,'3'.repeat(40),'src/c.ts');add(6,'4'.repeat(40),'src/d.ts');
 const {plan}=await inspectParallelPreparation(q.manifest,repo,q.read);
 const focus=plan.preparationFocus;
 assert.equal(plan.validForPreparationReview,false);
 assert.equal(plan.requiresFreshPromotedStable,true);
 assert.deepEqual(focus.reviewFirst.map(p=>p.pr),[3,5]);
 assert.deepEqual(focus.deferred.map(p=>[p.pr,p.reason,p.withPr??null]),[[2,'PREDECESSOR_OVERLAP',null],[4,'SELECTED_PATH_OVERLAP',3],[6,'PREPARATION_CAPACITY',null]]);
 for(const key of ['readyAuthorized','writeAuthorized','releaseAuthorized']){assert.equal(plan[key],false);assert.equal(focus[key],false);}
 assert.equal(plan.validForIntegrationReview,false);
});
test('adaptive preparation preserves manifest order, checks rename sources and never selects an overlapping second candidate',async()=>{
 const q=fixture(false),clone=x=>JSON.parse(JSON.stringify(x));
 const head='1'.repeat(40),path='compare/'+a+'...'+head+'?per_page=100&page=1';
 q.manifest.changes.unshift({pr:3,headSha:head});
 q.data['pulls/3']=clone(q.data['pulls/2']);q.data['pulls/3'].number=3;q.data['pulls/3'].head.sha=head;q.data['pulls/3'].head.ref='chatgpt/test-third';
 q.data[path]=clone(q.data['compare/'+a+'...'+c+'?per_page=100&page=1']);q.data[path].commits[0].sha=head;
 q.data[path].files[0]={filename:'src/moved.ts',previous_filename:'src/b.ts',status:'renamed',sha:f};
 const {plan}=await inspectParallelPreparation(q.manifest,repo,q.read);
 assert.deepEqual(plan.preparationFocus.reviewFirst.map(p=>p.pr),[3]);
 assert.equal(plan.preparationFocus.deferred[0].withPr,3);
 assert.equal(plan.validForPreparationReview,false);
 assert.equal(plan.releaseAuthorized,false);
});
test('adaptive preparation does not grant authorization even for one disjoint candidate',async()=>{
 const q=fixture(false),{plan}=await inspectParallelPreparation(q.manifest,repo,q.read);
 assert.equal(plan.validForPreparationReview,true);
 assert.deepEqual(plan.preparationFocus.reviewFirst,[{pr:2,headSha:c}]);
 assert.deepEqual(plan.preparationFocus.deferred,[]);
 assert.equal(plan.preparationFocus.readyAuthorized,false);
 assert.equal(plan.preparationFocus.writeAuthorized,false);
 assert.equal(plan.preparationFocus.releaseAuthorized,false);
});
}
