import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import * as React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {ForecastSourceDiagnostics} from '../../src/ForecastSourceDiagnostics';
import type {ForecastVerificationReport} from '../../src/forecastVerification';

const read=(path:string)=>readFileSync(fileURLToPath(new URL('../../'+path,import.meta.url)),'utf8');
const styles=read('src/midC18SecondarySurfaceRefinement.css');
const diagnostic=read('src/ForecastSourceDiagnostics.tsx');
const summaryCss="html[data-mid-design='next'] .forecast-source-diagnostics>summary";

describe('MID Design 115 · readable and accessible forecast source details',()=>{
 it('preserves the native disclosure and meteorological provenance',()=>{
  expect(diagnostic).toContain('<details className="forecast-source-diagnostics">');
  expect(diagnostic).toContain('Quellen &amp; Gewichtung</span></summary>');
  expect(diagnostic).toContain('forecast-source-weight-list');
  expect(diagnostic).toContain('Niederschlagsmenge, -art, Wahrscheinlichkeit');
 });
 it('keeps plain-language canonical forecast time series',()=>{
  expect(diagnostic).toContain('die finale Stundenprognose und die 15-Minuten-Wetter- und Niederschlagsreihe');
  expect(diagnostic).not.toContain('<code>displayHours</code>');
  expect(diagnostic).not.toContain('<code>displayMinutes15</code>');
  expect(diagnostic).toContain('Kanonischer Ablauf:');
 });
 it('adds effective 44px min touch height without editing the fingerprint-protected CSS cascade',()=>{
  expect(styles.split(summaryCss)).toHaveLength(2);
  const marker=styles.indexOf(summaryCss);
  const rule=styles.slice(marker,styles.indexOf('}',marker)+1);
  const padding=/padding:(\d+)px 9px!important;/.exec(rule);
  const child=/<summary><span style=\{\{display:'inline-flex',alignItems:'center',minHeight:(\d+)\}\}>/.exec(diagnostic);
  expect(rule).toContain('min-height:36px!important;');
  expect(rule).toContain('var(--mid-surface-raised)');
  expect(padding).not.toBeNull();
  expect(child).not.toBeNull();
  expect(Number(child?.[1])+2*Number(padding?.[1])).toBeGreaterThanOrEqual(44);
 });
});

describe('forecast diagnostics distinguish learning from operative application',()=>{
 const report={currentForecasts:[{date:'2026-12-29',ready:true,regime:'hochdruck',horizon:24,confidence:'medium',reason:'Learning candidate',weights:[{id:'ecmwf',label:'ECMWF',weight:50,maxWeight:50,days:12,independenceGroup:'ecmwf'}]}]} as ForecastVerificationReport;
 function render(date='2026-12-29',active=false,canonicalNowcast=false){
  // The checked-in JSX is rendered as React markup, not inspected as source text.
  Object.assign(globalThis,{React});
  return renderToStaticMarkup(React.createElement(ForecastSourceDiagnostics,{twinReport:report,date,canonicalNowcast,twinActive:active}));
 }
 it('labels available weights as a learning comparison when no correction is applied',()=>{
  const html=render();expect(html).toContain('Lernvergleich ohne aktive Nachkorrektur');
  expect(html).toContain('Diagnosegewichte');expect(html).not.toContain('Lokale tatsächliche Prognosegüte');
 });
 it('uses the actual application flag rather than treating available weights as activation',()=>{
  expect(render(undefined,true)).toContain('Temperatur-/Böenkorrektur in der Hauptprognose aktiv');
  expect(render()).not.toContain('Temperatur-/Böenkorrektur in der Hauptprognose aktiv');
 });
 it('does not silently display another day outside the local learning horizon',()=>{
  expect(render('2026-12-31')).toBe('');
 });
 it('does not infer absence of correction need from absent nowcast application',()=>{
  const html=render();expect(html).not.toContain('keine operative Nowcast-Korrektur erforderlich');
  expect(html).toContain('qualifizierten Daten');
  expect(render(undefined,false,true)).toContain('mindestens eine');
 });
});
