import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import ts from 'typescript-strada';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chronologicalOfficialAlerts} from '../../src/officialWarningOrder';
import {officialWarningReceiptCurrent,OFFICIAL_WARNING_EXPIRED} from '../../src/officialWarningRefresh';
import {describe,expect,it,vi} from 'vitest';

// Execute the actual App closure with deterministic transports. No copied state
// machine, browser timing or live weather service is part of these countercases.
const text=readFileSync(new URL('../../src/App.tsx',import.meta.url),'utf8');
const source=ts.createSourceFile('App.tsx',text,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
function find(predicate:(node:ts.Node)=>boolean):ts.Node{
 let result:ts.Node|undefined;
 const visit=(node:ts.Node)=>{if(result)return;if(predicate(node)){result=node;return}ts.forEachChild(node,visit)};
 visit(source);if(!result)throw new Error('Production App closure is missing');return result;
}
const loadNode=find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='load');
const statusNode=find(n=>ts.isVariableDeclaration(n)&&ts.isIdentifier(n.name)&&n.name.text==='warningStatus') as ts.VariableDeclaration;
const statusCallback=(statusNode.initializer as ts.CallExpression).arguments[0];
const loadingNode=find(n=>ts.isVariableDeclaration(n)&&ts.isArrayBindingPattern(n.name)&&n.name.elements[0]?.getText(source)==='officialLoading') as ts.VariableDeclaration;
const compile=(code:string)=>ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.React}}).outputText;
const initialLoading=runInNewContext(compile((loadingNode.initializer as ts.CallExpression).arguments[0].getText(source)));
const setters=new Set<string>();
const collect=(node:ts.Node)=>{if(ts.isVariableDeclaration(node)&&ts.isArrayBindingPattern(node.name)){const setter=node.name.elements[1]?.getText(source);if(setter?.startsWith('set'))setters.add(setter)}ts.forEachChild(node,collect)};
collect(source);
function deferred(){let resolve!:(value:any)=>void,reject!:(reason:Error)=>void;const promise=new Promise<any>((a,b)=>{resolve=a;reject=b});return{promise,resolve,reject}}
const flush=async()=>{for(let i=0;i<8;i++)await Promise.resolve()};
function harness(cached?:{alerts:any[];provider?:string;coverage?:string},actualCache?:{readAnalysisCache:(...args:any[])=>any;writeAnalysisCache:(...args:any[])=>void}){
 const state:Record<string,any>={official:[],officialLoading:initialLoading,officialError:'',officialProvider:'',loading:false};
 const warningRequests:ReturnType<typeof deferred>[]=[],forecastRequests:ReturnType<typeof deferred>[]=[],controllers:AbortController[]=[];
 const writes=vi.fn((...args:any[])=>actualCache?.writeAnalysisCache(...args)),warningFetch=vi.fn(()=>{const request=deferred();warningRequests.push(request);return request.promise});
 const loc={id:1,name:'Testort',latitude:48,longitude:11,country_code:'DE',timezone:'Europe/Berlin'};
 const context:Record<string,any>={
  ...Object.fromEntries([...setters].map(name=>[name,(value:any)=>{const key=name.slice(3,4).toLowerCase()+name.slice(4);state[key]=typeof value==='function'?value(state[key]):value}])),
  Error,Date,officialWarningReceiptCurrent,OFFICIAL_WARNING_EXPIRED,officialReceiptRef:{current:undefined},loc,w:null,seq:{current:0},favoriteKey:(place:typeof loc)=>`${place.latitude},${place.longitude}`,
  stationCacheEntryForLocation:()=>null,readAnalysisCache:actualCache?.readAnalysisCache??((kind:string)=>kind==='official-warnings'?cached??null:null),
  abortAllRequests:()=>{for(const controller of controllers)controller.abort()},
  beginRequest:()=>{const controller=new AbortController();controllers.push(controller);return controller},finishRequest:()=>{},
  forecastTimeoutRetryRef:{current:undefined},forecastRateRetryRef:{current:undefined},storageQuotaRetryRef:{current:undefined},
  forecastTimeoutRetryState:{current:{locationKey:'48,11',attempts:0}},markForegroundNetworkBusy:()=>{},markForegroundNetworkReady:()=>{},
  startupStationForLocation:()=>null,startupStationEnrichmentForLocation:()=>null,startupRadarForLocation:()=>null,
  station:()=>Promise.resolve(null),writeAnalysisCache:writes,preferStationResult:(_:unknown,value:unknown)=>value,
  navigator:{onLine:true},window:{setTimeout:()=>1,clearTimeout:()=>{}},startupForecastForLocation:()=>null,
  forecast:()=>{const request=deferred();forecastRequests.push(request);return request.promise},officialWarnings:warningFetch,
  isAbort:(_:unknown,signal:AbortSignal)=>signal.aborted,isQuotaExceededError:()=>false,isOpenMeteoRateLimitError:()=>false,
 };
 const load=runInNewContext(compile(loadNode.getText(source)+';load'),context) as (options?:{forceFresh?:boolean})=>Promise<void>;
 const status=(hours:any[]=[])=>runInNewContext(compile('('+statusCallback.getText(source)+')'),{
  ...state,hz:[],displayHours:hours,officialAlertIsRelevant:()=>true,automaticHazardIsRelevant:()=>true,
 })();
 return{state,load,status,context,warningFetch,warningRequests,forecastRequests,writes};
}

