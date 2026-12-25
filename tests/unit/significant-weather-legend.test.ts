import {describe,expect,it} from 'vitest';
import {cloudWeatherDescription,cloudWeatherPixel,ICON_WEATHER_CODES,SIGNIFICANT_WEATHER_STYLES,significantWeatherStyle,weatherLegend} from '../../src/cloudWeatherData';

const color=(code:number)=>significantWeatherStyle(code)!.color;
const listed=(weather?:(number|null)[])=>{const {shown,others}=weatherLegend(weather);return [...shown,...others]};

describe('SigWx legend',()=>{
 it('gives every colour exactly one meaning and every code one colour',()=>{
  const colors=SIGNIFICANT_WEATHER_STYLES.map(s=>s.color),codes=SIGNIFICANT_WEATHER_STYLES.flatMap(s=>s.codes);
  expect(new Set(colors).size).toBe(colors.length);expect(new Set(codes).size).toBe(codes.length);
 });
 it('explains every state ICON or the sleet supplement can deliver, and no other',()=>{
  const possible=[...ICON_WEATHER_CODES,68,69,83,84],styles=listed();
  for(const code of possible)expect(styles.some(s=>s.codes.includes(code)),String(code)).toBe(true);
  for(const style of styles)expect(style.codes.some(c=>possible.includes(c)),style.label).toBe(true);
  expect(styles.map(s=>s.label).join()).not.toMatch(/Tornado|Eisnadeln|Staub|Schneetreiben|Graupel|Böen/);
 });
 it('lists the states of the displayed field first, without losing an unexpected one',()=>{
  const {shown,others}=weatherLegend([0,3,null,61,80,96,19]);
  expect(shown.map(s=>s.label)).toEqual(['Regen, Niesel, Schauer · leicht','Gewitter · stark oder mit Hagel','Trichterwolke, Tornado']);
  expect(others.some(s=>shown.includes(s))).toBe(false);expect(weatherLegend([null,0,3]).shown).toEqual([]);
 });
 it('paints what the legend names',()=>{
  for(const style of SIGNIFICANT_WEATHER_STYLES)for(const code of style.codes){
   const [r,g,b]=cloudWeatherPixel(0,code);
   expect('#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join(''),String(code)).toBe(style.color);
  }
 });
 it('does not show snow showers from 1 mm/h like heavy snow from 5 mm/h',()=>{expect(color(86)).toBe(color(73));expect(color(86)).not.toBe(color(75))});
 it('names the exact state at a point',()=>{
  expect([51,61,80,71,85,77,86,95].map(cloudWeatherDescription)).toEqual(['Niesel · leicht','Regen · leicht','Regenschauer · leicht','Schnee · leicht','Schneeschauer · leicht','Schneegriesel','Schneeschauer · mäßig bis stark','Gewitter · leicht bis mäßig']);
  // ICON uses 96 for a heavy thunderstorm or one with hail, so hail alone must not be claimed.
  expect(cloudWeatherDescription(96)).toBe('Gewitter · stark oder mit Hagel');
  expect(new Set(ICON_WEATHER_CODES.map(cloudWeatherDescription)).size).toBe(ICON_WEATHER_CODES.length);
  expect([0,3,null].map(cloudWeatherDescription)).toEqual(['Keine signifikante Erscheinung','Keine signifikante Erscheinung','Wetter nicht verfügbar']);
 });
});
