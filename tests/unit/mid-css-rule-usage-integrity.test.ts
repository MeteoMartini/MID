import {describe,it,expect} from 'vitest';
import {startCssRuleUsageTracking,checkpointCssRuleUsageBeforeReload,collectCssRuleUsage,assertCssRuleUsageComplete} from '../../scripts/lib/cssRuleUsageDiagnostic.mjs';
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const options={viewport:[390,844],theme:'dark',scope:'synthetic CDP fixture',views:['initial','settings']};
function fixture({sources,coverage=[],fail=[],metrics=[]}:{sources:Record<string,string>,coverage?:any[],fail?:string[],metrics?:any[]}){
 const headers=new Map(Object.keys(sources).map(id=>[id,{styleSheetId:id,sourceURL:'https://mid.invalid/assets/'+id+'.css'}]));
 const cdp={async send(method:string,args?:{styleSheetId:string}){
  if(method==='CSS.stopRuleUsageTracking')return{ruleUsage:coverage};
  if(method==='CSS.getStyleSheetText'){
   if(!args||fail.includes(args.styleSheetId))throw Error('Simulated inaccessible CSS');
   return{text:sources[args.styleSheetId]};
  }
  if(method==='Performance.getMetrics')return{metrics};
  throw Error('Unexpected CDP call: '+method);
 }};
 return{headers,cdp};
}

