// Read-only checkout/immutable-object plan qualification. Never executes regression scripts.
import {lstat,readFile,realpath} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {regressionSuite} from '../../scripts/regression-suite.mjs';
import {regressionShard,REGRESSION_CORE_SUBSHARDS,REGRESSION_HEAVY_SHARDS} from '../../scripts/regression-shards.mjs';
import {classifyRegression} from '../../scripts/regression-execution.mjs';
import {deriveExecutionExpectations} from './gate-parity-observation.mjs';

const MAX_FILE=2*1024*1024,MAX_TOTAL=128*1024*1024;
const hex=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
const digest=(bytes,algorithm='sha256')=>createHash(algorithm).update(bytes).digest('hex');
const blobHash=bytes=>createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
const safe=p=>typeof p==='string'&&p.length>0&&p.length<=4096&&!/[\\\x00-\x1f\x7f]/.test(p)&&p.split('/').every(s=>s&&s!=='.'&&s!=='..'&&s.toLowerCase()!=='.git');
const slots=[...REGRESSION_CORE_SUBSHARDS.map(shard=>({shard,mapGroup:''})),...Object.keys(REGRESSION_HEAVY_SHARDS).flatMap(shard=>shard==='heavy-unified-map'?['1/3','2/3','3/3'].map(mapGroup=>({shard,mapGroup})):[{shard,mapGroup:''}])];
const key=({shard,mapGroup})=>shard+'|'+mapGroup;
const flags={snapshotProvenanceVerified:false,eventProvenanceVerified:false,signatureVerified:false,casePlanVerified:false,inputParityVerified:false,reuseAuthorized:false,releaseAuthorized:false,writeAuthorized:false};

