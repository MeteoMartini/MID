import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {versionAtLeast} from './version-regression-helper.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const tempDir=fs.mkdtempSync(path.join(os.tmpdir(),'mid-modelled-areas-'));
try{
 const modulePath=path.join(tempDir,'modelled-areas.mjs');
 await build({entryPoints:[path.join(root,'src','extremeOutlookModelledAreas.ts')],outfile:modulePath,bundle:true,platform:'node',format:'esm',target:'es2022',logLevel:'silent'});
 const {buildExtremeOutlookContourSet}=await import(`${pathToFileURL(modulePath).href}?v=${Date.now()}`);
 const probabilities=[[8,12,18,15,8,4,2,1,0],[15,31,43,38,29,10,5,3,2],[22,46,58,53,41,22,8,5,4],[18,42,67,61,47,31,15,10,8],[8,24,44,49,40,25,32,52,28],[3,12,27,35,28,18,38,47,19],[1,4,9,14,11,8,17,22,9]];
 const cells=probabilities.flatMap((values,row)=>values.map((probability,col)=>({id:`${row}-${col}`,row,col,lat:54-row*.8,lon:6+col*.75,region:'Vorarlberg/Tirol',elevationM:500,periods:{'0-6':{hazards:{thunderstorm:{intensity:1,intensityLabel:'Wettergefahr',probability:Math.max(10,probability),probabilityBand:'P1',drivers:['Test'],subhazards:[],metrics:{capeJkg:500,cinJkg:20,shearMs:12}}},probabilityFields:{thunderstorm:[probability,0,0,0]},dominant:'thunderstorm'}}})));
 const data={scope:'Mitteleuropa',provider:'Test',model:'Test',checkedAt:new Date(0).toISOString(),officialWarning:false,periods:[{id:'0-6',label:'0–6 h',startHour:0,endHour:6,start:new Date(0).toISOString(),end:new Date(21600000).toISOString()}],cells,grid:{rows:7,cols:9,latStep:.8,lonStep:.75,pointCount:cells.length,bounds:{north:54,south:49.2,west:6,east:12}},thresholds:{probability:{bands:[],overviewMin:40,hazardMin:40,extremeExceptionMin:5},intensity:{levels:[]},rain:{unit:'mm',windows:[],levels:[]},wind:{unit:'km/h',terrainBands:[]},snow:{unit:'cm',windows:[],terrainMultipliers:{},levels:[]},ice:{unit:'mm',levels:[]},thunderstorm:{capeJkg:[],lapseRateKkm:[],shearMs:[],hailCm:[],note:''}},quality:{ensembleMembers:20,probabilityMethod:'Test',modelResolution:'Test',displayGrid:'Test',diagnosticCoveragePct:100,limitations:[]}};
 const areas=buildExtremeOutlookContourSet(data,'0-6','thunderstorm').areas;
 assert.equal(areas.length,2,'Zwei getrennte Konturen dürfen trotz identischer alter Regionsbezeichnung nicht zu einem Listeneintrag verschmelzen.');
 assert.equal(new Set(areas.map(area=>area.id)).size,2,'Jede modellierte Gefahrenfläche benötigt eine stabile eigene ID.');
 assert.ok(areas.every(area=>area.region==='Vorarlberg/Tirol'&&area.signal.probability===area.probability),'Popup-/Listenregion und Wahrscheinlichkeit müssen direkt an dieselbe Kontur gekoppelt sein.');

 const assessmentPath=path.join(tempDir,'extreme-assessment.mjs');
 await build({entryPoints:[path.join(root,'src','extremeOutlookAssessment.ts')],outfile:assessmentPath,bundle:true,platform:'node',format:'esm',target:'es2022',logLevel:'silent'});
 const {assessExtremeOutlookPeriod,extremeOutlookCoveragePercent}=await import(pathToFileURL(assessmentPath).href);
 const actual=assessExtremeOutlookPeriod(data,'0-6','thunderstorm','short');
 const expectedVisible=cells.filter(cell=>cell.periods['0-6'].hazards.thunderstorm.probability>=data.thresholds.probability.hazardMin).length;
 assert.equal(actual.visibleCount,expectedVisible,'Einpassige Zählung muss alle wirklichen Schwellenüberschreitungen beibehalten.');
 assert.equal(actual.assessedCells,cells.length,'Alle vorhandenen Probability-Felder zählen als auswertbar.');
 assert.equal(actual.assessmentAvailable,true,'Kurzfrist-Admission bleibt unverändert.');
 const zeroFields={rain:[0,0,0,0],wind:[0,0,0,0],snow:[0,0,0,0]};
 const zeros={...data,cells:cells.slice(0,4).map(cell=>({...cell,periods:{'0-6':{hazards:{},probabilityFields:{...zeroFields}}}})),grid:{...data.grid,pointCount:4}};
 const allZero=assessExtremeOutlookPeriod(zeros,'0-6','rain','extended');
 assert.equal(allZero.visibleCount,0,'Echte Nullwahrscheinlichkeiten erzeugen kein Modellsignal.');
 assert.equal(allZero.assessedCells,4,'Belegte Null ist Datenverfügbarkeit, nicht Missing.');
 assert.equal(allZero.assessmentAvailable,true);
 assert.deepEqual(allZero.unavailableKinds,[],'Belegte Nullfelder für Regen/Wind/Schnee sind auswertbar.');
 const missingOne=structuredClone(zeros);
 delete missingOne.cells[0].periods['0-6'].probabilityFields;
 const partial=assessExtremeOutlookPeriod(missingOne,'0-6','rain','extended');
 assert.equal(partial.assessedCells,3);
 assert.equal(partial.assessmentAvailable,true,'75% verfügbare Rasterzellen erfüllen weiterhin exakt den Altvertrag.');
 const missingTwo=structuredClone(missingOne);
 delete missingTwo.cells[1].periods['0-6'].probabilityFields;
 const insufficient=assessExtremeOutlookPeriod(missingTwo,'0-6','rain','extended');
 assert.equal(insufficient.visibleCount,0);
 assert.equal(insufficient.assessedCells,2);
 assert.equal(insufficient.assessmentAvailable,false,'50% Datenabdeckung darf keine falsche Entwarnung ergeben.');
 assert.deepEqual(insufficient.unavailableKinds,['rain','wind','snow']);

 const empty={...zeros,cells:[],grid:{...zeros.grid,pointCount:0}};
 const invalid=assessExtremeOutlookPeriod(empty,'0-6','rain','extended');
 assert.equal(invalid.assessmentAvailable,false,'Leeres Raster darf bei 65% Mindestabdeckung niemals als vollständiger Nullbefund gelten.');
 assert.deepEqual(invalid.unavailableKinds,['rain','wind','snow'],'Ohne positiven Rasterumfang sind alle Ensemblegefahren unbestimmbar.');
 const mixed=structuredClone(zeros);
 delete mixed.cells[0].periods['0-6'].probabilityFields.snow;
 delete mixed.cells[1].periods['0-6'].probabilityFields.snow;
 assert.deepEqual(assessExtremeOutlookPeriod(mixed,'0-6','overall','extended').unavailableKinds,['snow'],'Partielle Gefahrabdeckung bleibt einzeln sichtbar.');

 const corrupt=structuredClone(zeros);
 corrupt.cells[0].periods['0-6'].probabilityFields.rain=[null,null,null,null];
 corrupt.cells[1].periods['0-6'].probabilityFields.rain=[Number.NaN,Number.POSITIVE_INFINITY,-1,120];
 const rejected=assessExtremeOutlookPeriod(corrupt,'0-6','rain','extended');
 assert.equal(rejected.assessedCells,2,'Zwei ungültige Vier-Level-Felder dürfen nicht zur Coverage addiert werden.');
 assert.equal(rejected.assessmentAvailable,false,'Korruptes Wahrscheinlichkeitfeld ist Missing, nicht Trockenheit.');
 assert.deepEqual(rejected.unavailableKinds,['rain'],'Beteiligte andere vollständig valide Gefahren müssen auswertbar bleiben.');
 const shorter=structuredClone(zeros);
 shorter.cells[0].periods['0-6'].probabilityFields.rain=[0,0];
 assert.equal(assessExtremeOutlookPeriod(shorter,'0-6','rain','extended').assessedCells,3,'Unvollständiges Level-Tupel darf nicht als vollständige Ensembleabdeckung zählen.');

 // Missing short-range evidence is unknown, while genuine zero remains usable.
 const missingShort={...zeros,cells:zeros.cells.map(cell=>({...cell,periods:{'0-6':{hazards:{},probabilityFields:{}}}}))};
 assert.equal(assessExtremeOutlookPeriod(missingShort,'0-6','rain','short').assessmentAvailable,false,'Vollständig fehlende Kurzfristfelder dürfen keinen Nullbefund erzeugen.');
 assert.equal(assessExtremeOutlookPeriod(missingShort,'0-6','overall','short').assessmentAvailable,false,'Ohne bekannte Gefahrfelder bleibt auch die Gesamtansicht unbekannt.');
 const shortZero=assessExtremeOutlookPeriod(zeros,'0-6','rain','short');
 assert.equal(shortZero.assessmentAvailable,true,'Vier echte Nullfelder bleiben auswertbar.');
 assert.equal(shortZero.coverageIncomplete,false,'Vollständige Nullfelder sind keine Datenlücke.');
 const partialShort=assessExtremeOutlookPeriod(missingTwo,'0-6','rain','short');
 assert.equal(partialShort.assessmentAvailable,true,'Für Kurzfrist wird keine neue prozentuale Zulassungsschwelle erfunden.');
 assert.equal(partialShort.coverageIncomplete,true,'Teilabdeckung darf keinen vollständigen Nullbefund vortäuschen.');
 const shortOverall=assessExtremeOutlookPeriod(zeros,'0-6','overall','short');
 assert.equal(shortOverall.assessmentAvailable,true);
 assert.equal(shortOverall.coverageIncomplete,true,'Drei vorhandene Gefahren ersetzen nicht alle fünf Kurzfristgefahren.');
 assert.deepEqual(shortOverall.incompleteKinds,['thunderstorm','ice']);
 const completeShort={...zeros,cells:zeros.cells.map(cell=>({...cell,periods:{'0-6':{hazards:{},probabilityFields:{...zeroFields,thunderstorm:[0,0,0,0],ice:[0,0,0,0]}}}}))};
 assert.equal(assessExtremeOutlookPeriod(completeShort,'0-6','overall','short').coverageIncomplete,false,'Alle fünf vollständigen Nullfelder sind ein bekannter Nullbefund.');
 assert.equal(assessExtremeOutlookPeriod(zeros,'0-6','overall','extended').coverageIncomplete,false,'Langfrist benötigt unverändert nur Regen, Wind und Schnee.');
 assert.equal(assessExtremeOutlookPeriod(missingOne,'0-6','rain','extended').coverageIncomplete,true,'Die bestehende 65%-Admission behauptet keine 100%-Abdeckung.');

 const inheritedLevels=Array(4);Object.setPrototypeOf(inheritedLevels,[0,0,0,0]);
 for(const field of [Array(4),[0,,0,0],inheritedLevels,[null,null,null,null],[Number.NaN,0,0,0],['0',0,0,0],[101,0,0,0],[-1,0,0,0],[0,80,40,0]]){
  const malformed={...missingShort,cells:missingShort.cells.map(cell=>({...cell,periods:{'0-6':{hazards:{},probabilityFields:{rain:field}}}}))};
  const result=assessExtremeOutlookPeriod(malformed,'0-6','rain','short');
  assert.equal(result.assessedCells,0,'Ungültige oder sparse Vier-Level-Felder sind Missing.');
  assert.equal(result.assessmentAvailable,false);
 }
 const foreignFields={...missingShort,cells:missingShort.cells.map(cell=>({...cell,periods:{'0-6':{hazards:{},probabilityFields:{unknown:[0,0,0,0]}}}}))};
 assert.equal(assessExtremeOutlookPeriod(foreignFields,'0-6','overall','short').assessmentAvailable,false,'Unbekannte Gefahrfelder dürfen die Gesamtansicht nicht freischalten.');
 const legacy=structuredClone(missingShort);
 legacy.cells[0].periods['0-6'].hazards.rain={...cells[0].periods['0-6'].hazards.thunderstorm,intensity:4,probability:5};
 const legacyResult=assessExtremeOutlookPeriod(legacy,'0-6','rain','short');
 assert.equal(legacyResult.visibleCount,1,'Vorhandenes I4-Signal an der bestehenden 5%-Schwelle bleibt sichtbar.');
 assert.equal(legacyResult.assessmentAvailable,true,'Fehlende Feldmetadaten dürfen ein echtes positives Legacy-Signal nicht verbergen.');
 assert.equal(legacyResult.coverageIncomplete,true);
 const contradictoryLevels=structuredClone(legacy);contradictoryLevels.cells[0].periods['0-6'].probabilityFields.rain=[0,80,40,0];
 const contradictoryResult=assessExtremeOutlookPeriod(contradictoryLevels,'0-6','rain','short');
 assert.equal(contradictoryResult.assessedCells,0,'Die Überschreitungswahrscheinlichkeit einer höheren Intensität darf nicht größer sein als die einer niedrigeren.');
 assert.equal(contradictoryResult.assessmentAvailable,true,'Ein widersprüchliches Feld hebt ein separat vorhandenes gültiges positives Signal nicht auf.');
 assert.equal(contradictoryResult.coverageIncomplete,true);
 for(const pointCount of [0,-1,Number.NaN,4.5]){
  const unknownGrid=assessExtremeOutlookPeriod({...legacy,grid:{...legacy.grid,pointCount}},'0-6','rain','short');
  assert.equal(unknownGrid.assessmentAvailable,true,'Unbekannter Rasterumfang hebt ein vorhandenes positives Signal nicht auf.');
  assert.equal(unknownGrid.coverageIncomplete,true,'Unbekannter Rasterumfang ist niemals vollständige Abdeckung.');
 }
 for(const signal of [{intensity:4,probability:'5'},{intensity:9,probability:100},{intensity:4,probability:101},{intensity:4,probability:Number.NaN}]){
  const malformed=structuredClone(missingShort);malformed.cells[0].periods['0-6'].hazards.rain=signal;
  assert.equal(assessExtremeOutlookPeriod(malformed,'0-6','rain','short').assessmentAvailable,false,'Malformed Legacy-Signal ist kein positiver Nachweis.');
 }
 const foreignSignal=structuredClone(missingShort);foreignSignal.cells[0].periods['0-6'].hazards.unknown={intensity:4,probability:100};
 assert.equal(assessExtremeOutlookPeriod(foreignSignal,'0-6','overall','short').assessmentAvailable,false,'Unbekannte Gefahren dürfen keine bekannte Gesamtbewertung ersetzen.');
 const mixedSignals=structuredClone(legacy);
 mixedSignals.cells[0].periods['0-6'].hazards.unknown={intensity:99,probability:100};
 mixedSignals.cells[0].periods['0-6'].hazards.wind={intensity:9,probability:100};
 assert.equal(assessExtremeOutlookPeriod(mixedSignals,'0-6','overall','short').visibleCount,1,'Unbekannte oder ungültige dominierende Signale dürfen ein echtes I4-Signal nicht verdecken.');
 const mixedIntensity=structuredClone(legacy);
 mixedIntensity.cells[0].periods['0-6'].hazards.rain={intensity:4,probability:1};
 mixedIntensity.cells[0].periods['0-6'].hazards.wind={intensity:2,probability:70};
 const mixedIntensityResult=assessExtremeOutlookPeriod(mixedIntensity,'0-6','overall','short');
 assert.equal(mixedIntensityResult.visibleCount,1,'Ein I4-Signal unter der Schwelle darf ein sichtbares I2-Signal derselben Zelle nicht verdecken.');
 assert.equal(mixedIntensityResult.assessmentAvailable,true);
 mixedIntensity.cells[0].periods['0-6'].hazards.rain={intensity:4,probability:60};
 assert.equal(assessExtremeOutlookPeriod(mixedIntensity,'0-6','overall','short').visibleCount,1,'Mehrere sichtbare Gefahren derselben Zelle zählen nur einmal.');
 const zeroLegacy=structuredClone(legacy);zeroLegacy.cells[0].periods['0-6'].hazards.rain.probability=0;
 assert.equal(assessExtremeOutlookPeriod(zeroLegacy,'0-6','rain','short').assessmentAvailable,false,'Ein Null-Legacy-Signal ohne Feldbeleg beweist keine vollständige Nullwahrscheinlichkeit.');
 const fieldOnly={...zeros,cells:zeros.cells.map(cell=>({...cell,periods:{'0-6':{hazards:{},probabilityFields:{rain:[80,70,0,0]}}}}))};
 const fieldOnlyResult=assessExtremeOutlookPeriod(fieldOnly,'0-6','rain','short');
 assert.equal(fieldOnlyResult.visibleCount,4,'Positive vollständige Felder bleiben sichtbare Evidenz, auch ohne Legacy-Signalmetadaten.');
 assert.equal(fieldOnlyResult.coverageIncomplete,false);
 const lowI4Field={...fieldOnly,cells:fieldOnly.cells.map(cell=>({...cell,periods:{'0-6':{hazards:{},probabilityFields:{rain:[5,5,5,5]}}}}))};
 assert.equal(assessExtremeOutlookPeriod(lowI4Field,'0-6','rain','short').visibleCount,4,'Die unveränderte I4-Ausnahmeschwelle gilt auch für das vollständige Originalfeld.');
 assert.equal(assessExtremeOutlookPeriod(zeros,'0-6','rain','short').visibleCount,0,'Vollständige Nullfelder bleiben ohne sichtbares Signal.');
 const fieldAndLegacy=structuredClone(zeros);
 fieldAndLegacy.cells[0].periods['0-6'].probabilityFields.rain=[80,70,0,0];
 fieldAndLegacy.cells[0].periods['0-6'].hazards.rain={intensity:2,probability:70};
 assert.equal(assessExtremeOutlookPeriod(fieldAndLegacy,'0-6','rain','short').visibleCount,1,'Positive Feld- und Legacy-Evidenz derselben Zelle dürfen nicht doppelt zählen.');
 const mismatchedGrid={...zeros,grid:{...zeros.grid,pointCount:3}};
 assert.equal(assessExtremeOutlookPeriod(mismatchedGrid,'0-6','rain','extended').assessmentAvailable,true,'Ein Anzahlfehler ändert nicht nachträglich die bisherige 65%-Admission.');
 assert.equal(assessExtremeOutlookPeriod(mismatchedGrid,'0-6','rain','extended').coverageIncomplete,true,'Widersprüchliche Rasteranzahlen beweisen keine vollständige Abdeckung.');
 for(const value of [undefined,null,'',false,'100',Number.NaN,Number.POSITIVE_INFINITY,-1,101])assert.equal(extremeOutlookCoveragePercent(value),null,'Fehlende oder ungültige Abdeckung ist unbekannt, nie pauschal 100%.');
 for(const value of [0,60,99.5,100])assert.equal(extremeOutlookCoveragePercent(value),value,'Echte numerische Abdeckung bleibt unverändert.');

 // Execute the actual probability reader as well as the real contour builder.
 // Partial overall maxima prove positive signals, but not an upper bound <60%.
 {
  const probabilityPath=path.join(tempDir,'extreme-probability-reader.mjs');
  await build({stdin:{contents:"export {extremeProbabilityLevelsForCell} from './src/extremeWeatherOutlook.ts';",resolveDir:root,sourcefile:'extreme-probability-entry.ts',loader:'ts'},outfile:probabilityPath,bundle:true,platform:'node',format:'esm',target:'es2022',logLevel:'silent'});
  const {extremeProbabilityLevelsForCell:levelsFor}=await import(pathToFileURL(probabilityPath).href);
  const probabilityCell=(probabilityFields={},hazards={})=>({...cells[0],periods:{qa:{hazards,probabilityFields}}});
  const originalLevels=[83.25,61.5,10,0],originalCell=probabilityCell({rain:originalLevels});
  assert.deepEqual(levelsFor(originalCell,'qa','rain'),originalLevels,'Vollständige gültige Felder bleiben exakt erhalten, ohne Rundung oder Monotoniekorrektur.');
  assert.deepEqual(originalLevels,[83.25,61.5,10,0],'Der Feldleser darf Originalwerte nicht mutieren.');
  assert.deepEqual(levelsFor(probabilityCell({rain:[0,0,0,0]}),'qa','rain'),[0,0,0,0],'Echte Nullwerte bleiben gültige Konturstützung.');
  assert.equal(levelsFor(probabilityCell(),'qa','rain'),null,'Fehlende Felder ohne Signal liefern keine erfundenen vier Nullen.');
  for(const field of [undefined,null,Array(4),[55,,0,0],inheritedLevels,[null,0,0,0],[true,0,0,0],['55',0,0,0],[Number.NaN,0,0,0],[Number.POSITIVE_INFINITY,0,0,0],[-1,0,0,0],[101,0,0,0],[0,80,40,0]]){
   assert.equal(levelsFor(probabilityCell({rain:field}),'qa','rain'),null,'Ungültige, geerbte oder sparse Feldwerte bleiben auch am Kontureingang unbekannt.');
  }
  assert.deepEqual(levelsFor(probabilityCell({rain:[55,30,0,0],wind:[45,40,5,0],unknown:[100,100,100,100]}),'qa','overall'),[55,40,5,0],'Die Gesamtlage verwendet ausschließlich Maxima gültiger bekannter Gefahren.');
  assert.equal(levelsFor(probabilityCell({unknown:[100,100,100,100]}),'qa','overall'),null,'Ein unbekannter Gefahrenschlüssel erzeugt kein Gesamtfeld.');
  assert.equal(levelsFor(probabilityCell({unknown:[100,100,100,100]}),'qa','unknown'),null,'Auch eine unbekannte Einzelauswahl darf kein Feld erfinden.');
  const legacySignal={intensity:4,probability:5};
  assert.deepEqual(levelsFor(probabilityCell({}, {rain:legacySignal}),'qa','rain'),[5,5,5,5],'Ein echtes positives Legacy-I4-Signal bleibt ohne neue Feldmetadaten nutzbar.');
  assert.deepEqual(levelsFor(probabilityCell({rain:[0,80,40,0]}, {rain:legacySignal}),'qa','rain'),[5,5,5,5],'Ein ungültiges Feld darf ein separates gültiges positives Altsignal nicht verdecken.');
  assert.equal(levelsFor(probabilityCell({}, {rain:{intensity:4,probability:0}}),'qa','rain'),null,'Ein Null-Legacy-Signal beweist kein vollständiges Nullfeld.');
  for(const signal of [{intensity:4,probability:'5'},{intensity:4,probability:101},{intensity:9,probability:100},{intensity:4,probability:Number.NaN}])assert.equal(levelsFor(probabilityCell({}, {rain:signal}),'qa','rain'),null,'Ungültige Altsignale sind keine numerische Konturstützung.');
  assert.deepEqual(levelsFor(probabilityCell({}, {rain:legacySignal,unknown:{intensity:99,probability:100},wind:{intensity:9,probability:100}}),'qa','overall'),[5,5,5,5],'Unbekannte oder ungültige Dominanz darf ein echtes bekanntes Altsignal nicht verdecken.');
  assert.deepEqual(levelsFor(probabilityCell({}, {rain:{intensity:4,probability:1},wind:{intensity:2,probability:70}}),'qa','overall'),[70,70,1,1],'Ein seltenes I4 darf eine stärkere gültige I2-Wahrscheinlichkeit nicht aus dem Gesamtfeld verdrängen.');

  const allKinds=['thunderstorm','rain','wind','snow','ice'];
  const completeFields={thunderstorm:[0,0,0,0],rain:[55,0,0,0],wind:[0,0,0,0],snow:[0,0,0,0],ice:[0,0,0,0]};
  const extendedFields={rain:[55,0,0,0],wind:[0,0,0,0],snow:[0,0,0,0]};
  const period=(startHour=0,endHour=6)=>({id:'qa',label:'Synthetische Prüfung',startHour,endHour,start:new Date(0).toISOString(),end:new Date(21600000).toISOString()});
  const makeField=(fieldsAt,periods=[period()],hazards={})=>({...data,periods,cells:Array.from({length:7*9},(_,index)=>{const row=Math.floor(index/9),col=index%9;return{id:`qa-${row}-${col}`,row,col,lat:7-row,lon:col,region:'Synthetische Testregion',elevationM:0,periods:{qa:{hazards:structuredClone(typeof hazards==='function'?hazards(row,col):hazards),probabilityFields:structuredClone(typeof fieldsAt==='function'?fieldsAt(row,col):fieldsAt)}}}}),grid:{rows:7,cols:9,latStep:1,lonStep:1,pointCount:7*9,bounds:{north:7,south:1,west:0,east:8}}});
  const setFor=(field,hazard='overall')=>buildExtremeOutlookContourSet(field,'qa',hazard);
  const ringContains=(ring,{lon,lat})=>{let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a.lat>lat)!==(b.lat>lat)&&lon<(b.lon-a.lon)*(lat-a.lat)/(b.lat-a.lat)+a.lon)inside=!inside}return inside};
  const contoursContain=(contours,point)=>contours.some(contour=>contour.rings.reduce((inside,ring)=>ringContains(ring,point)?!inside:inside,false));

  const completeSet=setFor(makeField(completeFields));
  assert.ok(completeSet.contours.length>0&&completeSet.hatchContours.length>0,'Alle fünf vollständig bekannten Kurzfristfelder erlauben die lokale unter-60%-Schraffur, auch mit freier Perioden-ID.');
  const partialField=makeField({rain:[55,0,0,0]}),partialSet=setFor(partialField);
  assert.deepEqual(partialSet.contours,completeSet.contours,'Ein positives bekanntes Gesamt-Untergrenzenfeld darf wegen anderer unbekannter Gefahren nicht verschwinden.');
  assert.equal(partialSet.hatchContours.length,0,'Ein partielles Gesamtmaximum von 55% beweist nicht, dass die unbekannten Gefahren unter 60% liegen.');
  assert.ok(setFor(partialField,'rain').hatchContours.length>0,'Die vollständig bekannte ausgewählte Einzelgefahr darf weiterhin geschraffiert werden.');
  const legacySet=setFor(makeField({},[period()],Object.fromEntries(allKinds.map(kind=>[kind,{intensity:2,probability:55}]))));
  assert.ok(legacySet.contours.length>0,'Reale positive Legacy-Signale behalten ihre Gesamtfüllung.');
  assert.equal(legacySet.hatchContours.length,0,'Auch fünf Altsignale ersetzen nicht fünf vollständige I1–I4-Felder für eine Gesamt-Obergrenze.');
  const localSet=setFor(makeField((row,col)=>col<=3?completeFields:{rain:[55,0,0,0]}));
  assert.ok(contoursContain(localSet.hatchContours,{lon:1.5,lat:4.5}),'Ein vollständig belegter lokaler Teilbereich muss trotz anderer Datenlücken weiter geschraffiert bleiben.');
  assert.ok(contoursContain(localSet.contours,{lon:5.5,lat:4.5}),'Der bekannte positive Füllbeleg bleibt auch im unvollständig bewerteten Teil erhalten.');
  assert.equal(contoursContain(localSet.hatchContours,{lon:3.5,lat:4.5}),false,'Eine bilineare Stützung mit unbekannter Nachbarecke darf nicht durch Wegfiltern und Renormalisierung eine unter-60%-Aussage erhalten.');
  assert.equal(contoursContain(localSet.hatchContours,{lon:5.5,lat:4.5}),false,'Unvollständige lokale Gefahrenabdeckung ist kein Schraffurnachweis.');
  const holeSet=setFor(makeField((row,col)=>row===3&&col===4?{rain:[55,0,0,0]}:completeFields));
  assert.ok(holeSet.hatchContours.length>0,'Eine einzelne Datenlücke schaltet nicht die gesamte gültige Schraffur ab.');
  assert.equal(contoursContain(holeSet.hatchContours,{lon:4,lat:4}),false,'Ein unbekannter innerer Gesamt-Stützpunkt bleibt als Loch ausgespart.');
  const rainRing=setFor(makeField((row,col)=>row===3&&col===4?{}:{rain:[55,0,0,0]},[period()],(row,col)=>row===3&&col===4?{}:{rain:{intensity:1,probability:55,metrics:{rainMm:25,windowHours:6}}}),'rain');
  assert.ok(rainRing.areas.length>0,'Ein gültiger positiver Regenring mit Metadaten bleibt als benannte Fläche erhalten.');
  assert.equal(contoursContain(rainRing.contours,{lon:4,lat:4}),false,'Das fehlende Ringzentrum wird durch benachbarte Legacy-Metadaten nicht aufgefüllt.');
  assert.ok(rainRing.areas.every(area=>contoursContain([area.contour],{lon:area.longitude,lat:area.latitude})),'Jeder Flächenanker liegt im eigenen Evenodd-Gefahrenpolygon, nicht im NoData-Loch seines geometrischen Zentrums.');
  // Fixed 49-cell counterexample: this interpolated L-shaped region has
  // neither its centroid nor any original grid node inside its own polygon.
  const sourceLabelStates=[0,80,80,80,0,80,null,80,0,0,80,0,80,80,null,80,0,0,80,0,0,0,80,null,80,80,0,80,80,80,0,null,null,80,80,0,0,80,80,80,0,0,80,80,80,null,80,80,80];
  const sourceLabelFixture={...data,periods:[{...period(),id:'review'}],grid:{rows:7,cols:7,latStep:1,lonStep:1,pointCount:49,bounds:{north:53,south:47,west:7,east:13}},thresholds:{...data.thresholds,rain:{...data.thresholds.rain,levels:[20,35,50,70].map(value=>({values:{6:value}}))}},cells:sourceLabelStates.map((value,index)=>{const row=Math.floor(index/7),col=index%7;return{id:`${row}-${col}`,row,col,lat:53-row,lon:7+col,region:'Review region',periods:{review:{probabilityFields:value===null?{}:{rain:[value,0,0,0]},hazards:value>0?{rain:{intensity:1,probability:value,probabilityBand:'P2',drivers:[],subhazards:[],metrics:{rainMm:25,windowHours:6,gustKmh:85,terrain:'lowland'}}}:{}}}}})};
  const sourceLabelSnapshot=JSON.stringify(sourceLabelFixture),sourceLabelSet=buildExtremeOutlookContourSet(sourceLabelFixture,'review','rain');
  const unsupportedSourceArea=sourceLabelSet.areas.find(area=>area.id==='review:rain:I1:1-5:52.229:12.229');
  assert.ok(unsupportedSourceArea,'Die tatsächlich modellierte L-Fläche ohne enthaltenen Rasterknoten muss erhalten bleiben.');
  assert.equal(sourceLabelFixture.cells.some(cell=>contoursContain([unsupportedSourceArea.contour],cell)),false,'Die feste Gegenprobe muss den bisher ungesicherten Zweig ohne enthaltene Originalstützzelle erreichen.');
  assert.ok(contoursContain([unsupportedSourceArea.contour],{lon:unsupportedSourceArea.longitude,lat:unsupportedSourceArea.latitude}),'Auch ohne enthaltene Originalstützzelle braucht die L-Fläche eine geprüfte interpolierte Labelposition innerhalb ihres eigenen Evenodd-Polygons.');
  assert.ok(sourceLabelSet.areas.every(area=>contoursContain([area.contour],{lon:area.longitude,lat:area.latitude})),'Keine weitere Fläche derselben festen NoData-Maske darf ihr Label außerhalb setzen.');
  assert.equal(unsupportedSourceArea.cell,sourceLabelFixture.cells.find(cell=>cell.id==='1-5'),'Eine interpolierte Labelposition darf den unveränderten ursprünglichen Metrikbeleg nicht ersetzen.');
  assert.equal(unsupportedSourceArea.signal.hazard,'rain');
  assert.equal(unsupportedSourceArea.probability,75);
  assert.equal(unsupportedSourceArea.signal.metrics.rainMm,25);
  assert.equal(JSON.stringify(sourceLabelFixture),sourceLabelSnapshot,'Die Labelsuche darf weder die Originalmaske noch ihre meteorologischen Werte verändern.');
  const mixedProvenance=setFor(makeField({rain:[90,1,0,0]},[period()],{rain:{intensity:1,probability:90,metrics:{rainMm:25,windowHours:6}},wind:{intensity:2,probability:80,metrics:{gustKmh:100}}}));
  const windAreas=mixedProvenance.areas.filter(area=>area.intensity===2);
  assert.ok(windAreas.length>0,'Ein gültiges Wind-Altsignal mit I2/80% bleibt neben einem vollständigen I1-Regenfeld sichtbar.');
  assert.ok(windAreas.every(area=>area.signal.hazard==='wind'&&area.probability===80&&area.signal.probability===80),'Die I2-Kontur stammt vom Wind-Altsignal; Regenmetadaten mit I2=1% dürfen nicht als Regen80% etikettiert werden.');

  assert.equal(setFor(makeField(extendedFields,[period(24,48)])).hatchContours.length,0,'24–48h ist weiterhin Kurzfrist und verlangt fünf bekannte Gefahren.');
  assert.ok(setFor(makeField(completeFields,[period(24,48)])).hatchContours.length>0,'Vollständige Kurzfrist bleibt bis einschließlich Ende48h schraffierbar.');
  assert.ok(setFor(makeField(extendedFields,[period(48,72)])).hatchContours.length>0,'Ab Start48h reichen die drei tatsächlich vorgesehenen Langfristgefahren.');
  assert.ok(setFor(makeField(extendedFields,[period(144,168)])).hatchContours.length>0,'Der letzte reguläre Langfristzeitraum behält seine drei Gefahren.');
  for(const periods of [[],[{...period(),id:'anderer-Zeitraum'}],[period(),period()],[period('0',6)],[period(0,null)],[period(Number.NaN,6)],[period(0,Number.POSITIVE_INFINITY)],[period(-1,6)],[period(6,6)],[period(24,72)],[period(168,192)]]){
   const unknownPeriod=setFor(makeField(completeFields,periods));
   assert.deepEqual(unknownPeriod.contours,completeSet.contours,'Unbekannte oder widersprüchliche Bereichsmetadaten dürfen echte positive Füllung nicht abschalten.');
   assert.equal(unknownPeriod.hatchContours.length,0,'Fehlende, doppelte, ungültige oder horizontüberschreitende Perioden sperren nur die unbelegte Gesamt-Schraffur.');
  }
  assert.equal(setFor(makeField({...completeFields,rain:[60,0,0,0]})).hatchContours.length,0,'Die obere Schraffurgrenze bleibt strikt: genau60% wird nicht geschraffiert.');
 }
}finally{fs.rmSync(tempDir,{recursive:true,force:true})}

