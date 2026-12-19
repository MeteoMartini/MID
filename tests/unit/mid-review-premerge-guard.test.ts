import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {assessMidPremerge as check,collectMidReviews,formatMidReviewBlock} from '../../tools/ci/mid-review-premerge-guard.mjs';
const sha='a'.repeat(40),stable='b'.repeat(40),branch='chatgpt/v0.9.85.455-review-native-guard';
const pr={number:777,state:'open',draft:false,base:{ref:'main',sha:stable},head:{ref:branch,sha,repo:{full_name:'MeteoMartini/MID'}}};
const meta={number:777,headRefOid:sha,headRefName:branch,baseRefName:'main',state:'OPEN',isDraft:false};
const input=(x:any={})=>({number:777,sha,branch,sourceBaseSha:stable,before:pr,after:pr,main:{commit:{sha:stable}},stable:{commit:{sha:stable}},data:{meta,threads:[],reviews:[],truncated:false},...x});
const thread=(isResolved:boolean,isOutdated=false,id='t1')=>({isResolved,isOutdated,id});
const review=(state:string,id='r1',author='auditor',submittedAt='2026-11-11T15:00:00Z')=>({state,id,author:{login:author},submittedAt});
const page=(t:any[]=[],r:any[]=[],tNext=false,rNext=false)=>({data:{repository:{pullRequest:{...meta,
 reviewThreads:{nodes:t,pageInfo:{hasNextPage:tNext,endCursor:tNext?'nextT':null as string|null}},
 reviews:{nodes:r,pageInfo:{hasNextPage:rNext,endCursor:rNext?'nextR':null as string|null}}
}}}});
describe('SHA-bound MID merge-time review guard',()=>{
 it('source base must match both CURRENT protected refs, not just live main=Stable',()=>{
  for(const sourceBaseSha of [undefined,'', 'c'.repeat(40)]){
   const result=check(input({sourceBaseSha}));
   expect(result.ok).toBe(false);
   expect(result.reason).toMatch(/^MID_REVIEW_SOURCE_(BASE_UNVERIFIED|DRIFT)$/);
  }
  expect(check(input()).ok).toBe(true);
 });
 it('accepts only verified pre-deploy recovery for the tested main and Stable',()=>{
  const packet='c'.repeat(40);
  const recovery={main:packet,stable,eligibleForReview:true};
  const based={...pr,base:{ref:'main',sha:packet}};
  const state={main:{commit:{sha:packet}},sourceBaseSha:packet,before:based,after:based};
  expect(check(input(state)).ok).toBe(false);
  expect(check(input({...state,recovery})).ok).toBe(true);
  expect(check(input({...state,recovery:{...recovery,stable:sha}})).ok).toBe(false);
  expect(check(input({...state,recovery,data:{meta,threads:[thread(false)],reviews:[],truncated:false}})).ok).toBe(false);
 });
 it('does not claim a clean readback is merge or release authorization',()=>{
  expect(check(input())).toMatchObject({ok:true,mergeAuthorized:false,releaseAuthorized:false,nativeEnforcementRequired:true});
 });
 it.each([false,true])('blocks unresolved review thread, even outdated=%s',outdated=>{
  expect(check(input({data:{meta,threads:[thread(false,outdated)],reviews:[],truncated:false}})).ok).toBe(false);
 });
 it('counts all verified open and resolved threads, including outdated ones, and separates formal requests',()=>{
  const d=check(input({data:{meta,threads:[thread(false,false,'t1'),thread(true,false,'t2'),thread(false,true,'t3'),thread(true,true,'t4')],reviews:[review('CHANGES_REQUESTED','r1'),review('COMMENTED','r2'),review('CHANGES_REQUESTED','r3','second')],truncated:false}}));
  expect(d).toMatchObject({ok:false,reason:'MID_REVIEW_OPEN_THREAD',openThreads:2,resolvedThreads:2,activeChangeRequests:2,mergeAuthorized:false,releaseAuthorized:false});
  expect(formatMidReviewBlock(d)).toBe('MID review BLOCKED: MID_REVIEW_OPEN_THREAD; open_threads=2; resolved_threads=2; active_change_requests=2');
 });
 it('does not count partial or invalid thread evidence as zero or complete',()=>{
  for(const data of [null,{meta,threads:[thread(false),thread(false)],reviews:[],truncated:false},{meta,threads:[thread(false),{id:'bad'}],reviews:[],truncated:false},{meta,threads:[],reviews:[],truncated:true}]){
   const d=check(input({data}));
   expect(d).toMatchObject({ok:false,openThreads:null,resolvedThreads:null,activeChangeRequests:null});
   expect(formatMidReviewBlock(d)).toContain('open_threads=unknown; resolved_threads=unknown; active_change_requests=unknown');
  }
 });
 it('reports known thread counts but unknown formal requests when review evidence is invalid or ambiguous',()=>{
  const invalid=check(input({data:{meta,threads:[thread(false)],reviews:[{id:'bad'}],truncated:false}}));
  expect(invalid).toMatchObject({ok:false,reason:'MID_REVIEW_BAD_REVIEW',openThreads:1,resolvedThreads:0,activeChangeRequests:null});
  const ambiguous=check(input({data:{meta,threads:[],reviews:[review('CHANGES_REQUESTED'),review('APPROVED','r2')],truncated:false}}));
  expect(ambiguous).toMatchObject({ok:false,reason:'MID_REVIEW_AMBIGUOUS_REVIEW_ORDER',openThreads:0,resolvedThreads:0,activeChangeRequests:null});
  const request=check(input({data:{meta,threads:[],reviews:[review('CHANGES_REQUESTED')],truncated:false}}));
  expect(request).toMatchObject({ok:false,reason:'MID_REVIEW_CHANGES_REQUESTED',openThreads:0,resolvedThreads:0,activeChangeRequests:1});
  expect(check(input())).toMatchObject({ok:true,openThreads:0,resolvedThreads:0,activeChangeRequests:0,mergeAuthorized:false,releaseAuthorized:false});
 });
 it('accepts a resolved GitHub conversation but never claims independent approval',()=>{
  expect(check(input({data:{meta,threads:[thread(true)],reviews:[review('COMMENTED')],truncated:false}})))
   .toMatchObject({ok:true,independentlyReviewed:false,reviewDispositionAttested:false,
    mergeAuthorized:false,releaseAuthorized:false,nativeEnforcementRequired:true});
 });
 it('does not invent a required approval for a COMMENTED-only PR',()=>{
  expect(check(input({data:{meta,threads:[],reviews:[review('COMMENTED')],truncated:false}})))
   .toMatchObject({ok:true,independentlyReviewed:false,reviewDispositionAttested:false,
    mergeAuthorized:false,releaseAuthorized:false});
 });
 it('requires real disposition of CHANGES_REQUESTED, not a later comment',()=>{
  const decide=(reviews:any[])=>check(input({data:{meta,threads:[],reviews,truncated:false}})).ok;
  expect(decide([review('CHANGES_REQUESTED'),review('COMMENTED','r2')])).toBe(false);
  expect(decide([review('CHANGES_REQUESTED'),review('APPROVED','r2','auditor','2026-11-11T15:01:00Z')])).toBe(true);
  expect(decide([review('CHANGES_REQUESTED'),review('APPROVED','r2','different','2026-11-11T15:01:00Z')])).toBe(false);
  // A later dismissed *different* review must not clear an outstanding request.
  expect(decide([review('CHANGES_REQUESTED'),review('DISMISSED','r2','auditor','2026-11-11T15:01:00Z')])).toBe(false);
  expect(decide([review('CHANGES_REQUESTED'),review('DISMISSED','r2','different','2026-11-11T15:01:00Z')])).toBe(false);
 });
 it('fails closed when conflicting same-author reviews have the same submission timestamp',()=>{
  const same='2026-11-11T15:00:00Z';
  for(const latest of ['APPROVED','DISMISSED']){
   const original=review('CHANGES_REQUESTED','changes','auditor',same);
   const clearing=review(latest,'clear','auditor',same);
   for(const order of [[original,clearing],[clearing,original]])
    expect(check(input({data:{meta,threads:[],reviews:order,truncated:false}}))).toMatchObject({
     ok:false,reason:'MID_REVIEW_AMBIGUOUS_REVIEW_ORDER'
    });
  }
 });
 it('does not let an interleaved PENDING draft reorder submitted change requests',()=>{
  const reviews=[
   review('APPROVED','approved','auditor','2026-11-11T14:00:00Z'),
   review('PENDING','pending','auditor',null as any),
   review('CHANGES_REQUESTED','changes','auditor','2026-11-11T15:00:00Z')
  ];
  expect(check(input({data:{meta,threads:[],reviews,truncated:false}}))).toMatchObject({
   ok:false,reason:'MID_REVIEW_CHANGES_REQUESTED'
  });
 });
 it('blocks source PR/head/main/Stable drift, missing evidence, duplicates',()=>{
  for(const bad of [
   {after:{...pr,head:{...pr.head,sha:'c'.repeat(40)}}},
   {after:{...pr,state:'closed'}},
   {before:{...pr,head:{...pr.head,repo:{full_name:'other/repo'}}}},
   {main:{commit:{sha:'c'.repeat(40)}}},{stable:{commit:{sha:'c'.repeat(40)}}},
   {data:null},{data:{meta,threads:[],reviews:[],truncated:true}},
   {data:{meta,threads:[thread(true),thread(true)],reviews:[],truncated:false}}
  ])expect(check(input(bad)).ok).toBe(false);
 });
 it('includes later pages with newly reported unresolved review',async()=>{
  let n=0;
  const pages=[page([thread(true,false,'t1')],[review('COMMENTED')],true,true),
   page([thread(false,false,'t2')],[review('CHANGES_REQUESTED','r2')])];
  const cursors:any[]=[];
  const data=await collectMidReviews(async cursorsForPage=>{
   cursors.push(cursorsForPage);
   return pages[n++];
  },777,sha);
  expect(cursors).toEqual([
   {threadAfter:null,reviewAfter:null},
   {threadAfter:'nextT',reviewAfter:'nextR'}
  ]);
  expect(data.threads).toHaveLength(2);
  expect(data.reviews).toHaveLength(2);
  expect(check(input({data})).ok).toBe(false);
 });
 it('fails closed on HTTP-like GraphQL errors, invalid pagination and changed head',async()=>{
  const gqlFail=page();(gqlFail as any).errors=[{message:'403'}];
  await expect(collectMidReviews(async()=>gqlFail,777,sha)).rejects.toThrow();
  const bad=page([],[],true,false);bad.data.repository.pullRequest.reviewThreads.pageInfo.endCursor=null;
  await expect(collectMidReviews(async()=>bad,777,sha)).rejects.toThrow();
  const changed=page();changed.data.repository.pullRequest.headRefOid='c'.repeat(40);
  await expect(collectMidReviews(async()=>changed,777,sha)).rejects.toThrow();
 });
 it('keeps workflow twins, trusted Stable guard and existing merge ZIP installer path',()=>{
  const a=readFileSync('.github/workflows/agent-source-release.yml','utf8');
  const b=readFileSync('ci/github/workflows/agent-source-release.yml','utf8');
  expect(a).toBe(b);
  expect(a.indexOf('node tools/ci/mid-review-premerge-guard.mjs')).toBeGreaterThan(0);
  expect(a.indexOf('node tools/ci/mid-review-premerge-guard.mjs')).toBeLessThan(a.indexOf('gh api --method PUT '));
  expect(a).toContain('ref: ${{ github.workflow_sha }}');
  expect(a).toContain('EXPECTED_WORKFLOW_SHA');
  expect(a).toContain('git rev-parse HEAD');
  expect(a).not.toContain('ref: mid-stable');
  expect(a).toContain('git push origin HEAD:main');
  expect(a).toContain('node tools/ci/mid-installer-dispatch.mjs');
  expect(a).toContain('EXPECTED_PACKAGE_SHA: ${{ steps.package.outputs.package_sha || steps.pr.outputs.package_sha }}');
  expect(readFileSync('tools/ci/mid-installer-dispatch.mjs','utf8')).toContain("{ref:'main',inputs:{expected_package_sha:zip}}");
  expect(a).toContain('package_parent="$(git rev-parse HEAD^)"');
  expect(a).toContain('changed_paths="$(git diff-tree --no-commit-id --name-only -r HEAD)"');
  expect(a).toContain('[ "$changed_paths" != "MID-professional-replacement.zip" ]');
  expect(a.indexOf('git diff-tree --no-commit-id --name-only -r HEAD'))
   .toBeLessThan(a.indexOf('git push origin HEAD:main'));
  expect(a.indexOf('git rev-parse HEAD^')).toBeLessThan(a.indexOf('git push origin HEAD:main'));
 });
});

