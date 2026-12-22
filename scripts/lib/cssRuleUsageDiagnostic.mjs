/** Read-only Chromium CSS rule usage diagnostics. Byte counts are raw source slices, not transfer size. */
export async function startCssRuleUsageTracking(context,page){
 const cdp=await context.newCDPSession(page),headers=new Map();
 const textSnapshots=new Map(),pendingTextReads=new Set(),removedIds=new Set(),changedIds=new Set(),ownerSheets=new Map();
 const readFailures=new Map();
 // Isolated manual diagnostic only. No CSS source, URLs, tokens or IDs in output.
 const life={navigation:0,document:0,contexts:0,checkpoint:0,mainFrame:null,lastEnd:null,marks:[],sheets:new Map(),objects:new Map()};
 const time=()=>Math.round(performance.now()*1000)/1000;
 const mark=(kind)=>{const entry={kind,time:time(),navigation:life.navigation,document:life.document,contexts:life.contexts,checkpoint:life.checkpoint};if(kind==='checkpoint-start')life.checkpoint++;if(kind==='checkpoint-end')life.lastEnd=entry;if(life.marks.length<64)life.marks.push(entry)};
 cdp.on('Page.frameNavigated',e=>{if(!e.frame.parentId){life.navigation++;life.mainFrame=e.frame.id;mark('main-navigation')}});
 cdp.on('DOM.documentUpdated',()=>{life.document++;mark('document-invalidated')});
 cdp.on('Runtime.executionContextsCleared',()=>{life.contexts++;mark('contexts-cleared')});
 cdp.on('CSS.styleSheetAdded',({header:h})=>{if(life.sheets.size>=512)return;life.sheets.set(h.styleSheetId,{index:life.sheets.size,owner:h.ownerNode,added:{time:time(),navigation:life.navigation,document:life.document,contexts:life.contexts,checkpoint:life.checkpoint,afterSameDocumentCheckpoint:life.lastEnd?.navigation===life.navigation,mainFrame:life.mainFrame===null?null:h.frameId===life.mainFrame},length:Number.isSafeInteger(h.length)?h.length:null,isInline:h.isInline===true,isMutable:h.isMutable===true,isConstructed:h.isConstructed===true,calls:[]})});
 cdp.on('CSS.styleSheetRemoved',({styleSheetId:id})=>{const row=life.sheets.get(id);if(row)row.removed={time:time(),navigation:life.navigation,document:life.document,contexts:life.contexts,checkpoint:life.checkpoint}});
 const originalSend=cdp.send.bind(cdp);
 cdp.send=async(method,args)=>{
  const rows=method==='CSS.getStyleSheetText'?[life.sheets.get(args?.styleSheetId)].filter(Boolean):method==='DOM.resolveNode'?[...life.sheets.values()].filter(r=>r.owner===args?.backendNodeId):/^Runtime\.(callFunctionOn|releaseObject)$/.test(method)?[life.objects.get(args?.objectId)].filter(Boolean):[];
  const calls=rows.map(row=>({row,event:{method,start:time(),navigation:life.navigation,document:life.document,contexts:life.contexts,checkpoint:life.checkpoint}}));
  // Controlled diagnostic condition: delay only the first original-text/owner request.
  // Final reads, UI input and assertions are unchanged; never used by release code.
  if(process.env.MID_CSS_DIAGNOSTIC_REQUEST_DELAY_MS==='250'&&rows.length&&
     (method==='CSS.getStyleSheetText'||method==='DOM.resolveNode')&&
     rows.every(row=>!row.calls.some(call=>call.method===method)))await new Promise(resolve=>setTimeout(resolve,250));
  try{const result=await originalSend(method,args);for(const {row,event}of calls){Object.assign(event,{end:time(),endNavigation:life.navigation,endDocument:life.document,endContexts:life.contexts,outcome:'returned',resolved:method==='DOM.resolveNode'?typeof result?.object?.objectId==='string':null,textLength:method==='CSS.getStyleSheetText'&&typeof result?.text==='string'?result.text.length:null});if(row.calls.length<16)row.calls.push(event);if(method==='DOM.resolveNode'&&typeof result?.object?.objectId==='string')life.objects.set(result.object.objectId,row)}if(method==='Runtime.releaseObject')life.objects.delete(args?.objectId);return result}
  catch(error){for(const {row,event}of calls){Object.assign(event,{end:time(),endNavigation:life.navigation,endDocument:life.document,endContexts:life.contexts,outcome:'error'});if(row.calls.length<16)row.calls.push(event)}throw error}
 };
 await cdp.send('Page.enable');await cdp.send('Runtime.enable');
 const lifecycleMark=kind=>mark(kind);

 const originalOwners=new Map();
 const noteFailure=(id,kind)=>{const kinds=readFailures.get(id)??new Set();kinds.add(kind);readFailures.set(id,kinds)};
 const eligibleOwner=id=>{const owner=headers.get(id)?.ownerNode;return Number.isSafeInteger(owner)&&owner>0&&!changedIds.has(id)&&ownerSheets.get(owner)===id?owner:null};
 const retainOriginalOwner=id=>{
  const owner=eligibleOwner(id);if(owner===null)return Promise.resolve(null);
  const retained=originalOwners.get(id);
  if(retained){if(retained.owner!==owner){changedIds.add(id);return Promise.resolve(null)}return retained.pending;}
  // Retain this backend node at the add event, before removal can garbage
  // collect it. The handle is NOT evidence; only the unchanged, detached,
  // inactive original STYLE may later supply text through the strict reader.
  const pending=cdp.send('DOM.resolveNode',{backendNodeId:owner})
   .then(r=>typeof r?.object?.objectId==='string'?r.object.objectId:null).catch(()=>null);
  originalOwners.set(id,{owner,pending});return pending;
 };
 const releaseOriginalOwner=async id=>{
  const retained=originalOwners.get(id);if(!retained)return;
  originalOwners.delete(id);const objectId=await retained.pending;
  if(objectId)try{await cdp.send('Runtime.releaseObject',{objectId})}catch{}
 };
 const releaseOriginalOwners=async()=>{await Promise.allSettled([...originalOwners.keys()].map(releaseOriginalOwner))};
 const readOriginalSheet=async id=>{
  if(!removedIds.has(id))try{const r=await cdp.send('CSS.getStyleSheetText',{styleSheetId:id});if(typeof r?.text==='string')return r.text}catch{noteFailure(id,'ORIGINAL_TEXT_UNAVAILABLE')}
  // Only the detached, inactive original STYLE owner is eligible. A live or
  // rebound Vite owner may contain replacement CSS and must never supply text.
  // No source URL or different stylesheet may substitute for this identity.
  const owner=eligibleOwner(id);
  if(owner===null){noteFailure(id,'ORIGINAL_OWNER_INELIGIBLE');return null;}
  let objectId;
  try{
   objectId=await retainOriginalOwner(id);
   // An add-time lookup can legitimately precede the owner being resolvable.
   // Only the existing one-time removal read may retry that same backend ID.
   if(!objectId&&removedIds.has(id)){originalOwners.delete(id);objectId=await retainOriginalOwner(id);}
   if(!objectId){noteFailure(id,'ORIGINAL_OWNER_UNRESOLVED');return null;}
   const r=await cdp.send('Runtime.callFunctionOn',{objectId,returnByValue:true,
    functionDeclaration:"function(){return this.nodeType===1&&this.localName==='style'&&!this.isConnected&&this.sheet===null?this.textContent:null}"});
   if(!r.exceptionDetails&&typeof r.result?.value==='string'&&!changedIds.has(id)&&ownerSheets.get(owner)===id)return r.result.value;
   noteFailure(id,'ORIGINAL_OWNER_NOT_READABLE');
  }catch{noteFailure(id,objectId?'ORIGINAL_OWNER_NOT_READABLE':'ORIGINAL_OWNER_UNRESOLVED')}
  return null;
 };
 const snapshotSheet=id=>{
  // CDP may discard a sheet before the final readout when Vite swaps CSS.
  // Capture the original text while the sheet is still attached; never invent it.
  let pending;
  pending=readOriginalSheet(id)
   .then(text=>{if(typeof text==='string'&&!changedIds.has(id))textSnapshots.set(id,text)})
   .catch(()=>{}).finally(async()=>{if(textSnapshots.has(id)||changedIds.has(id))await releaseOriginalOwner(id);pendingTextReads.delete(pending)});
  pendingTextReads.add(pending);
 };
 cdp.on('CSS.styleSheetAdded',event=>{
  const id=event.header.styleSheetId;
  headers.set(id,event.header);
  if(Number.isSafeInteger(event.header.ownerNode))ownerSheets.set(event.header.ownerNode,id);
  retainOriginalOwner(id);
  snapshotSheet(id);
 });
 cdp.on('CSS.styleSheetRemoved',event=>{
  const id=event.styleSheetId;if(removedIds.has(id))return;
  removedIds.add(id);
  // Removal makes the original detached owner eligible for the existing
  // identity-bound reader. Capture once before that owner can disappear.
  if(!textSnapshots.has(id)&&!changedIds.has(id))snapshotSheet(id);
 });
 cdp.on('CSS.styleSheetChanged',event=>{changedIds.add(event.styleSheetId);releaseOriginalOwner(event.styleSheetId)});
 await cdp.send('DOM.enable');
 await cdp.send('CSS.enable');
 await cdp.send('Performance.enable');
 await cdp.send('CSS.startRuleUsageTracking');
 return{cdp,headers,textSnapshots,pendingTextReads,removedIds,changedIds,readOriginalSheet,readFailures,releaseOriginalOwners,lifecycleMark,life};
}

