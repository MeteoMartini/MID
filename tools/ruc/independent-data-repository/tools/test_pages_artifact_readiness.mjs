import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile} from 'node:fs/promises';
import {context,visible,verifyRest,awaitVisible} from '../.github/actions/pages-artifact-readiness/index.mjs';
const env={GITHUB_REPOSITORY:'MeteoMartini/MID-Data',GITHUB_REF:'refs/heads/main',GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_RUN_ID:'42',GITHUB_RUN_ATTEMPT:'2','INPUT_ARTIFACT-ID':'71',GITHUB_TOKEN:'fixture-not-a-credential',ACTIONS_RUNTIME_TOKEN:'e30.'+Buffer.from(JSON.stringify({scp:'Actions.Results:11111111-1111-1111-1111-111111111111:22222222-2222-2222-2222-222222222222'})).toString('base64url')+'.fixture',ACTIONS_RESULTS_URL:'https://results-receiver.actions.githubusercontent.com/'};
const c=context(env),raw={name:c.name,database_id:'71',size:'300'},rest={id:71,name:c.name,workflow_run:{id:42},expired:false,size_in_bytes:300,digest:'sha256:'+'a'.repeat(64),expires_at:'2030-01-01T00:00:00Z'};
test('exact upload output and scoped publisher context required before any call',()=>{
 for(const change of [{'INPUT_ARTIFACT-ID':''},{GITHUB_RUN_ID:'0'},{GITHUB_REPOSITORY:'foreign/repo'},{GITHUB_REF:'refs/pull/1/merge'},{GITHUB_EVENT_NAME:'pull_request'},{ACTIONS_RUNTIME_TOKEN:'bad'},{GITHUB_TOKEN:''},{ACTIONS_RESULTS_URL:'https://attacker.example/'},{ACTIONS_RESULTS_URL:'http://results-receiver.actions.githubusercontent.com/'},{ACTIONS_RESULTS_URL:'https://results-receiver.actions.githubusercontent.com:444/'}])assert.throws(()=>context({...env,...change}));
 assert.equal(c.body.workflow_run_backend_id,'11111111-1111-1111-1111-111111111111');
});
test('same runtime backend accepts only unique exact immutable upload ID/name/size',()=>{
 assert.equal(visible({},c),false);assert.equal(visible({artifacts:[]},c),false);assert.equal(visible({artifacts:[raw]},c),raw);
 assert.equal(visible({artifacts:[{...raw,database_id:undefined,databaseId:'71'}]},c).name,c.name);
 for(const rows of [[raw,raw],[{...raw,database_id:'72'}],[{...raw,name:'other'}],[{...raw,size:'0'}],[{...raw,databaseId:'71'}]])assert.throws(()=>visible({artifacts:rows},c));
 for(const body of [null,{unexpected:'schema'}, {artifacts:{}},{artifacts:Array(101).fill(raw)}])assert.throws(()=>visible(body,c));
});
test('REST binds exact original run, digest, valid retention and byte size',()=>{
 assert.equal(verifyRest(rest,c,0),rest);
 for(const change of [{id:72},{name:'other'},{expired:true},{workflow_run:{id:41}},{digest:'invalid'},{expires_at:'invalid'},{expires_at:'1970-01-01T01:00:00Z'},{size_in_bytes:0}])assert.throws(()=>verifyRest({...rest,...change},c,0));
});
test('delayed same-backend visibility is awaited without deploying, retrying mutation or exposing credentials',async()=>{
 let clock=0,calls=[],backends=0;
 const proof=await awaitVisible(c,{now:()=>clock,wallNow:()=>0,sleep:async ms=>{clock+=ms},fetchImpl:async(url,options)=>{calls.push({url,options});return Response.json(url===c.endpoint?{artifacts:++backends<3?[]:[raw]}:rest)}});
 assert.equal(proof.checks,3);assert.equal(proof.deploymentAttempted,false);assert.equal(proof.sameDeployBackendVerified,true);assert.equal(proof.digest,rest.digest);assert.equal(clock,3000);
 assert.equal(calls.filter(x=>x.options.method==='POST').length,3);assert.ok(calls.every(x=>x.url===c.endpoint||x.url==='https://api.github.com/repos/MeteoMartini/MID-Data/actions/artifacts/71'));assert.ok(calls.every(x=>x.options.redirect==='error'));assert.ok(!JSON.stringify(proof).includes('fixture'));
 assert.deepEqual(JSON.parse(calls[0].options.body),c.body);
});
test('missing, corrupt, duplicate, foreign, denied and oversized metadata stay hard failures',async()=>{
 let checks=0;
 await assert.rejects(awaitVisible(c,{now:()=>0,wallNow:()=>0,sleep:async()=>{},fetchImpl:async()=>{checks++;return Response.json({artifacts:[]})}}),/DEADLINE/);assert.equal(checks,6);
 for(const response of [()=>new Response('',{status:403}),()=>Response.json({artifacts:[raw,raw]}),()=>new Response('{bad'),()=>new Response('x'.repeat(1000001))]){
  let calls=0;await assert.rejects(awaitVisible(c,{now:()=>0,wallNow:()=>0,sleep:async()=>{},fetchImpl:async()=>{calls++;return response()}}));assert.equal(calls,1);
 }
 await assert.rejects(awaitVisible(c,{now:()=>0,wallNow:()=>0,sleep:async()=>{},fetchImpl:async u=>Response.json(u===c.endpoint?{artifacts:[raw]}:{...rest,size_in_bytes:301})}),/SIZE_DRIFT/);
});
test('absolute 60-second ceiling cannot be renewed by repeated polling',async()=>{
 let clock=0,calls=0;
 await assert.rejects(awaitVisible(c,{now:()=>clock,wallNow:()=>0,sleep:async ms=>{clock+=ms},fetchImpl:async()=>{calls++;clock+=8000;return Response.json({artifacts:[]})}}),/DEADLINE/);assert.ok(clock<=60000);assert.ok(calls<=6);
});
test('qualified upload is followed by visibility, last decoder/publisher fence and one deploy',async()=>{
 const s=await readFile(new URL('../.github/workflows/publish.yml',import.meta.url),'utf8');
 const upload=s.indexOf('      - uses: actions/upload-pages-artifact@'),wait=s.indexOf('      - name: Await exact uploaded Pages artifact in the deploy backend'),fence=s.indexOf('      - name: Fence data publication against promoted decoder changes'),deploy=s.indexOf('      - uses: actions/deploy-pages@');
 assert.ok(upload<wait&&wait<fence&&fence<deploy);assert.equal((s.match(/      - uses: actions\/deploy-pages@/g)||[]).length,1);assert.ok(s.slice(upload,wait).includes('id: pages_artifact'));assert.ok(s.slice(wait,fence).includes('steps.pages_artifact.outputs.artifact_id'));assert.ok(!s.slice(wait,fence).includes('continue-on-error'));
 const a=await readFile(new URL('../.github/actions/pages-artifact-readiness/action.yml',import.meta.url),'utf8');assert.match(a,/using: node24/);
});
