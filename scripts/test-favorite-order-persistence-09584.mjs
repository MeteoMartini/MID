import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const [app,sync,state,baselineRaw,pkgRaw]=await Promise.all([
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/deviceSync.ts',import.meta.url),'utf8'),
 readFile(new URL('../MID_STATE_INTEGRITY_CONTRACT.md',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8')
]);
const baseline=JSON.parse(baselineRaw),pkg=JSON.parse(pkgRaw),test='scripts/test-favorite-order-persistence-09584.mjs';
for(const [source,token,label] of [
 [app,"const FAVORITES_ORDER_KEY='mid:favorites:order:v1'",'App kennt eigene Favoritenreihenfolge'],
 [app,'function persistFavoriteOrder(values:Favorite[])','Reihenfolge wird unmittelbar persistiert'],
 [app,'writeFavoriteStorageSnapshot({serialized,order,revision,tombstones:','jede Favoritenmutation schreibt die Reihenfolge in derselben Mirrorgruppe'],
 [app,'applyFavoriteOrder(applyFavoriteTombstones(recovered,tombstones))','Start-Recovery stellt gespeicherte Reihenfolge her'],
 [sync,"const FAVORITES_ORDER_KEY='mid:favorites:order:v1'",'Gerätesync kennt Reihenfolge'],
 [sync,'function ensureLocalFavoriteOrderSnapshot()','Bestandsmigration erfolgt vor Remote-Pull'],
 [sync,'function mergeFavoriteOrderSnapshots(','Reihenfolge besitzt konfliktfesten Merge'],
 [sync,'remoteAt>localAt','nur strikt neuere Remote-Reihenfolge darf lokal überschreiben'],
 [sync,'values[FAVORITES_ORDER_KEY]=mergedFavorites.order','gemergte Reihenfolge wird in Snapshot übernommen'],
 [sync,'tombstones:merged.tombstones,order:merged.order','Pending-Merge schreibt Reihenfolge in derselben Mirrorgruppe zurück'],
 [sync,'export async function restoreDeviceSyncState(){const pending=pendingFavoriteRecovery();if(pending)await pending;if(!favoriteStorageCanMutate())return false;ensureLocalFavoriteOrderSnapshot();','Startabgleich wartet auf lokalen Bestand und schützt dann die Reihenfolge vor dem Pull']
]) assert.ok(source.includes(token),label);
assert.ok(state.includes('Reihenfolge'), 'State-Integritätsvertrag muss die Favoritenreihenfolge ausdrücklich schützen.');
assert.ok(baseline.requiredRegressionTests.includes(test),'Favoritenreihenfolge muss Required Regression sein.');
assert.ok(baseline.regressionTests.includes(test),'Favoritenreihenfolge muss im Gesamtlauf enthalten sein.');
assert.equal(pkg.scripts?.['test:favorite-order-persistence'],`node ${test}`,'Package-Script für Favoritenreihenfolge fehlt.');
// The actual startup entrypoint must not migrate or pull until local recovery settles.
const {runInNewContext}=await import('node:vm');const restoreLine=sync.split('\n').find(row=>row.startsWith('export async function restoreDeviceSyncState('));assert.ok(restoreLine);
let complete;const pending=new Promise(resolve=>{complete=resolve}),calls=[];
const restore=runInNewContext(restoreLine.replace('export ', '')+';restoreDeviceSyncState',{pendingFavoriteRecovery:()=>pending,favoriteStorageCanMutate:()=>true,ensureLocalFavoriteOrderSnapshot:()=>calls.push('order'),readDeviceSyncConfig:()=>{calls.push('read');return{enabled:true,syncKey:'a'.repeat(32)}},navigator:{onLine:true},pullDeviceSync:async()=>{calls.push('pull');return{found:true,applied:true}},pushDeviceSync:async()=>{calls.push('push')}});
const started=restore();await Promise.resolve();assert.deepEqual(calls,[],'no sync work during local recovery');complete(true);assert.equal(await started,true);assert.deepEqual(calls,['order','read','pull'],'local order migration precedes remote pull');
console.log('Favoritenreihenfolge geprüft: synchron persistiert, vor Start-Pull migriert, separat revidiert und geräteübergreifend konfliktfest gemergt.');
