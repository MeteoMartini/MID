import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {runBounded} from '../tools/ci/bounded-process.mjs';
import {planMidUbuntuMirrorList,planMidBrowserAptSources} from '../tools/ci/browser-runtime-admission.mjs';
import {execFileSync} from 'node:child_process';
assert.equal((await runBounded(process.execPath,['-e','process.exit(0)'],{timeoutMs:2000})).reason,'success');
await assert.rejects(runBounded(process.execPath,['-e','process.exit(7)'],{timeoutMs:2000}),e=>e.report.code===7&&e.report.reason==='nonzero-exit');
await assert.rejects(runBounded('/nonexistent-mid-command',[],{timeoutMs:2000}),e=>e.report.reason==='ENOENT');
if(process.platform!=='win32'){
 const root=await mkdtemp(join(tmpdir(),'mid-process-group-')),pidFile=join(root,'pid');
 try{
  // Both processes ignore TERM; killing only the parent leaves this grandchild alive.
  const grandchild=`require('node:fs').writeFileSync(${JSON.stringify(pidFile)},String(process.pid));process.on('SIGTERM',()=>{});setInterval(()=>{},1000)`;
  const parent=`require('node:child_process').spawn(process.execPath,['-e',${JSON.stringify(grandchild)}],{stdio:'inherit'});process.on('SIGTERM',()=>{});setInterval(()=>{},1000)`;
  const start=performance.now();
  await assert.rejects(runBounded(process.execPath,['-e',parent],{timeoutMs:1500,graceMs:300}),e=>e.report.reason==='deadline');
  assert.ok(performance.now()-start<5000,'Deadline must remain bounded even with inherited descriptors');
  const pid=Number(await readFile(pidFile,'utf8'));
  let alive=true;
  for(let i=0;i<30&&alive;i++){
   try{const status=await readFile(`/proc/${pid}/stat`,'utf8');alive=!status.slice(status.lastIndexOf(')')+2).startsWith('Z')}catch{alive=false}
   if(alive)await new Promise(r=>setTimeout(r,30));
  }
  assert.equal(alive,false,'TERM-resistant grandchild must be killed too');
 }finally{await rm(root,{recursive:true,force:true})}
}
console.log('Bounded process: exit, spawn error, deadline, inherited descriptors and TERM-resistant descendant verified.');

