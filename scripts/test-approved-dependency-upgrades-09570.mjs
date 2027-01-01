import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url),read=path=>readFile(new URL(path,root),'utf8');
const [pkgText,lockText,policy,deploy,install,audit,patchDeploy,patchInstall,baselineText,vite]=await Promise.all([
 read('package.json'),read('package-lock.json'),read('MID_DEPENDENCY_UPGRADE_POLICY.md'),read('ci/github/workflows/deploy.yml'),read('ci/github/workflows/install-mid.yml'),read('ci/github/workflows/dependency-audit.yml'),read('workflow-patches/deploy.yml'),read('workflow-patches/install-mid.yml'),read('MID_BASELINE.json'),read('vite.config.ts')
]);
const pkg=JSON.parse(pkgText),lock=JSON.parse(lockText),baseline=JSON.parse(baselineText);
for(const [name,value] of [['react','19.3.1'],['react-dom','19.3.1'],['react-is','19.3.1'],['recharts','3.11.3']]){assert.equal(pkg.dependencies?.[name],value);assert.equal(lock.packages?.[`node_modules/${name}`]?.version,value)}
// Recharts 3.11.3: registry-pinned rendering family and unchanged security fixes.
const recharts=lock.packages?.['node_modules/recharts'],vendor=lock.packages?.['node_modules/victory-vendor'];
assert.equal(lock.packages?.['']?.dependencies?.recharts,'3.11.3');
assert.equal(recharts?.dependencies?.['victory-vendor'],'^38.1.1');
assert.equal(recharts?.integrity,'sha512-W/ofl60Bw7Catpq1RkAHqHTbYCddYj4zDno/ay4HOy4vYd3rvD+RmwFifNbs3XaU5s8Exbv2w5iLERBeCCrLeQ==');
assert.equal(vendor?.version,'38.1.1');
assert.equal(vendor?.integrity,'sha512-noEFohUwHCd21U8wbPsUqPk1K3w3N1XvdH9UNffEvI3gQdZb6JTKhILbCXLPRorGGubk0C6Da3yXbc2xUEWYgg==');
assert.equal(recharts?.peerDependenciesMeta?.['@types/react']?.optional,true);
assert.equal(recharts?.dependencies?.clsx,undefined);
assert.equal(lock.packages?.['node_modules/clsx'],undefined);
assert.equal(pkg.overrides?.['@capacitor/cli']?.tar,'8.2.3');
assert.equal(pkg.overrides?.picomatch,'npm:@ryotsu/picomatch@4.0.7-a');
assert.equal(lock.packages?.['node_modules/tar']?.version,'8.2.3');
// GHSA-w3gc-668g-rf8f: 7.1.2 retains the security fix and restores Windows batch-file paths.
assert.equal(lock.packages?.['node_modules/cross-spawn']?.version,'7.1.2');
assert.equal(lock.packages?.['node_modules/cross-spawn']?.integrity,'sha512-8BPK2r+sKWC8sDinRwLwrFMq2lXTBBwzYYEB9LiCznfMurOi4FOvQflq3XOLGG+HPdMSVpe+k/s96+AtDEOgPg==');
assert.equal(lock.packages?.['node_modules/cross-spawn']?.resolved,'https://registry.npmjs.org/cross-spawn/-/cross-spawn-7.1.2.tgz');
assert.equal(pkg.dependencies?.['lucide-react'],'^1.87.0');assert.equal(lock.packages?.['node_modules/lucide-react']?.version,'1.96.0');
assert.equal(lock.packages?.['node_modules/source-map-js']?.version,'1.3.0','Source-map HIGH-Patch muss im qualifizierten Lockfile erhalten bleiben.');
assert.equal(lock.packages?.['node_modules/source-map-js']?.integrity,"sha512-pdUVfIWcK0kCgK831ibqkZDcL7I9zljjOu0TQFnA+fiQ6y1CYqYB7RkTOHHO45FGMg5P/Mvk/+4ToQ7gAYAL5Q==");
assert.equal(pkg.devDependencies?.typescript,'7.1.2');assert.equal(pkg.devDependencies?.['typescript-strada'],'npm:typescript@6.0.3');assert.equal(lock.packages?.['node_modules/typescript-strada']?.version,'6.0.3');
assert.equal(pkg.devDependencies?.vite,'8.4.6');assert.equal(pkg.devDependencies?.['@vitejs/plugin-react'],'6.4.0');
// Vite 8.4.6: selective exact Dependabot #1309 / draft #1318 toolchain graph, retained security pins.
const toolchainPins={
  "node_modules/@oxc-project/types": {
    "version": "0.164.0",
    "integrity": "sha512-1JjEcP70HexWwqyVcprAljkmeuPuX455ayiUrqnbXEt3NeN/N0+qxCkln3Gywccyd625TfmrqY3nwoLyKO6r6g=="
  },
  "node_modules/@rolldown/binding-android-arm-eabi": {
    "version": "1.6.0",
    "integrity": "sha512-YMjMgmqf/nk+tzo2uKPmggduG4Ep9PU55Q9neFpo1b22ptLEl0+Ojww4pPh9uFaI7En7ylfX/RUh9WU6RBGq6w=="
  },
  "node_modules/@rolldown/binding-android-arm64": {
    "version": "1.6.0",
    "integrity": "sha512-Arp/Q73KCgnKzor/mYxJe7+Ev3d6aO+hdkK18DdILNRANJ+13MuE5GW6b1msPa56Glselr+WIIMIgvWswbGuMg=="
  },
  "node_modules/@rolldown/binding-darwin-arm64": {
    "version": "1.6.0",
    "integrity": "sha512-kUcrlr6013TFzjkM4tcZfPFRERTn2RsGgrOjdxCCPrp1Qnx1DXN3fwAQDAtfO7i2KzpzcnVc90YSeI3/8KHGhQ=="
  },
  "node_modules/@rolldown/binding-darwin-x64": {
    "version": "1.6.0",
    "integrity": "sha512-3yNPT2FTwiEBdkevHdXKtP8a0Q6voIUrSQFPEoljKSPJYEUZybGKkWM1sOxbkpC7MxGKEfx7QjIZN0Fjd1KQWA=="
  },
  "node_modules/@rolldown/binding-freebsd-x64": {
    "version": "1.6.0",
    "integrity": "sha512-76kz89+iJAc5BsCB9/l1+uD0/OcTAEs2sfYD5chqZzYI8Ndpt8omRYrh5PkXfx7ZGtdLj/0QAPOSvMEKiTnVYA=="
  },
  "node_modules/@rolldown/binding-linux-arm-gnueabihf": {
    "version": "1.6.0",
    "integrity": "sha512-8cKhSRoBx+lZlsSC2wLmxFYRZTdhFL9i2nbmX7X87yV3q0684LJuV/BGLXfegeLq5UDY4I4aaEiMkx3hRaZhlw=="
  },
  "node_modules/@rolldown/binding-linux-arm64-gnu": {
    "version": "1.6.0",
    "integrity": "sha512-UqQU5+Sb1Pz69Owl0aOWPFy0d1n3HAKM5aVATw2nH3IpoZkfMi96p5vJRtjJxEPfPRaA3v5Kdku1ExbeM7lG0A=="
  },
  "node_modules/@rolldown/binding-linux-arm64-musl": {
    "version": "1.6.0",
    "integrity": "sha512-i1FzHA/zY03Ri01exOVOjfDEGn2agbJFWcVjUdr13dGHfoLk6L4O/sN/3eyBBhtFJkPamKYols5Z2fIFk7GonA=="
  },
  "node_modules/@rolldown/binding-linux-ppc64-gnu": {
    "version": "1.6.0",
    "integrity": "sha512-2Yj9aJhXZUXjg832eLgdqx1MFqsLWLC0285bJOPDk8xywNaDMqUo+hDhglwDA0/sj25U0RzB7wGZBxbHGWKxug=="
  },
  "node_modules/@rolldown/binding-linux-s390x-gnu": {
    "version": "1.6.0",
    "integrity": "sha512-t3ULUwmiMOnCY/g7FlqGJMbjiNZ0L0JcwD9LKQfo+UOVgC2EYStbptS7E0CkyquNAv1RuVISfLgjkLyNo9KIlw=="
  },
  "node_modules/@rolldown/binding-linux-x64-gnu": {
    "version": "1.6.0",
    "integrity": "sha512-Y9Re7e4aVfA/lfgVMbbMb9+D2d4kZzqnIz1EpfM38anIuz2fE1TkJt+143oXY7qvOk+lyVBxljBXWaWRdUZlCg=="
  },
  "node_modules/@rolldown/binding-linux-x64-musl": {
    "version": "1.6.0",
    "integrity": "sha512-OxehJv+vK1JmD950aDJ60SdunzRWgXs3CEu0L7TSObEN9KLfK6ivszN2t7U+Yyd5oFK7ltkkfd3IAdio5triJw=="
  },
  "node_modules/@rolldown/binding-openharmony-arm64": {
    "version": "1.6.0",
    "integrity": "sha512-RaxEZO6i52uiwpySyPtHtt+5piyxCGuK+3wKiR79rYpEa8S0/4ckQ4589m8yhRZuRWuZo8JsmfhT/LDF8GbLCA=="
  },
  "node_modules/@rolldown/binding-wasm32-wasi": {
    "version": "1.6.0",
    "integrity": "sha512-YNbCfRtylAMEQkflmrQoUXmkmJ1lURu/Fm7SWHw3Pb3ZRhnFiOc4Ma+57/qHGF2tiQfOW/3J7gUk6xHpzw1Maw=="
  },
  "node_modules/@rolldown/binding-win32-arm64-msvc": {
    "version": "1.6.0",
    "integrity": "sha512-8sFFBSzh/1HOH31mK2lvjVKsWB/nWS8SpxV/WmaJEsvhr2xQ4umPknatY2vDVPlq/L8om65dGZyRDlnz5gwD1Q=="
  },
  "node_modules/@rolldown/binding-win32-x64-msvc": {
    "version": "1.6.0",
    "integrity": "sha512-LQWydeQypYkdXkFeOVqhzvqajAsiVGaUdwOSa4lojwYv17SNCpelIPhLeTiZt3suqe8SEk1toilbAw77g3pRAw=="
  },
  "node_modules/@rolldown/pluginutils": {
    "version": "1.1.2",
    "integrity": "sha512-9r1cDtD0TxNBF9lVoW3Xj29xy+K+6581w4SN++wpqCDp+PG7i6hL1iU6H3pxy0ULkApALahn4s8uvN/AsKAIWA=="
  },
  "node_modules/@vitejs/plugin-react": {
    "version": "6.4.0",
    "integrity": "sha512-U2On1kEbvl6L9okr8m5FMTwYmw/FWRStnoiDDJ0LrQFX7MlwliwaauD8xlBwCRGc+GcqqNdymcKd0fdDpAnbfw=="
  },
  "node_modules/napi-windows-process-start-time": {
    "version": "0.1.0",
    "integrity": "sha512-zHxhzKsIFu3elch3eFw69WEUGc79DFhbc3nD/WEOzWL/pFFLZRW13EHnuO0c+0YjncE5uCaS9ICHxOBXkb6vPw=="
  },
  "node_modules/rolldown": {
    "version": "1.6.0",
    "integrity": "sha512-H0C5vEUKNnSf+RE2ZAx4VHMOX8taWVXwTaQTXVvluKxJyew/IBeyK+WzAIobk4CkV7RGkxb43SVnggpsk4O3MQ=="
  },
  "node_modules/vite": {
    "version": "8.4.6",
    "integrity": "sha512-b1z0zEJbkB03Zew5iB1JBhEDjfukt/W8pSMyfe+nkXt6H5Etws8QMNrupnu2+sbvy8zwHmW7He47DrYXSgpdAw=="
  }
};
for(const [path,expected] of Object.entries(toolchainPins)){
 const actual=lock.packages?.[path];assert.equal(actual?.version,expected.version,path);assert.equal(actual?.integrity,expected.integrity,path);assert.equal(actual?.dev,true,path);assert.ok(actual?.resolved?.startsWith('https://registry.npmjs.org/'),path);
}
assert.equal(lock.packages?.['']?.devDependencies?.vite,'8.4.6');
assert.equal(lock.packages?.['']?.devDependencies?.['@vitejs/plugin-react'],'6.4.0');
assert.equal(lock.packages?.['node_modules/@vitejs/plugin-react']?.dependencies?.['@rolldown/pluginutils'],'^1.1.2');
assert.equal(lock.packages?.['node_modules/@vitejs/plugin-react']?.peerDependencies?.vite,'^8.0.0');
assert.equal(lock.packages?.['node_modules/vite']?.dependencies?.rolldown,'~1.6.0');
assert.equal(lock.packages?.['node_modules/vite']?.dependencies?.postcss,'^8.5.35');
const rolldownBindings=lock.packages?.['node_modules/rolldown']?.optionalDependencies;
assert.equal(Object.keys(rolldownBindings??{}).length,16);
for(const [name,version] of Object.entries(rolldownBindings)){assert.equal(version,'1.6.0');assert.equal(lock.packages?.['node_modules/'+name]?.version,version);assert.equal(lock.packages?.['node_modules/'+name]?.optional,true);}
assert.equal(pkg.devDependencies?.postcss,'8.5.35');assert.equal(lock.packages?.['']?.devDependencies?.postcss,'8.5.35');assert.equal(lock.packages?.['node_modules/postcss']?.version,'8.5.35');
assert.equal(lock.packages?.['node_modules/postcss']?.integrity,"sha512-BcO2AITrmcLMT9E6ePMePF2b8zIO3bDQrwcojnCZFncJ0V5cdITS09TOST7mj1wm/lCCMPmwkYUX3kY5zdLifA==");
assert.equal(lock.packages?.['node_modules/postcss']?.dependencies?.['source-map-js'],'^1.3.0');
assert.equal(lock.packages?.['node_modules/picomatch']?.version,'4.0.7-a');
assert.equal(pkg.devDependencies?.esbuild,'0.28.2');assert.equal(lock.packages?.['node_modules/esbuild']?.version,'0.28.2');
assert.equal(pkg.devDependencies?.['@types/react'],'^19.3.3');assert.equal(pkg.devDependencies?.['@types/react-dom'],'^19.3.0');
assert.equal(lock.packages?.['node_modules/@types/react']?.version,'19.3.4');assert.equal(lock.packages?.['node_modules/@types/react-dom']?.version,'19.3.0');
assert.equal(lock.packages?.['node_modules/scheduler']?.version,'0.28.0');assert.equal(lock.packages?.['node_modules/react-dom']?.dependencies?.scheduler,'^0.28.0');assert.equal(lock.packages?.['node_modules/react-dom']?.peerDependencies?.react,'^19.3.1');assert.equal(lock.packages?.['node_modules/@types/react-dom']?.peerDependencies?.['@types/react'],'^19.3.0');
for(const token of ["minify:'oxc'","cssMinify:'lightningcss'",'rolldownOptions','codeSplitting'])assert.ok(vite.includes(token),`Vite-8-Konfiguration fehlt: ${token}`);
for(const token of ['manualChunks',"minify:'esbuild'","cssMinify:'esbuild'",'rollupOptions'])assert.ok(!vite.includes(token),`Veralteter Vite-Vertrag aktiv: ${token}`);
const checkout='actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1',setup='actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0',deployPages='actions/deploy-pages@368f82528645a54fb793d4d04e342629a3f51346 # v5.0.1';
for(const [label,text] of [['deploy',deploy],['install',install],['dependency-audit',audit],['patch-deploy',patchDeploy],['patch-install',patchInstall]]){
 assert.ok(text.includes(checkout),`${label}: checkout v7 SHA fehlt.`);if(label!=='patch-install'||text.includes('setup-node'))assert.ok(text.includes(setup),`${label}: setup-node v7 SHA fehlt.`);
 if(label==='deploy'||label==='install'||label==='patch-deploy'||label==='patch-install')assert.ok(text.includes(deployPages),`${label}: deploy-pages 5.0.1 fehlt.`);
}
for(const token of ['React / React DOM / react-is: 19.3.1','Lucide React: 1.96.0','TypeScript: 7.1.2','Vite: 8.4.6','`@vitejs/plugin-react`: 6.4.0','esbuild: 0.28.2'])assert.ok(policy.includes(token),`Policy fehlt: ${token}`);
const test='scripts/test-approved-dependency-upgrades-09570.mjs';assert.equal(pkg.scripts?.['test:approved-dependency-upgrades'],`node ${test}`);assert.ok(baseline.requiredRegressionTests?.includes(test));assert.ok(baseline.regressionTests?.includes(test));
console.log('Freigegebene Dependency-/Action-Migration geprüft: React 19.3.1, Lucide 1.96.0, Vite 8.4.6/plugin-react 6.4.0, TypeScript 7.1.2 und aktuelle Actions-Pins.');
