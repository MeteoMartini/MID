import {readFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const install=await readFile(new URL('ci/github/workflows/install-mid.yml',root),'utf8');
const failures=[];
for(const token of [
  'for attempt in 1 2 3 4 5; do',
  'http_code="$(curl --silent --show-error',
  '[ "$http_code" = 429 ]',
  '[[ "$http_code" =~ ^5[0-9][0-9]$ ]]',
  'status_written=false',
  'if [ "$status_written" != true ]; then',
  'der Release bleibt gültig',
  'Finalen Stable-SHA verifizieren und Qualitätsstatus setzen',
  'gh api "repos/${GITHUB_REPOSITORY}/git/ref/heads/mid-stable"'
]) if(!install.includes(token))failures.push(token);
if(!install.includes('nicht-temporären GitHub-API-Fehlers')||!install.includes('exit 1'))failures.push('Nicht-temporäre API-Fehler müssen weiterhin hart fehlschlagen.');
if(!install.includes('mid-stable zeigt auf ${remote_sha:-<leer>} statt auf den geprüften Release'))failures.push('Stable-SHA-Abweichung muss weiterhin hart fehlschlagen.');
if(failures.length){console.error('Stable-Quality-Status-Retry v0.9.57.3 fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Stable-Quality-Status-Retry geprüft: SHA-Vertrag bleibt hart; GitHub-5xx beim Statussetzen wird mit Backoff wiederholt und nach fünf temporären Fehlern nur als Warnung gewertet.');

// Execute the deployed shell boundary: a successful PATCH can be followed by
// one stale GET. Only the exact previously verified Stable may be observed
// again; foreign refs and Main drift must never produce a quality status.
const {mkdtempSync,writeFileSync,readFileSync,rmSync}=await import('node:fs');
const {tmpdir}=await import('node:os');
const {join}=await import('node:path');
const {spawnSync}=await import('node:child_process');
const assert=(await import('node:assert/strict')).default;
const start=install.indexOf('      - name: Finalen Stable-SHA verifizieren und Qualitätsstatus setzen');
assert.ok(start>=0,'real finalizer step must exist');
const lines=install.slice(start).split('        run: |\n')[1].split('\n');
const boundary=lines.findIndex(l=>l.trim()&&!l.startsWith('          '));
const shell=lines.slice(0,boundary<0?undefined:boundary).map(l=>l.slice(10)).join('\n');
const release='a'.repeat(40),previous='b'.repeat(40);
function exercise(scenario){
  const dir=mkdtempSync(join(tmpdir(),'mid-stable-readback-'));
  try{
    writeFileSync(join(dir,'gh'),`#!/usr/bin/env python3
import json,os,pathlib,sys
p=pathlib.Path(os.environ['FIXTURE_LOG']); a=sys.argv[1:]
with p.open('a') as f: f.write(json.dumps(a)+'\\n')
assert len(a)==4 and a[0]=='api' and a[2:]==['--jq','.object.sha']
assert a[1] in ['repos/MeteoMartini/MID/git/ref/heads/main','repos/MeteoMartini/MID/git/ref/heads/mid-stable']
calls=[json.loads(l) for l in p.read_text().splitlines()]
s=os.environ['FIXTURE_SCENARIO']
if a[1].endswith('/main'):
 n=sum(1 for c in calls if c[1].endswith('/main'))
 print('c'*40 if s=='main-drift' or (s=='main-drift-later' and n>1) else 'a'*40)
else:
 n=sum(1 for c in calls if c[1].endswith('/mid-stable'))
 if s=='unreadable' or (s=='error-then-new' and n==1): sys.exit(1)
 if s=='empty-then-new' and n==1: print('');sys.exit(0)
 if s=='foreign': print('c'*40)
 elif s=='malformed': print('not-a-sha')
 elif s in ['old-then-new','main-drift-later'] and n==1: print('b'*40)
 elif s=='permanent-old': print('b'*40)
 else: print('a'*40)
`,{mode:0o755});
    writeFileSync(join(dir,'curl'),`#!/usr/bin/env python3
import json,os,pathlib,sys
a=sys.argv[1:]; assert a[a.index('--request')+1]=='POST'
assert a[-1]=='https://api.github.com/repos/MeteoMartini/MID/statuses/'+('a'*40)
payload=json.loads(a[a.index('--data')+1]);assert payload['state']=='success' and payload['context']=='MID / stable-release-quality'
with pathlib.Path(os.environ['FIXTURE_POSTS']).open('a') as f: f.write(json.dumps(payload)+'\\n')
print('201',end='')
`,{mode:0o755});
    writeFileSync(join(dir,'sleep'),'#!/bin/sh\nexit 0\n',{mode:0o755});
    const script=shell.replaceAll('/tmp/mid-stable-ref.err',join(dir,'ref.err')).replaceAll('/tmp/mid-status-response.json',join(dir,'status.json'));
    const log=join(dir,'calls'),posts=join(dir,'posts');
    writeFileSync(log,'');writeFileSync(posts,'');
    const r=spawnSync('bash',['-c',script],{encoding:'utf8',env:{...process.env,PATH:dir+':'+process.env.PATH,STABLE_SHA:release,PREVIOUS_STABLE_SHA:previous,GITHUB_REPOSITORY:'MeteoMartini/MID',GITHUB_API_URL:'https://api.github.com',GITHUB_SERVER_URL:'https://github.com',GITHUB_RUN_ID:'52237425263',GH_TOKEN:'fixture-only',FIXTURE_SCENARIO:scenario,FIXTURE_LOG:log,FIXTURE_POSTS:posts}});
    const calls=readFileSync(log,'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
    return {r,reads:calls.filter(a=>a[1].endsWith('/mid-stable')).length,posts:readFileSync(posts,'utf8').trim().split('\n').filter(Boolean).length};
  }finally{rmSync(dir,{recursive:true,force:true})}
}
for(const [scenario,ok,reads,posts] of [
  ['new',true,1,1],['old-then-new',true,2,1],
  ['permanent-old',false,4,0],['foreign',false,1,0],
  ['malformed',false,1,0],['unreadable',false,4,0],
  ['error-then-new',true,2,1],['empty-then-new',true,2,1],
  ['main-drift',false,0,0],['main-drift-later',false,1,0]
]){
  const result=exercise(scenario);
  assert.equal(result.r.status===0,ok,scenario+': '+result.r.stdout+result.r.stderr);
  assert.equal(result.reads,reads,scenario+' bounded Stable GET count');
  assert.equal(result.posts,posts,scenario+' quality status count');
}
console.log('Finalizer readback: 10 executable cases PASS; known predecessor observation bounded, foreign refs/Main drift fail closed, no ref mutation.');
