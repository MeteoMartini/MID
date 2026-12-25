import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const root=new URL('../',import.meta.url);
const [component,app,planner,baseline,uiContract]=await Promise.all([
 readFile(new URL('src/EventFeasibilityDot.tsx',root),'utf8'),
 readFile(new URL('src/App.tsx',root),'utf8'),
 readFile(new URL('src/EventPlannerPanel.tsx',root),'utf8'),
 readFile(new URL('MID_BASELINE.json',root),'utf8').then(JSON.parse),
 readFile(new URL('MID_UI_ARCHITECTURE_CONTRACT.md',root),'utf8')
]);
const test='scripts/test-event-feasibility-indicator-095328.mjs';
assert.match(component,/const tone:EventFeasibilityTone=plan\?\.advice\.status\?\?'unknown'/,'Ampel muss die zentrale EventAdvice-Bewertung verwenden, nicht einen zweiten Wetterscore.');
assert.match(component,/tone==='good'[\s\S]*Gut umsetzbar/,'Grüne Bewertung fehlt.');
assert.match(component,/tone==='watch'[\s\S]*Beeinträchtigungen möglich/,'Gelbe Bewertung fehlt.');
assert.match(component,/tone==='caution'[\s\S]*Deutlich beeinträchtigt/,'Rote Bewertung fehlt.');
assert.match(component,/role="img" aria-label=\{`Wetterbewertung:/,'Bewertung ist nicht barrierearm bezeichnet.');
assert.doesNotMatch(component,/precipitation|gust|temperature|weatherCode|windMax|uvMax/i,'Ampel darf keinen parallelen meteorologischen Schwellenwert-Score aufbauen.');
assert.ok(Array.isArray(baseline.requiredRegressionTests)&&baseline.requiredRegressionTests.includes(test),'Event-Ampel ist nicht als Required Regression geschützt.');
const values=(await import('node:fs')).readFileSync('src/EventSummaryValues.tsx','utf8'),shared=(await import('node:fs')).readFileSync('src/design-recoding/Planner.module.css','utf8');
assert.match(app,/<EventWeatherIcon plan=\{record\.plan\}/,'Kompakte Glocken-Eventdarstellung enthält keine Wetter-Ampel.');
assert.match(planner,/<EventWeatherIcon plan=\{recordPlan\}/,'Kompakte Event-Center-Karte enthält keine Wetter-Ampel.');
assert.match(planner,/<EventWeatherIcon plan=\{plan\}/,'Detailbewertung verwendet die gleiche Ampel nicht.');
assert.match(values,/className=\{s\.visual\}[\s\S]*<EventFeasibilityDot plan=\{plan\}/,'Ampel muss Teil des gemeinsamen Piktogramms sein.');
assert.match(shared,/\.dot\{[^}]*position:absolute/,'Ampel muss platzneutral über dem bestehenden Piktogramm liegen.');
assert.match(shared,/data-tone='unknown'\]\{background:var\(--surface\)/,'Noch nicht analysierte Events brauchen einen neutralen Zustand.');
assert.match(shared,/data-tone='caution'\]\{[^}]*radial-gradient/,'Kritischer Zustand muss zusätzlich zur Farbe visuell unterscheidbar sein.');
assert.match(uiContract,/Event-Wetterbewertung[\s\S]*platzneutral[\s\S]*EventAdvice/,'UI-Vertrag schützt die platzneutrale zentrale Eventbewertung nicht.');
console.log('MID v0.9.53.28: platzneutrale Event-Wetterampel aus zentralem EventAdvice-Status geprüft.');
