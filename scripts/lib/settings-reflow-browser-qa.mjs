import assert from 'node:assert/strict';

const readSettingsHeaderTargets=function(){
 const rect=r=>({left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height});
 const measure=selector=>{
  const element=document.querySelector(selector);if(!element)throw Error('Missing real Settings control '+selector);
  const r=element.getBoundingClientRect(),style=getComputedStyle(element),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
  let painted=element.getClientRects().length>0&&!element.closest('[hidden],[inert],[aria-hidden="true"]');
  for(let current=element;current;current=current.parentElement){const s=getComputedStyle(current);if(s.display==='none'||s.visibility==='hidden'||s.visibility==='collapse'||Number(s.opacity)===0)painted=false}
  return {selector,label:element.getAttribute('aria-label'),rect:rect(r),visible:painted&&r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,hit:hit===element||element.contains(hit),target:r.width>=44&&r.height>=44,computed:{width:style.width,height:style.height,minWidth:style.minWidth,minHeight:style.minHeight,maxHeight:style.maxHeight,padding:style.padding,boxSizing:style.boxSizing}};
 };
 return {close:measure('.settings-titlebar [aria-label="Einstellungen schließen"]'),select:measure('select[aria-label="Einstellungsbereich direkt wählen"]')};
};

const readSettingsNavigation=function(index){
 const nav=document.querySelector('.settings-nav'),button=nav.querySelectorAll('button')[index],n=nav.getBoundingClientRect(),b=button.getBoundingClientRect();
 let painted=button.getClientRects().length>0&&!button.closest('[hidden],[inert],[aria-hidden="true"]');
 for(let current=button;current;current=current.parentElement){const s=getComputedStyle(current);if(s.display==='none'||s.visibility==='hidden'||s.visibility==='collapse'||Number(s.opacity)===0)painted=false}
 const hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2),style=getComputedStyle(button);
 const rect=r=>({left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height});
 return {index,label:button.textContent,activeLabel:document.activeElement?.textContent,focused:document.activeElement===button,visible:painted&&b.left>=n.left-1&&b.right<=n.right+1&&b.top>=n.top-1&&b.bottom<=n.bottom+1,hit:hit===button||button.contains(hit),target:b.width>=44&&b.height>=44,navRect:rect(n),buttonRect:rect(b),computed:{height:style.height,minHeight:style.minHeight},scrollLeft:nav.scrollLeft,scrollWidth:nav.scrollWidth,clientWidth:nav.clientWidth};
};

/** Small hard gate before the existing full reflow/portal matrix. Collect all
 * targeted boundary observations, then reject every actual undersized target.
 * This is the MID 44px product target, not a complete WCAG/device assessment. */
