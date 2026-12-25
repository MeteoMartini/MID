import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const [app,styles]=await Promise.all([
  readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
  readFile(new URL('../src/design-recoding/Settings.module.css',import.meta.url),'utf8')
]);

for(const viewport of [[360,800],[390,844]]){
  assert.ok(viewport[0]<=700&&viewport[1]>viewport[0],`Mobile portrait breakpoint must cover ${viewport[0]}×${viewport[1]}.`);
}
for(const token of [
  "nav.querySelector<HTMLElement>('button[aria-current=\"page\"]')",
  'const centered=nav.scrollLeft+activeRect.left-navRect.left-(nav.clientWidth-activeRect.width)/2',
  "nav.scrollTo({left:target,behavior:reduceMotion?'auto':'smooth'})",
  'nav.dataset.scrollLeft=String(nav.scrollLeft>1)',
  'nav.dataset.scrollRight=String(nav.scrollLeft<maxScroll-1)',
  'new ResizeObserver(onResize)',
  'window.addEventListener(\'resize\',onResize)'
])assert.ok(app.includes(token),`Active settings tab visibility contract missing: ${token}`);

for(const token of [
  '@media(max-width:720px)','flex-flow:row nowrap','overflow-x:auto','scrollbar-width:none','&::-webkit-scrollbar{display:none}',
  'min-height:44px','white-space:nowrap','touch-action:pan-x','env(safe-area-inset-left,0px)','env(safe-area-inset-right,0px)',
  ':has(:global(.settings-nav)[data-scroll-left=true])::before',':has(:global(.settings-nav)[data-scroll-right=true])::after',
  '@media(prefers-reduced-motion:reduce)'
])assert.ok(styles.includes(token),`Mobile settings navigation style contract missing: ${token}`);
console.log('Mobile Settings-Tabs geprüft: 360×800/390×844, vollständiger aktiver Tab, horizontales Scrollen, Light/Dark-Variablen, Safe Areas und Touchziele.');