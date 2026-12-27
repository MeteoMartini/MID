import {readFile} from 'node:fs/promises';
const [cockpit,app,sync,pkg,baseline,storageSafety]=await Promise.all([
 readFile(new URL('../src/ForecastCockpit.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/deviceSync.ts',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8'),
 readFile(new URL('../src/storageSafety.ts',import.meta.url),'utf8')
]);
const failures=[];
const need=(source,token,label=token)=>{if(!source.includes(token))failures.push(`${label} fehlt`)};
need(cockpit,'spotlightPoints=timelinePoints.length?timelinePoints:previewPoints','24-h-Kacheln nutzen sichtbare Timeline');
for(const token of ['peakGustPoint=spotlightPoints.reduce','peakRainPoint=spotlightPoints.reduce'])need(cockpit,token,'24-h-Extremwertbindung');
need(cockpit,'spotlightTemperaturePoints=spotlightPoints.filter(point=>Number.isFinite(point.temperature))','24-h-Temperaturextrema verwenden nur endliche Werte der sichtbaren Timeline');
for(const token of ['peakWarmPoint=spotlightTemperaturePoints.length?spotlightTemperaturePoints.reduce((best,item)=>item.temperature>best.temperature?item:best):undefined','coolestPoint=spotlightTemperaturePoints.length?spotlightTemperaturePoints.reduce((best,item)=>item.temperature<best.temperature?item:best):undefined'])need(cockpit,token,'24-h-Temperaturextrema bleiben ohne gültige Werte fehlend');
for(const token of ["formatWeatherValue(peakWarmPoint?.temperature,'temperature','overview')","formatWeatherValue(coolestPoint?.temperature,'temperature','overview')"])need(cockpit,token,'24-h-Temperaturextrema verwenden den gemeinsamen Missing-Data-Formatter');
need(cockpit,"item.precipitation===best.precipitation&&item.probability>best.probability",'Niederschlagstie-Break nach Wahrscheinlichkeit');
need(cockpit,'{shortTermKnownProbabilityLabel(peakRainPoint.probability)} · {relativePointTime(peakRainPoint)}','Niederschlagskarte zeigt geprüfte Wahrscheinlichkeit desselben Zeitpunkts');
need(cockpit,'isAvailableProbability(probability)?`${Math.round(probability)} %`','Unbekannte 24h-Niederschlagswahrscheinlichkeit darf nicht als 0 % erscheinen');
if(cockpit.includes('Math.max(...points.map(item=>item.probability))'))failures.push('Niederschlagskarte verwendet weiterhin den Gesamtdatensatz statt des 24-h-Zeitpunkts.');
need(app,"const FAVORITES_UPDATED_AT_KEY='mid:favorites:updated-at'",'Favoriten-Revision');
need(app,'function favoriteIdentityNamesEquivalent(a:Location|undefined|null,b:Location|undefined|null)','POI-Namensvarianten');
need(app,'if(changed||!oldRevision)','Favoritenrevision bei Änderung oder fehlender Revision');
need(app,'Math.max(Date.now(),Number.isFinite(previous)?previous+1:0)','Favoritenrevision steigt monoton');
need(app,'writeFavoriteStorageSnapshot({serialized,order,revision,tombstones:JSON.stringify(readFavoriteTombstones())})','Favoritenrevision wird mit vollständigem Snapshot persistiert');
need(storageSafety,'[FAVORITES_UPDATED_AT_KEY,values.revision]','Favoritenrevision Teil der Spiegelgruppe');
need(storageSafety,'(key!==FAVORITES_UPDATED_AT_KEY||nativeCommitted)','Native Favoritenrevision erst nach vollständigen vorherigen Writes');
need(storageSafety,'then(()=>favoriteMirrorReadVerified===false?false:putRecords(records))','Vollständige Favoritengruppe wird in einem IDB-Write persistiert; nicht qualifizierter Mirror bleibt unberührt');
need(sync,"const FAVORITES_UPDATED_AT_KEY='mid:favorites:updated-at'",'Sync kennt Favoritenrevision');
need(sync,'function prepareSnapshotForApply(snapshot:SyncSnapshot)','favoritensicheres Snapshot-Merge');
need(sync,'function mergeFavoriteSnapshots(','verlustfreier Favoriten-Snapshot-Merge');
need(sync,'mergeFavoriteTombstones(remoteTombstonesRaw,localTombstonesRaw)','explizite Favoriten-Löschungen über Tombstones');
need(sync,'for(const rows of[primary,secondary])','konkurrierende Favoritenstände werden vereinigt');
need(sync,'if(applied.preservedLocalFavorites)await pushDeviceSync(readDeviceSyncConfig())','geschützter Favoritenstand wird zurückpubliziert');
const pv=JSON.parse(pkg).version,bv=JSON.parse(baseline).releaseVersion;
if(pv!==bv)failures.push(`Versionen nicht synchron: ${pv}/${bv}`);
if(failures.length){console.error('MID 24-h-/Favoritenkonsistenz fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('MID: 24-h-Kacheln sowie verlustfreier Favoriten-Union-/Tombstone-Sync geprüft.');
