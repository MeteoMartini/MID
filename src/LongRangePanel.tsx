import {ModuleLoadingState} from './ModuleLoadingState';
import {readDurableStorageValue} from './storageSafety';
import {useDisplayPreference,displayChoice,displayBoolean} from './useDisplayPreference';
import './horizonInstruments.css';
import './midC16OutlookCharts.css';
import {niceChartScale} from './chartScale';
import {relativeSeasonalModels} from './seasonalAnomalies';
import {lazy,Suspense,useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {CloudRain,Info,RefreshCw,ThermometerSun} from 'lucide-react';
import {formatDecimalFixed} from './format';
import {loadSeasonalForecast,type SeasonalForecastBundle,type SeasonalMonth,type SeasonalPointModel} from './seasonalForecast';
import SubseasonalTrendPanel from './SubseasonalTrendPanel';
import LongRangeModelComparison from './LongRangeModelComparison';
import {SeasonalMemberPanel} from './SeasonalMemberPanel';
import {PeriodChart} from './design-recoding/PeriodChart';
import type {Location,WindUnit} from './weather';
import {ModuleHead} from './design-recoding/ModuleHead';

const LazyWeatherRegimePanel=lazy(()=>import('./WeatherRegimePanel'));

type Props={location:Location;locationName:string;advancedMode:boolean;windUnit:WindUnit;initialHorizon?:'46d'|'season'};
type Metric='temperature'|'precipitation';
type ChartUnit='K'|'%'|'mm/Tag';
type CombinedMonth={date:string;label:string;mean:number|null;low:number|null;q25:number|null;q75:number|null;high:number|null;modelCount:number;contributorLabels:string[]};
function finite(values:(number|null|undefined)[]){return values.filter((value):value is number=>Number.isFinite(value))}
function mean(values:number[]){return values.length?values.reduce((sum,value)=>sum+value,0)/values.length:null}
function temperatureAnomalyColor(value:number){const abs=Math.abs(value);if(abs<.15)return'#9ba8b2';if(value<0)return abs>=3?'#24439b':abs>=1.5?'#3f7ec4':abs>=.6?'#78b7df':'#b5d8ef';return abs>=3?'#a71930':abs>=1.5?'#db4c48':abs>=.6?'#ef8a72':'#f4c6b8'}
function precipitationAnomalyColor(value:number){const abs=Math.abs(value);if(abs<5)return'#a6afb5';if(value<0)return abs>=100?'#8c510a':abs>=50?'#bf812d':abs>=20?'#dfc27d':'#f1dfb5';return abs>=100?'#2166ac':abs>=50?'#35978f':abs>=20?'#80cdc1':'#c7e9df'}
function metricColor(value:number,metric:Metric){return metric==='temperature'?temperatureAnomalyColor(value):precipitationAnomalyColor(value)}
function singleValue(month:SeasonalMonth,metric:Metric,unit:ChartUnit){if(metric==='temperature')return month.temperatureAnomaly;return unit==='%'?month.precipitationAnomalyPercent:month.precipitationAnomaly}
function singleLow(month:SeasonalMonth,metric:Metric,unit:ChartUnit){if(metric==='temperature')return month.temperatureAnomalyLow;return unit==='%'?month.precipitationAnomalyPercentLow:month.precipitationAnomalyLow}
function singleQ25(month:SeasonalMonth,metric:Metric,unit:ChartUnit){if(metric==='temperature')return month.temperatureAnomalyQ25;return unit==='%'?month.precipitationAnomalyPercentQ25:month.precipitationAnomalyQ25}
function singleQ75(month:SeasonalMonth,metric:Metric,unit:ChartUnit){if(metric==='temperature')return month.temperatureAnomalyQ75;return unit==='%'?month.precipitationAnomalyPercentQ75:month.precipitationAnomalyQ75}
function singleHigh(month:SeasonalMonth,metric:Metric,unit:ChartUnit){if(metric==='temperature')return month.temperatureAnomalyHigh;return unit==='%'?month.precipitationAnomalyPercentHigh:month.precipitationAnomalyHigh}
function formatValue(value:number,unit:ChartUnit){if(unit==='K')return`${value>=0?'+':''}${formatDecimalFixed(value,1)} K`;if(unit==='%')return`${value>=0?'+':''}${Math.round(value)} %`;return`${value>=0?'+':''}${formatDecimalFixed(value,1)} mm/Tag`}
function quantile(values:number[],q:number){if(!values.length)return null;const sorted=[...values].sort((a,b)=>a-b),position=(sorted.length-1)*q,lower=Math.floor(position),upper=Math.ceil(position);if(lower===upper)return sorted[lower];const weight=position-lower;return sorted[lower]*(1-weight)+sorted[upper]*weight}
function buildCombinedMonths(models:SeasonalPointModel[],metric:Metric):CombinedMonth[]{const labels=new Map<string,string>();models.forEach(model=>model.months.forEach(month=>labels.set(month.date,labels.get(month.date)??month.label)));return[...labels.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,label])=>{const contributors=models.flatMap(model=>{const month=model.months.find(entry=>entry.date===date);if(!month)return[];const center=metric==='temperature'?month.temperatureAnomaly:month.precipitationAnomalyPercent;if(!Number.isFinite(center))return[];return[{label:model.family,center:Number(center)}]});const centers=contributors.map(item=>item.center);return{date,label,mean:mean(centers),low:quantile(centers,.1),q25:quantile(centers,.25),q75:quantile(centers,.75),high:quantile(centers,.9),modelCount:contributors.length,contributorLabels:contributors.map(item=>item.label)}})}
function combinedSummary(months:CombinedMonth[],unit:ChartUnit){const rows=months.filter((row):row is CombinedMonth&{mean:number}=>Number.isFinite(row.mean));if(!rows.length)return'Noch kein gemeinsames Multi-Modell-Signal verfügbar.';const strongest=rows.reduce((best,row)=>Math.abs(row.mean)>Math.abs(best.mean)?row:best,rows[0]);return`${strongest.label}: ${formatValue(strongest.mean,unit)} im gleichgewichteten Poor-Man’s-Ensemble-Mittel.`}
function modelContributionLabel(model:SeasonalPointModel){return model.ensembleMembers>1?`${model.ensembleMembers} Member`:model.ensembleMembers===1?'Einzellauf / deterministisch':'Modell-/Ensemble-Mittel'}
function singleModelSummary(model:SeasonalPointModel,metric:Metric,unit:ChartUnit){const rows=model.months.map(month=>({month,value:singleValue(month,metric,unit)})).filter((row):row is {month:SeasonalMonth;value:number}=>Number.isFinite(row.value));if(!rows.length)return'Noch kein numerisches Saison-Signal verfügbar.';const strongest=rows.reduce((best,row)=>Math.abs(row.value)>Math.abs(best.value)?row:best,rows[0]);return`${strongest.month.label}: ${formatValue(strongest.value,unit)} · ${model.family}${model.ensembleMembers>1?` (${model.ensembleMembers} Member)`:model.ensembleMembers===1?' (Einzellauf)':''}.`}
/** Monthly anomalies on the shared period renderer; the zero line is the model climate. */
function PlumeChart({months,metric,unit,combined=false,models=[]}:{months:CombinedMonth[]|SeasonalMonth[];metric:Metric;unit:ChartUnit;combined?:boolean;models?:SeasonalPointModel[]}){
 const rows=months.map(month=>'modelCount'in month?month:{date:month.date,label:month.label,mean:singleValue(month,metric,unit),low:singleLow(month,metric,unit),q25:singleQ25(month,metric,unit),q75:singleQ75(month,metric,unit),high:singleHigh(month,metric,unit),modelCount:1,contributorLabels:[]});
 const sources=models.map((model,index)=>({id:model.id,label:model.family,title:`${model.family} · ${model.runLabel}`,color:`var(--model-series-${index%12+1})`,dash:index>=12?'5 3':undefined,values:rows.map(row=>{const month=model.months.find(item=>item.date===row.date);return month?singleValue(month,metric,unit):null})}));
 const valid=finite([...rows.flatMap(row=>[row.mean,row.low,row.q25,row.q75,row.high]),...sources.flatMap(source=>source.values)]),nice=niceChartScale([...valid,...valid.map(value=>-value)],true),high=Math.max(Math.abs(nice.low),Math.abs(nice.high));
 return <PeriodChart
  label={metric==='temperature'?'Monatliche Temperaturanomalie':'Monatliche Niederschlagsanomalie'}
  periods={rows.map(row=>({id:row.date,label:row.label}))}
  series={[{id:metric,label:combined?'Multi-Modell-Mittel':'Modellmittel',color:sources.length>1?'var(--text)':metric==='temperature'?'var(--param-temperature)':'var(--param-precipitation)',format:value=>formatValue(value,unit),points:rows.map(row=>({...row,color:Number.isFinite(row.mean)?metricColor(Number(row.mean),metric):undefined,detail:combined&&row.modelCount>1?`${row.modelCount} Modellsysteme`:undefined}))}]}
  sources={sources}
  scale={{low:-high,high,ticks:[high,high/2,0,-high/2,-high]}}
  tickLabel={tick=>`${tick>0?'+':''}${formatDecimalFixed(tick,Math.max(nice.decimals,Number.isInteger(tick)?0:1))}${unit==='K'||unit==='%'?` ${unit}`:''}`}
  zeroLine
 ><div className={`long-range-scale ${metric}`} aria-hidden="true"><span>{metric==='temperature'?'kälter':'trockener'}</span><i/><span>normal</span><i/><span>{metric==='temperature'?'wärmer':'feuchter'}</span></div></PeriodChart>;
}