export async function runSettingsTouchTargetQa({call,wait,settle,loadSettings,readySettings,activate,key,closeSettings,settingsFocus,screenshot,evidence}){
 const targets=evidence.touchTargets={scope:'Actual Settings close button and naturally Tab-focused navigation at 700/701/720/721 CSS px and 320x568, Next CSS, Light/Dark. Header select is observation-only unless visibly undersized. No app-wide or native claim',minimumCssPx:44,profiles:[],failures:[],result:'RUNNING'};
 const profiles=[[701,900],[700,900],[720,900],[721,900],[320,568]].flatMap(([width,height])=>['light','dark'].map(theme=>({width,height,theme,design:'next'})));
 for(const profile of profiles){
  const {width,height,theme,design}=profile;
  await loadSettings(width,height,theme,design);await activate('.settings-button');await readySettings('view');await settle();
  const header=await call(readSettingsHeaderTargets.toString()),record={...profile,header,navigation:[]};targets.profiles.push(record);
  const profileFailures=[];
  if(!(header.close.visible&&header.close.hit&&header.close.target))profileFailures.push({control:'close',...header.close});
  if(header.select.visible&&!header.select.target)profileFailures.push({control:'visible-header-select',...header.select});
  const navCount=await call(function(){document.querySelector('.settings-titlebar [aria-label="Einstellungen schließen"]').focus();return document.querySelectorAll('.settings-nav button').length}.toString());
  assert.equal(navCount,9,'All nine actual Settings navigation controls are measured');
  let savedFailureScreenshot=false;
  for(let index=0;index<navCount;index++){
   await key('Tab');
   try{await wait(async()=>{const state=await call(readSettingsNavigation.toString(),index);return state.focused&&state.visible&&state.hit},'Naturally Tab-focused Settings target visible before measurement')}
   catch(error){const state=await call(readSettingsNavigation.toString(),index);record.navigation.push(state);targets.result='FAIL';console.error('MID Settings target focus failure '+JSON.stringify({profile,...state}));await screenshot(`settings-target-focus-failure-${width}x${height}-${theme}-${index}`);throw error}
   const state=await call(readSettingsNavigation.toString(),index);record.navigation.push(state);
   if(!state.target)profileFailures.push({control:'navigation',...state});
   if(profileFailures.length&&!savedFailureScreenshot){await screenshot(`settings-target-failure-${width}x${height}-${theme}`);savedFailureScreenshot=true}
  }
  record.failures=profileFailures;targets.failures.push(...profileFailures.map(failure=>({profile,...failure})));
  console.log('MID Settings target geometry '+JSON.stringify({profile,close:header.close.rect,select:{rect:header.select.rect,visible:header.select.visible},navigation:record.navigation.map(({index,buttonRect,target})=>({index,buttonRect,target})),failureCount:profileFailures.length}));
  await closeSettings('escape');await settingsFocus('.settings-button','Settings target probe close returns focus');
 }
 targets.result=targets.failures.length?'FAIL':'PASS';
 assert.deepEqual(targets.failures,[],'Actual Settings close and naturally focused navigation retain the MID 44px target in both axes');
}

/** Same real SettingsManager, browser and production CSS as the dialog gate.
 * Text ranges are measured independently of scrollWidth: a glyph can paint
 * outside a card while the document itself still has no horizontal overflow.
 * The explicit 2x card-text override is a layout stress test, not OS Dynamic
 * Type, browser zoom, a screen-reader run or a complete WCAG conformance claim.
 */
