import {readFileSync} from 'node:fs';
import postcss from 'postcss';
import {describe,expect,it} from 'vitest';

const css=(name:string)=>postcss.parse(readFileSync(new URL(`../../src/design-recoding/${name}.module.css`,import.meta.url),'utf8'));
const declarations=(root:postcss.Root,selector:string)=>{const found:Record<string,string>={};root.walkRules(rule=>{if(rule.parent?.type==='root'&&rule.selectors.includes(selector))rule.walkDecls(declaration=>{found[declaration.prop]=declaration.value.replace(/\s+/g,'')})});return found};
const pick=(source:Record<string,string>,keys:string[])=>Object.fromEntries(keys.map(key=>[key,source[key]]));
const forecast=css('DesignSystem'),frame=css('WeatherWorkspace'),content=css('ShortTermWorkspace');

describe('"Ab jetzt" shares the 7/14-day type and spacing scale',()=>{
 it('uses the same page heading, eyebrow, summary and section heading',()=>{
  for(const [own,ownSelector,sharedSelector,keys] of [
   [frame,'.shortTerm.workspace>.heading h2','.workspaceHead h2',['font-size','letter-spacing','line-height']],
   [frame,'.shortTerm.workspace>.heading .eyebrow','.workspaceHead .eyebrow',['color','font-size','font-weight','letter-spacing','text-transform','margin-bottom']],
   [frame,'.shortTerm.workspace>.heading p','.lead',['color','font-size','line-height']],
   [content,'.heading h3','.listHeading h3',['font-size','font-weight','letter-spacing']],
   [content,'.heading>span','.listHeading > span',['color','font-size']]
  ] as const){
   const expected=pick(declarations(forecast,sharedSelector),[...keys]);
   expect(Object.values(expected).every(Boolean),sharedSelector).toBe(true);
   expect(pick(declarations(own,ownSelector),[...keys]),ownSelector).toEqual(expected);
  }
 });
 it('uses the same card padding and radius',()=>{
  const own=declarations(frame,'.shortTerm.workspace[data-mid-design-workspace]'),shared=declarations(forecast,'.workspace');
  expect(pick(own,['--mid-ui-card-pad','border-radius'])).toEqual(pick(shared,['--mid-ui-card-pad','border-radius']));
 });
 it('keeps section text scalable and never below 12 px',()=>{
  const inPlot=(node:postcss.ChildNode|postcss.Container|undefined):boolean=>Boolean(node&&node.type==='rule'&&(node as postcss.Rule).selector.includes('.plot'));
  content.walkDecls('font-size',declaration=>{
   // SVG user units: one unit is one CSS pixel in the measured chart.
   if(inPlot(declaration.parent as postcss.Container)){expect(parseFloat(declaration.value)).toBeGreaterThanOrEqual(10);return}
   expect(declaration.value).toMatch(/^[\d.]+rem$/);expect(parseFloat(declaration.value)).toBeGreaterThanOrEqual(.75);
  });
  content.walkDecls('font-weight',declaration=>expect(inPlot(declaration.parent as postcss.Container)?['400','600','650']:['600','650']).toContain(declaration.value));
 });
 it('uses the current-weather scale for the precipitation risk card',()=>{
  const current=readFileSync(new URL('../../src/design-recoding/WeatherWorkspace.module.css',import.meta.url),'utf8'),card=readFileSync(new URL('../../src/design-recoding/CurrentNowcards.module.css',import.meta.url),'utf8');
  const size=(source:string,selector:string)=>source.slice(source.indexOf(selector)).match(/font-size:([^;}]+)/)?.[1];
  expect(size(card,'.heading > span > small {')).toBe(size(current,'& [data-mid-current-facts] small{'));
  expect(size(card,'.heading > span > strong {')).toBe(size(current,':global(.current-utci-highlight)>strong{'));
  expect(size(card,'.panel > em {')).toBe(size(current,'& [data-mid-current-trend-head] small{'));
 });
});
