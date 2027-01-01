import {describe,expect,it} from 'vitest';
import {combineHeavyRain,type HeavyRainBase} from '../../src/heavyRain';
const base=(change:Partial<HeavyRainBase>={}):HeavyRainBase=>({coverage:true,observed15:6,observed30:9,observed60:12,observed180:0,observed360:0,nearby60:12,forecast30:0,forecast60:0,forecast120:0,radolanCompleteness:{15:1,30:1,60:1,180:1,360:1},forecastAvailable:true,kostra:[],diagnostics:[],...change});
describe('Starkregenhinweis: fehlende Radarwerte',()=>{
 it('names measured zero as zero',()=>{expect(combineHeavyRain(base(),null)?.details.slice(0,2)).toEqual(['RADOLAN YW: 6,0 mm/15 min · 9,0 mm/30 min · 12 mm/60 min · 0,0 mm/3 h · 0,0 mm/6 h','DWD RV: +0,0 mm/30 min · +0,0 mm/60 min · +0,0 mm/120 min'])});
 it('never shows a missing window or forecast as 0 mm',()=>{
  const info=combineHeavyRain(base({radolanCompleteness:{15:1,30:1,60:1,180:.4,360:.2},forecastAvailable:false}),null);
  expect(info?.details[0]).toContain('– mm/3 h · – mm/6 h');expect(info?.details[1]).toBe('DWD RV: keine Daten');
 });
 it('marks an incomplete sum as a minimum',()=>{expect(combineHeavyRain(base({observed180:14,radolanCompleteness:{15:1,30:1,60:1,180:.8,360:.7}}),null)?.details[0]).toContain('mind. 14 mm/3 h')});
});
