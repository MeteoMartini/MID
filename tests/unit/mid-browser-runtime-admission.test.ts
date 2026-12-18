import {describe,it,expect,vi} from 'vitest';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createServer} from 'node:http';
import {verifyMidBrowserEngines,midBrowserNeedsHostDependencies,planMidUbuntuMirrorList,probeMidUbuntuArchivePriority,planMidBrowserAptSources} from '../../tools/ci/browser-runtime-admission.mjs';

const expectedArchiveRequests=['mirrors.edge.kernel.org','archive.ubuntu.com'].flatMap(host=>[
 ...['noble','noble-updates','noble-backports'].map(suite=>`HEAD https://${host}/ubuntu/dists/${suite}/InRelease`),
 ...['main','universe'].map(component=>`GET https://${host}/ubuntu/dists/noble-updates/${component}/binary-amd64/Packages.xz`)
]).sort();

const make=(broken?:'chromium'|'webkit'|'dom')=>{
 const calls:string[]=[];
 const engine=(name:'chromium'|'webkit')=>({
  launch:vi.fn(async(options:any)=>{
   calls.push('launch:'+name);
   expect(options).toMatchObject({headless:true,timeout:15000});
   if(broken===name)throw Error('Host system is missing dependencies to run browsers');
   return{
    newPage:async()=>({
     goto:async()=>{calls.push('navigate:'+name)},
     locator:()=>({textContent:async()=>broken==='dom'?'wrong':'MID browser ready'})
    }),
    close:async()=>{calls.push('close:'+name)}
   };
  })
 });
 return {playwright:{chromium:engine('chromium'),webkit:engine('webkit')},calls};
};
describe('MID pinned Chromium + WebKit smoke-before-apt',()=>{
 it('admits only real launch and DOM for both engines',async()=>{
  const {playwright,calls}=make();
  expect(await verifyMidBrowserEngines(playwright)).toBe(true);
  expect(calls).toEqual([
   'launch:chromium','navigate:chromium','close:chromium',
   'launch:webkit','navigate:webkit','close:webkit'
  ]);
 });
 it('denies missing WebKit even when Chromium works',async()=>{
  const {playwright,calls}=make('webkit');
  await expect(verifyMidBrowserEngines(playwright)).rejects.toThrow('missing dependencies');
  expect(calls).toContain('close:chromium');
  expect(calls).toContain('launch:webkit');
 });
 it('denies wrong DOM, missing engine and missing API',async()=>{
  await expect(verifyMidBrowserEngines(make('dom').playwright)).rejects.toThrow('DOM_SMOKE_FAILED');
  await expect(verifyMidBrowserEngines({chromium:make().playwright.chromium})).rejects.toThrow('ENGINE_UNAVAILABLE');
  await expect(verifyMidBrowserEngines(null)).rejects.toThrow('API_UNAVAILABLE');
 });
 it.each([
  ['Host system is missing dependencies to run browsers',true],
  ['error while loading shared libraries: libwebkit2gtk.so: cannot open shared object file',true],
  ['libicuuc.so.74: cannot open shared object file',true],
  ['BrowserType.launch: Timeout 15000ms exceeded',false],
  ['Executable does not exist at /tmp/chromium',false],
  ['Temporary failure resolving archive.ubuntu.com',false],
  ['AssertionError: DOM regression',false],
 ])('classifies missing native dependencies but not other errors: %s',(message,expected)=>{
  expect(midBrowserNeedsHostDependencies(Error(message))).toBe(expected);
 });
 it('preserves independent prioritized HTTPS archives, exact security entry and strict setup bounds',()=>{
  const code=readFileSync('scripts/prepare-browser-runtimes.mjs','utf8');
  const source=['https://mirrors.edge.kernel.org/ubuntu/\tpriority:1','https://mirrors.edge.kernel.org/ubuntu/\tpriority:2','https://security.ubuntu.com/ubuntu/\tpriority:3'].join('\n')+'\n';
  const expected=source.replace('https://mirrors.edge.kernel.org/ubuntu/\tpriority:2','https://archive.ubuntu.com/ubuntu/\tpriority:2');
  const plan=planMidUbuntuMirrorList(source);
  expect(plan.status).toBe('RESTORE_INDEPENDENT_ARCHIVES');
  if(process.platform==='linux')expect(execFileSync('sed',['-E',...plan.sedArgs],{input:source,encoding:'utf8'})).toBe(expected);
  expect(planMidUbuntuMirrorList(expected)).toEqual({status:'ALREADY_REDUNDANT',sedArgs:[]});
  for(const unknown of [source+'https://other.example/ubuntu/\n',source.replace('priority:1','priority:1 arch:amd64'),source.replace('mirrors.edge.kernel.org','mirrors.edge.kernel.org.evil.example')]){
   expect(planMidUbuntuMirrorList(unknown)).toEqual({status:'RETAIN_UNRECOGNIZED',sedArgs:[]});
  }
  expect(code).toContain('planMidUbuntuMirrorList(mirrorSnapshot,preferred)');
  expect(code).toContain('MID_APT_MIRRORLIST_CHANGED_DURING_PROBE');
  expect(code).toContain("planMidUbuntuMirrorList(await readFile(mirrorPath,'utf8'),preferred)");
  expect(code).toContain("...mirrorPlan.sedArgs,mirrorPath");
  expect(code).toContain('MID_APT_MIRRORLIST_READBACK_FAILED');
  expect(code).toContain("'--kill-after=10s','300s'");
  expect(code).toContain('timeoutMs:320000,graceMs:15000');
  expect(code).toContain('APT::Update::Error-Mode "any"');
  expect(code).toContain('Acquire::https::Timeout "20"');
  expect(code).toContain('Acquire::Retries "1"');
  expect(code).toContain("'APT_CONFIG='+aptConfig");
  expect(code).not.toMatch(/allow-unauthenticated|AllowInsecureRepositories|Check-Valid-Until\s+\"false\"|Verify-Peer\s+\"false\"/i);
 });
 it('preserves HEAD fallback and prefers the archive with complete bounded index transfer evidence',async()=>{
  const headers={'content-range':'bytes 0-65535/987654','content-length':'65536'};
  const good=()=>new Response(new Uint8Array(65536),{status:206,headers});
  const fixture=(kernel:boolean,canonical:boolean,kSample:(url:string)=>Response=good,cSample:(url:string)=>Response=good)=>{
   const requests:{url:string,options:any}[]=[];
   const mock=vi.fn(async(url:string,options:any)=>{
    requests.push({url,options:{...options,headers:options?.headers==null?options?.headers:{...options.headers}}});
    const host=url.includes('mirrors.edge.kernel.org')?'kernel':'canonical';
    if(options.method==='HEAD')return new Response(null,{status:(host==='kernel'?kernel:canonical)?200:503});
    return (host==='kernel'?kSample:cSample)(url);
   });
   return {mock,requests};
  };
  const probe=async({mock,requests}:ReturnType<typeof fixture>)=>{
   const result=await probeMidUbuntuArchivePriority(mock);
   // Validate recorded calls outside the production fetch error handlers.
   const signals=new Map<string,AbortSignal>();
   expect(requests).toHaveLength(10);
   expect(requests.map(({url,options})=>`${options.method} ${url}`).sort()).toEqual(expectedArchiveRequests);
   for(const {url,options} of requests){
    expect(options).toMatchObject({redirect:'error',credentials:'omit',cache:'no-store'});
    expect(options.signal).toBeInstanceOf(AbortSignal);
    const host=url.includes('mirrors.edge.kernel.org')?'kernel':'canonical';
    if(signals.has(host))expect(options.signal).toBe(signals.get(host));else signals.set(host,options.signal);
    if(options.method==='HEAD'){
     expect(url).toMatch(/^https:\/\/(mirrors\.edge\.kernel\.org|archive\.ubuntu\.com)\/ubuntu\/dists\/(noble|noble-updates|noble-backports)\/InRelease$/);
    }else{
     expect(options.method).toBe('GET');
     expect(options.headers).toEqual({Range:'bytes=0-65535','Accept-Encoding':'identity'});
     expect(url).toMatch(/^https:\/\/(mirrors\.edge\.kernel\.org|archive\.ubuntu\.com)\/ubuntu\/dists\/noble-updates\/(main|universe)\/binary-amd64\/Packages\.xz$/);
    }
   }
   expect(mock).toHaveBeenCalledTimes(10);
   expect(signals.size).toBe(2);
   return result;
  };
  for(const [kernel,canonical,expected] of [[true,true,'kernel'],[false,true,'canonical'],[true,false,'kernel'],[false,false,'kernel']] as const){
   const f=fixture(kernel,canonical);
   expect(await probe(f)).toBe(expected);
   expect(f.mock).toHaveBeenCalledTimes(10);
  }
  const bad=()=>new Response(null,{status:503});
  const kFail=fixture(true,true,url=>url.includes('/universe/')?bad():good());
  expect(await probe(kFail)).toBe('canonical');
  expect(await probe(fixture(true,true,bad,bad))).toBe('kernel');
  expect(await probe(fixture(false,true,bad,bad))).toBe('canonical');
  expect(await probe(fixture(true,true,good,bad))).toBe('kernel');
  for(const rejected of [
   ()=>new Response(null,{status:200}),
   ()=>new Response(new Uint8Array(65535),{status:206,headers}),
   ()=>new Response(new Uint8Array(65537),{status:206,headers}),
   ()=>new Response(new Uint8Array(65536),{status:206,headers:{...headers,'content-range':'bytes 1-65536/987654'}}),
   ()=>new Response(new Uint8Array(65536),{status:206,headers:{...headers,'content-range':'bytes 0-65535/42'}}),
   ()=>new Response(new Uint8Array(65536),{status:206}),
   ()=>new Response(new Uint8Array(65536),{status:206,headers:{...headers,'content-length':'42'}}),
   ()=>new Response(new Uint8Array(65536),{status:206,headers:{...headers,'content-encoding':'gzip'}}),
   ()=>new Response(null,{status:206,headers}),
   ()=>{const r=good();Object.defineProperty(r,'redirected',{value:true});return r},
   ()=>new Response(new ReadableStream({start(c){c.error(Error('socket reset'))}}),{status:206,headers})
  ])expect(await probe(fixture(true,true,rejected))).toBe('canonical');
  const fragmented=()=>new Response(new ReadableStream({start(c){c.enqueue(new Uint8Array(100));c.enqueue(new Uint8Array(65436));c.close()}}),{status:206,headers});
  // A rejected fragmented body must differ from the Kernel fallback.
  expect(await probe(fixture(true,true,bad,fragmented))).toBe('canonical');
  let canceled=0;
  const ignored=()=>new Response(new ReadableStream({cancel(){canceled++}}),{status:200});
  expect(await probe(fixture(true,true,ignored))).toBe('canonical');
  expect(canceled).toBe(2);
 });
 it.each([
  {name:'complete canonical before slow kernel',phases:[['canonical:all'],['kernel:all']],invalid:[],expected:'canonical'},
  {name:'complete kernel before slow canonical',phases:[['kernel:all'],['canonical:all']],invalid:[],expected:'kernel'},
  {name:'early kernel HEAD and first body cannot outrank complete canonical',phases:[['kernel:head','kernel:main'],['canonical:all'],['kernel:universe']],invalid:[],expected:'canonical'},
  {name:'fast invalid canonical cannot outrank complete kernel',phases:[['canonical:all'],['kernel:all']],invalid:['canonical'],expected:'kernel'},
  {name:'both invalid retain deterministic HEAD/Kernel fallback',phases:[['canonical:all'],['kernel:all']],invalid:['kernel','canonical'],expected:'kernel'},
  {name:'equally synchronous completion retains Kernel order',phases:[['kernel:all','canonical:all']],invalid:[],expected:'kernel'},
 ])('uses the first fully validated archive: $name',async({phases,invalid,expected})=>{
  const headRelease=new Map<string,()=>void>();
  const headGate=new Map(['kernel','canonical'].map(host=>[host,new Promise<void>(resolve=>headRelease.set(host,resolve))]));
  const bodies=new Map<string,ReadableStreamDefaultController<Uint8Array>>();
  const signals=new Map<string,AbortSignal[]>();
  const requests:{url:string,method:string}[]=[];
  const finished=new Set<string>();
  const mock=vi.fn(async(url:string,options:any)=>{
   requests.push({url,method:options.method});
   const host=url.includes('mirrors.edge.kernel.org')?'kernel':'canonical';
   signals.set(host,[...(signals.get(host)??[]),options.signal]);
   if(options.method==='HEAD'){
    await headGate.get(host);
    return new Response(null,{status:200});
   }
   const component=url.includes('/universe/')?'universe':'main';
   return new Response(new ReadableStream<Uint8Array>({start(controller){bodies.set(host+':'+component,controller)}}),{
    status:206,headers:{'content-range':'bytes 0-65535/987654','content-length':'65536'}
   });
  });
  const finish=(part:string)=>{
   const [host,component]=part.split(':');
   if(component==='all'){for(const field of ['head','main','universe'])finish(host+':'+field);return}
   if(finished.has(part))return;
   finished.add(part);
   if(component==='head'){headRelease.get(host)!();return}
   const body=bodies.get(part)!;
   body.enqueue(new Uint8Array(component==='universe'&&invalid.includes(host)?65535:65536));
   body.close();
  };
  const result=probeMidUbuntuArchivePriority(mock);
  try{
   for(const phase of phases){
    phase.forEach(finish);
    // Drain actual stream reads and validation; no clocks or timer races.
    await new Promise<void>(resolve=>setImmediate(resolve));
   }
   expect(await result).toBe(expected);
   expect(mock).toHaveBeenCalledTimes(10);
   expect(requests).toHaveLength(10);
   expect(requests.map(({url,method})=>`${method} ${url}`).sort()).toEqual(expectedArchiveRequests);
   expect(signals.size).toBe(2);
   for(const references of signals.values()){
    expect(references).toHaveLength(5);
    expect(references[0]).toBeInstanceOf(AbortSignal);
    for(const signal of references)expect(signal).toBe(references[0]);
   }
   expect(requests.filter(({method})=>method==='HEAD')).toHaveLength(6);
   expect(requests.filter(({method})=>method==='GET')).toHaveLength(4);
  }finally{
   finish('kernel:all');finish('canonical:all');
   await result;
  }
 });
 it('aborts an actual stalled HTTP response body and selects the complete archive',async()=>{
  const requests:{method?:string,range?:string}[]=[];
  const signals=new Map<string,AbortSignal>();
  const server=createServer((req,res)=>{
   const kernel=req.url?.startsWith('/kernel/');
   requests.push({method:req.method,range:req.headers.range});
   if(req.method==='HEAD'){res.writeHead(200);res.end();return}
   res.writeHead(206,{'Content-Range':'bytes 0-65535/987654','Content-Length':'65536'});
   if(kernel){res.write(Buffer.alloc(1));return}
   res.end(Buffer.alloc(65536));
  });
  try{
   await new Promise<void>((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',()=>resolve())});
   const address=server.address();
   if(!address||typeof address==='string')throw Error('Local HTTP fixture missing');
   // Only the test adapter rewrites URLs; production remains HTTPS-only.
   const fetchImpl=(url:string,options:any)=>{
    const upstream=new URL(url),host=upstream.hostname==='mirrors.edge.kernel.org'?'kernel':'canonical';
    signals.set(host,options.signal);
    return fetch('http://127.0.0.1:'+address.port+'/'+host+upstream.pathname,options);
   };
   expect(await probeMidUbuntuArchivePriority(fetchImpl)).toBe('canonical');
   expect(signals.get('kernel')?.aborted).toBe(true);
   expect(requests.filter(r=>r.method==='HEAD')).toHaveLength(6);
   expect(requests.filter(r=>r.method==='GET'&&r.range==='bytes=0-65535')).toHaveLength(4);
  }finally{
   server.closeAllConnections();
   await new Promise<void>(resolve=>server.close(()=>resolve()));
  }
 },12000);
 it('reorders only known archives, preserving security and fallback',()=>{
  const kernel='https://mirrors.edge.kernel.org/ubuntu/';
  const canonical='https://archive.ubuntu.com/ubuntu/';
  const security='https://security.ubuntu.com/ubuntu/\tpriority:3\n';
  const input=kernel+'\tpriority:1\n'+canonical+'\tpriority:2\n'+security;
  const expected=canonical+'\tpriority:1\n'+kernel+'\tpriority:2\n'+security;
  const plan=planMidUbuntuMirrorList(input,'canonical');
  expect(plan.status).toBe('RESTORE_INDEPENDENT_ARCHIVES');
  if(process.platform==='linux')expect(execFileSync('sed',['-E',...plan.sedArgs],{input,encoding:'utf8'})).toBe(expected);
  expect(planMidUbuntuMirrorList(expected,'canonical')).toEqual({status:'ALREADY_REDUNDANT',sedArgs:[]});
  expect(planMidUbuntuMirrorList(input.replace('priority:1','priority:1 arch:amd64'),'canonical')).toEqual({status:'RETAIN_UNRECOGNIZED',sedArgs:[]});
  expect(()=>planMidUbuntuMirrorList(input,'arbitrary')).toThrow('MID_APT_MIRROR_PRIORITY_UNSUPPORTED');
 });
 it('recognizes only exact West-2 priority-only profiles and records a fixed non-sensitive label',()=>{
  const west='http://us-west-2.ec2.archive.ubuntu.com/ubuntu/\tpriority:1\nhttps://archive.ubuntu.com/ubuntu/\tpriority:2\nhttps://security.ubuntu.com/ubuntu/\tpriority:3\n';
  const kernel='https://mirrors.edge.kernel.org/ubuntu/';
  const canonical='https://archive.ubuntu.com/ubuntu/';
  for(const preferred of ['kernel','canonical'] as const){
   const plan=planMidUbuntuMirrorList(west,preferred);
   expect(plan.status).toBe('RESTORE_INDEPENDENT_ARCHIVES');
   expect(plan.sourceProfile).toBe('US_WEST_2_PRIORITY_ONLY');
   if(process.platform==='linux'){
    const actual=execFileSync('sed',['-E',...plan.sedArgs],{input:west,encoding:'utf8'});
    expect(actual).toBe((preferred==='kernel'?kernel:canonical)+'\tpriority:1\n'+(preferred==='kernel'?canonical:kernel)+'\tpriority:2\nhttps://security.ubuntu.com/ubuntu/\tpriority:3\n');
    expect(planMidUbuntuMirrorList(actual,preferred)).toEqual({status:'ALREADY_REDUNDANT',sedArgs:[]});
   }
  }
  for(const unknown of [west.replace('west-2','west-1'),west.replace('ubuntu.com/','ubuntu.com.evil.example/'),west.replace('priority:1','priority:1 arch:amd64'),west.replace('priority:3','priority:4'),west+'https://other.example/ubuntu/\n',west.replace('priority:2','priority:1')]){
   expect(planMidUbuntuMirrorList(unknown)).toEqual({status:'RETAIN_UNRECOGNIZED',sedArgs:[]});
  }
 });
 it('keeps bounded authenticated APT configuration with exact per-command product-feed scoping',()=>{
  const code=readFileSync('scripts/prepare-browser-runtimes.mjs','utf8');
  const expected=String.raw`await writeFile(aptConfig,sourceConfig+'Acquire::http::Timeout "20";\nAcquire::https::Timeout "20";\nAcquire::Retries "1";\nAPT::Update::Error-Mode "any";\n#clear Acquire::Languages;\nAcquire::Languages "none";\n',{mode:0o600});`;
  expect(code.split(expected)).toHaveLength(2);
  expect(code).toContain("'APT_CONFIG='+aptConfig,process.execPath,cli,'install-deps','chromium','webkit'");
  expect(code).toContain("await rm(aptDir,{recursive:true,force:true})");
  expect(code).not.toMatch(/Acquire::IndexTargets|allow-unauthenticated|AllowInsecureRepositories|Check-Valid-Until\s+\"false\"|Verify-Peer\s+\"false\"/i);
 });
 it('excludes only the exact unrelated Microsoft product source and retains signed Ubuntu/security plus unknown/mixed lists',()=>{
  const ubuntu={name:'ubuntu.sources',content:'Types: deb\nURIs: https://security.ubuntu.com/ubuntu/\nSuites: noble-security\nSigned-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg\n'};
  const microsoft={name:'microsoft-prod.list',content:'deb [arch=amd64,arm64,armhf signed-by=/usr/share/keyrings/microsoft-prod.gpg] https://packages.microsoft.com/ubuntu/24.04/prod noble main\n'};
  expect(planMidBrowserAptSources([microsoft,ubuntu])).toEqual({retained:[ubuntu],excluded:['microsoft-prod.list']});
  for(const content of [microsoft.content+ubuntu.content,microsoft.content.replace('packages.microsoft.com','foreign.test'),microsoft.content.replace('microsoft-prod.gpg','other.gpg')]){
   const row={...microsoft,content};expect(planMidBrowserAptSources([row,ubuntu])).toEqual({retained:[row,ubuntu],excluded:[]});
  }
  const code=readFileSync('scripts/prepare-browser-runtimes.mjs','utf8');
  expect(code).toContain('Dir::Etc::sourceparts');expect(code).toContain("join(aptDir,'sources.list.d')");
  expect(code).toContain('planMidBrowserAptSources(files)');
  expect(code).not.toContain('writeFile(join(sourceRoot');
 });
 it('retains pinned versions and mandatory browser test contract',()=>{
  const code=readFileSync('scripts/prepare-browser-runtimes.mjs','utf8');
  expect(code).toContain('playwright@1.56.1');
  expect(code).toContain("'install','chromium','webkit'");
  expect(code).toContain("'install-deps','chromium','webkit'");
  expect(code).toContain('await verifyMidBrowserEngines(playwright)');
  expect(code).toContain('if(!midBrowserNeedsHostDependencies(error))throw error');
  expect(code.indexOf("'install','chromium','webkit'")).toBeLessThan(code.indexOf("'install-deps','chromium','webkit'"));
 });
});
