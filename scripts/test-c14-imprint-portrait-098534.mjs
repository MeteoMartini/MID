import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const [app,css]=await Promise.all([
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/design-recoding/Settings.module.css',import.meta.url),'utf8')
]);
assert.ok(app.includes('imprint-backdrop ${settingsStyles.backdrop}'),'Impressum benötigt einen eigenen Backdrop.');
assert.ok(app.includes('imprint-dialog ${settingsStyles.sheet}'),'Impressum benötigt einen eigenen Dialog.');
assert.ok(app.includes('aria-label="Impressum schließen"'),'Impressum braucht einen expliziten Schließen-Button.');
const sheet=css.match(/\.sheet\{[^}]*\}/)?.[0]??'';
assert.match(sheet,/grid-template-rows:auto minmax\(0,1fr\)/,'Der Schließen-Kopf muss außerhalb des Scrollbereichs stehen.');
assert.match(sheet,/max-height:100%;\s*overflow:hidden/,'Dialoghöhe muss an den realen Viewport gebunden sein.');
assert.match(css,/\.sheet :global\(\.imprint-content\)\{min-height:0;overflow-y:auto/,'Nur der Impressumsinhalt darf intern scrollen.');
assert.match(css,/\.backdrop\{position:fixed;[^}]*env\(safe-area-inset-top/,'Der Dialog muss die Safe Areas einhalten.');
console.log('MID-C14: Impressum bleibt im Hoch- und Querformat schließbar.');
