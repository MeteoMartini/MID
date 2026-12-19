import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectReviewBudget,collectReviewBudget} from './review-mitigation-budget.mjs';
const a='a'.repeat(40),b='b'.repeat(40),c='c'.repeat(40),d='d'.repeat(40),e='e'.repeat(40),f='f'.repeat(40),g='1'.repeat(40),repo={id:1305110795,full_name:'MeteoMartini/MID'},branch='chatgpt/test',version='0.9.85.534';
const commit=(sha,parents,message='fix')=>({sha,parents:parents.map(sha=>({sha})),commit:{message}});
const comp=(from,cs)=>({status:'ahead',base_commit:{sha:from},merge_base_commit:{sha:from},behind_by:0,ahead_by:cs.length,total_commits:cs.length,commits:cs});
const pub=(sha,version,i)=>({version,tag:{ref:'refs/tags/v'+version,object:{type:'commit',sha}},release:{id:i,tag_name:'v'+version,target_commitish:sha,draft:false,prerelease:false,published_at:'2026-11-29T0'+i+':00:00Z'}});
const trailer=n=>'fix\n\nMID-Review-Mitigation: '+version+'/'+n+'-of-4';
function fixture(){const cs=[commit(d,[a],trailer(1)),commit(e,[d,b]),commit(f,[e],trailer(2)),commit(g,[f,c])],pr={number:42,state:'open',draft:false,commits:4,head:{sha:g,ref:branch,repo},base:{sha:c,ref:'main',repo}},ref={protected:true,commit:{sha:c}};return {pr,main:structuredClone(ref),stable:structuredClone(ref),comparison:comp(c,cs),prCommits:structuredClone(cs),publications:[pub(a,'0.9.85.531',1),pub(b,'0.9.85.532',2),pub(c,'0.9.85.533',3)],relations:[comp(a,[commit(b,[a])]),comp(b,[commit(c,[b])])],target:{fromVersion:'0.9.85.533',toVersion:version,requireSourceOfTruth:true},final:{pr:structuredClone(pr),main:c,stable:c}};}
const check=(x,reason)=>{const r=inspectReviewBudget(x);assert.equal(r.state,'HOLD');assert.equal(r.reason,reason);assert.equal(r.mitigationAuthorized,false);};
test('two Stable merges never reset earlier rounds; unauthenticated checkpoint cannot permit writes',()=>{const x=fixture();let r=inspectReviewBudget(x);assert.equal(r.state,'BUDGET_HISTORY_OBSERVED');assert.equal(r.observedRounds,2);assert.equal(r.remainingObserved,2);assert.equal(r.stableIntegrations,2);assert.equal(r.reason,'NO_AUTHENTICATED_CHECKPOINT');x.checkpoint={schema:'mid.review-budget-checkpoint.v1',pr:42,branch,version,root:a,head:d,observedRounds:1};r=inspectReviewBudget(x);assert.equal(r.checkpointContinuityObserved,true);assert.equal(r.checkpointAuthenticated,false);assert.equal(r.budgetReserved,false);assert.equal(r.writeAuthorized,false);});
test('refuses lost checkpoint, wrong checkpoint scope and incorrect historical count',()=>{for(const [head,rounds,reason] of [[b,1,'CHECKPOINT_HEAD_NOT_ON_SPINE'],[d,0,'CHECKPOINT_COUNT_DRIFT']]){const x=fixture();x.checkpoint={schema:'mid.review-budget-checkpoint.v1',pr:42,branch,version,root:a,head,observedRounds:rounds};check(x,reason);}const x=fixture();x.checkpoint={schema:'mid.review-budget-checkpoint.v1',pr:43,branch,version,root:a,head:d,observedRounds:1};check(x,'CHECKPOINT_SCOPE_MISMATCH');});
test('refuses unknown publication, nonmonotone Stable, merge trailers, incomplete side ancestry and mismatched inventory',()=>{for(const [mutate,reason] of [[x=>x.publications[1].release.target_commitish=a,'STABLE_PUBLICATION_UNVERIFIED'],[x=>x.relations[0].behind_by=1,'STABLE_ANCESTRY_UNVERIFIED'],[x=>{x.comparison.commits[1].commit.message=trailer(2);x.prCommits[1].commit.message=trailer(2);},'UNTRUSTED_MERGE_OR_TRAILER'],[x=>x.prCommits[1].commit.message='different','PR_COMPARE_MISMATCH'],[x=>x.comparison.ahead_by=5,'HISTORY_INCOMPLETE'],[x=>x.final.pr.head.sha=d,'LIVE_REF_OR_PR_DRIFT'],[x=>{x.comparison.commits[2].commit.message=trailer(1);x.prCommits[2].commit.message=trailer(1);},'ROUND_TRAILER_INVALID_OR_EXHAUSTED']]){const x=fixture();mutate(x);check(x,reason);}});
test('four rounds exhaust budget and fifth round is rejected',()=>{const x=fixture();let last=g;for(let n=3;n<=4;n++){const next=String(n).repeat(40),v=commit(next,[last],trailer(n));x.comparison.commits.push(v);x.prCommits.push(structuredClone(v));last=next;}x.pr.head.sha=x.final.pr.head.sha=last;x.pr.commits=x.final.pr.commits=6;x.comparison.ahead_by=x.comparison.total_commits=6;check(x,'BUDGET_EXHAUSTED');const v=commit('5'.repeat(40),[last],trailer(5));x.comparison.commits.push(v);x.prCommits.push(structuredClone(v));x.pr.head.sha=x.final.pr.head.sha=v.sha;x.pr.commits=x.final.pr.commits=7;x.comparison.ahead_by=x.comparison.total_commits=7;check(x,'ROUND_TRAILER_INVALID_OR_EXHAUSTED');});
test('GET-only collector reads exact evidence twice and refuses publication drift',async()=>{const f=fixture(),map={'pulls/42':f.pr,'branches/main':f.main,'branches/mid-stable':f.stable,['compare/'+c+'...'+g]:f.comparison,'pulls/42/commits?per_page=100':f.prCommits,['compare/'+a+'...'+b]:f.relations[0],['compare/'+b+'...'+c]:f.relations[1]};for(const p of f.publications){map['git/ref/tags/v'+p.version]=p.tag;map['releases/tags/v'+p.version]=p.release;}const counts=new Map(),get=async p=>{assert.ok(Object.hasOwn(map,p));counts.set(p,(counts.get(p)??0)+1);return structuredClone(map[p]);};const input={number:42,get,readVersion:async sha=>f.publications.find(p=>p.tag.object.sha===sha).version,readTarget:async sha=>{assert.equal(sha,g);return f.target;}};assert.equal((await collectReviewBudget(input)).observedRounds,2);assert.equal(counts.get('git/ref/tags/v0.9.85.532'),2);let n=0;input.get=async p=>{const x=await get(p);if(p==='git/ref/tags/v0.9.85.532'&&++n===2)x.object.sha=a;return x;};assert.equal((await collectReviewBudget(input)).reason,'PUBLICATION_READBACK_DRIFT');});

