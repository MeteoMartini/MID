import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {isBuiltin} from 'node:module';

const MAX_PARSE_BYTES=2*1024*1024;
const within=(root,file)=>{const rel=path.relative(root,file);return rel!=='..'&&!rel.startsWith('..'+path.sep)&&!path.isAbsolute(rel)};
// Native module parsing only: no linking, evaluating, resolving or loading
// any dependency. Dynamic imports are not enumerated by SourceTextModule.
const staticModuleReader=`import vm from 'node:vm';import fs from 'node:fs';
const source=fs.readFileSync(0,'utf8'),mod=new vm.SourceTextModule(source);
const requests=mod.moduleRequests??mod.dependencySpecifiers;
if(!Array.isArray(requests))throw Error('module requests unavailable');
process.stdout.write(JSON.stringify(requests.map(r=>typeof r==='string'?r:r.specifier)));`;
function mayContainDynamicImport(source){
 // Deliberately conservative even in fixture strings/comments: the native
 // API exposes only static requests. Bound lexical scanning; uncertainty HOLD.
 let count=0;
 for(const match of source.matchAll(/\bimport\b/g)){
  if(++count>4096)return true;
  let i=match.index+match[0].length;
  for(;;){
   while(i<source.length&&/\s/.test(source[i]))i++;
   if(source.startsWith('/*',i)){const end=source.indexOf('*/',i+2);if(end<0)return true;i=end+2;continue;}
   if(source.startsWith('//',i)){i+=2;while(i<source.length&&!/[\r\n\u2028\u2029]/.test(source[i]))i++;continue;}
   break;
  }
  if(source[i]==='('||/^\.\s*(?:source|defer)\b/.test(source.slice(i)))return true;
 }
 return false;
}
function readStaticRequests(source){
 if(typeof source!=='string'||Buffer.byteLength(source,'utf8')>MAX_PARSE_BYTES)return null;
 try{
  const raw=execFileSync(process.execPath,['--experimental-vm-modules','--max-old-space-size=96','--input-type=module','-e',staticModuleReader],{input:source,encoding:'utf8',cwd:path.dirname(process.execPath),env:{NODE_NO_WARNINGS:'1'},timeout:2000,maxBuffer:256*1024,stdio:['pipe','pipe','pipe']});
  const requests=JSON.parse(raw);
  return Array.isArray(requests)&&requests.length<=4096&&requests.every(s=>typeof s==='string')?requests:null;
 }catch{return null;}
}
function classifySpecifier(root,file,s){
 if(!s||/[\x00-\x1f\x7f%\\?#]/.test(s))return 'unsafe';
 if(s.startsWith('./')||s.startsWith('../'))return within(root,path.resolve(path.dirname(file),s))?'relative':'unsafe';
 if(s.startsWith('.')||path.isAbsolute(s)||/^[a-z][a-z0-9+.-]*:/i.test(s)&&!s.startsWith('node:'))return 'unsafe';
 return isBuiltin(s)?'builtin':'unknown';
}
export function proveFixtureOnlyEscape(root,file,source){
 if(typeof source!=='string'||Buffer.byteLength(source,'utf8')>MAX_PARSE_BYTES||mayContainDynamicImport(source))return false;
 const requests=readStaticRequests(source);
 return requests!==null&&requests.every(s=>['relative','builtin'].includes(classifySpecifier(root,file,s)));
}


const riskRules=[
 ['filesystem-write',/\b(?:writeFile|writeFileSync|appendFile|appendFileSync|rm|rmSync|unlink|unlinkSync|rename|renameSync|mkdir|mkdirSync|mkdtemp|mkdtempSync|cp|cpSync|copyFile|copyFileSync|chmod|chmodSync|chown|chownSync|symlink|symlinkSync|link|linkSync|truncate|truncateSync|createWriteStream|openSync)\b/],
 ['child-process',/(?:node:child_process|from\s+['"]child_process['"]|\b(?:spawn|spawnSync|exec|execSync|execFile|execFileSync|fork)\s*\()/],
 ['server-listener',/(?:node:(?:http|https|net|tls)|\bcreateServer\s*\(|\.listen\s*\()/],
 ['browser-automation',/(?:playwright|puppeteer|chrom(?:e|ium)|remote-debugging-port|Page\.captureScreenshot|\bWebSocket\b)/i],
 ['network-fetch',/(?:\bfetch\s*\(|globalThis\.fetch|XMLHttpRequest)/],
 ['process-global-mutation',/(?:process\.chdir\s*\(|process\.env(?:\.[A-Za-z0-9_]+|\[[^\]]+\])\s*=|delete\s+process\.env)/],
 ['dynamic-loader',/(?:createRequire\s*\(|\brequire\s*\(|import\s*\(\s*[^'"])/]
];

export function regressionRiskReasons(source){
 return riskRules.filter(([,pattern])=>pattern.test(source)).map(([name])=>name);
}
function localSpecifiers(source){
 const specs=new Set(),patterns=[/(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g,/import\s*\(\s*['"]([^'"]+)['"]\s*\)/g];
 for(const pattern of patterns)for(const match of source.matchAll(pattern))if(match[1]?.startsWith('.'))specs.add(match[1]);
 return [...specs];
}
async function resolveLocalModule(fromFile,specifier,readModule){
 const base=path.resolve(path.dirname(fromFile),specifier),candidates=path.extname(base)?[base]:[base,base+'.mjs',base+'.js',base+'.cjs'];
 for(const candidate of candidates){try{await readModule(candidate,'utf8');return candidate}catch(error){if(error?.code!=='ENOENT'&&error?.code!=='EISDIR')throw error}}
 return null;
}
async function scanModule(root,file,seen,reasons,readModule){
 const absolute=path.resolve(file);if(!within(root,absolute))throw Error('Regression execution module escape unverified');if(seen.has(absolute))return;seen.add(absolute);
 let source;try{source=await readModule(absolute,'utf8')}catch{reasons.add('unreadable-local-module');return}
 const ownRisks=regressionRiskReasons(source);
 for(const reason of ownRisks)reasons.add(reason);
 // Already-serial tests cannot gain parallel permission from dependencies.
 // Avoid interpreting embedded fixture imports as executable module edges.
 if(ownRisks.length)return;
 // Native static requests supplement the legacy detector, which missed valid
 // commented and escaped imports. Retain legacy fixture edges as SERIAL
 // evidence, not as real reads; never grant new parallel permission from them.
 const legacy=localSpecifiers(source),legacyEscape=legacy.some(s=>classifySpecifier(root,absolute,s)==='unsafe');
 const dynamic=mayContainDynamicImport(source);
 const requests=/\b(?:import|export)\b/.test(source)?readStaticRequests(source):[];
 if(requests===null){
  if(legacyEscape)throw Error('Regression execution module escape unverified');
  reasons.add('unverified-static-module-parse');return;
 }
 for(const specifier of requests){
  if(classifySpecifier(root,absolute,specifier)==='unsafe')throw Error('Regression execution module escape unverified');
 }
 if(legacyEscape&&(dynamic||requests.some(s=>classifySpecifier(root,absolute,s)==='unknown')))throw Error('Regression execution module escape unverified');
 if(dynamic)reasons.add('dynamic-loader');
 if(legacy.some(s=>!requests.includes(s)))reasons.add('unresolved-local-module');
 for(const specifier of requests){
  const kind=classifySpecifier(root,absolute,specifier);
  if(kind==='unknown'){reasons.add('unverified-external-module');continue;}
  if(kind==='builtin'){
   const canonical=specifier.startsWith('node:')?specifier:'node:'+specifier;
   for(const reason of regressionRiskReasons(canonical))reasons.add(reason);
   if(['node:vm','node:module','node:worker_threads','node:cluster','node:process','node:dgram','node:inspector'].includes(canonical))reasons.add('unverified-runtime-module');
   continue;
  }
  const resolved=await resolveLocalModule(absolute,specifier,readModule);
  if(resolved)await scanModule(root,resolved,seen,reasons,readModule);else reasons.add('unresolved-local-module');
 }
}
export async function classifyRegression(root,name,{readModule=readFile}={}){
 const reasons=new Set(),seen=new Set();await scanModule(path.resolve(root),path.join(root,'scripts',name),seen,reasons,readModule);
 return{parallelSafe:reasons.size===0,reasons:[...reasons].sort(),scannedModules:seen.size};
}
export async function regressionExecutionPlan(root,tests,options){
 const parallel=[],serial=[],details=new Map();
 for(const name of tests){const classification=await classifyRegression(root,name,options);details.set(name,classification);(classification.parallelSafe?parallel:serial).push(name)}
 const all=[...parallel,...serial],unique=new Set(all);
 if(all.length!==tests.length||unique.size!==tests.length||tests.some(name=>!unique.has(name)))throw new Error('Regression execution plan is not a lossless one-to-one partition.');
 return{parallel,serial,details};
}
