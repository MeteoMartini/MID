import {alertAltitudeLabel} from './warningAltitude';
import {formatVisibility} from './weatherValueFormat';
// Extracted from App: canonical forecastPresentation implementation, shared by every consumer.
import {type ReactNode} from 'react';
import {formatDecimal} from './format';
import {addForecastDays} from './forecastPeriods';
import {hazards,wind,type Day,type Hour,type OfficialAlert,type WindUnit} from './weather';
import {dwdWindWarningLevelKt,formatDwdWarningCompactValue,formatDwdWarningDetail,formatDwdWarningDirection,summarizeDwdWarningsForDay,warningLeadLabel,type DwdWarningKind,type DwdWarningLevel} from './dwdWarnings';
import {WeatherPictogram} from './WeatherPictogram';
import {displayTimeZone,localTimeDisambiguationSuffix} from './timeDisplay';
import {type PeriodWeatherVisual} from './periodWeatherVisual';

type SkybarDisplayMode='band'|'squares';

function dateOnlyUtc(value:string){const match=String(value||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);return match?new Date(Date.UTC(Number(match[1]),Number(match[2])-1,Number(match[3]),12)):new Date(Number.NaN)}
function formatDateOnly(value:string,options:Intl.DateTimeFormatOptions){const date=dateOnlyUtc(value);return Number.isFinite(date.getTime())?new Intl.DateTimeFormat('de-DE',{...options,timeZone:'UTC'}).format(date):value}
function formatRawInZone(value:Date|number,timeZone:string|undefined,options:Intl.DateTimeFormatOptions){const date=typeof value==='number'?new Date(value):value;try{return new Intl.DateTimeFormat('de-DE',{...options,timeZone:timeZone||undefined}).format(date)}catch{return new Intl.DateTimeFormat('de-DE',options).format(date)}}
function formatInZone(value:Date|number,timeZone:string|undefined,options:Intl.DateTimeFormatOptions){return formatRawInZone(value,displayTimeZone(timeZone),options)}
function localDateInZone(timeZone?:string,at:Date|number=new Date()){const date=at instanceof Date?at:new Date(at);try{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:timeZone||undefined,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date),get=(type:string)=>parts.find(x=>x.type===type)?.value;return`${get('year')}-${get('month')}-${get('day')}`}catch{return date.toISOString().slice(0,10)}}
function visibilityLabel(value:number){return formatVisibility(value)}

