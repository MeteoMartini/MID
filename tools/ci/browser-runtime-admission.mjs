import assert from 'node:assert/strict';

/** Only two *real* engine launches + DOM checks can replace apt. Browser QA
 * later runs unchanged; a failure here is always fatal unless it is purely
 * missing OS dependencies, in which case signed apt setup is still required.
 */
export async function verifyMidBrowserEngines(playwright){
 if(!playwright||typeof playwright!=='object')throw Error('MID_BROWSER_API_UNAVAILABLE');
 for(const name of ['chromium','webkit']){
  const engine=playwright[name];
  if(typeof engine?.launch!=='function')throw Error('MID_BROWSER_ENGINE_UNAVAILABLE');
  let browser;
  try{
   browser=await engine.launch({headless:true,timeout:15000});
   assert.equal(typeof browser?.newPage,'function','MID_BROWSER_PAGE_UNAVAILABLE');
   const page=await browser.newPage();
   await page.goto('data:text/html,%3Cmain%20id%3D%22mid-runtime-smoke%22%3EMID%20browser%20ready%3C%2Fmain%3E',
    {waitUntil:'load',timeout:15000});
   assert.equal(await page.locator('#mid-runtime-smoke').textContent(),'MID browser ready',
    'MID_BROWSER_DOM_SMOKE_FAILED');
  }finally{if(browser)await browser.close()}
 }
 return true;
}

export function midBrowserNeedsHostDependencies(error){
 const message=typeof error?.message==='string'?error.message:'';
 return /host system is missing dependencies to run browsers/i.test(message)||
  /error while loading shared libraries:\s*lib[\w.+-]+\.so/i.test(message)||
  /lib[\w.+-]+\.so(?:\.\d+)*:\s*cannot open shared object file/i.test(message);
}

// Exact runner-images Ubuntu 24.04 priority-only profile. The native APT
// transport tries the next eligible mirror after failure. Never widen tagged
// restrictions, change the security entry, or edit an unknown list profile.
const ubuntuArchiveHost=String.raw`(((azure|us-(east-2|west-2)\.ec2)\.)?archive\.ubuntu\.com|mirrors\.edge\.kernel\.org)`;
const ubuntuArchiveUri=String.raw`https?://${ubuntuArchiveHost}/ubuntu/?`;
const priorityArchive=new RegExp(`^${ubuntuArchiveUri}\tpriority:([12])$`);
const securityEntry='https://security.ubuntu.com/ubuntu/\tpriority:3';
const kernelArchive='https://mirrors.edge.kernel.org/ubuntu/';
const canonicalArchive='https://archive.ubuntu.com/ubuntu/';

// A short, HTTPS-only reachability hint for the existing two approved archives.
// This neither authenticates index contents nor authorizes skipping signed APT.
// A failed/ambiguous probe retains the existing fallback policy.
export async function probeMidUbuntuArchivePriority(fetchImpl=globalThis.fetch){
 const reachable=async archive=>{
  const results=await Promise.all(['noble','noble-updates','noble-backports'].map(async suite=>{
   try{
    const response=await fetchImpl(`${archive}dists/${suite}/InRelease`,{
     method:'HEAD',redirect:'error',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(6000)
    });
    return response.status===200&&!response.redirected;
   }catch{return false}
  }));
  return results.every(Boolean);
 };
 const [kernel,canonical]=await Promise.all([reachable(kernelArchive),reachable(canonicalArchive)]);
 return !kernel&&canonical?'canonical':'kernel';
}

export function planMidUbuntuMirrorList(text,preferred='kernel'){
 if(preferred!=='kernel'&&preferred!=='canonical')throw Error('MID_APT_MIRROR_PRIORITY_UNSUPPORTED');
 const primary=(preferred==='canonical'?canonicalArchive:kernelArchive)+'\tpriority:1';
 const secondary=(preferred==='canonical'?kernelArchive:canonicalArchive)+'\tpriority:2';
 if(typeof text!=='string'||text.length>65536||/[\0\r]/.test(text))throw Error('MID_APT_MIRRORLIST_UNSUPPORTED');
 const active=text.split('\n').filter(line=>line!==''&&!line.startsWith('#'));
 const archives=active.map(line=>({line,priority:priorityArchive.exec(line)?.at(-1)}));
 const first=archives.filter(row=>row.priority==='1');
 const second=archives.filter(row=>row.priority==='2');
 const security=active.filter(line=>line===securityEntry);
 if(first.length>1||second.length!==1||security.length!==1||active.length!==first.length+2)return {status:'RETAIN_UNRECOGNIZED',sedArgs:[]};
 if(first[0]?.line===primary&&second[0].line===secondary)return {status:'ALREADY_REDUNDANT',sedArgs:[]};
 // All privileged sed arguments are constructed solely from constants, not
 // from input lines. Each exact priority slot keeps its original meaning.
 const replace=(priority,uri)=>String.raw`s#^${ubuntuArchiveUri}\tpriority:${priority}$#${uri}#`;
 const sedArgs=first.length?['-e',replace('1',primary)]:['-e',`1i\\${primary}`];
 sedArgs.push('-e',replace('2',secondary));
 // Emit only a fixed profile label after the entire priority-only list passed.
 // Do not log raw mirror lists, comments, credentials or arbitrary URIs.
 const west2=archives.some(row=>row.priority&&row.line.includes('us-west-2.ec2.archive.ubuntu.com'));
 return {status:'RESTORE_INDEPENDENT_ARCHIVES',sedArgs,...(west2?{sourceProfile:'US_WEST_2_PRIORITY_ONLY'}:{})};
}
