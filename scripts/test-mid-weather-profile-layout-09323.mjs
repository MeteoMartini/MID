import {readFile} from 'node:fs/promises';
const [cockpit,styles,pkg,baseline]=await Promise.all([
 readFile(new URL('../src/ForecastCockpit.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/styles.css',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);
const failures=[];const need=(label,text,token)=>{if(!text.includes(token))failures.push(`${label}: ${token}`)};const reject=(label,text,token)=>{if(text.includes(token))failures.push(`${label}: unerwartet ${token}`)};
for(const token of [
 'chartHeight=profileY(632)',
 'chartCanvasHeight=chartHeight',
 'timeLabelStepMs=(chartDataWidth<200?6:3)*3600000','profileHourGridPoints=profileHourlyPoints.filter',
 // Stündlich, solange die Symbole nebeneinander passen; sonst fasst ein Symbol zwei oder drei Stunden mit dem bedeutsamsten Wetter zusammen.
 'weatherPictogramStep=[1,2,3].find(step=>step*chartDataWidth/24>=weatherPictogramSize)??3',
 'mostSignificantHour(group,item=>item.point.code)',
 'profileWeatherIconY=profileY(78)',
 "const visibleTemperatureExtreme=(kind:'max'|'min')",
 // Nur endliche Kurvenpunkte dürfen ein Extrem bilden; der gemeinsame Formatter bewahrt NoData.
 "import {formatWeatherValue} from './weatherValueFormat'",
 "const candidates=temperatureCurvePoints.filter(item=>Number.isFinite(item.point.temperature)&&Number.isFinite(item.x)&&Number.isFinite(item.tempY));if(!candidates.length)return undefined",
 "const item=candidates.reduce(",
 "label:`${formatWeatherValue(item.point.temperature,'temperature','overview')}°`",
 "temperatureExtremes=[visibleTemperatureExtreme('max'),visibleTemperatureExtreme('min')].filter((item):item is NonNullable<typeof item>=>Boolean(item))",
 'className={`temperature-extreme ${extreme.kind}`}',
 'PROFILE_LEGEND_KEY',
 "useDisplayPreference('ForecastCockpit.profileLegendVisible',readProfileLegendVisible(),displayBoolean)",
 "readDurableStorageValue(PROFILE_LEGEND_KEY)!=='0'",
 "profileLegendVisible?'Legende ausblenden':'Legende einblenden'",
 'cockpit-weather-profile__icon-toggle compact',
 'Stärkste Einschränkung',
 'relativePointTime=(point:ShortTermForecastPoint)',
 'plain/>',
 'onClick={()=>showProfileOverlay(item.point,true)}'
])need('24-h-Wetterprofil',cockpit,token);
for(const token of ['onPointerDown={()=>activatePoint(item.point)}','onTouchStart={()=>activatePoint(item.point)}'])reject('Mehrfachaktivierung',cockpit,token);
for(const token of ['Wetterberuhigung','Max. Wetter-Hazard','Stündlich · ein Blick','Seitlich wischbar','Darstellung durchgängig einstündig.','Tag antippen: stündlicher Verlauf.','Kompakt pro Tag: Temperaturabweichung · Niederschlagssignal · Wind/Böen · Konsistenz.','Temperatur, gefühlte Temperatur, thermisches Empfinden, Niederschlag, Wind/Böen, Wolkenschichten und Wetter-Hazards in einer gemeinsamen Zeitachse.','Tendenz des Luftdrucks im kurzfristigen Verlauf.','Höchstes Nebel- oder Sichtsignal im dargestellten Zeitraum.','shortTermCalmWindow(','dailyTemperatureExtremes=chartDayBands.flatMap'])reject('Altvertrag',cockpit,token);
for(const token of [
 '.cockpit-weather-profile .cockpit-meteogram-pro__canvas{height:auto;min-height:0}',
])need('Styles',styles,token);
const shortTermCss=await readFile(new URL('../src/design-recoding/ShortTermWorkspace.module.css',import.meta.url),'utf8');
for(const [level,color] of [[1,'#e6c229'],[2,'#ef8d32'],[3,'#e74a4a'],[4,'#9b59c6']])need('Hinweisstufen',shortTermCss,`& > :global(.impact-level-${level}){border-color:${color}}`);
const pv=JSON.parse(pkg).version,bv=JSON.parse(baseline).releaseVersion;if(pv!==bv)failures.push(`Versionen nicht synchron: ${pv}/${bv}`);
if(failures.length){console.error('MID Wetterprofil-Layoutprüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('MID: responsives Wetterprofil, persistente Legende, 24-h-Tmin/Tmax und kompakte Info-Schaltflächen geprüft.');
