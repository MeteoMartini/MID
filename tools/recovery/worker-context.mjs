import {nativeCandidateRun,nativeGitError,nativeGitDiagnostic} from './native-git-transport.mjs';
import {collectOwnerPremergeABAdmission,ownerABFailureCodes} from './native-ab-admission.mjs';
// Existing protected maintenance root: exact Worker counterrelease incidents.
// Candidate pins preserve the historical .604/.607/.609 authorities.
// Candidate code is loaded only after ordinary Source/review preflight and
// exact owner-reviewed file/blob pins. No npm install or candidate build here.
import {mkdtempSync,lstatSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const REPO='MeteoMartini/MID';
const workerIncidents=[
 // Exact post-install Worker stage stop; never retry the original installer.
 {"pr":1562,"base":"676821ff6e99d68fda9bf629757ab59150d72c30","stable":"9d448182ca9955185a61f81fc93667bdb1fba93e","version":"2026.12.29.4","baseVersion":"2026.12.29.3","publisher":52486306021,"publisherHead":"9d448182ca9955185a61f81fc93667bdb1fba93e","publisherPath":".github/workflows/agent-source-release.yml","publisherEvent":"workflow_run","publisherBranch":"main","installer":52486456776,"source":52485162460,"branch":"chatgpt/v2026.12.29.4-worker-override-recovery","workflow":"802c19a720785739e823c875705d2c55d6280572","fileCount":25},
 // Exact exhausted app-only Pages proof incident; independent data remains separate.
 {"pr":1526,"base":"a9a198a92b26805a2a0a9db2a6ba6a344ee03097","stable":"8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385","version":"2026.12.28.2","baseVersion":"2026.12.28.1","publisher":52314472699,"publisherHead":"31e084e20891530c8802b0a55bb00f2a57334185","publisherPath":".github/workflows/release-train-preflight.yml","publisherEvent":"workflow_dispatch","publisherBranch":"chatgpt/v0.9.85.562-protected-recovery","installer":52316322000,"source":52312224971,"branch":"codex/v2026.12.28.2-pages-web-proof-recovery","workflow":"802c19a720785739e823c875705d2c55d6280572","fileCount":11},
 // Exact exhausted native CLI capture incident, scoped paired observation and budget guard.
 {"pr":1523,"base":"e043507bd23d406e434c60f9132b6800a0d70e0a","stable":"8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385","version":"2026.12.28.2","baseVersion":"2026.12.28.1","publisher":52290237972,"publisherHead":"8b6da63bbb547a4660e4fd741428545db850cc17","publisherPath":".github/workflows/release-train-preflight.yml","publisherEvent":"workflow_dispatch","publisherBranch":"chatgpt/v0.9.85.562-protected-recovery","installer":52292225980,"source":52288494522,"branch":"codex/v2026.12.28.2-pages-log-capture-recovery","workflow":"802c19a720785739e823c875705d2c55d6280572","fileCount":11},
 // Exact three-attempt Pages baseline stop, published Stable distinct from failed Main.
 {"pr":1517,"base":"ee8209f4f20d2f431ba4f0dc1e77dc2504a55540","stable":"8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385","version":"2026.12.28.2","baseVersion":"2026.12.28.1","publisher":52263692366,"publisherHead":"a025cdcaf4714387b7d8217137fdb4c1dc24a948","publisherPath":".github/workflows/release-train-preflight.yml","publisherEvent":"workflow_dispatch","publisherBranch":"chatgpt/v0.9.85.562-protected-recovery","installer":52273261914,"source":52261075768,"branch":"codex/v2026.12.28.2-pages-provenance-recovery","workflow":"802c19a720785739e823c875705d2c55d6280572","fileCount":16},
 // Exact post-install Finalizer stop: current Stable is installed, not the failed Installer event.
 {"pr":1513,"base":"8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385","stable":"8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385","version":"2026.12.28.2","baseVersion":"2026.12.28.1","publisher":52237216707,"publisherHead":"ee4f96f7bc670527192136fffd8174615533ed6d","installer":52237425263,"source":52236120261,"branch":"codex/v2026.12.28.2-finalizer-readback-recovery","workflow":"802c19a720785739e823c875705d2c55d6280572","fileCount":24},
 // 2026.12.26.2: the publisher stopped before its claim POST. Main equals Stable; nothing was reserved or merged.
 {"pr":1456,"base":"249721c13c113e63e9e0df0f763f9e76e4237536","stable":"249721c13c113e63e9e0df0f763f9e76e4237536","version":"2026.12.26.2","baseVersion":"2026.12.26.1","publisher":51950062208,"publisherConclusion":"failure","installer":null,"predecessor":51949225702,"source":51949225702,"branch":"claude/v2026.12.26.2-claim-name-recovery","workflow":"dfdaccb80ced78e6c10deadedf9492e87be9102a","fileCount":14},
 // .694 failed twice (original and one qualified self-heal repetition) before the build.
 {"pr":1428,"base":"4ac7b1a887f1f8ef41bbb76d46c607a9a32feb08","stable":"cc04f95f2e7d88a5f8e767547bb0b1a2ec5259e0","version":"0.9.85.694","baseVersion":"0.9.85.693","publisher":51845220361,"installer":51845376442,"source":51843748143,"branch":"claude/v0.9.85.694-pages-baseline-recovery","workflow":"dfdaccb80ced78e6c10deadedf9492e87be9102a","fileCount":12},
 {"pr":1344,"base":"44a779e28f163aeecdc3f933c6b8705ec745c90e","stable":"1022008a19ea9e1516514a88d65f201a7bb6ed82","version":"0.9.85.666","baseVersion":"0.9.85.665","publisher":51539714927,"installer":51540096024,"source":51535495488,"branch":"claude/v0.9.85.666-css-checkpoint-recovery","workflow":"7ec802f28732a0d671b69469e630298d681f1d83","fileCount":12},
 {"pr":1332,"base":"9ede7c75db14485899e09359d9807bc83b1724df","stable":"9e02cb6f74470f80bc0ccf36eaba5f1f4a1dd4dd","version":"0.9.85.663","baseVersion":"0.9.85.662","publisher":51432602715,"installer":51432842116,"source":51428199113,"branch":"claude/v0.9.85.663-installer-run-status-recovery","workflow":"7ec802f28732a0d671b69469e630298d681f1d83","fileCount":10},
 // .662 never started an Installer: installer stays null and the original Source gate is the typed predecessor.
 {"pr":1323,"base":"c9742032fe8ef5dec80fa10d2db574eb0494802f","stable":"1a8f81887b015f5d399fc46e2cc618f71b98bbc4","version":"0.9.85.662","baseVersion":"0.9.85.661","publisher":51356698382,"publisherConclusion":"failure","installer":null,"predecessor":51353336133,"source":51353336133,"branch":"claude/v0.9.85.662-installer-dispatch-recovery","workflow":"7ec802f28732a0d671b69469e630298d681f1d83","fileCount":12},
 {"pr":1308,"base":"d8469d467cae820cbfabaef2e41385210abb56b9","stable":"fb649932b5598e84f420f1a77642c7b15fd99c88","version":"0.9.85.656","baseVersion":"0.9.85.655","publisher":50875727527,"installer":50875951403,"source":50873226701,"branch":"codex/v0.9.85.656-map-shard-recovery","workflow":"4db8d3c6c5ef96fa99390c7a94a55d2345f150f3","fileCount":24},
 {"pr":1286,"base":"6e4f302faa1b72a4b18b33bce1e81b8c86209871","stable":"a289e2e0c6e4335bb7e5005fc40af9225b458995","version":"0.9.85.649","baseVersion":"0.9.85.648","publisher":50693222961,"installer":50693372451,"source":50691835401,"branch":"codex/v0.9.85.649-native-inventory-readback-recovery","workflow":"4db8d3c6c5ef96fa99390c7a94a55d2345f150f3","fileCount":11},
 {"pr":1258,"base":"7fd5371b4c363fd1238b46fb357f511c05dc1d0f","stable":"84d74c579c46a5733d7bf568a040bfd9335ac3f0","version":"0.9.85.634","baseVersion":"0.9.85.633","publisher":50343416058,"installer":50343795849,"source":50339704228,"branch":"codex/v0.9.85.634-native-inventory-readback-recovery","workflow":"4db8d3c6c5ef96fa99390c7a94a55d2345f150f3","fileCount":10},
 {pr:1231,base:'8d6421155ac2abccd4d91b953c5f69eede736a46',stable:'4da0832f6d341a9bf1cdba8609dcf317a4027bcc',version:'0.9.85.623',baseVersion:'0.9.85.622',publisher:50091534102,installer:50091752239,source:50088815046,branch:'chatgpt/v0.9.85.623-inventory-recovery',workflow:'4db8d3c6c5ef96fa99390c7a94a55d2345f150f3',fileCount:14},
 {pr:1223,base:'fe5e80c130d42c2bdcc84614b94c1a620e477a2b',stable:'8eb5ac8881bccf33eb3d29a192749906d1659067',
  version:'0.9.85.622',baseVersion:'0.9.85.621',publisher:50003065016,installer:50003224528,source:50001671348,
  branch:'codex/v0.9.85.622-native-target-recovery',workflow:'4db8d3c6c5ef96fa99390c7a94a55d2345f150f3',fileCount:10},
 {pr:1191,base:'ca957d0899ccb6b84c7fff307e7b273b3c924361',stable:'b9ec2e1413b58fe59d6aa17ae1b98e9100d47683',
  version:'0.9.85.609',baseVersion:'0.9.85.608',publisher:49289254162,installer:49289628674,source:49286464151,
  branch:'codex/v0.9.85.609-worker-visibility',workflow:'cc8aa27e55a2360f84c9748e9f74a746b1ee2c4f',fileCount:31},
 {pr:1196,base:'d989ce1450c3c14a9b09e0d77365e681ddd02c7e',stable:'720cbb39a3689ca87e307f170053fea8ffc1bde6',
  version:'0.9.85.612',baseVersion:'0.9.85.611',publisher:49376023707,installer:49376242214,source:49370035816,
  branch:'codex/v0.9.85.612-independent-worker-compatibility',workflow:'c0aa1886ceda736f9831b571d37a136e17ab7546',fileCount:15},
 {pr:1198,base:'d415c8905de1051afc4252db3dad627295030c80',stable:'720cbb39a3689ca87e307f170053fea8ffc1bde6',
  version:'0.9.85.613',baseVersion:'0.9.85.612',publisher:49389596040,installer:49392855635,source:49384453065,
  publisherPath:'.github/workflows/release-train-preflight.yml',publisherHead:'6d35d56f33cbdfc336b14a1e7e6942abdc3343a6',publisherBranch:'chatgpt/v0.9.85.562-protected-recovery',publisherEvent:'workflow_dispatch',
  branch:'codex/v0.9.85.613-native-data-cutover',workflow:'c0aa1886ceda736f9831b571d37a136e17ab7546',fileCount:51},
 {pr:1207,base:'08d036d9181660527096d81b0b5ec61491e495d5',stable:'377b6e473eb8f705292a1cec4048cfa436224362',
  version:'0.9.85.616',baseVersion:'0.9.85.615',publisher:49515484158,installer:49515866348,source:49512646703,
  branch:'codex/v0.9.85.616-native-browser-predeploy-recovery',workflow:'d5c0667f66d7dbd864a7becf0043335a579d3cf7',fileCount:32},
];
// Exact .616 Signer incident. An absent owner pin never opens a context.
// The protected controller separately requires real A/B, owner approval,
// fresh claim absence/fences and a complete reserved request envelope.
const signerBase='ac7368c82179ddd42027bf787d0705c14f22fe48';
const signerStable='377b6e473eb8f705292a1cec4048cfa436224362';
const signerPaths=Object.freeze([
 '.github/workflows/chatgpt-pr-gate.yml','ci/github/workflows/chatgpt-pr-gate.yml',
 'scripts/run-installer-browser-state.mjs','scripts/test-regression-sharding-0985171.mjs','scripts/test-build-parity-0985377.mjs',
 'scripts/verify-installer-browser-image.mjs','tools/ci/installer-browser-isolation.test.mjs',
 '.github/workflows/build-parity-qualification.yml','ci/github/workflows/build-parity-qualification.yml',
 'docs/releases/MID_RELEASE_NOTES_0.9.85.616.json','docs/releases/MID_RELEASE_TRAIN_PREPARATION.md',
 'tools/ci/installer-build-reuse.mjs','tools/ci/installer-build-reuse.test.mjs',
 'tools/ci/installer-reuse-native.mjs','tools/ci/installer-reuse-native.test.mjs',
 'tools/ci/protected-build-ab.mjs','tools/ci/protected-installer-payload.mjs',
 'tools/ci/native-repair-admission.mjs','tools/ci/native-repair-admission.test.mjs',
 'tools/ci/native-recovery-authority.mjs','tools/ci/native-recovery-authority.test.mjs',
 'tools/recovery/signer-616-observe.mjs','tools/recovery/signer-616-observe.test.mjs',
 'tools/recovery/signer-616-original.fixture.json'
]);
export function signerQualificationScope(m){
 return m?.operation==='recover'&&Number.isSafeInteger(m.pr)&&m.pr>1207&&m.baseSha===signerBase;
}
export function signerQualificationContext(m,stable,p){
 if(!signerQualificationScope(m)||(stable!==undefined&&stable!==signerStable)||!p||Object.keys(p).sort().join(',')!=='baseSha,files,headSha,pr,schema,stableSha,treeSha'||p.schema!=='mid.worker-recovery-candidate.v1'||p.pr!==m.pr||p.baseSha!==signerBase||p.stableSha!==signerStable||p.headSha!==m.headSha||!sha(p.headSha)||!sha(p.treeSha)||p.headSha===signerBase||p.headSha==='6decaf6a0ac1a0940d16717c508f2cc03c9e240c'||p.treeSha==='020149374ad1e650c68f67e9a63f93a8bbabefd0'||!Array.isArray(p.files)||p.files.length!==signerPaths.length||new Set(p.files.map(f=>f.path)).size!==signerPaths.length||p.files.some(f=>!signerPaths.includes(f.path)||!sha(f.sha)||Object.keys(f).sort().join(',')!=='path,sha'))return undefined;
 return {pr:p.pr,base:signerBase,stable:signerStable,version:'0.9.85.616',baseVersion:'0.9.85.615',publisher:49569459829,installer:49575470231,source:49563187131,
  publisherPath:'.github/workflows/release-train-preflight.yml',publisherHead:'027c60276f08b52258e17f6dc230289a0a5453b3',publisherBranch:'chatgpt/v0.9.85.562-protected-recovery',publisherEvent:'workflow_dispatch',
  branch:'codex/v0.9.85.616-native-signer-predeploy-recovery',workflow:'d5c0667f66d7dbd864a7becf0043335a579d3cf7',fileCount:signerPaths.length,qualificationOnly:true};
}
export function requireSignerPinBeforeMutation(m){
 if(signerQualificationScope(m)&&!workerContext(m))fail('SIGNER_OWNER_PIN_MISSING');
}
function workerContext(m,stable){
 if(signerQualificationScope(m))return signerQualificationContext(m,stable,pins(m));
 return workerIncidents.find(i=>m.operation==='recover'&&m.pr===i.pr&&m.baseSha===i.base&&(stable===undefined||stable===i.stable));
}
export function workerSourceWorkflowBlob(m,ref){
 const c=workerContext(m);
 if(c&&signerQualificationScope(m)&&ref===m.headSha)return '4db8d3c6c5ef96fa99390c7a94a55d2345f150f3';
 return c?.workflow;
}

const fail=s=>{throw Error('MID_RECOVERY_WORKER_'+s)},sha=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
const cache=new Map(),downloads=new Map();
// One process-local, read-only projection of SHA-addressed Git commit facts.
// Fresh PR, ref, approval, ruleset, run, artifact and signed-commit checks
// remain on the live adapter. Explicit pins restrict this to the .616 case.
const browserCommitCaches=new WeakMap();
export function browserCommitReader(read, immutableShas, memory=new Map()){
 if(typeof read!=='function'||!Array.isArray(immutableShas)||immutableShas.length<1||immutableShas.length>7||
    new Set(immutableShas).size!==immutableShas.length||immutableShas.some(x=>!sha(x))||!(memory instanceof Map))fail('IMMUTABLE_READER');
 const permitted=new Set(immutableShas);
 return async path=>{
  const match=typeof path==='string'&&/^git\/commits\/([a-f0-9]{40})$/.exec(path);
  if(!match||!permitted.has(match[1]))return read(path);
  const objectSha=match[1];
  if(!memory.has(objectSha)){
   if(memory.size>=7)fail('IMMUTABLE_BUDGET');
   // Cache only the immutable object fields used by the existing verifier.
   // No author/signature verification, ref, PR, run, or artifact status is
   // cached. Leave a rejected promise terminal within this reader.
   memory.set(objectSha,Promise.resolve().then(async()=>{
    const c=await read(path);
    if(c?.sha!==objectSha||!sha(c.tree?.sha)||!Array.isArray(c.parents)||c.parents.length>2||
       c.parents.some(p=>!sha(p?.sha))||new Set(c.parents.map(p=>p.sha)).size!==c.parents.length||
       typeof c.message!=='string')fail('IMMUTABLE_COMMIT');
    return {sha:c.sha,tree:{sha:c.tree.sha},parents:c.parents.map(p=>({sha:p.sha})),message:c.message};
   }));
  }
  return structuredClone(await memory.get(objectSha));
 };
}
function browserRecoveryRead(api,m,incident,synthetic){
 if(incident.pr!==1207)return p=>read(api,p);
 let memory=browserCommitCaches.get(api);
 if(!memory){memory=new Map();browserCommitCaches.set(api,memory);}
 const pins=[incident.base,incident.stable,'824f20cf0ec4543e189ff9add6b64d9caf8247e4',
  'a9f0fd87b1b55a68e363f239edfe7a80bea1847a','ce37af2a3640ff40ffe4d38dfd4579c7676e16e8',m.headSha,synthetic.sha];
 return browserCommitReader(p=>read(api,p),pins,memory);
}
function pins(m){
 const record=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url),'utf8'));
 return m.pr===1562?record.workerOverride:m.pr===1526?record.pagesWebProof:m.pr===1523?record.pagesLogCapture:m.pr===1517?record.pagesFinalizerBaseline:m.pr===1513?record.finalizerReadback:m.pr===1456?record.claimName2:m.pr===1428?record.pagesBaseline694:m.pr===1344?record.cssCheckpoint666:m.pr===1332?record.runStatus663:m.pr===1323?record.dispatchHold662:m.pr===1308?record.mapBudget656:m.pr===1286?record.inventory649:m.pr===1258?record.inventory634:m.pr===1231?record.inventory623:m.pr===1223?record.targetCapture622:signerQualificationScope(m)?record.signerPredeploy:m.pr===1207?record.browserPredeploy:m.pr===1198?record.independentPages:m.pr===1196?record.independent:record;
}
// Preserve the runner's existing HTTPS transport, never production identity,
// credentials, Git injection or certificate-verification bypass settings.
export function nativeCandidateEnvironment(parent,home){
 const allowed=['PATH','HTTP_PROXY','HTTPS_PROXY','ALL_PROXY','NO_PROXY','http_proxy','https_proxy','all_proxy','no_proxy','SSL_CERT_FILE','SSL_CERT_DIR','GIT_SSL_CAINFO'];
 for(const key of allowed.filter(k=>/^(?:https?|all)_proxy$/i.test(k))){
  const value=parent[key];if(typeof value!=='string'||!value)continue;
  let parsed;try{parsed=new URL(value.includes('://')?value:'http://'+value);}catch{fail('PROXY_CONFIG');}
  if(parsed.username||parsed.password)fail('PROXY_CREDENTIALS');
 }
 return {...Object.fromEntries(allowed.filter(k=>typeof parent[k]==='string'&&parent[k]).map(k=>[k,parent[k]])),HOME:home,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null',GIT_TERMINAL_PROMPT:'0'};
}
export const signerFailureCodes=new Set(['ADAPTER','ARTIFACT','ARTIFACT_INVENTORY','CANDIDATE_CONTEXT','CANDIDATE_DRIFT','CANDIDATE_FILES','CANDIDATE_PIN','CANDIDATE_PR','CANDIDATE_TREE','CHRONOLOGY','CLAIM_POLICY','CLAIM_REF','CLAIM_SIGNATURE','COMPETING_INSTALLER','HISTORY','JOBS','JOB_OUTCOME','MERGE','ORIGINAL_PR','PREVIOUS_APPROVAL','READBACK_DRIFT','REFS','ROOT_PIN_BLOB','ROOT_PIN_FILE','ROOT_PIN_JSON','ROOT_POLICY','RUN','SIGNER','SIGNER_LOG','SNAPSHOT_SIZE','STEP'].map(s=>'MID_616_SIGNER_'+s));
export function nativeRecoveryDiagnostic(stage,error){
 if(!['candidate_checkout','collector_import','artifact_download','full_ab_evidence'].includes(stage))throw Error('MID_RECOVERY_WORKER_DIAGNOSTIC_STAGE');
 const stderr=typeof error?.stderr==='string'?error.stderr:Buffer.isBuffer(error?.stderr)?error.stderr.toString('utf8'):'';
 const http=stderr.match(/\bHTTP ([1-5][0-9]{2})\b/),message=typeof error?.message==='string'?error.message:'';
 const git=nativeGitDiagnostic(error);
 const family=/^MID_(?:NATIVE_REPAIR|NATIVE_COUNTERRELEASE|PREMERGE_AB|PROTECTED_AB)_/.exec(message)?.[0]??(message.startsWith('Gate parity observation rejected:')?'GATE_PARITY':null);
 return {schema:'mid.native-recovery-diagnostic.v1',stage,errorClass:['Error','TypeError','RangeError','SyntaxError'].includes(error?.name)?error.name:'OTHER',code:['ENOENT','EACCES','ENOBUFS','ETIMEDOUT','ERR_MODULE_NOT_FOUND'].includes(error?.code)?error.code:null,status:Number.isInteger(error?.status)&&error.status>=0&&error.status<=255?error.status:null,httpStatus:http?Number(http[1]):null,...(git?{gitOperation:git.operation,gitCause:git.cause}:{}),reason:git?'GIT':(ownerABFailureCodes.has(message)||signerFailureCodes.has(message)||['MID_RECOVERY_REQUEST','MID_RECOVERY_REQUEST_LIMIT','MID_RECOVERY_REQUEST_BUDGET','MID_RECOVERY_REQUEST_PATH','MID_RECOVERY_REQUEST_METHOD'].includes(message))?message:/Could not resolve host/.test(stderr)?'DNS':/SSL certificate problem/.test(stderr)?'TLS':/Failed to connect/.test(stderr)?'CONNECTION':/unknown flag/.test(stderr)?'CLI_CAPABILITY':family};
}
async function nativePhase(stage,run){try{return await run();}catch(e){const error=nativeGitError(e);console.error(JSON.stringify(nativeRecoveryDiagnostic(stage,error)));throw error;}}
// Legacy manifest field failedBotRunId binds the ONE original successful
// publisher whose .608 Installer failed; the new fan-in correctly holds refs
// before any token minting and must never manufacture a failed merge.
export function verifyWorkerIncidentPublisher(m,run){
 const incident=workerContext(m);
 if(!incident||m.failedBotRunId!==incident.publisher||m.sourceRunId===incident.source||!Number.isSafeInteger(m.sourceRunId)||m.sourceRunId<1||run?.id!==incident.publisher||run.run_attempt!==1||run.path!==(incident.publisherPath??'.github/workflows/agent-source-release.yml')||run.head_sha!==(incident.publisherHead??incident.stable)||run.head_branch!==(incident.publisherBranch??'main')||run.event!==(incident.publisherEvent??'workflow_run')||run.status!=='completed'||run.conclusion!==(incident.publisherConclusion??'success')||run.repository?.id!==1305110795||run.repository.full_name!==REPO||run.head_repository?.id!==1305110795||run.head_repository.full_name!==REPO)fail('ORIGINAL_PUBLISHER');
 return {originalPublisherRunId:incident.publisher,failedInstallerRunId:incident.installer,releaseAuthorized:false,writeAuthorized:false};
}
export function nativeIncident(m,stable){return Boolean(workerContext(m,stable));}
export function validateNativeCandidatePins(m,pr,files,p=pins(m)){
 const incident=workerContext(m);
 if(!incident||p?.schema!=='mid.worker-recovery-candidate.v1'||p.baseSha!==incident.base||p.stableSha!==incident.stable||p.pr!==incident.pr||m.headSha!==p.headSha||!sha(p.headSha)||!sha(p.treeSha)||!Array.isArray(p.files)||p.files.length!==incident.fileCount||new Set(p.files.map(f=>f.path)).size!==p.files.length)fail('PINS');
 if(pr.number!==incident.pr||pr.head?.sha!==p.headSha||pr.base?.sha!==incident.base||pr.base?.ref!=='main'||pr.head?.ref!==incident.branch||pr.head?.repo?.id!==1305110795||pr.base?.repo?.id!==1305110795||pr.head?.repo?.full_name!==REPO||pr.base?.repo?.full_name!==REPO||pr.state!=='open'||pr.merged!==false||pr.draft!==false||pr.changed_files!==p.files.length||!Array.isArray(files)||files.length!==p.files.length||new Set(files.map(x=>x.filename)).size!==p.files.length)fail('FILES');
 for(const expected of p.files){
  if(typeof expected.path!=='string'||expected.path.includes('..')||!sha(expected.sha))fail('PIN_PATH');
  const f=files.find(x=>x.filename===expected.path);
  if(!f||f.sha!==expected.sha||!['added','modified'].includes(f.status)||f.previous_filename!==undefined)fail('FILE_BLOB');
 }
 return p;
}
function candidate(m){
 const p=pins(m);if(!p||m.headSha!==p.headSha)fail('HEAD');
 if(cache.has(m.headSha))return cache.get(m.headSha);
 const dir=mkdtempSync(join(tmpdir(),'mid-native-root-'));
 const env=nativeCandidateEnvironment(process.env,dir);
 const run=nativeCandidateRun(dir,env);
 const git=(...args)=>run('git',args,{cwd:dir,encoding:'utf8',timeout:60000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']}).trim();
 try{
  git('init','-q','--template=');git('config','core.hooksPath','/dev/null');git('remote','add','origin','https://github.com/'+REPO+'.git');git('fetch','--no-tags','--depth=1','origin',m.headSha);git('checkout','-q','--detach',m.headSha);
  if(git('rev-parse','HEAD')!==p.headSha||git('rev-parse','HEAD^{tree}')!==p.treeSha)fail('GIT');
  for(const f of p.files){const path=resolve(dir,f.path);if(!path.startsWith(dir+'/')||!lstatSync(path).isFile())fail('LOCAL_PATH');const bytes=readFileSync(path),hash=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');if(hash!==f.sha)fail('LOCAL_BLOB');}
  const value={dir,run,git,import:async path=>import(pathToFileURL(join(dir,path)).href)};cache.set(m.headSha,value);return value;
 }catch(e){console.error(JSON.stringify(nativeRecoveryDiagnostic('candidate_checkout',e)));rmSync(dir,{recursive:true,force:true});throw e;}
}
const repo=p=>'repos/'+REPO+'/'+p;
async function read(api,path){const r=await api('GET',repo(path));if(r.status!==200)fail('READ');return r.data;}
// In this one predeploy incident, ordinary A/B success is insufficient:
// the host must also have completed the exact read-only isolation smoke on
// the same real run attempt. The standard 25-job/payload gate remains intact.
export function verifyBrowserIsolationNativeAB(jobs,{runId,attempt,headSha}){
 const matches=jobs?.jobs?.filter(j=>j.name==='Aktuelle geschützte A/B-Basis prüfen');
 if(jobs?.total_count!==25||jobs.jobs.length!==25||matches?.length!==1)fail('BROWSER_ISOLATION');
 const job=matches[0];
 if((!Number.isSafeInteger(job.id)||job.id<1)||job.run_id!==runId||job.run_attempt!==attempt||job.head_sha!==headSha||job.status!=='completed'||job.conclusion!=='success'||!Array.isArray(job.steps))fail('BROWSER_ISOLATION');
 const steps=job.steps.filter(s=>s.name==='Exakte read-only Browserisolierung auf nativem Runner qualifizieren');
 const step=steps[0];
 if(steps.length!==1||(!Number.isSafeInteger(step?.number)||step.number<1)||step.status!=='completed'||step.conclusion!=='success')fail('BROWSER_ISOLATION');
 return {jobId:job.id,step:step.number};
}
// The candidate's single boundary does not grant qualification. Only this
// protected root uses it inside the existing double-read A/B collector;
// complete matching boundaries are enforced again before returning the plan.
export function signerBoundaryProbe(observe,{m,host,synthetic,tree,stable}){
 if(typeof observe!=='function')fail('SIGNER_BOUNDARY_ADAPTER');
 let first,reads=0;
 const digest=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
 return {
  probe:async args=>{
   if(reads>=2||args.head!==m.headSha||args.synthetic!==synthetic||args.prNumber!==m.pr||args.event!=='pull_request')fail('SIGNER_BOUNDARY_CONTEXT');
   const b=await observe({...args,boundaryOrder:reads===0?'start':'finish'});
   if(b?.schema!=='mid.signer-native-repair-boundary.v1'||b.main!==m.baseSha||b.stable!==stable||b.head!==m.headSha||b.synthetic!==synthetic||b.rootSha!==host.rootSha||b.treeSha!==tree||b.prNumber!==m.pr||b.draft!==false||b.readCount!==31||!digest(b.candidateObservationSha256)||b.incidentObservationSha256!=='0d0773cc347b30e3fb7d70a5f9d8c210323e390d2537c1ae8711dbda971ea4c6'||b.qualificationOnly!==false||b.releaseAuthorized!==false||b.writeAuthorized!==false)fail('SIGNER_BOUNDARY_PROOF');
   if(reads===0)first=structuredClone(b);
   else if(JSON.stringify(first)!==JSON.stringify(b))fail('SIGNER_BOUNDARY_DRIFT');
   reads++;
   // Compatibility projection only for the existing read-only collector.
   // No caller can obtain the paired proof before finish() succeeds.
   return {...b,schema:'mid.native-repair-admission.v1',qualificationOnly:true};
  },
  finish:()=>{
   if(reads!==2)fail('SIGNER_BOUNDARY_PAIR');
   return {schema:'mid.signer-paired-boundary.v1',candidateObservationSha256:first.candidateObservationSha256,incidentObservationSha256:first.incidentObservationSha256,rootSha:first.rootSha,readCount:62,releaseAuthorized:false,writeAuthorized:false};
  }
 };
}
// The existing collector supplies the outer start/finish fence. Keep both fresh
// complete #1523 observations, removing only the nested duplicate double reads.
export function logCaptureBoundaryProbe(observe,scope){
 return pairedPagesBoundary(observe,scope,{pr:1523,schema:'mid.pages-log-capture-boundary.v1',pairedSchema:'mid.pages-log-capture-paired-boundary.v1',reads:24,error:'LOG_CAPTURE'});
}
export function pagesWebProofBoundaryProbe(observe,scope){
 return pairedPagesBoundary(observe,scope,{pr:1526,schema:'mid.pages-web-proof-boundary.v1',pairedSchema:'mid.pages-web-proof-paired-boundary.v1',reads:25,error:'PAGES_WEB_PROOF'});
}
export function workerOverrideBoundaryProbe(observe,scope){
 return pairedPagesBoundary(observe,scope,{pr:1562,schema:'mid.worker-override-boundary.v1',pairedSchema:'mid.worker-override-paired-boundary.v1',reads:25,error:'WORKER_OVERRIDE'});
}
function pairedPagesBoundary(observe,{m,host,synthetic,tree,stable},profile){
 if(typeof observe!=='function'||m.pr!==profile.pr)fail(profile.error+'_BOUNDARY_CONTEXT');
 let first,reads=0;
 return {
  probe:async args=>{
   if(reads>=2||args.head!==m.headSha||args.synthetic!==synthetic||args.prNumber!==profile.pr||args.event!=='pull_request')fail(profile.error+'_BOUNDARY_CONTEXT');
   const b=await observe({...args,boundaryOrder:reads===0?'start':'finish'});
   if(b?.schema!==profile.schema||b.main!==m.baseSha||b.stable!==stable||b.head!==m.headSha||b.synthetic!==synthetic||b.rootSha!==host.rootSha||b.treeSha!==tree||b.prNumber!==profile.pr||b.draft!==false||b.readCount!==profile.reads||typeof b.observationSha256!=='string'||!/^[a-f0-9]{64}$/.test(b.observationSha256)||b.qualificationOnly!==false||b.releaseAuthorized!==false||b.writeAuthorized!==false)fail(profile.error+'_BOUNDARY_PROOF');
   if(reads===0)first=structuredClone(b);
   else if(JSON.stringify(first)!==JSON.stringify(b))fail(profile.error+'_BOUNDARY_DRIFT');
   reads++;
   return {...b,schema:'mid.native-repair-admission.v1',qualificationOnly:true};
  },
  finish:()=>{
   if(reads!==2)fail(profile.error+'_BOUNDARY_PAIR');
   return {schema:profile.pairedSchema,rootSha:first.rootSha,readCount:2*profile.reads,observationSha256:first.observationSha256,releaseAuthorized:false,writeAuthorized:false};
  }
 };
}
// Bound the second and third inspections to the exact already observed A/B
// run inventory. Fail before expensive superseded scans on genuine drift;
// no stale success is reused and every accepted native run is read again.
export function signerPinnedABGet(read,head,expected){
 if(!expected)return read;
 const path='actions/runs?head_sha='+head+'&per_page=100';
 const pairs=[...expected.supersededRuns,[expected.abRunId,expected.abAttempt]].sort((a,b)=>a[0]-b[0]);
 return async p=>{
  const result=await read(p);
  if(p===path){
   const rows=result?.workflow_runs;
   if(!Array.isArray(rows)||result.total_count!==rows.length)fail('SIGNER_AB_INVENTORY');
   const actual=rows.filter(r=>r.path==='.github/workflows/build-parity-qualification.yml'||r.workflow_id===401926482).map(r=>[r.id,r.run_attempt]).sort((a,b)=>a[0]-b[0]);
   if(JSON.stringify(actual)!==JSON.stringify(pairs))fail('SIGNER_AB_INVENTORY_DRIFT');
  }
  return result;
 };
}
export function verifyInventoryFailureLogs(first,third){
 for(const [log,line]of [[first,'2026-12-17T15:44:50.0101254Z MID_INSTALLER_REUSE_INVENTORY'],[third,'2026-12-17T15:44:34.8948471Z MID_INSTALLER_REUSE_INVENTORY']]){
  if(typeof log!=='string'||Buffer.byteLength(log)>4*1024*1024||log.split(/\r?\n/).filter(l=>l===line).length!==1)fail('INVENTORY_LOG');
 }
 return {originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false};
}
export function verifyInventory634FailureLog(log){
 const line='2026-12-18T16:59:40.5971922Z MID_INSTALLER_REUSE_INVENTORY';
 if(typeof log!=='string'||Buffer.byteLength(log)>4*1024*1024||log.split(/\r?\n/).filter(l=>l===line).length!==1)fail('INVENTORY_LOG');
 return {originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false};
}
export function verifyInventory649FailureLog(log){
 const line='2026-12-20T23:17:03.4469183Z MID_INSTALLER_REUSE_INVENTORY_ARTIFACTS_COUNT_MISMATCH';
 if(typeof log!=='string'||Buffer.byteLength(log)>4*1024*1024||log.split(/\r?\n/).filter(l=>l===line).length!==1)fail('INVENTORY_LOG');
 return {originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false};
}
export function verifyMapBudget656FailureLog(log){
 const lines=['2026-12-21T19:20:48.3356209Z Suite: 900.7 s; langsamste Prüfungen: test-unified-map-layers-0985167.mjs 900.6 s; test-geosphere-inca-nowcast.mjs 0.1 s',
  "2026-12-21T19:20:48.3578198Z ##[error]The action 'Vollständigen Heavy-Anteil des gleichen Releases prüfen' has timed out after 15 minutes."];
 if(typeof log!=='string'||Buffer.byteLength(log)>4*1024*1024||lines.some(line=>log.split(/\r?\n/).filter(l=>l===line).length!==1))fail('MAP_BUDGET_LOG');
 return {originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false};
}
export function verifyDispatchHold662Log(log){
 const line='2026-12-23T14:32:27.7066739Z MID_NATIVE_DISPATCH_CLAIM_HOLD';
 if(typeof log!=='string'||Buffer.byteLength(log)>4*1024*1024||log.split(/\r?\n/).filter(l=>l===line).length!==1)fail('DISPATCH_HOLD_LOG');
 return {originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false};
}
export function verifyRunStatus663Log(log){
 const line='2026-12-23T20:40:55.8414646Z MID_INSTALLER_REUSE_RUN';
 if(typeof log!=='string'||Buffer.byteLength(log)>4*1024*1024||log.split(/\r?\n/).filter(l=>l===line).length!==1)fail('RUN_STATUS_LOG');
 return {originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false};
}
export function verifyClaimName2Log(log){
 const line='2026-12-26T12:50:20.3586319Z ##[error]MID_SOURCE_CLAIM_CREATE_OUTCOME_UNKNOWN; merge remains blocked, no claim or merge retry.';
 if(typeof log!=='string'||Buffer.byteLength(log)>4*1024*1024||log.split(/\r?\n/).filter(l=>l===line).length!==1)fail('CLAIM_NAME_LOG');
 return {originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false};
}
export function verifyPagesBaseline694Logs(first,second){
 const lines=['2026-12-25T20:44:15.7893540Z ValueError: Pages deployment job or installer attempt does not match','2026-12-25T20:45:21.4164027Z ValueError: Pages deployment job or installer attempt does not match'];
 for(const [n,log] of [first,second].entries())if(typeof log!=='string'||Buffer.byteLength(log)>4*1024*1024||log.split(/\r?\n/).filter(l=>l===lines[n]).length!==1)fail('PAGES_BASELINE_LOG');
 return {originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false};
}
export function verifyCssCheckpoint666Log(log){
 const line='2026-12-24T08:06:23.7624939Z 1 von 275 Regressionstests fehlgeschlagen: test-favorites-profile-0985242.mjs';
 if(typeof log!=='string'||Buffer.byteLength(log)>4*1024*1024||log.split(/\r?\n/).filter(l=>l===line).length!==1)fail('CSS_CHECKPOINT_LOG');
 return {originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false};
}
export function verifyFinalizerReadbackLog(log){
 const lines=[
  '2026-12-28T06:24:38.6148469Z mid-stable wurde ohne Force auf 8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385 fast-forward-promoviert.',
  '2026-12-28T06:24:38.8275230Z ##[error]mid-stable zeigt auf ee4f96f7bc670527192136fffd8174615533ed6d statt auf den geprüften Release 8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385.'
 ];
 if(typeof log!=='string'||Buffer.byteLength(log)>4*1024*1024||lines.some(line=>log.split(/\r?\n/).filter(l=>l===line).length!==1))fail('FINALIZER_READBACK_LOG');
 return {originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false};
}

export function verifyPagesFinalizerBaselineLogs(first,second,third){
 const lines=['2026-12-28T10:12:24.2711828Z','2026-12-28T10:13:27.7124055Z','2026-12-28T10:14:14.3245765Z'].map(at=>at+' ValueError: Pages deployment job or installer attempt does not match');
 for(const [n,log] of [first,second,third].entries())if(typeof log!=='string'||Buffer.byteLength(log)>4*1024*1024||log.split(/\r?\n/).filter(l=>l===lines[n]).length!==1)fail('PAGES_FINALIZER_BASELINE_LOG');
 return {originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false};
}

export function verifyPagesWebProofLogs(first,second,third){
 const lines=['2026-12-28T14:34:32.5617699Z','2026-12-28T14:35:40.2275936Z','2026-12-28T14:36:41.6445801Z'].map(t=>t+' ValueError: public proof files missing from Pages archive');
 for(const [n,log] of [first,second,third].entries())if(typeof log!=='string'||Buffer.byteLength(log)>4*1024*1024||log.split(/\r?\n/).filter(l=>l===lines[n]).length!==1)fail('PAGES_WEB_PROOF_LOG');
 return {originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false};
}

export function verifyPagesLogCaptureLogs(first,second,third){
 const lines=["2026-12-28T12:12:23.7859099Z subprocess.CalledProcessError: Command '['gh', 'api', '--method', 'GET', 'repos/MeteoMartini/MID/actions/jobs/161544222258/logs']' returned non-zero exit status 1.","2026-12-28T12:13:15.3687905Z subprocess.CalledProcessError: Command '['gh', 'api', '--method', 'GET', 'repos/MeteoMartini/MID/actions/jobs/161544222258/logs']' returned non-zero exit status 1.","2026-12-28T12:14:05.2037170Z subprocess.CalledProcessError: Command '['gh', 'api', '--method', 'GET', 'repos/MeteoMartini/MID/actions/jobs/161544222258/logs']' returned non-zero exit status 1."];
 for(const [n,log] of [first,second,third].entries())if(typeof log!=='string'||Buffer.byteLength(log)>4*1024*1024||log.split(/\r?\n/).filter(l=>l===lines[n]).length!==1)fail('PAGES_LOG_CAPTURE_LOG');
 return {originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false};
}

// Exact original log lines. The independent job digest additionally binds every step and the actual no-retry outcome.
export function verifyWorkerOverrideLogs(worker,selfHeal){
 if([worker,selfHeal].some(log=>typeof log!=='string'||Buffer.byteLength(log)>4*1024*1024))fail('WORKER_OVERRIDE_LOG');
 const expected=[
  '2026-12-29T09:10:15.5524677Z ╰  SUCCESS  Deployed mid-data-proxy version e439db76-271d-4cde-888d-f7975a585f89 at 0% and version 9c45b9fe-72ab-453a-b438-359db3e96a88 at 100% (0.99 sec)',
  '2026-12-29T09:10:39.3752755Z Error: health meldet 2026.12.28.4 statt 2026.12.29.3',
  '2026-12-29T09:10:42.6063331Z ╰  SUCCESS  Deployed mid-data-proxy version 9c45b9fe-72ab-453a-b438-359db3e96a88 at 100% (0.26 sec)'
 ];
 const rows=worker.split(/\r?\n/),positions=expected.map(line=>rows.indexOf(line));
 if(expected.some(line=>rows.filter(r=>r===line).length!==1)||positions.some((n,k)=>k>0&&n<=positions[k-1])||selfHeal.split(/\r?\n/).filter(l=>l==='2026-12-29T09:11:05.1311233Z ##[notice]Installer source/event/branch/SHA does not match protected current main; no retry.').length!==1)fail('WORKER_OVERRIDE_LOG');
 return {originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false};
}

export async function nativeRecoveryPlan(api,m,host,pr,synthetic,{load=candidate,pinned=pins(m),collect=collectOwnerPremergeABAdmission,signerExpected}={}){
 const incident=workerContext(m);if(!incident)fail('CONTEXT');
 if(incident.pr===1562){
  if(typeof api.readBotLog!=='function')fail('WORKER_OVERRIDE_LOG');
  verifyWorkerOverrideLogs(...await Promise.all([162379458850,162380155473].map(id=>api.readBotLog(id))));
 }
 if(incident.pr===1526){
  if(typeof api.readBotLog!=='function')fail('PAGES_WEB_PROOF_LOG');
  verifyPagesWebProofLogs(...await Promise.all([161799605749,161800325450,161800811071].map(id=>api.readBotLog(id))));
 }
 if(incident.pr===1523){
  if(typeof api.readBotLog!=='function')fail('PAGES_LOG_CAPTURE_LOG');
  verifyPagesLogCaptureLogs(...await Promise.all([161718546102,161719017244,161719506194].map(id=>api.readBotLog(id))));
 }
 if(incident.pr===1517){
  if(typeof api.readBotLog!=='function')fail('PAGES_FINALIZER_BASELINE_LOG');
  verifyPagesFinalizerBaselineLogs(...await Promise.all([161655350174,161655956230,161656335403].map(id=>api.readBotLog(id))));
 }
 if(incident.pr===1513){
  if(typeof api.readBotLog!=='function')fail('FINALIZER_READBACK_LOG');
  verifyFinalizerReadbackLog(await api.readBotLog(161544222258));
 }
 if(incident.pr===1456){
  if(typeof api.readBotLog!=='function')fail('CLAIM_NAME_LOG');
  verifyClaimName2Log(await api.readBotLog(160619757241));
 }
 if(incident.pr===1428){
  if(typeof api.readBotLog!=='function')fail('PAGES_BASELINE_LOG');
  verifyPagesBaseline694Logs(...await Promise.all([160285610179,160286009393].map(id=>api.readBotLog(id))));
 }
 if(incident.pr===1344){
  if(typeof api.readBotLog!=='function')fail('CSS_CHECKPOINT_LOG');
  verifyCssCheckpoint666Log(await api.readBotLog(159287528631));
 }
 if(incident.pr===1332){
  if(typeof api.readBotLog!=='function')fail('RUN_STATUS_LOG');
  verifyRunStatus663Log(await api.readBotLog(158931218784));
 }
 if(incident.pr===1323){
  if(typeof api.readBotLog!=='function')fail('DISPATCH_HOLD_LOG');
  verifyDispatchHold662Log(await api.readBotLog(158666006778));
 }
 if(incident.pr===1308){
  if(typeof api.readBotLog!=='function')fail('MAP_BUDGET_LOG');
  verifyMapBudget656FailureLog(await api.readBotLog(157036114733));
 }
 if(incident.pr===1286){
  if(typeof api.readBotLog!=='function')fail('INVENTORY_LOG');
  verifyInventory649FailureLog(await api.readBotLog(156426148131));
 }
 if(incident.pr===1258){
  if(typeof api.readBotLog!=='function')fail('INVENTORY_LOG');
  verifyInventory634FailureLog(await api.readBotLog(155303946691));
 }
 if(incident.pr===1231){
  if(typeof api.readBotLog!=='function')fail('INVENTORY_LOG');
  verifyInventoryFailureLogs(...await Promise.all([154440755495,154440755583].map(id=>api.readBotLog(id))));
 }
 if(incident.pr===1223){
  if(typeof api.readBotLog!=='function')fail('TARGET_CAPTURE_LOG');
  const log=await api.readBotLog(154134502798);
  if(typeof log!=='string'||Buffer.byteLength(log)>4*1024*1024||log.split(/\r?\n/).filter(l=>l==='2026-12-17T07:44:14.6143397Z MID_INSTALLER_REUSE_CAPTURE_UNVERIFIED').length!==1)fail('TARGET_CAPTURE_LOG');
 }
 if(incident.qualificationOnly){
  if(typeof api.readBotLog!=='function')fail('SIGNER_LOG');
  const log=await api.readBotLog(152653340015);
  if(typeof log!=='string'||Buffer.byteLength(log)>4*1024*1024||log.split(/\r?\n/).filter(l=>l==='2026-12-15T15:26:28.8080674Z MID_INSTALLER_REUSE_ARTIFACT').length!==1)fail('SIGNER_LOG');
 }
 const files=await read(api,'pulls/'+m.pr+'/files?per_page=100');
 validateNativeCandidatePins(m,pr,files,pinned);
 const code=await load(m),dependencies=await nativePhase('collector_import',async()=>({...await code.import('tools/ci/native-repair-admission.mjs'),...await code.import('tools/ci/protected-build-ab.mjs')}));
 const boundaryScope={m,host,synthetic:synthetic.sha,tree:pinned.treeSha,stable:incident.stable};
 const paired=incident.pr===1562?workerOverrideBoundaryProbe(dependencies.observeWorkerOverrideRecovery,boundaryScope):incident.pr===1526?pagesWebProofBoundaryProbe(dependencies.observePagesWebProofRecovery,boundaryScope):incident.pr===1523?logCaptureBoundaryProbe(dependencies.observePagesLogCaptureRecovery,boundaryScope):incident.qualificationOnly?signerBoundaryProbe(dependencies.observeSignerCandidate,boundaryScope):null;
 if(paired)dependencies.qualifyNativeRepair=paired.probe;
 const snapshot={schema:'mid.merge-outcome-snapshot.v1',scope:{schema:'mid.merge-outcome-scope.v1',number:m.pr,headSha:m.headSha,baseSha:m.baseSha,workflowSha:m.baseSha,branch:pr.head.ref,botRunId:m.failedBotRunId,botAttempt:1},syntheticSha:synthetic.sha,treeSha:synthetic.tree.sha,stableSha:incident.stable};
 const download=async id=>{
  if(!Number.isSafeInteger(id)||id<1)fail('ARTIFACT_ID');
  if(!downloads.has(id))downloads.set(id,nativePhase('artifact_download',()=>code.run('gh',['api','--hostname','github.com',repo('actions/artifacts/'+id+'/zip')],{encoding:null,timeout:60000,maxBuffer:40*1024*1024+1,stdio:['ignore','pipe','pipe']})));
  return downloads.get(id);
 };
 const reader=browserRecoveryRead(api,m,incident,synthetic);
 const get=paired?signerPinnedABGet(reader,m.headSha,signerExpected):reader;
 const ab=await nativePhase('full_ab_evidence',async()=>{const ab=await collect({snapshot,dependencies,root:code.dir,get,download,invoke:code.run,stage:'pre_merge',nativeRecovery:true});
 if(ab.schema!=='mid.premerge-ab-admission.v1'||ab.repository!==REPO||ab.repositoryId!==1305110795||ab.stage!=='pre_merge'||ab.applicable!==true||ab.exactPayloadBytesVerified!==true||ab.version!==incident.version||ab.sourceTree!==pinned.treeSha||!Number.isSafeInteger(ab.runId)||ab.runId<1||!Number.isSafeInteger(ab.attempt)||ab.attempt<1||ab.attempt>20||ab.ab?.state!=='FULL_REGRESSION_AB_OBSERVED'||ab.ab.slotsPerArm!==10||!Number.isSafeInteger(ab.ab.testExecutions)||ab.ab.testExecutions<1||ab.snapshot?.treeSha!==pinned.treeSha||ab.snapshot.scope.headSha!==m.headSha||ab.releaseAuthorized!==false||ab.reuseAuthorized!==false)fail('AB');return ab;});
 const pairedProof=paired?{...paired.finish(),supersededRuns:ab.supersededRuns.map(r=>[r.runId,r.attempt]).sort((a,b)=>a[0]-b[0])}:null;
 if(pairedProof&&(pairedProof.supersededRuns.length>7||new Set(pairedProof.supersededRuns.map(x=>x[0])).size!==pairedProof.supersededRuns.length||pairedProof.supersededRuns.some(x=>x.some(n=>!Number.isSafeInteger(n)||n<1))))fail(incident.pr===1562?'WORKER_OVERRIDE_AB_INVENTORY':incident.pr===1526?'PAGES_WEB_PROOF_AB_INVENTORY':incident.pr===1523?'LOG_CAPTURE_AB_INVENTORY':'SIGNER_AB_INVENTORY');
 const signerProof=incident.qualificationOnly?pairedProof:null,logCaptureProof=incident.pr===1523?pairedProof:null,pagesWebProof=incident.pr===1526?pairedProof:null,workerOverrideProof=incident.pr===1562?pairedProof:null;
 if(incident.pr===1207||signerProof){
  const [run,jobs]=await Promise.all([read(api,'actions/runs/'+ab.runId),read(api,'actions/runs/'+ab.runId+'/attempts/'+ab.attempt+'/jobs?per_page=100')]);
  if(run.id!==ab.runId||run.run_attempt!==ab.attempt||run.head_sha!==m.headSha||run.status!=='completed'||run.conclusion!=='success')fail('BROWSER_ISOLATION');
  verifyBrowserIsolationNativeAB(jobs,{runId:ab.runId,attempt:ab.attempt,headSha:m.headSha});
 }
 return {kind:'verified-native-predeploy',stableSha:incident.stable,headSha:m.headSha,treeSha:pinned.treeSha,sourceRunId:m.sourceRunId,abRunId:ab.runId,abAttempt:ab.attempt,sourceTree:ab.sourceTree,rootSha:host.rootSha,...(signerProof?{signerProof}:{}),...(logCaptureProof?{logCaptureProof}:{}),...(pagesWebProof?{pagesWebProof}:{}),...(workerOverrideProof?{workerOverrideProof}:{})};
}
export async function reserveNativeSource(api,m,host,token,{load=candidate}={}){
 requireSignerPinBeforeMutation(m);
 const incident=workerContext(m);if(!incident)fail('CONTEXT');
 const code=await load(m),{acquireAtomicClaim,githubClaimTransport}=await code.import('tools/ci/cd-atomic-claim.mjs');
 const transport=githubClaimTransport({token,baseSha:m.baseSha});
 const scope={kind:'source-merge',pr:m.pr,version:incident.baseVersion,epochSha:m.baseSha,baseSha:m.baseSha,headSha:m.headSha,round:0};
 const result=await acquireAtomicClaim({scope,owner:'native-recovery-source:'+host.runId+':1',...transport});
 if(result.acquired!==true)fail('SOURCE_RESERVATION');
 return result;
}
export async function dispatchNativeRecovery(api,m,host,mergeSha,token,{load=candidate,pinned=pins(m),receiptDir=process.env.RUNNER_TEMP,expectedSourceAttempt}={}){
 requireSignerPinBeforeMutation(m);
 const incident=workerContext(m);if(!incident)fail('CONTEXT');
 const code=await load(m),{dispatchNativeInstallerOnce}=await code.import('tools/ci/native-installer-dispatch.mjs'),{acquireAtomicClaim,githubClaimTransport}=await code.import('tools/ci/cd-atomic-claim.mjs');
 const source=await read(api,'actions/runs/'+m.sourceRunId);
 if(source.id!==m.sourceRunId||source.head_sha!==m.headSha||source.status!=='completed'||source.conclusion!=='success'||!Number.isSafeInteger(source.run_attempt)||source.run_attempt<1||source.run_attempt>20||source.run_attempt!==expectedSourceAttempt)fail('SOURCE_ATTEMPT');
 const merge=await read(api,'git/commits/'+mergeSha);
 if(merge.parents?.length!==1||merge.parents[0].sha!==m.baseSha||merge.tree?.sha!==pinned.treeSha)fail('MERGE_TREE');
 // The canonical projection is computed from the independently fetched, actual
 // merge object, never from an alias for the previous Stable or old ZIP.
 code.git('fetch','--no-tags','--depth=1','origin',mergeSha);
 const projection=JSON.parse(code.run('python3',['-I','-B','-c','import json,sys;sys.path.insert(0,sys.argv[1]);from git_tree_source import source_identity;print(json.dumps(source_identity(sys.argv[2],sys.argv[3])))',join(code.dir,'tools/ci/git-native-shadow'),code.dir,mergeSha],{encoding:'utf8',timeout:30000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']}));
 // workflowSha retains the production Source/claim epoch at actual PR base.
 // The separate recovery.rootSha binds the observed maintenance publisher HEAD;
 // its run, approval and signed claim owner are independently authenticated.
 const identity={schema:'mid.release-identity.v2',repository:REPO,repositoryId:1305110795,version:incident.version,pr:m.pr,baseSha:m.baseSha,headSha:m.headSha,mergeSha,mergeTreeSha:merge.tree.sha,workflowSha:m.baseSha,sourceRunId:m.sourceRunId,sourceAttempt:source.run_attempt,transport:{kind:'git-tree-v2',eventSha:mergeSha,projection:'mid.prebuild-source.v1',sourceInventorySha256:projection.sourceInventorySha256,sourcePaths:projection.sourcePaths,recovery:{stableSha:incident.stable,predecessorRunId:incident.predecessor??incident.installer,rootRunId:host.runId,rootSha:host.rootSha,failedBotRunId:m.failedBotRunId}}};
 const transport=githubClaimTransport({token,baseSha:mergeSha});
 const receipt=await dispatchNativeInstallerOnce({identity,branch:incident.branch,publisherRunId:host.runId,publisherAttempt:1,get:p=>api('GET',repo(p)),post:(p,b)=>api('POST',repo(p),b),acquire:(scope,owner)=>acquireAtomicClaim({scope,owner,...transport}),verifyClaim:async c=>{const verifier=githubClaimTransport({token,baseSha:mergeSha});await verifier.verifyPolicy();const r=await verifier.readRef(c.ref);if(r.ref!==c.ref||r.object?.type!=='commit'||r.object.sha!==c.commitSha)fail('DISPATCH_CLAIM');},recordReceipt:async r=>{const {writeFile}=await import('node:fs/promises');await writeFile(join(receiptDir,'mid-native-recovery-dispatch.json'),JSON.stringify(r,null,2)+'\n',{flag:'wx',mode:0o600});},pause:n=>new Promise(r=>setTimeout(r,n*1000))});
 return receipt;
}

export function verifyQualificationCheckout(m,pr,files,pinned,workspace){
 validateNativeCandidatePins(m,pr,files,pinned);
 for(const f of pinned.files){const path=resolve(workspace,f.path);if(!path.startsWith(resolve(workspace)+'/')||!lstatSync(path).isFile())fail('QA_PATH');const bytes=readFileSync(path),hash=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');if(hash!==f.sha)fail('QA_BLOB');}
 return {qualificationOnly:true,releaseAuthorized:false,writeAuthorized:false,pinnedHeadSha:pinned.headSha,pinnedTreeSha:pinned.treeSha,fileBlobsVerified:true};
}
async function qualificationCli(env=process.env){
 const m={operation:'recover',pr:Number(env.PR_NUMBER),headSha:env.PR_HEAD,baseSha:env.PR_BASE};
 if(env.GITHUB_REPOSITORY!==REPO||env.GITHUB_REPOSITORY_ID!=='1305110795'||env.GITHUB_EVENT_NAME!=='pull_request'||env.HEAD_REPO!==REPO||!workerContext(m)||!sha(env.PR_HEAD)||!sha(env.MID_RECOVERY_ROOT_SHA))fail('QA_HOST');
 const get=p=>JSON.parse(execFileSync('gh',['api','--hostname','github.com','--method','GET',repo(p)],{encoding:'utf8',timeout:20000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']}));
 const root=await get('branches/chatgpt/v0.9.85.562-protected-recovery'),rule=await get('rulesets/28641040');
 if(root.name!=='chatgpt/v0.9.85.562-protected-recovery'||root.protected!==true||root.commit?.sha!==env.MID_RECOVERY_ROOT_SHA||rule.id!==28641040||rule.name!=='MID Protected Recovery Root'||rule.enforcement!=='active'||rule.target!=='branch'||rule.source!==REPO||rule.source_type!=='Repository'||JSON.stringify(rule.conditions?.ref_name)!==JSON.stringify({exclude:[],include:['refs/heads/chatgpt/v0.9.85.562-protected-recovery']})||JSON.stringify(rule.rules?.map(r=>r.type).sort())!==JSON.stringify(['deletion','non_fast_forward','update'])||(Object.hasOwn(rule,'bypass_actors')&&JSON.stringify(rule.bypass_actors)!==JSON.stringify([{actor_id:75040651,actor_type:'User',bypass_mode:'always'}]))||!['2026-12-03T08:36:14.553Z','2026-12-03T09:36:14.553+01:00'].includes(rule.created_at)||!['2026-12-03T08:36:14.597Z','2026-12-03T09:36:14.597+01:00'].includes(rule.updated_at))fail('QA_ROOT_POLICY');
 const p=pins(m),pr=await get('pulls/'+m.pr),files=await get('pulls/'+m.pr+'/files?per_page=100');
 // This is QA admission only: the existing owner root's privileged preflight
 // still requires actual non-Draft Source, reviews, full A/B and native approval.
 const report=verifyQualificationCheckout(m,{...pr,draft:false},files,p,process.cwd());
 const after=await get('branches/chatgpt/v0.9.85.562-protected-recovery');if(after.commit?.sha!==env.MID_RECOVERY_ROOT_SHA||after.protected!==true)fail('QA_ROOT_DRIFT');console.log(JSON.stringify(report));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 if(process.argv[2]!=='qa-admission')throw Error('MID_RECOVERY_WORKER_QA_MODE');
 qualificationCli().catch(e=>{console.error(/^MID_RECOVERY_WORKER_[A-Z_]+$/.test(e?.message??'')?e.message:'MID_RECOVERY_WORKER_QA_UNVERIFIED');process.exitCode=1;});
}
