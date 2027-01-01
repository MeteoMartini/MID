import {readAppFeatureSources} from './lib/appFeatureSources.mjs';
import {readFile} from 'node:fs/promises';
const [engine,panel,app,weather,styles]=await Promise.all([
 readFile(new URL('../src/forecastVerification.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/ForecastVerificationPanel.tsx',import.meta.url),'utf8'),
 readAppFeatureSources(),
 readFile(new URL('../src/weather.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/styles.css',import.meta.url),'utf8')
]);
const failures=[];
const need=(text,token,message)=>{if(!text.includes(token))failures.push(message)};
need(engine,'export function stationDistanceKm(distance:unknown)','Stationsentfernung wird nicht zentral von Metern in Kilometer umgerechnet.');
need(engine,'normalizedTrustFactor','Stationsvertrauen wird nicht zwischen Prozent- und Faktorformat normalisiert.');
need(engine,"kind:'analysed'",'Hyperlokale/zusammengeführte Stationsanalyse ist nicht als Analyse gekennzeichnet.');
need(engine,"id:`radar:${radar.source}`",'Radar und Stationsmessung werden nicht als getrennte Quellen archiviert.');
need(engine,'uniqueDays<5','Lokale Modellgewichtung wird nicht anhand eindeutiger Vergleichstage freigegeben.');
// Dominance/group-cap behavior is executed by the required
// test-model-skill-twin-consistency-09600.mjs, including sparse predictions.
// A removed implementation symbol is not evidence that the cap is missing.
need(engine,'profile?:TwinSiteProfile,timeZone?:string','Standortprofil und Zeitzone fehlen in der aktuellen lokalen Gewichtung.');
need(engine,'settings.nowcastAssimilation&&radar','Radarbeobachtungen werden nicht über den Wetterzwilling-Schalter in den Lernkreis aufgenommen.');
need(app,'finalizeForecastHours(twinHours,baseDisplayDays','Wetterzwilling verwendet nicht die gemeinsame zentrale Radar-/Modell-Endstufe.');
need(engine,'endEpoch=(end?.epoch??start?.epoch??Date.now())+3600000','Persönliche Zeitfenster enden nicht am Ende der letzten Prognosestunde.');
need(panel,'stationDistanceKm(station?.distance)','Räumliche Umfeldanalyse zeigt weiterhin rohe Meterwerte als Kilometer.');
if(panel.includes('formatDecimal(Number(station!.distance)'))failures.push('Rohe Stationsdistanz wird weiterhin direkt als Kilometer ausgegeben.');
need(panel,'Keine belastbare Echozugrichtung verfügbar','Unbelastbare 0°-Zugrichtung wird nicht abgefangen.');
need(panel,'radarQualityLabel','Qualitätsstufen der Umfeldanalyse sind nicht deutsch lokalisiert.');
need(app,'displayHours={displayHours}','Das Rückblickmodul muss kanonische Stunden statt einer eigenen Korrektur erhalten.');
need(panel,'activeHours=displayHours??hours','Entscheidungsempfehlungen nutzen nicht die aktive Stundenprognose.');
if(panel.includes('applyLocalTwinHours('))failures.push('Das Rückblickmodul darf keine zweite Nachkorrektur vornehmen.');
need(app,'ensembleRequested||weatherTwinSettings.enabled','Ensemblemodelle werden bei aktiviertem Wetterzwilling nicht im Hintergrund geladen.');
need(app,'refreshForecastReferences(key,loc,controller.signal)','Rückblicksreferenzen werden ohne geöffnetes Modul nicht aktualisiert.');
need(app,'hazards(displayHours','Hazards verwenden nicht die aktiv angepasste Stundenprognose.');
need(weather,'Number.isFinite(row.gust)?Math.log1p','Szenariocluster behandeln fehlende Böen nicht nullsicher.');
need(weather,"'temperature_2m,precipitation'",'Ensembleabruf besitzt keinen Kernvariablen-Fallback bei optional nicht unterstützten Feldern.');
// .588: historical three-field admission/offsetless reconstruction is intentionally
// replaced by complete native absolute-time evidence. Exercise the actual helper
// and assert the live view is wired to it; preserve every other audit assertion.
need(app,'mountainZoneInputComplete(data.season','Höhenzonenanalyse benötigt vollständige native Pflichtfelder.');
need(app,'qualifyMountainZoneSlots(rows,from,daylight.sunset)','Höhenzonenanalyse benötigt vollständige zukünftige Tageslichtintervalle.');
need(app,'const selected=selectMountainScoreWindow(rows);if(!selected)return','Zeitfenster muss den belegten absoluten Zeitraum des Helpers nutzen.');
need(app,'formatDisplayDateTime(selected.start,timezone,options)','Beginn muss vom ausgewählten absoluten Zeitpunkt stammen.');
need(app,'formatDisplayDateTime(selected.end,timezone,options)','Ende muss vom tatsächlichen Intervallende stammen.');
try{
 const {createRequire}=await import('node:module'),ts=createRequire(import.meta.url)('typescript-strada');
 const src=await readFile(new URL('../src/mountainZoneEvidence.ts',import.meta.url),'utf8');
 const compiled=ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022},reportDiagnostics:true,fileName:'mountainZoneEvidence.ts'});
 if(compiled.diagnostics?.length)throw Error('Evidenzhelper nicht transpiliert');
 const m=await import('data:text/javascript;base64,'+Buffer.from(compiled.outputText).toString('base64'));
 const H=3600000,start=Date.parse('2026-12-08T09:30:00+05:30');
 const values={temp:0,gust:0,rawVisibility:10000,probability:0,precipitation:0,cape:0,humidity:70,dewPoint:-3,code:0,snow:0,wetBulb:-1,apparent:-2};
 const rows=Array.from({length:4},(_,i)=>({epoch:start+i*H,endEpoch:start+(i+1)*H,complete:true,windowEligible:true,score:80}));
 const check=(got,want,label)=>{if(JSON.stringify(got)!==JSON.stringify(want))failures.push(label)};
 check(m.mountainZoneInputComplete('winter',values),true,'Echte Nullwerte bleiben gültige Evidenz.');
 for(const key of Object.keys(values))for(const bad of [null,undefined,NaN,Infinity,false,'0'])check(m.mountainZoneInputComplete('winter',{...values,[key]:bad}),false,'Unvollständige Höhenzonenevidenz: '+key);
 check(m.qualifyMountainZoneSlots(rows,start+1,start+4*H),rows.slice(1),'Vergangene Teilstunde muss ausgeschlossen werden.');
 check(m.qualifyMountainZoneSlots(rows.filter((_,i)=>i!==1),start,start+4*H),null,'Native Zeitlücke darf nicht überbrückt werden.');
 check(m.qualifyMountainZoneSlots(rows.map((r,i)=>i===1?{...r,complete:false}:r),start,start+4*H),null,'Fehlende Pflichtdaten dürfen kein vollständiges Fenster erzeugen.');
 check(m.qualifyMountainZoneSlots(rows.map((r,i)=>i===1?{...r,score:NaN}:r),start,start+4*H),null,'NaN-Score darf keine Evidenz erzeugen.');
 check(m.qualifyMountainZoneSlots(rows.map((r,i)=>i===1?{...r,endEpoch:r.endEpoch-1}:r),start,start+4*H),null,'Ungültiges Intervallende muss abgewiesen werden.');
 check(m.selectMountainScoreWindow(rows),{start,end:start+4*H},'Zeitfensterende muss Ende der letzten nativen Stunde sein.');
 check(m.selectMountainScoreWindow(rows.map(r=>({...r,windowEligible:false}))),null,'Kein Ersatzzeitfenster bei ungeeigneten Bedingungen.');
 check(m.comparableMountainZoneSlots([rows,rows.map(r=>({...r,epoch:r.epoch+H,endEpoch:r.endEpoch+H}))]),false,'Zeitlich versetzte Höhenzonen dürfen nicht gemeinsam bewertet werden.');
}catch(error){failures.push('Ausführbare Höhenzonen-Evidenzprüfung: '+(error instanceof Error?error.message:String(error)))}
// Funktionaler Einheitencheck der kleinen, reinen Hilfsfunktion.
const match=engine.match(/export function stationDistanceKm\(distance:unknown\)\{([^}]+)\}/);
if(!match)failures.push('Stationsdistanz-Hilfsfunktion nicht extrahierbar.');
else try{const fn=new Function('distance',match[1]);const value=fn(21717.2);if(Math.abs(value-21.7172)>.0001)failures.push(`Stationsdistanz falsch umgerechnet: ${value}`)}catch(error){failures.push(`Stationsdistanz-Hilfsfunktion nicht ausführbar: ${error instanceof Error?error.message:String(error)}`)}
if(failures.length){console.error('Wetterzwilling-v0.8.0-Audit fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Wetterzwilling-Audit geprüft: Einheiten, Quellen, Zeitzone, Lernfreigabe, Assimilation, Szenarien und Höhenzonen sind abgesichert.');
