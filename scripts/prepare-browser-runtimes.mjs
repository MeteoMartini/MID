import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {dirname,join} from 'node:path';
import {realpath,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {runBounded} from '../tools/ci/bounded-process.mjs';
import {verifyMidBrowserEngines,midBrowserNeedsHostDependencies} from '../tools/ci/browser-runtime-admission.mjs';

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
 if(process.platform!=='linux')throw Error('MID_BROWSER_HOST_DEPENDENCIES_MISSING');
 // Two real runs failed at the Canonical mirror before WebKit launch.
 // Keep the existing source suites, signing keys and security mirror intact.
 // Use the independently hosted Linux Kernel Archives Ubuntu mirror for
 // recognized archive hosts only; APT still authenticates all packages.
 const ubuntuMirrorRule=String.raw`s#^([[:space:]]*)https?://((azure|[a-z0-9-]+\.ec2)\.)?archive\.ubuntu\.com/ubuntu([/[:space:]]|$)#\1https://mirrors.edge.kernel.org/ubuntu\4#`;
 await runBounded('sudo',['-n','sed','-E','-i',ubuntuMirrorRule,'/etc/apt/apt-mirrors.txt'],{timeoutMs:15000});
 // Per-command configuration: no stale-index success or unbounded network waits.
 // No changes to authentication, TLS, Valid-Until, suites or keyrings.
 const aptDir=await mkdtemp(join(tmpdir(),'mid-browser-apt-'));
 try{
  const aptConfig=join(aptDir,'apt.conf');
  await writeFile(aptConfig,'Acquire::http::Timeout "20";\nAcquire::https::Timeout "20";\nAcquire::Retries "1";\nAPT::Update::Error-Mode "any";\n',{mode:0o600});
  await runBounded('sudo',['-n','timeout','--signal=TERM','--kill-after=10s','300s','env','APT_CONFIG='+aptConfig,process.execPath,cli,'install-deps','chromium','webkit'],{timeoutMs:320000,graceMs:15000});
 }finally{await rm(aptDir,{recursive:true,force:true})}
 await verifyMidBrowserEngines(playwright);
 console.log('[browser-setup] signed system dependencies installed; both engines launched');
}
console.log('[browser-setup] Chromium/WebKit verified; full browser regression matrix remains mandatory');
