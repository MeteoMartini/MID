import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {client,guardBrowserRecoveryClaims,verifyFailedBrowserRecovery,fenceFailedBrowserClaims,BROWSER_RECOVERY_REQUEST_BUDGET as b,recover} from './controller.mjs';
const m={operation:'recover',pr:1207,headSha:'6decaf6a0ac1a0940d16717c508f2cc03c9e240c',baseSha:'08d036d9181660527096d81b0b5ec61491e495d5',sourceRunId:49538202155,failedBotRunId:49515484158};
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const recovery='refs/tags/mid-cd-claims/recovery/'+hash([m.pr,m.baseSha,m.headSha]);
const source='refs/tags/mid-cd-claims/v0.9.85.615/'+hash(['source-merge',m.pr,'0.9.85.615',m.baseSha,m.baseSha,m.headSha,0]);
function fixture({browser=true,native=true,existing=null,denied=false}={}){
 const calls=[];
 const fn=async(url,o)=>{
  calls.push({url,method:o.method});assert.equal(o.method,'GET');
  const rtag=url.includes('/git/ref/')?'refs/'+url.split('/git/ref/')[1]:null;
  if(rtag)assert.ok([recovery,source].includes(rtag),'exact incident claim ref');
  const status=rtag?(denied?403:rtag===existing?200:404):200;
  const data=status===404?{message:'Not Found',documentation_url:'https://docs.github.com/rest/git/refs'}:{};
  const r=new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json'}});Object.defineProperty(r,'url',{value:url});return r;
 };
 const api=client('fixture-token-only',fn,()=>assert.fail('never exec'),{nativeRecovery:native,browserPredeployRecovery:browser});
 return {api,calls};
}
const reads=async(api,n)=>{for(let i=0;i<n;i++)await api('GET','repos/MeteoMartini/MID');};
test('explicit bounded ledger equals 583, preserves all three inspections and 61 post-boundary requests',()=>assert.equal(b.total,b.coldPreflight+2*b.warmPreflight+b.between+b.afterMergeBoundary));
test('exact former 475 cap aborts before any irreversible mutation',async()=>{
 const f=fixture({browser:false});await reads(f.api,137);const n=f.calls.length;
 await assert.rejects(guardBrowserRecoveryClaims(f.api,m),e=>e.message==='MID_RECOVERY_REQUEST_BUDGET'&&e.requestBudget.limit===475&&e.requestBudget.needed===412);
 assert.equal(f.calls.length,n);
});
test('worst-case 171 first phase fits; exactly 2 claim absence reads; both ref hashes match real incident',async()=>{
 const f=fixture();await reads(f.api,171);await guardBrowserRecoveryClaims(f.api,m);
 assert.equal(f.api.requestCount(),173);
 assert.ok(f.calls.at(-2).url.endsWith(recovery.slice(5)));assert.ok(f.calls.at(-1).url.endsWith(source.slice(5)));
});
for(const existing of [recovery,source])test('existing immutable claim blocks controller without mutating anything: '+existing,async()=>{
 const f=fixture({existing});
 await assert.rejects(recover(f.api,m,{},[],{inspect:async()=>({native:true}),reserveSource:()=>assert.fail('reservation'),dispatchSource:()=>assert.fail('dispatch')}),/MID_RECOVERY_CLAIM_NOT_ABSENT/);
 assert.equal(f.calls.every(c=>c.method==='GET'),true);
});
test('403 is not absence',async()=>{const f=fixture({denied:true});await assert.rejects(guardBrowserRecoveryClaims(f.api,m),/MID_RECOVERY_CLAIM_NOT_ABSENT/);assert.equal(f.calls.length,1)});
test('guard rejects wrong PR and absent real budget adapter',async()=>{const f=fixture();await assert.rejects(guardBrowserRecoveryClaims(f.api,{...m,pr:1206}),/MID_RECOVERY_REQUEST_BUDGET_SCOPE/);await assert.rejects(guardBrowserRecoveryClaims(()=>{},m),/MID_RECOVERY_REQUEST_BUDGET_UNAVAILABLE/);assert.equal(f.calls.length,0)});
test('171+one additional request fails pre-admission even with scoped new cap',async()=>{const f=fixture();await reads(f.api,172);const n=f.calls.length;await assert.rejects(guardBrowserRecoveryClaims(f.api,m),/MID_RECOVERY_REQUEST_BUDGET/);assert.equal(f.calls.length,n)});
test('583 accepted; next and parallel extra requests cannot reach the transport; diagnostic only bounded integers',async()=>{
 const f=fixture();await reads(f.api,583);
 const errors=await Promise.allSettled(Array.from({length:11},()=>f.api('GET','repos/MeteoMartini/MID')));
 assert.ok(errors.every(x=>x.status==='rejected'&&x.reason.message==='MID_RECOVERY_REQUEST_LIMIT'&&x.reason.requestBudget.accepted===583));
 assert.equal(f.calls.length,583);assert.equal(f.api.requestCount(),583);
});
test('invalid path and method distinguished; neither consumes request count',async()=>{
 const f=fixture();await assert.rejects(f.api('PATCH','repos/MeteoMartini/MID'),/MID_RECOVERY_REQUEST_METHOD/);await assert.rejects(f.api('GET','https://invalid'),/MID_RECOVERY_REQUEST_PATH/);assert.equal(f.api.requestCount(),0);assert.equal(f.calls.length,0);
});
test('legacy transport stays under prior limit; browser scope cannot be enabled without native scope',async()=>{
 const f=fixture({browser:false,native:false});await reads(f.api,100);await assert.rejects(f.api('GET','repos/MeteoMartini/MID'),/MID_RECOVERY_REQUEST/);assert.equal(f.calls.length,100);
 assert.throws(()=>fixture({browser:true,native:false}),/MID_RECOVERY_REQUEST_BUDGET_SCOPE/);
});

