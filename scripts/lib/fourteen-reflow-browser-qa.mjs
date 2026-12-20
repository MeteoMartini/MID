import assert from 'node:assert/strict';

export async function assertFourteenReflow(page,context){
 const controls=await page.locator('.mid-we-fourteen-switch').evaluate(group=>{const box=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};return {group:box(group),buttons:[...group.querySelectorAll('button')].map(button=>{const range=document.createRange();range.selectNodeContents(button);return {label:button.textContent,button:box(button),text:[...range.getClientRects()].map(r=>({left:r.left,right:r.right,top:r.top,bottom:r.bottom}))};})};});
 assert.equal(controls.buttons.length,3);
 for(const [index,item] of controls.buttons.entries()){
  const b=item.button;
  assert.ok(b.height>=44&&b.left>=controls.group.left-1&&b.right<=controls.group.right+1,JSON.stringify({...context,item,reason:'view button target or group overflow'}));
  assert.ok(item.text.every(r=>r.left>=b.left-1&&r.right<=b.right+1&&r.top>=b.top-1&&r.bottom<=b.bottom+1),JSON.stringify({...context,item,reason:'view label clips or overlaps adjacent control'}));
  for(const other of controls.buttons.slice(index+1)){const a=other.button;assert.ok(Math.min(b.right,a.right)-Math.max(b.left,a.left)<=1||Math.min(b.bottom,a.bottom)-Math.max(b.top,a.top)<=1,'View button hit areas overlap');}
 }
 const textCells=await page.locator('.mid-we-fourteen-rain>small,.mid-we-fourteen-wind>small,.fourteen-phase-summary article>header,.fourteen-phase-summary article>b,.fourteen-phase-summary article>p,.fourteen-phase-summary article>small').evaluateAll(nodes=>nodes.map(el=>{const box=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom}};const range=document.createRange();range.selectNodeContents(el);return {label:el.textContent,computed:{display:getComputedStyle(el).display,width:getComputedStyle(el).width,minWidth:getComputedStyle(el).minWidth,maxWidth:getComputedStyle(el).maxWidth,boxSizing:getComputedStyle(el).boxSizing,margin:getComputedStyle(el).margin,padding:getComputedStyle(el).padding,transform:getComputedStyle(el).transform,parentDisplay:getComputedStyle(el.parentElement).display},cell:box(el),parent:box(el.parentElement),text:[...range.getClientRects()].map(r=>({left:r.left,right:r.right,top:r.top,bottom:r.bottom}))};}));
 for(const item of textCells)assert.ok(item.text.every(r=>r.left>=item.cell.left-1&&r.right<=item.cell.right+1&&r.top>=item.cell.top-1&&r.bottom<=item.cell.bottom+1)&&item.cell.left>=item.parent.left-1&&item.cell.right<=item.parent.right+1,JSON.stringify({...context,item,reason:'day or phase label overflows its own cell'}));
 return {...controls,textCells};
}

export async function exerciseFourteenModes(page){
 for(const [label,mode] of [['Übersicht','compact'],['Diagramme','charts'],['Tabelle','days']]){
  const control=page.getByRole('button',{name:new RegExp('^'+label+' ·')});await control.focus();await control.press('Enter');
  await page.waitForSelector('[data-mid-fourteen-view='+mode+']');assert.equal(await control.getAttribute('aria-pressed'),'true');
 }
}
