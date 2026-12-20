// Functional process-boundary fixtures, not real browser qualification.
// The native four-CDP consumer and isolated Source/Installer gates remain mandatory.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const script=fileURLToPath(new URL('../../scripts/prepare-browser-runtimes.mjs',import.meta.url));
function fixture({channel=true,broken=false,executable=true,invalidPath=false,invalidChannel=false}={}){
 const root=mkdtempSync(join(tmpdir(),'mid-browser-step-env-'));
 try{
  const cli=join(root,'cli.js'),binary=join(root,'chromium'),output=join(root,'env'),calls=join(root,'calls');
  writeFileSync(join(root,'package.json'),JSON.stringify({name:'playwright',version:'1.56.1',type:'commonjs'}));
  writeFileSync(cli,'// synthetic install boundary only\n');
  writeFileSync(binary,'#!/bin/sh\nexit 0\n',{mode:executable?0o700:0o600});
  if(invalidChannel)mkdirSync(output);else writeFileSync(output,'');
  writeFileSync(join(root,'index.js'),`const fs=require('node:fs');
   const log=value=>fs.appendFileSync(${JSON.stringify(calls)},value+'\\n');
   const engine=name=>({executablePath:()=>${JSON.stringify(invalidPath?binary+'\nINJECTED=1':binary)},
    launch:async()=>{log('launch:'+name);if(name==='webkit'&&${broken})throw Error('fixture engine failure');return {
     newPage:async()=>({goto:async()=>log('DOM:'+name),locator:()=>({textContent:async()=> 'MID browser ready'})}),
     close:async()=>log('close:'+name)}}});
   module.exports={chromium:engine('chromium'),webkit:engine('webkit')};`);
  const env={...process.env,GITHUB_ACTIONS:'true',MID_PLAYWRIGHT_CLI:cli};
  delete env.GITHUB_ENV;if(channel)env.GITHUB_ENV=output;
  const result=spawnSync(process.execPath,[script],{env,encoding:'utf8',timeout:15000});
  assert.ifError(result.error);
  const observed=readFileSync(calls,'utf8').trim().split('\n');
  return {status:result.status,stdout:result.stdout,stderr:result.stderr,calls:observed,
   output:invalidChannel?null:readFileSync(output,'utf8'),binary};
 }finally{rmSync(root,{recursive:true,force:true})}
}
test('real Actions step publishes the resolved executable only after both engine DOM checks',()=>{
 const r=fixture();assert.equal(r.status,0,r.stderr);assert.equal(r.output,'CHROMIUM_PATH='+r.binary+'\n');
 assert.deepEqual(r.calls,['launch:chromium','DOM:chromium','close:chromium','launch:webkit','DOM:webkit','close:webkit']);
});
test('isolated inner container without host GITHUB_ENV still executes both mandatory engine checks',()=>{
 const r=fixture({channel:false});assert.equal(r.status,0,r.stderr);assert.equal(r.output,'');
 assert.deepEqual(r.calls,['launch:chromium','DOM:chromium','close:chromium','launch:webkit','DOM:webkit','close:webkit']);
});
test('missing environment channel never excuses a failed real-engine admission',()=>{
 const r=fixture({channel:false,broken:true});assert.notEqual(r.status,0);assert.equal(r.output,'');assert.ok(r.calls.includes('launch:webkit'));
});
for(const options of [{broken:true},{executable:false},{invalidPath:true},{invalidChannel:true}])
 test('invalid engine or supplied export channel remains fatal: '+JSON.stringify(options),()=>{
  const r=fixture(options);assert.notEqual(r.status,0);if(r.output!==null)assert.equal(r.output,'');
 });
