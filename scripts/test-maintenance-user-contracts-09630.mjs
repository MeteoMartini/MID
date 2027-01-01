import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const root=new URL('../',import.meta.url),read=path=>readFile(new URL(path,root),'utf8');
const [storage,safety,persistence,cache,fusion,radar,composite,flight,crossSection,app,pkgText,baselineText]=await Promise.all(['src/storageContracts.ts','src/storageSafety.ts','src/persistence.ts','src/cachePolicy.ts','src/forecastFusion.ts','src/RadarPanel.tsx','src/compositeSettings.ts','src/flightRouteBriefing.ts','src/CrossSectionPanel.tsx','src/App.tsx','package.json','MID_BASELINE.json'].map(read));
const pkg=JSON.parse(pkgText),baseline=JSON.parse(baselineText),test='scripts/test-maintenance-user-contracts-09630.mjs';assert.ok(baseline.requiredRegressionTests.includes(test)&&baseline.regressionTests.includes(test));
assert.ok(safety.includes("from './storageContracts'")&&persistence.includes("from './storageContracts'"),'Persistenzpfade müssen denselben Schlüsselvertrag verwenden.');
assert.equal((safety.match(/TRANSIENT_STORAGE_PREFIXES=/g)||[]).length,0);assert.equal((persistence.match(/TRANSIENT_PREFIXES=/g)||[]).length,0);
for(const token of ['readStoredJsonCache','writeStoredJsonCache','writeBoundedStorage'])assert.ok(cache.includes(`export function ${token}`),`Gemeinsamer Cachevertrag fehlt: ${token}`);
for(const token of ['readStoredJsonCache','writeBoundedStorage'])assert.ok(fusion.includes(token),`Fusion muss den gemeinsamen Cachevertrag verwenden: ${token}`);
assert.ok(fusion.includes('cacheKey(lat,lon,elevation,country),{at:time,value}')&&fusion.includes('writeCache(lat,lon,elevation,value,time,country)'), 'Fusion muss die geprüfte Erzeugungszeit statt einer neuen Schreibzeit speichern.');
assert.ok(composite.includes("mid:composite-settings:v3")&&composite.includes("mid:composite-layers:v3"),'Komposit-Persistenzschlüssel dürfen sich nicht ändern.');
assert.ok(radar.includes("from './compositeSettings'")&&radar.includes('patchCompositeSettings'),'Radarzustand muss im ausgelagerten Persistenzmodul bleiben.');
for(const token of ["from './flightRouteBriefing'","from './ForecastSourceDiagnostics'","from './storageContracts'"])assert.ok(crossSection.includes(token)||app.includes(token)||radar.includes(token)||persistence.includes(token)||safety.includes(token),`Modulaufteilung fehlt: ${token}`);
assert.ok(flight.length>8000&&composite.length>3500,'Ausgelagerte Fachmodule dürfen keine leeren Fassaden sein.');

