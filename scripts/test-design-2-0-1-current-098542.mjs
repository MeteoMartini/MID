import {readPresentationEntrySources} from './lib/presentationEntrySources.mjs';
import {readAppFeatureSources} from './lib/appFeatureSources.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const [app,main,css,c10]=await Promise.all([
 readAppFeatureSources(),
 readPresentationEntrySources(),
 readFile('src/midDesign201Current.css','utf8'),
 readFile('src/midC10CurrentRedesign.css','utf8')
]);

assert.ok(app.includes("import {MidWeatherThread} from './MidDesign';"),'MID-Wetterfaden muss die gemeinsame Designprimitive verwenden.');
assert.ok(app.includes('currentThreadSeries=useMemo(()=>currentFullHourWindowFromIndex(currentFullHourIndex,w.timezone,currentThreadStartEpoch,12)')&&app.includes('currentThreadTemperatures=useMemo(()=>currentThreadSeries.map(hour=>Number(hour.temperature))'),'Aktuell-Wetterfaden muss volle Stunden aus der hyperlokal korrigierten Reihe bis exakt +12 h verwenden und unveränderte Prognosewerte wiederverwenden.');
assert.ok(app.includes('<MidWeatherThread points={currentThreadTemperatures} minimumSpan={4} verticalGridDivisions={Math.max(1,currentThreadHorizon)} horizontalInset={currentThreadPlotInset} temperatureColorMode="ecmwf" markers="none" nightBands={currentThreadNightBands}')&&app.includes('hyperlokal korrigierte Stundenreihe · ECMWF-Farbskala'),'Skalentreuer 12-h-Wetterfaden mit stündlicher Hilfsrasterung, gemeinsamer Plotbasis, Nachtband und ECMWF-Farben fehlt in Aktuell.');
assert.ok(app.includes("horizontalBrandLogoPath=brandLogoPath.replace('-compact','-horizontal')"),'Breite Ansichten müssen die Original-Horizontalwortmarke ableiten.');
assert.ok(app.includes('<div className="brand"><picture className="brand-picture">'),'Responsive Logoauswahl muss im obligatorischen MID-Design dauerhaft aktiv sein.');
assert.ok(app.includes('media="(max-width: 620px)" srcSet={brandLogoPath}'),'Schmale Ansichten müssen das Original-Compact-Logo verwenden.');
assert.ok(app.includes('src={horizontalBrandLogoPath} alt="MID Logo"'),'Breite Ansichten müssen das Original-Horizontal-Logo verwenden.');
assert.ok(app.includes('brandLogoPath={brandLogoPath} unit={unit}'),'Header darf keinen Legacy-Designmodus mehr benötigen.');

const retirement=JSON.parse(await readFile('scripts/fixtures/current-workspace-css-retirement-20261221.json','utf8'));
const historicalCSS=retirement.historicalBefore;
const workspaceCss=await readFile('src/design-recoding/WeatherWorkspace.module.css','utf8');
assert.ok(app.includes('<WeatherWorkspace title="Aktuelles Wetter"'),'Current uses the shared replacement workspace');
assert.ok(workspaceCss.includes('container-type:inline-size'),'Current adapts to its own panel width');
assert.ok(!app.includes('className="hero current-compact"'),'The retired Hero must have no App producer');
assert.ok(main.includes("import './midDesign201Current.css';"),'Design-2.0.1-Aktuell-CSS fehlt im Produktionsentry.');
assert.ok(main.indexOf("import './midDesign201Current.css';")>main.indexOf("import './midC19WorkspacePolish.css';"),'Aktuell-Komposition muss als gezielter finaler Redesign-Override geladen werden.');

for(const token of [
 "html[data-mid-design='next'] .top.settings-header",
 "grid-template-areas:",
 "html[data-mid-design='next'] .header-favorites",
 "html[data-mid-design='next'] .hero.current-compact",
 "html[data-mid-design='next'] .hero.current-compact .current-weather-thread",
 "grid-template-areas:\n  \"icon statement thread facts\"",
 "html[data-mid-design='next'] .hero.current-compact .current-weather-facts",
 "grid-template-columns:repeat(2,minmax(0,1fr))",
 "@media(min-width:621px) and (max-width:900px)",
 "@media(max-width:620px)",
 "@media(max-width:390px)",
 "@media(max-width:850px) and (orientation:landscape)"
])assert.ok(historicalCSS.includes(token),`Historischer Design-2.0.1-Beleg fehlt: ${token}`);

assert.ok(!css.includes('-.07em')&&!css.includes('-.14em'),'Extreme negative Laufweiten dürfen nicht zurückkehren.');
assert.ok(historicalCSS.includes('letter-spacing:-.008em')&&historicalCSS.includes('letter-spacing:-.015em'),'Nur leichte, lesbare Display-Laufweiten sind erlaubt.');
assert.ok(c10.includes(".current-weather-facts>.visibility")&&c10.includes("display:none!important"),'Vier Kernwerte müssen weiterhin den Leadbereich begrenzen.');

function nextBrace(text,start){
 let quote='',comment=false;
 for(let i=start;i<text.length;i++){
  const c=text[i],n=text[i+1];
  if(comment){if(c==='*'&&n==='/'){comment=false;i++;}continue}
  if(!quote&&c==='/'&&n==='*'){comment=true;i++;continue}
  if(quote){if(c==='\\'){i++;continue}if(c===quote)quote='';continue}
  if(c==="'"||c==='"'){quote=c;continue}
  if(c==='{')return i;
 }
 return -1;
}
function closeBrace(text,open){
 let depth=1,quote='',comment=false;
 for(let i=open+1;i<text.length;i++){
  const c=text[i],n=text[i+1];
  if(comment){if(c==='*'&&n==='/'){comment=false;i++;}continue}
  if(!quote&&c==='/'&&n==='*'){comment=true;i++;continue}
  if(quote){if(c==='\\'){i++;continue}if(c===quote)quote='';continue}
  if(c==="'"||c==='"'){quote=c;continue}
  if(c==='{')depth++;
  else if(c==='}'&&--depth===0)return i;
 }
 return -1;
}
function leadingHeader(value){
 let rest=value;
 while(true){
  rest=rest.replace(/^\s+/,'');
  if(!rest.startsWith('/*'))return rest.trim();
  const end=rest.indexOf('*/'); if(end<0)return '';
  rest=rest.slice(end+2);
 }
}
function audit(text,insideKeyframes=false){
 let pos=0;
 while(pos<text.length){
  const open=nextBrace(text,pos); if(open<0)return;
  const close=closeBrace(text,open); assert.notEqual(close,-1,'CSS-Klammern müssen ausgeglichen sein.');
  const head=leadingHeader(text.slice(pos,open)),body=text.slice(open+1,close);
  if(/^@(media|supports|container|layer|document)\b/i.test(head))audit(body,false);
  else if(/^@(-webkit-)?keyframes\b/i.test(head))audit(body,true);
  else if(head&&!head.startsWith('@')&&!insideKeyframes)assert.ok(head.split(',').every(selector=>selector.includes("html[data-mid-design='next']")),`Ungekapselte Designregel: ${head}`);
  pos=close+1;
 }
}
audit(css);

console.log('Historischer MID Design 2.0.1-Beleg und aktuelle Workspace-Anbindung · Aktuell/Kopf/Favoriten: Logo, Wetterfaden, Hierarchie, Lesbarkeit, Responsive-Darstellung im obligatorischen MID-Design geprüft.');
