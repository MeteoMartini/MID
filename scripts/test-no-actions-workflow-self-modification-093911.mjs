import {mkdir,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {prepareReleaseRepository} from './prepare-release-repository.mjs';
import {managedFiles,syncGithubConfiguration} from './sync-github-workflows.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const failures=[];
const prepareSource=await readFile(path.join(root,'scripts','prepare-release-repository.mjs'),'utf8');
const canonicalWorkflow=await readFile(path.join(root,'ci','github','workflows','install-mid.yml'),'utf8');
const patchWorkflow=await readFile(path.join(root,'workflow-patches','install-mid.yml'),'utf8');

if(/syncGithubConfiguration/.test(prepareSource))failures.push('prepare-release-repository.mjs darf die GitHub-Konfiguration nicht automatisch synchronisieren.');
if(!/sync:github-workflows/.test(await readFile(path.join(root,'package.json'),'utf8')))failures.push('Expliziter Workflow-Synchronisationsbefehl fehlt.');
for(const [label,workflow] of [['ci/github',canonicalWorkflow],['workflow-patches',patchWorkflow]]){
 if(!workflow.includes("git add -A -- . ':(exclude).github/**'"))failures.push(`${label}: automatischer Release-Commit schließt .github nicht explizit aus.`);
 if(!workflow.includes('git reset -- .github'))failures.push(`${label}: eventuell vorgemerkte .github-Änderungen werden vor dem Commit nicht aus dem Index entfernt.`);
}

const temp=await mkdtemp(path.join(tmpdir(),'mid-no-workflow-selfmod-'));
// Reject catalog-invalid notes before touching version, notes, target or cleanup.
for(const schema of [undefined,0,'1',1]){
 const fixture=await mkdtemp(path.join(tmpdir(),'mid-notes-schema-'));
 try{
  const pkg=JSON.stringify({version:'0.9.85.543'}),target=JSON.stringify({fromVersion:'0.9.85.543',toVersion:'0.9.85.544'});
  await writeFile(path.join(fixture,'package.json'),pkg);await writeFile(path.join(fixture,'MID_RELEASE_TARGET.json'),target);
  await writeFile(path.join(fixture,'RELEASE_NOTES.md'),'unchanged\n');
  await writeFile(path.join(fixture,'MID_RELEASE_NOTES_0.9.85.544.json'),JSON.stringify({schema,version:'0.9.85.544',title:'Release',date:'2026-12-02',external:['visible'],internal:['technical']}));
  let calls=0;const run=()=>prepareReleaseRepository({root:fixture,githubActions:true,runGitCleanup:()=>{calls++;return {status:0}}});
  if(schema===1){await run();assert.equal(JSON.parse(await readFile(path.join(fixture,'package.json'),'utf8')).version,'0.9.85.544');assert.equal(calls,1);}
  else{await assert.rejects(run,/schema: 1 erforderlich/);assert.equal(calls,0);assert.equal(await readFile(path.join(fixture,'package.json'),'utf8'),pkg);assert.equal(await readFile(path.join(fixture,'MID_RELEASE_TARGET.json'),'utf8'),target);assert.equal(await readFile(path.join(fixture,'RELEASE_NOTES.md'),'utf8'),'unchanged\n');}
 }finally{await rm(fixture,{recursive:true,force:true});}
}
// Both one-shot and already-versioned paths must reject missing catalog dates
// before changing package/target/changelogs or running Git cleanup.
for(const targeted of [true,false])for(const date of [undefined,'','2026/12/02','2026-12-02']){
 const fixture=await mkdtemp(path.join(tmpdir(),'mid-notes-date-'));
 try{
  const pkg=JSON.stringify({version:targeted?'0.9.85.543':'0.9.85.544'});
  const target=JSON.stringify({fromVersion:'0.9.85.543',toVersion:'0.9.85.544'});
  await writeFile(path.join(fixture,'package.json'),pkg);
  if(targeted)await writeFile(path.join(fixture,'MID_RELEASE_TARGET.json'),target);
  await writeFile(path.join(fixture,'CHANGELOG.md'),'unchanged\n');
  await writeFile(path.join(fixture,'RELEASE_NOTES.md'),'unchanged\n');
  await writeFile(path.join(fixture,'MID_RELEASE_NOTES_0.9.85.544.json'),JSON.stringify({schema:1,version:'0.9.85.544',title:'Release',date,external:['visible'],internal:['technical']}));
  let calls=0;
  const run=()=>prepareReleaseRepository({root:fixture,githubActions:true,runGitCleanup:()=>{calls++;return {status:0}}});
  if(date==='2026-12-02'){await run();assert.equal(calls,1);}
  else{
   await assert.rejects(run,/katalogfähigen Versionsnotizen/);
   assert.equal(calls,0);assert.equal(await readFile(path.join(fixture,'package.json'),'utf8'),pkg);
   if(targeted)assert.equal(await readFile(path.join(fixture,'MID_RELEASE_TARGET.json'),'utf8'),target);
   assert.equal(await readFile(path.join(fixture,'CHANGELOG.md'),'utf8'),'unchanged\n');
   assert.equal(await readFile(path.join(fixture,'RELEASE_NOTES.md'),'utf8'),'unchanged\n');
  }
 }finally{await rm(fixture,{recursive:true,force:true});}
}
try{
 await mkdir(path.join(temp,'.github','workflows'),{recursive:true});
 for(const [sourceRelative] of managedFiles){
  const destination=path.join(temp,'ci','github',sourceRelative);
  await mkdir(path.dirname(destination),{recursive:true});
  await writeFile(destination,await readFile(path.join(root,'ci','github',sourceRelative),'utf8'));
 }
 await writeFile(path.join(temp,'.github','workflows','dependency-audit.yml'),'name: aktiv-und-unveraendert\n');
 await writeFile(path.join(temp,'ci','github','workflows','dependency-audit.yml'),'name: kanonisch-neu\n');

 let cleanupCalls=0;
 await prepareReleaseRepository({
  root:temp,
  githubActions:true,
  runGitCleanup:(receivedRoot)=>{
   cleanupCalls++;
   if(receivedRoot!==temp)failures.push('Repository-Hygiene erhielt nicht den isolierten Test-Root.');
   return {status:0};
  }
 });
 if(cleanupCalls!==1)failures.push(`Repository-Hygiene wurde ${cleanupCalls} statt einmal ausgeführt.`);
 const afterPrepare=await readFile(path.join(temp,'.github','workflows','dependency-audit.yml'),'utf8');
 if(afterPrepare!=='name: aktiv-und-unveraendert\n')failures.push('Automatisches Release-Prebuild hat .github/workflows verändert.');

 // Die explizite Admin-/Maintainer-Aktion muss weiterhin funktionieren.
 const updated=await syncGithubConfiguration({root:temp});
 if(!updated.includes('workflows/dependency-audit.yml'))failures.push('Explizite Workflow-Synchronisierung aktualisiert dependency-audit.yml nicht mehr.');
 const afterExplicit=await readFile(path.join(temp,'.github','workflows','dependency-audit.yml'),'utf8');
 if(afterExplicit!=='name: kanonisch-neu\n')failures.push('Explizite Workflow-Synchronisierung hat die kanonische Datei nicht übernommen.');
}finally{
 await rm(temp,{recursive:true,force:true});
}

if(failures.length){
 console.error('Actions-Workflow-Selbstmodifikationsschutz fehlgeschlagen:\n- '+failures.join('\n- '));
 process.exit(1);
}
console.log('Actions-Workflow-Selbstmodifikationsschutz geprüft: Prebuild ändert .github nicht; explizite Synchronisierung bleibt verfügbar; Release-Commit schließt .github aus.');
