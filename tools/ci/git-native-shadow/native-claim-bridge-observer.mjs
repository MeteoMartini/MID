// Q3g preparation only: read-only historical cross-transport observation.
// This module cannot reserve, publish, dispatch, retry, sign or grant authority.
// The protected host must independently authenticate the GET adapter and policy.
import {isDeepStrictEqual} from 'node:util';
import {createHash} from 'node:crypto';

const SHA = /^[a-f0-9]{40}$/;
const CLAIM = /^refs\/tags\/mid-cd-claims\/installer-dispatch\/[a-f0-9]{64}$/;
const INSTALLER = 315863138;
const INSTALLER_PATH = '.github/workflows/install-mid.yml';
const canonicalMergeRef = mergeSha => 'refs/tags/mid-cd-claims/installer-dispatch/'+createHash('sha256').update(JSON.stringify([1305110795,INSTALLER,mergeSha])).digest('hex');
const id = value => Number.isSafeInteger(value) && value > 0;
const sha = value => typeof value === 'string' && SHA.test(value);
const version = value => typeof value === 'string' && /^(?:0|20\d\d)(?:\.(?:0|[1-9]\d*)){3}$/.test(value) && value.split('.').every(p => Number.isSafeInteger(Number(p)));
const older = (a,b) => {const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<4;i++){if(x[i]!==y[i])return x[i]<y[i];}return false;};
const hold = (state, details={}) => Object.freeze({schema:'mid.native-claim-bridge-observation.v1',state,...details,diagnosticOnly:true,releaseAuthorized:false,writeAuthorized:false,replayAuthorized:false,claimAuthorized:false,reuseAuthorized:false,signatureVerified:false});

// Read both native namespaces; a genuine 404 is not a permission to dispatch.
export async function readMergeSlot({mergeSha,canonicalRef,get}={}) {
  if(!sha(mergeSha)||typeof canonicalRef!=='string'||!CLAIM.test(canonicalRef)||canonicalRef!==canonicalMergeRef(mergeSha)||typeof get!=='function')return hold('HOLD_INVALID_INPUT');
  try {
    const [ref,runs]=await Promise.all([
      get('git/ref/'+canonicalRef.slice(5)),
      get('actions/runs?head_sha='+mergeSha+'&per_page=100')]);
    if(ref?.status===200 && ref.data?.ref===canonicalRef && ref.data.object?.type==='commit' && sha(ref.data.object.sha))return hold('HOLD_CANONICAL_SLOT_OCCUPIED');
    if(ref?.status!==404 || ref.data?.message!=='Not Found' || String(ref.data.status)!=='404' || Object.hasOwn(ref.data,'ref') || Object.hasOwn(ref.data,'object'))return hold('HOLD_CANONICAL_REF_UNVERIFIED');
    const inv=runs?.data,rows=inv?.workflow_runs;
    if(runs?.status!==200 || !Number.isSafeInteger(inv?.total_count) || inv.total_count<0 || inv.total_count>=100 || !Array.isArray(rows) || rows.length!==inv.total_count || rows.some(r=>!id(r?.id)||r.head_sha!==mergeSha||!id(r.workflow_id)||typeof r.path!=='string'||!r.path.startsWith('.github/workflows/')||!id(r.run_attempt)||typeof r.status!=='string'||typeof r.event!=='string') || new Set(rows.map(r=>r.id)).size!==rows.length)return hold('HOLD_MERGE_INVENTORY_UNVERIFIED');
    if(rows.some(r=>r.workflow_id===INSTALLER||r.path===INSTALLER_PATH))return hold('HOLD_MERGE_INSTALLER_PRESENT');
    const inventory=Object.freeze(rows.map(r=>Object.freeze([r.id,r.workflow_id,r.path,r.event,r.run_attempt,r.status,r.conclusion??null])).sort((a,b)=>a[0]-b[0]));
    return hold('MERGE_SLOT_EMPTY_OBSERVED',{mergeSha,canonicalRef,inventory});
  }catch{return hold('HOLD_READ_FAILED');}
}

