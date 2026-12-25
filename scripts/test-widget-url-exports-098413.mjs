import {readAppFeatureSources} from './lib/appFeatureSources.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

const configPath=new URL('../src/widgetUrlExports.ts',import.meta.url),app=await readAppFeatureSources(),css=await readFile(new URL('../src/styles-src/00-foundation.css',import.meta.url),'utf8');
const probe=`import {readWidgetUrlExportRequest,widgetUrlExportVariants} from ${JSON.stringify(pathToFileURL(configPath.pathname).href)};const variants=widgetUrlExportVariants('https://www.midwx.app/');const legacy=readWidgetUrlExportRequest('https://www.midwx.app/?widget=malatya&ansicht=kurve&tage=5&design=light&farben=ecmwf');console.log(JSON.stringify({variants,parsed:variants.map(item=>readWidgetUrlExportRequest(item.url)),legacy}))`;
const run=spawnSync(process.execPath,['--experimental-strip-types','--input-type=module','-e',probe],{encoding:'utf8'});assert.equal(run.status,0,run.stderr||'Widget-URL-Konfiguration konnte nicht geladen werden.');

const{variants,parsed,legacy}=JSON.parse(run.stdout);
assert.equal(variants.length,12,'Drei Orte × zwei Profile × zwei Themes müssen zwölf URLs ergeben.');

const expectedProfiles=[
 {ansicht:'kurve',view:'curve',tage:7,showWind:true,showRain:true,showSunshine:true,showHazards:false},
 {ansicht:'kompakt',view:'cards',tage:5,showWind:true,showRain:false,showSunshine:false,showHazards:false}
];
for(const slug of['malatya','kuerecik','amari'])for(const theme of['light','dark'])for(const profile of expectedProfiles){
 const variant=variants.find(item=>item.location.slug===slug&&item.view===profile.view&&item.days===profile.tage&&item.theme===theme);
 assert.ok(variant,`URL fehlt: ${slug}/${profile.ansicht}/${profile.tage}/${theme}`);
 assert.match(variant.url,new RegExp(`ansicht=${profile.ansicht}`));
 assert.match(variant.url,/farben=ecmwf/);
 assert.match(variant.url,/wind=1/);
 assert.match(variant.url,new RegExp(`regen=${profile.showRain?1:0}`));
 assert.match(variant.url,new RegExp(`sonne=${profile.showSunshine?1:0}`));
 assert.match(variant.url,/hazards=0/);
 assert.equal(variant.temperatureColors,'ecmwf');
}
assert.deepEqual(variants.map(item=>[item.location.slug,item.location.name,item.location.latitude,item.location.longitude]).filter((row,index,all)=>all.findIndex(candidate=>candidate[0]===row[0])===index),[['kuerecik','Kürecik',38.35,37.79],['malatya','Malatya',38.44,38.09],['amari','Ämari',59.26,24.2]]);
assert.ok(parsed.every((item,index)=>item&&item.location.slug===variants[index].location.slug&&item.view===variants[index].view&&item.days===variants[index].days&&item.theme===variants[index].theme&&item.temperatureColors==='ecmwf'&&item.showWind===variants[index].showWind&&item.showRain===variants[index].showRain&&item.showSunshine===variants[index].showSunshine&&item.showHazards===variants[index].showHazards),'Kanonische URLs werden nicht verlustfrei gelesen.');
assert.deepEqual({showWind:legacy.showWind,showRain:legacy.showRain,showSunshine:legacy.showSunshine,showHazards:legacy.showHazards},{showWind:true,showRain:true,showSunshine:true,showHazards:true},'Nichtkanonische ältere Direkt-URL verliert das bisherige Sichtbarkeitsverhalten.');