function hazardValidityLabel(validFrom:string|undefined,validTo:string|undefined,timezone?:string){
 const start=Date.parse(String(validFrom??'')),end=Date.parse(String(validTo??''));if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)return'';
 const now=Date.now(),time=(value:number)=>formatInZone(value,timezone,{hour:'2-digit',minute:'2-digit'}),date=(value:number)=>formatInZone(value,timezone,{day:'2-digit',month:'2-digit'}),dateKey=(value:number)=>localDateInZone(displayTimeZone(timezone),value),startDate=dateKey(start),endDate=dateKey(end),today=dateKey(now),tomorrow=addForecastDays(today,1),sameDate=startDate===endDate,active=start<=now&&end>now;
 const localSuffix=localTimeDisambiguationSuffix(),suffix=localSuffix?` ${localSuffix}`:'';
 if(!sameDate)return`${date(start)}, ${active?'jetzt':time(start)} – ${date(end)}, ${time(end)} Uhr${suffix}`;
 const dayPrefix=startDate===today?'':startDate===tomorrow?`Morgen, ${date(start)} · `:`${date(start)} · `;
 return`${dayPrefix}${active?'jetzt':time(start)}–${time(end)} Uhr${suffix}`;
}
function warningKindFromText(value:string):DwdWarningKind|undefined{const text=value.toLocaleLowerCase('de-DE');if(/schneeverweh/.test(text))return'snowdrift';if(/dauerregen/.test(text))return'continuousRain';if(/starkregen|heftig(?:er|e|es)?\s+regen|extrem.*regen/.test(text))return'heavyRain';if(/gewitter/.test(text))return'thunderstorm';if(/glatteis|glätte|eisregen|gefrier/.test(text))return'ice';if(/schnee/.test(text))return'snow';if(/frost/.test(text))return'frost';if(/nebel/.test(text))return'fog';if(/hitze|wärme/.test(text))return'heat';if(/orkan|sturm|wind|böe/.test(text))return'wind';return undefined}
function officialAlertKind(alert:OfficialAlert):DwdWarningKind|undefined{return warningKindFromText(`${alert.event??''} ${alert.headline??''}`)??warningKindFromText(alert.description??'')}
function uniqueNumbers(values:number[]){return[...new Set(values.filter(Number.isFinite).map(value=>Math.round(value*10)/10))].sort((a,b)=>a-b)}
const LOCAL_AMOUNT='(?:in Stau|in (?:\\S+ )?exponiert|in Schauer|in Gewitter|örtlich|lokal|vereinzelt|stellenweise)';
/** Amtliche Werte: verbreitete Spanne und örtliche Spitze getrennt, bereits gefallene Mengen ausgenommen. */
function officialAlertRange(text:string,unitPattern:string,label:(low:number,high?:number)=>string,single=''){
 const quantity=`(?:(\\d+(?:[,.]\\d+)?)\\s*(?:bis|und|–|-)\\s*)?(\\d+(?:[,.]\\d+)?)\\s*(?:${unitPattern})`,area:{value:number;bound:string}[]=[],local:typeof area=[];
 const forecast=text.replace(new RegExp(`(?:beobachtet|gefallen|gemessen)[^.;\\d]*${quantity}(?:\\s*(?:bis|und)\\s*${quantity})?`,'gi'),'');
 for(const sentence of forecast.split(/[.;](?!\d)/))for(const clause of sentence.split(new RegExp(`(?=[\\s,(]${LOCAL_AMOUNT})`,'i'))){
  const values=new RegExp(`^[\\s,(]*${LOCAL_AMOUNT}`,'i').test(clause)?local:area;
  for(const match of clause.matchAll(new RegExp(quantity,'gi'))){const before=clause.slice(0,match.index),bound=/(?:über|mehr als)\s*$/i.test(before)?'über ':/\bbis(?:\s+zu)?[^\d]{0,12}$/i.test(before)?'bis ':'';if(match[1])values.push({value:Number(match[1].replace(',','.')),bound:''});values.push({value:Number(match[2].replace(',','.')),bound:match[1]?'':bound})}
 }
 const main=area.length?area:local,numbers=uniqueNumbers(main.map(row=>row.value));if(!numbers.length)return'';
 const high=numbers.at(-1)!,range=numbers.length>1?label(numbers[0],high):`${main.find(row=>row.bound)?.bound||single}${label(high)}`,peak=area.length?local.reduce<typeof local[number]|undefined>((best,row)=>!best||row.value>best.value?row:best,undefined):undefined;
 return peak&&(peak.value>high||peak.value===high&&peak.bound==='über ')?`${range} · örtlich ${peak.bound||'bis '}${label(peak.value)}`:range;
}
function officialAlertMetric(alert:OfficialAlert,unit:WindUnit){const kind=officialAlertKind(alert),text=`${alert.headline??''} ${alert.description??''} ${alert.instruction??''}`;
 if(kind==='wind'||kind==='snowdrift'){
  // Der DWD nennt km/h, m/s und kn nebeneinander: zuerst die gewählte Einheit, sonst umgerechnet.
  const units:Record<string,{pattern:string;kmh:number}>={kmh:{pattern:'km\\s*/\\s*h',kmh:1},ms:{pattern:'m\\s*/\\s*s',kmh:3.6},kn:{pattern:'(?:kn|kt|knoten)\\b',kmh:KMH_PER_KT}},symbol=unit==='kmh'?'km/h':unit==='ms'?'m/s':unit==='mph'?'mph':'kt';
  for(const key of [unit,'kmh','ms','kn']){const source=units[key];if(!source)continue;const value=(number:number)=>key===unit?String(Math.round(number)):wind(number*source.kmh/KMH_PER_KT,unit).replace(/\s*[^\d]*$/,''),metric=officialAlertRange(text,source.pattern,(low,high)=>high===undefined||value(low)===value(high)?`${value(low)} ${symbol}`:`${value(low)}–${value(high)} ${symbol}`,'bis ');if(metric)return metric}
  return''}
 const amount=(unitLabel:string)=>(low:number,high?:number)=>`${formatDecimal(low,0,1)}${high===undefined?'':`–${formatDecimal(high,0,1)}`} ${unitLabel}`;
 if(kind==='heavyRain'||kind==='continuousRain')return officialAlertRange(text,'mm\\b|l(?:iter)?\\s*(?:/|pro)\\s*(?:m²|m2|qm|Quadratmeter)',amount('mm'));
 if(kind==='snow')return officialAlertRange(text,'cm\\b',amount('cm'));
 if(kind==='heat'||kind==='frost'){const values=uniqueNumbers([...text.matchAll(/(-?\d+(?:[,.]\d+)?)\s*°\s*C\b/gi)].map(match=>Number(match[1].replace(',','.'))));if(!values.length)return'';return values.length>1?`${values[0]} bis ${values.at(-1)} °C`:`${values[0]} °C`}
 if(kind==='fog'){const values=uniqueNumbers([...text.matchAll(/(\d+(?:[,.]\d+)?)\s*m(?:etern?)?\b(?!\s*\/)/gi)].map(match=>Number(match[1].replace(',','.'))));if(!values.length)return'';return`Sicht ≤ ${values[0]} m`}
 return''}
