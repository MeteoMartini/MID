import {createHash} from 'node:crypto';
import {draftArtifactName} from './actions-artifact-shadow.mjs';
const A='a'.repeat(40),B='b'.repeat(40);
export function fixture(mode='git-tree-v2',kind='payload'){
  const repository='MeteoMartini/MID',repositoryId=1305110795;
  const context={repository,repositoryId,workflowId:370984997,runId:15,attempt:2,apiHead:A,candidateHead:A,candidateBase:B,headBranch:'chatgpt/v0.9.85.599-git-native-release-shadow',pr:1149};
  const name=draftArtifactName(context,mode,kind),archive=Buffer.from(mode+':'+kind),digest=createHash('sha256').update(archive).digest('hex');
  const rr={id:repositoryId,full_name:repository};
  const run={id:15,run_attempt:2,workflow_id:370984997,head_sha:A,head_branch:context.headBranch,event:'pull_request',path:'.github/workflows/unit-coverage.yml',repository:rr,head_repository:rr,status:'in_progress',conclusion:null,pull_requests:[{number:1149,head:{sha:A,ref:context.headBranch,repo:rr},base:{sha:B,ref:'main',repo:rr}}]};
  const uploadNumber=mode==='legacy-zip-v1'?(kind==='subject'?10:11):(kind==='subject'?12:13);
  const job={id:11,run_id:15,run_attempt:2,head_sha:A,name:'MID Draft · gezielte Regressionen',status:'completed',conclusion:'success',steps:[{name:'Git-native Shadow '+mode+' '+kind+' upload',number:uploadNumber,status:'completed',conclusion:'success',started_at:'2026-12-10T18:00:00Z',completed_at:'2026-12-10T18:00:01Z'}]};
  const artifact={id:19,name,digest:'sha256:'+digest,expired:false,size_in_bytes:archive.length,created_at:'2026-12-10T18:00:01Z',expires_at:'2026-12-11T18:00:01Z',workflow_run:{id:15,repository_id:repositoryId,head_repository_id:repositoryId,head_sha:A,head_branch:context.headBranch}};
  return {context,mode,kind,receipt:{id:19,name,digest},run,attempt:structuredClone(run),jobs:{total_count:1,jobs:[job]},artifacts:{total_count:1,artifacts:[artifact]},archive,now:Date.parse('2026-12-10T18:00:02Z')};
}