// Delegate every existing legacy lineage/claim/gate check to the promoted code.
// This only recognizes an already-published release: never qualifies a new slot.
export async function observeHistoricalClaimBridge({stableSha,releaseVersion,legacyScope,sourceRunId,publisherRunId,publisherAttempt,sourceHead,branch,claimCommitSha,originalReceipt=null,get,verifyPolicy}={}) {
  if(!sha(stableSha)||!version(releaseVersion)||typeof get!=='function'||typeof verifyPolicy!=='function')return hold('HOLD_INVALID_INPUT');
  try {
    const {claimIdentity}=await import('../cd-atomic-claim.mjs');
    const {observeInstallerDispatch}=await import('../mid-installer-dispatch.mjs');
    const {collectClosedPredecessor,publishedCatalogue}=await import('../release-reservation-observation.mjs');
    const {inspectInstallerJobObservation}=await import('../release-chain-integrity.mjs');
    const old=claimIdentity(legacyScope),scope=old.scope;
    if(scope.kind!=='installer-dispatch'||!older(scope.version,releaseVersion)||new Set([scope.epochSha,scope.baseSha,scope.headSha,stableSha]).size!==4)return hold('HOLD_LEGACY_SCOPE');
    const canonical=claimIdentity({...scope,baseSha:scope.epochSha,headSha:scope.baseSha});
    if(old.ref===canonical.ref)return hold('HOLD_NAMESPACE_ALIAS');
    const checkedPolicy=async()=>{if(await verifyPolicy()!==true)throw Error('MID_BRIDGE_POLICY_UNVERIFIED');return true;};
    const read=async path=>{const r=await get(path);if(r?.status!==200)throw Error('MID_BRIDGE_READ_UNVERIFIED');return r.data;};
    const refs=async()=>{
      const [main,stable,release,tag]=await Promise.all(['branches/main','branches/mid-stable','releases/latest','git/ref/tags/v'+releaseVersion].map(read));
      if(main?.name!=='main'||stable?.name!=='mid-stable'||main.protected!==true||stable.protected!==true||main.commit?.sha!==stableSha||stable.commit?.sha!==stableSha||!publishedCatalogue(release,tag,stableSha,releaseVersion))throw Error('MID_BRIDGE_REF_DRIFT');
      return [main.commit.sha,stable.commit.sha,release.id,release.published_at,tag.object.sha];
    };
    await checkedPolicy();
    const beforeRefs=await refs();
    const before=await readMergeSlot({mergeSha:scope.baseSha,canonicalRef:canonical.ref,get});
    if(before.state!=='MERGE_SLOT_EMPTY_OBSERVED')return before;
    const closed=await collectClosedPredecessor({baseSha:stableSha,version:releaseVersion,get:read,inspectInstaller:inspectInstallerJobObservation});
    if(closed.state!=='PREDECESSOR_CATALOG_CLOSURE_OBSERVED'||closed.packageSha!==scope.headSha)return hold('HOLD_LEGACY_CLOSURE_UNVERIFIED');
    const observed=await observeInstallerDispatch({scope,sourceRunId,publisherRunId,publisherAttempt,sourceHead,branch,get,verifyPolicy:checkedPolicy,claimCommitSha,originalReceipt});
    if(observed.state!=='OBSERVED_INSTALLER_RUN_ONLY'||observed.runId!==closed.installerRunId||observed.packageSha!==scope.headSha||observed.claimRef!==old.ref||observed.claimCommitSha!==claimCommitSha)return hold('HOLD_LEGACY_DISPATCH_UNVERIFIED');
    const after=await readMergeSlot({mergeSha:scope.baseSha,canonicalRef:canonical.ref,get});
    if(after.state!=='MERGE_SLOT_EMPTY_OBSERVED'||!isDeepStrictEqual(before,after)||!isDeepStrictEqual(beforeRefs,await refs()))return hold('HOLD_BRIDGE_DRIFT');
    await checkedPolicy();
    return hold('HOLD_ALREADY_DISPATCHED_ACROSS_TRANSPORTS',{stableSha,releaseVersion,mergeSha:scope.baseSha,legacyPackageSha:scope.headSha,legacyClaimRef:old.ref,canonicalClaimRef:canonical.ref,claimCommitSha,installerRunId:closed.installerRunId,installerAttempt:closed.installerAttempt,legacyReceiptMatched:observed.receiptMatched===true});
  }catch{return hold('HOLD_LEGACY_BRIDGE_UNVERIFIED');}
}
