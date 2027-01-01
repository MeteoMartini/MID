import {describe,expect,it} from 'vitest';
import {assessWaterSports,type WaterAssessmentInput} from '../../src/waterSportsAssessment';

const base:WaterAssessmentInput={gustKn:10,maxGustKn:20,waveM:.3,maxWaveM:1,waterTemperatureC:21,minWaterTemperatureC:16,thunderSignal:0,thunderLabel:'',visibilityM:20000,precipitationProbability:10,currentKn:.5};
const assess=(change:Partial<WaterAssessmentInput>={})=>assessWaterSports({...base,...change});

describe('water sports assessment never reads better than its worst finding',()=>{
 it('stays favourable without any finding',()=>{expect(assess()).toMatchObject({level:'günstig',score:100,notes:[]})});
 it('does not call water below the personal minimum favourable',()=>{expect(assess({waterTemperatureC:9}).level).toBe('eingeschränkt')});
 it.each([{gustKn:21},{waveM:1.2},{visibilityM:900},{currentKn:3.5},{thunderSignal:35,thunderLabel:'möglich'}])('limits the rating for %o',change=>{expect(assess(change).level).toBe('eingeschränkt')});
 it('rates a gust far beyond the personal maximum unfavourable',()=>{
  const storm=assess({gustKn:55});expect(storm.level).toBe('ungünstig');expect(storm.score).toBeLessThanOrEqual(40);expect(storm.notes).toContain('Böen weit über 20 kt');
 });
 it('rates waves far beyond the personal maximum unfavourable',()=>{expect(assess({waveM:4}).level).toBe('ungünstig')});
 it.each(['erhöht','hoch'])('rates a %s thunderstorm signal unfavourable',thunderLabel=>{expect(assess({thunderSignal:70,thunderLabel}).level).toBe('ungünstig')});
 it('is never favourable while the gust is unknown',()=>{
  const blind=assess({gustKn:Number.NaN});expect(blind.level).toBe('eingeschränkt');expect(blind.unchecked).toContain('Böen');
 });
 it('lets rain risk lower the score without blocking a favourable rating',()=>{expect(assess({precipitationProbability:80})).toMatchObject({level:'günstig',score:85})});
 it('keeps an inland water without wave data favourable and names what is unchecked',()=>{
  expect(assess({waveM:Number.NaN,waterTemperatureC:Number.NaN})).toMatchObject({level:'günstig',unchecked:['Wellenhöhe','Wassertemperatur']});
 });
});
