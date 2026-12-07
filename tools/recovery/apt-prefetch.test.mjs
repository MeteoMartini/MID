import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {archivePlan,provision} from './apt-prefetch.mjs';
const bytes=Buffer.from('signed-index-package-fixture'),digest=createHash('sha256').update(bytes).digest('hex');
const line=(i=0)=>`'https://snapshot.ubuntu.com/ubuntu/20261203T040000Z/pool/main/a/a/a_${i}_amd64.deb' a_${i}_amd64.deb ${bytes.length} SHA256:${digest}`;
const args=['install','-y','--no-install-recommends','git','libasound2t64'];
test('APT plan accepts only exact snapshot archives with strong signed-index hash and bounded destination',()=>{
 assert.equal(archivePlan('Reading package lists...\n'+line())[0].digest,digest);
 for(const s of [line().replace('https:','http:'),line().replace('snapshot.ubuntu.com','foreign.invalid'),line().replace('20261203T040000Z','20261202T040000Z'),line().replace('/pool/','/pool/../'),line().replace('/pool/','/pool/%2e%2e/'),line().replace(".deb'", ".deb?q=1'"),line().replace('SHA256:','MD5Sum:'),line().replace(' a_0_amd64.deb ',' ../a.deb '),line().replace(' '+bytes.length+' ',' 0 '),line().replace(' '+bytes.length+' ',' 134217729 '),line()+'\n'+line()])assert.throws(()=>archivePlan(s));
 assert.throws(()=>archivePlan(Array.from({length:513},(_,i)=>line(i)).join('\n')));
 assert.throws(()=>archivePlan(Array.from({length:9},(_,i)=>line(i).replace(' '+bytes.length+' ',' 134217728 ')).join('\n')));
});
test('four APT transport workers preserve every archive and install only after complete SHA256 verification',async()=>{
 let active=0,peak=0,fetched=0,installed=0;
 const records=Array.from({length:11},(_,i)=>line(i)).join('\n');
 await provision(args,{
  plan:async a=>{assert.deepEqual(a,['--print-uris',...args]);return records;},
  fetch:async()=>{active++;peak=Math.max(peak,active);await new Promise(r=>setTimeout(r,2));active--;fetched++;},
  bytes:async()=>bytes,
  apt:async a=>{assert.equal(fetched,11);assert.equal(active,0);assert.deepEqual(a,['--no-download',...args]);installed++;}
 });assert.equal(peak,4);assert.equal(installed,1);
});
for(const mode of ['transport','hash','size','plan'])test(mode+' failure never permits installation or retries',async()=>{
 let installed=0,fetches=0;
 await assert.rejects(provision(args,{
  plan:async()=>mode==='plan'?line().replace('SHA256:','MD5Sum:'):line(),
  fetch:async()=>{fetches++;if(mode==='transport')throw Error('fixture');},
  bytes:async()=>mode==='hash'?Buffer.alloc(bytes.length):mode==='size'?Buffer.from('short'):bytes,
  apt:async()=>{installed++;}
 }));assert.equal(installed,0);assert.ok(fetches<=1);
});
test('APT update keeps strict signed-index failure policy; command options cannot relax trust',async()=>{
 let updated=0;
 await provision(['update'],{apt:async a=>{assert.deepEqual(a,['-o','APT::Update::Error-Mode=any','update']);updated++;}});assert.equal(updated,1);
 for(const a of [[],['upgrade'],['update','--allow-unauthenticated'],['install','-y','--no-install-recommends','--allow-unauthenticated'],['install','-y','--no-install-recommends','$(echo unsafe)'],['install','-y','--no-install-recommends','/tmp/local.deb']])await assert.rejects(provision(a,{}));
 let installed=0;await provision(args,{plan:async()=>'',apt:async()=>{installed++;}});assert.equal(installed,1);
});
test('actual APT transport enforces SHA256 before accepting a downloaded archive',async()=>{
 const root=await mkdtemp(path.join(tmpdir(),'mid-apt-hash-'));
 try{
  const source=path.join(root,'source.deb'),target=path.join(root,'target.deb');await writeFile(source,bytes);
  execFileSync('/usr/lib/apt/apt-helper',['download-file','file://'+source,target,'SHA256:'+digest],{stdio:'pipe'});
  assert.deepEqual(await readFile(target),bytes);
  await rm(target);assert.throws(()=>execFileSync('/usr/lib/apt/apt-helper',['download-file','file://'+source,target,'SHA256:'+'0'.repeat(64)],{stdio:'pipe'}));
 }finally{await rm(root,{recursive:true,force:true});}
});
test('recipe hashes its provisioner and limits every APT source to the signed immutable snapshot',async()=>{
 const {recipe}=await import('./publish-ab-image.mjs');
 const source=await readFile(new URL('./apt-prefetch.mjs',import.meta.url));
 assert.match(recipe,new RegExp('org.mid.provisioner.sha256="'+createHash('sha256').update(source).digest('hex')+'"'));
 assert.ok(recipe.indexOf('COPY node/')<recipe.indexOf('RUN apt-get update'));
 assert.match(recipe,/URIs: https:\/\/snapshot\.ubuntu\.com\/ubuntu\/20261203T040000Z\//);
 assert.match(recipe,/Signed-By: \/usr\/share\/keyrings\/ubuntu-archive-keyring.gpg/);
 assert.match(recipe,/Acquire::ForceHash "sha256"/);
 assert.match(recipe,/Acquire::https::CaInfo "\/opt\/mid-provision\/public-roots.pem"/);
 assert.doesNotMatch(recipe,/http:\/\/|AllowUnauthenticated|Check-Valid-Until|trusted=yes|Verify-Peer=false|Verify-Host=false/);
});
