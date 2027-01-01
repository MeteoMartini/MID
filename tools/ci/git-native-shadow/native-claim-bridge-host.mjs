// Protected, GET-only Q3g historical observation. No claim/dispatch or signing API.
import {isDeepStrictEqual} from 'node:util';
import {pathToFileURL} from 'node:url';
import {claimPolicyMatchesSnapshot} from '../cd-atomic-claim.mjs';
import {collectPublisherBoundSource,isTrustedAttestedBranch} from '../protected-source-attestation.mjs';
import {createHistoricalBridgeBootstrapGet,createHistoricalBridgeGet,createHistoricalBridgePolicyGet,packageVersion,verifyMergedInstallerPR} from '../mid-installer-dispatch.mjs';
import {publishedCatalogue} from '../release-reservation-observation.mjs';
import {observeHistoricalClaimBridge} from './native-claim-bridge-observer.mjs';
import {readNativeProbeIntent,bindNativeProbe,assertProbeRunInventory} from './promotion-probe-intent.mjs';
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const pos=x=>Number.isSafeInteger(x)&&x>0;
const own=x=>x?.id===1305110795&&x.full_name==='MeteoMartini/MID';
const deny={diagnosticOnly:true,releaseAuthorized:false,writeAuthorized:false,replayAuthorized:false,claimAuthorized:false,reuseAuthorized:false,signatureVerified:false,productionChainVerified:false,originalReceiptDownloaded:false};
const out=(state,extra={})=>Object.freeze({schema:'mid.native-claim-bridge-host.v1',state,...extra,...deny});
const fail=()=>{throw Error('MID_NATIVE_BRIDGE_HOST_UNVERIFIED')};
const read=async(get,path)=>{const r=await get(path);if(r?.status!==200)fail();return r.data;};
export async function observeCurrentClaimBridge({stableSha,releaseVersion,request,getBootstrap,getBridge,getPolicy}={}){
 if(!sha(stableSha)||typeof releaseVersion!=='string'||!/^(?:0|20\d\d)(?:\.(?:0|[1-9]\d*)){3}$/.test(releaseVersion)||!releaseVersion.split('.').every(p=>Number.isSafeInteger(Number(p)))||!pos(request?.runId)||!pos(request?.prNumber)||typeof getBootstrap!=='function'||typeof getBridge!=='function'||typeof getPolicy!=='function')return out('HOLD_INVALID_INPUT');
 if(request.trigger?.schema==='mid.protected-promotion-trigger.v2'||request.trigger?.releaseIdentity!==undefined)return out('HOLD_HISTORICAL_LEGACY_ONLY');
 const get=path=>read(getBootstrap,path);
 const verifyPolicy=async()=>claimPolicyMatchesSnapshot(await read(getPolicy,'rulesets/28565059'),await read(getPolicy,'rulesets/28564924'));
 const bootstrap=async()=>{
  const [main,stable,release,tag]=await Promise.all(['branches/main','branches/mid-stable','releases/latest','git/ref/tags/v'+releaseVersion].map(get));
  if(main?.name!=='main'||stable?.name!=='mid-stable'||main.protected!==true||stable.protected!==true||main.commit?.sha!==stableSha||stable.commit?.sha!==stableSha||!publishedCatalogue(release,tag,stableSha,releaseVersion))fail();
  const stableCommit=await get('git/commits/'+stableSha);
  const pkg=stableCommit?.parents?.[0]?.sha;
  if(stableCommit?.sha!==stableSha||stableCommit.parents?.length!==1||!sha(pkg)||pkg===stableSha)fail();
  const packageCommit=await get('git/commits/'+pkg),merge=packageCommit?.parents?.[0]?.sha;
  if(packageCommit?.sha!==pkg||packageCommit.parents?.length!==1||!sha(merge)||new Set([stableSha,pkg,merge]).size!==3)fail();
  const pr=await get('pulls/'+request.prNumber);
  if(!sha(pr?.base?.sha)||!sha(pr?.head?.sha)||!isTrustedAttestedBranch(pr?.head?.ref,pr)||!own(pr.head?.repo)||!own(pr.base?.repo))fail();
  verifyMergedInstallerPR(pr,{prNumber:request.prNumber,merge,sourceHead:pr.head.sha,branch:pr.head.ref,workflow:pr.base.sha});
  if(request.trigger!==null&&(request.trigger?.stableSha!==stableSha||request.trigger?.packageSha!==pkg||request.originalBaseSha!==pr.base.sha||request.mergeSha!==merge||request.sourceSha!==pr.head.sha))fail();
  const epochVersion=packageVersion(await getBootstrap('contents/package.json?ref='+pr.base.sha));
  const bound=await collectPublisherBoundSource({pr,packageSha:pkg,get});
  const source=await get('actions/runs/'+bound.sourceRunId);
  if(!pos(source?.run_attempt)||request.sourceAttempt!==undefined&&source.run_attempt!==request.sourceAttempt||request.trigger!==null&&source.run_attempt!==request.trigger?.sourceAttempt)fail();
  if(bound.sourceRunId!==request.runId||!sha(bound.dispatchClaimSha)||!sha(bound.sourceClaimSha))fail();
  return {stableSha,releaseVersion,sourceAttempt:source.run_attempt,legacyScope:{kind:'installer-dispatch',pr:request.prNumber,version:epochVersion,epochSha:pr.base.sha,baseSha:merge,headSha:pkg,round:0},sourceRunId:bound.sourceRunId,publisherRunId:bound.publisherRunId,publisherAttempt:bound.publisherAttempt,sourceHead:pr.head.sha,branch:pr.head.ref,claimCommitSha:bound.dispatchClaimSha,sourceClaimSha:bound.sourceClaimSha,sourceClaimedAt:bound.sourceClaimedAt,mergedAt:pr.merged_at,catalogue:[release.id,release.published_at,tag.object.sha]};
 };
 try{
  const before=await bootstrap();
  const observed=await observeHistoricalClaimBridge({...before,get:getBridge,verifyPolicy,originalReceipt:null});
  if(observed.state!=='HOLD_ALREADY_DISPATCHED_ACROSS_TRANSPORTS')return out(observed.state);
  if(observed.stableSha!==stableSha||observed.legacyPackageSha!==before.legacyScope.headSha||observed.claimCommitSha!==before.claimCommitSha||observed.legacyReceiptMatched!==false||request.trigger!==null&&(observed.installerRunId!==request.trigger?.installerRunId||observed.installerAttempt!==request.trigger?.installerAttempt))return out('HOLD_BRIDGE_IDENTITY');
  if(!isDeepStrictEqual(before,await bootstrap()))return out('HOLD_BRIDGE_HOST_DRIFT');
  return out(observed.state,{stableSha,releaseVersion,mergeSha:observed.mergeSha,legacyPackageSha:observed.legacyPackageSha,legacyClaimRef:observed.legacyClaimRef,canonicalClaimRef:observed.canonicalClaimRef,claimCommitSha:observed.claimCommitSha,sourceClaimSha:before.sourceClaimSha,installerRunId:observed.installerRunId,installerAttempt:observed.installerAttempt,sourceRunId:before.sourceRunId,sourcePrNumber:request.prNumber,bootstrapReadbackVerified:true,legacyReceiptMatched:false});
 }catch{return out('HOLD_BRIDGE_HOST_UNVERIFIED');}
}
async function main(){
 const env=process.env,{intent,version}=readNativeProbeIntent(env);
 if(!intent.bridge)fail();
 const getBootstrap=createHistoricalBridgeBootstrapGet(env),getBridge=createHistoricalBridgeGet(env),getPolicy=createHistoricalBridgePolicyGet(env);
 // The host-level inventory is a separate, bounded read-only adapter.
 const getInventory=createHistoricalBridgeGet(env);
 const request=await bindNativeProbe(intent,env,p=>read(getInventory,p));
 const result=await observeCurrentClaimBridge({stableSha:env.GITHUB_SHA,releaseVersion:version,request,getBootstrap,getBridge,getPolicy});
 if(intent.automatic)assertProbeRunInventory(await read(getInventory,'actions/runs?head_sha='+env.GITHUB_SHA+'&per_page=100'),env);
 console.log('MID_NATIVE_CLAIM_BRIDGE_HOST '+JSON.stringify(result));
 if(result.state!=='HOLD_ALREADY_DISPATCHED_ACROSS_TRANSPORTS')fail();
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)main().catch(()=>{console.error('MID_NATIVE_BRIDGE_HOST_UNVERIFIED');process.exitCode=1;});
