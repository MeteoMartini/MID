import {readStoredJsonCache,writeStoredJsonCache} from './cachePolicy';
import {fetchWorkerJson} from './workerClient';
import {evidenceNumber,evidencePositiveHours} from './extremeEvidenceNumeric';

export type ExtremeHazardKind='thunderstorm'|'rain'|'wind'|'snow'|'ice';
export type ExtremeHazardId='overall'|ExtremeHazardKind;

export type ExtremeOutlookSignal={
 intensity:1|2|3|4;
 intensityLabel:string;
 probability:number;
 probabilityBand:'P0'|'P1'|'P2'|'P3'|'P4';
 drivers:string[];
 subhazards:string[];
 metrics:Record<string,number|string|undefined>;
};

export type ExtremeOutlookCellPeriod={
 hazards:Partial<Record<ExtremeHazardKind,ExtremeOutlookSignal>>;
 probabilityFields?:Partial<Record<ExtremeHazardKind,[number,number,number,number]>>;
 dominant?:ExtremeHazardKind;
};

export type ExtremeOutlookCell={
 id:string;
 row:number;
 col:number;
 lat:number;
 lon:number;
 region:string;
 elevationM:number;
 periods:Record<string,ExtremeOutlookCellPeriod>;
};

export type ExtremeOutlookPeriod={
 id:string;
 label:string;
 startHour:number;
 endHour:number;
 start:string;
 end:string;
};

export type ExtremeOutlookThresholds={
 probability:{bands:Array<{id:string;min:number;max:number;label:string}>;overviewMin:number;hazardMin:number;extremeExceptionMin:number};
 intensity:{levels:Array<{id:number;label:string}>};
 rain:{unit:string;windows:number[];levels:Array<{intensity:number;values:Record<string,number>}>};
 wind:{unit:string;terrainBands:Array<{id:string;label:string;maxElevationM:number|null;levels:number[]}>};
 snow:{unit:string;windows:number[];terrainMultipliers:Record<string,number>;mountainAboveM?:number;levels:Array<{intensity:number;values:Record<string,number>;mountainValues?:Record<string,number>}>};
 ice:{unit:string;levels:Array<{intensity:number;value:number;durationHours?:number}>};
 thunderstorm:{capeJkg:number[];lapseRateKkm:number[];shearMs:number[];companions?:{gustKmh:number[];rainMm:(number|null)[]};note:string};
};

export type ExtremeWeatherOutlook={
 scope:'Mitteleuropa';
 provider:string;
 model:string;
 modelRun?:string;
 checkedAt:string;
 version?:string;
 delivery?:'worker'|'browser-direct'|'local-cache';
 fallbackReason?:string;
 stale?:boolean;
 staleReason?:string;
 /** Älterer gemeinsamer Stand, den derselbe Aufruf ersetzt. */
 interim?:boolean;
 officialWarning:false;
 periods:ExtremeOutlookPeriod[];
 cells:ExtremeOutlookCell[];
 grid:{rows:number;cols:number;latStep:number;lonStep:number;pointCount:number;availablePointCount?:number;bounds:{south:number;west:number;north:number;east:number};analysisBounds?:{south:number;west:number;north:number;east:number}};
 thresholds:ExtremeOutlookThresholds;
 quality:{ensembleMembers:number;probabilityMethod:string;modelResolution:string;displayGrid:string;dataCoveragePct?:number;diagnosticCoveragePct:number;nowcastObservation?:{provider?:string;observedAt?:string;ageMinutes?:number;cells?:number};limitations:string[]};
 error?:string;
};

export type ResolvedExtremeSignal=ExtremeOutlookSignal&{hazard:ExtremeHazardKind};

