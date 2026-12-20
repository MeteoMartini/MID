import {readAppFeatureSources} from './lib/appFeatureSources.mjs';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {build} from 'esbuild';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');
const [app,cockpit,foundation,pkgText,baselineText]=await Promise.all([
 readAppFeatureSources(),
 read('src/ForecastCockpit.tsx'),
 read('src/styles-src/00-foundation.css'),
 read('package.json'),
 read('MID_BASELINE.json'),
]);
const pkg=JSON.parse(pkgText),baseline=JSON.parse(baselineText),test='scripts/test-widget-curve-overview-09845.mjs';
const need=(label,text,token)=>assert.ok(text.includes(token),`${label}: ${token}`);

need('Widget speichert die unabhängige Auswahl',app,"type WidgetView='cards'|'curve'|'ensemble'");
need('Widget bietet 3 bis 7 Tage',app,'WIDGET_DAY_OPTIONS=[3,4,5,6,7] as const');
need('Widget rendert alle gewählten Tage',app,'WIDGET_DAY_OPTIONS.map(x=><option key={x}>{x}</option>)');
need('Widget nutzt die kanonische Kurvenübersicht',app,'<SevenDayCurveOverview days={previewDays} hours={precipitationDisplayHours} ensemble={ensemble} warningEnsemble={warningEnsemble} location={loc} timezone={timezone} skybarDisplayMode={skybarDisplayMode} presentationReady');
need('Kurvenansicht steuert Niederschlag',app,'showRain={showRain}');
need('Kurvenansicht steuert Sonnenschein',app,'showSunshine={showSunshine}');
need('Kurvenansicht steuert Wind',app,'showWind={showWind}');
need('Kurvenansicht steuert optionale ECMWF-Temperaturfarben',app,'ecmwfTemperatureColors={ecmwfTemperatureColors}');
need('Alte Widgetstände aktivieren Niederschlag einmalig',app,"(parsed.schema===2||parsed.schema===3)&&typeof parsed.showRain==='boolean'?parsed.showRain:true");
assert.ok(!app.includes('function WidgetCurve('),'Der alte parallele Widget-Kurvenrenderer ist noch vorhanden.');
need('Kurvenoption ist eigenständig',app,"view==='ensemble'?ensemblePanel:view==='curve'?<SevenDayCurveOverview");
need('Kurvenkomponente ist wiederverwendbar',cockpit,'export function SevenDayCurveOverview');
need('Kurvenkopf passt sich der Tageszahl an',cockpit,'dayCountLabel=visible.length===1?');
need('Kurvenansicht trägt Tageskopf und Piktogramme',cockpit,'seven-day-curve-days');
need('Kurvenansicht trägt Temperaturwerte',cockpit,"parameterTemperatureTone(day.min,'min')");
need('Kurvenansicht trägt Skybar',cockpit,'SkyBarSegmentsSvg segments={skyBarSegments}');
need('Kurvenansicht trägt Niederschlagssäulen',cockpit,'showRain&&rainItems.map');
need('Kurvenansicht trägt kompakte Tageswerte für Wind und Böen',cockpit,'className="seven-day-curve-wind-row"');
need('Kurvenansicht trägt tägliche Hazards',cockpit,'className="seven-day-curve-hazard-row"');
need('Kurvenansicht übernimmt normalisierte Widgetstunden verlustfrei',cockpit,'presentationReady?hours:precipitationPresentationHours(hours)');
need('Präsentationswidget markiert den ersten Tag nicht künstlich als aktiv',cockpit,"className={!presentationReady&&selectedDate===day.date?'active':''}");
need('Präsentationswidget entfernt eine eventuell verbleibende Aktiv-Hinterlegung auch per CSS',foundation,'.weatherwidget.modern.compact.widget-view-curve .seven-day-curve-days>button.active{background:transparent;box-shadow:none}');
need('Kurvenfarbe folgt dem gemeinsamen 24h-Farbvertrag',cockpit,'stopColor="var(--param-temperature)"');
need('Gefrierpunkt wird auf der gemeinsamen Temperaturkurve hervorgehoben',cockpit,"freezingPoint?{stroke:'var(--text)',strokeWidth:1.9,strokeDasharray:'none',opacity:.76}:undefined");
need('Gefrierpunktbeschriftung erhält mehr Kontrast',cockpit,"freezingPoint?{fill:'var(--text)',fontWeight:900}:undefined");
need('ECMWF-Badges mischen die unveränderte Palette mit kontrastierendem Theme',cockpit,'color:exportMaxTone.textColor');
need('Widget-Theme ist unabhängig vom App-Theme',app,"temperatureBadgeTheme={dark?'dark':'light'}");
need('Fehlende Tageswerte bleiben farblich neutral',cockpit,"missingTemperatureStyle={color:'inherit',background:'transparent',borderColor:'transparent'}");
need('Fehlende Tmax-Werte haben keinen ECMWF-Ton',cockpit,"style={maxLabel==='–'?missingTemperatureStyle:{...maxStyle,color:exportMaxTone.textColor}}");
need('Fehlende Tmin-Werte haben keinen ECMWF-Ton',cockpit,"style={minLabel==='–'?missingTemperatureStyle:{...minStyle,color:exportMinTone.textColor}}");
need('Niederschlagsmenge hat robusten Komponentenfallback bei vorhandenen Daten',cockpit,'Math.max(parts.total,hour.precipitation,components)');
need('Fehlende Gesamtmenge bleibt NoData statt vermeintlich trocken',cockpit,'if(!isAvailablePrecipitation(hour.precipitation))return{hour,amount:Number.NaN}');
need('7d-Diagramm zeigt fehlende Mengen als eigene Markierung',cockpit,'Niederschlagsmenge nicht verfügbar`}</title></line>');
assert.ok(!cockpit.includes('Math.max(parts.total,direct,components)'),'Alte Null-Substitution darf den NoData-Vertrag nicht wieder aushebeln.');
need('Widget-Kurvenansicht folgt dem Referenzdesign',foundation,'.weatherwidget.modern.compact.widget-view-curve');
need('Widget-Kurvenansicht nutzt die dunkle Referenzfläche',foundation,'background:#081a2b');
need('Widget-Kurvenansicht bleibt responsiv',foundation,'@media(max-width:760px){.weatherwidget.modern.compact.widget-view-curve');
need('Kurven-SVG erzeugt keinen künstlichen Leerraum',foundation,'min-height:0!important;aspect-ratio:700/224');
need('Widgetmenü hält Auswahlfelder stabil',foundation,'.widget-control-grid{display:grid;gap:5px;min-width:0}');
need('Widgetmenü verhindert Checkbox- und Textumbruch',foundation,'white-space:nowrap!important;-webkit-line-clamp:unset');
need('Helle gelbe Windwarnstufe bleibt lesbar',foundation,'.weatherwidget.modern.light .widgetmeta-wind.warning-1{color:#654b00');
need('Heller Windpfeil hat einen kontrastreichen Kreis',foundation,'.widget-view-curve.light .seven-day-curve-wind .cockpit-inline-wind-arrow');
assert.equal(pkg.scripts?.['test:widget-curve-overview'],'node scripts/test-widget-curve-overview-09845.mjs','Package-Testeintrag fehlt.');
assert.ok(baseline.requiredRegressionTests?.includes(test)&&baseline.regressionTests?.includes(test),'Baseline schützt den Widget-Kurvenvertrag nicht.');
// Verify the actual rendered consumer, not a particular private style accessor.
// Keep both eligibility conditions and missing neutrality; real browser PNG QA
// independently retains the 4.5:1 threshold and opposite-theme cases.
const directory=await mkdtemp(join(tmpdir(),'mid-curve845-'));
try{
 await build({stdin:{contents:"export{SevenDayCurveOverview}from'./src/ForecastCockpit';export{createElement}from'react';export{renderToStaticMarkup}from'react-dom/server';",resolveDir:fileURLToPath(root),loader:'tsx'},bundle:true,platform:'node',format:'cjs',jsx:'automatic',outfile:join(directory,'fixture.cjs'),loader:{'.css':'empty'},logLevel:'silent'});
 const api=createRequire(import.meta.url)(join(directory,'fixture.cjs'));
 const days=Array.from({length:3},(_,i)=>({date:'2027-01-0'+(i+1),max:[40,0,NaN][i],min:[-30,0,null][i],code:0,precipitation:0,probability:0,wind:5,gust:10,direction:0,sunshineDuration:0,uvMax:0}));
 for(const ecmwfTemperatureColors of [false,true])for(const temperatureBadgeTheme of [undefined,'light','dark']){
  const html=api.renderToStaticMarkup(api.createElement(api.SevenDayCurveOverview,{days,hours:[],selectedDate:days[0].date,onSelectedDate:()=>{},ecmwfTemperatureColors,temperatureBadgeTheme}));
  const badges=[...html.matchAll(/<(?:strong|em) class="ecmwf-value-badge" style="([^"]*)"[^>]*>([^<]*)<\/(?:strong|em)>/g)].map(match=>({style:match[1],label:match[2]}));
  assert.deepEqual(badges.map(x=>x.label),['40°','-30°','0°','0°','–','–'],'Actual high/low, zero and missing labels');
  for(const badge of badges){
   if(badge.label==='–'){
    assert.ok(badge.style.includes('color:inherit')&&badge.style.includes('background:transparent')&&badge.style.includes('border-color:transparent'),'Missing values remain neutral in every option/theme');continue;
   }
   if(!ecmwfTemperatureColors){assert.ok(!badge.style.includes('background:')&&!badge.style.includes('border-color:'),'Disabled option cannot leak ECMWF badge background/border');continue;}
   const surface=temperatureBadgeTheme==='dark'?'#14243a':temperatureBadgeTheme==='light'?'white':'var(--surface)';
   assert.ok(badge.style.includes('background:color-mix(in srgb,')&&badge.style.includes('10%,'+surface+')'),'Enabled valid badge has an actual opaque local theme surface');
   assert.ok(badge.style.includes('40%,var(--mid-temperature-text,var(--text)))')&&badge.style.includes('border-color:'),'Canonical pigment/text token and border remain');
  }
 }
}finally{await rm(directory,{recursive:true,force:true});}
console.log(`MID v${pkg.version}: eigenständige 3-/4-/5-/6-/7-Tage-Widget-Kurvenübersicht mit Tageskopf, Piktogrammen, Skybar, Temperaturkurve und Niederschlagssäulen geprüft.`);

need('URL-Kurvenexport wartet auf den Ensembleabruf',app,"if(view==='curve'&&ensembleLoading)return;");
need('Gemeinsamer Nachtflächenrenderer statt Widget-Sonderdarstellung',cockpit,'location?<CockpitSkybarNightBandsSvg');