describe('official warning startup, independent of forecast availability',()=>{
 it('does not use a nearby place clear feed as evidence for another selected warning point',async()=>{
  const cache=runInNewContext(compile(readFileSync(new URL('../../src/analysisCache.ts',import.meta.url),'utf8'))+';exports',{exports:{},Date});
  cache.writeAnalysisCache('official-warnings',48,11,{alerts:[],provider:'DWD'});
  const h=harness(undefined,cache);h.context.loc={...h.context.loc,id:2,name:'Andere Gemeinde',latitude:48.004};void h.load();await flush();
  expect(h.warningFetch).toHaveBeenCalledTimes(1);expect(h.state.officialLoading).toBe(true);
  const alert={id:'other-municipality',headline:'Amtliche Warnung am neuen Ort'};
  h.warningRequests[0].resolve({alerts:[alert],provider:'DWD',receivedAt:Date.now()});await flush();expect(h.state.official).toEqual([alert]);
 });
 it('does not claim a checked clear warning situation before the first request',()=>{
  const h=harness();expect(h.status().tone).not.toBe('clear');expect(h.status().detail).not.toContain('MID-Hinweise geprüft');
 });
 it('starts the single warning request while the forecast is still unresolved',async()=>{
  const h=harness();void h.load();await flush();
  expect(h.forecastRequests).toHaveLength(1);expect(h.warningFetch).toHaveBeenCalledTimes(1);expect(h.state.officialLoading).toBe(true);
  h.warningRequests[0].resolve({alerts:[],provider:'DWD',receivedAt:Date.now()});await flush();
  expect(h.state.officialProvider).toBe('DWD');expect(h.state.officialLoading).toBe(false);
  expect(h.status().tone).not.toBe('clear');expect(h.status([{}]).tone).toBe('clear');
 });
 it('keeps an actual official warning available even when forecast loading fails',async()=>{
  const h=harness();const loading=h.load();await flush();
  expect(h.warningRequests).toHaveLength(1);
  h.forecastRequests[0].reject(new Error('Forecast unavailable'));await loading;
  const alert={id:'official-1',headline:'Amtliche Warnung'};
  h.warningRequests[0].resolve({alerts:[alert],provider:'DWD',receivedAt:Date.now()});await flush();
  expect(h.state.official).toEqual([alert]);expect(h.status().tone).toBe('official');expect(h.state.error).toBe('Forecast unavailable');
 });
 it('does not let the former analysis-cache layer bypass the shared point-bound warning adapter',async()=>{
  const h=harness({alerts:[],provider:'DWD'});void h.load();await flush();
  expect(h.warningFetch).toHaveBeenCalledTimes(1);expect(h.state.officialProvider).toBe('');expect(h.state.officialLoading).toBe(true);
  h.warningRequests[0].resolve({alerts:[],provider:'DWD',receivedAt:Date.now()});await flush();
  expect(h.status().tone).not.toBe('clear');expect(h.status([{}]).tone).toBe('clear');expect(h.writes).not.toHaveBeenCalled();
 });
 it('checks warnings on forceFresh without consulting the former analysis-cache layer',async()=>{
  const h=harness({alerts:[],provider:'old source'});void h.load({forceFresh:true});await flush();
  expect(h.warningFetch).toHaveBeenCalledTimes(1);expect(h.state.officialLoading).toBe(true);
 });
 it('keeps transport receipt instead of re-dating a cached answer and rejects an expired one',async()=>{
  const h=harness();void h.load();await flush();
  const receipt=Date.now()-179_999;h.warningRequests[0].resolve({alerts:[],provider:'DWD',receivedAt:receipt});await flush();
  expect(h.context.officialReceiptRef.current).toBe(receipt);expect(h.status([{}]).tone).toBe('clear');
  void h.load();await flush();h.warningRequests[1].resolve({alerts:[],provider:'DWD',receivedAt:Date.now()-360_001});await flush();
  expect(h.status([{}]).tone).toBe('unavailable');expect(h.state.officialError).toBe(OFFICIAL_WARNING_EXPIRED);
 });
 it('distinguishes a partial clear result from a complete all-clear',async()=>{
  const h=harness();void h.load();await flush();
  h.warningRequests[0].resolve({alerts:[],provider:'DWD · Abruf unvollständig',receivedAt:Date.now()});await flush();
  expect(h.status([{}]).tone).toBe('unavailable');
 });
 it('reports a warning-source failure without clearing it because forecast is still pending',async()=>{
  const h=harness();void h.load();await flush();expect(h.warningRequests).toHaveLength(1);
  h.warningRequests[0].reject(new Error('Official source unavailable'));await flush();
  expect(h.state.officialLoading).toBe(false);expect(h.state.officialError).toBe('Official source unavailable');expect(h.status([{}]).tone).toBe('unavailable');
 });
 it.each([undefined,'', '   ','CAP','cap'])('never fabricates source coverage for provider %j',async provider=>{
  const h=harness();void h.load();await flush();expect(h.warningRequests).toHaveLength(1);
  h.warningRequests[0].resolve({alerts:[],provider,receivedAt:Date.now()});await flush();
  expect(h.state.officialError).not.toBe('');expect(h.state.officialProvider).not.toBe('CAP');expect(h.status([{}]).tone).toBe('unavailable');
 });
 it('ignores a providerless legacy analysis-cache result while checking the actual warning source',async()=>{
  const h=harness({alerts:[]});void h.load();await flush();
  expect(h.state.officialProvider).toBe('');expect(h.status([{}]).tone).toBe('loading');expect(h.warningFetch).toHaveBeenCalledTimes(1);
 });
 it('does not publish the previous location response or cache after switching places',async()=>{
  const h=harness();void h.load();await flush();
  h.context.loc={...h.context.loc,id:2,latitude:49};void h.load();await flush();expect(h.warningRequests).toHaveLength(2);
  h.warningRequests[0].resolve({alerts:[{id:'wrong-place'}],provider:'old-place',receivedAt:Date.now()});await flush();
  expect(h.state.officialProvider).not.toBe('old-place');expect(h.writes).not.toHaveBeenCalled();expect(h.state.officialLoading).toBe(true);
  h.warningRequests[1].resolve({alerts:[],provider:'new-place',receivedAt:Date.now()});await flush();
  expect(h.state.officialProvider).toBe('new-place');expect(h.writes).not.toHaveBeenCalled();
 });
});

