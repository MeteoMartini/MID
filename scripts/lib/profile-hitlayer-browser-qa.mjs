import assert from 'node:assert/strict';

const hitSelector='.cockpit-meteogram-pro__hitlayer > button';
const profileSelector='.cockpit-weather-profile';
const detailsSelector=`${profileSelector} .cockpit-meteogram-pro__datafield`;

async function settledLayout(page){
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
}

/** The visible alternative is deliberately larger than the exact chart columns.
 * All events use the browser's real hit testing; no dispatchEvent or force. */
export async function verifyProfileStepperInteraction({page,label='24-hour profile',touch=false,hourIds,detailed=true}){
 const ids=hourIds??await page.locator(hitSelector).evaluateAll(nodes=>nodes.map(node=>node.dataset.midProfileHour));
 assert.ok(ids.length>2,`${label}: stepper has real first, middle and last hours`);
 const canvas=page.locator(`${profileSelector} .cockpit-meteogram-pro__canvas`);
 const previous=page.getByRole('button',{name:'Vorheriger Zeitpunkt',exact:true});
 const next=page.getByRole('button',{name:'Nächster Zeitpunkt',exact:true});
 const history=[];
 const expectIndex=async(index,action)=>{
  assert.equal(await selectedHour(page),ids[index],`${label}: ${action} selects its actual hour`);
  assert.equal(await previous.isDisabled(),index===0,`${label}: previous is disabled only at the first hour (${action})`);
  assert.equal(await next.isDisabled(),index===ids.length-1,`${label}: next is disabled only at the last hour (${action})`);
  history.push({action,index,id:ids[index]});
 };
 // The caller already exercises chart Home/End in every profile. Repeat that
 // setup only for the six additional detailed interaction cases.
 if(detailed){await canvas.focus();await page.keyboard.press('Home')}
 await expectIndex(0,'first hour before stepper');
 await next.scrollIntoViewIfNeeded();
 await settledLayout(page);
 const targets=await page.locator(`${profileSelector} .cockpit-weather-profile__stepper > button`).evaluateAll(nodes=>nodes.map(node=>{
  const r=node.getBoundingClientRect();
  const probes=[['center',r.width/2,r.height/2],['left',1,r.height/2],['right',r.width-1,r.height/2],['top',r.width/2,1],['bottom',r.width/2,r.height-1]];
  return {name:node.getAttribute('aria-label'),x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height,disabled:node.disabled,
   probes:probes.map(([edge,x,y])=>({edge,x,y,owns:document.elementFromPoint(r.x+x,r.y+y)?.closest('button')===node}))};
 }));
 assert.equal(targets.length,2,`${label}: exactly two visible previous/next controls`);
 assert.ok(targets.every(target=>target.width>=44&&target.height>=44),`${label}: both real stepper targets meet 44 × 44 CSS px: ${JSON.stringify(targets)}`);
 assert.ok(targets[0].right<=targets[1].x+.125||targets[1].right<=targets[0].x+.125||targets[0].bottom<=targets[1].y+.125||targets[1].bottom<=targets[0].y+.125,`${label}: stepper targets do not overlap`);
 for(const target of targets)for(const probe of target.probes)assert.equal(probe.owns,true,`${label}: ${target.name} owns its ${probe.edge} hit point`);
 // Test each edge, not just the enlarged bounding box. Return to the same
 // first hour after each pair, so an off-by-one cannot cancel unnoticed.
 const edgeInput=async(button,edge)=>{
  await button.scrollIntoViewIfNeeded();
  await settledLayout(page);
  // Locator position is relative to the padding box; these probes are the
  // actual border-box edges. Re-read viewport coordinates after scrolling.
  const point=await button.evaluate((node,edge)=>{const r=node.getBoundingClientRect();const x=edge==='left'?r.left+1:edge==='right'?r.right-1:r.left+r.width/2;const y=edge==='top'?r.top+1:edge==='bottom'?r.bottom-1:r.top+r.height/2;return {x,y,owns:document.elementFromPoint(x,y)?.closest('button')===node}},edge);
  assert.equal(point.owns,true,`${label}: fresh ${edge} event coordinate belongs to its actual control`);
  if(touch)await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);
 };
 for(const edge of detailed?['left','right','top','bottom']:[]){
  await edgeInput(next,edge);
  await expectIndex(1,`next ${edge} ${touch?'tap':'click'}`);
  await edgeInput(previous,edge);
  await expectIndex(0,`previous ${edge} ${touch?'tap':'click'}`);
 }
 if(touch)await next.tap();else await next.click();await expectIndex(1,'next center');
 if(touch)await previous.tap();else await previous.click();await expectIndex(0,'previous center');
 for(const key of detailed?['Enter','Space']:[]){
  await next.press(key);await expectIndex(1,`next ${key}`);
  await previous.press(key);await expectIndex(0,`previous ${key}`);
 }
 if(detailed){
  await canvas.focus();await page.keyboard.press('End');await expectIndex(ids.length-1,'End boundary');
  if(touch)await previous.tap();else await previous.click();await expectIndex(ids.length-2,'previous from last');
  if(touch)await next.tap();else await next.click();await expectIndex(ids.length-1,'next to last');
  await canvas.focus();await page.keyboard.press('Home');await expectIndex(0,'Home boundary restored');
 }
 return {targets,input:touch?'touch':'mouse',detailed,history,keyboard:detailed?['Enter','Space']:[],edges:detailed?['left','right','top','bottom']:[]};
}

