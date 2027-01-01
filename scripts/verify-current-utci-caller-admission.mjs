import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';

const root=new URL('../',import.meta.url),require=createRequire(import.meta.url),ts=require('typescript-strada');
const [app,weather]=await Promise.all([
 readFile(new URL('src/App.tsx',root),'utf8'),readFile(new URL('src/weather.ts',root),'utf8')
]);
const appAst=ts.createSourceFile('App.tsx',app,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
const current=appAst.statements.find(node=>ts.isFunctionDeclaration(node)&&node.name?.text==='Current');
assert.ok(current?.body,'Actual Current component must exist');

function declarations(statements,source,names,{immutable=false}={}){
 assert.equal(source.parseDiagnostics.length,0,'Production source must parse without errors');
 const found=new Map(),ordered=[];
 function retain(name,node,text){
  assert.ok(!found.has(name),`Production declaration ${name} must be unique`);
  found.set(name,node);ordered.push(text);
 }
 for(const statement of statements){
  if(ts.isFunctionDeclaration(statement)&&statement.name&&names.includes(statement.name.text))retain(statement.name.text,statement,statement.getText(source));
  if(ts.isVariableStatement(statement))for(const declaration of statement.declarationList.declarations){
   if(ts.isIdentifier(declaration.name)&&names.includes(declaration.name.text)){
    const kind=statement.declarationList.flags&ts.NodeFlags.Const?'const':statement.declarationList.flags&ts.NodeFlags.Let?'let':'var';
    retain(declaration.name.text,declaration,`${kind} ${declaration.getText(source)};`);
   }
  }
 }
 for(const name of names)assert.ok(found.has(name),`Production declaration ${name} missing`);
 if(immutable)assertImmutableCurrentBindings(statements,source,found);
 return ordered.join('\n');
}
function unwrapped(node){
 while(ts.isParenthesizedExpression(node)||ts.isAsExpression(node)||ts.isTypeAssertionExpression(node)||ts.isNonNullExpression(node)||ts.isSatisfiesExpression(node))node=node.expression;
 return node;
}
function bindingRoot(node){
 node=unwrapped(node);
 while(ts.isPropertyAccessExpression(node)||ts.isElementAccessExpression(node))node=unwrapped(node.expression);
 return ts.isIdentifier(node)?node.text:null;
}
function assertImmutableCurrentBindings(statements,source,bindings){
 function rejectReference(node,operation){
  const name=bindingRoot(node);
  assert.ok(!bindings.has(name),`Selected Current binding ${name}: unsupported ${operation} at line ${source.getLineAndCharacterOfPosition(node.getStart(source)).line+1}`);
 }
 function rejectTarget(node){
  node=unwrapped(node);rejectReference(node,'write or mutation');
  if(ts.isArrayLiteralExpression(node))for(const element of node.elements)rejectTarget(element);
  if(ts.isObjectLiteralExpression(node))for(const property of node.properties){
   if(ts.isPropertyAssignment(property))rejectTarget(property.initializer);
   else if(ts.isShorthandPropertyAssignment(property))rejectTarget(property.name);
   else if(ts.isSpreadAssignment(property))rejectTarget(property.expression);
  }
  if(ts.isSpreadElement(node))rejectTarget(node.expression);
  if(ts.isBinaryExpression(node)&&node.operatorToken.kind===ts.SyntaxKind.EqualsToken)rejectTarget(node.left);
 }
 // Omitted statements may only read these bindings. Unknown receivers, aliases
 // and direct argument escapes fail closed rather than assuming a call is pure.
 const scalarReaders=new Set(['Number.isFinite','Math.min','Math.max','Math.round','currentUtciFieldEpochs','solarElevationCosine']);
 function inspect(node){
  if(ts.isBinaryExpression(node)&&node.operatorToken.kind>=ts.SyntaxKind.FirstAssignment&&node.operatorToken.kind<=ts.SyntaxKind.LastAssignment){
   rejectTarget(node.left);rejectReference(node.right,'assignment alias');
  }
  if((ts.isPrefixUnaryExpression(node)||ts.isPostfixUnaryExpression(node))&&[ts.SyntaxKind.PlusPlusToken,ts.SyntaxKind.MinusMinusToken].includes(node.operator))rejectTarget(node.operand);
  if(ts.isDeleteExpression(node))rejectTarget(node.expression);
  if((ts.isForInStatement(node)||ts.isForOfStatement(node))&&!ts.isVariableDeclarationList(node.initializer))rejectTarget(node.initializer);
  if(ts.isVariableDeclaration(node)&&node.initializer&&!bindings.has(ts.isIdentifier(node.name)?node.name.text:null))rejectReference(node.initializer,'declaration alias');
  if(ts.isCallExpression(node)){
   const callee=unwrapped(node.expression);
   if(ts.isPropertyAccessExpression(callee)||ts.isElementAccessExpression(callee))rejectReference(callee.expression,'receiver call');
   if(!scalarReaders.has(callee.getText(source)))for(const argument of node.arguments){
    const value=unwrapped(argument);
    if(ts.isIdentifier(value))rejectReference(value,'unreviewed argument escape');
    else if(ts.isSpreadElement(value))rejectReference(value.expression,'unreviewed argument spread');
   }
  }
  ts.forEachChild(node,inspect);
 }
 for(const statement of statements)inspect(statement);
}
const currentBindings=[
 'c','temperatureFresh','observed','temp','modelApparentTemperature','rawHumidity','rawDewPoint',
 'modelMoistureEpoch','selectedMoistureEpoch','moisture','hum','utciWindObserved','utciCloudObserved','utciResult'
];
// One extraction preserves order across preparation and the final UTCI call.
const caller=declarations(current.body.statements,appAst,currentBindings,{immutable:true});
assert.equal(declarations(current.body.statements,appAst,[...currentBindings].reverse(),{immutable:true}),caller,'Requested-name order must not rewrite production execution order');
function extractMutant(text){
 const source=ts.createSourceFile('App.tsx',text,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 const component=source.statements.find(node=>ts.isFunctionDeclaration(node)&&node.name?.text==='Current');
 assert.ok(component?.body,'Mutated production Current must still exist');
 return declarations(component.body.statements,source,currentBindings,{immutable:true});
}
const callerStatement=current.body.statements.find(statement=>ts.isVariableStatement(statement)&&statement.declarationList.declarations.some(declaration=>ts.isIdentifier(declaration.name)&&declaration.name.text==='utciResult'));
const firstBindingStatement=current.body.statements.find(statement=>ts.isVariableStatement(statement)&&statement.declarationList.declarations.some(declaration=>ts.isIdentifier(declaration.name)&&declaration.name.text==='c'));
const callerStart=callerStatement.getStart(appAst),callerEnd=callerStatement.end,firstStart=firstBindingStatement.getStart(appAst);
const movedCaller=extractMutant(app.slice(0,firstStart)+app.slice(callerStart,callerEnd)+'\n'+app.slice(firstStart,callerStart)+app.slice(callerEnd));
assert.ok(movedCaller.indexOf('const utciResult=')<movedCaller.indexOf('const c='),'Moving the actual caller before its inputs must remain visible in the extracted order');
const writeMutations=[
 ...currentBindings.map(name=>`${name}=undefined;`),
 'temp+=1;','c.uv_index=0;','c["uv_index"]++;','delete c.uv_index;',
 'moisture.relativeHumidity=0;','({value:hum}={value:0});','[rawHumidity]=[0];',
 'for(hum of [0]){}','Object.assign(c,{uv_index:0});','Reflect.set(c,"uv_index",0);',
 'c.clear();','const selectedAlias=c;selectedAlias.uv_index=0;'
];
for(const mutation of writeMutations)assert.throws(()=>extractMutant(app.slice(0,callerEnd)+'\n'+mutation+'\n'+app.slice(callerEnd)),/Selected Current binding/,`Production mutation must not disappear: ${mutation}`);
console.log(`Current extraction guards: source order retained; ${writeMutations.length} actual-body write/alias/call mutations rejected.`);
const highlights=[];
function visit(node){
 if(ts.isJsxSelfClosingElement(node)&&node.tagName.getText(appAst)==='CurrentUtciHighlight')highlights.push(node.getText(appAst));
 ts.forEachChild(node,visit);
}
visit(current.body);
assert.equal(highlights.length,1,'Execute the actual Current highlight and its production props');
const weatherAst=ts.createSourceFile('weather.ts',weather,ts.ScriptTarget.Latest,true);
const providerTime=declarations(weatherAst.statements,weatherAst,['parseLocalIso','sourceTimeFormatters','partsAtEpoch','localIsoEpoch','providerIsoEpoch']);

// Only fieldFresh is simulated. The selected-field expressions, moisture/time
// preparation, UTCI admission/math and rendered highlight are production code.
// The recorder delegates unchanged to the real helper; it never supplies a result.
// This covers successive Current input frames, not React cache/effect scheduling.
const bundled=await build({
 stdin:{contents:`
import {renderToStaticMarkup} from 'react-dom/server';
import {currentUtciFieldEpochs,currentUtciProviderTimeValid,utciFromCurrentState as realUtciFromCurrentState} from './src/currentUtci';
import {solarElevationCosine} from './src/utci';
import {reconcileCurrentMoisture} from './src/currentMoistureConsistency';
import {explicitIsoInstant} from './src/explicitIsoInstant';
import {CurrentUtciHighlight} from './src/CurrentUtciHighlight';
${providerTime}
export function evaluate(fixture:any){
 const {w,st=null,fresh=[],hours=[],currentForecastHour=null,air=null}=fixture;
 const fieldFresh=(field:string)=>fresh.includes(field),calls:any[]=[];
 const utciFromCurrentState=(input:any)=>{calls.push(input);return realUtciFromCurrentState(input)};
 ${caller}
 return {calls,utciResult,utciWindObserved,utciCloudObserved,temp,hum,modelApparentTemperature,modelMoistureEpoch,
  html:renderToStaticMarkup(${highlights[0]})};
}`,
  resolveDir:fileURLToPath(root),sourcefile:'current-utci-caller-extracted.tsx',loader:'tsx'},
 bundle:true,write:false,platform:'node',format:'cjs',target:'es2022',jsx:'automatic',
 external:['react','react/jsx-runtime','react-dom/server'],logLevel:'silent'
});
const module={exports:{}};
new Function('require','module','exports',bundled.outputFiles[0].text)(require,module,module.exports);
const {evaluate}=module.exports;

const epoch=Date.parse('2026-06-21T10:15:00Z');
function fixture({current:currentPatch={},weather:weatherPatch={},st=null,fresh=[]}={}){
 return {w:{latitude:50.8,longitude:7.1,elevation:53,timezone:'Europe/Berlin',utc_offset_seconds:7200,
  hourly:{time:['2026-06-21T12:00','2026-06-21T13:00'],uv_index:[8.1,9.2]},...weatherPatch,
  current:{time:'2026-06-21T12:15',temperature_2m:23,relative_humidity_2m:55,dew_point_2m:13.5,
   wind_speed_10m:7,cloud_cover:25,uv_index:3.7,is_day:1,...currentPatch}},st,fresh,
  hours:[{time:'2026-06-21T12:00',uv:8.1},{time:'2026-06-21T13:00',uv:9.2}],
  currentForecastHour:{time:'2026-06-21T12:00',uv:8.1},air:{current:{uv_index:11.3}}};
}
function station(patch={}){return{timestamp:'2026-06-21T10:15:00Z',windSpeed:10,windUnit:'kt',...patch};}
let cases=0,invocations=0;
function check(name,test){
 try{test();cases++;}catch(error){error.message=`${name}: ${error.message}`;throw error;}
}
function run(frame){
 const before=structuredClone(frame),result=evaluate(frame);invocations++;
 assert.deepEqual(frame,before,'Current input must not be mutated');
 assert.equal(result.calls.length,1,'Actual caller must invoke the real admission helper once');
 return {...result,input:result.calls[0]};
}
function kind(result,expected){assert.match(result.html,new RegExp(`data-thermal-kind="${expected}"`));}
function valid(result){assert.ok(Number.isFinite(result.utciResult?.utci),'Expected a finite UTCI');kind(result,'utci');}
function missing(result){assert.equal(result.utciResult,null);kind(result,'unavailable');assert.match(result.html,/<strong>–<small>/);}

let baseline;
check('complete model Current uses exact inputs and provider time',()=>{
 baseline=run(fixture());valid(baseline);
 assert.equal(baseline.temp,23);assert.equal(baseline.hum,55);assert.equal(baseline.modelMoistureEpoch,epoch);
 assert.deepEqual(baseline.input,{temperatureC:23,humidityPercent:55,windSpeed:7,windUnit:'kt',cloudPercent:25,
  cloudIsObserved:false,solarSine:baseline.input.solarSine,elevationM:53,currentEpochMs:epoch,fieldEpochsMs:[epoch,epoch,epoch,epoch]});
 assert.equal(baseline.utciResult.windFloorApplied,false);
 assert.ok(Math.abs(baseline.input.solarSine-.84)<.03,'21 June, 10:15 UTC at 50.8 °N');
});

const rawFields=[['wind_speed_10m','windSpeed'],['cloud_cover','cloudPercent']];
const invalidRaw=[null,undefined,'','0','4',false,true,Number.NaN,Infinity,-1];
for(const [field,inputField]of rawFields){
 for(const raw of invalidRaw)check(`${field}: raw ${String(raw)} is not coerced`,()=>{
  const result=run(fixture({current:{[field]:raw}}));missing(result);
  assert.ok(Object.is(result.input[inputField],raw),'Caller must pass the original raw value');
 });
 check(`${field}: absent original property stays unavailable`,()=>{
  const frame=fixture();delete frame.w.current[field];const result=run(frame);missing(result);
  assert.equal(result.input[inputField],undefined);
 });
 check(`${field}: numeric zero remains known`,()=>{
  const result=run(fixture({current:{[field]:0}}));valid(result);assert.equal(result.input[inputField],0);
  if(field==='wind_speed_10m'){
   assert.equal(result.utciResult.windFloorApplied,true);assert.match(result.html,/Bekannter Wind unter 0,5 m\/s/);
  }
 });
}
for(const field of ['temperature_2m','relative_humidity_2m'])for(const raw of [null,'23',false])check(`${field}: actual strict selection rejects ${String(raw)}`,()=>{
 const result=run(fixture({current:{[field]:raw}}));missing(result);
 assert.ok(Number.isNaN(field==='temperature_2m'?result.temp:result.hum));
});
for(const [name,patch]of [
 ['unknown elevation',{weather:{elevation:null}}],['string elevation',{weather:{elevation:'53'}}],
 ['unknown current time',{current:{time:null}}],['invalid current time',{current:{time:'invalid'}}]
])check(name,()=>missing(run(fixture(patch))));

for(const time of [
 '2026-02-30T12:15','2026-02-30T12:15Z','2026-02-29T12:15','2100-02-29T12:15',
 '2026-04-31T12:15','2026-00-21T12:15','2026-13-21T12:15','2026-06-00T12:15','2026-06-32T12:15',
 '2026-06-21T24:00','2026-06-21T99:15','2026-06-21T12:60','2026-06-21T12:15:60',
 '2026-06-21T12:15+24:00','2026-06-21T12:15+02:60','2026-06-21T12:15+99:00',
 '2026-06-21T12:15garbage','2026-06-21T12:15Zgarbage','2026-06-21T12:15:00.','2026-06-21',
 '2026-06-21T12:15\n','2026-06-21T12:15\r','2026-06-21T12:15\u2028','2026-06-21T12:15\u0000',
 ' 2026-06-21T12:15','2026-06-21T12:15 ','2026-06-21T12:\t15'
])check(`invalid raw Current time cannot become coherent evidence: ${JSON.stringify(time)}`,()=>{
 const result=run(fixture({current:{time}}));missing(result);
 assert.ok(Number.isNaN(result.input.currentEpochMs),'Invalid original time must not be rescued by parser normalization');
});
for(const [time,expected,weather]of [
 ['2026-06-21T12:15',epoch,{}],['2026-06-21T12:15:59',epoch+59000,{}],
 ['2026-06-21T10:15Z',epoch,{}],['2026-06-21T10:15z',epoch,{}],
 ['2026-06-21T12:15:00+02:00',epoch,{}],['2026-06-21T12:15:00+0200',epoch,{}],
 ['2026-06-21T05:15:00-05:00',epoch,{}],['2026-06-21T12:15:00.250+02:00',epoch+250,{}],
 ['2026-06-21T00:00',Date.UTC(2026,5,20,22),{}],
 ['2026-06-21T23:59:59',Date.UTC(2026,5,21,21,59,59),{}],
 ['2024-02-29T12:15',Date.UTC(2024,1,29,10,15),{}],
 ['2000-02-29T12:15',Date.UTC(2000,1,29,10,15),{}],
 ['2026-04-30T12:15',Date.UTC(2026,3,30,10,15),{}],
 ['2026-12-31T23:59',Date.UTC(2026,11,31,21,59),{}],
 ['2026-06-21T12:15',epoch,{utc_offset_seconds:undefined}],
 ['2026-01-21T12:15',Date.UTC(2026,0,21,11,15),{utc_offset_seconds:undefined}],
 ['2026-10-25T02:30',Date.UTC(2026,9,25,0,30),{utc_offset_seconds:7200}],
 ['2026-10-25T02:30',Date.UTC(2026,9,25,1,30),{utc_offset_seconds:3600}],
 ['2026-06-21T12:15',Date.UTC(2026,5,21,6,45),{timezone:'Asia/Kolkata',utc_offset_seconds:19800}]
])check(`valid raw Current time preserves provider offset policy: ${time} ${JSON.stringify(weather)}`,()=>{
 const result=run(fixture({current:{time},weather}));valid(result);
 assert.equal(result.modelMoistureEpoch,expected);assert.equal(result.input.currentEpochMs,expected);
});

let knots;
check('fresh station knots replace model wind',()=>{
 knots=run(fixture({st:station(),fresh:['windSpeed']}));valid(knots);
 assert.equal(knots.utciWindObserved,true);assert.equal(knots.input.windSpeed,10);assert.equal(knots.input.windUnit,'kt');
 assert.notEqual(knots.utciResult.utci,baseline.utciResult.utci);
});
check('equivalent fresh station km/h preserves physical wind',()=>{
 const result=run(fixture({st:station({windSpeed:18.52,windUnit:'kmh'}),fresh:['windSpeed']}));valid(result);
 assert.equal(result.input.windSpeed,18.52);assert.equal(result.input.windUnit,'kmh');
 assert.ok(Math.abs(result.utciResult.utci-knots.utciResult.utci)<1e-10);
});
check('stale station values select original model fields',()=>{
 const result=run(fixture({st:station({cloudCover:75})}));valid(result);
 assert.equal(result.utciWindObserved,false);assert.equal(result.utciCloudObserved,false);
 assert.deepEqual(result.utciResult,baseline.utciResult);
});
for(const [stationField,currentField,inputField]of [['windSpeed','wind_speed_10m','windSpeed'],['cloudCover','cloud_cover','cloudPercent']]){
 check(`fresh raw station ${stationField} string is not admitted`,()=>{
  const result=run(fixture({st:station({[stationField]:'18.52'}),fresh:[stationField]}));valid(result);
  assert.equal(result.input[inputField],baseline.input[inputField]);
  assert.deepEqual(result.utciResult,baseline.utciResult);
 });
 check(`raw station ${stationField} string cannot rescue missing model`,()=>{
  const result=run(fixture({current:{[currentField]:null},st:station({[stationField]:'0'}),fresh:[stationField]}));missing(result);
  assert.equal(result.input[inputField],null);
 });
 check(`known station ${stationField} zero replaces missing model`,()=>{
  const result=run(fixture({current:{[currentField]:null},st:station({[stationField]:0}),fresh:[stationField]}));valid(result);
  assert.equal(result.input[inputField],0);
  if(stationField==='cloudCover')assert.equal(result.input.cloudIsObserved,true);
 });
}
check('unknown observed wind unit does not silently become knots',()=>{
 const result=run(fixture({st:station({windUnit:'m/s'}),fresh:['windSpeed']}));missing(result);assert.equal(result.input.windUnit,'m/s');
});
check('fresh observed temperature and RH pass actual moisture selection',()=>{
 const result=run(fixture({st:station({temperature:24,humidity:60}),fresh:['temperature','humidity']}));valid(result);
 assert.equal(result.input.temperatureC,24);assert.equal(result.input.humidityPercent,60);
});

for(const [provider,display]of [[0,0],[18.3,18],[-4.5,-4]])check(`finite provider ${provider} is explicitly separate`,()=>{
 const result=run(fixture({current:{wind_speed_10m:null,apparent_temperature:provider}}));assert.equal(result.utciResult,null);
 kind(result,'provider-fallback');assert.equal(result.modelApparentTemperature,provider);
 assert.match(result.html,/<span>Gefühlt<\/span>/);assert.match(result.html,/<em>Modellwert<\/em>/);
 assert.ok(result.html.includes(`<strong>${display}<small>`));assert.ok(result.html.includes('--current-utci-tone:var(--muted)'));
});
for(const provider of [null,undefined,'0',false,Number.NaN,Infinity])check(`non-finite/raw provider ${String(provider)} is unavailable`,()=>{
 const result=run(fixture({current:{wind_speed_10m:null,apparent_temperature:provider}}));missing(result);
 assert.ok(Number.isNaN(result.modelApparentTemperature));
});
check('real UTCI has precedence over a finite provider value',()=>{
 const result=run(fixture({current:{apparent_temperature:80}}));valid(result);
 assert.deepEqual(result.utciResult,baseline.utciResult);assert.doesNotMatch(result.html,/<em>Modellwert<\/em>/);
});
check('Current UTCI follows the sun height at provider time and ignores every UVI',()=>{
 const frame=fixture({current:{uv_index:0}}),first=run(frame);valid(first);assert.deepEqual(first.utciResult,baseline.utciResult);
 frame.w.hourly.uv_index=[91,92];frame.hours[0].uv=93;frame.currentForecastHour.uv=94;frame.air.current.uv_index=95;
 delete frame.w.current.uv_index;frame.w.current.is_day=null;assert.deepEqual(run(frame).utciResult,first.utciResult);
 frame.w.longitude+=180;const night=run(frame);valid(night);assert.ok(night.input.solarSine<0&&night.utciResult.tmrt<first.utciResult.tmrt);
});

const freshTime='2026-06-21T10:10:00Z',olderTime='2026-06-21T09:44:59Z';
check('known field timestamp takes precedence over generic station time',()=>{
 const result=run(fixture({st:station({timestamp:olderTime,fieldObservedAt:{windSpeed:freshTime}}),fresh:['windSpeed']}));valid(result);
 assert.ok(result.input.fieldEpochsMs.includes(Date.parse(freshTime)));
 assert.ok(!result.input.fieldEpochsMs.includes(Date.parse(olderTime)));
});
for(const observedAt of [olderTime,'2026-06-21T10:15:00','2026-02-30T10:15:00Z',null])check(`invalid/incoherent known field time ${String(observedAt)}`,()=>{
 missing(run(fixture({st:station({fieldObservedAt:{windSpeed:observedAt}}),fresh:['windSpeed']})));
});
for(const times of [[freshTime,'2026-06-21T10:05:00Z'],['2026-06-21T10:05:00Z',freshTime]])check(`coherent source rows admit either order: ${times[0]}`,()=>{
 const result=run(fixture({st:station({fieldSources:{windSpeed:times.map(observedAt=>({observedAt}))}}),fresh:['windSpeed']}));valid(result);
 assert.equal(result.input.fieldEpochsMs.length,5);assert.deepEqual(result.utciResult,knots.utciResult);
});
for(const times of [[freshTime,olderTime],[olderTime,freshTime]])check(`every exposed source time is checked: ${times[0]}`,()=>{
 missing(run(fixture({st:station({fieldSources:{windSpeed:times.map(observedAt=>({observedAt}))}}),fresh:['windSpeed']})));
});
check('fresh source rows cannot hide an incoherent field timestamp',()=>{
 missing(run(fixture({st:station({fieldSources:{windSpeed:[{observedAt:freshTime}]},fieldObservedAt:{windSpeed:olderTime}}),fresh:['windSpeed']})));
});
check('missing source time cannot fall through to generic station time',()=>{
 const result=run(fixture({st:station({fieldSources:{windSpeed:[{observedAt:freshTime},{}]}}),fresh:['windSpeed']}));missing(result);
 assert.equal(result.input.fieldEpochsMs,null);
});
check('successive old-cache frames recover valid → missing → provider → valid',()=>{
 const frame=fixture(),first=run(frame);valid(first);
 delete frame.w.current.cloud_cover;missing(run(frame));
 frame.w.current.apparent_temperature=0;const fallback=run(frame);kind(fallback,'provider-fallback');assert.equal(fallback.utciResult,null);
 assert.match(fallback.html,/<strong>0<small>/);
 frame.w.current.cloud_cover=25;const recovered=run(frame);valid(recovered);assert.deepEqual(recovered.utciResult,first.utciResult);
});
console.log(`Current UTCI caller admission: ${cases}/${cases} cases passed across ${invocations} actual caller/helper/React SSR invocations; zero network calls. Raw admission, strict provider fallback, station units, sun height, source-time order and successive-frame recovery verified. fieldFresh alone is simulated; React cache/effect scheduling is outside this test.`);
