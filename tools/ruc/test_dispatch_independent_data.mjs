import test from 'node:test';
import assert from 'node:assert/strict';
import {dispatchIndependentData} from './dispatch_independent_data.mjs';
const sha='a'.repeat(40);
function fixture({drift=false,postError=false,status=204,workflowState='active',workflowPath='.github/workflows/publish.yml'}={}){
 const calls=[];
 const fetchImpl=async(url,init)=>{
  calls.push({url,...init});
  assert.equal(init.redirect,'error','bearer-bearing requests must never follow redirects');
  if(init.method==='POST'){
   if(postError)throw Error('connection lost');
   return{status};
  }
  return{ok:true,json:async()=>url.endsWith('publish.yml')?{path:workflowPath,state:workflowState}:{name:'main',protected:true,commit:{sha:drift&&calls.length===3?'b'.repeat(40):sha}}};
 };
 return{calls,options:{token:'fixture-no-secret',runId:'1234',mode:'shadow-v1',publisherSha:sha,authority:{repository:'MeteoMartini/MID-Data',publisherSha:sha,activationQualified:false},fetchImpl}};
}
test('shadow dispatch qualifies only, without application builds or writes',async()=>{
 const f=fixture(),r=await dispatchIndependentData(f.options);
 assert.equal(r.publicationRequested,false);assert.equal(r.publicationVerified,false);
 assert.equal(f.calls.filter(x=>x.method==='POST').length,1);
 assert.deepEqual(JSON.parse(f.calls.at(-1).body),{ref:'main',inputs:{lane:'full',producer_run_id:'1234',publish:false,expected_publisher_sha:sha}});
 assert.ok(f.calls.every(x=>x.url.startsWith('https://api.github.com/repos/MeteoMartini/MID-Data/')));
});
test('independent dispatch explicitly requests data publication',async()=>{
 const f=fixture();f.options.mode='independent-v1';f.options.authority.activationQualified=true;
 assert.equal((await dispatchIndependentData(f.options)).publicationRequested,true);
});
test('publisher drift forbids dispatch',async()=>{
 const f=fixture({drift:true});await assert.rejects(dispatchIndependentData(f.options),/DRIFT/);
 assert.equal(f.calls.filter(x=>x.method==='POST').length,0);
});
test('ambiguous response never retries',async()=>{
 const f=fixture({postError:true});await assert.rejects(dispatchIndependentData(f.options),/UNKNOWN_NO_RETRY/);
 assert.equal(f.calls.filter(x=>x.method==='POST').length,1);
});
test('bad identities and unknown modes fail before API access',async()=>{
 for(const change of [{runId:'0'},{runId:'1;echo bad'},{mode:'auto'},{publisherSha:'short'},{lane:'auto'},{token:''}]){
  const f=fixture();await assert.rejects(dispatchIndependentData({...f.options,...change}),/IDENTITY/);assert.equal(f.calls.length,0);
 }
});
test('rejected dispatch never retries or claims publication',async()=>{
 const f=fixture({status:403});await assert.rejects(dispatchIndependentData(f.options),/HTTP_403_NO_RETRY/);
 assert.equal(f.calls.filter(x=>x.method==='POST').length,1);
});

test('Fast delegates original native science to the separate publisher without a full producer or application writes',async()=>{
 const f=fixture();f.options={...f.options,lane:'fast',runId:undefined,mode:'independent-v1'};
 f.options.authority.activationQualified=true;
 const result=await dispatchIndependentData(f.options);
 assert.equal(result.producerRunId,null);assert.equal(result.lane,'fast');
 assert.deepEqual(JSON.parse(f.calls.at(-1).body),{ref:'main',inputs:{lane:'fast',producer_run_id:'',publish:true,expected_publisher_sha:sha}});
 assert.equal(f.calls.filter(c=>c.method==='POST').length,1);
});
test('unqualified, missing or mismatched authority never requests publication',async()=>{
 for(const authority of [undefined,{repository:'foreign',publisherSha:sha,activationQualified:true},{repository:'MeteoMartini/MID-Data',publisherSha:'b'.repeat(40),activationQualified:true},{repository:'MeteoMartini/MID-Data',publisherSha:sha,activationQualified:false}]){
  const f=fixture();await assert.rejects(dispatchIndependentData({...f.options,mode:'independent-v1',authority}),/DISPATCH_AUTHORITY/);assert.equal(f.calls.length,0);
 }
});
test('inactive or foreign workflow forbids the single dispatch',async()=>{
 for(const options of [{workflowState:'disabled_manually'},{workflowPath:'.github/workflows/other.yml'}]){
  const f=fixture(options);await assert.rejects(dispatchIndependentData(f.options),/WORKFLOW_NOT_ACTIVE/);assert.equal(f.calls.filter(c=>c.method==='POST').length,0);
 }
});
