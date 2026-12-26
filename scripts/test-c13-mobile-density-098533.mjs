import {readPresentationEntrySources} from './lib/presentationEntrySources.mjs';
import {readAppFeatureSources} from './lib/appFeatureSources.mjs';
import {readFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const [main,styles,touch,app,footerRhythm,pkg,publicChangelog]=await Promise.all([
 readPresentationEntrySources(),
 readFile(new URL('../src/midC13MobileDensity.css',import.meta.url),'utf8'),
 readFile(new URL('../src/midC13MobileTouch.css',import.meta.url),'utf8'),
 readAppFeatureSources(),
 readFile(new URL('../src/midC18FooterRhythmAudit.css',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../public/CHANGELOG.md',import.meta.url),'utf8')
]);
const workspace=await readFile(new URL('../src/design-recoding/WeatherWorkspace.module.css',import.meta.url),'utf8');
const releaseVersion=String(JSON.parse(pkg).version||'');

assert.ok(main.includes("import './midC12ForecastRedesign.css';\nimport './midC13MobileDensity.css';\nimport './midC13MobileTouch.css';"),'C13 und sein Touch-Schutz müssen nach C12 geladen werden.');
assert.ok(app.includes('<WeatherWorkspace id="current-weather-metrics" className="current-weather-metrics" layout="metrics" hidden={!metricsOpen}'),'Aktuell muss seine bestehende Mehr/Weniger-Semantik behalten.');
assert.ok(/\.root\{order:-2;/.test((await import('node:fs')).readFileSync('src/design-recoding/PlaceHeading.module.css','utf8')),'Orts-/Warnkontext muss vor Aktuell stehen.');
assert.ok(styles.includes(".dashboard-section-anchor[data-dashboard-section='current']{order:-1!important}"),'Aktuell muss direkt nach dem Ortskontext stehen.');
assert.ok(workspace.includes('.workspace[hidden]{display:none!important}'),'Geschlossene Zusatzwerte müssen tatsächlich verborgen sein.');
assert.ok(styles.includes('position:relative!important;\n  top:auto!important'),'Der große mobile Kopf darf nicht als Vollflächen-Sticky im Viewport verbleiben.');
for(const token of [
 "grid-template-areas:'brand actions' 'search search' 'favorites favorites'!important",
 'min-height:50px!important',
 'env(safe-area-inset-bottom)',
 '@media(max-width:850px)',
 '@media(max-width:430px)',
 '@media(prefers-reduced-motion:reduce)'
])assert.ok(styles.includes(token),`C13-Dichte-/Responsive-Vertrag fehlt: ${token}`);
// Legacy Current density rules were unreachable after the workspace migration.
// Real expansion, nowcast width and text reflow live in the existing browser suite.
assert.ok(!styles.includes('filter:blur('),'Fachliche Wetterflächen dürfen nicht dekorativ weichgezeichnet werden.');
assert.ok(main.includes("import './midC18FooterRhythmAudit.css';"),'Finaler Footer-/Bottom-Bar-Rhythmus muss im Produktionsentry geladen werden.');
assert.ok(main.indexOf("import './midC18FooterRhythmAudit.css';")>main.indexOf("import './midC18CurrentMoreTrendPolish.css';"),'Footer-Rhythmus muss nach den älteren Mobile-/Shell-Overrides geladen werden.');
assert.ok(footerRhythm.includes('.app.navigation-bottom-tabs{')&&footerRhythm.includes('padding-bottom:0!important'),'Mobile Bottom-Bar-Reserve darf nicht zusätzlich im App-Container sichtbar gestapelt werden.');
assert.ok(footerRhythm.includes(".app.navigation-bottom-tabs>main{")&&footerRhythm.includes('padding-bottom:0!important')&&footerRhythm.includes('.app.navigation-bottom-tabs .mid-page-grid')&&footerRhythm.includes('padding-bottom:12px!important'),'Hauptinhalt muss mit genau einem normalen Seitenabstand enden statt mit Navigation-Spacer.');
assert.ok(footerRhythm.includes('scroll-padding-bottom:var(--mid18-footer-nav-clearance)!important'),'Fokus-/Scrollziele müssen weiterhin kollisionsfrei oberhalb der Bottom-Bar bleiben.');
assert.ok(footerRhythm.includes('.app.navigation-bottom-tabs>footer')&&footerRhythm.includes('margin-bottom:var(--mid18-footer-nav-clearance)!important'),'Die einzige sichtbare Bottom-Bar-Clearance gehört hinter den Footer.');
assert.ok(footerRhythm.includes('.forecast-cockpit.modern-workspace>footer>span:first-child')&&footerRhythm.includes('grid-column:1/-1!important')&&footerRhythm.includes('white-space:normal!important'),'Forecast-Quellenmetadaten müssen mobil vollständig umbrechen statt abgeschnitten zu werden.');
for(const token of [
 'nth-last-child(1){display:grid!important}',
 'nth-last-child(2){display:grid!important}'
])assert.ok(touch.includes(token),`C13 darf kompakte Controls nicht unbedienbar machen: ${token}`);
{
 const live=readFileSync('src/styles-src/30-modern.css','utf8');
 assert.match(live,/\.settings-header \.compact-actions>button\{\s*width:44px!important;\s*min-width:44px!important;\s*height:44px!important;\s*min-height:44px!important/,'C13: Kopfaktionen behalten ihr 44-px-Ziel');
}
assert.match(releaseVersion,/^0\.9\.85\.\d+$/,'C13 muss innerhalb der 0.9.85-Releasefolge erhalten bleiben.');
assert.ok(publicChangelog.startsWith(`# MID v${releaseVersion}`),`Der ausgelieferte nichttechnische Changelog muss mit der aktuellen Releaseversion v${releaseVersion} beginnen.`);
assert.ok(publicChangelog.includes('# MID v0.9.85.33'),'Der dokumentierte C13-Schritt v0.9.85.33 darf in späteren Releases nicht verloren gehen.');

console.log(`MID-C13: kompakter Kopf, Ortsreihenfolge, echte Zusatzwert-Klappung, de-kachelte Aktuell-Ansicht und Touchflächen auch unter v${releaseVersion} geprüft.`);
