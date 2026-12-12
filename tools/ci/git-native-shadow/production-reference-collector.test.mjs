import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {profile} from './production-profile-shadow.test.mjs';
import {collectProductionReference,collectProductionProfile,verifyNativeProductionSignature} from './production-reference-collector.mjs';
const h=b=>createHash('sha256').update(b).digest('hex');
const canonical=r=>Buffer.from(JSON.stringify(r,null,2)+'\n');
const time=n=>new Date(Date.parse('2026-12-05T10:00:00Z')+n*1000).toISOString();
function fixture(){
 const f=profile('direct'),native=f.native,report=JSON.parse(f.productionBytes);
 const payload=Buffer.from('payload');native.artifacts.artifacts.find(a=>a.name.startsWith('mid-installer-payload')).size_in_bytes=payload.length;
 report.observation.artifacts.payload.size=payload.length;f.productionBytes=canonical(report);
 f.verified[0].verificationResult.statement.subject[0].digest.sha256=h(f.productionBytes);
 const signed=execFileSync('python3',['-I','-S','-c','import io,sys,zipfile; b=io.BytesIO(); z=zipfile.ZipFile(b,"w"); z.writestr("subject.json",sys.stdin.buffer.read()); z.close();sys.stdout.buffer.write(b.getvalue())'],{input:f.productionBytes});
 const steps=['Installer-Originaldaten unabhängig prüfen','Nur verifizierten Installer-Build signieren','Signierten Installer-Buildbeleg übertragen'].map((name,i)=>({name,number:i+1,status:'completed',conclusion:'success',started_at:time(i===0?54:i===1?56:62),completed_at:time(i===0?55:i===1?61:63)}));
 native.jobs.jobs.push({id:900,name:'Installer-Build unabhängig prüfen und signieren',run_id:700,run_attempt:1,head_sha:f.context.packageSha,status:'completed',conclusion:'success',steps});native.jobs.total_count++;
 native.artifacts.artifacts.push({id:901,name:'mid-installer-signed-700-1',expired:false,digest:'sha256:'+h(signed),size_in_bytes:signed.length,created_at:time(62),workflow_run:{id:700,repository_id:1305110795,head_repository_id:1305110795,head_branch:'main',head_sha:f.context.packageSha}});native.artifacts.total_count++;
 let reads=0,downloads=0,verifications=0,payloads=0;
 return {...f,now:Date.parse(time(70)),api:{get:async p=>{reads++;return structuredClone(p.endsWith('/jobs?per_page=100')?native.jobs:p.endsWith('/artifacts?per_page=100')?native.artifacts:p.includes('/attempts/')?native.attempt:native.run)},download:async id=>{downloads++;return id===901?signed:payload}},verifyOnline:async()=>{verifications++;return f.verified},verifyPayload:async()=>{payloads++;return {releaseAuthorized:false,testResultsReused:false}},counts:()=>({reads,downloads,verifications,payloads}),native};
}
test('native production reference composes original producer/signature/chronology/payload/readback checks',async()=>{
 const f=fixture(),r=await collectProductionReference(f);assert.equal(r.signatureVerified,true);assert.equal(r.payloadBytesVerified,true);assert.equal(r.producerReobserved,true);assert.equal(r.releaseAuthorized,false);assert.equal(r.reuseAuthorized,false);assert.deepEqual(f.counts(),{reads:8,downloads:2,verifications:1,payloads:1});
 const full=await collectProductionProfile(f);assert.equal(full.state,'DIAGNOSTIC_PRODUCTION_PROFILE_MATCH');assert.equal(full.productionChainVerified,false);assert.equal(full.writeAuthorized,false);
});
test('invalid context, altered native bytes, certificate, payload or signer readback stop without retry',async()=>{
 for(const mutate of [f=>f.context.runId=0,f=>f.context.packageSha='bad',f=>f.api.download=async()=>Buffer.from('altered'),f=>f.verifyOnline=async()=>[],f=>f.verifyPayload=async()=>{throw Error('payload rejected')},f=>{const original=f.api.get;let n=0;f.api.get=async p=>{const v=await original(p);if(++n>4&&p.endsWith('/jobs?per_page=100'))v.jobs[1].conclusion='failure';return v}}]){const f=fixture();mutate(f);await assert.rejects(collectProductionReference(f));assert.ok(f.counts().downloads<=2);assert.ok(f.counts().verifications<=1);}
});
test('native online verification uses original pinned arguments and private bounded temporary bytes',async()=>{
 const f=fixture();let file;
 const result=await verifyNativeProductionSignature(f.productionBytes,f.context,(cmd,args,options)=>{assert.equal(cmd,'gh');assert.ok(args.includes('--deny-self-hosted-runners'));assert.ok(args.includes('--signer-digest'));assert.equal(args.filter(x=>x===f.context.packageSha).length,2);file=args[2];assert.deepEqual(readFileSync(file),f.productionBytes);assert.equal(options.timeout,60000);return Buffer.from('[]')});
 assert.deepEqual(result,[]);assert.equal(existsSync(file),false);
 await assert.rejects(verifyNativeProductionSignature(f.productionBytes,f.context,()=>{throw Error('sensitive raw output')}),/^Error: MID_PRODUCTION_REFERENCE_ONLINE_UNVERIFIED$/);
});
import {productionReferenceGet,productionReferenceContext} from './production-reference-native.mjs';
test('native production reference GET is restricted, bounded and never prints payload errors',()=>{
 for(const path of ['branches/main','releases/latest','git/ref/tags/v0.9.85.600','git/commits/'+'a'.repeat(40),'commits/'+'a'.repeat(40),'git/trees/'+'a'.repeat(40)+'?recursive=1','git/blobs/'+'a'.repeat(40),'actions/runs/700/attempts/1/jobs?per_page=100'])assert.deepEqual(productionReferenceGet(path,(cmd,args,opts)=>{assert.equal(cmd,'gh');assert.deepEqual(args,['api','--hostname','github.com','--method','GET','repos/MeteoMartini/MID/'+path]);assert.equal(opts.timeout,20000);return Buffer.from('{}')}),{});
 for(const path of ['../secrets','https://foreign/','actions/runs/1?method=POST','branches/main --help','git/ref/tags/evil'])assert.throws(()=>productionReferenceGet(path,()=>assert.fail('no invocation')));
 assert.throws(()=>productionReferenceGet('branches/main',()=>{throw Error('private stdout')}),/^Error: MID_PRODUCTION_REFERENCE_GET_UNVERIFIED$/);
});

test('published reference context distinguishes native event from legacy package',()=>{const event='a'.repeat(40),base={state:'PREDECESSOR_CATALOG_CLOSURE_OBSERVED',installerRunId:7,installerAttempt:1};const legacy=productionReferenceContext({...base,packageSha:event});assert.equal(legacy.packageSha,event);assert.equal(Object.hasOwn(legacy,'eventSha'),false);const identity={transport:{kind:'git-tree-v2',eventSha:event}};const native=productionReferenceContext({...base,eventSha:event,releaseIdentity:identity});assert.equal(native.eventSha,event);assert.equal(Object.hasOwn(native,'packageSha'),false);assert.throws(()=>productionReferenceContext({...base,eventSha:event,releaseIdentity:identity,packageSha:event}));assert.throws(()=>productionReferenceContext({...base,eventSha:'b'.repeat(40),releaseIdentity:identity}));});