assert.match(app,/if\(widgetUrlExport\)return <div className=\{\`app widget-url-export-app/,'Eigene Nur-Widget-Ausgabe fehlt.');
assert.match(app,/showWind:urlExport\.showWind,showRain:urlExport\.showRain,showSunshine:urlExport\.showSunshine,showHazards:urlExport\.showHazards/,'URL-Ausgabe übernimmt die festgelegten Sichtbarkeiten nicht.');
assert.match(css,/\.widget-url-export-app \.widget-controls\{display:none!important\}/,'Bedienelemente werden nicht entfernt.');
assert.match(app,/dataset\.midWidgetReady='pending'/,'Widget-URL meldet den Ladezustand nicht.');
assert.match(app,/dataset\.midWidgetReady='ready'/,'Widget-URL meldet den stabil gerenderten Zustand nicht.');
assert.match(app,/mid:widget-export-ready/,'Widget-URL veröffentlicht kein Bereitschaftsereignis für Automatisierungen.');

console.log('Widget-Live-URLs geprüft: 12 Zielvarianten für Malatya, Kürecik und Ämari in Hell/Dunkel bestanden.');

// 14-day ensembles: own group, own URLs; the twelve standard variants above stay untouched.
const ensembleProbe=`import {readWidgetUrlExportRequest as read,widgetUrlEnsembleVariants} from ${JSON.stringify(pathToFileURL(configPath.pathname).href)};const variants=widgetUrlEnsembleVariants('https://www.midwx.app/');const base='https://www.midwx.app/?widget=malatya&design=dark';console.log(JSON.stringify({variants,parsed:variants.map(item=>read(item.url)),rejected:[base+'&ansicht=ensemble&tage=7',base+'&ansicht=kurve&tage=14',base+'&ansicht=ensemble&tage=14&diagramm=unbekannt'].map(read)}))`;
const ensembleRun=spawnSync(process.execPath,['--experimental-strip-types','--input-type=module','-e',ensembleProbe],{encoding:'utf8'});assert.equal(ensembleRun.status,0,ensembleRun.stderr);
const ensembles=JSON.parse(ensembleRun.stdout);
assert.equal(ensembles.variants.length,18,'Drei Orte × drei Diagramme × zwei Themes müssen 18 Ensemble-URLs ergeben.');
assert.equal(new Set(ensembles.variants.map(item=>item.filename)).size,18,'Ensemble-Dateinamen müssen eindeutig sein.');
for(const slug of ['malatya','kuerecik','amari'])for(const metric of ['temperatur','niederschlag','wind'])for(const theme of ['light','dark'])assert.ok(ensembles.variants.some(item=>item.filename===`${slug}-ensemble-14d-${metric}-${theme}.png`),`${slug}/${metric}/${theme} fehlt.`);
ensembles.parsed.forEach((item,index)=>assert.ok(item&&item.view==='ensemble'&&item.days===14&&item.ensembleMetric===ensembles.variants[index].ensembleMetric&&item.theme===ensembles.variants[index].theme&&item.location.slug===ensembles.variants[index].location.slug,`Ensemble-URL wird nicht verlustfrei gelesen: ${ensembles.variants[index].url}`));
assert.deepEqual(ensembles.rejected,[null,null,null],'Ensemble ohne 14 Tage, Kurve mit 14 Tagen und unbekannte Diagramme müssen abgewiesen werden.');
const generator=await readFile(new URL('../src/WidgetGenerator.tsx',import.meta.url),'utf8'),shell=await readFile(new URL('../src/App.tsx',import.meta.url),'utf8');
assert.ok(!shell.includes('ensemblePanel={null}')&&(shell.match(/ensemblePanel=\{widgetEnsemblePanel\}/g)||[]).length===2,'Modul und fester Export müssen dasselbe Ensemble-Diagramm zeichnen.');
assert.ok(generator.includes("ensemblePending=(view==='ensemble'||view==='curve')&&ensembleLoading"),'Ohne geladene Ensembles darf kein Bild entstehen.');
assert.ok(generator.includes('schema:5,updatedAt:Date.now()'),'Ohne Zeitstempel gewinnt nach schnellem Schließen der ältere Speicherspiegel.');
const enhancer=await readFile(new URL('../src/v078.ts',import.meta.url),'utf8');
assert.ok(enhancer.includes('dataset.widgetName')&&enhancer.includes('dataset.widgetPlace')&&generator.includes('data-widget-name={loc.name}'),'Der Ortsname im Bild muss vom Widget selbst stammen, auch bevor das Diagramm geladen ist.');
assert.ok(!enhancer.includes('mid:0.7.1:widget-settings'),'Widget-Einstellungen dürfen nur eine Speicherlogik haben.');
