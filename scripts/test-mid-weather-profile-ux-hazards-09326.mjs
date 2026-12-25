import {readFile} from 'node:fs/promises';
const [cockpit,shortTerm,styles,pkg,baseline]=await Promise.all([
 readFile(new URL('../src/ForecastCockpit.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/ShortTermForecast.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/styles.css',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);
const failures=[];const need=(label,text,token)=>{if(!text.includes(token))failures.push(`${label}: ${token}`)};const reject=(label,text,token)=>{if(text.includes(token))failures.push(`${label}: unerwartet ${token}`)};
for(const token of [
 "const PROFILE_LEGEND_KEY='mid:forecastCockpit:profileLegendVisible'",
 "useDisplayPreference('ForecastCockpit.profileLegendVisible',readProfileLegendVisible(),displayBoolean)",
 "readDurableStorageValue(PROFILE_LEGEND_KEY)!=='0'",
 "label:'Stärkste Einschränkung'",
 "function shortTermHazardSignals(hours:Hour[],elevation=0,unit:WindUnit='kn'){return hazards(hours,undefined,elevation,unit)}",
 'shortTermImpactForInterval(profileHazardSignals',
 'DWD_WARNING_COLORS[level]',
 "const visibleTemperatureExtreme=(kind:'max'|'min')",
 // Nur endliche Kurvenpunkte dürfen ein Extrem bilden; der gemeinsame Formatter bewahrt NoData.
 "import {formatWeatherValue} from './weatherValueFormat'",
 "const candidates=temperatureCurvePoints.filter(item=>Number.isFinite(item.point.temperature)&&Number.isFinite(item.x)&&Number.isFinite(item.tempY));if(!candidates.length)return undefined",
 "const item=candidates.reduce(",
 "label:`${formatWeatherValue(item.point.temperature,'temperature','overview')}°`",
 "temperatureExtremes=[visibleTemperatureExtreme('max'),visibleTemperatureExtreme('min')].filter((item):item is NonNullable<typeof item>=>Boolean(item))",
 'profile-axis precipitation-axis"><line className="profile-axis-spine" x1={chartPaddingLeft}',
 'profile-axis wind-axis"><line className="profile-axis-spine" x1={chartPaddingLeft}',
 'cockpit-weather-profile__data-title',
 'profileDetailInfoOpen',
 "relativePointTime=(point:ShortTermForecastPoint)=>`${dateOnlyFromEpoch(point.epoch,timezone)===todayDate?'heute':'morgen'} ${point.timeLabel}`",
 'relativePointTime(peakWarmPoint)',
 'relativePointTime(coolestPoint)',
 'relativePointTime(peakGustPoint)',
 'relativePointTime(peakRainPoint)'
])need('Wetterprofil/24-h-Leiste',cockpit,token);
for(const token of ['Wetterberuhigung','Max. Wetter-Hazard','Stündlich · ein Blick','Seitlich wischbar – mobil flach verdichtet','function shortTermCalmWindow('])reject('Entfernte Alttexte/-logik',cockpit,token);
for(const token of ['rain:number;','showers:number;','snowfall:number;','rain:signal.rain','showers:signal.showers','snowfall:signal.snowfall'])need('Kurzfrist-Niederschlagskomponenten',shortTerm,token);
for(const token of [
])need('Styles',styles,token);
const pv=JSON.parse(pkg).version,bv=JSON.parse(baseline).releaseVersion;if(pv!==bv)failures.push(`Versionen nicht synchron: ${pv}/${bv}`);
if(failures.length){console.error('MID v0.9.32.6 Wetterprofil-UX/Hazard-Prüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('MID: persistente Legende, zentrale Warnschwellen/-farben, linke Achsen, robuste 24-h-Tmin/Tmax und bereinigte 24-h-Texte geprüft.');