type AutomaticHazard=ReturnType<typeof hazards>[number];
type AutomaticHazardLevel=AutomaticHazard['level']|'clear';
const AUTOMATIC_HAZARD_LEVEL_RANK:Record<Exclude<AutomaticHazardLevel,'clear'>,number>={yellow:1,orange:2,red:3,purple:4};

function alertTime(value:string|undefined,timezone?:string){if(!value)return'';const d=new Date(value);if(!Number.isFinite(d.getTime()))return'';const text=formatInZone(d,timezone,{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}),suffix=localTimeDisambiguationSuffix();return suffix?`${text} ${suffix}`:text}
function officialAlertValidity(alert:OfficialAlert,timezone?:string){const start=alert.onset??alert.effective,end=alert.expires,startText=start?`ab ${alertTime(start,timezone)}`:'',endText=end?`bis ${alertTime(end,timezone)}`:'',altitude=alertAltitudeLabel(alert),from=start?alertTime(start,timezone):'',to=end?alertTime(end,timezone):'',day=from.slice(0,from.indexOf(', ')+2),sameDay=Boolean(day&&to.startsWith(day)),range=sameDay?[`${from.replace(/ LT$/,'')} bis ${to.slice(day.length)}`]:[startText,endText];return[altitude&&`Nur ${altitude}`,alert.preliminary||/vorabinformation|vorwarnung/i.test(alert.headline)?'Vorabinformation':undefined,...range].filter(Boolean).join(' · ')||'gültig'}
function officialAlertIsRelevant(alert:OfficialAlert,now=Date.now()){const end=Date.parse(String(alert.expires??''));return!Number.isFinite(end)||end>now}
function automaticHazardIsRelevant(item:AutomaticHazard,now=Date.now()){const end=Date.parse(String(item.validTo??''));return!Number.isFinite(end)||end>now}

