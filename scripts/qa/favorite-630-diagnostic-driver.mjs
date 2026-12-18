import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const reportDir=process.env.MID_FAVORITE_REPORT_DIR||'favorite-diagnostic';
await mkdir(reportDir,{recursive:true});
const appPath='src/App.tsx',testPath='scripts/verify-favorite-selection-browser-0985189.mjs';
const originalApp=await readFile(appPath,'utf8'),originalTest=await readFile(testPath,'utf8');
const blob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
assert.equal(blob(originalApp),'146c84eb505b356979b26f93d178375cceebbeb2');
assert.equal(blob(originalTest),'039a50943a0922f0e202110d49a38d555ecf6dcf');
let candidate=originalApp;
for(const [before,after] of [
 ["suppressClick=useRef<{id:string;until:number}|null>(null)","suppressClick=useRef<{id:string}|null>(null)"],
 ["suppressClick.current={id:item.id,until:Date.now()+240}","suppressClick.current={id:item.id}"],
 ["if(event.detail>0&&duplicate?.id===item.id&&Date.now()<duplicate.until)return;suppressClick.current=null;onSelect(item.location)","if(event.detail>0&&duplicate?.id===item.id){suppressClick.current=null;return;}suppressClick.current=null;onSelect(item.location)"]
]){
 assert.equal(candidate.split(before).length,2,'Unique candidate hunk required');
 candidate=candidate.replace(before,after);
}
const marker="let cases=0;";
assert.equal(originalTest.split(marker).length,2);
const prefix=originalTest.split(marker)[0];
const replayProbe=prefix+`
let cases=0;const observed=[];
try{
 for(const width of [320,390,1024])for(const theme of ['light','dark']){
  const context=await browser.newContext({viewport:{width,height:920},hasTouch:true,colorScheme:theme}),page=await context.newPage();
  page.setDefaultTimeout(20000);
  await page.addInitScript(()=>{
   window.__midDelayedClicks=0;
   document.addEventListener('click',event=>{
    const target=event.target?.closest?.('[data-quick-favorite-id]');
    if(!target||event.detail===0||event.__midReplay)return;
    event.preventDefault();event.stopImmediatePropagation();
    const detail=event.detail,clientX=event.clientX,clientY=event.clientY;
    setTimeout(()=>{
     window.__midDelayedClicks++;
     const replay=new MouseEvent('click',{bubbles:true,cancelable:true,detail,clientX,clientY});
     Object.defineProperty(replay,'__midReplay',{value:true});target.dispatchEvent(replay);
    },400);
   },true);
  });
  await page.goto(base+'/__favorite-test?design=next');
  await page.locator('#selection').waitFor();
  await page.evaluate(()=>document.fonts.ready);
  const target=page.locator('[data-quick-favorite-id="1"]');
  await target.scrollIntoViewIfNeeded();await target.tap();
  await page.waitForFunction(()=>document.querySelector('#selection')?.dataset.id==='1');
  await page.waitForTimeout(700);
  const state=await page.evaluate(()=>({id:document.querySelector('#selection').dataset.id,count:Number(document.querySelector('#selection').dataset.count),replays:window.__midDelayedClicks}));
  assert.equal(state.replays,1,'Real initial click must be intercepted and replayed once');
  assert.equal(state.id,'1');
  assert.equal(state.count,Number(process.env.MID_EXPECT_SELECTION_COUNT),'Delayed native click observation');
  await page.locator('[data-quick-favorite-id="0"]').focus();await page.keyboard.press('Enter');
  await page.waitForFunction(expected=>document.querySelector('#selection').dataset.id==='0'&&Number(document.querySelector('#selection').dataset.count)===expected,Number(process.env.MID_EXPECT_SELECTION_COUNT)+1);
  observed.push({width,theme,...state,keyboardPassed:true});cases++;
  console.log('CONTROLLED_DELAYED_CLICK '+JSON.stringify(observed.at(-1)));
  await context.close();
 }
 console.log('CONTROLLED_PROBE_COMPLETE '+JSON.stringify({cases,observed}));
}finally{await browser.close();await server.close();}
`;
const waitLine="await page.waitForFunction(({id,expected})=>document.querySelector('#selection').dataset.id===id&&Number(document.querySelector('#selection').dataset.count)===expected,{id,expected});";
assert.equal(originalTest.split(waitLine).length,2);
const instrumented=originalTest.replace("let expected=0;","let expected=0;await page.evaluate(()=>{window.__midFavoriteEvents=[];for(const type of ['pointerdown','pointerup','click'])document.addEventListener(type,e=>{const target=e.target?.closest?.('[data-quick-favorite-id]');if(target)window.__midFavoriteEvents.push({type,id:target.dataset.quickFavoriteId,detail:e.detail,pointerType:e.pointerType,time:Date.now()});},true);});")
.replace(waitLine,"try{"+waitLine+"}catch(error){console.error('ORIGINAL_CASE_FAILURE '+JSON.stringify(await page.evaluate(({width,theme,design,id,expected})=>({width,theme,design,id,expected,actual:{...document.querySelector('#selection').dataset},events:window.__midFavoriteEvents.slice(-30),fonts:document.fonts.status}),{width,theme,design,id,expected})));throw error;}");
const scripts={original:instrumented,probe:replayProbe};
for(const [name,source]of Object.entries(scripts))await writeFile('scripts/favorite-630-'+name+'.mjs',source);
const results=[];
async function run(name,source,kind,expected){
 await writeFile(appPath,source);
 const path='scripts/favorite-630-'+kind+'.mjs';
 let stdout='',stderr='',status=0;
 try{stdout=execFileSync(process.execPath,[path],{encoding:'utf8',timeout:240000,maxBuffer:2*1024*1024,env:{...process.env,MID_EXPECT_SELECTION_COUNT:String(expected)}});}
 catch(error){status=Number.isInteger(error.status)?error.status:-1;stdout=String(error.stdout??'');stderr=String(error.stderr??'');}
 await writeFile(reportDir+'/'+name+'.log',stdout+'\n'+stderr);
 const result={name,status,appBlob:blob(source),log:name+'.log',cases:[...stdout.matchAll(/Favorite case \d+:/g)].length,controlled:stdout.split('\n').filter(l=>l.startsWith('CONTROLLED_DELAYED_CLICK ')).map(l=>JSON.parse(l.slice(25)))};
 results.push(result);console.log(JSON.stringify(result));
 if(status)console.error((stdout+'\n'+stderr).slice(-6000));
}
try{
 await run('original-24',originalApp,'original',1);
 await run('original-delayed-click',originalApp,'probe',2);
 await run('candidate-delayed-click',candidate,'probe',1);
 await run('candidate-24',candidate,'original',1);
 const result={schema:'mid.favorite-diagnostic.v1',sourceSha:'f8ff85668f38879dfc86609ed3ed0e385fd63389',sourceAppBlob:blob(originalApp),candidateAppBlob:blob(candidate),originalTestBlob:blob(originalTest),node:process.version,results,releaseAuthorized:false,productionSourceChanged:false,originalBudgetMs:20000};
 await writeFile(reportDir+'/report.json',JSON.stringify(result,null,2)+'\n');
 assert.equal(results.find(r=>r.name==='original-delayed-click').status,0,'Old delayed-click defect must actually reproduce');
 assert.equal(results.find(r=>r.name==='candidate-delayed-click').status,0,'Candidate delayed-click matrix must pass');
 assert.equal(results.find(r=>r.name==='candidate-24').status,0,'All original 24 cases must pass on candidate');
 assert.equal(results.find(r=>r.name==='candidate-24').cases,24);
}finally{await writeFile(appPath,originalApp);}
