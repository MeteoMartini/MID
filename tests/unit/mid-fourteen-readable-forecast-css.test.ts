import {describe,it,expect} from 'vitest';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import postcss from 'postcss';

const stylesheet=fileURLToPath(new URL('../../src/midC18FourteenReplitFluidGrid.css',import.meta.url));
const css=await readFile(stylesheet,'utf8');
const root=postcss.parse(css,{from:stylesheet});

describe('Mountain controls after the move to their own stylesheet',()=>{
 it('keeps 44 px targets in the owner and none in the shared sheet',async()=>{
  const navigation=root.toString();
  expect(navigation).not.toContain('.mountain-');
  const owner=await readFile(fileURLToPath(new URL('../../src/design-recoding/Mountain.module.css',import.meta.url)),'utf8');
  expect(owner).toMatch(/\.mountain-season-control,\.mountain-level-picker,\.mountain-snowline-horizons\)\) > button\{[^}]*min-width:44px;\s*min-height:44px/);
 });
});
