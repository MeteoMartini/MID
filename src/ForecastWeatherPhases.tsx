import trend from './design-recoding/Trend.module.css';
import {formatDecimalFixed} from './format';

type Row={date:string;meanDayTemperature:number;regimeText:string;ensembleAvailable:boolean};
const dateLabel=(date:string)=>new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',timeZone:'UTC'}).format(new Date(`${date}T12:00:00Z`));

/** Scientific phase summary only. The unified workspace owns all day/chart/table navigation. */
export function ForecastWeatherPhases({series}:{series:Row[]}){
 const phases=[{label:'Tag 1–4',rows:series.slice(0,4)},{label:'Tag 5–9',rows:series.slice(4,9)},{label:'Tag 10–14',rows:series.slice(9,14)}].filter(phase=>phase.rows.length);
 return <div className={trend.periods} aria-label="Entwicklung nach drei Wetterphasen">
   {phases.map(phase=>{
    const temperatures=phase.rows.map(row=>row.meanDayTemperature).filter(Number.isFinite);
    const mean=temperatures.length?temperatures.reduce((sum,value)=>sum+value,0)/temperatures.length:null;
    const regimes=phase.rows.reduce<Record<string,number>>((counts,row)=>({...counts,[row.regimeText]:(counts[row.regimeText]??0)+1}),{});
    const character=Object.entries(regimes).sort((a,b)=>b[1]-a[1])[0]?.[0];
    const ensembleDays=phase.rows.filter(row=>row.ensembleAvailable).length;
    return <article key={phase.label}>
     <header><strong>{phase.label}</strong><small>{dateLabel(phase.rows[0].date)} – {dateLabel(phase.rows.at(-1)!.date)}</small></header>
     <span><b>{character??'Entwicklung offen'}</b><small>Ensemble {ensembleDays}/{phase.rows.length} Tage</small></span>
     <span><b>{mean!==null?`${formatDecimalFixed(mean,1)} °C`:'–'}</b><small>Tagesmittel</small></span>
    </article>;
   })}
  </div>;
}
