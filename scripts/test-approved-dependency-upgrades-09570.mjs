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
assert.equal(pkg.dependencies?.['lucide-react'],'^1.87.0');assert.equal(lock.packages?.['node_modules/lucide-react']?.version,'1.89.0');
assert.equal(lock.packages?.['node_modules/source-map-js']?.version,'1.3.0','Source-map HIGH-Patch muss im qualifizierten Lockfile erhalten bleiben.');
assert.equal(lock.packages?.['node_modules/source-map-js']?.integrity,"sha512-pdUVfIWcK0kCgK831ibqkZDcL7I9zljjOu0TQFnA+fiQ6y1CYqYB7RkTOHHO45FGMg5P/Mvk/+4ToQ7gAYAL5Q==");
assert.equal(pkg.devDependencies?.typescript,'7.0.2');assert.equal(pkg.devDependencies?.['typescript-strada'],'npm:typescript@6.0.3');assert.equal(lock.packages?.['node_modules/typescript-strada']?.version,'6.0.3');
assert.equal(pkg.devDependencies?.vite,'8.4.2');assert.equal(pkg.devDependencies?.['@vitejs/plugin-react'],'6.3.1');
// Vite 8.4.2: selective exact Dependabot #1183 / draft #1266 toolchain graph, retained security pins.
const toolchainPins={
  "node_modules/@oxc-project/types": {
    "version": "0.161.0",
    "integrity": "sha512-9vJdwWhmlmA/bqykS4fdREI7aDvCjoYucXAB8ARsIZWFLx/1NeNXhTPgQab6ZuDp99exJXBlY1mY/oJf7rXYqg=="
  },
  "node_modules/@rolldown/binding-android-arm-eabi": {
    "version": "1.4.0",
    "integrity": "sha512-XvouOmCwiV6erLhn4u3gtzT3RE/tXmtG+0HS4r7t1sbUmSLzK4ZUsi8/dexfb/jGEgmjdh+9vWjsOz6pjpHw0Q=="
  },
  "node_modules/@rolldown/binding-android-arm64": {
    "version": "1.4.0",
    "integrity": "sha512-Yp+iVZ3jPyljcLjH+0uJvcWZ4Gn92+hSoWyEJ76YL7LlPT1D5jxIdhi7tFdAJcszVVHn0bE3XnjWtoeMrQnGjA=="
  },
  "node_modules/@rolldown/binding-darwin-arm64": {
    "version": "1.4.0",
    "integrity": "sha512-vROGxLbehwpEJznzoVmAt6unArrRCBVTXAaBnldxHCASDhenMULoPjqZzkWwnQ3/20C/pERj/adTTr9PQynl6w=="
  },
  "node_modules/@rolldown/binding-darwin-x64": {
    "version": "1.4.0",
    "integrity": "sha512-A12NhHpNYUBQn6zyQ3Di58VvGdcJID2Knd0+fjOiEA9AnOYl/A4D61skc/J/2DNU4XUB6v59ALhuJQwPUFxXXw=="
  },
  "node_modules/@rolldown/binding-freebsd-x64": {
    "version": "1.4.0",
    "integrity": "sha512-JQEGbCIyh3JiOZwWd4R4AJUSo0g6f4jdsJIkgFizVqw/57rc8j4a3VAw8gJUehSXTH0ZDPSUJWTvuexqZj63lQ=="
  },
  "node_modules/@rolldown/binding-linux-arm-gnueabihf": {
    "version": "1.4.0",
    "integrity": "sha512-uIqIOaVL+fXepn9456vCfc6kd1Vej9juCiQHP55tifjtKOvl6k4zVTeEUNcJUHXCSSmDgcTuvMtQU8o9SaDQrQ=="
  },
  "node_modules/@rolldown/binding-linux-arm64-gnu": {
    "version": "1.4.0",
    "integrity": "sha512-OLLIjbthXdV25tvt0t/Jg1lOQb3BIIBRd3FwBpIR8w5pLJW5RkWwEEU6izcmh8kTBFOz79MKukqNrt5BNuYLCw=="
  },
  "node_modules/@rolldown/binding-linux-arm64-musl": {
    "version": "1.4.0",
    "integrity": "sha512-m82cq/8eVjEwNHiqY50PWlMUH7H41PJVuj4B5i6oHjRLvst5uelqfE4ssd+pOcRW0bFn4cyzZ50gXimZghlwSg=="
  },
  "node_modules/@rolldown/binding-linux-ppc64-gnu": {
    "version": "1.4.0",
    "integrity": "sha512-PE0c4F0YSFEu8Ce0QnCoI63gtFQqT2WrJM2PGN3lcR0iXL6CNLMx9h2NrGf4nOWurIvjKBUx8SJ0ol11jNvj+Q=="
  },
  "node_modules/@rolldown/binding-linux-s390x-gnu": {
    "version": "1.4.0",
    "integrity": "sha512-dZdyz6Jopus+HPoGUnFu+y2zJoBdueWw+WV1B3nOaKi//sUnxp6gjLNYlb/srfPnFR/aSX4n3JbdhclzZgDRDA=="
  },
  "node_modules/@rolldown/binding-linux-x64-gnu": {
    "version": "1.4.0",
    "integrity": "sha512-ORhO42q6+vHmpu9jns2WB3WoBYGLJLJYqtFJLRow0J+WqdGls0W6WTfYIPS6U0/j4JRzkcdH/KEAi1Pa83mcjQ=="
  },
  "node_modules/@rolldown/binding-linux-x64-musl": {
    "version": "1.4.0",
    "integrity": "sha512-7vfFdVAExGFf2Kh9RDJKtID/M/p/BDohXjWXHonANmFu+cPgYqpTFjsm7KgBkKnBo1LYcz4yTn1QISl+W9GGzw=="
  },
  "node_modules/@rolldown/binding-openharmony-arm64": {
    "version": "1.4.0",
    "integrity": "sha512-xR9cPk5OrPYlvVfbnI9VdomeeGweeuVAlcZ+KepplkhRkmG3+ySWW7tAvdPCfH0qXprZUSYUrK5zeGH8/YsyEw=="
  },
  "node_modules/@rolldown/binding-wasm32-wasi": {
    "version": "1.4.0",
    "integrity": "sha512-Bi7qc/VJz4duyeXTJ1nI0HO/D+maonNcInrCFx3llXWWVJvZWRWpWUPNnGcdmf9X+cZtX0vJaFWC7dVUKFGpvw=="
  },
  "node_modules/@rolldown/binding-win32-arm64-msvc": {
    "version": "1.4.0",
    "integrity": "sha512-/MMbq8Mi+juPmbS28EBuGF9ehP3iN2ExyxuZFae8msWHV0bOsxGD4/9GS/awOTy351CakTPUMBWRHFXdKYjFgw=="
  },
  "node_modules/@rolldown/binding-win32-x64-msvc": {
    "version": "1.4.0",
    "integrity": "sha512-5o9rlhYacTJjg6lmW/FxDNzVUhXja0OIsEZ0eexT5aauCaFlWu4bv5zCt2ZcXq3Wq2C6RWSEHjBemldmwIOj4A=="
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
    "version": "1.4.0",
    "integrity": "sha512-Ta8smLdthVphb6Zmlyv4YisqDiIYDEbBq1YredOKKeZ2BiA20iQNdXH2Ox6k8y0g+sqH3JOu46rvnaU2MmO8nQ=="
  },
  "node_modules/vite": {
    "version": "8.4.2",
    "integrity": "sha512-d4dCHvfwICKgIMhjM/z7jeDck0b8i/Wx+gXXKNPeJ/kWiwssd8b0euHVSV1AXPJfnT/WcTIaxsueWBemexUpzw=="
  }
};
for(const [path,expected] of Object.entries(toolchainPins)){
 const actual=lock.packages?.[path];assert.equal(actual?.version,expected.version,path);assert.equal(actual?.integrity,expected.integrity,path);assert.equal(actual?.dev,true,path);assert.ok(actual?.resolved?.startsWith('https://registry.npmjs.org/'),path);
}
assert.equal(lock.packages?.['']?.devDependencies?.vite,'8.4.2');
assert.equal(lock.packages?.['']?.devDependencies?.['@vitejs/plugin-react'],'6.3.1');
assert.equal(lock.packages?.['node_modules/@vitejs/plugin-react']?.dependencies?.['@rolldown/pluginutils'],'^1.1.1');
assert.equal(lock.packages?.['node_modules/@vitejs/plugin-react']?.peerDependencies?.vite,'^8.0.0');
assert.equal(lock.packages?.['node_modules/vite']?.dependencies?.rolldown,'~1.4.0');
assert.equal(lock.packages?.['node_modules/vite']?.dependencies?.postcss,'^8.5.34');
const rolldownBindings=lock.packages?.['node_modules/rolldown']?.optionalDependencies;
assert.equal(Object.keys(rolldownBindings??{}).length,16);
for(const [name,version] of Object.entries(rolldownBindings)){assert.equal(version,'1.4.0');assert.equal(lock.packages?.['node_modules/'+name]?.version,version);assert.equal(lock.packages?.['node_modules/'+name]?.optional,true);}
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
const checkout='actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1',setup='actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0',deployPages='actions/deploy-pages@368f82528645a54fb793d4d04e342629a3f51346 # v5.0.1';
for(const [label,text] of [['deploy',deploy],['install',install],['dependency-audit',audit],['patch-deploy',patchDeploy],['patch-install',patchInstall]]){
 assert.ok(text.includes(checkout),`${label}: checkout v7 SHA fehlt.`);if(label!=='patch-install'||text.includes('setup-node'))assert.ok(text.includes(setup),`${label}: setup-node v7 SHA fehlt.`);
 if(label==='deploy'||label==='install'||label==='patch-deploy'||label==='patch-install')assert.ok(text.includes(deployPages),`${label}: deploy-pages 5.0.1 fehlt.`);
}
for(const token of ['React / React DOM / react-is: 19.3.1','Lucide React: 1.89.0','TypeScript: 7.0.2','Vite: 8.4.2','`@vitejs/plugin-react`: 6.3.1','esbuild: 0.28.2'])assert.ok(policy.includes(token),`Policy fehlt: ${token}`);
const test='scripts/test-approved-dependency-upgrades-09570.mjs';assert.equal(pkg.scripts?.['test:approved-dependency-upgrades'],`node ${test}`);assert.ok(baseline.requiredRegressionTests?.includes(test));assert.ok(baseline.regressionTests?.includes(test));
console.log('Freigegebene Dependency-/Action-Migration geprüft: React 19.3.1, Lucide 1.89.0, Vite 8.4.2/plugin-react 6.3.1, TypeScript 7.0.2 und aktuelle Actions-Pins.');
