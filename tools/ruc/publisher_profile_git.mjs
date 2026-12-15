// Node-only Git object collection; no trust from self-declared profile hashes.
import {execFileSync} from 'node:child_process';
import {independentPublisherProfile,verifyIndependentPublisherProfile} from './independent_fast_oidc.mjs';

export async function collectPublisherGitProfile({repo='.',sha}={}){
 if(!/^[a-f0-9]{40}$/.test(sha??''))throw Error('Publisher commit identity');
 const git=(...args)=>execFileSync('git',args,{cwd:repo,timeout:10000,maxBuffer:16384});
 if(git('rev-parse','HEAD').toString('ascii').trim()!==sha)throw Error('Publisher checkout differs');
 const commit=git('cat-file','commit',sha),root=git('cat-file','tree',sha+'^{tree}');
 const publisherProfile={schema:'mid.data.publisher-profile.v1',commit:commit.toString('base64'),root:root.toString('base64')};
 const publisherProfileSha256=await independentPublisherProfile(root);
 if(await verifyIndependentPublisherProfile(publisherProfile,sha,[publisherProfileSha256])!==publisherProfileSha256)throw Error('Publisher Git object binding');
 return {publisherProfile,publisherProfileSha256};
}
