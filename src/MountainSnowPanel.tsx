import {useEffect,useId,useMemo,useState} from 'react';
import styles from './design-recoding/MountainSnow.module.css';
import {useSignalChartWidth} from './HorizonSignalChart';
import {niceChartScale} from './chartScale';
import {formatDateOnly,formatInZone} from './ForecastDisplayPrimitives';
import {formatWeatherValue} from './weatherValueFormat';
import {wind,type WindUnit} from './weather';
import {mountainDayAccumulation,mountainTimeEpoch,type MountainLevelForecast} from './mountainSports';
import {loadMountainSnowReport,mountainSnowLatest,mountainSnowOutlook,mountainSnowPast,type MountainConditions,type MountainResortReport,type MountainSnowOutlook,type MountainSnowReport,type MountainSnowStation} from './mountainSnowReport';

const H=3600000,DAY=24*H,ROLE={summit:'Berg',middle:'Mitte',valley:'Tal'} as const;
const depth=(value:number|undefined)=>formatWeatherValue(value,'snowDepth');
/** Spannen auf 5 cm: genauer wäre die Prognose nicht. */
const range=(low:number,high:number)=>{const a=Math.floor(low/5)*5,b=Math.ceil(high/5)*5;return `${a}–${b}`};
type Row={level:MountainLevelForecast;station:MountainSnowStation|null;now:number|undefined;past:number|undefined;outlook?:MountainSnowOutlook;model:boolean;modelAt:(days:number)=>number|undefined};

function measuredAt(epoch:number,timezone:string){
 const date=formatInZone(new Date(epoch),timezone,{day:'2-digit',month:'2-digit'}),today=formatInZone(new Date(),timezone,{day:'2-digit',month:'2-digit'}),time=formatInZone(new Date(epoch),timezone,{hour:'2-digit',minute:'2-digit'});
 return date===today?`${time} Uhr`:`${date}, ${time} Uhr`;
}
function snowRow(level:MountainLevelForecast,station:MountainSnowStation|null,now:number):Row{
 const {weather}=level,times=(weather.hourly.time??[]) as string[],epochs=times.map(time=>mountainTimeEpoch(weather,time)),value=(key:string,index:number)=>{const raw=weather.hourly[key]?.[index];return typeof raw==='number'?raw:NaN};
 const modelAt=(days:number)=>{const target=now+days*DAY,index=epochs.findIndex(epoch=>Math.abs(epoch-target)<=1.5*H),metres=index<0?NaN:value('snow_depth',index);return Number.isFinite(metres)&&metres>=0?metres*100:undefined};
 const hours=epochs.map((epoch,index)=>({epoch,temperature:value('temperature_2m',index),snowfall:value('snowfall',index)})).filter(hour=>Number.isFinite(hour.epoch));
 return{level,station,model:!station,now:station?mountainSnowLatest(station)?.[1]:Number.isFinite(level.modelSnowDepthCm)?level.modelSnowDepthCm:undefined,past:mountainSnowPast(station,now,7),outlook:mountainSnowOutlook(station,level.elevation,hours,now),modelAt};
}

