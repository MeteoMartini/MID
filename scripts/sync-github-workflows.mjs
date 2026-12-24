import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const modulePath=fileURLToPath(import.meta.url);
const defaultRoot=path.resolve(path.dirname(modulePath),'..');

const CHECKOUT_V7_SHA='3d3c42e5aac5ba805825da76410c181273ba90b1';
const SETUP_NODE_V7_SHA='8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce';
const UPLOAD_ARTIFACT_V7_SHA='cf430e030ddbb5b0abf93d22962f4752f3646cd9';
const DOWNLOAD_ARTIFACT_V8_SHA='9000827ccba6bdab643e8b6fd33ac0654aef8333';
const SETUP_PYTHON_V7_SHA='6d4fd22b20465ccc0f7354476588e8df7c9ca0e0';
const CODEQL_V4_SHA='536ab0cf61cdc964bbc218ac93b5274e7c297b2c';
const DEPLOY_PAGES_V5_SHA='368f82528645a54fb793d4d04e342629a3f51346';
function pinApprovedActions(source){
 return source
  .replace(/actions\/checkout@[^\s#]+(?:\s*#\s*v[^\n]*)?/g,`actions/checkout@${CHECKOUT_V7_SHA} # v7.0.1`)
  .replace(/actions\/setup-node@[^\s#]+(?:\s*#\s*v[^\n]*)?/g,`actions/setup-node@${SETUP_NODE_V7_SHA} # v7.2.0`)
  .replace(/actions\/upload-artifact@[^\s#]+(?:\s*#\s*v[^\n]*)?/g,`actions/upload-artifact@${UPLOAD_ARTIFACT_V7_SHA} # v7.0.2`)
  .replace(/actions\/download-artifact@[^\s#]+(?:\s*#\s*v[^\n]*)?/g,`actions/download-artifact@${DOWNLOAD_ARTIFACT_V8_SHA} # v8.0.2`)
  .replace(/actions\/setup-python@[^\s#]+(?:\s*#\s*v[^\n]*)?/g,`actions/setup-python@${SETUP_PYTHON_V7_SHA} # v7.1.0`)
  .replace(/github\/codeql-action\/(init|analyze)@[^\s#]+(?:\s*#\s*v[^\n]*)?/g,(_match,action)=>`github/codeql-action/${action}@${CODEQL_V4_SHA} # v4.39.7`)
  .replace(/actions\/deploy-pages@[^\s#]+(?:\s*#\s*v[^\n]*)?/g,`actions/deploy-pages@${DEPLOY_PAGES_V5_SHA} # v5.0.1`);
}


export const managedFiles=[
 ['workflows/mid-icon-map-originals-qa.yml','workflows/mid-icon-map-originals-qa.yml'],
 ['workflows/mid-data-publisher-authority.yml','workflows/mid-data-publisher-authority.yml'],
 ['workflows/mid-copilot-intake.yml','workflows/mid-copilot-intake.yml'],
 ['workflows/mid-d2-ruc-site-union-qa.yml','workflows/mid-d2-ruc-site-union-qa.yml'],
 ['workflows/mid-p0-p4-consolidated-qa.yml','workflows/mid-p0-p4-consolidated-qa.yml'],
 ['workflows/mid-d2-native-eight-field-qa.yml','workflows/mid-d2-native-eight-field-qa.yml'],
 ['workflows/mid-d2-native-original-audit.yml','workflows/mid-d2-native-original-audit.yml'],
 ['workflows/mid-d2-ruc-three-run-qa.yml','workflows/mid-d2-ruc-three-run-qa.yml'],
 ['workflows/mid-d2-ruc-full-admission-qa.yml','workflows/mid-d2-ruc-full-admission-qa.yml'],
 ['workflows/mid-d2-ruc-archive-qa.yml','workflows/mid-d2-ruc-archive-qa.yml'],
 ['workflows/build-parity-qualification.yml','workflows/build-parity-qualification.yml'],
 ['workflows/attested-source-qualification.yml','workflows/attested-source-qualification.yml'],
 ['workflows/mid-ecmwf-ifs-0p1-readonly.yml','workflows/mid-ecmwf-ifs-0p1-readonly.yml'],
 ['workflows/mid-native-d2-full-domain-client-qa.yml','workflows/mid-native-d2-full-domain-client-qa.yml'],
 ['workflows/install-mid.yml','workflows/install-mid.yml'],
 ['workflows/release-timing-audit.yml','workflows/release-timing-audit.yml'],
 ['workflows/release-train-preflight.yml','workflows/release-train-preflight.yml'],
 ['workflows/mid-pr-intake.yml','workflows/mid-pr-intake.yml'],
 ['workflows/chatgpt-pr-gate.yml','workflows/chatgpt-pr-gate.yml'],
 ['workflows/replit-handoff-gate.yml','workflows/replit-handoff-gate.yml'],
 ['workflows/agent-source-release.yml','workflows/agent-source-release.yml'],
 ['workflows/release-self-heal.yml','workflows/release-self-heal.yml'],
 ['workflows/deploy.yml','workflows/deploy.yml'],
 ['workflows/dependency-audit.yml','workflows/dependency-audit.yml'],
 ['workflows/mid-code-revision.yml','workflows/mid-code-revision.yml'],
 ['workflows/branch-cleanup.yml','workflows/branch-cleanup.yml'],
 ['workflows/unit-coverage.yml','workflows/unit-coverage.yml'],
 ['workflows/widget-export.yml','workflows/widget-export.yml'],
 ['workflows/mid-ruc-preprocess.yml','workflows/mid-ruc-preprocess.yml'],
 ['workflows/mid-ruc-schedule-watchdog.yml','workflows/mid-ruc-schedule-watchdog.yml'],
 ['workflows/mid-ruc-cloudflare-bootstrap.yml','workflows/mid-ruc-cloudflare-bootstrap.yml'],
 ['dependabot.yml','dependabot.yml']
];

function validateWorkflow(relative,source){
 if(!relative.startsWith('workflows/'))return;
 const uses=source.match(/^\s*uses:\s*[^\s#]+/gm)??[];
 for(const line of uses){
  const match=line.match(/@([^\s#]+)/);
  if(!match||!/[0-9a-f]{40}/i.test(match[1]))throw new Error(`${relative}: Action ist nicht auf einen vollständigen Commit-SHA festgeschrieben: ${line.trim()}`);
 }
}

export async function syncGithubConfiguration({root=defaultRoot,sourceRoot=path.join(root,'ci','github')}={}){
 const githubRoot=path.join(root,'.github');
 const updated=[];
 for(const [sourceRelative,targetRelative] of managedFiles){
  const sourcePath=path.join(sourceRoot,sourceRelative);
  const targetPath=path.join(githubRoot,targetRelative);
  const source=pinApprovedActions(await readFile(sourcePath,'utf8'));
  validateWorkflow(sourceRelative,source);
  let current='';
  try{current=await readFile(targetPath,'utf8')}catch{}
  if(current===source)continue;
  await mkdir(path.dirname(targetPath),{recursive:true});
  await writeFile(targetPath,source);
  updated.push(targetRelative);
 }
 // Nicht kanonisch gespiegelte Zusatzworkflows erhalten beim ausdrücklich
 // administrativ gestarteten Sync weiterhin nur eng begrenzte Wartung.
 // mid-code-revision behält seine manuellen Recovery-Funktionen, der historische
 // v0.9.19.0-Installer wird aber nicht mehr auf jedem normalen main-Push gestartet.
 const workflowsRoot=path.join(githubRoot,'workflows');
 let workflowNames=[];
 try{workflowNames=(await readdir(workflowsRoot)).filter(name=>/\.ya?ml$/i.test(name))}catch{}
 for(const name of workflowNames){
  const targetRelative=path.join('workflows',name),targetPath=path.join(githubRoot,targetRelative);
  const current=await readFile(targetPath,'utf8'),next=pinApprovedActions(current);
  validateWorkflow(targetRelative,next);
  if(current===next)continue;
  await writeFile(targetPath,next);
  if(!updated.includes(targetRelative))updated.push(targetRelative);
 }
 // Existing legacy transport copies are mirrors, never independent sources.
 for(const name of ['install-mid.yml','deploy.yml']){
  const targetPath=path.join(root,'workflow-patches',name);
  let current;
  try{current=await readFile(targetPath,'utf8')}catch(error){if(error.code==='ENOENT')continue;throw error}
  const source=pinApprovedActions(await readFile(path.join(sourceRoot,'workflows',name),'utf8'));
  if(current===source)continue;
  await writeFile(targetPath,source);
  updated.push(`../workflow-patches/${name}`);
 }
 return updated;
}

if(process.argv[1]&&path.resolve(process.argv[1])===modulePath){
 const updated=await syncGithubConfiguration();
 console.log(updated.length?`MID-GitHub-Konfiguration aktualisiert: ${updated.join(', ')}`:'MID-GitHub-Konfiguration ist bereits aktuell.');
}
