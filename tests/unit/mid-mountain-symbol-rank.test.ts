import {describe,it,expect} from 'vitest';
import {transformSync} from 'esbuild';
import {readFileSync} from 'node:fs';
import {weatherPictogramKind} from '../../src/WeatherPictogram';

const line=readFileSync('src/MountainWeather.tsx','utf8').split('\n').find(row=>row.startsWith('function mountainForecastImpact('))!;
const impact=new Function('weatherPictogramKind',transformSync(line,{loader:'ts',target:'es2022'}).code+';return mountainForecastImpact')(weatherPictogramKind) as (code:number,precipitation:number,probability:number)=>number;

/** MID_WEATHER_PICTOGRAM_STANDARD: thunder > freezing precipitation > every other form. */
describe('mountain day symbol rank',()=>{
 it.each([95,96,99])('weak thunder %i beats the strongest freezing rain',code=>expect(impact(code,0,0)).toBeGreaterThan(impact(67,50,100)));
 it('the reported case: 0.5 mm thunder at 30 % beats freezing rain',()=>expect(impact(95,.5,30)).toBeGreaterThan(impact(66,.5,30)));
 it.each([56,57,66,67])('weak freezing precipitation %i beats strong showers and snow',code=>{for(const other of [82,86,75,65])expect(impact(code,.01,0)).toBeGreaterThan(impact(other,50,100))});
 it('freezing codes without amount and below 30 % get no priority',()=>expect(impact(66,0,20)).toBeLessThan(impact(82,5,80)));
});
