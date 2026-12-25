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
assert.equal(pkg.overrides?.['@capacitor/cli']?.tar,'8.0.2');
assert.equal(pkg.overrides?.picomatch,'npm:@ryotsu/picomatch@4.0.7-a');
assert.equal(lock.packages?.['node_modules/tar']?.version,'8.0.2');
// GHSA-w3gc-668g-rf8f: 7.1.2 retains the security fix and restores Windows batch-file paths.
assert.equal(lock.packages?.['node_modules/cross-spawn']?.version,'7.1.2');
assert.equal(lock.packages?.['node_modules/cross-spawn']?.integrity,'sha512-8BPK2r+sKWC8sDinRwLwrFMq2lXTBBwzYYEB9LiCznfMurOi4FOvQflq3XOLGG+HPdMSVpe+k/s96+AtDEOgPg==');
assert.equal(lock.packages?.['node_modules/cross-spawn']?.resolved,'https://registry.npmjs.org/cross-spawn/-/cross-spawn-7.1.2.tgz');
assert.equal(pkg.dependencies?.['lucide-react'],'^1.87.0');assert.equal(lock.packages?.['node_modules/lucide-react']?.version,'1.94.0');
assert.equal(lock.packages?.['node_modules/source-map-js']?.version,'1.3.0','Source-map HIGH-Patch muss im qualifizierten Lockfile erhalten bleiben.');
assert.equal(lock.packages?.['node_modules/source-map-js']?.integrity,"sha512-pdUVfIWcK0kCgK831ibqkZDcL7I9zljjOu0TQFnA+fiQ6y1CYqYB7RkTOHHO45FGMg5P/Mvk/+4ToQ7gAYAL5Q==");
assert.equal(pkg.devDependencies?.typescript,'7.1.2');assert.equal(pkg.devDependencies?.['typescript-strada'],'npm:typescript@6.0.3');assert.equal(lock.packages?.['node_modules/typescript-strada']?.version,'6.0.3');
assert.equal(pkg.devDependencies?.vite,'8.4.5');assert.equal(pkg.devDependencies?.['@vitejs/plugin-react'],'6.3.1');
// Vite 8.4.5: selective exact Dependabot #1309 / draft #1318 toolchain graph, retained security pins.
const toolchainPins={
  "node_modules/@oxc-project/types": {
    "version": "0.163.0",
    "integrity": "sha512-qhrnX/CaAe5hmDfzReWpZifJ7hJ7hfR4ChsDF355GjyoQAJjB2wXy5aFvJqpNCu1sEevUO45REl7JgtF1X+y8w=="
  },
  "node_modules/@rolldown/binding-android-arm-eabi": {
    "version": "1.5.1",
    "integrity": "sha512-ZGJ1GJMeVhFHiNbnHbct7YzanG2lBXfP1hiKVck278QOe2jQhPttXQ+euA1UbwrR9QgL057bMzJZVICpFnbXAQ=="
  },
  "node_modules/@rolldown/binding-android-arm64": {
    "version": "1.5.1",
    "integrity": "sha512-ZGDeOW5VTJjqNGBccaRLQ2xCU8FmeZ/7uKLGt8ud2CrhCtOf77ejZvVqifZPfKDtVd3DLC+zRYuRj3VDpFcGbw=="
  },
  "node_modules/@rolldown/binding-darwin-arm64": {
    "version": "1.5.1",
    "integrity": "sha512-rLXMSLD/YiQp+rvjB8lQZXILCLvt1fXTUkHF72tkCo0YaKA4zHD/L3KltDIWybiiFCixlfFeZxcC/wNnTNRzuA=="
  },
  "node_modules/@rolldown/binding-darwin-x64": {
    "version": "1.5.1",
    "integrity": "sha512-0jj1HVC0M+ofl/6/URm/LtD3YvOhyUsVjBtVvJyaNE4OAY8xLTz7M0+25YxHTPV/ryiAyEvGOSv1HTnUNd2DXQ=="
  },
  "node_modules/@rolldown/binding-freebsd-x64": {
    "version": "1.5.1",
    "integrity": "sha512-pkyga8EVQe6g6JlPm8Qsx1UQSPKKV56b3FsZi7Gwm6ojrZYgsuxiqLsFlFmTT3yy3IqIJKgG+NHfUwocCtODxg=="
  },
  "node_modules/@rolldown/binding-linux-arm-gnueabihf": {
    "version": "1.5.1",
    "integrity": "sha512-rZmS50ekyXBRBIiVCIV1PJT/JBnaON/5wTHJprgz1vXGo8c+MsFviaR0BV9oveelE+uc1pg3cW/nPBrTAk7lgQ=="
  },
  "node_modules/@rolldown/binding-linux-arm64-gnu": {
    "version": "1.5.1",
    "integrity": "sha512-vvm+sVfYdnlvOS4dnwQcbb073UofKXT/zKkexXfOpo1JvYfLjQZypfQoKNLCmuft1+T4uvcNvmJKVAPox2gXbQ=="
  },
  "node_modules/@rolldown/binding-linux-arm64-musl": {
    "version": "1.5.1",
    "integrity": "sha512-JSgb8j4QgWrgy7jAahyXi9rzDO7NBWVcUsuQXm+D7EDMii26mmUzPgHdEHkHuSioRPMr294zYw6lE7biBM70wQ=="
  },
  "node_modules/@rolldown/binding-linux-ppc64-gnu": {
    "version": "1.5.1",
    "integrity": "sha512-czYIoOm19bvWk25s7SANOyC7qVQsOXY53jB9qS2T78cR01JtuK4L0XITSatoc+/35HnigrKFIA/aIhzhm/TvTA=="
  },
  "node_modules/@rolldown/binding-linux-s390x-gnu": {
    "version": "1.5.1",
    "integrity": "sha512-RIlcvgIY44YYm+BpfnMjA8q99+5mXB+ZCmD51hQgva4Hvly1sGxsMEvfYdW+dVlxlvw2xkW7u2LrxSK1MP/ofA=="
  },
  "node_modules/@rolldown/binding-linux-x64-gnu": {
    "version": "1.5.1",
    "integrity": "sha512-yzBS3zezW2JNz2r7yaMNafe5A6bJ+Tno/ZaKPsNDF6Kocor7Km+Hom+OBOw00FwtwfFT7d0uIlT+7S8yT+D45Q=="
  },
  "node_modules/@rolldown/binding-linux-x64-musl": {
    "version": "1.5.1",
    "integrity": "sha512-kdjVQjMca17YQINBABfgA8VTjD+T99DEtIqvRfb7RSOuzNu1L0X7SqPJ05uAVkMX9U3TddfWB4dGiBhNwZo1jg=="
  },
  "node_modules/@rolldown/binding-openharmony-arm64": {
    "version": "1.5.1",
    "integrity": "sha512-MuRe65OibGqW1SaXKIZHnnVqMYlbXeSWZyHs5eKjCDVtY/iQGNsK8Tuz2DphcZI9XXBKccpEPQXw2tFwoPmgHQ=="
  },
  "node_modules/@rolldown/binding-wasm32-wasi": {
    "version": "1.5.1",
    "integrity": "sha512-Uo9BtMJVVStHrMSkvo2Q2vzPt5lfpUyQe1QYP9qBQhJP2uYmJNrCY+uZjoc79qSJS3b7zDZKgXAWjS0nbqrQqg=="
  },
  "node_modules/@rolldown/binding-win32-arm64-msvc": {
    "version": "1.5.1",
    "integrity": "sha512-69FF2FOqQQRH/HOyqBmhYrjc9bm4nJC78xT4dd+CBtulJR7Srzo1wDAzonfR3aPR9F1BMINQPI4ktAZ9genu7A=="
  },
  "node_modules/@rolldown/binding-win32-x64-msvc": {
    "version": "1.5.1",
    "integrity": "sha512-I2xXFSIQL7tWyHfSSlDvzPH/wi9dF4vUNtMjKwQHQxCenDcRKeOjPNquunqPk6hbHDMkMp5nsz3laQ6WXU0Kig=="
  },
  "node_modules/@rolldown/pluginutils": {
    "version": "1.1.1",
    "integrity": "sha512-glFIJDvLNDtJhT9qrMFWLPbvS+skxgt4L0K8Ei2YtnhPysAJnsI7nyxSJxKj4ADeKX0OLjC4ntRkwpLOoS3rwA=="
  },
  "node_modules/@vitejs/plugin-react": {
    "version": "6.3.1",
    "integrity": "sha512-kYc/mQZ8hnpFXNJXdrbm6kUbLya+V+Q5o3V2j06tR+4lVSyY9Pgx0eBw+eYTVseNUiMY2hr/3PM/EHVOYNKuHw=="
  },
  "node_modules/napi-windows-process-start-time": {
    "version": "0.1.0",
    "integrity": "sha512-zHxhzKsIFu3elch3eFw69WEUGc79DFhbc3nD/WEOzWL/pFFLZRW13EHnuO0c+0YjncE5uCaS9ICHxOBXkb6vPw=="
  },
  "node_modules/rolldown": {
    "version": "1.5.1",
    "integrity": "sha512-KWyt0TfYKmhdnGQk1+fXT2KWrH6bwdBL3hbUk4or2hA5NO3pVaKSY4905CwzntZi1pXIp9tcKNazviqlm0JAwQ=="
  },
  "node_modules/vite": {
    "version": "8.4.5",
    "integrity": "sha512-D1pBGmAqvuYEVw9z3VK+O6fJfBwr5/C8DFo7oTls79y0gf3lLyXI1zGn8T1mQMenZtdcSPtsB6ag0VsX3sLAhA=="
  }
};
for(const [path,expected] of Object.entries(toolchainPins)){
 const actual=lock.packages?.[path];assert.equal(actual?.version,expected.version,path);assert.equal(actual?.integrity,expected.integrity,path);assert.equal(actual?.dev,true,path);assert.ok(actual?.resolved?.startsWith('https://registry.npmjs.org/'),path);
}
assert.equal(lock.packages?.['']?.devDependencies?.vite,'8.4.5');
assert.equal(lock.packages?.['']?.devDependencies?.['@vitejs/plugin-react'],'6.3.1');
assert.equal(lock.packages?.['node_modules/@vitejs/plugin-react']?.dependencies?.['@rolldown/pluginutils'],'^1.1.1');
assert.equal(lock.packages?.['node_modules/@vitejs/plugin-react']?.peerDependencies?.vite,'^8.0.0');
assert.equal(lock.packages?.['node_modules/vite']?.dependencies?.rolldown,'~1.5.1');
assert.equal(lock.packages?.['node_modules/vite']?.dependencies?.postcss,'^8.5.35');
const rolldownBindings=lock.packages?.['node_modules/rolldown']?.optionalDependencies;
assert.equal(Object.keys(rolldownBindings??{}).length,16);
for(const [name,version] of Object.entries(rolldownBindings)){assert.equal(version,'1.5.1');assert.equal(lock.packages?.['node_modules/'+name]?.version,version);assert.equal(lock.packages?.['node_modules/'+name]?.optional,true);}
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
for(const token of ['React / React DOM / react-is: 19.3.1','Lucide React: 1.94.0','TypeScript: 7.1.2','Vite: 8.4.5','`@vitejs/plugin-react`: 6.3.1','esbuild: 0.28.2'])assert.ok(policy.includes(token),`Policy fehlt: ${token}`);
const test='scripts/test-approved-dependency-upgrades-09570.mjs';assert.equal(pkg.scripts?.['test:approved-dependency-upgrades'],`node ${test}`);assert.ok(baseline.requiredRegressionTests?.includes(test));assert.ok(baseline.regressionTests?.includes(test));
console.log('Freigegebene Dependency-/Action-Migration geprüft: React 19.3.1, Lucide 1.94.0, Vite 8.4.5/plugin-react 6.3.1, TypeScript 7.1.2 und aktuelle Actions-Pins.');
