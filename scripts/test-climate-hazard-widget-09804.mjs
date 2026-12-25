import {readAppFeatureSources} from './lib/appFeatureSources.mjs';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const [app,weather,climate,travel,dwd,sun,foundation,modern,pkgText,baselineText]=await Promise.all([
 readAppFeatureSources(),
 readFile(new URL('../src/weather.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/ClimatePanel.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/travelPlanner.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/dwdWarnings.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/sunshineDuration.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/styles-src/00-foundation.css',import.meta.url),'utf8'),
 readFile(new URL('../src/styles-src/30-modern.css',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);
const pkg=JSON.parse(pkgText),baseline=JSON.parse(baselineText);
const need=(label,text,token)=>assert.ok(text.includes(token),`${label}: ${token}`);
need('Kanonischer DWD-Grenzvertrag',dwd,"export function dwdWindThresholdExceededKmh(kmh:number,threshold:number){return threshold===50||threshold===140?kmh>threshold:kmh>=threshold}");
need('Kanonische Böenstufe',dwd,'export function dwdWindWarningLevelKt');
need('App nutzt zentrale Böenstufe',app,'function windDirectionWarningLevel(gust?:number){return dwdWindWarningLevelKt(Number(gust))}');
need('Bergwetter plausibilisiert sichtbaren Wind und Böen',app,'const pair=validateWindPair(row.wind,row.gust)');
need('Bergwetter reicht plausibilisierte Böe an den zentralen Windpfeil',app,'<WindDirectionArrow direction={row.direction} gust={pair.gust}/>');
need('Widget bestimmt den letzten tatsächlich ausgewählten Hinweistag',app,'widgetHazardThroughDate=days[Math.max(0,Math.min(n,days.length)-1)]?.date');
need('Widget nutzt automatische MID-Hinweise für den vollständigen ausgewählten Zeitraum',app,'automaticWidgetHazards=useMemo(()=>hazards(hours,undefined,elevation??0,unit,undefined,widgetHazardThroughDate)');
need('Widget-Hinweishorizont ist vom gewählten Zeitraum abhängig',app,'[hours,elevation,unit,widgetHazardThroughDate]');
need('Kanonische Hinweisanalyse akzeptiert ein optionales Widget-Enddatum',weather,"ensemble?:WarningEnsembleSupport|null,throughDate?:string");
need('Standard-Hinweislage umfasst ohne Widget-Enddatum sieben Tage',weather,":Math.min(168,future.length)");
need('Widget-Enddatum steuert den DWD-Startzeitraum statt eines festen 24-h-Limits',weather,'summarizeDwdWarnings(horizon.slice(0,startLimit),elevation,startLimit)');
need('Widget ordnet Zeitfenster tagesbezogen zu',app,'widgetAutomaticHazardsForDay(d.date,automaticWidgetHazards,timezone)');
need('Widget-Hazardtage verwenden ISO-Lokaldate',app,'const first=localDateInZone(timezone,start),last=localDateInZone(timezone,end-1)');
assert.ok(!app.includes('hz:strongestDailyHazards(dailyHazards(d,hours,elevation??0,unit,1))'),'Widget fällt auf den alten separaten Tageswarnpfad zurück.');
need('Widget Sonnenschein ganzstündig',sun,'export function sunshineWholeHoursLabel');
need('Widget verwendet Ganzstunden',app,'sunshineWholeHoursLabel(d.sunshineDuration)');
need('Widget Böenfarbe folgt Warnstufe',app,'widgetmeta-wind warning-${dwdWindWarningLevelKt(d.gust)}');
need('Widget zeigt Hinweise nur bei warnwürdigen Ereignissen',app,'showHazards&&d.hz.length?<div className="widgethazards"');
need('Widget behandelt leeren Hinweiszustand layoutseitig wie ohne Hazards',app,'hasWidgetHazards=showHazards&&previewDays.some(day=>day.hz.length>0)');
assert.ok(!app.includes('keine MID-Hinweise'),'Widget enthält weiterhin eine Entwarnungs-Pille ohne warnwürdiges Ereignis.');
need('Winter Dezember bis Februar',climate,'Winter Dez–Feb');
need('Bedeckung 0/8 separat',climate,"label:'Wolkenlos · 0/8',max:6.25");
need('Bedeckung 1–3/8 DWD-konform',climate,"label:'Leicht bewölkt · 1–3/8',max:43.75");
need('Bedeckung 4–6/8 DWD-konform',climate,"label:'Wolkig · 4–6/8',max:81.25");
need('Bedeckung 7/8 DWD-konform',climate,"label:'Stark bewölkt · 7/8',max:93.75");
need('Bedeckung 8/8 separat',climate,"label:'Bedeckt · 8/8',max:Infinity");
need('Bedeckungsklassenindex DWD-konform',await readFile(new URL('../src/climateDayFrequencies.ts',import.meta.url),'utf8'),"return oktas===0?0:oktas<=3?1:oktas<=6?2:oktas===7?3:4");
need('Schneefalltage aus Tagesreihe',travel,'snowProbability:snow.length?bucket.snow/snow.length*100:NaN');
need('Referenzjahre pro Feld qualifizieren',travel,'const admitted=(values:number[])=>values.length>=minimumYears?values:[]');
need('Schneefalltage nur aus qualifizierten Referenzjahren',travel,'snow=admitted(bucket.snowfall)');
need('Böen nur aus qualifizierten Referenzjahren',travel,'gust=admitted(bucket.gust)');
need('Schneefalltag-Schwelle transparent',travel,'snowfall>=.1');
need('Klima-Cache wegen Schemaänderung erneuert',travel,"BASE_CACHE_PREFIX='mid:travel-climate:1991-2020:v10:'");
need('Windrose benennt Tagesbasis',climate,'Armlänge = Häufigkeit der Windrichtung');
need('Windrose behauptet keine Stundenstatistik',climate,'keine stündliche Häufigkeitsverteilung');
need('Richtungsreferenz erfordert gleichzeitigen positiven Tagesmittelwind und Einheiten',travel,'pairedDailyWindDirection(windDirection,windMean,payload.daily_units)');
need('Böenrichtung wird nicht behauptet',climate,'nicht nach der tatsächlichen Böenrichtung');
need('Tmax-Klimafarbe separat',foundation,'--param-temperature-max-climate:');
need('Mittel-Klimafarbe separat',foundation,'--param-temperature-mean-climate:');
need('Tmin-Klimafarbe separat',foundation,'--param-temperature-min-climate:');
need('Diagramm nutzt Tmax-Klimafarbe',modern,'climate-temp-max{stroke:var(--param-temperature-max-climate');
need('Diagramm nutzt Mittel-Klimafarbe',modern,'climate-temp-mean{stroke:var(--param-temperature-mean-climate');
need('Diagramm nutzt Tmin-Klimafarbe',modern,'climate-temp-min{stroke:var(--param-temperature-min-climate');

need('Widget Sonne vertikal zentriert',modern,'.weatherwidget.modern.compact .widgetmeta-sun{display:flex!important;align-items:center;justify-content:center');
need('Widget Sonne/Wert mit Abstand',modern,'.weatherwidget.modern.compact .widgetmeta-sun>b{display:inline-flex;align-items:center;justify-content:center;gap:5px');
need('Bedeckungsboxen haben lesbaren Vordergrund',modern,'.climate-cloud-legend span{min-height:44px');
need('Bedeckungsboxen nutzen Textfarbe',modern,'color:var(--text)!important;line-height:1.18');
need('Mitteltemperatur in Hellansicht schwarz',foundation,'--param-temperature-mean-climate:#111827');
need('Tmin in Hellansicht dunkelblau',foundation,'--param-temperature-min-climate:#174f9e');
need('Klima-Tooltip verbreitert',climate,'const overlayWidth=272');
need('Klima-Tooltip ordnet Werte zweizeilig an',climate,'className="mean" x="142" y="39"');
need('Klima-Tooltip hält Text links innerhalb',modern,'.climate-value-overlay text{text-anchor:start!important}');
need('Historische Tageshöchstböe optional angefordert',travel,"const DAILY_GUST_VARIABLE='wind_gusts_10m_max'");
need('Böen sind kein Pflichtfeld',travel,'DAILY_VARIABLES_WITHOUT_GUST');
need('Klimatologie speichert mittlere Tageshöchstböe',travel,'gustMaxMean:gust.length?mean(gust):undefined');
need('Klimatologie speichert stärkste Böe',travel,'gustRecordMax:gust.length?Math.max(...gust):undefined');
need('Windrose bietet Böenumschalter',climate,'aria-label="Darstellung der Windrose"');
need('Böenumschalter verschwindet ohne Daten',climate,"gustAvailable?<div className=\"climate-wind-switch\"");
need('Niederschlagstage ganzzahlig ohne NaN-Anzeige',climate,'formatDecimal(summary.wetDays,0,0)');
need('Schneefalltage ganzzahlig ohne NaN-Anzeige',climate,'formatDecimal(summary.snowDays,0,0)');
need('Klima-Temperaturachse nutzt runde Skala',climate,'niceTemperatureScale(rows.flatMap(row=>[row.min,row.mean,row.max]))');
need('Klima-Temperaturachse nutzt runde Tickwerte',climate,'scale.ticks.map(tick=>');
need('Klima-Windwerte ganzzahlig',climate,'const wholeWind=(knots:number,unit:WindUnit)=>formatDecimal(windDisplay(knots,unit),0,0)');
assert.ok(!climate.includes('formatDecimal(windDisplay(summary.wind,unit),1,1)'),'Klima-Zusammenfassung zeigt Wind weiterhin mit Nachkommastelle.');
assert.ok(!climate.includes('formatDecimal(windDisplay(row.wind,unit),1,1)'),'Klima-Monatskarten zeigen Wind weiterhin mit Nachkommastelle.');
for(const token of ['className="max"','className="mean"','className="min"','className="rain"'])need('Klima-Tooltip trennt Werte',climate,token);
need('Klima-Tooltip mit deckendem Hintergrund',modern,'.climate-value-overlay>rect{fill:var(--surface);fill-opacity:.985');
assert.ok(pkg.scripts?.['test:climate-hazard-widget']==='node scripts/test-climate-hazard-widget-09804.mjs','Package-Testeintrag fehlt.');
assert.ok(JSON.stringify(baseline).includes('scripts/test-climate-hazard-widget-09804.mjs'),'Baseline schützt die v0.9.80.4-Regression nicht.');
need('Klima nutzt erwartete Kalendertage und feldbezogene Evidenz',climate,'aggregateClimateMonths(data)');
need('Klima-Niederschlag skaliert ohne feste Kappung',climate,'climateRainHeight(item.precipitation,rainScale)');
need('Klima-Temperaturpfad segmentiert Datenlücken',climate,'climateTemperatureGeometry(rows.map(item=>item.max),min,max)');
assert.ok(!climate.includes('Math.min(46,item.precipitation/4)'), 'Klimaniederschlag nicht abschneiden');
console.log(`MID v${pkg.version} Klima-/Hazard-/Widget-Vertrag inklusive v0.9.80.6-Lesbarkeit geprüft.`);
