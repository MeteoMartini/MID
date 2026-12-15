import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const [beforePath,afterPath]=process.argv.slice(2);if(!beforePath||!afterPath)throw new Error('Nutzung: worker_semantic_diff.mjs <vorher> <nachher>');
const normalise=s=>String(s).replace(/const WORKER_VERSION='[^']+';/g,"const WORKER_VERSION='<VERSION>';" ).replace(/\r\n/g,'\n').trim();
const [before,after]=await Promise.all([readFile(beforePath,'utf8'),readFile(afterPath,'utf8')]);
const hash=s=>createHash('sha256').update(normalise(s)).digest('hex'),beforeHash=hash(before),afterHash=hash(after);
let configurationChanged=false;
// The original protected Installer already fetched this exact Stable ref and
// its Worker. Configuration activation is a real Worker-binding change even
// when the executable JavaScript is byte-identical apart from version mirrors.
if(process.env.GITHUB_ACTIONS==='true'&&process.env.GITHUB_REPOSITORY==='MeteoMartini/MID'&&process.env.GITHUB_JOB==='install_build'){
 if(process.env.GITHUB_REF!=='refs/heads/main')throw Error('Protected Worker configuration requires Main');
 const path='contracts/ruc-data-publisher.json';
 const git=args=>execFileSync('git',args,{encoding:'utf8',timeout:15000});
 git(['cat-file','-e','origin/mid-stable^{commit}']);
 const entry=git(['ls-tree','-z','origin/mid-stable','--',path]);
 const previous=entry?JSON.parse(git(['show','origin/mid-stable:'+path])):null;
 let current;try{current=JSON.parse(await readFile(path,'utf8'))}catch(error){if(error.code!=='ENOENT')throw error;current=null}
 const authority=value=>{
  if(value===null)return null;
  if(value.repository!=='MeteoMartini/MID-Data'||!/^[a-f0-9]{40}$/.test(value.publisherSha??'')||typeof value.activationQualified!=='boolean')throw Error('Independent Worker authority malformed');
  const prior=value.previousFast,profiles=value.publisherProfiles,signer=value.publisherAuthoritySignerSha;
  if(signer!==undefined&&(typeof signer!=='string'||!/^[a-f0-9]{40}$/.test(signer)))throw Error('Independent Worker publisher authority signer malformed');
  if(profiles!==undefined&&(!Array.isArray(profiles)||profiles.length<1||profiles.length>4||
      new Set(profiles).size!==profiles.length||profiles.some(v=>typeof v!=="string"||!(/^[a-f0-9]{64}$/.test(v)))))throw Error('Independent Worker publisher profiles malformed');
  if(prior!==undefined&&(!prior||typeof prior!=='object'||Array.isArray(prior)))throw Error('Previous Fast authority malformed');
  return JSON.stringify([value.repository,value.publisherSha,value.activationQualified,profiles??null,signer??null,
   prior?['publisherSha','decoderSha','manifestSha256','run','runId','runAttempt'].map(key=>prior[key]):null]);
 };
 const mode=process.env.MID_RUC_DATA_PLANE_MODE||'';
 if(!['','shadow-v1','independent-v1'].includes(mode))throw Error('Unknown Worker data plane mode');
 // Until independent activation, compare authority too; after activation, a mode
 // mismatch must hold rather than silently retain keep_vars from a prior deploy.
 const activated=current?.activationQualified===true;
 if(activated!==(mode==='independent-v1'))throw Error('Worker data plane mode/qualified authority mismatch');
 configurationChanged=authority(previous)!==authority(current);
}
const changed=beforeHash!==afterHash||configurationChanged;
console.log(JSON.stringify({changed,beforeHash,afterHash,configurationChanged}));
if(process.env.GITHUB_OUTPUT)await import('node:fs/promises').then(({appendFile})=>appendFile(process.env.GITHUB_OUTPUT,`changed=${changed}\n`));