describe('review-halt receipt evidence is not merge authority',()=>{
 it('binds only validated review inventory and exact protected repository scope',()=>{
  const identity={id:1305110795,full_name:'MeteoMartini/MID'};
  const p={...pr,head:{...pr.head,repo:identity},base:{...pr.base,repo:identity}};
  const data={meta,threads:[thread(false)],reviews:[review('COMMENTED')],truncated:false};
  const ref={protected:true,commit:{sha:stable}};
  const args={before:p,after:p,main:ref,stable:ref,data};
  const result=check(input(args));
  expect(result).toMatchObject({ok:false,reason:'MID_REVIEW_OPEN_THREAD',observedMainSha:stable,observedStableSha:stable,mergeAuthorized:false,releaseAuthorized:false});
  expect(result.reviewInventorySha256).toMatch(/^[a-f0-9]{64}$/);
  expect(check(input({...args,data:{...data,reviews:[review('CHANGES_REQUESTED')]}})).reviewInventorySha256).not.toBe(result.reviewInventorySha256);
  for(const patch of [{main:{...ref,protected:false}},{after:{...p,head:{...p.head,repo:{...identity,id:1}}}},{data:{...data,truncated:true}},{data:{...data,reviews:[review('CHANGES_REQUESTED'),review('APPROVED','r2')]}}]){
   const d=check(input({...args,...patch}));expect(d.ok).toBe(false);expect(d.reviewInventorySha256).toBeUndefined();
  }
  expect(check(input({...args,data:{...data,threads:[thread(true)]}})).reviewInventorySha256).toBeUndefined();
 });
 it('archives a halt only after the actual merge guard failed and a separate read-only scope check passed',()=>{
  const workflow=readFileSync('ci/github/workflows/agent-source-release.yml','utf8');
  expect(workflow).toBe(readFileSync('.github/workflows/agent-source-release.yml','utf8'));
  expect(workflow).toContain("failure() && steps.merge.outcome == 'failure' && steps.merge.outputs.review_halt_receipt != ''");
  expect(workflow).toContain("steps.review_halt_scope.outcome == 'success'");
  expect(workflow).toContain('gh api --method GET /installation/repositories');
  expect(workflow).toContain('.id == 5059236');
  expect(workflow).toContain('if-no-files-found: error');
  expect(workflow).not.toContain('continue-on-error: true');
  expect(workflow.indexOf('node tools/ci/mid-review-premerge-guard.mjs')).toBeLessThan(workflow.indexOf('gh api --method PUT '));
 });
});