export const EXTREME_HAZARDS:Array<{id:ExtremeHazardId;label:string;shortLabel:string;description:string}>=[
 {id:'overall',label:'Gesamtlage',shortLabel:'Gesamt',description:'Je Rasterfeld das stärkste Signal'},
 {id:'thunderstorm',label:'Gewitter',shortLabel:'Gewitter',description:'Konvektion, Hagel, Downburst und Gewitterregen'},
 {id:'rain',label:'Stark-/Dauerregen',shortLabel:'Regen',description:'Regen in 1, 6, 12 und 24 Stunden'},
 {id:'wind',label:'Sturm',shortLabel:'Sturm',description:'Böen nach den DWD-Stufen'},
 {id:'snow',label:'Schnee',shortLabel:'Schnee',description:'Neuschnee in 6, 12 und 24 Stunden'},
 {id:'ice',label:'Eisregen',shortLabel:'Eisregen',description:'Gefrierender Regen mit Glatteis; überfrierende Nässe und Schneeglätte sind nicht enthalten'}
];

export const EXTREME_INTENSITY_COLORS:Record<1|2|3|4,string>={1:'#f4d03f',2:'#f08a24',3:'#d9363e',4:'#8f174f'};
export const EXTREME_INTENSITY_LABELS:Record<1|2|3|4,string>={1:'Wettergefahr',2:'markante Wettergefahr',3:'Unwetterpotenzial',4:'extremes Unwetterpotenzial'};
export function extremeProbabilityBand(probability:number):ExtremeOutlookSignal['probabilityBand']{const rounded=Math.max(0,Math.min(100,Math.round(Number(probability)||0)));return rounded>=80?'P4':rounded>=60?'P3':rounded>=30?'P2':rounded>=10?'P1':'P0'}

const OUTLOOK_CACHE_PREFIX='mid:extreme-outlook:';
const OUTLOOK_PAYLOAD_PREFIX=`${OUTLOOK_CACHE_PREFIX}payload:`;
const OUTLOOK_CACHE_KEY=`${OUTLOOK_PAYLOAD_PREFIX}v6`;
const WORKER_LIMIT_KEY=`${OUTLOOK_CACHE_PREFIX}worker-limit-until:v1`;
const OUTLOOK_FRESH_MS=20*60*1000;
const OUTLOOK_STALE_MS=12*60*60*1000;
const EXTENDED_CACHE_KEY='mid:extreme-outlook:extended-payload:v4';
const EXTENDED_FRESH_MS=3*60*60*1000;
const EXTENDED_STALE_MS=24*60*60*1000;
/** The shared Worker result is up to 30 min old by design; only later is it really outdated. */
const SHORT_WORKER_STALE_MS=60*60*1000;
const SHORT_WORKER_TIMEOUT_MS=18000,EXTENDED_WORKER_TIMEOUT_MS=24000;

