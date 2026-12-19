import test from 'node:test';
import assert from 'node:assert/strict';
import {commonClaimScope,simulateSharedDispatch,inspectCutoverReferencePaths} from './shared-dispatch-shadow.mjs';
const sha=c=>c.repeat(40),digest=c=>c.repeat(64);
const legacy={schema:'mid.release-identity.v2',repository:'MeteoMartini/MID',repositoryId:1305110795,version:'0.9.85.598',
  pr:1144,baseSha:sha('a'),headSha:sha('b'),mergeSha:sha('c'),mergeTreeSha:sha('d'),workflowSha:sha('a'),sourceRunId:48474812275,sourceAttempt:1,
  transport:{kind:'legacy-zip-v1',eventSha:sha('e'),packageSha:sha('e'),archiveSha256:digest('f')}};
const direct={...legacy,transport:{kind:'git-tree-v2',eventSha:legacy.mergeSha,projection:'mid.prebuild-source.v1',sourceInventorySha256:digest('1'),sourcePaths:4301}};
const fromVersion='0.9.85.597',fixture={publisherFence:'fenced',legacyInventory:'empty'};
const attempt=(mode,behavior='ok',owner='simulation:'+mode)=>({mode,behavior,owner});
const run=(attempts,other={})=>simulateSharedDispatch({legacy,direct,fromVersion,fixture,attempts,...other});
const noAuthority=r=>{assert.equal(r.diagnosticOnly,true);for(const key of ['releaseAuthorized','writeAuthorized','replayAuthorized','reuseAuthorized','signatureVerified'])assert.equal(r[key],false);};
test('Q3c canonical immutable claim ref is shared by both transports; historical package ref is distinct',async()=>{
  assert.deepEqual(commonClaimScope(legacy,fromVersion),commonClaimScope(direct,fromVersion));
  assert.throws(()=>commonClaimScope(legacy,legacy.version));
  assert.throws(()=>commonClaimScope(legacy,'0.9.85.599'));
  await assert.rejects(run([attempt('legacy')],{direct:{...direct,version:'0.9.85.599'}}));
  for(const modes of [['legacy','direct'],['direct','legacy'],['legacy','legacy'],['direct','direct']]){
    const r=await run(modes.map((mode,i)=>attempt(mode,'ok','simulation:'+i)));
    assert.equal(r.storedClaims,1);assert.equal(r.createAttempts,2);assert.equal(r.mockPosts,1);
    assert.equal(r.persistedReceipts,1);assert.equal(r.observedRuns,1);
    assert.equal(r.results.filter(x=>x.state==='MOCK_RUN_OBSERVED_TRACK_ONLY').length,1);
    assert.notEqual(r.canonicalClaimRef,r.historicalLegacyClaimRef);assert.equal(r.recovery.state,'TRACK_ONLY');
    [r,r.recovery,...r.results].forEach(noAuthority);
  }
});
test('Q3c unqualified old publisher fence or missing/occupied legacy inventory stops before claim',async()=>{
  for(const publisherFence of ['fenced','unfenced','unknown'])for(const legacyInventory of ['empty','occupied','unknown']){
    if(publisherFence==='fenced'&&legacyInventory==='empty')continue;
    const r=await run([attempt('legacy'),attempt('direct')],{fixture:{publisherFence,legacyInventory}});
    assert.equal(r.createAttempts,0);assert.equal(r.mockPosts,0);assert.equal(r.storedClaims,0);
    [r,r.recovery,...r.results].forEach(noAuthority);
  }
});
test('Q3c lost create response, claim readback drift or final fence drift never dispatches',async()=>{
  for(const behavior of ['claim-create-unknown','claim-readback-drift','final-fence-drift']){
    const r=await run([attempt('legacy',behavior),attempt('direct')]);
    assert.equal(r.storedClaims,1);assert.equal(r.mockPosts,0);assert.equal(r.persistedReceipts,0);
    assert.equal(r.recovery.state,'HOLD_UNCERTAIN_OR_RESERVED');[r,r.recovery,...r.results].forEach(noAuthority);
  }
});
test('Q3c unknown POST, lost receipt, missing/foreign run never opens another dispatch',async()=>{
  for(const behavior of ['post-unknown','receipt-failure','run-missing','run-foreign']){
    const r=await run([attempt('direct',behavior),attempt('legacy')]);
    assert.equal(r.storedClaims,1);assert.equal(r.mockPosts,1);
    assert.equal(r.persistedReceipts,['post-unknown','receipt-failure'].includes(behavior)?0:1);
    assert.equal(r.recovery.state,'HOLD_UNCERTAIN_OR_RESERVED');[r,r.recovery,...r.results].forEach(noAuthority);
  }
});
test('Q4 lexical cutover inventory is exact-base-bound and rejects truncated/mixed or duplicate paths',()=>{
  const base=sha('a'),paths=['.github/workflows/install-mid.yml','ci/github/workflows/install-mid.yml','tools/ci/mid-installer-dispatch.mjs','tools/ci/installer-build-reuse.mjs'];
  const raw=paths.map(p=>base+':'+p).join('\n')+'\n';
  const r=inspectCutoverReferencePaths(raw,base);assert.equal(r.pathCount,4);assert.equal(r.categories.workflow.length,2);
  noAuthority(r);
  for(const bad of [raw+base+':'+paths[0]+'\n',raw.replace(base+':',sha('b')+':'),raw.replace(paths[0],'../x'),raw.split('\n').slice(1).join('\n')])assert.throws(()=>inspectCutoverReferencePaths(bad,base));
});
