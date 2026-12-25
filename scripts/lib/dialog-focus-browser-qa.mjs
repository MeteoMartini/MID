import {probeBrowserStartup,browserStartDiagnostics} from './browser-start-diagnostics.mjs';
import {callCdpFunction} from './cdp-call-function.mjs';
import {runSettingsReflowQa,runSettingsTouchTargetQa} from './settings-reflow-browser-qa.mjs';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {access,mkdtemp,mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {localCdpEndpoint} from '../local-cdp-endpoint.mjs';

const settingsFocusExpectation=process.env.MID_SETTINGS_FOCUS_EXPECTATION??'restored';
assert(['restored','missing'].includes(settingsFocusExpectation),'Unknown settings focus expectation');
const settingsFocusBaseline=process.env.MID_SETTINGS_FOCUS_BASELINE;
assert(!settingsFocusBaseline||settingsFocusExpectation==='missing','An old hook may only characterize the failing baseline, never qualify the product');
const artifactDirectory=process.env.MID_DIALOG_QA_ARTIFACT_DIR;
const gitBlob=source=>createHash('sha1').update('blob '+Buffer.byteLength(source)+'\0').update(source).digest('hex');

/**
 * Extract the real consumer functions AND their App call sites. Copying their
 * handlers into a small lookalike would miss batching/unmount/ref-wiring bugs.
 * Only unrelated data services and Settings content leaves are substituted;
 * the shared focus hook, navigation lifecycle, shell and CSS remain production.
 */
function settingsConsumerEntry(app){
 const section=(start,end)=>{
  const first=app.indexOf(start),last=app.indexOf(end,first+start.length);
  assert(first>=0&&last>first&&app.indexOf(start,first+start.length)===-1,'Unique App source boundaries: '+start);
  return app.slice(first,last);
 };
 const line=prefix=>{
  const matches=app.split('\n').map(value=>value.trim()).filter(value=>value.startsWith(prefix));
  assert.equal(matches.length,1,'Unique App source line: '+prefix);
  return matches[0];
 };
 const icons=app.split('\n').filter(value=>value.startsWith('import {')&&value.includes("from 'lucide-react'"));
 assert.equal(icons.length,1,'Production icon import');
 const actualFunctions=[
  section('function SettingsManager(','function Header('),
  section('function Header(','function cardinalDirection('),
  section('function DashboardSectionNavigation(','function eventCenterDateLabel('),
  section('function primaryNavigationAreaForSection(','function readStoredDashboardSection('),
  section('function revealWithinScrollContainer(','let favoriteIdFallbackCounter='),
  section('const DASHBOARD_NAV_GROUPS:','function DashboardSectionNavigation('),
  ...['const SVG_CURRENT_COLOR=','const LIGHT_LOGO_PATH=','const DARK_LOGO_PATH=','const DEFAULT_FORECAST_DISPLAY_SETTINGS:',
   'const FORECAST_COCKPIT_MODULES:','const MODERN_FORECAST_MODULES:',
   'const LAST_PRIMARY_NAVIGATION_AREA_KEY=','function persistLastPrimaryNavigationArea(',
   'function favoriteLabel(','function resolveBrandLogoVariant(','function brandLogoPathForVariant(',
   'function systemPrefersDark('].map(line)
 ].join('\n');
 return `import React,{Suspense,useState,useRef,useEffect,useLayoutEffect,useMemo} from 'react';
import {createRoot} from 'react-dom/client';import {createPortal,flushSync} from 'react-dom';
import {useAppLayerFocus,AppPortalFullscreen} from './src/AppPortalPopover';
import {useTransientNavigationDrawer} from './src/useTransientNavigationDrawer';
import {useBottomNavigationAnchor} from './src/useBottomNavigationAnchor';
import {mayWarmMapDuringIdle} from './src/mapIdlePreload';
import {DASHBOARD_MODULE_DEFINITIONS,defaultDashboardModuleSettings} from './src/dashboardModules';
import {MID_VERSION as VERSION} from './src/version';
import {ExperienceSettings} from './src/design-recoding/ExperienceSettings';
import settingsStyles from './src/design-recoding/Settings.module.css';
import overlayStyles from './src/design-recoding/Overlays.module.css';
${icons[0]}
// Services and content leaves are outside this consumer-focus integration.
const noop=()=>{},warmCompositePanel=noop,searchLocations=async()=>{throw Error('Focus QA must not request weather/location data')};
const matchingStoredFavorite=()=>undefined,favoriteLocation=value=>value;
const PwaInstallButton=()=>null,EventCenterHeaderButton=()=>null,FavoriteQuickStrip=()=>null;
const ContentLeaf=()=> <p data-qa-settings-leaf>Inhalt außerhalb dieser Fokusprüfung.</p>;
const DashboardModuleSettingsPanel=ContentLeaf,FavoritesManager=ContentLeaf,PushSettingsPanel=ContentLeaf,
 DataConnectionDiagnostics=ContentLeaf,WeatherTwinSettingsPanel=ContentLeaf,DeviceSyncSettings=ContentLeaf,
 ICloudBackupSettings=ContentLeaf,AppleWidgetSettings=ContentLeaf,SystemUpdateManager=ContentLeaf,ImprintContent=ContentLeaf;
const MidDisclosure=({summary,children})=><details><summary>{summary}</summary>{children}</details>;
const displayTimeLabel=mode=>mode,EVENT_CENTER_OPEN_EVENT='mid:qa:unused-event-center';
${actualFunctions}
function SettingsConsumerFixture(){
 const settingsTriggerRef=useRef(null);
 const [locationSearchOpen,setLocationSearchOpen]=useState(false),[settingsOpen,setSettingsOpen]=useState(false),
  [settingsSection,setSettingsSection]=useState('view'),[sectionNavOpen,setSectionNavOpen]=useTransientNavigationDrawer(),
  [headerVersion,setHeaderVersion]=useState(0),[companionOpen,setCompanionOpen]=useState(false),[nestedLauncher,setNestedLauncher]=useState(true),
  [loc,setLoc]=useState({id:1,name:'QA-Ort',latitude:48,longitude:11}),[favorites,setFavorites]=useState([]),
  [themeMode,setThemeMode]=useState('light'),[layoutMode,setLayoutMode]=useState('standard'),
  [brandLogoVariant,setBrandLogoVariant]=useState('auto'),[unit,setUnit]=useState('kn'),
  [timeDisplayMode,setTimeDisplayMode]=useState('local'),[favoriteStripMode,setFavoriteStripMode]=useState('hidden'),
  [uiDensityPreference,setUiDensityPreference]=useState('auto'),[locationTracking,setLocationTracking]=useState(false),
  [trackedPushRules,setTrackedPushRules]=useState({}),[pushNotificationInterval,setPushNotificationInterval]=useState(30),
  [pushPrecipitationAlert,setPushPrecipitationAlert]=useState({}),[modelChangeSettings,setModelChangeSettings]=useState({}),
  [radarDisplaySettings,setRadarDisplaySettings]=useState({showProbabilityTimeline:true}),
  [forecastDisplaySettings,setForecastDisplaySettings]=useState(DEFAULT_FORECAST_DISPLAY_SETTINGS),
  [localHazardDisplaySettings,setLocalHazardDisplaySettings]=useState({showThunderAndFlashFlood:true}),
  [pollenDisplaySettings,setPollenDisplaySettings]=useState({showPollenForecast:true}),
  [dashboardModuleSettings,updateDashboardModuleSettings]=useState(defaultDashboardModuleSettings);
 const trackedLocation=null,locationSelectionSource='manual',loading=false,reloadDashboardAndEvents=noop,locate=noop,
  navigateToDashboardSection=noop,currentFavorite=null,activeNavSection='current',w=null,showSelectedPlace=false,
  navigationMode='bottom-tabs',bottomBarBehavior='fixed',modernForecastHorizon='7d',resolvedUiDensity='compact',
  brandLogoPath=brandLogoPathForVariant(resolveBrandLogoVariant(brandLogoVariant,themeMode==='dark'));
 ${line('useEffect(()=>{const openDashboardSettings=')}
 useEffect(()=>{document.documentElement.dataset.theme=themeMode},[themeMode]);
 window.settingsQa={
  close:()=>flushSync(()=>setSettingsOpen(false)),
  theme:theme=>flushSync(()=>setThemeMode(theme)),
  replaceHeader:()=>flushSync(()=>setHeaderVersion(value=>value+1)),
  nextLayer:()=>{flushSync(()=>setSettingsOpen(false));flushSync(()=>setCompanionOpen(true))},
  parent:()=>flushSync(()=>{setNestedLauncher(true);setCompanionOpen(true)})
 };
 return <>${line('return <div className={`app${showSelectedPlace').replace(/^return /,'')}
  <React.Fragment key={headerVersion}>${line('<Header searchOpen={locationSearchOpen}')}</React.Fragment>
  ${line('{loc?<DashboardSectionNavigation searchOpen={locationSearchOpen}')}
  <main><button type="button" id="settings-qa-outside">Bewusst gewähltes anderes Ziel</button><div aria-hidden="true" style={{height:1800}}/></main>
  ${line('<SettingsManager open={settingsOpen}')}
 </div><AppPortalFullscreen open={companionOpen} onClose={()=>setCompanionOpen(false)} ariaLabel="QA überlebende Ebene" className="qa-sheet">
  <button type="button" id="settings-qa-companion-first" data-mid-autofocus>Überlebendes Dialogziel</button>
  {nestedLauncher&&<button type="button" id="settings-qa-nested-launcher" onClick={()=>{setNestedLauncher(false);window.dispatchEvent(new CustomEvent('mid:open-settings',{detail:{section:'view'}}))}}>Einstellungen öffnen</button>}
 </AppPortalFullscreen></>;
}
createRoot(document.getElementById('root')).render(<SettingsConsumerFixture/>);`;
}
let chromePath;for(const p of [process.env.CHROMIUM_PATH,'/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser','/repl/tools/bin/chromium'].filter(Boolean)){try{await access(p);chromePath=p;break}catch{}}
// The existing Draft preflight intentionally sets CI/GITHUB_ACTIONS=false but retains
// the actual GitHub run identity. Never allow a missing browser in a runner.
const browserRequired=process.env.GITHUB_ACTIONS==='true'||Boolean(process.env.GITHUB_RUN_ID)||Boolean(process.env.CI&&process.env.CI!=='false')||process.env.MID_BROWSER_QA==='1';
export const browserQaExecuted=Boolean(chromePath);
if(!chromePath){
 if(browserRequired)throw new Error('MID dialog regression requires Chromium in CI; no browser evidence without it');
 console.log('SKIP MID dialog browser QA: local Chromium missing; no browser evidence');
}else{
const temp=await mkdtemp(join(tmpdir(),'mid-dialog-ui-')),pending=new Map(),errors=[];let server,chrome,socket,sessionId,seq=0;
const settingsEvidence={startedAt:new Date().toISOString(),expectation:settingsFocusExpectation,design:'next',result:'RUNNING',checks:[],screenshots:[],scope:'Extracted production React App consumers, App wiring, shared hook and presentation CSS; unrelated services/content leaves substituted. Chromium viewport emulation, no physical-device, WebKit, native or VoiceOver claim.'};
let startup;
const wait=async(check,label,timeoutMs=12000)=>{const end=Date.now()+timeoutMs;while(Date.now()<end){startup?.assertRunning();if(await check())return;await new Promise(r=>setTimeout(r,80))}throw new Error('Timeout: '+label+(label==='Chromium'?' · '+startup?.describe():''))};
const cdp=(method,params={},session=sessionId)=>new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(new Error('CDP timeout: '+method))},12000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params,...(session?{sessionId:session}:{})}))});
const evaluate=async expression=>{const p=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(p.result.exceptionDetails)throw new Error(JSON.stringify(p.result.exceptionDetails));return p.result.result?.value};
const call=(declaration,...values)=>callCdpFunction(cdp,declaration,values);

/** Production React portal integration fixture; no remote weather requests or physical-device claim. */
const entry=`import React,{useState,useRef,useLayoutEffect} from 'react';import{createRoot}from'react-dom/client';import{flushSync}from'react-dom';import{AppPortalPopover,AppPortalFullscreen,AppPortalPointTooltip}from'./src/AppPortalPopover';import{appLayerFocusEligibleElement}from'./src/appLayerFocusEligibility';import{AppInfoHint}from'./src/AppInfoPopover';
window.focusPolicy=id=>appLayerFocusEligibleElement(document.getElementById(id));
function Fixture(){const [point,setPoint]=useState({open:false,mount:true,ms:0});window.setPoint=(open,ms=0,mount=true,firstEscape=false)=>flushSync(()=>setPoint({open,ms,mount,firstEscape}));useLayoutEffect(()=>{if(point.open&&point.firstEscape)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}))},[point]);const closePoint=()=>{window.pointCloseCount=(window.pointCloseCount||0)+1;setPoint(p=>({...p,open:false}))};const [open,setOpen]=useState(false),[inner,setInner]=useState(false),[which,setWhich]=useState('a'),[anchorVersion,setAnchorVersion]=useState(0),[nestedTriggerVisible,setNestedTriggerVisible]=useState(true);window.replaceNestedTrigger=visible=>flushSync(()=>setNestedTriggerVisible(visible));window.replaceAnchor=version=>flushSync(()=>setAnchorVersion(version));const a=useRef(null),b=useRef(null);const close=()=>{setInner(false);setOpen(false)};window.switchDialog=()=>{flushSync(close);b.current.focus();flushSync(()=>{setWhich('b');setOpen(true)})};return <>{point.mount&&<AppPortalPointTooltip open={point.open} onClose={closePoint} x={160} y={80} ariaLabel="Point QA" autoDismissMs={point.ms}>Point value</AppPortalPointTooltip>}{anchorVersion!==-1&&<button key={anchorVersion} id="trigger-a" ref={a} style={anchorVersion>0?{position:'fixed',left:520+anchorVersion*20,top:100+anchorVersion*20,width:60,height:44}:undefined} onClick={()=>{setWhich('a');setOpen(true)}}>A</button>}<button id="trigger-b" ref={b} onClick={()=>{setWhich('b');setOpen(true)}}>B</button><button id="outside">Outside</button><AppInfoHint label="MID QA long info" touchTargetSize={44}><strong>Methodik</strong>{Array.from({length:18},(_,i)=><p key={i} data-qa-last={i===17?"yes":undefined}>Synthetischer Fachtext ohne Wetterdaten. Modelllauf, Gültigkeit und Unsicherheit bleiben getrennt.</p>)}</AppInfoHint><AppInfoHint label="MID QA explicit close" showClose><p>Explizite Schließen-Aktion</p></AppInfoHint><AppInfoHint label="MID QA opt out" showClose={false}><p>Expliziter Test des unveränderten Opt-out-Vertrags</p></AppInfoHint><AppPortalPopover anchorRef={which==='a'?a:b} open={open} onClose={close} role="dialog" id="outer" ariaLabel="MID QA dialog"><div data-mid-autofocus>not focusable</div><h2 id="start" tabIndex={-1} data-mid-autofocus>Dialog</h2><button id="first">First</button><button id="disabled" disabled>Disabled</button><fieldset disabled><button id="fieldset-disabled">Disabled descendant</button></fieldset><div aria-hidden="true"><button id="hidden">Hidden</button></div>{nestedTriggerVisible&&<button id="nested" onClick={()=>setInner(true)}>Nested</button>}<button id="last">Last</button><AppPortalFullscreen open={inner} onClose={()=>setInner(false)} className="qa-sheet"><div id="inner-scroll" style={{height:150,overflow:'auto'}}><button id="inner-first" data-mid-autofocus>Inner first</button><div style={{height:500}}/><button id="inner-last">Inner last</button></div></AppPortalFullscreen></AppPortalPopover></>}
createRoot(document.getElementById('root')).render(<Fixture/>);`;
try{
 if(artifactDirectory)await mkdir(artifactDirectory,{recursive:true});
 const appSource=await readFile('src/App.tsx','utf8'),portalSource=await readFile(settingsFocusBaseline??'src/AppPortalPopover.tsx','utf8');
 const settingsEntry=settingsConsumerEntry(appSource);
 // A supplied old source is used only for the explicit non-passing before run.
 // No hook mock or replacement focus algorithm is involved in either build.
 const settingsPlugins=settingsFocusBaseline?[{name:'verified-settings-focus-baseline',setup(builder){
  builder.onLoad({filter:/[/\\]AppPortalPopover\.tsx$/},args=>({contents:portalSource,loader:'tsx',resolveDir:join(args.path,'..')}));
 }}]:[];
 await build({stdin:{contents:entry,loader:'tsx',resolveDir:process.cwd()},bundle:true,platform:'browser',format:'esm',outfile:join(temp,'fixture.js'),jsx:'automatic',logLevel:'silent'});
 await build({stdin:{contents:settingsEntry,loader:'tsx',resolveDir:process.cwd()},bundle:true,platform:'browser',format:'esm',outfile:join(temp,'settings.js'),jsx:'automatic',plugins:settingsPlugins,logLevel:'silent'});
 const js=await readFile(join(temp,'fixture.js')),settingsJs=await readFile(join(temp,'settings.js')),settingsCss=await readFile(join(temp,'settings.css')),css=await readFile('src/midPresentation.css');
 const logos=new Map();
 for(const variant of ['light','dark'])for(const shape of ['compact','horizontal']){
  const name='mid-logo-'+variant+'-'+shape+'.png';logos.set('/'+name,await readFile('public/'+name));
 }
 settingsEvidence.sources={appBlob:gitBlob(appSource),hookBlob:gitBlob(portalSource),presentationCssBlob:gitBlob(css),experienceComponentBlob:gitBlob(await readFile('src/design-recoding/ExperienceSettings.tsx')),experienceModuleCssBlob:gitBlob(await readFile('src/design-recoding/ExperienceSettings.module.css')),settingsModuleCssBlob:gitBlob(await readFile('src/design-recoding/Settings.module.css')),settingsEmittedCssBlob:gitBlob(settingsCss),consumerEntryBlob:gitBlob(settingsEntry),qaFileBlob:gitBlob(await readFile(new URL(import.meta.url))),settingsReflowHelperBlob:gitBlob(await readFile(new URL('./settings-reflow-browser-qa.mjs',import.meta.url))),lockfileBlob:gitBlob(await readFile('package-lock.json')),baselineOverride:Boolean(settingsFocusBaseline)};
 settingsEvidence.runtime={node:process.version,...Object.fromEntries(await Promise.all(['react','react-dom','esbuild','lucide-react'].map(async name=>[name,JSON.parse(await readFile('node_modules/'+name+'/package.json','utf8')).version])))};
 console.log('MID settings consumer sources '+JSON.stringify({...settingsEvidence.sources,expectation:settingsFocusExpectation}));
 server=createServer((req,res)=>{
  if(req.url==='/fixture.js'||req.url==='/settings.js'){res.setHeader('Content-Type','text/javascript');res.end(req.url==='/fixture.js'?js:settingsJs)}
  else if(req.url==='/presentation.css'){res.setHeader('Content-Type','text/css; charset=utf-8');res.end(css)}
  else if(req.url==='/settings.css'){res.setHeader('Content-Type','text/css; charset=utf-8');res.end(settingsCss)}
  else if(logos.has(req.url)){res.setHeader('Content-Type','image/png');res.end(logos.get(req.url))}
  else if(req.url==='/'||req.url==='/settings'){
   res.setHeader('Content-Type','text/html; charset=utf-8');
   const settings=req.url==='/settings';
   res.end('<!doctype html><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/presentation.css">'+(settings?'<link rel="stylesheet" href="/settings.css">':'')+'<style>.qa-sheet{position:fixed;inset:0;z-index:100000;background:Canvas;padding:12px}'+(settings?'':'#outer{box-sizing:border-box;max-height:var(--mid-popover-viewport-max-height);overflow:auto}button{min-height:44px}')+'</style><div id="root"></div><script type="module" src="/'+(settings?'settings':'fixture')+'.js"></script>')
  }else{res.statusCode=404;res.end()}
 });await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 let debugPort,info;const chromeStartupFailures=[];
 // Same bounded cold-start budget as Search/Mountain/Push; UI/CDP waits stay 12s.
 for(let attempt=1;attempt<=2;attempt++){
  const profile=join(temp,`profile-${attempt}`);
  chrome=spawn(chromePath,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe']});
  startup=browserStartDiagnostics(chrome);
  const stages={};let lastStatus=null;
  try{
   await wait(async()=>{
    const probe=await probeBrowserStartup(join(profile,'DevToolsActivePort'));
    stages[probe.stage]=(stages[probe.stage]??0)+1;
    if(probe.stage==='VERSION_HTTP_ERROR')lastStatus=probe.status;
    if(probe.stage!=='READY')return false;
    debugPort=probe.port;info=probe.info;return true;
   },'Chromium',45000);
   if(chromeStartupFailures.length)console.warn('Dialog Chromium startup recovered: '+chromeStartupFailures.join(' | '));
   break;
  }catch(error){
   chromeStartupFailures.push(`Versuch ${attempt}: ${error.message} · ${JSON.stringify({stages,lastStatus})}`);
   if(chrome?.pid&&chrome.exitCode===null&&chrome.signalCode===null){
    const closed=once(chrome,'close');chrome.kill('SIGTERM');
    const deadline=setTimeout(()=>chrome.kill('SIGKILL'),2000);deadline.unref();
    try{await closed}finally{clearTimeout(deadline)}
   }
   await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100});
   if(attempt===2)throw new Error(`Isolierter Chromium-Start zweimal fehlgeschlagen (jeweils 45s, keine UI-Assertion übersprungen): ${chromeStartupFailures.join(' | ')}`);
  }
 }
 settingsEvidence.browser=info.Browser;
 socket=new WebSocket(localCdpEndpoint(info.webSocketDebuggerUrl,debugPort));socket.addEventListener('message',event=>{const p=JSON.parse(String(event.data));if(p.id){const q=pending.get(p.id);if(!q)return;clearTimeout(q.timer);pending.delete(p.id);p.error?q.reject(new Error(p.error.message)):q.resolve(p)}else if(p.method==='Runtime.exceptionThrown')errors.push(p.params.exceptionDetails)});await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true})});
 const target=await cdp('Target.createTarget',{url:'about:blank'},null),attached=await cdp('Target.attachToTarget',{targetId:target.result.targetId,flatten:true},null);sessionId=attached.result.sessionId;await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});

 // Diagnostics are observation only: the existing 12s focus deadline and all assertions stay unchanged.
 const focus=async id=>{try{await wait(()=>evaluate('document.activeElement?.id==='+JSON.stringify(id)),'focus '+id)}catch(error){
  try{const state=await evaluate("(()=>({active:document.activeElement?.id??null,outer:Boolean(document.getElementById('outer')),inner:Boolean(document.getElementById('inner-first')),outerScroll:document.getElementById('outer')?.scrollTop??null,innerScroll:document.getElementById('inner-scroll')?.scrollTop??null,trace:window.__midDialogQaTrace??[]}))()");
   console.error('MID dialog focus state',JSON.stringify({expected:id,...state}));
  }catch(diagnosticError){console.error('MID dialog focus diagnostics unavailable',String(diagnosticError))}
  throw error
 }};
 const click=async id=>{await call("function(id){const e=document.getElementById(id);e.focus();e.click();return true}",id)};
 const key=async (key,shift=false)=>{const code={Tab:9,Enter:13,Escape:27,' ':32}[key];assert(code,'Supported QA key');const text=key==='Enter'?'\r':key===' '?' ':undefined;for(const type of ['keyDown','keyUp'])await cdp('Input.dispatchKeyEvent',{type,key,code:key===' '?'Space':key,windowsVirtualKeyCode:code,nativeVirtualKeyCode:code,modifiers:shift?8:0,...(text!==undefined&&type==='keyDown'?{text,unmodifiedText:text}:{})})};

 // Real App consumers share this browser process and the exact presentation CSS.
 // In particular, neither transient settings opener is re-focused or replaced
 // by a stable synthetic button before React unmounts it.
 const settle=()=>evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))');
 const settingsState=()=>evaluate("(()=>{const a=document.activeElement,d=document.querySelector('.settings-dialog');return {active:{tag:a?.tagName,id:a?.id,className:a?.className,label:a?.getAttribute('aria-label')},dialog:Boolean(d),inside:Boolean(d?.contains(a)),drawer:Boolean(document.querySelector('.dashboard-section-drawer')),search:Boolean(document.querySelector('.search>section'))}})()");
 const recordSettings=async(name,detail={})=>{settingsEvidence.checks.push({name,...detail,state:await settingsState()})};
 const settingsScreenshot=async name=>{
  if(!artifactDirectory)return;
  const screenshot=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
  await writeFile(join(artifactDirectory,name+'.png'),Buffer.from(screenshot.result.data,'base64'));
  settingsEvidence.screenshots.push(name+'.png');
 };
 const settingsFocus=async(selector,label)=>{
  try{await wait(()=>call('function(selector){return document.activeElement?.matches(selector)===true}',selector),label)}
  catch(error){console.error('MID Settings focus state',JSON.stringify({expected:selector,...await settingsState()}));throw error}
 };
 const activate=async selector=>{
  await call("function(selector){const e=document.querySelector(selector);if(!e)throw Error('Missing real consumer control '+selector);e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});return true}",selector);
  await settle();
  const point=await call("function(selector){const e=document.querySelector(selector),r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,hit=document.elementFromPoint(x,y);return {x,y,visible:r.width>0&&r.height>0&&x>=0&&y>=0&&x<innerWidth&&y<innerHeight,hit:e===hit||e.contains(hit),enabled:!e.matches(':disabled')}}",selector);
  assert(point.visible&&point.hit&&point.enabled,'Real pointer target '+selector+' '+JSON.stringify(point));
  for(const type of ['mousePressed','mouseReleased'])await cdp('Input.dispatchMouseEvent',{type,x:point.x,y:point.y,button:'left',clickCount:1});
 };
 const loadSettings=async(width,height,theme,design='next')=>{
  await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<1025});
  await cdp('Page.navigate',{url:url+'settings'});
  await wait(()=>evaluate("Boolean(window.settingsQa&&document.querySelector('.settings-button'))"),'App consumer mount');
  const documentEncoding=await evaluate('document.characterSet');
  assert.equal(documentEncoding,'UTF-8','Settings fixture preserves production document encoding');
  settingsEvidence.runtime.fixtureDocumentEncoding=documentEncoding;
  await call('function(theme){window.settingsQa.theme(theme);return true}',theme);
  await call('function(design){document.documentElement.dataset.midDesign=design;return true}',design);
  await settle();
 };
 const readySettings=async section=>{
  try{await wait(()=>call("function(section){const d=document.querySelector('.settings-dialog');return Boolean(d&&d.contains(document.activeElement)&&d.querySelector('.settings-nav button[aria-current=page]')?.dataset.settingsSection===section&&!d.querySelector('.settings-content-loading'))}",section),'actual Settings '+section+' mounted and focused')}
  catch(error){console.error('MID Settings mount state',JSON.stringify({expectedSection:section,...await settingsState()}));throw error}
  const state=await settingsState();
  assert.equal(state.drawer,false,'Transient navigation drawer unmounted on settings handoff');
  assert.equal(state.search,false,'Transient search results unmounted on settings handoff');
  const bounds=await evaluate("(()=>{const d=document.querySelector('.settings-dialog'),c=d.querySelector('[aria-label=\"Einstellungen schließen\"]'),r=d.getBoundingClientRect(),q=c.getBoundingClientRect(),hit=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return {modal:d.getAttribute('aria-modal')==='true',named:document.getElementById(d.getAttribute('aria-labelledby'))?.textContent==='Einstellungen',fit:r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,closeVisible:q.left>=r.left-1&&q.right<=r.right+1&&q.top>=r.top-1&&q.bottom<=r.bottom+1,closeHit:hit===c||c.contains(hit)}})()");
   if(Object.values(bounds).some(value=>value!==true)){
    const geometry=await evaluate("(()=>({viewport:{width:innerWidth,height:innerHeight,scale:visualViewport?.scale},elements:['.settings-backdrop','.settings-dialog','.settings-layout','.settings-nav','.settings-content'].map(selector=>{const e=document.querySelector(selector),r=e.getBoundingClientRect(),s=getComputedStyle(e);return {selector,rect:{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height},position:s.position,width:s.width,height:s.height,maxHeight:s.maxHeight,padding:s.padding,boxSizing:s.boxSizing,overflow:s.overflow}})}))()");
    settingsEvidence.checks.push({name:'settings-shell-failure',section,bounds,geometry});
    console.error('MID Settings shell failure '+JSON.stringify({section,bounds,geometry}));
    await settingsScreenshot('settings-shell-failure-'+geometry.viewport.width+'x'+geometry.viewport.height+'-'+section);
   }
   assert.deepEqual(bounds,{modal:true,named:true,fit:true,closeVisible:true,closeHit:true},'Actual settings shell, accessible name and production CSS geometry');
  settingsEvidence.checks.push({name:'settings-shell-'+section,viewport:await evaluate('[innerWidth,innerHeight]'),bounds});
 };
 const openTransientSettings=async route=>{
  if(route==='search-favorites'){
   await activate('.search input');
   await wait(()=>evaluate("Boolean(document.querySelector('.search-manage-favorites'))"),'real search results');
   await activate('.search-manage-favorites');
   await readySettings('favorites');
  }else{
   await activate('[data-mid-telemetry-section="more"]');
   await wait(()=>evaluate("Boolean(document.querySelector('.dashboard-section-drawer')?.contains(document.activeElement))"),'real navigation drawer focus');
   await activate(route==='drawer-view'?'.modern-more-quick-actions button':'.dashboard-section-drawer .dashboard-section-config');
   await readySettings(route==='drawer-view'?'view':'navigation');
  }
 };
 const closeSettings=async method=>{
  if(method==='escape')await key('Escape');
  else await activate('.settings-titlebar [aria-label="Einstellungen schließen"]');
  await wait(()=>evaluate("!document.querySelector('.settings-dialog')"),'actual Settings closed');
  await settle();
 };
  if(settingsFocusExpectation==='restored'){
   const settingsQa={call,wait,settle,loadSettings,readySettings,activate,key,closeSettings,settingsFocus,screenshot:settingsScreenshot,evidence:settingsEvidence};
   await runSettingsTouchTargetQa(settingsQa);
   await runSettingsReflowQa(settingsQa);
  }
  const settingsProfiles=settingsFocusExpectation==='missing'?[[320,740,'light']]:
  [[320,740],[390,844],[844,390],[768,1024],[1024,768],[1440,1000]].flatMap(([width,height])=>['light','dark'].map(theme=>[width,height,theme]));
 for(const [width,height,theme] of settingsProfiles){
  await loadSettings(width,height,theme);
  for(const [route,method] of [['drawer-view','button'],['drawer-navigation','escape'],['search-favorites','button']]){
   await openTransientSettings(route);
   if(route==='drawer-view')await settingsScreenshot('settings-'+width+'x'+height+'-'+theme+'-open');
   await closeSettings(method);
   if(settingsFocusExpectation==='missing'){
    const state=await settingsState();
    assert.equal(state.active.tag,'BODY','The unmodified baseline must actually reproduce lost focus for '+route);
    await recordSettings('baseline-'+route,{width,height,theme,method});
    await settingsScreenshot('baseline-'+route+'-closed');
    console.log('MID Settings baseline defect OBSERVED '+route+' '+JSON.stringify(state));
   }else{
    await settingsFocus('.settings-button','logical header destination after '+route);
    await recordSettings(route,{width,height,theme,method});
   }
  }
  if(settingsFocusExpectation==='missing'){
   assert.deepEqual(errors,[],'No harness/browser exceptions may masquerade as the baseline defect');
   throw new Error('EXPECTED_BASELINE_DEFECT_OBSERVED: all three real transient settings routes left focus on BODY; this is intentionally NOT a passing product gate');
  }
  // The permanent header opener continues to work through actual keyboard input.
  await call("function(){document.querySelector('.settings-button').focus();return true}");
  await key('Enter');await readySettings('view');
  await key('Tab');assert.equal((await settingsState()).inside,true,'Tab remains in actual Settings');
  await key('Tab',true);assert.equal((await settingsState()).inside,true,'Shift+Tab remains in actual Settings');
  await closeSettings('escape');await settingsFocus('.settings-button','direct permanent header opener');
  await recordSettings('direct-keyboard',{width,height,theme});
  console.log('MID actual App settings focus QA '+width+'x'+height+' '+theme+': More/Settings, More/Navigation, Search/Favorites, direct keyboard open, close/escape, production CSS and focus return PASS');
 }

 // The mobile Next header deliberately scrolls with the page. A fallback that
 // owns focus but leaves its control offscreen does not complete this workflow.
 await loadSettings(844,390,'light','next');
 await call('function(){window.scrollTo({top:500,behavior:"instant"});return true}');
 await settle();
 const scrolledOrigin=await evaluate("(()=>{const e=document.querySelector('.settings-button'),r=e.getBoundingClientRect();return {scrollY,headerPosition:getComputedStyle(e.closest('header')).position,top:r.top,bottom:r.bottom}})()");
 assert(scrolledOrigin.scrollY>=480&&scrolledOrigin.bottom<0,'Actual scrolled mobile landscape workflow '+JSON.stringify(scrolledOrigin));
 await openTransientSettings('drawer-view');await closeSettings('escape');
 await settingsFocus('.settings-button','scrolled workflow logical destination');
 const scrolledDestination=await evaluate("(()=>{const e=document.activeElement,r=e.getBoundingClientRect();return {scrollY,tag:e.tagName,className:e.className,top:r.top,bottom:r.bottom,left:r.left,right:r.right,visible:r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&r.right<=innerWidth}})()");
 settingsEvidence.checks.push({name:'scrolled-mobile-landscape-fallback',design:'next',viewport:[844,390],origin:scrolledOrigin,destination:scrolledDestination});
 await settingsScreenshot('settings-next-landscape-scrolled-return');
 assert.equal(scrolledDestination.visible,true,'Logical fallback must be visible after closing Settings from a scrolled Next/mobile page: '+JSON.stringify(scrolledDestination));

 // Guards exercise the shared hook with the real Settings owner ref. They do
 // not turn BODY into a global focus destination or obscure intentional focus.
 await loadSettings(320,740,'light');
 await openTransientSettings('drawer-view');
 await call("function(){document.getElementById('settings-qa-outside').focus();return true}");
 await key('Escape');await settle();
 await settingsFocus('#settings-qa-outside','intentional outside focus before close');
 assert.equal((await settingsState()).dialog,false,'Outside-focused Settings really closed');
 await recordSettings('intentional-outside-before-close');

 await openTransientSettings('search-favorites');
 await call("function(){window.settingsQa.close();document.getElementById('settings-qa-outside').focus();return true}");
 await settle();await settingsFocus('#settings-qa-outside','outside focus after cleanup before queued restoration');
 await recordSettings('intentional-outside-after-cleanup');

 await call("function(){document.getElementById('settings-qa-outside').focus();window.dispatchEvent(new CustomEvent('mid:open-settings',{detail:{section:'view'}}));return true}");
 await readySettings('view');await closeSettings('escape');
 await settingsFocus('#settings-qa-outside','valid original focus takes precedence over owner fallback');
 await recordSettings('original-focus-priority');

 await openTransientSettings('drawer-view');
 assert.equal(await call("function(){const old=document.querySelector('.settings-button');window.settingsQa.replaceHeader();return !old.isConnected&&document.querySelector('.settings-button')!==old}"),true,'Header target genuinely replaced while Settings remains open');
 await closeSettings('escape');await settingsFocus('.settings-button','live owner ref after Header replacement');
 await recordSettings('live-ref-replacement');

 await openTransientSettings('drawer-view');
 await call('function(){window.settingsQa.nextLayer();return true}');
 await settingsFocus('#settings-qa-companion-first','newer layer wins queued owner restoration');
 await settle();await settingsFocus('#settings-qa-companion-first','newer layer retains focus after restoration frames');
 assert.equal((await settingsState()).dialog,false,'Predecessor Settings unmounted during layer switch');
 await recordSettings('newer-layer-priority');
 await key('Escape');await settle();

 await call('function(){window.settingsQa.parent();return true}');
 await settingsFocus('#settings-qa-companion-first','surviving parent initial focus');
 await activate('#settings-qa-nested-launcher');
 await wait(()=>evaluate("Boolean(document.querySelector('.settings-dialog')?.contains(document.activeElement))"),'nested real Settings focus');
 assert.equal(await evaluate("Boolean(document.getElementById('settings-qa-nested-launcher'))"),false,'Nested opener genuinely removed');
 await key('Escape');await settle();
 await settingsFocus('#settings-qa-companion-first','surviving parent takes precedence over app fallback');
 await recordSettings('surviving-parent-priority');
 await key('Escape');await settle();

 for(const unavailable of ['hidden','disabled','inert','removed']){
  await loadSettings(320,740,'light');await openTransientSettings('drawer-view');
  await call("function(reason){const e=document.querySelector('.settings-button');if(reason==='removed')e.remove();else if(reason==='disabled')e.disabled=true;else e.setAttribute(reason,'');return true}",unavailable);
  await closeSettings('escape');
  assert.equal((await settingsState()).active.tag,'BODY','An unavailable fallback ('+unavailable+') must not redirect focus to an unrelated target');
  await recordSettings('unavailable-fallback-'+unavailable);
 }
 console.log('MID Settings fallback guards PASS: intentional/late outside focus, original focus priority, current ref, newer layer, surviving parent, hidden/disabled/inert/disconnected destinations');

 for(const [width,height] of [[320,740],[390,844],[844,390],[768,1024],[1024,768],[1440,1000]])for(const theme of ['light','dark']){
  await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<1025});
  await cdp('Page.navigate',{url});await wait(()=>evaluate("Boolean(document.getElementById('trigger-a'))"),'React mount');
  await call("function(theme){document.documentElement.dataset.theme=theme;return true}",theme);
  await evaluate("(()=>{const trace=[];window.__midDialogQaTrace=trace;for(const type of ['focusin','focusout','scroll','click','keydown'])document.addEventListener(type,event=>{const target=event.target;trace.push({type,at:Math.round(performance.now()),target:target===document?'document':target?.id||target?.nodeName||null,active:document.activeElement?.id??null,outer:Boolean(document.getElementById('outer')),inner:Boolean(document.getElementById('inner-first')),outerScroll:document.getElementById('outer')?.scrollTop??null,innerScroll:document.getElementById('inner-scroll')?.scrollTop??null,key:type==='keydown'?event.key:undefined});if(trace.length>64)trace.shift()},true);return true})()");
  await click('trigger-a');await focus('start');
  assert.deepEqual(await evaluate("['first','disabled','fieldset-disabled'].map(id=>[document.getElementById(id).matches(':disabled'),window.focusPolicy(id)])"),[[false,true],[true,false],[true,false]],'Native disabled and disabled-fieldset DOM policy');
  await key('Tab');await focus('first');await key('Tab');await focus('nested');await key('Tab');await focus('last');await key('Tab');await focus('first');await key('Tab',true);await focus('last');
  const bounds=await evaluate("(()=>{const r=document.getElementById('outer').getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,w:innerWidth,h:innerHeight}})()");
  assert(bounds.left>=-1&&bounds.right<=bounds.w+1&&bounds.top>=-1&&bounds.bottom<=bounds.h+1,'Popover outside viewport '+JSON.stringify(bounds));
  await click('nested');await focus('inner-first');await key('Tab');await focus('inner-last');await key('Tab');await focus('inner-first');
  await evaluate("document.getElementById('inner-scroll').scrollTop=120;new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))");
  assert(await evaluate("Boolean(document.getElementById('inner-first'))"),'internal scroll closed nested layer');
  await key('Escape');await focus('nested');assert(await evaluate("Boolean(document.getElementById('outer'))&&!document.getElementById('inner-first')"),'Escape must close only top layer');
  await key('Escape');await focus('trigger-a');assert(await evaluate("!document.getElementById('outer')"),'outer remained open');
  await click('trigger-a');await focus('start');await evaluate('window.switchDialog();true');await focus('start');await key('Escape');await focus('trigger-b');
  // A tapped button need not receive browser focus (e.g. Safari). Do not
  // pre-focus the opener in these regression cases as click() above does.
  assert.equal(await call("function(){document.activeElement?.blur();document.getElementById('trigger-b').click();return document.activeElement===document.body}"),true,'Unfocused opener fixture');
  await focus('start');await key('Escape');await focus('trigger-b');
  assert.equal(await call("function(){document.getElementById('outside').focus();document.getElementById('trigger-a').click();return document.activeElement?.id}"),'outside','Prior unrelated focus fixture');
  await focus('start');await key('Escape');await focus('trigger-a');
  await click('trigger-b');await focus('start');
  await call("function(){document.getElementById('outside').focus();return true}");
  await key('Escape');await focus('outside');
  assert.equal(await evaluate("!document.getElementById('outer')"),true,'Intentional outside focus preserved on close');

  // Reproduce a pending real parent-scroll event before opening the nested
  // sheet, then prove that fresh movement after opening still dismisses it.
  // The original twelve viewport/theme profiles and all assertions above run.
  if(width===844&&height===390){
   await click('trigger-a');await focus('start');
   await evaluate("(()=>{const outer=document.getElementById('outer');outer.style.height='120px';outer.style.maxHeight='120px';outer.scrollTop=0;return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))})()");
   const moved=await evaluate("(()=>{const outer=document.getElementById('outer'),nested=document.getElementById('nested');const before=outer.scrollTop;outer.scrollTop=outer.scrollHeight;nested.focus({preventScroll:true});nested.click();return outer.scrollTop>before})()");
   assert.equal(moved,true,'controlled outer scroll really moved before nested opening');
   await focus('inner-first');
   await evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))");
   assert.equal(await evaluate("Boolean(document.getElementById('inner-first'))"),true,'queued pre-open parent scroll must not close newly opened nested layer');
   const fresh=await evaluate("(()=>{const outer=document.getElementById('outer');const before=outer.scrollTop;outer.scrollTop=0;return outer.scrollTop!==before})()");
   assert.equal(fresh,true,'fresh external parent scroll really moved after opening');
   await focus('nested');
   assert.equal(await evaluate("Boolean(document.getElementById('outer'))&&!document.getElementById('inner-first')"),true,'fresh external scroll closes only top layer');
   await key('Escape');await focus('trigger-a');
   console.log('MID nested parent-scroll ordering QA '+theme+': pending pre-open event ignored, fresh external movement dismissed, focus restored PASS');
  }
  // Non-modal value tooltips keep focus, honour an already handled Escape,
  // and remove obsolete timers/listeners across close, reopen and unmount.
  await click('outside');await evaluate('window.pointCloseCount=0;window.setPoint(true);true');
  await wait(()=>evaluate("Boolean(document.querySelector('[aria-label=\"Point QA\"]'))"),'point tooltip mount');
  await focus('outside');
  await evaluate("document.getElementById('outside').addEventListener('keydown',e=>e.preventDefault(),{once:true});true");
  await key('Escape');assert.equal(await evaluate('window.pointCloseCount'),0,'handled Escape must not close tooltip');
  await key('Escape');await wait(()=>evaluate('window.pointCloseCount===1'),'point Escape');await focus('outside');
  await key('Escape');assert.equal(await evaluate('window.pointCloseCount'),1,'closed tooltip must remove key listener');
  await evaluate('window.setPoint(true,80);true');await wait(()=>evaluate('window.pointCloseCount===2'),'point auto-dismiss');
  await evaluate('window.setPoint(true,80);window.setPoint(false);window.setPoint(true,0);new Promise(r=>setTimeout(()=>r(true),160))');
  assert.equal(await evaluate('window.pointCloseCount'),2,'old timer must not close a reopened tooltip');
  assert.equal(await evaluate("Boolean(document.querySelector('[aria-label=\"Point QA\"]'))"),true,'reopened tooltip remains');
  await evaluate('window.setPoint(true,80);window.setPoint(false,0,false);new Promise(r=>setTimeout(()=>r(true),160))');
  await key('Escape');assert.equal(await evaluate('window.pointCloseCount'),2,'unmounted tooltip removes timer and listener');await focus('outside');
  await evaluate('window.setPoint(true,0,true,true);true');await wait(()=>evaluate('window.pointCloseCount===3'),'point first committed Escape');
  console.log('MID point tooltip QA '+width+'x'+height+' '+theme+': Escape, handled event, focus preservation, auto-dismiss, rapid reopen and unmount PASS');
  // Actual shared AppInfoHint + production presentation CSS, not a second UI.
  // Existing focus cases above are retained. The compact profiles also exercise
  // a real Chromium visual viewport under CDP zoom, not physical iOS/VoiceOver.
  if(width===320||width===844){
   const openInfo=async label=>{
    await call("function(label){const e=Array.from(document.querySelectorAll('button[aria-label]')).find(e=>e.getAttribute('aria-label')===label);if(!e)throw Error('Missing info trigger');e.focus({preventScroll:true});e.click();return true}",label);
    await wait(()=>call("function(label){return Array.from(document.querySelectorAll('[role=dialog]')).some(e=>e.getAttribute('aria-label')===label)}",label),'Info dialog '+label);
   };
   const restored=async label=>{await wait(()=>call("function(label){return document.activeElement?.getAttribute('aria-label')===label&&!Array.from(document.querySelectorAll('[role=dialog]')).some(e=>e.getAttribute('aria-label')===label)}",label),'Info close and focus restore '+label)};
   for(const [label,expected] of [['MID QA explicit close',1],['MID QA opt out',0]]){
    await openInfo(label);
    assert.equal(await call("function(label){return Array.from(document.querySelectorAll('[role=dialog]')).find(e=>e.getAttribute('aria-label')===label).querySelectorAll('button.thunder-info-close').length}",label),expected,'Explicit close policy');
    await key('Escape');await restored(label);
   }
   for(const zoom of [1,2]){
    await cdp('Emulation.setPageScaleFactor',{pageScaleFactor:zoom});
    await call("function(zoom){document.documentElement.style.fontSize=zoom===2?'200%':'';return true}",zoom);
    await wait(()=>call("function(zoom){return Math.abs((visualViewport?.scale??1)-zoom)<.02}",zoom),'actual visual viewport zoom');
    await openInfo('MID QA long info');
    const inspect=()=>evaluate("(()=>{const d=Array.from(document.querySelectorAll('[role=dialog]')).find(e=>e.getAttribute('aria-label')==='MID QA long info');const buttons=d?.querySelectorAll('button.thunder-info-close');const b=buttons?.[0];if(!b)return {count:buttons?.length??0};const r=d.getBoundingClientRect(),q=b.getBoundingClientRect(),v=visualViewport,l=v?.offsetLeft??0,t=v?.offsetTop??0,w=v?.width??innerWidth,h=v?.height??innerHeight;return {count:buttons.length,focused:document.activeElement===b,scrollable:d.scrollHeight>d.clientHeight,fit:r.left>=l-1&&r.top>=t-1&&r.right<=l+w+1&&r.bottom<=t+h+1,visible:q.left>=r.left-1&&q.right<=r.right+1&&q.top>=r.top-1&&q.bottom<=r.bottom+1,target:q.width>=44&&q.height>=44,hit:document.elementFromPoint(q.x+q.width/2,q.y+q.height/2)===b}})()");
    await wait(async()=>{const q=await inspect();return q.count===1&&q.focused&&q.fit&&q.visible},'Default close focus and visible geometry');
    const q=await inspect();assert.deepEqual(q,{count:1,focused:true,scrollable:true,fit:true,visible:true,target:true,hit:true},'Default sticky close: '+JSON.stringify({width,height,theme,zoom,q}));
    await evaluate("(()=>{const d=Array.from(document.querySelectorAll('[role=dialog]')).find(e=>e.getAttribute('aria-label')==='MID QA long info');d.scrollTop=d.scrollHeight;return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))})()");
    assert.equal(await evaluate("(()=>{const d=Array.from(document.querySelectorAll('[role=dialog]')).find(e=>e.getAttribute('aria-label')==='MID QA long info'),p=d.querySelector('[data-qa-last=yes]').getBoundingClientRect(),b=d.querySelector('button.thunder-info-close').getBoundingClientRect(),r=d.getBoundingClientRect();return p.bottom<=b.top+1&&p.bottom>r.top+1})()"),true,'Final info text must be reachable above sticky close');
    assert.equal(await evaluate("document.activeElement===Array.from(document.querySelectorAll('[role=dialog]')).find(e=>e.getAttribute('aria-label')==='MID QA long info')?.querySelector('button.thunder-info-close')"),true,'Close button must retain focus after scrolling');
    // CDP keyDown without Enter text becomes a raw key event in Chromium and
    // does not activate a native focused button. Supply the actual CR only on
    // keyDown; keyUp remains text-free. Keep the real keyboard/focus assertions.
    for(const type of ['keyDown','keyUp'])await cdp('Input.dispatchKeyEvent',{type,key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13,...(type==='keyDown'?{text:'\r',unmodifiedText:'\r'}:{})});
    await restored('MID QA long info');
    console.log('MID shared info close '+width+'x'+height+' '+theme+' zoom '+zoom+': default, hit target, scroll, keyboard close and trigger restore PASS');
   }
   await cdp('Emulation.setPageScaleFactor',{pageScaleFactor:1});
   await evaluate("document.documentElement.style.fontSize='';true");
  }

  // Gesture arbitration using the real shared React portal and explicit
  // PointerEvents. Synthetic input tests event routing, not physical Safari.
  if(width===1440){
   const touch=(target,type,y=0,x=0,pointerId=51,isPrimary=true)=>call("function(target,type,y,x,pointerId,isPrimary){const e=document.getElementById(target);if(!e)throw Error('Missing gesture target '+target);e.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerType:'touch',pointerId,isPrimary,clientY:y,clientX:x}));return true}",target,type,y,x,pointerId,isPrimary);
   const stillOpen=async message=>{await evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))");assert.equal(await evaluate("Boolean(document.getElementById('outer'))"),true,message)};
   const openShort=async()=>{await click('trigger-a');await focus('start');await call("function(){const e=document.getElementById('outer');e.style.height='auto';e.style.maxHeight='none';e.style.overflow='visible';return true}")};
   const swipe=async target=>{await touch(target,'pointerdown');await touch(target,'pointerup',100)};
   await openShort();
   await swipe('first');await stillOpen('Touch starting on a control must not dismiss');
   await touch('outer','pointerdown');await touch('outer','pointercancel');await touch('outer','pointerup',100);await stillOpen('Cancelled gesture must not dismiss');
   await touch('outer','pointerdown');await touch('outer','lostpointercapture');await touch('outer','pointerup',100);await stillOpen('Lost capture must not dismiss');
   await touch('outer','pointerdown');await touch('outer','pointerdown',0,0,52,false);await touch('outer','pointerup',100,0,52,false);await touch('outer','pointerup',100);await stillOpen('Multi-touch must not dismiss');
   await touch('outer','pointerdown');await key('Escape');await focus('trigger-a');await openShort();await touch('outer','pointerup',100);await stillOpen('Old pointerup cannot dismiss a reopened layer');
   await click('nested');await focus('inner-first');await swipe('inner-first');await stillOpen('Nested portal gesture must not dismiss its parent');assert.equal(await evaluate("Boolean(document.getElementById('inner-first'))"),true,'Nested layer remains open');
   await key('Escape');await focus('nested');
   assert.equal(await call("function(){const e=document.getElementById('outer');e.style.height='60px';e.style.overflow='auto';return e.scrollHeight>e.clientHeight}"),true,'Real scrollable layer fixture');
   await swipe('outer');await stillOpen('Scrollable content must remain available');
   await call("function(){const e=document.getElementById('outer');e.style.height='auto';e.style.overflow='visible';return true}");
   await swipe('outer');await focus('trigger-a');assert.equal(await evaluate("Boolean(document.getElementById('outer'))"),false,'Valid single-touch swipe on short passive layer still closes');
   console.log('MID shared portal gesture arbitration '+theme+': control, cancel, lost capture, multi-touch, reopen, nested portal, scroll and intentional swipe PASS');
   // An open dialog must follow a resized trigger even when neither the
   // viewport nor the dialog dimensions change. Use real React and DOM layout.
   const oldAnchorStyle=await call("function(){const a=document.getElementById('trigger-a'),old=a.getAttribute('style');a.style.cssText='position:fixed;left:480px;top:80px;width:60px;height:44px;box-sizing:content-box;padding:0;border:1px solid';return old}");
   await openShort();
   await call("function(){document.getElementById('outer').style.height='100px';return true}");
   const anchorGeometry=()=>evaluate("(()=>{const a=document.getElementById('trigger-a').getBoundingClientRect(),d=document.getElementById('outer').getBoundingClientRect();return {width:a.width,height:a.height,left:d.left,top:d.top,dialogWidth:d.width,dialogHeight:d.height,expectedLeft:Math.max(8,Math.min(innerWidth-d.width-8,a.left+a.width/2-d.width/2)),expectedTop:a.bottom+8,focused:document.activeElement?.id==='start'}})()");
   const aligned=async()=>{const q=await anchorGeometry();return Math.abs(q.left-q.expectedLeft)<1&&Math.abs(q.top-q.expectedTop)<1};
   await wait(aligned,'Initial anchored geometry');
   await evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))");
   for(const [property,value,dimension] of [['width','180px','width'],['height','80px','height'],['borderWidth','9px','width']]){
    const before=await anchorGeometry();
    await call("function(property,value){document.getElementById('trigger-a').style[property]=value;return true}",property,value);
    const changed=await anchorGeometry();assert.notEqual(changed[dimension],before[dimension],'Trigger really resized');
    await wait(aligned,'ResizeObserver follows trigger '+property);
    const after=await anchorGeometry();assert.equal(after.focused,true,'Anchor resize must not reset focus');
    assert.equal(after.dialogWidth,before.dialogWidth,'Dialog width unchanged');assert.equal(after.dialogHeight,before.dialogHeight,'Dialog height unchanged');
   }
   // Pure anchor movement: neither trigger nor dialog dimensions change.
   // Preserve the resize and focus checks above; exercise the actual React portal.
   for(const [property,value,dimension] of [['left','540px','expectedLeft'],['top','120px','expectedTop'],['left','500px','expectedLeft']]){
    await evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))");
    const before=await anchorGeometry();
    await call("function(property,value){document.getElementById('trigger-a').style[property]=value;return true}",property,value);
    const changed=await anchorGeometry();
    assert.notEqual(changed[dimension],before[dimension],'Trigger really moved');
    assert.equal(changed.width,before.width,'Trigger width unchanged');
    assert.equal(changed.height,before.height,'Trigger height unchanged');
    await wait(aligned,'IntersectionObserver follows trigger '+property);
    const after=await anchorGeometry();assert.equal(after.focused,true,'Anchor movement must not reset focus');
    assert.equal(after.dialogWidth,before.dialogWidth,'Dialog width unchanged');assert.equal(after.dialogHeight,before.dialogHeight,'Dialog height unchanged');
   }
   console.log('MID visible anchor layout movement QA '+theme+': horizontal, vertical, repeated move and focus PASS');
   await key('Escape');await focus('trigger-a');
   await call("function(old){const a=document.getElementById('trigger-a');if(old===null)a.removeAttribute('style');else a.setAttribute('style',old);return true}",oldAnchorStyle);
   console.log('MID anchor border-box resize QA '+theme+': width, height, border, focus PASS');
   // Reuse the movement observer for a clipped anchor while real scrolling
   // changes its rect but not the observer's configuration.
   const scrollFixture=await call("function(){const a=document.getElementById('trigger-a'),saved={anchor:a.getAttribute('style'),body:document.body.getAttribute('style'),scrollY:window.scrollY};document.body.style.minHeight='3000px';a.style.cssText='position:absolute;left:480px;top:1100px;width:60px;height:44px;box-sizing:content-box;padding:0;border:1px solid';const Native=window.IntersectionObserver,stats={count:0,active:new Set(),Native};window.__midObserverQa=stats;window.IntersectionObserver=class extends Native{observe(target){super.observe(target);if(target===a){stats.count++;stats.active.add(this)}}disconnect(){super.disconnect();stats.active.delete(this)}};window.scrollTo(0,1050);return saved}");
   await wait(()=>evaluate("window.scrollY===1050"),'Visible scroll fixture');
   await openShort();
   await call("function(){document.getElementById('outer').style.height='100px';window.scrollTo(0,1120);return true}");
   await wait(async()=>await evaluate("window.scrollY===1120&&document.getElementById('trigger-a').getBoundingClientRect().top<0&&document.getElementById('trigger-a').getBoundingClientRect().bottom>0")&&await aligned(),'Partially clipped anchor aligns');
   await evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))");
   const observerStart=await evaluate("({count:window.__midObserverQa.count,active:window.__midObserverQa.active.size})");
   assert.equal(observerStart.active,1,'One active movement observer for clipped anchor');
   for(let y=1121;y<=1129;y++){
    const before=await anchorGeometry();
    await call("function(y){window.scrollTo(0,y);return true}",y);
    await wait(async()=>await call("function(y){return window.scrollY===y}",y)&&await aligned(),'Real clipped-anchor scroll '+y);
    const after=await anchorGeometry();assert.notEqual(after.expectedTop,before.expectedTop,'Real anchor movement');assert.equal(after.focused,true,'Scroll preserves dialog focus');
    await evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))");
   }
   assert.deepEqual(await evaluate("({count:window.__midObserverQa.count,active:window.__midObserverQa.active.size})"),observerStart,'No redundant observer registration with unchanged configuration');
   await call("function(){window.scrollTo(0,1050);return true}");
   await wait(async()=>await evaluate("window.scrollY===1050")&&await aligned(),'Return to visible anchor');
   await evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))");
   await call("function(){document.getElementById('trigger-a').style.left='535px';return true}");
   await wait(aligned,'Layout movement after reentry');assert.equal((await anchorGeometry()).focused,true,'Focus remains in dialog');
   await key('Escape');await focus('trigger-a');
   await wait(()=>evaluate("window.__midObserverQa.active.size===0"),'Movement observer released after close');
   await call("function(saved){const a=document.getElementById('trigger-a');if(saved.anchor===null)a.removeAttribute('style');else a.setAttribute('style',saved.anchor);if(saved.body===null)document.body.removeAttribute('style');else document.body.setAttribute('style',saved.body);window.IntersectionObserver=window.__midObserverQa.Native;delete window.__midObserverQa;window.scrollTo(0,saved.scrollY);return true}",scrollFixture);
   console.log('MID clipped-anchor observer reuse QA '+theme+': real scroll, reentry, focus and cleanup PASS');
   // Replacing a DOM node must not leave the stable ref's former element observed.
   await wait(()=>call("function(y){return window.scrollY===y}",scrollFixture.scrollY),'Restore fixture scroll');
   await call("function(){const Native=window.ResizeObserver,targets=new Map();window.__midAnchorRO={Native,targets};window.ResizeObserver=class extends Native{observe(target,options){super.observe(target,options);if(target.id==='trigger-a'){if(!targets.has(this))targets.set(this,new Set());targets.get(this).add(target)}}unobserve(target){super.unobserve(target);targets.get(this)?.delete(target)}disconnect(){super.disconnect();targets.delete(this)}};return true}");
   await openShort();
   await call("function(){document.getElementById('outer').style.height='100px';window.__midOldAnchor=document.getElementById('trigger-a');return true}");
   const tracked=()=>evaluate("(()=>{const nodes=Array.from(window.__midAnchorRO.targets.values()).flatMap(s=>Array.from(s)),current=document.getElementById('trigger-a');return {count:nodes.length,current:nodes.includes(current),old:nodes.includes(window.__midOldAnchor)}})()");
   await wait(async()=>{const r=await tracked();return r.count===1&&r.old},'Initial observed anchor');
   await evaluate("window.replaceAnchor(1);true");
   await wait(async()=>{const r=await tracked();return r.count===1&&r.current&&!r.old&&await aligned()},'New DOM anchor observed and aligned');
   assert.equal((await anchorGeometry()).focused,true,'Replacement must preserve dialog focus');
   await call("function(){document.getElementById('trigger-a').style.width='120px';return true}");
   await wait(aligned,'New anchor resize');assert.equal((await anchorGeometry()).focused,true,'Resize preserves dialog focus');
   await evaluate("window.replaceAnchor(-1);true");
   await wait(async()=>{const r=await tracked();return r.count===0},'Missing anchor releases previous target');
   assert.equal(await evaluate("document.activeElement?.id==='start'&&Boolean(document.getElementById('outer'))"),true,'Missing anchor preserves open dialog and focus');
   await evaluate("window.replaceAnchor(2);true");
   await wait(async()=>{const r=await tracked();return r.count===1&&r.current&&!r.old&&await aligned()},'Reattached anchor observed and aligned');
   assert.equal((await anchorGeometry()).focused,true,'Reattachment preserves focus');
   await key('Escape');await wait(()=>evaluate("!document.getElementById('outer')"),'Replacement dialog closes');
   await focus('trigger-a');assert.equal(await evaluate("document.activeElement!==window.__midOldAnchor"),true,'Focus returns to the live replacement, not the disconnected original');
   await wait(async()=>{const r=await tracked();return r.count===0},'All replacement targets released');
   await evaluate("window.replaceAnchor(0);window.ResizeObserver=window.__midAnchorRO.Native;delete window.__midAnchorRO;delete window.__midOldAnchor;true");
   console.log('MID stable-ref DOM replacement QA '+theme+': replacement, resize, absence, reattachment, focus restoration and cleanup PASS');
   // The nested opener may disappear while its dialog remains open. A surviving
   // parent owns the focus fallback; a stale detached node must not receive it.
   await openShort();await click('nested');await focus('inner-first');
   await evaluate('window.replaceNestedTrigger(false);true');
   await wait(()=>evaluate("!document.getElementById('nested')&&Boolean(document.getElementById('inner-first'))"),'Nested opener removed while inner dialog remains open');
   await key('Escape');await focus('first');
   assert.equal(await evaluate("Boolean(document.getElementById('outer'))&&!document.getElementById('inner-first')"),true,'Focus returns within surviving parent only');
   await evaluate('window.replaceNestedTrigger(true);true');
   await key('Escape');await focus('trigger-a');
   console.log('MID nested logical focus fallback QA '+theme+': removed opener, parent recovery and Escape PASS');
  }
  console.log('MID actual React portal component QA '+width+'x'+height+' '+theme+': autofocus, Tab/Shift+Tab, nested Escape/restore, internal scroll, viewport, native-disabled policy and rapid reopen PASS');
 }
 assert.deepEqual(errors,[],'browser exceptions');
 settingsEvidence.result='PASS';
}catch(error){
 settingsEvidence.result=settingsFocusExpectation==='missing'&&error.message.startsWith('EXPECTED_BASELINE_DEFECT_OBSERVED:')?'BASELINE_DEFECT_OBSERVED':'FAIL';
 settingsEvidence.error={name:error.name,message:error.message};
 throw error;
}finally{
 if(socket)socket.close();for(const q of pending.values())clearTimeout(q.timer);
 if(chrome?.pid&&chrome.exitCode===null&&chrome.signalCode===null){
  const closed=once(chrome,'close');chrome.kill('SIGTERM');
  const deadline=setTimeout(()=>chrome.kill('SIGKILL'),5000);deadline.unref();
  try{await closed}finally{clearTimeout(deadline)}
 }
 if(server)await new Promise(r=>server.close(r));
 await rm(temp,{recursive:true,force:true,maxRetries:10,retryDelay:100});
 if(artifactDirectory){
  settingsEvidence.finishedAt=new Date().toISOString();settingsEvidence.browserExceptions=errors;
  await writeFile(join(artifactDirectory,'settings-focus-evidence.json'),JSON.stringify(settingsEvidence,null,2)+'\n');
 }
}
}