function browserStorage(){try{return typeof localStorage==='undefined'?undefined:localStorage}catch{return undefined}}
function validOutlook(value:unknown):value is ExtremeWeatherOutlook{const data=value as ExtremeWeatherOutlook|undefined,bounds=data?.grid?.bounds;const coverage=Number(data?.quality?.dataCoveragePct??100);return Boolean(data&&data.scope==='Mitteleuropa'&&Array.isArray(data.periods)&&data.periods.length&&Array.isArray(data.cells)&&data.cells.length&&data.grid?.pointCount&&coverage>=60&&bounds&&bounds.west<=-3.84&&bounds.east>=20.2&&bounds.south<=43.2&&bounds.north>=57.99&&data.thresholds?.probability)}
function readOutlookCache(maxAgeMs:number){const storage=browserStorage();if(!storage)return undefined;const value=readStoredJsonCache<ExtremeWeatherOutlook>(storage,OUTLOOK_CACHE_KEY,maxAgeMs);const age=Date.now()-Date.parse(value?.checkedAt||'');return validOutlook(value)&&Number.isFinite(age)&&age>=-10*60*1000&&age<=maxAgeMs?value:undefined}
function writeOutlookCache(value:ExtremeWeatherOutlook){const storage=browserStorage();if(!storage)return;writeStoredJsonCache(storage,OUTLOOK_CACHE_KEY,value,[OUTLOOK_PAYLOAD_PREFIX],2,OUTLOOK_STALE_MS)}
function validExtendedOutlook(value:unknown):value is ExtremeWeatherOutlook{
 if(!validOutlook(value))return false;
 const expected=[['48-72',48,72],['72-96',72,96],['96-120',96,120],['120-144',120,144],['144-168',144,168]] as const;
 if(value.periods.length<1||value.periods.length>expected.length||!value.checkedAt||!Number.isFinite(Date.parse(value.checkedAt))||value.officialWarning!==false)return false;
 for(let index=0;index<value.periods.length;index++){
  const period=value.periods[index],spec=expected[index];
  if(!period||period.id!==spec[0]||period.startHour!==spec[1]||period.endHour!==spec[2]||!Number.isFinite(Date.parse(period.start))||!Number.isFinite(Date.parse(period.end))||Date.parse(period.end)-Date.parse(period.start)!==(spec[2]-spec[1])*3600000||(index>0&&Date.parse(period.start)!==Date.parse(value.periods[index-1].end)))return false;
 }
 const coverage=value.quality?.dataCoveragePct;
 if(!Number.isFinite(value.grid.pointCount)||value.grid.pointCount<=0||!Number.isFinite(value.quality?.ensembleMembers)||value.quality.ensembleMembers<=0||typeof coverage!=='number'||!Number.isFinite(coverage)||coverage<60||coverage>100)return false;
 for(const cell of value.cells){if(!cell||!Number.isFinite(cell.lat)||!Number.isFinite(cell.lon)||!value.periods.every(spec=>{const hazards=cell.periods?.[spec.id]?.hazards;return hazards!==null&&typeof hazards==='object'&&!Array.isArray(hazards)}))return false;}
 return true;
}
function readExtendedOutlookCache(maxAgeMs:number){
 const storage=browserStorage();if(!storage)return undefined;
 const value=readStoredJsonCache<ExtremeWeatherOutlook>(storage,EXTENDED_CACHE_KEY,maxAgeMs);
 if(!validExtendedOutlook(value))return undefined;
 // A recently written cache entry is not proof of a recently computed forecast.
 const age=Date.now()-Date.parse(value.checkedAt);
 return age>=-10*60*1000&&age<=maxAgeMs?value:undefined;
}
function writeExtendedOutlookCache(value:ExtremeWeatherOutlook){const storage=browserStorage();if(storage)writeStoredJsonCache(storage,EXTENDED_CACHE_KEY,value,['mid:extreme-outlook:extended-payload:'],1,EXTENDED_STALE_MS)}
/** Synchronous verified preview; its timestamp is the true forecast calculation time, not the cache write time. */
export function previewExtremeWeatherOutlook(range:'short'|'extended'):ExtremeWeatherOutlook|null{
 const value=range==='extended'?readExtendedOutlookCache(EXTENDED_STALE_MS):readOutlookCache(OUTLOOK_STALE_MS);
 if(!value)return null;
 const age=Date.now()-Date.parse(value.checkedAt),limit=range==='extended'?EXTENDED_FRESH_MS:OUTLOOK_FRESH_MS;
 const stale=Boolean(value.stale)||age>limit;
 return {...value,delivery:'local-cache',stale,staleReason:stale?'Gesicherter, älterer Modellausblick. Die Daten werden beim Öffnen erneut geprüft; fehlende aktuelle Daten bedeuten keine Entwarnung.':undefined};
}
function errorText(error:unknown){return error instanceof Error?error.message:String(error||'unbekannter Fehler')}
export function isExtremeChunkLoadError(error:unknown){return /importing a module script failed|failed to fetch dynamically imported module|error loading dynamically imported module|dynamically imported module|module script.*failed|Eine App-Ressource konnte nicht geladen werden/i.test(errorText(error))}
function abortReason(signal?:AbortSignal){return signal?.reason instanceof Error?signal.reason:new DOMException('Vorgang abgebrochen.','AbortError')}
function throwIfAborted(signal?:AbortSignal){if(signal?.aborted)throw abortReason(signal)}
function dailyWorkerLimit(error:unknown){return/(?:daily api request limit exceeded|try again tomorrow|t[aä]gliches? (?:api-)?(?:anfrage|aufruf|request)[ -]?(?:limit|kontingent)|tageskontingent)/i.test(errorText(error))}
function storedWorkerLimitUntil(){try{const storage=browserStorage();if(!storage)return 0;const value=Number(storage.getItem(WORKER_LIMIT_KEY));return Number.isFinite(value)&&value>Date.now()?value:0}catch{return 0}}
function rememberWorkerLimit(){const storage=browserStorage();if(!storage)return;const now=new Date(),until=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+1,0,15);try{storage.setItem(WORKER_LIMIT_KEY,String(until))}catch{}}
function clearWorkerLimit(){try{browserStorage()?.removeItem(WORKER_LIMIT_KEY)}catch{}}
function directFallbackReason(error:unknown,skipped=false){
 const reason=errorText(error);
 const cause=skipped?'Der zentrale Datenweg wird wegen eines zuvor erreichten Tageskontingents vorübergehend übersprungen.':dailyWorkerLimit(error)?'Der zentrale Datenweg meldete ein Tageskontingent.':/Zeitüberschreitung|TimeoutError|timed out|timeout/i.test(reason)?'Der zentrale Datenweg hat das begrenzte Zeitfenster überschritten.':/nicht vollständig|ungültig|Antwortformat|vollständigen Mitteleuropa/i.test(reason)?'Die zentrale Antwort erfüllte den Datenvertrag nicht.':'Der zentrale Datenweg war vorübergehend nicht erreichbar.';
 return cause+' Die aktuelle Prognose wurde direkt aus ICON-D2-EPS und ICON-D2 berechnet.';
}

