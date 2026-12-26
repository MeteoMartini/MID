import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const modern=await readFile(new URL('../src/styles-src/30-modern.css',import.meta.url),'utf8');
const styles=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');
assert.match(modern,/MID v0\.9\.84\.70 · Visualisierungs-Audit Block 1/,'Visualisierungs-Audit fehlt');
const contracts=[
 ['Klima-Achse',/\.climate-chart text\{font-size:10\.5px\}/],
 ['Klima-Legende',/\.climate-legend,\.climate-wind-legend span,\.climate-cloud-legend span\{font-size:\.75rem!important\}/],
 ['Meteogramm-Tooltip',/\.meteogram-tooltip\{font-size:11px!important/],
 ['Ensemble-Tooltip',/\.ensemble-pro-tooltip,\.rain-tooltip,\.trend-tooltip\{font-size:11px!important/],
 ['7-Tage-Tag',/\.seven-day-curve-days>button>b\{font-size:11px\}/],
 ['7-Tage-Achse',/\.seven-day-curve-axis-label,\.seven-day-curve-day-label\{font-size:9px\}/],
 ['Langfrist-Skala',/\.long-range-scale\{font-size:\.75rem/]
];
for(const [name,pattern] of contracts)assert.match(modern,pattern,`${name} wurde nicht lesbar standardisiert`);
const modules=await Promise.all(['00-foundation.css','10-features.css','20-ensemble-composite.css','25-extreme-outlook.css','30-modern.css'].map(name=>readFile(new URL(`../src/styles-src/${name}`,import.meta.url),'utf8')));
assert.equal(styles,modules.join(''),'styles.css ist nicht mit den kanonischen Modulen synchron');
console.log('OK visualization readability 098470');
// One shared time axis at natural width: seven days are scrolled, never shrunk to the phone width.
{const meteogram=await (await import('node:fs/promises')).readFile('src/MeteogramPanel.tsx','utf8');assert.match(meteogram,/Math\.max\(STAGE_WIDTH,view\)/);assert.match(meteogram,/plot:\{fill:'var\(--muted\)',fontSize:12/);assert.doesNotMatch(meteogram,/maxWidth:'100%'/);assert.equal((meteogram.match(/left=PLOT_LEFT/g)||[]).length,4,'Alle Meteogramm-Diagramme teilen eine Zeitachse.')}
// The app draws the seven-day curve at the measured width; only the export keeps the fixed 700-unit canvas.
const cockpit=await readFile(new URL('../src/ForecastCockpit.tsx',import.meta.url),'utf8'),curve=await readFile(new URL('../src/design-recoding/SevenDayCurve.module.css',import.meta.url),'utf8');
assert.ok(cockpit.includes('const width=presentationReady?700:appWidth,height=224,left=presentationReady?42:36,right=presentationReady?10:4'),'Die 7-Tage-Kurve muss in der App mit echter Breite zeichnen, im Export unverändert.');
assert.match(curve,/text\)\{font-size:12px|text\{font-size:12px/,'Beschriftungen der 7-Tage-Kurve brauchen 12 px.');
const type=await readFile(new URL('../src/midC18TypographyReadability.css',import.meta.url),'utf8');
assert.match(type,/\.ensemble-date-axis-tick,[^{]*\{font-size:12px\}/,'Ensemble-Achsen brauchen 12 px ab Tablet und im Bildexport.');