/** Capture still-attached original sheet text before a controlled reload.
 * Never substitute another sheet ID or certify evidence that has already vanished.
 * Each missing live ID gets at most one extra read at this checkpoint.
 */
export async function checkpointCssRuleUsageBeforeReload(session){
 session.lifecycleMark?.('checkpoint-start');
 await Promise.allSettled([...session.pendingTextReads]);
 for(const id of [...session.headers.keys()]){
  if(session.textSnapshots.has(id)||session.changedIds.has(id)||(session.removedIds.has(id)&&!session.readOriginalSheet))continue;
  let result;
  try{const text=session.readOriginalSheet?await session.readOriginalSheet(id):(await session.cdp.send('CSS.getStyleSheetText',{styleSheetId:id})).text;result={text}}catch{}
  if(typeof result?.text==='string'&&!session.changedIds.has(id))session.textSnapshots.set(id,result.text);
 }
 await Promise.allSettled([...session.pendingTextReads]);
 const missing=[...session.headers.keys()].filter(id=>!session.textSnapshots.has(id)||session.changedIds.has(id));
 if(missing.length)throw Error('CSS checkpoint incomplete: '+missing.length+' tracked sheets before reload; counts='+JSON.stringify({changed:missing.filter(id=>session.changedIds.has(id)).length,noText:missing.filter(id=>!session.textSnapshots.has(id)).length,removed:missing.filter(id=>session.removedIds.has(id)).length}));
 session.lifecycleMark?.('checkpoint-end');
}

