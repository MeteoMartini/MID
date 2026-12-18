import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,mkdirSync,rmSync,renameSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {requiresOriginalRuc,classifyExactMerge} from './ruc-source-admission-classifier.mjs';
const readme = 'tools/ruc/cloudflare_schedule_watchdog/README.md';
const zero='0'.repeat(40), a='a'.repeat(40), b='b'.repeat(40);
const rec=(p,status='M',before='100644',after='100644')=>`:${before} ${after} ${before==='000000'?zero:a} ${after==='000000'?zero:b} ${status}\0${p}\0`;
const classify=(...r)=>requiresOriginalRuc(Buffer.from(r.join('')));
test('only exact regular operational README edit is exempt',()=>{
 assert.equal(classify(rec(readme)),false);
 assert.equal(classify(rec('docs/releases/note.md'),rec(readme)),false);
 assert.equal(classify(rec(readme),rec('tools/ruc/producer.py')),true);
 assert.equal(classify(rec('tools/ruc/README.md')),true);
 assert.equal(classify(rec(readme,'A','000000')),true);
 assert.equal(classify(rec(readme,'D','100644','000000')),true);
 assert.equal(classify(rec(readme,'T','100644','120000')),true);
 assert.equal(classify(rec(readme,'M','100644','100755')),true);
});
test('exact historical PR #1203 documentation/operations inventory does not trigger original data',()=>{
 const modified=['AGENTS.md','MID_CHATGPT_GITHUB_CONTRACT.md','MID_INDEPENDENT_DATA_PLANE_CONTRACT.md','MID_SOURCE_OF_TRUTH.md','README.md','docs/releases/MID_RELEASE_TRAIN_PREPARATION.md',readme];
 const added=['MID_RELEASE_TARGET.json','docs/evidence/MID_DATA_OPERATIONS_CUTOVER_2026_12_15.json','docs/implementation/MID_INDEPENDENT_DATA_OPERATIONS_2026_12_15.md','docs/releases/MID_RELEASE_NOTES_0.9.85.614.json'];
 const inventory=[...modified.map(p=>rec(p)),...added.map(p=>rec(p,'A','000000'))];
 assert.equal(classify(...inventory),false);
 for(const critical of ['MID_DWD_RUC_PIPELINE_CONTRACT.md','contracts/ruc-data-publisher.json','contracts/ruc-schema-v1.json','tools/ruc/producer.py']) assert.equal(classify(...inventory,rec(critical)),true,critical);
});
test('all original inputs plus classifier and dependency changes trigger',()=>{
 for(const path of ['tools/ruc/new-file','scripts/verify-ruc-composites.mjs','src/rucFutureDecoder.ts','src/rucNativeMapIndex.ts','src/rucSynopticFields.ts','src/nativeSynopticFields.ts','src/cloudWeatherData.ts','ci/github/workflows/chatgpt-pr-gate.yml','.github/workflows/chatgpt-pr-gate.yml','tools/ci/ruc-source-admission-classifier.mjs','tools/ci/ruc-source-admission-classifier.test.mjs','package-lock.json','contracts/ruc-data-publisher.json']) assert.equal(classify(rec(path)),true,path);
});
test('malformed detached or ambiguous inventory fails closed even after a relevant record',()=>{
 for(const raw of ['junk', rec(readme).slice(0,-1), rec('tools/ruc/file')+'junk\0',rec('docs/a\nb'),rec(readme,'R'),rec(readme,'M','000000')]) assert.throws(()=>classify(raw));
 assert.throws(()=>requiresOriginalRuc(Buffer.from([0xff])));
});
test('real synthetic merge: docs modification exempt; rename or wrong SHA rejected',()=>{
 const cwd=mkdtempSync(join(tmpdir(),'mid-ruc-scope-'));
 const git=(...args)=>execFileSync('git',args,{cwd,stdio:['ignore','pipe','pipe']}).toString().trim();
 try {
  git('init','-q','-b','base');git('config','user.name','fixture');git('config','user.email','fixture@example.invalid');
  mkdirSync(join(cwd,'tools/ruc/cloudflare_schedule_watchdog'),{recursive:true});
  writeFileSync(join(cwd,readme),'old');git('add','.');git('commit','-qm','base');const base=git('rev-parse','HEAD');
  git('checkout','-qb','candidate');writeFileSync(join(cwd,readme),'new');git('commit','-qam','docs');let head=git('rev-parse','HEAD');
  git('checkout','-q','base');git('merge','--no-ff','-qm','synthetic','candidate');
  assert.equal(classifyExactMerge({base,head,cwd}),false);
  assert.throws(()=>classifyExactMerge({base:a,head,cwd}));
  assert.throws(()=>classifyExactMerge({base,head:b,cwd}));
  git('checkout','-q','candidate');renameSync(join(cwd,readme),join(cwd,'tools/ruc/renamed.md'));git('add','-A');git('commit','-qm','rename');head=git('rev-parse','HEAD');
  git('checkout','-q','base');git('reset','--hard',base);git('merge','--no-ff','-qm','synthetic','candidate');
  assert.equal(classifyExactMerge({base,head,cwd}),true);
 } finally {rmSync(cwd,{recursive:true,force:true})}
});
