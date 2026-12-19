import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const versionAtLeast=(value,target)=>{const a=String(value).split('.').map(Number),b=String(target).split('.').map(Number);for(let i=0;i<Math.max(a.length,b.length);i++){if((a[i]||0)!==(b[i]||0))return(a[i]||0)>(b[i]||0)}return true};

const [app,pollen,pollenCss,visual,lockRaw,canonicalWorkflow,activeWorkflow,workflowSync,policy,pkgRaw,baselineRaw]=await Promise.all([
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/PollenForecast.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/midPollen.css',import.meta.url),'utf8'),
 readFile(new URL('./test-mountain-visual-acceptance-18213.mjs',import.meta.url),'utf8'),
 readFile(new URL('../package-lock.json',import.meta.url),'utf8'),
 readFile(new URL('../ci/github/workflows/mid-ruc-preprocess.yml',import.meta.url),'utf8'),
 readFile(new URL('../.github/workflows/mid-ruc-preprocess.yml',import.meta.url),'utf8'),
 readFile(new URL('./sync-github-workflows.mjs',import.meta.url),'utf8'),
 readFile(new URL('../MID_DEPENDENCY_UPGRADE_POLICY.md',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);

assert.ok(app.includes('settings-health-weather')&&app.includes('<span>Gesundheitswetter</span>'),'Pollen muss als eigene Gesundheitswetter-Sektion unter Inhalte & Navigation erscheinen.');
assert.ok(app.includes('pollenDisplaySettings.showPollenForecast'),'Der bestehende optionale Pollen-Schalter muss erhalten bleiben.');
assert.ok(pollen.includes('rankedTodayEntries')&&pollen.includes('.sort((a,b)=>b.severity-a.severity'),'Aktive Pollen müssen in der kompakten Ansicht nach vorhandener Belastungsstufe priorisiert werden.');
assert.ok(pollen.includes("todayStatus=!todayAvailable?'DWD-Aktualisierung ausstehend':strongestToday?")&&pollen.includes("todayHasMissing?'DWD-Angaben unvollständig':'keine Belastung'")&&pollen.includes("todayHasMissing?-1:0"),'Nur vollständige DWD-Daten erlauben eine Nullbelastung; Missing bleibt sichtbar.');
assert.ok(pollen.includes("if(raw==='-1')return-1;")&&pollen.includes('return-1;'),'Unbekannte Pollenwerte dürfen nicht über Worker-Fallback zu Null werden.');
assert.ok(pollen.includes('pollenLabel(strongestToday.entry)'),'Die kompakten DWD-Aktivwerte brauchen weiterhin ihre ursprüngliche Belastungsbeschriftung.');
assert.ok(pollen.includes('pollenForecastDetailStatus(relevantTypes.length,primaryTypes.length,forecastHasMissing)'),'Der 3-Tage-Kopf darf einen fehlenden DWD-Typ nicht verdecken.');
for(const token of ['aria-expanded={expanded}','aria-controls={detailId}','Pollenflug-Vorhersage ab heute','DWD · Produktstand'] )assert.ok(pollen.includes(token),'Pollen-Disclosure/Quelle fehlt: '+token);
assert.ok(pollenCss.includes('.pollen-disclosure')&&pollenCss.includes('min-height:44px'),'Pollen-Disclosure muss ein belastbares Touchziel besitzen.');
for(const level of ['keine','schwach','mäßig','stark'])assert.ok(pollen.includes(level),'DWD-Belastungsbegriff fehlt: '+level);

assert.ok(!app.includes('return`Eintrittswahrscheinlichkeit ${text}`'),'Externe Warnwahrscheinlichkeit darf nicht ungeprüft ausgegeben werden.');
assert.ok(app.includes("'unlikely':'unwahrscheinlich'")&&app.includes("'very likely':'sehr wahrscheinlich'"),'Qualitative Warnwahrscheinlichkeiten müssen allowlist-basiert normalisiert werden.');
assert.ok(visual.includes('Runtime.callFunctionOn')&&visual.includes("arguments:args.map(value=>({value}))"),'Browsertest muss dynamische Werte als strukturierte CDP-Argumente übergeben.');
assert.ok(visual.includes("'--remote-debugging-port=0'")&&visual.includes("'--remote-debugging-address=127.0.0.1'")&&visual.includes("path.join(profile,'DevToolsActivePort')")&&visual.includes('localCdpEndpoint(endpoint.info.webSocketDebuggerUrl,endpoint.port)'),'Chromium muss seine eigene Portbindung veröffentlichen; nur der tatsächlich gestartete Loopback-Browser darf Ziel sein.');
assert.ok(visual.includes('browserStartDiagnostics(chrome)')&&visual.includes('startup.assertRunning()')&&!visual.includes('reserveLoopbackPort')&&!visual.includes('createServer'),'Browserstart muss Exit-/Spawn-/Stderr-Diagnosen liefern und die anfällige Port-Vorreservierung vermeiden.');
const {localCdpEndpoint}=await import('./local-cdp-endpoint.mjs');
assert.equal(localCdpEndpoint('ws://127.0.0.1:9234/devtools/browser/abc123',9234),'ws://127.0.0.1:9234/devtools/browser/abc123','Nur gestarteter Loopback-Browser mit passendem Port darf CDP-Verbindung erlauben.');
for(const target of [
 'ws://example.org:9234/devtools/browser/abc123',
 'ws://localhost:9234/devtools/browser/abc123',
 'ws://127.0.0.1.evil.example:9234/devtools/browser/abc123',
 'ws://127.0.0.1:9235/devtools/browser/abc123',
 'ws://name:pass@127.0.0.1:9234/devtools/browser/abc123',
 'ws://127.0.0.1:9234/devtools/page/abc123',
 'ws://127.0.0.1:9234/devtools/browser/abc123?remote=1',
 'wss://127.0.0.1:9234/devtools/browser/abc123'
])assert.throws(()=>localCdpEndpoint(target,9234),/CDP endpoint must be the launched loopback browser/,'Unvertrauenswürdige CDP-Metadaten müssen abgelehnt werden: '+target);
for(const port of [0,-1,65536,9234.5,NaN,Infinity])assert.throws(()=>localCdpEndpoint('ws://127.0.0.1:9234/devtools/browser/abc123',port),/CDP endpoint must be the launched loopback browser/,'Ungültige CDP-Ports dürfen nicht zugelassen werden: '+port);
assert.ok(!visual.includes('document.querySelector(${JSON.stringify(selector)})'),'Selektoren dürfen nicht in Seitencode interpoliert werden.');

const lock=JSON.parse(lockRaw),brace=lock.packages?.['node_modules/brace-expansion'];
assert.equal(brace?.version,'5.0.12');
assert.match(brace?.resolved||'',/brace-expansion-5\.0\.12\.tgz$/);
const actionPin='actions/download-artifact@9000827ccba6bdab643e8b6fd33ac0654aef8333 # v8.0.2';
assert.ok(canonicalWorkflow.includes(actionPin),'Kanonischer RUC-Workflow muss download-artifact v8.0.2 SHA-gepinnt verwenden.');
assert.equal(activeWorkflow,canonicalWorkflow,'Aktiver und kanonischer RUC-Workflow müssen identisch bleiben.');

// All ten active/canonical pairs keep exact upstream pin and source identity.
for(const name of ["build-parity-qualification.yml","widget-export.yml","mid-d2-ruc-three-run-qa.yml","mid-d2-ruc-archive-qa.yml","install-mid.yml","mid-ruc-preprocess.yml","mid-d2-ruc-site-union-qa.yml","mid-ruc-fast-real-pilot.yml","mid-ruc-joint-site-real-pilot.yml","mid-d2-ruc-full-admission-qa.yml"]){
 const source=await readFile(new URL('../ci/github/workflows/'+name,import.meta.url),'utf8');
 const active=await readFile(new URL('../.github/workflows/'+name,import.meta.url),'utf8');
 assert.equal(source,active,'Canonical and active workflows diverge: '+name);
 assert.ok(source.includes(actionPin),'Verified v8.0.2 download-artifact SHA missing: '+name);
 assert.ok(!source.includes('download-artifact@3e5f45b2cfb9172054b4087a40e8e0b5a5461e7c'),'Obsolete v8.0.1 pin returned: '+name);
}
// The real Fast archive must be re-read through the authenticated run API.
// A PR runtime name lookup failed after a successful original upload; retain
// both the server digest and the independent original-byte comparison.
const joint=await readFile(new URL('../ci/github/workflows/mid-ruc-joint-site-real-pilot.yml',import.meta.url),'utf8');
function verifyOriginalFastArchiveReadback(joint){
 const markers=[
  '      - name: Physically archive authentic 4 original fast BIN objects',
  '      - name: Re-download real fast artifact with strict digest',
  '      - name: Independently read back same exact Fast bytes',
  '      - name: Read-only 100% reversible native Fast'
 ];
 const offsets=markers.map(marker=>joint.indexOf(marker));
 assert.ok(offsets.every((offset,i)=>offset>=0&&joint.indexOf(markers[i],offset+markers[i].length)===-1),'MID_FAST_ARCHIVE_STEP_MARKERS');
 assert.ok(offsets.every((offset,i)=>i===0||offset>offsets[i-1]),'MID_FAST_ARCHIVE_STEP_ORDER');
 const upload=joint.slice(offsets[0],offsets[1]),download=joint.slice(offsets[1],offsets[2]),consumer=joint.slice(offsets[2],offsets[3]);
 assert.match(joint,/permissions:\n  contents: read\n  actions: read\n/);
 for(const step of [upload,download,consumer])assert.doesNotMatch(step,/(?:\n        (?:if|continue-on-error):|- continue-on-error:)/,'MID_FAST_ARCHIVE_SKIP_MODIFIER');
 assert.match(upload,/id: fast_archive\n/);
 assert.match(upload,/path: \|\n            native-shadow\/\n            original-fast-readback\.json\n/);
 assert.match(upload,/if-no-files-found: error/);
 assert.match(download,/artifact-ids: \$\{\{ steps\.fast_archive\.outputs\.artifact-id \}\}/);
 assert.match(download,/github-token: \$\{\{ github\.token \}\}/);
 assert.match(download,/run-id: \$\{\{ github\.run_id \}\}/);
 assert.match(download,/path: archived-fast\n          digest-mismatch: error/);
 assert.doesNotMatch(download,/\n          (?:name|pattern):|digest-mismatch: (?:warn|ignore|info)/);
 assert.match(consumer,/^          python tools\/ruc\/ruc_fast_consumer_shadow\.py --shadow archived-fast\/native-shadow --output downloaded-fast-readback\.json\r?$/m,'MID_FAST_ARCHIVE_CONSUMER');
 assert.match(consumer,/^          cmp original-fast-readback\.json downloaded-fast-readback\.json\r?$/m,'MID_FAST_ARCHIVE_COMPARE');
}
verifyOriginalFastArchiveReadback(joint);
for(const [mutant,reason] of [
 [joint.replace('      - name: Read-only 100% reversible native Fast','      - name: Removed native step'),/MID_FAST_ARCHIVE_STEP_MARKERS/],
 [joint.replace('          cmp original-fast-readback.json downloaded-fast-readback.json','          cmp original-fast-readback.json downloaded-fast-readback.json || true'),/MID_FAST_ARCHIVE_COMPARE/],
 [joint.replace('      - name: Independently read back same exact Fast bytes\n','      - name: Independently read back same exact Fast bytes\n        continue-on-error: true\n'),/MID_FAST_ARCHIVE_SKIP_MODIFIER/],
 [joint.replace('      - name: Independently read back same exact Fast bytes\n','      - name: Independently read back same exact Fast bytes\n        if: false\n'),/MID_FAST_ARCHIVE_SKIP_MODIFIER/],
 [joint.replace('      - name: Physically archive authentic 4 original fast BIN objects','      - name: Missing archive step'),/MID_FAST_ARCHIVE_STEP_MARKERS/]
])assert.throws(()=>verifyOriginalFastArchiveReadback(mutant),reason);
const patch=await readFile(new URL('../workflow-patches/install-mid.yml',import.meta.url),'utf8');
assert.ok(patch.includes(actionPin),'Installer patch must have the same pinned action');

assert.ok(workflowSync.includes("DOWNLOAD_ARTIFACT_V8_SHA='9000827ccba6bdab643e8b6fd33ac0654aef8333'"),'Expliziter Workflow-Sync muss download-artifact v8 dauerhaft pinnen.');
assert.ok(policy.includes('Wartungsreview 30.09.2026 · v0.9.85.128'));
const pkg=JSON.parse(pkgRaw),baseline=JSON.parse(baselineRaw);
assert.ok(versionAtLeast(pkg.version,'0.9.85.128'),'v0.9.85.128-Sicherheitsvertrag muss vorwärtskompatibel bleiben.');
assert.equal(baseline.releaseVersion,pkg.version);
assert.equal(baseline.version,pkg.version);
console.log(`MID v${pkg.version}: Screenshot-/Security-Nachgang und Gesundheitswetter ab v0.9.85.128 geschützt.`);
