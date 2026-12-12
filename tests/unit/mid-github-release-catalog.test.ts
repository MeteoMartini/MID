import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {assessMidCatalogEvidence,renderMidCatalogBody,verifyMidCatalogReadback,verifyMidExistingCatalogLatest,verifyMidTagReservation,verifyMidNoopCatalog,observeMidCatalogAfterAmbiguousPost,nativeCatalogueEventMatches} from '../../tools/release/publish-verified-release-catalog.mjs';
import {validMidCatalogNotes} from '../../tools/release/release-notes-schema.mjs';
const sha='a'.repeat(40),packageSha='b'.repeat(40),mergeSha='c'.repeat(40),
 version='0.9.85.497',runId=44121560818;
const green=name=>({name,status:'completed',conclusion:'success'});
const names=[
 'Release-ZIP prüfen und immutable Snapshot vorbereiten',
 'Release-Core, Build, Audit und iOS prüfen',
 'Vollständig geprüften Release sammeln und committen',
 'Geprüften MID-Worker sicher automatisch veröffentlichen',
 'GitHub-Pages-Artefakt parallel vorbereiten',
 'Erfolgreichen Pages-/Worker-Release finalisieren',
 'MID auf GitHub Pages veröffentlichen · Versuch 1',
 ...['core-1/4','core-2/4','core-3/4','core-4/4'].map(x=>'Release-Core-Regression · '+x),
 ...['heavy-mountain-visual ·','heavy-native-map ·','heavy-browser-state ·',
 'heavy-unified-map · 1/3','heavy-unified-map · 2/3',
 'heavy-unified-map · 3/3'].map(x=>'Release-Heavy · '+x)
];
const baseline=()=>({
 repo:'MeteoMartini/MID',releaseSha:sha,localSha:sha,mainSha:sha,stableSha:sha,
 versions:{package:version,baseline:version,registry:version,public:version,source:version,notes:version},
 notes:{schema:1,version,title:'Release',date:'2026-11-17',external:['User change']},
 runId,attempt:1,
 run:{id:runId,run_attempt:1,repository:{full_name:'MeteoMartini/MID'},
  path:'.github/workflows/install-mid.yml',
  event:'workflow_dispatch',status:'in_progress',conclusion:null,head_sha:packageSha},
 stableCommit:{sha,tree:{sha:'d'.repeat(40)},parents:[{sha:packageSha}]},
 stableTree:{sha:'d'.repeat(40),truncated:false,tree:[]},
 packageCommit:{sha:packageSha,parents:[{sha:mergeSha}]},
 packageCompare:{status:'ahead',ahead_by:1,behind_by:0,total_commits:1,
  base_commit:{sha:mergeSha},commits:[{sha:packageSha}],
  files:[{filename:'MID-professional-replacement.zip',status:'added'}]},
 jobs:[...names.map(green),{name:'SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren',status:'in_progress',conclusion:null}],tagRef:null,existingRelease:null
});
const evalWith=patch=>assessMidCatalogEvidence({...baseline(),...patch});
const reject=patch=>expect(evalWith(patch)).toMatchObject({
 state:'BLOCKED',createAllowed:false,recoveryAuthorized:false
});
describe('MID post-Stable GitHub Releases catalog eligibility (not recovery authority)',()=>{
 it('shares the exact metadata gate with prebuild, including mandatory date and size bounds',()=>{
  const notes=baseline().notes;
  expect(validMidCatalogNotes(notes,version)).toBe(true);
  for(const invalid of [
   {...notes,date:undefined},{...notes,date:''},{...notes,date:'2026/12/02'},
   {...notes,title:''},{...notes,title:' '.repeat(3)},{...notes,title:'x'.repeat(161)},
   {...notes,external:[]},{...notes,external:Array(31).fill('x')},
   {...notes,external:[' ']},{...notes,external:['x'.repeat(1001)]},
   {...notes,schema:'1'},{...notes,version:'0.9.85.0'}
  ]){
   expect(validMidCatalogNotes(invalid,version)).toBe(false);
   expect(evalWith({notes:invalid})).toMatchObject({state:'BLOCKED',reason:'RELEASE_NOTES_INVALID',createAllowed:false});
  }
  expect(validMidCatalogNotes({...notes,title:'x'.repeat(160),external:Array(30).fill('x'.repeat(1000))},version)).toBe(true);
 });
 it('accepts only exact full Source/Core/Heavy/Worker/Pages/Stable receipts',()=>{
  expect(evalWith({})).toMatchObject({state:'ELIGIBLE_METADATA_ONLY',
   createAllowed:true,recoveryAuthorized:false});
 });
 it('native catalog binds raw Git identity bytes and forbids legacy aliases',()=>{
  const identity={schema:'mid.release-identity.v2',repository:'MeteoMartini/MID',repositoryId:1305110795,version,pr:1158,baseSha:'e'.repeat(40),headSha:'f'.repeat(40),mergeSha,mergeTreeSha:'1'.repeat(40),workflowSha:'e'.repeat(40),sourceRunId:100,sourceAttempt:1,transport:{kind:'git-tree-v2',eventSha:mergeSha,projection:'mid.prebuild-source.v1',sourceInventorySha256:'2'.repeat(64),sourcePaths:8}};
  const bytes=Buffer.from(JSON.stringify(identity,null,2)+'\n');
  const blobSha=createHash('sha1').update(Buffer.concat([Buffer.from('blob '+bytes.length+'\0'),bytes])).digest('hex');
  const native={...baseline(),run:{...baseline().run,head_sha:mergeSha},stableCommit:{sha,tree:{sha:'d'.repeat(40)},parents:[{sha:mergeSha}]},stableTree:{sha:'d'.repeat(40),truncated:false,tree:[{path:'.mid/release-identity.json',type:'blob',mode:'100644',sha:blobSha}]},identityBlob:{sha:blobSha,size:bytes.length,encoding:'base64',content:bytes.toString('base64')},packageCommit:null,packageCompare:null,nativeEventCommit:{sha:mergeSha,tree:{sha:identity.mergeTreeSha},parents:[{sha:identity.baseSha}]}};
  expect(assessMidCatalogEvidence(native)).toMatchObject({state:'ELIGIBLE_METADATA_ONLY',createAllowed:true});
  expect(nativeCatalogueEventMatches(identity,native.nativeEventCommit,version)).toBe(true);
  expect(nativeCatalogueEventMatches(identity,native.nativeEventCommit,'0.9.85.498')).toBe(false);
  for(const patch of [
   {stableTree:undefined},{stableTree:{...native.stableTree,truncated:true}},
   {identityBlob:{...native.identityBlob,content:Buffer.from('{}').toString('base64')}},
   {run:{...native.run,head_sha:packageSha}},
   {packageCommit:baseline().packageCommit},{packageCompare:baseline().packageCompare},
   {nativeEventCommit:undefined},{nativeEventCommit:{...native.nativeEventCommit,tree:{sha:packageSha}}},{nativeEventCommit:{...native.nativeEventCommit,parents:[{sha:packageSha}]}},{nativeEventCommit:{...native.nativeEventCommit,sha:packageSha}},
   {stableCommit:{...native.stableCommit,parents:[{sha:packageSha}]}},
  ])expect(assessMidCatalogEvidence({...native,...patch})).toMatchObject({state:'BLOCKED',createAllowed:false});
 });
 it('fail-closes on SHA or repository mismatch',()=>{
  reject({mainSha:'b'.repeat(40)});reject({stableSha:'b'.repeat(40)});
  reject({localSha:'b'.repeat(40)});reject({repo:'other/repo'});
 });
 it('fails on incomplete version mirrors or missing current source notes',()=>{
  reject({versions:{...baseline().versions,registry:'0.9.85.488'}});
  reject({versions:{package:version}});
  reject({notes:{...baseline().notes,external:[]}});
  reject({notes:{...baseline().notes,version:'0.9.85.488'}});
 });
 it('refuses same-sized version mirrors with wrong field names (release contract)',()=>{
  const {notes: _missingNotes,...withoutNotes}=baseline().versions;
  reject({versions:{...withoutNotes,placeholder:version}});
  const {source: _missingSource,...withoutSource}=baseline().versions;
  reject({versions:{...withoutSource,sourceTypo:version}});
 });
 it('identical no-op may only read back a previously confirmed successful Catalog',()=>{
  const tag='v'+version,body=renderMidCatalogBody({tag,notes:baseline().notes,sha,runId});
  const tagRef={ref:'refs/tags/'+tag,object:{type:'commit',sha}};
  const existingRelease={id:33,tag_name:tag,target_commitish:sha,name:'MID '+tag,
   draft:false,prerelease:false,assets:[],body};
  const previousRun={id:runId,status:'completed',conclusion:'success',
   event:'workflow_dispatch',path:'.github/workflows/install-mid.yml',
   head_sha:packageSha,repository:{full_name:'MeteoMartini/MID'}};
  const currentRun={id:runId+1,status:'in_progress',conclusion:null,
   event:'workflow_dispatch',path:'.github/workflows/install-mid.yml',
   head_sha:sha,repository:{full_name:'MeteoMartini/MID'}};
  const valid={sha,versions:baseline().versions,notes:{...baseline().notes,internal:['Tech']},
   currentRun,currentRunId:runId+1,tagRef,existingRelease,
   latestRelease:{id:33,tag_name:tag,target_commitish:sha},previousRun,packageSha};
  expect(verifyMidNoopCatalog(valid)).toBe(true);
  for(const patch of [
   {latestRelease:{id:44,tag_name:tag,target_commitish:sha}},
   {existingRelease:{...existingRelease,body:body.replace('actions/runs/'+runId,'actions/runs/999')}},
   {tagRef:{...tagRef,object:{type:'commit',sha:'d'.repeat(40)}}},
   {previousRun:{...previousRun,conclusion:'failure'}},
   {previousRun:{...previousRun,head_sha:'d'.repeat(40)}},
   {currentRun:{...currentRun,head_sha:packageSha}},
   {versions:{...baseline().versions,registry:'0.9.85.488'}},
   {notes:baseline().notes},
  ])expect(verifyMidNoopCatalog({...valid,...patch})).toBe(false);
 });
 it('refreshes mutable tag and release after original no-op reads, rejecting intervening edits',()=>{
  const publisher=readFileSync(new URL('../../tools/release/publish-verified-release-catalog.mjs',import.meta.url),'utf8');
  const begin=publisher.indexOf("if(releaseNoop==='true'){");
  const end=publisher.indexOf('const evidence=assessMidCatalogEvidence(',begin);
  expect(begin).toBeGreaterThanOrEqual(0);
  expect(end).toBeGreaterThan(begin);
  const branch=publisher.slice(begin,end);
  const previous=branch.indexOf('const previousRun=');
  const tagRead=branch.indexOf('const freshTagRef=githubApi(');
  const releaseRead=branch.indexOf('const freshRelease=githubApi(');
  const receipt=branch.indexOf('!verifyMidNoopCatalog(');
  expect(previous).toBeGreaterThanOrEqual(0);
  expect(tagRead).toBeGreaterThan(previous);
  expect(releaseRead).toBeGreaterThan(tagRead);
  expect(receipt).toBeGreaterThan(releaseRead);
  expect(branch).toContain('tagRef:freshTagRef,existingRelease:freshRelease,latestRelease,previousRun');
  const tag='v'+version;
  const tagRef={ref:'refs/tags/'+tag,object:{type:'commit',sha}};
  const release={id:33,tag_name:tag,target_commitish:sha,name:'MID '+tag,draft:false,prerelease:false,
   assets:[],body:renderMidCatalogBody({tag,notes:baseline().notes,sha,runId})};
  const previousRun={id:runId,status:'completed',conclusion:'success',
   event:'workflow_dispatch',path:'.github/workflows/install-mid.yml',
   head_sha:packageSha,repository:{full_name:'MeteoMartini/MID'}};
  const currentRun={id:runId+1,status:'in_progress',conclusion:null,
   event:'workflow_dispatch',path:'.github/workflows/install-mid.yml',
   head_sha:sha,repository:{full_name:'MeteoMartini/MID'}};
  const valid={sha,versions:baseline().versions,
   notes:{...baseline().notes,internal:['Tech']},
   currentRun,currentRunId:runId+1,tagRef,existingRelease:release,
   latestRelease:{id:33,tag_name:tag,target_commitish:sha},previousRun,packageSha};
  expect(verifyMidNoopCatalog(valid)).toBe(true);
  // The first reads were valid; simulate GitHub metadata changed before refresh.
  expect(verifyMidNoopCatalog({...valid,tagRef:{...tagRef,object:{type:'commit',sha:mergeSha}}})).toBe(false);
  expect(verifyMidNoopCatalog({...valid,existingRelease:{...release,body:release.body+'\nEdited after first GET'}})).toBe(false);
  expect(verifyMidNoopCatalog({...valid,tagRef:null})).toBe(false);
  expect(verifyMidNoopCatalog({...valid,existingRelease:null})).toBe(false);
 });
 it('requires original installer id, attempt, workflow and event',()=>{
  reject({runId:5});reject({attempt:2});
  reject({run:{...baseline().run,event:'push'}});
  reject({run:{...baseline().run,path:'other.yml'}});
  reject({run:{...baseline().run,path:'MeteoMartini/MID/.github/workflows/install-mid.yml@refs/heads/main'}});
  reject({run:{...baseline().run,repository:{full_name:'other/repo'}}});
  reject({run:{...baseline().run,status:'completed',conclusion:'success'}});
 });
 it('refuses failed, absent or duplicated mandatory jobs and Pages',()=>{
  for(const name of names){
   reject({jobs:baseline().jobs.filter(x=>x.name!==name)});
   reject({jobs:baseline().jobs.map(x=>x.name===name?{...x,conclusion:'failure'}:x)});
   reject({jobs:baseline().jobs.map(x=>x.name===name?{...x,conclusion:'cancelled'}:x)});
   reject({jobs:baseline().jobs.map(x=>x.name===name?{...x,conclusion:'timed_out'}:x)});
  }
  reject({jobs:[...baseline().jobs,green(names[0])]});
 });
 it('atomically reserved tag must match both created and independently reread ref',()=>{
  const tag='v'+version,ref={ref:'refs/tags/'+tag,object:{type:'commit',sha}};
  expect(verifyMidTagReservation({createdTag:ref,readback:ref,tag,sha})).toBe(true);
  expect(verifyMidTagReservation({createdTag:ref,readback:{...ref,object:{type:'commit',sha:mergeSha}},tag,sha})).toBe(false);
  expect(verifyMidTagReservation({createdTag:{...ref,object:{type:'tag',sha}},readback:ref,tag,sha})).toBe(false);
  expect(verifyMidTagReservation({createdTag:ref,readback:ref,tag:'v0.9.85.488',sha})).toBe(false);
 });
 it('rejects installer/Stable commits not belonging to exact ZIP-only lineage',()=>{
  reject({run:{...baseline().run,head_sha:'d'.repeat(40)}});
  reject({stableCommit:{...baseline().stableCommit,parents:[{sha:'d'.repeat(40)}]}});
  reject({stableCommit:{...baseline().stableCommit,parents:[]}});
  reject({packageCommit:{...baseline().packageCommit,parents:[]}});
  reject({packageCommit:{...baseline().packageCommit,sha:'d'.repeat(40)}});
  reject({packageCompare:{...baseline().packageCompare,total_commits:2}});
  reject({packageCompare:{...baseline().packageCompare,status:'diverged'}});
  reject({packageCompare:{...baseline().packageCompare,commits:[{sha:'d'.repeat(40)}]}});
  reject({packageCompare:{...baseline().packageCompare,files:[]}});
  reject({packageCompare:{...baseline().packageCompare,files:[{filename:'MID-professional-replacement.zip',status:'renamed'}]}});
  reject({packageCompare:{...baseline().packageCompare,files:[...baseline().packageCompare.files,{filename:'worker.js',status:'modified'}]}});
 });
 it('accepts a verified ZIP-only replacement after predeploy recovery',()=>{
  const evidence=baseline();
  evidence.packageCompare.files[0].status='modified';
  expect(assessMidCatalogEvidence(evidence)).toMatchObject({state:'ELIGIBLE_METADATA_ONLY',
   createAllowed:true,recoveryAuthorized:false});
 });
 it('refuses competing annotated or foreign tags',()=>{
  reject({tagRef:{ref:'refs/tags/v'+version,object:{type:'commit',sha:'b'.repeat(40)}}});
  reject({tagRef:{ref:'refs/tags/v'+version,object:{type:'tag',sha}}});
 });
 it('accepts a skipped optional Pages preparation only with exactly one successful real deploy',()=>{
  const jobs=baseline().jobs.map(j=>j.name==='GitHub-Pages-Artefakt parallel vorbereiten'||
   j.name==='MID auf GitHub Pages veröffentlichen · Versuch 1'?{...j,conclusion:'skipped'}:j);
  jobs.push(green('MID auf GitHub Pages veröffentlichen · Versuch 2'));
  expect(evalWith({jobs})).toMatchObject({state:'ELIGIBLE_METADATA_ONLY',createAllowed:true});
  reject({jobs:jobs.map(j=>j.name.includes('MID auf GitHub Pages veröffentlichen')?{...j,conclusion:'skipped'}:j)});
  reject({jobs:jobs.map(j=>j.name==='GitHub-Pages-Artefakt parallel vorbereiten'?{...j,conclusion:'failure'}:j)});
  reject({jobs:[...jobs,green('MID auf GitHub Pages veröffentlichen · Versuch 3')]});
 });
 it('rejects missing or finished self-job and any unrelated failed installer job',()=>{
  const jobs=baseline().jobs,name='SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren';
  reject({jobs:jobs.filter(j=>j.name!==name)});
  reject({jobs:jobs.map(j=>j.name===name?{...j,status:'completed',conclusion:'success'}:j)});
  reject({jobs:[...jobs,{name,conclusion:null,status:'in_progress'}]});
  reject({jobs:[...jobs,{name:'Unrelated failed gate',status:'completed',conclusion:'failure'}]});
 });
 it('permits only superseded failed Pages attempts before a later real successful deploy',()=>{
  const jobs=baseline().jobs.map(j=>j.name==='MID auf GitHub Pages veröffentlichen · Versuch 1'
    ?{...j,conclusion:'failure'}:j);
  jobs.push(green('MID auf GitHub Pages veröffentlichen · Versuch 2'));
  expect(evalWith({jobs})).toMatchObject({state:'ELIGIBLE_METADATA_ONLY',createAllowed:true});
  reject({jobs:[...jobs,{name:'MID auf GitHub Pages veröffentlichen · Versuch 3',
    status:'completed',conclusion:'failure'}]});
  reject({jobs:[...jobs,{name:'MID auf GitHub Pages veröffentlichen · Versuch 3',
    status:'completed',conclusion:'cancelled'}]});
  reject({jobs:jobs.map(j=>j.name==='MID auf GitHub Pages veröffentlichen · Versuch 2'
    ?{...j,conclusion:'skipped'}:j)});
  reject({jobs:[...jobs,{name:'Unrelated mandatory job',status:'completed',conclusion:'failure'}]});
 });
 it('refuses ambiguous multi-success or failing Pages attempts',()=>{
  reject({jobs:[...baseline().jobs,green('MID auf GitHub Pages veröffentlichen · Versuch 2')]});
  reject({jobs:[...baseline().jobs,{name:'MID auf GitHub Pages veröffentlichen · Versuch 2',status:'completed',conclusion:'failure'}]});
 });
 it('blocks a pre-existing tag without independently matching release',()=>{
  reject({tagRef:{ref:'refs/tags/v'+version,object:{type:'commit',sha}}});
 });
 it('idempotence requires exact verified metadata rather than embedded SHA tokens',()=>{
  const tagRef={ref:'refs/tags/v'+version,object:{type:'commit',sha}};
  const tag='v'+version;
  const body=renderMidCatalogBody({tag,notes:baseline().notes,sha,runId});
  const release={id:1,tag_name:tag,target_commitish:sha,name:'MID '+tag,draft:false,prerelease:false,assets:[],body};
  expect(evalWith({tagRef,existingRelease:release})).toMatchObject({
   state:'EXISTS',createAllowed:false,recoveryAuthorized:false});
  reject({existingRelease:release});
  reject({tagRef,existingRelease:{...release,draft:true}});
  reject({tagRef,existingRelease:{...release,body:'wrong SHA '+sha+' '+tag}});
  reject({tagRef,existingRelease:{...release,body:body.replace('actions/runs/'+runId,'actions/runs/999')}});
  reject({tagRef,existingRelease:{...release,assets:[{name:'unverified.zip'}]}});
  reject({tagRef,existingRelease:{...release,name:'Another publisher'}});
  reject({tagRef,existingRelease:{...release,tag_name:'v0.9.85.488'}});
 });
 it('existing idempotent catalog must really be GitHub latest, not just match its tag',()=>{
  const tag='v'+version,body=renderMidCatalogBody({tag,notes:baseline().notes,sha,runId});
  const tagRef={ref:'refs/tags/'+tag,object:{type:'commit',sha}},
    existingRelease={id:15,tag_name:tag,target_commitish:sha,name:'MID '+tag,
      draft:false,prerelease:false,assets:[],body};
  const evidence={tagRef,existingRelease,latestRelease:{id:15,tag_name:tag,target_commitish:sha},tag,sha,body};
  expect(verifyMidExistingCatalogLatest(evidence)).toBe(true);
  expect(verifyMidExistingCatalogLatest({...evidence,latestRelease:{id:14,tag_name:tag,target_commitish:sha}})).toBe(false);
  expect(verifyMidExistingCatalogLatest({...evidence,existingRelease:{...existingRelease,target_commitish:'main'}})).toBe(false);
  expect(verifyMidExistingCatalogLatest({...evidence,latestRelease:{id:15,tag_name:'v0.9.85.119'}})).toBe(false);
  expect(verifyMidExistingCatalogLatest({...evidence,tagRef:{...tagRef,object:{type:'commit',sha:'b'.repeat(40)}}})).toBe(false);
 });
 it('ambiguous POST observations never grant original receipt, replay or release authority',()=>{
  const tag='v'+version,body=renderMidCatalogBody({tag,notes:baseline().notes,sha,runId});
  const tagRef={ref:'refs/tags/'+tag,object:{type:'commit',sha}};
  const release={id:15,tag_name:tag,target_commitish:sha,name:'MID '+tag,draft:false,
   prerelease:false,assets:[],body,author:{login:'foreign-writer'}};
  const paths=['git/ref/tags/'+tag,'releases/tags/'+tag,'releases/latest',
   'git/ref/heads/main','git/ref/heads/mid-stable'];
  const nominal=[tagRef,release,{id:15,tag_name:tag,target_commitish:sha},{object:{sha}},{object:{sha}}];
  for(const [index,value,state,count] of [
   [-1,null,'EXACT_CATALOG_OBSERVED_ONLY',5],
   [0,{...tagRef,object:{type:'commit',sha:mergeSha}},'HOLD_CONFLICT',1],
   [1,null,'HOLD_RELEASE_NOT_OBSERVED',2],
   [1,{...release,target_commitish:'main'},'HOLD_CONFLICT',5],
   [1,{...release,body:'wrong'},'HOLD_CONFLICT',5],
   [1,{...release,assets:[{}]},'HOLD_CONFLICT',5],
   [2,{...nominal[2],id:99},'HOLD_CONFLICT',5],
   [3,{object:{sha:mergeSha}},'HOLD_CONFLICT',5],
   [4,{object:{sha:mergeSha}},'HOLD_CONFLICT',5],
  ] as const){
   const reads:string[]=[];
   const observed=observeMidCatalogAfterAmbiguousPost({createdTag:tagRef,reservedTag:tagRef,tag,sha,body,
    read:(path:string)=>{reads.push(path);const n=paths.indexOf(path);return n===index?value:nominal[n]}});
   expect(observed).toEqual({state,originalReceiptVerified:false,replayAuthorized:false,releaseAuthorized:false});
   expect(reads).toEqual(paths.slice(0,count));
  }
  expect(observeMidCatalogAfterAmbiguousPost({createdTag:null,reservedTag:tagRef,tag,sha,body,
   read:()=>{throw Error('must not read')}}).state).toBe('HOLD_RESERVATION_UNVERIFIED');
  expect(observeMidCatalogAfterAmbiguousPost({createdTag:tagRef,reservedTag:tagRef,tag,sha,body,
   read:()=>{throw Error('GET failed')}})).toEqual({state:'HOLD_READBACK_ERROR',
    originalReceiptVerified:false,replayAuthorized:false,releaseAuthorized:false});
 });
 it('the POST catch remains diagnostic-only and rethrows the original exception',()=>{
  const publisher=readFileSync(new URL('../../tools/release/publish-verified-release-catalog.mjs',import.meta.url),'utf8');
  const begin=publisher.indexOf('}catch(postError){');
  const end=publisher.indexOf('const postTag=githubApi',begin);
  expect(begin).toBeGreaterThanOrEqual(0);
  expect(end).toBeGreaterThan(begin);
  const branch=publisher.slice(begin,end);
  expect(branch).toContain('MID_GITHUB_CATALOG_POST_OBSERVATION=');
  expect(branch).toContain('throw postError;');
  expect(branch).not.toContain('MID_GITHUB_CATALOG_ENTRY=');
  expect(branch).not.toContain("'POST'");
 });
 it('readback requires real latest-release identity, exact tag, SHA and metadata',()=>{
  const tag='v'+version,body=renderMidCatalogBody({tag,notes:baseline().notes,sha,runId});
  const created={id:15},postTag={ref:'refs/tags/'+tag,object:{type:'commit',sha}},
        postRelease={id:15,tag_name:tag,target_commitish:sha,name:'MID '+tag,draft:false,prerelease:false,assets:[],body},
        latestRelease={id:15,tag_name:tag,target_commitish:sha};
  const original={created,postTag,postRelease,latestRelease,tag,sha,body};
  expect(verifyMidCatalogReadback(original)).toBe(true);
  expect(verifyMidCatalogReadback({...original,latestRelease:{id:14,tag_name:tag,target_commitish:sha}})).toBe(false);
  expect(verifyMidCatalogReadback({...original,postRelease:{...postRelease,target_commitish:'main'}})).toBe(false);
  expect(verifyMidCatalogReadback({...original,latestRelease:{...latestRelease,target_commitish:'main'}})).toBe(false);
  expect(verifyMidCatalogReadback({...original,postTag:{...postTag,object:{type:'tag',sha}}})).toBe(false);
  expect(verifyMidCatalogReadback({...original,postRelease:{...postRelease,body:'stale '+sha}})).toBe(false);
  expect(verifyMidCatalogReadback({...original,postRelease:{...postRelease,assets:[{name:'recovery.zip'}]}})).toBe(false);
 });
});

