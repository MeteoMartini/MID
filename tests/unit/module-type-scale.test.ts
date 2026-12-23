import {readFileSync,readdirSync} from 'node:fs';
import postcss from 'postcss';
import {describe,expect,it} from 'vitest';

const source=new URL('../../src/',import.meta.url);
const files=[...readdirSync(new URL('styles-src/',source)).filter(name=>name.endsWith('.css')).map(name=>`styles-src/${name}`),...readdirSync(source).filter(name=>/^mid(?!Presentation).*\.css$/.test(name)),'LocationIntelligence.css','horizonInstruments.css'];
// Section text of warnings, outlooks, climate, sport, planners, flight, verification and favourites.
const section=/\.(?:li-|warnings?-|official-|extreme-|long-range|climate-|ventilation|mountain|water-|travel-|event-(?!center)|flight-|weather-twin|module-shell)/;
// Plot labels use SVG units; map labels and export artwork keep their own fixed geometry.
const plot=/svg|\btext\b|tspan|axis|chart|plot|canvas|leaflet|maplibre|map|marker|::?(?:before|after)|curve|popover|tooltip|settings(?!-status)/;

describe('section text scale',()=>{
 it('never drops below 12 px in the feature sections',()=>{
  const small:string[]=[];
  for(const file of files)postcss.parse(readFileSync(new URL(file,source),'utf8')).walkRules(rule=>{
   if(!rule.selectors.every(selector=>section.test(selector)&&!plot.test(selector)))return;
   rule.walkDecls('font-size',declaration=>{
    const px=declaration.value.match(/^([\d.]+)px$/),rem=declaration.value.match(/^([\d.]+)rem$/),size=px?Number(px[1]):rem?Number(rem[1])*16:NaN;
    if(size>0&&size<12)small.push(`${file} ${rule.selector} ${declaration.value}`);
   });
  });
  expect(small).toEqual([]);
 });
 it('keeps the shared text tokens at 12 px or more in every density',()=>{
  const modern=readFileSync(new URL('styles-src/30-modern.css',source),'utf8'),final=modern.slice(modern.indexOf('--mid-page-gutter:16px'));
  const sizes=[...final.slice(0,final.indexOf('/* Safe Areas')).matchAll(/--mid-text-\w+:([\d.]+)px/g)].map(match=>Number(match[1]));
  expect(sizes.length).toBe(18);expect(Math.min(...sizes)).toBe(12);
 });
});
