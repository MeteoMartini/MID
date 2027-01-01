import selection from './design-recoding/Selection.module.css'
import {useDisplayPreference,useRawDisplayPreference,displayBoolean} from './useDisplayPreference';
import trend from './design-recoding/Trend.module.css';
import {PeriodChart} from './design-recoding/PeriodChart';
import {useMemo} from 'react';
import {CloudRain,ThermometerSun} from 'lucide-react';
import {formatDecimalFixed} from './format';
import type {SeasonalMonth,SeasonalPointModel} from './seasonalForecast';

type Metric='temperature'|'precipitation';
type Props={models:SeasonalPointModel[]};
type ModelSeries={model:SeasonalPointModel;values:(number|null)[];color:string;dash?:string};

const MODEL_COLORS=[
 'var(--model-series-1)','var(--model-series-2)','var(--model-series-3)','var(--model-series-4)','var(--model-series-5)',
 'var(--model-series-6)','var(--model-series-7)','var(--model-series-8)','var(--model-series-9)','var(--model-series-10)','var(--model-series-11)','var(--model-series-12)'
];
const MODEL_DASH_CYCLES=['','7 3','3 3','10 3 2 3'];

function finite(value:number|null|undefined):value is number{return Number.isFinite(value)}
function metricValue(month:SeasonalMonth|undefined,metric:Metric,relative=true){if(!month)return null;return metric==='temperature'?month.temperatureAnomaly:relative?month.precipitationAnomalyPercent:month.precipitationAnomaly}
function formatValue(value:number|undefined|null,metric:Metric,relative=true){if(!finite(value))return'–';return metric==='temperature'?`${value>=0?'+':''}${formatDecimalFixed(value,1)} K`:relative?`${value>=0?'+':''}${Math.round(value)} %`:`${value>=0?'+':''}${formatDecimalFixed(value,1)} mm/Tag`}
function niceAbsMax(values:number[],metric:Metric){const minimum=metric==='temperature'?1:.5,max=Math.max(minimum,...values.map(value=>Math.abs(value)));if(max<=1)return Math.ceil(max*2)/2;if(max<=3)return Math.ceil(max);if(max<=10)return Math.ceil(max/2)*2;return Math.ceil(max/10)*10}

const readLegacyComparisonMetric=(raw:string|null):Metric=>raw==='precipitation'?'precipitation':'temperature';
const writeLegacyComparisonMetric=(value:Metric)=>value;

export default function LongRangeModelComparison({models}:Props){
 const [relative,setRelative]=useDisplayPreference('LongRangeModelComparison.relative',true,displayBoolean);
 const months=useMemo(()=>{const map=new Map<string,string>();models.forEach(model=>model.months.forEach(month=>map.set(month.date,map.get(month.date)??month.label)));return[...map.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,label])=>({date,label}))},[models]);
 const[metric,setMetric]=useRawDisplayPreference<Metric>('mid:long-range:comparison-metric','temperature',readLegacyComparisonMetric,writeLegacyComparisonMetric);

 if(models.length<2||!months.length)return null;
 const series:ModelSeries[]=models.map((model,index)=>({model,values:months.map(row=>metricValue(model.months.find(month=>month.date===row.date),metric,relative)),color:MODEL_COLORS[index%MODEL_COLORS.length],dash:MODEL_DASH_CYCLES[Math.floor(index/MODEL_COLORS.length)%MODEL_DASH_CYCLES.length]})).filter(item=>item.values.some(finite));

 const allValues=series.flatMap(item=>item.values.filter(finite)),absMax=niceAbsMax(allValues,metric),Icon=metric==='temperature'?ThermometerSun:CloudRain;
 return <section className={trend.card}><header><h4><Icon aria-hidden="true"/>Einzelmodelle · {metric==='temperature'?'Temperatur':'Niederschlag'}</h4><small>{series.length} Modellsysteme, alle verfügbaren numerischen Modelle · Null-Linie = jeweiliges Modellklima</small></header><div className={selection.switch} role="group" aria-label="Parameter"><button type="button" aria-pressed={metric==='temperature'} onClick={()=>setMetric('temperature')}>Temperatur</button><button type="button" aria-pressed={metric==='precipitation'} onClick={()=>setMetric('precipitation')}>Niederschlag</button></div>{metric==='precipitation'?<div className={selection.switch} role="group" aria-label="Einheit"><button type="button" aria-pressed={relative} onClick={()=>setRelative(true)}>Abweichung in %</button><button type="button" aria-pressed={!relative} onClick={()=>setRelative(false)}>Absolut · mm/Tag</button></div>:null}{metric==='precipitation'&&relative&&series.length<models.length?<p className={trend.note}>{models.length-series.length} Modell(e) ohne passende Monatsreferenz: Prozentabweichung nicht verfügbar. Absolute Abweichungen bleiben über den Umschalter erreichbar.</p>:null}<PeriodChart
  label={`${metric==='temperature'?'Temperatur':'Niederschlag'}: alle verfügbaren Saisonmodelle gemeinsam`}
  periods={months.map(month=>({id:month.date,label:month.label}))}
  sources={series.map(item=>({id:item.model.id,label:item.model.family,title:`${item.model.label} · Stand ${item.model.runLabel}`,meta:item.model.ensembleMembers>1?`${item.model.ensembleMembers} Member`:item.model.ensembleMembers===1?'1 Member':'Memberzahl nicht ausgewiesen',color:item.color,dash:item.dash,values:item.values,format:(value:number)=>formatValue(value,metric,relative)}))}
  scale={{low:-absMax,high:absMax,ticks:[absMax,absMax/2,0,-absMax/2,-absMax]}}
  tickLabel={tick=>`${tick>0?'+':''}${formatDecimalFixed(tick,1)} ${metric==='temperature'?'K':relative?'%':'mm/Tag'}`}
  zeroLine
 /></section>
}