describe('MID .603 Pages marker outcome, legacy and future native publication',()=>{
 const current=()=>{
  const f=baseline(),version='0.9.85.603';
  f.versions=Object.fromEntries(Object.keys(f.versions).map(k=>[k,version])) as typeof f.versions;
  f.notes={...f.notes,version};
  const page=(n:number,conclusion:string,marker='skipped')=>({name:'MID auf GitHub Pages veröffentlichen · Versuch '+n,status:'completed',conclusion,steps:conclusion==='skipped'?[]:[
   {number:10,name:'GitHub-Pages-Deployment · Versuch '+n,status:'completed',conclusion:'success'},
   {number:11,name:'Erfolgreichen Pages-Versuch markieren',status:'completed',conclusion:marker}]});
  const pages=[page(1,'success'),page(2,'success','success'),page(3,'skipped')];
  pages[0].steps[0].conclusion='skipped';
  const jobs=[...f.jobs.filter(j=>!j.name.startsWith('MID auf GitHub Pages veröffentlichen · Versuch ')),...pages,
   green('Pages-Retry abkühlen · 1'),{...green('Pages-Retry abkühlen · 2'),conclusion:'skipped'}];
  return {fixture:{...f,jobs},pages};
 };
 it('accepts only explicitly skipped earlier deployment and independently marked later deploy',()=>{
  expect(assessMidCatalogEvidence(current().fixture)).toMatchObject({state:'ELIGIBLE_METADATA_ONLY',createAllowed:true});
  const mutations:Array<(j:ReturnType<typeof current>['pages'])=>void>=[
   j=>{j[0].steps[0].conclusion='success';},
   j=>{j[0].steps.pop();},
   j=>{j[0].steps[1].conclusion='success';},
   j=>{j[1].steps[1].conclusion='skipped';},
   j=>{j[2].conclusion='success';},
   j=>{j[1].steps[1].number=9;},
  ];
  for(const mutate of mutations){
   const f=current();mutate(f.pages);
   expect(assessMidCatalogEvidence(f.fixture)).toMatchObject({state:'BLOCKED',reason:'PAGES_DEPLOYMENT_NOT_GREEN'});
  }
 });
});
