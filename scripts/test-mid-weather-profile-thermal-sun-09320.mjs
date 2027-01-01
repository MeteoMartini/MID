import {readFile} from 'node:fs/promises';

const [cockpit,shortTerm,fogRisk,ensemble,styles]=await Promise.all([
  readFile(new URL('../src/ForecastCockpit.tsx',import.meta.url),'utf8'),
  readFile(new URL('../src/ShortTermForecast.tsx',import.meta.url),'utf8'),
  readFile(new URL('../src/shortTermFogRisk.ts',import.meta.url),'utf8'),
  readFile(new URL('../src/EnsemblePanel.tsx',import.meta.url),'utf8'),
  readFile(new URL('../src/styles.css',import.meta.url),'utf8')
]);
const failures=[];
const need=(label,text,token)=>{if(!text.includes(token))failures.push(`${label}: ${token}`)};
const reject=(label,text,token)=>{if(text.includes(token))failures.push(`${label}: unerwartet ${token}`)};

for(const token of [
  'function shortTermThermalFeel(point:ShortTermForecastPoint)',
  "if(point.apparentKind!=='utci'||typeof point.apparent!=='number'||!Number.isFinite(point.apparent))",
  "label:'nicht bewertet',burden:'UTCI nicht verfügbar'",
  'shortTermApparentChartPath',
  "import {utciCategory,utciStressScore} from './utci';",
  'category=utciCategory(point.apparent)',
  'score:utciStressScore(point.apparent)',
  'label:category.shortLabel',
  'burden:category.label',
  'color:category.color',
  "import {shortTermFogRisk} from './shortTermFogRisk';",
  'className="selected-time-line"',
  "className={item.showDateMarker?'major':''}",
  'className="profile-bottom-date"',
  "<small>{formatDate(item.dateValue,{day:'2-digit',month:'2-digit'})}</small>",
  'SvgProfileWindDirectionArrow',
  'windSignalColor(gust)',
  'chartPoints.map(item=><SvgProfileWindDirectionArrow',
  'function shortTermCloudCellGradient(point:ShortTermForecastPoint,previous:ShortTermForecastPoint|undefined,next:ShortTermForecastPoint|undefined,key:CloudProfileKey)',
  "className:'high'",
  "className:'mid'",
  "className:'low'",
  'className={`cloud-opacity-band ${row.className}`}',
  'Thermisches Empfinden',
  'Temperatur / ${shortTermApparentLabel(selectedPoint)} / Taupunkt',
  'className="profile-temperature-values"',
  '<small>Luft</small>',
  '<small>{shortTermApparentLabel(selectedPoint)}</small>',
  '<small>Taupunkt</small>',
  'Schwüle',
  'Wolken gesamt / hoch / mittel / tief + UVI',
  'data-mid-skybar="profile"',
  "label:'Hohe Wolken'",
  "label:'Mittelhohe Wolken'",
  "label:'Tiefe Wolken'",
  'Wetter-Hazards',
  'Eine thermische Einordnung nach UTCI-Klassen (Universal Thermal Climate Index) erfolgt nur für gültige UTCI-Werte; die Strahlung ist geschätzt.'
])need('24-h-Wetterprofil',cockpit,token);
for(const token of ['shortTermCloudBaseApprox','Wolkenbasis*','cockpit-meteogram-pro__overlay calendar',' K</dd>'])reject('24-h-Wetterprofil',cockpit,token);
need('Nebelrisiko',fogRisk,'export function shortTermFogRisk(point:ShortTermFogRiskPoint,latitude?:number):ShortTermFogRiskResult');
need('Sichtphänomene',fogRisk,"kind:'fog'|'mist'|'haze'|'restricted-visibility'|'fog-risk'|'none'");
need('Nebelrisiko',fogRisk,"reason='Nebelrisiko'");

need('Kurzfristdaten',shortTerm,'sunshineDuration?:number|null;');
need('Kurzfristdaten',shortTerm,'const rawSunshineDuration=isQuarterInterval?');
need('Kurzfristdaten',shortTerm,'coherentSunshineDurationSeconds');

for(const token of [
  'const value=clamp((clamp(sunShare,0,1)-.5)/.5,0,1)',
  '<b>100 %</b><em>≤ 50 %</em>',
  '50 Prozent oder weniger',
  '50 % oder weniger der astronomisch möglichen Sonnenscheindauer ist bereits Grau'
])need('Ensemble-Sonnenband',ensemble,token);

for(const token of [
  '.cockpit-weather-profile .selected-time-line',
  '.cockpit-weather-profile .thermal-feel-band',
  '.cockpit-weather-profile .profile-wind-direction-arrow',
  '.cockpit-weather-profile .cockpit-meteogram-pro__overlay.time>span.major',
  '.cockpit-weather-profile .profile-bottom-date{'
])need('Styles',styles,token);

const high=cockpit.indexOf("className:'high'"),mid=cockpit.indexOf("className:'mid'"),low=cockpit.indexOf("className:'low'");
if(high<0||mid<0||low<0||!(high<mid&&mid<low))failures.push('Wolkenreihenfolge muss visuell H oben, M mittig, L unten sein.');
if(cockpit.includes('cloudBandGap'))failures.push('Zwischen Wolkenschichten darf kein cloudBandGap bestehen.');

if(failures.length){
 console.error('MID v0.9.32.0 24-h-Thermik-/Hazard-/Ensemble-Sonnenband-Regressionsprüfung fehlgeschlagen:\n- '+failures.join('\n- '));
 process.exit(1);
}
console.log('MID v0.9.32.0: 24-h-Auswahl, Thermik/Hazards, Windpfeile, Wolkenfading und Ensemble-Sonnenband erfolgreich geprüft.');
