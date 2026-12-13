import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
import {versionAtLeast} from './version-regression-helper.mjs';

const root=new URL('../',import.meta.url),read=path=>readFile(new URL(path,root),'utf8');
const [canvasSource,overlay,modelledAreas,geojsonSource,panel,pkgRaw,baselineRaw,changelog,implementation,workerSource]=await Promise.all([
 read('src/extremeOutlookAreaCanvas.ts'),read('src/ExtremeOutlookAreaOverlay.tsx'),read('src/extremeOutlookModelledAreas.ts'),read('src/extremeOutlookAreaGeoJson.ts'),read('src/ExtremeWeatherOutlookPanel.tsx'),read('package.json'),read('MID_BASELINE.json'),read('CHANGELOG.md'),read('MID_IMPLEMENTATION_0.9.66.3.md'),read('worker-src/00-core-observations.js')
]);
const pkg=JSON.parse(pkgRaw),baseline=JSON.parse(baselineRaw),test='scripts/test-extreme-outlook-smooth-contours-09663.mjs';

assert.ok(versionAtLeast(pkg.version,'0.9.66.3'),'Konturfix benötigt mindestens MID 0.9.66.3.');
assert.equal(baseline.releaseVersion,pkg.version);
assert.equal(pkg.scripts?.['test:extreme-outlook-smooth-contours'],`node ${test}`);
assert.ok(baseline.requiredRegressionTests?.includes(test)&&baseline.regressionTests?.includes(test),'Konturflächen-Regression ist nicht verbindlich registriert.');
assert.ok(baseline.requiredFiles?.includes(test)&&baseline.requiredFiles?.includes('MID_IMPLEMENTATION_0.9.66.3.md'),'Konturflächen-Dateien fehlen im Baseline-Vertrag.');
assert.ok(workerSource.includes(`const WORKER_VERSION='${pkg.version}';`),'Professional- und Worker-Version sind nicht gekoppelt.');

for(const token of ['FIELD_SUBDIVISIONS=10','COVERAGE_THRESHOLD=.28','bilinear','fieldComponents','smoothRing','traceMask','buildExtremeOutlookContours','hatchContours:ExtremeAreaContour[]','maximumProbability:Math.min(60,finite(options.maximumProbability,101))',"context.clip('evenodd')"])assert.ok(canvasSource.includes(token),`Professioneller Konturvertrag fehlt: ${token}`);
assert.ok(!canvasSource.includes('KERNEL_RADIUS_STEPS')&&!canvasSource.includes('supportAt('),'Der gleichförmige radiale Stützkern darf nicht wieder eingeführt werden.');
assert.ok(!canvasSource.includes('grid.latStep*.515')&&!canvasSource.includes('grid.lonStep*.515'),'Rechteckige Rasterzellen dürfen nicht mehr sichtbar gezeichnet werden.');
assert.ok(modelledAreas.includes('buildExtremeOutlookContours(paintAreas,data.grid,options)')&&overlay.includes('buildExtremeOutlookContourGeoJson(contours)')&&geojsonSource.includes("type:'MultiPolygon'"),'Vorbemessene Konturen sind nicht in das Kartenoverlay eingebunden.');
assert.ok(panel.includes('cellHitRing')&&panel.includes('Array.from({length:24}'),'Interaktionsflächen müssen der geglätteten Geometrie folgen.');
assert.ok(panel.includes('Geglättete Isoplethenflächen aus den vollständigen I1–I4-Wahrscheinlichkeitsfeldern'));
assert.ok(panel.includes('Schraffur')&&panel.includes('unter 60 %'));

