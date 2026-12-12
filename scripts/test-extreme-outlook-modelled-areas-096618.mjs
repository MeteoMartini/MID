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
 // Complete fields are authoritative for each hazard. An old summary may
 // preserve missing evidence, but must not contradict a genuine zero field.
 const staleSummary=structuredClone(zeros);
 for(const cell of staleSummary.cells)cell.periods['0-6'].hazards.rain={intensity:4,probability:60};
 const reviewedCases=[];
 for(const hazard of ['rain','overall'])reviewedCases.push({kind:`complete-zero-${hazard}`,visible:assessExtremeOutlookPeriod(staleSummary,'0-6',hazard,'short').visibleCount,expectedVisible:0,contourLevels:buildExtremeOutlookContourSet(staleSummary,'0-6',hazard).contours.map(contour=>contour.intensity),expectedContourLevels:[]});
 const legacySignal=(intensity,probability)=>({...cells[0].periods['0-6'].hazards.thunderstorm,intensity,probability,metrics:{}});
 for(const variant of ['complete','absent','empty','partial']){
  const fields=variant==='complete'?{thunderstorm:[0,0,0,0],rain:[1,1,1,1],wind:[70,70,0,0],snow:[0,0,0,0],ice:[0,0,0,0]}:variant==='partial'?{rain:[1,1,1,1]}:{};
  const mixedField={...data,cells:cells.map(cell=>({...cell,periods:{'0-6':{hazards:{rain:legacySignal(4,1),wind:legacySignal(2,70)},...(variant==='absent'?{}:{probabilityFields:fields})}}}))};
  const mixedContours=buildExtremeOutlookContourSet(mixedField,'0-6','overall');
  reviewedCases.push({kind:`overall-visible-I2-${variant}`,visible:assessExtremeOutlookPeriod(mixedField,'0-6','overall','short').visibleCount,expectedVisible:cells.length,contourLevels:[...new Set(mixedContours.contours.map(contour=>contour.intensity))],expectedContourLevels:[1,2]});
  if(mixedContours.areas.length)assert.ok(mixedContours.areas.every(area=>area.signal.hazard==='wind'&&area.intensity===2),'The representative hazard must follow the actually rendered I2 field, not an invisible I4 summary.');
 }
 assert.deepEqual(reviewedCases.map(({kind,visible,contourLevels})=>({kind,visible,contourLevels})),reviewedCases.map(({kind,expectedVisible:visible,expectedContourLevels:contourLevels})=>({kind,visible,contourLevels})),'Status and actual I1–I4 contour rendering must agree for complete-zero and legacy mixed-intensity evidence.');
 const missingMatchingMetadata={...data,cells:cells.map(cell=>({...cell,periods:{'0-6':{hazards:{rain:legacySignal(4,60)},probabilityFields:{rain:[0,0,0,0],wind:[70,70,0,0]}}}}))};
 const unlabelledContours=buildExtremeOutlookContourSet(missingMatchingMetadata,'0-6','overall');
 assert.ok(unlabelledContours.contours.length>0,'A valid field remains rendered when its own signal metadata is absent.');
 assert.equal(unlabelledContours.areas.length,0,'An unrelated stale legacy summary must not relabel a genuine wind field as rain.');
 const outlookPath=path.join(tempDir,'extreme-outlook.mjs');
 await build({entryPoints:[path.join(root,'src','extremeWeatherOutlook.ts')],outfile:outlookPath,bundle:true,platform:'node',format:'esm',target:'es2022',logLevel:'silent'});
 const {extremeProbabilityLevelsForCell,extremeSignalForCell,extremeSignalVisible}=await import(pathToFileURL(outlookPath).href);
 assert.equal(extremeSignalVisible(extremeSignalForCell(staleSummary.cells[0],'0-6','rain'),'rain',data.thresholds),false,'A complete zero field must also suppress stale positive hit-target metadata.');
 for(const levels of [[0,0,0,0],[80,70,0,0],[100,99.5,70,5],[5,5,5,5]]){
  const cell={...cells[0],periods:{'0-6':{hazards:{rain:legacySignal(4,99)},probabilityFields:{rain:levels}}}};
  assert.deepEqual(extremeProbabilityLevelsForCell(cell,'0-6','rain'),levels,'Valid complete probabilities, including exact zero and extremes, remain numerically unchanged.');
  assert.deepEqual(extremeProbabilityLevelsForCell(cell,'0-6','overall'),levels,'Known-hazard overview aggregation must preserve its original valid field.');
 }
 for(const levels of [[101,80,40,10],['80',70,40,10],[Number.NaN,80,40,10],[0,80,40,0]]){
  const invalidField={...data,cells:cells.map(cell=>({...cell,periods:{'0-6':{hazards:{},probabilityFields:{rain:levels}}}}))};
  const noEvidence=assessExtremeOutlookPeriod(invalidField,'0-6','rain','short');
  assert.equal(noEvidence.assessmentAvailable,false,'Invalid original fields remain unavailable evidence, never a measured zero.');
  assert.equal(noEvidence.coverageIncomplete,true);
  assert.equal(buildExtremeOutlookContourSet(invalidField,'0-6','rain').contours.length,0,'No clamping or coercion may turn an invalid field into a plotted hazard.');
  const preserved={...invalidField,cells:invalidField.cells.map(cell=>({...cell,periods:{'0-6':{hazards:{rain:legacySignal(4,5)},probabilityFields:{rain:levels}}}}))};
  assert.equal(assessExtremeOutlookPeriod(preserved,'0-6','rain','short').visibleCount,cells.length,'A valid independent I4 signal remains visible when its new field is incomplete.');
  assert.ok(buildExtremeOutlookContourSet(preserved,'0-6','rain').contours.some(contour=>contour.intensity===4),'The existing I4 exception must remain rendered, not merely counted.');
 }
 const foreignOnly={...data,cells:cells.map(cell=>({...cell,periods:{'0-6':{hazards:{unknown:legacySignal(4,100)},probabilityFields:{unknown:[100,100,100,100]}}}}))};
 assert.equal(buildExtremeOutlookContourSet(foreignOnly,'0-6','overall').contours.length,0,'Unknown hazard keys cannot create an overview contour.');
 const customThresholds={...data.thresholds,probability:{...data.thresholds.probability,hazardMin:10,overviewMin:40,extremeExceptionMin:5}};
 for(const [hazard,intensity,probability,expected] of [['rain',1,9.99,false],['rain',1,10,true],['overall',1,39.99,false],['overall',1,40,true],['overall',4,4.99,false],['overall',4,5,true]]){
  assert.equal(extremeSignalVisible({intensity,probability},hazard,customThresholds),expected,'Shared visibility keeps the exact normal and I4 exception boundaries.');
 }
 const mismatchedGrid={...zeros,grid:{...zeros.grid,pointCount:3}};
 assert.equal(assessExtremeOutlookPeriod(mismatchedGrid,'0-6','rain','extended').assessmentAvailable,true,'Ein Anzahlfehler ändert nicht nachträglich die bisherige 65%-Admission.');
 assert.equal(assessExtremeOutlookPeriod(mismatchedGrid,'0-6','rain','extended').coverageIncomplete,true,'Widersprüchliche Rasteranzahlen beweisen keine vollständige Abdeckung.');
 for(const value of [undefined,null,'',false,'100',Number.NaN,Number.POSITIVE_INFINITY,-1,101])assert.equal(extremeOutlookCoveragePercent(value),null,'Fehlende oder ungültige Abdeckung ist unbekannt, nie pauschal 100%.');
 for(const value of [0,60,99.5,100])assert.equal(extremeOutlookCoveragePercent(value),value,'Echte numerische Abdeckung bleibt unverändert.');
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
