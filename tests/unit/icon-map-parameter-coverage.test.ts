import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {UNIFIED_PARAMETER_GROUPS,UNIFIED_MAP_PARAMETERS} from '../../src/unifiedMapCatalog';
import {unifiedWmsChoices} from '../../src/unifiedWmsCatalog';
import {weatherMapAvailableTimes} from '../../src/WeatherMapsData';

const choices=unifiedWmsChoices(),models=(parameter:string)=>choices.filter(c=>c.parameter===parameter).map(c=>c.model.id);
describe('ICON family coverage of the map parameters',()=>{
 it('offers every accumulation DWD publishes for ICON-EU and ICON Global',()=>{
  for(const parameter of ['rain-3h','rain-12h','rain-24h','total-precip'])expect(models(parameter)).toEqual(expect.arrayContaining(['icon-eu','icon']));
  expect(models('total-solid-precip')).toEqual(['icon-eu']);
 });
 it('admits every offered WMS layer in the worker and lists every parameter once',()=>{
  const worker=readFileSync('worker-src/20-composite-models.js','utf8');
  for(const {product} of choices)expect(worker).toContain(`['${product.layer}',`);
  const grouped=UNIFIED_PARAMETER_GROUPS.flatMap(group=>group.ids);
  for(const parameter of UNIFIED_MAP_PARAMETERS)expect(grouped.filter(id=>id===parameter.id),parameter.id).toHaveLength(1);
 });
 it('never offers a 24-hour sum before its window is complete',()=>{
  const product=choices.find(c=>c.product.id==='icon-eu-rain-24h')!.product,run='2026-12-23T12:00:00Z';
  const times=['2026-12-23T18:00:00Z','2026-12-24T06:00:00Z','2026-12-24T12:00:00Z','2026-12-24T18:00:00Z'];
  expect(weatherMapAvailableTimes(product,{layer:product.layer,times,referenceTimes:[run],elevations:[]})).toEqual(times.slice(2));
 });
});
