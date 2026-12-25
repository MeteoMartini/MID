import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {readPresentationEntrySources} from './lib/presentationEntrySources.mjs';

const [cockpit,styles,entry,baselineText]=await Promise.all([
 readFile(new URL('../src/ForecastCockpit.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/midDesignWeToday.css',import.meta.url),'utf8'),
 readPresentationEntrySources(),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);
const baseline=JSON.parse(baselineText);
const name='scripts/test-design-we-today-compact-0985412.mjs';
for(const list of ['requiredRegressionTests','regressionTests'])assert.ok(baseline[list].includes(name),name+' fehlt in '+list);
assert.ok(baseline.requiredFiles.includes(name),'WE-Test muss als Pflichtdatei geführt sein');
assert.ok(entry.includes("import './midC27CompactProfile.css';")&&!entry.includes("import './midDesignWeToday.css';"),'Die geschützte Eager-CSS-Kaskade darf nicht erweitert werden.');
assert.ok(cockpit.includes("import('./midDesignWeToday.css')"),'Design-WE muss als separater dynamischer CSS-Chunk am Heute-Renderer hängen.');

for(const token of [
 'data-mid-we-today="true"',
 'className="mid-we-parameter-controls"',
 'data-mid-chart-focus={profileFocus}',
 'aria-pressed={profileFocus===option.key}',
 'className="mid-we-selected-focus"',
 'className="mid-we-selected-metrics"',
 'className="mid-we-detail-toggle"',
 'aria-expanded={profileFullDetails}',
 'className={`cockpit-meteogram-pro__tooltip-content ${shortTermStyles.details}`} hidden={!profileFullDetails}',
 'setProfileFullDetails(value=>!value)',
 'useDisplayPreference(\'ForecastCockpit.profileFullDetails\'',
 'shortTermKnownPrecipitationLabel(selectedPoint)',
 'shortTermKnownProbabilityLabel(selectedPoint.probability)',
 'Number.isFinite(selectedPoint.pressure)',
 'shortTermCloudLayerTriplet(selectedPoint)',
 'profileXForEpoch(point.epoch)',
 'data-mid-skybar="profile"',
 'className={\`cloud-opacity-band ${row.className}\`}',
 'x1={selectedVisualPoint.x} x2={selectedVisualPoint.x} y1={skyBandTop}'
])assert.ok(cockpit.includes(token),'WE Heute Vertragsbestandteil fehlt: '+token);

// Product decision 20.12.2026: remove the cloud/precipitation-type image from
// Ab jetzt in both navigation implementations, including its obsolete toggle.
// Keep the scientific 24h/90min, NoData, original product and zoom tests intact.
const [shortTerm,app]=await Promise.all([
 readFile(new URL('../src/ShortTermForecast.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8')
]);
for(const source of [cockpit,shortTerm])assert.ok(!source.includes('<DwdPrecipitationTypeDisclosure'),'Ab jetzt darf das entfernte Originalbild nicht mehr einbinden');
assert.ok(!app.includes('settings-toggle-card dwd-precip-type-radar-setting'),'Die unbenutzte Bildoption darf nicht in den Einstellungen bleiben');

for(const token of [
 'const selectedNow90Point=now90.find(point=>point.id===now90ExpandedId)??null',
 'aria-label="Details zum ausgewählten Viertelstundenpunkt"',
 'shortTermKnownPrecipitationLabel(selectedNow90Point)',
 'shortTermKnownProbabilityLabel(selectedNow90Point.probability)',
 "Number.isFinite(selectedNow90Point.wind)?wind(selectedNow90Point.wind,unit):'n. v.'",
 "Number.isFinite(selectedNow90Point.gust)?wind(selectedNow90Point.gust,unit):'n. v.'"
])assert.ok(cockpit.includes(token),'90min-Detail/NoData-Vertrag fehlt: '+token);
for(const token of [
 "[now90ExpandedId,setNow90ExpandedId]=useState<string|null>(null)",
 "if(now90ExpandedId===item.id){setNow90ExpandedId(null)}",
 "aria-expanded={now90ExpandedId===item.id}",
 "mid-we-focus-indicator ${shortTermStyles.focus}",
 "data-mid-chart-focus={profileFocus}"
])assert.ok(cockpit.includes(token),'Heute-Funktionsfix fehlt: '+token);
assert.ok(styles.includes("opacity:.20!important;"),'Inline-Opacity muss von Fokusregel übersteuert werden.');
const workspace=await readFile(new URL('../src/design-recoding/ShortTermWorkspace.module.css',import.meta.url),'utf8');
for(const token of [
 '.now90 :global(.cockpit-now90-grid){display:grid;grid-template-columns:repeat(var(--now90-count),minmax(0,1fr))',
 '& > svg{width:1.75rem;height:1.75rem;max-width:100%}',
 '.now90 :global(.mid-we-now90-selected){display:flex',
 '.headRow :global(.mid-we-parameter-controls){display:grid;grid-row:2;grid-column:1/-1;grid-template-columns:repeat(4,minmax(0,1fr))',
 "&[aria-pressed='true'],&[aria-expanded='true']{border-color:var(--accent)",
 'min-width:44px;min-height:44px'
])assert.ok(workspace.includes(token),'Einziger Stil-Eigentümer für 90 Minuten und Profil-Kopf: '+token);
assert.doesNotMatch(styles,/\.(?:cockpit-now90|mid-we-(?:now90-selected|parameter-controls|focus-indicator|label-))/,'90 Minuten und Profil-Kopf dürfen keine zweite Stilquelle erhalten.');
assert.ok(!cockpit.includes('cockpit-now90-axis'),'Uhrzeiten der 90-Minuten-Karten stehen genau einmal da.');
const idx=(token)=>cockpit.indexOf(token);
assert.ok(idx('skyBandTop=profileY(50)')<idx('cloudTop=profileY(101)')&&
 idx('cloudTop=profileY(101)')<idx('tempTop=profileY(150)')&&
 idx('tempTop=profileY(150)')<idx('precipTop=profileY(321)')&&
 idx('precipTop=profileY(321)')<idx('windTop=profileY(406)')&&
 idx('windTop=profileY(406)')<idx('pressureTop=profileY(498)'),
 'Reihenfolge Himmel/Wolken → Thermik → Niederschlag → Wind → Druck darf nicht kippen');

for(const token of [
 '[data-mid-we-today=\'true\']',
 '.mid-we-selected-focus',
 '.mid-we-selected-metrics',
 '.mid-we-detail-toggle',
 "data-mid-chart-focus='temperature'",
 "data-mid-chart-focus='precipitation'",
 "data-mid-chart-focus='wind'",
 '@media(max-width:959px)',
 '@media(max-width:620px)',
 '@media(prefers-reduced-motion:reduce)',
 'min-height:44px',
 'var(--text)'
])assert.ok(styles.includes(token),'WE CSS Vertragsbestandteil fehlt: '+token);
assert.ok(!styles.includes('display:none!important;}\nhtml[data-mid-design=\'next\'] .forecast-cockpit [data-mid-we-today=\'true\'] .profile-sky-strip'),'Skybar darf nicht versteckt werden');
console.log('MID Design-WE Heute: 24h-Story-Achse, Skybar/Wolken oben, Fokus, UTCI, NoData, alle Einzeldaten und responsive Bedienung als Source-Vertrag geprüft.');
