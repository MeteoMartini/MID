import type {CSSProperties} from 'react';
import type {EnsembleDay,WindUnit} from './weather';
import {compactPrecipitationAmount} from './forecastAmountFormat';
import {aprRangeLabel} from './adaptivePrecipitationRanges';
import './radarForecastReadability.css';

export function forecastRangeValues(day:EnsembleDay|undefined){
 if(!day||!(day.memberCount>=2||day.modelCount>=2))return null;
 const range=(low:number,high:number,q25:number,q75:number)=>[low,high,q25,q75].every(Number.isFinite)&&low<=q25&&q25<=q75&&q75<=high?{low,high,q25,q75}:null;
 const temperature=range(day.maxLow,day.maxHigh,day.maxQ25,day.maxQ75),rain=range(day.precipitationLow,day.precipitationHigh,day.precipitationQ25,day.precipitationQ75);
 return temperature&&rain?{temperature,rain}:null;
}

type ParameterRange={key:string;label:string;low:number;high:number;q25:number;q75:number;point:number|undefined;unit:string};
export function adaptiveForecastRanges(day:EnsembleDay|undefined):ParameterRange[]{
 if(!day||!(day.memberCount>=2||day.modelCount>=2))return [];
 const entries:ParameterRange[]=[
  {key:'temperature',label:'Tmax',low:day.maxLow,high:day.maxHigh,q25:day.maxQ25,q75:day.maxQ75,point:day.maxMedian,unit:'°C'},
  {key:'minimum',label:'Tmin',low:day.minLow,high:day.minHigh,q25:day.minQ25,q75:day.minQ75,point:day.minMedian,unit:'°C'},
  {key:'rain',label:'Niederschlag',low:day.precipitationLow,high:day.precipitationHigh,q25:day.precipitationQ25,q75:day.precipitationQ75,point:day.precipitationMedian,unit:'mm'},
  {key:'wind',label:'Maximaler Mittelwind',low:day.windLow,high:day.windHigh,q25:day.windQ25,q75:day.windQ75,point:day.windMedian,unit:'kt'},
  {key:'gust',label:'Böen',low:day.gustLow,high:day.gustHigh,q25:day.gustQ25,q75:day.gustQ75,point:day.gustMedian,unit:'kt'},
 ];
 return entries.filter(r=>[r.low,r.high,r.q25,r.q75].every(Number.isFinite)&&r.low<=r.q25&&r.q25<=r.q75&&r.q75<=r.high&&(r.unit==='°C'||r.low>=0));
}

/**
 * A shared range domain is calculated once per render from complete native
 * quantile bands, never from missing members, NaN, or synthetic zeros.
 * Tmin and Tmax intentionally share a scale. Recalculate on every render
 * rather than caching by array identity: upstream forecast arrays may be reused.
 */
export function forecastRangeScaleDomains(days:readonly EnsembleDay[]){
 const domains=new Map<string,{low:number;high:number}>();
 for(const entry of days)for(const range of adaptiveForecastRanges(entry)){
  const key=range.unit==='°C'?'temperature-pair':range.key;
  const current=domains.get(key);
  if(!current){domains.set(key,{low:range.low,high:range.high});continue}
  if(range.low<current.low)current.low=range.low;
  if(range.high>current.high)current.high=range.high;
 }
 return domains;
}