function dwdQualityLabel(classification:'better'|'similar'|'worse'|'unknown'){return classification==='better'?'signifikant besser':classification==='similar'?'vergleichbar':classification==='worse'?'schwächer':'noch ohne Einstufung'}
function dwdQualityDetails(metric:{mse:number|null;msess:number|null;rpss:number|null;correlation:number|null}){const values:string[]=[];if(Number.isFinite(metric.mse))values.push(`MSE ${formatDecimalFixed(Number(metric.mse),2)}`);if(Number.isFinite(metric.msess))values.push(`MSESS ${formatDecimalFixed(Number(metric.msess),2)}`);if(Number.isFinite(metric.rpss))values.push(`RPSS ${formatDecimalFixed(Number(metric.rpss),2)}`);if(Number.isFinite(metric.correlation))values.push(`r ${formatDecimalFixed(Number(metric.correlation),2)}`);return values.join(' · ')}
function dwdPrecipValue(period:NonNullable<SeasonalForecastBundle['dwdPerspective']>['periods'][number]){if(Number.isFinite(period.precipitationAnomalyPercent))return`${Number(period.precipitationAnomalyPercent)>=0?'+':''}${Math.round(Number(period.precipitationAnomalyPercent))} %`;if(Number.isFinite(period.precipitationAnomaly))return`${Number(period.precipitationAnomaly)>=0?'+':''}${formatDecimalFixed(Number(period.precipitationAnomaly),2)} mm/Tag`;return'–'}