function usedCssBytes(source,ranges){
 // CDP offsets refer to UTF-16 source positions, while metrics count UTF-8 bytes.
 // Invalid or stale offsets must not be silently clamped and reported as complete.
 const spans=[];let invalidRanges=0;
 for(const row of ranges){
  if(!Number.isSafeInteger(row.startOffset)||!Number.isSafeInteger(row.endOffset)||
     row.startOffset<0||row.endOffset<row.startOffset||row.endOffset>source.length||typeof row.used!=='boolean'){
   invalidRanges++;continue;
  }
  if(row.used&&row.endOffset>row.startOffset)spans.push([row.startOffset,row.endOffset]);
 }
 spans.sort((a,b)=>a[0]-b[0]);
 let total=0,start=-1,end=-1;
 for(const [nextStart,nextEnd]of spans){
  if(start<0){start=nextStart;end=nextEnd}
  else if(nextStart<=end)end=Math.max(end,nextEnd);
  else{total+=Buffer.byteLength(source.slice(start,end));start=nextStart;end=nextEnd}
 }
 if(start>=0)total+=Buffer.byteLength(source.slice(start,end));
 return{usedBytes:total,invalidRanges};
}

export async function collectCssRuleUsage(session,{viewport,theme,scope,views=[]}){
 try{
 const usage=await session.cdp.send('CSS.stopRuleUsageTracking');
 if(!usage||!Array.isArray(usage.ruleUsage))throw Error('CSS rule coverage missing: no CDP ruleUsage array');
 const bySheet=new Map();
 for(const rule of usage.ruleUsage){const rows=bySheet.get(rule.styleSheetId)||[];rows.push(rule);bySheet.set(rule.styleSheetId,rows)}
 // Wait for the event-time reads before consulting a removed sheet's original text.
 if(session.pendingTextReads)await Promise.allSettled([...session.pendingTextReads]);
 const sheets=[],unreadableStyleSheetIds=[],emptyStyleSheetIds=[];
 let invalidRuleRanges=0,cachedRemovedStyleSheetCount=0;
 for(const [id,header]of session.headers){
  let source;
  try{source=(await session.cdp.send('CSS.getStyleSheetText',{styleSheetId:id})).text}
  catch{}
  if(typeof source!=='string'&&session.removedIds?.has(id)&&!session.changedIds?.has(id)){
   // A removal can arrive during this final CDP read, after the initial
   // batch was awaited. Wait for its already-issued original capture.
   if(session.pendingTextReads?.size)await Promise.allSettled([...session.pendingTextReads]);
   const snapshot=session.textSnapshots?.get(id);
   if(typeof snapshot==='string'&&!session.changedIds?.has(id)){source=snapshot;cachedRemovedStyleSheetCount++}
  }
  if(typeof source!=='string'){unreadableStyleSheetIds.push(id);continue}
  if(!source.trim()){emptyStyleSheetIds.push(id);continue}
  const rawBytes=Buffer.byteLength(source),read=usedCssBytes(source,bySheet.get(id)||[]);
  invalidRuleRanges+=read.invalidRanges;
  sheets.push({source:header.sourceURL||header.origin||'(inline)',rawBytes,usedBytes:read.usedBytes,
   unusedBytes:Math.max(0,rawBytes-read.usedBytes)});
 }
 const unknownUsageStyleSheetIds=[...bySheet.keys()].filter(id=>!session.headers.has(id));
 const changedStyleSheetIds=[...(session.changedIds??[])];
 const incomplete=unreadableStyleSheetIds.length>0||unknownUsageStyleSheetIds.length>0||
  changedStyleSheetIds.length>0||invalidRuleRanges>0||sheets.length===0;
 // Diagnostic counts only; these never admit a missing original or reveal CSS/URLs.
 const unreadableOriginals={
  ownerless:unreadableStyleSheetIds.filter(id=>!Number.isSafeInteger(session.headers.get(id)?.ownerNode)||session.headers.get(id).ownerNode<1).length,
  removed:unreadableStyleSheetIds.filter(id=>session.removedIds?.has(id)).length,
  readFailures:Object.fromEntries(['ORIGINAL_TEXT_UNAVAILABLE','ORIGINAL_OWNER_INELIGIBLE','ORIGINAL_OWNER_UNRESOLVED','ORIGINAL_OWNER_NOT_READABLE'].map(kind=>[kind,unreadableStyleSheetIds.filter(id=>session.readFailures?.get(id)?.has(kind)).length]))
 };
 if(session.life)console.log('MID_CSS_LIFECYCLE '+JSON.stringify({schema:'mid.css-lifecycle.diagnostic.v1',releaseAuthorized:false,tracked:session.headers.size,readable:sheets.length,missing:unreadableStyleSheetIds.length,marks:session.life.marks,lateAddedSheets:[...session.life.sheets.values()].filter(r=>r.added.afterSameDocumentCheckpoint).slice(0,32).map(r=>({index:r.index,added:r.added,length:r.length,isInline:r.isInline,removed:r.removed??null,calls:r.calls})),missingSheets:unreadableStyleSheetIds.slice(0,16).map(id=>{const row=session.life.sheets.get(id);return row?{index:row.index,added:row.added,length:row.length,isInline:row.isInline,isMutable:row.isMutable,isConstructed:row.isConstructed,removed:row.removed??null,calls:row.calls}:null})}));
 const integrity={status:incomplete?'INCOMPLETE_EVIDENCE':'TRACKED_SHEETS_RECORDED_NO_REMOVAL_APPROVAL',
  trackedStyleSheetCount:session.headers.size,readableStyleSheetCount:sheets.length,
  unreadableStyleSheetIds,unknownUsageStyleSheetIds,emptyStyleSheetIds,invalidRuleRanges,
  removedStyleSheetCount:session.removedIds?.size??0,cachedRemovedStyleSheetCount,changedStyleSheetIds,
  fullUiStateCoverageProven:false,cssRemovalAuthorized:false,unreadableOriginals};
 const metrics=(await session.cdp.send('Performance.getMetrics')).metrics||[];
 const selected=Object.fromEntries(metrics.filter(x=>['RecalcStyleDuration','LayoutDuration','ScriptDuration','TaskDuration','RecalcStyleCount','LayoutCount','JSHeapUsedSize'].includes(x.name)).map(x=>[x.name,x.value]));
 return{viewport,theme,scope,views,sheets,metrics:selected,integrity};
 }finally{if(session.releaseOriginalOwners)await session.releaseOriginalOwners()}
}

