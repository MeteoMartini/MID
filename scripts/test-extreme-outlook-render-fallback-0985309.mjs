import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript-strada';

const read=(path)=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const overlay=read('src/ExtremeOutlookAreaOverlay.tsx');
const canvas=read('src/extremeOutlookAreaCanvas.ts');
const core=read('src/MapLibreCore.tsx');
const styles=read('src/styles-src/25-extreme-outlook.css');
const pkg=JSON.parse(read('package.json'));
const baseline=JSON.parse(read('MID_BASELINE.json'));
const worker=read('worker-src/00-core-observations.js');
const renderHealth=read('src/extremeOutlookRenderHealth.ts');
const renderHealthJs=ts.transpileModule(renderHealth,{fileName:'extremeOutlookRenderHealth.ts',compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const healthModule={exports:{}};
new Function('module','exports',renderHealthJs)(healthModule,healthModule.exports);
const geojsonJs=ts.transpileModule(read('src/extremeOutlookAreaGeoJson.ts'),{fileName:'extremeOutlookAreaGeoJson.ts',compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const geojsonModule={exports:{}};
new Function('module','exports',geojsonJs)(geojsonModule,geojsonModule.exports);
const path='scripts/test-extreme-outlook-render-fallback-0985309.mjs';
assert.match(pkg.version,/^\d+\.\d+\.\d+\.\d+$/);
assert.ok(pkg.version.split('.').reduce((comparison,part,index)=>comparison||Number(part)-[0,9,85,309][index],0)>=0,'Der .309-Vertrag gilt auch für nachfolgende Releases.');
assert.equal(baseline.releaseVersion,pkg.version);
assert.equal(baseline.version,pkg.version);
assert.equal(pkg.scripts['test:extreme-outlook-render-fallback'],'node '+path);
for(const key of ['requiredRegressionTests','regressionTests','requiredFiles','protectedFiles'])
 assert.ok(baseline[key]?.includes(path),path+' fehlt in '+key);
assert.ok(worker.includes("const WORKER_VERSION='"+pkg.version+"';"));
const sourceCheck=ts.transpileModule(overlay,{fileName:'ExtremeOutlookAreaOverlay.tsx',compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,jsx:ts.JsxEmit.ReactJSX},reportDiagnostics:true});
assert.equal((sourceCheck.diagnostics||[]).filter(row=>row.category===ts.DiagnosticCategory.Error).length,0,'Overlay muss syntaktisch gültiges TSX sein');
for(const token of [
 'buildExtremeOutlookContourSet(data,periodId,hazard)',
 'buildExtremeOutlookContourGeoJson(contours)',
 'map.isSourceLoaded(SOURCE_ID)',
 'map.queryRenderedFeatures({layers:[LAYER_IDS[0]]})',
 "map.on('error',errorHandler)",
 "map.on('idle',verify)",
 'setFallback(!nativeVisible())',
 'setFallback(contours.length>0)',
 'if(contours.length)setFallback(true)',
 'clearTimeout(watchdog)',
 "map.off('idle',verify)",
 "map.off('error',errorHandler)",
 'fallback&&contours.length>0?<CanvasOverlay',
 'render={drawFallback}',
 'role="status"'
]) assert.ok(overlay.includes(token),'Layer- und Fallback-Vertrag fehlt: '+token);
assert.ok(overlay.includes('drawExtremeOutlookContours(activeMap,canvas,contours,hatchContours)'),
 'Fallback muss dieselben vollständigen Original-Konturen und getrennten Schraffurkonturen verwenden, nicht Ersatz-Zellen/Schwellwerte.');
assert.ok(overlay.includes("zIndex={12}")&&overlay.includes("zIndex={35}"),
 'Fallback unter Gebietsbeschriftungen');
assert.ok(overlay.includes("type:'fill'")&&overlay.includes("type:'line'")&&overlay.includes("'fill-pattern'"),
 'Nativer Layer bleibt der Normalweg');
assert.ok(core.includes('maplibregl.setWorkerUrl(maplibreWorkerUrl)'),'Original-MapLibre-Worker darf nicht weggelassen werden');
assert.ok(canvas.includes("context.fill('evenodd')")&&canvas.includes("context.clip('evenodd')"),
 'Fallback muss Löcher, Inseln und Schraffur erhalten');
assert.ok(overlay.includes('className="extreme-map-layer-fallback-status"')&&overlay.includes("pointerEvents:'none'")&&overlay.includes("zIndex:39")&&overlay.includes("role=\"status\""),
 'Degradationshinweis muss im React-Renderpfad sichtbare, nichtinteraktive Barrierefreiheitswerte besitzen');
assert.ok(!styles.includes('.extreme-map-layer-fallback-status{'),
 'Fallback-Stil darf die historisch gepinnte CSS-Kaskade und das Haupt-CSS-Budget nicht verändern');
console.log('MID 0.9.85.309: native Gefahrenpolygonprüfung mit georeferenziertem, deutlich deklariertem Canvas-Notfallmodus geprüft (Quell-/Konturvertrag, keine Browser-Pixelabnahme).');


// Real component-effect execution with a deterministic MapLibre event/source mock.
// This is an executable state-machine test, not a substitute for browser pixels.
const js=ts.transpileModule(overlay,{fileName:'ExtremeOutlookAreaOverlay.tsx',compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;
const sampleContours=[{intensity:2,color:'#ef8a24',opacity:.6,probability:70,rings:[[{lon:7,lat:51},{lon:8,lat:51},{lon:8,lat:50},{lon:7,lat:50}]]}];
const sampleAreas=[{id:'region1',latitude:50.5,longitude:7.5,intensity:2,probability:70,region:'Messregion',signal:{hazard:'rain'}}];
const sampleHatchContours=[{intensity:2,color:'#ef8a24',opacity:.5,probability:55,rings:[[{lon:7.2,lat:50.8},{lon:7.8,lat:50.8},{lon:7.8,lat:50.2},{lon:7.2,lat:50.2}]]}];
const MAIN_SOURCE='extreme-outlook-contours-source',HATCH_SOURCE='extreme-outlook-hatch-source';
const MAIN_FILL='extreme-outlook-contours-fill',HATCH_FILL='extreme-outlook-contours-hatch',HATCH_IMAGE='extreme-outlook-probability-hatch';
const NATIVE_OPACITIES=[[MAIN_FILL,'fill-opacity'],[HATCH_FILL,'fill-opacity'],['extreme-outlook-contours-casing','line-opacity'],['extreme-outlook-contours-outline','line-opacity']];
function executeOverlayCase({contours=sampleContours,hatchContours=contours.filter(row=>row.probability<60),areas=sampleAreas,sourceLoaded=true,hatchSourceLoaded=sourceLoaded,rendered=1,throwQuery=false,fillOpacity,fillVisibility='visible',hatchOpacity,hatchVisibility='visible',labelInView=true}={}){
 let fallback=false,cleanup,firstRender=true,drawnContours,drawnHatchContours,drawCalls=0,refCursor=0,generation=0;
 const refs=[];
 const changes=[],queries=[],paintWrites=[],sources=new Map(),layers=new Map(),images=new Set(),events=new Map();
 const loaded=new Map([[MAIN_SOURCE,sourceLoaded],[HATCH_SOURCE,hatchSourceLoaded]]);
 const contourSet={contours,hatchContours,areas};
 const map={
  hasImage:id=>images.has(id),addImage:id=>images.add(id),
  getSource:id=>sources.get(id),addSource:(id,data)=>sources.set(id,{setData(next){this.data=next},data}),
  removeSource:id=>sources.delete(id),
  getLayer:id=>layers.get(id),
  addLayer(layer){
   // Preserve the actual style expression/defaults unless a case explicitly injects a fault.
   if(firstRender&&layer.id===MAIN_FILL){if(fillOpacity!==undefined)layer.paint['fill-opacity']=fillOpacity;layer.layout={...layer.layout,visibility:fillVisibility}}
   if(firstRender&&layer.id===HATCH_FILL){if(hatchOpacity!==undefined)layer.paint['fill-opacity']=hatchOpacity;layer.layout={...layer.layout,visibility:hatchVisibility}}
   layers.set(layer.id,layer);
  },
  removeLayer:id=>layers.delete(id),
  getPaintProperty:(id,property)=>layers.get(id)?.paint?.[property],
  setPaintProperty(id,property,value){
   const layer=layers.get(id);assert.ok(layer,'Paint darf nur auf eine vorhandene Ebene geschrieben werden.');
   layer.paint??={};if(value==null)delete layer.paint[property];else layer.paint[property]=value;
   paintWrites.push({id,property,value,layer});
  },
  getLayoutProperty:(id,property)=>layers.get(id)?.layout?.[property],
  isSourceLoaded:id=>sources.has(id)&&loaded.get(id)===true,
  getCanvas:()=>({clientWidth:390,clientHeight:500}),
  project:()=>labelInView?{x:150,y:180}:{x:-300,y:-300},
  queryRenderedFeatures(options){queries.push(options);if(throwQuery)throw new Error('query failed');return Array.from({length:rendered},()=>({properties:{}}))},
  on(name,listener){if(!events.has(name))events.set(name,new Set());events.get(name).add(listener)},
  off(name,listener){events.get(name)?.delete(listener)}
 };
 const CanvasOverlay=function TestCanvasOverlay(){};
 const HtmlMarker=function TestHtmlMarker(){};
 const jsx=(type,props)=>({type,props});
 const hooks={
  memo:fn=>fn,useCallback:fn=>fn,useMemo:fn=>fn(),
  useRef:value=>{const index=refCursor++;return refs[index]??(refs[index]={current:value})},
  useState:()=>[fallback,value=>{fallback=typeof value==='function'?value(fallback):value;changes.push(fallback)}],
  useEffect:callback=>{if(firstRender)cleanup=callback()}
 };
 const modules={
  react:hooks,'react/jsx-runtime':{jsx,jsxs:jsx,Fragment:'fragment'},
  './MapLibreCore':{CanvasOverlay,HtmlMarker,useMidMap:()=>map,registerMapLayerOrder(){},unregisterMapLayerOrder(){}},
  './extremeOutlookAreaCanvas':{drawExtremeOutlookContours:(_map,_canvas,values,hatches)=>{drawnContours=values;drawnHatchContours=hatches;drawCalls++}},
  './extremeOutlookRenderHealth':healthModule.exports,
  './extremeOutlookAreaGeoJson':geojsonModule.exports,
  './extremeOutlookModelledAreas':{buildExtremeOutlookContourSet:()=>contourSet},
  './extremeWeatherOutlook':{EXTREME_HAZARDS:[],EXTREME_INTENSITY_COLORS:{1:'#fff',2:'#ef8a24',3:'#d9363e',4:'#8f174f'}}
 };
 const module={exports:{}};
 new Function('require','module','exports',js)(id=>{if(!(id in modules))throw Error('Unexpected dependency: '+id);return modules[id]},module,module.exports);
 const Component=module.exports.default;
 const props={data:{},periodId:'period',hazard:'overall'};
 const render=()=>{refCursor=0;const tree=Component(props);firstRender=false;return tree};
 render();
 const emit=(event,payload={})=>{for(const callback of events.get(event)||[])callback({...payload,type:event})};
 const canvasNode=()=>{const tree=render();return [tree.props.children].flat().find(node=>node&&node.type===CanvasOverlay)};
 const stop=()=>{cleanup?.();return [...events.values()].reduce((count,set)=>count+set.size,0)};
 return{emit,canvasNode,stop,map,layers,sources,images,changes,queries,paintWrites,
  rebuild(options={}){
   cleanup?.();
   if('fillOpacity' in options)fillOpacity=options.fillOpacity;
   if('hatchOpacity' in options)hatchOpacity=options.hatchOpacity;
   props.periodId='period-'+(++generation);firstRender=true;return render();
  },
  setSourceLoaded:(id,value)=>{loaded.set(typeof id==='string'?id:MAIN_SOURCE,typeof id==='string'?value:id)},
  setPaint:(id,property,value)=>map.setPaintProperty(id,property,value),
  listeners:()=>[...events].flatMap(([event,listeners])=>[...listeners].map(callback=>({event,callback}))),
  get fallback(){return fallback},get renderedContours(){return drawnContours},get renderedHatches(){return drawnHatchContours},get draws(){return drawCalls}};
}
{
 const ok=executeOverlayCase();
 ok.emit('idle');
 assert.equal(ok.fallback,false,'Vollständig geladene native GeoJSON-Fläche bleibt der bevorzugte Renderer.');
 assert.equal(ok.canvasNode(),undefined,'Kein zusätzlicher Canvas auf gesundem nativen Layer.');
 ok.emit('error',{sourceId:'extreme-outlook-contours-source',error:new Error('worker failure')});
 assert.equal(ok.fallback,true,'Quellbezogener Workerfehler muss auf georeferenzierten Ersatz umschalten.');
 const substitute=ok.canvasNode();
 assert.ok(substitute,'Notfallmodus muss die Canvas-Komponente wirklich mounten.');
 substitute.props.render(ok.map,{});
 assert.strictEqual(ok.renderedContours,sampleContours,'Derselbe ungekürzte Gefahrenkontur-Array muss im Fallback ankommen.');
 assert.deepEqual(ok.renderedHatches,[],'Ohne echte Schraffurkonturen darf Canvas keine Schraffur aus Flächenmaxima erfinden.');
 ok.emit('idle');
 assert.equal(ok.fallback,true,'Idle mit alten Quellfeatures darf nach Workerfehler nicht als Recovery gelten.');
 ok.setSourceLoaded(false);
 ok.emit('sourcedataloading',{sourceId:'extreme-outlook-contours-source'});
 ok.emit('sourcedata',{sourceId:'extreme-outlook-contours-source',sourceDataType:'content'});
 assert.equal(ok.fallback,true,'Erfolgreicher neuer Inhalt bei noch ungeladenen Kacheln ist noch nicht vollständig wiederhergestellt.');
 ok.setSourceLoaded(true);
 ok.emit('sourcedata',{sourceId:'extreme-outlook-contours-source'});
 assert.equal(ok.fallback,false,'Nur beobachtete Neu-Ladung darf nativen Renderer reaktivieren.');
 assert.equal(ok.stop(),0,'Alle Kartenlistener bei Unmount entfernen.');
}
{
 const missing=executeOverlayCase({rendered:0});
 missing.emit('idle');
 assert.equal(missing.fallback,true,'Leeres natives Paint-Ergebnis darf nicht zu alleinstehenden Labels führen.');
 assert.ok(missing.canvasNode(),'Fehlender Layer-Paint braucht sichtbaren Ersatz.');
 missing.stop();
}
{
 const unavailable=executeOverlayCase({sourceLoaded:false});
 unavailable.emit('idle');
 assert.equal(unavailable.fallback,true,'Nicht fertig geladene GeoJSON-Quelle bleibt nicht unmarkiert.');
 unavailable.stop();
}
{
 const invalid=executeOverlayCase({throwQuery:true});
 invalid.emit('idle');
 assert.equal(invalid.fallback,true,'Ausfall des nativen Query-Pfades muss den Ersatz aktivieren.');
 invalid.stop();
}
{
 const noHazards=executeOverlayCase({contours:[],areas:[],rendered:0});
 noHazards.emit('idle');
 assert.equal(noHazards.fallback,false,'Keine modellierten Gefahren bedeuten keine erfundenen Ersatzpolygone.');
 assert.equal(noHazards.canvasNode(),undefined);
 noHazards.stop();
}

{
 const transparent=executeOverlayCase({fillOpacity:0,rendered:2});
 transparent.emit('idle');
 assert.equal(transparent.fallback,true,'Vollständig transparente native Gefahrenflächen dürfen trotz Featureabfrage nicht als sichtbar gelten.');
 assert.ok(transparent.canvasNode(),'Transparente native Flächen müssen auf den degradierten Zeichner wechseln.');
 transparent.emit('idle');
 transparent.emit('idle');
 assert.equal(transparent.fallback,true,'Ein ursprünglich echter opacity=0-Fehler darf durch eigene Unterdrückung nicht gesund gerechnet werden.');
 transparent.stop();
 const hidden=executeOverlayCase({fillVisibility:'none',rendered:2});
 hidden.emit('idle');
 assert.equal(hidden.fallback,true,'Unsichtbare native Fill-Layer dürfen trotz Featureabfrage keine Entwarnung auslösen.');
 hidden.stop();
}

const reloadSource=(view,id)=>{
 view.setSourceLoaded(id,false);
 view.emit('sourcedataloading',{sourceId:id});
 view.emit('sourcedata',{sourceId:id,sourceDataType:'content'});
 view.setSourceLoaded(id,true);
 view.emit('sourcedata',{sourceId:id});
};
{
 const tileOnly=executeOverlayCase();
 tileOnly.emit('error',{sourceId:MAIN_SOURCE,error:new Error('source fault before pending tile completion')});
 tileOnly.setSourceLoaded(MAIN_SOURCE,false);
 tileOnly.emit('sourcedata',{sourceId:MAIN_SOURCE,coord:{z:6,x:33,y:21}});
 tileOnly.setSourceLoaded(MAIN_SOURCE,true);
 tileOnly.emit('sourcedata',{sourceId:MAIN_SOURCE,coord:{z:6,x:33,y:20}});
 assert.equal(tileOnly.fallback,true,'Tile-only unloaded/loaded events caused by opacity changes must not clear a source error.');
 tileOnly.emit('sourcedata',{sourceId:MAIN_SOURCE,sourceDataType:'content'});
 assert.equal(tileOnly.fallback,true,'Content without a new post-error load start is not recovery.');
 tileOnly.emit('sourcedataloading',{sourceId:MAIN_SOURCE});
 tileOnly.setSourceLoaded(MAIN_SOURCE,false);
 tileOnly.emit('sourcedata',{sourceId:MAIN_SOURCE,coord:{z:6,x:33,y:21}});
 tileOnly.setSourceLoaded(MAIN_SOURCE,true);
 tileOnly.emit('sourcedata',{sourceId:MAIN_SOURCE,coord:{z:6,x:33,y:20}});
 tileOnly.emit('sourcedata',{sourceId:MAIN_SOURCE,sourceDataType:'visibility'});
 tileOnly.emit('sourcedata',{sourceId:MAIN_SOURCE,sourceDataType:'metadata'});
 assert.equal(tileOnly.fallback,true,'Loading followed only by tiles, visibility or metadata is not successful GeoJSON content.');
 tileOnly.setSourceLoaded(MAIN_SOURCE,false);
 tileOnly.emit('sourcedata',{sourceId:MAIN_SOURCE,sourceDataType:'content'});
 assert.equal(tileOnly.fallback,true,'Content success must wait for all required source tiles to finish.');
 tileOnly.setSourceLoaded(MAIN_SOURCE,true);
 tileOnly.emit('sourcedata',{sourceId:MAIN_SOURCE,coord:{z:6,x:33,y:20}});
 assert.equal(tileOnly.fallback,false,'A successful own content reload may complete when its subsequent tiles finish.');
 for(const terminal of ['sourcedataabort','error']){
  tileOnly.emit('error',{sourceId:MAIN_SOURCE,error:new Error('another source fault')});
  tileOnly.emit('sourcedataloading',{sourceId:MAIN_SOURCE});
  tileOnly.setSourceLoaded(MAIN_SOURCE,false);
  tileOnly.emit('sourcedata',{sourceId:MAIN_SOURCE,sourceDataType:'content'});
  tileOnly.emit(terminal,{sourceId:MAIN_SOURCE,error:new Error('content phase invalidated')});
  tileOnly.setSourceLoaded(MAIN_SOURCE,true);
  tileOnly.emit('sourcedata',{sourceId:MAIN_SOURCE,coord:{z:6,x:33,y:20}});
  assert.equal(tileOnly.fallback,true,'Abort or a later error must discard earlier content success: '+terminal);
  reloadSource(tileOnly,MAIN_SOURCE);
  assert.equal(tileOnly.fallback,false,'Fresh complete own-source recovery remains available after '+terminal);
 }
 tileOnly.stop();
}
{
 const hatch=executeOverlayCase({hatchContours:sampleHatchContours});
 hatch.emit('idle');
 assert.equal(hatch.fallback,false,'Vollständige eigenständige Schraffur bleibt nativ.');
 hatch.emit('error',{sourceId:HATCH_SOURCE,error:new Error('worker failure')});
 assert.equal(hatch.fallback,true,'Hatch-Quellfehler muss die Ersatzdarstellung aktivieren.');
 const substitute=hatch.canvasNode();
 assert.ok(substitute,'Fehlende native Wahrscheinlichkeitsschraffur benötigt sichtbaren Ersatz.');
 substitute.props.render(hatch.map,{});
 assert.strictEqual(hatch.renderedContours,sampleContours,'Originale Hauptkonturen bleiben vollständig erhalten.');
 assert.strictEqual(hatch.renderedHatches,sampleHatchContours,'Die getrennte 55%-Teilregion muss unverändert beim Canvas ankommen.');
 hatch.emit('idle');
 assert.equal(hatch.fallback,true,'Idle darf einen Hatch-Workerfehler nicht löschen.');
 reloadSource(hatch,MAIN_SOURCE);
 assert.equal(hatch.fallback,true,'Reload der Hauptquelle darf keinen Fehler der Hatch-Quelle löschen.');
 hatch.emit('sourcedata',{sourceId:HATCH_SOURCE});
 assert.equal(hatch.fallback,true,'Alte loaded=true-Hatch-Daten sind ohne beobachteten Reload keine Recovery.');
 reloadSource(hatch,HATCH_SOURCE);
 assert.equal(hatch.fallback,false,'Nur die neu geladene betroffene Hatch-Quelle darf diesen Fehler aufheben.');
 hatch.stop();
}
{
 const main=executeOverlayCase({hatchContours:sampleHatchContours});
 main.emit('idle');
 main.emit('error',{sourceId:MAIN_SOURCE,error:new Error('worker failure')});
 reloadSource(main,HATCH_SOURCE);
 assert.equal(main.fallback,true,'Reload der Hatch-Quelle darf keinen Hauptquellenfehler löschen.');
 main.emit('sourcedataloading',{sourceId:MAIN_SOURCE});
 assert.equal(main.fallback,true,'Ein Loading-Ereignis selbst ist kein erfolgreicher Abschluss.');
 main.emit('sourcedata',{sourceId:MAIN_SOURCE,sourceDataType:'content'});
 assert.equal(main.fallback,false,'Eigene Loading-/Contentfolge mit loaded=true erlaubt Recovery.');
 main.stop();
}
{
 const simultaneous=executeOverlayCase({hatchContours:sampleHatchContours});
 simultaneous.emit('idle');
 for(const sourceId of [MAIN_SOURCE,HATCH_SOURCE])simultaneous.emit('error',{sourceId,error:new Error('worker failure')});
 reloadSource(simultaneous,MAIN_SOURCE);
 assert.equal(simultaneous.fallback,true,'Bei zwei Fehlern muss der verbleibende Hatch-Fehler gesperrt bleiben.');
 simultaneous.emit('idle');
 assert.equal(simultaneous.fallback,true,'Idle hebt den zweiten Fehler nach erster Recovery nicht auf.');
 reloadSource(simultaneous,HATCH_SOURCE);
 assert.equal(simultaneous.fallback,false,'Beide erforderlichen Quellen müssen unabhängig wiederhergestellt sein.');
 simultaneous.stop();
}
{
 const repeated=executeOverlayCase({hatchContours:sampleHatchContours});
 repeated.emit('idle');
 repeated.emit('error',{sourceId:MAIN_SOURCE,error:new Error('first worker failure')});
 repeated.setSourceLoaded(MAIN_SOURCE,false);
 repeated.emit('sourcedataloading',{sourceId:MAIN_SOURCE});
 repeated.emit('error',{sourceId:MAIN_SOURCE,error:new Error('second worker failure')});
 repeated.setSourceLoaded(MAIN_SOURCE,true);
 repeated.emit('sourcedata',{sourceId:MAIN_SOURCE});
 assert.equal(repeated.fallback,true,'Ein erneuter Quellfehler verwirft den zuvor beobachteten Ladebeginn.');
 reloadSource(repeated,MAIN_SOURCE);
 assert.equal(repeated.fallback,false,'Erst ein neuer vollständiger Ladezyklus nach dem letzten Fehler erlaubt Recovery.');
 repeated.stop();
}
{
 const foreign=executeOverlayCase({hatchContours:sampleHatchContours});
 foreign.emit('idle');
 foreign.emit('error',{sourceId:'unrelated-geojson-source',error:new Error('GeoJSON worker crashed')});
 assert.equal(foreign.fallback,false,'Ein explizit fremder Quellfehler darf trotz GeoJSON-Workertext keine Extremwetter-Recovery erzwingen.');
 foreign.emit('error',{error:new Error('Unrelated image network timeout')});
 assert.equal(foreign.fallback,false,'Unzugeordnete Fehler anderer Ressourcen sind kein belegter GeoJSON-Ausfall.');
 foreign.emit('error',{error:new Error('GeoJSON worker crashed')});
 assert.equal(foreign.fallback,true,'Ein nicht zugeordneter GeoJSON-Workerfehler betrifft alle tatsächlich erforderlichen Quellen.');
 reloadSource(foreign,MAIN_SOURCE);
 assert.equal(foreign.fallback,true,'Globale GeoJSON-Störung benötigt auch die Recovery der erforderlichen Hatch-Quelle.');
 reloadSource(foreign,HATCH_SOURCE);
 assert.equal(foreign.fallback,false);
 foreign.stop();
}
{
 const unused=executeOverlayCase();
 unused.map.removeSource(HATCH_SOURCE);
 unused.map.removeLayer(HATCH_FILL);
 unused.images.delete(HATCH_IMAGE);
 unused.emit('idle');
 assert.equal(unused.fallback,false,'Ohne echte Schraffurkonturen dürfen fehlende Hatch-Ressourcen die Hauptfläche nicht degradieren.');
 unused.emit('error',{sourceId:HATCH_SOURCE,error:new Error('GeoJSON worker crashed')});
 assert.equal(unused.fallback,false,'Eine unbenutzte Hatch-Quelle ist keine erforderliche Recovery-Quelle.');
 unused.emit('error',{error:new Error('GeoJSON worker crashed')});
 assert.equal(unused.fallback,true,'Ein generischer Workerfehler sperrt auch ohne Hatch die erforderliche Hauptquelle.');
 reloadSource(unused,MAIN_SOURCE);
 assert.equal(unused.fallback,false,'Ohne Hatch darf nach Hauptquellen-Recovery kein Phantomfehler verbleiben.');
 unused.stop();
}

for(const [description,options,breakHatch] of [
 ['fehlendes Musterbild',{},view=>view.images.delete(HATCH_IMAGE)],
 ['falsches Muster trotz vorhandenem Fremdbild',{},view=>{view.images.add('another-pattern');view.setPaint(HATCH_FILL,'fill-pattern','another-pattern')}],
 ['fehlender Hatch-Layer',{},view=>view.map.removeLayer(HATCH_FILL)],
 ['transparenter Hatch-Stil',{hatchOpacity:0},()=>{}],
 ['versteckter Hatch-Stil',{hatchVisibility:'none'},()=>{}],
 ['fehlende Hatch-Quelle',{},view=>view.map.removeSource(HATCH_SOURCE)],
 ['ungeladene Hatch-Quelle',{hatchSourceLoaded:false},()=>{}],
 ['teilweise leere Hatch-Geometrie',{hatchContours:[...sampleHatchContours,{...sampleHatchContours[0],rings:[]}]},()=>{}],
]){
 const broken=executeOverlayCase({hatchContours:sampleHatchContours,labelInView:false,rendered:0,...options});
 breakHatch(broken);
 broken.emit('idle');
 assert.equal(broken.fallback,true,description+': erforderliche Schraffur ist unabhängig vom Hauptlabel/Fill-Query zu prüfen.');
 assert.ok(broken.canvasNode(),description+': sichtbare Ersatzkomponente fehlt.');
 assert.equal(broken.queries.length,0,'Ein unsichtbares Hauptlabel benötigt für den Hatch-Befund keinen Hauptflächen-Query.');
 broken.stop();
}
{
 const offscreen=executeOverlayCase({hatchContours:sampleHatchContours,labelInView:false,rendered:0});
 offscreen.emit('idle');
 assert.equal(offscreen.fallback,false,'Gesunde Haupt- und Hatch-Ressourcen außerhalb des Label-Viewports erzeugen keinen Fehlalarm.');
 assert.equal(offscreen.queries.length,0);
 offscreen.stop();
 const partial=executeOverlayCase({contours:[...sampleContours,{...sampleContours[0],rings:[]}]});
 partial.emit('idle');
 assert.equal(partial.fallback,true,'Echte GeoJSON-Konvertierung muss auch einen teilweise leeren Hauptkontursatz erkennen.');
 partial.stop();
}
{
 const stopped=executeOverlayCase({hatchContours:sampleHatchContours});
 stopped.emit('idle');
 const pending=stopped.listeners();
 assert.ok(pending.some(row=>row.event==='sourcedataloading'),'Eigene Loading-Ereignisse müssen beobachtbar sein.');
 assert.ok(pending.some(row=>row.event==='sourcedataabort'),'Abgebrochene Source-Ladevorgänge müssen beobachtbar sein.');
 const before=stopped.changes.length;
 const paintsBefore=stopped.paintWrites.length;
 assert.equal(stopped.stop(),0,'Cleanup muss Error-, Idle-, Sourcedata-, Sourcedataloading- und Sourceabort-Listener entfernen.');
 assert.equal(stopped.sources.size,0,'Cleanup entfernt beide eigenen Quellen.');
 assert.equal(stopped.layers.size,0,'Cleanup entfernt alle eigenen Layer.');
 for(const {event,callback} of pending)callback({type:event,sourceId:MAIN_SOURCE,error:new Error('GeoJSON worker failed after unmount')});
 assert.equal(stopped.changes.length,before,'Bereits eingeplante Eventcallbacks dürfen nach Cleanup keinen React-State mehr verändern.');
 assert.equal(stopped.paintWrites.length,paintsBefore,'Späte Eventcallbacks dürfen nach Cleanup keinen Layerpaint mehr schreiben.');
}

{
 const aborted=executeOverlayCase({hatchContours:sampleHatchContours});
 aborted.emit('idle');
 aborted.emit('error',{sourceId:MAIN_SOURCE,error:new Error('GeoJSON worker failed')});
 aborted.emit('sourcedataloading',{sourceId:MAIN_SOURCE});
 aborted.emit('sourcedataabort',{sourceId:MAIN_SOURCE});
 aborted.emit('sourcedata',{sourceId:MAIN_SOURCE,sourceDataType:'visibility',isSourceLoaded:true});
 aborted.emit('idle');
 assert.equal(aborted.fallback,true,'Loading→Abort→Visibility/loaded=true darf keine erfolgreiche Source-Recovery vortäuschen.');
 reloadSource(aborted,MAIN_SOURCE);
 assert.equal(aborted.fallback,false,'Nach Abort ist ein neuer eigener Ladezyklus erforderlich.');
 aborted.emit('error',{sourceId:MAIN_SOURCE,error:new Error('another source failure')});
 aborted.emit('sourcedataloading',{sourceId:MAIN_SOURCE});
 aborted.emit('sourcedataabort',{sourceId:HATCH_SOURCE});
 aborted.emit('sourcedata',{sourceId:MAIN_SOURCE,sourceDataType:'content',isSourceLoaded:true});
 assert.equal(aborted.fallback,false,'Ein fremder Abort darf den eigenen beobachteten Ladezyklus nicht verwerfen.');
 aborted.stop();
}
{
 const opacity=executeOverlayCase({hatchContours:sampleHatchContours});
 opacity.emit('idle');
 const intended=NATIVE_OPACITIES.map(([id,property])=>({id,property,layer:opacity.map.getLayer(id),value:opacity.map.getPaintProperty(id,property)}));
 assert.deepEqual(intended[0].value,['min',.66,['*',['get','opacity'],.86]],'Die tatsächliche native Opacity-Expression muss geprüft werden.');
 assert.equal(intended[1].value,.58,'Die eigenständige Hatch-Deckkraft bleibt fachlich unverändert.');
 assert.equal(intended[2].value,undefined,'Unbelegte line-opacity nutzt zunächst den nativen Standard.');
 assert.equal(intended[3].value,undefined);
 for(const {id,property} of intended)assert.deepEqual(opacity.map.getPaintProperty(id,property+'-transition'),{duration:0,delay:0},'Keine 300-ms-Überblendung zweier gleichzeitig sichtbarer Gefahrenrenderer.');
 opacity.emit('error',{sourceId:HATCH_SOURCE,error:new Error('hatch worker failure')});
 assert.equal(opacity.fallback,true);
 for(const {id,property} of intended)assert.equal(opacity.map.getPaintProperty(id,property),0,'Im Ersatzmodus wird jeder eigene native Paint unterdrückt: '+id);
 opacity.emit('idle');
 for(const {id,property} of intended)assert.equal(opacity.map.getPaintProperty(id,property),0,'Idle hält die native Ebene bis zur belegten Recovery unsichtbar.');
 reloadSource(opacity,HATCH_SOURCE);
 assert.equal(opacity.fallback,false,'Eigene opacity=0-Unterdrückung darf die belegte Source-Recovery nicht blockieren.');
 for(const {id,property,layer,value} of intended){
  assert.strictEqual(opacity.map.getLayer(id),layer,'Recovery darf den ursprünglichen Layer nicht ersetzen.');
  assert.deepEqual(opacity.map.getPaintProperty(id,property),value,'Expression, Hatch-Deckkraft oder nativer Line-Standard müssen exakt wiederhergestellt werden.');
 }
 assert.equal(opacity.canvasNode(),undefined,'Nach vollständiger Recovery bleibt kein zweiter Gefahrenrenderer gemountet.');
 opacity.stop();
}
{
 const newer=executeOverlayCase({hatchContours:sampleHatchContours});
 newer.emit('error',{sourceId:MAIN_SOURCE,error:new Error('main failure')});
 newer.setPaint(MAIN_FILL,'fill-opacity',.27);
 reloadSource(newer,MAIN_SOURCE);
 assert.equal(newer.fallback,false);
 assert.equal(newer.map.getPaintProperty(MAIN_FILL,'fill-opacity'),.27,'Eine neuere fremde Opacity darf bei Recovery nicht durch die alte Expression überschrieben werden.');
 newer.emit('error',{sourceId:MAIN_SOURCE,error:new Error('second main failure')});
 newer.setPaint(MAIN_FILL,'fill-opacity',.31);
 newer.emit('idle');
 assert.equal(newer.map.getPaintProperty(MAIN_FILL,'fill-opacity'),0,'Während eines weiter bestehenden Fehlers muss auch neu gesetzter nativer Paint unterdrückt werden.');
 reloadSource(newer,MAIN_SOURCE);
 assert.equal(newer.fallback,false);
 assert.equal(newer.map.getPaintProperty(MAIN_FILL,'fill-opacity'),.31,'Nach erneuter Unterdrückung ist der neuere Paintwert maßgeblich.');
 newer.stop();
}
{
 const replaced=executeOverlayCase({hatchContours:sampleHatchContours});
 replaced.emit('error',{sourceId:MAIN_SOURCE,error:new Error('main failure')});
 const original=replaced.map.getLayer(MAIN_FILL);
 const replacement={id:MAIN_FILL,type:'fill',source:MAIN_SOURCE,paint:{'fill-color':'#123456','fill-opacity':.23}};
 replaced.map.removeLayer(MAIN_FILL);replaced.map.addLayer(replacement);
 reloadSource(replaced,MAIN_SOURCE);
 assert.equal(replaced.fallback,false);
 assert.notStrictEqual(replaced.map.getLayer(MAIN_FILL),original);
 assert.strictEqual(replaced.map.getLayer(MAIN_FILL),replacement);
 assert.equal(replaced.map.getPaintProperty(MAIN_FILL,'fill-opacity'),.23,'Ein anderer Layer unter derselben ID darf keine alte Opacity erben.');
 assert.equal(replaced.paintWrites.filter(write=>write.layer===replacement).length,0,'Recovery darf einen nicht selbst unterdrückten Ersatzlayer nicht überschreiben.');
 replaced.stop();
 const hiddenReplacement=executeOverlayCase({hatchContours:sampleHatchContours});
 hiddenReplacement.emit('error',{sourceId:MAIN_SOURCE,error:new Error('main failure')});
 hiddenReplacement.map.removeLayer(MAIN_FILL);
 hiddenReplacement.map.addLayer({id:MAIN_FILL,type:'fill',source:MAIN_SOURCE,paint:{'fill-opacity':0}});
 reloadSource(hiddenReplacement,MAIN_SOURCE);
 assert.equal(hiddenReplacement.fallback,true,'Die beabsichtigte Deckkraft des alten Layers darf einen neuen echten opacity=0-Layer nicht gesund rechnen.');
 hiddenReplacement.emit('idle');
 assert.equal(hiddenReplacement.fallback,true);
 hiddenReplacement.setPaint(MAIN_FILL,'fill-opacity',.22);
 hiddenReplacement.emit('idle');
 assert.equal(hiddenReplacement.fallback,false,'Ein tatsächlich reparierter neuer Layer darf wieder nativ übernehmen.');
 assert.equal(hiddenReplacement.map.getPaintProperty(MAIN_FILL,'fill-opacity'),.22);
 hiddenReplacement.stop();
}
{
 const nextPeriod=executeOverlayCase({hatchContours:sampleHatchContours});
 nextPeriod.emit('error',{sourceId:MAIN_SOURCE,error:new Error('old-period failure')});
 assert.equal(nextPeriod.fallback,true);
 const oldLayers=new Map(NATIVE_OPACITIES.map(([id])=>[id,nextPeriod.map.getLayer(id)]));
 const oldCallbacks=nextPeriod.listeners();
 nextPeriod.rebuild({fillOpacity:.37,hatchOpacity:.42});
 assert.equal(nextPeriod.fallback,true,'React-Fallbackzustand bleibt bis zur Abnahme der neuen Periode erhalten.');
 for(const [id,property] of NATIVE_OPACITIES){
  assert.notStrictEqual(nextPeriod.map.getLayer(id),oldLayers.get(id),'Die neue Periode muss eigene Layerobjekte besitzen.');
  assert.equal(nextPeriod.map.getPaintProperty(id,property),0,'Neu angelegte native Layer dürfen vor dem ersten Idle nicht parallel zum alten Fallback sichtbar sein.');
 }
 const stateCount=nextPeriod.changes.length,paintCount=nextPeriod.paintWrites.length;
 for(const {event,callback} of oldCallbacks)callback({type:event,sourceId:MAIN_SOURCE,error:new Error('old-period callback')});
 assert.equal(nextPeriod.changes.length,stateCount,'Alte Periodencallbacks dürfen den aktuellen React-Zustand nicht beeinflussen.');
 assert.equal(nextPeriod.paintWrites.length,paintCount,'Alte Periodencallbacks dürfen keine neuen Layer verändern.');
 nextPeriod.emit('idle');
 assert.equal(nextPeriod.fallback,false,'Die tatsächlich gesunden neuen Periodenquellen dürfen nach Prüfung nativ übernehmen.');
 assert.equal(nextPeriod.map.getPaintProperty(MAIN_FILL,'fill-opacity'),.37,'Recovery stellt die neue Hauptdeckkraft wieder her, nicht den alten Snapshot.');
 assert.equal(nextPeriod.map.getPaintProperty(HATCH_FILL,'fill-opacity'),.42,'Recovery stellt die neue Hatch-Deckkraft wieder her, nicht den alten Snapshot.');
 for(const [id,property] of NATIVE_OPACITIES.slice(2))assert.equal(nextPeriod.map.getPaintProperty(id,property),undefined,'Neue Linien behalten ihren eigenen Default.');
 nextPeriod.stop();
}
console.log('MID-Karten: Hatch-Ressourcen, Originalkonturen, quellgebundene Recovery/Abort, exklusive Renderer-Deckkraft und Perioden-/Unmount-Regressionsfälle bestanden; keine Browser-/GPU-Pixelabnahme.');