const ts=createRequire(import.meta.url)('typescript-strada');async function importTypeScriptModule(source,fileName){const compiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022},reportDiagnostics:true,fileName}),errors=(compiled.diagnostics||[]).filter(item=>item.category===ts.DiagnosticCategory.Error);assert.equal(errors.length,0,errors.map(item=>ts.flattenDiagnosticMessageText(item.messageText,' ')).join('\n'));return import(`data:text/javascript;base64,${Buffer.from(compiled.outputText).toString('base64')}`)}
const contract=await importTypeScriptModule(storage,'storageContracts.ts');
assert.equal(contract.isPersistentBackupKey('mid:favorites'),true);assert.equal(contract.isPersistentBackupKey('mid:composite-settings:v3'),true);assert.equal(contract.isPersistentBackupKey('mid:forecast-fusion:v9:50:8'),false);assert.equal(contract.isPersistentBackupKey('mid:module:forecast:open'),false);assert.equal(contract.isDurableStorageKey('theme'),true);
const cacheModule=await importTypeScriptModule(cache,'cachePolicy.ts');class MemoryStorage{#m=new Map;get length(){return this.#m.size}key(index){return[...this.#m.keys()][index]??null}getItem(key){return this.#m.get(key)??null}setItem(key,value){this.#m.set(key,String(value))}removeItem(key){this.#m.delete(key)}}const memory=new MemoryStorage();assert.equal(cacheModule.writeStoredJsonCache(memory,'mid:test:1',{ok:true},['mid:test:'],3,1000,100),true);assert.equal(cacheModule.writeStoredJsonCache(memory,'mid:test:2',{ok:2},['mid:test:'],3,1000,200),true);assert.deepEqual(cacheModule.readStoredJsonCache(memory,'mid:test:1',1000,500),{ok:true},'Ein weiterer Cache-Schreibvorgang darf einen frischen at-Zeitstempel nicht verwerfen.');assert.equal(cacheModule.readStoredJsonCache(memory,'mid:test:1',1000,1200),undefined);

// Test the imported production module: cache write time is not a forecast run or valid time.
const cacheNow=Date.parse('2026-12-12T18:00:00Z'),cacheTtl=60000,cacheTimeFailures=[];
let cacheTimeCaseCount=0;
function cacheTimeCase(name,run){cacheTimeCaseCount++;try{run()}catch(error){cacheTimeFailures.push(`${name}: ${error.message}`)}}
const storageSnapshot=target=>Array.from({length:target.length},(_,index)=>{const key=target.key(index);return[key,target.getItem(key)]});

cacheTimeCase('Future stored entry is not fresh',()=>{
 const target=new MemoryStorage();target.setItem('mid:test:future',JSON.stringify({at:cacheNow+7*86400000,value:{precipitation:12}}));
 assert.equal(cacheModule.readStoredJsonCache(target,'mid:test:future',cacheTtl,cacheNow),undefined);
});
cacheTimeCase('Future memory entry is rejected and removed',()=>{
 const target=new Map([['future',{time:cacheNow+1,value:{precipitation:12}}]]);
 assert.equal(cacheModule.readFreshMapEntry(target,'future',cacheTtl,cacheNow),undefined);
 assert.equal(target.has('future'),false);
});
for(const [age,valid] of [[0,true],[cacheTtl,true],[cacheTtl+1,false]])cacheTimeCase(`TTL boundary ${age} ms`,()=>{
 const payload={precipitation:0,temperature:-12,run:'2026-12-12T12:00',validTime:'2026-12-12T18:00Z'},target=new MemoryStorage(),time=cacheNow-age;
 target.setItem('mid:test:boundary',JSON.stringify({at:time,value:payload}));
 assert.deepEqual(cacheModule.readStoredJsonCache(target,'mid:test:boundary',cacheTtl,cacheNow),valid?payload:undefined);
 const map=new Map([['boundary',{time,value:payload}]]);
 assert.equal(cacheModule.readFreshMapEntry(map,'boundary',cacheTtl,cacheNow),valid?payload:undefined);
 assert.equal(map.has('boundary'),valid);
});
const invalidTimes=[undefined,null,false,true,'',String(cacheNow),[],{},NaN,Infinity,-Infinity];
for(const [index,time] of invalidTimes.entries())cacheTimeCase(`Nonnumeric or nonfinite entry time ${index}`,()=>{
 const target=new MemoryStorage();target.setItem('mid:test:invalid',JSON.stringify({at:time,value:0}));
 assert.equal(cacheModule.readStoredJsonCache(target,'mid:test:invalid',cacheTtl,cacheNow),undefined);
 const map=new Map([['invalid',{time,value:0}]]);
 assert.equal(cacheModule.readFreshMapEntry(map,'invalid',cacheTtl,cacheNow),undefined);
 assert.equal(map.has('invalid'),false);
});
cacheTimeCase('Fresh memory read preserves identity, time and LRU order',()=>{
 const payload={precipitation:0,temperature:-12},entry={time:cacheNow-1,value:payload},target=new Map([['first',entry],['last',{time:cacheNow,value:1}]]);
 assert.equal(cacheModule.readFreshMapEntry(target,'first',cacheTtl,cacheNow),payload);
 assert.equal(target.get('first'),entry);
 assert.equal(entry.time,cacheNow-1);
 assert.deepEqual([...target.keys()],['last','first']);
});
cacheTimeCase('Clock rollback after a successful write invalidates apparent future data',()=>{
 const target=new MemoryStorage(),payload={precipitation:0},writeTime=cacheNow+3600000;
 assert.equal(cacheModule.writeStoredJsonCache(target,'mid:test:rollback',payload,['mid:test:'],3,cacheTtl,writeTime),true);
 assert.deepEqual(cacheModule.readStoredJsonCache(target,'mid:test:rollback',cacheTtl,writeTime),payload);
 assert.equal(cacheModule.readStoredJsonCache(target,'mid:test:rollback',cacheTtl,cacheNow),undefined);
});
for(const field of ['at','createdAt','time'])cacheTimeCase(`Pruning preserves ${field} schema and genuine zero payload`,()=>{
 const target=new MemoryStorage(),key=`mid:test:${field}`,raw=JSON.stringify({[field]:cacheNow-cacheTtl,value:{precipitation:0,temperature:-12}});
 target.setItem(key,raw);
 target.setItem('mid:test:expired',JSON.stringify({[field]:cacheNow-cacheTtl-1,value:3}));
 target.setItem('mid:test:future',JSON.stringify({[field]:cacheNow+1,value:8}));
 target.setItem('mid:favorites',JSON.stringify({at:cacheNow+7*86400000,places:['Bonn']}));
 const durable=target.getItem('mid:favorites');
 assert.equal(cacheModule.pruneStorageEntries(target,['mid:test:'],3,cacheTtl,cacheNow),1);
 assert.equal(target.getItem(key),raw);
 assert.equal(target.getItem('mid:test:expired'),null);
 assert.equal(target.getItem('mid:test:future'),null);
 assert.equal(target.getItem('mid:favorites'),durable);
});
cacheTimeCase('Future timestamp cannot evict current valid data',()=>{
 const target=new MemoryStorage();target.setItem('mid:test:future',JSON.stringify({at:cacheNow+7*86400000,value:'old'}));target.setItem('mid:test:current',JSON.stringify({at:cacheNow,value:'current'}));
 assert.equal(cacheModule.pruneStorageEntries(target,['mid:test:'],1,cacheTtl,cacheNow),1);
 assert.equal(target.getItem('mid:test:future'),null);
 assert.deepEqual(JSON.parse(target.getItem('mid:test:current')),{at:cacheNow,value:'current'});
});
cacheTimeCase('Newest root timestamp retains legacy schema precedence',()=>{
 const target=new MemoryStorage(),raw=JSON.stringify({at:cacheNow-cacheTtl-1,createdAt:cacheNow-10,time:cacheNow-1,value:0});target.setItem('mid:test:legacy',raw);
 assert.equal(cacheModule.pruneStorageEntries(target,['mid:test:'],1,cacheTtl,cacheNow),1);
 assert.equal(target.getItem('mid:test:legacy'),raw);
});
cacheTimeCase('Future maximum root timestamp cannot fall back to another field',()=>{
 const target=new MemoryStorage();target.setItem('mid:test:mixed',JSON.stringify({at:cacheNow-1,createdAt:cacheNow+1,time:cacheNow-2,value:0}));
 assert.equal(cacheModule.pruneStorageEntries(target,['mid:test:'],1,cacheTtl,cacheNow),0);
 assert.equal(target.getItem('mid:test:mixed'),null);
});
for(const field of ['at','createdAt','time'])cacheTimeCase(`Pruning does not coerce numeric strings in ${field}`,()=>{
 const target=new MemoryStorage();target.setItem('mid:test:string',JSON.stringify({[field]:String(cacheNow),value:0}));
 assert.equal(cacheModule.pruneStorageEntries(target,['mid:test:'],1,cacheTtl,cacheNow),0);
 assert.equal(target.getItem('mid:test:string'),null);
});
const invalidPolicies=[...[-Infinity,Infinity,NaN,null,'',String(cacheNow)].map(now=>({now,ttl:cacheTtl})),...[-1,-Infinity,Infinity,NaN,null,'',String(cacheTtl)].map(ttl=>({now:cacheNow,ttl}))];
for(const [index,{now,ttl}] of invalidPolicies.entries())cacheTimeCase(`Unknown clock or TTL yields a miss without destructive cleanup ${index}`,()=>{
 const target=new MemoryStorage();target.setItem('mid:test:valid',JSON.stringify({at:cacheNow,value:0}));target.setItem('mid:test:old',JSON.stringify({at:cacheNow-cacheTtl-1,value:1}));target.setItem('mid:favorites',JSON.stringify({places:['Bonn']}));
 const before=storageSnapshot(target);
 assert.equal(cacheModule.readStoredJsonCache(target,'mid:test:valid',ttl,now),undefined);
 assert.equal(cacheModule.readFreshMapEntry(new Map([['valid',{time:cacheNow,value:0}]]),'valid',ttl,now),undefined);
 cacheModule.pruneStorageEntries(target,['mid:test:'],1,ttl,now);
 assert.deepEqual(storageSnapshot(target),before);
});
const settingsStorage=new MemoryStorage();globalThis.localStorage=settingsStorage;const compositeExecutable=composite.replace("import {DEFAULT_RADAR_COLOR_TABLE,type RadarColorTableId} from './radarColorTables';","const DEFAULT_RADAR_COLOR_TABLE='dwd-standard';").replace("import {readDurableStorageValue,writeDurableStorageValue} from './storageSafety';","const readDurableStorageValue=k=>localStorage.getItem(k);const writeDurableStorageValue=(k,v)=>localStorage.setItem(k,v);");const compositeModule=await importTypeScriptModule(compositeExecutable,'compositeSettings.ts'),settings={...compositeModule.readCompositeSettings(),basemap:'dark',showRadar:false,highResolution:true,mapOverlayOpacity:0,satelliteOpacity:31};compositeModule.writeCompositeSettings(settings);assert.deepEqual(compositeModule.readCompositeSettings(),settings,'Kompositzustand muss einschließlich deaktivierter Layer-Unteroptionen und 0-%-Transparenz exakt wiederhergestellt werden.');settingsStorage.setItem(compositeModule.COMPOSITE_SETTINGS_KEY,JSON.stringify({...settings,observationsEnabled:false}));
settingsStorage.setItem(compositeModule.COMPOSITE_LAYERS_KEY,JSON.stringify({observationsEnabled:true,showRadar:true}));
assert.equal(compositeModule.readCompositeSettings().observationsEnabled,false,'Kanonisches false darf durch den alten Zweitkey nicht wieder true werden.');
delete globalThis.localStorage;
assert.deepEqual(cacheTimeFailures,[],`${cacheTimeFailures.length}/${cacheTimeCaseCount} Cache-Zeitvertragsfälle fehlgeschlagen:\n${cacheTimeFailures.join('\n')}`);
console.log(`${cacheTimeCaseCount} Cache-Zeitvertragsfälle am tatsächlichen gemeinsamen Cache-Modul geprüft.`);
console.log(`MID v${pkg.version}: funktionsneutrale Komponentenaufteilung sowie einheitliche Cache-/Persistenz-Nutzerverträge geprüft.`);
