import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const app=await readFile(path.join(root,'src','App.tsx'),'utf8');
const portal=await readFile(path.join(root,'src','AppPortalPopover.tsx'),'utf8');
const ensemble=await readFile(path.join(root,'src','EnsemblePanel.tsx'),'utf8');
const styles=await readFile(path.join(root,'src','styles.css'),'utf8');
const failures=[];

for(const token of ["type LayoutMode='standard'|'advanced'","return stored==='advanced'||stored==='full'?'advanced':'standard'",'Standardmodus','mode-${layoutMode}',"import {AppInfoHint as InfoHint} from './AppInfoPopover';",'function ModeExplanation',"advancedMode={layoutMode==='advanced'}"]){
 if(!app.includes(token))failures.push(`Ansichtsmodus fehlt: ${token}`);
}
// Explicit product rename and extracted owner; persisted profile semantics remain above.
const experience=await readFile(path.join(root,'src','design-recoding','ExperienceSettings.tsx'),'utf8');
for(const token of ["title:'Premium'", "title:'Profi-Ansicht'", 'type="radio"', 'checked={value===item.id}', 'onChange={()=>onChange(item.id)}'])if(!experience.includes(token))failures.push('Premium/Profi-Auswahl fehlt: '+token);
if(!app.includes("<ExperienceSettings value={layoutMode==='advanced'?'pro':'premium'} onChange={value=>setLayoutMode(value==='pro'?'advanced':'standard')}/>"))failures.push('App-Profilbindung fehlt.');
if(app.includes("layoutMode==='full'")||app.includes("layoutMode==='compact'"))failures.push('Alte Modusabfragen compact/full sind noch aktiv.');
for(const token of ['.mode-info-popover','.mode-standard .hazards>small','.mode-explanation','.app>footer>.mode-info-popover'])if(!styles.includes(token))failures.push(`Modus-CSS fehlt: ${token}`);
for(const token of ["document.addEventListener('pointerdown',dismiss,true)","document.addEventListener('keydown',escape)",'anchorRef.current?.contains(target)||layerRef.current?.contains(target)','createPortal(<div ref={layerRef}'])if(!portal.includes(token))failures.push(`Gemeinsame App-Portal-/Außenklick-Schließlogik fehlt: ${token}`);
for(const token of ["document.addEventListener('pointerdown',dismiss,true)","document.addEventListener('keydown',escape)",'refs.trigger.current?.contains(target)||refs.layer.current?.contains(target)','createPortal(<div ref={layer}'])if(!ensemble.includes(token))failures.push(`Ensemble-Portal-/Außenklick-Schließlogik fehlt: ${token}`);
if(!ensemble.includes('advancedMode:boolean')||!ensemble.includes('advanced={advancedMode}'))failures.push('Ensemble-Erklärungen unterscheiden Standard- und erweiterten Modus nicht.');
if(!app.includes('compactMode advancedMode='))failures.push('Die 7-Tage-Detailansicht bleibt nicht in beiden Modi einklappbar.');

if(failures.length){console.error('Ansichtsmodus-/Popover-Prüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Ansichtsmodi geprüft: Standard ist Erststartmodus, Erweitert ergänzt technische Erklärungen bei weiterhin einklappbaren Modulen; Info- und Modellstände-Popover schließen per Pointer-Außenklick und Escape.');
