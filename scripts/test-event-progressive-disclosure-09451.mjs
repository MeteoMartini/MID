import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const [planner,app,styles]=await Promise.all([
 readFile(new URL('../src/EventPlannerPanel.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/design-recoding/Planner.module.css',import.meta.url),'utf8')
]);

assert.match(planner,/<MidDisclosure className=\{s\.disclosure\} summary=/,'Gespeicherte Events besitzen keine progressive Detailansicht.');
assert.match(planner,/<EventSummaryValues plan=\{recordPlan\}/,'Wetter-Kernwerte fehlen in der Kurzansicht.');
assert.match(planner,/recordPlan\?\.advice\.summary\|\|destinationLabel\(record\.location\)/,'Analyse-Zusammenfassung wird nicht in den Details angeboten.');
assert.match(planner,/<div className=\{s\.corner\}><button type="button" aria-pressed=\{record\.isFavorite\}/,'Favoritenschalter ist nicht direkt in der Kurzansicht erreichbar.');
assert.match(app,/<PortalPopover anchorRef=\{buttonRef\}[^>]*ariaLabel="Event-Center"/,'Glocke muss die gemeinsame Overlay-Ebene nutzen; sonst ragt sie auf dem Handy aus dem Bild.');
assert.match(app,/visibleRecords\.map\(record=>\{const expired=.*return <details key=\{record\.id\}/,'Events unter der Glocke sind nicht einzeln aufklappbar.');
assert.match(app,/<EventSummaryValues plan=\{record\.plan\}/,'Meteorologische Eckdaten fehlen in der Glockenansicht.');
assert.match(app,/>Details öffnen<\/span>/,'Eindeutiger Sprung zum vollständigen Eventplaner fehlt.');
assert.match(planner,/loadRecord\(record,record\.plan\?'detail':'editor'\)/,'Ohne Auswertung darf keine leere Detailseite erscheinen.');
assert.match(styles,/svg\[data-chevron\]\{transform:rotate\(180deg\)\}/,'Aufklappzustand ist visuell nicht eindeutig.');
console.log('MID v0.9.45.3: kompakte Events-&-Aktivitäten-Übersicht mit Wetter-Eckdaten und progressiven Details in Sektion und Glocken-Popover geprüft.');
