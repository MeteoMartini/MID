import {readFile,writeFile} from 'node:fs/promises';
import {prependMidCurrentRelease} from './lib/changelogCurrentRelease.mjs';

const packageUrl=new URL('../package.json',import.meta.url);
const pkg=JSON.parse(await readFile(packageUrl,'utf8'));
const version=String(pkg.version||'').trim();
if(!/^\d+\.\d+\.\d+(?:\.\d+)?(?:[-+][0-9A-Za-z.-]+)?$/.test(version))throw new Error(`Ungültige Paketversion: ${version}`);

const canonicalRegressionRunner='node scripts/run-regressions.mjs';
if(pkg.scripts?.['test:regressions']!==canonicalRegressionRunner){
 pkg.scripts={...(pkg.scripts??{}),'test:regressions':canonicalRegressionRunner};
 await writeFile(packageUrl,`${JSON.stringify(pkg,null,2)}\n`);
}

const releaseNotesUrl=new URL('../RELEASE_NOTES.md',import.meta.url);
const releaseNotes=(await readFile(releaseNotesUrl,'utf8')).trim();
const changelogUpdates=[];
for(const relativePath of ['../CHANGELOG.md','../public/CHANGELOG.md']){
 const changelogUrl=new URL(relativePath,import.meta.url);
 const changelog=await readFile(changelogUrl,'utf8');
 // Historical release notes must remain in place: prepend only the current
 // entry, never the entire rolling RELEASE_NOTES.md.
 const next=prependMidCurrentRelease(changelog,releaseNotes,version);
 if(next!==changelog)changelogUpdates.push({changelogUrl,next});
}

for(const {changelogUrl,next} of changelogUpdates)await writeFile(changelogUrl,next,'utf8');

await writeFile(new URL('../src/version.ts',import.meta.url),`export const MID_VERSION='${version}';\n`);
await writeFile(new URL('../public/version.json',import.meta.url),`${JSON.stringify({version},null,2)}\n`);
const indexUrl=new URL('../index.html',import.meta.url);
const indexHtml=await readFile(indexUrl,'utf8');
const nextIndexHtml=indexHtml.replace(/<meta name="mid-version" content="[^"]+">/,`<meta name="mid-version" content="${version}">`);
if(nextIndexHtml===indexHtml&&!indexHtml.includes(`<meta name="mid-version" content="${version}">`))throw new Error('index.html: MID-Releaseversion konnte nicht synchronisiert werden.');
await writeFile(indexUrl,nextIndexHtml);
const lockUrl=new URL('../package-lock.json',import.meta.url);
const lock=JSON.parse(await readFile(lockUrl,'utf8'));
lock.version=version;
if(lock.packages?.['']){
 lock.packages[''].version=version;
 lock.packages[''].dependencies={...(pkg.dependencies??{})};
 lock.packages[''].devDependencies={...(pkg.devDependencies??{})};
 if(pkg.engines)lock.packages[''].engines={...pkg.engines};else delete lock.packages[''].engines;
}
await writeFile(lockUrl,`${JSON.stringify(lock,null,2)}\n`);
const baselineUrl=new URL('../MID_BASELINE.json',import.meta.url);
const baseline=JSON.parse(await readFile(baselineUrl,'utf8'));
baseline.releaseVersion=version;
baseline.version=version;
await writeFile(baselineUrl,`${JSON.stringify(baseline,null,2)}\n`);
const iosStatusUrl=new URL('../MID_IOS_STATUS.json',import.meta.url);
try{
 const iosStatus=JSON.parse(await readFile(iosStatusUrl,'utf8'));
 if(String(iosStatus.releaseVersion||'')!==version){
  iosStatus.releaseVersion=version;
  iosStatus.updatedAt=new Date().toISOString();
  await writeFile(iosStatusUrl,`${JSON.stringify(iosStatus,null,2)}\n`);
 }
}catch(error){
 if(error?.code!=='ENOENT')throw error;
}
const workerTargets=['../worker-src/00-core-observations.js','../worker/metar-proxy.js','../worker.js'];
for(const relativePath of workerTargets){
 const workerUrl=new URL(relativePath,import.meta.url);
 const worker=await readFile(workerUrl,'utf8');
 const updated=worker.replace(/const WORKER_VERSION='[^']+';/,`const WORKER_VERSION='${version}';`);
 if(updated===worker&&!worker.includes(`const WORKER_VERSION='${version}';`))throw new Error(`${relativePath}: WORKER_VERSION konnte nicht synchronisiert werden.`);
 await writeFile(workerUrl,updated);
}

for(const relativePath of ['../public/service-worker.js','../public/sw.js']){
 const serviceWorkerUrl=new URL(relativePath,import.meta.url);
 const serviceWorker=await readFile(serviceWorkerUrl,'utf8');
 const nextServiceWorker=serviceWorker.replace(/const CACHE='mid-shell-v[^']+';/,`const CACHE='mid-shell-v${version}';`);
 if(nextServiceWorker===serviceWorker&&!serviceWorker.includes(`const CACHE='mid-shell-v${version}';`))throw new Error(`${relativePath}: Service-Worker-Cacheversion konnte nicht synchronisiert werden.`);
 await writeFile(serviceWorkerUrl,nextServiceWorker);
}

const iosProjectUrl=new URL('../ios/App/App.xcodeproj/project.pbxproj',import.meta.url);
try{
 const iosProject=await readFile(iosProjectUrl,'utf8');
 const [a,b,c,d=0]=version.split('.').map(part=>Number.parseInt(part,10));
 // JJJJ.M.T.n -> iOS JJJJ.M, Build T*100+n; der Bestand 0.x.y.z behält x.y.z, Build z+1.
 const [marketingVersion,buildNumber]=a>=2026?[`${a}.${b}`,String(c*100+d)]:[`${a}.${b}.${c}`,String(d+1)];
 const nextIosProject=iosProject
  .replace(/MARKETING_VERSION = [^;]+;/g,`MARKETING_VERSION = ${marketingVersion};`)
  .replace(/CURRENT_PROJECT_VERSION = [^;]+;/g,`CURRENT_PROJECT_VERSION = ${buildNumber};`);
 await writeFile(iosProjectUrl,nextIosProject);
}catch(error){
 if(error?.code!=='ENOENT')throw error;
}

// Contract registry is a release-version mirror as well.
const registryUrl=new URL('../contracts/index.json',import.meta.url);
const registry=JSON.parse(await readFile(registryUrl,'utf8'));
registry.releaseVersion=version;
await writeFile(registryUrl,JSON.stringify(registry,null,2)+'\n');

await (await import('./brand-shell-groups.mjs')).syncBrandGroups();
