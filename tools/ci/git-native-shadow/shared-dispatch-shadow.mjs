// Q3c qualification model: ONLY an in-memory create-only store and mock dispatch.
// No network or operational adapter. The protected host, old publisher fence,
// completeness of inventory, and native atomicity still require qualification.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {claimIdentity,acquireAtomicClaim} from '../cd-atomic-claim.mjs';
import {validateReleaseIdentity} from './release-identity-v2.mjs';
import {logicalDispatchSlot} from './dispatch-identity-shadow.mjs';

const version=/^(?:0|20\d\d)(?:\.(?:0|[1-9]\d*)){3}$/;
const greater=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);
  assert.ok([...x,...y].every(Number.isSafeInteger));for(let i=0;i<4;i++){if(x[i]!==y[i])return x[i]>y[i];}return false;};
const sha=/^[a-f0-9]{40}$/;
const hash=x=>createHash('sha256').update(x).digest('hex');
const hold=(state,extra={})=>Object.freeze({schema:'mid.shared-dispatch-shadow.v1',diagnosticOnly:true,state,...extra,
  releaseAuthorized:false,writeAuthorized:false,replayAuthorized:false,reuseAuthorized:false,signatureVerified:false});

export function commonClaimScope(record,fromVersion){
  validateReleaseIdentity(record);
  assert.ok(version.test(fromVersion)&&greater(record.version,fromVersion));
  // Existing immutable installer-dispatch namespace, but the canonical HEAD
  // is the merge commit for BOTH transports. Never pass this new scope to the
  // existing ZIP-specific dispatch implementation (its base/head semantics differ).
  return claimIdentity({kind:'installer-dispatch',pr:record.pr,version:fromVersion,
    epochSha:record.workflowSha,baseSha:record.baseSha,headSha:record.mergeSha,round:0});
}

const behaviors=new Set(['ok','claim-create-unknown','claim-readback-drift','final-fence-drift',
  'post-unknown','receipt-failure','run-missing','run-foreign']);
export async function simulateSharedDispatch({legacy,direct,fromVersion,fixture,attempts}){
  assert.equal(legacy.transport.kind,'legacy-zip-v1');assert.equal(direct.transport.kind,'git-tree-v2');
  const common=r=>Object.fromEntries(Object.entries(r).filter(([k])=>k!=='transport'));
  assert.deepEqual(common(legacy),common(direct));
  const canonical=commonClaimScope(legacy,fromVersion);
  assert.deepEqual(canonical,commonClaimScope(direct,fromVersion));
  assert.equal(logicalDispatchSlot(legacy),logicalDispatchSlot(direct));
  const old=claimIdentity({kind:'installer-dispatch',pr:legacy.pr,version:fromVersion,
    epochSha:legacy.workflowSha,baseSha:legacy.mergeSha,headSha:legacy.transport.packageSha,round:0});
  assert.notEqual(old.ref,canonical.ref);
  assert.ok(['fenced','unfenced','unknown'].includes(fixture?.publisherFence));
  assert.ok(['empty','occupied','unknown'].includes(fixture?.legacyInventory));
  assert.ok(Array.isArray(attempts)&&attempts.length>0&&attempts.length<=8);
  assert.ok(attempts.every(a=>['legacy','direct'].includes(a.mode)&&behaviors.has(a.behavior)&&
    typeof a.owner==='string'&&/^[A-Za-z0-9._:-]{1,160}$/.test(a.owner)));
  // These are hypothetical fixture states, never asserted to describe GitHub.
  const refs=new Map(),records=new Map(),receipts=new Map(),runs=new Map();
  let creates=0,posts=0;
  const results=await Promise.all(attempts.map(async a=>{
    const identity=a.mode==='legacy'?legacy:direct;
    if(fixture.publisherFence!=='fenced'||fixture.legacyInventory!=='empty')
      return hold(fixture.legacyInventory==='occupied'?'HOLD_LEGACY_OCCUPIED':'HOLD_UNQUALIFIED_CUTOVER');
    const claim=await acquireAtomicClaim({scope:canonical.scope,owner:a.owner,
      createRecord:async bytes=>{
        const commit=createHash('sha1').update('diagnostic-record\0').update(bytes).digest('hex');
        records.set(commit,bytes);return commit;
      },
      createRef:async(ref,commit)=>{
        creates++;
        assert.equal(ref,canonical.ref);assert.ok(records.has(commit));
        if(refs.has(ref))return {status:422};
        // Synchronous create-only insertion models a single atomic backend.
        refs.set(ref,commit);
        if(a.behavior==='claim-create-unknown')throw Error('simulated lost create response');
        return {status:201,ref,object:{type:'commit',sha:commit}};
      },
      readRef:async ref=>({ref,object:{type:'commit',sha:a.behavior==='claim-readback-drift'?'0'.repeat(40):refs.get(ref)}})
    });
    if(!claim.acquired)return hold('HOLD_CLAIM_'+claim.reason);
    assert.equal(claim.ref,canonical.ref);assert.equal(claim.releaseAuthorized,false);
    assert.equal(refs.get(canonical.ref),claim.commitSha);
    if(a.behavior==='final-fence-drift')return hold('HOLD_FINAL_FENCE_DRIFT');
    posts++; // mock only: never a network call
    const id=80001;
    const run={id,eventSha:identity.transport.eventSha,transport:identity.transport.kind,attempt:1};
    if(a.behavior==='post-unknown'){runs.set(id,run);return hold('HOLD_POST_OUTCOME_UNKNOWN');}
    if(a.behavior==='receipt-failure'){runs.set(id,run);return hold('HOLD_RECEIPT_UNPERSISTED');}
    const receipt={runId:id,claimRef:canonical.ref,claimCommitSha:claim.commitSha,eventSha:identity.transport.eventSha,
      transport:identity.transport.kind,logicalSlot:logicalDispatchSlot(identity),releaseAuthorized:false};
    receipts.set(id,receipt);
    if(a.behavior==='run-missing')return hold('HOLD_RUN_VISIBILITY_UNKNOWN');
    runs.set(id,a.behavior==='run-foreign'?{...run,eventSha:identity.baseSha}:run);
    const observed=runs.get(id);
    if(observed.eventSha!==receipt.eventSha||observed.transport!==receipt.transport||observed.attempt!==1)
      return hold('HOLD_RUN_IDENTITY_MISMATCH');
    return hold('MOCK_RUN_OBSERVED_TRACK_ONLY',{runId:id});
  }));
  assert.ok(posts<=1);
  // A claim without a confirmed receipt/run is NOT proof of nonexecution.
  // Never infer permission to replay, even when the run inventory is empty.
  const observed=results.find(x=>x.state==='MOCK_RUN_OBSERVED_TRACK_ONLY');
  const recovery=hold(observed?'TRACK_ONLY':refs.size?'HOLD_UNCERTAIN_OR_RESERVED':'HOLD_NO_AUTHORITY');
  return hold('SIMULATION_COMPLETE',{logicalSlot:logicalDispatchSlot(legacy),canonicalClaimRef:canonical.ref,
    historicalLegacyClaimRef:old.ref,createAttempts:creates,storedClaims:refs.size,mockPosts:posts,
    persistedReceipts:receipts.size,observedRuns:runs.size,results,recovery});
}

