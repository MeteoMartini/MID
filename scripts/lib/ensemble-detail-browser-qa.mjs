/** Interaction regression for real MID EnsemblePanel/Recharts detail cards.
 * Uses the existing deterministic day-3 hazard fixture; it does not fabricate DOM.
 * Pointer/keyboard actions are native browser input. Deliberately constructed
 * IME/defaultPrevented events are separately identified as synthetic edge probes. */
import assert from 'node:assert/strict';
import {join} from 'node:path';

export async function verifyEnsembleDetailInteraction({page,canvas,width,height,theme,fontScale,evidenceDir}){
 const touch=width<=834;
 const card=page.locator('[data-mid-ensemble-tooltip]');
 let openCount=0;
 const expectHidden=async reason=>{try{await card.waitFor({state:'hidden',timeout:8000})}catch(error){throw new Error(reason+': '+String(error))}};
 const openHazardDay=async()=>{
  openCount++;
  await canvas.scrollIntoViewIfNeeded();
  if(touch){
   const point=await canvas.evaluate(host=>{
    const tick=host.querySelectorAll('.recharts-xAxis .recharts-cartesian-axis-tick-line')[2];
    const axis=host.querySelector('.recharts-yAxis .recharts-cartesian-axis-line');
    if(!tick||!axis)throw Error('Actual day-3 axis geometry unavailable');
    const x=tick.getBoundingClientRect(),y=axis.getBoundingClientRect();
    return{x:x.x,y:y.y+y.height/2};
   });
   await page.touchscreen.tap(point.x,point.y);
  }else{
   await canvas.focus();await canvas.press('Home');
   await canvas.press('ArrowRight');await canvas.press('ArrowRight');
  }
  try{await card.waitFor({state:'visible',timeout:8000})}catch(error){throw new Error('Opening day-3 card '+openCount+': '+String(error))}
  assert.match(await card.innerText(),/90 kt/,'The original synthetic day-3 hazard value must remain visible');
 };
 const dismissButton=()=>touch?card.getByRole('button',{name:'Schließen',exact:true}):page.getByRole('button',{name:'Tooltip schließen',exact:true});
 const pointerActivate=async locator=>touch?locator.tap():locator.click();
 const expectOpen=async expected=>{
  await page.waitForFunction(value=>{
   const details=document.querySelector('[data-mid-ensemble-tooltip] details');
   return !!details&&details.open===value;
  },expected,{timeout:4000});
  assert.equal(await card.isVisible(),true,'Interacting with uncertainty details must preserve the forecast card');
 };
 await openHazardDay();
 assert.equal(await card.getAttribute('role'),'group','A card containing native controls must be exposed as a group');
 assert.equal(await card.getAttribute('aria-label'),'Ensemble-Tagesdetails','Detail group needs an accessible name');
 assert.equal(await card.getAttribute('tabindex'),null,'The entire detail group must not act as a second close button');
 const summary=card.locator('summary').filter({hasText:'Unsicherheitskontext'});
 assert.equal(await summary.count(),1,'One shared uncertainty disclosure must replace nested hazard popups');
 await expectOpen(false);
 await pointerActivate(summary);await expectOpen(true);
 const visibleContent=await card.innerText();
 assert.match(visibleContent,/Sichtbarer Wert:/,'Value provenance must remain available inside the card');
 assert.match(visibleContent,/Ensemble\/Umfeld/,'Probabilistic qualification must remain in the card');
 assert.match(visibleContent,/Warnstufe nicht automatisch/,'Derived ensemble context must retain the official-warning distinction');
 assert.equal(await page.locator('.ensemble-info-popover').count(),0,'Uncertainty context must not open another portal');
 await pointerActivate(card.locator('.ensemble-hazard-info>span').first());await expectOpen(true);
 await summary.focus();await summary.press('Enter');await expectOpen(false);
 await summary.press('Space');await expectOpen(true);
 const navigationIsolation=[];
 if(width===1440&&theme==='light'&&fontScale===1){
  const selectedDay=await card.locator('.trend-tooltip-head').innerText();
  for(const key of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End']){
   await summary.press(key);await expectOpen(true);
   assert.equal(await card.locator('.trend-tooltip-head').innerText(),selectedDay,'Keys inside the disclosure must not change the selected forecast day: '+key);
   navigationIsolation.push(key);
  }
  await summary.scrollIntoViewIfNeeded();
 }
 const focus=await summary.evaluate(node=>({active:document.activeElement===node,visible:node.matches(':focus-visible'),outline:getComputedStyle(node).outlineStyle}));
 assert.equal(focus.active,true,'Native disclosure keyboard focus must stay on the summary');
 assert.equal(focus.visible,true,'Keyboard focus must remain visible');
 assert.notEqual(focus.outline,'none','Disclosure keyboard focus requires a visible outline');
 const geometry=await card.evaluate(node=>{
  const rect=node.getBoundingClientRect(),summary=node.querySelector('summary')?.getBoundingClientRect();
  return{left:rect.left,right:rect.right,top:rect.top,bottom:rect.bottom,width:rect.width,height:rect.height,
   clientWidth:node.clientWidth,scrollWidth:node.scrollWidth,clientHeight:node.clientHeight,scrollHeight:node.scrollHeight,
   summary:summary?{width:summary.width,height:summary.height}:null};
 });
 const close=await dismissButton().boundingBox();
 assert.ok(close&&close.width>=44&&close.height>=44,'Explicit close target must be at least 44 by 44 CSS pixels');
 let desktopCloseVisibility=null;
 if(!touch){
  const opacity=await dismissButton().evaluate(node=>Number.parseFloat(getComputedStyle(node).opacity));
  const containedByCard=close.x>=geometry.left-1&&close.x+close.width<=geometry.right+1&&close.y>=geometry.top-1&&close.y+close.height<=geometry.bottom+1;
  assert.ok(containedByCard,'Desktop close target must lie within the visible detail card, not beside it');
  assert.ok(opacity>0,'Desktop close control must not be transparent');
  desktopCloseVisibility={opacity,containedByCard};
 }
 assert.ok(geometry.summary&&geometry.summary.width>=44&&geometry.summary.height>=44,'Uncertainty summary must have a comfortable touch target');
 assert.ok(geometry.left>=-1&&geometry.right<=width+1,'Expanded card must remain within viewport width');
 assert.ok(geometry.top>=-1&&geometry.bottom<=height+1,'Expanded card must remain within viewport height');
 assert.ok(geometry.scrollWidth<=geometry.clientWidth+2,'Expanded card must not require horizontal scrolling');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,'Details must not create page overflow');
 const suffix=width+'-'+theme+'-'+Math.round(fontScale*100)+'pct';
 await page.screenshot({path:join(evidenceDir,'detail-'+suffix+'.png'),animations:'disabled'});
 const syntheticEdges=await summary.evaluate(node=>{
  const probes=[{label:'Alt+Escape',altKey:true},{label:'Control+Escape',ctrlKey:true},{label:'Meta+Escape',metaKey:true},{label:'Shift+Escape',shiftKey:true},{label:'composing Escape',isComposing:true},{label:'already handled Escape',prevented:true}];
  return probes.map(({label,prevented,...init})=>{
   const event=new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true,...init});
   if(prevented)event.preventDefault();
   node.dispatchEvent(event);
   return{label,cardStillConnected:node.isConnected};
  });
 });
 assert.ok(syntheticEdges.every(probe=>probe.cardStillConnected),'IME/modified/already-handled Escape must not close the card');
 assert.equal(await card.isVisible(),true,'Ignored Escape events must not leak to document dismissal');
 await summary.press('Escape');await expectHidden('Plain Escape dismissal');
 await openHazardDay();
 await pointerActivate(dismissButton());await expectHidden('Explicit close dismissal');
 let hoverResume=false;
 if(!touch){
  const point=await canvas.evaluate(host=>{const tick=host.querySelectorAll('.recharts-xAxis .recharts-cartesian-axis-tick-line')[3].getBoundingClientRect(),axis=host.querySelector('.recharts-yAxis .recharts-cartesian-axis-line').getBoundingClientRect();return{x:tick.x,y:axis.y+axis.height/2}});
  await page.mouse.move(point.x,point.y);await card.waitFor({state:'visible',timeout:8000});
  await page.keyboard.press('Escape');await expectHidden('Resumed hover Escape dismissal');
  hoverResume=true;
 }
 await openHazardDay();
 await pointerActivate(card.locator('.trend-tooltip-head'));await expectHidden('Background dismissal');
 return{pointer:touch?'touch':'mouse',dayIndex:2,disclosurePointer:true,disclosureEnter:true,disclosureSpace:true,
  focus,geometry,closeTarget:{width:close.width,height:close.height},syntheticEdges,navigationIsolation,desktopCloseVisibility,
  escape:true,explicitClose:true,backgroundDismiss:true,hoverResume,contextTextPointer:true,syntheticForecast:true};
}