function SnowChart({rows,now}:{rows:Row[];now:number}){
 const [ref,width]=useSignalChartWidth(),id=useId().replace(/[^a-z0-9]/gi,''),shown=rows.filter(row=>row.station),highest=Math.max(20,...shown.flatMap(row=>[...row.station!.series.map(point=>point[1]),...(row.outlook?.points.map(point=>point.high)??[])]));
 if(!shown.length)return null;
 const scale=niceChartScale([0,highest],true),height=200,left=34,right=8,top=10,bottom=24,x=(epoch:number)=>left+(epoch-now+7*DAY)/(14*DAY)*(width-left-right),y=(value:number)=>top+(1-value/scale.high)*(height-top-bottom);
 return <div className={styles.chart} ref={ref}><svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby={id}>
  <title id={id}>Gemessene Schneehöhe der letzten sieben Tage und Prognose für sieben Tage. Die Werte stehen in der Tabelle darüber.</title>
  {scale.ticks.map(tick=><g key={tick}><line className={styles.grid} x1={left} x2={width-right} y1={y(tick)} y2={y(tick)}/><text x={left-6} y={y(tick)+4} textAnchor="end">{tick}</text></g>)}
  {[-7,-3,0,3,7].map(day=><text key={day} x={x(now+day*DAY)} y={height-6} textAnchor={day===-7?'start':day===7?'end':'middle'}>{day===0?'Jetzt':`${day<0?'−':'+'}${Math.abs(day)} T`}</text>)}
  <line className={styles.today} x1={x(now)} x2={x(now)} y1={top} y2={height-bottom}/>
  {shown.map(row=>{const past=row.station!.series.filter(point=>point[0]>=now-7.8*DAY),last=past.at(-1),forecast=row.outlook?.points??[],line=past.map(([epoch,value],index)=>`${index?'L':'M'}${Math.max(left,x(epoch))} ${y(value)}`).join('');return <g key={row.level.role} data-role={row.level.role}>
   {last&&forecast.length>0&&<><path className={styles.band} d={`M${x(last[0])} ${y(last[1])}${forecast.map(point=>`L${x(point.epoch)} ${y(point.high)}`).join('')}${[...forecast].reverse().map(point=>`L${x(point.epoch)} ${y(point.low)}`).join('')}Z`}/><path className={styles.forecast} d={`M${x(last[0])} ${y(last[1])}${forecast.map(point=>`L${x(point.epoch)} ${y(point.value)}`).join('')}`}/></>}
   <path className={styles.measured} d={line}/>{past.map(([epoch,value])=><circle key={epoch} cx={Math.max(left,x(epoch))} cy={y(value)} r="2.5"/>)}
  </g>})}
 </svg><p className={styles.key}><span data-line="measured">gemessen</span><span data-line="forecast">Prognose</span><span data-line="band">Spanne (80 %)</span></p></div>;
}

function FreshSnow({levels,now}:{levels:MountainLevelForecast[];now:number}){
 const weather=levels[0].weather,today=formatInZone(new Date(now),weather.timezone,{year:'numeric',month:'2-digit',day:'2-digit'}).split('.').reverse().join('-'),dates=[...new Set(((weather.hourly.time??[]) as string[]).map(time=>time.slice(0,10)))].filter(date=>date>=today).slice(0,7);
 if(!dates.length)return null;
 const rows=levels.map(level=>({level,days:dates.map(date=>mountainDayAccumulation(level.weather,date,now).snow)}));
 const step=(value:number)=>!(value>0)?0:value<1?1:value<5?2:value<20?3:4;
 return <section className={styles.block} aria-label="Neuschnee der nächsten Tage"><header><h3>Neuschnee</h3><p>Prognose je Tag in cm, heute ab jetzt</p></header>
  <table className={styles.fresh}><thead><tr><th scope="col"><span className="sr-only">Höhenstufe</span></th>{dates.map(date=><th scope="col" key={date}>{formatDateOnly(date,{weekday:'short'})}<small>{Number(date.slice(8))}.</small></th>)}<th scope="col" title="Summe der sieben Tage">Σ<small>{dates.length} T</small></th></tr></thead>
   <tbody>{rows.map(({level,days})=>{const sum=days.every(Number.isFinite)?days.reduce((total,value)=>total+value,0):NaN;return <tr key={level.role}><th scope="row" data-role={level.role}>{ROLE[level.role]}<small>{Math.round(level.elevation)} m</small></th>{days.map((value,index)=><td key={dates[index]} data-step={step(value)}>{formatWeatherValue(value,'snowDepth')}</td>)}<td className={styles.sum}>{formatWeatherValue(sum,'snowDepth')}</td></tr>})}</tbody></table>
 </section>;
}

