/** MID Design 1.13: QA-only wiring guard for the shared dialog focus predicate. */
import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';

const portal=readFileSync(new URL('../../src/AppPortalPopover.tsx',import.meta.url),'utf8');
const policy=readFileSync(new URL('../../src/appLayerFocusEligibility.ts',import.meta.url),'utf8');
const dialogBrowser=readFileSync(new URL('../../scripts/lib/dialog-focus-browser-qa.mjs',import.meta.url),'utf8');
describe('MID Design 1.13 shared dialog focus wiring',()=>{
 it('isolates the bounded cold-start budget from the unchanged UI and CDP deadlines',()=>{
  expect(dialogBrowser).toContain('const wait=async(check,label,timeoutMs=12000)');
  expect(dialogBrowser).toContain("'Chromium',45000)");
  expect(dialogBrowser).toContain('for(let attempt=1;attempt<=2;attempt++)');
  expect(dialogBrowser).toContain('12000);pending.set(id');
  expect(dialogBrowser).toContain("'focus '+id)");
  expect(dialogBrowser).toContain("join(temp,`profile-${attempt}`)");
  expect(dialogBrowser).toContain('keine UI-Assertion übersprungen');
 });
 it('uses the shared predicate for natural tab order, not a permissive rect-count test',()=>{
  expect(portal).toContain("import {appLayerFocusEligibleElement,tabCandidates,moveTab} from './appLayerFocusEligibility'");
  expect(portal).toContain('return tabCandidates(layer)');
  expect(policy).toContain('.filter(eligibleTab)');
  expect(portal).not.toContain("element.getClientRects().length>0||element===document.activeElement");
 });
 it('tries every explicitly marked autofocus target before natural Tab targets and verifies actual focus',()=>{
  expect(portal).toContain("const preferred=Array.from(layer.querySelectorAll<HTMLElement>('[autofocus],[data-mid-autofocus]'))");
  expect(portal).toContain('for(const candidate of new Set([...preferred,...appFocusableElements(layer)]))');
  expect(portal).toContain('if(!appLayerFocusEligibleElement(candidate,true))continue;candidate.focus({preventScroll:true});if(document.activeElement===candidate)return');
  expect(portal).not.toContain("const preferred=layer.querySelector<HTMLElement>('[autofocus],[data-mid-autofocus]')");
  expect(portal).not.toContain(".find(element=>appLayerFocusEligibleElement(element,true))");
 });
 it('does not steal focus from an eligible control already inside the opened layer',()=>{
  expect(portal).toContain("layer.contains(document.activeElement)");
  expect(portal).toContain("if(alreadyFocused)return;");
 });
 it('retains Escape, bidirectional Tab containment and prior-trigger restoration',()=>{
  for(const snippet of ["event.key==='Escape'","event.shiftKey","event.preventDefault();moveTab(layer,event.shiftKey)","[currentOpener,trigger,previousActive]","candidate.focus({preventScroll:true})","appFocusLayerStack.push(record)"])expect(portal).toContain(snippet);
 });
 it('captures only the opener ancestry in existing focus layers and retains fresh external scroll dismissal',()=>{
  for(const snippet of ['appFocusLayerStack.slice(0,index)','appFocusLayerStack[index]?.trigger','initialScroll.set(target,{left:target.scrollLeft,top:target.scrollTop})','initial.left===event.target.scrollLeft&&initial.top===event.target.scrollTop','closeRef.current()','window.removeEventListener(\'scroll\',closeOnScroll,true)'])expect(portal).toContain(snippet);
 });
 it('preserves native modifier shortcuts and internal scroll without opening a second focus stack',()=>{
  for(const snippet of ['event.defaultPrevented','event.altKey','event.ctrlKey','event.metaKey','layer?.contains(event.target)'])expect(portal).toContain(snippet);
  expect(policy).toContain('layer.ownerDocument.activeElement===candidate');
  expect(policy).toContain('sameRadioGroup');
 });
});
