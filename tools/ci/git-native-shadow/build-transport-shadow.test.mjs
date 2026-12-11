import test from 'node:test';
import assert from 'node:assert/strict';
import {compareTransportBuilds,parseDiagnosticInputs,publicInputKeys} from './build-transport-shadow.mjs';
test('Q2b diagnostic build inputs exclude production variables and reject duplicates',()=>{
  const text=publicInputKeys.map(k=>k+'='+(k==='VITE_WORKER_SAME_ORIGIN_PATH'?'/api/mid-worker':'')).join('\n')+'\n';
  assert.equal(Object.keys(parseDiagnosticInputs(text)).length,8);
  for(const bad of [text+'EXTRA=x\n',text.replace('VITE_ALERT_PROXY_URL=','VITE_METAR_PROXY_URL='),text.replace('VITE_POSTHOG_HOST=','VITE_POSTHOG_HOST=x'),text.replace('/api/mid-worker','/wrong')])assert.throws(()=>parseDiagnosticInputs(bad));
});
test('Q2b separately binds two source identities, permits only declared metadata differences',()=>{
  const historical={package:'a'.repeat(40),merge:'b'.repeat(40),packageTree:'c'.repeat(40),tree:'d'.repeat(40)};
  const hash='e'.repeat(64),version='0.9.85.598';
  const record=(event,tree,stamp)=>({prepared:{version,exactSha256:stamp.repeat(64),sourceInventorySha256:hash},manifest:{schema:'mid.build-parity.v1',releaseAuthorized:false,
    inputs:{sourceSha:event,treeSha:tree,preparedVersion:version,preparedLockSha:hash,preparedTreeSha256:hash,node:'v22.23.5',npm:'10.9.0'},
    identity:{sourceGitSha:event,version,builtAtUtc:stamp,assetsSha256:hash},
    files:[{path:'assets/index.js',bytes:3,sha256:hash},{path:'mid-build-identity.json',bytes:100,sha256:stamp.repeat(64)}]}});
  const a=record(historical.package,historical.packageTree,'1'),b=record(historical.merge,historical.tree,'2');
  const out=compareTransportBuilds(a,b,historical);assert.equal(out.payloadParity,true);assert.equal(out.fullArtifactParity,false);assert.equal(out.releaseAuthorized,false);
  for(const mutate of [x=>x.manifest.identity.sourceGitSha=historical.package,x=>x.manifest.inputs.treeSha=historical.packageTree,x=>x.manifest.inputs.preparedLockSha='f'.repeat(64),x=>x.manifest.files[0].sha256='f'.repeat(64),x=>x.prepared.sourceInventorySha256='f'.repeat(64),x=>x.manifest.identity.assetsSha256='f'.repeat(64),x=>x.manifest.releaseAuthorized=true]){
    const bad=structuredClone(b);mutate(bad);assert.throws(()=>compareTransportBuilds(a,bad,historical));
  }
});
