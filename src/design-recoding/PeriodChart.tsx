import {useId,useState,type ReactNode} from 'react';
import {CalendarMonthAxisLabel} from './CalendarMonthAxisLabel';
import {useSignalChartWidth} from '../useSignalChartWidth';
import s from './PeriodChart.module.css';

export type PeriodValue=number|null|undefined;
export type Period={id:string;label:string;/** Two-line axis label for week blocks; months use the shared calendar label. */axis?:readonly [string,string]};
export type PeriodPoint={mean:PeriodValue;low?:PeriodValue;high?:PeriodValue;q25?:PeriodValue;q75?:PeriodValue;reference?:PeriodValue;color?:string;detail?:string};
export type PeriodSeries={id:string;label:string;color:string;points:readonly PeriodPoint[];referenceLabel?:string;referenceColor?:string;format:(value:number)=>string;/** Overlapping series draw only P25–P75; the readout keeps P10–P90. */innerOnly?:boolean};
export type PeriodSource={id:string;label:string;color:string;values:readonly PeriodValue[];dash?:string;meta?:string;title?:string;format?:(value:number)=>string;/** Thin background member without legend entry or readout. */member?:boolean};
export type PeriodScale={low:number;high:number;ticks:readonly number[]};

const finite=(value:PeriodValue):value is number=>typeof value==='number'&&Number.isFinite(value);

/** Consecutive index runs with data. A gap always ends the run, so nothing is bridged. */
export function periodRuns(count:number,has:(index:number)=>boolean){
 const runs:number[][]=[];let run:number[]=[];
 for(let index=0;index<count;index++){if(has(index))run.push(index);else if(run.length){runs.push(run);run=[]}}
 if(run.length)runs.push(run);
 return runs;
}
export function periodLine(values:readonly PeriodValue[],x:(index:number)=>number,y:(value:number)=>number){
 return periodRuns(values.length,index=>finite(values[index])).filter(run=>run.length>1).map(run=>run.map((index,position)=>`${position?'L':'M'} ${x(index)} ${y(values[index] as number)}`).join(' ')).join(' ');
}
/** Closed plume per run; a single isolated period becomes a vertical range line. */
export function periodBand(low:readonly PeriodValue[],high:readonly PeriodValue[],x:(index:number)=>number,y:(value:number)=>number){
 return periodRuns(low.length,index=>finite(low[index])&&finite(high[index])&&low[index]!<=high[index]!).map(run=>run.length===1
  ?`M ${x(run[0])} ${y(low[run[0]]!)} L ${x(run[0])} ${y(high[run[0]]!)}`
  :`${run.map((index,position)=>`${position?'L':'M'} ${x(index)} ${y(high[index]!)}`).join(' ')}${[...run].reverse().map(index=>` L ${x(index)} ${y(low[index]!)}`).join('')} Z`).join(' ');
}