/** Text-only enlargement of the actual consumer, including fixed-px descendants.
 * This is a measured text stress test, not a claim about native Dynamic Type or
 * browser zoom. All inline styles are restored even after a failing assertion. */
export async function verifyProfileDetailReflow({page,label='24-hour details',scale=1,screenshotPath}){
 assert.ok([1,1.5,2].includes(scale),`${label}: supported text stress scale`);
 const toggle=page.locator(`${profileSelector} .mid-we-detail-toggle`),wasExpanded=await toggle.getAttribute('aria-expanded');
 if(wasExpanded!=='true')await toggle.click();
 const details=page.locator(detailsSelector);
 const baseline=await page.evaluate(({detailsSelector,profileSelector,scale})=>{
  const field=document.querySelector(detailsSelector),heading=document.querySelector(`${profileSelector} > .cockpit-meteogram-pro__head > span`);
  const roots=[field,heading].filter(Boolean);
  const nodes=[...new Set(roots.flatMap(root=>[root,...root.querySelectorAll('*')]))].filter(node=>node instanceof HTMLElement&&node.getClientRects().length);
  const saved=nodes.map((node,index)=>({index,style:node.getAttribute('style'),fontSize:parseFloat(getComputedStyle(node).fontSize),text:node.textContent}));
  nodes.forEach((node,index)=>{node.dataset.midReflowQa=String(index);if(scale!==1)node.style.setProperty('font-size',`${saved[index].fontSize*scale}px`,'important')});
  return {saved,fieldText:field.textContent,headingText:heading?.textContent??''};
 },{detailsSelector,profileSelector,scale});
 let evidence;
 try{
  await settledLayout(page);
  evidence=await page.evaluate(({detailsSelector,profileSelector,baseline,scale})=>{
   const field=document.querySelector(detailsSelector),profile=document.querySelector(profileSelector),heading=profile.querySelector(':scope > .cockpit-meteogram-pro__head > span');
   const rect=node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height}};
   const visible=node=>node.getClientRects().length&&getComputedStyle(node).visibility!=='hidden'&&getComputedStyle(node).display!=='none';
   const textRects=node=>{
    const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT),runs=[];
    for(let text=walker.nextNode();text;text=walker.nextNode()){
     if(!text.textContent.trim()||!visible(text.parentElement))continue;
     const range=document.createRange();range.selectNodeContents(text);
     const boxes=[...range.getClientRects()].filter(r=>r.width&&r.height).map(r=>({x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height}));
     if(boxes.length)runs.push({text:text.textContent,parent:text.parentElement.tagName,fontSize:parseFloat(getComputedStyle(text.parentElement).fontSize),boxes});
    }
    return runs;
   };
   const candidates=[...field.querySelectorAll('dt,dd,.profile-temperature-values > span,.cockpit-weather-profile__stepper > strong,.cockpit-meteogram-pro__tooltip-head b'),heading].filter(node=>node&&visible(node));
   const targets=candidates.map((node,index)=>{
    const style=getComputedStyle(node),runs=textRects(node),clips=[];
    for(let ancestor=node;ancestor&&profile.contains(ancestor);ancestor=ancestor.parentElement){
     const css=getComputedStyle(ancestor),box=ancestor.getBoundingClientRect();
     if(/hidden|clip|auto|scroll/.test(`${css.overflowX} ${css.overflowY}`))clips.push({tag:ancestor.tagName,className:ancestor.className,x:box.x+ancestor.clientLeft,y:box.y+ancestor.clientTop,right:box.x+ancestor.clientLeft+ancestor.clientWidth,bottom:box.y+ancestor.clientTop+ancestor.clientHeight,overflowX:css.overflowX,overflowY:css.overflowY});
    }
    return {index,tag:node.tagName,className:node.className,text:node.textContent,box:rect(node),clientWidth:node.clientWidth,scrollWidth:node.scrollWidth,overflow:style.overflow,textOverflow:style.textOverflow,whiteSpace:style.whiteSpace,runs,clips};
   });
   const rowPairs=[...field.querySelectorAll('dl > div')].flatMap(row=>{
    const dt=row.querySelector(':scope > dt'),dd=row.querySelector(':scope > dd');
    return dt&&dd&&visible(dt)&&visible(dd)?[{label:dt.textContent,term:textRects(dt).flatMap(run=>run.boxes),value:textRects(dd).flatMap(run=>run.boxes)}]:[];
   });
   const fonts=baseline.saved.map(saved=>{const node=document.querySelector(`[data-mid-reflow-qa="${saved.index}"]`);return {index:saved.index,text:saved.text,before:saved.fontSize,expected:saved.fontSize*scale,actual:node?parseFloat(getComputedStyle(node).fontSize):null}});
   return {scale,viewport:{width:innerWidth,height:innerHeight,documentWidth:document.documentElement.scrollWidth},field:rect(field),fieldText:field.textContent,headingText:heading?.textContent??'',targets,rowPairs,fonts,
    stepper:[...field.querySelectorAll('.cockpit-weather-profile__stepper > button')].map(node=>({name:node.getAttribute('aria-label'),...rect(node)}))};
  },{detailsSelector,profileSelector,baseline,scale});
  if(screenshotPath)await details.screenshot({path:screenshotPath});
  assert.equal(evidence.fieldText,baseline.fieldText,`${label}: all parameter labels and values survive text enlargement`);
  assert.equal(evidence.headingText,baseline.headingText,`${label}: header text remains complete`);
  assert.ok(evidence.fonts.length>=20,`${label}: actual fixed-px and inherited text descendants are measured`);
  for(const font of evidence.fonts)assert.ok(Number.isFinite(font.actual)&&Math.abs(font.actual-font.expected)<=.05,`${label}: computed text scale ${scale} for ${font.text?.slice(0,60)}: ${font.actual} vs ${font.expected}`);
  assert.ok(evidence.viewport.documentWidth<=evidence.viewport.width+1,`${label}: enlarged data do not widen the page`);
  assert.ok(evidence.targets.filter(target=>target.tag==='DT').length>=10,`${label}: actual compact and expanded parameter labels are inspected`);
  assert.equal(evidence.targets.filter(target=>target.className==='profile-temperature-values').length,1,`${label}: real temperature/UTCI/dewpoint group is present`);
  for(const target of evidence.targets){
   assert.ok(target.runs.length,`${label}: ${target.tag} ${target.text} retains real rendered text`);
   assert.notEqual(target.textOverflow,'ellipsis',`${label}: ${target.text} is not ellipsized`);
   if(target.clientWidth)assert.ok(target.scrollWidth<=target.clientWidth+1,`${label}: local ${target.tag} ${target.text} does not hide horizontal text (${target.scrollWidth}/${target.clientWidth})`);
   for(const run of target.runs)for(const box of run.boxes){
    assert.ok(box.x>=target.box.x-1&&box.right<=target.box.right+1,`${label}: actual text range stays in ${target.tag} ${target.text}: ${JSON.stringify({box,owner:target.box})}`);
    for(const clip of target.clips){
     if(/hidden|clip|auto|scroll/.test(clip.overflowX))assert.ok(box.x>=clip.x-1&&box.right<=clip.right+1,`${label}: ${run.text} is not clipped by ${clip.className} horizontally`);
     if(/hidden|clip/.test(clip.overflowY))assert.ok(box.y>=clip.y-1&&box.bottom<=clip.bottom+1,`${label}: ${run.text} is not clipped by ${clip.className} vertically`);
    }
   }
  }
  for(const row of evidence.rowPairs)for(const term of row.term)for(const value of row.value){
   const overlapX=Math.min(term.right,value.right)-Math.max(term.x,value.x),overlapY=Math.min(term.bottom,value.bottom)-Math.max(term.y,value.y);
   assert.ok(overlapX<=1||overlapY<=1,`${label}: ${row.label} and its value have no overlapping text ranges`);
  }
  assert.equal(evidence.stepper.length,2,`${label}: both hour controls remain present under text stress`);
  assert.ok(evidence.stepper.every(target=>target.width>=44&&target.height>=44),`${label}: text stress preserves 44px hour targets`);
  return evidence;
 }catch(error){error.profileReflowEvidence=evidence;throw error}
 finally{
  await page.evaluate(saved=>{for(const entry of saved){const node=document.querySelector(`[data-mid-reflow-qa="${entry.index}"]`);if(!node)continue;if(entry.style===null)node.removeAttribute('style');else node.setAttribute('style',entry.style);delete node.dataset.midReflowQa}},baseline.saved);
  await settledLayout(page);
  if(wasExpanded!=='true')await toggle.click();
 }
}

