import {formatDecimal} from './format';
import {RAIN_RATE_LEVELS,rainRateLevel} from './precipitation';
import {DWD_RV_RATE_STOPS,RAINVIEWER_RATE_STOPS,RADAR_COLOR_TABLES,type RadarRateStop} from './radarColorTables';

const WORDS=['leicht','mäßig','stark','sehr stark'] as const;
/** DWD-Wetterlexikon: Schnee und Schneeregen sind ab 1 mm/h mäßig, ab 5 mm/h stark. */
const SNOW_RATE_LEVELS=[1,5];
const isSnow=(text?:string)=>/^(Schnee|Regen\/Schnee)/.test(text??'');
type PhaseTexts=ReadonlyMap<number,string>;
const phases=(texts?:PhaseTexts)=>[...texts?.values()??[]];
/** Fällt im ganzen Zeitraum Schnee oder Schneeregen, gelten dessen Grenzen auch für Linien und Skala. */
const levelsFor=(texts?:PhaseTexts):readonly number[]=>{const known=phases(texts);return known.length&&known.every(isSnow)?SNOW_RATE_LEVELS:RAIN_RATE_LEVELS};
/** Höhe des größten Balkens in px und Lage der Nulllinie, siehe radarForecastReadability.css. */
const BAR=48,BASE=32;

/** Farben des Radarbilds derselben Quelle, dazu der Beginn der Intensitätsstufen. */
export function radarNowcastScale(source:string){
 const stops:readonly RadarRateStop[]=source==='dwd'?DWD_RV_RATE_STOPS:source==='opera'?RADAR_COLOR_TABLES[0].rateStops:RAINVIEWER_RATE_STOPS;
 const classOf=(rate:number)=>Math.max(0,stops.filter(stop=>rate>=stop.value).length-1);
 // Jede Farbklasse ist gleich breit; eine Grenze innerhalb einer Klasse liegt anteilig darin.
 const position=(rate:number)=>{const index=classOf(rate),from=stops[index].value,to=stops[index+1]?.value??from*2;return(index+(rate-from)/(to-from))/stops.length*100};
 return{
  color:(rate:number)=>stops[classOf(rate)].color,
  word:(rate:number,phase?:string)=>WORDS[rainRateLevel(rate,isSnow(phase)?SNOW_RATE_LEVELS:RAIN_RATE_LEVELS)-1],
  Levels:({max,texts}:{max:number;texts?:PhaseTexts})=>{
   let above=BAR+14;
   return <>{levelsFor(texts).map((rate,index)=>({word:WORDS[index+1],height:rate/12/max*BAR})).reverse().filter(level=>{const shown=level.height>=10&&level.height<=BAR&&above-level.height>=13;if(shown)above=level.height;return shown}).map(level=><span key={level.word} aria-hidden="true" className="radar-nowcast-level" style={{bottom:BASE+level.height}}><b>{level.word}</b></span>)}</>;
  },
  Legend:({texts}:{texts?:PhaseTexts})=>{
   const levels=levelsFor(texts),snow=levels===SNOW_RATE_LEVELS,begins=levels.map(rate=>`ab ${formatDecimal(rate,1)}`);
   return <div className="radar-nowcast-visual-legend">
    <div className="radar-nowcast-scale" role="img" aria-label={`${snow?'Schnee':'Regen'} in mm/h: leicht, ${begins.map((begin,index)=>`${WORDS[index+1]} ${begin}`).join(', ')}`}>
     <i style={{background:`linear-gradient(90deg,${stops.map((stop,index)=>`${stop.color} ${index/stops.length*100}% ${(index+1)/stops.length*100}%`).join(',')})`}}/>
     {['mm/h',...begins].map((begin,index)=><span key={begin} style={{left:`${index?position(levels[index-1]):0}%`}}><b>{WORDS[index]}</b>{begin}</span>)}
    </div>
    <small>Farben wie im Radarbild, Stufen nach DWD-Wetterlexikon{snow?' für Schnee (Wasser in mm/h)':''}.{!snow&&phases(texts).some(isSnow)&&' Bei Schnee und Schneeregen: mäßig ab 1, stark ab 5 mm/h.'} Schraffur = weniger Szenarien zeigen Niederschlag (unkalibriert). Grau = Datenlücke.</small>
   </div>;
  }
 };
}
export type RadarNowcastScale=ReturnType<typeof radarNowcastScale>;
