import workspaceStyles from './design-recoding/Workspace.module.css';
import {formatDisplayDateTime} from './timeDisplay';
import {MID_VERSION as VERSION} from './version';
import {getMidUpdateStatus,retryMidCurrentVersion} from './pwa';

type ChartToggleKey='tempMaxBand'|'tempMinBand'|'bestMax'|'bestMin'|'rainBest'|'rainLow'|'rainHigh';
type ChartVisibility=Record<ChartToggleKey,boolean>;
type WidgetSettings={days:number;dark:boolean;showWind:boolean;showRain:boolean;showHazards:boolean};

const CHART_KEY='mid:0.7.1:chart-visibility';
const WIDGET_KEY='mid:0.7.1:widget-settings';
const WIDGET_NAMES_KEY='mid:0.7.1:widget-place-names';
const nativeFetch=window.fetch.bind(window);
function boundedNativeFetch(input:RequestInfo|URL,init:RequestInit={},timeoutMs=8000){const controller=new AbortController(),parent=init.signal,abort=()=>controller.abort(parent?.reason),timer=window.setTimeout(()=>controller.abort(new DOMException('Versionsabruf hat das Zeitlimit überschritten.','TimeoutError')),timeoutMs);if(parent?.aborted)abort();else parent?.addEventListener('abort',abort,{once:true});return nativeFetch(input,{...init,signal:controller.signal}).finally(()=>{window.clearTimeout(timer);parent?.removeEventListener('abort',abort)})}
function boundedRegistrationUpdate(registration:ServiceWorkerRegistration,timeoutMs=6500){return new Promise<void>(resolve=>{let settled=false;const finish=()=>{if(settled)return;settled=true;window.clearTimeout(timer);resolve()},timer=window.setTimeout(finish,timeoutMs);registration.update().then(finish,finish)})}
function midRegistrationsWithBudget(timeoutMs=3500){return new Promise<ServiceWorkerRegistration[]>(resolve=>{let settled=false;const finish=(items:readonly ServiceWorkerRegistration[]=[])=>{if(settled)return;settled=true;window.clearTimeout(timer);const registrations=[...items],expected=new URL('./',document.baseURI).href,matches=registrations.filter(item=>item.scope===expected);resolve(matches.length?matches:registrations.filter(item=>location.href.startsWith(item.scope)))},timer=window.setTimeout(()=>finish([]),timeoutMs);navigator.serviceWorker?.getRegistrations?.().then(finish,()=>finish([]))})}
const defaultChartVisibility:ChartVisibility={tempMaxBand:true,tempMinBand:true,bestMax:true,bestMin:true,rainBest:true,rainLow:true,rainHigh:true};
let chartVisibility=readJson<ChartVisibility>(CHART_KEY,defaultChartVisibility);
let enhancing=false;
let scheduled=false;
let enhancementResizeTimer=0;
let enhancementObserver:MutationObserver|null=null;
let enhancementRoot:HTMLElement|null=null;
const ENHANCEMENT_SELECTOR='.trend-legend,.rain-legend,.widget-controls,.weatherwidget,.brand-version,.official-warnings.unavailable,.app>footer';

