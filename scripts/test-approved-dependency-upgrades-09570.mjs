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
assert.equal(pkg.dependencies?.['lucide-react'],'^1.40.0');assert.equal(lock.packages?.['node_modules/lucide-react']?.version,'1.40.0');
assert.equal(lock.packages?.['node_modules/source-map-js']?.version,'1.3.0','Source-map HIGH-Patch muss im qualifizierten Lockfile erhalten bleiben.');
assert.equal(lock.packages?.['node_modules/source-map-js']?.integrity,"sha512-pdUVfIWcK0kCgK831ibqkZDcL7I9zljjOu0TQFnA+fiQ6y1CYqYB7RkTOHHO45FGMg5P/Mvk/+4ToQ7gAYAL5Q==");
assert.equal(pkg.devDependencies?.typescript,'7.0.2');assert.equal(pkg.devDependencies?.['typescript-strada'],'npm:typescript@6.0.3');assert.equal(lock.packages?.['node_modules/typescript-strada']?.version,'6.0.3');
assert.equal(pkg.devDependencies?.vite,'8.4.1');assert.equal(pkg.devDependencies?.['@vitejs/plugin-react'],'6.3.1');
// Vite 8.4.1: isolated exact Dependabot #1080 toolchain graph, retained security pins.
const toolchainPins={
  "node_modules/@oxc-project/types": {
    "version": "0.160.0",
    "integrity": "sha512-gw4k9syEmnckbOgw2A2FU1TBDdX9hfwV9jEn/uio65pguPzwWiXQS3OIJDMEhv9m06tj9XiEe6RoD0YA+LgreA=="
  },
  "node_modules/@rolldown/binding-android-arm-eabi": {
    "version": "1.3.4",
    "integrity": "sha512-xCW8CkL/ualx/SbYqeG9iK87lJCZGDQ0soE+kaORJ0Bd+pHALyE4qK7BStmEAyYWLEzZ3/biSIpA6/7GDFvzIg=="
  },
  "node_modules/@rolldown/binding-android-arm64": {
    "version": "1.3.4",
    "integrity": "sha512-5lifIO+b/prcM9sx/bkPN4w6UEToEfQ3gjhx0+0neuL+dkYskI792CfAq03T51jc8JFcaYXs2hi3l8RjiH/VWQ=="
  },
  "node_modules/@rolldown/binding-darwin-arm64": {
    "version": "1.3.4",
    "integrity": "sha512-RCgxTI4AJQxhVF//BI3ImQOsXTHrF4Eg+f99jBy8WoETA2kSEGFxpnrVmW0leQq/2aBR4R5AC6csmy3rc66e3Q=="
  },
  "node_modules/@rolldown/binding-darwin-x64": {
    "version": "1.3.4",
    "integrity": "sha512-zNPJVVPUaDEj+L0lImoK3rFv2b+Z5gNijI6DWu/fcD3/1TfmRXKb9ZyxbSN+2AhlctqjbNzUvCsMa+EBhnEM4Q=="
  },
  "node_modules/@rolldown/binding-freebsd-x64": {
    "version": "1.3.4",
    "integrity": "sha512-upP6g7ZIRy5by1RDQ/EphHIdJ5xK0eUD7sUgfZFWJ49s4XdbYsIvIlAPtrFpayR70Hhf9J22lb4Pm8/9FhrZmg=="
  },
  "node_modules/@rolldown/binding-linux-arm-gnueabihf": {
    "version": "1.3.4",
    "integrity": "sha512-SAX5C5+poMLCxu8dkPF6h5yst40rkzs+9Y3cbPn2OFSydmHjAEprrGi64zGgnYyPIVZfdGUFqJ2fJbfbnHI+mA=="
  },
  "node_modules/@rolldown/binding-linux-arm64-gnu": {
    "version": "1.3.4",
    "integrity": "sha512-nwHqdlRZS6GWBef3dG5/pMY6RNTBBUjj7s0Da+m6xsFpe7jx6IC46SLZcCu8f46JOfCovZmwnrz51EzGE+7Fyw=="
  },
  "node_modules/@rolldown/binding-linux-arm64-musl": {
    "version": "1.3.4",
    "integrity": "sha512-Gr78X2ur/AgLCkmZgHffk/FerIX8S5zb/eII4bCcvJo0ANzeXhTShahdNbpnY6bpiszIAgIfiuKS9ziziWsamw=="
  },
  "node_modules/@rolldown/binding-linux-ppc64-gnu": {
    "version": "1.3.4",
    "integrity": "sha512-o9Wcn8nWrsQasaBRYM4d//FwhlBsTJYWkPVlhlt6FwzpwEoovY4IopRZjk5Fq3+ntRuSDORJjF/nA8sFeF2q6w=="
  },
  "node_modules/@rolldown/binding-linux-s390x-gnu": {
    "version": "1.3.4",
    "integrity": "sha512-UDWu4jkVcx2kiBKm3Ec//4lVCbeTWj8gmJ9SyLWCdLWtTlyq7fQVeVV/14nXvRtSLErvJ2+yA/Ux5taS31Y17Q=="
  },
  "node_modules/@rolldown/binding-linux-x64-gnu": {
    "version": "1.3.4",
    "integrity": "sha512-W9mGtTa0w4fWh8RLMNPyaEhhcuqUfO07Q4I1bBc4PDMNg7gQSw0yPQNQ3D0qwbkXwxbyL4YrIzc8n6k1vuFExQ=="
  },
  "node_modules/@rolldown/binding-linux-x64-musl": {
    "version": "1.3.4",
    "integrity": "sha512-8B+ofyQZ7/aCmkqnyMonPr5zKLqMVNczhRGFNtdIuItiwNn8iQWJawMq2E58r7bxD1XEbtRRsULY/eCWwZQ01Q=="
  },
  "node_modules/@rolldown/binding-openharmony-arm64": {
    "version": "1.3.4",
    "integrity": "sha512-TlD0FSZaC7o2B4NCe9V5N11ugTnhzTM9ksj4sgRLvrKosDzjEkvlsTX3ehkw4ZlPv8AADimZZTvJGEa16pfXug=="
  },
  "node_modules/@rolldown/binding-wasm32-wasi": {
    "version": "1.3.4",
    "integrity": "sha512-jwO8P3o53ygo7b5061B7BeaJ1BGv3BKZ6jroFdw/01qWry7Z+qNBlDvulzbTle5s/A0Fc1FRgsTxrke9DvsSbA=="
  },
  "node_modules/@rolldown/binding-win32-arm64-msvc": {
    "version": "1.3.4",
    "integrity": "sha512-8adGMrNtrdzi2WD1ozhYapER59gD8Q/DV6SCKJlyG2HqULPdeQUBvMa33lTsiEYwIqTZUaIU2MmvPp5f1wbtXA=="
  },
  "node_modules/@rolldown/binding-win32-x64-msvc": {
    "version": "1.3.4",
    "integrity": "sha512-rIMjtESdXJCIoOiUTroQ1Y1rjVDZkuUVRUxs3APX2vNv175D7TDWvzdELiIhzGq9cUNUFat+co+PTmPHPqSREg=="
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
    "version": "1.3.4",
    "integrity": "sha512-p2rq4bfBmF0M6yaR8+A89fbkBQynZI2fxUW4G07eq9kpctAkpo7q5BZ4X4Mo4XZ7HHROu33cX9PeopUFN6u+2Q=="
  },
  "node_modules/vite": {
    "version": "8.4.1",
    "integrity": "sha512-2bl8n3+GkKBKQQR8CZC+t+3NvjWCBNh9S0Dbfu7hr7+Jjeg71jcZk7uKF6mo8GZXjIws+Nl6jhvAfHUO320VuQ=="
  }
};
for(const [path,expected] of Object.entries(toolchainPins)){
 const actual=lock.packages?.[path];assert.equal(actual?.version,expected.version,path);assert.equal(actual?.integrity,expected.integrity,path);assert.equal(actual?.dev,true,path);assert.ok(actual?.resolved?.startsWith('https://registry.npmjs.org/'),path);
}
assert.equal(lock.packages?.['']?.devDependencies?.vite,'8.4.1');
assert.equal(lock.packages?.['']?.devDependencies?.['@vitejs/plugin-react'],'6.3.1');
assert.equal(lock.packages?.['node_modules/@vitejs/plugin-react']?.dependencies?.['@rolldown/pluginutils'],'^1.1.1');
assert.equal(lock.packages?.['node_modules/@vitejs/plugin-react']?.peerDependencies?.vite,'^8.0.0');
assert.equal(lock.packages?.['node_modules/vite']?.dependencies?.rolldown,'~1.3.4');
assert.equal(lock.packages?.['node_modules/vite']?.dependencies?.postcss,'^8.5.34');
const rolldownBindings=lock.packages?.['node_modules/rolldown']?.optionalDependencies;
assert.equal(Object.keys(rolldownBindings??{}).length,16);
for(const [name,version] of Object.entries(rolldownBindings)){assert.equal(version,'1.3.4');assert.equal(lock.packages?.['node_modules/'+name]?.version,version);assert.equal(lock.packages?.['node_modules/'+name]?.optional,true);}
assert.equal(pkg.devDependencies?.postcss,'8.5.34');assert.equal(lock.packages?.['']?.devDependencies?.postcss,'8.5.34');assert.equal(lock.packages?.['node_modules/postcss']?.version,'8.5.34');
assert.equal(lock.packages?.['node_modules/postcss']?.integrity,"sha512-P1Qzj0XXZjMda74C7qiVnBG90UKNbyNUAOeQRBW8X63RsIMV57gevRqjnkELdwtZ/S2/uQFksJhmwuN8xShLPw==");
assert.equal(lock.packages?.['node_modules/postcss']?.dependencies?.['source-map-js'],'^1.2.4');
assert.equal(lock.packages?.['node_modules/picomatch']?.version,'4.0.7-a');
assert.equal(pkg.devDependencies?.esbuild,'0.28.2');assert.equal(lock.packages?.['node_modules/esbuild']?.version,'0.28.2');
assert.equal(pkg.devDependencies?.['@types/react'],'^19.3.3');assert.equal(pkg.devDependencies?.['@types/react-dom'],'^19.3.0');
assert.equal(lock.packages?.['node_modules/@types/react']?.version,'19.3.3');assert.equal(lock.packages?.['node_modules/@types/react-dom']?.version,'19.3.0');
assert.equal(lock.packages?.['node_modules/scheduler']?.version,'0.28.0');assert.equal(lock.packages?.['node_modules/react-dom']?.dependencies?.scheduler,'^0.28.0');assert.equal(lock.packages?.['node_modules/react-dom']?.peerDependencies?.react,'^19.3.1');assert.equal(lock.packages?.['node_modules/@types/react-dom']?.peerDependencies?.['@types/react'],'^19.3.0');
for(const token of ["minify:'oxc'","cssMinify:'lightningcss'",'rolldownOptions','codeSplitting'])assert.ok(vite.includes(token),`Vite-8-Konfiguration fehlt: ${token}`);
for(const token of ['manualChunks',"minify:'esbuild'","cssMinify:'esbuild'",'rollupOptions'])assert.ok(!vite.includes(token),`Veralteter Vite-Vertrag aktiv: ${token}`);
const checkout='actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1',setup='actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0',deployPages='actions/deploy-pages@368f82528645a54fb793d4d04e342629a3f51346 # v5.0.1';
for(const [label,text] of [['deploy',deploy],['install',install],['dependency-audit',audit],['patch-deploy',patchDeploy],['patch-install',patchInstall]]){
 assert.ok(text.includes(checkout),`${label}: checkout v7 SHA fehlt.`);if(label!=='patch-install'||text.includes('setup-node'))assert.ok(text.includes(setup),`${label}: setup-node v7 SHA fehlt.`);
 if(label==='deploy'||label==='install'||label==='patch-deploy'||label==='patch-install')assert.ok(text.includes(deployPages),`${label}: deploy-pages 5.0.1 fehlt.`);
}
for(const token of ['React / React DOM / react-is: 19.3.1','Lucide React: 1.40.0','TypeScript: 7.0.2','Vite: 8.4.1','`@vitejs/plugin-react`: 6.3.1','esbuild: 0.28.2'])assert.ok(policy.includes(token),`Policy fehlt: ${token}`);
const test='scripts/test-approved-dependency-upgrades-09570.mjs';assert.equal(pkg.scripts?.['test:approved-dependency-upgrades'],`node ${test}`);assert.ok(baseline.requiredRegressionTests?.includes(test));assert.ok(baseline.regressionTests?.includes(test));
console.log('Freigegebene Dependency-/Action-Migration geprüft: React 19.3.1, Lucide 1.40.0, Vite 8.4.1/plugin-react 6.3.1, TypeScript 7.0.2 und aktuelle Actions-Pins.');
