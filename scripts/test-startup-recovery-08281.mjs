import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.tsx',import.meta.url),'utf8');
const guard=readFileSync(new URL('../src/StartupGuard.tsx',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const persistence=readFileSync(new URL('../src/persistence.ts',import.meta.url),'utf8');
const failures=[];
for(const token of ['timeout(restorePersistentState(),4500)','timeout(restoreDeviceSyncState(),6500)','<StartupGuard><App/></StartupGuard>','void start().catch(nativeFailure)','mid:runtime:boot-marker:v1'])if(!main.includes(token))failures.push(`Startschutz fehlt: ${token}`);
for(const token of ['class StartupGuard','App-Cache reparieren','Abgesichert neu starten','Daten sichern','saveICloudBackup'])if(!guard.includes(token))failures.push(`Recovery-UI fehlt: ${token}`);
for(const token of ['mid-boot-shell','mid-boot-recovery','App-Cache reparieren','Persönliche Daten werden dabei nicht gelöscht'])if(!html.includes(token))failures.push(`HTML-Startschutz fehlt: ${token}`);
for(const token of ['mid-state-backup-v1','mid-persistent-state','restorePersistentState','persistStateNow'])if(!persistence.includes(token))failures.push(`Lokale Datenrettung fehlt: ${token}`);
if(failures.length){console.error('Start-/Datenrettungsprüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Startschutz, Cache-Reparatur und lokale Datenrettung geprüft.');

// The pre-React recovery screen must remain usable independently of app CSS.
// This is a static contract; the separate browser matrix checks actual reflow.
function assertBootPresentation(source){
 const css=source.match(/<style id="mid-boot-theme">([\s\S]*?)<\/style>/)?.[1];
 if(!css)throw Error('Boot CSS missing');
 const rule=selector=>{
  const match=css.match(new RegExp('(?:^|})'+selector.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\{([^}]*)\\}'));
  if(!match)throw Error('Boot rule missing: '+selector);
  return Object.fromEntries(match[1].split(';').filter(Boolean).map(s=>[s.slice(0,s.indexOf(':')),s.slice(s.indexOf(':')+1)]));
 };
 const shell=rule('#mid-boot-shell'),dark=rule(':root[data-theme=dark] #mid-boot-shell');
 const logo=rule('#mid-boot-logo'),recovery=rule('#mid-boot-recovery'),button=rule('#mid-boot-recovery button');
 const reload=rule('#mid-boot-reload'),repair=rule('#mid-boot-repair'),focus=rule('#mid-boot-recovery button:focus-visible');
 const need=(condition,message)=>{if(!condition)throw Error('Boot presentation: '+message)};
 const luminance=color=>{
  if(!/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(color??''))throw Error('Unsupported boot contrast color: '+color);
  const hex=color.length===4?color.slice(1).replace(/./g,c=>c+c):color.slice(1);
  const rgb=hex.match(/../g).map(s=>parseInt(s,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
 };
 const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 for(const selector of ['#mid-boot-shell b','#mid-boot-shell small','#mid-boot-recovery p','#mid-boot-recovery button']){
  need(/^(?:\d+(?:\.\d+)?|\.\d+)rem$/.test(rule(selector)['font-size']??''),'relative font size: '+selector);
 }
 need(shell['box-sizing']==='border-box'&&shell['grid-template-columns']==='minmax(0,1fr)'&&shell['overflow-wrap']==='anywhere','intrinsic shell');
 need(logo['max-width']==='100%'&&logo.height==='auto'&&logo.width==='clamp(128px,17.5vmax,220px)','full proportional logo');
 need(recovery['max-width']==='min(440px,100%)'&&recovery['box-sizing']==='border-box','contained recovery');
 need(button['min-height']==='44px'&&button['max-width']==='100%'&&button['overflow-wrap']==='anywhere','wrapping recovery touch target');
 need(focus.outline==='2px solid var(--boot-text)'&&focus['outline-offset']==='2px','visible focus');
 for(const theme of [shell,{...shell,...dark}]){
  const stops=theme.background.match(/#[\da-f]{6}\b|#[\da-f]{3}\b|var\(--boot-[\w-]+\)/gi)??[];
  need(stops.length===3,'gradient stop inventory');
  for(const stop of stops){const bg=stop.startsWith('var(')?theme[stop.slice(4,-1)]:stop;for(const fg of [theme['--boot-text'],theme['--boot-muted']])need(contrast(fg,bg)>=4.5,'gradient text contrast');}
  const panel=theme['--boot-panel'],border=theme['--boot-border'],repairBg=theme['--boot-button'];
  need(contrast(theme['--boot-muted'],panel)>=4.5&&contrast(theme['--boot-text'],panel)>=4.5,'panel text contrast');
  need(contrast(reload.color,reload.background)>=4.5&&contrast(reload.background,panel)>=3,'reload text and boundary contrast');
  need(repair.color==='var(--boot-text)'&&repair.background==='var(--boot-button)'&&repair.border==='1px solid var(--boot-border)'&&contrast(theme['--boot-text'],repairBg)>=4.5&&contrast(border,panel)>=3&&contrast(border,repairBg)>=3,'repair text and boundary contrast');
 }
}
assertBootPresentation(html);
// Mutations must fail closed instead of silently passing the static contract.
for(const [selector,property,value] of [
 ['#mid-boot-shell b','font-size','18px'],
 ['#mid-boot-logo','height','100px'],
 ['#mid-boot-recovery button','min-height','24px'],
 ['#mid-boot-recovery button:focus-visible','outline','none'],
 ['#mid-boot-reload','background','#248dff'],
 ['#mid-boot-shell','--boot-muted','#aab8c5'],
 ['#mid-boot-shell','--boot-border','#cfdbe5'],
 ['#mid-boot-shell','grid-template-columns','1fr'],
]){
 const mutated=html.replace(/<style id="mid-boot-theme">([\s\S]*?)<\/style>/,(_,css)=>{
  const marker=selector+'{',start=css.indexOf(marker)+marker.length,end=css.indexOf('}',start);
  if(start<marker.length||end<start)throw Error('Boot mutation selector missing: '+selector);
  const body=css.slice(start,end),parts=body.split(';'),index=parts.findIndex(p=>p.startsWith(property+':'));
  if(index<0)throw Error('Boot mutation property missing: '+property);
  parts[index]=property+':'+value;
  return '<style id="mid-boot-theme">'+css.slice(0,start)+parts.join(';')+css.slice(end)+'</style>';
 });
 let rejected=false;try{assertBootPresentation(mutated)}catch{rejected=true}
 if(!rejected)throw Error('Boot mutation passed: '+selector+' / '+property);
}
console.log('Boot presentation static contract + 8 mutation controls passed. Browser/native qualification is separate.');