function readJson<T>(key:string,fallback:T):T{try{const value=localStorage.getItem(key);return value?{...fallback,...JSON.parse(value)}:fallback}catch{return fallback}}
function writeJson(key:string,value:unknown){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
function finite(value:unknown){if(value===null||value===undefined||value==='')return null;const n=Number(value);return Number.isFinite(n)?n:null}

function parseCoordinates(value:string){
  const raw=value.trim().replace(/[−–—]/g,'-');
  if(!raw)return null;
  const directional=[...raw.toUpperCase().matchAll(/([+-]?\d{1,3}(?:[.,]\d+)?)\s*[°º]?\s*([NSOEW])/g)];
  if(directional.length>=2){
    let lat:number|null=null,lon:number|null=null;
    for(const match of directional){const n=Number(match[1].replace(',','.')),dir=match[2];if(!Number.isFinite(n))continue;if(dir==='N'||dir==='S')lat=(dir==='S'?-1:1)*Math.abs(n);if(dir==='E'||dir==='O'||dir==='W')lon=(dir==='W'?-1:1)*Math.abs(n)}
    if(lat!==null&&lon!==null&&Math.abs(lat)<=90&&Math.abs(lon)<=180)return{lat,lon};
  }
  const commaSeparated=raw.match(/^\s*([+-]?\d{1,2}(?:\.\d+)?)\s*[,;]\s*([+-]?\d{1,3}(?:\.\d+)?)\s*$/);
  const whitespaceSeparated=raw.replace(/[°º]/g,' ').match(/^\s*([+-]?\d{1,2}(?:[.,]\d+)?)\s+([+-]?\d{1,3}(?:[.,]\d+)?)\s*$/);
  const match=commaSeparated??whitespaceSeparated;
  if(!match)return null;
  const lat=Number(match[1].replace(',','.')),lon=Number(match[2].replace(',','.'));
  return Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180?{lat,lon}:null;
}

async function coordinateResult(url:URL,init?:RequestInit){
  const coordinates=parseCoordinates(url.searchParams.get('name')||'');
  if(!coordinates)return null;
  const {lat,lon}=coordinates;
  let reverse:any=null,elevation:number|undefined,timezone:string|undefined;
  await Promise.all([
    (async()=>{try{
      const reverseUrl=new URL('https://api.bigdatacloud.net/data/reverse-geocode-client');
      reverseUrl.searchParams.set('latitude',String(lat));reverseUrl.searchParams.set('longitude',String(lon));reverseUrl.searchParams.set('localityLanguage','de');
      const response=await nativeFetch(reverseUrl,{signal:init?.signal,cache:'no-store'});if(response.ok)reverse=await response.json();
    }catch{}})(),
    (async()=>{try{
      const elevationUrl=new URL('https://api.open-meteo.com/v1/forecast');
      elevationUrl.searchParams.set('latitude',String(lat));elevationUrl.searchParams.set('longitude',String(lon));elevationUrl.searchParams.set('current','temperature_2m');elevationUrl.searchParams.set('forecast_days','1');elevationUrl.searchParams.set('timezone','auto');
      const response=await nativeFetch(elevationUrl,{signal:init?.signal,cache:'no-store'});if(response.ok){const data=await response.json() as {elevation?:number;timezone?:string};const value=finite(data.elevation);if(value!==null)elevation=value;timezone=data.timezone}
    }catch{}})()
  ]);
  const city=String(reverse?.city||'').trim(),locality=String(reverse?.locality||'').trim(),name=locality||city||reverse?.principalSubdivision||`${lat.toLocaleString('de-DE',{useGrouping:false,minimumFractionDigits:4,maximumFractionDigits:4})}°, ${lon.toLocaleString('de-DE',{useGrouping:false,minimumFractionDigits:4,maximumFractionDigits:4})}°`;
  const result={id:Date.now(),name,latitude:lat,longitude:lon,elevation,timezone,source:'Koordinatensuche',country:reverse?.countryName||undefined,country_code:String(reverse?.countryCode||'').toUpperCase()||undefined,city:city||undefined,locality:locality||undefined,admin1:reverse?.principalSubdivision||undefined,postcodes:reverse?.postcode?[String(reverse.postcode)]:undefined};
  return new Response(JSON.stringify({results:[result]}),{status:200,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
}

function requestUrl(input:RequestInfo|URL){try{return new URL(typeof input==='string'?input:input instanceof URL?input.href:input.url,location.href)}catch{return null}}
function mergedHeaders(input:RequestInfo|URL,init?:RequestInit){const headers=new Headers(input instanceof Request?input.headers:undefined);new Headers(init?.headers).forEach((value,key)=>headers.set(key,value));headers.set('accept','application/json');return headers}

async function warningFetch(input:RequestInfo|URL,init:RequestInit|undefined,url:URL){
  const candidates=[new URL(url.href)];
  const retry=new URL(url.href);if(retry.protocol==='http:')retry.protocol='https:';retry.searchParams.set('_mid_retry',String(Date.now()));candidates.push(retry);
  let lastResponse:Response|null=null,lastError:unknown=null;
  for(let i=0;i<candidates.length;i++){
    try{
      const response=await nativeFetch(candidates[i],{...init,method:'GET',headers:mergedHeaders(input,init),mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'follow'});
      lastResponse=response;if(response.ok||response.status<500)return response;
    }catch(error){lastError=error;if(init?.signal?.aborted)throw error}
  }
  if(lastResponse)return lastResponse;
  throw new Error(lastError instanceof Error&&lastError.message&&!/failed to fetch/i.test(lastError.message)?lastError.message:'Amtliche Warnungen konnten wegen einer Netzwerkverbindung oder eines Inhaltsfilters nicht geladen werden. MID hat den Abruf automatisch wiederholt.');
}

window.fetch=async(input:RequestInfo|URL,init?:RequestInit)=>{
  const url=requestUrl(input);
  if(url?.hostname==='geocoding-api.open-meteo.com'&&url.pathname.includes('/v1/search')){const result=await coordinateResult(url,init);if(result)return result}
  if(url?.searchParams.get('mode')==='alerts')return warningFetch(input,init,url);
  return nativeFetch(input,init);
};

function replaceVersionText(root:ParentNode){const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node:Node|null;while((node=walker.nextNode())){const text=node.nodeValue||'';if(/\bv\d+\.\d+\.\d+(?:\.\d+)?\b/.test(text))node.nodeValue=text.replace(/\bv\d+\.\d+\.\d+(?:\.\d+)?\b/g,`v${VERSION}`)}}
function enhanceVersion(){document.querySelectorAll<HTMLElement>('.brand-version,.app>footer,.weatherwidget footer').forEach(element=>replaceVersionText(element));const search=document.querySelector<HTMLInputElement>('.search input');if(search&&search.placeholder!=='Ort, PLZ, POI oder Koordinaten suchen')search.placeholder='Ort, PLZ, POI oder Koordinaten suchen'}

const toggleDefinitions:{selector:string;label:string;key:ChartToggleKey;className:string}[]=[
  {selector:'.trend-legend > span',label:'ENS-Spanne Tmax',key:'tempMaxBand',className:'hide-temp-max-band'},
  {selector:'.trend-legend > span',label:'ENS-Spanne Tmin',key:'tempMinBand',className:'hide-temp-min-band'},
  {selector:'.trend-legend > span',label:'Best Match Tmax',key:'bestMax',className:'hide-best-max'},
  {selector:'.trend-legend > span',label:'Best Match Tmin',key:'bestMin',className:'hide-best-min'},
  {selector:'.rain-legend > span',label:'Best Match',key:'rainBest',className:'hide-rain-best'},
  {selector:'.rain-legend > span',label:'P10–P90',key:'rainHigh',className:'hide-rain-high'}
];
function toggleChart(key:ChartToggleKey){chartVisibility={...chartVisibility,[key]:!chartVisibility[key]};writeJson(CHART_KEY,chartVisibility);enhanceChartToggles()}
function enhanceChartToggles(){
  const ensemble=document.querySelector<HTMLElement>('.ensemble');if(!ensemble)return;
  for(const definition of toggleDefinitions){
    ensemble.classList.toggle(definition.className,!chartVisibility[definition.key]);
    const item=[...ensemble.querySelectorAll<HTMLElement>(definition.selector)].find(element=>element.textContent?.trim()===definition.label);if(!item)continue;
    item.classList.add('mid-chart-toggle');item.classList.toggle('inactive',!chartVisibility[definition.key]);item.setAttribute('role','button');item.tabIndex=0;item.setAttribute('aria-pressed',String(chartVisibility[definition.key]));item.title=`${definition.label} ein-/ausblenden`;
    if(item.dataset.midBound!=='1'){item.dataset.midBound='1';item.addEventListener('click',()=>toggleChart(definition.key));item.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleChart(definition.key)}})}
  }
}

