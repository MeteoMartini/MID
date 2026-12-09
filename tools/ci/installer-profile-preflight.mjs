// Read-only, immutable-tree admission using the dispatcher's INSTALLED registry.
// Candidate code is never loaded. This cannot authorize a merge or a dispatch.
import {installerInertJobNames} from './mid-installer-dispatch.mjs';
const SHA=/^[a-f0-9]{40}$/;
const stop=reason=>Object.freeze({ok:false,reason:'INSTALLER_PROFILE_'+reason,mergeAuthorized:false,releaseAuthorized:false});
export async function observeInstallerProfile({headSha,read}={}){
 if(!SHA.test(headSha??'')||typeof read!=='function')return stop('INPUT');
 try{
  const commit=await read('git/commits/'+headSha);
  if(commit?.sha!==headSha||!SHA.test(commit?.tree?.sha??''))return stop('COMMIT');
  let treeSha=commit.tree.sha;
  for(const [path,mode,type] of [['.github','040000','tree'],['workflows','040000','tree'],['install-mid.yml','100644','blob']]){
   const tree=await read('git/trees/'+treeSha);
   if(tree?.sha!==treeSha||tree.truncated!==false||!Array.isArray(tree.tree)||tree.tree.length>10000)return stop('TREE');
   const entries=tree.tree.filter(e=>e?.path===path);
   if(entries.length!==1||entries[0].mode!==mode||entries[0].type!==type||!SHA.test(entries[0].sha??''))return stop('PATH');
   treeSha=entries[0].sha;
  }
  if(installerInertJobNames(treeSha)===null)return stop('UNRECOGNIZED');
  return Object.freeze({ok:true,headSha,workflowBlobSha:treeSha,mergeAuthorized:false,releaseAuthorized:false});
 }catch{return stop('UNAVAILABLE')}
}
