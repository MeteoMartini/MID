import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import ts from 'typescript-strada';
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
  assert.ok(mixedContours.areas.length>0,`The ${variant} field must actually produce a representative area.`);
  assert.ok(mixedContours.areas.every(area=>area.signal.hazard==='wind'&&area.intensity===2),'The representative hazard must follow the actually rendered I2 field, not an invisible I4 summary.');
 }
 assert.deepEqual(reviewedCases.map(({kind,visible,contourLevels})=>({kind,visible,contourLevels})),reviewedCases.map(({kind,expectedVisible:visible,expectedContourLevels:contourLevels})=>({kind,visible,contourLevels})),'Status and actual I1–I4 contour rendering must agree for complete-zero and legacy mixed-intensity evidence.');
 const missingMatchingMetadata={...data,cells:cells.map(cell=>({...cell,periods:{'0-6':{hazards:{rain:legacySignal(4,60)},probabilityFields:{rain:[0,0,0,0],wind:[70,70,0,0]}}}}))};
 const unlabelledContours=buildExtremeOutlookContourSet(missingMatchingMetadata,'0-6','overall');
 assert.ok(unlabelledContours.contours.length>0,'A valid field remains rendered when its own signal metadata is absent.');
 assert.equal(unlabelledContours.areas.length,0,'An unrelated stale legacy summary must not relabel a genuine wind field as rain.');
 const outlookPath=path.join(tempDir,'extreme-outlook.mjs');
 await build({entryPoints:[path.join(root,'src','extremeWeatherOutlook.ts')],outfile:outlookPath,bundle:true,platform:'node',format:'esm',target:'es2022',logLevel:'silent'});
 const {extremeProbabilityLevelsForCell,extremeSignalForCell,extremeSignalVisible}=await import(pathToFileURL(outlookPath).href);
 assert.equal(extremeSignalVisible(extremeSignalForCell(staleSummary.cells[0],'0-6','rain',data.thresholds),'rain',data.thresholds),false,'A complete zero field must also suppress stale positive hit-target metadata.');

 // Compile the actual production hit-target function and its real formatters;
 // no copied resolver or synthetic replacement for buildMapData is exercised.
 const panelSource=fs.readFileSync(path.join(root,'src','ExtremeWeatherOutlookPanel.tsx'),'utf8');
 const panelSyntax=ts.createSourceFile('ExtremeWeatherOutlookPanel.tsx',panelSource,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 const hitFunctions=new Set(['buildMapData','cellHitRing','escapeHtml','windUnitForWarnings','evidenceSourceLabel','rainMetricDisplay','rainMetricLabel','intensityThresholdSummary','signalMetricSummary']);
 const hitImports=new Set(['./extremeWeatherOutlook','./extremeEvidenceNumeric','./dwdWarnings','./format','./weatherValueFormat']);
 const hitStatements=panelSyntax.statements.filter(node=>ts.isFunctionDeclaration(node)&&hitFunctions.has(node.name?.text)||ts.isImportDeclaration(node)&&hitImports.has(node.moduleSpecifier.text)||ts.isVariableStatement(node)&&node.declarationList.declarations.some(declaration=>declaration.name.getText(panelSyntax)==='HAZARD_LABELS'));
 assert.equal(hitStatements.filter(ts.isFunctionDeclaration).length,hitFunctions.size,'The hit-target test must keep using all actual production helpers.');
 const hitPath=path.join(tempDir,'extreme-hit-target.mjs');
 await build({stdin:{contents:hitStatements.map(node=>node.getText(panelSyntax)).join('\n')+'\nexport {buildMapData,signalMetricSummary};',loader:'tsx',resolveDir:path.join(root,'src')},outfile:hitPath,bundle:true,platform:'node',format:'esm',target:'es2022',logLevel:'silent'});
 const {buildMapData,signalMetricSummary}=await import(pathToFileURL(hitPath).href);
 const payloadFor=(period,thresholds=data.thresholds)=>({...data,thresholds,cells:cells.map(cell=>({...cell,periods:{'0-6':structuredClone(period)}}))});
 const hitSummary=payload=>buildMapData(payload,'0-6','overall','km/h').features.map(({properties})=>({hazard:properties.hazard,intensity:properties.intensity,probability:properties.probability}));
 const reviewCases=[];
 const reviewCase=(name,check)=>{try{check();reviewCases.push({name,pass:true})}catch(error){reviewCases.push({name,pass:false,error:error.message.slice(0,800)})}};
 const separatedComponents=(hazard,westMetadata)=>{
  const componentCells=[];
  for(let row=0;row<5;row++)for(let col=0;col<12;col++){
   const west=(row===1||row===2)&&(col===1||col===2),east=(row===1||row===2)&&(col===8||col===9),probability=west?80:east?70:0,region=west?'west':east?'east':'gap';
   const hazards=east||west&&westMetadata?{[hazard]:{...legacySignal(2,probability),drivers:[`${region}-I2-provenance`]}}:{};
   componentCells.push({...cells[0],id:`component-${row}-${col}`,row,col,lat:54-row,lon:6+col,region,periods:{'0-6':{hazards,probabilityFields:{[hazard]:[probability,probability,0,0]}}}});
  }
  return{...data,cells:componentCells,grid:{rows:5,cols:12,latStep:1,lonStep:1,pointCount:componentCells.length,bounds:{north:54,south:50,west:6,east:17}}};
 };
 const componentSummary=set=>set.areas.map(area=>({region:area.region,sourceRegion:area.cell.region,hazard:area.signal.hazard,intensity:area.intensity,probability:area.probability,drivers:area.signal.drivers})).sort((a,b)=>a.region.localeCompare(b.region));
 for(const hazard of ['thunderstorm','rain','wind','snow','ice']){
  const completeComponents=separatedComponents(hazard,true),missingComponents=separatedComponents(hazard,false);
  const completeSet=buildExtremeOutlookContourSet(completeComponents,'0-6',hazard),missingSet=buildExtremeOutlookContourSet(missingComponents,'0-6',hazard);
  const east={region:'east',sourceRegion:'east',hazard,intensity:2,probability:70,drivers:['east-I2-provenance']},west={region:'west',sourceRegion:'west',hazard,intensity:2,probability:80,drivers:['west-I2-provenance']};
  reviewCase(`4901774151-${hazard}-no-outside-metadata`,()=>{
   assert.deepEqual(missingSet.contours.filter(contour=>contour.intensity===2).map(contour=>contour.probability).sort((a,b)=>a-b),[70,80],'Both disconnected original field maxima must remain rendered.');
   assert.deepEqual(missingSet.contours,completeSet.contours,'Signal metadata availability must not alter the original contours.');
   assert.deepEqual(missingSet.hatchContours,completeSet.hatchContours,'Signal metadata availability must not alter hatching.');
   assert.equal(buildMapData(missingComponents,'0-6',hazard,'km/h').features.length,4,'The actual panel must retain the four supported east-cell hit targets.');
   assert.deepEqual(componentSummary(missingSet),[east],'An unannotated western contour must not borrow signal metadata from the separate eastern component.');
  });
  reviewCase(`4901774151-${hazard}-separate-inside-metadata`,()=>{
   assert.deepEqual(componentSummary(completeSet),[east,west],'Each component must keep its own valid inside signal and original maximum.');
   assert.equal(buildMapData(completeComponents,'0-6',hazard,'km/h').features.length,8,'Both components retain all actual panel hit targets when metadata is present.');
  });
 }
 const peakThresholds={...data.thresholds,rain:{...data.thresholds.rain,levels:[{values:{6:20,24:40}},{values:{6:35,24:60}},{values:{6:60,24:90}},{values:{6:90,24:140}}]}};
 const connectedRainPeak=peakMetadata=>({...data,thresholds:peakThresholds,cells:cells.map(cell=>{
  const peak=(cell.row===2||cell.row===3)&&(cell.col===3||cell.col===4),probability=peak?80:50;
  const metrics=peak?{rainI2Mean:48,rainI2Spread:7,rainI2WindowHours:24}:{rainI2Mean:12,rainI2Spread:3,rainI2WindowHours:6};
  return{...cell,periods:{'0-6':{hazards:!peak||peakMetadata?{rain:{...legacySignal(2,probability),metrics}}:{},probabilityFields:{rain:[probability,probability,0,0]}}}};
 })});
 const completePeak=buildExtremeOutlookContourSet(connectedRainPeak(true),'0-6','rain'),missingPeak=buildExtremeOutlookContourSet(connectedRainPeak(false),'0-6','rain');
 reviewCase('4901774151-inside-weaker-window-cannot-explain-missing-maximum',()=>{
  assert.ok(missingPeak.contours.some(contour=>contour.intensity===2&&contour.probability===80),'The connected original 80% field maximum remains plotted.');
  assert.deepEqual(missingPeak.contours,completePeak.contours);assert.deepEqual(missingPeak.hatchContours,completePeak.hatchContours);
  const details=missingPeak.areas.map(area=>({probability:area.signal.probability,sourceProbability:area.cell.periods['0-6'].probabilityFields.rain[1],panelSummary:signalMetricSummary(area.signal,'km/h')}));
  assert.deepEqual(details,[],'A weaker inside 50%/6h signal cannot explain an unannotated 80% maximum or supply its accumulation-window evidence.');
 });
 reviewCase('4901774151-inside-maximum-keeps-own-24h-evidence',()=>{
  assert.equal(completePeak.areas.length,1,'The connected annotated maximum must retain one displayed area.');
  const area=completePeak.areas[0];
  assert.deepEqual([area.intensity,area.probability,area.cell.periods['0-6'].probabilityFields.rain[1],area.signal.metrics.windowHours,area.signal.metrics.thresholdMm,area.signal.metrics.rainMm],[2,80,80,24,60,48]);
  const summary=signalMetricSummary(area.signal,'km/h');
  assert.ok(/60.*mm\/24 h/.test(summary)&&/48.*mm\/24 h/.test(summary)&&!summary.includes('6 h'),'The actual panel formatter must keep the maximum cell\'s own 24h threshold and accumulation.');
 });
 reviewCase('4901504008-overall-max-without-metadata',()=>{
  const missingMax=payloadFor({hazards:{rain:legacySignal(2,50)},probabilityFields:{rain:[50,50,0,0],wind:[80,80,0,0]}});
  const contourSet=buildExtremeOutlookContourSet(missingMax,'0-6','overall');
  assert.ok(contourSet.contours.some(contour=>contour.intensity===2&&contour.probability===80),'The actual 80% wind field remains plotted without invented metadata.');
  assert.equal(contourSet.areas.length,0,'An 80% wind contour must never acquire the metadata of a 50% rain field.');
  assert.equal(hitSummary(missingMax).length,0,'The overall maximum without matching metadata must not acquire a different hazard hit target.');
  const tied=payloadFor({hazards:{rain:legacySignal(2,80)},probabilityFields:{rain:[80,80,0,0],wind:[80,80,0,0]}});
  const tiedAreas=buildExtremeOutlookContourSet(tied,'0-6','overall').areas;
  assert.ok(tiedAreas.length>0,'Matching metadata at the combined maximum remains usable.');
  assert.ok(tiedAreas.every(area=>area.signal.hazard==='rain'&&area.probability===80));
 });
 reviewCase('4901504020-missing-is-null-through-all-consumers',()=>{
  for(const field of [undefined,[null,null,null,null],[101,80,40,10],[0,80,40,0],[Number.NaN,0,0,0]]){
   const missing=payloadFor({hazards:{},probabilityFields:field===undefined?{}:{rain:field}}),cell=missing.cells[0];
   assert.equal(extremeProbabilityLevelsForCell(cell,'0-6','rain'),null,'Missing/invalid fields without independent legacy evidence must remain null.');
   assert.equal(extremeProbabilityLevelsForCell(cell,'0-6','overall'),null,'An entirely unknown overview is not an all-zero probability field.');
   const assessment=assessExtremeOutlookPeriod(missing,'0-6','rain','short');
   assert.equal(assessment.assessedCells,0);assert.equal(assessment.assessmentAvailable,false);assert.equal(assessment.coverageIncomplete,true);
   const contours=buildExtremeOutlookContourSet(missing,'0-6','rain');
   assert.deepEqual([contours.contours.length,contours.hatchContours.length,contours.areas.length,hitSummary(missing).length],[0,0,0,0]);
  }
  const zeroSummary=payloadFor({hazards:{rain:legacySignal(4,0)},probabilityFields:{rain:[null,null,null,null]}});
  assert.equal(extremeProbabilityLevelsForCell(zeroSummary.cells[0],'0-6','rain'),null,'A zero legacy summary cannot prove four complete all-clear levels.');
 });
 reviewCase('4901504008-contour-peak-cannot-borrow-neighbour-metadata',()=>{
  const peak=payloadFor({hazards:{rain:legacySignal(2,50)},probabilityFields:{rain:[50,50,0,0],wind:[80,80,0,0]}});
  for(const cell of peak.cells)if(cell.col>=4)cell.periods['0-6'].probabilityFields.wind=[0,0,0,0];
  const contourSet=buildExtremeOutlookContourSet(peak,'0-6','overall');
  assert.ok(contourSet.contours.some(contour=>contour.intensity===2&&contour.probability===80));
  assert.equal(contourSet.areas.length,0,'A neighbouring 50% rain maximum cannot label a connected contour whose 80% wind peak lacks metadata.');
 });
 reviewCase('4901504020-missing-cells-do-not-dilute-known-field',()=>{
  const missing=payloadFor({hazards:{},probabilityFields:{rain:[null,null,null,null]}});
  const known={...missing.cells[31],periods:{'0-6':{hazards:{rain:legacySignal(2,70)},probabilityFields:{rain:[80,70,0,0]}}}};
  missing.cells[31]=known;
  const withoutMissing={...missing,cells:[known]};
  assert.deepEqual(buildExtremeOutlookContourSet(missing,'0-6','rain').contours,buildExtremeOutlookContourSet(withoutMissing,'0-6','rain').contours,'Unknown cells must not enter the canvas coverage matrix as measured zeroes.');
  const assessment=assessExtremeOutlookPeriod(missing,'0-6','rain','short');
  assert.deepEqual([assessment.assessedCells,assessment.visibleCount,assessment.assessmentAvailable,assessment.coverageIncomplete],[1,1,true,true]);
  assert.equal(assessExtremeOutlookPeriod(missing,'0-6','rain','extended').assessmentAvailable,false,'The existing 65% admission is unchanged.');
  const measuredZeros=payloadFor({hazards:{},probabilityFields:{rain:[0,0,0,0]}});measuredZeros.cells[31]=known;
  assert.notDeepEqual(buildExtremeOutlookContourSet(missing,'0-6','rain').contours,buildExtremeOutlookContourSet(measuredZeros,'0-6','rain').contours,'Real zeroes must retain their observed spatial gradients.');
 });
 reviewCase('4901504020-known-hazards-and-legacy-I4-survive-missing',()=>{
  const mixed=payloadFor({hazards:{wind:legacySignal(2,70)},probabilityFields:{rain:[null,null,null,null],wind:[80,70,0,0]}});
  assert.deepEqual(extremeProbabilityLevelsForCell(mixed.cells[0],'0-6','overall'),[80,70,0,0],'Missing rain cannot poison an independent valid wind field.');
  assert.ok(buildExtremeOutlookContourSet(mixed,'0-6','overall').contours.length>0);
  assert.equal(hitSummary(mixed).length,cells.length);
  const legacyI4=payloadFor({hazards:{rain:legacySignal(4,5)},probabilityFields:{rain:[null,null,null,null]}});
  assert.deepEqual(extremeProbabilityLevelsForCell(legacyI4.cells[0],'0-6','rain'),[5,5,5,5]);
  assert.equal(assessExtremeOutlookPeriod(legacyI4,'0-6','rain','short').assessedCells,0,'Legacy fallback never becomes complete original coverage.');
  assert.ok(buildExtremeOutlookContourSet(legacyI4,'0-6','overall').contours.some(contour=>contour.intensity===4));
  const legacyHits=hitSummary(legacyI4);
  assert.equal(legacyHits.length,cells.length,'Every legacy I4 cell must retain its hit target.');
  assert.ok(legacyHits.every(signal=>signal.intensity===4&&signal.probability===5));
 });
 for(const [name,rainLevels] of [['complete-zero',[0,0,0,0]],['rare-I4',[1,1,1,1]],['legacy',undefined]])reviewCase(`4901504025-hit-target-${name}`,()=>{
  const mixed=payloadFor({hazards:{rain:legacySignal(4,rainLevels?60:1),wind:legacySignal(2,70)},probabilityFields:rainLevels?{rain:rainLevels,wind:[70,70,0,0]}:{}});
  assert.deepEqual(hitSummary(mixed),cells.map(()=>({hazard:'wind',intensity:2,probability:70})),'A non-visible I4 cannot suppress the real visible I2 hit target.');
 });
 reviewCase('4901504025-hit-target-runtime-thresholds-and-I4-boundary',()=>{
  const thresholds={...data.thresholds,probability:{...data.thresholds.probability,overviewMin:80,hazardMin:10,extremeExceptionMin:7}};
  const mixed=payloadFor({hazards:{rain:legacySignal(4,6),wind:legacySignal(4,6)},probabilityFields:{rain:[6,6,6,6],wind:[90,85,75,6]}},thresholds);
  assert.deepEqual(hitSummary(mixed),cells.map(()=>({hazard:'wind',intensity:2,probability:85})),'Overview ranking must use the actual 80%/7% payload thresholds.');
  const specific=buildMapData(mixed,'0-6','wind','km/h').features;
  assert.equal(specific.length,cells.length);assert.ok(specific.every(feature=>feature.properties.intensity===3&&feature.properties.probability===75),'The same field uses the actual 10% hazard threshold.');
  const boundary=payloadFor({hazards:{rain:legacySignal(4,7),wind:legacySignal(2,85)},probabilityFields:{rain:[7,7,7,7],wind:[90,85,0,0]}},thresholds);
  assert.deepEqual(hitSummary(boundary),cells.map(()=>({hazard:'rain',intensity:4,probability:7})),'A real I4 at the unchanged exception boundary remains dominant.');
 });
 reviewCase('4901504025-hit-target-level-metadata',()=>{
  const thresholds={...data.thresholds,rain:{...data.thresholds.rain,levels:[{intensity:1,values:{6:20}},{intensity:2,values:{6:35}},{intensity:3,values:{6:60}},{intensity:4,values:{6:90}}]}};
  const rain={...legacySignal(4,60),metrics:{rainMm:99,windowHours:24,thresholdMm:140,thresholdWindowHours:24,rainI2Mean:12,rainI2Spread:3,rainI2WindowHours:6}};
  const changed=payloadFor({hazards:{rain},probabilityFields:{rain:[80,70,1,1]}},thresholds);
  const signal=extremeSignalForCell(changed.cells[0],'0-6','rain',thresholds);
  assert.equal(signal?.intensity,2);assert.equal(signal?.intensityLabel,'markante Wettergefahr');assert.equal(signal?.probability,70);assert.equal(signal?.probabilityBand,'P3');
  assert.equal(signal?.metrics.thresholdMm,35);assert.equal(signal?.metrics.thresholdWindowHours,6);assert.equal(signal?.metrics.rainMm,12);
  const target=buildMapData(changed,'0-6','rain','km/h').features[0];
  assert.ok(target?.properties.popup.includes('I2')&&target.properties.popup.includes('35')&&!target.properties.popup.includes('140')&&!target.properties.popup.includes('99'),'The real popup cannot attach an old I4 threshold/measurement to its new I2 label.');
  assert.ok(target.properties.popup.includes('markante Wettergefahr')&&target.properties.popup.includes('70 %')&&/35.*mm\/6 h/.test(target.properties.popup)&&/12.*mm\/6 h/.test(target.properties.popup),'The actual popup must retain the chosen label, probability, threshold, amount and accumulation window together.');
  const missingLevel=payloadFor({hazards:{rain:{...rain,metrics:{rainMm:99,windowHours:24,thresholdMm:140,thresholdWindowHours:24}}},probabilityFields:{rain:[80,70,1,1]}},thresholds);
  const withoutEvidence=extremeSignalForCell(missingLevel.cells[0],'0-6','rain',thresholds);
  assert.equal(withoutEvidence?.metrics.rainMm,undefined);assert.equal(withoutEvidence?.metrics.windowHours,undefined);assert.equal(withoutEvidence?.metrics.thresholdMm,undefined,'Absent I2 evidence cannot be invented from old I4 measurements or a default accumulation window.');
  const zeroEvidence=payloadFor({hazards:{rain:{...rain,metrics:{rainI2Mean:0,rainI2Spread:0,rainI2WindowHours:6}}},probabilityFields:{rain:[80,70,1,1]}},thresholds);
  assert.equal(extremeSignalForCell(zeroEvidence.cells[0],'0-6','rain',thresholds)?.metrics.rainMm,0,'A genuine supplied zero remains zero after level selection.');
  const windThresholds={...data.thresholds,wind:{...data.thresholds.wind,terrainBands:[{id:'lowland',levels:[70,90,110,140]}]}};
  const wind=payloadFor({hazards:{wind:{...legacySignal(4,60),metrics:{terrain:'lowland',gustKmh:199,windI2Mean:95,windI2Spread:4}}},probabilityFields:{wind:[80,70,1,1]}},windThresholds);
  const windSignal=extremeSignalForCell(wind.cells[0],'0-6','wind',windThresholds);
  assert.deepEqual([windSignal?.intensity,windSignal?.probability,windSignal?.probabilityBand,windSignal?.intensityLabel,windSignal?.metrics.thresholdGustKmh,windSignal?.metrics.gustKmh],[2,70,'P3','markante Wettergefahr',90,95]);
  assert.ok(buildMapData(wind,'0-6','wind','km/h').features[0].properties.popup.includes('95'));
  const snowThresholds={...data.thresholds,snow:{...data.thresholds.snow,terrainMultipliers:{upland:1.5},levels:[{values:{6:5}},{values:{6:10}},{values:{6:20}},{values:{6:30}}]}};
  const snow=payloadFor({hazards:{snow:{...legacySignal(4,60),metrics:{terrain:'upland',snowCm:60,windowHours:24,snowI2Mean:12,snowI2Spread:2,snowI2WindowHours:6}}},probabilityFields:{snow:[80,70,1,1]}},snowThresholds);
  const snowSignal=extremeSignalForCell(snow.cells[0],'0-6','snow',snowThresholds);
  assert.deepEqual([snowSignal?.intensity,snowSignal?.probability,snowSignal?.probabilityBand,snowSignal?.intensityLabel,snowSignal?.metrics.thresholdSnowCm,snowSignal?.metrics.snowCm,snowSignal?.metrics.windowHours],[2,70,'P3','markante Wettergefahr',15,12,6]);
  assert.ok(/12.*cm\/6 h/.test(buildMapData(snow,'0-6','snow','km/h').features[0].properties.popup));
 });
 console.log('MID_MAPS_REVIEW_COUNTEREXAMPLES '+JSON.stringify(reviewCases));
 assert.ok(reviewCases.every(result=>result.pass),'Every independently reported map counterexample must pass: '+reviewCases.filter(result=>!result.pass).map(result=>result.name).join(', '));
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
