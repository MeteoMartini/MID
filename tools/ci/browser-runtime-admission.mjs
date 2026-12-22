import assert from 'node:assert/strict';

// Binding of the two existing legacy executable selectors. This is setup
// evidence only; real browser, source, signer and consumer gates still run.
export function bindMidRegressionChromium({playwrightVersion,executable,expectedVersion,actualVersion},env={}){
 assert.equal(playwrightVersion,'1.56.1','MID_REGRESSION_PLAYWRIGHT_VERSION');
 assert.ok(typeof executable==='string'&&executable.startsWith('/')&&!/[\r\n\0]/.test(executable),'MID_REGRESSION_BROWSER_PATH');
 assert.equal(expectedVersion,'141.0.7390.37','MID_REGRESSION_BROWSER_VERSION');
 assert.equal(actualVersion,'Chromium '+expectedVersion,'MID_REGRESSION_BROWSER_VERSION');
 for(const key of ['CHROMIUM_PATH','MID_BROWSER_EXECUTABLE'])
  assert.ok(!env[key]||env[key]===executable,'MID_REGRESSION_BROWSER_CONFLICT:'+key);
 return {env:{...env,CHROMIUM_PATH:executable,MID_BROWSER_EXECUTABLE:executable},
  observation:{schema:'mid.regression.chromium-binding.v1',playwrightVersion,executable,
   version:expectedVersion,mode:'regular-chromium/headless',releaseAuthorized:false}};
}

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

// A bounded HTTPS transport hint, never a package-authenticity decision.
// HEAD alone cannot demonstrate that the package-index body is transferable.
// Sample two representative noble-updates indexes without changing APT's
// suites, trust settings, installation deadline, or existing fallback.
const aptSampleBytes=65536;
async function probeMidUbuntuIndexSample(fetchImpl,url,signal){
 let body,reader;
 try{
  const response=await fetchImpl(url,{method:'GET',redirect:'error',credentials:'omit',cache:'no-store',signal,
   headers:{Range:'bytes=0-65535','Accept-Encoding':'identity'}});
  body=response.body;
  const range=/^bytes 0-65535\/([0-9]+)$/.exec(response.headers.get('content-range')??'');
  const total=Number(range?.[1]),length=response.headers.get('content-length'),encoding=response.headers.get('content-encoding');
  if(signal.aborted||response.redirected||response.status!==206||!Number.isSafeInteger(total)||total<aptSampleBytes||
   (length!==null&&length!==String(aptSampleBytes))||(encoding!==null&&encoding.toLowerCase()!=='identity')||!body)return false;
  reader=body.getReader();
  let received=0;
  for(;;){
   const {done,value}=await reader.read();
   if(signal.aborted)return false;
   if(done)return received===aptSampleBytes;
   if(!(value instanceof Uint8Array)||!value.byteLength)return false;
   received+=value.byteLength;
   if(received>aptSampleBytes)return false;
  }
 }catch{return false}
 finally{
  // Native fetch observes the same abort deadline through body reads. Do not
  // await cancellation or read an unsolicited full index into memory.
  try{const canceled=reader?reader.cancel():body?.cancel();void canceled?.catch(()=>{});}catch{}
 }
}
export async function probeMidUbuntuArchivePriority(fetchImpl=globalThis.fetch){
 let completionOrder=0;
 const reachable=async archive=>{
  const signal=AbortSignal.timeout(6000);
  const head=Promise.all(['noble','noble-updates','noble-backports'].map(async suite=>{
   try{
    const response=await fetchImpl(`${archive}dists/${suite}/InRelease`,{
     method:'HEAD',redirect:'error',credentials:'omit',cache:'no-store',signal
    });
    return !signal.aborted&&response.status===200&&!response.redirected;
   }catch{return false}
  })).then(results=>results.every(Boolean));
  const samples=Promise.all(['main','universe'].map(component=>probeMidUbuntuIndexSample(fetchImpl,
   `${archive}dists/noble-updates/${component}/binary-amd64/Packages.xz`,signal))).then(results=>results.every(Boolean));
  const [headOk,bodyOk]=await Promise.all([head,samples]);
  return {headOk,transferOk:headOk&&bodyOk,completionOrder:completionOrder++};
 };
 const [kernel,canonical]=await Promise.all([reachable(kernelArchive),reachable(canonicalArchive)]);
 // Compare completion only after all HEADs and both full samples are valid.
 if(kernel.transferOk&&canonical.transferOk)
  return kernel.completionOrder<canonical.completionOrder?'kernel':'canonical';
 if(kernel.transferOk!==canonical.transferOk)return canonical.transferOk?'canonical':'kernel';
 // If neither transfer is proven, retain the established HEAD
 // selection and deterministic Kernel tie-break. Signed APT stays mandatory.
 return !kernel.headOk&&canonical.headOk?'canonical':'kernel';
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
 const west2=archives.some(row=>row.priority&&new URL(row.line.split('\t')[0]).hostname==='us-west-2.ec2.archive.ubuntu.com');
 return {status:'RESTORE_INDEPENDENT_ARCHIVES',sedArgs,...(west2?{sourceProfile:'US_WEST_2_PRIORITY_ONLY'}:{})};
}

/** Scope this one browser dependency command away from the unrelated, exact
 * Microsoft noble product feed. Preserve all Ubuntu/security and unknown sources
 * byte-for-byte; never alter system files, keys, TLS or signature enforcement.
 */
export function planMidBrowserAptSources(files){
 if(!Array.isArray(files)||files.length>100)throw Error('MID_BROWSER_APT_SOURCE_INVENTORY');
 const names=new Set(),retained=[],excluded=[];
 for(const row of files){
  if(!row||!/^[-A-Za-z0-9_.]+\.(?:list|sources)$/.test(row.name??'')||names.has(row.name)||typeof row.content!=='string'||row.content.length>100000||row.content.includes('\0'))throw Error('MID_BROWSER_APT_SOURCE_INVENTORY');
  names.add(row.name);
  const lines=row.content.split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!x.startsWith('#'));
  const exact=lines.length===1&&/^deb \[(?:arch=(?:amd64|arm64|armhf)(?:,(?:amd64|arm64|armhf))* )?signed-by=\/usr\/share\/keyrings\/microsoft-prod\.gpg\] https:\/\/packages\.microsoft\.com\/ubuntu\/24\.04\/prod\/? noble main$/.test(lines[0]);
  if(row.name.endsWith('.list')&&exact)excluded.push(row.name);else retained.push(row);
 }
 return {retained,excluded};
}
