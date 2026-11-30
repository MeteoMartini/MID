import {spawnSync} from 'node:child_process';
import {access,readdir,readFile as readRepositoryFile} from 'node:fs/promises';
import {classifyReleaseFailure} from '../tools/ci/release-self-heal-classify.mjs';
import {inspectRetryEvidence} from '../tools/ci/release-self-heal-evidence.mjs';
import {parseMidVersion,makeProposedVersion,analyzeReleaseVersion,analyzeVerifiedReleaseVersion,verifyProposedTarget} from '../tools/ci/mid-release-version-proposal.mjs';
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
   if(variant==='late-head' && n===8) f.pr.head.sha=c;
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
 const bad=await withRemote(f,()=>inspectRemote(one(),current.repository,''));
 assert.equal(bad.validForIntegrationReview,false);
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
test('only maintenance increments W',()=>{
 const r=analyzeReleaseVersion(one(),live);
 assert.equal(r.proposedVersion,'0.9.85.455');
 assert.equal(r.bump,'maintenance');
 assert.equal(r.releaseAuthorized,false);
 assert.equal(verifyProposedTarget(r,'0.9.85.455'),true);
});
test('a verified prospective independent feature proposes Z and resets W',()=>{
 const r=analyzeReleaseVersion(one('feature'),live);
 assert.equal(r.proposedVersion,'0.9.86.0');
 assert.equal(verifyProposedTarget(r,'0.9.86.0'),true);
});
test('mixed maintenance and feature proposals use highest compatible impact',()=>{
 const m=one();m.candidates.push({...m.candidates[0],pr:748,headSha:c,impact:'feature',changedPaths:['src/another.ts']});
 const r=analyzeReleaseVersion(m,live);
 assert.equal(r.proposedVersion,'0.9.86.0');
});
test('Y and X are never auto-proposed, even if manifest explicitly requests them',()=>{
 for(const impact of ['generation','breaking','unknown']){
  const r=analyzeReleaseVersion(one(impact),live);
  assert.equal(r.proposedVersion,null);
  assert.equal(r.readyForIntegrationReview,false);
  assert.equal(r.releaseAuthorized,false);
  assert.throws(()=>verifyProposedTarget(r,'1.0.0.0'));
 }
});
test('a forged target X or Y is forbidden regardless of impact and intent',()=>{
 const r=analyzeReleaseVersion(one('feature'),live);
 for(const desired of ['1.0.0.0','0.10.0.0','0.9.87.0','0.9.86.1'])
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
test('no automatic major bump even from a future major base',()=>{
 const m=one();m.baseVersion='1.1.1.7';
 const r=analyzeReleaseVersion(m,{...live,version:m.baseVersion});
 assert.equal(r.proposedVersion,'1.1.1.8');
 assert.throws(()=>verifyProposedTarget(r,'2.0.0.0'));
});
test('overflow is never silently wrapped',()=>{
 assert.throws(()=>makeProposedVersion('0.9.85.9007199254740991','maintenance'),/automatic version/);
 assert.throws(()=>makeProposedVersion('0.9.9007199254740991.5','feature'),/automatic version/);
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
 const result=analyzeVerifiedReleaseVersion(versionEvidence(),pinnedLive,evidenceSnapshot());
 assert.equal(result.verifiedDiffInventory,true);
 assert.equal(result.proposedVersion,'0.9.85.455');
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
   '  echo DISPATCH',
   ' fi',
   '}',
  ].join('\n');
  const result=spawnSync('bash',['-c',mock+'\n'+script],{
   encoding:'utf8',env:{...process.env,MODE:mode,EXPECTED_PACKAGE_SHA:sha,OTHER_SHA:b,GITHUB_REPOSITORY:'MeteoMartini/MID'},
  });
  assert.equal(result.status,status,mode+': '+result.stderr);
  if(mode==='invalid') assert.doesNotMatch(result.stderr,/UNEXPECTED_API/);
  if(mode==='drift') assert.ok(result.stderr.includes('('+a+'); last read: '+b+'.'));
  assert.equal(result.stdout.split('\n').filter(line=>line==='DISPATCH').length,writes,mode);
 }
 assert.doesNotMatch(canonical,/Release-Paket wird aus dem neuesten main-Stand neu erzeugt/);
});
test('installer dispatch must pin expected release ZIP SHA while manual workflow stays optional',async()=>{
 const bot=await readRepositoryFile(new URL('../ci/github/workflows/agent-source-release.yml',import.meta.url),'utf8');
 const installer=await readRepositoryFile(new URL('../ci/github/workflows/install-mid.yml',import.meta.url),'utf8');
 const installerActive=await readRepositoryFile(new URL('../.github/workflows/install-mid.yml',import.meta.url),'utf8');
 assert.equal(installer,installerActive,'Installer mirrors must remain byte-identical');
 assert.match(bot,/-f expected_package_sha="\$EXPECTED_PACKAGE_SHA"/);
 assert.match(installer,/expected_package_sha:/);
 assert.match(installer,/required: false/);
 assert.match(installer,/if: github\.event_name == 'workflow_dispatch' && inputs\.expected_package_sha != ''/);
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
 assert.ok(active.includes('gh workflow run install-mid.yml --repo "$GITHUB_REPOSITORY" --ref main'), 'Installer recovery must dispatch without a local checkout');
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
 assert.match(canonical,/gh workflow run install-mid\.yml --repo "\$GITHUB_REPOSITORY" --ref main/);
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
test('queue workflow uses only existing manual preflight and mirrored read-only permissions',async()=>{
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
  '        options: [manifest, discover]',
  '        default: manifest',
  '      manifest:',
  "        description: 'Schema-1 JSON: stableSha, mainSha, changes:[{pr,headSha}]; optional candidateMode/versioning; impact needs review (NO RELEASE)'",
  '        required: false',
  '        type: string'
 ].join('\n'));
 const permissions=canonical.match(/^permissions:\n(?:[ \t].*\n|\n)*/m)?.[0].trimEnd();
 assert.equal(permissions,'permissions:\n  contents: read\n  pull-requests: read\n  issues: read');
 assert.equal((canonical.match(/^\s*permissions\s*:/gm)||[]).length,1,'No job-level permission override');
 assert.doesNotMatch(canonical,/^  schedule:|pull_request_target|: write(?:-all)?\s*$/m);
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

// Proposed native publication fence: structural tests do not certify live lock semantics.
function checkNativePublicationFence(source,install,ruc,manual){
 const uncomment=doc=>doc.replace(/^ *#.*\n/gm,'');
 const splitJobs=doc=>{
  const start=doc.indexOf('\njobs:\n');
  if(start<0)throw Error('Missing workflow jobs');
  const body=doc.slice(start+7),matches=[...body.matchAll(/^  ([a-z][a-z0-9_]*):[ \t]*$/gm)];
  if(!matches.length||new Set(matches.map(x=>x[1])).size!==matches.length)throw Error('Unknown or duplicate jobs');
  return Object.fromEntries(matches.map((m,i)=>[m[1],body.slice(m.index,matches[i+1]?.index??body.length)]));
 };
 const locked=(job,group)=>typeof job==='string'&&uncomment(job).includes('\n    concurrency:\n      group: '+group+'\n      queue: max\n      cancel-in-progress: false\n')&&(job.match(/^    concurrency:/gm)||[]).length===1;
 const must=(condition,why)=>{if(!condition)throw Error('Publication fence: '+why)};
 const s=splitJobs(source),i=splitJobs(install),r=splitJobs(ruc),m=splitJobs(manual);
 const broker=s.merge_package_dispatch;
 const outer=uncomment(source.slice(0,source.indexOf('\njobs:\n')));
 must(outer.includes('\nconcurrency:\n  group: mid-agent-source-release\n  queue: max\n  cancel-in-progress: false\n'),'outer broker lock');
 must(Object.keys(s).length===1&&locked(broker,'mid-pages'),'inner Pages lock');
 must(broker.indexOf('group: mid-pages')<broker.indexOf('    steps:')&&broker.indexOf('    steps:')<broker.indexOf('MID Release Bot Token erzeugen'),'lock precedes privileged work');
 must(broker.includes('node tools/ci/mid-review-premerge-guard.mjs')&&broker.includes('merge_method=squash')&&broker.includes('sha="${EXPECTED_HEAD_SHA}"'),'exact-HEAD merge guard');
 must(broker.includes('gh workflow run install-mid.yml')&&!/gh\s+run\s+watch|gh\s+run\s+wait/.test(broker),'dispatch only, no wait while holding locks');
 for(const [jobs,names,scope] of [[r,['publish','publish_fast'],'RUC'],[i,['deploy_pages_1','deploy_pages_2','deploy_pages_3'],'Installer'],[m,['deploy_pages_1','deploy_pages_2','deploy_pages_3'],'manual']]){
  const publishers=Object.entries(jobs).filter(([,body])=>body.includes('uses: actions/deploy-pages@')).map(([name])=>name).sort();
  must(JSON.stringify(publishers)===JSON.stringify([...names].sort()),scope+' publisher inventory');
  for(const name of names)must(locked(jobs[name],'mid-pages'),scope+' lock '+name);
 }
 must(locked(i.finalize_release,'mid-pages'),'Stable finalizer lock');
 must(locked(i.catalog_release,'mid-agent-source-release')&&!locked(i.catalog_release,'mid-pages'),'catalog lock');
 const catalogHeader=uncomment(i.catalog_release.split('\n    steps:')[0]);
 must(/needs:\s*\n(?:      - [^\n]+\n)*      - finalize_release[ \t]*\n/.test(catalogHeader)||/needs: \[[^\]\n]*\bfinalize_release\b[^\]\n]*\]/.test(catalogHeader),'catalog waits for finalizer after Pages lock released');
 for(const name of ['calculate','prepare','qualify_fast','prepare_fast'])must(r[name]&&!r[name].includes('group: mid-pages'),'RUC compute must not hold publication lock');
 for(const name of ['prepare_release','verify_core','verify_core_shards','verify_heavy'])must(i[name]&&!i[name].includes('group: mid-pages'),'Installer QA must not hold publication lock');
 return true;
}
test('native publication fence serializes only production transition and Pages publishers',async()=>{
 const read=p=>readRepositoryFile(new URL('../'+p,import.meta.url),'utf8');
 const [s,mirror,i,r,m]=await Promise.all(['.github/workflows/agent-source-release.yml','ci/github/workflows/agent-source-release.yml','.github/workflows/install-mid.yml','.github/workflows/mid-ruc-preprocess.yml','.github/workflows/deploy.yml'].map(read));
 assert.equal(s,mirror);assert.equal(checkNativePublicationFence(s,i,r,m),true);
 for(const args of [[s.replace('      group: mid-pages','      group: wrong'),i,r,m],[s.replace('      queue: max\n      cancel-in-progress: false','      queue: max\n      cancel-in-progress: true'),i,r,m],[s.replace('gh workflow run install-mid.yml','gh run watch 123; gh workflow run install-mid.yml'),i,r,m],[s.replace('node tools/ci/mid-review-premerge-guard.mjs','echo skipped'),i,r,m],[s,i,r.replace('      group: mid-pages','      group: wrong'),m],[s,i,r,m.replace('      group: mid-pages','      group: wrong')],[s,i.replace('      group: mid-pages','      group: wrong'),r,m],[s,i.replace('      group: mid-agent-source-release','      group: mid-pages'),r,m],[s,i,r+'\n  unexpected:\n    steps:\n      - uses: actions/deploy-pages@fake\n',m]])assert.throws(()=>checkNativePublicationFence(...args),/Publication fence:/);
});

import {collectClosedPredecessor} from '../tools/ci/release-reservation-observation.mjs';
import {inspectInstallerJobObservation} from '../tools/ci/release-chain-integrity.mjs';
test('normal premerge requires complete predecessor, rejects missing/mixed gates and never waits on the catalogue',async()=>{
 const base='b'.repeat(40),pack='a'.repeat(40),version='0.9.85.532',repo={id:1305110795,full_name:'MeteoMartini/MID'},ts='2026-11-29T12:12:18Z';
 const run={id:42,name:'MID-Release aus ZIP installieren und veröffentlichen',workflow_id:315863138,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',head_branch:'main',head_sha:pack,repository:repo,head_repository:repo,run_attempt:1,status:'completed',conclusion:'success',created_at:ts,updated_at:ts};
 const names=['Release-ZIP prüfen und immutable Snapshot vorbereiten','Release-Core, Build, Audit und iOS prüfen',...[1,2,3,4].map(n=>'Release-Core-Regression · core-'+n+'/4'),...[1,2,3].map(n=>'Release-Heavy · heavy-unified-map · '+n+'/3'),'Release-Heavy · heavy-mountain-visual ·','Release-Heavy · heavy-native-map ·','Release-Heavy · heavy-browser-state ·','Vollständig geprüften Release sammeln und committen','GitHub-Pages-Artefakt parallel vorbereiten','Geprüften MID-Worker sicher automatisch veröffentlichen','Erfolgreichen Pages-/Worker-Release finalisieren','SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren',...[1,2,3].map(n=>'MID auf GitHub Pages veröffentlichen · Versuch '+n),...[1,2].map(n=>'Pages-Retry abkühlen · '+n)];
 const inv='actions/runs?head_sha='+pack+'&per_page=100',runPath='actions/runs/42',attempt=runPath+'/attempts/1',jobs=attempt+'/jobs?per_page=100',tag='git/ref/tags/v'+version,release='releases/latest';
 const table={'branches/main':{name:'main',protected:true,commit:{sha:base}},'branches/mid-stable':{name:'mid-stable',protected:true,commit:{sha:base}},[release]:{id:7,tag_name:'v'+version,target_commitish:base,draft:false,prerelease:false,published_at:ts},[tag]:{ref:'refs/tags/v'+version,object:{type:'commit',sha:base}},['git/commits/'+base]:{sha:base,parents:[{sha:pack}]},[inv]:{total_count:2,workflow_runs:[run,{...run,id:43,event:'push',conclusion:'skipped'}]},[runPath]:run,[attempt]:run,[jobs]:{total_count:names.length,jobs:names.map((name,i)=>({name,id:100+i,run_id:42,run_attempt:1,head_sha:pack,status:'completed',conclusion:['MID auf GitHub Pages veröffentlichen · Versuch 1','MID auf GitHub Pages veröffentlichen · Versuch 3','Pages-Retry abkühlen · 2','GitHub-Pages-Artefakt parallel vorbereiten'].includes(name)?'skipped':'success'}))}};
 const cases=[
  [()=>{},()=>{},'PREDECESSOR_CATALOG_CLOSURE_OBSERVED'],
  [d=>d[release].target_commitish=pack,()=>{},'HOLD_CATALOG_NOT_CONFIRMED'],
  [d=>delete d[release].published_at,()=>{},'HOLD_CATALOG_NOT_CONFIRMED'],
  [d=>d[release].published_at='2026-11-31T12:12:18Z',()=>{},'HOLD_CATALOG_NOT_CONFIRMED'],
  [d=>d[tag].object.sha=pack,()=>{},'HOLD_CATALOG_NOT_CONFIRMED'],
  [d=>{d[inv].workflow_runs[0].status='in_progress'},()=>{},'HOLD_INSTALLER_INVENTORY'],
  [d=>{d[inv].workflow_runs.push({...run,id:44});d[inv].total_count++},()=>{},'HOLD_INSTALLER_INVENTORY'],
  [d=>{d[jobs].jobs.find(x=>x.name.includes('core-1/4')).conclusion='failure'},()=>{},'HOLD_INSTALLER_GATES_UNVERIFIED'],
  [d=>{d[jobs].jobs[0].run_attempt=2},()=>{},'HOLD_INSTALLER_INVENTORY'],
  [()=>{},(x,p,n)=>{if(p==='branches/main'&&n===2)x.commit.sha=pack},'HOLD_RELEASE_REF_DRIFT'],
  [()=>{},(x,p,n)=>{if(p===inv&&n===2){x.workflow_runs.push({...run,id:44});x.total_count++}},'HOLD_INSTALLER_INVENTORY_DRIFT'],
  [()=>{},(x,p,n)=>{if(p===runPath&&n===2)x.run_attempt=2},'HOLD_INSTALLER_ATTEMPT'],
  [()=>{},(x,p,n)=>{if(p===release&&n===2)x.id++},'HOLD_CATALOG_NOT_CONFIRMED'],
  [()=>{},(x,p,n)=>{if(p===release&&n===2)x.published_at='2026-11-29T12:12:19Z'},'HOLD_CATALOG_NOT_CONFIRMED']
 ];
 for(const [mut,drift,state] of cases){
  const d=structuredClone(table),calls={};mut(d);
  const r=await collectClosedPredecessor({baseSha:base,version,get:async p=>{calls[p]=(calls[p]||0)+1;assert.ok(Object.hasOwn(d,p));const x=structuredClone(d[p]);drift(x,p,calls[p]);return x;},inspectInstaller:inspectInstallerJobObservation});
  assert.equal(r.state,state);assert.equal(r.mergeAuthorized,false);assert.equal(r.releaseAuthorized,false);assert.ok(Object.values(calls).reduce((a,b)=>a+b,0)<=15);
 }
 const guard=await readRepositoryFile(new URL('../tools/ci/mid-review-premerge-guard.mjs',import.meta.url),'utf8');
 assert.ok(guard.includes('if(main.commit.sha===sourceBaseSha&&stable.commit.sha===sourceBaseSha)'));
 assert.ok(guard.indexOf('await collectClosedPredecessor')<guard.indexOf('const data=await collectMidReviews'));
 assert.ok(guard.includes("return block('PREDECESSOR_NOT_CLOSED')"));
 assert.ok(guard.includes('if(main.commit.sha!==stable.commit.sha&&main.commit.sha===sourceBaseSha)'));
 assert.ok(guard.includes('await auditFailedRelease('));
});

test('release App identity and restricted token scope fail closed before every Source Bot write',async()=>{
 const {mkdtemp,writeFile,rm}=await import('node:fs/promises');
 const {tmpdir}=await import('node:os');const {join,delimiter}=await import('node:path');
 const read=p=>readRepositoryFile(new URL('../'+p,import.meta.url),'utf8');
 const w=await read('.github/workflows/agent-source-release.yml');assert.equal(w,await read('ci/github/workflows/agent-source-release.yml'));
 const start=w.indexOf('      - name: Release-App und exakten Repository-Scope lesend verifizieren\n');
 const end=w.indexOf('      - name: Geprüften PR robust identifizieren\n',start);
 assert.ok(start>w.indexOf('      - name: MID Release Bot Token erzeugen')&&end>start&&end<w.indexOf('      - name: Geprüften Agent-PR automatisch zusammenführen'));
 const step=w.slice(start,end);assert.ok(step.includes('timeout-minutes: 1'));assert.ok(step.includes('GH_TOKEN: ${{ steps.release_app_token.outputs.token }}'));assert.ok(step.includes('MID_APP_SLUG: ${{ steps.release_app_token.outputs.app-slug }}'));assert.ok(step.includes('MID_APP_INSTALLATION_ID: ${{ steps.release_app_token.outputs.installation-id }}'));assert.doesNotMatch(step,/continue-on-error|if:|POST|PATCH|PUT|DELETE/);
 const script=step.split('        run: |\n')[1].trimEnd().split('\n').map(l=>l.slice(10)).join('\n')+'\n';
 const base={GITHUB_REPOSITORY:'MeteoMartini/MID',GITHUB_REPOSITORY_ID:'1305110795',MID_APP_SLUG:'mid-release-bot-meteomartini',MID_APP_INSTALLATION_ID:'123',GH_TOKEN:'test-nonsecret-placeholder',APP:JSON.stringify({id:5059236,slug:'mid-release-bot-meteomartini',owner:{id:75040651,login:'MeteoMartini'}}),REPOS:JSON.stringify({total_count:1,repositories:[{id:1305110795,full_name:'MeteoMartini/MID'}]}),BOT:JSON.stringify({id:333327823,login:'mid-release-bot-meteomartini[bot]',type:'Bot'}),FAIL_PATH:''};
 const dir=await mkdtemp(join(tmpdir(),'mid-release-app-test-'));
 try{
  await writeFile(join(dir,'gh'),['#!/bin/bash','set -eu','[[ "$#" == 4 && "$1" == api && "$2" == --method && "$3" == GET ]] || exit 99','[[ "$4" != "$FAIL_PATH" ]] || exit 1','case "$4" in',' /apps/mid-release-bot-meteomartini) printf "%s" "$APP";;'," '/installation/repositories?per_page=100') printf '%s' \"$REPOS\";;"," '/users/mid-release-bot-meteomartini%5Bbot%5D') printf '%s' \"$BOT\";;",' *) exit 98;;','esac',''].join('\n'),{mode:0o700});
  const cases=[
   ['positive',{},true],
   ['foreign repository',{GITHUB_REPOSITORY:'other/MID'}],['foreign repository ID',{GITHUB_REPOSITORY_ID:'1'}],['foreign slug',{MID_APP_SLUG:'foreign'}],['missing token',{GH_TOKEN:''}],['invalid installation ID',{MID_APP_INSTALLATION_ID:'0'}],
   ['malformed app',{APP:'{bad'}],['multiple app objects',{APP:'{} '+base.APP}],['multiple scope objects',{REPOS:'{} '+base.REPOS}],['multiple bot objects',{BOT:'{} '+base.BOT}],
   ['foreign app ID',{APP:base.APP.replace('5059236','123')}],['foreign app slug',{APP:base.APP.replace('mid-release-bot-meteomartini','other')}],['wrong owner ID',{APP:base.APP.replace('75040651','1')}],['wrong owner login',{APP:base.APP.replace('MeteoMartini','other')}],
   ['broad scope',{REPOS:base.REPOS.replace('"total_count":1','"total_count":2')}],['wrong repository ID',{REPOS:base.REPOS.replace('1305110795','1')}],['wrong repository name',{REPOS:base.REPOS.replace('MeteoMartini/MID','other/MID')}],['extra repo',{REPOS:JSON.stringify({total_count:1,repositories:[{id:1305110795,full_name:'MeteoMartini/MID'},{id:1,full_name:'other/MID'}]})}],['missing inventory',{REPOS:'{}'}],
   ['wrong bot ID',{BOT:base.BOT.replace('333327823','1')}],['wrong bot type',{BOT:base.BOT.replace('"Bot"','"User"')}],['wrong bot login',{BOT:base.BOT.replace('mid-release-bot-meteomartini','other')}],
   ['app read denied',{FAIL_PATH:'/apps/mid-release-bot-meteomartini'}],['scope read denied',{FAIL_PATH:'/installation/repositories?per_page=100'}],['bot read denied',{FAIL_PATH:'/users/mid-release-bot-meteomartini%5Bbot%5D'}]
  ];
  for(const [name,patch,ok] of cases){
   const r=spawnSync('bash',['-c',script],{env:{...process.env,...base,...patch,PATH:dir+delimiter+process.env.PATH},encoding:'utf8',timeout:5000,maxBuffer:16384});
   if(r.error)throw r.error;
   assert.equal(r.status,ok?0:1,name);assert.equal(r.stdout.includes('scope verified'),Boolean(ok),name);
   assert.ok(!(r.stdout+r.stderr).includes(base.GH_TOKEN),name);
  }
 }finally{await rm(dir,{recursive:true,force:true});}
});

// Structured guard halt evidence is diagnostic, never a mitigation permit.
await import('../tools/ci/review-halt-receipt.test.mjs');

// Independent read-only consumer; only bounded real ZIP bytes and fresh metadata qualify diagnostic evidence.
await import('../tools/ci/review-halt-consumer.test.mjs');

// Published-Stable first-parent budget observation; never a reservation.
await import('../tools/ci/review-mitigation-budget.test.mjs');

// Promotion wakeup must reject duplicate dispatches and catalogue identity drift.
await import('../tools/ci/release-train-wakeup.test.mjs');

// Broker shadow must use the same complete Installer inventory as the wakeup.
await import('../tools/ci/release-broker-shadow.test.mjs');

// Exercise the shared catalogue contract independently of broker and wakeup transport.
await import('../tools/ci/release-reservation-observation.test.mjs');
