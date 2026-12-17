import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {versionAtLeast} from './version-regression-helper.mjs';
const read=path=>readFile(new URL(`../${path}`,import.meta.url),'utf8');
const [pkgRaw,lockRaw,baselineRaw,policy,codeRevision,syncSource]=await Promise.all([read('package.json'),read('package-lock.json'),read('MID_BASELINE.json'),read('MID_DEPENDENCY_UPGRADE_POLICY.md'),read('ci/github/workflows/install-mid.yml'),read('scripts/sync-github-workflows.mjs')]);
const pkg=JSON.parse(pkgRaw),lock=JSON.parse(lockRaw),baseline=JSON.parse(baselineRaw),test='scripts/test-dependency-actions-maintenance-096673.mjs';
assert.ok(versionAtLeast(pkg.version,'0.9.67.3'));assert.equal(baseline.releaseVersion,pkg.version);
assert.equal(pkg.dependencies?.['lucide-react'],'^1.87.0');assert.equal(lock.packages?.['node_modules/lucide-react']?.version,'1.87.0');assert.equal(pkg.dependencies?.['maplibre-gl'],'6.20.0');assert.equal(lock.packages?.['node_modules/maplibre-gl']?.version,'6.20.0');
for(const [name,value] of [['react','19.3.1'],['react-dom','19.3.1'],['react-is','19.3.1']])assert.equal(pkg.dependencies?.[name],value);
assert.equal(pkg.devDependencies?.typescript,'7.0.2');assert.equal(pkg.devDependencies?.vite,'8.4.1');assert.equal(pkg.devDependencies?.['@vitejs/plugin-react'],'6.3.1');assert.equal(pkg.devDependencies?.esbuild,'0.28.2');
const codeql='819595899d1cfe1cc8699600736abce75d59edb3',upload='cf430e030ddbb5b0abf93d22962f4752f3646cd9',checkout='3d3c42e5aac5ba805825da76410c181273ba90b1',setup='8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce',python='6d4fd22b20465ccc0f7354476588e8df7c9ca0e0',deployPages='368f82528645a54fb793d4d04e342629a3f51346';
for(const token of [`CHECKOUT_V7_SHA='${checkout}'`,`SETUP_NODE_V7_SHA='${setup}'`,`SETUP_PYTHON_V7_SHA='${python}'`,`CODEQL_V4_SHA='${codeql}'`,`UPLOAD_ARTIFACT_V7_SHA='${upload}'`,`DEPLOY_PAGES_V5_SHA='${deployPages}'`])assert.ok(syncSource.includes(token),`Workflow-Sync fehlt: ${token}`);
assert.ok(syncSource.includes('github/codeql-action/${action}@${CODEQL_V4_SHA} # v4.39.6'));assert.ok(codeRevision.includes("--exclude='.github/'"));assert.ok(codeRevision.includes("git add -A -- . ':(exclude).github/**'"));
for(const key of ['requiredRegressionTests','regressionTests','requiredFiles','protectedFiles'])assert.ok(baseline[key]?.includes(test),`${test} fehlt in ${key}.`);
for(const token of ['Lucide React: 1.87.0','MapLibre GL JS: 6.20.0','CodeQL: 4.39.6','deploy-pages 5.0.1','setup-node 7.2.0','setup-python 7.1.0','upload-artifact 7.0.2'])assert.ok(policy.includes(token),`Dependency-Policy fehlt: ${token}`);
console.log(`MID v${pkg.version}: Dependency- und Actions-Verträge sind auf dem aktuellen migrationsfähigen Stable-Stand synchron.`);

await import('../tools/ci/tar-capacitor-compatibility.test.mjs');

await import('../tools/ci/postcss-parser-compatibility.test.mjs');
