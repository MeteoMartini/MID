import {createHash} from 'node:crypto';
import {regressionSuite} from './regression-suite.mjs';

export const REGRESSION_HEAVY_SHARDS=Object.freeze({
 'heavy-browser-state':Object.freeze(['test-favorite-selection-browser-0985189.mjs','test-forecast-display-persistence-0985166.mjs','test-fourteen-css-lazy-0985339.mjs','test-ensemble-plot-browser-0952.mjs']),
 'heavy-native-map':Object.freeze(['test-adaptive-native-maps-0985141.mjs']),
 // INCA is a map-domain regression: keep every existing measured Core shard assignment intact.
 'heavy-unified-map':Object.freeze(['test-unified-map-layers-0985167.mjs','test-geosphere-inca-nowcast.mjs']),
 'heavy-mountain-visual':Object.freeze(['test-mountain-visual-acceptance-18213.mjs']),
});

export const REGRESSION_SHARD_NAMES=Object.freeze(['core',...Object.keys(REGRESSION_HEAVY_SHARDS)]);
// Core jobs use separate checkouts. Keep the complete `core` alias for local
// developer verification; only the CI source gate uses these disjoint subsets.
export const REGRESSION_CORE_SUBSHARDS=Object.freeze(['core-1/4','core-2/4','core-3/4','core-4/4']);
/**
 * Every Core test keeps its job when other tests are added or removed. The former
 * assignment by list position moved hundreds of tests when v0.9.85.683 retired seven:
 * core-4/4 then reached its 780 s cap (Source 51727775611/1) while core-3/4 took ~240 s.
 * The slowest tests have a measured place (medians of 16 complete Source and Installer runs, 30-31 Dec 2026);
 * all others follow a stable hash of their own name. Nothing is omitted or shortened.
 */
export const REGRESSION_CORE_PLACES=Object.freeze({
 'test-favorites-profile-0985242.mjs':'core-1/4',
 'test-widget-location-header-0985192.mjs':'core-1/4',
 'test-current-skybar-canonical-0985230.mjs':'core-1/4',
 'test-regression-parallel-execution-0985168.mjs':'core-1/4',
 'test-maintenance-safe-loading-0985168.mjs':'core-1/4',
 'test-popover-regression.mjs':'core-2/4',
 'test-seven-day-ecmwf-hourly-09781.mjs':'core-2/4',
 'test-widget-curve-label-spacing-0985191.mjs':'core-2/4',
 'test-c23-cloud-missing-0985206.mjs':'core-2/4',
 'test-location-intelligence-0985240.mjs':'core-2/4',
 'test-compact-profile-location-0985235.mjs':'core-3/4',
 'test-module-css-consolidation-0985170.mjs':'core-3/4',
 'test-forecast-horizon-quantiles-0985189.mjs':'core-3/4',
 'test-search-browser-startup-0985365.mjs':'core-3/4',
 'test-forecast-archive-range-0985244.mjs':'core-3/4',
 'test-ruc-independent-data.mjs':'core-3/4',
 'test-local-site-profile-apple-widgets-0870.mjs':'core-4/4', // fixed: the A/B Swift host admits only this job
 'test-forecast-design-visibility-0985415.mjs':'core-4/4',
 'test-build-parity-0985377.mjs':'core-4/4',
 'test-map-scalar-annotations-0985316.mjs':'core-4/4',
 'test-c21-current-weather-0985197.mjs':'core-4/4',
 'test-skybar-quarter-consistency-0985152.mjs':'core-4/4',
 'test-update-recovery-0985223.mjs':'core-4/4',
});
export function regressionCoreShard(name){
 return REGRESSION_CORE_PLACES[name]??REGRESSION_CORE_SUBSHARDS[createHash('sha256').update(name).digest().readUInt32BE(0)%REGRESSION_CORE_SUBSHARDS.length];
}
export function regressionCoreSubshards(core){
 const stale=Object.keys(REGRESSION_CORE_PLACES).filter(name=>!core.includes(name));
 if(stale.length)throw new Error('Core places reference unknown tests: '+stale.join(', '));
 const parts=Object.fromEntries(REGRESSION_CORE_SUBSHARDS.map(name=>[name,[]]));
 for(const name of core)parts[regressionCoreShard(name)].push(name);
 for(const name of REGRESSION_CORE_SUBSHARDS)parts[name].sort();
 const assigned=REGRESSION_CORE_SUBSHARDS.flatMap(name=>parts[name]);
 if(assigned.length!==core.length||new Set(assigned).size!==core.length||core.some(name=>!assigned.includes(name)))throw new Error('Core subshards do not cover every required regression exactly once.');
 return parts;
}

export async function regressionShardPlan(root){
 const tests=await regressionSuite(root);
 const testSet=new Set(tests),heavyNames=Object.values(REGRESSION_HEAVY_SHARDS).flat();
 const unknown=heavyNames.filter(name=>!testSet.has(name));
 if(unknown.length)throw new Error('Heavy regression shard references unknown tests: '+unknown.join(', '));
 const duplicates=heavyNames.filter((name,index)=>heavyNames.indexOf(name)!==index);
 if(duplicates.length)throw new Error('Regression tests assigned to multiple heavy shards: '+[...new Set(duplicates)].join(', '));
 const heavySet=new Set(heavyNames),shards={core:tests.filter(name=>!heavySet.has(name))};
 for(const [name,members] of Object.entries(REGRESSION_HEAVY_SHARDS))shards[name]=[...members];
 const assigned=REGRESSION_SHARD_NAMES.flatMap(name=>shards[name]??[]),assignedSet=new Set(assigned);
 const missing=tests.filter(name=>!assignedSet.has(name)),extra=assigned.filter(name=>!testSet.has(name));
 if(assigned.length!==tests.length||assignedSet.size!==tests.length||missing.length||extra.length){
  throw new Error('Regression shard plan is not a lossless one-to-one partition (missing: '+missing.join(', ')+', extra: '+extra.join(', ')+').');
 }
 return{tests,shards};
}

export async function regressionShard(root,name){
 const plan=await regressionShardPlan(root);
 if(name==='all'||!name)return plan.tests;
 if(REGRESSION_CORE_SUBSHARDS.includes(name))return regressionCoreSubshards(plan.shards.core)[name];
 if(!REGRESSION_SHARD_NAMES.includes(name))throw new Error('Unknown MID regression shard: '+name);
 return plan.shards[name];
}