export async function loadExtremeWeatherOutlook(signal?:AbortSignal,onInterim?:(value:ExtremeWeatherOutlook)=>void):Promise<ExtremeWeatherOutlook>{
 throwIfAborted(signal);
 const fresh=readOutlookCache(OUTLOOK_FRESH_MS);if(fresh&&!fresh.stale)return{...fresh,delivery:'local-cache'};
 const workerSkipped=storedWorkerLimitUntil()>Date.now();let workerError:unknown=workerSkipped?new Error('Zentraler Datenweg vorübergehend ausgesetzt.'):undefined;
 if(!workerSkipped){
  try{
   const early=onInterim?await fetchWorkerJson<ExtremeWeatherOutlook>('dach-extreme-outlook',{phase_schema:'freezing-liquid-v1',interim:1},{purpose:'general',signal,timeoutMs:SHORT_WORKER_TIMEOUT_MS,cacheKey:'dach-extreme-outlook:interim'}):undefined;
   if(early?.interim&&validOutlook(early))onInterim?.({...early,delivery:'worker',stale:true,staleReason:'Älterer Stand, die neue Berechnung läuft. Neue Gewitter oder Starkregen können fehlen; keine Entwarnung.'});
   const worker=early&&!early.interim?early:await fetchWorkerJson<ExtremeWeatherOutlook>('dach-extreme-outlook',{phase_schema:'freezing-liquid-v1'}, {purpose:'general',signal,timeoutMs:SHORT_WORKER_TIMEOUT_MS,maxAgeMs:30*60*1000,staleIfErrorMs:6*60*60*1000,cacheKey:'dach-extreme-outlook:v6'});
   if(worker.error)throw new Error(worker.error);if(!validOutlook(worker))throw new Error('Der MID-Datendienst lieferte keinen vollständigen Mitteleuropa-Ausblick über das ICON-D2-Gebiet.');
   const age=Date.now()-Date.parse(worker.checkedAt);if(!Number.isFinite(age)||age< -10*60*1000)throw new Error('Der MID-Datendienst lieferte keine gültige Berechnungszeit.');
   const stale=Boolean(worker.stale)||age>SHORT_WORKER_STALE_MS;
   const result={...worker,delivery:'worker' as const,stale,staleReason:stale?'Der letzte vollständige Kurzfristausblick ist älter als eine Stunde; keine aktuelle Entwarnung.':undefined};clearWorkerLimit();writeOutlookCache(result);return result;
  }catch(error){throwIfAborted(signal);workerError=error;if(dailyWorkerLimit(error))rememberWorkerLimit()}
 }
 try{
  const {loadDirectDachExtremeOutlook}=await import('./extremeWeatherOutlookDirect.generated.js'),direct=await loadDirectDachExtremeOutlook(signal);throwIfAborted(signal);if(!validOutlook(direct))throw new Error('Der Direktabruf lieferte keinen vollständigen Mitteleuropa-Ausblick über das ICON-D2-Gebiet.');
  const result={...direct,delivery:'browser-direct' as const,fallbackReason:directFallbackReason(workerError,workerSkipped)};writeOutlookCache(result);return result;
 }catch(directError){
  throwIfAborted(signal);const stale=readOutlookCache(OUTLOOK_STALE_MS);if(stale)return{...stale,delivery:'local-cache',stale:true,staleReason:'Die aktuellen Datenwege sind vorübergehend nicht erreichbar; der letzte lokal gesicherte Ausblick wird weiter angezeigt.'};
  if(isExtremeChunkLoadError(directError))throw new Error('Eine App-Ressource konnte nicht geladen werden. Bitte die App einmal neu laden; gespeicherte Wetterdaten bleiben erhalten.');
  void workerError;void directError;throw new Error('Die aktuellen MID-Datenwege für ICON-D2-EPS sind momentan nicht erreichbar. Bitte erneut laden; ein vorhandener Ausblick wird lokal als Ausfallsicherung vorgehalten.');
 }
}

