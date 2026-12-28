import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const root=new URL('../',import.meta.url);
const pkg=JSON.parse(fs.readFileSync(new URL('package.json',root),'utf8'));
const lock=JSON.parse(fs.readFileSync(new URL('package-lock.json',root),'utf8'));
const policy=fs.readFileSync(new URL('MID_DEPENDENCY_UPGRADE_POLICY.md',root),'utf8');
for(const [name,version] of [['maplibre-gl','6.23.1'],['react','19.3.1'],['react-dom','19.3.1'],['react-is','19.3.1']]){assert.equal(pkg.dependencies?.[name],version,`${name} darf in J.5 nicht partiell aktualisiert werden.`);assert.equal(lock.packages?.[`node_modules/${name}`]?.version,version,`${name} Lockfile muss reproduzierbar bleiben.`)}
for(const [name,version] of [['@capacitor/core','9.2.1'],['@capacitor/ios','9.2.1']]){assert.equal(pkg.dependencies?.[name],version);assert.equal(lock.packages?.[`node_modules/${name}`]?.version,version)}
assert.equal(pkg.devDependencies?.['@capacitor/cli'],'9.2.1');assert.equal(lock.packages?.['node_modules/@capacitor/cli']?.version,'9.2.1');
assert.equal(pkg.devDependencies?.vite,'8.4.5');assert.equal(lock.packages?.['node_modules/vite']?.version,'8.4.5');
for(const token of ['MapLibre GL JS 6.23.1','Capacitor Core / iOS / CLI 9.2.1','Vite: 8.4.5','React 19.3.1 und MapLibre GL JS 6.15.0 bleiben deshalb zurückgestellt','keine package.json-only-Aktualisierung'])assert.ok(policy.includes(token),`Wartungsreview fehlt: ${token}`);
console.log('MID J.5 Dependency-Review: neuere Kandidaten dokumentiert, Stable-Lockfile bleibt ohne partielle Migration reproduzierbar.');
const require=createRequire(import.meta.url),plist=require('plist'),upstream=require('plist-upstream');
assert.equal(pkg.devDependencies.plist,'file:tools/native-plist-compat');
assert.equal(pkg.overrides.plist,'$plist');
assert.equal(lock.packages['node_modules/plist-upstream'].version,'6.0.0');
assert.equal(lock.packages['node_modules/@xmldom/xmldom'].version,'0.9.12');
for(const parent of ['@capacitor/cli','native-run','simple-plist']){
 const consumer=createRequire(require.resolve(parent+'/package.json')),actual=consumer('plist');
 assert.equal(actual.parse,plist.parse,parent+' muss denselben geprüften Parser verwenden');
 assert.equal(actual.build,plist.build,parent+' muss denselben geprüften Builder verwenden');
}
const sample={Name:'MID & Wetter',Enabled:true,Count:42,Ratio:1.5,Date:new Date('2026-12-21T00:00:00Z'),Data:Buffer.from([1,2,3]),Items:['a',{Data:Buffer.from([4,5])}]};
// This control exposes the upstream API break; native-run requires Buffer.toString().
assert.equal(Buffer.isBuffer(upstream.parse(upstream.build(sample),{bigint:false}).Data),false);
const parsed=plist.parse(plist.build(sample));assert.deepEqual(parsed,sample);assert.ok(Buffer.isBuffer(parsed.Data));assert.equal(parsed.Data.toString('base64'),'AQID');
for(const path of ['ios/App/App/Info.plist','ios/App/MIDWidgets/Info.plist']){
 const original=plist.parse(fs.readFileSync(new URL(path,root),'utf8'));
 assert.deepEqual(plist.parse(plist.build(original)),original,path+' muss verlustfrei erhalten bleiben');
}
const directory=mkdtempSync(join(tmpdir(),'mid-native-plist-'));
try{
 const simple=require('simple-plist'),path=join(directory,'Info.plist');
 simple.writeFileSync(path,sample);assert.deepEqual(simple.readFileSync(path),sample);
}finally{rmSync(directory,{recursive:true,force:true});}
assert.throws(()=>plist.parse('<plist><dict><key>missing</key></dict></plist>'));
assert.throws(()=>plist.parse('<plist><integer>1not-a-number</integer></plist>'));
console.log('Native Plist: CommonJS, Buffer/Base64, typed values, both original iOS plists and simple-plist file interoperability passed; invalid input remains rejected.');
