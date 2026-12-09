import {describe,it,expect,vi} from 'vitest';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {verifyMidBrowserEngines,midBrowserNeedsHostDependencies,planMidUbuntuMirrorList,probeMidUbuntuArchivePriority} from '../../tools/ci/browser-runtime-admission.mjs';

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
 it('prefers Canonical only with positive evidence for all three pockets and a failed Kernel probe',async()=>{
  for(const [kernel,canonical,expected] of [[true,true,'kernel'],[false,true,'canonical'],[true,false,'kernel'],[false,false,'kernel']] as const){
   const mock=vi.fn(async(url:string,options:any)=>{
    expect(options).toMatchObject({method:'HEAD',redirect:'error',credentials:'omit',cache:'no-store'});
    expect(options.signal).toBeInstanceOf(AbortSignal);
    expect(url).toMatch(/^https:\/\/(mirrors\.edge\.kernel\.org|archive\.ubuntu\.com)\/ubuntu\/dists\/(noble|noble-updates|noble-backports)\/InRelease$/);
    if(url.includes('mirrors.edge.kernel.org')&&!kernel)throw Error('unreachable');
    return new Response(null,{status:url.includes('archive.ubuntu.com')&&!canonical?503:200});
   });
   expect(await probeMidUbuntuArchivePriority(mock)).toBe(expected);
   expect(mock).toHaveBeenCalledTimes(6);
  }
  expect(await probeMidUbuntuArchivePriority(async(url:string)=>new Response(null,{status:url.includes('mirrors.edge.kernel.org')||url.includes('noble-backports')?503:200}))).toBe('kernel');
 });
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
 it('suppresses only package-description translations in the existing temporary APT_CONFIG',()=>{
  const code=readFileSync('scripts/prepare-browser-runtimes.mjs','utf8');
  const expected=String.raw`await writeFile(aptConfig,'Acquire::http::Timeout "20";\nAcquire::https::Timeout "20";\nAcquire::Retries "1";\nAPT::Update::Error-Mode "any";\n#clear Acquire::Languages;\nAcquire::Languages "none";\n',{mode:0o600});`;
  expect(code.split(expected)).toHaveLength(2);
  expect(code).toContain("'APT_CONFIG='+aptConfig,process.execPath,cli,'install-deps','chromium','webkit'");
  expect(code).toContain("await rm(aptDir,{recursive:true,force:true})");
  expect(code).not.toMatch(/Acquire::IndexTargets|Dir::Etc::source|allow-unauthenticated|AllowInsecureRepositories|Check-Valid-Until\s+\"false\"|Verify-Peer\s+\"false\"/i);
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