function labelContaining(root:ParentNode,text:string){return[...root.querySelectorAll<HTMLLabelElement>('label')].find(label=>label.textContent?.includes(text))}
function setSelectValue(select:HTMLSelectElement,value:string){if(select.value===value)return;const setter=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value')?.set;setter?setter.call(select,value):select.value=value;select.dispatchEvent(new Event('change',{bubbles:true}))}
function setCheckboxValue(input:HTMLInputElement,value:boolean){if(input.checked===value)return;const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'checked')?.set;setter?setter.call(input,value):input.checked=value;input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}))}
function widgetLocationKey(){return document.querySelector<HTMLElement>('.weatherwidget header small')?.textContent?.split(' · ')[0]?.trim()||document.querySelector<HTMLElement>('.place h1')?.textContent?.trim()||'default'}
function widgetBaseName(){return document.querySelector<HTMLElement>('.place h1')?.textContent?.trim()||document.querySelector<HTMLElement>('.weatherwidget header strong')?.textContent?.trim()||'Standort'}
function savedWidgetName(key:string){return readJson<Record<string,string>>(WIDGET_NAMES_KEY,{})[key]||''}
function applyWidgetName(){const input=document.querySelector<HTMLInputElement>('[data-mid-place-name]'),preview=document.querySelector<HTMLElement>('.weatherwidget header strong');if(!input||!preview)return;const name=input.value.trim()||widgetBaseName();if(preview.textContent!==name)preview.textContent=name}
function saveWidgetSettings(controls:HTMLElement){
  const select=controls.querySelector<HTMLSelectElement>('select'),dark=labelContaining(controls,'Dunkles Widget')?.querySelector<HTMLInputElement>('input'),wind=labelContaining(controls,'Wind')?.querySelector<HTMLInputElement>('input'),rain=labelContaining(controls,'Niederschlag')?.querySelector<HTMLInputElement>('input'),hazards=labelContaining(controls,'Hazards anzeigen')?.querySelector<HTMLInputElement>('input');
  if(!select||!dark||!wind||!rain||!hazards)return;writeJson(WIDGET_KEY,{days:Number(select.value),dark:dark.checked,showWind:wind.checked,showRain:rain.checked,showHazards:hazards.checked} satisfies WidgetSettings);
}
function enhanceWidget(){
  const controls=document.querySelector<HTMLElement>('.widget-controls');if(!controls)return;
  const select=controls.querySelector<HTMLSelectElement>('select'),dark=labelContaining(controls,'Dunkles Widget')?.querySelector<HTMLInputElement>('input'),wind=labelContaining(controls,'Wind')?.querySelector<HTMLInputElement>('input'),rain=labelContaining(controls,'Niederschlag')?.querySelector<HTMLInputElement>('input'),hazards=labelContaining(controls,'Hazards anzeigen')?.querySelector<HTMLInputElement>('input');
  if(select&&dark&&wind&&rain&&hazards&&controls.dataset.midSettingsApplied!=='1'){
    controls.dataset.midSettingsApplied='1';const saved=readJson<WidgetSettings>(WIDGET_KEY,{days:4,dark:true,showWind:true,showRain:true,showHazards:true});setSelectValue(select,String(saved.days));setCheckboxValue(dark,saved.dark);setCheckboxValue(wind,saved.showWind);setCheckboxValue(rain,saved.showRain);setCheckboxValue(hazards,saved.showHazards);
    [select,dark,wind,rain,hazards].forEach(control=>control.addEventListener('change',()=>saveWidgetSettings(controls)));
  }
  const key=widgetLocationKey();let input=controls.querySelector<HTMLInputElement>('[data-mid-place-name]');
  if(!input){const label=document.createElement('label');label.className='mid-place-name-control';label.innerHTML='<span>Angezeigter Ortsname</span><input type="text" maxlength="64" data-mid-place-name autocomplete="off">';controls.insertBefore(label,controls.children[1]??null);input=label.querySelector<HTMLInputElement>('input')!;input.addEventListener('input',()=>{const currentKey=input!.dataset.locationKey||widgetLocationKey(),names=readJson<Record<string,string>>(WIDGET_NAMES_KEY,{});names[currentKey]=input!.value.trim();writeJson(WIDGET_NAMES_KEY,names);applyWidgetName()})}
  if(input.dataset.locationKey!==key){input.dataset.locationKey=key;input.value=savedWidgetName(key)||widgetBaseName()}
  applyWidgetName();
}