/** The one renderer for week and month periods: ranges, mean, reference and single models. */
export function PeriodChart({label,periods,series=[],sources=[],scale,tickLabel,zeroLine=false,className='',children}:{
 label:string;periods:readonly Period[];series?:readonly PeriodSeries[];sources?:readonly PeriodSource[];scale:PeriodScale;tickLabel:(value:number)=>string;zeroLine?:boolean;className?:string;children?:ReactNode;
}){
 const [chartRef,width]=useSignalChartWidth(),[selectedId,setSelectedId]=useState<string|null>(null),readoutId=useId();
 const height=250,top=20,bottom=48,right=14,tickLabels=scale.ticks.map(tickLabel),left=Math.max(30,...tickLabels.map(text=>text.length*7+14));
 const slot=(width-left-right)/Math.max(1,periods.length),x=(index:number)=>left+(index+.5)*slot,y=(value:number)=>top+(scale.high-value)/(scale.high-scale.low||1)*(height-top-bottom);
 const selected=periods.findIndex(period=>period.id===selectedId),toggle=(id:string)=>setSelectedId(current=>current===id?null:id);
 const hasValue=(index:number)=>series.some(row=>finite(row.points[index]?.mean))||sources.some(source=>!source.member&&finite(source.values[index]));
 const legendSources=sources.filter(source=>!source.member),has=(read:(point:PeriodPoint)=>boolean)=>series.some(row=>row.points.some(read));
 const outer=series.some(row=>!row.innerOnly&&row.points.some(point=>finite(point.low)&&finite(point.high))),inner=has(point=>finite(point.q25)&&finite(point.q75)),bandColor=series[0]?.color??'currentColor';
 return <div className={`${s.chart} ${className}`} data-period-chart="">
  <div ref={chartRef} className={s.stage}><svg viewBox={`0 0 ${width} ${height}`} role="group" aria-label={label}>
   {scale.ticks.map((tick,index)=><g key={tick} aria-hidden="true"><line className={zeroLine&&tick===0?'zero':'grid'} x1={left} x2={width-right} y1={y(tick)} y2={y(tick)}/><text className="axis-label" x={left-8} y={y(tick)+4} textAnchor="end">{tickLabels[index]}</text></g>)}
   <g aria-hidden="true">{periods.map((period,index)=><g key={period.id}><line className={s.verticalGrid} x1={x(index)} x2={x(index)} y1={top} y2={height-bottom}/>{period.axis
    ?slot<46&&index%2?null:<text className="month-label" x={x(index)} y={height-28} textAnchor="middle"><tspan x={x(index)}>{period.axis[0]}</tspan><tspan x={x(index)} dy={16}>{period.axis[1]}</tspan></text>
    :<CalendarMonthAxisLabel date={period.id} x={x(index)} y={height-28} slotWidth={slot}/>}</g>)}</g>
   {selected>=0?<rect className={s.selected} x={x(selected)-slot/2} y={top} width={slot} height={height-top-bottom} rx={6}/>:null}
   {series.map(row=><g key={row.id} style={{color:row.color}} data-period-series={row.id}>
    {row.innerOnly?null:<path className={s.outer} d={periodBand(row.points.map(point=>point.low),row.points.map(point=>point.high),x,y)}/>}
    <path className={s.inner} d={periodBand(row.points.map(point=>point.q25),row.points.map(point=>point.q75),x,y)}/>
   </g>)}
   {sources.map(source=><g key={source.id} style={{color:source.color}} {...(source.member?{'data-seasonal-member':source.id}:{'data-seasonal-source':source.id})}>
    <path className={source.member?s.member:s.source} strokeDasharray={source.dash||undefined} d={periodLine(source.values,x,y)}/>
    {!source.member&&(!series.length||source.values.filter(finite).length===1)?source.values.map((value,index)=>finite(value)?<circle key={periods[index].id} className={s.sourceDot} cx={x(index)} cy={y(value)} r={3.3}/>:null):null}
   </g>)}
   {series.map(row=>{const meanLine=periodLine(row.points.map(point=>point.mean),x,y);return <g key={row.id} style={{color:row.color}}>
    {row.referenceLabel?<path className={s.reference} style={{stroke:row.referenceColor}} d={periodLine(row.points.map(point=>point.reference),x,y)}/>:null}
    <path className={s.mean} d={meanLine}/>
    {row.points.map((point,index)=>finite(point.mean)?<circle key={periods[index].id} className={s.dot} cx={x(index)} cy={y(point.mean)} r={4.5} style={point.color?{fill:point.color}:undefined}/>:null)}
   </g>})}
   {periods.map((period,index)=><rect key={period.id} className={s.hit} x={x(index)-slot/2} y={0} width={slot} height={height} role="button" tabIndex={0} aria-label={`${period.label}: ${hasValue(index)?'Werte anzeigen':'keine Daten, Datenlücke'}`} aria-pressed={selected===index} aria-controls={readoutId} onClick={()=>toggle(period.id)} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();toggle(period.id)}else if(event.key==='Escape')setSelectedId(null)}}/>)}
  </svg></div>
  <div className={s.legend} aria-label="Legende">
   {series.map(row=><span key={row.id}><i className={s.line} style={{borderColor:row.color}}/>{row.label}</span>)}
   {series.filter(row=>row.referenceLabel&&row.points.some(point=>finite(point.reference))).map(row=><span key={`${row.id}-reference`}><i className={s.line} style={{borderColor:row.referenceColor??row.color,borderStyle:'dashed'}}/>{row.referenceLabel}</span>)}
   {outer?<span><i className={s.outerSwatch} style={{color:bandColor}}/>P10–P90</span>:null}{inner?<span><i className={s.innerSwatch} style={{color:bandColor}}/>P25–P75</span>:null}
   {legendSources.map(source=><span key={source.id} title={source.title}><svg aria-hidden="true" focusable="false" viewBox="0 0 24 8"><path d="M1 4H23" fill="none" stroke={source.color} strokeWidth={2.5} strokeDasharray={source.dash||undefined}/></svg>{source.label}{source.meta?<small>{source.meta}</small>:null}</span>)}
  </div>
  <div id={readoutId} className={s.readout} role="status">{selected<0?<span>Zeitraum antippen, um die Werte zu sehen.</span>:<>
   <strong>{periods[selected].label}</strong>
   {series.map(row=>{const point=row.points[selected];return <div key={row.id} style={{borderColor:row.color}}><b>{row.label}</b>{point&&finite(point.mean)?<>
    <span>{row.format(point.mean)}</span>
    {finite(point.q25)&&finite(point.q75)?<small>P25–P75: {row.format(point.q25)} bis {row.format(point.q75)}</small>:null}
    {finite(point.low)&&finite(point.high)?<small>P10–P90: {row.format(point.low)} bis {row.format(point.high)}</small>:null}
    {row.referenceLabel&&finite(point.reference)?<small>{row.referenceLabel}: {row.format(point.reference)}</small>:null}
    {point.detail?<small>{point.detail}</small>:null}
   </>:<span>keine Daten</span>}</div>})}
   {legendSources.map(source=>{const value=source.values[selected];return <div key={source.id} style={{borderColor:source.color}}><b>{source.label}</b><span>{finite(value)?(source.format??series[0]?.format??String)(value):'keine Daten'}</span></div>})}
  </>}</div>
  {children}
 </div>;
}