export async function runSettingsReflowQa({call,wait,settle,loadSettings,readySettings,activate,key,closeSettings,settingsFocus,screenshot,evidence}){
 const reflow=evidence.reflow={scope:'Actual view/weather/units choice cards and three standard-weather toggles; unrelated settings leaves and advanced disclosure remain outside this fixture. The app always enables Next CSS: classic profiles only exercise a deliberately disabled-Next-CSS control, not an offered app design mode',textResize:'Computed choice/unit title/caption font sizes explicitly doubled; toggle text retains production size. No native or browser-zoom claim',profiles:[]};
 const profiles=[[701,900],[700,900],[720,900],[721,900],[320,568],[320,740],[390,844],[844,390],[768,1024],[1024,768],[1440,1000]]
  .flatMap(([width,height])=>['light','dark'].map(theme=>({width,height,theme,design:'next',textScale:1})));
 profiles.push(...['light','dark'].map(theme=>({width:320,height:740,theme,design:'classic',textScale:1})),
  ...[480,481].map(width=>({width,height:900,theme:'light',design:'next',textScale:1})),
  ...[[320,740],[701,900],[1440,1000]].flatMap(([width,height])=>['next','classic'].flatMap(design=>['light','dark'].map(theme=>({width,height,theme,design,textScale:2})))));
 const inspect=function(){
  const content=document.querySelector('.settings-content'),cr=content.getBoundingClientRect();
  const rect=r=>({left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height});
  const visible=element=>{
   if(element.closest('[hidden],[inert],[aria-hidden="true"]')||!element.getClientRects().length)return false;
   for(let current=element;current;current=current.parentElement){const s=getComputedStyle(current);if(s.display==='none'||s.visibility==='hidden'||s.visibility==='collapse'||Number(s.opacity)===0)return false}
   return true;
  };
  const measure=button=>{
   const r=button.getBoundingClientRect(),s=getComputedStyle(button);
   const box={left:r.left+parseFloat(s.borderLeftWidth)+parseFloat(s.paddingLeft),right:r.right-parseFloat(s.borderRightWidth)-parseFloat(s.paddingRight),top:r.top+parseFloat(s.borderTopWidth)+parseFloat(s.paddingTop),bottom:r.bottom-parseFloat(s.borderBottomWidth)-parseFloat(s.paddingBottom)};
   const texts=[...button.querySelectorAll('strong,small')].map(element=>{
    const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT),ranges=[];let node;
    while((node=walker.nextNode()))if(node.textContent.trim()){
     const range=document.createRange();range.selectNodeContents(node);
     ranges.push(...[...range.getClientRects()].filter(r=>r.width>0&&r.height>0).map(rect));
    }
    const style=getComputedStyle(element);
    return {text:element.textContent,fontSize:parseFloat(style.fontSize),overflowWrap:style.overflowWrap,ranges,visible:visible(element),
     contained:visible(element)&&ranges.length>0&&ranges.every(q=>q.left>=box.left-1&&q.right<=box.right+1&&q.top>=box.top-1&&q.bottom<=box.bottom+1)};
   });
   return {label:button.querySelector('strong')?.textContent,box:rect(r),texts,visible:visible(button),target:r.width>=44&&r.height>=44,
    contained:visible(button)&&r.left>=cr.left-1&&r.right<=cr.right+1&&texts.length===2&&texts.every(t=>t.contained)};
  };
  const cards=[...content.querySelectorAll('.settings-choice-grid>button,.settings-unit-grid>button,fieldset label:has(input[type="radio"][value="premium"]),fieldset label:has(input[type="radio"][value="pro"])')].map(measure);
  const toggles=[...content.querySelectorAll('.settings-toggle-card')].map(label=>({...measure(label),checked:label.querySelector('input[type="checkbox"]')?.checked}));
  return {rootFont:parseFloat(getComputedStyle(document.documentElement).fontSize),documentWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,
   contentWidth:content.clientWidth,contentScrollWidth:content.scrollWidth,contentScrollTop:content.scrollTop,cards,toggles};
 };
 const expectedLabels={view:['Premium','Profi-Ansicht','Auto','Kompakt','Komfortabel','Auto','Dauerhaft','Aus','Auto','Hell','Dunkel','Kontrast','Auto','Dunkles Logo','Helles Logo'],weather:['Signalbalken','Text','Skybar','24 Stundenquadrate'],units:['Lokalzeit','Z-Zeit','kt','km/h','m/s','mph']};
 const chooseSection=async section=>{
  await call(function(section){
   const select=document.querySelector('select[aria-label="Einstellungsbereich direkt wählen"]');
   select.focus();select.value=section;select.dispatchEvent(new Event('change',{bubbles:true}));return true;
  }.toString(),section);
  await readySettings(section);await settle();
 };
 for(const profile of profiles){
  const {width,height,theme,design,textScale}=profile;
  await loadSettings(width,height,theme,design);await activate('.settings-button');await readySettings('view');
  const result={...profile,sections:[]};reflow.profiles.push(result);
  result.headerTargets=await call(readSettingsHeaderTargets.toString());
  const closeUsable=result.headerTargets.close.visible&&result.headerTargets.close.hit&&result.headerTargets.close.target;
  if(!closeUsable){console.error('MID Settings close target failure '+JSON.stringify({profile,...result.headerTargets.close}));await screenshot(`settings-reflow-close-target-failure-${width}x${height}-${theme}-${design}-${textScale}x`)}
  assert(closeUsable,'Actual Settings close button is visible, hit-testable and at least 44 CSS px in both axes '+JSON.stringify({profile,...result.headerTargets.close}));
  for(const section of ['view','weather','units']){
   if(section!=='view')await chooseSection(section);
   const original=await call(inspect.toString());
   const fonts=textScale===1?null:await call(function(scale){
    const elements=[...document.querySelectorAll('.settings-choice-grid>button strong,.settings-choice-grid>button small,.settings-unit-grid>button strong,.settings-unit-grid>button small,fieldset:has(input[value="premium"]) strong,fieldset:has(input[value="premium"]) small')];
    const before=elements.map(e=>parseFloat(getComputedStyle(e).fontSize));
    elements.forEach((element,index)=>element.style.setProperty('font-size',before[index]*scale+'px','important'));
    return elements.map((element,index)=>({before:before[index],after:parseFloat(getComputedStyle(element).fontSize)}));
   }.toString(),textScale);
   await call(function(){document.querySelector('.settings-content').scrollTop=0;return true}.toString());
   await settle();
   const measured=await call(inspect.toString()),record={section,originalFonts:original.cards.map(c=>({label:c.label,fonts:c.texts.map(t=>t.fontSize)})),fonts,...measured};
   result.sections.push(record);
   assert.equal(measured.contentScrollTop,0,'Top geometry and screenshots begin at the explicit scroll origin');
   if(width===320&&theme==='light')await screenshot(`settings-reflow-${width}x${height}-${design}-${textScale}x-${section}-top`);
   if(section==='units'){
    record.timeBasis=['Lokalzeit','Z-Zeit'].map(label=>({label,card:measured.cards.find(card=>card.label===label)??null}));
    assert(record.timeBasis.every(({card})=>card&&card.visible&&card.target&&card.contained&&card.box.width>0&&card.box.height>0&&card.texts.every(text=>text.visible&&text.ranges.length>0)),'Both real time-basis buttons and their text rectangles must be present and visible');
   }
   assert.deepEqual(measured.cards.map(card=>card.label),expectedLabels[section],'All actual choice labels must remain mounted in '+section);
   if(fonts){
    const settledFonts=measured.cards.flatMap(card=>card.texts.map(text=>text.fontSize));
    assert.equal(settledFonts.length,fonts.length,'Every resized title/caption must remain measured');
    assert(fonts.every((f,index)=>Math.abs(f.after-f.before*2)<.05&&Math.abs(settledFonts[index]-f.after)<.05),'Every measured card text must actually remain doubled after layout settles');
   }
   const overflow=measured.cards.filter(c=>!c.contained);
   assert.deepEqual(overflow,[],'Choice text must remain inside its own padded card '+JSON.stringify({...profile,section}));
   assert(measured.cards.every(c=>c.target),'Every choice retains a 44px target '+JSON.stringify({...profile,section}));
   assert.deepEqual(measured.toggles.map(toggle=>toggle.label),section==='weather'?['ECMWF-Temperaturfarben · 7 Tage','7-Tage-Kurzinterpretation','Radar-Nowcast-Leiste']:[],'Actual standard-weather toggles remain present');
   assert(measured.toggles.every(toggle=>toggle.visible&&toggle.contained&&toggle.target&&typeof toggle.checked==='boolean'),'Real weather toggle labels remain visible, contained and at least 44px');
   assert(measured.documentWidth<=width+1&&measured.contentScrollWidth<=measured.contentWidth+1,'No horizontal document/content scroll '+JSON.stringify({...profile,section}));
   // The final control must remain reachable by vertical scrolling; neither
   // overflow:hidden nor a max-height crop is a valid way to pass geometry.
   const endSelectors=section==='view'?['.brand-logo-grid>button:last-child','.settings-branding-section .settings-inline-note']:section==='weather'?['.radar-nowcast-setting']:['.settings-unit-grid>button:last-child'];
   record.endTargets=[];
   for(const selector of endSelectors){
    await call(function(selector){const target=document.querySelector(selector);if(!target)throw Error('Missing real Settings end '+selector);target.scrollIntoView({block:'end',inline:'nearest',behavior:'instant'});return true}.toString(),selector);
    await settle();
    const end=await call(function(selector){
     const content=document.querySelector('.settings-content'),target=document.querySelector(selector),r=target.getBoundingClientRect(),c=content.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,hit=document.elementFromPoint(x,y);
     let painted=target.getClientRects().length>0&&!target.closest('[hidden],[inert],[aria-hidden="true"]');
     for(let current=target;current;current=current.parentElement){const s=getComputedStyle(current);if(s.display==='none'||s.visibility==='hidden'||s.visibility==='collapse'||Number(s.opacity)===0)painted=false}
     return {selector,label:target.querySelector('strong')?.textContent??target.textContent,visible:painted&&r.width>0&&r.height>0&&r.left>=c.left-1&&r.right<=c.right+1&&r.top>=c.top-1&&r.bottom<=c.bottom+1,hit:hit===target||target.contains(hit)||(!target.matches('button,label')&&Boolean(hit?.contains(target))),scrollTop:content.scrollTop};
    }.toString(),selector);
    record.endTargets.push(end);
    assert(end.visible&&end.hit,'Actual final control/text remains reachable '+JSON.stringify({...profile,section,end}));
   }
   // Select real alternate options through a pointer and a native Enter key.
   // Theme/logo choices stay unchanged so each light/dark observation is exact.
   const pairs=section==='view'?[['.ui-density-grid',2,1]]:
    section==='weather'?[['.confidence-display-grid',2,1],['.skybar-display-grid',2,1]]:
    [['.time-display-settings .settings-choice-grid',2,1],['.settings-unit-grid',2,1]];
   record.interactions=[];
   if(section==='view'){
    const premium='fieldset input[type="radio"][value="premium"]',pro='fieldset input[type="radio"][value="pro"]';
    const checked=selector=>call(function(selector){return document.querySelector(selector)?.checked}.toString(),selector);
    assert.equal(await checked(premium),true,'Premium is the actual default profile');
    await activate('fieldset label:has(input[type="radio"][value="pro"])');await settle();
    assert.equal(await checked(pro),true,'Pointer selects the actual Profi state');
    assert.equal(await checked(premium),false,'Profi and Premium share one controlled state');
    await call(function(selector){document.querySelector(selector).focus();return true}.toString(),premium);
    await key(' ');await settle();
    assert.equal(await checked(premium),true,'Native Space restores the actual Premium state');
    assert.equal(await checked(pro),false,'Exactly one actual profile remains selected');
    record.interactions.push({group:'Premium/Profi',pointer:true,keyboard:true,selected:1});
   }
   for(const [grid,alternate,restore] of pairs){
    const selector=grid+'>button:nth-child('+alternate+')';
    await activate(selector);await settle();
    assert.equal(await call(function(selector){return document.querySelector(selector)?.getAttribute('aria-pressed')}.toString(),selector),'true','Pointer selection updates actual state');
    const back=grid+'>button:nth-child('+restore+')';
    await call(function(selector){document.querySelector(selector).focus();return true}.toString(),back);
    await key('Enter');await settle();
    assert.equal(await call(function(selector){return document.querySelector(selector)?.getAttribute('aria-pressed')}.toString(),back),'true','Native keyboard selection updates actual state');
    const selected=await call(function(grid){return document.querySelectorAll(grid+'>button[aria-pressed="true"]').length}.toString(),grid);
    assert.equal(selected,1,'One active option per real group');record.interactions.push({grid,pointer:true,keyboard:true,selected});
   }
   record.toggleInteractions=[];
   if(section==='weather')for(let index=0;index<measured.toggles.length;index++){
    const label='.settings-weather .settings-option-list>.settings-toggle-card:nth-child('+(index+1)+')',input=label+'>input[type="checkbox"]';
    const before=await call(function(selector){return document.querySelector(selector).checked}.toString(),input);
    await activate(label);await settle();
    assert.equal(await call(function(selector){return document.querySelector(selector).checked}.toString(),input),!before,'One pointer activation on the real label toggles its checkbox');
    assert.equal(await call(function(selector){const input=document.querySelector(selector);input.focus();return document.activeElement===input}.toString(),input),true,'Real weather checkbox receives keyboard focus');
    await key(' ');await settle();
    assert.equal(await call(function(selector){return document.querySelector(selector).checked}.toString(),input),before,'Native Space toggles the real checkbox back exactly once');
    record.toggleInteractions.push({label:measured.toggles[index].label,pointer:true,space:true,restored:true});
   }
  }
  // The nav intentionally scrolls independently on narrow screens. Check its
  // active item and end-to-end keyboard reachability instead of rejecting its
  // scrollWidth or treating it as cropped settings content.
  const navCount=await call(function(){const buttons=document.querySelectorAll('.settings-nav button');buttons[0].focus();return buttons.length}.toString());
  const navigation=[];
  result.navigation={steps:navigation};
  const checkNavigation=async(index,direction)=>{
   try{await wait(async()=>{const state=await call(readSettingsNavigation.toString(),index);return state.focused&&state.visible&&state.hit},'Naturally focused Settings navigation item visible before activation')}
   catch(error){const state={direction,...await call(readSettingsNavigation.toString(),index)};navigation.push(state);console.error('MID Settings navigation failure '+JSON.stringify({profile,...state}));await screenshot(`settings-reflow-navigation-failure-${width}-${height}-${theme}-${design}-${textScale}x-${index}`);throw error}
   const state={direction,...await call(readSettingsNavigation.toString(),index)};navigation.push(state);
   if(!state.target){console.error('MID Settings navigation target failure '+JSON.stringify({profile,...state}));await screenshot(`settings-reflow-navigation-target-failure-${width}x${height}-${theme}-${design}-${textScale}x-${index}`)}
   assert(state.target,'Naturally focused Settings navigation retains at least 44 CSS px in both axes '+JSON.stringify({profile,...state}));
  };
  await checkNavigation(0,'start');
  for(let index=1;index<navCount;index++){await key('Tab');await checkNavigation(index,'Tab')}
  await key('Enter');await readySettings('system');
  await wait(()=>call(function(){const nav=document.querySelector('.settings-nav'),button=nav.querySelector('button[aria-current="page"]'),n=nav.getBoundingClientRect(),b=button.getBoundingClientRect();return b.left>=n.left-1&&b.right<=n.right+1&&b.top>=n.top-1&&b.bottom<=n.bottom+1}.toString()),'Active final Settings navigation item visible');
  result.navigation=await call(function(){const nav=document.querySelector('.settings-nav'),button=nav.querySelector('button[aria-current="page"]');return {active:button.textContent,keyboard:document.activeElement===button,scrollWidth:nav.scrollWidth,clientWidth:nav.clientWidth}}.toString());
  assert.equal(result.navigation.keyboard,true,'Keyboard focus remains on the activated navigation item');
  for(let index=navCount-2;index>=0;index--){await key('Tab',true);await checkNavigation(index,'Shift+Tab')}
  await key('Enter');await readySettings('view');
  result.navigation.steps=navigation;
  result.navigation.returnedToView=true;
  await closeSettings('escape');await settingsFocus('.settings-button','Settings reflow close returns focus');
  console.log('MID settings card reflow '+JSON.stringify(profile)+': text ranges, actual text size, touch targets, final control, pointer/keyboard selection and navigation PASS');
 }
 reflow.result='PASS';
}