/**
 * Browser QA admission, not permission to remove CSS.
 * The reporting API stays diagnostic-only; consumers of coverage evidence
 * must explicitly reject incomplete captures before reporting a passing case.
 */
export function assertCssRuleUsageComplete(result,label='CSS rule usage'){
 const integrity=result?.integrity;
 const sheets=result?.sheets;
 if(integrity?.status!=='TRACKED_SHEETS_RECORDED_NO_REMOVAL_APPROVAL'||
    !Array.isArray(sheets)||!sheets.length||
    sheets.length!==integrity.readableStyleSheetCount||
    integrity.cssRemovalAuthorized!==false||
    integrity.fullUiStateCoverageProven!==false||
    !Array.isArray(integrity.unreadableStyleSheetIds)||integrity.unreadableStyleSheetIds.length||
    !Array.isArray(integrity.unknownUsageStyleSheetIds)||integrity.unknownUsageStyleSheetIds.length||
    !Array.isArray(integrity.changedStyleSheetIds)||integrity.changedStyleSheetIds.length||
    integrity.invalidRuleRanges!==0||
    sheets.some(s=>!Number.isSafeInteger(s.rawBytes)||s.rawBytes<=0||
      !Number.isSafeInteger(s.usedBytes)||s.usedBytes<0||s.usedBytes>s.rawBytes||
      s.unusedBytes!==s.rawBytes-s.usedBytes)){
  const status=integrity?.status??'MISSING_INTEGRITY';
  // Counts only: never print CSS source text, URLs, or untrusted stylesheet content in CI logs.
  const details={tracked:integrity?.trackedStyleSheetCount??null,
   readable:integrity?.readableStyleSheetCount??null,
   returnedSheets:Array.isArray(sheets)?sheets.length:null,
   unreadable:integrity?.unreadableStyleSheetIds?.length??null,
   unknown:integrity?.unknownUsageStyleSheetIds?.length??null,
   empty:integrity?.emptyStyleSheetIds?.length??null,
   invalidRanges:integrity?.invalidRuleRanges??null,
   removed:integrity?.removedStyleSheetCount??null,
   cachedRemoved:integrity?.cachedRemovedStyleSheetCount??null,
   changed:integrity?.changedStyleSheetIds?.length??null,
   unreadableOriginals:integrity?.unreadableOriginals??null};
  throw Error(label+': incomplete CSS rule usage evidence ('+status+', counts='+JSON.stringify(details)+'); browser coverage QA must not pass');
 }
 return result;
}