async function selectedHour(page){
 const selected=await page.locator(`${hitSelector}.active`).evaluateAll(nodes=>nodes.map(node=>node.dataset.midProfileHour));
 assert.equal(selected.length,1,'The profile has one selected hour');
 return selected[0];
}

async function measure(page){
 return page.locator('.cockpit-weather-profile .cockpit-meteogram-pro__canvas').evaluate(canvas=>{
  const layer=canvas.querySelector('.cockpit-meteogram-pro__hitlayer'),svg=canvas.querySelector('.cockpit-meteogram-pro__svg'),bands=[...canvas.querySelectorAll('.impact-band')];
  const rect=node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
  const ownerAt=(x,y)=>document.elementFromPoint(x,y)?.closest('button[data-mid-profile-hour]')?.dataset.midProfileHour??null;
  // Impact bands share the instant/hour selection cells. Thermal-feel intervals
  // have a separate, forward-validity axis and must not be relabelled as hit cells.
  // Horizontal ownership is probed on the visible hit-layer centre. In landscape
  // the source band can lie below the viewport; its real tap is tested after
  // native scrolling below, without forcing a click outside the viewport.
  const layerBounds=rect(layer),viewBox=svg.viewBox.baseVal,screen=svg.getScreenCTM(),inverse=screen.inverse();
  const svgX=(x,y)=>new DOMPoint(x,y).matrixTransform(inverse).x;
  const points=[...layer.querySelectorAll(':scope > button')].map((button,index)=>{
   const style=getComputedStyle(button),bounds=rect(button),band=bands[index],paint=band?rect(band):null;
   const leftRatio=parseFloat(button.style.left)/100,widthRatio=parseFloat(button.style.width)/100,paintTitle=band?.querySelector('title')?.textContent??'',edgeInset=Math.min(1,bounds.width/4),paintInset=paint?Math.min(1,paint.width/4):0;
   return {id:button.dataset.midProfileHour,title:button.title,bounds,paint,paintTitle,regularHour:/^\d{1,2}:00:/.test(paintTitle),inlineLeft:button.style.left,inlineWidth:button.style.width,minInlineSize:style.minInlineSize,paddingLeft:style.paddingLeft,paddingRight:style.paddingRight,
    declaredBounds:{x:layerBounds.x+leftRatio*layerBounds.width,width:widthRatio*layerBounds.width},
    canonical:{left:viewBox.x+leftRatio*viewBox.width,right:viewBox.x+(leftRatio+widthRatio)*viewBox.width},
    paintSvg:paint?{left:svgX(paint.x,paint.y+paint.height/2),right:svgX(paint.right,paint.y+paint.height/2)}:null,
    physicalPaintOverhang:paint?{left:Math.max(0,bounds.x-paint.x),right:Math.max(0,paint.right-bounds.right)}:null,
    centerOwner:ownerAt(bounds.x+bounds.width/2,bounds.y+bounds.height/2),paintOwner:paint?ownerAt(paint.x+paint.width/2,bounds.y+bounds.height/2):null,
    edgeInset,paintInset,edgeOwners:{targetLeft:ownerAt(bounds.x+edgeInset,bounds.y+bounds.height/2),targetRight:ownerAt(bounds.right-edgeInset,bounds.y+bounds.height/2),paintLeft:paint?ownerAt(paint.x+paintInset,bounds.y+bounds.height/2):null,paintRight:paint?ownerAt(paint.right-paintInset,bounds.y+bounds.height/2):null}};
  });
  return {viewport:{width:innerWidth,height:innerHeight,documentWidth:document.documentElement.scrollWidth},media:{coarse:matchMedia('(pointer:coarse)').matches,fine:matchMedia('(pointer:fine)').matches,anyCoarse:matchMedia('(any-pointer:coarse)').matches,hover:matchMedia('(hover:hover)').matches},layer:layerBounds,svg:{bounds:rect(svg),viewBox:{x:viewBox.x,y:viewBox.y,width:viewBox.width,height:viewBox.height},screenCTM:{a:screen.a,b:screen.b,c:screen.c,d:screen.d,e:screen.e,f:screen.f}},points};
 });
}

