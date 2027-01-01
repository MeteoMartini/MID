import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';

const read=path=>readFile(new URL(`../${path}`,import.meta.url),'utf8');
const [fetcher,builder,pack,worker,sourceWorker,weather,fusion,shortTerm,pkgRaw,baselineRaw]=await Promise.all([
 read('tools/ruc/fetch_and_build_ruc.py'),
 read('tools/ruc/build_ruc_bundle.py'),
 read('tools/ruc/ruc_pack.py'),
 read('worker.js'),
 read('worker-src/00-core-observations.js'),
 read('src/weather.ts'),
 read('src/forecastFusion.ts'),
 read('src/ShortTermForecast.tsx'),
 read('package.json'),
 read('MID_BASELINE.json')
]);
const pkg=JSON.parse(pkgRaw),baseline=JSON.parse(baselineRaw),self='scripts/test-mid-18-2-1-ruc-native-cadence-098573.mjs';

// The P3 bounded optional prefetch preserves the same per-field native stages
// while moving repeated serial directory loops into a verified parameter table.
for(const token of [
 "RAPID_STATE_OPTIONAL_15=('VIS','CEILING')",
 "(param,'rapid-state','rapid15','rapid-state')",
 "stage/subdir/param",
 "stage_optional_parameters(run,stage,hours)",
 "max_download_workers=per_field_limit"
])assert.ok(fetcher.includes(token),`RUC native-state discovery missing: ${token}`);
const safety=spawnSync(process.env.PYTHON||'python3',['-m','unittest','-q','test_optional_stage_parallel.py','test_ruc_p3_ab_qualification.py'],{
 cwd:new URL('../tools/ruc/',import.meta.url),encoding:'utf8'
});
assert.equal(safety.status,0,`Bounded optional staging / P3 paired receipt runtime regressions failed: ${safety.stdout}\n${safety.stderr}`);
assert.ok(fetcher.includes("mode='rapid-precip' if param=='TOT_PREC' else 'rapid15'"),'Native precipitation/convection cadence contract regressed.');
assert.ok(pack.includes('RAPID_STATE_15_FIELDS')&&pack.includes("FieldSpec('visibility', 'm', 10.0)")&&pack.includes("FieldSpec('ceiling', 'm', 1.0)"),'15-minute state packing contract incomplete.');
for(const token of ["RAPID_STATE_PARAM_MAP","rapid-state-15m.bin","rapid['state15']","rapid_state_specs=tuple","np.hypot(u15,v15)*1.94384449"])assert.ok(builder.includes(token),`Adaptive rapid-state bundle missing: ${token}`);
assert.ok(builder.includes("if rapid_state_specs:")&&builder.includes("spec.name in rapid_state_fields"),'Only actually complete native fields may be published.');
assert.ok(builder.includes("rapid_state_fields,_=collect_optional_fields"),'Native state builder must remain field-adaptive.');
assert.ok(worker.includes("state=rapid.state15||{}")&&worker.includes("nativeVisibilitySeconds:Number.isFinite(visibility)?900:undefined")&&worker.includes("nativeCeilingSeconds:Number.isFinite(ceiling)?900:undefined"),'Worker must expose only field-specific native 15-minute state provenance.');
assert.ok(worker.includes("['rapidState15',meta?.rapid?.state15]"),'RUC health must report native state product.');
assert.equal(worker.includes("state=rapid.state15||{}"),sourceWorker.includes("state=rapid.state15||{}"),'Worker bundle/source RUC state path diverged.');
assert.ok(weather.includes('temperature?:number;humidity?:number;dewPoint?:number;pressure?:number;wind?:number;gust?:number;direction?:number;cloud?:number;lowCloud?:number;midCloud?:number;highCloud?:number;visibility?:number;ceiling?:number;'),'Minute15 must be able to carry native state values.');
assert.ok(fusion.includes('nativeVisibilitySeconds?:number')&&fusion.includes('nativeCeilingSeconds?:number')&&fusion.includes('visibilityWeight=')&&fusion.includes('ceilingWeight=')&&fusion.includes('stateVisibility=visibilityWeight?rapidStateBlend')&&fusion.includes('stateCeiling=ceilingWeight?rapidStateBlend')&&fusion.includes('nativeVisibilitySeconds:visibilityWeight?900:row.nativeVisibilitySeconds')&&fusion.includes('nativeCeilingSeconds:ceilingWeight?900:row.nativeCeilingSeconds'),'Forecast finalization must consume only field-specific native 15-minute visibility/ceiling without pretending absent fields exist.');
assert.ok(shortTerm.includes('stateVisibility=quarterVisibility(quarter,base.visibility)')&&shortTerm.includes('quarter.visibility===undefined&&quarter.nativeVisibilitySeconds===undefined')&&shortTerm.includes('return actualWithin(value,0,Infinity)?value:Number.NaN;')&&shortTerm.includes('stateCeiling=finite(quarter?.ceiling)??base.ceiling'),'90-minute forecast must use native 15-minute visibility/ceiling when available; missing native visibility stays unknown, only unsupported optional visibility allows hourly fallback.');
assert.equal(baseline.releaseVersion,pkg.version);
for(const key of ['requiredTests','regressionTests'])assert.ok(baseline[key]?.includes(self),`${self} missing in ${key}`);

console.log(`MID v${pkg.version}: parameter-native RUC cadence protected: 5 min precipitation, 15 min visibility/ceiling + convection/phase, hourly fallback for slower state fields.`);
