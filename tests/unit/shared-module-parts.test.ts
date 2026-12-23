import {readFileSync,readdirSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import {ModuleHead,ModuleTabs} from '../../src/design-recoding/ModuleHead';
import {WarningCard} from '../../src/design-recoding/WarningCard';

const source=new URL('../../src/',import.meta.url),noop=()=>{};
const card=(origin:'official'|'mid',expanded=true)=>renderToStaticMarkup(createElement(WarningCard,{id:'x',origin,level:'red',badge:'Quelle',title:'Sturm',metric:'bis 60 kt',kind:'wind',expanded,onToggle:noop},'Volltext'));

describe('shared module parts',()=>{
 it('shows an issued level on official cards only',()=>{
  expect(card('official')).toContain('data-level="red"');
  expect(card('mid')).not.toContain('data-level');
  expect(card('mid')).toContain('Quelle');
 });
 it('hides card detail only while collapsed',()=>{
  expect(card('official')).toContain('Volltext');
  expect(card('official',false)).not.toContain('Volltext');
  expect(card('official',false)).toContain('bis 60 kt');
 });
 it('keeps a hidden title available to assistive technology and omits empty lines',()=>{
  const html=renderToStaticMarkup(createElement(ModuleHead,{title:'Reise',titleHidden:true,description:null}));
  expect(html).toContain('<h3 class="sr-only">Reise</h3>');expect(html).not.toContain('<p>');
 });
 it('marks the active section and keeps unavailable ones disabled',()=>{
  const html=renderToStaticMarkup(createElement(ModuleTabs,{label:'Bereiche',active:'a',items:[{id:'a',label:'A',onSelect:noop},{id:'b',label:'B',disabled:true,onSelect:noop}]}));
  expect(html.match(/aria-current="true"/g)).toHaveLength(1);expect(html.match(/disabled=""/g)).toHaveLength(1);
 });
 it('has no second style owner for the replaced parts',()=>{
  const files=[...readdirSync(new URL('styles-src/',source)).map(name=>`styles-src/${name}`),...readdirSync(source).filter(name=>/^mid.*\.css$/.test(name))].filter(name=>name.endsWith('.css'));
  for(const file of files)expect(readFileSync(new URL(file,source),'utf8'),file).not.toMatch(/\.(?:official-alert|official-warnings|hazard-toggle|hazard-body|climate-head|travel-head|long-range-head|event-planner-head|travel-center-nav|event-workspace-nav)(?![\w-])/);
 });
});
