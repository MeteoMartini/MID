import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {readFileSync,readdirSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {ProfileCell,ProfileTable} from '../../src/design-recoding/ProfileTable';

const html=renderToStaticMarkup(createElement(ProfileTable,{title:'Heute',columns:[{key:'a',label:'10:00'},{key:'b',label:'13:00'}],rows:[{id:'wind',label:'Wind',cells:[createElement(ProfileCell,{key:'a',value:'N 6 kt',detail:'Böen 12 kt'}),'–']},{id:'tide',label:'Gezeiten',cells:{span:'Flut 13:30'}}]}));

describe('profile table',()=>{
 it('is a real table with row and column headers',()=>{
  expect(html.match(/<th scope="col">/g)).toHaveLength(3);
  expect(html.match(/<th scope="row">/g)).toHaveLength(2);
  expect(html).toContain('<strong>N 6 kt</strong><small>Böen 12 kt</small>');
 });
 it('scrolls by keyboard and names the region',()=>expect(html).toMatch(/role="region" aria-label="Heute" tabindex="0"/));
 it('spans values that belong to the whole day',()=>expect(html).toContain('<td colSpan="2">Flut 13:30</td>'));
 it('has no second style owner for water and ventilation views',()=>{
  const source=new URL('../../src/',import.meta.url),files=[...readdirSync(source).filter(file=>/^(?:mid|v078).*\.css$/.test(file)),...readdirSync(new URL('styles-src/',source)).filter(file=>file.endsWith('.css')).map(file=>'styles-src/'+file)];
  for(const file of files)expect(readFileSync(new URL(file,source),'utf8'),file).not.toMatch(/\.(?:water-(?:metric|matrix|forecast|tide|assessment|panel|source|overview|sports)|mountain-matrix|ventilation-(?:room-card|empty|assistant-panel))/);
 });
});