const panel=fs.readFileSync(path.join(root,'src','ExtremeWeatherOutlookPanel.tsx'),'utf8');
const overlay=fs.readFileSync(path.join(root,'src','ExtremeOutlookAreaOverlay.tsx'),'utf8');
const worker=fs.readFileSync(path.join(root,'worker-src','25-dach-extreme-outlook.js'),'utf8');
const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
const baseline=JSON.parse(fs.readFileSync(path.join(root,'MID_BASELINE.json'),'utf8'));
const test='scripts/test-extreme-outlook-modelled-areas-096618.mjs';
assert.ok(versionAtLeast(pkg.version,'0.9.66.19'));
assert.equal(baseline.releaseVersion,pkg.version);
assert.equal(pkg.scripts?.['test:extreme-outlook-modelled-areas'],`node ${test}`);
for(const key of ['requiredRegressionTests','regressionTests','requiredFiles'])assert.ok(baseline[key].includes(test),`${test} fehlt in ${key}.`);
for(const token of ['strongestModelledRegionAreas(buildExtremeOutlookContourSet(data,selectedPeriod.id,hazard).areas,8)','row.id','setSelectedAreaId(row.id)','row.region'])assert.ok(panel.includes(token),`Flächengebundene Regionsliste fehlt: ${token}`);
for(const token of ['areas.map(area=>','escapeHtml(area.region)','hazardLabel(area.signal.hazard)'])assert.ok(overlay.includes(token),`Flächengebundenes Popup fehlt: ${token}`);
for(const region of ['Wallis','Zentralschweiz','Tessin','Graubünden','Vorarlberg','Tirol'])assert.ok(worker.includes(`['${region}'`),`Alpenregion fehlt: ${region}`);
assert.ok(!panel.includes('strongestExtremeRegions('),'Die Ansicht darf räumlich getrennte Flächen nicht mehr nach Regionsnamen deduplizieren.');
assert.ok(panel.includes('assessment=useMemo(()=>data&&selectedPeriod?assessExtremeOutlookPeriod(data,selectedPeriod.id,hazard,range)'), 'Rasterabdeckung muss auf Daten-/Zeit-/Gefahr-Identität memoisiert sein.');
assert.ok(panel.includes('assessment?.assessmentAvailable?buildMapData(data,selectedPeriod.id,hazard,unit)'), 'Nicht auswertbare Felder dürfen keine unnötigen Karte-Geometrien bauen.');
assert.ok(!panel.includes('visibleCells=useMemo(')&&!panel.includes('const assessedCells=data.cells.filter('), 'Alte wiederholte Vollraster-Durchläufe dürfen nicht parallel aktiv bleiben.');

console.log('MID 0.9.66.18: getrennte Gefahrenflächen, eindeutige Listeneinträge und passende Regionsnamen in Karten-Popups geprüft.');
