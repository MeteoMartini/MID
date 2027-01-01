import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const root=new URL('../',import.meta.url);
const [ensemble,cockpit]=await Promise.all([
  readFile(new URL('src/EnsemblePanel.tsx',root),'utf8'),
  readFile(new URL('src/ForecastCockpit.tsx',root),'utf8'),
]);

assert(!/\bquartileFill\s*=/.test(ensemble),'EnsemblePanel darf keine ungenutzte quartileFill-Deklaration enthalten.');
assert(!/function\s+weatherFamily\s*\(/.test(cockpit),'ForecastCockpit darf die ungenutzte weatherFamily-Hilfsfunktion nicht enthalten.');
console.log('MID v0.9.4.1 Buildfix geprüft: keine ungenutzten quartileFill- oder weatherFamily-Deklarationen.');
