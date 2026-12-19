// Read-only cross-stage payload comparison; no reuse or execution authority.
import {validateReleaseIdentity} from './git-native-shadow/release-identity-v2.mjs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {sameCompletedInstallerAttempt} from './release-reservation-observation.mjs';
import {inspectInstallerJobObservation} from './release-chain-integrity.mjs';
import {validateManifest} from './build-parity.mjs';
const RID=1305110795, SHA=/^[a-f0-9]{40}$/, HASH=/^[a-f0-9]{64}$/;
// Full source + generated iOS + web snapshot, not a standalone web payload.
export const INSTALLER_SNAPSHOT_MAX=128*1024*1024;
const hash=b=>createHash('sha256').update(b).digest('hex');
const fail=s=>{throw Error('MID_PROTECTED_AB_INSTALLER_'+s)};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const pos=n=>Number.isSafeInteger(n)&&n>0;
// Bound each native GET to the verified metadata size, not the global ceiling.
export function installerSnapshotMaxBuffer(size){
 if(!pos(size)||size>INSTALLER_SNAPSHOT_MAX)fail('SNAPSHOT_SIZE');
 return size+1;
}
const canonicalTime=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(Date.parse(s)).toISOString()===s.replace(/(\d\d:\d\d:\d\d)Z$/,'$1.000Z');
// Strict adapter for native GitHub Actions REST timestamps only.
// Preserve reported precision: seconds stay seconds, explicit ms stay exact.
// Signed internal evidence remains canonical UTC and is never repaired here.
export function canonicalInstallerApiTime(value){
 if(typeof value!=='string')return null;
 const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{3}))?(Z|[+-]\d{2}:\d{2})$/.exec(value);
 if(!m)return null;
 const [y,mo,d,h,mi,se]=m.slice(1,7).map(Number),ms=m[7]===undefined?0:Number(m[7]),zone=m[8];
 if(y<1||mo<1||mo>12||d<1||d>31||h>23||mi>59||se>59||zone==='-00:00')return null;
 const local=new Date(0);local.setUTCFullYear(y,mo-1,d);local.setUTCHours(h,mi,se,ms);
 if(local.getUTCFullYear()!==y||local.getUTCMonth()!==mo-1||local.getUTCDate()!==d)return null;
 let offset=0;
 if(zone!=='Z'){
  const zh=Number(zone.slice(1,3)),zm=Number(zone.slice(4,6));
  if(zh>23||zm>59)return null;
  offset=(zh*60+zm)*60000*(zone[0]==='+'?1:-1);
 }
 const utc=new Date(local.getTime()-offset);
 if(!Number.isFinite(utc.getTime())||utc.getUTCFullYear()<1||utc.getUTCFullYear()>9999)return null;
 const iso=utc.toISOString();
 return m[7]===undefined?iso.replace(/\.000Z$/,'Z'):iso;
}
// GitHub Actions step timestamps are second-resolution. A timestamp ending in
// Z denotes that entire reported second; explicit millisecond values remain exact.
export function installerBuildTimeWithinStep(built,start,end){
 if(!canonicalTime(built)||!canonicalTime(start)||!canonicalTime(end))return false;
 const t=Date.parse(built),a=Date.parse(start),b=Date.parse(end);
 if(a>b)return false;
 return t>=a&&(end.includes('.')?t<=b:t<b+1000);
}
export function inspectPromotedInstallerPayload({run,attempt,jobs,artifacts},trigger,{version}={}){
 const native=trigger?.schema==='mid.protected-promotion-trigger.v2';
 const eventSha=installerSnapshotEvent(trigger);
 if(!['mid.protected-promotion-trigger.v1','mid.protected-promotion-trigger.v2'].includes(trigger?.schema)||!SHA.test(eventSha)||!SHA.test(trigger.stableSha??'')||!pos(trigger.installerRunId)||!pos(trigger.installerAttempt)||run?.id!==trigger.installerRunId||attempt?.id!==run.id||run.run_attempt!==trigger.installerAttempt||attempt.run_attempt!==run.run_attempt||!sameCompletedInstallerAttempt(run,attempt,eventSha))fail('RUN');
 const gates=inspectInstallerJobObservation(attempt,jobs,{version,...(native?{releaseIdentity:trigger.releaseIdentity}:{})});
 if(gates.releaseAuthorized!==false||gates.jobCount!==jobs.total_count||![1,2,3].includes(gates.pagesAttempt))fail('GATES');
 const core=jobs.jobs.filter(j=>j.name==='Release-Core, Build, Audit und iOS prüfen');
 if(core.length!==1)fail('CORE');
 const job=core[0];
 if(!Array.isArray(job.steps)||job.steps.some(s=>!s||typeof s!=='object'||Array.isArray(s)))fail('CORE');
 const steps=job.steps.map(s=>({...s,started_at:canonicalInstallerApiTime(s.started_at),completed_at:canonicalInstallerApiTime(s.completed_at)}));
 if(!pos(job.id)||job.run_id!==run.id||job.run_attempt!==run.run_attempt||job.head_sha!==eventSha||job.status!=='completed'||job.conclusion!=='success'||!canonicalInstallerApiTime(job.started_at)||!canonicalInstallerApiTime(job.completed_at)||Date.parse(job.started_at)>Date.parse(job.completed_at)||!Array.isArray(steps)||new Set(steps.map(s=>s.number)).size!==steps.length||new Set(steps.map(s=>s.name)).size!==steps.length)fail('CORE');
 let last=0;
 for(const n of ['Event, Manifest, Archiv und alle Dateien verifizieren','Lockfile und npm-Registry prüfen','Abhängigkeiten reproduzierbar installieren','Produktionsabhängigkeiten auf hohe Risiken prüfen','Gemeinsame MID-Build-Eingaben laden','Produktionsbuild und Worker-Syntax verifizieren','Geprüften Web-Build in die Capacitor-iOS-Hülle übernehmen','SHA-gebundenen Snapshot packen','Unveränderlichen Snapshot übertragen']){
  const z=steps.find(s=>s.name===n);
  if(!z||!pos(z.number)||z.number<=last||z.status!=='completed'||z.conclusion!=='success'||!canonicalTime(z.started_at)||!canonicalTime(z.completed_at)||Date.parse(z.started_at)>Date.parse(z.completed_at))fail('CORE_STEP');
  last=z.number;
 }
 if(!pos(artifacts?.total_count)||artifacts.total_count>=100||!Array.isArray(artifacts.artifacts)||artifacts.artifacts.length!==artifacts.total_count||new Set(artifacts.artifacts.map(a=>a.id)).size!==artifacts.total_count||new Set(artifacts.artifacts.map(a=>a.name)).size!==artifacts.total_count)fail('ARTIFACT_LIST');
 const matching=artifacts.artifacts.filter(a=>a.name==='mid-built-'+run.id+'-'+run.run_attempt);
 if(matching.length!==1)fail('ARTIFACT');
 const a=matching[0],w=a.workflow_run,upload=steps.find(s=>s.name==='Unveränderlichen Snapshot übertragen'),createdAt=canonicalInstallerApiTime(a.created_at);
 if(!pos(a.id)||a.expired!==false||!/^sha256:[a-f0-9]{64}$/.test(a.digest??'')||!pos(a.size_in_bytes)||a.size_in_bytes>INSTALLER_SNAPSHOT_MAX||w?.id!==run.id||w.repository_id!==RID||w.head_repository_id!==RID||w.head_branch!=='main'||w.head_sha!==eventSha||!createdAt||Date.parse(createdAt)<Date.parse(upload.started_at)||Date.parse(createdAt)>Date.parse(upload.completed_at))fail('ARTIFACT');
 const build=steps.find(s=>s.name==='Produktionsbuild und Worker-Syntax verifizieren');
 return {id:a.id,name:a.name,digest:a.digest,size:a.size_in_bytes,jobId:job.id,runId:run.id,attempt:run.run_attempt,...(native?{eventSha,releaseIdentity:trigger.releaseIdentity}:{packageSha:eventSha}),buildStartedAt:build.started_at,buildCompletedAt:build.completed_at};
}
// A native snapshot binds the event and full typed identity; it never exposes a
// merge commit through the historical packageSha field.
export function installerSnapshotEvent(meta){
 if(meta?.schema==='mid.protected-promotion-trigger.v1'&&(Object.hasOwn(meta,'eventSha')||Object.hasOwn(meta,'releaseIdentity'))||meta?.schema==='mid.protected-promotion-trigger.v2'&&(!Object.hasOwn(meta,'eventSha')||!Object.hasOwn(meta,'releaseIdentity')||Object.hasOwn(meta,'packageSha')))fail('SNAPSHOT_IDENTITY');
 if(Object.hasOwn(meta??{},'eventSha')||Object.hasOwn(meta??{},'releaseIdentity')){
  if(Object.hasOwn(meta,'packageSha'))fail('SNAPSHOT_IDENTITY');
  validateReleaseIdentity(meta.releaseIdentity);
  if(meta.releaseIdentity.transport.kind!=='git-tree-v2'||meta.eventSha!==meta.releaseIdentity.transport.eventSha)fail('SNAPSHOT_IDENTITY');
  return meta.eventSha;
 }
 if(!SHA.test(meta?.packageSha??''))fail('SNAPSHOT_IDENTITY');
 return meta.packageSha;
}
// Verify every regular member in a bounded stream, never extract or execute.
const archiveReader=String.raw`
import gzip,hashlib,io,json,re,stat,sys,tarfile,zipfile
def unique(pairs):
 out={}
 for k,v in pairs:
  assert k not in out
  out[k]=v
 return out
def h(b): return hashlib.sha256(b).hexdigest()
def safe(p):
 return isinstance(p,str) and 0<len(p)<1024 and '\\' not in p and not any(ord(c)<32 or ord(c)==127 for c in p) and all(x not in ('','.','..','.git','node_modules') for x in p.split('/')) and p!='MID-professional-replacement.zip'
class Limited:
 def __init__(self,f): self.f=f; self.remaining=536870912
 def read(self,n):
  assert 0<=n<=self.remaining
  b=self.f.read(n)
  self.remaining-=len(b)
  return b
raw=sys.stdin.buffer.read(${INSTALLER_SNAPSHOT_MAX+1})
assert 0<len(raw)<=${INSTALLER_SNAPSHOT_MAX}
with zipfile.ZipFile(io.BytesIO(raw)) as z:
 infos=z.infolist()
 assert len(infos)==2 and {i.filename for i in infos}=={'manifest.json','release.tar.gz'}
 for i in infos:
  assert i.filename==i.orig_filename and not i.is_dir() and not(i.flag_bits&1) and stat.S_IFMT(i.external_attr>>16) in (0,stat.S_IFREG) and i.compress_type in (zipfile.ZIP_STORED,zipfile.ZIP_DEFLATED)
  assert 0<i.file_size<=(8388608 if i.filename=='manifest.json' else ${INSTALLER_SNAPSHOT_MAX})
 mb=z.read('manifest.json'); archive=z.read('release.tar.gz')
meta=json.loads(mb.decode('utf-8',errors='strict'),object_pairs_hook=unique)
assert type(meta) is dict and set(meta)=={'schema','event','archiveSha256','files'} and type(meta['schema']) is int and meta['schema']==1 and meta['event']==sys.argv[1] and meta['archiveSha256']==h(archive)
expected=meta['files']
assert type(expected) is dict and 0<len(expected)<=30000 and all(safe(p) and isinstance(v,str) and re.fullmatch('[a-f0-9]{64}',v) for p,v in expected.items())
assert all(not any('/'.join(p.split('/')[:j]) in expected for j in range(1,len(p.split('/')))) for p in expected)
seen=set(); dirs=set(); dist=[]; total=0; members=0; distbytes=0; identity=None
include_source=len(sys.argv)==3 and sys.argv[2]=='source-inputs'
sources=[]; ios_raw=None
with gzip.GzipFile(fileobj=io.BytesIO(archive)) as gz:
 bounded=Limited(gz)
 with tarfile.open(fileobj=bounded,mode='r|',bufsize=512) as t:
  for i in t:
   members+=1; assert members<=60001
   p=i.name[2:] if i.name.startswith('./') else i.name
   if i.isdir() and p in ('','.'):
    assert '' not in dirs; dirs.add(''); continue
   assert safe(p) and p not in dirs and p not in seen
   assert not any('/'.join(p.split('/')[:j]) in seen for j in range(1,len(p.split('/'))))
   if i.isdir():
    assert i.size==0; dirs.add(p); continue
   assert i.type in (tarfile.REGTYPE,tarfile.AREGTYPE) and not i.issparse() and p in expected and 0<=i.size<=100000000
   assert not any(x.startswith(p+'/') for x in dirs)
   seen.add(p); total+=i.size; assert total<=536870912
   digest=hashlib.sha256(); n=0; chunks=[]
   if p=='dist/mid-build-identity.json': assert 0<i.size<=65536
   f=t.extractfile(i); assert f is not None
   with f:
    while True:
     chunk=f.read(65536)
     if not chunk: break
     n+=len(chunk); assert n<=i.size; digest.update(chunk)
     if p=='dist/mid-build-identity.json' or (include_source and p=='MID_IOS_STATUS.json'):
      assert i.size<=65536
      chunks.append(chunk)
   assert n==i.size and digest.hexdigest()==expected[p]
   if p.startswith('dist/'):
    distbytes+=n; assert distbytes<=33554432 and len(dist)<4096
    dist.append({'path':p[5:],'bytes':n,'sha256':digest.hexdigest()})
    if p=='dist/mid-build-identity.json': identity=b''.join(chunks).decode('utf-8',errors='strict')
   elif include_source and not p.startswith('ios/App/App/public/') and p not in ('artifacts/dependency-audit.json','ios/App/App/capacitor.config.json','ios/App/App/config.xml'):
    sources.append({'path':p,'bytes':n,'sha256':digest.hexdigest(),'executable':bool(i.mode&0o111)})
    if p=='MID_IOS_STATUS.json': ios_raw=b''.join(chunks).decode('utf-8',errors='strict')
 tailbytes=0
 while True:
  tail=bounded.read(min(65536,bounded.remaining))
  if not tail: break
  assert not any(tail); tailbytes+=len(tail)
 assert bounded.remaining>0 and tailbytes>=512 and tailbytes%512==0
assert seen==set(expected) and identity is not None and len(dist)>0
result={'snapshotManifestSha256':h(mb),'snapshotArchiveSha256':h(archive),'snapshotFiles':len(seen),'files':sorted(dist,key=lambda x:x['path']),'identityRaw':identity}
if include_source:
 assert ios_raw is not None and len(sources)>0
 result.update({'sources':sources,'iosRaw':ios_raw})
print(json.dumps(result,separators=(',',':')))
`;
export function parseInstallerSnapshot(raw,meta,invoke=execFileSync){
 if(!Buffer.isBuffer(raw)||raw.length!==meta.size||raw.length>INSTALLER_SNAPSHOT_MAX||'sha256:'+hash(raw)!==meta.digest||!SHA.test(installerSnapshotEvent(meta)))fail('ARCHIVE_DIGEST');
 try{return JSON.parse(invoke('python3',['-I','-S','-c',archiveReader,installerSnapshotEvent(meta)],{input:raw,encoding:'utf8',timeout:45000,maxBuffer:2097152,stdio:['pipe','pipe','pipe']}));}
 catch{fail('ARCHIVE_CONTENT');}
}
// Same bounded original archive parser, additionally exposing verified source
// hashes/modes for the isolated Installer signer; never extracts application code.
export function parseInstallerSourceSnapshot(raw,meta,invoke=execFileSync){
 if(!Buffer.isBuffer(raw)||raw.length!==meta.size||raw.length>INSTALLER_SNAPSHOT_MAX||'sha256:'+hash(raw)!==meta.digest||!SHA.test(installerSnapshotEvent(meta)))fail('ARCHIVE_DIGEST');
 try{return JSON.parse(invoke('python3',['-I','-S','-c',archiveReader,installerSnapshotEvent(meta),'source-inputs'],{input:raw,encoding:'utf8',timeout:45000,maxBuffer:8388608,stdio:['pipe','pipe','pipe']}));}
 catch{fail('ARCHIVE_CONTENT');}
}
export function comparePromotedInstallerPayload(seed,parsed,meta,version){
 validateManifest(seed);
 if(!parsed||!HASH.test(parsed.snapshotManifestSha256??'')||!HASH.test(parsed.snapshotArchiveSha256??'')||!pos(parsed.snapshotFiles)||parsed.snapshotFiles>30000||!Array.isArray(parsed.files)||parsed.files.length!==seed.files.length||parsed.snapshotFiles<parsed.files.length||typeof parsed.identityRaw!=='string'||parsed.identityRaw.length>65536||!SHA.test(installerSnapshotEvent(meta))||seed.inputs.sourceSha===installerSnapshotEvent(meta)||version!==seed.identity.version)fail('PAYLOAD_CONTEXT');
 const expected=new Map(seed.files.map(f=>[f.path,f]));
 const actual=new Map();
 for(const x of parsed.files){
  if(!x||Object.keys(x).sort().join(',')!=='bytes,path,sha256'||actual.has(x.path)||!expected.has(x.path)||!Number.isSafeInteger(x.bytes)||x.bytes<0||!HASH.test(x.sha256??''))fail('PAYLOAD_INVENTORY');
  actual.set(x.path,x);
  const old=expected.get(x.path);
  if(x.path!=='mid-build-identity.json'&&(x.sha256!==old.sha256||x.bytes!==old.bytes))fail('PAYLOAD_BYTES');
 }
 if(actual.size!==expected.size)fail('PAYLOAD_INVENTORY');
 let identity;try{identity=JSON.parse(parsed.identityRaw);}catch{fail('IDENTITY');}
 if(!identity||Object.keys(identity).sort().join(',')!=='assetCount,assetsSha256,builtAtUtc,schema,sourceGitSha,version'||JSON.stringify(identity,null,2)+'\n'!==parsed.identityRaw||identity.schema!=='mid.web-build-identity.v1'||identity.sourceGitSha!==installerSnapshotEvent(meta)||identity.version!==version||identity.assetCount!==seed.identity.assetCount||identity.assetsSha256!==seed.identity.assetsSha256||!canonicalTime(identity.builtAtUtc)||new Date(Date.parse(identity.builtAtUtc)).toISOString()!==identity.builtAtUtc||!installerBuildTimeWithinStep(identity.builtAtUtc,meta.buildStartedAt,meta.buildCompletedAt))fail('IDENTITY');
 const id=actual.get('mid-build-identity.json'),oldId=expected.get('mid-build-identity.json');
 if(!id||hash(parsed.identityRaw)!==id.sha256||Buffer.byteLength(parsed.identityRaw)!==id.bytes||id.sha256===oldId.sha256)fail('IDENTITY_BYTES');
 return {schema:'mid.protected-installer-payload-observation.v1',artifact:meta,snapshotManifestSha256:parsed.snapshotManifestSha256,snapshotArchiveSha256:parsed.snapshotArchiveSha256,snapshotFiles:parsed.snapshotFiles,comparedFiles:actual.size,identicalPayloadFiles:actual.size-1,sourceIdentity:seed.identity,installerIdentity:identity,sourceIdentitySha256:oldId.sha256,installerIdentitySha256:id.sha256,payloadBytesEquivalent:true,fullArtifactBytesEquivalent:false,inputParityVerified:false,executionReuseAuthorized:false,reuseAuthorized:false,releaseAuthorized:false};
}
export async function collectPromotedInstallerPayload({trigger,seed,version,get,download,invoke=execFileSync,maxArchiveBytes=INSTALLER_SNAPSHOT_MAX}){
 const path='actions/runs/'+trigger.installerRunId,ap=path+'/attempts/'+trigger.installerAttempt;
 const snapshot=async()=>{
  const [run,attempt,jobs,artifacts]=await Promise.all([path,ap,ap+'/jobs?per_page=100',path+'/artifacts?per_page=100'].map(get));
  return {run,attempt,jobs,artifacts};
 };
 const before=await snapshot(),meta=inspectPromotedInstallerPayload(before,trigger,{version});
 if(!Number.isSafeInteger(maxArchiveBytes)||maxArchiveBytes<1||meta.size>maxArchiveBytes)fail('TOTAL_DOWNLOAD_LIMIT');
 const parsed=parseInstallerSnapshot(await download(meta.id,meta.size),meta,invoke);
 const report=comparePromotedInstallerPayload(seed,parsed,meta,version);
 const after=await snapshot();
 if(!same(before,after)||!same(meta,inspectPromotedInstallerPayload(after,trigger,{version})))fail('READBACK_DRIFT');
 return report;
}