test('historical review budget shares strict catalogue timestamp admission',()=>{for(const t of ['2026-11-29','2026-11-29T02:00:00+00:00','2026-11-29T02:00:00.000Z','2026-11-31T02:00:00Z','2026-11-29T24:00:00Z','invalid',null]){const x=fixture();x.publications[1].release.published_at=t;check(x,'STABLE_PUBLICATION_UNVERIFIED');}const x=fixture();assert.equal(inspectReviewBudget(x).state,'BUDGET_HISTORY_OBSERVED');});

for(const [label,target,mutate,expected] of [
 ['comparison message drift','compare',x=>{x.commits[0].commit.message='changed';},'COMMIT_HISTORY_READBACK_DRIFT'],
 ['comparison parent drift','compare',x=>{x.commits[0].parents[0].sha=b;},'COMMIT_HISTORY_READBACK_DRIFT'],
 ['comparison truncation','compare',x=>{x.commits.pop();},'COMMIT_HISTORY_READBACK_DRIFT'],
 ['PR message drift','commits',x=>{x[0].commit.message='changed';},'COMMIT_HISTORY_READBACK_DRIFT'],
 ['duplicate PR commit','commits',x=>{x[1]=structuredClone(x[0]);},'COMMIT_HISTORY_READBACK_DRIFT'],
 ['PR inventory reordering','commits',x=>{x.reverse();},'NO_AUTHENTICATED_CHECKPOINT'],
 ['intermediate PR count drift','pulls/42',x=>{x.commits++;},'LIVE_REF_OR_PR_DRIFT'],
 ['intermediate main protection loss','branches/main',x=>{x.protected=false;},'LIVE_REF_OR_PR_DRIFT'],
 ['intermediate stable protection loss','branches/mid-stable',x=>{x.protected=false;},'LIVE_REF_OR_PR_DRIFT'],
]){
 test('budget history readback: '+label,async()=>{
  const f=fixture(),comparePath='compare/'+c+'...'+g,commitsPath='pulls/42/commits?per_page=100';
  const map={'pulls/42':f.pr,'branches/main':f.main,'branches/mid-stable':f.stable,[comparePath]:f.comparison,[commitsPath]:f.prCommits,['compare/'+a+'...'+b]:f.relations[0],['compare/'+b+'...'+c]:f.relations[1]};
  for(const p of f.publications){map['git/ref/tags/v'+p.version]=p.tag;map['releases/tags/v'+p.version]=p.release;}
  const path=target==='compare'?comparePath:target==='commits'?commitsPath:target;
  const counts=new Map();
  const get=async p=>{assert.ok(Object.hasOwn(map,p));counts.set(p,(counts.get(p)??0)+1);const value=structuredClone(map[p]);if(p===path&&counts.get(p)===2)mutate(value);return value;};
  const result=await collectReviewBudget({number:42,get,readVersion:async sha=>f.publications.find(p=>p.tag.object.sha===sha).version,readTarget:async()=>f.target});
  assert.equal(result.reason,expected,path);
  assert.equal(result.budgetReserved,false);
  assert.equal(result.mitigationAuthorized,false);
  assert.equal(result.releaseAuthorized,false);
  assert.equal(counts.get(comparePath),2);
  assert.equal(counts.get(commitsPath),2);
 });
}
