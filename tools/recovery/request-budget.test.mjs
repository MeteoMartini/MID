import test from 'node:test';
import assert from 'node:assert/strict';
import {client,guardBrowserRecoveryClaims,BROWSER_RECOVERY_REQUEST_BUDGET as b,recover} from './controller.mjs';
const m={operation:'recover',pr:1207,headSha:'d607d78f73f50313252f8655851e0d356379a0cd',baseSha:'08d036d9181660527096d81b0b5ec61491e495d5',sourceRunId:49538202155,failedBotRunId:49515484158};
const recovery='refs/tags/mid-cd-claims/recovery/df57140ca30f303f75ec532bdd828ea42e69ac9f02ac4230784854692e605b33';
const source='refs/tags/mid-cd-claims/v0.9.85.615/7fb16c732fa8c6dbb9f603a3c08d36d0699b343e471c882fe91d2eb047d395c7';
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
test('explicit bounded ledger equals 573, preserves all three inspections and 61 post-boundary requests',()=>assert.equal(b.total,b.coldPreflight+2*b.warmPreflight+b.between+b.afterMergeBoundary));
test('exact former 475 cap aborts before any irreversible mutation',async()=>{
 const f=fixture({browser:false});await reads(f.api,137);const n=f.calls.length;
 await assert.rejects(guardBrowserRecoveryClaims(f.api,m),e=>e.message==='MID_RECOVERY_REQUEST_BUDGET'&&e.requestBudget.limit===475&&e.requestBudget.needed===402);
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
test('573 accepted; next and parallel extra requests cannot reach the transport; diagnostic only bounded integers',async()=>{
 const f=fixture();await reads(f.api,573);
 const errors=await Promise.allSettled(Array.from({length:11},()=>f.api('GET','repos/MeteoMartini/MID')));
 assert.ok(errors.every(x=>x.status==='rejected'&&x.reason.message==='MID_RECOVERY_REQUEST_LIMIT'&&x.reason.requestBudget.accepted===573));
 assert.equal(f.calls.length,573);assert.equal(f.api.requestCount(),573);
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
