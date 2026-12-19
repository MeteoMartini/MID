import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {prepareMergeOutcome,resolveMergeOutcome,runMergeOutcome} from './mid-merge-outcome.mjs';
const sha=c=>c.repeat(40),repo={id:1305110795,full_name:'MeteoMartini/MID'};
function fixture(){
 const scope={schema:'mid.merge-outcome-scope.v1',number:1076,headSha:sha('b'),baseSha:sha('a'),branch:'chatgpt/v0.9.85.554-closure',botLogin:'mid-release[bot]',workflowSha:sha('a'),botRunId:100,botAttempt:1};
 const pr={number:1076,draft:false,state:'open',merged:false,head:{sha:sha('b'),ref:scope.branch,repo:{...repo}},base:{sha:sha('a'),ref:'main',repo:{...repo}},merge_commit_sha:sha('c')};
 const main={protected:true,commit:{sha:sha('a')}},stable=structuredClone(main);
 const synthetic={sha:sha('c'),tree:{sha:sha('d')},parents:[{sha:sha('a')},{sha:sha('b')}]};
 const merged={sha:sha('e'),tree:{sha:sha('d')},parents:[{sha:sha('a')}],message:'MID Agent-Release PR #1076'};
 const calls=[];
 const get=async p=>{calls.push(p);const value=p==='pulls/1076'?pr:p==='branches/main'?main:p==='branches/mid-stable'?stable:p==='git/commits/'+sha('c')?synthetic:p==='git/commits/'+sha('e')?merged:null;assert.ok(value,'unexpected endpoint '+p);return structuredClone(value);};
 const publish=()=>{Object.assign(pr,{state:'closed',merged:true,merge_commit_sha:sha('e'),merged_by:{id:123,type:'Bot',login:scope.botLogin},merged_at:'2026-12-02T07:00:00Z'});main.commit.sha=sha('e');};
 return {scope,pr,main,stable,synthetic,merged,calls,get,publish};
}
test('one prepared synthetic tree resolves both acknowledged merge and lost response without any write adapter',async()=>{
 for(const responseSha of [null,sha('e')]){
  const f=fixture(),snapshot=await prepareMergeOutcome(f);assert.equal(f.calls.length,7);assert.equal(snapshot.treeSha,sha('d'));f.publish();f.calls.length=0;
  const result=await resolveMergeOutcome({...f,snapshot,responseSha});assert.equal(result.status,'EXACT_MERGE_READBACK_CONFIRMED');assert.equal(result.mergeSha,sha('e'));assert.equal(result.transportOutcomeResolved,responseSha===null);assert.equal(result.mergeRetried,false);assert.equal(result.releaseAuthorized,false);assert.equal(f.calls.length,8);
 }
});
for(const [label,mutate] of [
 ['draft',f=>f.pr.draft=true],['closed PR',f=>f.pr.state='closed'],['merged PR',f=>f.pr.merged=true],['foreign head repo',f=>f.pr.head.repo.id++],['foreign base repo',f=>f.pr.base.repo.full_name='foreign/MID'],['head drift',f=>f.pr.head.sha=sha('f')],['base drift',f=>f.pr.base.sha=sha('f')],['branch drift',f=>f.pr.head.ref='chatgpt/other'],['main drift',f=>f.main.commit.sha=sha('f')],['unprotected main',f=>f.main.protected=false],['unprotected stable',f=>f.stable.protected=false],['wrong synthetic parents',f=>f.synthetic.parents.reverse()],['wrong synthetic ID',f=>f.synthetic.sha=sha('f')],['missing synthetic tree',f=>delete f.synthetic.tree],['same head and base',f=>f.scope.headSha=f.scope.baseSha]
])test('prepare rejects '+label,async()=>{const f=fixture();mutate(f);await assert.rejects(prepareMergeOutcome(f),/MID_MERGE_OUTCOME_UNVERIFIED/);});
for(const [label,mutate] of [
 ['open outcome',f=>f.pr.state='open'],['not merged',f=>f.pr.merged=false],['head drift',f=>f.pr.head.sha=sha('f')],['foreign base',f=>f.pr.base.repo.id++],['different actor',f=>f.pr.merged_by.login='other[bot]'],['human actor',f=>f.pr.merged_by.type='User'],['missing actor ID',f=>delete f.pr.merged_by.id],['invalid date',f=>f.pr.merged_at='2026-02-30T00:00:00Z'],['main drift',f=>f.main.commit.sha=sha('f')],['stable advanced',f=>f.stable.commit.sha=sha('e')],['protection removed',f=>f.stable.protected=false],['wrong parent',f=>f.merged.parents[0].sha=sha('b')],['two parents',f=>f.merged.parents.push({sha:sha('b')})],['wrong tree',f=>f.merged.tree.sha=sha('f')],['foreign commit',f=>f.merged.sha=sha('f')],['foreign merge title',f=>f.merged.message='Other merge'],['synthetic-as-merge',f=>{f.pr.merge_commit_sha=sha('c');f.main.commit.sha=sha('c')}]
])test('resolve rejects '+label+' without replay',async()=>{const f=fixture(),snapshot=await prepareMergeOutcome(f);f.publish();mutate(f);await assert.rejects(resolveMergeOutcome({...f,snapshot}),/MID_MERGE_OUTCOME_UNVERIFIED/);});
test('preflight and final readbacks reject races and API errors',async()=>{
 for(const mode of ['prepare','resolve'])for(const variant of ['main','stable','head','actor','error']){
  const f=fixture(),snapshot=await prepareMergeOutcome(f);if(mode==='resolve')f.publish();let reads=0;
  const get=async p=>{if(p==='pulls/1076'&&++reads===2){if(variant==='error')throw Error('offline');if(variant==='main')f.main.commit.sha=sha('f');if(variant==='stable')f.stable.commit.sha=sha('f');if(variant==='head')f.pr.head.sha=sha('f');if(variant==='actor'&&mode==='resolve')f.pr.merged_by.id++;if(variant==='actor'&&mode==='prepare')f.pr.merge_commit_sha=sha('f');}return f.get(p);};
  await assert.rejects(mode==='prepare'?prepareMergeOutcome({...f,get}):resolveMergeOutcome({...f,get,snapshot}));
 }
});
test('snapshot scope, fields and acknowledged merge SHA cannot be substituted',async()=>{
 const f=fixture(),snapshot=await prepareMergeOutcome(f);f.publish();
 for(const patch of [{scope:{...snapshot.scope,botAttempt:2}},{schema:'other'},{treeSha:null},{extra:true},{stableSha:sha('f')}])await assert.rejects(resolveMergeOutcome({...f,snapshot:{...snapshot,...patch}}));
 for(const responseSha of ['',sha('f'),sha('c')])await assert.rejects(resolveMergeOutcome({...f,snapshot,responseSha}));
});
test('failed-release Stable remains pinned; resolver does not invent a Stable promotion',async()=>{
 const f=fixture();f.stable.commit.sha=sha('f');const snapshot=await prepareMergeOutcome(f);f.publish();const result=await resolveMergeOutcome({...f,snapshot});assert.equal(result.stable,sha('f'));assert.equal(result.releaseAuthorized,false);
});
test('native helper rejects missing host proof before git or API access',async()=>{
 for(const env of [{},{GITHUB_ACTIONS:'true'},{GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:repo.full_name,GITHUB_REF_PROTECTED:'false'}])await assert.rejects(runMergeOutcome('prepare',env),/MID_MERGE_OUTCOME_UNVERIFIED/);
});
test('workflow retains reviewguard and exactly one head-bound PUT; all recovery is GET only',async()=>{
 const workflow=await readFile(new URL('../../ci/github/workflows/agent-source-release.yml',import.meta.url),'utf8'),mirror=await readFile(new URL('../../.github/workflows/agent-source-release.yml',import.meta.url),'utf8');assert.equal(workflow,mirror);
 const start=workflow.indexOf('      - name: Geprüften Agent-PR automatisch zusammenführen'),end=workflow.indexOf('      # Scope evidence',start),merge=workflow.slice(start,end);
 const guard=merge.indexOf('node tools/ci/mid-review-premerge-guard.mjs'),prepare=merge.indexOf('node tools/ci/mid-merge-outcome.mjs prepare'),put=merge.indexOf('gh api --method PUT '),resolve=merge.indexOf('node tools/ci/mid-merge-outcome.mjs resolve');
 assert.ok(guard>0&&prepare>guard&&put>prepare&&resolve>put);assert.equal((merge.match(/gh api --method PUT /g)??[]).length,1);assert.ok(merge.includes('-f merge_method=squash -f sha="${EXPECTED_HEAD_SHA}"'));assert.ok(merge.includes('unset MID_MERGE_RESPONSE_SHA'));assert.ok(merge.includes('steps.release_app_token.outputs.app-slug'));
 const helper=await readFile(new URL('./mid-merge-outcome.mjs',import.meta.url),'utf8');assert.ok(helper.includes("['api','--method','GET','repos/'+REPO+'/'+p]"));assert.equal(helper.includes("'PUT'"),false);assert.equal(helper.includes("'POST'"),false);
});
test('real workflow shell never PUTs after failed preparation and never replays an ambiguous PUT',async()=>{
 const workflow=await readFile(new URL('../../ci/github/workflows/agent-source-release.yml',import.meta.url),'utf8');
 const start=workflow.indexOf('          set -euo pipefail',workflow.indexOf('      - name: Geprüften Agent-PR automatisch zusammenführen'));
 const end=workflow.indexOf('\n\n      # Scope evidence',start),script=workflow.slice(start,end).split('\n').map(l=>l.slice(10)).join('\n');
 const dir=await mkdtemp(path.join(tmpdir(),'mid-merge-shell-'));
 try{
  for(const mode of ['prepare-fails','claim-fails','lost-response-resolved','lost-response-unresolved','merge-rejected','success']){
   const log=path.join(dir,mode+'.calls'),output=path.join(dir,mode+'.out');
   const prefix=`git(){ echo "$EXPECTED_WORKFLOW_SHA"; }
node(){
 case "$1:\${2-}" in
  tools/ci/mid-review-premerge-guard.mjs:) return 0;;
  tools/ci/mid-merge-diagnostic.mjs:*) echo DIAGNOSTIC >> "$DIAGNOSTIC_LOG"; return 0;;
  tools/ci/mid-source-claim.mjs:) [ "$MODE" != claim-fails ] || return 8; return 0;;
  tools/ci/mid-merge-outcome.mjs:prepare) [ "$MODE" != prepare-fails ] || return 7; echo '{}';;
  tools/ci/mid-merge-outcome.mjs:resolve) [ "$MODE" != lost-response-unresolved ] || return 8; echo '{"mergeSha":"${sha('e')}"}';;
  *) return 9;;
 esac
}
gh(){
 echo PUT >> "$CALL_LOG"
 case "$MODE" in
  lost-response-*) return 1;;
  merge-rejected) echo '{"merged":false}';;
  success) echo '{"merged":true,"sha":"${sha('e')}"}';;
  *) return 9;;
 esac
}
`;
   const r=spawnSync('bash',['-c',prefix+script],{cwd:new URL('../../',import.meta.url),env:{PATH:process.env.PATH??'/usr/bin:/bin',MODE:mode,CALL_LOG:log,DIAGNOSTIC_LOG:output+".diagnostic",GITHUB_OUTPUT:output,RUNNER_TEMP:dir,EXPECTED_WORKFLOW_SHA:sha('a'),EXPECTED_HEAD_SHA:sha('b'),PR_NUMBER:'1076',GITHUB_REPOSITORY:repo.full_name},encoding:'utf8',timeout:5000});
   assert.ifError(r.error);let calls='';try{calls=await readFile(log,'utf8')}catch{}
   assert.equal(calls,['prepare-fails','claim-fails'].includes(mode)?'':'PUT\n',mode);
   let diagnostics='';try{diagnostics=await readFile(output+'.diagnostic','utf8')}catch{}
   assert.equal(diagnostics,mode.startsWith('lost-response-')?'DIAGNOSTIC\n':'',mode);
   const success=['lost-response-resolved','success'].includes(mode);assert.equal(r.status===0,success,mode+' '+r.stderr);
   let result='';try{result=await readFile(output,'utf8')}catch{}
   assert.equal(result,success?'merge_sha='+sha('e')+'\n':'',mode);
  }
 }finally{await rm(dir,{recursive:true,force:true});}
});