describe('forecast-independent warning presentation',()=>{
 const timelineNode=find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='WarningEventTab');
 const Timeline=runInNewContext(compile(timelineNode.getText(source)+';WarningEventTab'),{React,chronologicalOfficialAlerts,useMemo:(fn:()=>unknown)=>fn(),formatInZone:()=> '21:00',officialAlertIsRelevant:()=>true,automaticHazardIsRelevant:()=>true});
 const timeline=(props:Record<string,unknown>)=>renderToStaticMarkup(React.createElement(Timeline,{automatic:[],alerts:[],loading:false,error:'',provider:'DWD',unit:'kn',...props}));
 it('does not present a pending warning query as absence of warning events',()=>{
  const html=timeline({loading:true});expect(html).toContain('Amtliche Warnlage wird geprüft.');expect(html).not.toContain('Keine laufenden oder erwarteten');
 });
 it('identifies missing MID forecast evidence after the official query completed',()=>{
  const html=timeline({forecastReady:false});expect(html).toContain('MID-Prognosehinweise sind ohne Wetterprognose nicht bestimmbar.');expect(html).not.toContain('Keine laufenden oder erwarteten');
 });
 it('does not present an incompletely queried empty source as no warning events',()=>{
  const html=timeline({provider:'DWD · Abruf unvollständig'});expect(html).toContain('Warnstatus nicht bestimmbar');expect(html).not.toContain('Keine laufenden oder erwarteten');
 });
 it('retains the qualified empty-event message when both sources are available',()=>{
  expect(timeline({forecastReady:true})).toContain('Keine laufenden oder erwarteten warnwürdigen Ereignisse.');
 });
 it('renders the warning navigation target even with no weather and an active weather loader',()=>{
  const conditional=find(n=>ts.isConditionalExpression(n)&&n.condition.getText(source)==="activeNavSection==='favorites'");
  const renderDashboardModule=vi.fn(()=>React.createElement('span',null,'Official warning module'));
  const node=runInNewContext(compile('('+conditional.getText(source)+')'),{React,activeNavSection:'warnings',w:null,loading:true,renderDashboardModule});
  const html=renderToStaticMarkup(node);expect(html).toContain('id="mid-section-warnings"');expect(html).toContain('Official warning module');expect(renderDashboardModule).toHaveBeenCalledExactlyOnceWith('warnings');
 });
});