/** Bind display metadata to the chosen field level; never reuse a different level's measurements. */
export function extremeThresholdMetricsForSignal(thresholds:ExtremeOutlookThresholds,signal:ResolvedExtremeSignal,intensity:ExtremeOutlookSignal['intensity'],probability:number){
 const metrics={...(signal.metrics||{})},sameLevel=signal.intensity===intensity,levelKey=`I${intensity}`;
 const levelEvidence=(kind:string,suffix:string,legacyKey:string)=>evidenceNumber(metrics[`${kind}${levelKey}${suffix}`]??(sameLevel?metrics[legacyKey]:undefined))??undefined;
 if(signal.hazard==='rain'||signal.hazard==='snow'){
  const kind=signal.hazard,window=evidencePositiveHours(metrics[`${kind}${levelKey}WindowHours`])??(sameLevel?(evidencePositiveHours(metrics.thresholdWindowHours)??evidencePositiveHours(metrics.windowHours)):null);
  metrics.windowHours=window??undefined;metrics.thresholdWindowHours=window??undefined;
  if(kind==='rain'){
   metrics.rainMm=levelEvidence(kind,'Mean','rainMm');metrics.rainSpreadMm=levelEvidence(kind,'Spread','rainSpreadMm');
   metrics.thresholdMm=window===null?undefined:thresholds.rain.levels[intensity-1]?.values?.[String(window)];
  }else{
   metrics.snowCm=levelEvidence(kind,'Mean','snowCm');metrics.snowSpreadCm=levelEvidence(kind,'Spread','snowSpreadCm');
   const level=thresholds.snow.levels[intensity-1],mountain=thresholds.snow.mountainAboveM!==undefined&&Number(metrics.elevationM)>thresholds.snow.mountainAboveM,threshold=window===null?undefined:(mountain?level?.mountainValues:level?.values)?.[String(window)],multiplier=thresholds.snow.terrainMultipliers[String(metrics.terrain??'lowland')];
   metrics.thresholdSnowCm=typeof threshold==='number'&&Number.isFinite(threshold)&&typeof multiplier==='number'&&Number.isFinite(multiplier)?threshold*multiplier:undefined;
  }
 }else if(signal.hazard==='wind'){
  const band=thresholds.wind.terrainBands.find(item=>item.id===String(metrics.terrain??'lowland'));
  metrics.gustKmh=levelEvidence('wind','Mean','gustKmh');metrics.gustSpreadKmh=levelEvidence('wind','Spread','gustSpreadKmh');metrics.thresholdGustKmh=band?.levels?.[intensity-1];
 }else if(signal.hazard==='ice'){
  const level=thresholds.ice.levels[intensity-1];metrics.thresholdGlazeMm=level?.value;metrics.thresholdDurationHours=level?.durationHours;
 }else{
  metrics.thresholdCapeJkg=thresholds.thunderstorm.capeJkg[intensity-1];metrics.thresholdLapseRateKkm=thresholds.thunderstorm.lapseRateKkm[intensity-1];metrics.thresholdShearMs=thresholds.thunderstorm.shearMs[intensity-1];
  const companions=thresholds.thunderstorm.companions,basis=metrics[`thunder${levelKey}Basis`];
  metrics.thresholdCompanionGustKmh=basis==='gust'?companions?.gustKmh[intensity-1]:undefined;metrics.thresholdCompanionRainMm=basis==='rain'?companions?.rainMm[intensity-1]??undefined:undefined;
 }
 metrics.thresholdProbability=probability;return metrics;
}

