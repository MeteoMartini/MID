import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {realpathSync} from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const root=process.cwd(),require=createRequire(path.join(root,'package.json')), {build}=require('esbuild');
const cli=realpathSync(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8'}).trim());
if(process.env.GITHUB_ACTIONS==='true')execFileSync(process.execPath,[cli,'install','chromium'],{stdio:'inherit',timeout:240000});
const {chromium}=createRequire(cli)('playwright');
const app=await readFile('src/App.tsx','utf8'),imports=app.split('\n').filter(line=>line.startsWith('import ')&&["from './ForecastDisplayPrimitives'","from 'react'","from 'lucide-react'","from './weather'","from './officialWarningOrder'","from './timeDisplay'","from './forecastPeriods'","from './design-recoding/WarningCard'","from './warningAltitude'"].some(token=>line.includes(token))).join('\n');
const functions=app.slice(app.indexOf('function hazardSortEpoch('),app.indexOf('const WIND_WARNING_BANDS='));
const now=Date.now(),iso=h=>new Date(now+h*3600000).toISOString();
const props={automatic:[{kind:'wind',title:'Windböen',level:'medium',validFrom:iso(48),validTo:iso(57),text:'Böenhinweis für die Zukunft',metric:'bis zu 35 kt'}],alerts:[{id:'dwd-1',headline:'Amtliche Windwarnung',description:'Amtlicher vollständiger Text',instruction:'Amtliche Handlungsanweisung',level:'yellow',source:'DWD',onset:iso(1),expires:iso(5)}],loading:false,error:'',provider:'DWD',timezone:'Europe/Berlin',unit:'kn'};
const episode=props.automatic[0];
props.automatic=[{...episode,displayMetric:episode.metric,displayText:episode.text},...[[53,62],[57,65]].map(([from,to])=>({...episode,displayMetric:episode.metric,displayText:episode.text,validFrom:iso(from),validTo:iso(to)}))];
const entry=imports+"\nimport {mergeHazardEpisodes} from './hazardEpisodes';\nimport {createRoot} from 'react-dom/client'; const warmExtremeWeatherOutlook=()=>{};const MemoOfficialWarnings=memo(OfficialWarnings),MemoHazards=memo(Hazards);\n"+functions+`\nconst props=${JSON.stringify(props)},root=createRoot(document.getElementById('root'));window.__midWarningCase=(overrides={})=>{const next={...props,...overrides};root.render(<WarningCenter {...next} automatic={mergeHazardEpisodes(next.automatic)}/>)};window.__midWarningCase();`;
const result=await build({stdin:{contents:entry,resolveDir:path.resolve('src'),loader:'tsx'},bundle:true,platform:'browser',format:'iife',jsx:'automatic',write:false,outdir:'out',logLevel:'silent'});
const css=await readFile('src/midPresentation.css','utf8')+result.outputFiles.find(file=>file.path.endsWith('.css')).text;const browser=await chromium.launch({...(process.env.MID_WARNING_QA_BROWSER?{executablePath:process.env.MID_WARNING_QA_BROWSER}:{}),headless:true,args:['--no-sandbox']});
try{const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
for(const [width,height] of [[393,852],[852,393],[768,1024],[1024,768],[360,800],[320,640],[1440,900]])for(const theme of ['light','dark']){
await page.setViewportSize({width,height});await page.setContent(`<html data-mid-design="next" data-theme="${theme}"><head><style>${css}</style></head><body><div class="app"><main><div id="root"></div></main></div></body></html>`);await page.addScriptTag({content:result.outputFiles.find(file=>file.path.endsWith('.js')).text});await page.waitForSelector('.hazard-body');
if(!await page.locator('.official-message').isVisible())throw Error('Official detail hidden');
if(await page.locator('.hazard-toggle').count()!==1)throw Error('Overlapping wind episodes duplicated in warning center');
const status=await page.locator('.hazards-responsive-summary>div>span').innerText();if(!status.includes('1 Hinweis anstehend'))throw Error('Upcoming count missing');
const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);if(overflow)throw Error(`Overflow ${width} ${theme}`);
await page.locator('.hazard-toggle').click();if(await page.locator('.hazard-body').count())throw Error('MID collapse failed');
await page.locator('.official-alert>button').click();if(await page.locator('.official-message').count())throw Error('Official collapse failed');
await page.evaluate(()=>window.dispatchEvent(new CustomEvent('mid:open-module',{detail:{id:'warnings'}})));await page.waitForSelector('.hazard-body');if(!await page.locator('.official-message').isVisible())throw Error('Reopen failed');
if(width===393&&theme==='light')await page.screenshot({path:'/tmp/mid-warning-mobile.png',fullPage:true});

// Reuse the production component and existing browser process for failure and recovery.
// The independent transport/clock semantics are covered by the real-adapter unit tests.
const expectCase=async(overrides,title,required,forbidden=[])=>{
 await page.evaluate(overrides=>window.__midWarningCase(overrides),overrides);
 await page.waitForFunction(({title,required,forbidden})=>{
  const head=document.querySelector('[data-warning-overview] strong'),official=document.querySelector('.official-warnings');
  const content=official?.textContent||'';
  return head?.textContent===title&&required.every(t=>content.includes(t))&&forbidden.every(t=>!content.includes(t));
 },{title,required,forbidden});
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))throw Error(`Warnstatus overflow ${width} ${theme} ${title}`);
};
const receipt=now-360000,lastKnown={error:'Amtliche Quelle offline',receivedAt:receipt};
await expectCase(lastKnown,'Warnstatus nicht bestimmbar',[props.alerts[0].description,props.alerts[0].instruction,'zuletzt gemeldet','Zuletzt empfangen:','nicht erneut bestätigt'],['Keine amtlichen Wetterwarnungen']);
if(!await page.locator('.official-message').isVisible())throw Error('Last-known original warning not readable');
const lastEvent=await page.locator('.warning-event-row[data-origin="official"]').innerText();
if(!lastEvent.includes('ZULETZT GEMELDET')||!lastEvent.includes('Nicht erneut bestätigt'))throw Error('Timeline silently presents a last-known warning as current');
await expectCase({loading:true,receivedAt:receipt},'Warnlage wird geprüft',[props.alerts[0].description,props.alerts[0].instruction,'zuletzt gemeldet'],['Keine amtlichen Wetterwarnungen']);
await expectCase({alerts:[],automatic:[],provider:'DWD · Abruf unvollständig',receivedAt:now},'Warnstatus nicht bestimmbar',['Abruf unvollständig','nicht als Entwarnung'],['Keine amtlichen Wetterwarnungen']);
await expectCase({alerts:[],automatic:[],error:'Amtliche Quelle offline',receivedAt:receipt},'Warnstatus nicht bestimmbar',['Amtliche Quelle offline','nicht als Entwarnung'],['Keine amtlichen Wetterwarnungen']);
await expectCase({alerts:[],automatic:[],receivedAt:now},'Keine Hinweise im geprüften Zeitraum',['Keine amtlichen Wetterwarnungen'],['Warnstatus nicht bestimmbar']);
await expectCase({receivedAt:now},'Amtliche Warnlage und MID-Ergänzungen',[props.alerts[0].description,props.alerts[0].instruction],['zuletzt gemeldet']);
if(width===393||width===320){
 const rootFont=await page.evaluate(()=>{const before=parseFloat(getComputedStyle(document.documentElement).fontSize);document.documentElement.style.fontSize='200%';return [before,parseFloat(getComputedStyle(document.documentElement).fontSize)]});
 if(rootFont[1]<rootFont[0]*1.95)throw Error('200% root text-size setup not applied');
 await expectCase(lastKnown,'Warnstatus nicht bestimmbar',[props.alerts[0].description,props.alerts[0].instruction,'zuletzt gemeldet'],['Keine amtlichen Wetterwarnungen']);
 if(!await page.locator('.official-message').isVisible())throw Error('Last-known warning unreadable at 200% root text size');
 await page.evaluate(()=>document.documentElement.style.fontSize='');
}

console.log(`${width}x${height} ${theme}: status, initial open, collapse, reopen, source failure, partial, recovery, no overflow`);
}if(errors.length)throw Error(errors.join('\n'));}finally{await browser.close()}
