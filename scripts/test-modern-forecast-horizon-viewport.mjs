import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';

const read=path=>readFile(new URL(`../${path}`,import.meta.url),'utf8');
const [app,bar,css,presentation]=await Promise.all([read('src/App.tsx'),read('src/SelectedPlaceBar.tsx'),read('src/design-recoding/ContextBar.module.css'),read('src/midPresentation.css')]);

// Place and horizon switch are one sticky head. Two separately sticky bars covered each other up to v0.9.85.665.
assert.match(app,/<SelectedPlaceBar [^>]*>\{navigationMode==='bottom-tabs'&&modernPrimarySection\(activeNavSection\)==='forecast'\?<ForecastHorizonNavigation /,'Die Zeithorizonte gehören in die gemeinsame Kopfleiste.');
assert.equal((app.match(/<ForecastHorizonNavigation /g)||[]).length,1,'Es darf nur eine Horizontleiste geben.');
assert.doesNotMatch(presentation,/\.modern-forecast-horizons|(?<!\()\.selected-place-bar\s*[{>]/,'Die Kopfleiste hat genau einen Stil-Eigentümer.');

// Its measured height is the only offset for targets and other sticky controls.
assert.match(bar,/setProperty\('--mid-context-bar'/);assert.match(bar,/removeProperty\('--mid-context-bar'\)/);
assert.match(presentation,/\.mid-page-grid>\.dashboard-section-anchor\{scroll-margin-top:calc\([^;]*var\(--mid-context-bar,0px\) \+ 12px\)!important\}/);
assert.match(presentation,/html:root:has\(\.selected-place-bar\)[^{]*\{overflow-x:clip;overflow-y:visible\}/,'Ohne diese Regel bleibt die Leiste nicht fixiert.');
assert.match(presentation+await read('src/styles.css'),/\.section-sticky-controls\{position:sticky;top:calc\(var\(--mid-safe-top\) \+ var\(--mid-context-bar,0px\) \+ 4px\)/);
const start=app.indexOf('const navigateToDashboardSection=useCallback('),reveal=app.slice(start,app.indexOf('const navigateModernForecastHorizon=',start));
assert.ok(start>=0&&reveal.includes("node?.scrollIntoView({behavior,block:'start'})"),'Alle Arbeitsbereiche nutzen dasselbe Scrollziel.');

// Browser use without the installed app: a missing favourites row collapsed search and actions to zero width.
const uninstalled=(presentation+await read('src/styles.css')).match(/\.settings-header:has\(\.header-install-button:not\(\.installed\)\)\{[^}]*\}/g)||[];
assert.ok(uninstalled.length&&uninstalled.every(rule=>!rule.includes('grid-template-areas')||rule.includes("'favorites'")),'Der Kopf braucht auch ohne installierte App eine Zeile für Favoriten.');

console.log('Kopfleiste: Ort und Zeithorizonte in einer fixierten Leiste, ein Maß für Sprungziele und weitere fixierte Leisten.');
if(process.env.GITHUB_ACTIONS==='true')execFileSync(process.execPath,['scripts/verify-context-bar-browser.mjs'],{stdio:'inherit',timeout:300000});
// Everything that opens from the header must cover the place bar, so the bar stays below the header itself.
{const barLayer=Number(css.match(/z-index:(\d+)/)[1]),headerLayers=[...(await read('src/styles.css')).matchAll(/\.top(?:\.settings-header)?\s*\{[^}]*?z-index:\s*(\d+)/g)].map(match=>Number(match[1]));
assert.ok(headerLayers.length>=2);for(const layer of headerLayers)assert.ok(barLayer<layer,`Ortsleiste (${barLayer}) überdeckt Fenster aus dem Kopf (${layer}).`)}
