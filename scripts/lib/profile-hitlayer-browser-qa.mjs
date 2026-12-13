import assert from 'node:assert/strict';

const hitSelector='.cockpit-meteogram-pro__hitlayer > button';

async function selectedHour(page){
 const selected=await page.locator(`${hitSelector}.active`).evaluateAll(nodes=>nodes.map(node=>node.dataset.midProfileHour));
 assert.equal(selected.length,1,'The profile has one selected hour');
 return selected[0];
}

async function measure(page){
 return page.locator('.cockpit-weather-profile .cockpit-meteogram-pro__canvas').evaluate(canvas=>{
  const layer=canvas.querySelector('.cockpit-meteogram-pro__hitlayer'),svg=canvas.querySelector('.cockpit-meteogram-pro__svg'),bands=[...canvas.querySelectorAll('.thermal-feel-band')];
  const rect=node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
  const ownerAt=(x,y)=>document.elementFromPoint(x,y)?.closest('button[data-mid-profile-hour]')?.dataset.midProfileHour??null;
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
    centerOwner:ownerAt(bounds.x+bounds.width/2,bounds.y+bounds.height/2),paintOwner:paint?ownerAt(paint.x+paint.width/2,paint.y+paint.height/2):null,
    edgeInset,paintInset,edgeOwners:{targetLeft:ownerAt(bounds.x+edgeInset,bounds.y+bounds.height/2),targetRight:ownerAt(bounds.right-edgeInset,bounds.y+bounds.height/2),paintLeft:paint?ownerAt(paint.x+paintInset,paint.y+paint.height/2):null,paintRight:paint?ownerAt(paint.right-paintInset,paint.y+paint.height/2):null}};
  });
  return {viewport:{width:innerWidth,height:innerHeight,documentWidth:document.documentElement.scrollWidth},media:{coarse:matchMedia('(pointer:coarse)').matches,fine:matchMedia('(pointer:fine)').matches,anyCoarse:matchMedia('(any-pointer:coarse)').matches,hover:matchMedia('(hover:hover)').matches},layer:layerBounds,svg:{bounds:rect(svg),viewBox:{x:viewBox.x,y:viewBox.y,width:viewBox.width,height:viewBox.height},screenCTM:{a:screen.a,b:screen.b,c:screen.c,d:screen.d,e:screen.e,f:screen.f}},points};
 });
}

/** Real component/browser checks. Tiny current-time anchors remain in geometry and
 * keyboard checks; their subpixel pointer accuracy is not a touch-target claim. */
export async function verifyProfileHitlayerInteraction({page,label='24-hour profile',touch=false}){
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
  assert.ok(point.paintSvg.left>=point.canonical.left-svgTolerance&&point.paintSvg.right<=point.canonical.right+svgTolerance,`${label}: painted band remains in its canonical hour column (${point.title})`);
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
 await regular.scrollIntoViewIfNeeded();
 current=(await measure(page)).points[regularIndex];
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
 await page.keyboard.press('Home');
 assert.equal(await selectedHour(page),points[0].id,`${label}: chart Home selects the first point`);
 assert.equal(await canvas.evaluate(node=>node===document.activeElement),true,`${label}: chart navigation retains chart focus`);

 const toggle=page.locator('.cockpit-weather-profile .mid-we-detail-toggle'),wasExpanded=await toggle.getAttribute('aria-expanded');
 if(wasExpanded!=='true')await toggle.click();
 const previous=page.getByRole('button',{name:'Vorheriger Zeitpunkt',exact:true}),next=page.getByRole('button',{name:'Nächster Zeitpunkt',exact:true});
 await next.scrollIntoViewIfNeeded();
 const alternative=await page.locator('.cockpit-weather-profile__stepper > button').evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return {name:node.getAttribute('aria-label'),width:r.width,height:r.height,disabled:node.disabled}}));
 assert.equal(alternative.length,2,`${label}: previous/next hour controls are available`);
 assert.ok(alternative.every(target=>target.width>=24&&target.height>=24),`${label}: existing alternative controls retain their measured 24px floor`);
 assert.equal(await previous.isDisabled(),true,`${label}: previous is disabled at the first point`);
 if(touch)await next.tap();else await next.click();
 assert.equal(await selectedHour(page),points[1].id,`${label}: visible next control selects the same next hour`);
 if(touch)await previous.tap();else await previous.click();
 assert.equal(await selectedHour(page),points[0].id,`${label}: visible previous control returns to the same first point`);
 const ordinaryTargets=await page.locator('.cockpit-weather-profile > .cockpit-meteogram-pro__head button').evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return {name:node.getAttribute('aria-label')||node.textContent?.trim(),width:r.width,height:r.height}}));
 assert.ok(ordinaryTargets.length>0&&ordinaryTargets.every(target=>target.width>=44&&target.height>=44),`${label}: ordinary profile-toolbar targets retain 44px dimensions`);
 const result={geometry,regularHour:{index:regularIndex,id:expected,title:points[regularIndex].title},lastRegularHour:{index:lastRegularIndex,id:lastExpected,title:points[lastRegularIndex].title},input:touch?'touch':'mouse',nativeCenter:center,nativePaintedCenter:painted,nativeLastCenter:lastCenter,keyboard:{buttonHomeEnd:true,chartHomeEnd:true,arrows:true},alternative,ordinaryTargets,partialAnchors:points.filter(point=>!point.regularHour).map(point=>({id:point.id,title:point.title,width:point.bounds.width,physicalPaintOverhang:point.physicalPaintOverhang})),subpixelAnchors:points.filter(point=>point.bounds.width<1).map(point=>({id:point.id,title:point.title,width:point.bounds.width}))};
 if(wasExpanded!=='true')await toggle.click();
 return result;
}
