import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';

// Real Current consumer data, including observed/forecast, dry and unavailable
// five-minute slots. No replacement renderer or external data requests.
const observed=Date.UTC(2026,9,10,15,50);
export const currentRadarFixture={source:'dwd',provider:'DWD RV',quality:'high',coverage:true,
 observedAt:new Date(observed).toISOString(),currentRate:0,peakRate:.12,radarProbability:33,
 summary:'Regen in etwa zwei Stunden · leicht · 0,1 mm/h.',
 nowcastSeries:Array.from({length:36},(_,index)=>({time:new Date(observed+(index-11)*300000).toISOString(),rate:index===35?.12:0,amountMm:index===35?.01:0,future:index>=12,dataAvailable:true})),
 ensemble:{members:9,totalP25:0,totalMedian:.01,totalP75:.02,hitProbability:33,method:'fixture'}};
export const currentPrecipFixture={summary:currentRadarFixture.summary,source:'Radar- und Modellabgleich · DWD RV und ICON-D2',probabilityWindow:{startEpoch:observed,endEpoch:observed+3600000}};

export async function verifyCurrentNowcards(page,label,{screenshotPath}={}){
 await page.waitForSelector('#mid-radar-nowcast .radar-nowcast-tick');
 const geometry=await page.locator('.current-nowcards').evaluate(root=>{
  const rect=node=>{const r=node.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
  const panel=root.querySelector('.current-precip-panel'),chart=root.querySelector('#mid-radar-nowcast'),track=chart.querySelector('.radar-nowcast-track');
  const timebasis=panel.querySelector('.current-nowcard-timebasis'),timebasisStyle=getComputedStyle(timebasis);
  const labels=[...chart.querySelectorAll('.radar-nowcast-tick>b')].filter(n=>getComputedStyle(n).display!=='none'&&getComputedStyle(n).visibility!=='hidden').map(rect);
  return {availableWidth:root.clientWidth-parseFloat(getComputedStyle(root).paddingLeft)-parseFloat(getComputedStyle(root).paddingRight),root:rect(root),panel:rect(panel),chart:rect(chart),track:rect(track),labels,axisTexts:[...chart.querySelectorAll('.radar-nowcast-yaxis>*')].map(node=>{const range=document.createRange();range.selectNodeContents(node);return {text:node.textContent,...rect(range)}}),
   timebasis:{...rect(timebasis),text:timebasis.textContent,whiteSpace:timebasisStyle.whiteSpace,overflowWrap:timebasisStyle.overflowWrap,clipped:timebasis.scrollWidth>timebasis.clientWidth+1||timebasis.scrollHeight>timebasis.clientHeight+1},
   overflow:document.documentElement.scrollWidth>innerWidth+1,
   legend:rect(chart.querySelector('.radar-nowcast-visual-legend')),
   legendTransform:getComputedStyle(chart.querySelector('.radar-nowcast-visual-legend small')).textTransform,
   heading:getComputedStyle(panel.querySelector('.current-nowcard-heading')).display,amountFont:parseFloat(getComputedStyle(chart.querySelector('[data-mid-forecast-amount]')).fontSize),amountParentFont:parseFloat(getComputedStyle(chart.querySelector('[data-mid-forecast-amount]').parentElement).fontSize)};
 });
 if(process.env.MID_NOWCARD_QA_DIR){mkdirSync(process.env.MID_NOWCARD_QA_DIR,{recursive:true});writeFileSync(join(process.env.MID_NOWCARD_QA_DIR,label.replaceAll(/[^a-zA-Z0-9.-]/g,'-')+'.json'),JSON.stringify({label,geometry},null,2)+'\n')}
 if(screenshotPath)await page.locator('.current-nowcards').screenshot({path:screenshotPath});
 assert.ok(geometry.panel.width>=geometry.availableWidth*.95,`${label}: a single precipitation panel must use available width: ${JSON.stringify(geometry)}`);
 assert.equal(geometry.overflow,false,`${label}: no page overflow`);
 assert.ok(geometry.chart.left>=geometry.panel.left-1&&geometry.chart.right<=geometry.panel.right+1,`${label}: chart inside panel`);
 assert.match(geometry.timebasis.text,/Modellfenster .+–.+ Uhr/,`${label}: original PoP reference interval remains visible`);
 assert.equal(geometry.timebasis.whiteSpace,'normal',`${label}: interval text can wrap`);
 assert.equal(geometry.timebasis.overflowWrap,'anywhere',`${label}: enlarged interval text retains emergency wrapping`);
 assert.equal(geometry.timebasis.clipped,false,`${label}: interval text is not clipped`);
 assert.ok(geometry.timebasis.width>0&&geometry.timebasis.height>0&&geometry.timebasis.left>=geometry.panel.left-1&&geometry.timebasis.right<=geometry.panel.right+1,`${label}: interval stays inside the actual precipitation panel`);
 assert.ok(geometry.labels.length>=2,`${label}: readable time references retained`);
 for(let i=0;i<geometry.labels.length;i++){
  const a=geometry.labels[i];
  assert.ok(a.left>=geometry.chart.left-1&&a.right<=geometry.chart.right+1,`${label}: time label inside chart`);
  if(i)assert.ok(a.left>=geometry.labels[i-1].right+2,`${label}: time labels must not overlap`);
  for(const axis of geometry.axisTexts)assert.ok(a.left>=axis.right-1||a.right<=axis.left+1||a.top>=axis.bottom-1||a.bottom<=axis.top+1,`${label}: time label must not cover the axis text ${axis.text}`);
 }
 assert.ok(geometry.amountFont>=24&&Math.abs(geometry.amountFont-geometry.amountParentFont)<.1,`${label}: rounded precipitation amount inherits the prominent total typography`);
 assert.equal(geometry.legendTransform,'none',`${label}: explanatory prose is not forced uppercase`);
 // Native scrubber and actual portal: pointer + keyboard must retain all slots.
 const slider=page.getByRole('slider',{name:'Radar-Nowcast zeitschrittweise erkunden'});
 await slider.scrollIntoViewIfNeeded();const box=await slider.boundingBox();
 await page.mouse.click(box.x+box.width*.5,box.y+box.height*.4);
 await slider.focus();await page.keyboard.press('ArrowRight');
 assert.match(await slider.getAttribute('aria-valuetext'),/Intensität/);
 await page.keyboard.press('Escape');
 return geometry;
}

// Wider fallback fonts and WCAG 1.4.12 text spacing (0.12em) widen the same
// labels. The spacing makes that state independent of the installed fonts.
export async function verifyCurrentNowcardTextReflow(page,label,scale,{tickSpacing}={}){
 const original=await page.locator('.current-nowcards').evaluate(root=>[...root.querySelectorAll('*')].map((node,index)=>({index,style:node.getAttribute('style'),size:parseFloat(getComputedStyle(node).fontSize)})));
 try{
  await page.locator('.current-nowcards').evaluate((root,{original,scale,tickSpacing})=>{const nodes=[...root.querySelectorAll('*')];original.forEach(item=>nodes[item.index].style.setProperty('font-size',`${item.size*scale}px`,'important'));if(tickSpacing)for(const label of root.querySelectorAll('.radar-nowcast-tick>b'))label.style.setProperty('letter-spacing',tickSpacing,'important')},{original,scale,tickSpacing});
  await page.waitForTimeout(100);
  return await verifyCurrentNowcards(page,`${label}/text-${scale}${tickSpacing?'/spacing-'+tickSpacing:''}`);
 }finally{
  await page.locator('.current-nowcards').evaluate((root,original)=>{const nodes=[...root.querySelectorAll('*')];original.forEach(item=>{const node=nodes[item.index];if(item.style===null)node.removeAttribute('style');else node.setAttribute('style',item.style)})},original);
 }
}

export async function verifyCurrentNowcardStates(page,label){
 const toggle=page.locator('[data-mid-current-source] button[aria-controls="current-weather-metrics"]');
 if(await toggle.count()){await toggle.click();assert.equal(await page.locator('#current-weather-metrics').getAttribute('hidden'),null);await toggle.click();assert.notEqual(await page.locator('#current-weather-metrics').getAttribute('hidden'),null)}
 const set=async state=>{await page.evaluate(state=>window.midSetNowcardCase(state),state);await page.waitForTimeout(100)};
 try{
  await set('missing');
  await verifyCurrentNowcards(page,`${label}/missing`);
  const slider=page.getByRole('slider',{name:'Radar-Nowcast zeitschrittweise erkunden'});
  await slider.focus();for(let i=0;i<36;i++)await page.keyboard.press('ArrowLeft');
  for(let i=0;i<18;i++)await page.keyboard.press('ArrowRight');
  assert.match(await slider.getAttribute('aria-valuetext'),/Datenlücke.*Intensität nicht verfügbar/,`${label}: a missing slot is never dry zero`);
  await page.keyboard.press('Escape');
  await set('dry');assert.equal(await page.locator('#mid-radar-nowcast').count(),0);assert.match(await page.locator('.current-precip-panel').innerText(),/0 %.*kein Niederschlag/s);
  await set('unknown');assert.equal(await page.locator('#mid-radar-nowcast').count(),0);assert.match(await page.locator('.current-precip-panel').innerText(),/–.*Zeitfenster nicht verfügbar.*Niederschlagsdaten nicht verfügbar/s);
  await set('hazard');const summary=page.locator('.current-nowcards details>summary');await summary.click();assert.equal(await page.locator('.current-nowcards details').getAttribute('open'),'');assert.match(await page.locator('.current-nowcards details').innerText(),/keine amtliche Warnung/);
  const hazard=await page.locator('.current-nowcards details').evaluate(el=>({width:el.getBoundingClientRect().width,available:el.parentElement.clientWidth-parseFloat(getComputedStyle(el.parentElement).paddingLeft)-parseFloat(getComputedStyle(el.parentElement).paddingRight)}));assert.ok(hazard.width>=hazard.available*.95,`${label}: actual hazard follows full-width precipitation panel`);
 }finally{await set('wet');await page.waitForSelector('#mid-radar-nowcast .radar-nowcast-tick')}
}
