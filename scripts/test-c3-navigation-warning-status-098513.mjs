import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=path=>readFile(new URL(`../${path}`,import.meta.url),'utf8');
const [app,styles,contract]=await Promise.all([
  read('src/App.tsx'),
  read('src/styles-src/30-modern.css'),
  read('MID_NAVIGATION_BOTTOM_BAR_CONTRACT.md')
]);

assert.match(app,/label:'Aktuell'[\s\S]*label:'Heute'[\s\S]*label:'Vorhersage'[\s\S]*label:'Karten'/,'Die fünfteilige C3-Hauptnavigation ist nicht vollständig definiert.');
assert.ok(!app.includes("{id:'warnings',label:'Warnungen',icon:<AlertTriangle size={21}/>,candidates:['warnings']}"),'Warnungen bleiben fälschlich ein sechstes Bottom-Bar-Ziel.');
assert.match(app,/\{id:'current',label:'Aktuell',[\s\S]*?candidates:\['current','warnings','extreme-outlook','ventilation'\]\}/,'Warnungen und aktuelle Gefahren müssen im Hauptkontext Aktuell bleiben, statt die Bottom-Bar auf Mehr umzuschalten.');
assert.match(app,/className=\{`place-warning-status \$\{placeStyles\.warning\}`\} data-tone=\{warningStatus\.tone\}/,'Der Warnlage-Status fehlt im Ortskopf.');
assert.match(app,/onClick=\{\(\)=>navigateToDashboardSection\('warnings'\)\}/,'Der Warnlage-Status führt nicht direkt in die Warnübersicht.');
const headerStatus=app.match(/const warningStatus=useMemo\(\(\)=>\{[^\n]+/)?.[0]??'';
const failureBranch=headerStatus.slice(headerStatus.indexOf('if(officialError)'),headerStatus.indexOf('if(officialLoading)'));
assert.match(failureBranch,/if\(officialError\)return\{tone:'unavailable',label:'Warnstatus nicht bestimmbar',detail:relevantOfficial.length\?/,'Eine Quellenstörung bleibt im Ortskopf ausdrücklich nicht bestimmbar, auch bei zuletzt gemeldeten Warnungen.');
assert.match(failureBranch,/zuletzt gemeldet/,'Positive letzte Meldungen werden im Fehlerzustand nicht verschwiegen.');
assert.match(failureBranch,/'Amtliche Quelle nicht aktuell bestätigt'/,'Fehlende aktuelle Bestätigung bleibt auch ohne letzte Warnungen sichtbar.');
assert.doesNotMatch(failureBranch,/tone:'clear'|Keine Warnlage/,'Quellenstörung darf nie Entwarnung sein.');
assert.match(styles,/MID-C3 · Schritt 1/,'Der C3-Navigationsvertrag fehlt im modernen Stylesheet.');
assert.match(await read('src/midC18BottomFavorites.css'),/grid-template-columns:repeat\(5,auto\)!important/,'Die Bottom-Bar ist nicht auf fünf Ziele begrenzt.');
assert.match(contract,/Aktuell · Heute · Vorhersage · Karten · Mehr/,'Der Navigationsvertrag benennt nicht die fünf C3-Ziele.');
assert.match(contract,/Fixiert hält alle fünf Ziele dauerhaft vollständig sichtbar/,'Der Fixiert-Vertrag muss exakt fünf Hauptziele schützen.');
assert.ok(!contract.includes('alle sechs Ziele'),'Der kanonische Navigationsvertrag darf keine veraltete Sechs-Ziele-Formulierung enthalten.');
console.log('MID-C3 Schritt 1: fünf Ziele und antippbarer Warnstatus im Ortskopf geschützt.');
