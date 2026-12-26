import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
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
  expect(precipitationPhaseKeys([precipitationPhaseColor('rain'),precipitationPhaseColor('snowShowers')])).toEqual([{label:'Schnee',color:PRECIPITATION_PHASE_COLORS.snow}]);
 });
});