describe('read-only CSS CDP evidence integrity',()=>{
 it('counts overlapping UTF-16 rule offsets exactly once in UTF-8 bytes',async()=>{
  const source='.x{content:"☀️"}.y{color:red}',end=source.indexOf('.y');
  const result=await collectCssRuleUsage(fixture({sources:{a:source},coverage:[
   {styleSheetId:'a',startOffset:0,endOffset:end,used:true},
   {styleSheetId:'a',startOffset:0,endOffset:end,used:true},
   {styleSheetId:'a',startOffset:end,endOffset:source.length,used:false}
  ],metrics:[{name:'RecalcStyleCount',value:2},{name:'unrecognized',value:123}]}),options);
  expect(result.integrity.status).toBe('TRACKED_SHEETS_RECORDED_NO_REMOVAL_APPROVAL');
  expect(result.integrity.cssRemovalAuthorized).toBe(false);
  expect(result.integrity.fullUiStateCoverageProven).toBe(false);
  expect(result.sheets[0].rawBytes).toBe(Buffer.byteLength(source));
  expect(result.sheets[0].usedBytes).toBe(Buffer.byteLength(source.slice(0,end)));
  expect(result.sheets[0].unusedBytes).toBe(Buffer.byteLength(source.slice(end)));
  expect(result.metrics).toEqual({RecalcStyleCount:2});
 });
 it('does not turn an inaccessible stylesheet into measured zero usage',async()=>{
  const result=await collectCssRuleUsage(fixture({sources:{a:'.a{color:red}',b:'.b{color:blue}'},fail:['b']}),options);
  expect(result.integrity.status).toBe('INCOMPLETE_EVIDENCE');
  expect(result.integrity.unreadableStyleSheetIds).toEqual(['b']);
  expect(result.sheets).toHaveLength(1);
 });
 it('reports unknown coverage IDs instead of discarding them',async()=>{
  const result=await collectCssRuleUsage(fixture({sources:{a:'.a{color:red}'},coverage:[
   {styleSheetId:'removed',startOffset:0,endOffset:4,used:true}]}),options);
  expect(result.integrity.status).toBe('INCOMPLETE_EVIDENCE');
  expect(result.integrity.unknownUsageStyleSheetIds).toEqual(['removed']);
 });
 it('flags invalid source offsets instead of clamping them into apparent data',async()=>{
  const source='.a{color:red}';
  const result=await collectCssRuleUsage(fixture({sources:{a:source},coverage:[
   {styleSheetId:'a',startOffset:0,endOffset:source.length+1,used:true}]}),options);
  expect(result.integrity.status).toBe('INCOMPLETE_EVIDENCE');
  expect(result.integrity.invalidRuleRanges).toBe(1);
  expect(result.sheets[0].usedBytes).toBe(0);
 });
 it('does not certify an empty CSS inventory',async()=>{
  const result=await collectCssRuleUsage(fixture({sources:{a:''}}),options);
  expect(result.integrity.status).toBe('INCOMPLETE_EVIDENCE');
  expect(result.integrity.emptyStyleSheetIds).toEqual(['a']);
  expect(result.sheets).toEqual([]);
 });
 it('fails closed on a malformed CDP coverage response',async()=>{
  await expect(collectCssRuleUsage({headers:new Map(),cdp:{send:async()=>({})}},options)).rejects.toThrow('no CDP ruleUsage array');
 });
 it('admits a valid captured case but never authorizes CSS removal',async()=>{
  const report=await collectCssRuleUsage(fixture({sources:{a:'.a{color:red}'},coverage:[
   {styleSheetId:'a',startOffset:0,endOffset:13,used:true}]}),options);
  expect(assertCssRuleUsageComplete(report,'Fixture')).toBe(report);
  expect(report.integrity.cssRemovalAuthorized).toBe(false);
 });
 it('rejects incomplete reports and missing metadata at the browser admission gate',async()=>{
  const incomplete=await collectCssRuleUsage(fixture({sources:{a:'.a{color:red}',b:'.b{color:blue}'},fail:['b']}),options);
  expect(()=>assertCssRuleUsageComplete(incomplete,'Fixture')).toThrow(/Fixture: incomplete CSS rule usage evidence/);
  expect(()=>assertCssRuleUsageComplete({sheets:incomplete.sheets})).toThrow(/MISSING_INTEGRITY/);
 });
 it('rejects contradictory CSS byte totals even with an apparently complete status',async()=>{
  const report=await collectCssRuleUsage(fixture({sources:{a:'.a{color:red}'}}),options);
  report.sheets[0].unusedBytes=99999;
  expect(()=>assertCssRuleUsageComplete(report)).toThrow(/incomplete CSS rule usage evidence/);
 });
 it('rejects a missing sheet in a report that otherwise claims completeness',async()=>{
  const report=await collectCssRuleUsage(fixture({sources:{a:'.a{color:red}'}}),options);
  report.sheets=[];
  expect(()=>assertCssRuleUsageComplete(report)).toThrow(/incomplete CSS rule usage evidence/);
 });
 it('requires both real Chromium fixtures to enforce CSS evidence integrity',()=>{
  const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
  for(const path of ['scripts/verify-module-css-browser-0985170.mjs','scripts/verify-favorites-app-browser-0985242.mjs']){
   const source=readFileSync(resolve(root,path),'utf8');
   expect(source).toContain('assertCssRuleUsageComplete');
   expect(source).toContain('cssCoverage.push(assertCssRuleUsageComplete(');
  }
 });

 it('keeps original CSS bytes from a stylesheet removed after its event-time snapshot',async()=>{
  const source='.removed{color:red}',handlers=new Map<string,(payload:any)=>void>();
  let removed=false;
  const cdp={
   on(event:string,handler:(payload:any)=>void){handlers.set(event,handler)},
   async send(method:string,args?:{styleSheetId?:string}){
    if(method==='CSS.enable'){
     handlers.get('CSS.styleSheetAdded')?.({header:{styleSheetId:'removed',sourceURL:'fixture://removed.css'}});
     return{};
    }
    if(method==='CSS.getStyleSheetText'){
     if(removed)throw Error('the stylesheet is now removed');
     return{text:source};
    }
    if(method==='CSS.stopRuleUsageTracking')return{ruleUsage:[{
     styleSheetId:'removed',startOffset:0,endOffset:source.length,used:true}]};
    if(method==='Performance.getMetrics')return{metrics:[]};
    return{};
   }
  };
  const session=await startCssRuleUsageTracking({newCDPSession:async()=>cdp},{});
  await Promise.allSettled([...session.pendingTextReads]);
  handlers.get('CSS.styleSheetRemoved')?.({styleSheetId:'removed'});
  removed=true;
  const report=await collectCssRuleUsage(session,options);
  expect(report.integrity.status).toBe('TRACKED_SHEETS_RECORDED_NO_REMOVAL_APPROVAL');
  expect(report.integrity.cachedRemovedStyleSheetCount).toBe(1);
  expect(report.integrity.removedStyleSheetCount).toBe(1);
  expect(report.sheets[0].rawBytes).toBe(Buffer.byteLength(source));
  expect(report.sheets[0].usedBytes).toBe(Buffer.byteLength(source));
  expect(assertCssRuleUsageComplete(report)).toBe(report);
 });
 it('captures the exact original on its first removal event after an unavailable add snapshot',async()=>{
  const source='.ephemeral{color:blue}',handlers=new Map<string,(payload:any)=>void>();
  let removed=false,resolves=0;
  const cdp={on(event:string,handler:(payload:any)=>void){handlers.set(event,handler)},async send(method:string,args?:any){
   if(method==='CSS.enable'){handlers.get('CSS.styleSheetAdded')?.({header:{styleSheetId:'ephemeral',ownerNode:17}});return{}}
   if(method==='CSS.getStyleSheetText')throw Error('Original CDP text not available');
   if(method==='DOM.resolveNode'){resolves++;if(!removed)throw Error('Owner not yet eligible');return{object:{objectId:'original-owner-17'}}}
   if(method==='Runtime.callFunctionOn'){
    expect(args.objectId).toBe('original-owner-17');
    const read=Function('return ('+args.functionDeclaration+')')();
    return{result:{value:read.call({nodeType:1,localName:'style',isConnected:false,sheet:null,textContent:source})}};
   }
   if(method==='CSS.stopRuleUsageTracking')return{ruleUsage:[{styleSheetId:'ephemeral',startOffset:0,endOffset:source.length,used:true}]};
   if(method==='Performance.getMetrics')return{metrics:[]};
   return{};
  }};
  const session=await startCssRuleUsageTracking({newCDPSession:async()=>cdp},{});
  await Promise.allSettled([...session.pendingTextReads]);
  expect(session.textSnapshots.has('ephemeral')).toBe(false);
  removed=true;handlers.get('CSS.styleSheetRemoved')?.({styleSheetId:'ephemeral'});
  await Promise.allSettled([...session.pendingTextReads]);
  const afterFirst=resolves;handlers.get('CSS.styleSheetRemoved')?.({styleSheetId:'ephemeral'});
  await Promise.allSettled([...session.pendingTextReads]);expect(resolves).toBe(afterFirst);
  const report=await collectCssRuleUsage(session,options);
  expect(report.integrity.cachedRemovedStyleSheetCount).toBe(1);
  expect(report.sheets[0].rawBytes).toBe(Buffer.byteLength(source));
  expect(report.sheets[0].usedBytes).toBe(Buffer.byteLength(source));
  expect(assertCssRuleUsageComplete(report)).toBe(report);
 });
 it('awaits an original removal capture started during the final CDP read',async()=>{
  const source='.late{color:green}',handlers=new Map<string,(payload:any)=>void>();
  let collecting=false,removed=false;
  const cdp={on(event:string,handler:(payload:any)=>void){handlers.set(event,handler)},async send(method:string,args?:any){
   if(method==='CSS.enable'){handlers.get('CSS.styleSheetAdded')?.({header:{styleSheetId:'late',ownerNode:27}});return{}}
   if(method==='CSS.getStyleSheetText'){
    if(collecting&&!removed){removed=true;handlers.get('CSS.styleSheetRemoved')?.({styleSheetId:'late'})}
    throw Error('Original text already detached');
   }
   if(method==='DOM.resolveNode'){if(!removed)throw Error('Still live');await new Promise(resolve=>setImmediate(resolve));return{object:{objectId:'original-owner-27'}}}
   if(method==='Runtime.callFunctionOn')return{result:{value:Function('return ('+args.functionDeclaration+')')().call({nodeType:1,localName:'style',isConnected:false,sheet:null,textContent:source})}};
   if(method==='CSS.stopRuleUsageTracking'){collecting=true;return{ruleUsage:[{styleSheetId:'late',startOffset:0,endOffset:source.length,used:true}]}}
   if(method==='Performance.getMetrics')return{metrics:[]};
   return{};
  }};
  const session=await startCssRuleUsageTracking({newCDPSession:async()=>cdp},{});
  await Promise.allSettled([...session.pendingTextReads]);expect(session.textSnapshots.has('late')).toBe(false);
  const report=await collectCssRuleUsage(session,options);
  expect(report.integrity.cachedRemovedStyleSheetCount).toBe(1);
  expect(report.sheets[0].rawBytes).toBe(Buffer.byteLength(source));
  expect(assertCssRuleUsageComplete(report)).toBe(report);
 });
 it('refuses removed CSS when no independently captured original is available',async()=>{
  const report=await collectCssRuleUsage({
   ...fixture({sources:{a:'.a{color:red}'},fail:['a']}),
   removedIds:new Set(['a']),textSnapshots:new Map()
  },options);
  expect(report.integrity.status).toBe('INCOMPLETE_EVIDENCE');
  expect(report.integrity.unreadableStyleSheetIds).toEqual(['a']);
  expect(()=>assertCssRuleUsageComplete(report)).toThrow(/incomplete CSS rule usage/);
 });
 it('treats changed CSS source as incomplete despite valid current offsets',async()=>{
  const report=await collectCssRuleUsage({
   ...fixture({sources:{a:'.a{color:red}'},coverage:[{styleSheetId:'a',startOffset:0,endOffset:3,used:true}]}),
   changedIds:new Set(['a'])
  },options);
  expect(report.integrity.changedStyleSheetIds).toEqual(['a']);
  expect(report.integrity.status).toBe('INCOMPLETE_EVIDENCE');
  expect(()=>assertCssRuleUsageComplete(report)).toThrow(/incomplete CSS rule usage/);
 });

 it('recovers the exact live stylesheet text once before a reload and keeps it after removal',async()=>{
  const source='.live{color:red}',original=fixture({sources:{a:source},coverage:[{styleSheetId:'a',startOffset:0,endOffset:source.length,used:true}]});
  let removed=false,reads=0;
  const session={...original,textSnapshots:new Map(),pendingTextReads:new Set(),removedIds:new Set<string>(),changedIds:new Set<string>(),cdp:{async send(method:string,args?:{styleSheetId:string}){
   if(method==='CSS.getStyleSheetText'){reads++;if(removed)throw Error('removed')}
   return original.cdp.send(method,args);
  }}};
  await checkpointCssRuleUsageBeforeReload(session);
  expect(reads).toBe(1);
  expect(session.textSnapshots.get('a')).toBe(source);
  await checkpointCssRuleUsageBeforeReload(session);
  expect(reads).toBe(1);
  removed=true;session.removedIds.add('a');
  const report=await collectCssRuleUsage(session,options);
  expect(report.integrity.cachedRemovedStyleSheetCount).toBe(1);
  expect(report.sheets[0].rawBytes).toBe(Buffer.byteLength(source));
  expect(assertCssRuleUsageComplete(report)).toBe(report);
 });
 it('rejects missing removed, unreadable live and changed stylesheet evidence before reloading',async()=>{
  for(const kind of ['removed','unreadable','changed','change-during-read']){
   const original=fixture({sources:{a:'.a{color:red}'},fail:kind==='unreadable'?['a']:[]});
   let reads=0;
   const session={...original,textSnapshots:new Map(kind==='changed'?[['a','.a{color:red}']]:[]),pendingTextReads:new Set(),removedIds:new Set(kind==='removed'?['a']:[]),changedIds:new Set(kind==='changed'?['a']:[]),cdp:{async send(method:string,args?:{styleSheetId:string}){
    if(method==='CSS.getStyleSheetText'){reads++;if(kind==='change-during-read')session.changedIds.add('a')}
    return original.cdp.send(method,args);
   }}};
   await expect(checkpointCssRuleUsageBeforeReload(session)).rejects.toThrow('CSS checkpoint incomplete: 1 tracked sheets before reload');
   expect(reads).toBe(kind==='removed'||kind==='changed'?0:1);
  }
 });
 it('waits for pending event-time reads without requesting an existing original again',async()=>{
  const original=fixture({sources:{a:'.a{color:red}'}});
  const snapshots=new Map(),pending=Promise.resolve().then(()=>{snapshots.set('a','.a{color:red}')});
  const session={...original,textSnapshots:snapshots,pendingTextReads:new Set([pending]),removedIds:new Set(),changedIds:new Set(),cdp:{async send(method:string){if(method==='Performance.getMetrics')return{metrics:[]};throw Error('no additional stylesheet text read expected')}}};
  await checkpointCssRuleUsageBeforeReload(session);
  expect(snapshots.get('a')).toBe('.a{color:red}');
 });
 it('runs the strict checkpoint before each controlled favorites reload',()=>{
  const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
  const source=readFileSync(resolve(root,'scripts/verify-favorites-app-browser-0985242.mjs'),'utf8');
  expect(source.match(/await page\.reload\(\);/g)).toHaveLength(4);
  expect(source.match(/await checkpointCssRuleUsageBeforeReload\(cssSession\);await page\.reload\(\);/g)).toHaveLength(4);
 });


 it('flushes same-session queued CSS notifications before a cache-only reload checkpoint',async()=>{
  const source='.queued{content:"☀️"}',handlers=new Map<string,(payload:any)=>void>();
  let flushes=0,announced=false,reads=0,removed=false;
  const cdp={on(event:string,handler:(payload:any)=>void){handlers.set(event,handler)},async send(method:string,args?:any){
   if(method==='Performance.getMetrics'){
    flushes++;
    if(!announced){announced=true;handlers.get('CSS.styleSheetAdded')?.({header:{styleSheetId:'queued'}})}
    return{metrics:[]};
   }
   if(method==='CSS.getStyleSheetText'){reads++;if(removed)throw Error('old document discarded');return{text:source}}
   if(method==='CSS.stopRuleUsageTracking')return{ruleUsage:[{styleSheetId:'queued',startOffset:0,endOffset:source.length,used:true}]};
   return{};
  }};
  const session=await startCssRuleUsageTracking({newCDPSession:async()=>cdp},{});
  expect(session.headers.size).toBe(0);
  await checkpointCssRuleUsageBeforeReload(session);
  expect(flushes).toBe(2);expect(reads).toBe(1);
  expect(session.textSnapshots.get('queued')).toBe(source);
  removed=true;handlers.get('CSS.styleSheetRemoved')?.({styleSheetId:'queued'});
  const report=await collectCssRuleUsage(session,options);
  expect(report.sheets[0].rawBytes).toBe(Buffer.byteLength(source));
  expect(report.sheets[0].usedBytes).toBe(Buffer.byteLength(source));
  expect(assertCssRuleUsageComplete(report)).toBe(report);
 });
 it('fails the reload checkpoint if its same-session protocol barrier fails',async()=>{
  const session={headers:new Map(),pendingTextReads:new Set(),textSnapshots:new Map(),changedIds:new Set(),removedIds:new Set(),cdp:{async send(){throw Error('protocol disconnected')}}};
  await expect(checkpointCssRuleUsageBeforeReload(session)).rejects.toThrow('protocol disconnected');
 });
 it('classifies lost originals in counts without exposing their source text or URLs',async()=>{
  const session={...fixture({sources:{a:'.private-marker{color:red}',b:'.b{color:blue}'},fail:['a','b']}),
   removedIds:new Set(['a']),readFailures:new Map([['a',new Set(['ORIGINAL_OWNER_UNRESOLVED'])],['b',new Set(['ORIGINAL_TEXT_UNAVAILABLE'])]])};
  Object.assign(session.headers.get('a')!,{ownerNode:17});
  const report=await collectCssRuleUsage(session,options);
  expect(report.integrity.unreadableOriginals).toEqual({ownerless:1,removed:1,readFailures:{
   ORIGINAL_TEXT_UNAVAILABLE:1,ORIGINAL_OWNER_INELIGIBLE:0,ORIGINAL_OWNER_UNRESOLVED:1,ORIGINAL_OWNER_NOT_READABLE:0}});
  let error='';try{assertCssRuleUsageComplete(report)}catch(value){error=String(value)}
  expect(error).toContain('incomplete CSS rule usage evidence');
  expect(error).toContain('ORIGINAL_OWNER_UNRESOLVED');
  expect(error).not.toContain('private-marker');expect(error).not.toContain('mid.invalid');
  expect(report.integrity.status).toBe('INCOMPLETE_EVIDENCE');
 });


 it('retains the exact add-time owner before removal makes its backend ID unresolvable',async()=>{
  const source='.ephemeral{content:"☀️"}',handlers=new Map<string,(payload:any)=>void>();
  let removed=false,resolves=0,released=0,finishInitialRead:()=>void=()=>{};
  const initialRead=new Promise<void>(resolve=>{finishInitialRead=resolve});
  const cdp={on(event:string,handler:(payload:any)=>void){handlers.set(event,handler)},async send(method:string,args?:any){
   if(method==='CSS.enable'){handlers.get('CSS.styleSheetAdded')?.({header:{styleSheetId:'original',ownerNode:17}});return{}}
   if(method==='DOM.resolveNode'){resolves++;if(removed)throw Error('backend node was garbage collected');expect(args.backendNodeId).toBe(17);return{object:{objectId:'retained-original-17'}}}
   if(method==='CSS.getStyleSheetText'){if(!removed)await initialRead;throw Error('sheet already disappeared')}
   if(method==='Runtime.callFunctionOn'){
    expect(args.objectId).toBe('retained-original-17');
    return{result:{value:Function('return ('+args.functionDeclaration+')')().call({nodeType:1,localName:'style',isConnected:false,sheet:null,textContent:source})}};
   }
   if(method==='Runtime.releaseObject'){expect(args.objectId).toBe('retained-original-17');released++;return{}}
   if(method==='CSS.stopRuleUsageTracking')return{ruleUsage:[{styleSheetId:'original',startOffset:0,endOffset:source.length,used:true}]};
   if(method==='Performance.getMetrics')return{metrics:[]};return{};
  }};
  const session=await startCssRuleUsageTracking({newCDPSession:async()=>cdp},{});
  expect(resolves).toBe(1);removed=true;handlers.get('CSS.styleSheetRemoved')?.({styleSheetId:'original'});finishInitialRead();
  const report=await collectCssRuleUsage(session,options);
  expect(assertCssRuleUsageComplete(report)).toBe(report);
  expect(report.sheets[0].rawBytes).toBe(Buffer.byteLength(source));expect(report.sheets[0].usedBytes).toBe(Buffer.byteLength(source));
  expect(report.integrity.cachedRemovedStyleSheetCount).toBe(1);expect(resolves).toBe(1);expect(released).toBe(1);
 });
 for(const kind of ['connected','active-sheet','not-style','changed','rebound','same-id-owner-change','lost-handle'])
  it('retained handles never certify a live, replaced, changed or inaccessible original: '+kind,async()=>{
   const handlers=new Map<string,(payload:any)=>void>();let removed=false,released=0;
   const cdp={on(event:string,handler:(payload:any)=>void){handlers.set(event,handler)},async send(method:string,args?:any){
    if(method==='CSS.enable'){handlers.get('CSS.styleSheetAdded')?.({header:{styleSheetId:'original',ownerNode:17}});return{}}
    if(method==='DOM.resolveNode')return{object:{objectId:'retained-original-17'}};
    if(method==='CSS.getStyleSheetText')throw Error('original text unavailable');
    if(method==='Runtime.callFunctionOn'){
     if(kind==='lost-handle')throw Error('execution context destroyed');
     return{result:{value:Function('return ('+args.functionDeclaration+')')().call({nodeType:1,localName:kind==='not-style'?'link':'style',isConnected:kind==='connected'||!removed,sheet:kind==='active-sheet'?{}:null,textContent:'.replacement{color:red}'})}};
    }
    if(method==='Runtime.releaseObject'){released++;return{}}
    if(method==='CSS.stopRuleUsageTracking')return{ruleUsage:[{styleSheetId:'original',startOffset:0,endOffset:3,used:true}]};
    if(method==='Performance.getMetrics')return{metrics:[]};return{};
   }};
   const session=await startCssRuleUsageTracking({newCDPSession:async()=>cdp},{});
   await Promise.allSettled([...session.pendingTextReads]);removed=true;
   if(kind==='changed')handlers.get('CSS.styleSheetChanged')?.({styleSheetId:'original'});
   if(kind==='rebound')handlers.get('CSS.styleSheetAdded')?.({header:{styleSheetId:'replacement',ownerNode:17}});
   if(kind==='same-id-owner-change')handlers.get('CSS.styleSheetAdded')?.({header:{styleSheetId:'original',ownerNode:18}});
   handlers.get('CSS.styleSheetRemoved')?.({styleSheetId:'original'});
   const report=await collectCssRuleUsage(session,options);
   expect(report.integrity.status).toBe('INCOMPLETE_EVIDENCE');expect(report.integrity.unreadableStyleSheetIds).toContain('original');
   expect(()=>assertCssRuleUsageComplete(report)).toThrow('incomplete CSS rule usage evidence');expect(released).toBeGreaterThan(0);
  });
 it('releases pending retained owners even when collecting coverage fails',async()=>{
  const handlers=new Map<string,(payload:any)=>void>();let released=0;
  const cdp={on(event:string,handler:(payload:any)=>void){handlers.set(event,handler)},async send(method:string){
   if(method==='CSS.enable')handlers.get('CSS.styleSheetAdded')?.({header:{styleSheetId:'original',ownerNode:17}});
   if(method==='DOM.resolveNode')return{object:{objectId:'retained-original-17'}};
   if(method==='CSS.getStyleSheetText')throw Error('original unavailable');
   if(method==='CSS.stopRuleUsageTracking')throw Error('coverage transport failed');
   if(method==='Runtime.releaseObject')released++;return{};
  }};
  const session=await startCssRuleUsageTracking({newCDPSession:async()=>cdp},{});
  await Promise.allSettled([...session.pendingTextReads]);
  await expect(collectCssRuleUsage(session,options)).rejects.toThrow('coverage transport failed');expect(released).toBe(1);
 });
});
