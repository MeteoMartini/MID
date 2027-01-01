import {formatDecimal} from './format';
import {precipitationLevels,precipitationRateLevel,type PrecipType} from './precipitation';
import {DWD_RV_RATE_STOPS,RAINVIEWER_RATE_STOPS,RADAR_COLOR_TABLES,type RadarRateStop} from './radarColorTables';

const WORDS=['leicht','mäßig','stark','sehr stark'] as const;
type PhaseTexts=ReadonlyMap<number,string>;
type Group='Regen'|'Schnee';
/** Das Radar trennt zwei Gruppen mit eigenen DWD-Grenzen. Gefrierender Regen und Graupel/Hagel teilen die des Regens;
 *  Schneeregen und ein möglicher Wechsel von oder zu Schnee die des Schnees. Sprühregen erkennt es nicht. */
const TYPE:Record<Group,PrecipType>={Regen:'rain',Schnee:'snow'};
const groupOf=(text?:string):Group=>/Schnee|^Wechsel zu Regen/.test(text??'')?'Schnee':'Regen';
/** Abschnitte gleicher Grenzen; eine Trockenpause gehört zum vorangehenden Abschnitt. */
function groupRuns(texts:PhaseTexts|undefined,start:number,end:number){
 const runs:{start:number;end:number;group:Group}[]=[];
 for(const [slot,text] of [...texts??[]].sort((a,b)=>a[0]-b[0])){const group=groupOf(text),last=runs.at(-1);if(last?.group===group)continue;if(last)last.end=slot;runs.push({start:last?slot:start,end,group})}
 return runs.length?runs:[{start,end,group:'Regen' as Group}];
}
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
  word:(rate:number,phase?:string)=>WORDS[precipitationRateLevel(rate,TYPE[groupOf(phase)])-1],
  Levels:({max,texts,start,end}:{max:number;texts?:PhaseTexts;start:number;end:number})=>{
   const percent=(epoch:number)=>(epoch-start)/(end-start)*100,runs=groupRuns(texts,start,end);
   const lines=runs.flatMap(run=>precipitationLevels(TYPE[run.group]).map((rate,index)=>({run,index,height:rate/max*BAR}))).filter(line=>line.height>=6&&line.height<=BAR);
   // Der Name steht rechts neben dem Diagramm, auf Höhe des letzten Abschnitts mit dieser Stufe.
   let above=BAR+14;
   const named=[3,2,1].flatMap(level=>{const line=lines.filter(item=>item.index===level-1).at(-1);if(!line||above-line.height<13)return[];above=line.height;return[{...line,word:WORDS[level]}]});
   return <>{lines.map(line=><span key={`${line.run.start}:${line.index}`} aria-hidden="true" className="radar-nowcast-level" style={{bottom:BASE+line.height,left:`${percent(line.run.start)}%`,right:`${100-percent(line.run.end)}%`}}/>)}
    {named.map(line=><span key={line.word} aria-hidden="true" className="radar-nowcast-level leader" style={{bottom:BASE+line.height,left:`${percent(line.run.end)}%`}}><b>{line.word}</b></span>)}</>;
  },
  Legend:({texts}:{texts?:PhaseTexts})=>{
   const groups=[...new Set([...texts?.values()??[]].map(groupOf))].sort(),shown:Group[]=groups.length?groups:['Regen'];
   return <div className="radar-nowcast-visual-legend">{shown.map(group=>{
     const levels=precipitationLevels(TYPE[group]),begins=levels.map(rate=>`ab ${formatDecimal(rate,1)}`);
     return <div key={group} className="radar-nowcast-scale" role="img" aria-label={`${group} in mm/h: leicht, ${begins.map((begin,index)=>`${WORDS[index+1]} ${begin}`).join(', ')}`}>
      <i style={{background:`linear-gradient(90deg,${stops.map((stop,index)=>`${stop.color} ${index/stops.length*100}% ${(index+1)/stops.length*100}%`).join(',')})`}}/>
      {['mm/h',...begins].map((begin,index)=><span key={begin} style={{left:`${index?position(levels[index-1]):0}%`}}><b>{index?WORDS[index]:groups.length?group:WORDS[0]}</b>{begin}</span>)}
     </div>})}
    <small>Farben wie im Radarbild{shown.includes('Schnee')&&', bei Schnee als Wasser'}. Schraffiert = weniger Szenarien mit Niederschlag (unkalibriert). Grau = Datenlücke.</small>
   </div>;
  }
 };
}
export type RadarNowcastScale=ReturnType<typeof radarNowcastScale>;