/** Gemessene Werte zuerst; nur wo keine Station meldet, steht der gedämpfte Modellwert der laufenden Stunde. */
function Conditions({rows,unit}:{rows:{level:MountainLevelForecast;measured:MountainConditions}[];unit:WindUnit}){
 const now=Date.now(),label=(value:number)=>Number.isFinite(value)?`${Math.round(value).toString().replace('-','−')}°`:'–',speed=(knots:number)=>wind(knots,unit).replace(/ [^ ]+$/,'');
 return <section className={styles.block} aria-label="Aktuelle Werte je Höhenstufe"><header><h3>Jetzt am Berg</h3><p>Temperatur in °C, Wind in {wind(10,unit).replace(/^[^ ]+ /,'')}</p></header>
  <table className={styles.now}><thead><tr><th scope="col"><span className="sr-only">Höhenstufe</span></th><th scope="col"><abbr title="Temperatur">Temp.</abbr></th><th scope="col">Wind</th><th scope="col">Böen</th><th scope="col">Feuchte</th></tr></thead>
   {rows.map(({level,measured})=>{
    const {weather}=level,timezone=weather.timezone||'UTC',times=(weather.hourly.time??[]) as string[],index=times.findIndex(time=>Math.abs(mountainTimeEpoch(weather,time)-now)<=H/2),model=(key:string)=>{const value=weather.hourly[key]?.[index];return typeof value==='number'?value:NaN},{temperature:t,wind:w}=measured;
    const cell=(value:string,isModel:boolean,strong=false)=><td className={isModel?styles.model:undefined}>{strong&&!isModel?<b>{value}</b>:value}</td>,station=(value:{name:string;elevation:number;epoch:number})=>`${value.name}, ${value.elevation} m · ${measuredAt(value.epoch,timezone)}`,same=t&&w&&t.name===w.name&&t.elevation===w.elevation;
    return <tbody key={level.role} data-role={level.role}><tr><th scope="row">{ROLE[level.role]}<small>{Math.round(level.elevation)} m</small></th>
     {cell(label(t?.value??model('temperature_2m')),!t,true)}{cell(speed(w?w.value/1.852:model('wind_speed_10m')),!w,true)}{w?cell(w.gust===undefined?'–':speed(w.gust/1.852),false,true):cell(speed(model('wind_gusts_10m')),true)}{t?cell(t.humidity===undefined?'–':`${Math.round(t.humidity)} %`,false):cell(Number.isFinite(model('relative_humidity_2m'))?`${Math.round(model('relative_humidity_2m'))} %`:'–',true)}</tr>
     <tr className={styles.source}><td colSpan={5}>{t||w?<><b>Gemessen</b> · {t?station(t):null}{w&&!same?<>{t?' · Wind: ':'Wind: '}{station(w)}</>:null}{!t||!w?` · ${t?'Wind':'Temperatur'} aus Modell`:null}</>:'Modellwerte · keine passende Wetterstation in der Nähe'}</td></tr></tbody>})}
  </table>
 </section>;
}

function ResortReport({resort,timezone}:{resort:MountainResortReport;timezone:string}){
 const {liftsOpen,liftsTotal,slopesOpenKm,slopesTotalKm,snowLowCm,snowHighCm}=resort;
 return <section className={styles.block} aria-label={`Meldung des Skigebiets ${resort.name}`}><header><h3>Skigebiet {resort.name}</h3><p>Angaben des Betreibers</p></header>
  <dl className={styles.resort}>
   {liftsTotal!==undefined&&<div><dt>Lifte offen</dt><dd><b>{liftsOpen}</b> von {liftsTotal}</dd></div>}
   {slopesTotalKm!==undefined&&<div><dt>Pisten offen (km)</dt><dd><b>{Math.round(slopesOpenKm!)}</b> von {Math.round(slopesTotalKm)}</dd></div>}
   {snowHighCm!==undefined&&<div><dt>Schnee gemeldet</dt><dd><b>{snowLowCm}–{snowHighCm}</b> cm</dd></div>}
  </dl>
  <p><a href={resort.url} target="_blank" rel="noreferrer">Schneebericht des Skigebiets</a> · abgerufen {measuredAt(resort.checkedAt,timezone)}</p>
 </section>;
}