export async function qualifyCheckout({root,headSha,baseSha,checkoutSha}={}){
 const started=Date.now();let stage='INPUT',counts={},holdNames=[];
 const result=(status,extra={})=>({schema:'mid.pinned-plan-live-qualification.v1',status,stage,headSha,baseSha,checkoutSha,node:process.version,elapsedMs:Date.now()-started,...counts,...extra,...flags});
 try{
  if(![headSha,baseSha,checkoutSha].every(hex)||headSha===baseSha||!path.isAbsolute(root))throw Error('invalid pins');
  root=await realpath(root);
  const env={PATH:process.env.PATH??'/usr/bin:/bin',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1',GIT_TERMINAL_PROMPT:'0',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null'};
  const git=(...args)=>execFileSync('git',['--no-replace-objects',...args],{cwd:root,env,timeout:10000,maxBuffer:16*1024*1024,stdio:['ignore','pipe','pipe']});
  const verifyHead=()=>git('rev-parse','--verify','HEAD').toString('utf8').trim()===checkoutSha;
  stage='CHECKOUT';
  if(!verifyHead()||git('rev-parse','--show-object-format').toString('utf8').trim()!=='sha1')throw Error('checkout mismatch');
  const headers=git('cat-file','commit',checkoutSha).toString('utf8').split('\n\n',1)[0].split('\n');
  const parents=headers.filter(s=>s.startsWith('parent ')).map(s=>s.slice(7));
  if(parents.length!==2||parents[0]!==baseSha||parents[1]!==headSha)throw Error('merge parent mismatch');
  const rawTree=git('ls-tree','-r','-z',checkoutSha),entries=new Map();
  for(const row of new TextDecoder('utf-8',{fatal:true}).decode(rawTree).split('\0').filter(Boolean)){
   const m=/^(100644|100755|120000|160000) (blob|commit) ([a-f0-9]{40})\t([^\n]+)$/.exec(row);
   if(!m||!safe(m[4])||entries.has(m[4])||entries.size>=50000)throw Error('unverified tree entry');
   entries.set(m[4],{mode:m[1],sha:m[3]});
  }
  const cache=new Map(),byteDigests=new Map();let total=0,unsafe=false;
  const readModule=async file=>{
   const relative=path.relative(root,file).split(path.sep).join('/');
   const fail=()=>{unsafe=true;throw Error('unverified checkout bytes');};
   if(!safe(relative)||path.isAbsolute(relative))return fail();
   if(cache.has(relative))return cache.get(relative);
   const entry=entries.get(relative),segments=relative.split('/');let current=root,stat;
   try{
    for(const segment of segments){current=path.join(current,segment);stat=await lstat(current);if(stat.isSymbolicLink())return fail();}
   }catch(error){if(!entry&&!unsafe&&(error.code==='ENOENT'||error.code==='ENOTDIR')){const absent=Error('absent');absent.code='ENOENT';throw absent;}return fail();}
   if(stat.isDirectory()&&!entry){const e=Error('directory');e.code='EISDIR';throw e;}
   if(!entry||!['100644','100755'].includes(entry.mode)||!stat.isFile()||stat.size>MAX_FILE)return fail();
   let bytes;try{if(await realpath(current)!==current)return fail();bytes=await readFile(current);}catch{return fail();}
   total+=bytes.length;if(bytes.length>MAX_FILE||total>MAX_TOTAL||blobHash(bytes)!==entry.sha)return fail();
   let value;try{value=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);}catch{return fail();}
   cache.set(relative,value);byteDigests.set(relative,digest(bytes));return value;
  };
  stage='FILESYSTEM_PLAN';
  if(!(await lstat(path.join(root,'scripts'))).isDirectory()||await realpath(path.join(root,'scripts'))!==path.join(root,'scripts'))throw Error('unsafe scripts directory');
  await readModule(path.join(root,'MID_BASELINE.json'));
  const names=await regressionSuite(root),plans=new Map(),seen=new Set();
  const trackedNames=[...entries.keys()].filter(n=>/^scripts\/test-[^/]*\.mjs$/i.test(n)).map(n=>n.slice(8)).sort();
  if(names.length===0||names.length>3000||JSON.stringify(names)!==JSON.stringify(trackedNames))throw Error('suite inventory mismatch');
  counts={testCount:names.length};
  for(const shard of new Set(slots.map(s=>s.shard))){
   const members=await regressionShard(root,shard),parallel=[],serial=[];
   for(const name of members){
    if(!/^test-[a-zA-Z0-9._-]+\.mjs$/.test(name)||seen.has(name))throw Error('invalid partition');seen.add(name);
    try{const p=await classifyRegression(root,name,{readModule});(p.parallelSafe?parallel:serial).push(name);}
    catch{holdNames.push(name);}
   }
   plans.set(shard,{parallel,serial});
  }
  if(seen.size!==names.length||names.some(n=>!seen.has(n)))throw Error('lossless partition mismatch');
  const parallel=[...plans.values()].flatMap(p=>p.parallel).sort(),serial=[...plans.values()].flatMap(p=>p.serial).sort();
  counts={...counts,parallelCount:parallel.length,serialCount:serial.length,holdCount:holdNames.length};
  if(unsafe||holdNames.length)return result('HOLD_FILESYSTEM_PLAN',{unsafe,holdNames:holdNames.sort()});
  stage='PINNED_GIT_PLAN';const diskMs=Date.now()-started;
  const pinned=await deriveExecutionExpectations({root,phase:'source',headSha,baseSha,eventSha:checkoutSha,checkoutSha,workflowSha:checkoutSha});
  stage='COMPARE';
  if(pinned.status!=='PINNED_GIT_PLAN_DERIVED_ONLY'||pinned.expected.length!==slots.length||pinned.suite.length!==names.length||new Set(pinned.expected.map(key)).size!==slots.length)throw Error('pinned inventory mismatch');
  if(JSON.stringify(pinned.suite.map(x=>x.name))!==JSON.stringify(names))throw Error('pinned suite mismatch');
  for(const item of pinned.suite){const relative='scripts/'+item.name;await readModule(path.join(root,relative));if(byteDigests.get(relative)!==item.sha256)throw Error('test digest mismatch');}
  for(const slot of slots){
   const p=plans.get(slot.shard),expected=pinned.expected.find(e=>key(e)===key(slot));
   if(!expected||expected.executionPlanSha256!==digest(JSON.stringify({...slot,parallel:p.parallel,serial:p.serial}))||JSON.stringify(expected.tests.map(t=>t.name))!==JSON.stringify([...p.parallel,...p.serial].sort()))throw Error('slot plan mismatch');
  }
  if(!verifyHead()||unsafe)throw Error('checkout drift');
  return result('MATCHED_CHECKOUT_AND_GIT_PLAN_ONLY',{slotCount:slots.length,checkoutTreeSha:pinned.checkoutTreeSha,diskMs,gitAndCompareMs:Date.now()-started-diskMs,partitionSha256:digest(JSON.stringify({parallel,serial})),parallel,serial});
 }catch{return result('HOLD_QUALIFICATION',{holdNames:holdNames.sort()});}
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [root,headSha,baseSha,checkoutSha]=process.argv.slice(2);
 const report=await qualifyCheckout({root,headSha,baseSha,checkoutSha});
 process.stdout.write(JSON.stringify(report)+'\n');
}