export function extremeSignalForCell(cell:ExtremeOutlookCell,periodId:string,hazard:ExtremeHazardId,thresholds:ExtremeOutlookThresholds,requestedIntensity?:ExtremeOutlookSignal['intensity']):ResolvedExtremeSignal|null{
 const period=cell.periods?.[periodId];if(!period)return null;
 const levels=extremeProbabilityLevelsForCell(cell,periodId,hazard);if(!levels)return null;
 const intensities=requestedIntensity?[requestedIntensity]:[4,3,2,1] as const;
 const intensity=intensities.find(level=>extremeSignalVisible({intensity:level,probability:levels[level-1]},hazard,thresholds));
 if(!intensity)return null;
 const probability=levels[intensity-1];
 // The metadata must explain the same maximum that is actually plotted.
 // A lower-probability hazard cannot label an unannotated stronger field.
 const candidates=EXTREME_HAZARDS.flatMap(({id})=>{
  if(id==='overall'||hazard!=='overall'&&id!==hazard)return[];
  const signal=period.hazards?.[id],field=extremeProbabilityLevelsForCell(cell,periodId,id);
  return validExtremeProbabilitySignal(signal)&&field?.[intensity-1]===probability?[{...signal,hazard:id}]:[];
 });
 const signal=candidates.sort((a,b)=>b.probability-a.probability)[0];if(!signal)return null;
 return {...signal,intensity,intensityLabel:EXTREME_INTENSITY_LABELS[intensity],probability,probabilityBand:extremeProbabilityBand(probability),metrics:extremeThresholdMetricsForSignal(thresholds,signal,intensity,probability)};
}

type ExtremeProbabilitySignal=Pick<ExtremeOutlookSignal,'intensity'|'probability'>;
function validExtremeProbabilitySignal(signal:ExtremeProbabilitySignal|null|undefined):signal is ExtremeProbabilitySignal{
 return Boolean(signal&&Number.isInteger(signal.intensity)&&signal.intensity>=1&&signal.intensity<=4&&typeof signal.probability==='number'&&Number.isFinite(signal.probability)&&signal.probability>=0&&signal.probability<=100);
}

/** A present but invalid 4-level field is missing evidence, never an all-clear. */
export function completeExtremeProbabilityLevels(value:unknown):value is [number,number,number,number]{
 return Array.isArray(value)&&value.length===4&&[0,1,2,3].every(index=>Object.hasOwn(value,index)&&typeof value[index]==='number'&&Number.isFinite(value[index])&&value[index]>=0&&value[index]<=100)&&[1,2,3].every(index=>value[index]<=value[index-1]);
}