// Actual GNU sed execution against disposable files, never system APT.
const primary='https://mirrors.edge.kernel.org/ubuntu/\tpriority:1';
const secondary='https://archive.ubuntu.com/ubuntu/\tpriority:2';
const security='https://security.ubuntu.com/ubuntu/\tpriority:3';
const profile=(...lines)=>lines.join('\n')+'\n';
const target=profile(primary,secondary,security);
const positive=[
 ['azure runner',profile('http://azure.archive.ubuntu.com/ubuntu/\tpriority:1',secondary,security),target],
 ['AWS runner',profile('http://us-east-2.ec2.archive.ubuntu.com/ubuntu/\tpriority:1',secondary,security),target],
 ['AWS West-2 priority-only runner',profile('http://us-west-2.ec2.archive.ubuntu.com/ubuntu/\tpriority:1',secondary,security),target],
 ['canonical collapse',profile(secondary.replace('priority:2','priority:1'),secondary,security),target],
 ['kernel collapse',profile(primary,primary.replace('priority:1','priority:2'),security),target],
 ['no cloud-specific mirror',profile(secondary,security),target],
 ['optional slash',profile(primary.replace('/\t','\t'),secondary,security),target],
 ['comments and blank lines',profile('# runner mirrors',primary,primary.replace('priority:1','priority:2'),'',security),profile('# runner mirrors',primary,secondary,'',security)],
];
const negative=[
 ['restricted suite',profile(primary+' suite:noble',secondary,security)],
 ['restricted architecture',profile(primary,secondary+' arch:amd64',security)],
 ['restricted type',profile(primary,secondary+' type:deb',security)],
 ['unknown host',profile('https://archive.ubuntu.com.evil.example/ubuntu/\tpriority:1',secondary,security)],
 ['unknown path',profile(primary.replace('/ubuntu/','/ubuntu/extra/'),secondary,security)],
 ['unrecognized third-party mirror',profile(primary,secondary,security,'https://other.example/ubuntu/')],
 ['missing security',profile(primary,secondary)],
 ['modified security',profile(primary,secondary,security.replace('priority:3','priority:4'))],
 ['duplicate priority',profile(primary,primary,secondary,security)],
 ['untagged',profile('https://archive.ubuntu.com/ubuntu/',security)],
 ['nonstandard metadata separator',profile(primary.replace('\t',' '),secondary,security)],
 ['injection-like URI',profile('https://archive.ubuntu.com/ubuntu/;echo\tpriority:1',secondary,security)],
 ['unknown EC2 region',profile('http://us-east-1.ec2.archive.ubuntu.com/ubuntu/\tpriority:1',secondary,security)],
 ['unknown West region',profile('http://us-west-1.ec2.archive.ubuntu.com/ubuntu/\tpriority:1',secondary,security)],
 ['West-2 foreign suffix',profile('http://us-west-2.ec2.archive.ubuntu.com.evil.example/ubuntu/\tpriority:1',secondary,security)],
 ['West-2 restricted architecture',profile('http://us-west-2.ec2.archive.ubuntu.com/ubuntu/\tpriority:1 arch:amd64',secondary,security)],
 ['West-2 security drift',profile('http://us-west-2.ec2.archive.ubuntu.com/ubuntu/\tpriority:1',secondary,security.replace('priority:3','priority:4'))],
];
for(const [name,input] of negative)assert.deepEqual(planMidUbuntuMirrorList(input),{status:'RETAIN_UNRECOGNIZED',sedArgs:[]},name);
for(const value of [null,'x'.repeat(65537),'a\0b',target.replaceAll('\n','\r\n')])assert.throws(()=>planMidUbuntuMirrorList(value),/MID_APT_MIRRORLIST_UNSUPPORTED/);
assert.deepEqual(planMidUbuntuMirrorList(target),{status:'ALREADY_REDUNDANT',sedArgs:[]});
for(const [name,input,expected] of positive){
 const plan=planMidUbuntuMirrorList(input);
 assert.equal(plan.status,'RESTORE_INDEPENDENT_ARCHIVES',name);
 if(process.platform==='linux'){
  const root=await mkdtemp(join(tmpdir(),'mid-apt-mirror-test-')),file=join(root,'mirrors.txt');
  try{
   await writeFile(file,input);
   execFileSync('sed',['-E','-i',...plan.sedArgs,file],{timeout:5000});
   const actual=await readFile(file,'utf8');
   assert.equal(actual,expected,name);
   assert.deepEqual(planMidUbuntuMirrorList(actual),{status:'ALREADY_REDUNDANT',sedArgs:[]},name+' idempotence');
  }finally{await rm(root,{recursive:true,force:true})}
 }
}
const west2=profile('http://us-west-2.ec2.archive.ubuntu.com/ubuntu/\tpriority:1',secondary,security);
assert.equal(planMidUbuntuMirrorList(west2).sourceProfile,'US_WEST_2_PRIORITY_ONLY');
assert.equal(planMidUbuntuMirrorList(west2,'canonical').sourceProfile,'US_WEST_2_PRIORITY_ONLY');
assert.equal(planMidUbuntuMirrorList(west2.replace('priority:1','priority:1 arch:amd64')).sourceProfile,undefined);
const canonicalFirst=profile(secondary.replace('priority:2','priority:1'),primary.replace('priority:1','priority:2'),security);
if(process.platform==='linux')assert.equal(execFileSync('sed',['-E',...planMidUbuntuMirrorList(west2,'canonical').sedArgs],{input:west2,encoding:'utf8'}),canonicalFirst);
const canonicalPlan=planMidUbuntuMirrorList(target,'canonical');
assert.equal(canonicalPlan.status,'RESTORE_INDEPENDENT_ARCHIVES');
if(process.platform==='linux')assert.equal(execFileSync('sed',['-E',...canonicalPlan.sedArgs],{input:target,encoding:'utf8'}),canonicalFirst);
assert.deepEqual(planMidUbuntuMirrorList(canonicalFirst,'canonical'),{status:'ALREADY_REDUNDANT',sedArgs:[]});
assert.deepEqual(planMidUbuntuMirrorList(target.replace('priority:1','priority:1 arch:amd64'),'canonical'),{status:'RETAIN_UNRECOGNIZED',sedArgs:[]});
assert.throws(()=>planMidUbuntuMirrorList(target,'arbitrary'),/MID_APT_MIRROR_PRIORITY_UNSUPPORTED/);
console.log(`APT mirror profile: ${positive.length} plan cases, ${negative.length} retain cases, 4 invalid inputs, idempotence; GNU sed ${process.platform==='linux'?'executed':'not executed (non-Linux)'}.`);

const microsoft={name:'microsoft-prod.list',content:'# vendor\ndeb [arch=amd64,arm64,armhf signed-by=/usr/share/keyrings/microsoft-prod.gpg] https://packages.microsoft.com/ubuntu/24.04/prod noble main\n'};
const ubuntu={name:'ubuntu.sources',content:'Types: deb\nURIs: mirror+file:/etc/apt/apt-mirrors.txt\nSuites: noble noble-updates noble-security\nSigned-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg\n'};
assert.deepEqual(planMidBrowserAptSources([microsoft,ubuntu]),{retained:[ubuntu],excluded:['microsoft-prod.list']});
for(const content of [microsoft.content+'deb https://security.ubuntu.com/ubuntu noble-security main\n',microsoft.content.replace('packages.microsoft.com','foreign.test'),microsoft.content.replace('microsoft-prod.gpg','foreign.gpg'),microsoft.content.replace('noble','jammy'),microsoft.content.replace('signed-by=','trusted=yes signed-by=')]){
 const row={...microsoft,content};assert.deepEqual(planMidBrowserAptSources([row,ubuntu]),{retained:[row,ubuntu],excluded:[]});
}
for(const files of [[microsoft,microsoft],[{...microsoft,name:'../escape.list'}],[{...microsoft,content:'x'.repeat(100001)}]])assert.throws(()=>planMidBrowserAptSources(files),/SOURCE_INVENTORY/);
const preparation=await readFile(new URL('./prepare-browser-runtimes.mjs',import.meta.url),'utf8');
assert.match(preparation,/Dir::Etc::sourceparts/);assert.match(preparation,/APT::Update::Error-Mode "any"/);assert.doesNotMatch(preparation,/AllowUnauthenticated|Check-Valid-Until|trusted=yes/);
console.log('Browser APT: exact unrelated Microsoft feed scoped per command; Ubuntu/security, unknown/mixed sources and authentication retained.');
