import {verifyUnifiedForecastContract} from './qa/verifyUnifiedForecastContract.mjs';
verifyUnifiedForecastContract();
import {readPresentationEntrySources} from './lib/presentationEntrySources.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const [cockpit,layout,main]=await Promise.all([
 read('src/ForecastCockpit.tsx'),
 read('src/midC18FourteenReplitFluidGrid.css'),
 readPresentationEntrySources()
]);

const need=(name,text,token)=>assert.ok(text.includes(token),name+': '+token);
const reject=(name,text,token)=>assert.ok(!text.includes(token),name+': '+token);

const start=cockpit.indexOf('function FourteenDayHorizon');
const end=cockpit.indexOf('function MiniRibbon',start);
assert.ok(start>=0&&end>start,'FourteenDayHorizon fehlt.');
const fourteen=cockpit.slice(start,end);

need('14d gemeinsamer Renderer',fourteen,'horizon={14}');
reject('14d alter Horizontal-Scroll entfernt',fourteen,'data-cockpit-horizontal-scroll="true"');
need('14d zeigt vollständige Serie',fourteen,'series.map(item=>canonical.get(item.date)');
reject('14d darf nicht auf sieben Tage gekürzt werden',fourteen,'series.slice(0,7)');

need('Replit-CSS zuletzt geladen',main,"import './midC18FourteenReplitFluidGrid.css';");
assert.ok(main.indexOf("import './midC18FourteenReplitFluidGrid.css';")>main.indexOf("import './midC18I7ResponsiveFixes.css';"),'14d-CSS muss als letzte Prognosekorrektur geladen werden.');

need('Vertikale Tagesliste',layout,"grid-template-columns:minmax(0,1fr)!important");
need('Keine horizontale Kartenreihe',layout,'grid-auto-flow:row!important');
need('Kompakter Tageskopf',layout,'grid-template-areas:"heading temps confidence"!important');
need('Gemeinsame Metazeile',fourteen,'horizon={14}');
need('Sonne/UVI-Renderer bleibt definiert',await read('src/design-recoding/ForecastWorkspace.tsx'),'formatUvi(row.day.uvMax)');
need('Sonne/UVI bleibt im Tagesdetail',await read('src/design-recoding/ForecastWorkspace.tsx'),'row.labels.sunshine');
need('Sonne/UVI nutzt lesbare Desktopgröße',layout,".cockpit-fourteen-sun-uvi>b{\n font-size:10.5px!important;");
need('UVI nutzt lesbare Größe',layout,".cockpit-fourteen-sun-uvi>small{\n font-size:10.5px!important;");
need('Wetterbeschreibung ohne Ellipsis',layout,'overflow-wrap:anywhere!important;');
need('Wetterbeschreibung darf umbrechen',layout,'white-space:normal!important;');
need('Sonne/UVI reserviert Breite statt Quetschung',layout,'min-width:max-content!important');
need('Niederschlag direkt in Metazeile',await read('src/design-recoding/ForecastWorkspace.tsx'),'DailyPrecipitationValue');
need('Wind/Böen direkt in Metazeile',await read('src/design-recoding/ForecastWorkspace.tsx'),'Böen {row.labels.gust}');
need('Konfidenz bleibt im Tageskopf',fourteen,'<CockpitConsistencyPill');
need('Gemeinsame Skybar im 14d-Rendering',fourteen,'renderDayStrip={date=><ForecastDaySky');
assert.equal((cockpit.match(/data-mid-skybar="forecast-day"/g)||[]).length,1,'14d darf nur einen Skybar-Renderer je Tageszeile definieren.');
reject('Keine zweite Detail-Skybar',fourteen,'cockpit-fourteen-detail-skybar');
reject('Keine 24h-Doppelskybar',fourteen,'Skybar · 24 Einzelstunden');
reject('Keine interaktive Doppel-Skybar',fourteen,'setSelectedDetailHour');
reject('Kein separater Sonnenscheinblock im Default',fourteen,'cockpit-fourteen-sunshine');
reject('Keine separate Temperaturspur im Default',fourteen,'cockpit-fourteen-temp-track');
reject('Keine separate Regime-Pille im Default',fourteen,'cockpit-fourteen-regime');

const workspace=await read('src/design-recoding/ForecastWorkspace.tsx');
need('Unkontrollierte Details starten geschlossen',workspace,"const [localExpanded, setLocalExpanded] = useState<string | null>(null)");
need('Kanonischer Parent startet ohne aufgeklappten Tag',cockpit,"[expandedForecastDate,setExpandedForecastDate]=useState<string|null>(null)");
need('Explizite kanonische Auswahl bleibt kontrolliert',workspace,'expandedDate === undefined ? localExpanded : expandedDate');
need('Details werden nur per Tap umgeschaltet',await read('src/design-recoding/ForecastWorkspace.tsx'),"setExpanded(current => current === date ? null : date)");
reject('Global selectedDate darf Details nicht automatisch öffnen',fourteen,"isActive=selected?.date===item.date");
need('Inline-Details nur sekundär',fourteen,'Sonnenscheindauer');
need('Inline-Details mit Temperaturabweichung',fourteen,'Temperaturabweichung');
need('Inline-Details mit Prognosekonfidenz',fourteen,'Prognosekonfidenz');
need('Kompaktes Inline-Detail',fourteen,'mid-forecast-row-detail compact');
need('Detail ohne zweite Skybar',layout,'keine zweite Skybar');
need('Smartphone bleibt vertikal',layout,'@media(max-width:720px)');
need('Smartphone kompakter Header',layout,'grid-template-areas:');
need('Schmale Geräte ohne Überlauf',layout,'@media(max-width:390px)');
need('Light/Dark über Theme-Variablen',layout,'var(--text)');
reject('Kein fixer Light-Hintergrund',layout,'background:#fff');
reject('Kein fixer Dark-Hintergrund',layout,'background:#000');

console.log('MID 18.2.9: 14 Tage als kompakte vertikale Tagesliste mit genau einer Skybar, Primärwerten im Default und sekundären Inline-Details geprüft.');