export function ForecastRangeGuide({day,days,compact=false,unit='kn'}:{day?:EnsembleDay;days:EnsembleDay[];temperature:number;temperatures?:number[];compact?:boolean;unit?:WindUnit}){
 const ranges=adaptiveForecastRanges(day).filter(r=>r.key!=='wind');
 if(!ranges.length)return null;
 const scales=forecastRangeScaleDomains(days);
 const temperatureRanges=['minimum','temperature'].map(key=>ranges.find(r=>r.key===key)).filter((r):r is ParameterRange=>Boolean(r)),otherRanges=ranges.filter(r=>r.unit!=='°C');
 const renderRange=(r:ParameterRange)=>{
  const domain=scales.get(r.unit==='°C'?'temperature-pair':r.key),low=Math.min(r.low,domain?.low??r.low),high=Math.max(r.high,domain?.high??r.high),span=Math.max(r.unit==='°C'?1:.1,high-low),percent=(v:number)=>Math.max(0,Math.min(100,(v-low)/span*100)),point=typeof r.point==='number'&&Number.isFinite(r.point)&&r.point>=r.low&&r.point<=r.high?r.point:null,style={'--range-start':`${percent(r.low)}%`,'--range-width':`${percent(r.high)-percent(r.low)}%`,'--range-core-start':`${percent(r.q25)}%`,'--range-core-width':`${percent(r.q75)-percent(r.q25)}%`,'--range-point':`${percent(point??r.q25)}%`} as CSSProperties,format=(v:number)=>r.key==='rain'?compactPrecipitationAmount(v):String(Math.round(v));
  const isWind=r.unit==='kt',factor=!isWind?1:unit==='kmh'?1.852:unit==='ms'?.514444:unit==='mph'?1.15078:1,unitLabel=!isWind?r.unit:unit==='kmh'?'km/h':unit==='ms'?'m/s':unit==='mph'?'mph':'kt',formatBound=(v:number)=>`${format(v*factor)}${r.unit==='°C'?'':' '}${unitLabel}`,q25=format(r.q25*factor),q75=format(r.q75*factor),coreText=r.key==='rain'?aprRangeLabel(r.q25,r.q75,'total-water')!:`${q25===q75?q25:`${q25}–${q75}`} ${unitLabel}`,boundsTitle=r.key==='rain'?'P25–P75 '+coreText:`P25 ${formatBound(r.q25)} · P75 ${formatBound(r.q75)}`,outerText=r.key==='rain'?aprRangeLabel(r.low,r.high,'total-water')!:`${format(r.low*factor)}–${format(r.high*factor)} ${unitLabel}`;
  return <span key={r.key} className={`forecast-parameter-range parameter-${r.key}`} role="img" aria-label={`${r.label}: P10–P90 ${outerText}; P25–P75 ${coreText}${point===null?'':`; Median ${format(point*factor)} ${unitLabel}`}`}>
   <span className="forecast-range-label" title={`P10–P90: ${outerText}`}>{r.label}</span>
   <span className="forecast-range-track" style={style} aria-hidden="true"><i className="outer"/><i className="core"/>{point!==null?<i className="point"/>:null}</span>
   <span className="forecast-range-bounds" title={boundsTitle} aria-hidden="true"><span>{r.key==='rain'?outerText:coreText}</span></span>
  </span>;
 };
 return <span className={`forecast-range-guide adaptive slim${compact?' compact':''}`} data-range-layout={compact?'seven-day-compact':'fourteen-day-detail'} aria-label="Modellvergleich · Tageswerte · P10–P90">
  <span className="forecast-range-context"><strong>{compact?'Modellkern P25–P75':'Modellvergleich'}</strong>{!compact&&<span>Modellkern P25–P75</span>}</span>
  {temperatureRanges.length?<span className="forecast-temperature-pair" data-temperature-pair="shared-scale">{temperatureRanges.map(renderRange)}</span>:null}
  {otherRanges.map(renderRange)}
  <small className="forecast-range-note">{compact?'Niederschlag: P10–P90':'Niederschlag: P10–P90 · Modellstreuung ohne Garantie'}</small>
 </span>;
}

export function ForecastRangeLegend(){return <details className="forecast-range-legend"><summary>Modellvergleich ⓘ</summary><p>Tagesmengen stehen in der Hauptanzeige als Spanne aus P10–P90 der Modelle und der MID-Punktprognose. Bei Temperatur und Böen zeigt sie den Prognosewert; er muss nicht im Modellkern liegen. Einzelwerte sind gerundet; Wind und Böen kommender Tage in 5er-Schritten (km/h: 10er, m/s: 2er).</p><p>Schmale Bänder zeigen ähnliche Modellprognosen, breite größere Unterschiede. Hell: P10–P90, dunkel: P25–P75. Der Strich zeigt den echten gewichteten Ensemble-Median, sofern verfügbar. Er teilt die Ensemblewerte in zwei Hälften; bei Niederschlag können seltenere hohe Mengen trotzdem relevant sein. Tmax und Tmin teilen dieselbe Temperaturskala. Pro Parameter gilt für alle sichtbaren Tage dieselbe Skala; verschiedene Parameter sind nicht direkt vergleichbar.</p><p>Die Bänder beschreiben die vorhandene Modellverteilung des jeweiligen Parameters; ohne gesonderte Kalibrierung sind sie keine garantierten Eintrittsbereiche. Tagesbänder gelten nicht für einzelne Stunden. Modellübereinstimmung ist keine Trefferwahrscheinlichkeit. Mit größerem Vorhersageabstand gewinnen Tendenzen gegenüber einzelnen Uhrzeiten an Bedeutung.</p></details>}