const nativeAnchorClick=HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click=function(this:HTMLAnchorElement){if(/^wetter-widget-/i.test(this.download)){const name=document.querySelector<HTMLInputElement>('[data-mid-place-name]')?.value.trim(),suffix=this.download.match(/(\d+tage\.png)$/i)?.[1];if(name&&suffix){const slug=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');this.download=`wetter-widget-${slug}-${suffix}`}}return nativeAnchorClick.call(this)};


type VersionDescriptor={version?:string;releasedAt?:string};
const AUTO_UPDATE_KEY='mid:auto-update';
const VERSION_CHECK_INTERVAL=15*60*1000;
const VERSION_CHECK_THROTTLE=30*1000;
const RELOAD_ATTEMPT_KEY='mid:update-reload-attempt';
const UPDATE_INSTALL_WAIT_MS=45_000;
const UPDATE_DISCOVERY_WAIT_MS=7_000;
const UPDATE_ACTIVATION_RETRY_MS=4_000;
const UPDATE_DISCOVERY_RETRY_MS=12_000;
const UPDATE_RETRY_LIMIT=4;
const POST_ACTIVATION_NAVIGATION_MS=3_000;
let activationRetryTimer=0;
let activationRetryVersion='';
let activationRetryCount=0;
let postActivationNavigationTimer=0;
let lastVersionCheck=0;
let versionCheckPromise:Promise<void>|null=null;
let dismissedVersion='';
let reloadPromise:Promise<void>|null=null;

function versionNumbers(value:string){return String(value||'').trim().replace(/^v/i,'').split(/[.-]/).map(part=>Number.parseInt(part,10)).map(value=>Number.isFinite(value)?value:0)}
function isNewerVersion(candidate:string,current:string){const a=versionNumbers(candidate),b=versionNumbers(current),length=Math.max(a.length,b.length);for(let i=0;i<length;i++){const av=a[i]??0,bv=b[i]??0;if(av!==bv)return av>bv}return false}
function autoUpdateEnabled(){try{return localStorage.getItem(AUTO_UPDATE_KEY)==='true'}catch{return false}}
function setAutoUpdate(value:boolean){try{localStorage.setItem(AUTO_UPDATE_KEY,String(value))}catch{}}
function recentReloadAttempt(version:string){try{const raw=sessionStorage.getItem(RELOAD_ATTEMPT_KEY);if(!raw)return false;const data=JSON.parse(raw) as {version?:string;time?:number};return data.version===version&&Date.now()-Number(data.time||0)<120000}catch{return false}}
function markReloadAttempt(version:string){try{sessionStorage.setItem(RELOAD_ATTEMPT_KEY,JSON.stringify({version,time:Date.now()}))}catch{}}
function clearReloadAttempt(){try{sessionStorage.removeItem(RELOAD_ATTEMPT_KEY)}catch{}}
function cleanUpdateQuery(){try{const url=new URL(location.href),keys=['mid-update','mid-refresh','_mid_reload','mid-rollback','mid-retry'],had=keys.some(key=>url.searchParams.has(key));if(!had)return;keys.forEach(key=>url.searchParams.delete(key));history.replaceState(history.state,'',url.toString())}catch{}}
function waitForInstalledWorker(registration:ServiceWorkerRegistration,timeoutMs=UPDATE_INSTALL_WAIT_MS){
 const ready=()=>registration.waiting??(registration.installing?.state==='installed'?registration.installing:null);const immediate=ready();if(immediate)return Promise.resolve(immediate);
 return new Promise<ServiceWorker|null>(resolve=>{let finished=false,workerDiscovered=Boolean(registration.installing),timer=0;const observed=new Set<ServiceWorker>();const arm=(ms:number)=>{window.clearTimeout(timer);timer=window.setTimeout(()=>done(ready()),ms)},cleanup=()=>{registration.removeEventListener('updatefound',updateFound);for(const worker of observed)worker.removeEventListener('statechange',stateChanged);window.clearTimeout(timer)},done=(worker:ServiceWorker|null)=>{if(finished)return;finished=true;cleanup();resolve(worker)},stateChanged=()=>{const worker=ready();if(worker)done(worker);else if(workerDiscovered&&[...observed].length>0&&[...observed].every(item=>item.state==='redundant'))done(null)},observe=(worker:ServiceWorker|null)=>{if(!worker||observed.has(worker))return;workerDiscovered=true;observed.add(worker);worker.addEventListener('statechange',stateChanged);if(worker.state==='installed')done(worker)},updateFound=()=>{workerDiscovered=true;observe(registration.installing);arm(timeoutMs)};registration.addEventListener('updatefound',updateFound);observe(registration.installing);arm(workerDiscovered?timeoutMs:UPDATE_DISCOVERY_WAIT_MS)});
}
function waitForControllerChange(timeoutMs=8000){return new Promise<boolean>(resolve=>{let finished=false;const done=(changed=true)=>{if(finished)return;finished=true;window.clearTimeout(timer);navigator.serviceWorker?.removeEventListener('controllerchange',changedHandler);resolve(changed)},changedHandler=()=>done(true),timer=window.setTimeout(()=>done(false),timeoutMs);navigator.serviceWorker?.addEventListener('controllerchange',changedHandler,{once:true})})}
async function activateWaitingWorker(registration:ServiceWorkerRegistration,version:string){const worker=await waitForInstalledWorker(registration);if(!worker||worker.state==='redundant')return false;const changed=waitForControllerChange();worker.postMessage({type:'MID_ACTIVATE_UPDATE',version});return changed}
function cancelActivationRetry(version?:string){if(version&&activationRetryVersion&&activationRetryVersion!==version)return;window.clearTimeout(activationRetryTimer);activationRetryTimer=0;activationRetryVersion='';activationRetryCount=0}
function scheduleActivationRetry(version:string,delayMs=UPDATE_ACTIVATION_RETRY_MS){if(activationRetryVersion!==version){cancelActivationRetry();activationRetryVersion=version}if(activationRetryCount>=UPDATE_RETRY_LIMIT){removeUpdateNotice();showUpdateNotice(version,undefined,'Die automatische Vorbereitung hat noch nicht geklappt. Die bisherige Version bleibt aktiv. Mit „Update erneut laden“ startest du einen neuen Versuch.');return;}activationRetryCount+=1;window.clearTimeout(activationRetryTimer);activationRetryTimer=window.setTimeout(()=>{clearReloadAttempt();void reloadForVersion(version)},delayMs)}
function setUpdateNoticeBusy(version:string){const notice=document.querySelector<HTMLElement>('[data-mid-update-notice]');if(!notice||notice.dataset.version!==version)return;const small=notice.querySelector<HTMLElement>('.mid-update-copy small');if(small)small.textContent=`MID lädt und prüft Version ${version}. Erst danach wird sie aktiviert und die App neu gestartet.`;const title=notice.querySelector('strong');if(title)title.textContent='MID-Update wird vorbereitet';notice.setAttribute('aria-busy','true');notice.querySelectorAll<HTMLButtonElement>('.mid-update-actions button').forEach(button=>{button.disabled=true});const primary=notice.querySelector<HTMLButtonElement>('.mid-update-actions .primary');if(primary)primary.textContent='Wird vorbereitet …'}
function schedulePostActivationNavigation(version:string){window.clearTimeout(postActivationNavigationTimer);postActivationNavigationTimer=window.setTimeout(()=>{if(VERSION===version||!navigator.serviceWorker?.controller)return;const url=new URL(location.href);url.searchParams.delete('mid-update');url.searchParams.set('mid-retry',version);url.searchParams.set('_mid_reload',String(Date.now()));location.replace(url.toString())},POST_ACTIVATION_NAVIGATION_MS)}
function reloadForVersion(version:string){if(reloadPromise)return reloadPromise;reloadPromise=performReloadForVersion(version).finally(()=>{reloadPromise=null});return reloadPromise}
async function performReloadForVersion(version:string){
 if(recentReloadAttempt(version))return;
 markReloadAttempt(version);setUpdateNoticeBusy(version);
 let activated=false,registrations:ServiceWorkerRegistration[]=[],activationError='';
 try{
  const status=await getMidUpdateStatus();
  if(status.workerVersion===version){if(status.activeVersion!==version)await retryMidCurrentVersion();const url=new URL(location.href);url.searchParams.set('mid-retry',version);location.replace(url.toString());return}
  registrations=await midRegistrationsWithBudget();
  for(const registration of registrations){await boundedRegistrationUpdate(registration);if(await activateWaitingWorker(registration,version)){activated=true;break}}
 }catch(error){activationError=error instanceof Error?error.message:'Die Updatevorbereitung ist fehlgeschlagen.'}
 // Nach einem realen Controllerwechsel besitzt ausschließlich der neue Service
 // Worker das Navigationsrecht. Ein zweiter location.replace()-Sprung würde auf
 // iOS/PWA unter Umständen noch durch den alten Controller bedient.
 if(activated){schedulePostActivationNavigation(version);return;}
 const pending=registrations.some(registration=>Boolean(registration.waiting||registration.installing));
 clearReloadAttempt();
 if(pending){removeUpdateNotice();showUpdateNotice(version,undefined,'Das Update wird noch vollständig vorbereitet. MID übernimmt es automatisch, sobald die neue App-Shell geprüft ist.');scheduleActivationRetry(version);return}
 // Ein kontrollierter Client darf nicht durch einen Reload unter dem alten Worker
 // scheinbar auf die neue Version wechseln. Stattdessen bleibt die Sitzung stabil
 // und ein erneuter expliziter Updateversuch ist möglich.
 if(navigator.serviceWorker?.controller){removeUpdateNotice();showUpdateNotice(version,undefined,activationError||'Die neue Release-Datei ist am App-Cache noch nicht vollständig angekommen. Die aktuelle Version bleibt aktiv; MID prüft automatisch erneut.');scheduleActivationRetry(version,UPDATE_DISCOVERY_RETRY_MS);return}
 removeUpdateNotice();const url=new URL(location.href);url.searchParams.delete('mid-update');url.searchParams.set('mid-refresh',version);url.searchParams.set('_mid_reload',String(Date.now()));location.replace(url.toString());
}
function removeUpdateNotice(){document.querySelector<HTMLElement>('[data-mid-update-notice]')?.remove()}
function showUpdateNotice(version:string,releasedAt?:string,statusText?:string){
  if(dismissedVersion===version)return;
  let notice=document.querySelector<HTMLElement>('[data-mid-update-notice]');
  if(notice?.dataset.version===version)return;
  notice?.remove();notice=document.createElement('aside');notice.dataset.midUpdateNotice='1';notice.dataset.version=version;notice.className='mid-update-notice '+workspaceStyles.updateNotice;notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');
  const copy=document.createElement('div');copy.className='mid-update-copy';const strong=document.createElement('strong');strong.id='mid-update-title';notice.setAttribute('aria-labelledby',strong.id);strong.textContent=statusText?'MID-Update noch nicht aktiviert':'Neue MID-Version verfügbar';const small=document.createElement('small');small.id='mid-update-description';const date=releasedAt?new Date(releasedAt):null;small.textContent=statusText?`Version ${version}: ${statusText}`:`Version ${version} ist verfügbar${date&&Number.isFinite(date.getTime())?` · ${formatDisplayDateTime(date,undefined,{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}`:''}. MID lädt und prüft das Update beim Klick; anschließend startet die App mit der neuen Version neu.`;copy.append(strong,small);
  const autoLabel=document.createElement('label');autoLabel.className='mid-update-auto';const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.checked=autoUpdateEnabled();const autoText=document.createElement('span');autoText.textContent='Updates automatisch laden und aktivieren';autoLabel.append(checkbox,autoText);
  const actions=document.createElement('div');actions.className='mid-update-actions';const later=document.createElement('button');later.type='button';later.className='secondary';later.textContent='Für diese Sitzung ausblenden';later.addEventListener('click',()=>{dismissedVersion=version;cancelActivationRetry(version);clearReloadAttempt();removeUpdateNotice()});const reload=document.createElement('button');reload.type='button';reload.className='primary';reload.setAttribute('aria-describedby',small.id);reload.textContent=statusText?'Update erneut laden':'Update laden und aktivieren';reload.addEventListener('click',()=>{cancelActivationRetry(version);clearReloadAttempt();void reloadForVersion(version)});actions.append(later,reload);
  checkbox.addEventListener('change',()=>{setAutoUpdate(checkbox.checked);if(checkbox.checked){dismissedVersion='';cancelActivationRetry(version);clearReloadAttempt();void reloadForVersion(version)}});
  notice.append(copy,autoLabel,actions);document.body.append(notice);
}
async function checkVersion(force=false){
  const now=Date.now();if(!force&&now-lastVersionCheck<VERSION_CHECK_THROTTLE)return;if(versionCheckPromise)return versionCheckPromise;
  lastVersionCheck=now;versionCheckPromise=(async()=>{try{const url=new URL('./version.json',document.baseURI);url.searchParams.set('_mid',String(Date.now()));const response=await boundedNativeFetch(url,{cache:'no-store',headers:{'cache-control':'no-cache','pragma':'no-cache'}},8000);if(!response.ok)return;const descriptor=await response.json() as VersionDescriptor,remote=String(descriptor.version||'').trim();if(!remote)return;if(!isNewerVersion(remote,VERSION)){removeUpdateNotice();try{sessionStorage.removeItem(RELOAD_ATTEMPT_KEY)}catch{}return}if(dismissedVersion===remote)return;if(autoUpdateEnabled()){if(recentReloadAttempt(remote))return;await reloadForVersion(remote);return}showUpdateNotice(remote,descriptor.releasedAt)}catch{}finally{versionCheckPromise=null}})();return versionCheckPromise;
}
function setupVersionChecks(){cleanUpdateQuery();void checkVersion(true);window.setInterval(()=>{if(document.visibilityState==='visible')void checkVersion()},VERSION_CHECK_INTERVAL);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')void checkVersion(true)});window.addEventListener('online',()=>{cancelActivationRetry();clearReloadAttempt();void checkVersion(true)});window.addEventListener('pageshow',()=>void checkVersion(true));window.addEventListener('focus',()=>void checkVersion())}

function improveWarningMessage(){const message=document.querySelector<HTMLElement>('.official-warnings.unavailable small');if(message&&/failed to fetch/i.test(message.textContent||''))message.textContent='Amtliche Warnungen konnten vom Desktop-Browser nicht geladen werden. MID hat den Abruf automatisch wiederholt; bitte Netzwerk oder Inhaltsfilter prüfen.'}
function enhance(){if(enhancing)return;enhancing=true;try{enhanceVersion();enhanceChartToggles();enhanceWidget();improveWarningMessage()}finally{enhancing=false}}
function scheduleEnhance(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;enhance()})}
function scheduleEnhanceAfterResize(){window.clearTimeout(enhancementResizeTimer);enhancementResizeTimer=window.setTimeout(scheduleEnhance,160)}
function mutationTouchesEnhancement(records:MutationRecord[]){
 for(const record of records){
  const target=record.target instanceof Element?record.target:null;
  if(target&&(target.matches(ENHANCEMENT_SELECTOR)||target.closest('.brand-version,.official-warnings.unavailable,.app>footer')))return true;
  for(const node of record.addedNodes)if(node instanceof Element&&(node.matches(ENHANCEMENT_SELECTOR)||node.querySelector(ENHANCEMENT_SELECTOR)))return true;
 }
 return false;
}
function enhancementInteraction(event:Event){const target=event.target instanceof Element?event.target:null;if(!target)return;if(target.closest('.trend-legend,.rain-legend,.widget-controls,.weatherwidget'))scheduleEnhance()}
function connectEnhancementObserver(){
 const next=(document.querySelector<HTMLElement>('.app')??document.body);if(enhancementRoot===next)return;
 if(enhancementRoot){enhancementRoot.removeEventListener('click',enhancementInteraction,true);enhancementRoot.removeEventListener('change',enhancementInteraction,true)}
 enhancementObserver?.disconnect();enhancementRoot=next;
 enhancementObserver=new MutationObserver(records=>{if(enhancementRoot===document.body&&document.querySelector('.app')){connectEnhancementObserver();return}if(mutationTouchesEnhancement(records))scheduleEnhance()});
 enhancementObserver.observe(next,{subtree:true,childList:true});
 next.addEventListener('click',enhancementInteraction,true);next.addEventListener('change',enhancementInteraction,true);
}
function start(){enhance();setupVersionChecks();connectEnhancementObserver();window.addEventListener('resize',scheduleEnhanceAfterResize,{passive:true});window.addEventListener('orientationchange',scheduleEnhanceAfterResize,{passive:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();

export{};
