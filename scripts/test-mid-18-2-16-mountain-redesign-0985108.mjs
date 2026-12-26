import {readAppFeatureSources} from './lib/appFeatureSources.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const [app,mountain,conditions,styles]=await Promise.all([
 readAppFeatureSources(),
 readFile(new URL('../src/mountainSports.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/currentConditions.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/design-recoding/Mountain.module.css',import.meta.url),'utf8'),
]);

assert.doesNotMatch(app,/function MountainForecastMatrix\b|Höhenvergleich · (?:Winterprofil|Bergwetter) nach Höhenzone/,'Der abgelöste Höhenvergleich darf nicht mehr Teil der sichtbaren Bergwetter-UI sein.');
assert.match(app,/function MountainForecastLoading\(/,'Die Höhenprognose braucht eine sofortige strukturierte Ladeansicht.');
assert.match(app,/className="mountain-loading-skeleton"/,'Die sofortige Skeleton-Vorschau fehlt.');
assert.match(app,/function MountainHourlyForecast\(/,'Die stündliche Höhenprognose fehlt.');
assert.match(app,/className="mountain-hourly-grid"/,'Das 24-h-Höhenraster fehlt.');
assert.match(app,/className="mountain-level-picker"/,'Die Tal-/Mitte-/Berg-Auswahl fehlt.');
assert.match(app,/7-Tage-Überblick · \{level\.name\|\|mountainLevelLabel\(level\.role\)\}/,'Die kompakte 7-Tage-Höhenansicht fehlt.');
assert.match(app,/validateWindPair\(row\.wind,row\.gust\)/,'Stündlicher Wind/Böen-Pfad muss plausibilisiert bleiben.');
assert.match(app,/<MountainSnowPanel levels=\{data\.levels\} unit=\{unit\}\/>/,'Gemessene Schneelage und Entwicklung je Höhenstufe müssen im Winterprofil führen.');
assert.ok((await readFile(new URL('../src/MountainSnowPanel.tsx',import.meta.url),'utf8')).includes('now:station?mountainSnowLatest(station)?.[1]:Number.isFinite(level.modelSnowDepthCm)?level.modelSnowDepthCm:undefined'),'Schneedecke muss Messung und Modell getrennt priorisieren.');
assert.match(mountain,/priority:'foreground'/,'Die sichtbare Höhen-Kernprognose muss Vordergrundpriorität besitzen.');
assert.match(mountain,/priority:'background'/,'Optionale Bergdiagnostik muss im Hintergrund bleiben.');
assert.match(styles,/\.mountain-hourly-scroll,\.mountain-period-table-scroll\)\)\{[^}]*overflow-x:auto/,'Das Stundenraster muss intern scrollen statt die Seite zu verbreitern.');
assert.match(styles,/\.mountain-hourly-grid,\.mountain-period-grid\)\)\{\s*width:max-content;\s*min-width:100%/,'Das Stundenraster darf wenige Uhrzeitspalten nicht auf eine feste große Mindestbreite strecken.');
assert.match(styles,/& :is\(th,td\)\{box-sizing:border-box;min-width:4\.5rem/,'Die Stundenwerte brauchen eine kompakte Spaltenbreite.');
assert.match(styles,/thead th:first-child,tbody th\)\{position:sticky;[^}]*width:6\.75rem/,'Die Beschriftungsspalte muss schmal bleiben und beim Scrollen stehen.');
assert.doesNotMatch(styles,/min-width:1180px/,'Die alte pauschale 1180-px-Mindestbreite darf nicht zurückkehren.');
assert.match(styles,/\.mountain-extra-indicators[^{]*> summary[^{]*\{[^}]*min-height:56px/,'Weitere Kennwerte brauchen eine klar bedienbare Disclosure-Hierarchie.');
assert.match(styles,/\.mountain-avalanche-status\)\{[^\n]*& > a\{[^}]*background:var\(--s2\);color:var\(--text\)/,'Die amtliche Lawinenquelle muss ohne reale Gefahrenstufe neutral bleiben.');
assert.doesNotMatch(styles,/mountain-warning-state/,'Nicht verfügbare amtliche Warninformationen dürfen keine künstliche Warnfarbe erhalten.');
assert.match(conditions,/export function analysedCloudOktas\(percent:number\)/,'Die Semantik für kontinuierliche analysierte Bewölkung fehlt.');
assert.match(conditions,/if\(bounded>=100\)return 8/,'8\/8 muss bei analysierter Prozentbewölkung vollständiger Bedeckung vorbehalten bleiben.');

console.log('MID 18.2.16: stündliches Bergwetter, kompakte Höhenprognose, ruhige Winterhierarchie und analysierte Bewölkungssemantik geschützt.');
