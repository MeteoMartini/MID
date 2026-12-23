import {describe,it,expect} from 'vitest';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import postcss from 'postcss';

const stylesheet=fileURLToPath(new URL('../../src/midC18FourteenReplitFluidGrid.css',import.meta.url));
const css=await readFile(stylesheet,'utf8');
const root=postcss.parse(css,{from:stylesheet});

describe('Shared responsive navigation and mountain CSS',()=>{
 it('retains the shared mobile navigation safe-area and mountain touch rules',()=>{
  const navigation=root.toString();
  expect(navigation).toContain('.navigation-bottom-tabs .modern-forecast-horizons');
  expect(navigation).toContain('scroll-margin-top:calc(max(var(--mid-safe-top),env(safe-area-inset-top,0px)) + 12px)!important');
  expect(navigation).toContain('.mountain-ski :is(');
  expect(navigation).toContain('min-width:44px!important');
  expect(navigation).toContain('min-height:44px!important');
 });
});
