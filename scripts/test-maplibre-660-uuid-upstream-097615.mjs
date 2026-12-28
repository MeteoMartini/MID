import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {versionAtLeast} from './version-regression-helper.mjs';
const read=path=>readFile(new URL(`../${path}`,import.meta.url),'utf8');
const [pkgRaw,lockRaw,baselineRaw,policy,rules,implementation]=await Promise.all([
 read('package.json'),read('package-lock.json'),read('MID_BASELINE.json'),read('MID_DEPENDENCY_UPGRADE_POLICY.md'),read('MID_BRANCH_RULESET.json'),read('MID_IMPLEMENTATION_0.9.78.28.md')
]);
const pkg=JSON.parse(pkgRaw),lock=JSON.parse(lockRaw),baseline=JSON.parse(baselineRaw),branch=JSON.parse(rules);
const test='scripts/test-maplibre-660-uuid-upstream-097615.mjs';
assert.ok(versionAtLeast(pkg.version,'0.9.76.15'));
assert.equal(baseline.releaseVersion,pkg.version);
assert.equal(pkg.dependencies?.['maplibre-gl'],'6.23.1');
assert.equal(lock.packages?.['node_modules/maplibre-gl']?.version,'6.23.1');
assert.equal(lock.packages?.['node_modules/@maplibre/maplibre-gl-style-spec']?.version,'27.7.0');
assert.equal(lock.packages?.['node_modules/maplibre-gl']?.dependencies?.['@maplibre/maplibre-gl-style-spec'],'^27.6.0');
// Exact donor graph for the prospective MapLibre family; preserve the historical UUID regression.
for(const [key,version,integrity] of [["node_modules/@mapbox/tiny-sdf","2.3.0","sha512-gBvcNDBBB66bgQYvnaJ6Jk+VCaMmVq5+IZR2kWPisT88Z8s0kBQt6hfVi8QgRW8Vpg0UWZzBA4ZSyzHHC+VeRA=="],["node_modules/@maplibre/geojson-vt","7.0.1","sha512-xq3+TiG4hZtx9lHjq/oZginEBtJLJTJqRVmEIhPDSznlkl231z/p4foorEqASpD233EHO9+GVnnu6GNA4Pl+YQ=="],["node_modules/@maplibre/maplibre-gl-style-spec","27.7.0","sha512-RzPpbOPGxU1pycKYMDxnw+zY1SwqMi7Se2eJ07zxjE/xBg4xPktxdva3NdFBBqQVWE/RiMq2e2R/Avi8MbpDWg=="],["node_modules/@maplibre/mlt","1.6.1","sha512-694WeDCy2pqlrbgY6wjNLz+IUzkgOUi/2xfDhoXWXTMciiSPBS+Q7g/KNZpNwg1pJlJe12dMQ9IWMHiPugRb8g=="],["node_modules/@maplibre/vt-pbf","4.3.5","sha512-2loiHy9DHRxNihvx59J1S8xl2xf75DztBQjkrWeBiO7sv7yP0i8CrPH9zN/x594APWnQMxWe7dnmJaG8MeeXvA=="],["node_modules/bidi-js","1.1.0","sha512-fX1Onk0tdVPC7obPWB5EbJ1z7NVhLq4m2xZLq2YXBkxzMXIGRpNMU88n0EPgWseKl12J7zXs7qrDxPK4sRs2fg=="],["node_modules/earcut","3.3.0","sha512-hgZvDTH+v/vKMPC83r0x7UiIl/FJeX0+OG16INfInE9Ch7oytO5wrYq3oVwPLZ2+4Cwnjo3DbAdFVYWW3VKBaQ=="],["node_modules/maplibre-gl","6.23.1","sha512-9vAWeyIugeEHxp64//YDmnQmM7jEBzpxrw6iZVqwYrDo8BSz1/9H5Dy3OzlaizwDVaZEXP5pf3BvNHZOlkMm9Q=="],["node_modules/pbf","5.2.1","sha512-5s6y6g3akGMF98eemb+3QZAWTCUHyox40TJOwcY4M1w40RvoXrfbRUVmY02RlRiEPyE6KVaM0xxfF4+4vjSJTQ=="],["node_modules/require-from-string","2.0.2","sha512-Xf0nWe6RseziFMu+Ap9biiUbmplq6S9/p+7w7YXP/JBHhrUDDUhwa+vANyubuqfZWTveU//DYVGsDG7RKL/vEw=="],["node_modules/zustand","5.1.0","sha512-ciJZlP48M1PTQbVQq81CGVFxHTLpZNrFjKqwjtCU34AWuXTZT/jrF3p9+fI84Cf1eSCMLapxqBy/SNTfwOBuqA=="]]){
 assert.equal(lock.packages?.[key]?.version,version,key+' version');
 assert.equal(lock.packages?.[key]?.integrity,integrity,key+' integrity');
}
assert.equal(lock.packages?.['node_modules/resolve-protobuf-schema'],undefined);
assert.equal(pkg.devDependencies?.['@capacitor/cli'],'9.2.1');
assert.equal(lock.packages?.['node_modules/@capacitor/cli']?.dependencies?.xcode,'^4.0.0');
assert.equal(lock.packages?.['node_modules/xcode']?.version,'4.0.0');
assert.equal(lock.packages?.['node_modules/xcode']?.dependencies?.uuid,undefined);
assert.ok(!Object.keys(lock.packages??{}).some(path=>path.endsWith('/uuid')),'Retired vulnerable UUID dependency must not return');
assert.equal(pkg.overrides?.uuid,undefined,'No incompatible UUID override');
assert.ok(policy.includes('@capacitor/cli 9.2.1 -> xcode 4.0.0'));
assert.ok(policy.includes('kein')&&policy.includes('inkompatibles UUID-Override'));
assert.equal(branch.target,'mid-stable');
if(versionAtLeast(pkg.version,'0.9.76.20')){
 assert.ok(branch.requiredChecks?.includes('MID / release-candidate-quality'));
 assert.equal(branch.releaseWorkflowBypassRequired,false);
 assert.equal(branch.blockForcePush,true);
}else{
 assert.ok(branch.requiredChecks?.includes('MID CI verify'));
 assert.equal(branch.releaseWorkflowBypassRequired,true);
}
assert.equal(branch.releaseEvidenceStatus,'MID / stable-release-quality');
for(const key of ['requiredRegressionTests','regressionTests','requiredFiles','protectedFiles'])assert.ok(baseline[key]?.includes(test),`${test} fehlt in ${key}.`);
assert.ok(implementation.includes('MapLibre GL JS 6.7.0')&&implementation.includes('uuid@7.0.3')&&implementation.includes('Branch-Schutz'));
console.log(`MID v${pkg.version}: MapLibre 6.23.1, UUID-freier CLI/Xcode-Graph und Stable-Branch-Schutzvorlage geprüft.`);