function readLegacyLongRangeLegend(){try{return readDurableStorageValue('mid:long-range:legend-details')==='1'}catch{return false}}
export default function LongRangePanel({location,locationName,advancedMode,windUnit,initialHorizon}:Props){
 const[localHorizon,setLocalHorizon]=useDisplayPreference<'46d'|'season'>('LongRangePanel.horizon','46d',displayChoice('46d','season')),activeHorizon=initialHorizon??localHorizon,seasonSelected=activeHorizon==='season';
 const[data,setData]=useState<SeasonalForecastBundle|null>(null),[loading,setLoading]=useState(true),[refreshing,setRefreshing]=useState(false),[error,setError]=useState(''),[infoOpen,setInfoOpen]=useState(false),[legendOpen,setLegendOpen]=useDisplayPreference('LongRangePanel.legend',readLegacyLongRangeLegend(),displayBoolean);
 const controllerRef=useRef<AbortController|null>(null),weatherTrendRef=useRef<HTMLElement>(null),seasonalRef=useRef<HTMLElement>(null);
 const load=useCallback(async(refresh=false)=>{
  if(!seasonSelected)return;
  controllerRef.current?.abort();const controller=new AbortController();controllerRef.current=controller;
  if(refresh)setRefreshing(true);else setLoading(true);setError('');
  try{
   const value=await loadSeasonalForecast(location.latitude,location.longitude,controller.signal,{refresh});if(controller.signal.aborted)return;
   setData(value);
  }catch(reason){if(!controller.signal.aborted)setError(reason instanceof Error?reason.message:'Langfristdaten konnten nicht geladen werden.')}
  finally{if(controllerRef.current===controller)controllerRef.current=null;if(!controller.signal.aborted){setLoading(false);setRefreshing(false)}}
 },[location.latitude,location.longitude,seasonSelected]);
 useEffect(()=>{if(seasonSelected)void load(false);else{setData(null);setError('');setLoading(false);setRefreshing(false);setInfoOpen(false)}return()=>{controllerRef.current?.abort();controllerRef.current=null}},[load,seasonSelected]);
 useEffect(()=>{try{localStorage.setItem('mid:long-range:legend-details',legendOpen?'1':'0')}catch{}},[legendOpen]);
 useEffect(()=>{if(!initialHorizon)return;const target=initialHorizon==='season'?seasonalRef.current:weatherTrendRef.current;if(!target)return;const frame=window.requestAnimationFrame(()=>target.scrollIntoView({behavior:'smooth',block:'start'}));return()=>window.cancelAnimationFrame(frame)},[initialHorizon]);
 const memberTraces=data?.memberTraces??[];
 const models=useMemo(()=>relativeSeasonalModels(data?.pointModels??[]),[data?.pointModels]);
 const tempCombined=useMemo(()=>buildCombinedMonths(models,'temperature'),[models]),precipCombined=useMemo(()=>buildCombinedMonths(models,'precipitation'),[models]),multiModel=models.length>=2,singleModel=models.length===1?models[0]:null,showLegendDetails=advancedMode||legendOpen;
 const cacheLabel=data?.cacheStatus==='fresh-cache'?`Cache · ${data.cacheAgeMinutes??0} min`:data?.cacheStatus==='stale-cache'?`Fallback-Cache · ${data.cacheAgeMinutes??0} min`:data?.cacheStatus==='mixed-stale'?`teilweise Cache · ${data.cacheAgeMinutes??0} min`:'';
 return <section className="long-range-panel">
<ModuleHead eyebrow={seasonSelected?'Saison':'Witterungstrend'} title={`${seasonSelected?'Saisontrends':'46-Tage-Witterungstrend'} · ${locationName}`} description={seasonSelected?'Monats- und 3-Monats-Anomalien · inkl. DWD Deutschland-Perspektive':'Wochenvorhersage · ECMWF EC46 + NOAA GEFS'} note={seasonSelected&&cacheLabel?`Saisonvorhersagen · ${cacheLabel}`:null} actions={seasonSelected?<><button type="button" onClick={()=>void load(true)} disabled={refreshing} aria-label="Saisonvorhersagen ausdrücklich aktualisieren" title="Saisonvorhersagen neu abrufen"><RefreshCw size={17} className={refreshing?'spin':''}/></button><button type="button" className={infoOpen?'active':''} onClick={()=>setInfoOpen((value:boolean)=>!value)} aria-expanded={infoOpen} aria-controls="long-range-method-details" aria-label="Methodik und Quellen"><Info size={17}/></button></>:null}/>
   {!initialHorizon?<div className="long-range-horizon-selection" role="group" aria-label="Vorhersagehorizont"><button type="button" aria-pressed={!seasonSelected} onClick={()=>setLocalHorizon('46d')}>46 Tage</button><button type="button" aria-pressed={seasonSelected} onClick={()=>setLocalHorizon('season')}>Saison</button></div>:null}
   {seasonSelected&&infoOpen?<div className="long-range-info long-range-method-info" id="long-range-method-details">
     <section><strong>Aufbau</strong><p>Die Ansicht trennt den probabilistischen Wochenverlauf für Tag 15–46 von den saisonalen Monats- und 3-Monats-Anomalien. Saisonwerte sind keine Tagesprognose.</p><p>Das Poor-Man’s-Ensemble verwendet echte numerische Saisonwerte. Dafür sind keine EPS-Mitglieder zwingend. Ensemble-Rauchfahnen, Ensemble-Mittel und belastbare deterministische Modellmittel dürfen beitragen. Es gilt exakt eine Stimme je numerisch verfügbarem unabhängigen Modellsystem; viele Mitglieder erhöhen das Modellgewicht nicht. Reine Katalogmodelle ohne Zahlenwerte werden nicht dargestellt. Weitere unabhängige numerische Quellen erweitern den Vergleich automatisch.</p></section>
    <section><strong>Saisonquellen · unabhängiger Multi-Modell-Vergleich</strong>{models.length?<div className="long-range-source-list">{models.map((item:SeasonalPointModel)=><div key={item.id}><b>{item.family}</b><small>{modelContributionLabel(item)} · {item.ensembleMembers>1?`${item.ensembleMembers} Mitglieder`:'Ensemble-Mittel'} · Lauf {item.runLabel}</small></div>)}</div>:<p>Derzeit sind keine numerischen Saisonquellen geladen.</p>}
      {memberTraces.length?<p>SEAS5: {memberTraces.length} gelieferte Mitgliedskurven mit Abweichungen zum zugehörigen SEAS5-Modellklima: Temperatur in K, Niederschlag in %. Linie und P10–P90-/P25–P75-Bänder zeigen Mittel und Streuung der verfügbaren Mitglieder; angebrochene Monate und Datenlücken werden nicht aufgefüllt. Fehlende oder nicht positive Niederschlagsreferenzen bleiben Lücken; die Rohdaten werden nicht überschrieben.</p>:<p>SEAS5-Einzelmitglieder werden nur angezeigt, wenn echte Monatsverläufe geliefert wurden; aus Monatsmitteln wird keine Rauchfahne abgeleitet.</p>}
      {data?.dwdPerspective?<p>DWD GCFS2.2 / EPISODES bleibt eine eigenständige Deutschland-Perspektive. DWD Subseasonal EPISODES ist ein auf etwa 5 km heruntergerechneter ECMWF-IFS-Extended-Range-Pfad und zählt daher nicht als zweite unabhängige EC46-Stimme, sondern als regionaler Anker und Qualitätscheck. DWD liefert MSE/Pearson-r sowie, sofern vorhanden, MSESS/RPSS; MID leitet keine Skill-Einstufung aus Kartenfarben ab.</p>:null}
    </section>
    <section><strong>Aktualisierung</strong><p>Die langsamen Saisonquellen werden gemeinsam für vier Stunden zwischengespeichert. Bei einem temporären Quellfehler kann MID einen höchstens 36 Stunden alten letzten erfolgreichen Stand verwenden; „Aktualisieren“ fordert bewusst einen neuen Abruf an.</p></section>
   </div>:null}
  {!seasonSelected?<section ref={weatherTrendRef} className="long-range-subsection weather-trend-subsection" aria-label="Wochenvorhersage">
   <SubseasonalTrendPanel location={location} windUnit={windUnit}/>
   {advancedMode&&<Suspense fallback={null}><LazyWeatherRegimePanel location={location}/></Suspense>}
  </section>:null}
  {seasonSelected?<section ref={seasonalRef} className="long-range-subsection seasonal-forecast-subsection" aria-label="Monats- und 3-Monats-Trends">
  {loading&&!models.length?<ModuleLoadingState label="Saisonmodelle werden geladen …"/>:null}
  {error&&!models.length?<div className="long-range-error"><strong>Langfristdaten derzeit nicht verfügbar</strong><small>{error}</small></div>:null}
  {error&&models.length?<div className="long-range-info"><p><b>Aktualisierung nicht vollständig:</b> {error}</p></div>:null}
  {models.length?<section className="long-range-overview"><header><div><strong>{multiModel?'Saisonvergleich':`Saisontrend · ${singleModel?.family??models[0].family}`}</strong><small>{multiModel?`${models.length} unabhängige Familien · gleich gewichtet`:`Numerischer Monatsausblick · ${singleModel?modelContributionLabel(singleModel):'Modellmittel'}`}</small></div></header><div className="long-range-grid"><article><header><ThermometerSun size={18}/><div><strong>Temperatur · Monatsanomalien</strong><small>{multiModel?combinedSummary(tempCombined,'K'):singleModelSummary(models[0],'temperature','K')}</small></div></header><PlumeChart months={multiModel?tempCombined:models[0].months} metric="temperature" unit="K" combined={multiModel} models={models}/>{showLegendDetails?<footer><span>{multiModel?'Modellstreuung P10–P90 / P25–P75 · keine Eintrittswahrscheinlichkeit':'Band nur bei gelieferten Anomaliewerten; Roh-Mitglieder separat'}</span><span>{multiModel?'Linie = Poor-Man’s-Ensemble-Mittel':'Linie = Modell-/Ensemble-Mittel'}</span></footer>:null}</article><article><header><CloudRain size={18}/><div><strong>Niederschlag · Monatsanomalien</strong><small>{multiModel?combinedSummary(precipCombined,'%'):singleModelSummary(models[0],'precipitation','%')}</small></div></header><PlumeChart months={multiModel?precipCombined:models[0].months} metric="precipitation" unit="%" combined={multiModel} models={models}/><small className="long-range-reference-note">% zum jeweiligen Modellklima; ohne Monatsreferenz nur absolute Werte im Modellvergleich.</small>{showLegendDetails?<footer><span>Abweichung in % zum Monatsmittel des jeweiligen Modellklimas</span><span>{multiModel?'Modellstreuung P10–P90 / P25–P75 · keine Eintrittswahrscheinlichkeit':'Band nur bei tatsächlich gelieferten Anomaliequartilen'}</span></footer>:null}</article></div></section>:null}
  <SeasonalMemberPanel traces={data?.memberTraces??[]} references={data?.memberReferenceMonths??[]}/>
  <LongRangeModelComparison models={models}/>
  {!advancedMode?<div className="long-range-controls section-sticky-controls"><button type="button" className={`long-range-legend-toggle${legendOpen?' active':''}`} onClick={()=>setLegendOpen(value=>!value)} aria-expanded={legendOpen}>{legendOpen?'Legende kompakt':'Legende Details'}</button></div>:null}
  {data?.dwdPerspective?<section className="long-range-dwd"><header><div><span>DWD DEUTSCHLAND-PERSPEKTIVE</span><h4>{data.dwdPerspective.modelVersion} / {data.dwdPerspective.downscaling}</h4><p>3-Monats-Anomalien · Referenz {data.dwdPerspective.referencePeriod}{data.dwdPerspective.gridPoint?` · ${data.dwdPerspective.gridPoint.gridLabel} · ${Math.round(data.dwdPerspective.gridPoint.distanceKm)} km entfernt`:''}</p></div><em>Stand {data.dwdPerspective.runLabel}</em></header><div className="long-range-dwd-periods">{data.dwdPerspective.periods.map(period=><article key={period.id}><header><strong>{period.label}</strong>{period.startDate&&period.endDate?<small>{period.startDate} – {period.endDate}</small>:null}</header><div className="long-range-dwd-values"><span><small>Temperatur</small><b>{Number.isFinite(period.temperatureAnomaly)?`${Number(period.temperatureAnomaly)>=0?'+':''}${formatDecimalFixed(Number(period.temperatureAnomaly),1)} K`:'–'}</b><em className={`quality-${period.temperatureQuality.classification}`}>{dwdQualityLabel(period.temperatureQuality.classification)}</em>{advancedMode&&dwdQualityDetails(period.temperatureQuality)?<small>{dwdQualityDetails(period.temperatureQuality)}</small>:null}</span><span><small>Niederschlag</small><b>{dwdPrecipValue(period)}</b><em className={`quality-${period.precipitationQuality.classification}`}>{dwdQualityLabel(period.precipitationQuality.classification)}</em>{advancedMode&&dwdQualityDetails(period.precipitationQuality)?<small>{dwdQualityDetails(period.precipitationQuality)}</small>:null}</span></div></article>)}</div>{advancedMode?<footer>Qualität gegenüber Referenz/Klimatologie: MID zeigt die gelieferten DWD-QA-Maße MSE/Pearson-r und – sofern der Adapter die DWD-Skill-Auswertung mitliefert – MSESS/RPSS. Keine Skill-Einstufung wird aus Kartenfarben abgeleitet.</footer>:null}</section>:null}
  </section>:null}
 </section>
}
