import {readAppFeatureSources} from './lib/appFeatureSources.mjs';
import {readFile} from 'node:fs/promises';
const app=await readAppFeatureSources();
const failures=[];
const need=(token,message)=>{if(!app.includes(token))failures.push(message)};
need('function mountainDaylightWindow(','Tageslichtfenster für die Höhenzonenanalyse fehlt.');
need("now>=today.sunset?(candidates[1]??today):today",'Nach Sonnenuntergang wird nicht auf den Folgetag gewechselt.');
// The old source-string test admitted gaps and partial hours. Retain the daylight contract and execute the actual evidence helper.
need('from=Math.max(Date.now(),daylight.sunrise)','Vergangene Tagesstunden werden nicht ausgeschlossen.');
need('qualifyMountainZoneSlots(rows,from,daylight.sunset)','Vollständige native Tageslichtintervalle fehlen.');
need('segments=comparable?mountainDaySegments(zones):[]','Tagesverlauf darf nur vergleichbare Zeitevidenz verwenden.');
const {createRequire}=await import('node:module'),ts=createRequire(import.meta.url)('typescript-strada');
const helper=await readFile(new URL('../src/mountainZoneEvidence.ts',import.meta.url),'utf8');
const compiled=ts.transpileModule(helper,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022},reportDiagnostics:true,fileName:'mountainZoneEvidence.ts'});
if(compiled.diagnostics?.length)failures.push('Tageslicht-Evidenzhelper nicht transpiliert.');
else {
 const m=await import('data:text/javascript;base64,'+Buffer.from(compiled.outputText).toString('base64')),h=3600000,start=Date.parse('2026-12-08T09:30:00Z');
 const group=(id,scores)=>({id,rows:scores.map((score,i)=>({epoch:start+i*h,endEpoch:start+(i+1)*h,complete:true,windowEligible:true,score}))});
 const a=group('valley',[80,80,80]),b=group('summit',[70,80,70]);
 const check=(got,want,label)=>{if(JSON.stringify(got)!==JSON.stringify(want))failures.push(label)};
 check(m.qualifyMountainZoneSlots(a.rows,start+1,start+3*h),a.rows.slice(1),'Nur vollständige zukünftige Tageslichtintervalle.');
 check(m.qualifyMountainZoneSlots([a.rows[0],a.rows[2]],start,start+3*h),null,'Keine Zeitlücke in der Bewertung.');
 check(m.mountainDaySegments([a,b]),[{id:'valley',start,end:start+h},{id:'valley',start:start+2*h,end:start+3*h}],'Gleichstand darf nicht überbrückt werden.');
 check(m.mountainDaySegments([a,group('summit',[70,90,70])]),[{id:'valley',start,end:start+h},{id:'summit',start:start+h,end:start+2*h},{id:'valley',start:start+2*h,end:start+3*h}],'Einzelstündiger Wechsel muss erhalten bleiben.');
 check(m.mountainDaySegments([a,{...b,rows:b.rows.slice(1)}]),[],'Keine Rangfolge ungleicher Zeitachsen.');
}
need('<b>Tagesverlauf:</b>','Erklärende Tagesverlaufsanzeige fehlt.');
need("daylightValues('cape')",'Gewitterpotenzial ist nicht auf den bewerteten Tageszeitraum begrenzt.');
need('Der heutige Sonnenuntergang ist bereits überschritten.','Kennzeichnung der Analyse des Folgetags fehlt.');
if(failures.length){console.error('Berg-Tageslicht-/Höhenzonenprüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Berg-/Wintersport geprüft: Tageslichtfenster, Folgetag nach Sonnenuntergang, gestufte Höhenzonen und tagesbezogenes Gewitterrisiko aktiv.');
