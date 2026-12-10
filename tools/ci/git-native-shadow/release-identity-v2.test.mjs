import test from 'node:test';
import assert from 'node:assert/strict';
import {validateReleaseIdentity as validate,compareReleaseIdentity as compare,legacyPackageSha} from './release-identity-v2.mjs';
const a='a'.repeat(40),b='b'.repeat(40),c='c'.repeat(40),d='d'.repeat(40),e='e'.repeat(40),f='f'.repeat(40),h='a'.repeat(64);
const fixture=(kind='git-tree-v2')=>({schema:'mid.release-identity.v2',repository:'MeteoMartini/MID',repositoryId:1305110795,version:'0.9.85.598',pr:1144,baseSha:a,headSha:b,mergeSha:c,mergeTreeSha:d,workflowSha:e,sourceRunId:123,sourceAttempt:1,
 transport:kind==='git-tree-v2'?{kind,eventSha:c,projection:'mid.prebuild-source.v1',sourceInventorySha256:h,sourcePaths:4301}:{kind,eventSha:f,packageSha:f,archiveSha256:h}});
test('valid Git tree is diagnostic only',()=>{let x=fixture();assert.equal(validate(x),true);let y=compare(x,structuredClone(x));for(const k of ['releaseAuthorized','reuseAuthorized','writeAuthorized','signatureVerified'])assert.equal(y[k],false)});
test('valid legacy transport keeps independent event identity',()=>{let x=fixture('legacy-zip-v1');assert.equal(validate(x),true);assert.equal(legacyPackageSha(x),f);assert.equal(compare(x,structuredClone(x)).transport,'legacy-zip-v1')});
for(const [name,mutate] of [
 ['foreign repository',r=>r.repository='foreign/MID'],['foreign repository id',r=>r.repositoryId++],['floating SHA',r=>r.mergeSha='main'],['invalid run',r=>r.sourceRunId=0],['invalid attempt',r=>r.sourceAttempt=21],['same parent and merge',r=>r.mergeSha=r.baseSha],['legacy field injected',r=>r.transport.packageSha=f],['wrong event',r=>r.transport.eventSha=f],['wrong projection',r=>r.transport.projection='anything'],['invalid digest',r=>r.transport.sourceInventorySha256='bad'],['invalid source count',r=>r.transport.sourcePaths=0],['missing workflow',r=>delete r.workflowSha],['unknown transport',r=>r.transport.kind='auto'],['fake authorization',r=>r.releaseAuthorized=true]
])test('reject '+name,()=>{let r=fixture();mutate(r);assert.throws(()=>validate(r),/MID_RELEASE_IDENTITY_V2_/)});
test('reject merge alias in legacy transport',()=>{let r=fixture('legacy-zip-v1');r.transport.packageSha=c;r.transport.eventSha=c;assert.throws(()=>validate(r),/LEGACY_TRANSPORT/)});
test('reject direct tree at legacy-only consumer',()=>assert.throws(()=>legacyPackageSha(fixture()),/LEGACY_CONSUMER/));
for(const [name,mutate] of [['source attempt',r=>r.sourceAttempt++],['source tree',r=>r.mergeTreeSha=f],['workflow SHA',r=>r.workflowSha=f],['source inventory',r=>r.transport.sourceInventorySha256='b'.repeat(64)]])test('reject observation drift: '+name,()=>{let r=fixture(),obs=structuredClone(r);mutate(obs);assert.throws(()=>compare(r,obs),/OBSERVATION_MISMATCH/)});
test('reject legacy vs Git native observation mismatch',()=>assert.throws(()=>compare(fixture(),fixture('legacy-zip-v1')),/OBSERVATION_MISMATCH/));
