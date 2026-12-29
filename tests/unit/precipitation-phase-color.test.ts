import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {SevenDayCurveOverview} from '../../src/ForecastCockpit';
import {precipitationParts} from '../../src/precipitation';
import type {Day,Hour} from '../../src/weather';
import {PRECIPITATION_PHASE_COLORS,precipitationPhaseColor,precipitationPhaseKeys} from '../../src/precipitationPhaseColor';

const css=readFileSync('src/styles-src/00-foundation.css','utf8');
const token=(name:string)=>[...css.matchAll(new RegExp(`${name}:(#[0-9a-f]{6})`,'g'))].map(match=>match[1]);
const linear=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
const mul=(m:number[][],v:number[])=>m.map(row=>row.reduce((sum,x,i)=>sum+x*v[i],0));
const oklab=(rgb:number[])=>mul([[.2104542553,.793617785,-.0040720468],[1.9779984951,-2.428592205,.4505937099],[.0259040371,.7827717662,-.808675766]],mul([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]],rgb.map(c=>Math.min(1,Math.max(0,c)))).map(Math.cbrt));
// Machado et al. 2009, Stärke 1: normal, Protanopie, Deuteranopie.
const VISION=[[[1,0,0],[0,1,0],[0,0,1]],[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]],[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.01182,.04294,.968881]]];
const distance=(a:string,b:string,m:number[][])=>Math.hypot(...oklab(mul(m,linear(a))).map((x,i)=>x-oklab(mul(m,linear(b)))[i]))*100;
const luminance=(hex:string)=>linear(hex).reduce((sum,c,i)=>sum+c*[.2126,.7152,.0722][i],0);
const contrast=(a:string,b:string)=>{const [x,y]=[luminance(a),luminance(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};

describe('Farben der Niederschlagsarten',()=>{
 it.each([[0,'dunkel','#0b1727'],[1,'hell','#ffffff']] as const)('trennt Regen und Schnee auch bei Farbfehlsichtigkeit (%i, %s)',(index,_theme,surface)=>{
  const color=(kind:string)=>token(`--param-precipitation${kind}`)[index],kinds=['','-snow','-mixed','-freezing','-storm'].map(color);
  for(const vision of VISION)expect(distance(color(''),color('-snow'),vision)).toBeGreaterThan(18);
  for(const hex of kinds)expect(contrast(hex,surface)).toBeGreaterThanOrEqual(3);
  for(const a of kinds)for(const b of kinds)if(a!==b)expect(distance(a,b,VISION[0])).toBeGreaterThan(11);
 });
 it('gibt gefrierendem Regen eine eigene Farbe und nennt nur vorkommende Arten',()=>{
  expect(precipitationPhaseColor('freezingRain')).not.toBe(precipitationPhaseColor('sleet'));
  expect(precipitationPhaseKeys([precipitationPhaseColor('rain'),precipitationPhaseColor('snowShowers')])).toEqual([{label:'Regen',color:'var(--param-precipitation)'},{label:'Schnee/Eis/Graupel',color:'var(--param-precipitation-snow)'}]);
 });
 it('nennt die blaue Phase auch bei reinem Regen und lässt nicht vorhandene Phasen weg',()=>{
  expect(precipitationPhaseKeys(['var(--param-precipitation)','var(--param-precipitation)'])).toEqual([{label:'Regen',color:'var(--param-precipitation)'}]);
  expect(precipitationPhaseKeys(['var(--param-precipitation-snow)'])).toEqual([{label:'Schnee/Eis/Graupel',color:'var(--param-precipitation-snow)'}]);
  expect(precipitationPhaseKeys(['var(--param-precipitation-mixed)','var(--param-precipitation-freezing)','var(--param-precipitation-storm)']).map(key=>key.label)).toEqual(['Schneeregen/Mischphase','Gefrierender (Sprüh-)Regen','Gewitter/Hagel']);
  expect(precipitationPhaseKeys([])).toEqual([]);
 });
 it.each([
  [56,'freezingDrizzle','freezing','Gefrierender (Sprüh-)Regen'],[66,'freezingRain','freezing','Gefrierender (Sprüh-)Regen'],
  [68,'sleet','mixed','Schneeregen/Mischphase'],[79,'icePellets','snow','Schnee/Eis/Graupel'],[76,'iceCrystals','snow','Schnee/Eis/Graupel'],
  [77,'snowGrains','snow','Schnee/Eis/Graupel'],[78,'snowStars','snow','Schnee/Eis/Graupel'],
  [87,'graupelShowers','snow','Schnee/Eis/Graupel'],[88,'graupelShowers','snow','Schnee/Eis/Graupel'],
  [89,'hailShowers','storm','Gewitter/Hagel'],[90,'hailShowers','storm','Gewitter/Hagel'],
  [93,'wintryAfterThunder','mixed','Schneeregen/Mischphase'],[95,'thunderstorm','storm','Gewitter/Hagel'],[96,'thunderstormHail','storm','Gewitter/Hagel'],[99,'thunderstormHail','storm','Gewitter/Hagel'],
 ] as const)('WMO %i behält Typ %s, Farbgruppe %s und eine zutreffende Gruppenlegende',(code,type,kind,label)=>{
  // Kontrollierte beobachtete Codes, kein Modellgüte-Nachweis. WMO 87/88 sind eine Sammelkategorie für Graupel/Kleinhagel.
  const part=precipitationParts({precipitation:1,rain:0,showers:1,snowfall:0,probability:80,code,temperature:-1,humidity:95,cloud:100,lowCloud:85,precipitationPhenomenonObserved:true});
  expect(part.type).toBe(type);expect(part.code).toBe(code);
  expect(precipitationPhaseColor(part.type)).toBe(PRECIPITATION_PHASE_COLORS[kind]);
  expect(precipitationPhaseKeys([precipitationPhaseColor(part.type)])).toEqual([{label,color:PRECIPITATION_PHASE_COLORS[kind]}]);
 });
 it('erhält stratiformen Regen und konvektive Regenschauer als verschiedene fachliche Typen',()=>{
  const stratiform=precipitationParts({precipitation:1,rain:1,showers:0,snowfall:0,probability:80,code:61,temperature:9,cloud:100,lowCloud:85,humidity:95,cape:0});
  const konvektiv=precipitationParts({precipitation:1,rain:0,showers:1,snowfall:0,probability:80,code:80,temperature:12,cloud:65,lowCloud:40,humidity:80,cape:400});
  expect(stratiform.type).toBe('rain');expect(konvektiv.type).toBe('showers');
  expect(stratiform.weatherLabel).toMatch(/Regen$/);expect(konvektiv.weatherLabel).toMatch(/Regenschauer$/);
  expect(precipitationPhaseColor(stratiform.type)).toBe('var(--param-precipitation)');
  expect(precipitationPhaseColor(konvektiv.type)).toBe('var(--param-precipitation)');
 });
 it.each([false,true])('rendert die tatsächliche 7-Tage-Legende für App/Export (presentationReady=%s)',presentationReady=>{
  const date='2026-12-29';
  const day={date,code:2,min:-2,max:9,precipitation:2,rain:1,showers:0,snowfall:0.7,probability:80,wind:10,gust:20,sunshineDuration:3600} as Day;
  const hour=(h:number,overrides:Partial<Hour>={}):Hour=>({time:`${date}T${String(h).padStart(2,'0')}:00`,epoch:Date.UTC(2026,11,29,h),timezone:'UTC',temperature:8,apparent:7,humidity:85,dewPoint:5,pressure:1010,precipitation:1,rain:1,showers:0,snowfall:0,probability:80,code:61,wind:10,gust:20,direction:350,cloud:100,lowCloud:85,uvIndex:0,isDay:true,sunshineDuration:0,...overrides} as Hour);
  const render=(hours:Hour[],showRain=true)=>renderToStaticMarkup(createElement(SevenDayCurveOverview,{days:[day],hours,selectedDate:date,onSelectedDate:()=>{},showSkybar:false,showRain,presentationReady}));
  const footer=(markup:string)=>markup.match(/<footer class="seven-day-curve-footer">([\s\S]*?)<\/footer>/)?.[1]??'';
  const cold={temperature:-2,apparent:-4,dewPoint:-3,humidity:90,surfaceTemperature:-2,wetBulbTemperature:-2.5};
  const frozen={...cold,precipitation:1,rain:0,snowfall:.7,code:73};
  // Live presentation reads the accumulation from the next original hourly end slot.
  const mixed=footer(render(presentationReady?[hour(10),hour(11,frozen)]:[hour(10,{precipitation:0,rain:0,code:3}),hour(11,cold),hour(12,frozen)]));
  expect(mixed).toContain('>Regen</span>');expect(mixed).toContain('>Schnee/Eis/Graupel</span>');expect(mixed).not.toContain('>Niederschlag</span>');
  const snow=footer(render(presentationReady?[hour(11,frozen)]:[hour(11,{...cold,precipitation:0,rain:0,code:3}),hour(12,frozen)]));
  expect(snow).toContain('>Schnee/Eis/Graupel</span>');expect(snow).not.toContain('>Regen</span>');
  // Der tatsächlich gerenderte Balken für Hagelschauer ohne Gewitter darf nicht nur Gewitter heißen.
  const hail={...cold,precipitation:1,rain:0,showers:1,snowfall:0,code:89,precipitationPhenomenonObserved:true};
  const hailOnly=footer(render(presentationReady?[hour(11,hail)]:[hour(11,{...cold,precipitation:0,rain:0,code:3}),hour(12,hail)]));
  expect(hailOnly).toContain('>Gewitter/Hagel</span>');expect(hailOnly).not.toContain('>Gewitter</span>');expect(hailOnly).not.toContain('>Regen</span>');
  expect(footer(render([hour(10)],false))).toContain('Niederschlag ausgeblendet');
 });
});
