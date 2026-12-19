import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url),read=file=>readFile(new URL(file,root),'utf8');
const workflow=await read('ci/github/workflows/install-mid.yml');
const rules=JSON.parse(await read('MID_BRANCH_RULESET.json'));
assert.ok(!workflow.includes('push --force origin HEAD:refs/heads/mid-stable'),'Stable-Promotion darf keinen Force-Push mehr enthalten.');
assert.ok(workflow.includes("context': 'MID / release-candidate-quality'"));
assert.ok(workflow.includes('compare/${stable_before}...${release_sha}'));
assert.ok(workflow.includes('git/refs/heads/mid-stable'));
assert.ok(workflow.includes('-F force=false'));
const statusPos=workflow.indexOf("context': 'MID / release-candidate-quality'");
const pushPos=workflow.indexOf('gh api --method PATCH "repos/${GITHUB_REPOSITORY}/git/refs/heads/mid-stable"');
assert.ok(statusPos>=0&&pushPos>statusPos,'Kandidatenstatus muss vor der Stable-Promotion gesetzt werden.');
assert.deepEqual(rules.requiredChecks,['MID / release-candidate-quality']);
assert.equal(rules.blockForcePush,true);
assert.equal(rules.releaseWorkflowBypassRequired,false);
console.log('Stable-Promotion ist fail-closed, statusgebunden und ausschließlich Fast-Forward.');

// Execute the actual workflow shell with an isolated gh fixture. The real
// GitHub rule stays authoritative; only its exact status-lag 422 is retried.
const {mkdtempSync,writeFileSync,readFileSync,rmSync}=await import('node:fs');
const {tmpdir}=await import('node:os');
const {join}=await import('node:path');
const {spawnSync}=await import('node:child_process');
const start=workflow.indexOf('      - name: Geprüften Release ausschließlich per API-Fast-Forward');
const end=workflow.indexOf('\n      - name:',start+1);
const shell=workflow.slice(start,end).split('        run: |\n')[1].split('\n').map(l=>l.startsWith('          ')?l.slice(10):l).join('\n');
const sha='a'.repeat(40),old='b'.repeat(40),drift='c'.repeat(40);
function exercise(scenario){
 const dir=mkdtempSync(join(tmpdir(),'mid-promotion-'));
 try{
  const fixture=`#!/usr/bin/env python3
import os,json,pathlib,sys
p=pathlib.Path(os.environ['FIXTURE_LOG']); a=sys.argv[1:]; p.open('a').write(json.dumps(a)+'\\n')
n=sum(1 for l in p.read_text().splitlines() if '--method' in json.loads(l))
s=os.environ['FIXTURE_SCENARIO']; sha='a'*40
if 'PATCH' in a:
 assert '-F' in a and 'force=false' in a and 'sha='+sha in a
 if s=='success' or (s in ('recover','drift','ancestry') and n==2): print(json.dumps({'object':{'sha':sha}}));sys.exit(0)
 message='Repository rule violations found\\n\\nRequired status check "MID / release-candidate-quality" is expected.\\n'
 if s=='other': message+='Another required check is expected.\\n'
 if s=='malformed': print('not-json');sys.exit(1)
 print(json.dumps({'status':'403' if s=='forbidden' else '422','message':message}));sys.exit(1)
path=next(x for x in a if x.startswith('repos/'))
if path.endswith('/main'): print('c'*40 if s=='drift' and n else sha)
elif path.endswith('/mid-stable'): print(sha if s=='already' else 'b'*40)
elif '/compare/' in path: print('diverged' if s=='ancestry' and n else 'ahead')
else: sys.exit(2)
`;
  writeFileSync(join(dir,'gh'),fixture,{mode:0o755});
  writeFileSync(join(dir,'sleep'),'#!/bin/sh\nexit 0\n',{mode:0o755});
  // Relocate the actual runner temp files so tests cannot collide.
  const script=shell.replaceAll('/tmp/mid-stable-promotion',join(dir,'response'));
  const r=spawnSync('bash',['-c',script],{encoding:'utf8',env:{...process.env,PATH:dir+':'+process.env.PATH,GITHUB_REPOSITORY:'MeteoMartini/MID',RELEASE_SHA:sha,FIXTURE_SCENARIO:scenario,FIXTURE_LOG:join(dir,'calls')}});
  const calls=readFileSync(join(dir,'calls'),'utf8').trim().split('\n').map(JSON.parse);
  return {r,writes:calls.filter(a=>a.includes('PATCH')).length,reads:calls.filter(a=>a.includes('--jq')).length};
 }finally{rmSync(dir,{recursive:true,force:true})}
}
for(const [scenario,ok,writes] of [['success',true,1],['already',true,0],['recover',true,2],['exhaust',false,5],['other',false,1],['forbidden',false,1],['malformed',false,1],['drift',false,1],['ancestry',false,1]]){
 const result=exercise(scenario);
 assert.equal(result.r.status===0,ok,scenario+': '+result.r.stdout+result.r.stderr);
 assert.equal(result.writes,writes,scenario+' bounded PATCH count');
 if(scenario==='recover')assert.equal(result.reads,6,'all three fences repeat before every write');
}
console.log('Native promotion shell: exact status lag recovers; exhaustion, drift, ancestry, other violations and malformed/403 responses fail closed.');

// Installer admission and historical public-byte recovery counterexamples.
await import('../tools/ci/installer-profile-preflight.test.mjs');
