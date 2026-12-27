import {readFile} from 'node:fs/promises';

const pkg=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
const lock=JSON.parse(await readFile(new URL('../package-lock.json',import.meta.url),'utf8'));
const failures=[];
// The old CLI plist API needs Buffer values and synchronous CommonJS loading.
// Only this repository-owned bridge may be linked; the real upstream parser
// remains a separately named, registry-audited and integrity-pinned dependency.
const plistBridge='tools/native-plist-compat';
const plistPkg=JSON.parse(await readFile(new URL('../'+plistBridge+'/package.json',import.meta.url),'utf8'));
if(pkg.devDependencies?.plist!=='file:'+plistBridge||pkg.overrides?.plist!=='$plist'||plistPkg.name!=='@mid/plist-compat'||plistPkg.version!=='1.0.0'||plistPkg.private!==true||plistPkg.dependencies?.['plist-upstream']!=='npm:plist@6.0.0')failures.push('Native-Plist: exakte lokale Kompatibilitäts- und Upstreambindung fehlt.');
for(const [path,entry]of Object.entries(lock.packages??{}))if(entry.link&&(path!=='node_modules/plist'||entry.resolved!==plistBridge))failures.push(`${path}: unzulässiger lokaler Dependency-Link`);
if(lock.packages?.['node_modules/plist']?.link!==true||lock.packages?.['node_modules/plist']?.resolved!==plistBridge||lock.packages?.[plistBridge]?.name!=='@mid/plist-compat'||lock.packages?.[plistBridge]?.version!=='1.0.0'||lock.packages?.[plistBridge]?.dependencies?.['plist-upstream']!=='npm:plist@6.0.0')failures.push('Native-Plist: privater Git-Source-Link ist nicht exakt gebunden.');
const upstream=lock.packages?.['node_modules/plist-upstream'];
if(upstream?.name!=='plist'||upstream.version!=='6.0.0'||upstream.resolved!=='https://registry.npmjs.org/plist/-/plist-6.0.0.tgz'||upstream.integrity!=='sha512-uqI3/FcO3whDB1wXM1/pLbjaqMAoDjZ201GtgBIVhnXMG7tDmJsTzcDMJlouK6WLtpqaWqaR6bosClchcJC3Aw==')failures.push('Native-Plist: korrigierter Originalparser ist nicht registry-/integritätsgenau.');
for(const [path,entry]of Object.entries(lock.packages??{})){
 if(path.endsWith('node_modules/plist')&&!entry.link)failures.push(`${path}: ungeprüfter Legacy-Plist-Knoten`);
 if(path.endsWith('node_modules/@xmldom/xmldom')&&entry.version!=='0.9.12')failures.push(`${path}: qualifizierter XML-Patchstand0.9.12 erforderlich`);
}
const expected={
 '@capacitor/core':'8.6.3',
 '@capacitor/ios':'8.6.3',
 '@capacitor/app':'8.1.2',
 '@capacitor/browser':'8.0.5',
 '@capacitor/filesystem':'8.1.6',
 '@capacitor/geolocation':'8.2.6',
 '@capacitor/share':'8.0.3',
 '@capacitor/status-bar':'8.0.4',

 react:'19.3.1',
 'react-dom':'19.3.1',
 'react-is':'19.3.1',
 recharts:'3.11.3',
 'lucide-react':'^1.87.0',
 'maplibre-gl':'6.23.1',
};
const expectedDev={
 '@capacitor/cli':'8.6.3',
 '@types/react':'^19.3.3',
 '@types/react-dom':'^19.3.0',
 typescript:'7.1.2',
 'typescript-strada':'npm:typescript@6.0.3',
 vite:'8.4.5',
 '@vitejs/plugin-react':'6.4.0',
};
const lockedVersion=(name,declared)=>name==='typescript-strada'?'6.0.3':name==='lucide-react'?'1.96.0':name==='@types/react'?'19.3.4':declared.replace(/^\^/,'');
for(const [name,version] of Object.entries(expected)){
 if(pkg.dependencies?.[name]!==version)failures.push(`${name}: Stable-Vertrag ${version}, package.json ${pkg.dependencies?.[name]??'fehlt'}`);
 const locked=lock.packages?.[`node_modules/${name}`]?.version, want=lockedVersion(name,version);
 if(locked!==want)failures.push(`${name}: Lockfile ${locked??'fehlt'} statt ${want}`);
}
for(const [name,version] of Object.entries(expectedDev)){
 if(pkg.devDependencies?.[name]!==version)failures.push(`${name}: Stable-Vertrag ${version}, package.json ${pkg.devDependencies?.[name]??'fehlt'}`);
 const locked=lock.packages?.[`node_modules/${name}`]?.version, want=lockedVersion(name,version);
 if(locked!==want)failures.push(`${name}: Lockfile ${locked??'fehlt'} statt ${want}`);
}
// The coupled React plugin helper and Vite peer contract must remain exact.
if(lock.packages?.['node_modules/@rolldown/pluginutils']?.version!=='1.1.2'||lock.packages?.['node_modules/@vitejs/plugin-react']?.dependencies?.['@rolldown/pluginutils']!=='^1.1.2'||lock.packages?.['node_modules/@vitejs/plugin-react']?.peerDependencies?.vite!=='^8.0.0'||lock.packages?.['node_modules/@vitejs/plugin-react']?.peerDependencies?.['oxc-transform-react']!=='>=0.152.0 <0.165.0')failures.push('Vite-/React-Plugin-Familie: pluginutils/Peer nicht lockfile-genau.');
// Keep the qualified Capacitor CLI cleanup graph on patched compatible release lines.
const cleanupFloors={rimraf:[6,1,4],glob:[14,0,6],minimatch:[11,0,10]};
for(const [name,[major,minor,patch]] of Object.entries(cleanupFloors)){
 const root=lock.packages?.[`node_modules/${name}`];
 if(!root)failures.push(`${name}: qualifizierter Cleanup-Lockknoten fehlt`);
 for(const [packagePath,entry] of Object.entries(lock.packages??{})){
  if(!packagePath.endsWith(`node_modules/${name}`))continue;
  const version=String(entry.version??''),parts=version.split('.').map(Number);
  if(!/^\d+\.\d+\.\d+$/.test(version)||parts[0]!==major||parts[1]<minor||(parts[1]===minor&&parts[2]<patch))
   failures.push(`${packagePath}: kompatibler Sicherheitsstand >=${major}.${minor}.${patch} erforderlich`);
 }
}
// React DOM and its only Scheduler must remain on one verified family.
if(lock.packages?.['node_modules/scheduler']?.version!=='0.28.0'||lock.packages?.['node_modules/react-dom']?.dependencies?.scheduler!=='^0.28.0'||lock.packages?.['node_modules/react-dom']?.peerDependencies?.react!=='^19.3.1')failures.push('React-19.3-Familie: Scheduler/DOM-Peer nicht lockfile-genau.');
for(const [packagePath,entry] of Object.entries(lock.packages??{})){
 if(packagePath.endsWith('node_modules/cross-spawn')){
  const version=String(entry.version??''),parts=version.split('.').map(Number);
  if(!/^7\.\d+\.\d+$/.test(version)||parts[1]<1||(parts[1]===1&&parts[2]<2))failures.push(`${packagePath}: cross-spawn >=7.1.2 im kompatiblen 7.x-Pfad erforderlich (GHSA-w3gc-668g-rf8f und Windows-Batch-Pfadkorrektur)`);
 }
 if(packagePath.endsWith('node_modules/source-map-js')){
  const version=String(entry.version??''),parts=version.split('.').map(Number);
  if(!/^1\.\d+\.\d+$/.test(version)||parts[1]<2||(parts[1]===2&&parts[2]<2))failures.push(`${packagePath}: source-map-js >=1.2.2 im kompatiblen 1.x-Pfad erforderlich (GHSA-68fv-2mgg-jv7q)`);
 }
}
const vite=await readFile(new URL('../vite.config.ts',import.meta.url),'utf8');
for(const token of ["minify:'oxc'","cssMinify:'lightningcss'",'rolldownOptions','codeSplitting'])if(!vite.includes(token))failures.push(`Vite-8-Vertrag fehlt: ${token}`);
for(const deprecated of ["minify:'esbuild'","cssMinify:'esbuild'",'rollupOptions','manualChunks'])if(vite.includes(deprecated))failures.push(`Deprecated Vite-Pfad ist noch aktiv: ${deprecated}`);
if(failures.length){console.error('MID-Abhängigkeits-Upgrade-Policy verletzt:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Dependency-Policy geprüft: React 19.3.1, Recharts 3.11.3, Lucide 1.96.0, MapLibre 6.23.1, TypeScript 7.1.2 sowie Vite 8.4.5/plugin-react 6.4.0 sind reproduzierbar geschützt.');
