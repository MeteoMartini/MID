// Fixed-name original artifact decoding. Never merge an unverified ZIP into dist.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {lstat,readdir,realpath} from 'node:fs/promises';
import path from 'node:path';
import {validateManifest} from './build-parity.mjs';
const fail=s=>{throw Error('MID_INSTALLER_REUSE_'+s)};
const hash=b=>createHash('sha256').update(b).digest('hex');
const canonical=x=>JSON.stringify(x,null,2)+'\n';
export function decodeInstallerJsonArchive(raw,name,max){
 if(!Buffer.isBuffer(raw)||raw.length<1||raw.length>2097152||!['inputs.json','build.json','subject.json'].includes(name)||!Number.isSafeInteger(max)||max<1||max>2097152)fail('JSON_ARCHIVE');
 const code=String.raw`import io,stat,sys,zipfile
raw=sys.stdin.buffer.read(2097153);assert 0<len(raw)<=2097152
with zipfile.ZipFile(io.BytesIO(raw)) as z:
 infos=z.infolist();assert len(infos)==1
 i=infos[0];assert i.filename==i.orig_filename==sys.argv[1] and not i.is_dir() and not(i.flag_bits&1)
 assert stat.S_IFMT(i.external_attr>>16) in (0,stat.S_IFREG) and i.compress_type in (zipfile.ZIP_STORED,zipfile.ZIP_DEFLATED) and 0<i.file_size<=int(sys.argv[2])
 data=z.read(i);assert len(data)==i.file_size
 sys.stdout.buffer.write(data)`;
 try{
  const b=execFileSync('python3',['-I','-S','-c',code,name,String(max)],{input:raw,timeout:5000,maxBuffer:max+1,stdio:['pipe','pipe','pipe']});
  const v=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b));
  if(canonical(v)!==b.toString('utf8'))fail('JSON_CANONICAL');
  return v;
 }catch{fail('JSON_ARCHIVE_CONTENT');}
}
export async function verifyInstallerPayloadArchive(raw,manifest,{staging=null}={}){
 validateManifest(manifest);
 if(!Buffer.isBuffer(raw)||raw.length<1||raw.length>41943040||manifest.files.length>4096||manifest.files.reduce((n,f)=>n+f.bytes,0)>33554432)fail('PAYLOAD_ARCHIVE');
 if(staging!==null){
  if(typeof staging!=='string'||!path.isAbsolute(staging)||path.resolve(staging)!==staging||await realpath(staging)!==staging)fail('PAYLOAD_STAGE');
  const st=await lstat(staging);if(!st.isDirectory()||st.isSymbolicLink()||(await readdir(staging)).length)fail('PAYLOAD_STAGE');
 }
 const meta=Buffer.from(JSON.stringify(manifest.files)),prefix=Buffer.alloc(4);prefix.writeUInt32BE(meta.length);
 const code=String.raw`import hashlib,io,json,os,stat,struct,sys,zipfile
def unique(pairs):
 out={}
 for k,v in pairs:
  assert k not in out;out[k]=v
 return out
def safe(p):return isinstance(p,str) and 0<len(p)<1024 and '\\' not in p and not any(ord(c)<32 or ord(c)==127 for c in p) and all(x and x not in ('.','..','.git','node_modules') for x in p.split('/'))
n=struct.unpack('>I',sys.stdin.buffer.read(4))[0];assert 0<n<=2097152
rows=json.loads(sys.stdin.buffer.read(n),object_pairs_hook=unique);expected={r['path']:r for r in rows};assert 0<len(expected)==len(rows)<=4096
assert all(safe(p) for p in expected)
assert all(not any('/'.join(p.split('/')[:j]) in expected for j in range(1,len(p.split('/')))) for p in expected)
raw=sys.stdin.buffer.read(41943041);assert 0<len(raw)<=41943040
with zipfile.ZipFile(io.BytesIO(raw)) as z:
 infos=z.infolist();assert len(infos)==len(expected);seen=set();total=0
 for i in infos:
  p=i.filename;assert p==i.orig_filename and safe(p) and p in expected and p not in seen and not i.is_dir() and not(i.flag_bits&1)
  assert stat.S_IFMT(i.external_attr>>16) in (0,stat.S_IFREG) and i.compress_type in (zipfile.ZIP_STORED,zipfile.ZIP_DEFLATED)
  e=expected[p];assert type(i.file_size) is int and i.file_size==e['bytes'] and 0<=i.file_size<=33554432
  total+=i.file_size;assert total<=33554432
  data=z.read(i);assert len(data)==i.file_size and hashlib.sha256(data).hexdigest()==e['sha256'];seen.add(p)
 assert seen==set(expected)
 # Only after all members have passed, write into the private empty stage.
 if sys.argv[1]:
  for i in infos:
   dest=os.path.join(sys.argv[1],*i.filename.split('/'));os.makedirs(os.path.dirname(dest),exist_ok=True)
   with open(dest,'xb') as f:f.write(z.read(i))
print(json.dumps({'files':len(expected),'bytes':total},separators=(',',':')))`;
 try{
  const result=JSON.parse(execFileSync('python3',['-I','-S','-c',code,staging??''],{input:Buffer.concat([prefix,meta,raw]),timeout:30000,maxBuffer:8192,stdio:['pipe','pipe','pipe']}));
  if(result.files!==manifest.files.length||result.bytes!==manifest.files.reduce((n,f)=>n+f.bytes,0))fail('PAYLOAD_INVENTORY');
  return {...result,archiveSha256:hash(raw),releaseAuthorized:false,testResultsReused:false};
 }catch{fail('PAYLOAD_ARCHIVE_CONTENT');}
}