type HazardBadgeLevel='yellow'|'orange'|'red'|'purple';
const KMH_PER_KT=1.852;
function hazardLevelClass(level:DwdWarningLevel):HazardBadgeLevel{return level===4?'purple':level===3?'red':level===2?'orange':'yellow'}
function dailyHazards(day:Day,hours:Hour[],elevation=0,unit:WindUnit='kn',minimumLevel:DwdWarningLevel=1){return summarizeDwdWarningsForDay(hours,day.date,elevation).filter(signal=>signal.level>=minimumLevel).map(signal=>({kind:signal.kind,stageRank:Number(signal.stageRank)||signal.level,symbol:signal.symbol,value:formatDwdWarningCompactValue(signal,unit),title:signal.title,detail:[warningLeadLabel(signal.validFrom),formatDwdWarningDetail(signal,unit),formatDwdWarningDirection(signal)].filter(Boolean).join(' '),level:hazardLevelClass(signal.level)}))}
type DailyHazardBadge=ReturnType<typeof dailyHazards>[number];
function highestDailyHazardsByKind(items:DailyHazardBadge[],limit=3){
 const best=new Map<DwdWarningKind,DailyHazardBadge>();
 for(const item of items){const current=best.get(item.kind);if(!current||item.stageRank>current.stageRank)best.set(item.kind,item)}
 return items.filter(item=>best.get(item.kind)===item).slice(0,limit);
}
function strongestDailyHazards(items:DailyHazardBadge[],limit=3){
 if(!items.length)return[];
 const strongestStage=Math.max(...items.map(item=>item.stageRank));
 return highestDailyHazardsByKind(items.filter(item=>item.stageRank===strongestStage),limit);
}
function automaticHazardSymbol(kind?:DwdWarningKind){return kind==='wind'?'💨':kind==='thunderstorm'?'⚡':kind==='heavyRain'?'☔':kind==='continuousRain'?'🌧':kind==='snow'?'❄':kind==='snowdrift'?'🌬':kind==='ice'?'🧊':kind==='frost'?'❄️':kind==='fog'?'🌫':kind==='heat'?'☀️':'⚠️'}
function automaticHazardOverlapsDay(item:AutomaticHazard,date:string,timezone?:string){
 const start=Date.parse(String(item.validFrom??'')),end=Date.parse(String(item.validTo??''));if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)return false;
 const first=localDateInZone(timezone,start),last=localDateInZone(timezone,end-1);return date>=first&&date<=last;
}
function widgetAutomaticHazardsForDay(date:string,items:AutomaticHazard[],timezone?:string):DailyHazardBadge[]{return items.filter(item=>automaticHazardOverlapsDay(item,date,timezone)).map(item=>({kind:item.kind??'wind',stageRank:Number(item.stageRank)||AUTOMATIC_HAZARD_LEVEL_RANK[item.level],symbol:automaticHazardSymbol(item.kind),value:item.displayMetric||item.metric||'',title:item.title,detail:[item.displayText||item.text,hazardValidityLabel(item.validFrom,item.validTo,timezone)?`Fenster ${hazardValidityLabel(item.validFrom,item.validTo,timezone)}`:''].filter(Boolean).join(' · '),level:item.level}))}
function normalizeDegrees(deg:number){return((Number(deg)%360)+360)%360}
function windToDegrees(deg:number){return normalizeDegrees(deg+180)}
function windDirectionDescription(deg:number){if(!Number.isFinite(deg))return'Windrichtung nicht verfügbar';const from=normalizeDegrees(deg),to=windToDegrees(deg);return`Wind aus ${Math.round(from)}°, nach ${Math.round(to)}°`}
function windDirectionWarningLevel(gust?:number){return dwdWindWarningLevelKt(Number(gust))}
function WindDirectionArrow({direction,gust,className=''}:{direction:number;gust?:number;className?:string}){const description=windDirectionDescription(direction);if(!Number.isFinite(direction))return <span role="img" aria-label={description} title={description}>–</span>;const to=windToDegrees(direction),warningLevel=windDirectionWarningLevel(gust);return <span className={`wind-direction-arrow warning-${warningLevel} ${className}`.trim()} style={{transform:`rotate(${to.toFixed(1)}deg)`}} role="img" aria-label={description} title={description}>↑</span>}
function WeatherPeriodIcons({dayVisual,nightVisual,daySize=44,nightSize=25}:{dayVisual:PeriodWeatherVisual;nightVisual?:PeriodWeatherVisual;daySize?:number;nightSize?:number}){return <span className="weather-period-icons"><span className="weather-period-day"><WeatherPictogram code={dayVisual.code} intensity={dayVisual.intensity} phenomenon={dayVisual.phenomenon} day size={daySize} style={{width:daySize,height:daySize}} title={dayVisual.title} cloud={dayVisual.cloud} lowCloud={dayVisual.lowCloud} midCloud={dayVisual.midCloud} highCloud={dayVisual.highCloud}/></span>{nightVisual?.available&&<span className="weather-period-night"><WeatherPictogram code={nightVisual.code} intensity={nightVisual.intensity} phenomenon={nightVisual.phenomenon} day={false} size={nightSize} style={{width:nightSize,height:nightSize}} compact title={nightVisual.title} cloud={nightVisual.cloud} lowCloud={nightVisual.lowCloud} midCloud={nightVisual.midCloud} highCloud={nightVisual.highCloud}/></span>}</span>}
function Title({eye,title,children}:{eye:string;title:string;children?:ReactNode}){return <header className="title"><div><span>{eye}</span><h2>{title}</h2></div>{children&&<div className="title-tools">{children}</div>}</header>}
export {formatInZone,formatRawInZone,formatDateOnly,dateOnlyUtc,Title,WindDirectionArrow,windToDegrees,normalizeDegrees,windDirectionDescription,windDirectionWarningLevel,visibilityLabel,officialAlertIsRelevant,officialAlertKind,warningKindFromText,automaticHazardIsRelevant,officialAlertValidity,alertTime,officialAlertMetric,uniqueNumbers,KMH_PER_KT,hazardValidityLabel,strongestDailyHazards,dailyHazards,hazardLevelClass,highestDailyHazardsByKind,widgetAutomaticHazardsForDay,automaticHazardOverlapsDay,localDateInZone,AUTOMATIC_HAZARD_LEVEL_RANK,automaticHazardSymbol,WeatherPeriodIcons};
export type {AutomaticHazard,SkybarDisplayMode,DailyHazardBadge,HazardBadgeLevel,AutomaticHazardLevel};