export function extremeSignalVisible(signal:ExtremeProbabilitySignal|null|undefined,hazard:ExtremeHazardId,thresholds:ExtremeOutlookThresholds){
 if(!validExtremeProbabilitySignal(signal))return false;
 const minimum=hazard==='overall'?thresholds.probability.overviewMin:thresholds.probability.hazardMin;
 return signal.probability>=minimum||signal.intensity===4&&signal.probability>=thresholds.probability.extremeExceptionMin;
}

export function extremeProbabilityLevelsForCell(cell:ExtremeOutlookCell,periodId:string,hazard:ExtremeHazardId):[number,number,number,number]|null{
 if(hazard==='overall'){
  let combined:[number,number,number,number]|null=null;
  // Combine each known hazard before selecting an intensity. A rare I4 must
  // not suppress a different hazard's visible I2 in a legacy-only payload.
  for(const {id} of EXTREME_HAZARDS){
   if(id==='overall')continue;
   const levels=extremeProbabilityLevelsForCell(cell,periodId,id);
   if(!levels)continue;
   combined??=[0,0,0,0];
   for(let index=0;index<4;index++)combined[index]=Math.max(combined[index],levels[index]);
  }
  return combined;
 }
 const period=cell.periods?.[periodId],levels=period?.probabilityFields?.[hazard];
 if(completeExtremeProbabilityLevels(levels))return [...levels];
 const signal=period?.hazards?.[hazard];if(!validExtremeProbabilitySignal(signal)||signal.probability===0)return null;
 // Only positive legacy evidence can supply a render fallback; a zero summary
 // cannot prove a complete original all-clear probability field.
 return[1,2,3,4].map(level=>level<=signal.intensity?signal.probability:0) as [number,number,number,number];
}

export type ExtremeSignalSummary={intensity:1|2|3|4;probability:number}|'missing'|null;
/** Strongest signal the map would show; "missing" when no cell has data for this hazard. */
export function strongestExtremeSignal(data:ExtremeWeatherOutlook,periodId:string,hazard:ExtremeHazardId):ExtremeSignalSummary{
 let best:Exclude<ExtremeSignalSummary,'missing'>=null,known=false;
 for(const cell of data.cells){
  const levels=extremeProbabilityLevelsForCell(cell,periodId,hazard);if(!levels)continue;
  known=true;
  const intensity=([4,3,2,1] as const).find(level=>extremeSignalVisible({intensity:level,probability:levels[level-1]},hazard,data.thresholds));
  if(!intensity)continue;
  const probability=Math.max(5,Math.round(levels[intensity-1]/5)*5); // same 5-point steps as the map labels
  if(!best||intensity>best.intensity||intensity===best.intensity&&probability>best.probability)best={intensity,probability};
 }
 return known?best:'missing';
}

export function extremeProbabilityOpacity(probability:number){return probability>=80?.82:probability>=60?.7:probability>=30?.54:probability>=10?.4:.3}

export function strongestExtremeRegions(data:ExtremeWeatherOutlook,periodId:string,hazard:ExtremeHazardId,limit=8){
 const regions=new Map<string,{cell:ExtremeOutlookCell;signal:ResolvedExtremeSignal}>();
 for(const cell of data.cells){const signal=extremeSignalForCell(cell,periodId,hazard,data.thresholds);if(!extremeSignalVisible(signal,hazard,data.thresholds)||!signal)continue;const current=regions.get(cell.region);if(!current||signal.intensity>current.signal.intensity||signal.intensity===current.signal.intensity&&signal.probability>current.signal.probability)regions.set(cell.region,{cell,signal})}
 return [...regions.values()].sort((a,b)=>b.signal.intensity-a.signal.intensity||b.signal.probability-a.signal.probability).slice(0,limit);
}