const compiled=(await build({entryPoints:[new URL('src/extremeOutlookAreaCanvas.ts',root).pathname],bundle:true,platform:'node',format:'esm',target:'es2022',write:false,logLevel:'silent'})).outputFiles[0].text,canvasModule=await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`),grid={rows:7,cols:8,latStep:.8,lonStep:.75,bounds:{north:50.8,south:46,west:7.25,east:12.5}},signals=[
 {lat:50,lon:8,intensity:1,probability:50,color:'#269b83',opacity:.62},
 {lat:50,lon:8.75,intensity:1,probability:55,color:'#269b83',opacity:.62},
 {lat:49.2,lon:8.75,intensity:1,probability:45,color:'#269b83',opacity:.58},
 {lat:46.8,lon:11.75,intensity:2,probability:70,color:'#e7b92f',opacity:.78}
 ];
// Smoothing is tested on a complete known field. Absent neighbours are now
// NoData, so the former sparse fixture cannot establish an interpolated area.
const areas=Array.from({length:grid.rows*grid.cols},(_,index)=>{const row=Math.floor(index/grid.cols),col=index%grid.cols,lat=grid.bounds.north-row*grid.latStep,lon=grid.bounds.west+col*grid.lonStep;return{row,col,lat,lon,intensity:0,probability:0,...signals.find(signal=>Math.abs(signal.lat-lat)<1e-8&&Math.abs(signal.lon-lon)<1e-8)}}),contours=canvasModule.buildExtremeOutlookContours(areas,grid);

assert.equal(contours.length,2,'Benachbarte I1-Stützfelder müssen zu einem Gebiet verschmelzen; das getrennte I2-Gebiet bleibt eigenständig.');
const merged=contours.find(contour=>contour.intensity===1),isolated=contours.find(contour=>contour.intensity===2);
assert.ok(merged&&isolated);assert.equal(merged.probability,55);assert.equal(merged.rings.length,1);assert.equal(isolated.rings.length,1);
const ring=merged.rings[0],uniqueLon=new Set(ring.map(point=>point.lon.toFixed(5))),uniqueLat=new Set(ring.map(point=>point.lat.toFixed(5)));
assert.ok(ring.length>40&&uniqueLon.size>10&&uniqueLat.size>10,'Die zusammengeführte Gefahrenfläche muss eine geglättete, unregelmäßige Kontur statt vier Rechteckecken besitzen.');
const west=Math.min(...ring.map(point=>point.lon)),east=Math.max(...ring.map(point=>point.lon)),south=Math.min(...ring.map(point=>point.lat)),north=Math.max(...ring.map(point=>point.lat));
assert.ok(west<8&&east>8.75&&south<49.2&&north>50,'Die Kontur muss alle verbundenen Stützpunkte räumlich umschließen.');

const calls={fill:0,stroke:0,clip:0,move:0,line:0},context={beginPath(){},moveTo(){calls.move++},lineTo(){calls.line++},closePath(){},fill(){calls.fill++},stroke(){calls.stroke++},clip(){calls.clip++},save(){},restore(){},setTransform(){},clearRect(){},lineJoin:'',lineCap:'',fillStyle:'',strokeStyle:'',lineWidth:0},canvas={width:0,height:0,style:{},getContext:()=>context},map={getCanvas:()=>({clientWidth:390,clientHeight:455}),project:([lon,lat])=>({x:lon*18,y:lat*18})};
const hatchContours=canvasModule.buildExtremeOutlookContours(areas,grid,{maximumProbability:60});
canvasModule.drawExtremeOutlookContours(map,canvas,contours,hatchContours);
assert.equal(calls.fill,2);assert.equal(calls.clip,2,'Beide belegten Gradienten enthalten Teilflächen unter 60 %, auch am Rand des 70%-Kerns.');assert.ok(hatchContours.every(contour=>contour.probability<60));assert.ok(calls.stroke>4&&calls.move>4&&calls.line>80,'Füllung, Schraffur und doppelte geglättete Kontur müssen tatsächlich gezeichnet werden.');

assert.ok(changelog.includes('## 0.9.66.3'));
assert.ok(implementation.includes('keine amtlichen Warnpolygone'));
assert.ok(implementation.includes('meteorologischen Schwellen und Diagnosen bleiben unverändert'));

console.log('MID 0.9.66.3: geglättete, unregelmäßige und georeferenzierte DACH-Gefahrenkonturen geprüft.');
