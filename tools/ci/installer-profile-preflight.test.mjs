import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {observeInstallerProfile} from './installer-profile-preflight.mjs';
const sha='a'.repeat(40),base='b'.repeat(40),root='c'.repeat(40),github='d'.repeat(40),workflows='e'.repeat(40);
const known='f19bca35799d1b7402153fccde7c0e74f6fbb18f';
const fixture=()=>({['git/commits/'+sha]:{sha,tree:{sha:root}},['git/trees/'+root]:{sha:root,truncated:false,tree:[{path:'.github',mode:'040000',type:'tree',sha:github}]},['git/trees/'+github]:{sha:github,truncated:false,tree:[{path:'workflows',mode:'040000',type:'tree',sha:workflows}]},['git/trees/'+workflows]:{sha:workflows,truncated:false,tree:[{path:'install-mid.yml',mode:'100644',type:'blob',sha:known}]}});
test('installed known workflow is admitted through exact immutable regular-file ancestry; no authority',async()=>{
 const data=fixture(),calls=[];
 const r=await observeInstallerProfile({headSha:sha,read:async p=>{calls.push(p);return data[p]}});
 assert.deepEqual(r,{ok:true,headSha:sha,workflowBlobSha:known,mergeAuthorized:false,releaseAuthorized:false});
 assert.deepEqual(calls,Object.keys(data));
});
for(const nativeBlob of ['be39a205c29eef23481544b38c9b2534be924955','276f70cdf8e02c58b58a34c70200ca8b162cfeaf','579a89bc1d9c3ef133d59033ca62c35a8fef5655','82a850599d9645d89a7b622220000626d54f96a0','a62623978b539c9ae1caf5cbb686459a0a1ce698','a241273f6ec08b3d69c0efcc4c74813ed4f87379','af9cd95a2f5129c87533405a05ff2f97777abeb6','6f77e77abc21cdae52cba4e5836bb6e524c80a02','7850a4e01dbdaf71fb20a779fa582e068285763b','5becf12e420556d2713c3d922cdbf2caedebe5a8'])test('native exact predecessor/successor profile is read-only premerge admission: '+nativeBlob,async()=>{
 const data=fixture();data['git/trees/'+workflows].tree[0].sha=nativeBlob;
 const result=await observeInstallerProfile({headSha:sha,read:async p=>data[p]});
 assert.deepEqual(result,{ok:true,headSha:sha,workflowBlobSha:nativeBlob,mergeAuthorized:false,releaseAuthorized:false});
});
for(const [name,mutate] of [
 ['unknown blob',d=>d['git/trees/'+workflows].tree[0].sha='f'.repeat(40)],
 ['symlink',d=>d['git/trees/'+workflows].tree[0].mode='120000'],
 ['directory',d=>d['git/trees/'+workflows].tree[0].type='tree'],
 ['duplicate path',d=>d['git/trees/'+workflows].tree.push({...d['git/trees/'+workflows].tree[0]})],
 ['missing path',d=>d['git/trees/'+github].tree=[]],
 ['truncated',d=>d['git/trees/'+root].truncated=true],
 ['foreign tree',d=>d['git/trees/'+github].sha=root],
 ['foreign commit',d=>d['git/commits/'+sha].sha=base],
 ['malformed root',d=>d['git/commits/'+sha].tree.sha='main'],
])test('rejects '+name,async()=>{const d=fixture();mutate(d);const r=await observeInstallerProfile({headSha:sha,read:async p=>d[p]});assert.equal(r.ok,false);assert.equal(r.mergeAuthorized,false);assert.equal(r.releaseAuthorized,false)});
test('read failure and unsafe input remain closed',async()=>{
 assert.equal((await observeInstallerProfile({headSha:sha,read:async()=>{throw Error('private data')}})).reason,'INSTALLER_PROFILE_UNAVAILABLE');
 assert.equal((await observeInstallerProfile({headSha:'main',read:async()=>{throw Error('must not read')}})).reason,'INSTALLER_PROFILE_INPUT');
});
// Exercise the actual native review-guard CLI, with all network calls replaced
// by a strict read-only gh fixture. No candidate module may alter the registry.
for(const scenario of ['known','unknown','second-unknown','ref-drift','open-review'])test('actual premerge CLI: '+scenario,()=>{
 const dir=mkdtempSync(join(tmpdir(),'mid-profile-preflight-'));
 try{
  writeFileSync(join(dir,'trees.json'),JSON.stringify(fixture()));
  writeFileSync(join(dir,'gh'),`#!/usr/bin/env python3
import os,json,pathlib,sys
r=pathlib.Path(os.environ['FIXTURE_ROOT']);a=sys.argv[1:];f=r/'calls';f.open('a').write(json.dumps(a)+'\\n');calls=[json.loads(x) for x in f.read_text().splitlines()];s=os.environ['FIXTURE_SCENARIO'];sha='a'*40;base='b'*40;branch='codex/v0.9.85.594-installer-preflight'
assert a[0]=='api'
if a[1]=='graphql':
 assert '--method' not in a
 threads=[{'id':'unresolved','isResolved':False,'isOutdated':False}] if s=='open-review' else []
 meta={'number':1128,'headRefOid':sha,'headRefName':branch,'baseRefName':'main','state':'OPEN','isDraft':False,'reviewThreads':{'nodes':threads,'pageInfo':{'hasNextPage':False,'endCursor':None}},'reviews':{'nodes':[],'pageInfo':{'hasNextPage':False,'endCursor':None}}}
 print(json.dumps({'data':{'repository':{'pullRequest':meta}}}));sys.exit(0)
assert a[1:3]==['--method','GET']
p=a[3];prefix='repos/MeteoMartini/MID/';assert p.startswith(prefix);p=p[len(prefix):]
if p=='pulls/1128': print(json.dumps({'number':1128,'state':'open','draft':False,'base':{'ref':'main','sha':base},'head':{'ref':branch,'sha':sha,'repo':{'full_name':'MeteoMartini/MID'}}}));sys.exit(0)
if p in ('branches/main','branches/mid-stable'):
 n=sum(1 for c in calls if c[-1]==prefix+'branches/main')
 print(json.dumps({'protected':True,'commit':{'sha':'f'*40 if s=='ref-drift' and n>1 and p=='branches/main' else base}}));sys.exit(0)
d=json.loads((r/'trees.json').read_text());assert p in d
if p=='git/trees/'+'e'*40:
 n=sum(1 for c in calls if c[-1]==prefix+p)
 if s=='unknown' or (s=='second-unknown' and n>1): d[p]['tree'][0]['sha']='f'*40
print(json.dumps(d[p]))
`,{mode:0o755});
  const compiled=spawnSync('python3',['-m','py_compile',join(dir,'gh')],{encoding:'utf8'});
  assert.equal(compiled.status,0,compiled.stderr);
  const cli=fileURLToPath(new URL('./mid-review-premerge-guard.mjs',import.meta.url));
  const r=spawnSync(process.execPath,[cli],{encoding:'utf8',env:{...process.env,PATH:dir+':'+process.env.PATH,GH_TOKEN:'fixture-no-network-token',GITHUB_REPOSITORY:'MeteoMartini/MID',PR_NUMBER:'1128',EXPECTED_HEAD_SHA:sha,EXPECTED_BRANCH:'codex/v0.9.85.594-installer-preflight',EXPECTED_SOURCE_BASE_SHA:base,FIXTURE_ROOT:dir,FIXTURE_SCENARIO:scenario}});
  assert.equal(r.status,scenario==='known'?0:1,r.stdout+r.stderr+'\nCALLS:'+readFileSync(join(dir,'calls'),'utf8'));
  if(scenario.includes('unknown'))assert.match(r.stderr,/MID_REVIEW_INSTALLER_PROFILE_UNRECOGNIZED/);
  if(scenario==='ref-drift')assert.match(r.stderr,/MID_REVIEW_SOURCE_DRIFT/);
  if(scenario==='open-review')assert.match(r.stderr,/MID_REVIEW_OPEN_THREAD/);
  const calls=readFileSync(join(dir,'calls'),'utf8').trim().split('\n').map(JSON.parse);
  assert.ok(calls.every(a=>a[0]==='api'&&(a[1]==='graphql'||a.slice(1,3).join(' ')==='--method GET')));
  if(scenario==='unknown')assert.equal(calls.filter(a=>a[1]==='graphql').length,0,'unknown graph blocks before review or any publisher claim');
 }finally{rmSync(dir,{recursive:true,force:true})}
});

test('pinned historical Pages basis retains all original and public-byte counterexamples',()=>{
 const script=fileURLToPath(new URL('../ruc/test_verified_mid593_pages_baseline.py',import.meta.url));
 const r=spawnSync('python3',[script],{encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stdout+r.stderr);
});
