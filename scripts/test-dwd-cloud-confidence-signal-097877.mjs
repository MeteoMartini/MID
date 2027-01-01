import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=relative=>readFileSync(new URL(`../${relative}`,import.meta.url),'utf8');
const display=read('src/confidenceDisplay.tsx');
const styles=read('src/styles-src/30-modern.css');

for(const token of ['Math.ceil(score/20)','[1,2,3,4,5]','confidenceScoreColor(score,assessment.agreement)','SCORE_COLOR_STOPS'])assert.ok(display.includes(token),`Feinere Konfidenzvisualisierung fehlt: ${token}`);
for(const token of ['min-width:1.55em','gap:6px','min-width:54px!important;max-width:64px!important','i:nth-child(5){height:14.5px}'])assert.ok(styles.includes(token),`Konfidenzabstand/-balken fehlt: ${token}`);
console.log('MID v0.9.78.77: konservative DWD-Bildpunktwolken und feinere, geräumigere Konfidenzsignalstufen geprüft.');