/** Real component/browser checks. Tiny current-time anchors remain in geometry and
 * keyboard checks; their subpixel pointer accuracy is not a touch-target claim. */
export async function verifyProfileHitlayerInteraction({page,label='24-hour profile',touch=false,detailedStepper=true}){
 const canvas=page.locator('.cockpit-weather-profile .cockpit-meteogram-pro__canvas');
 await canvas.scrollIntoViewIfNeeded();
 await page.mouse.move(0,0);
 const geometry=await measure(page),points=geometry.points,tolerance=.125,svgTolerance=tolerance/Math.hypot(geometry.svg.screenCTM.a,geometry.svg.screenCTM.b);
 assert.ok(points.length>2,`${label}: real hourly points are present`);
 assert.ok(geometry.viewport.documentWidth<=geometry.viewport.width+1,`${label}: profile does not widen the page`);
 for(let index=0;index<points.length;index++){
  const point=points[index],next=points[index+1];
  assert.ok(point.bounds.width>0&&point.paint,`${label}: ${point.title} has a painted time column and target`);
  assert.ok(point.bounds.x>=geometry.layer.x-tolerance&&point.bounds.right<=geometry.layer.right+tolerance,`${label}: hour target stays inside its plot`);
  assert.ok(!next||point.bounds.right<=next.bounds.x+tolerance,`${label}: hour targets must not overlap (${point.title})`);
  assert.ok(Math.abs(point.bounds.x-point.declaredBounds.x)<=tolerance&&Math.abs(point.bounds.width-point.declaredBounds.width)<=tolerance,`${label}: CSS must preserve the declared hour-column geometry (${point.title})`);
  // SVG's default aspect ratio can center a rounded viewBox inside a fractional
  // CSS width. Compare every painted band and declared column in the common SVG
  // coordinate space, including the partial current-time anchor. The physical
  // pixel tolerance is unchanged; screen CTM only converts its units.
  assert.ok(point.paintSvg.left>=point.canonical.left-svgTolerance&&point.paintSvg.right<=point.canonical.right+svgTolerance,`${label}: painted band remains in its canonical hour column (${point.title}): ${JSON.stringify({paintSvg:point.paintSvg,canonical:point.canonical,svgTolerance,paintTitle:point.paintTitle,bounds:point.bounds})}`);
  if(point.bounds.width>=2&&point.paint.width>=2){
   assert.equal(point.centerOwner,point.id,`${label}: the target center belongs to its own hour (${point.title})`);
   assert.equal(point.paintOwner,point.id,`${label}: the painted column center belongs to its own hour (${point.title})`);
  }
  if(point.regularHour){
   assert.ok(point.paint.x>=point.bounds.x-tolerance&&point.paint.right<=point.bounds.right+tolerance,`${label}: regular painted column stays physically inside its target (${point.title})`);
   assert.ok(point.bounds.width>=2&&point.paint.width>=2,`${label}: regular hour supports the boundary probe`);
   for(const [edge,owner] of Object.entries(point.edgeOwners))assert.equal(owner,point.id,`${label}: ${edge} belongs to its own hour (${point.title})`);
  }
 }
 // The existing fixture includes a 17:50 current-time anchor narrower than one
 // CSS pixel on phones. Use the first regular clock hour for pointer actions.
 const regularIndex=points.findIndex(point=>point.regularHour),lastRegularIndex=points.findLastIndex(point=>point.regularHour);
 assert.ok(regularIndex>=0,`${label}: a regular clock hour is available`);
 const regular=page.locator(hitSelector).nth(regularIndex),expected=points[regularIndex].id;
 await regular.click();
 assert.equal(await selectedHour(page),expected,`${label}: ordinary locator click selects its hour without force`);
 await regular.scrollIntoViewIfNeeded();
 let current=(await measure(page)).points[regularIndex];
 const center={x:current.bounds.x+current.bounds.width/2,y:current.bounds.y+current.bounds.height/2};
 if(touch)await page.touchscreen.tap(center.x,center.y);else await page.mouse.click(center.x,center.y);
 assert.equal(await selectedHour(page),expected,`${label}: native target-center input selects its hour`);
 await page.locator('.cockpit-weather-profile .impact-band').nth(regularIndex).scrollIntoViewIfNeeded();
 await settledLayout(page);
 current=(await measure(page)).points[regularIndex];
 assert.ok(current.paint.y>=0&&current.paint.bottom<=await page.evaluate(()=>innerHeight),`${label}: actual painted column is visible before native input`);
 const painted={x:current.paint.x+current.paint.width/2,y:current.paint.y+current.paint.height/2};
 if(touch)await page.touchscreen.tap(painted.x,painted.y);else await page.mouse.click(painted.x,painted.y);
 assert.equal(await selectedHour(page),expected,`${label}: native painted-column input selects its hour`);
 const last=page.locator(hitSelector).nth(lastRegularIndex),lastExpected=points[lastRegularIndex].id;
 await last.click();
 assert.equal(await selectedHour(page),lastExpected,`${label}: ordinary click selects the last regular hour`);
 await last.scrollIntoViewIfNeeded();
 current=(await measure(page)).points[lastRegularIndex];
 const lastCenter={x:current.bounds.x+current.bounds.width/2,y:current.bounds.y+current.bounds.height/2};
 if(touch)await page.touchscreen.tap(lastCenter.x,lastCenter.y);else await page.mouse.click(lastCenter.x,lastCenter.y);
 assert.equal(await selectedHour(page),lastExpected,`${label}: native target-center input selects the last regular hour`);

 // Real keyboard events exercise both ownership paths in the production handler.
 await regular.press('End');
 assert.equal(await selectedHour(page),points.at(-1).id,`${label}: hour-button End selects the last hour`);
 assert.equal(await page.evaluate(()=>document.activeElement?.dataset.midProfileHour),points.at(-1).id,`${label}: End moves DOM focus to the last hour`);
 await page.keyboard.press('Home');
 assert.equal(await selectedHour(page),points[0].id,`${label}: hour-button Home selects the first point`);
 assert.equal(await page.evaluate(()=>document.activeElement?.dataset.midProfileHour),points[0].id,`${label}: Home moves DOM focus to the first point`);
 await page.keyboard.press('ArrowRight');
 assert.equal(await selectedHour(page),points[1].id,`${label}: ArrowRight selects the next hour`);
 await page.keyboard.press('ArrowLeft');
 assert.equal(await selectedHour(page),points[0].id,`${label}: ArrowLeft returns to the first point`);
 await canvas.focus();
 await page.keyboard.press('End');
 assert.equal(await selectedHour(page),points.at(-1).id,`${label}: chart End selects the last hour`);
 assert.deepEqual(await page.locator('.cockpit-weather-profile__stepper > button').evaluateAll(nodes=>nodes.map(node=>node.disabled)),[false,true],`${label}: existing End navigation exposes the correct last-hour disabled boundary`);
 await page.keyboard.press('Home');
 assert.equal(await selectedHour(page),points[0].id,`${label}: chart Home selects the first point`);
 assert.deepEqual(await page.locator('.cockpit-weather-profile__stepper > button').evaluateAll(nodes=>nodes.map(node=>node.disabled)),[true,false],`${label}: existing Home navigation exposes the correct first-hour disabled boundary`);
 assert.equal(await canvas.evaluate(node=>node===document.activeElement),true,`${label}: chart navigation retains chart focus`);

 const toggle=page.locator('.cockpit-weather-profile .mid-we-detail-toggle'),wasExpanded=await toggle.getAttribute('aria-expanded');
 if(wasExpanded!=='true')await toggle.click();
 const stepper=await verifyProfileStepperInteraction({page,label,touch,hourIds:points.map(point=>point.id),detailed:detailedStepper});
 const alternative=stepper.targets;
 const ordinaryTargets=await page.locator('.cockpit-weather-profile > .cockpit-meteogram-pro__head button').evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return {name:node.getAttribute('aria-label')||node.textContent?.trim(),width:r.width,height:r.height}}));
 assert.ok(ordinaryTargets.length>0&&ordinaryTargets.every(target=>target.width>=44&&target.height>=44),`${label}: ordinary profile-toolbar targets retain 44px dimensions`);
 const result={geometry,regularHour:{index:regularIndex,id:expected,title:points[regularIndex].title},lastRegularHour:{index:lastRegularIndex,id:lastExpected,title:points[lastRegularIndex].title},input:touch?'touch':'mouse',nativeCenter:center,nativePaintedCenter:painted,nativeLastCenter:lastCenter,keyboard:{buttonHomeEnd:true,chartHomeEnd:true,arrows:true},alternative,stepper,ordinaryTargets,partialAnchors:points.filter(point=>!point.regularHour).map(point=>({id:point.id,title:point.title,width:point.bounds.width,physicalPaintOverhang:point.physicalPaintOverhang})),subpixelAnchors:points.filter(point=>point.bounds.width<1).map(point=>({id:point.id,title:point.title,width:point.bounds.width}))};
 if(wasExpanded!=='true')await toggle.click();
 return result;
}
