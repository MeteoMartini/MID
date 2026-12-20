import {readRegularFile} from './lib/regular-file.mjs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {dirname,join} from 'node:path';
import {realpath,mkdtemp,writeFile,appendFile,readFile,rm,readdir,lstat,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {runBounded} from '../tools/ci/bounded-process.mjs';
import {verifyMidBrowserEngines,midBrowserNeedsHostDependencies,planMidUbuntuMirrorList,probeMidUbuntuArchivePriority,planMidBrowserAptSources} from '../tools/ci/browser-runtime-admission.mjs';

const cli=await realpath(process.env.MID_PLAYWRIGHT_CLI||execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8',timeout:90000,stdio:['ignore','pipe','inherit']}).trim());
const require=createRequire(import.meta.url);
assert.equal(require(join(dirname(cli),'package.json')).version,'1.56.1','Pinned browser runner required');
const playwright=require(join(dirname(cli),'index.js'));
console.log('[browser-setup] pinned Playwright 1.56.1; Chromium + WebKit required');

// The GitHub Ubuntu mirror DNS incident needlessly stalled multiple shards for
// five minutes *before* the existing engines could be tested. Install the
// pinned browser binaries first, then launch BOTH browsers and a real DOM.
await runBounded(process.execPath,[cli,'install','chromium','webkit'],{timeoutMs:180000});

let needsApt=false;
try{
 await verifyMidBrowserEngines(playwright);
 console.log('[browser-setup] both pinned engines launched; apt not needed');
}catch(error){
 if(!midBrowserNeedsHostDependencies(error))throw error;
 needsApt=true;
}
if(needsApt){
 if(process.env.MID_BROWSER_RUNTIME_PROFILE==='qualified-immutable-v1')throw Error('MID_IMMUTABLE_BROWSER_IMAGE_DEPENDENCIES_MISSING');
 if(process.platform!=='linux')throw Error('MID_BROWSER_HOST_DEPENDENCIES_MISSING');
 // Both Canonical and the Kernel mirror have failed on real runners. Give
 // native APT two distinct eligible archive entries instead of replacing
 // one single point of failure with another. Only the exact known runner
 // priority profile is edited; unknown and restricted lists stay intact.
 const mirrorPath='/etc/apt/apt-mirrors.txt';
 const mirrorSnapshot=await readFile(mirrorPath,'utf8');
 const initialMirrorPlan=planMidUbuntuMirrorList(mirrorSnapshot);
 const preferred=initialMirrorPlan.status==='RETAIN_UNRECOGNIZED'?'kernel':await probeMidUbuntuArchivePriority();
 const mirrorPlan=planMidUbuntuMirrorList(mirrorSnapshot,preferred);
 if(mirrorPlan.sedArgs.length){
  assert.equal(await readFile(mirrorPath,'utf8'),mirrorSnapshot,'MID_APT_MIRRORLIST_CHANGED_DURING_PROBE');
  await runBounded('sudo',['-n','sed','-E','-i',...mirrorPlan.sedArgs,mirrorPath],{timeoutMs:15000});
  assert.equal(planMidUbuntuMirrorList(await readFile(mirrorPath,'utf8'),preferred).status,'ALREADY_REDUNDANT','MID_APT_MIRRORLIST_READBACK_FAILED');
 }
 console.log('[browser-setup] APT mirror plan: '+mirrorPlan.status+'; preferred archive: '+preferred);
 if(mirrorPlan.sourceProfile==='US_WEST_2_PRIORITY_ONLY')console.log('[browser-setup] APT source profile: US_WEST_2_PRIORITY_ONLY');
 // Per-command configuration: no stale-index success or unbounded network waits.
 // No changes to authentication, TLS, Valid-Until, suites or keyrings.
 const aptDir=await mkdtemp(join(tmpdir(),'mid-browser-apt-'));
 try{
  const aptConfig=join(aptDir,'apt.conf');
  // Package description translations are unnecessary for noninteractive CI.
  // Leave all signed package indexes, authentication and bounds unchanged.
  const sourceRoot='/etc/apt/sources.list.d';
  const files=[];
  for(const name of (await readdir(sourceRoot)).filter(n=>/\.(?:list|sources)$/.test(n)).sort()){
   const path=join(sourceRoot,name),stat=await lstat(path);
   if(!stat.isFile()||stat.isSymbolicLink()||stat.size>100000)throw Error('MID_BROWSER_APT_SOURCE_TYPE');
   files.push({name,content:(await readRegularFile(path,{max:100000,expected:stat})).toString('utf8')});
  }
  const sources=planMidBrowserAptSources(files);let sourceConfig='';
  if(sources.excluded.length){
   const privateParts=join(aptDir,'sources.list.d');await mkdir(privateParts);
   for(const row of sources.retained)await writeFile(join(privateParts,row.name),row.content,{flag:'wx',mode:0o644});
   sourceConfig='Dir::Etc::sourceparts "'+privateParts+'";\n';
   console.log('[browser-setup] this browser dependency command excludes exact unrelated Microsoft noble product source; original sources and all trust checks unchanged');
  }
  await writeFile(aptConfig,sourceConfig+'Acquire::http::Timeout "20";\nAcquire::https::Timeout "20";\nAcquire::Retries "1";\nAPT::Update::Error-Mode "any";\n#clear Acquire::Languages;\nAcquire::Languages "none";\n',{mode:0o600});
  await runBounded('sudo',['-n','timeout','--signal=TERM','--kill-after=10s','300s','env','APT_CONFIG='+aptConfig,process.execPath,cli,'install-deps','chromium','webkit'],{timeoutMs:320000,graceMs:15000});
 }finally{await rm(aptDir,{recursive:true,force:true})}
 await verifyMidBrowserEngines(playwright);
 console.log('[browser-setup] signed system dependencies installed; both engines launched');
}
console.log('[browser-setup] Chromium/WebKit verified; full browser regression matrix remains mandatory');
// Legacy CDP consumers use CHROMIUM_PATH rather than Playwright discovery.
// Bind them to this exact pinned installation after both engines passed, not
// to a host binary or an unverified environment-supplied executable.
// Read-only inner containers deliberately do not receive the host GITHUB_ENV.
// Their real engine checks above still run; only a genuine Actions step can
// publish an executable for subsequent steps through its existing channel.
if(process.env.GITHUB_ACTIONS==='true'&&process.env.GITHUB_ENV){
 const executable=playwright.chromium.executablePath();
 assert.ok(typeof executable==='string'&&executable.startsWith('/')&&!/[\r\n\0]/.test(executable),'MID_BROWSER_EXECUTABLE_PATH');
 const resolved=await realpath(executable),stat=await lstat(resolved);
 assert.ok(stat.isFile()&&(stat.mode&0o111),'MID_BROWSER_EXECUTABLE_TYPE');
 await appendFile(process.env.GITHUB_ENV,'CHROMIUM_PATH='+resolved+'\n');
 console.log('[browser-setup] pinned Chromium path bound for legacy CDP consumers');
}