export function inspectCutoverReferencePaths(stdout,baseSha){
  assert.match(baseSha,sha);
  assert.equal(typeof stdout,'string');assert.ok(Buffer.byteLength(stdout)<=256*1024);
  const rows=stdout.trimEnd().split('\n').filter(Boolean).map(line=>{
    assert.ok(line.startsWith(baseSha+':'));const p=line.slice(baseSha.length+1);
    assert.ok(p.length>0&&p.length<1024&&!p.includes('\\')&&!/[\x00-\x1f\x7f]/.test(p)&&p.split('/').every(x=>x&&x!=='.'&&x!=='..'));
    return p;
  });
  const paths=[...new Set(rows)].sort();assert.equal(paths.length,rows.length);
  assert.ok(paths.length>0&&paths.length<=2000);
  const classify=p=>/^(?:ci\/github\/workflows|\.github\/workflows|workflow-patches)\//.test(p)?'workflow':
    /^(?:tools\/ci|tools\/recovery|tools\/release|tools\/ruc)\//.test(p)&&!/\.(?:test|spec)\.[^.]+$/.test(p)?'implementation':
    /^(?:scripts\/test|tests\/)|\.(?:test|spec)\.[^.]+$/.test(p)?'test':'document-or-other';
  const categories=Object.fromEntries(['workflow','implementation','test','document-or-other'].map(k=>[k,paths.filter(p=>classify(p)===k)]));
  for(const p of ['.github/workflows/install-mid.yml','ci/github/workflows/install-mid.yml','tools/ci/mid-installer-dispatch.mjs','tools/ci/installer-build-reuse.mjs'])
    assert.ok(paths.includes(p),'required reference not found: '+p);
  return hold('REFERENCE_INVENTORY_OBSERVED',{baseSha,pathCount:paths.length,inventorySha256:hash(paths.join('\n')+'\n'),categories,
    limitations:['Lexical reference inventory on exact promoted Git tree; not a semantic proof of complete coverage or authorization to replace historical references.']});
}
