// Pure preparation: emits a reviewable patch, never commits or dispatches.
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
export function prepareConsumers(workflow,r){
 if(r?.schema!=='mid.ab-system-image.v1'||r.qualified!==true||r.signatureVerified!==true||r.registryPullVerified!==true||r.applicationBuildReused!==false||r.releaseAuthorized!==false||r.node!=='v22.23.5'||r.playwright!=='1.56.1'||r.architecture!=='linux/amd64'||!/^ghcr\.io\/meteomartini\/mid-ab-system@sha256:[a-f0-9]{64}$/.test(r.image)||!/^[a-f0-9]{40}$/.test(r.rootSha)||!Number.isSafeInteger(r.runId)||r.runId<=0)throw Error('Unqualified image receipt');
 const old='ubuntu@sha256:261d8cb462e9e7dba34577fd5e443220b1d9cc650157958bbab4523a5c5124e2';
 if(workflow.split('image: '+old).length!==5||workflow.split('MID_BUILD_CONTAINER_IMAGE: '+old).length!==5)throw Error('Consumer drift');
 let out=workflow.replaceAll('image: '+old,'image: '+r.image+'\n      credentials:\n        username: ${{ github.actor }}\n        password: ${{ github.token }}').replaceAll('MID_BUILD_CONTAINER_IMAGE: '+old,'MID_BUILD_CONTAINER_IMAGE: '+r.image);
 out=out.replace('permissions:\n  contents: read','permissions:\n  contents: read\n  packages: read');
 const bootstrap=/      - name: Identische Container-Systemabhängigkeiten bereitstellen\n[\s\S]*?(?=      - name:)/g;
 if([...out.matchAll(bootstrap)].length!==4)throw Error('Bootstrap drift');
 out=out.replace(bootstrap,`      - name: Qualifizierte Container-Systembasis prüfen\n        shell: bash\n        run: |\n          set -euo pipefail\n          test "$RUNNER_TEMP" = "$MID_AB_TEMP"\n          test "$(node --version)" = v22.23.5\n          command -v git jq rsync python3\n`);
 const install=/      - name: Identische gepinnte Chromium-\/WebKit-Systembibliotheken installieren\n        run: npm exec --yes --package=playwright@1\.56\.1 -- playwright install-deps chromium webkit\n/g;
 if([...out.matchAll(install)].length!==4)throw Error('Browser dependency drift');out=out.replace(install,'');
 // Independent source install/builds, matrix/jobs, deadlines and QA remain byte-identical.
 const deadlines=s=>[...s.matchAll(/timeout-minutes: \d+/g)].map(x=>x[0]);
 if(JSON.stringify(deadlines(out))!==JSON.stringify(deadlines(workflow))||[...out.slice(out.indexOf('jobs:')).matchAll(/^  [a-z_]+:/gm)].map(x=>x[0]).join()!==[...workflow.slice(workflow.indexOf('jobs:')).matchAll(/^  [a-z_]+:/gm)].map(x=>x[0]).join())throw Error('Gate drift');
 return out;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [receipt,input,output]=process.argv.slice(2);if(!receipt||!input||!output)throw Error('receipt input output required');
 await writeFile(output,prepareConsumers(await readFile(input,'utf8'),JSON.parse(await readFile(receipt,'utf8'))),{flag:'wx'});
}