export function MountainSnowPanel({levels,unit}:{levels:MountainLevelForecast[];unit:WindUnit}){
 const points=levels.map(({latitude,longitude,elevation})=>({latitude,longitude,elevation})),key=JSON.stringify(points),[state,setState]=useState<{key:string;report?:MountainSnowReport;failed?:boolean}>({key:''}),[nonce,setNonce]=useState(0);
 useEffect(()=>{
  const controller=new AbortController();
  loadMountainSnowReport(JSON.parse(key),controller.signal).then(report=>{if(!controller.signal.aborted)setState({key,report})}).catch(()=>{if(!controller.signal.aborted)setState({key,failed:true})});
  return()=>controller.abort();
 },[key,nonce]);
 const report=state.key===key?state.report:undefined,loading=state.key!==key,now=Date.now(),timezone=levels[0]?.weather.timezone||'UTC';
 const rows=useMemo(()=>levels.map((level,index)=>snowRow(level,report?.levels[index]??null,Date.now())).sort((a,b)=>b.level.elevation-a.level.elevation),[levels,report]);
 const sorted=useMemo(()=>[...levels].sort((a,b)=>b.elevation-a.elevation),[levels]),measured=sorted.map(level=>({level,measured:report?.conditions[levels.indexOf(level)]??{}}));
 if(!levels.length)return null;
 const stations=[...(report?.levels.filter((station):station is MountainSnowStation=>station!==null)??[]),...(report?.nearby??[])],sources=[...new Map(stations.map(station=>[station.provider,station])).values()];
 const cell=(row:Row,day:1|3|7)=>{const point=row.outlook?.days[day];if(point)return <td>{depth(point.value)}<small>{range(point.low,point.high)}</small></td>;return <td className={row.model?styles.model:undefined}>{row.model?depth(row.modelAt(day)):'–'}</td>};
 return <div className={styles.panel} data-mid-view="mountain-snow" aria-busy={loading}>
  <section className={styles.block} aria-label="Schneelage je Höhenstufe"><header><h3>Schneelage</h3><p>Schneehöhe in cm{loading?' · Messwerte werden geladen':''}</p></header>
   <table className={styles.depth}><thead><tr><th scope="col"><span className="sr-only">Höhenstufe</span></th><th scope="col">−7 T</th><th scope="col">Aktuell</th><th scope="col">+1 T</th><th scope="col">+3 T</th><th scope="col">+7 T</th></tr></thead>
    {rows.map(row=>{const latest=mountainSnowLatest(row.station),change=row.past!==undefined&&row.now!==undefined?Math.round(row.now-row.past):undefined;return <tbody key={row.level.role} data-role={row.level.role}>
     <tr><th scope="row">{ROLE[row.level.role]}<small>{Math.round(row.level.elevation)} m</small></th><td>{depth(row.past)}</td><td className={row.model?`${styles.current} ${styles.model}`:styles.current}>{depth(row.now)}</td>{cell(row,1)}{cell(row,3)}{cell(row,7)}</tr>
     <tr className={styles.source}><td colSpan={6}>{row.station&&latest?<><b>{row.station.kind==='resort'?'Meldung des Skigebiets':'Gemessen'}</b> · {row.station.name}, {row.station.elevation} m · {measuredAt(latest[0],timezone)}{change!==undefined&&change!==0?<> · <b>{change>0?'+':'−'}{Math.abs(change)} cm in 7 Tagen</b></>:null}</>:loading?'Messstation wird gesucht':'Modellwert · keine passende Messstation in der Nähe'}</td></tr>
    </tbody>})}
   </table>
   {state.failed&&!loading&&<p className={styles.notice} role="status">Schneemessungen sind gerade nicht erreichbar. <button type="button" onClick={()=>setNonce(value=>value+1)}>Erneut laden</button></p>}
   <SnowChart rows={rows} now={now}/>
  </section>
  {report?.resort&&<ResortReport resort={report.resort} timezone={timezone}/>}
  <Conditions rows={measured} unit={unit}/>
  <FreshSnow levels={sorted} now={now}/>
  {report&&<details className={styles.stations}><summary><span>Messstationen und Quellen</span><small>{report.nearby.length?`${report.nearby.length} weitere ${report.nearby.length===1?'Station':'Stationen'} im Umkreis`:'Herkunft der Messwerte'}</small></summary>
   {report.nearby.length>0&&<table><thead><tr><th scope="col">Station</th><th scope="col">Höhe</th><th scope="col">Schnee</th></tr></thead><tbody>{report.nearby.map(station=>{const latest=mountainSnowLatest(station)!;return <tr key={station.id}><th scope="row">{station.name}<small>{station.kind==='resort'?'Skigebiet · ':''}{measuredAt(latest[0],timezone)}</small></th><td>{station.elevation}&nbsp;m</td><td><b>{depth(latest[1])}&nbsp;cm</b></td></tr>})}</tbody></table>}
   <p>Messwerte sind ungeprüfte Rohdaten und gelten für den Ort der Station. Pisten können durch Beschneiung, Wind und Präparierung abweichen. Die Prognose setzt am Messwert an und berücksichtigt Neuschnee, Setzung und Schmelze. Die Spanne traf im Test in rund 8 von 10 Fällen zu.</p>
   {report.unavailable.length>0&&<p>Zurzeit nicht erreichbar: {report.unavailable.join(', ')}.</p>}
   <p>Quellen: {sources.map((station,index)=><span key={station.provider}>{index?' · ':''}<a href={station.url} target="_blank" rel="noreferrer">{station.provider}</a> ({station.license})</span>)}</p>
  </details>}
 </div>;
}
