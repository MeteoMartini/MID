import {readRegularFileSync} from '../../scripts/lib/regular-file.mjs';
// A failed single merge request produces only fixed codes; no raw CLI output,
// credential, URL or provider text leaves this diagnostic. Never grants retry.
import {lstatSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
export function mergeFailureDiagnostic(stderr){
 const text=typeof stderr==='string'&&Buffer.byteLength(stderr)<=8192?stderr:'';
 const match=/\bHTTP (401|403|404|405|409|422)\b/.exec(text);
 const workflow=/refusing to allow.*(?:create|update).*workflow|workflows? permission/i.test(text);
 return {schema:'mid.merge-failure-diagnostic.v1',httpStatus:match?Number(match[1]):null,reason:workflow?'WORKFLOW_PERMISSION':match?'HTTP_REJECTED':'UNCONFIRMED',retryAuthorized:false};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 let text='';try{const p=process.argv[2],s=lstatSync(p);if(s.isFile()&&!s.isSymbolicLink()&&s.size<=8192)text=readRegularFileSync(p,{max:8192,expected:s}).toString('utf8')}catch{}
 console.error(JSON.stringify(mergeFailureDiagnostic(text)));
}
