import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {runBounded} from '../tools/ci/bounded-process.mjs';
const dir=mkdtempSync(join(tmpdir(),'mid-scalar-'));
try{
 for(const [name,entry] of [['scalar','nativeScalarAnnotations'],['math','chartMath'],['export','nativeModelMapExport'],['totals','totalsScalarField']])await build({entryPoints:[`src/${entry}.ts`],outfile:join(dir,name+'.mjs'),bundle:true,platform:'node',format:'esm',logLevel:'silent'});
 const {nativeScalarLines,nativeRasterExtremes,nativeDisplayedExtremes,rasterExtremeLabel}=await import(pathToFileURL(join(dir,'scalar.mjs')));
 const {totalsScalarField}=await import(pathToFileURL(join(dir,'totals.mjs')));
 const {niceWindRange,spacedGuideLabels}=await import(pathToFileURL(join(dir,'math.mjs')));
 const guides=[{threshold:50,y:34},{threshold:65,y:31},{threshold:85,y:27},{threshold:100,y:23},{threshold:115,y:20},{threshold:140,y:14}];
 assert.deepEqual([...spacedGuideLabels(guides)],[140,65],'Strongest guide remains labeled; nearby warning text cannot overlap');
 assert.equal(guides.length,6,'Warning geometry remains intact');
 const {nativeFieldSvg}=await import(pathToFileURL(join(dir,'export.mjs')));
 const field={schema:'mid.icon-d2.field.v1',run:'2026-10-23T00:00Z',time:'2026-10-23T01:00Z',kind:'temperature',unit:'°C',scale:1,lats:[48,49,50],lons:[7,8,9],values:[0,0,0,0,20,0,0,0,0],isobars:[]};
 const before=JSON.stringify(field),lines=nativeScalarLines(field);
 assert.ok(lines.length>=5,'Single-cell extreme remains represented without spatial thinning');
 for(const l of lines){assert.deepEqual(l.path[0],l.path.at(-1),'Isolated hill has a closed contour');assert.ok(l.path.length>=5);assert.match(l.label,/°C/)}
 assert.deepEqual(nativeRasterExtremes(field),[{type:'Min',lat:48,lon:7,value:0},{type:'Max',lat:49,lon:8,value:20}]);
 // The visible map extent, not the full published grid, owns the extrema.
 const mid={south:48.75,north:49.25,west:7.75,east:8.25};
 assert.deepEqual(nativeRasterExtremes(field,mid),[{type:'Min',lat:49,lon:8,value:20},{type:'Max',lat:49,lon:8,value:20}],'One visible cell is a single shared extrema marker');
 assert.deepEqual(nativeRasterExtremes(field,{south:47.9,north:48.1,west:6.9,east:7.1}).map(p=>p.value),[0,0],'Panning selects the newly visible valid zero');
 assert.deepEqual(nativeRasterExtremes(field,{south:51,north:52,west:7,east:9}),[],'Outside the raster is empty, not the old global extrema');
 assert.deepEqual(nativeRasterExtremes(field,{south:48,north:50,west:10,east:11}),[],'No visible longitudes means no markers');
 assert.deepEqual(nativeRasterExtremes(field,{south:50,north:48,west:7,east:9}),[],'Invalid bounds fail closed');
 const wrap={...field,lons:[-179,-178,-177]};
 assert.deepEqual(nativeRasterExtremes(wrap,{south:48,north:50,west:180,east:184}).map(p=>p.value),[0,20],'Longitude wrap across 180 degrees retains genuine values');
 const clipped={...field,values:[-70,5,8,0,20,10,12,18,90]};
 assert.deepEqual(nativeRasterExtremes(clipped,{south:48.5,north:50.1,west:7.5,east:9.1}).map(p=>p.value),[10,90],'Visible minimum and maximum ignore hidden global low');
 assert.deepEqual(nativeRasterExtremes({...field,values:field.values.map((v,i)=>i===4?NaN:v)},mid),[],'Missing viewport point never becomes a zero');
 assert.deepEqual(nativeRasterExtremes({...field,lons:[7,8]},mid),[],'Raster dimensions must match the coordinate axes');
 assert.deepEqual(nativeRasterExtremes({...field,scale:NaN},mid),[],'Invalid quantization must fail closed');
 assert.deepEqual(nativeRasterExtremes({...field,values:field.values.map((v,i)=>i===4?Infinity:v)},mid),[],'Infinite data must not become a visible extreme');
 assert.equal(JSON.stringify(field),before,'Viewport selection does not mutate the source');
 assert.equal(JSON.stringify(field),before,'No data values or axes are modified');
 const missing={...field,values:[0,0,0,0,NaN,0,0,0,0]};
 assert.equal(nativeScalarLines(missing).length,0,'Contours cannot bridge missing quad corners');
 assert.deepEqual(nativeRasterExtremes({...field,values:field.values.map(()=>NaN)}),[]);
 assert.deepEqual(nativeScalarLines({...field,values:field.values.map(()=>5)}),[],'Uniform fields have no invented isolines');
 assert.deepEqual(nativeRasterExtremes({...field,kind:'sigwx'}),[],'Weather codes have no scalar extrema');
 // Annotation rules are intentionally separate from the mathematical range.
 for(const kind of ['wind','gust','precipitation']){
  const sample={...field,kind,values:[0,1,2,3,NaN,5,6,7,80]};
  assert.deepEqual(nativeDisplayedExtremes(sample).map(p=>[p.type,p.value]),[['Max',80]],kind);
  assert.deepEqual(nativeRasterExtremes(sample).map(p=>p.value),[0,80],'Raw range remains available');
  assert.deepEqual(nativeDisplayedExtremes({...sample,values:Array(9).fill(0)}).map(p=>[p.type,p.value]),[['Max',0]],'Real zero is not missing');
  assert.deepEqual(nativeDisplayedExtremes({...sample,values:Array(9).fill(NaN)}),[],'NoData never creates a maximum');
 }
 for(const kind of ['temperature','pressure','thetae','cloud']){
  const sample={...field,kind};
  assert.deepEqual(nativeDisplayedExtremes(sample).map(p=>p.type),['Min','Max']);
  assert.equal(rasterExtremeLabel(nativeDisplayedExtremes(sample,mid)[0]),'Einheitlicher Wert');
 }
 assert.deepEqual(nativeDisplayedExtremes({...field,kind:'sigwx'}),[]);
 const rainSvg=nativeFieldSvg({...field,kind:'precipitation',unit:'mm/1 h'},'Niederschlag','',[],1,'kn',undefined,[],{extremes:true,lines:false});
 assert.match(rainSvg,/aria-label="Maximum: 20"/);
 assert.doesNotMatch(rainSvg,/aria-label="Minimum:/);
 const uniformSvg=nativeFieldSvg({...field,values:Array(9).fill(5)},'Temperatur','',[],0,'kn',undefined,[],{extremes:true});
 assert.match(uniformSvg,/aria-label="Einheitlicher Wert: 5"/);
 const boundary={...field,values:[-40,0,0,0,20,0,0,0,65]};assert.equal(nativeRasterExtremes(boundary)[1].value,65,'Boundary maximum is retained');
 const wind={...field,kind:'gust',unit:'km/h',values:[0,30,60,10,90,120,20,100,150]};
 for(const [unit,factor,suffix] of [['kn',1,'kt'],['kmh',1.852,'km/h'],['ms',.514444,'m/s'],['mph',1.15078,'mph']]){
  for(const peak of [0,7.1,32,86.7,245]){const s=niceWindRange(peak,unit);assert.ok(s.max>=peak);assert.equal(s.ticks[0],0);assert.equal(s.ticks.at(-1),s.max);for(const tick of s.ticks)assert.ok(Math.abs(tick*factor-Math.round(tick*factor))<1e-7,'Round visible wind ticks');}
  assert.ok(nativeScalarLines(wind,unit).every(l=>l.label.endsWith(suffix)),'Scalar contour labels use the selected wind unit');
 }
 const svg=nativeFieldSvg(field,'Temperatur','data:image/png;base64,AA',[],0,'kn',undefined,[],{lines:true,extremes:true,fill:false});
 assert.ok(svg.includes('aria-label="Maximum: 20"'),'Export retains accessible extrema type');assert.ok(svg.includes('>20</text>'),'Export shows only the white numeric value');assert.ok(!svg.includes('>Max 20'),'Export never shows a printed Min/Max prefix');assert.ok(svg.includes('native-scalar-annotations'));assert.ok(!svg.includes('data:image/png'),'Line-only export omits the color raster');
 const noExtremes=nativeFieldSvg(field,'Temperatur','',[],0,'kn',undefined,[],{extremes:false});
 const annotationOnly=noExtremes.match(/<g class="native-scalar-annotations">([\s\S]*?)<\/g>/)?.[1]??'';
 assert.ok(!annotationOnly.includes('<text'),'Disabling extrema removes all annotation values, independently of legend ticks');
 const sums={lats:[48,49,50],lons:[7,8,9],scale:.1};
 const sumFrame={validTo:'2026-10-24T18:00:00Z',values:[0,0,0,0,-1,20,0,0,0]};
 const adapted=totalsScalarField(sums,sumFrame);
 assert.equal(adapted.unit,'mm');assert.equal(adapted.time,sumFrame.validTo);
 assert.ok(Number.isNaN(adapted.values[4]),'Observed RADOLAN NoData must remain unknown, not dry zero');
 assert.equal(adapted.values[0],0,'Measured dry zero remains valid');
 assert.equal(nativeScalarLines(adapted).length,0,'No isoline crosses the missing middle cell');
 const valid={...sumFrame,values:sumFrame.values.map((v,i)=>i===4?20:v)};
 const native=totalsScalarField(sums,valid);
 assert.ok(nativeScalarLines(native).length>0,'Verified accumulated sums create isolines');
 assert.ok(nativeScalarLines(native).every(l=>l.label.endsWith(' mm')),'Accumulation contours are labelled mm, not mm/hour');
 const overlay=readFileSync('src/NativeScalarMapOverlay.tsx','utf8');
 assert.match(overlay,/line-opacity':\.34/,'Scalar line must be subtle');
 assert.match(overlay,/line-opacity':\.13/,'Wide opaque white scalar casing is forbidden');
 assert.match(overlay,/zIndex=\{620\}/,'Scalar lines must remain beneath geographic borders');
 const totalsMap=readFileSync('src/PrecipitationTotalsMap.tsx','utf8');
 const unified=readFileSync('src/UnifiedWeatherMap.tsx','utf8');
 const totalsExport=readFileSync('src/precipitationTotalsExport.ts','utf8');
 assert.match(totalsMap,/totalsScalarField\(data,frame\)/);
 assert.match(unified,/totalsScalarField\(data,frame\)/);
 assert.match(totalsExport,/contourPaths/);
 console.log('PASS native scalar isolines, missing masks, subtle layer style, sum overlays, exports and unit-aware wind ticks');
}finally{rmSync(dir,{recursive:true,force:true})}
if(process.env.CI==='true'||process.env.MID_BROWSER_QA==='1'){
 // Keep the entire 48-case browser matrix; a stuck child must fail, not consume the whole A/B job.
 await runBounded(process.execPath,[fileURLToPath(new URL('./verify-round-wind-browser-0985316.mjs',import.meta.url))],{timeoutMs:420000});
}
