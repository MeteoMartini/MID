import {describe,expect,it} from 'vitest';
import {calculateUtci,estimateTmrt,utciCategory,utciFromHour,vaporPressureKpa} from '../../src/utci';

describe('UTCI reference implementation',()=>{
  it('matches the neutral reference case used by MID',()=>{
    expect(calculateUtci(25,25,1,50)).toBeCloseTo(24.6,1);
  });

  it('computes plausible vapor pressure and thermal categories',()=>{
    expect(vaporPressureKpa(25,50)).toBeCloseTo(1.58,2);
    expect(utciCategory(9).shortLabel).toBe('behaglich');
    expect(utciCategory(32).shortLabel).toBe('warm');
  });

  it('keeps day/night radiant-temperature behavior explicit',()=>{
    expect(estimateTmrt(10,0,-.5,70)).toBeCloseTo(.8,0);
    expect(estimateTmrt(10,8,-.5,70)).toBeGreaterThan(8);
  });

  it('warms in low winter sun as measured at 39 DWD radiation stations',()=>{
    // January noon at 50 °N, sine .32, clear, 0 °C: measured Tmrt lies 22-26 K above the air, the UV proxy gave -8 K.
    const sunny=estimateTmrt(0,0,.32,70);
    expect(sunny).toBeGreaterThan(18);expect(sunny).toBeLessThan(28);
    expect(estimateTmrt(0,8,.32,70)).toBeLessThan(10);
    expect(estimateTmrt(25,0,.85,50)-25).toBeGreaterThan(18);expect(estimateTmrt(25,0,.85,50)-25).toBeLessThan(32);
    for(const sine of [0,.01,.02,.035,.04,.06,.1])expect(estimateTmrt(5,0,sine+.005,70)-estimateTmrt(5,0,sine,70)).toBeLessThan(4);
  });
  it('returns null/NaN for unusable inputs instead of inventing a value',()=>{
    expect(calculateUtci(Number.NaN,20,1,50)).toBeNaN();
    expect(utciFromHour(20,Number.NaN,50,4,.4)).toBeNull();
  });

  it('provides a complete convenience result for valid hourly input',()=>{
    const result=utciFromHour(25,1,50,4,.6);
    expect(result).not.toBeNull();
    expect(result!.utci).toBeTypeOf('number');
    expect(result!.tmrt).toBeGreaterThan(25);
    expect(result!.category.shortLabel.length).toBeGreaterThan(0);
  });
});
