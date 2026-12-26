import {calendarMonthLabel,niceChartScale} from './chartScale';
import {seasonalTraceDates,type SeasonalTrace} from './seasonalMemberAggregation';
import {seasonalMemberAnomalies} from './seasonalAnomalies';
import type {SeasonalMonth} from './seasonalForecast';
import {formatDecimalFixed} from './format';
import trend from './design-recoding/Trend.module.css';
import {PeriodChart} from './design-recoding/PeriodChart';
function quantile(values:number[],fraction:number){const sorted=[...values].sort((a,b)=>a-b),position=(sorted.length-1)*fraction,low=Math.floor(position),high=Math.ceil(position);return sorted[low]+(sorted[high]-sorted[low])*(position-low)}
export function SeasonalMemberPanel({traces:rawTraces,references}:{traces:SeasonalTrace[];references:SeasonalMonth[]}){
 const traces=seasonalMemberAnomalies(rawTraces,references);
 if(traces.length<2)return <p className={trend.note}>Keine SEAS5-Einzelmitglieder · Monatsmittel bleiben sichtbar.</p>;
 const dates=seasonalTraceDates(traces);
 return <section className={trend.panel} data-seasonal-members={traces.length}><h4 className={trend.heading}>ECMWF SEAS5 · Mitgliedskurven<small>{traces.length} Verläufe · Monatsanomalien</small></h4><div className={trend.pair}>{(['temperature','precipitation'] as const).map(metric=><SeasonalMemberChart key={metric} traces={traces} dates={dates} metric={metric}/>)}</div></section>;
}
function SeasonalMemberChart({traces,dates,metric}:{traces:SeasonalTrace[];dates:string[];metric:'temperature'|'precipitation'}){
  const rows=dates.map(date=>({date,values:traces.flatMap(trace=>{const value=trace.months.find(month=>month.date===date)?.[metric];return value!=null&&Number.isFinite(value)?[value]:[]})})),valid=rows.flatMap(row=>row.values);if(!valid.length)return <article className={trend.card}><header><strong>{metric==='temperature'?'Temperatur · Rauchfahne':'Niederschlag · Rauchfahne'}</strong></header><p className={trend.note}>Keine auswertbaren SEAS5-Mitgliedsanomalien: Modellklimareferenz oder gültige Mitgliedswerte fehlen.</p></article>;
  const missingMonths=rows.filter(row=>row.values.length===0).map(row=>new Date(`${row.date}T00:00:00Z`).toLocaleDateString('de-DE',{month:'short',year:'numeric',timeZone:'UTC'}));
  const scale=niceChartScale(valid,true),color=metric==='temperature'?'var(--param-temperature)':'var(--param-precipitation)',unit=metric==='temperature'?'K':'%',spread=(values:number[],fraction:number)=>values.length>=2?quantile(values,fraction):null;
  return <article key={metric} className={trend.card}><header><strong>{metric==='temperature'?'Temperatur · Rauchfahne':'Niederschlag · Rauchfahne'}</strong><small>{unit} · Abweichung zum zugehörigen SEAS5-Modellklima</small></header><PeriodChart
   label={`SEAS5 ${metric==='temperature'?'Temperatur':'Niederschlag'}: echte Monats-Mitgliedskurven`}
   periods={rows.map(row=>({id:row.date,label:calendarMonthLabel(row.date,false)}))}
   series={[{id:metric,label:'SEAS5-Mittel',color,format:value=>`${value>0?'+':''}${formatDecimalFixed(value,1)} ${unit}`,points:rows.map(({values})=>({mean:values.length?values.reduce((sum,value)=>sum+value,0)/values.length:null,low:spread(values,.1),q25:spread(values,.25),q75:spread(values,.75),high:spread(values,.9),detail:`${values.length} verfügbare Mitglieder`}))}]}
   sources={traces.map(trace=>({id:trace.id,label:trace.label,color,member:true,values:dates.map(date=>trace.months.find(month=>month.date===date)?.[metric])}))}
   scale={scale}
   tickLabel={tick=>formatDecimalFixed(tick,scale.decimals)}
   zeroLine
  />{missingMonths.length>0?<p className={trend.note}>Keine Monatsanomalie für {missingMonths.join(', ')}: keine gültigen SEAS5-Mitglieder, keine interpolierten Werte.</p>:null}</article>;
}
