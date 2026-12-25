import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const radar=readFileSync(new URL('../src/RadarPanel.tsx', import.meta.url), 'utf8');
const modern=readFileSync(new URL('../src/styles-src/30-modern.css', import.meta.url), 'utf8');
assert.ok(modern.includes('bottom:max(14px,calc(var(--mid-safe-bottom) + 2px))!important'), 'Die schwebende Bottom-Bar muss auf iPhone wieder etwas höher über dem unteren sicheren Rand sitzen.');
assert.ok(modern.includes('.composite-focus-mode .radarlegend.compact.collapsed'), 'Die Zeitschritt-/Layerlegende im Komposit muss einen expliziten kompakten Mobile-Modus besitzen.');
assert.ok(radar.includes("renderer=useMemo(()=>L.svg({pane:'mid-model-lines',padding:.8} as any),[])"), 'Isohypsen und Druckzentren sollen im eigenen SVG-Renderer des Modelllinien-Panes gerendert werden.');
assert.ok(radar.includes('gridIsoheights=dominantGridFrame?dominantGridFrame.isoheights:undefined'), 'Isohypsen müssen weiterhin explizit aus dem Grid-Frame auswählbar bleiben.');
console.log('Bottom-Bar-Menü, iPhone-Lage und Synoptik-Polish: OK');
