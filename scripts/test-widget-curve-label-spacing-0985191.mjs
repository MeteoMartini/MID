import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const source=await readFile('src/ForecastCockpit.tsx','utf8');
assert.ok(!source.includes('Ein einzelner, verbundener Wetterstreifen mit gerundeten Segmenten ohne Farbmischung; Nachtstunden werden wieder separat hinterlegt.'),'Remove the requested redundant explanation from the shared app/export renderer');
assert.ok(source.includes('{!presentationReady&&<header><div><small>{dayCountLabel}-Kurvenübersicht</small><strong>Wetterstreifen, Temperaturtrend & Niederschlag</strong></div></header>}'),'Presentation widget must omit both redundant curve heading lines while normal app keeps them');
assert.ok(source.includes('<b>{dailyWindLabel(day.wind,unit,dailyForecastLead(day.date,timezone))}</b><small>G{dailyWindLabel(day.gust,unit,dailyForecastLead(day.date,timezone))}</small>'),'Wind and gust values remain separate and unit-aware');
if(process.env.GITHUB_ACTIONS==='true')execFileSync(process.execPath,['scripts/verify-widget-curve-spacing-browser-0985191.mjs'],{stdio:'inherit',timeout:300000});
console.log('Shared curve widget: explanation removed; separate wind/gust values preserved.');