export async function loadExtendedExtremeWeatherOutlook(signal?:AbortSignal,forceRefresh=false):Promise<ExtremeWeatherOutlook>{
 throwIfAborted(signal);
 const fresh=readExtendedOutlookCache(EXTENDED_FRESH_MS);
 if(fresh&&!forceRefresh&&!fresh.stale)return{...fresh,delivery:'local-cache'};
 // Show the last verified forecast immediately; caller explicitly revalidates
 // it in the background. No missing probability is silently changed to zero.
 if(!forceRefresh){
  const previous=readExtendedOutlookCache(EXTENDED_STALE_MS);
  if(previous)return{...previous,delivery:'local-cache',stale:true,staleReason:'Gesicherter Langfristausblick (älter als drei Stunden). Eine Aktualisierung wird geprüft; dies ist keine aktuelle amtliche Warnung.'};
 }
 const skipped=storedWorkerLimitUntil()>Date.now();let workerError:unknown=skipped?new Error('Zentraler Datenweg vorübergehend ausgesetzt.'):undefined;
 if(!skipped){
  try{
   const data=await fetchWorkerJson<ExtremeWeatherOutlook>('dach-extreme-outlook',{range:'extended'},{purpose:'general',signal,timeoutMs:EXTENDED_WORKER_TIMEOUT_MS,maxAgeMs:forceRefresh?0:EXTENDED_FRESH_MS,staleIfErrorMs:0,cacheKey:'dach-extreme-outlook:extended:v4'});
   throwIfAborted(signal);
   if(data.error||!validExtendedOutlook(data))throw new Error('Regionaler Langfristausblick derzeit nicht vollständig verfügbar.');
   const age=Date.now()-Date.parse(data.checkedAt),stale=Boolean(data.stale||age>EXTENDED_FRESH_MS);
   const result={...data,delivery:'worker' as const,stale,staleReason:stale?(data.staleReason||'Der letzte vollständige Modellstand ist älter als drei Stunden. Keine aktuelle Entwarnung.'):undefined};
   clearWorkerLimit();writeExtendedOutlookCache(result);return result;
  }catch(error){throwIfAborted(signal);workerError=error;if(dailyWorkerLimit(error))rememberWorkerLimit()}
 }
 try{
  const {loadDirectDachExtendedExtremeOutlook}=await import('./extremeWeatherOutlookDirect.generated.js');
  throwIfAborted(signal);
  const data=await loadDirectDachExtendedExtremeOutlook(signal) as ExtremeWeatherOutlook;
  throwIfAborted(signal);
  if(!validExtendedOutlook(data))throw new Error('Direkt berechneter Langfristausblick ist unvollständig.');
  const result={...data,delivery:'browser-direct' as const,stale:Boolean(data.stale||Date.now()-Date.parse(data.checkedAt)>EXTENDED_FRESH_MS),fallbackReason:'Der zentrale MID-Datenweg war vorübergehend nicht verfügbar. Der regionale Langfristausblick wurde direkt aus den tatsächlichen DWD ICON-EPS-Mitgliedern mit verfügbarer ECMWF-Böenergänzung berechnet.'};
  writeExtendedOutlookCache(result);return result;
 }catch(directError){
  throwIfAborted(signal);
  const stale=readExtendedOutlookCache(EXTENDED_STALE_MS);
  if(stale)return{...stale,delivery:'local-cache',stale:true,staleReason:'Live-Aktualisierung derzeit nicht möglich; letzter vollständiger Langfristausblick wird weiter angezeigt.'};
  if(isExtremeChunkLoadError(directError))throw new Error('Eine App-Ressource konnte nicht geladen werden. Bitte die App einmal neu laden; gespeicherte Wetterdaten bleiben erhalten.');
  if(dailyWorkerLimit(workerError))throw new Error('Der Wetterdatenweg hat sein Tageskontingent erreicht. Auch der direkte Ersatzabruf konnte keine vollständigen Daten liefern. Bitte später erneut laden.');
  if(/limit|ausgelastet|429/i.test(errorText(directError)))throw new Error('Der direkte Wetterdienst ist vorübergehend ausgelastet. Bitte später erneut laden.');
  throw new Error('Der regionale MID-Datendienst und der direkte Ersatzabruf sind derzeit nicht verfügbar. Bitte erneut laden.');
 }
}