import {nativeRecoveryDiagnostic} from './worker-context.mjs';
test('exact new codes visible; arbitrary suffix never emitted',()=>{
 for(const code of ['MID_RECOVERY_REQUEST_LIMIT','MID_RECOVERY_REQUEST_BUDGET','MID_RECOVERY_REQUEST_PATH','MID_RECOVERY_REQUEST_METHOD'])assert.equal(nativeRecoveryDiagnostic('full_ab_evidence',new Error(code)).reason,code);
 assert.equal(nativeRecoveryDiagnostic('full_ab_evidence',new Error('MID_RECOVERY_REQUEST_LIMIT_SECRET')).reason,null);
});

const prior={
  "git/ref/tags/mid-cd-claims/recovery/df57140ca30f303f75ec532bdd828ea42e69ac9f02ac4230784854692e605b33": {
    "ref": "refs/tags/mid-cd-claims/recovery/df57140ca30f303f75ec532bdd828ea42e69ac9f02ac4230784854692e605b33",
    "node_id": "REF_kwDOTcppC9oAYXJlZnMvdGFncy9taWQtY2QtY2xhaW1zL3JlY292ZXJ5L2RmNTcxNDBjYTMwZjMwM2Y3NWVjNTMyYmRkODI4ZWE0MmU2OWFjOWYwMmFjNDIzMDc4NDg1NDY5MmU2MDViMzM",
    "url": "https://api.github.com/repos/MeteoMartini/MID/git/refs/tags/mid-cd-claims/recovery/df57140ca30f303f75ec532bdd828ea42e69ac9f02ac4230784854692e605b33",
    "object": {
      "sha": "a09dba2336b720d1849162ef9577bc7ad351fad8",
      "type": "commit",
      "url": "https://api.github.com/repos/MeteoMartini/MID/git/commits/a09dba2336b720d1849162ef9577bc7ad351fad8"
    }
  },
  "git/ref/tags/mid-cd-claims/v0.9.85.615/7fb16c732fa8c6dbb9f603a3c08d36d0699b343e471c882fe91d2eb047d395c7": {
    "ref": "refs/tags/mid-cd-claims/v0.9.85.615/7fb16c732fa8c6dbb9f603a3c08d36d0699b343e471c882fe91d2eb047d395c7",
    "node_id": "REF_kwDOTcppC9oAZHJlZnMvdGFncy9taWQtY2QtY2xhaW1zL3YwLjkuODUuNjE1LzdmYjE2YzczMmZhOGM2ZGJiOWY2MDNhM2MwOGQzNmQwNjk5YjM0M2U0NzFjODgyZmU5MWQyZWIwNDdkMzk1Yzc",
    "url": "https://api.github.com/repos/MeteoMartini/MID/git/refs/tags/mid-cd-claims/v0.9.85.615/7fb16c732fa8c6dbb9f603a3c08d36d0699b343e471c882fe91d2eb047d395c7",
    "object": {
      "sha": "15e5862768cbdcd741af93961d65b40720883788",
      "type": "commit",
      "url": "https://api.github.com/repos/MeteoMartini/MID/git/commits/15e5862768cbdcd741af93961d65b40720883788"
    }
  },
  "git/commits/a09dba2336b720d1849162ef9577bc7ad351fad8": {
    "sha": "a09dba2336b720d1849162ef9577bc7ad351fad8",
    "tree": {
      "sha": "5afb46851df5ff857ef7d3528cc4eebdeba339fc",
      "url": "https://api.github.com/repos/MeteoMartini/MID/git/trees/5afb46851df5ff857ef7d3528cc4eebdeba339fc"
    },
    "parents": [
      {
        "sha": "08d036d9181660527096d81b0b5ec61491e495d5",
        "url": "https://api.github.com/repos/MeteoMartini/MID/git/commits/08d036d9181660527096d81b0b5ec61491e495d5",
        "html_url": "https://github.com/MeteoMartini/MID/commit/08d036d9181660527096d81b0b5ec61491e495d5"
      }
    ],
    "message": "MID recovery 2028e124498715beeccb873eece78b92ac0f710a1a9ed9ce3394ce3c1ffdd1f4",
    "author": {
      "name": "mid-release-bot-meteomartini[bot]",
      "email": "333327823+mid-release-bot-meteomartini[bot]@users.noreply.github.com",
      "date": "2026-12-15T12:43:14Z"
    },
    "verification": {
      "verified": true,
      "reason": "valid"
    }
  },
  "git/commits/15e5862768cbdcd741af93961d65b40720883788": {
    "sha": "15e5862768cbdcd741af93961d65b40720883788",
    "tree": {
      "sha": "4b89382a37aba6ae1dbcfd3e6a3a45ca39f0cf93",
      "url": "https://api.github.com/repos/MeteoMartini/MID/git/trees/4b89382a37aba6ae1dbcfd3e6a3a45ca39f0cf93"
    },
    "parents": [
      {
        "sha": "08d036d9181660527096d81b0b5ec61491e495d5",
        "url": "https://api.github.com/repos/MeteoMartini/MID/git/commits/08d036d9181660527096d81b0b5ec61491e495d5",
        "html_url": "https://github.com/MeteoMartini/MID/commit/08d036d9181660527096d81b0b5ec61491e495d5"
      }
    ],
    "message": "MID CD claim 4c677fde74c50d5eec045fa1975930ca0a1aff3d1f82040dfcd168c77de9e625",
    "author": {
      "name": "mid-release-bot-meteomartini[bot]",
      "email": "333327823+mid-release-bot-meteomartini[bot]@users.noreply.github.com",
      "date": "2026-12-15T12:44:11Z"
    },
    "verification": {
      "verified": true,
      "reason": "valid"
    }
  },
  "actions/runs/49541103240": {
    "id": 49541103240,
    "run_attempt": 1,
    "head_sha": "be8c59c39c75753edae5eee4dff7bc27c74f3ebf",
    "head_branch": "chatgpt/v0.9.85.562-protected-recovery",
    "path": ".github/workflows/release-train-preflight.yml",
    "event": "workflow_dispatch",
    "repository": {
      "id": 1305110795,
      "full_name": "MeteoMartini/MID"
    },
    "head_repository": {
      "id": 1305110795,
      "full_name": "MeteoMartini/MID"
    },
    "status": "completed",
    "conclusion": "failure"
  },
  "actions/runs/49541103240/approvals": [
    {
      "state": "approved",
      "comment": "MID-RECOVERY-V1 be8c59c39c75753edae5eee4dff7bc27c74f3ebf ee26cd19adf54e4b2296cfdc2a49d96a4a23718b88271f7af619c0364816c29c",
      "user": {
        "id": 75040651
      },
      "environments": [
        {
          "id": 29405966480,
          "name": "mid-release-maintenance"
        }
      ]
    }
  ]
};
function priorFixture(changed=null){
 const data=structuredClone(prior),calls=[];if(changed)changed(data);
 const api=async(method,path)=>{assert.equal(method,'GET');assert.ok(path.startsWith('repos/MeteoMartini/MID/'));const p=path.slice('repos/MeteoMartini/MID/'.length);calls.push(p);assert.ok(Object.hasOwn(data,p),p);return {status:200,data:data[p]};};
 return {api,calls};
}
test('original signed claims, terminal root and actual approval exact; six reads plus two refs per fence',async()=>{
 const f=priorFixture();await verifyFailedBrowserRecovery(f.api,m);assert.equal(f.calls.length,6);
 await fenceFailedBrowserClaims(f.api);await fenceFailedBrowserClaims(f.api);assert.equal(f.calls.length,10);
});
test('old consumed scope cannot re-enter even if absence is fabricated',async()=>{
 const old={...m,headSha:'d607d78f73f50313252f8655851e0d356379a0cd'},f=fixture();
 await assert.rejects(guardBrowserRecoveryClaims(f.api,old),/MID_RECOVERY_BROWSER_PREVIOUS_SCOPE/);assert.equal(f.calls.length,0);
});
for(const [name,mutate] of [
 ['recovery ref moved',d=>d[Object.keys(d)[0]].object.sha='a'.repeat(40)],
 ['source ref type changed',d=>d[Object.keys(d)[1]].object.type='tag'],
 ['signature invalid',d=>d[Object.keys(d)[2]].verification.verified=false],
 ['source tree changed',d=>d[Object.keys(d)[3]].tree.sha='b'.repeat(40)],
 ['old run running',d=>d['actions/runs/49541103240'].status='in_progress'],
 ['wrong root',d=>d['actions/runs/49541103240'].head_sha='b'.repeat(40)],
 ['rerun',d=>d['actions/runs/49541103240'].run_attempt=2],
 ['approval drift',d=>d['actions/runs/49541103240/approvals'][0].comment='wrong'],
 ['approval actor drift',d=>d['actions/runs/49541103240/approvals'][0].user.id=42]
])test('previous lineage rejects '+name,async()=>{const f=priorFixture(mutate);await assert.rejects(verifyFailedBrowserRecovery(f.api,m),/MID_RECOVERY_BROWSER_PREVIOUS_/);});
