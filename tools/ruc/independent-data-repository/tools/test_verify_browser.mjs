import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DATA_BASE,expectedSnapshot,verifyBrowserTrace,probeDocument} from './verify_browser.mjs';
const origin='http://127.0.0.1:12345',sha='a'.repeat(64);
function fixture(){const requests=['latest.json?mid_catalog=1','snapshots/'+sha+'.json','latest.json','runs/one.bin','runs/two.bin'].map(key=>({url:DATA_BASE+key,method:'GET',cookie:false,authorization:false}));return {requests,responses:requests.map(r=>({url:r.url,status:200,cors:'*'}))};}
test('only an exact authenticated publication snapshot can form the probe',()=>{assert.equal(expectedSnapshot({snapshotSha256:sha}),sha);for(const v of [null,{}, {snapshotSha256:'../escape'},{snapshotSha256:'g'.repeat(64)}])assert.throws(()=>expectedSnapshot(v));assert.throws(()=>probeDocument('</script>'));});
test('independent trace requires actual successful CORS responses for every request',()=>{const f=fixture();assert.equal(verifyBrowserTrace(f.requests,f.responses,origin).publicRequests,5);});
for(const [name,change] of [
 ['credential',f=>{f.requests[0].cookie=true;}],['authorization',f=>{f.requests[0].authorization=true;}],
 ['foreign origin',f=>{f.requests[0].url='https://evil.test/latest.json';}],['mutation',f=>{f.requests[0].method='POST';}],
 ['redirect',f=>{f.responses[0].status=302;}],['cors absent',f=>{f.responses[0].cors=null;}],['cors different origin',f=>{f.responses[0].cors='https://evil.test';}],
 ['missing response',f=>{f.responses.pop();}],['duplicate response',f=>{f.responses[1]=f.responses[0];}],['partial trace',f=>{f.requests.length=2;f.responses.length=2;}]
])test('reject '+name,()=>{const f=fixture();change(f);assert.throws(()=>verifyBrowserTrace(f.requests,f.responses,origin));});
test('only bounded loopback origin can host the probe',()=>{const f=fixture();for(const o of ['https://evil.test','http://localhost:12345',origin+'/extra'])assert.throws(()=>verifyBrowserTrace(f.requests,f.responses,o));});
