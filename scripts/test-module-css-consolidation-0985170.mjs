import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gzipSync,gunzipSync,brotliCompressSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import ts from 'typescript-strada';
import postcss from 'postcss';
import {execFileSync} from 'node:child_process';
import {activeCssSources,loadCssCascade,consolidateCssCascade,cssCascadeFingerprint,renderConsolidatedCss,parseCssOutput} from './lib/cssCascade.mjs';
const root=new URL('../',import.meta.url),read=file=>readFileSync(new URL(file,root),'utf8');
const baseline=JSON.parse(read('scripts/fixtures/module-css-baseline-0985170.json'));
const appSource=read('src/App.tsx');
assert.ok(appSource.includes("const LazyPollenForecast=lazy(()=>import('./PollenForecast')"),'Optional Pollen CSS must keep the React lazy-loaded component boundary');
const hasStaticPollenImport=source=>{
 const ast=ts.createSourceFile('App.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 return ast.statements.some(node=>(ts.isImportDeclaration(node)||ts.isExportDeclaration(node))&&
  typeof node.moduleSpecifier?.text==='string'&&
  /^\.\/PollenForecast(?:\.tsx?)?$/.test(node.moduleSpecifier.text));
};
for(const bad of [
 "import './PollenForecast';",
 'import {PollenForecast} from "./PollenForecast";',
 "import type {PollenForecast} from './PollenForecast.tsx';",
 "export {PollenForecast} from './PollenForecast';",
 "export * from './PollenForecast.tsx';",
 "import {\n PollenForecast\n} from './PollenForecast'",
]) assert.ok(hasStaticPollenImport(bad),'Regression: static multiline pollen imports must be rejected');
assert.ok(!hasStaticPollenImport("const LazyPollenForecast=lazy(()=>import('./PollenForecast'))"),'React lazy import remains permitted');
assert.ok(!hasStaticPollenImport(appSource),'Static PollenForecast import would reintroduce eager CSS loading');
// The optional module may only be dynamically imported by its React.lazy callback.
// A second top-level import() would eagerly load the module and CSS.
const hasEagerPollenDynamicImport=source=>{
 const ast=ts.createSourceFile('App.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 let eager=false;
 const visit=node=>{
  if(ts.isCallExpression(node)&&node.expression.kind===ts.SyntaxKind.ImportKeyword&&
     node.arguments.length===1&&ts.isStringLiteralLike(node.arguments[0])&&
     /^\.\/PollenForecast(?:\.tsx?)?$/.test(node.arguments[0].text)){
   const isLazyCallback=callback=>{
    const caller=callback.parent;
    return ts.isCallExpression(caller)&&ts.isIdentifier(caller.expression)&&
     caller.expression.text==='lazy'&&caller.arguments[0]===callback;
   };
   const parent=node.parent;
   const direct=ts.isArrowFunction(parent)&&parent.body===node&&isLazyCallback(parent);
   // Production uses lazy(()=>import('./PollenForecast').then(module=>...)).
   // Permit precisely that deferred wrapper; reject stray eager import() calls.
   const deferredThen=ts.isPropertyAccessExpression(parent)&&parent.expression===node&&
    parent.name.text==='then'&&ts.isCallExpression(parent.parent)&&
    parent.parent.expression===parent&&ts.isArrowFunction(parent.parent.parent)&&
    parent.parent.parent.body===parent.parent&&isLazyCallback(parent.parent.parent);
   if(!direct&&!deferredThen)eager=true;
  }
  ts.forEachChild(node,visit);
 };
 visit(ast);return eager;
};
for(const bad of [
 "import('./PollenForecast')",
 "void import('./PollenForecast')",
 "const eager=import('./PollenForecast')",
 "const LazyPollenForecast=lazy(()=>import('./PollenForecast')); import('./PollenForecast')",
 "const LazyPollenForecast=lazy(()=>Promise.resolve().then(()=>import('./PollenForecast')))",
])assert.ok(hasEagerPollenDynamicImport(bad),'Top-level dynamic pollen import must be rejected');
assert.ok(!hasEagerPollenDynamicImport("const LazyPollenForecast=lazy(()=>import('./PollenForecast'))"),'React.lazy callback remains accepted');
assert.ok(!hasEagerPollenDynamicImport("const LazyPollenForecast=lazy(()=>import('./PollenForecast').then(module=>({default:module.PollenForecast})))"),'React.lazy with deferred then() module export remains accepted');
assert.ok(!hasEagerPollenDynamicImport(appSource),'Eager dynamic pollen import would defeat CSS lazy loading');

// .588 reviewed meteorological contract update. Pin both COMPLETE Git blobs and
// reverse only the exact independently reviewed hunks in the historical comparison.
// This restores removed legacy functions ONLY for the immutable .187 comparison;
// production code, CSS cascade, browser checks and the new runtime evidence tests
// remain on the actual candidate, never on this historical copy.
function historicalMountainZoneSource(file,source){
 if(file!=='src/MountainWeather.tsx')return source;
 const delta=JSON.parse(read('scripts/fixtures/mountain-zone-reviewed-delta-0985588.json'));
 const blobSha=value=>createHash('sha1').update('blob '+Buffer.byteLength(value)+String.fromCharCode(0)).update(value).digest('hex');
 assert.equal(delta.schema,1);
 assert.equal(delta.source,file);
 assert.equal(delta.beforeSha,'1037194e77277140e8f70601ac1c0ac9fe876993');
 assert.equal(delta.afterSha,'711162774f813e17f32302ede0304eccd63b9fd3');
 assert.equal(delta.helperPath,'src/mountainZoneEvidence.ts');
 assert.equal(delta.helperSha,'a224a25ddc723b83a640e0a8370f2dd051dc7362');
 // Measured snow report replaces the one-line snow summary (#510): exact hunks, inverted first and
 // only on this historical comparison copy. Hourly, daily and risk calculations are unchanged.
 // #1488 interval coverage and comparison layout: immutable predecessor reconstruction.
 assert.equal(blobSha(source),'efc37a33e55c4dbe238fb70674372a3a774b05b1','Mountain interval comparison full source drift');
 const intervalComparisonEdits=[{"before":"","after":"  const regionalAmounts=comparison?([['Temperatur','temperature_2m'],['Wind','wind_speed_10m'],['Niederschlagsmenge','precipitation']] as const).filter(([,key])=>comparison.counts[key]>0).map(([label,key])=>`${label} ${comparison.counts[key]}/${comparison.hours} Std.`):[];\n"},{"before":"  </div>{regional&&comparison&&Object.values(comparison.counts).some(count=>count>0)&&<details className=\"mountain-seven-day-note\">\n   <summary>Modellvergleich · {regional.label}{comparison.wind?` · Vergleichsböe bis ${wind(Math.max(comparison.wind.bestMatchMaxKt,comparison.wind.regionalMaxKt),unit)}`:''}</summary>\n   <p>Regionalwerte in {([['Temperatur/Feuchte','temperature_2m'],['Wind','wind_speed_10m'],['Niederschlag/Wetter','precipitation'],['Schneehöhe','snow_depth']] as const).filter(([,key])=>comparison.counts[key]>0).map(([label,key])=>`${label} ${comparison.counts[key]}/${comparison.hours} Std.`).join(' · ')}. Übrige Felder bzw. Stunden: Basisprognose.</p>\n","after":"  </div>{regional&&comparison&&regionalAmounts.length>0&&<details className=\"mountain-seven-day-note mountain-model-comparison\">\n   <summary><span>Modellvergleich · {regional.label}</span>{comparison.wind&&<span>Böenvergleich · {comparison.wind.hours}/{comparison.hours} Std. · bis {wind(Math.max(comparison.wind.bestMatchMaxKt,comparison.wind.regionalMaxKt),unit)}</span>}</summary>\n   <p>Regionalwerte: {regionalAmounts.join(' · ')}. Sonstige Stunden dieser Felder: Basisprognose.</p>\n"}];
 for(const edit of [...intervalComparisonEdits].reverse()){assert.equal(source.split(edit.after).length,2,'Exact interval comparison edit must occur once');source=source.replace(edit.after,edit.before);}
 assert.equal(blobSha(source),'fdce3ac57b1bedecb9e45dfa1cdaeebadab17b8a','Interval comparison inverse must restore the exact predecessor');
 // #1488 model comparison: inverse exact source hunks only on the historical
 // comparison copy. Both complete blobs are checked; current CSS/QA is unchanged.
 assert.equal(blobSha(source),'fdce3ac57b1bedecb9e45dfa1cdaeebadab17b8a','Mountain model comparison full source drift');
 const comparisonEdits=[{"before":"import {dwdSnowfallLimit,preferredSnowfallLimit,MOUNTAIN_CLOUD_PROFILE_LEVELS,mountainCurrentValue,mountainDayAccumulation,mountainLevelLabel,mountainSeasonLabel,mountainSportsForecast,mountainTimeEpoch,type MountainConfig,type MountainLevelForecast,type MountainLevelRole,type MountainSeason,type MountainSnowLineModel,type MountainSportsForecast} from './mountainSports';\n","after":"import {dwdSnowfallLimit,preferredSnowfallLimit,MOUNTAIN_CLOUD_PROFILE_LEVELS,mountainCurrentValue,mountainDayAccumulation,mountainLevelLabel,mountainSeasonLabel,mountainSportsForecast,mountainTimeEpoch,mountainRegionalWindow,type MountainConfig,type MountainLevelForecast,type MountainLevelRole,type MountainSeason,type MountainSnowLineModel,type MountainSportsForecast} from './mountainSports';\n"},{"before":"  const rows=useMemo(()=>mountainHourlyForecastHours(level),[level]),timezone=level.weather.timezone;\n","after":"  const rows=useMemo(()=>mountainHourlyForecastHours(level),[level]),timezone=level.weather.timezone,regional=level.regionalContribution,comparison=mountainRegionalWindow(level,rows.map(row=>row.epoch));\n"},{"before":"  return <div className=\"mountain-hourly-scroll\" role=\"region\" aria-label={`Stundenprognose für ${level.name||mountainLevelLabel(level.role)}, ${Math.round(level.elevation)} m ü. NHN`} tabIndex={0}>\n","after":"  return <><div className=\"mountain-hourly-scroll\" role=\"region\" aria-label={`Stundenprognose für ${level.name||mountainLevelLabel(level.role)}, ${Math.round(level.elevation)} m ü. NHN`} tabIndex={0}>\n"},{"before":"  </div>;\n","after":"  </div>{regional&&comparison&&Object.values(comparison.counts).some(count=>count>0)&&<details className=\"mountain-seven-day-note\">\n   <summary>Modellvergleich · {regional.label}{comparison.wind?` · Vergleichsböe bis ${wind(Math.max(comparison.wind.bestMatchMaxKt,comparison.wind.regionalMaxKt),unit)}`:''}</summary>\n   <p>Regionalwerte in {([['Temperatur/Feuchte','temperature_2m'],['Wind','wind_speed_10m'],['Niederschlag/Wetter','precipitation'],['Schneehöhe','snow_depth']] as const).filter(([,key])=>comparison.counts[key]>0).map(([label,key])=>`${label} ${comparison.counts[key]}/${comparison.hours} Std.`).join(' · ')}. Übrige Felder bzw. Stunden: Basisprognose.</p>\n   {comparison.wind&&<p>Höchste Böe in {comparison.wind.hours} gemeinsamen von {comparison.hours} angezeigten Modellstunden: Best Match <b>{wind(comparison.wind.bestMatchMaxKt,unit)}</b> · {regional.label} <b>{wind(comparison.wind.regionalMaxKt,unit)}</b>. Alternative Modellwerte, keine kalibrierte Unsicherheit oder amtliche Warnung; Best Match kann dasselbe Modell enthalten.</p>}\n  </details>}</>;\n"},{"before":"   <MidDataStatus className=\"mountain-current-source\" label=\"Höhenprognose\" tone={currentClock?'fresh':'limited'} detail={<span title={`${data.source}${rapidMinutes15?.length?' · DWD ICON-D2-RUC: standortbezogenes 15-Minuten-Kurzfristsignal, nicht als getrennte Höhenreihe':''}`}>{level.regionalContribution?`Best Match · ${level.regionalContribution.label} (Teilfelder)`:'Open-Meteo Best Match'}{rapidMinutes15?.length?' · RUC ergänzend':''}{currentClock?` · Datenzeit ${currentClock} Uhr`:' · Datenzeit nicht verfügbar'}</span>}/>\n","after":"   <MidDataStatus className=\"mountain-current-source\" label=\"Höhenprognose\" tone={currentClock?'fresh':'limited'} detail={<span title={`${data.source}${rapidMinutes15?.length?' · DWD ICON-D2-RUC: standortbezogenes 15-Minuten-Kurzfristsignal, nicht als getrennte Höhenreihe':''}`}>{level.regionalContribution?.coverage?.currentFields.length?`Best Match · ${level.regionalContribution.label} (aktuelle Teilfelder)`:'Basis: Open-Meteo Best Match'}{rapidMinutes15?.length?' · RUC ergänzend':''}{currentClock?` · Datenzeit ${currentClock} Uhr`:' · Datenzeit nicht verfügbar'}</span>}/>\n"}];
 for(const edit of [...comparisonEdits].reverse()){assert.equal(source.split(edit.after).length,2,'Exact mountain comparison edit must occur once');source=source.replace(edit.after,edit.before);}
 assert.equal(blobSha(source),'daa8b0532f17472864984d56dcf5931055041d6e','Model comparison inverse must restore the exact predecessor');
 // #1488: exact meteorological source-label hunk only. The inverse is used
 // exclusively for the historical CSS comparison; the complete candidate
 // and predecessor blobs remain pinned. Actual rendering uses new source.
 const heightSourceAfter="level.regionalContribution?`Best Match · ${level.regionalContribution.label} (Teilfelder)`:'Open-Meteo Best Match";
 const heightSourceBefore="data.coreSources.find(source=>source.id!=='best_match'&&source.used)?.label??'Open-Meteo Best Match'}{data.coreSources.find(source=>source.id!=='best_match'&&source.used)?.horizonHours?` · bis +${data.coreSources.find(source=>source.id!=='best_match'&&source.used)!.horizonHours} h`:'";
 assert.equal(blobSha(source),'daa8b0532f17472864984d56dcf5931055041d6e','Mountain height source label full source drift');
 assert.equal(source.split(heightSourceAfter).length,2,'Exact height source label hunk must occur once');
 source=source.replace(heightSourceAfter,heightSourceBefore);
 assert.equal(blobSha(source),'0665f4f10b19015f8d4b16e3722a23c2189435a2','Height source label inverse must restore the exact predecessor');
 const snowPanel=JSON.parse(read('scripts/fixtures/mountain-snow-panel-reviewed-delta-20261225.json'));
 assert.equal(snowPanel.source,file);assert.equal(blobSha(source),snowPanel.afterSha,'Mountain snow panel full source drift');
 for(const edit of [...snowPanel.edits].reverse()){assert.equal(source.split(edit.after).length,2,'Exact mountain snow panel hunk must occur once');source=source.split(edit.after).join(edit.before);}
 assert.equal(blobSha(source),snowPanel.beforeSha,'Mountain snow panel inverse must restore the exact predecessor');
 // Thunder must outrank freezing precipitation (#1045, review of #1369): one exact weight on
 // top of the lazy owner markup, inverted first and only on this historical comparison copy.
 const thunderWeight="'thunder-hail'].includes(kind)?140:";
 assert.equal(blobSha(source),'ac44951c4fe90edce39a1e4033c9447745edb23f','Mountain thunder rank reviewed full source drift');
 assert.equal(source.split(thunderWeight).length,2,'Exact mountain thunder weight must occur once');
 source=source.replace(thunderWeight,"'thunder-hail'].includes(kind)?100:");
 // One lazy stylesheet owns the module since 2026-12-25: exact markup hunks, newest first,
 // inverted only on this historical comparison copy. Calculations and thresholds are unchanged.
 const owner=JSON.parse(read('scripts/fixtures/mountain-owner-reviewed-delta-20261225.json'));
 assert.equal(owner.source,file);assert.equal(blobSha(source),owner.afterSha,'Mountain owner full source drift');
 for(const edit of [...owner.edits].reverse()){assert.equal(source.split(edit.after).length,2,'Exact mountain owner hunk must occur once');source=source.split(edit.after).join(edit.before);}
 assert.equal(blobSha(source),owner.beforeSha,'Mountain owner inverse must restore the exact predecessor');
 // Design amount formatting on actual .640: inverse only on historical input.
 const aprAmountRevisions=[["import {formatVisibility,formatWeatherValue} from './weatherValueFormat';\n","import {formatVisibility,formatWeatherValue,formatWeatherAmount} from './weatherValueFormat';\n"],[" return <section className={`mountain-snowline-trend${open?' open':''}`}><button type=\"button\" className=\"mountain-snowline-summary\" onClick={()=>setOpen((value:boolean)=>!value)} aria-expanded={open}><span><small>Ensemble · Multi-Modell</small><strong>Schneefallgrenze</strong><em>{summary} · {summaryUncertainty}</em></span><span className=\"mountain-snowline-summary-meta\"><b>{modelCount} Modellfamilien</b><small>{memberCount} Member-Äquiv.</small>{open?<ChevronUp size={17}/>:<ChevronDown size={17}/>}</span></button>{open?<div className=\"mountain-snowline-content\"><header><div className=\"mountain-snowline-horizons\" role=\"group\" aria-label=\"Zeitraum Schneefallgrenze\">{([1,3,7,14] as MountainSnowLineHorizon[]).map((days:MountainSnowLineHorizon)=><button key={days} type=\"button\" className={horizon===days?'active':''} onClick={()=>{setHorizon(days);setSelectedEpoch(null)}}>{days} T</button>)}</div>{ensemble?<small>{ensemble.models.map((model:MountainSnowLineModel)=>model.label).join(' · ')}</small>:<small>Ensemble derzeit nicht verfügbar · Best-Match-Fallback</small>}</header><div className=\"mountain-snowline-precip-periods\"><b>Niederschlag</b><span>{precipPeriodLabel}</span></div>{selected?<div className=\"mountain-snowline-selected\"><b>{timeLabel(selected)}</b><span>Schneefallgrenze <strong>{Math.round(selected.median/50)*50} m</strong></span>{Number.isFinite(selected.p10)&&Number.isFinite(selected.p90)?<span>Modellspanne (Näherung) <strong>{Math.round(selected.p10/50)*50}–{Math.round(selected.p90/50)*50} m</strong></span>:<span>Modellspanne nicht verfügbar (Datenlücke)</span>}{selectedPrecip&&!selectedPrecip.active&&!Number.isFinite(selectedPrecip.amount)&&!Number.isFinite(selectedPrecip.probability)?<span className=\"precip\">Niederschlagsdaten fehlen · keine Entwarnung</span>:null}{selectedPrecip?.active?<span className=\"precip\">{selectedPrecip.resolution==='hourly'?'Niederschlag':selectedPrecip.timingResolved?'Niederschlagsfenster':'Niederschlagstag · Zeitpunkt nicht aufgelöst'} <strong>{Number.isFinite(selectedPrecip.probability)?`${Math.round(selectedPrecip.probability)} %`:'PoP fehlt'} · {Number.isFinite(selectedPrecip.amount)?formatWeatherValue(selectedPrecip.amount,'precipitation'):'Menge fehlt'} {selectedPrecip.amountUnit}</strong></span>:null}<span>{selected.modelCount} Modelle · {selected.memberEquivalent} Member</span></div>:null}<div className=\"mountain-snowline-chart\"><svg viewBox={`0 0 ${width} ${height}`} role=\"img\" aria-label={`Schneefallgrenze für ${horizon} Tage`}>{snowZone?<path d={snowZone} className=\"mountain-snowline-zone snow\"/>:null}{rainZone?<path d={rainZone} className=\"mountain-snowline-zone rain\"/>:null}{precipBands.map((band,index)=>{const spacing=visible.length>1?Math.abs(x(1)-x(0)):10,start=Math.max(left,x(band.startIndex)-spacing*.48),end=Math.min(width-right,x(band.endIndex)+spacing*.48),signal=band.signal,label=signal.resolution==='hourly'?'Niederschlag':signal.timingResolved?'Niederschlagsfenster':'Niederschlagstag · Zeitpunkt nicht aufgelöst';return <rect key={`precip-band-${band.startIndex}-${band.endIndex}-${index}`} x={start} y={top} width={Math.max(4,end-start)} height={plotHeight} rx=\"3\" className={`mountain-snowline-precip${signal.resolution==='daily'&&!signal.timingResolved?' unresolved':''}`} style={{opacity:.06+signal.strength*.12}}><title>{`${label} ${Number.isFinite(signal.probability)?`${Math.round(signal.probability)} %`:'PoP fehlt'} · ${Number.isFinite(signal.amount)?formatWeatherValue(signal.amount,'precipitation'):'Menge fehlt'} ${signal.amountUnit}`}</title></rect>})}{ticks.map((tick:number)=><g key={tick}><line x1={left} x2={width-right} y1={y(tick)} y2={y(tick)} className=\"mountain-snowline-grid\"/><text x={left-8} y={y(tick)+4} textAnchor=\"end\" className=\"mountain-snowline-axis\">{tick>=1000?`${formatDecimalFixed(tick/1000,1)} km`:`${tick} m`}</text></g>)}{levels.map((level:MountainLevelForecast)=><g key={`${level.role}-${level.elevation}`}><line x1={left} x2={width-right} y1={y(level.elevation)} y2={y(level.elevation)} className=\"mountain-snowline-level\"/><g transform={`translate(${left+8},${y(level.elevation)-18})`}><rect width=\"126\" height=\"18\" rx=\"7\" className=\"mountain-snowline-level-pill\"/><text x=\"7\" y=\"12.5\" className=\"mountain-snowline-level-label\">{level.name||mountainLevelLabel(level.role)} · {Math.round(level.elevation)} m</text></g></g>)}{outer?<path d={outer} className=\"mountain-snowline-band outer\"/>:null}{inner?<path d={inner} className=\"mountain-snowline-band inner\"/>:null}{median?<path d={median} className=\"mountain-snowline-line\"/>:null}{visible.map((point:MountainSnowLineDisplayPoint,index:number)=>{const show=horizon<=3?index%2===0:index===0||index===visible.length-1||index%Math.max(1,Math.round(24/(horizon>=7?6:3)))===0;return show?<text key={`t-${point.epoch}`} x={x(index)} y={height-20} textAnchor=\"middle\" className=\"mountain-snowline-time\">{horizon===1?formatInZone(point.epoch,timezone,{hour:'2-digit',minute:'2-digit'}):formatInZone(point.epoch,timezone,{weekday:'short',day:'2-digit'})}</text>:null})}{selectedIndex>=0?<g className=\"mountain-snowline-selection\"><line x1={x(selectedIndex)} x2={x(selectedIndex)} y1={top} y2={plotBottom}/><circle cx={x(selectedIndex)} cy={y(selected!.median)} r=\"6\"/></g>:null}<rect x={left} y={top} width={plotWidth} height={plotHeight} className=\"mountain-snowline-hit\" onPointerDown={selectAt}/></svg></div><footer><span><i className=\"snow\"/>oberhalb der Schneefallgrenze</span><span><i className=\"rain\"/>unterhalb überwiegend Regen</span>{visible.some(point=>Number.isFinite(point.p10)&&Number.isFinite(point.p90))?<span title=\"Indikatives Band aus Ensemble-Mittelwerten und Modellstreuung, keine empirischen Einzelmember-Perzentile\"><i className=\"uncertainty\"/>Modellspanne (Näherung)</span>:<span>Ensemble-Spanne nicht verfügbar</span>}<span><i className=\"precip\"/>Niederschlag erwartet · bis 72 h stündlich, danach 6-h-Fenster bzw. Tageswahrscheinlichkeit</span></footer></div>:null}</section>\n"," return <section className={`mountain-snowline-trend${open?' open':''}`}><button type=\"button\" className=\"mountain-snowline-summary\" onClick={()=>setOpen((value:boolean)=>!value)} aria-expanded={open}><span><small>Ensemble · Multi-Modell</small><strong>Schneefallgrenze</strong><em>{summary} · {summaryUncertainty}</em></span><span className=\"mountain-snowline-summary-meta\"><b>{modelCount} Modellfamilien</b><small>{memberCount} Member-Äquiv.</small>{open?<ChevronUp size={17}/>:<ChevronDown size={17}/>}</span></button>{open?<div className=\"mountain-snowline-content\"><header><div className=\"mountain-snowline-horizons\" role=\"group\" aria-label=\"Zeitraum Schneefallgrenze\">{([1,3,7,14] as MountainSnowLineHorizon[]).map((days:MountainSnowLineHorizon)=><button key={days} type=\"button\" className={horizon===days?'active':''} onClick={()=>{setHorizon(days);setSelectedEpoch(null)}}>{days} T</button>)}</div>{ensemble?<small>{ensemble.models.map((model:MountainSnowLineModel)=>model.label).join(' · ')}</small>:<small>Ensemble derzeit nicht verfügbar · Best-Match-Fallback</small>}</header><div className=\"mountain-snowline-precip-periods\"><b>Niederschlag</b><span>{precipPeriodLabel}</span></div>{selected?<div className=\"mountain-snowline-selected\"><b>{timeLabel(selected)}</b><span>Schneefallgrenze <strong>{Math.round(selected.median/50)*50} m</strong></span>{Number.isFinite(selected.p10)&&Number.isFinite(selected.p90)?<span>Modellspanne (Näherung) <strong>{Math.round(selected.p10/50)*50}–{Math.round(selected.p90/50)*50} m</strong></span>:<span>Modellspanne nicht verfügbar (Datenlücke)</span>}{selectedPrecip&&!selectedPrecip.active&&!Number.isFinite(selectedPrecip.amount)&&!Number.isFinite(selectedPrecip.probability)?<span className=\"precip\">Niederschlagsdaten fehlen · keine Entwarnung</span>:null}{selectedPrecip?.active?<span className=\"precip\">{selectedPrecip.resolution==='hourly'?'Niederschlag':selectedPrecip.timingResolved?'Niederschlagsfenster':'Niederschlagstag · Zeitpunkt nicht aufgelöst'} <strong>{Number.isFinite(selectedPrecip.probability)?`${Math.round(selectedPrecip.probability)} %`:'PoP fehlt'} · {Number.isFinite(selectedPrecip.amount)?formatWeatherValue(selectedPrecip.amount,selectedPrecip.amountUnit==='mm/h'?'precipitationRate':'precipitation'):'Menge fehlt'} {selectedPrecip.amountUnit}</strong></span>:null}<span>{selected.modelCount} Modelle · {selected.memberEquivalent} Member</span></div>:null}<div className=\"mountain-snowline-chart\"><svg viewBox={`0 0 ${width} ${height}`} role=\"img\" aria-label={`Schneefallgrenze für ${horizon} Tage`}>{snowZone?<path d={snowZone} className=\"mountain-snowline-zone snow\"/>:null}{rainZone?<path d={rainZone} className=\"mountain-snowline-zone rain\"/>:null}{precipBands.map((band,index)=>{const spacing=visible.length>1?Math.abs(x(1)-x(0)):10,start=Math.max(left,x(band.startIndex)-spacing*.48),end=Math.min(width-right,x(band.endIndex)+spacing*.48),signal=band.signal,label=signal.resolution==='hourly'?'Niederschlag':signal.timingResolved?'Niederschlagsfenster':'Niederschlagstag · Zeitpunkt nicht aufgelöst';return <rect key={`precip-band-${band.startIndex}-${band.endIndex}-${index}`} x={start} y={top} width={Math.max(4,end-start)} height={plotHeight} rx=\"3\" className={`mountain-snowline-precip${signal.resolution==='daily'&&!signal.timingResolved?' unresolved':''}`} style={{opacity:.06+signal.strength*.12}}><title>{`${label} ${Number.isFinite(signal.probability)?`${Math.round(signal.probability)} %`:'PoP fehlt'} · ${Number.isFinite(signal.amount)?formatWeatherValue(signal.amount,signal.amountUnit==='mm/h'?'precipitationRate':'precipitation'):'Menge fehlt'} ${signal.amountUnit}`}</title></rect>})}{ticks.map((tick:number)=><g key={tick}><line x1={left} x2={width-right} y1={y(tick)} y2={y(tick)} className=\"mountain-snowline-grid\"/><text x={left-8} y={y(tick)+4} textAnchor=\"end\" className=\"mountain-snowline-axis\">{tick>=1000?`${formatDecimalFixed(tick/1000,1)} km`:`${tick} m`}</text></g>)}{levels.map((level:MountainLevelForecast)=><g key={`${level.role}-${level.elevation}`}><line x1={left} x2={width-right} y1={y(level.elevation)} y2={y(level.elevation)} className=\"mountain-snowline-level\"/><g transform={`translate(${left+8},${y(level.elevation)-18})`}><rect width=\"126\" height=\"18\" rx=\"7\" className=\"mountain-snowline-level-pill\"/><text x=\"7\" y=\"12.5\" className=\"mountain-snowline-level-label\">{level.name||mountainLevelLabel(level.role)} · {Math.round(level.elevation)} m</text></g></g>)}{outer?<path d={outer} className=\"mountain-snowline-band outer\"/>:null}{inner?<path d={inner} className=\"mountain-snowline-band inner\"/>:null}{median?<path d={median} className=\"mountain-snowline-line\"/>:null}{visible.map((point:MountainSnowLineDisplayPoint,index:number)=>{const show=horizon<=3?index%2===0:index===0||index===visible.length-1||index%Math.max(1,Math.round(24/(horizon>=7?6:3)))===0;return show?<text key={`t-${point.epoch}`} x={x(index)} y={height-20} textAnchor=\"middle\" className=\"mountain-snowline-time\">{horizon===1?formatInZone(point.epoch,timezone,{hour:'2-digit',minute:'2-digit'}):formatInZone(point.epoch,timezone,{weekday:'short',day:'2-digit'})}</text>:null})}{selectedIndex>=0?<g className=\"mountain-snowline-selection\"><line x1={x(selectedIndex)} x2={x(selectedIndex)} y1={top} y2={plotBottom}/><circle cx={x(selectedIndex)} cy={y(selected!.median)} r=\"6\"/></g>:null}<rect x={left} y={top} width={plotWidth} height={plotHeight} className=\"mountain-snowline-hit\" onPointerDown={selectAt}/></svg></div><footer><span><i className=\"snow\"/>oberhalb der Schneefallgrenze</span><span><i className=\"rain\"/>unterhalb überwiegend Regen</span>{visible.some(point=>Number.isFinite(point.p10)&&Number.isFinite(point.p90))?<span title=\"Indikatives Band aus Ensemble-Mittelwerten und Modellstreuung, keine empirischen Einzelmember-Perzentile\"><i className=\"uncertainty\"/>Modellspanne (Näherung)</span>:<span>Ensemble-Spanne nicht verfügbar</span>}<span><i className=\"precip\"/>Niederschlag erwartet · bis 72 h stündlich, danach 6-h-Fenster bzw. Tageswahrscheinlichkeit</span></footer></div>:null}</section>\n"],["     <tr><th scope=\"row\">Niederschlag</th>{rows.map(row=><td key={row.time}><span className={`mountain-hourly-precip ${mountainPrecipitationClass(row.precipitation)}`}><b>{renderValue(row.precipitation,value=>`${formatDecimal(value,1,1)} mm`)}</b><small>{renderValue(row.probability,value=>`${Math.round(value)} %`)}</small></span></td>)}</tr>\n","     <tr><th scope=\"row\">Niederschlag</th>{rows.map(row=><td key={row.time}><span className={`mountain-hourly-precip ${mountainPrecipitationClass(row.precipitation)}`}><b>{renderValue(row.precipitation,value=>formatWeatherAmount(value,'precipitation'))}</b><small>{renderValue(row.probability,value=>`${Math.round(value)} %`)}</small></span></td>)}</tr>\n"],["     <MountainSnow size={14}/><span>Schneedecke gemessen <b title={mountainSnowMeasurementTitle(level)}>{Number.isFinite(level.measuredSnowDepthCm)?`${Math.round(level.measuredSnowDepthCm)} cm`:'–'}</b></span>\n     <span>Schneedecke Modell <b>{Number.isFinite(level.modelSnowDepthCm)?`${Math.round(level.modelSnowDepthCm)} cm`:'–'}</b></span>\n","     <MountainSnow size={14}/><span>Schneedecke gemessen <b title={mountainSnowMeasurementTitle(level)}>{Number.isFinite(level.measuredSnowDepthCm)?formatWeatherAmount(level.measuredSnowDepthCm,'snowDepth'):'–'}</b></span>\n     <span>Schneedecke Modell <b>{Number.isFinite(level.modelSnowDepthCm)?formatWeatherAmount(level.modelSnowDepthCm,'snowDepth'):'–'}</b></span>\n"]];
 // The module frame already names the section; the inner title differs since 2026-12-23.
 assert.equal(source.split('title="Bergwetter"').length,2);source=source.replace('title="Bergwetter"','title="Berg-/Wintersport"');
 // Contrast since 2026-12-23: temperature text uses the shared readable tone, same scale and values.
 for(const tone of ['tone','maxTone','minTone']){const next=`'--mountain-temp-tone':${tone}.textColor`;assert.equal(source.split(next).length,2,'Exact mountain text tone must occur once');source=source.replace(next,`'--mountain-temp-tone':${tone}.color`);}
 // Freezing precipitation leads the mountain day symbol (#1045): one exact reviewed hunk,
 // inverted only on this historical comparison copy. Markup and classes are unchanged.
 const freezingHunk="['freezing-rain','freezing-drizzle'].includes(kind)&&(precipitation>=.01||probability>=30)?109:";
 assert.equal(blobSha(source),'96d56211e97c297d36843289c136f4ae5f32e0de','Mountain freezing symbol reviewed full source drift');
 assert.equal(source.split(freezingHunk).length,2,'Exact mountain freezing hunk must occur once');
 source=source.replace(freezingHunk,'');
 // UTCI upper bound for mountain storms (#1045): invert the exact reviewed hunks only
 // on this historical comparison copy. Table structure and class names are unchanged.
 const utciBoundDelta=JSON.parse(read('scripts/fixtures/mountain-utci-bound-reviewed-delta-20261224.json'));
 assert.equal(utciBoundDelta.schema,1);assert.equal(utciBoundDelta.source,file);
 assert.equal(utciBoundDelta.beforeSha,'ed86054876cac0e4b13f4487fe0407cbad89aa5c');
 assert.equal(utciBoundDelta.afterSha,'b6978bf8534c1cbc824f9aa15533c15bef7276b0');
 assert.equal(blobSha(source),utciBoundDelta.afterSha,'Mountain UTCI bound reviewed full source drift');
 assert.equal(utciBoundDelta.hunks.length,5);
 for(const hunk of [...utciBoundDelta.hunks].reverse()){
  assert.ok(typeof hunk.before==='string'&&typeof hunk.after==='string'&&hunk.after&&hunk.before!==hunk.after);
  assert.equal(source.split(hunk.after).length,2,'Exact mountain UTCI bound hunk must occur once');
  source=source.replace(hunk.after,hunk.before);
 }
 assert.equal(blobSha(source),utciBoundDelta.beforeSha,'Mountain UTCI inverse must reproduce complete promoted .665 source');
 // Explicit user-approved forecast classes: invert exact full-source hunks only
 // on this historical comparison copy. Real browser/source QA stays on the candidate.
 const forecastClassDelta=JSON.parse(read('scripts/fixtures/mountain-forecast-class-reviewed-delta-20261220.json'));
 assert.equal(forecastClassDelta.schema,1);assert.equal(forecastClassDelta.source,file);
 assert.equal(forecastClassDelta.beforeSha,'dd545881eceb0142da6fad94b3ad63124df7bbf0');
 assert.equal(forecastClassDelta.afterSha,'ed86054876cac0e4b13f4487fe0407cbad89aa5c');
 assert.equal(blobSha(source),forecastClassDelta.afterSha,'Forecast class reviewed full source drift');
 for(const hunk of [...forecastClassDelta.hunks].reverse()){
  assert.ok(typeof hunk.before==='string'&&typeof hunk.after==='string'&&hunk.after&&hunk.before!==hunk.after);
  assert.equal(source.split(hunk.after).length,2,'Exact forecast-class source hunk must occur once');
  source=source.replace(hunk.after,hunk.before);
 }
 assert.equal(blobSha(source),forecastClassDelta.beforeSha,'Forecast class inverse must reproduce complete promoted .645 source');
 assert.equal(blobSha(source),'dd545881eceb0142da6fad94b3ad63124df7bbf0','APR reviewed MountainWeather full source drift');
 assert.equal(aprAmountRevisions.length,4);
 for(const [before,after] of [...aprAmountRevisions].reverse()){
  assert.ok(before&&after&&before!==after);
  assert.equal(source.split(after).length,2,'APR exact reviewed amount hunk must occur once');
  source=source.replace(after,before);
 }
 assert.equal(blobSha(source),'8d07530254034c1affee879a573d13fefb614868','APR inverse must reproduce complete promoted .640 alpine source');
 const alpine=JSON.parse(read('scripts/fixtures/mountain-alpine-reviewed-delta-20261219.json'));
 assert.equal(alpine.schema,1);assert.equal(alpine.source,file);
 assert.equal(alpine.beforeSha,'bc414e0619a3b5784c003cf94d2e5fa160cd26e8');
 assert.equal(alpine.afterSha,'8d07530254034c1affee879a573d13fefb614868');
 assert.equal(blobSha(source),alpine.afterSha,'Alpine reviewed source drift');
 assert.equal(alpine.hunks.length,6);
 for(const hunk of [...alpine.hunks].reverse()){
  assert.ok(typeof hunk.before==='string'&&typeof hunk.after==='string'&&hunk.before&&hunk.after&&hunk.before!==hunk.after);
  assert.equal(source.split(hunk.after).length,2,'Exact alpine hunk must occur once');
  source=source.replace(hunk.after,hunk.before);
 }
 assert.equal(blobSha(source),alpine.beforeSha,'Alpine reconstruction must equal original snow-window source');
 const snowfallDelta=JSON.parse(read('scripts/fixtures/mountain-snow-window-reviewed-delta-0985588.json'));
 assert.equal(snowfallDelta.schema,1);
 assert.equal(snowfallDelta.source,file);
 assert.equal(snowfallDelta.beforeSha,delta.afterSha);
 assert.equal(snowfallDelta.afterSha,'bc414e0619a3b5784c003cf94d2e5fa160cd26e8');
 assert.equal(blobSha(source),snowfallDelta.afterSha,'Snowfall window reviewed source drift');
 assert.equal(snowfallDelta.hunks.length,3);
 for(const hunk of [...snowfallDelta.hunks].reverse()){
  assert.ok(typeof hunk.before==='string'&&typeof hunk.after==='string'&&hunk.before&&hunk.after&&hunk.before!==hunk.after);
  assert.equal(source.split(hunk.after).length,2,'Snowfall exact reviewed hunk must occur once');
  source=source.replace(hunk.after,hunk.before);
 }
 assert.equal(blobSha(source),snowfallDelta.beforeSha,'Snowfall historical reconstruction must equal .588 source');
 assert.equal(blobSha(source),delta.afterSha,'Mountain .588 full reviewed source drift');
 assert.equal(blobSha(read(delta.helperPath)),delta.helperSha,'Mountain .588 evidence helper drift');
 assert.equal(delta.hunks.length,5);
 for(const hunk of [...delta.hunks].reverse()){
  assert.ok(typeof hunk.before==='string'&&typeof hunk.after==='string'&&hunk.before&&hunk.after&&hunk.before!==hunk.after);
  assert.equal(source.split(hunk.after).length,2,'Mountain .588 exact reviewed hunk must occur once');
  source=source.replace(hunk.after,hunk.before);
 }
 assert.equal(blobSha(source),delta.beforeSha,'Mountain historical reconstruction must equal complete pre-.588 Git blob');
 return source;
}
function declarations(file){const source=historicalMountainZoneSource(file,read(file)),ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX),result=new Map;for(const node of ast.statements){for(const name of node.name?[node.name.getText(ast)]:node.declarationList?.declarations.map(d=>d.name.getText(ast))||[])result.set(name,node.getText(ast));}return result;}
// .365 intentionally changes only storage wiring in these three components.
// Require each reviewed new expression, then restore only that expression on
// the historical comparison copy. Every calculation, renderer and other byte
// remains pinned to the existing golden; the fixture hashes are not rewritten.
// .396 reviewed widget behavior: only the storage subscription and ten actual
// user actions may differ from the approved historical Widget renderer.
// Assert each exact current expression, restore it on the comparison copy,
// and KEEP the old fixture SHA/renderer/CSS golden unchanged.
const approvedWidgetStorageWiring=[
 [
  "useEffect(()=>{if(urlExport)return;\n  const sync=()=>{const s=storedWidgetSettings();setN(s.days);setDark(s.dark);setShowWind(s.showWind);setShowRain(s.showRain);setShowSkybar(s.showSkybar);setShowSunshine(s.showSunshine);setShowHazards(s.showHazards);setEcmwfTemperatureColors(s.ecmwfTemperatureColors);setView(s.view);setEnsembleMetric(s.ensembleMetric)};\n  const onStorage=(event:StorageEvent)=>{if(event.key===WIDGET_SETTINGS_STORAGE_KEY||event.key===null)sync()};\n  window.addEventListener('storage',onStorage);window.addEventListener(WIDGET_SETTINGS_CHANGED,sync);\n  return()=>{window.removeEventListener('storage',onStorage);window.removeEventListener(WIDGET_SETTINGS_CHANGED,sync)};\n },[urlExport]);\n const persist=(patch:Partial<WidgetStoredSettings>)=>{if(!urlExport)patchStoredWidgetSettings(patch)};\n ",
  "useEffect(()=>{if(urlExport)return;try{localStorage.setItem(WIDGET_SETTINGS_STORAGE_KEY,JSON.stringify({schema:5,days:n,dark,showWind,showRain,showSkybar,showSunshine,showHazards,ecmwfTemperatureColors,view,ensembleMetric} satisfies WidgetStoredSettings))}catch{}},[n,dark,showWind,showRain,showSkybar,showSunshine,showHazards,ecmwfTemperatureColors,view,ensembleMetric,urlExport]);\n "
 ],
 [
  "onChange={e=>{const days=Number(e.target.value) as WidgetDayCount;setN(days);persist({days})}}",
  "onChange={e=>setN(Number(e.target.value) as WidgetDayCount)}"
 ],
 [
  "onChange={e=>{const view=e.target.value as WidgetView;setView(view);persist({view})}}",
  "onChange={e=>setView(e.target.value as WidgetView)}"
 ],
 [
  "onChange={e=>{const ensembleMetric=e.target.value as EnsembleDisplayMetric;setEnsembleMetric(ensembleMetric);persist({ensembleMetric})}}",
  "onChange={e=>setEnsembleMetric(e.target.value as EnsembleDisplayMetric)}"
 ],
 [
  "onChange={e=>{setDark(e.target.checked);persist({dark:e.target.checked})}}",
  "onChange={e=>setDark(e.target.checked)}"
 ],
 [
  "onChange={e=>{setShowWind(e.target.checked);persist({showWind:e.target.checked})}}",
  "onChange={e=>setShowWind(e.target.checked)}"
 ],
 [
  "onChange={e=>{setShowRain(e.target.checked);persist({showRain:e.target.checked})}}",
  "onChange={e=>setShowRain(e.target.checked)}"
 ],
 [
  "onChange={e=>{setShowSunshine(e.target.checked);persist({showSunshine:e.target.checked})}}",
  "onChange={e=>setShowSunshine(e.target.checked)}"
 ],
 [
  "onChange={e=>{setShowSkybar(e.target.checked);persist({showSkybar:e.target.checked})}}",
  "onChange={e=>setShowSkybar(e.target.checked)}"
 ],
 [
  "onChange={e=>{setShowHazards(e.target.checked);persist({showHazards:e.target.checked})}}",
  "onChange={e=>setShowHazards(e.target.checked)}"
 ],
 [
  "onChange={e=>{setEcmwfTemperatureColors(e.target.checked);persist({ecmwfTemperatureColors:e.target.checked})}}",
  "onChange={e=>setEcmwfTemperatureColors(e.target.checked)}"
 ]
];
const displayWiring=new Map([
 ['MountainZoneAnalysis',[["useDisplayPreference('MountainWeather.zoneAnalysis.open',false,displayBoolean)","useState(false)"]]],
 ['MountainSnowLineTrend',[["useDisplayPreference('MountainWeather.snowLine.open',false,displayBoolean)","useState(false)"],["useDisplayPreference<MountainSnowLineHorizon>('MountainWeather.snowLine.horizon',3,displayChoice(1,3,7,14))","useState<MountainSnowLineHorizon>(3)"]]],
 ['MountainForecastOverview',[["useDisplayPreference<MountainLevelRole>('MountainWeather.forecast.role','summit',displayChoice('valley','middle','summit'))","useState<MountainLevelRole>('summit')"],[" useEffect(()=>{setExpandedDate(null)},[selectedRole]);"," useEffect(()=>{if(level&&level.role!==selectedRole)setSelectedRole(level.role)},[level,selectedRole]);\n useEffect(()=>{setExpandedDate(null)},[selectedRole]);"]]]
]);
// .449 intentional meteorological NoData SVG-band change: verify the full exact
// implementation, then restore the immutable .187 golden only in the SHA comparison
// copy. No blanket golden update or tolerance; all other declarations stay pinned.
const reviewedMountainSvgBand=["function mountainSvgBand(points:MountainSnowLineDisplayPoint[],x:(index:number)=>number,y:(value:number)=>number,low:'p10'|'p25',high:'p90'|'p75'){const paths:string[]=[];let segment:number[]=[];const flush=()=>{if(segment.length>=2){const top=segment.map((index,position)=>`${position?'L':'M'} ${x(index)} ${y(points[index][high])}`).join(' '),bottom=[...segment].reverse().map(index=>`L ${x(index)} ${y(points[index][low])}`).join(' ');paths.push(`${top} ${bottom} Z`)}segment=[]};for(let index=0;index<points.length;index++){const point=points[index];if(Number.isFinite(point[low])&&Number.isFinite(point[high])&&point[low]<=point[high])segment.push(index);else flush()}flush();return paths.join(' ')}","function mountainSvgBand(points:MountainSnowLineDisplayPoint[],x:(index:number)=>number,y:(value:number)=>number,low:'p10'|'p25',high:'p90'|'p75'){if(points.length<2)return'';const top=points.map((point,index)=>`${index?'L':'M'} ${x(index)} ${y(point[high])}`).join(' '),bottom=[...points].reverse().map((point,index)=>{const actual=points.length-1-index;return`L ${x(actual)} ${y(point[low])}`}).join(' ');return`${top} ${bottom} Z`}"];
// .449 SHA-checked Alpine trend changes: exact four one-to-one reversible
// code fragments, independently verified to reconstruct the *complete* .448
// source byte-for-byte. The immutable .187 golden remains untouched.
const approvedMountainSnowLineTrendRevisions=[["ing});return{epoch,time,median,p25:Number.NaN,p75:Number.NaN,p10:Number.NaN,p90:Number.NaN,modelCount:1,memberEquivalent:1}})","ing});return{epoch,time,median,p25:median,p75:median,p10:median,p90:median,modelCount:1,memberEquivalent:1}})"],["und(summaryPoint.median/50)*50} m`,summaryHasBand=Number.isFinite(summaryPoint.p10)&&Number.isFinite(summaryPoint.p90),summaryUncertainty=summaryHasBand?`Modellspanne (Näherung) ${Math.round(summaryPoint.p10/50)*50}–${Math.round(summaryPoint.p90/50)*50} m`:ensemble?'Ensemble-Spanne nicht verfügbar':'Best Match · Ensemble-Spanne fehlt',precipPeriodLabel=mountainSnowLin","und(summaryPoint.median/50)*50} m`,uncertainty=Math.max(0,summaryPoint.p90-summaryPoint.p10),summaryUncertainty=uncertainty>10?`10–90 % ${Math.round(summaryPoint.p10/50)*50}–${Math.round(summaryPoint.p90/50)*50} m`:'Best Match',precipPeriodLabel=mountainSnowLin"],["ounded=Math.min(yMax,Math.max(yMin,value));return top+(yMax-bounded)/(yMax-","ounded=Math.min(yMax,Math.max(yMin,Number(value)||0));return top+(yMax-bounded)/(yMax-"],["ed.median/50)*50} m</strong></span>{Number.isFinite(selected.p10)&&Number.isFinite(selected.p90)?<span>Modellspanne (Näherung) <strong>{Math.round(selected.p10/50)*50}–{Math.round(selected.p90/50)*50} m</strong></span>:<span>Modellspanne nicht verfügbar (Datenlücke)</span>}{selectedPrecip&&!selectedPrecip.active&&!Number.isFinite(selectedPrecip.amount)&&!Number.isFinite(selectedPrecip.probability)?<span className=\"precip\">Niederschlagsdaten fehlen · keine Entwarnung</span>:null}{selectedPrecip?.active?<span className=\"precip\">{selectedPrecip.resolution==='hourly'?'Niederschlag':selectedPrecip.timingResolved?'Niederschlagsfenster':'Niederschlagstag · Zeitpunkt nicht aufgelöst'} <strong>{Number.isFinite(selectedPrecip.probability)?`${Math.round(selectedPrecip.probability)} %`:'PoP fehlt'} · {Number.isFinite(selectedPrecip.amount)?formatWeatherValue(selectedPrecip.amount,'precipitation'):'Menge fehlt'} {selectedPrecip.amountUnit}</strong></span>:null}<span>{selected.modelCount} Modelle · {selected.memberEquivalent} Member</span></div>:null}<div className=\"mountain-snowline-chart\"><svg viewBox={`0 0 ${width} ${height}`} role=\"img\" aria-label={`Schneefallgrenze für ${horizon} Tage`}>{snowZone?<path d={snowZone} className=\"mountain-snowline-zone snow\"/>:null}{rainZone?<path d={rainZone} className=\"mountain-snowline-zone rain\"/>:null}{precipBands.map((band,index)=>{const spacing=visible.length>1?Math.abs(x(1)-x(0)):10,start=Math.max(left,x(band.startIndex)-spacing*.48),end=Math.min(width-right,x(band.endIndex)+spacing*.48),signal=band.signal,label=signal.resolution==='hourly'?'Niederschlag':signal.timingResolved?'Niederschlagsfenster':'Niederschlagstag · Zeitpunkt nicht aufgelöst';return <rect key={`precip-band-${band.startIndex}-${band.endIndex}-${index}`} x={start} y={top} width={Math.max(4,end-start)} height={plotHeight} rx=\"3\" className={`mountain-snowline-precip${signal.resolution==='daily'&&!signal.timingResolved?' unresolved':''}`} style={{opacity:.06+signal.strength*.12}}><title>{`${label} ${Number.isFinite(signal.probability)?`${Math.round(signal.probability)} %`:'PoP fehlt'} · ${Number.isFinite(signal.amount)?formatWeatherValue(signal.amount,'precipitation'):'Menge fehlt'} ${signal.amountUnit}`}</title></rect>})}{ticks.map((tick:number)=><g key={tick}><line x1={left} x2={width-right} y1={y(tick)} y2={y(tick)} className=\"mountain-snowline-grid\"/><text x={left-8} y={y(tick)+4} textAnchor=\"end\" className=\"mountain-snowline-axis\">{tick>=1000?`${formatDecimalFixed(tick/1000,1)} km`:`${tick} m`}</text></g>)}{levels.map((level:MountainLevelForecast)=><g key={`${level.role}-${level.elevation}`}><line x1={left} x2={width-right} y1={y(level.elevation)} y2={y(level.elevation)} className=\"mountain-snowline-level\"/><g transform={`translate(${left+8},${y(level.elevation)-18})`}><rect width=\"126\" height=\"18\" rx=\"7\" className=\"mountain-snowline-level-pill\"/><text x=\"7\" y=\"12.5\" className=\"mountain-snowline-level-label\">{level.name||mountainLevelLabel(level.role)} · {Math.round(level.elevation)} m</text></g></g>)}{outer?<path d={outer} className=\"mountain-snowline-band outer\"/>:null}{inner?<path d={inner} className=\"mountain-snowline-band inner\"/>:null}{median?<path d={median} className=\"mountain-snowline-line\"/>:null}{visible.map((point:MountainSnowLineDisplayPoint,index:number)=>{const show=horizon<=3?index%2===0:index===0||index===visible.length-1||index%Math.max(1,Math.round(24/(horizon>=7?6:3)))===0;return show?<text key={`t-${point.epoch}`} x={x(index)} y={height-20} textAnchor=\"middle\" className=\"mountain-snowline-time\">{horizon===1?formatInZone(point.epoch,timezone,{hour:'2-digit',minute:'2-digit'}):formatInZone(point.epoch,timezone,{weekday:'short',day:'2-digit'})}</text>:null})}{selectedIndex>=0?<g className=\"mountain-snowline-selection\"><line x1={x(selectedIndex)} x2={x(selectedIndex)} y1={top} y2={plotBottom}/><circle cx={x(selectedIndex)} cy={y(selected!.median)} r=\"6\"/></g>:null}<rect x={left} y={top} width={plotWidth} height={plotHeight} className=\"mountain-snowline-hit\" onPointerDown={selectAt}/></svg></div><footer><span><i className=\"snow\"/>oberhalb der Schneefallgrenze</span><span><i className=\"rain\"/>unterhalb überwiegend Regen</span>{visible.some(point=>Number.isFinite(point.p10)&&Number.isFinite(point.p90))?<span title=\"Indikatives Band aus Ensemble-Mittelwerten und Modellstreuung, keine empirischen Einzelmember-Perzentile\"><i className=\"uncertainty\"/>Modellspanne (Näherung)</span>:<span>Ensemble-Spanne nicht verfügbar</span>}<span><i className=\"precip\"/>Nieder","ed.median/50)*50} m</strong></span><span>10–90 % <strong>{Math.round(selected.p10/50)*50}–{Math.round(selected.p90/50)*50} m</strong></span>{selectedPrecip&&!selectedPrecip.active&&!Number.isFinite(selectedPrecip.amount)&&!Number.isFinite(selectedPrecip.probability)?<span className=\"precip\">Niederschlagsdaten fehlen · keine Entwarnung</span>:null}{selectedPrecip?.active?<span className=\"precip\">{selectedPrecip.resolution==='hourly'?'Niederschlag':selectedPrecip.timingResolved?'Niederschlagsfenster':'Niederschlagstag · Zeitpunkt nicht aufgelöst'} <strong>{Number.isFinite(selectedPrecip.probability)?`${Math.round(selectedPrecip.probability)} %`:'PoP fehlt'} · {Number.isFinite(selectedPrecip.amount)?formatWeatherValue(selectedPrecip.amount,'precipitation'):'Menge fehlt'} {selectedPrecip.amountUnit}</strong></span>:null}<span>{selected.modelCount} Modelle · {selected.memberEquivalent} Member</span></div>:null}<div className=\"mountain-snowline-chart\"><svg viewBox={`0 0 ${width} ${height}`} role=\"img\" aria-label={`Schneefallgrenze für ${horizon} Tage`}>{snowZone?<path d={snowZone} className=\"mountain-snowline-zone snow\"/>:null}{rainZone?<path d={rainZone} className=\"mountain-snowline-zone rain\"/>:null}{precipBands.map((band,index)=>{const spacing=visible.length>1?Math.abs(x(1)-x(0)):10,start=Math.max(left,x(band.startIndex)-spacing*.48),end=Math.min(width-right,x(band.endIndex)+spacing*.48),signal=band.signal,label=signal.resolution==='hourly'?'Niederschlag':signal.timingResolved?'Niederschlagsfenster':'Niederschlagstag · Zeitpunkt nicht aufgelöst';return <rect key={`precip-band-${band.startIndex}-${band.endIndex}-${index}`} x={start} y={top} width={Math.max(4,end-start)} height={plotHeight} rx=\"3\" className={`mountain-snowline-precip${signal.resolution==='daily'&&!signal.timingResolved?' unresolved':''}`} style={{opacity:.06+signal.strength*.12}}><title>{`${label} ${Number.isFinite(signal.probability)?`${Math.round(signal.probability)} %`:'PoP fehlt'} · ${Number.isFinite(signal.amount)?formatWeatherValue(signal.amount,'precipitation'):'Menge fehlt'} ${signal.amountUnit}`}</title></rect>})}{ticks.map((tick:number)=><g key={tick}><line x1={left} x2={width-right} y1={y(tick)} y2={y(tick)} className=\"mountain-snowline-grid\"/><text x={left-8} y={y(tick)+4} textAnchor=\"end\" className=\"mountain-snowline-axis\">{tick>=1000?`${formatDecimalFixed(tick/1000,1)} km`:`${tick} m`}</text></g>)}{levels.map((level:MountainLevelForecast)=><g key={`${level.role}-${level.elevation}`}><line x1={left} x2={width-right} y1={y(level.elevation)} y2={y(level.elevation)} className=\"mountain-snowline-level\"/><g transform={`translate(${left+8},${y(level.elevation)-18})`}><rect width=\"126\" height=\"18\" rx=\"7\" className=\"mountain-snowline-level-pill\"/><text x=\"7\" y=\"12.5\" className=\"mountain-snowline-level-label\">{level.name||mountainLevelLabel(level.role)} · {Math.round(level.elevation)} m</text></g></g>)}{outer?<path d={outer} className=\"mountain-snowline-band outer\"/>:null}{inner?<path d={inner} className=\"mountain-snowline-band inner\"/>:null}{median?<path d={median} className=\"mountain-snowline-line\"/>:null}{visible.map((point:MountainSnowLineDisplayPoint,index:number)=>{const show=horizon<=3?index%2===0:index===0||index===visible.length-1||index%Math.max(1,Math.round(24/(horizon>=7?6:3)))===0;return show?<text key={`t-${point.epoch}`} x={x(index)} y={height-20} textAnchor=\"middle\" className=\"mountain-snowline-time\">{horizon===1?formatInZone(point.epoch,timezone,{hour:'2-digit',minute:'2-digit'}):formatInZone(point.epoch,timezone,{weekday:'short',day:'2-digit'})}</text>:null})}{selectedIndex>=0?<g className=\"mountain-snowline-selection\"><line x1={x(selectedIndex)} x2={x(selectedIndex)} y1={top} y2={plotBottom}/><circle cx={x(selectedIndex)} cy={y(selected!.median)} r=\"6\"/></g>:null}<rect x={left} y={top} width={plotWidth} height={plotHeight} className=\"mountain-snowline-hit\" onPointerDown={selectAt}/></svg></div><footer><span><i className=\"snow\"/>oberhalb der Schneefallgrenze</span><span><i className=\"rain\"/>unterhalb überwiegend Regen</span><span><i className=\"uncertainty\"/>10–90-%-Unsicherheit</span><span><i className=\"precip\"/>Nieder"]];
// v0.9.85.408 / DA19: explicit reviewed meteorological NoData changes.
// Preserve the immutable v0.9.85.187 golden for *all other* declarations.
// A permitted change must byte-for-byte match the new source below; the exact
// pre-change declaration is restored ONLY on the comparison copy, then SHA
// checked against the original fixture. No golden hash or threshold is rewritten.
const reviewedNoDataMountains=new Map([["mountainPrecipitationParts",["function mountainPrecipitationParts(source:Record<string,any>):PrecipitationParts{\n const prec=metricNumber(source,'precipitation'),rain=metricNumber(source,'rain'),showers=metricNumber(source,'showers'),snow=metricNumber(source,'snowfall'),pop=metricNumber(source,'precipitation_probability'),code=metricNumber(source,'weather_code');\n const amountKnown=[prec,rain,showers,snow].some(value=>Number.isFinite(value)&&value>=0),codeKnown=Number.isFinite(code)&&code>=0&&code<=99;\n const parts=precipitationParts({precipitation:prec,rain,showers,snowfall:snow,probability:pop,code,temperature:metricNumber(source,'temperature_2m'),wetBulbTemperature:metricNumber(source,'wet_bulb_temperature_2m'),surfaceTemperature:metricNumber(source,'surface_temperature'),dewPoint:metricNumber(source,'dew_point_2m'),humidity:metricNumber(source,'relative_humidity_2m'),cloud:metricNumber(source,'cloud_cover'),lowCloud:metricNumber(source,'cloud_cover_low')});\n if(!amountKnown&&!codeKnown)return{...parts,code:Number.NaN,displayCode:Number.NaN,label:'Wetterdaten nicht verfügbar',weatherLabel:'Wetterdaten nicht verfügbar'};\n if(!amountKnown&&parts.type==='none')return{...parts,weatherLabel:'Niederschlagsmenge nicht verfügbar'};\n return parts;\n}","function mountainPrecipitationParts(source:Record<string,any>){return precipitationParts({precipitation:metricNumber(source,'precipitation')||0,rain:metricNumber(source,'rain')||0,showers:metricNumber(source,'showers')||0,snowfall:metricNumber(source,'snowfall')||0,probability:metricNumber(source,'precipitation_probability')||0,code:metricNumber(source,'weather_code')||0,temperature:metricNumber(source,'temperature_2m'),wetBulbTemperature:metricNumber(source,'wet_bulb_temperature_2m'),surfaceTemperature:metricNumber(source,'surface_temperature'),dewPoint:metricNumber(source,'dew_point_2m'),humidity:metricNumber(source,'relative_humidity_2m'),cloud:metricNumber(source,'cloud_cover'),lowCloud:metricNumber(source,'cloud_cover_low')})}"]],["mountainHourlyDryWeatherCode",["function mountainHourlyDryWeatherCode(level:MountainLevelForecast,index:number){const code=Math.round(mountainHourlyValue(level,'weather_code',index)),kind=weatherPictogramKind(code);if(kind==='fog'||kind==='rime-fog'||!['drizzle','freezing-drizzle','rain','freezing-rain','showers','sleet','sleet-showers','snow','snow-grains','snow-stars','ice-crystals','ice-pellets','snow-showers','graupel-showers','hail-showers','wintry-after-thunder','thunder','thunder-solid','thunder-graupel','thunder-hail'].includes(kind))return Number.isFinite(code)?code:Number.NaN;const cloud=Math.max(0,Math.min(100,mountainHourlyValue(level,'cloud_cover',index)));if(!Number.isFinite(cloud))return Number.NaN;if(cloud<6.25)return 0;if(cloud<43.75)return 1;if(cloud<81.25)return 2;return 3}","function mountainHourlyDryWeatherCode(level:MountainLevelForecast,index:number){const code=Math.round(mountainHourlyValue(level,'weather_code',index)),kind=weatherPictogramKind(code);if(kind==='fog'||kind==='rime-fog'||!['drizzle','freezing-drizzle','rain','freezing-rain','showers','sleet','sleet-showers','snow','snow-grains','snow-stars','ice-crystals','ice-pellets','snow-showers','graupel-showers','hail-showers','wintry-after-thunder','thunder','thunder-solid','thunder-graupel','thunder-hail'].includes(kind))return Number.isFinite(code)?code:0;const cloud=Math.max(0,Math.min(100,mountainHourlyValue(level,'cloud_cover',index)));if(!Number.isFinite(cloud))return 3;if(cloud<6.25)return 0;if(cloud<43.75)return 1;if(cloud<81.25)return 2;return 3}"]],["mountainHourlyPresentationParts",["function mountainHourlyPresentationParts(level:MountainLevelForecast,index:number){const startTemp=mountainHourlyValue(level,'temperature_2m',index),endTemp=mountainHourlyValue(level,'temperature_2m',index+1),phaseIndex=Number.isFinite(endTemp)&&(!Number.isFinite(startTemp)||endTemp<startTemp)?index+1:index,phaseState={wet_bulb_temperature_2m:mountainHourlyValue(level,'wet_bulb_temperature_2m',phaseIndex),surface_temperature:mountainHourlyValue(level,'surface_temperature',phaseIndex),temperature_2m:mountainHourlyValue(level,'temperature_2m',phaseIndex),dew_point_2m:mountainHourlyValue(level,'dew_point_2m',phaseIndex),relative_humidity_2m:mountainHourlyValue(level,'relative_humidity_2m',phaseIndex)},current=Object.fromEntries(Object.entries(level.weather.hourly).map(([key,values])=>[key,Array.isArray(values)?values[index]:undefined])),nextCode=mountainHourlyValue(level,'weather_code',index+1),source={...current,...phaseState,precipitation:mountainHourlyPrecipitationValue(level,'precipitation',index),rain:mountainHourlyPrecipitationValue(level,'rain',index),showers:mountainHourlyPrecipitationValue(level,'showers',index),snowfall:mountainHourlyPrecipitationValue(level,'snowfall',index),precipitation_probability:mountainHourlyPrecipitationValue(level,'precipitation_probability',index),weather_code:Number.isFinite(nextCode)?nextCode:mountainHourlyDryWeatherCode(level,index)},parts=mountainPrecipitationParts(source);return parts.type==='none'&&Number.isFinite(source.precipitation)&&source.precipitation<.05&&Number.isFinite(source.weather_code)?mountainPrecipitationParts({...source,weather_code:mountainHourlyDryWeatherCode(level,index)}):parts}","function mountainHourlyPresentationParts(level:MountainLevelForecast,index:number){const startTemp=mountainHourlyValue(level,'temperature_2m',index),endTemp=mountainHourlyValue(level,'temperature_2m',index+1),phaseIndex=Number.isFinite(endTemp)&&(!Number.isFinite(startTemp)||endTemp<startTemp)?index+1:index,phaseState={wet_bulb_temperature_2m:mountainHourlyValue(level,'wet_bulb_temperature_2m',phaseIndex),surface_temperature:mountainHourlyValue(level,'surface_temperature',phaseIndex),temperature_2m:mountainHourlyValue(level,'temperature_2m',phaseIndex),dew_point_2m:mountainHourlyValue(level,'dew_point_2m',phaseIndex),relative_humidity_2m:mountainHourlyValue(level,'relative_humidity_2m',phaseIndex)},current=Object.fromEntries(Object.entries(level.weather.hourly).map(([key,values])=>[key,Array.isArray(values)?values[index]:undefined])),nextCode=mountainHourlyValue(level,'weather_code',index+1),source={...current,...phaseState,precipitation:mountainHourlyPrecipitationValue(level,'precipitation',index),rain:mountainHourlyPrecipitationValue(level,'rain',index),showers:mountainHourlyPrecipitationValue(level,'showers',index),snowfall:mountainHourlyPrecipitationValue(level,'snowfall',index),precipitation_probability:mountainHourlyPrecipitationValue(level,'precipitation_probability',index),weather_code:Number.isFinite(nextCode)?nextCode:mountainHourlyDryWeatherCode(level,index)},parts=mountainPrecipitationParts(source);return parts.type==='none'?mountainPrecipitationParts({...source,weather_code:mountainHourlyDryWeatherCode(level,index)}):parts}"]],["mountainSnowLinePrecipSignal",["function mountainSnowLinePrecipSignal(levels:MountainLevelForecast[],ensembleDays:EnsembleDay[],epoch:number,timezone?:string):MountainSnowLinePrecipSignal{\n let amount=Number.NaN,probability=Number.NaN,hourlyMatched=false;\n for(const level of levels){const times=(level.weather.hourly.time??[]) as string[];let bestIndex=-1,bestDistance=Infinity;for(let index=0;index<times.length;index+=1){const current=mountainTimeEpoch(level.weather,times[index]),distance=Math.abs(current-epoch);if(Number.isFinite(current)&&distance<bestDistance){bestDistance=distance;bestIndex=index}}if(bestIndex<0||bestDistance>95*60000)continue;hourlyMatched=true;const currentAmount=mountainHourlyPrecipitationValue(level,'precipitation',bestIndex),currentProbability=mountainHourlyPrecipitationValue(level,'precipitation_probability',bestIndex);if(Number.isFinite(currentAmount)&&currentAmount>=0)amount=Number.isFinite(amount)?Math.max(amount,currentAmount):currentAmount;if(Number.isFinite(currentProbability)&&currentProbability>=0&&currentProbability<=100)probability=Number.isFinite(probability)?Math.max(probability,currentProbability):currentProbability}\n if(hourlyMatched&&(Number.isFinite(amount)||Number.isFinite(probability))){const active=(Number.isFinite(amount)&&amount>=.05)||(Number.isFinite(probability)&&probability>=35),strength=active?Math.min(1,Math.max(.18,Math.max(Number.isFinite(probability)?probability/100:0,Number.isFinite(amount)?Math.min(1,amount/2):0))):0;return{active,amount,probability,strength,resolution:'hourly',amountUnit:'mm/h',timingResolved:true}}\n const date=mountainLocalDateKey(epoch,timezone),day=ensembleDays.find(row=>row.date===date);if(!day)return{active:false,amount:Number.NaN,probability:Number.NaN,strength:0,resolution:'daily',amountUnit:'mm/Tag',timingResolved:false};\n const hour=mountainLocalHour(epoch,timezone),windows=(day.precipitationProbabilityWindows??[]).filter(item=>typeof item.probability==='number'&&Number.isFinite(item.probability)&&item.probability>=0&&item.probability<=100),strongWindows=windows.filter(item=>Number(item.probability)>=35),window=strongWindows.find(item=>hour>=item.startHour&&hour<item.endHour),dayProbability=typeof day.precipitationProbability==='number'&&Number.isFinite(day.precipitationProbability)&&day.precipitationProbability>=0&&day.precipitationProbability<=100?day.precipitationProbability:Number.NaN,dayAmount=typeof day.precipitationMean==='number'&&Number.isFinite(day.precipitationMean)&&day.precipitationMean>=0?day.precipitationMean:Number.NaN,timingResolved=strongWindows.length>0;\n probability=timingResolved?(window?window.probability:Number.NaN):dayProbability;const active=timingResolved?Boolean(window):((Number.isFinite(dayAmount)&&dayAmount>=.1)||(Number.isFinite(probability)&&probability>=35)),strength=active?Math.min(1,Math.max(.16,Math.max(Number.isFinite(probability)?probability/100:0,Number.isFinite(dayAmount)?Math.min(1,dayAmount/8):0))):0;return{active,amount:dayAmount,probability,strength,resolution:'daily',amountUnit:'mm/Tag',timingResolved}\n}","function mountainSnowLinePrecipSignal(levels:MountainLevelForecast[],ensembleDays:EnsembleDay[],epoch:number,timezone?:string):MountainSnowLinePrecipSignal{\n let amount=0,probability=0,hourlyMatched=false;\n for(const level of levels){const times=(level.weather.hourly.time??[]) as string[];let bestIndex=-1,bestDistance=Infinity;for(let index=0;index<times.length;index+=1){const current=mountainTimeEpoch(level.weather,times[index]),distance=Math.abs(current-epoch);if(Number.isFinite(current)&&distance<bestDistance){bestDistance=distance;bestIndex=index}}if(bestIndex<0||bestDistance>95*60000)continue;hourlyMatched=true;const currentAmount=mountainHourlyPrecipitationValue(level,'precipitation',bestIndex),currentProbability=mountainHourlyPrecipitationValue(level,'precipitation_probability',bestIndex);if(Number.isFinite(currentAmount))amount=Math.max(amount,Math.max(0,currentAmount));if(Number.isFinite(currentProbability))probability=Math.max(probability,Math.max(0,currentProbability))}\n if(hourlyMatched){const active=amount>=.05||probability>=35,strength=active?Math.min(1,Math.max(.18,Math.max(probability/100,Math.min(1,amount/2)))):0;return{active,amount,probability,strength,resolution:'hourly',amountUnit:'mm/h',timingResolved:true}}\n const date=mountainLocalDateKey(epoch,timezone),day=ensembleDays.find(row=>row.date===date);if(!day)return{active:false,amount:0,probability:0,strength:0,resolution:'daily',amountUnit:'mm/Tag',timingResolved:false};\n const hour=mountainLocalHour(epoch,timezone),windows=(day.precipitationProbabilityWindows??[]).filter(item=>Number.isFinite(Number(item.probability))),strongWindows=windows.filter(item=>Number(item.probability)>=35),window=strongWindows.find(item=>hour>=item.startHour&&hour<item.endHour),dayProbability=Math.max(0,Number(day.precipitationProbability)||0),dayAmount=Math.max(0,Number(day.precipitationMean)||0),timingResolved=strongWindows.length>0;\n probability=timingResolved?(window?Math.max(0,Number(window.probability)||0):0):dayProbability;const active=timingResolved?Boolean(window):(dayAmount>=.1||probability>=35),strength=active?Math.min(1,Math.max(.16,Math.max(probability/100,Math.min(1,dayAmount/8)))):0;return{active,amount:dayAmount,probability,strength,resolution:'daily',amountUnit:'mm/Tag',timingResolved}\n}"]],["mountainSnowLinePrecipPeriods",["function mountainSnowLinePrecipPeriods(levels:MountainLevelForecast[],ensembleDays:EnsembleDay[],horizon:MountainSnowLineHorizon,timezone:string|undefined,now:number){const end=now+horizon*86400000,anchor=levels.at(-1),hourlyRows:({epoch:number;signal:MountainSnowLinePrecipSignal})[]=[];if(anchor){const times=(anchor.weather.hourly.time??[]) as string[];for(const time of times){const epoch=mountainTimeEpoch(anchor.weather,time);if(!Number.isFinite(epoch)||epoch<now-3600000||epoch>end)continue;const signal=mountainSnowLinePrecipSignal(levels,ensembleDays,epoch,timezone);if(signal.resolution==='hourly'&&signal.active)hourlyRows.push({epoch,signal})}}\n const groups:{start:number;end:number;probability:number}[]=[];for(const row of hourlyRows){const current=groups.at(-1);if(current&&row.epoch-current.end<=90*60000){current.end=row.epoch;current.probability=Math.max(current.probability,row.signal.probability)}else groups.push({start:row.epoch,end:row.epoch,probability:row.signal.probability})}\n const labels=groups.map(group=>`${formatInZone(group.start,timezone,{weekday:'short',day:'2-digit',month:'2-digit'})} ${formatInZone(group.start,timezone,{hour:'2-digit',minute:'2-digit'})}–${formatInZone(group.end+3600000,timezone,{hour:'2-digit',minute:'2-digit'})} Uhr${group.probability>0?` (${Math.round(group.probability)} %)`:''}`),lastHourly=anchor?Math.max(0,...((anchor.weather.hourly.time??[]) as string[]).map(time=>mountainTimeEpoch(anchor.weather,time)).filter(Number.isFinite)):0;\n const cutoffDate=lastHourly?mountainLocalDateKey(lastHourly,timezone):'',cutoffHour=lastHourly?mountainLocalHour(lastHourly,timezone):0,daily=ensembleDays.filter(day=>{const epoch=Date.parse(`${day.date}T12:00:00Z`);return Number.isFinite(epoch)&&epoch<=end+86400000&&day.date>=mountainLocalDateKey(Math.max(now,lastHourly),timezone)&&((typeof day.precipitationMean==='number'&&Number.isFinite(day.precipitationMean)&&day.precipitationMean>=.1)||(typeof day.precipitationProbability==='number'&&Number.isFinite(day.precipitationProbability)&&day.precipitationProbability>=35&&day.precipitationProbability<=100))});for(const day of daily){const windows=(day.precipitationProbabilityWindows??[]).filter(window=>window.probability>=35).map(window=>day.date===cutoffDate&&lastHourly?{...window,startHour:Math.max(window.startHour,cutoffHour)}:window).filter(window=>window.endHour>window.startHour);if(windows.length){for(const window of windows)labels.push(`${formatDateOnly(day.date,{weekday:'short',day:'2-digit',month:'2-digit'})} ${String(window.startHour).padStart(2,'0')}–${String(window.endHour).padStart(2,'0')} Uhr (${Math.round(window.probability)} %)`)}else if(day.date!==cutoffDate||!lastHourly||cutoffHour<23)labels.push(`${formatDateOnly(day.date,{weekday:'short',day:'2-digit',month:'2-digit'})} (${typeof day.precipitationProbability==='number'&&Number.isFinite(day.precipitationProbability)&&day.precipitationProbability>=0?`${Math.round(day.precipitationProbability)} %`:'PoP fehlt'} · ${typeof day.precipitationMean==='number'&&Number.isFinite(day.precipitationMean)&&day.precipitationMean>=0?`${formatWeatherValue(day.precipitationMean,'precipitation')} mm`:'Menge fehlt'} · Zeitpunkt nicht aufgelöst)`) }\n const unique=[...new Set(labels)],visible=unique.slice(0,6);return unique.length?`${visible.join(' · ')}${unique.length>visible.length?` · +${unique.length-visible.length} weitere`:''}`:'Keine belegten Niederschlagsfenster; Datenlücken sind keine Entwarnung'}","function mountainSnowLinePrecipPeriods(levels:MountainLevelForecast[],ensembleDays:EnsembleDay[],horizon:MountainSnowLineHorizon,timezone:string|undefined,now:number){const end=now+horizon*86400000,anchor=levels.at(-1),hourlyRows:({epoch:number;signal:MountainSnowLinePrecipSignal})[]=[];if(anchor){const times=(anchor.weather.hourly.time??[]) as string[];for(const time of times){const epoch=mountainTimeEpoch(anchor.weather,time);if(!Number.isFinite(epoch)||epoch<now-3600000||epoch>end)continue;const signal=mountainSnowLinePrecipSignal(levels,ensembleDays,epoch,timezone);if(signal.resolution==='hourly'&&signal.active)hourlyRows.push({epoch,signal})}}\n const groups:{start:number;end:number;probability:number}[]=[];for(const row of hourlyRows){const current=groups.at(-1);if(current&&row.epoch-current.end<=90*60000){current.end=row.epoch;current.probability=Math.max(current.probability,row.signal.probability)}else groups.push({start:row.epoch,end:row.epoch,probability:row.signal.probability})}\n const labels=groups.map(group=>`${formatInZone(group.start,timezone,{weekday:'short',day:'2-digit',month:'2-digit'})} ${formatInZone(group.start,timezone,{hour:'2-digit',minute:'2-digit'})}–${formatInZone(group.end+3600000,timezone,{hour:'2-digit',minute:'2-digit'})} Uhr${group.probability>0?` (${Math.round(group.probability)} %)`:''}`),lastHourly=anchor?Math.max(0,...((anchor.weather.hourly.time??[]) as string[]).map(time=>mountainTimeEpoch(anchor.weather,time)).filter(Number.isFinite)):0;\n const cutoffDate=lastHourly?mountainLocalDateKey(lastHourly,timezone):'',cutoffHour=lastHourly?mountainLocalHour(lastHourly,timezone):0,daily=ensembleDays.filter(day=>{const epoch=Date.parse(`${day.date}T12:00:00Z`);return Number.isFinite(epoch)&&epoch<=end+86400000&&day.date>=mountainLocalDateKey(Math.max(now,lastHourly),timezone)&&(Number(day.precipitationMean)>=.1||Number(day.precipitationProbability)>=35)});for(const day of daily){const windows=(day.precipitationProbabilityWindows??[]).filter(window=>window.probability>=35).map(window=>day.date===cutoffDate&&lastHourly?{...window,startHour:Math.max(window.startHour,cutoffHour)}:window).filter(window=>window.endHour>window.startHour);if(windows.length){for(const window of windows)labels.push(`${formatDateOnly(day.date,{weekday:'short',day:'2-digit',month:'2-digit'})} ${String(window.startHour).padStart(2,'0')}–${String(window.endHour).padStart(2,'0')} Uhr (${Math.round(window.probability)} %)`)}else if(day.date!==cutoffDate||!lastHourly||cutoffHour<23)labels.push(`${formatDateOnly(day.date,{weekday:'short',day:'2-digit',month:'2-digit'})} (${Math.round(day.precipitationProbability)} % · ${formatWeatherValue(day.precipitationMean,'precipitation')} mm · Zeitpunkt nicht aufgelöst)`) }\n const unique=[...new Set(labels)],visible=unique.slice(0,6);return unique.length?`${visible.join(' · ')}${unique.length>visible.length?` · +${unique.length-visible.length} weitere`:''}`:'im gewählten Zeitraum kein belastbares Niederschlagssignal'}"]],["MountainSnowLineTrend",["function MountainSnowLineTrend({data,ensembleDays}:{data:MountainSportsForecast;ensembleDays:EnsembleDay[]}){\n  const[open,setOpen]=useDisplayPreference('MountainWeather.snowLine.open',false,displayBoolean),[horizon,setHorizon]=useDisplayPreference<MountainSnowLineHorizon>('MountainWeather.snowLine.horizon',3,displayChoice(1,3,7,14)),[selectedEpoch,setSelectedEpoch]=useState<number|null>(null),ensemble=data.snowLineEnsemble,levels=useMemo(()=>[...data.levels].sort((a:MountainLevelForecast,b:MountainLevelForecast)=>a.elevation-b.elevation),[data.levels]),timezone=levels.at(-1)?.weather.timezone;\n const fallback=useMemo<MountainSnowLineDisplayPoint[]>(()=>{if(ensemble?.points?.length)return[];const anchor=levels.at(-1);if(!anchor)return[];const times=(anchor.weather.hourly.time??[]) as string[];return times.map((time,index)=>{const freezing=mountainHourlyValue(anchor,'freezing_level_height',index),temperature850=mountainHourlyValue(anchor,'temperature_850hPa',index),height850=mountainHourlyValue(anchor,'geopotential_height_850hPa',index),epoch=mountainTimeEpoch(anchor.weather,time),median=dwdSnowfallLimit({temperature850,geopotentialHeight850:height850,freezingLevelHeight:freezing});return{epoch,time,median,p25:median,p75:median,p10:median,p90:median,modelCount:1,memberEquivalent:1}}).filter((point:MountainSnowLineDisplayPoint)=>Number.isFinite(point.epoch)&&Number.isFinite(point.median))},[ensemble,levels]);\n const allPoints=(ensemble?.points??fallback) as MountainSnowLineDisplayPoint[],now=Date.now(),visible=useMemo(()=>{const end=now+horizon*86400000,rows=allPoints.filter((point:MountainSnowLineDisplayPoint)=>point.epoch>=now-2*3600000&&point.epoch<=end);if(!rows.length)return[];const step=horizon===1?1:horizon===3?1:2;return rows.filter((_:MountainSnowLineDisplayPoint,index:number)=>index%step===0||index===rows.length-1)},[allPoints,horizon,now]),selected=useMemo(()=>{if(!visible.length)return undefined;const target=selectedEpoch??now;return visible.reduce((best:MountainSnowLineDisplayPoint,point:MountainSnowLineDisplayPoint)=>Math.abs(point.epoch-target)<Math.abs(best.epoch-target)?point:best,visible[0])},[visible,selectedEpoch,now]);\n if(!levels.length||!allPoints.length)return null;\n const summaryPoint=allPoints.find((point:MountainSnowLineDisplayPoint)=>point.epoch>=now)??allPoints[0],snowlineGroups=ensemble?new Map(ensemble.models.map((model:MountainSnowLineModel)=>[model.independenceGroup,model] as const)):null,modelCount=snowlineGroups?.size??1,memberCount=snowlineGroups?[...snowlineGroups.values()].reduce((sum:number,model:MountainSnowLineModel)=>sum+model.members,0):1,summary=`ca. ${Math.round(summaryPoint.median/50)*50} m`,uncertainty=Math.max(0,summaryPoint.p90-summaryPoint.p10),summaryUncertainty=uncertainty>10?`10–90 % ${Math.round(summaryPoint.p10/50)*50}–${Math.round(summaryPoint.p90/50)*50} m`:'Best Match',precipPeriodLabel=mountainSnowLinePrecipPeriods(levels,ensembleDays,horizon,timezone,now);\n const width=760,height=278,left=62,right=22,top=22,bottom=48,plotWidth=width-left-right,plotBottom=height-bottom,plotHeight=plotBottom-top,yMin=0,yMax=4500,y=(value:number)=>{const bounded=Math.min(yMax,Math.max(yMin,Number(value)||0));return top+(yMax-bounded)/(yMax-yMin)*plotHeight},x=(index:number)=>left+18+(visible.length<=1?plotWidth/2:index*(plotWidth-36)/(visible.length-1)),ticks=[0,500,1000,1500,2000,2500,3000,3500,4000,4500],outer=mountainSvgBand(visible,x,y,'p10','p90'),inner=mountainSvgBand(visible,x,y,'p25','p75'),median=mountainSvgLine(visible,x,y,'median'),snowZone=mountainSnowZonePath(visible,x,y,top),rainZone=mountainRainZonePath(visible,x,y,plotBottom),selectedIndex=selected?visible.findIndex((point:MountainSnowLineDisplayPoint)=>point.epoch===selected.epoch):-1,precipSignals=visible.map((point:MountainSnowLineDisplayPoint,index:number)=>({index,point,...mountainSnowLinePrecipSignal(levels,ensembleDays,point.epoch,timezone)})),precipBands=(()=>{const active=precipSignals.filter(signal=>signal.active),bands:{startIndex:number;endIndex:number;signal:typeof active[number]}[]=[];for(const signal of active){const current=bands.at(-1),sameDailyUnresolved=current&&signal.resolution==='daily'&&!signal.timingResolved&&current.signal.resolution==='daily'&&!current.signal.timingResolved&&mountainLocalDateKey(signal.point.epoch,timezone)===mountainLocalDateKey(current.signal.point.epoch,timezone),adjacent=current&&signal.index===current.endIndex+1;if(current&&(sameDailyUnresolved||adjacent&&signal.resolution===current.signal.resolution&&signal.timingResolved===current.signal.timingResolved)){current.endIndex=signal.index;if(signal.strength>current.signal.strength)current.signal=signal}else bands.push({startIndex:signal.index,endIndex:signal.index,signal})}return bands})(),selectedPrecip=selected?mountainSnowLinePrecipSignal(levels,ensembleDays,selected.epoch,timezone):undefined;\n const selectAt=(event:ReactPointerEvent<SVGRectElement>)=>{const rect=event.currentTarget.getBoundingClientRect(),ratio=Math.min(1,Math.max(0,(event.clientX-rect.left)/Math.max(1,rect.width))),index=Math.round(ratio*(visible.length-1));setSelectedEpoch(visible[index]?.epoch??null)};\n const timeLabel=(point:MountainSnowLineDisplayPoint)=>formatInZone(point.epoch,timezone,{weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});\n return <section className={`mountain-snowline-trend${open?' open':''}`}><button type=\"button\" className=\"mountain-snowline-summary\" onClick={()=>setOpen((value:boolean)=>!value)} aria-expanded={open}><span><small>Ensemble · Multi-Modell</small><strong>Schneefallgrenze</strong><em>{summary} · {summaryUncertainty}</em></span><span className=\"mountain-snowline-summary-meta\"><b>{modelCount} Modellfamilien</b><small>{memberCount} Member-Äquiv.</small>{open?<ChevronUp size={17}/>:<ChevronDown size={17}/>}</span></button>{open?<div className=\"mountain-snowline-content\"><header><div className=\"mountain-snowline-horizons\" role=\"group\" aria-label=\"Zeitraum Schneefallgrenze\">{([1,3,7,14] as MountainSnowLineHorizon[]).map((days:MountainSnowLineHorizon)=><button key={days} type=\"button\" className={horizon===days?'active':''} onClick={()=>{setHorizon(days);setSelectedEpoch(null)}}>{days} T</button>)}</div>{ensemble?<small>{ensemble.models.map((model:MountainSnowLineModel)=>model.label).join(' · ')}</small>:<small>Ensemble derzeit nicht verfügbar · Best-Match-Fallback</small>}</header><div className=\"mountain-snowline-precip-periods\"><b>Niederschlag</b><span>{precipPeriodLabel}</span></div>{selected?<div className=\"mountain-snowline-selected\"><b>{timeLabel(selected)}</b><span>Schneefallgrenze <strong>{Math.round(selected.median/50)*50} m</strong></span><span>10–90 % <strong>{Math.round(selected.p10/50)*50}–{Math.round(selected.p90/50)*50} m</strong></span>{selectedPrecip&&!selectedPrecip.active&&!Number.isFinite(selectedPrecip.amount)&&!Number.isFinite(selectedPrecip.probability)?<span className=\"precip\">Niederschlagsdaten fehlen · keine Entwarnung</span>:null}{selectedPrecip?.active?<span className=\"precip\">{selectedPrecip.resolution==='hourly'?'Niederschlag':selectedPrecip.timingResolved?'Niederschlagsfenster':'Niederschlagstag · Zeitpunkt nicht aufgelöst'} <strong>{Number.isFinite(selectedPrecip.probability)?`${Math.round(selectedPrecip.probability)} %`:'PoP fehlt'} · {Number.isFinite(selectedPrecip.amount)?formatWeatherValue(selectedPrecip.amount,'precipitation'):'Menge fehlt'} {selectedPrecip.amountUnit}</strong></span>:null}<span>{selected.modelCount} Modelle · {selected.memberEquivalent} Member</span></div>:null}<div className=\"mountain-snowline-chart\"><svg viewBox={`0 0 ${width} ${height}`} role=\"img\" aria-label={`Schneefallgrenze für ${horizon} Tage`}>{snowZone?<path d={snowZone} className=\"mountain-snowline-zone snow\"/>:null}{rainZone?<path d={rainZone} className=\"mountain-snowline-zone rain\"/>:null}{precipBands.map((band,index)=>{const spacing=visible.length>1?Math.abs(x(1)-x(0)):10,start=Math.max(left,x(band.startIndex)-spacing*.48),end=Math.min(width-right,x(band.endIndex)+spacing*.48),signal=band.signal,label=signal.resolution==='hourly'?'Niederschlag':signal.timingResolved?'Niederschlagsfenster':'Niederschlagstag · Zeitpunkt nicht aufgelöst';return <rect key={`precip-band-${band.startIndex}-${band.endIndex}-${index}`} x={start} y={top} width={Math.max(4,end-start)} height={plotHeight} rx=\"3\" className={`mountain-snowline-precip${signal.resolution==='daily'&&!signal.timingResolved?' unresolved':''}`} style={{opacity:.06+signal.strength*.12}}><title>{`${label} ${Number.isFinite(signal.probability)?`${Math.round(signal.probability)} %`:'PoP fehlt'} · ${Number.isFinite(signal.amount)?formatWeatherValue(signal.amount,'precipitation'):'Menge fehlt'} ${signal.amountUnit}`}</title></rect>})}{ticks.map((tick:number)=><g key={tick}><line x1={left} x2={width-right} y1={y(tick)} y2={y(tick)} className=\"mountain-snowline-grid\"/><text x={left-8} y={y(tick)+4} textAnchor=\"end\" className=\"mountain-snowline-axis\">{tick>=1000?`${formatDecimalFixed(tick/1000,1)} km`:`${tick} m`}</text></g>)}{levels.map((level:MountainLevelForecast)=><g key={`${level.role}-${level.elevation}`}><line x1={left} x2={width-right} y1={y(level.elevation)} y2={y(level.elevation)} className=\"mountain-snowline-level\"/><g transform={`translate(${left+8},${y(level.elevation)-18})`}><rect width=\"126\" height=\"18\" rx=\"7\" className=\"mountain-snowline-level-pill\"/><text x=\"7\" y=\"12.5\" className=\"mountain-snowline-level-label\">{level.name||mountainLevelLabel(level.role)} · {Math.round(level.elevation)} m</text></g></g>)}{outer?<path d={outer} className=\"mountain-snowline-band outer\"/>:null}{inner?<path d={inner} className=\"mountain-snowline-band inner\"/>:null}{median?<path d={median} className=\"mountain-snowline-line\"/>:null}{visible.map((point:MountainSnowLineDisplayPoint,index:number)=>{const show=horizon<=3?index%2===0:index===0||index===visible.length-1||index%Math.max(1,Math.round(24/(horizon>=7?6:3)))===0;return show?<text key={`t-${point.epoch}`} x={x(index)} y={height-20} textAnchor=\"middle\" className=\"mountain-snowline-time\">{horizon===1?formatInZone(point.epoch,timezone,{hour:'2-digit',minute:'2-digit'}):formatInZone(point.epoch,timezone,{weekday:'short',day:'2-digit'})}</text>:null})}{selectedIndex>=0?<g className=\"mountain-snowline-selection\"><line x1={x(selectedIndex)} x2={x(selectedIndex)} y1={top} y2={plotBottom}/><circle cx={x(selectedIndex)} cy={y(selected!.median)} r=\"6\"/></g>:null}<rect x={left} y={top} width={plotWidth} height={plotHeight} className=\"mountain-snowline-hit\" onPointerDown={selectAt}/></svg></div><footer><span><i className=\"snow\"/>oberhalb der Schneefallgrenze</span><span><i className=\"rain\"/>unterhalb überwiegend Regen</span><span><i className=\"uncertainty\"/>10–90-%-Unsicherheit</span><span><i className=\"precip\"/>Niederschlag erwartet · bis 72 h stündlich, danach 6-h-Fenster bzw. Tageswahrscheinlichkeit</span></footer></div>:null}</section>\n}","function MountainSnowLineTrend({data,ensembleDays}:{data:MountainSportsForecast;ensembleDays:EnsembleDay[]}){\n  const[open,setOpen]=useDisplayPreference('MountainWeather.snowLine.open',false,displayBoolean),[horizon,setHorizon]=useDisplayPreference<MountainSnowLineHorizon>('MountainWeather.snowLine.horizon',3,displayChoice(1,3,7,14)),[selectedEpoch,setSelectedEpoch]=useState<number|null>(null),ensemble=data.snowLineEnsemble,levels=useMemo(()=>[...data.levels].sort((a:MountainLevelForecast,b:MountainLevelForecast)=>a.elevation-b.elevation),[data.levels]),timezone=levels.at(-1)?.weather.timezone;\n const fallback=useMemo<MountainSnowLineDisplayPoint[]>(()=>{if(ensemble?.points?.length)return[];const anchor=levels.at(-1);if(!anchor)return[];const times=(anchor.weather.hourly.time??[]) as string[];return times.map((time,index)=>{const freezing=mountainHourlyValue(anchor,'freezing_level_height',index),temperature850=mountainHourlyValue(anchor,'temperature_850hPa',index),height850=mountainHourlyValue(anchor,'geopotential_height_850hPa',index),epoch=mountainTimeEpoch(anchor.weather,time),median=dwdSnowfallLimit({temperature850,geopotentialHeight850:height850,freezingLevelHeight:freezing});return{epoch,time,median,p25:median,p75:median,p10:median,p90:median,modelCount:1,memberEquivalent:1}}).filter((point:MountainSnowLineDisplayPoint)=>Number.isFinite(point.epoch)&&Number.isFinite(point.median))},[ensemble,levels]);\n const allPoints=(ensemble?.points??fallback) as MountainSnowLineDisplayPoint[],now=Date.now(),visible=useMemo(()=>{const end=now+horizon*86400000,rows=allPoints.filter((point:MountainSnowLineDisplayPoint)=>point.epoch>=now-2*3600000&&point.epoch<=end);if(!rows.length)return[];const step=horizon===1?1:horizon===3?1:2;return rows.filter((_:MountainSnowLineDisplayPoint,index:number)=>index%step===0||index===rows.length-1)},[allPoints,horizon,now]),selected=useMemo(()=>{if(!visible.length)return undefined;const target=selectedEpoch??now;return visible.reduce((best:MountainSnowLineDisplayPoint,point:MountainSnowLineDisplayPoint)=>Math.abs(point.epoch-target)<Math.abs(best.epoch-target)?point:best,visible[0])},[visible,selectedEpoch,now]);\n if(!levels.length||!allPoints.length)return null;\n const summaryPoint=allPoints.find((point:MountainSnowLineDisplayPoint)=>point.epoch>=now)??allPoints[0],snowlineGroups=ensemble?new Map(ensemble.models.map((model:MountainSnowLineModel)=>[model.independenceGroup,model] as const)):null,modelCount=snowlineGroups?.size??1,memberCount=snowlineGroups?[...snowlineGroups.values()].reduce((sum:number,model:MountainSnowLineModel)=>sum+model.members,0):1,summary=`ca. ${Math.round(summaryPoint.median/50)*50} m`,uncertainty=Math.max(0,summaryPoint.p90-summaryPoint.p10),summaryUncertainty=uncertainty>10?`10–90 % ${Math.round(summaryPoint.p10/50)*50}–${Math.round(summaryPoint.p90/50)*50} m`:'Best Match',precipPeriodLabel=mountainSnowLinePrecipPeriods(levels,ensembleDays,horizon,timezone,now);\n const width=760,height=278,left=62,right=22,top=22,bottom=48,plotWidth=width-left-right,plotBottom=height-bottom,plotHeight=plotBottom-top,yMin=0,yMax=4500,y=(value:number)=>{const bounded=Math.min(yMax,Math.max(yMin,Number(value)||0));return top+(yMax-bounded)/(yMax-yMin)*plotHeight},x=(index:number)=>left+18+(visible.length<=1?plotWidth/2:index*(plotWidth-36)/(visible.length-1)),ticks=[0,500,1000,1500,2000,2500,3000,3500,4000,4500],outer=mountainSvgBand(visible,x,y,'p10','p90'),inner=mountainSvgBand(visible,x,y,'p25','p75'),median=mountainSvgLine(visible,x,y,'median'),snowZone=mountainSnowZonePath(visible,x,y,top),rainZone=mountainRainZonePath(visible,x,y,plotBottom),selectedIndex=selected?visible.findIndex((point:MountainSnowLineDisplayPoint)=>point.epoch===selected.epoch):-1,precipSignals=visible.map((point:MountainSnowLineDisplayPoint,index:number)=>({index,point,...mountainSnowLinePrecipSignal(levels,ensembleDays,point.epoch,timezone)})),precipBands=(()=>{const active=precipSignals.filter(signal=>signal.active),bands:{startIndex:number;endIndex:number;signal:typeof active[number]}[]=[];for(const signal of active){const current=bands.at(-1),sameDailyUnresolved=current&&signal.resolution==='daily'&&!signal.timingResolved&&current.signal.resolution==='daily'&&!current.signal.timingResolved&&mountainLocalDateKey(signal.point.epoch,timezone)===mountainLocalDateKey(current.signal.point.epoch,timezone),adjacent=current&&signal.index===current.endIndex+1;if(current&&(sameDailyUnresolved||adjacent&&signal.resolution===current.signal.resolution&&signal.timingResolved===current.signal.timingResolved)){current.endIndex=signal.index;if(signal.strength>current.signal.strength)current.signal=signal}else bands.push({startIndex:signal.index,endIndex:signal.index,signal})}return bands})(),selectedPrecip=selected?mountainSnowLinePrecipSignal(levels,ensembleDays,selected.epoch,timezone):undefined;\n const selectAt=(event:ReactPointerEvent<SVGRectElement>)=>{const rect=event.currentTarget.getBoundingClientRect(),ratio=Math.min(1,Math.max(0,(event.clientX-rect.left)/Math.max(1,rect.width))),index=Math.round(ratio*(visible.length-1));setSelectedEpoch(visible[index]?.epoch??null)};\n const timeLabel=(point:MountainSnowLineDisplayPoint)=>formatInZone(point.epoch,timezone,{weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});\n return <section className={`mountain-snowline-trend${open?' open':''}`}><button type=\"button\" className=\"mountain-snowline-summary\" onClick={()=>setOpen((value:boolean)=>!value)} aria-expanded={open}><span><small>Ensemble · Multi-Modell</small><strong>Schneefallgrenze</strong><em>{summary} · {summaryUncertainty}</em></span><span className=\"mountain-snowline-summary-meta\"><b>{modelCount} Modellfamilien</b><small>{memberCount} Member-Äquiv.</small>{open?<ChevronUp size={17}/>:<ChevronDown size={17}/>}</span></button>{open?<div className=\"mountain-snowline-content\"><header><div className=\"mountain-snowline-horizons\" role=\"group\" aria-label=\"Zeitraum Schneefallgrenze\">{([1,3,7,14] as MountainSnowLineHorizon[]).map((days:MountainSnowLineHorizon)=><button key={days} type=\"button\" className={horizon===days?'active':''} onClick={()=>{setHorizon(days);setSelectedEpoch(null)}}>{days} T</button>)}</div>{ensemble?<small>{ensemble.models.map((model:MountainSnowLineModel)=>model.label).join(' · ')}</small>:<small>Ensemble derzeit nicht verfügbar · Best-Match-Fallback</small>}</header><div className=\"mountain-snowline-precip-periods\"><b>Niederschlag</b><span>{precipPeriodLabel}</span></div>{selected?<div className=\"mountain-snowline-selected\"><b>{timeLabel(selected)}</b><span>Schneefallgrenze <strong>{Math.round(selected.median/50)*50} m</strong></span><span>10–90 % <strong>{Math.round(selected.p10/50)*50}–{Math.round(selected.p90/50)*50} m</strong></span>{selectedPrecip?.active?<span className=\"precip\">{selectedPrecip.resolution==='hourly'?'Niederschlag':selectedPrecip.timingResolved?'Niederschlagsfenster':'Niederschlagstag · Zeitpunkt nicht aufgelöst'} <strong>{Math.round(selectedPrecip.probability)} % · {formatWeatherValue(selectedPrecip.amount,'precipitation')} {selectedPrecip.amountUnit}</strong></span>:null}<span>{selected.modelCount} Modelle · {selected.memberEquivalent} Member</span></div>:null}<div className=\"mountain-snowline-chart\"><svg viewBox={`0 0 ${width} ${height}`} role=\"img\" aria-label={`Schneefallgrenze für ${horizon} Tage`}>{snowZone?<path d={snowZone} className=\"mountain-snowline-zone snow\"/>:null}{rainZone?<path d={rainZone} className=\"mountain-snowline-zone rain\"/>:null}{precipBands.map((band,index)=>{const spacing=visible.length>1?Math.abs(x(1)-x(0)):10,start=Math.max(left,x(band.startIndex)-spacing*.48),end=Math.min(width-right,x(band.endIndex)+spacing*.48),signal=band.signal,label=signal.resolution==='hourly'?'Niederschlag':signal.timingResolved?'Niederschlagsfenster':'Niederschlagstag · Zeitpunkt nicht aufgelöst';return <rect key={`precip-band-${band.startIndex}-${band.endIndex}-${index}`} x={start} y={top} width={Math.max(4,end-start)} height={plotHeight} rx=\"3\" className={`mountain-snowline-precip${signal.resolution==='daily'&&!signal.timingResolved?' unresolved':''}`} style={{opacity:.06+signal.strength*.12}}><title>{`${label} ${Math.round(signal.probability)} % · ${formatWeatherValue(signal.amount,'precipitation')} ${signal.amountUnit}`}</title></rect>})}{ticks.map((tick:number)=><g key={tick}><line x1={left} x2={width-right} y1={y(tick)} y2={y(tick)} className=\"mountain-snowline-grid\"/><text x={left-8} y={y(tick)+4} textAnchor=\"end\" className=\"mountain-snowline-axis\">{tick>=1000?`${formatDecimalFixed(tick/1000,1)} km`:`${tick} m`}</text></g>)}{levels.map((level:MountainLevelForecast)=><g key={`${level.role}-${level.elevation}`}><line x1={left} x2={width-right} y1={y(level.elevation)} y2={y(level.elevation)} className=\"mountain-snowline-level\"/><g transform={`translate(${left+8},${y(level.elevation)-18})`}><rect width=\"126\" height=\"18\" rx=\"7\" className=\"mountain-snowline-level-pill\"/><text x=\"7\" y=\"12.5\" className=\"mountain-snowline-level-label\">{level.name||mountainLevelLabel(level.role)} · {Math.round(level.elevation)} m</text></g></g>)}{outer?<path d={outer} className=\"mountain-snowline-band outer\"/>:null}{inner?<path d={inner} className=\"mountain-snowline-band inner\"/>:null}{median?<path d={median} className=\"mountain-snowline-line\"/>:null}{visible.map((point:MountainSnowLineDisplayPoint,index:number)=>{const show=horizon<=3?index%2===0:index===0||index===visible.length-1||index%Math.max(1,Math.round(24/(horizon>=7?6:3)))===0;return show?<text key={`t-${point.epoch}`} x={x(index)} y={height-20} textAnchor=\"middle\" className=\"mountain-snowline-time\">{horizon===1?formatInZone(point.epoch,timezone,{hour:'2-digit',minute:'2-digit'}):formatInZone(point.epoch,timezone,{weekday:'short',day:'2-digit'})}</text>:null})}{selectedIndex>=0?<g className=\"mountain-snowline-selection\"><line x1={x(selectedIndex)} x2={x(selectedIndex)} y1={top} y2={plotBottom}/><circle cx={x(selectedIndex)} cy={y(selected!.median)} r=\"6\"/></g>:null}<rect x={left} y={top} width={plotWidth} height={plotHeight} className=\"mountain-snowline-hit\" onPointerDown={selectAt}/></svg></div><footer><span><i className=\"snow\"/>oberhalb der Schneefallgrenze</span><span><i className=\"rain\"/>unterhalb überwiegend Regen</span><span><i className=\"uncertainty\"/>10–90-%-Unsicherheit</span><span><i className=\"precip\"/>Niederschlag erwartet · bis 72 h stündlich, danach 6-h-Fenster bzw. Tageswahrscheinlichkeit</span></footer></div>:null}</section>\n}"]]]);
// User decision 25.12.2026: the fixed export also renders the 14-day ensembles and no image leaves before they have loaded.
const reviewedWidgetEnsembleExport=[
 [
  "days:(urlExport.view==='ensemble'?7:urlExport.days) as WidgetDayCount,ensembleMetric:urlExport.ensembleMetric??stored.ensembleMetric,",
  "days:urlExport.days,"
 ],
 [
  " // Both views draw ensemble data: never export or announce an image before it has arrived.\n const ensemblePending=(view==='ensemble'||view==='curve')&&ensembleLoading;\n",
  ""
 ],
 [
  "if(ensemblePending)return;const markReady=async()=>{if(!target||view!=='ensemble'&&previewDays.length<urlExport.days)return;try{if(view==='ensemble')await waitForEnsembleChart(target,()=>active);await waitForWidgetPaint(target);",
  "if(view==='curve'&&ensembleLoading)return;const markReady=async()=>{if(previewDays.length<urlExport.days||!target)return;try{await waitForWidgetPaint(target);"
 ],
 [
  "precipitationDisplayHours,view,n,ensemblePending,ensemble,ensembleMetric,",
  "precipitationDisplayHours,view,n,ensembleLoading,ensemble,"
 ],
 [
  "if(!ref.current||ensemblePending)return null;",
  "if(!ref.current||(view==='curve'&&ensembleLoading))return null;"
 ],
 [
  "disabled={copyState==='working'||ensemblePending}",
  "disabled={copyState==='working'||(view==='curve'&&ensembleLoading)}"
 ],
 [
  "disabled={ensemblePending} onClick={()=>void png()}",
  "disabled={view==='curve'&&ensembleLoading} onClick={()=>void png()}"
 ],
 [
  "-${view==='ensemble'?`ensemble-${WIDGET_URL_ENSEMBLE_METRICS.find(item=>item.metric===ensembleMetric)!.slug}-${WIDGET_URL_ENSEMBLE_DAYS}`:n}tage.png`;a.href=url",
  "-${n}tage.png`;a.href=url"
 ],
 [
  " data-widget-name={loc.name} data-widget-place={`${formatDecimal(loc.latitude,2,2)}°N, ${formatDecimal(loc.longitude,2,2)}°E`}",
  ""
 ],
 [
  "{view==='ensemble'?'Open-Meteo Best Match und Ensembles':widgetForecastSource} · MID v{VERSION}",
  "{widgetForecastSource} · MID v{VERSION}"
 ]
];
function historicalDisplaySource(name,source){
 // Reviewed export studio form: same settings, handlers and storage; only markup and wording differ. Preview and export stay bound to the golden.
 if(name==='Widget')for(const [current,historical] of JSON.parse(read('scripts/fixtures/widget-controls-reviewed.json'))){
  assert.equal(source.split(current).length-1,1,'Reviewed widget controls must occur exactly once: '+current.slice(0,60));
  source=source.replace(current,()=>historical);
 }
 if(name==='Widget')for(const [current,historical] of reviewedWidgetEnsembleExport){assert.equal(source.split(current).length-1,1,'Reviewed ensemble export delta must occur exactly once: '+current.slice(0,60));source=source.replace(current,historical)}
 if(name==='Widget'){  const dynamicWidth="minWidth:view==='cards'?`${previewWidth/16}em`:undefined,";assert.equal(source.split(dynamicWidth).length,2,"One reviewed text-responsive width");source=source.replace(dynamicWidth,"");
}

 // User decision 24.12.2026: coming days share the daily wind resolution of the 7/14-day views.
 if(name==='Widget')for(const key of ['wind','gust']){const current='{dailyWindLabel(d.'+key+',unit,dailyForecastLead(d.date,timezone))}',historical='{wind(d.'+key+',unit)}';assert.equal(source.split(current).length-1,1,'Reviewed daily wind display must occur exactly once: '+key);source=source.replace(current,historical);}
 // Missing wind direction is named instead of drawn as a north arrow; every other character stays pinned.
 for(const [current,historical] of {
  windDirectionDescription:[["if(!Number.isFinite(deg))return'Windrichtung nicht verfügbar';",""]],
  WindDirectionArrow:[["const description=windDirectionDescription(direction);if(!Number.isFinite(direction))return <span role=\"img\" aria-label={description} title={description}>–</span>;const to=windToDegrees(direction),","const to=windToDegrees(direction),description=windDirectionDescription(direction),"]]
 }[name]??[]){assert.equal(source.split(current).length-1,1,name+': reviewed missing-direction delta must occur exactly once');source=source.replace(current,historical);}
 // User request 25.12.2026: the altitude range of an official warning precedes its validity.
 // Reviewed 2026-12-25: official amounts read DWD units and separate widespread from local values.
 if(name==='officialAlertMetric')for(const [current,historical] of [["text=`${alert.headline??''} ${alert.description??''} ${alert.instruction??''}`;\n if(kind==='wind'||kind==='snowdrift'){\n  // Der DWD nennt km/h, m/s und kn nebeneinander: zuerst die gewählte Einheit, sonst umgerechnet.\n  const units:Record<string,{pattern:string;kmh:number}>={kmh:{pattern:'km\\\\s*/\\\\s*h',kmh:1},ms:{pattern:'m\\\\s*/\\\\s*s',kmh:3.6},kn:{pattern:'(?:kn|kt|knoten)\\\\b',kmh:KMH_PER_KT}},symbol=unit==='kmh'?'km/h':unit==='ms'?'m/s':unit==='mph'?'mph':'kt';\n  for(const key of [unit,'kmh','ms','kn']){const source=units[key];if(!source)continue;const value=(number:number)=>key===unit?String(Math.round(number)):wind(number*source.kmh/KMH_PER_KT,unit).replace(/\\s*[^\\d]*$/,''),metric=officialAlertRange(text,source.pattern,(low,high)=>high===undefined||value(low)===value(high)?`${value(low)} ${symbol}`:`${value(low)}–${value(high)} ${symbol}`,'bis ');if(metric)return metric}\n  return''}\n const amount=(unitLabel:string)=>(low:number,high?:number)=>`${formatDecimal(low,0,1)}${high===undefined?'':`–${formatDecimal(high,0,1)}`} ${unitLabel}`;\n if(kind==='heavyRain'||kind==='continuousRain')return officialAlertRange(text,'mm\\\\b|l(?:iter)?\\\\s*(?:/|pro)\\\\s*(?:m²|m2|qm|Quadratmeter)',amount('mm'));\n if(kind==='snow')return officialAlertRange(text,'cm\\\\b',amount('cm'));\n", "text=`${alert.headline??''} ${alert.description??''} ${alert.instruction??''}`,formatValue=(value:number)=>unit==='ms'?`${formatDecimal(value,0,0)} m/s`:unit==='kmh'?`${Math.round(value)} km/h`:unit==='mph'?`${Math.round(value)} mph`:`${Math.round(value)} kt`;if(kind==='wind'||kind==='snowdrift'){const directPattern=unit==='kmh'?/(\\d+(?:[,.]\\d+)?)\\s*km\\s*\\/\\s*h/gi:unit==='ms'?/(\\d+(?:[,.]\\d+)?)\\s*m\\s*\\/\\s*s/gi:unit==='kn'?/(\\d+(?:[,.]\\d+)?)\\s*(?:kn|kt|knoten)\\b/gi:null,directValues=directPattern?uniqueNumbers([...text.matchAll(directPattern)].map(match=>Number(match[1].replace(',','.')))):[];if(directValues.length){const primary=formatValue(directValues[0]),peak=formatValue(directValues.at(-1)!);return directValues.length>1&&primary!==peak?`bis ${primary} · Spitzen ${peak}`:`bis ${peak}`}let kmh=uniqueNumbers([...text.matchAll(/(\\d+(?:[,.]\\d+)?)\\s*km\\s*\\/\\s*h/gi)].map(match=>Number(match[1].replace(',','.'))));if(!kmh.length)kmh=uniqueNumbers([...text.matchAll(/(\\d+(?:[,.]\\d+)?)\\s*m\\s*\\/\\s*s/gi)].map(match=>Number(match[1].replace(',','.'))*3.6));if(!kmh.length)kmh=uniqueNumbers([...text.matchAll(/(\\d+(?:[,.]\\d+)?)\\s*(?:kn|kt|knoten)\\b/gi)].map(match=>Number(match[1].replace(',','.'))*KMH_PER_KT));if(!kmh.length)return'';const primary=wind(kmh[0]/KMH_PER_KT,unit),peak=wind(kmh.at(-1)!/KMH_PER_KT,unit);return kmh.length>1&&primary!==peak?`bis ${primary} · Spitzen ${peak}`:`bis ${peak}`}\n if(kind==='heavyRain'||kind==='continuousRain'){const values=uniqueNumbers([...text.matchAll(/(\\d+(?:[,.]\\d+)?)\\s*mm\\b/gi)].map(match=>Number(match[1].replace(',','.'))));if(!values.length)return'';return values.length>1?`${values[0]}–${values.at(-1)} mm`:`${values[0]} mm`}\n if(kind==='snow'){const values=uniqueNumbers([...text.matchAll(/(\\d+(?:[,.]\\d+)?)\\s*cm\\b/gi)].map(match=>Number(match[1].replace(',','.'))));if(!values.length)return'';return values.length>1?`${values[0]}–${values.at(-1)} cm`:`${values[0]} cm`}\n"], ["\\s*m(?:etern?)?\\b(?!\\s*\\/)/gi", "\\s*m\\b(?!\\s*\\/)/gi"]]){assert.equal(source.split(current).length-1,1,'Reviewed official amount delta must occur exactly once');source=source.replace(current,()=>historical);}
 if(name==='officialAlertValidity')for(const [current,historical] of [["'',altitude=alertAltitudeLabel(alert);return[altitude&&`Nur ${altitude}`,alert.preliminary","'';return[alert.preliminary"]]){assert.equal(source.split(current).length-1,1,'Reviewed warning altitude delta must occur exactly once');source=source.replace(current,historical);}
 if(name==='Widget'){const current="style={{width:`${previewWidth}px`,'--mid-temperature-text':dark?'#f3f8ff':'#11253d'} as CSSProperties}",historical="style={{width:`${previewWidth}px`}}";assert.equal(source.split(current).length-1,1,'Reviewed widget text theme owner must occur exactly once');source=source.replace(current,historical);}
 if(name==='Forecast'){const current='<div className="forecast-barwrap" style={{gridTemplateColumns:\'max-content minmax(0,1fr) max-content\'}}>',historical='<div className="forecast-barwrap">';assert.equal(source.split(current).length-1,1,'Reviewed temperature text must fit its background');source=source.replace(current,historical);}
 if(name==='Forecast')for(const [current,historical] of [["color:minTone.textColor","color:minTone.color"],["color:maxTone.textColor","color:maxTone.color"]]){assert.equal(source.split(current).length-1,1,'Reviewed temperature text delta must occur exactly once');source=source.replace(current,historical);}
 // Only the reviewed calendar-label delta is reversed on the immutable historical comparison copy.
 if(name==='hazardValidityLabel')for(const [current,historical] of [
  ["dateKey=(value:number)=>localDateInZone(displayTimeZone(timezone),value)","dateKey=(value:number)=>formatInZone(value,timezone,{year:'numeric',month:'2-digit',day:'2-digit'})"],
  ["tomorrow=addForecastDays(today,1)","tomorrow=dateKey(now+24*60*60*1000)"]
 ]){assert.equal(source.split(current).length-1,1,'Reviewed warning calendar delta must occur exactly once');source=source.replace(current,historical);}
 if(name==='MountainSnowLineTrend')for(const [current,historical] of approvedMountainSnowLineTrendRevisions){
  assert.equal(source.split(current).length-1,1,'MountainSnowLineTrend .449 approved NoData/DST fragment must occur exactly once');
  source=source.replace(current,historical);
 }
 if(name==='mountainSvgBand'){
  assert.equal(source,reviewedMountainSvgBand[0],'mountainSvgBand must preserve the reviewed NaN-gap-safe .449 implementation');
  source=reviewedMountainSvgBand[1];
 }
 const reviewed=reviewedNoDataMountains.get(name);
 if(reviewed){assert.equal(source,reviewed[0],name+': changed v.408 NoData declaration differs from explicitly reviewed source');source=reviewed[1]}
 // Preserve the approved CSS baseline while checking the exact season/data separation.
 if(name==='MountainSki')for(const [current,historical] of [
  [
    " const[forecastData,setData]",
    " const[data,setData]"
  ],
  [
    "  // Season is a display choice. Resolve automatic season with the weather data once.\n  mountainSportsForecast(loc,{...config,season:'auto'},controller.signal,update=>{",
    "  mountainSportsForecast(loc,config,controller.signal,update=>{"
  ],
  [
    "config.enabled,config.middleEnabled,config.valleyElevation,config.valleyName",
    "config.enabled,config.season,config.middleEnabled,config.valleyElevation,config.valleyName"
  ],
  [
    " const data=forecastData&&config.season!=='auto'&&forecastData.season!==config.season\n  ?{...forecastData,season:config.season}\n  :forecastData;\n",
    ""
  ]
]){
  assert.equal(source.split(current).length-1,1,'MountainSki .515 reviewed season projection differs: '+current.slice(0,60));
  source=source.replace(current,historical);
 }
 if(name==='Widget'){
  const dailyAmountCurrent="<DailyPrecipitationValue compact date={d.date} timeZone={timezone} point={d.precipitationAvailable===false?NaN:d.precipitation} snowfall={d.snowfall} evidence={ensemble.find(row=>row.date===d.date)?.precipitationRange} fallbackLabel={precipitationAmountLabel(d)}><Droplets size={12}/></DailyPrecipitationValue>",dailyAmountPrevious="<b><Droplets size={12}/>{precipitationAmountLabel(d)}</b>";
  assert.equal(source.split(dailyAmountCurrent).length,2,"Reviewed daily amount consumer must occur once");source=source.replace(dailyAmountCurrent,dailyAmountPrevious);
  const badgeThemeProp=" temperatureBadgeTheme={dark?'dark':'light'}";
  assert.equal(source.split(badgeThemeProp).length,2,'Reviewed explicit curve badge theme must occur once');source=source.replace(badgeThemeProp,'');
  const previewOpening="<div className=\"preview widget-preview\" tabIndex={urlExport?undefined:0} role={urlExport?undefined:'region'} aria-label={urlExport?undefined:'Widget-Vorschau'}>",previewPrior="<div className=\"preview widget-preview\">";
  assert.equal(source.split(previewOpening).length,2,"Reviewed keyboard preview opening must occur once");source=source.replace(previewOpening,previewPrior);
  const widthCurrent='widgetWidth=Math.max(420,128+n*104)',widthHistorical='widgetWidth=Math.max(420,128+n*88)';
  assert.equal(source.split(widthCurrent).length,2,'Reviewed widget card width must occur once');source=source.replace(widthCurrent,widthHistorical);
  // Reviewed widget temperature presentation only: restore the exact historic JSX for the immutable comparison.
  const current="<div className=\"widgettemps\"><WidgetTemperatureValue value={d.max} kind=\"max\" ecmwf={ecmwfTemperatureColors} dark={dark}/><WidgetTemperatureValue value={d.min} kind=\"min\" ecmwf={ecmwfTemperatureColors} dark={dark}/></div>",historical="<div className=\"widgettemps\">{(()=>{const maxTone=ecmwfTemperatureTone(d.max),minTone=ecmwfTemperatureTone(d.min);return <><strong className={ecmwfTemperatureColors?'widget-temp-ecmwf':undefined} style={ecmwfTemperatureColors?{'--widget-temp-color':maxTone.color,'--widget-temp-background':maxTone.background,'--widget-temp-border':maxTone.border} as CSSProperties:undefined}>{Math.round(d.max)}°</strong><em className={ecmwfTemperatureColors?'widget-temp-ecmwf':undefined} style={ecmwfTemperatureColors?{'--widget-temp-color':minTone.color,'--widget-temp-background':minTone.background,'--widget-temp-border':minTone.border} as CSSProperties:undefined}>{Math.round(d.min)}°</em></>})()}</div>";
  assert.equal(source.split(current).length,2,'Reviewed widget temperature JSX must occur once');source=source.replace(current,historical);
 }
 if(name==='Widget')for(const [current,historical] of approvedWidgetStorageWiring){
  assert.equal(source.split(current).length-1,1,'Widget v.396 reviewed storage expression must occur exactly once: '+current.slice(0,60));
  source=source.replace(current,historical);
 }

 for(const [current,historical] of displayWiring.get(name)||[]){assert.equal(source.split(current).length-1,1,`${name}: reviewed persistent expression must occur exactly once`);source=source.replace(current,historical)}
 return source;
}
const files=new Map;
for(const item of baseline.declarations){if(!files.has(item.file))files.set(item.file,declarations(item.file));const source=files.get(item.file).get(item.name);assert.ok(source,`Extracted implementation missing: ${item.name}`);assert.equal(createHash('sha256').update(historicalDisplaySource(item.name,source)).digest('hex'),item.sha256,`${item.name}: implementation differs from the approved ${baseline.baselineVersion} golden`);}
const app=read('src/App.tsx');
for(const name of ['MountainWeather','WidgetGenerator'])assert.ok(app.includes(`lazy(()=>import('./${name}')`),`${name} must load on demand`);
assert.ok(!app.includes('function mountainZoneAssessments('),'Mountain implementation must be outside App');
assert.ok(!app.includes('function storedWidgetSettings('),'Widget implementation must be outside App');
for(const file of files.keys())assert.ok(!/from ['"]\.\/App['"]|import\(['"]\.\/App['"]\)/.test(read(file)),`${file}: forbidden reverse dependency into App`);
assert.match(read('src/WidgetGenerator.tsx'),/SevenDayCurveOverview/,'Widget must retain the common curve renderer');
assert.match(read('src/WidgetGenerator.tsx'),/freezeWidgetSvgPaintsForExport/,'PNG export must retain resolved SVG paints');
assert.match(read('src/MountainWeather.tsx'),/mountainSportsForecast\(loc,\{\.\.\.config,season:'auto'\},controller\.signal/,'Mountain data acquisition must retain cancellation');
assert.deepEqual(activeCssSources(root),[...baseline.cssSources.filter(file=>file!=='src/midPollen.css'&&file!=='src/midC18MountainResponsiveFix.css'),'src/midC21CurrentWeather.css','src/midC23CloudAudit.css','src/midC26UpdateRecovery.css','src/midC27CompactProfile.css','src/midC48TabletTimeline.css'],'Only reviewed Pollen and Mountain CSS may leave the original eager cascade; remaining order stays immutable');
const originalEntries=loadCssCascade(root).filter(entry=>!['src/midC21CurrentWeather.css','src/midC23CloudAudit.css','src/midC26UpdateRecovery.css','src/midC27CompactProfile.css','src/midC48TabletTimeline.css'].includes(entry.file));
// Selectors whose classes have no producer were removed and the module text scale was
// unified on 2026-12-23. This exact, digest-pinned inverse restores the previous
// sources on the comparison copy only; production keeps the change.
{
 const raw=gunzipSync(Buffer.from(read('scripts/fixtures/unreachable-css-retirement-20261223.json.gz.base64'),'base64'));
 assert.equal(createHash('sha256').update(raw).digest('hex'),'33370a7f00220367f72c29c234b845fee954d14622db8bc6ad5799adc5c234f3');
 const delta=JSON.parse(raw),blob=source=>createHash('sha1').update('blob '+Buffer.byteLength(source)+String.fromCharCode(0)).update(source).digest('hex');
 assert.equal(delta.base,'1a8f81887b015f5d399fc46e2cc618f71b98bbc4');
 const restored=new Map();
 for(const row of delta.sources){
  let current=read(row.file);
  // Widget phase/legend parity is an intentional production change; replay ONLY
  // its exact reverse on this historical comparison copy, before the older inverse.
  if(row.file==='src/styles-src/00-foundation.css'){
   assert.equal(blob(current),'5ef10a456a94d1753ae6adab7ef1a7b5cbfd6931','Reviewed Widget CSS');
   const edits=[[338,0,";color-scheme:dark;--bg:#06101d;--surface:#0b1727;--s2:#102136;--s3:#152a42;--text:#eef6ff;--muted:#bcd0de;--border:rgba(151,179,206,.16);--primary:#2e91ff;--accent:#55d5ff;--param-temperature:#df4b3f;--param-temperature-min:#3f86d9;--param-temperature-max:#df4b3f;--param-temperature-max-climate:var(--param-temperature-max);--param-temperature-mean-climate:#f3f6fa;--param-temperature-min-climate:#4f7fc6;--param-precipitation:#2f86ee;--param-precipitation-snow:#a6f0f2;--param-precipitation-mixed:#f59e3b;--param-precipitation-freezing:#ff5a5f;--param-precipitation-storm:#f062d8;--param-pressure:#8469be;--param-wind:#2f9a6c;--param-gust:#8a9f45;--param-cloud:#748596;--param-sunshine:#d6a500;--param-humidity:#2f9e91;--param-dewpoint:#5c8f66;--param-snow:#79a8c6"],[893,0,"color-scheme:light;--bg:#f3f7fb;--surface:#fff;--s2:#f5f8fb;--s3:#eaf1f7;--text:#132238;--muted:#526678;--border:rgba(39,74,111,.14);--primary:#087cef;--accent:#00739f;--param-temperature:#d64236;--param-temperature-min:#2879cc;--param-temperature-max:#d64236;--param-temperature-max-climate:var(--param-temperature-max);--param-temperature-mean-climate:#111827;--param-temperature-min-climate:#174f9e;--param-precipitation:#1258b4;--param-precipitation-snow:#0a989e;--param-precipitation-mixed:#c96a00;--param-precipitation-freezing:#c8202f;--param-precipitation-storm:#c026a8;--param-pressure:#7653ad;--param-wind:#24885d;--param-gust:#718f39;--param-cloud:#667788;--param-sunshine:#a77c00;--param-humidity:#218b7f;--param-dewpoint:#4f7e59;--param-snow:#658fa9;"],[8806,1722,""],[23963,1," "],[24100,1," "],[24654,1," "],[24697,8," footer "],[30208,26,"#2688ff"],[99660,0,".weatherwidget.modern.compact.widget-view-curve .seven-day-curve-rainbar{fill:#258ed0}\n"],[99883,160,""],[100097,381,""],[103178,0,"{margin-top:1px;padding-top:5px;font-size:8px}.weatherwidget.modern.compact.widget-view-curve .seven-day-curve-footer"],[110671,1159,""]];
   let predecessor='',position=0;
   for(const [start,length,previous] of edits){assert.ok(start>=position);predecessor+=current.slice(position,start)+previous;position=start+length}
   predecessor+=current.slice(position);
   assert.equal(blob(predecessor),'b9cbc4b5328b995a592ee2b18c6e16e86ff287ac','Exact pre-Widget stable CSS');
   current=predecessor;
  }
  // Reverse exactly the two removed whole-button opacity rules on this historical copy.
  // The actual candidate retains readable interactive inactive labels and focus.
  if(row.file==='src/styles-src/20-ensemble-composite.css'){
   assert.equal(blob(current),'e45b1c9b8f86b914ceb2d2f2d079467d97201139','Reviewed rain legend accessibility CSS');
   const edits=[[23551,".rain-legend>button.inactive{opacity:.45}"],[57651,".rain-legend button.inactive{opacity:.42}"]];let predecessor='',position=0;
   for(const [start,rule] of edits){assert.ok(start>=position);predecessor+=current.slice(position,start)+rule;position=start;}
   predecessor+=current.slice(position);
   assert.equal(blob(predecessor),'86ef46b680c782054c6d3d52572671f19a4e20cb','Exact pre-accessibility widget CSS');
   current=predecessor;
  }
  assert.equal(blob(current),row.afterBlob,'Reviewed CSS '+row.file);
  let historical='',position=0;
  for(const [start,length,previous] of row.edits){assert.ok(start>=position);historical+=current.slice(position,start)+previous;position=start+length}
  historical+=current.slice(position);assert.equal(blob(historical),row.beforeBlob,'Exact predecessor '+row.file);
  restored.set(row.file,historical);
 }
 const expand=file=>{const tree=postcss.parse(restored.get(file)??read(file),{from:file});tree.walkAtRules('import',rule=>{rule.replaceWith(...expand('src/'+rule.params.slice(3,-1)).nodes)});return tree};
 for(const entry of originalEntries)if(restored.has(entry.file)||entry.original.includes('@import')){entry.original=restored.get(entry.file)??entry.original;entry.tree=expand(entry.file)}
}
// The shared "Ab jetzt" workspace replaces its former card styles. Reconstruct the
// exact promoted .659 sources on this comparison copy only; production keeps the change.
{
 const delta=JSON.parse(read('scripts/fixtures/short-term-workspace-css-retirement-20261223.json'));
 const blob=source=>createHash('sha1').update('blob '+Buffer.byteLength(source)+String.fromCharCode(0)).update(source).digest('hex');
 assert.equal(delta.schema,1);assert.equal(delta.baseStable,'4d22b72d66e27c9d2171ae86fb4231c41444062a');
 assert.deepEqual(delta.sources.map(row=>[row.file,row.beforeBlob,row.afterBlob]),[["src/midC15TodayDensity.css", "b8a89a8aefaa0edaba0b587e4d8432a17378ca6f", "aaa825479255069e5369b52e0f4128aa9f4310ff"],
  ["src/midC16TodayProfileFix.css", "eaceee7b5a9444068d7cd821db2af7c66e20f51b", "b13aad8aa9b75680eb33e2367f232f55da3f0d48"],
  ["src/midC18ResponsivePolish.css", "135ae87fa1ee334184319b2f997bcdba76de3438", "0e27c84172d2ab271a6619f53d29f4173ed4930e"],
  ["src/midC18TodayReleaseFinish.css", "e09b73e23cc638ef66b335e9f4e82d384265ee96", "98c1357ca0c1cdddb3b6fdf5179f9fc01136a956"],
  ["src/midDesign201Today.css", "17664981f07165f4435e84121e85a275363999b2", "47df5faa6a14246f2bc4e980f8dd9cd5406d0195"],
  ["src/styles-src/20-ensemble-composite.css", "52ce87dec77f7466acfe8952a5dc2330818f9323", "69d10ab11eb87e605d0c3234975648155ea3b260"],
  ["src/styles-src/30-modern.css", "84106d5a6b8665f18964ff3e3887d4f539b5c316", "784c68d261b30bc5a8071fac72d5879c1be99b32"]]);
 const retired=/\.cockpit-(?:hourly-(?:chip|day-marker|rain|wind|meta-row|probability-track|more|preview-head)|short-spotlight)|\.cockpit-now90>header/;
 for(const row of delta.sources){
  const entry=originalEntries.find(entry=>entry.file===row.file);assert.ok(entry,row.file);assert.equal(blob(entry.original),row.afterBlob,'Reviewed short-term CSS '+row.file);
  let historical='',position=0;
  for(const edit of row.edits){
   assert.ok(Number.isSafeInteger(edit.start)&&edit.start>=position);
   assert.equal(entry.original.slice(edit.start,edit.start+edit.current.length),edit.current);
   historical+=entry.original.slice(position,edit.start)+edit.previous;position=edit.start+edit.current.length;
  }
  historical+=entry.original.slice(position);
  assert.equal(blob(historical),row.beforeBlob,'Exact .659 predecessor '+row.file);
  postcss.parse(entry.original).walkRules(rule=>assert.ok(!rule.selectors.some(selector=>retired.test(selector)),'Retired short-term selector remains in '+row.file));
  entry.original=historical;entry.tree=postcss.parse(historical,{from:entry.file});
 }
 postcss.parse(read('src/midDesignWeToday.css')).walkRules(rule=>assert.ok(!rule.selectors.some(selector=>retired.test(selector)),'Retired short-term selector remains in the deferred layer'));
 assert.ok(!retired.test(read('src/ForecastCockpit.tsx').replace(/className=(?:"|\{`)/g,'.')),'No producer for retired short-term classes');
}
// R3 removes only proven unmounted selectors. Restore their exact original
// positions on this historical comparison copy; production keeps the retirement.
{
 const delta=JSON.parse(read('scripts/fixtures/r3-unmounted-css-retirement-20261221.json'));
 const blob=source=>createHash('sha1').update('blob '+Buffer.byteLength(source)+String.fromCharCode(0)).update(source).digest('hex');
 assert.equal(delta.schema,1);assert.equal(delta.baseStable,'fb649932b5598e84f420f1a77642c7b15fd99c88');
 const pins=[
  ['src/midC15TodayDensity.css','5f71f87e514ef1197f418a5c64edacf154433f6f','b8a89a8aefaa0edaba0b587e4d8432a17378ca6f',19],
  ['src/midC11TodayRedesign.css','9d932c765be49d83b02b93fa0af7fb6e4b7e1098','65f70053a242c6dda7cf4f6a8ff7c5408a1acc72',1],
  ['src/midDesign.css','1352b2403f7833e0b70029299adadcb4ea2ab8b6','f88b0def8e5bc71f337beb5022901c346f2c0981',4],
  ["src/midC13MobileDensity.css","d0ea656e23bac033cba64d76727531890cc5ef82","8d8c7f7595a11c850b469846f6da17c4eaeed123",51]
 ];
 assert.deepEqual(delta.sources.map(row=>[row.file,row.beforeBlob,row.afterBlob,row.removedRules.length]),pins);
 const retiredSelector=(selector,file)=>file==='src/midC13MobileDensity.css'&&selector.includes('.hero.current-compact')||selector.includes('.dwd-precip-type-disclosure')||selector.includes('.mid-short-term-signature')||selector.includes('.short-term-forecast>.dwd-precipitation-type-radar')||selector.includes(".short-term-forecast>[class*='dwd-precipitation']");
 for(const row of delta.sources){
  const entry=originalEntries.find(entry=>entry.file===row.file);assert.ok(entry);assert.equal(blob(entry.original),row.afterBlob);
  let historical=entry.original,removedLength=0;
  for(const rule of row.removedRules){
   assert.ok(Number.isSafeInteger(rule.start)&&rule.start>=removedLength&&rule.end===rule.start+rule.text.length);
   const ast=postcss.parse(rule.text);assert.equal(ast.nodes.length,1);assert.equal(ast.nodes[0].type,'rule');
   assert.equal(ast.nodes[0].selector,rule.selector);assert.ok(ast.nodes[0].selectors.every(selector=>retiredSelector(selector,row.file)));
   historical=historical.slice(0,rule.start)+rule.text+historical.slice(rule.start);removedLength=rule.end;
  }
  assert.equal(blob(historical),row.beforeBlob,'Exact .655 predecessor, with no changed declarations');
  postcss.parse(entry.original).walkRules(rule=>assert.ok(!rule.selectors.every(selector=>retiredSelector(selector,row.file)),'No unreachable rule remains'));
  entry.original=historical;entry.tree=postcss.parse(historical,{from:entry.file});
 }
 assert.ok(!read('src/DwdPrecipitationTypeRadar.tsx').includes('export function DwdPrecipitationTypeDisclosure'));
 assert.ok(!read('src/MidDesign.tsx').includes('mid-short-term-signature'),'No producer for the retired signature');
 for(const file of ['src/App.tsx','src/ForecastCockpit.tsx','src/ShortTermForecast.tsx'])assert.ok(!read(file).includes('DwdPrecipitationTypeDisclosure'),'No retired image mount');
}
// R4 replaces the legacy hero presentation. Preserve the immutable historical
// comparison while independently checking the exact actual retirement source.
{
 const delta=JSON.parse(read('scripts/fixtures/current-workspace-css-retirement-20261221.json'));
 const blob=source=>createHash('sha1').update('blob '+Buffer.byteLength(source)+String.fromCharCode(0)).update(source).digest('hex');
 assert.equal(delta.schema,1);assert.equal(delta.source,'src/midDesign201Current.css');
 assert.equal(delta.baseStable,'704d89653027f310997ba3dd3137317fc16e6792');
 assert.equal(delta.beforeBlob,'9a4d47992d2187584201122729692dcca099cbaf');
 assert.equal(delta.afterBlob,'f962085175f97e4348921900d6bfdd30ff95cbc0');
 const entry=originalEntries.find(entry=>entry.file===delta.source);assert.ok(entry);
 assert.equal(blob(entry.original),delta.afterBlob,'Exact current retired CSS source');
 assert.equal(blob(delta.historicalBefore),delta.beforeBlob,'Exact promoted predecessor CSS');
 const historical=postcss.parse(delta.historicalBefore),removed=[];
 historical.walkRules(rule=>{if(rule.selectors.every(selector=>selector.includes('.hero.current-compact')&&!/[()]/.test(selector))){removed.push({selector:rule.selector,rule:rule.toString()});rule.remove()}});
 assert.equal(removed.length,51);assert.deepEqual(removed,delta.removedRules);
 assert.equal(historical.toString(),entry.original,'Only the 51 proven unreachable hero rules may be removed');
 const currentAst=ts.createSourceFile('App.tsx',appSource,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);let heroClass=false;
 const visit=node=>{if(ts.isStringLiteralLike(node)&&node.text.split(/\s+/).includes('hero'))heroClass=true;ts.forEachChild(node,visit)};visit(currentAst);
 assert.equal(heroClass,false,'The retired legacy hero class must have no remaining App producer');
 assert.ok(appSource.includes('<WeatherWorkspace title="Aktuelles Wetter"'),'Current must retain its qualified replacement workspace');
 entry.original=delta.historicalBefore;entry.tree=postcss.parse(delta.historicalBefore,{from:entry.file});
}
// Exact reviewed Design Evolution inverse on the historical comparison copy only.
// Production CSS and the unchanged .169 golden/cascade remain independent checks.
const designProjection=JSON.parse(read('scripts/fixtures/design-evolution-20261219-css-projection.json'));
assert.equal(designProjection.stableSha,'1aa1172609f2f64f288621a5d0d795c48b3a195b');
const designBlob=source=>createHash('sha1').update('blob '+Buffer.byteLength(source)+String.fromCharCode(0)).update(source).digest('hex');
for(const descriptor of designProjection.owners){
 const matches=originalEntries.filter(entry=>entry.file===descriptor.file);
 assert.equal(matches.length,1,'One reviewed Design Evolution CSS owner '+descriptor.file);
 const entry=matches[0];
 const inverse=source=>{
  const followups=descriptor.followups??[];
  assert.equal(designBlob(source),followups.at(-1)?.afterBlob??descriptor.candidateBlob,'Complete reviewed Design Evolution candidate '+descriptor.file);
  const reverse=pairs=>{for(const [current,previous] of pairs){
   assert.ok(current.length>0);
   assert.equal(source.split(current).length,2,'Unique reviewed inverse '+descriptor.file);
   source=source.replace(current,previous);
  }};
  // Source fixes must reconstruct each COMPLETE prior candidate in order.
  // Old candidate pins, original stable blobs and .169 golden remain unchanged.
  for(let i=followups.length-1;i>=0;i--){
   const delta=followups[i];
   assert.equal(delta.beforeBlob,i===0?descriptor.candidateBlob:followups[i-1].afterBlob,'Contiguous reviewed CSS source chain');
   assert.equal(designBlob(source),delta.afterBlob,'Complete follow-up CSS candidate');
   reverse(delta.pairs);
   assert.equal(designBlob(source),delta.beforeBlob,'Complete prior CSS candidate reconstructed');
  }
  assert.equal(designBlob(source),descriptor.candidateBlob,'Original reviewed Design Evolution candidate retained');
  reverse(descriptor.pairs);
  assert.equal(designBlob(source),descriptor.stableBlob,'Complete promoted predecessor '+descriptor.file);
  return source;
 };
 assert.throws(()=>inverse(entry.original+'\n/* unreviewed */'),/Complete reviewed Design Evolution candidate/);
 const previous=inverse(entry.original);
 entry.original=previous;entry.tree=postcss.parse(previous,{from:entry.file});
}

// Reconstruct only the approved widget delta before the unchanged .628 and older historical SHA guards.
const widgetCssBlob=source=>createHash('sha1').update('blob '+Buffer.byteLength(source)+String.fromCharCode(0)).update(source).digest('hex');
// Reverse only the ten reviewed text-contrast declarations on the historical copy.
// This must reproduce the complete actual .635 CSS blob before older guards run.
{const entry=originalEntries.find(e=>e.file==='src/styles-src/30-modern.css');assert.ok(entry);let prior=entry.original;
 const pairs=[[".cockpit-weather-profile .selected-time-value-pill.precipitation{color:color-mix(in srgb,var(--param-precipitation) 40%,var(--text))}", ".cockpit-weather-profile .selected-time-value-pill.precipitation{color:var(--param-precipitation)}"], [".cockpit-day-pop>span:first-child{min-width:0;color:color-mix(in srgb,var(--param-precipitation) 40%,var(--text))}", ".cockpit-day-pop>span:first-child{min-width:0;color:var(--param-precipitation)}"], [".forecast-meta-rain,.forecast-meta-rain b{color:color-mix(in srgb,var(--param-precipitation) 40%,var(--text))}", ".forecast-meta-rain,.forecast-meta-rain b{color:var(--param-precipitation)}"], [".forecast-meta-rain small{color:color-mix(in srgb,var(--param-precipitation) 40%,var(--text))}", ".forecast-meta-rain small{color:color-mix(in srgb,var(--param-precipitation) 72%,var(--muted))}"], [".forecast-inline-detail-metrics>span:nth-child(2) b{color:color-mix(in srgb,var(--param-precipitation) 40%,var(--text))}", ".forecast-inline-detail-metrics>span:nth-child(2) b{color:var(--param-precipitation)}"], [".cockpit-day-wind small.calm{color:color-mix(in srgb,var(--param-gust) 40%,var(--text))}", ".cockpit-day-wind small.calm{color:var(--param-gust)}"], [".climate-summary .wind .gust-value,.climate-month-grid .gust-value,.climate-windrose .gust-value{color:color-mix(in srgb,var(--param-gust) 40%,var(--text));font-weight:850}", ".climate-summary .wind .gust-value,.climate-month-grid .gust-value,.climate-windrose .gust-value{color:var(--param-gust);font-weight:850}"], [".climate-wind-switch button.gust.active{color:color-mix(in srgb,var(--param-gust) 40%,var(--text))}", ".climate-wind-switch button.gust.active{color:var(--param-gust)}"], [".cockpit-day-rain b{color:color-mix(in srgb,var(--param-precipitation) 40%,var(--text))!important}", ".cockpit-day-rain b{color:var(--param-precipitation)!important}"], [".current-weather-facts>.precip b{color:color-mix(in srgb,var(--param-precipitation) 40%,var(--text))}", ".current-weather-facts>.precip b{color:var(--param-precipitation)}"]];
 for(const [current,previous] of pairs){assert.equal(prior.split(current).length-1,1,'Reviewed parameter text color must occur once');prior=prior.replace(current,previous);}
 assert.equal(widgetCssBlob(prior),'af4ef9fc866f7a28db4b6fc1334c4e5513a7ccca','Parameter text inverse must reconstruct actual .635 CSS exactly');entry.original=prior;entry.tree=postcss.parse(prior);}
 // Reviewed widget-only canonical substitutions. Restore the exact previous owner blobs ONLY in the historical comparison.
 const reviewedWidgetTemperatureCss=[["src/styles-src/00-foundation.css","e71df3f8180c38f6c4969a3181b6cfb86023cb12",[[".weatherwidget.modern.compact.widget-view-cards .widgetday{display:grid;grid-template-rows:auto 48px 2.5em minmax(64px,auto) auto auto;align-content:start;height:100%}",".weatherwidget.modern.compact.widget-view-cards .widgetday{display:grid;grid-template-rows:auto 48px 2.5em 38px auto auto;align-content:start;height:100%}"],[".weatherwidget.modern.compact.widget-view-cards .widgettemps{display:grid;gap:2px;margin:0;justify-content:stretch;align-items:center;text-align:center}",".weatherwidget.modern.compact.widget-view-cards .widgettemps{min-height:38px;margin-top:0;align-items:center}"],[".weatherwidget.modern.compact .widgettemps .widget-temp-ecmwf{display:inline-flex;align-items:center;justify-content:center;padding:2px;border:1px solid var(--widget-temp-border);border-radius:8px;background:var(--widget-temp-background);color:var(--widget-temp-color);font-variant-numeric:tabular-nums;line-height:1.05}",".weatherwidget.modern.compact .widgettemps .widget-temp-ecmwf{display:inline-flex;align-items:center;justify-content:center;min-width:2.15em;padding:2px 4px;border:1px solid var(--widget-temp-border);border-radius:8px;background:var(--widget-temp-background);color:var(--widget-temp-color);font-variant-numeric:tabular-nums;line-height:1.05;text-shadow:0 1px 1px color-mix(in srgb,var(--surface) 74%,transparent)}"],[".weatherwidget.modern.compact.dark .widgettemps .widget-temp-ecmwf{color:color-mix(in srgb,var(--widget-temp-color) 48%,white);background:color-mix(in srgb,var(--widget-temp-color) 15%,#14243a);border-color:color-mix(in srgb,var(--widget-temp-color) 58%,var(--border))}",".weatherwidget.modern.compact.dark .widgettemps .widget-temp-ecmwf{color:color-mix(in srgb,var(--widget-temp-color) 68%,white);background:color-mix(in srgb,var(--widget-temp-color) 15%,var(--surface));border-color:color-mix(in srgb,var(--widget-temp-color) 58%,var(--border));text-shadow:0 1px 2px rgba(0,0,0,.48)}"],[".weatherwidget.modern.compact.light .widgettemps .widget-temp-ecmwf{color:color-mix(in srgb,var(--widget-temp-color) 42%,#16202a);background:color-mix(in srgb,var(--widget-temp-color) 11%,white);border-color:color-mix(in srgb,var(--widget-temp-color) 48%,var(--border))}",".weatherwidget.modern.compact.light .widgettemps .widget-temp-ecmwf{color:color-mix(in srgb,var(--widget-temp-color) 82%,#16202a);background:color-mix(in srgb,var(--widget-temp-color) 11%,white);border-color:color-mix(in srgb,var(--widget-temp-color) 48%,var(--border));text-shadow:0 1px 0 rgba(255,255,255,.75)}"]]],["src/styles-src/30-modern.css","2e4f9eb86bab9a4071ac02d790bae6b12b4c91a6",[[".weatherwidget.modern.compact .widgettemps strong{font-size:26px}",".weatherwidget.modern.compact .widgettemps strong{font-size:22px}"],[".weatherwidget.modern.compact .widgettemps em{font-size:20px}",".weatherwidget.modern.compact .widgettemps em{font-size:17px}"]]]];
 for(const [file,previousSha,pairs] of reviewedWidgetTemperatureCss){const entry=originalEntries.find(item=>item.file===file);assert.ok(entry,'Missing reviewed widget CSS owner '+file);let prior=entry.original;for(const [current,previous] of pairs){assert.equal(prior.split(current).length,2,'Widget CSS inverse anchor '+file);prior=prior.replace(current,previous);}assert.equal(widgetCssBlob(prior),previousSha,'Historical widget CSS reconstruction drift '+file);entry.original=prior;entry.tree=postcss.parse(prior);}
// .628: validate the complete responsive meteogram source, then reverse only
// its one exact reviewed rule on the historical comparison copy. Production
// generation, immutable .169 golden and browser overflow gates stay unchanged.
{
 const entry=originalEntries.find(item=>item.file==='src/styles-src/00-foundation.css');
 assert.ok(entry,'Missing reviewed meteogram CSS owner');
 const blob=source=>createHash('sha1').update('blob '+Buffer.byteLength(source)+String.fromCharCode(0)).update(source).digest('hex');
 assert.equal(blob(entry.original),'e71df3f8180c38f6c4969a3181b6cfb86023cb12','Reviewed .628 meteogram CSS source drift');
 const current=".meteogram-block{overflow-wrap:anywhere;min-width:0;border:1px solid var(--border);border-radius:14px;background:var(--s2);overflow:hidden}.meteogram-block>header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:10px;padding:9px 11px;border-bottom:1px solid var(--border)}.meteogram-block>header strong{display:block;font-size:12px}.meteogram-block>header small{display:block;margin-top:2px;color:var(--muted);font-size:8px}",previous=".meteogram-block{min-width:0;border:1px solid var(--border);border-radius:14px;background:var(--s2);overflow:hidden}.meteogram-block>header{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:9px 11px;border-bottom:1px solid var(--border)}.meteogram-block>header strong,.meteogram-block>header small{display:block}.meteogram-block>header strong{font-size:12px}.meteogram-block>header small{margin-top:2px;color:var(--muted);font-size:8px}";
 assert.equal(entry.original.split(current).length,2,'Exactly one reviewed meteogram rule may change');
 const historical=entry.original.replace(current,previous);
 assert.equal(blob(historical),'e51545823ad6a98a6fabe5d83f69c2744e61bf83','Meteogram historical CSS must reconstruct the complete Stable .627 blob');
 entry.original=historical;entry.tree=postcss.parse(historical,{from:entry.file});
}
// Design Evolution 1.3: retain the immutable historical cascade while admitting
// only the independently measured status/info geometry correction. The actual
// production entries below are loaded separately and are never reconstructed.
const reviewedCurrentSourceInfoCss=[
 [
  "src/styles-src/30-modern.css",
  "2e4f9eb86bab9a4071ac02d790bae6b12b4c91a6",
  "5cff82b49e6f1afb219d77c8cad0b6aee4ab9c49",
  [
   [
    "align-items:center;max-width:none;min-width:0;min-height:48px;padding:7px 9px;border-radius:11px}.hero.current-compact .current-compact-source>aside>span{padding-right:54px}",
    "align-items:flex-start;max-width:none;min-width:0;padding:7px 9px;border-radius:11px}.hero.current-compact .current-compact-source>aside>span{padding-right:30px}"
   ],
   [
    "  .hero.current-compact .current-compact-source>aside{align-items:center}\n}",
    "  .hero.current-compact .current-compact-source>aside{align-items:center}\n  .hero.current-compact .current-compact-source>aside>span{padding-right:26px}\n}"
   ]
  ]
 ],
 [
  "src/midDesign201MobilePolish.css",
  "2dd30254c58aa659321b0cb6193425dbc34c156a",
  "56ed103b32c540d276a3e54e7a48dd02efdd75c2",
  [
   [
    " html[data-mid-design='next'] .hero.current-compact .current-compact-source>aside b{font-size:9.5px!important}",
    " html[data-mid-design='next'] .hero.current-compact .current-compact-source>aside>span{padding-right:24px!important}\n html[data-mid-design='next'] .hero.current-compact .current-compact-source>aside b{font-size:9.5px!important}"
   ]
  ]
 ],
 [
  "src/midDesign201MobileQa.css",
  "46d7ddbd5486b8d8dce284f0477d11ae9f2c7dac",
  "5a38186c700e565b84e04baa658fdfc7efb8465e",
  [
   [
    " .hero.current-compact .current-compact-source>aside{\n  min-height:48px!important;",
    " .hero.current-compact .current-compact-source>aside{\n  min-height:34px!important;"
   ]
  ]
 ]
];
const infoCssBlob=source=>createHash('sha1').update('blob '+Buffer.byteLength(source)+String.fromCharCode(0)).update(source).digest('hex');
for(const [file,currentSha,previousSha,pairs] of reviewedCurrentSourceInfoCss){
 const entry=originalEntries.find(item=>item.file===file);assert.ok(entry,'Missing reviewed source-info CSS owner '+file);
 assert.equal(infoCssBlob(entry.original),currentSha,'Unexpected source-info CSS change '+file);
 let previous=entry.original;
 for(const [current,prior] of pairs){assert.equal(previous.split(current).length,2,'Source-info inverse anchor '+file);previous=previous.replace(current,prior);}
 assert.equal(infoCssBlob(previous),previousSha,'Historical source-info reconstruction drift '+file);
 entry.original=previous;entry.tree=postcss.parse(previous);
}

// QA-only reconstruction of the *immutable* .169 stylesheet fingerprint.
// Production stays split: Pollen CSS remains owned exclusively by its lazy
// component. The original historic ordering is reconstructed only in memory,
// never by relaxing or rewriting the approved golden fixture.
const historicPollenIndex=baseline.cssSources.indexOf('src/midPollen.css');
assert.equal(historicPollenIndex,9,'Pollen must leave exactly its approved original eager slot');
const pollenOnlyCss=read('src/midPollen.css');
assert.ok(read('src/PollenForecast.tsx').startsWith("import './midPollen.css';\n"),'Deferred Pollen component must own the extracted CSS');
assert.ok(pollenOnlyCss.includes('.pollen-forecast')&&pollenOnlyCss.includes(':root[data-theme="high-contrast"]'),'Pollen content and high-contrast contract must stay unchanged');
const pollenWorkspaceTransition=JSON.parse(read('scripts/fixtures/pollen-workspace-css-transition-20261221.json'));
assert.equal(pollenWorkspaceTransition.schema,'mid.pollen-workspace-css-transition.v1');
assert.equal(pollenWorkspaceTransition.base,'1a29f3e71f7d0d4b0a3c6fa6a4f7923252fbde91');
assert.equal(pollenWorkspaceTransition.source,'src/midPollen.css');
assert.equal(pollenWorkspaceTransition.beforeBlob,'e46e11843604aaf9b02aafbcc7e151aaa0426d75');
assert.equal(pollenWorkspaceTransition.afterBlob,'12a12a4e6ccb02c88c94f9b81fa84ca2e93f3a97');
assert.equal(infoCssBlob(pollenOnlyCss),pollenWorkspaceTransition.afterBlob,'Actual lazy Pollen CSS drift');
assert.equal(infoCssBlob(pollenWorkspaceTransition.historicalBefore),pollenWorkspaceTransition.beforeBlob,'Original Pollen CSS evidence drift');
assert.ok(read('src/PollenForecast.tsx').includes('<WeatherWorkspace title="Pollenflug"')&&read('src/PollenForecast.tsx').includes('className="pollen-detail" hidden={!expanded}'),'Bind the reviewed CSS transition to its actual semantic workspace producer');
// Production remains lazy and uses the new source. Only historical equality
// reconstructs the original exact source in its original .169 slot.
originalEntries.splice(historicPollenIndex,0,{file:'src/midPollen.css',original:pollenWorkspaceTransition.historicalBefore,tree:postcss.parse(pollenWorkspaceTransition.historicalBefore)});
const historicMountainIndex=baseline.cssSources.indexOf('src/midC18MountainResponsiveFix.css');
assert.equal(historicMountainIndex,62,'Mountain responsive CSS must retain its original historic slot');
const mountainOwner=JSON.parse(read('scripts/fixtures/mountain-owner-reviewed-delta-20261225.json')).retiredStyle,mountainStyle=mountainOwner.source;
assert.equal(mountainOwner.path,'src/midC18MountainResponsiveFix.css');assert.ok(!existsSync(new URL(mountainOwner.path,root)),'Retired mountain CSS must stay removed');
assert.ok(read('src/MountainWeather.tsx').startsWith("import mountainStyles from './design-recoding/Mountain.module.css';\n"),'Only deferred mountain module may import its stylesheet');
assert.ok(!read('src/midPresentation.css').includes(mountainStyle),'Deferred mountain CSS must not remain in the global build');
const alpineStyle=JSON.parse(read('scripts/fixtures/mountain-alpine-reviewed-delta-20261219.json')).styles;
const styleGitSha=value=>createHash('sha1').update('blob '+Buffer.byteLength(value)+String.fromCharCode(0)).update(value).digest('hex');
assert.equal(alpineStyle.path,'src/midC18MountainResponsiveFix.css');
assert.equal(alpineStyle.beforeSha,'81f54a61e799764fb566dec12d79eac5236f9dc1');assert.equal(alpineStyle.afterSha,'857b21240d01c9373f5d8bad2cb06fa343d8ab87');
assert.equal(styleGitSha(mountainStyle),alpineStyle.afterSha,'Alpine stylesheet full reviewed source drift');
assert.ok(alpineStyle.appended&&mountainStyle.endsWith(alpineStyle.appended));
const historicalMountainStyle=mountainStyle.slice(0,-alpineStyle.appended.length);
assert.equal(styleGitSha(historicalMountainStyle),alpineStyle.beforeSha,'Alpine inverse must restore original canonical CSS');
originalEntries.splice(historicMountainIndex,0,{file:'src/midC18MountainResponsiveFix.css',original:historicalMountainStyle,tree:postcss.parse(historicalMountainStyle)});

const entries=loadCssCascade(root),removed=consolidateCssCascade(entries);
// Atmospheric Precision: exact reviewed neutral colors, light accent and scalable typography.
// Reconstruct only these two SHA-bound source blobs for the historical AST;
// keep the .169 golden and the independent actual-production equality intact.
const atmosphericBlobSha=source=>createHash('sha1').update('blob '+Buffer.byteLength(source)+String.fromCharCode(0)).update(source).digest('hex');
// Normal-text contrast for the canonical opaque light-theme root roles.
// This is a source-token regression, not computed-style or WCAG conformance evidence.
const atmosphericLightRules=postcss.parse(read('src/styles-src/00-foundation.css')).nodes.filter(node=>node.type==='rule'&&node.selectors.includes(':root[data-theme=light]'));
const atmosphericLightRoles=['--text','--muted','--accent','--bg','--surface','--s2','--s3'];
const atmosphericLightDeclarations=atmosphericLightRules.flatMap(rule=>rule.nodes.filter(node=>node.type==='decl'&&atmosphericLightRoles.includes(node.prop)));
for(const role of atmosphericLightRoles)assert.equal(atmosphericLightDeclarations.filter(node=>node.prop===role).length,1,`Exactly one canonical light ${role}`);
const atmosphericLightTokens=new Map(atmosphericLightDeclarations.map(node=>[node.prop,node.value]));
const atmosphericLuminance=color=>{
 assert.match(color,/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i,'Contrast fixture requires an opaque sRGB hex token');
 const hex=color.length===4?color.slice(1).split('').map(v=>v+v).join(''):color.slice(1);
 const rgb=[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
};
for(const fg of ['--text','--muted','--accent'])for(const bg of ['--bg','--surface','--s2','--s3']){
 const a=atmosphericLuminance(atmosphericLightTokens.get(fg)??''),b=atmosphericLuminance(atmosphericLightTokens.get(bg)??'');
 const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 assert.ok(ratio>=4.5,`Canonical light ${fg}/${bg} normal text contrast: ${ratio}`);
}
const atmosphericReviewed=[
 [
  "src/styles-src/00-foundation.css",
  "e51545823ad6a98a6fabe5d83f69c2744e61bf83",
  "6e95b95b55b03edf80fa947919e9afda4e824ee4",
  [
   [
    "--bg:#f3f7fb;--surface:#fff;",
    "--bg:#edf3f8;--surface:#fff;"
   ],
   [
    "--text:#132238;--muted:#526678;",
    "--text:#132238;--muted:#65778b;"
   ],
   [
    "--text:#eef6ff;--muted:#bcd0de;",
    "--text:#eef6ff;--muted:#94a8bc;"
   ],
   [
    "--primary:#087cef;--accent:#00739f;",
    "--primary:#087cef;--accent:#007aa8;"
   ]
  ]
 ],
 [
  "src/midC18TypographyReadability.css",
  "57d0dd381919e1866bd5ec02b013da7ea9ec6b68",
  "105e966a1fa492fde379574ded9f166756394f9e",
  [
   [
    "\nhtml[data-mid-design='next']{\n --mid18-text-label:.75rem;\n --mid18-text-meta:.75rem;\n --mid18-text-body:.875rem;\n --mid18-text-control:.75rem;\n --mid18-text-subhead:1rem;\n --mid18-track-label:.045em;\n}\n",
    "\nhtml[data-mid-design='next']{\n --mid18-text-label:clamp(9px,.68rem,10px);\n --mid18-text-meta:clamp(9px,.66rem,10px);\n --mid18-text-body:clamp(10.5px,.74rem,11.5px);\n --mid18-text-control:clamp(10px,.72rem,11px);\n --mid18-text-subhead:clamp(13px,.9rem,15px);\n --mid18-track-label:.045em;\n}\n"
   ],
   [
    "\nhtml[data-mid-design='next'] .mid-insight strong{\n font-size:.875rem!important;\n line-height:1.25!important;\n letter-spacing:-.008em!important;\n",
    "\nhtml[data-mid-design='next'] .mid-insight strong{\n font-size:13.5px!important;\n line-height:1.25!important;\n letter-spacing:-.008em!important;\n"
   ],
   [
    " .composite-advanced select\n){\n font-size:.75rem!important;\n line-height:1.25!important;\n}\n",
    " .composite-advanced select\n){\n font-size:12px!important;\n line-height:1.25!important;\n}\n"
   ],
   [
    "\nhtml[data-mid-design='next'] .mid-metric>strong{\n font-size:1rem!important;\n line-height:1.15!important;\n}\n\nhtml[data-mid-design='next'] .forecast-meta b{\n font-size:.875rem!important;\n line-height:1.2!important;\n}\n\nhtml[data-mid-design='next'] .warning-event-main strong{\n font-size:.75rem!important;\n line-height:1.25!important;\n white-space:normal!important;\n",
    "\nhtml[data-mid-design='next'] .mid-metric>strong{\n font-size:14.5px!important;\n line-height:1.15!important;\n}\n\nhtml[data-mid-design='next'] .forecast-meta b{\n font-size:12.5px!important;\n line-height:1.2!important;\n}\n\nhtml[data-mid-design='next'] .warning-event-main strong{\n font-size:11.5px!important;\n line-height:1.25!important;\n white-space:normal!important;\n"
   ],
   [
    "/* Mobile readability: preserve density without micro typography. */\n@media(max-width:620px){\n html[data-mid-design='next'] .dashboard-bottom-tabs button span{\n  font-size:.75rem!important;\n }\n html[data-mid-design='next'] .mid-data-status{\n",
    "/* Mobile readability: preserve density without micro typography. */\n@media(max-width:620px){\n html[data-mid-design='next']{\n  --mid18-text-label:9.5px;\n  --mid18-text-meta:9.5px;\n  --mid18-text-body:11px;\n  --mid18-text-control:10.5px;\n  --mid18-text-subhead:14px;\n }\n html[data-mid-design='next'] .dashboard-bottom-tabs button span{\n  font-size:10px!important;\n }\n html[data-mid-design='next'] .mid-data-status{\n"
   ],
   [
    " }\n html[data-mid-design='next'] .water-source{\n  font-size:.75rem!important;\n  line-height:1.38!important;\n }\n html[data-mid-design='next'] .current-compact-source{\n  font-size:.75rem!important;\n  line-height:1.35!important;\n }\n",
    " }\n html[data-mid-design='next'] .water-source{\n  font-size:9px!important;\n  line-height:1.38!important;\n }\n html[data-mid-design='next'] .current-compact-source{\n  font-size:9.5px!important;\n  line-height:1.35!important;\n }\n"
   ],
   [
    "  .composite-advanced select\n ){\n  font-size:max(16px,1rem)!important;\n }\n}\n",
    "  .composite-advanced select\n ){\n  font-size:16px!important;\n }\n}\n"
   ]
  ]
 ]
];
for(const [file,candidateSha,stableSha,pairs] of atmosphericReviewed){
 const matches=originalEntries.filter(entry=>entry.file===file);
 assert.equal(matches.length,1,`${file}: exactly one reviewed owner`);
 const entry=matches[0];
 assert.equal(atmosphericBlobSha(entry.original),candidateSha,`${file}: reviewed Atmospheric Precision source drift`);
 let historical=entry.original;
 for(const [current,previous] of pairs){
  assert.equal(historical.split(current).length-1,1,`${file}: ambiguous reviewed change`);
  historical=historical.replace(current,previous);
 }
 assert.equal(atmosphericBlobSha(historical),stableSha,`${file}: historical source must reconstruct exactly`);
 entry.tree=postcss.parse(historical,{from:file});
}
// C55: ten exact, intentionally reviewed dashboard/common-touch changes.
// Require each complete current fragment exactly once, then restore ONLY it on
// the historical comparison AST. The immutable .169 fingerprint stays intact;
// production generation and semantic equality are still checked independently.
const reviewedC55DashboardCss={
  "src/styles-src/10-features.css": [
    [
      ".dashboard-module-item{display:grid;grid-template-columns:44px minmax(0,1fr) auto;",
      ".dashboard-module-item{display:grid;grid-template-columns:26px minmax(0,1fr) auto;"
    ],
    [
      ".dashboard-module-grip{display:grid;width:44px;height:44px;",
      ".dashboard-module-grip{display:grid;width:26px;height:34px;"
    ],
    [
      "gap:8px;min-width:0;min-height:44px;cursor:pointer}.dashboard-module-item>label>span",
      "gap:8px;min-width:0;cursor:pointer}.dashboard-module-item>label>span"
    ],
    [
      ".dashboard-module-item{grid-template-columns:44px minmax(0,1fr)}",
      ".dashboard-module-item{grid-template-columns:24px minmax(0,1fr)}"
    ]
  ],
  "src/styles-src/30-modern.css": [
    [
      "html[data-mid-density=\"compact\"]{\n --mid-ui-touch:44px;",
      "html[data-mid-density=\"compact\"]{\n --mid-ui-touch:40px;"
    ],
    [
      "@media(hover:none),(pointer:coarse){\n button,[role=\"button\"],summary{\n  -webkit-user-select:none;\n  user-select:none;\n  -webkit-touch-callout:none;\n }\n /* Kompakte Bedienelemente behalten ihre optische Dichte, erhalten aber verlässlichere Touchflächen. */\n .search-input-shell>button,\n .hour-chart-tooltip>header button,\n .short-term-detail>header button,\n .weather-twin-recommendations footer button,\n .long-range-head-actions>button,\n .cockpit-weather-profile__stepper>button,\n .actions .event-center-header-popover>header>button{\n  min-width:44px!important;\n  min-height:44px!important;\n }\n .model-run-button,\n .radarlegend-toggle,\n .weather-twin-site-status>button,\n .mountain-matrix-controls button,\n .detail-legend-toggle,\n .wind-mode-switch button,\n .current-metrics-toggle,\n .cockpit-weather-profile__toggle,\n .rain-cumulative-toggle,\n .cockpit-model-run-button,\n .cockpit-consistency-pill,\n .cockpit-weather-profile__resolution button,\n .event-choice-block.compact button{\n  min-height:44px!important;\n }\n .cockpit-weather-profile__icon-toggle.compact{\n  min-width:44px!important;\n  min-height:44px!important;\n  width:44px!important;\n  height:44px!important;\n }\n /* Verhindert, dass rein dekorative SVG-/Icon-Ebenen selbst das Tap-Ziel werden. */\n button>svg,\n [role=\"button\"]>svg{\n  pointer-events:none;\n }\n}\n\n\n.event-center-header-popover>footer{gap:7px;flex-wrap:wrap}.actions .event-center-header-popover>footer .event-center-header-reload{margin-right:auto}.event-center-header-reload .spin{animation:mid-spin .8s linear infinite}.event-precip-detail-symbol{display:inline-flex;align-items:center;justify-content:center;vertical-align:-2px}.hyperlocal-analysis-compact{display:flex!important;flex-wrap:wrap;gap:2px 7px!important;margin-top:2px!important;color:var(--muted);font-size:9px;line-height:1.2}.hyperlocal-analysis-compact>span{display:inline!important;white-space:nowrap}.hyperlocal-analysis-compact>span+span:before{content:'·';margin-right:7px;color:color-mix(in srgb,var(--muted) 65%,transparent)}.hyperlocal-analysis-info{display:grid;gap:5px;max-width:min(420px,78vw)}.hyperlocal-analysis-info>span,.hyperlocal-analysis-info>small{display:block;line-height:1.4}.hyperlocal-analysis-info>strong{margin-bottom:2px}\n@keyframes mid-spin{to{transform:rotate(360deg)}}\n\n",
      "@media(hover:none),(pointer:coarse){\n button,[role=\"button\"],summary{\n  -webkit-user-select:none;\n  user-select:none;\n  -webkit-touch-callout:none;\n }\n /* Kompakte Bedienelemente behalten ihre optische Dichte, erhalten aber verlässlichere Touchflächen. */\n .search-input-shell>button,\n .hour-chart-tooltip>header button,\n .short-term-detail>header button,\n .weather-twin-recommendations footer button,\n .long-range-head-actions>button,\n .cockpit-weather-profile__stepper>button,\n .actions .event-center-header-popover>header>button{\n  min-width:36px!important;\n  min-height:36px!important;\n }\n .model-run-button,\n .radarlegend-toggle,\n .weather-twin-site-status>button,\n .mountain-matrix-controls button,\n .detail-legend-toggle,\n .wind-mode-switch button,\n .current-metrics-toggle,\n .cockpit-weather-profile__toggle,\n .rain-cumulative-toggle,\n .cockpit-model-run-button,\n .cockpit-consistency-pill,\n .cockpit-weather-profile__resolution button,\n .event-choice-block.compact button{\n  min-height:36px!important;\n }\n .cockpit-weather-profile__icon-toggle.compact{\n  min-width:36px!important;\n  min-height:36px!important;\n  width:36px!important;\n  height:36px!important;\n }\n /* Verhindert, dass rein dekorative SVG-/Icon-Ebenen selbst das Tap-Ziel werden. */\n button>svg,\n [role=\"button\"]>svg{\n  pointer-events:none;\n }\n}\n\n\n.event-center-header-popover>footer{gap:7px;flex-wrap:wrap}.actions .event-center-header-popover>footer .event-center-header-reload{margin-right:auto}.event-center-header-reload .spin{animation:mid-spin .8s linear infinite}.event-precip-detail-symbol{display:inline-flex;align-items:center;justify-content:center;vertical-align:-2px}.hyperlocal-analysis-compact{display:flex!important;flex-wrap:wrap;gap:2px 7px!important;margin-top:2px!important;color:var(--muted);font-size:9px;line-height:1.2}.hyperlocal-analysis-compact>span{display:inline!important;white-space:nowrap}.hyperlocal-analysis-compact>span+span:before{content:'·';margin-right:7px;color:color-mix(in srgb,var(--muted) 65%,transparent)}.hyperlocal-analysis-info{display:grid;gap:5px;max-width:min(420px,78vw)}.hyperlocal-analysis-info>span,.hyperlocal-analysis-info>small{display:block;line-height:1.4}.hyperlocal-analysis-info>strong{margin-bottom:2px}\n@keyframes mid-spin{to{transform:rotate(360deg)}}\n\n"
    ],
    [
      ".dashboard-module-order-actions button{\n  width:44px;\n  min-width:44px;\n  height:44px;\n  min-height:44px;\n}",
      ".dashboard-module-order-actions button{\n  width:32px;\n  min-width:32px;\n  height:32px;\n  min-height:32px;\n}"
    ],
    [
      " .short-term-detail>header button,\n .weather-twin-recommendations footer button,",
      " .short-term-detail>header button,\n .dashboard-module-order-actions button,\n .weather-twin-recommendations footer button,"
    ],
    [
      "@media(pointer:coarse){\n   .ensemble-hazard-tooltip>.ensemble-hazard-compact-row>.mode-info>button{\n    min-width:44px;\n    min-height:44px;\n  }\n}",
      "@media(pointer:coarse){\n  .dashboard-module-order-actions button,\n  .ensemble-hazard-tooltip>.ensemble-hazard-compact-row>.mode-info>button{\n    min-width:36px;\n    min-height:36px;\n  }\n}"
    ]
  ],
  "src/v078.css": [
    [
      ".ensemble-info-close{justify-self:end;min-height:44px;padding:6px 10px;border:1px solid var(--border);border-radius:9px;background:var(--s2);color:var(--text);font-weight:750}",
      ".ensemble-info-close{justify-self:end;min-height:32px;padding:6px 10px;border:1px solid var(--border);border-radius:9px;background:var(--s2);color:var(--text);font-weight:750}"
    ]
  ]
};
for(const entry of originalEntries){
 const pairs=reviewedC55DashboardCss[entry.file];if(!pairs)continue;
 let source=entry.original;
 for(const [current,historical] of pairs){assert.equal(source.split(current).length-1,1,`${entry.file}: C55 dashboard delta must occur exactly once`);source=source.replace(current,historical)}
 entry.tree=postcss.parse(source);
}

// C32 explicitly changes only the two Skybar preview/legend radii. Require the
// new values, then restore just these declarations on the historical comparison
// copy: every other .169 declaration and its order remain golden-checked.
const flatSkyRules=new Map([
 ['src/v078.css','.detaillegend i.sunshine-bar,.detaillegend i.cloudiness-bar,.detaillegend i.precipitation-bar'],
 ['src/midC18NowcastSkybarPolish.css',"html[data-mid-design='next'] .settings-skybar-preview.band i"]
]);
let reviewedRadii=0;
for(const entry of originalEntries){
 const selector=flatSkyRules.get(entry.file);if(!selector)continue;
 entry.tree.walkRules(selector,rule=>rule.walkDecls('border-radius',decl=>{
  assert.equal(decl.value,'0','C32 Skybar preview/legend must have flat ends');
  decl.value='999px';reviewedRadii++;
 }));
}
assert.equal(reviewedRadii,2,'Exactly the two authorized shape changes');
// C36: the reviewed search fix intentionally replaces the root scroll container.
// Require the production values before restoring only these two declarations on
// this historical comparison copy. All remaining .169 semantics/order stay pinned.
const searchRootSelector="html[data-mid-design='next'],html[data-mid-design='next'] body,html[data-mid-design='next'] #root";
let reviewedSearchRoots=0;
for(const entry of originalEntries){
 if(entry.file!=='src/midC14ViewportFixes.css')continue;
 entry.tree.walkRules(searchRootSelector,rule=>{
  const horizontal=rule.nodes.filter(node=>node.type==='decl'&&node.prop==='overflow-x');
  const vertical=rule.nodes.filter(node=>node.type==='decl'&&node.prop==='overflow-y');
  assert.equal(horizontal.length,1,'Exactly one reviewed horizontal root declaration');
  assert.equal(vertical.length,1,'Exactly one reviewed vertical root declaration');
  assert.equal(horizontal[0].value,'clip','Search must retain horizontal clipping without a scroll container');
  assert.equal(vertical[0].value,'visible','Search must remain hittable beyond a short root');
  assert.ok(!horizontal[0].important&&!vertical[0].important,'Root fix must not gain cascade priority');
  horizontal[0].value='hidden';vertical[0].remove();reviewedSearchRoots++;
 });
}
assert.equal(reviewedSearchRoots,1,'Exactly the authorized root overflow rule');
// .378 and the Design 1.12 P2 fine-dot dewpoint legend: undo only the exact
// reviewed declarations in the HISTORICAL comparison AST. Keep the immutable .169
// golden, production rules and existing test strength unchanged. Production CSS and the .169 golden remain intact.
const reviewedThemeColors=[
 [':root','--param-pressure','#8469be','#7b61b7'],
 [':root[data-theme=light]','--param-precipitation-snow','#418bb6','#4f9fc9'],
 [':root[data-theme=light]','--param-sunshine','#a77c00','#bf8d00']
];
const reviewedLineRules=[[".cockpit-meteogram-pro__tooltip-content dt i.dew",0,"background:#71869a","background:var(--param-dewpoint)",1],[".cockpit-meteogram-pro__tooltip-content dt i.rain",0,"background:#2697d8","background:var(--param-precipitation)",1],[".cockpit-meteogram-pro__tooltip-content dt i.wind",0,"background:#3ba66e","background:var(--param-wind)",1],[".cockpit-meteogram-pro__tooltip-content dt i.gust",0,"background:#9c63bb","background:var(--param-gust)",1],[".cockpit-meteogram-pro__tooltip-content dt i.pressure",0,"background:#6d89a5","background:var(--param-pressure)",1],[".cockpit-meteogram-pro__legend i.temperature",0,"width:24px;height:4px;border-radius:999px;background:linear-gradient(90deg,#74b7d8,#ffe391,#f06a46)","width:24px;height:4px;border-radius:999px;background:var(--param-temperature)",1],[".cockpit-weather-profile .cockpit-meteogram-pro__legend i.apparent",0,null,"width:24px;height:2px;border:0;background:repeating-linear-gradient(90deg,var(--apparent-line) 0 5px,transparent 5px 9px)",1],[".cockpit-meteogram-pro__legend i.rain",0,"width:8px;height:14px;border-radius:999px;background:#2697d8","width:8px;height:14px;border-radius:999px;background:var(--param-precipitation)",1],[".cockpit-meteogram-pro__legend i.wind",0,"width:12px;height:12px;border-top:3px solid #3ba66e;border-right:3px solid #3ba66e;transform:rotate(45deg)","width:12px;height:12px;border-top:3px solid var(--param-wind);border-right:3px solid var(--param-wind);transform:rotate(45deg)",1],[".cockpit-weather-profile .gust-line",0,"fill:none;stroke:var(--profile-gust);stroke-width:2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:5 4;opacity:.96","fill:none;stroke:var(--profile-gust);stroke-width:2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:9 4;opacity:.96",2],[".cockpit-weather-profile .cockpit-meteogram-pro__legend i.dewpoint",0,"width:24px;height:0;border-top:2px dotted var(--profile-dew)","width:24px;height:2px;border:0;background:repeating-linear-gradient(90deg,var(--profile-dew) 0 2px,transparent 2px 7px)",1],[".cockpit-weather-profile .cockpit-meteogram-pro__legend i.probability",0,"width:24px;height:0;border-top:2px dashed var(--profile-prob)","width:24px;height:2px;border:0;background:repeating-linear-gradient(90deg,var(--profile-prob) 0 4px,transparent 4px 7px)",1],[".cockpit-weather-profile .cockpit-meteogram-pro__legend i.gust",0,"width:24px;height:0;border-top:2px dashed var(--profile-gust)","width:24px;height:2px;border:0;background:repeating-linear-gradient(90deg,var(--profile-gust) 0 9px,transparent 9px 13px)",1],[".detaillegend i.dewpoint",0,"background:var(--param-dewpoint)!important","background:repeating-linear-gradient(90deg,var(--param-dewpoint) 0 2px,transparent 2px 7px)!important",1],[".detaillegend i.gustline",0,"background:repeating-linear-gradient(90deg,var(--param-gust) 0 7px,transparent 7px 11px)!important","background:repeating-linear-gradient(90deg,var(--param-gust) 0 9px,transparent 9px 13px)!important",1],[".detaillegend i.apparent",0,null,"background:repeating-linear-gradient(90deg,var(--apparent-line) 0 5px,transparent 5px 9px)!important",1],[".detaillegend i.probability",0,null,"background:repeating-linear-gradient(90deg,var(--param-precipitation) 0 4px,transparent 4px 7px)!important",1]];
for(const entry of originalEntries){
 if(entry.file==='src/styles-src/00-foundation.css')for(const [selector,prop,actual,historical] of reviewedThemeColors){
  // A theme may legitimately have multiple :root blocks. Identify the
  // unique canonical token declaration, not an arbitrary selector occurrence.
  const decls=[];
  entry.tree.walkRules(selector,rule=>{
   for(const declaration of rule.nodes||[])
    if(declaration.type==='decl'&&declaration.prop===prop)decls.push(declaration);
  });
  assert.equal(decls.length,1,'Theme property drift '+selector+'/'+prop);
  assert.equal(decls[0].value,actual,'Theme color drift '+prop);decls[0].value=historical;
 }
 if(entry.file==='src/styles-src/30-modern.css')for(const [selector,index,prior,current,count] of reviewedLineRules){
  const rules=[];entry.tree.walkRules(selector,r=>rules.push(r));assert.equal(rules.length,count,'Line CSS selector drift '+selector);
  assert.equal(rules[index].toString(),selector+'{'+current+'}','Line CSS declaration drift '+selector);
  if(prior===null)rules[index].remove();else rules[index].replaceWith(postcss.parse(selector+'{'+prior+'}').first);
 }
}
// v0.9.85.405 reviewed, localized responsive status/retry change. The
// production declarations must be EXACT, then only these two selectors are
// rolled back on the comparison AST to preserve the unchanged .169 golden.
const auditedExtremeHistorical=".extreme-stale{display:flex;align-items:center;gap:7px;margin:0;padding:8px 10px;border:1px solid color-mix(in srgb,#e7b92f 48%,var(--border));border-radius:11px;background:color-mix(in srgb,#e7b92f 10%,var(--surface));color:var(--text);font-size:10px}";
const auditedExtremeCurrent=".extreme-stale{display:flex;align-items:center;flex-wrap:wrap;gap:7px;margin:0;padding:8px 10px;border:1px solid color-mix(in srgb,#e7b92f 48%,var(--border));border-radius:11px;background:color-mix(in srgb,#e7b92f 10%,var(--surface));color:var(--text);font-size:10px;line-height:1.45;overflow-wrap:anywhere}";
const auditedExtremeButton=".extreme-stale>button{min-height:44px;margin-inline-start:auto}";
let auditedExtremeRules=0;
for(const entry of originalEntries){
 if(entry.file!=='src/styles-src/25-extreme-outlook.css')continue;
 entry.tree.walkRules('.extreme-stale',rule=>{
  assert.equal(rule.toString(),auditedExtremeCurrent,'Responsive stale-status CSS drifted from reviewed .405 values');
  rule.replaceWith(postcss.parse(auditedExtremeHistorical).first);auditedExtremeRules++;
 });
 entry.tree.walkRules('.extreme-stale>button',rule=>{
  assert.equal(rule.toString(),auditedExtremeButton,'Retry must retain the reviewed 44px touch target');
  rule.remove();auditedExtremeRules++;
 });
}
assert.equal(auditedExtremeRules,2,'Exactly the two approved extreme-status CSS selectors may differ');
// DA19-01: the smartphone primary scroll axis deliberately changed in .408.
// Exactly one verified production rule may differ; compare its CURRENT complete
// declaration, restore the exact .407 predecessor in the HISTORICAL comparison
// AST only, then retain the immutable .169 cascade fingerprint below.
const reviewedC9ScrollSelector="html[data-mid-design='next'] .forecast-cockpit.modern-workspace[data-workspace-mode='true']";
const reviewedC9ScrollNew="html[data-mid-design='next'] .forecast-cockpit.modern-workspace[data-workspace-mode='true']{\n  min-height:0!important;\n  max-height:none!important;\n  overflow-x:clip!important;\n  overflow-y:visible!important;\n  overscroll-behavior-y:auto!important;\n  -webkit-overflow-scrolling:touch;\n  scroll-padding-bottom:12px!important;\n }";
const reviewedC9ScrollOld="html[data-mid-design='next'] .forecast-cockpit.modern-workspace[data-workspace-mode='true']{\n  min-height:0!important;\n  max-height:var(--mid-mobile-forecast-height,calc(100dvh - 210px - var(--mid-safe-bottom)))!important;\n  overflow-x:hidden!important;\n  overflow-y:auto!important;\n  overscroll-behavior-y:contain!important;\n  -webkit-overflow-scrolling:touch;\n  scroll-padding-bottom:12px!important;\n }";
let reviewedC9ScrollCount=0;
for(const entry of originalEntries){
 if(entry.file!=='src/midC9SmartphoneGate.css')continue;
 entry.tree.walkRules(reviewedC9ScrollSelector,rule=>{
  assert.equal(rule.toString(),reviewedC9ScrollNew,'Responsive primary scroll surface differs from reviewed DA19-01 rule');
  rule.replaceWith(postcss.parse(reviewedC9ScrollOld).first);
  reviewedC9ScrollCount++;
 });
}
assert.equal(reviewedC9ScrollCount,1,'Exactly one DA19-01 mobile portrait scroll surface may differ');
// DA19-15 (.409): the entire four-rule mobile settings header reflow was
// deliberately added so that title, close and section chooser are reachable
// at 320 px. Require the EXACT complete production block and remove ONLY it
// from the historical comparison AST, preserving the immutable .169 golden.
const reviewedSettingsMedia=`@media(max-width:430px){
 .settings-titlebar{flex-wrap:wrap;align-items:center;gap:6px 10px}
 .settings-titlebar>div:first-child{min-width:0;flex:1 1 auto}
 .settings-titlebar .settings-section-direct{order:3;flex:0 0 100%;width:100%!important;max-width:100%;min-width:0!important;margin-left:0!important}
 .settings-titlebar>button{flex:0 0 auto;margin-left:auto}
}`;
let reviewedSettingsMobile=0;
for(const entry of originalEntries){
 if(entry.file!=='src/midC18AuditFollowup.css')continue;
 entry.tree.walkAtRules('media',rule=>{
  if(rule.params!=='(max-width:430px)'||!rule.nodes.some(node=>node.type==='rule'&&node.selector==='.settings-titlebar .settings-section-direct'))return;
  assert.equal(rule.toString(),reviewedSettingsMedia,'DA19-15 mobile 320px rule drifted from reviewed values');
  rule.remove();reviewedSettingsMobile++;
 });
}
assert.equal(reviewedSettingsMobile,1,'Exactly one reviewed DA19-15 mobile settings reflow may differ');
// Design 1.4 (.485): preserve the immutable .169 CSS fingerprint without
// rejecting intentionally improved 14-day readability. Validate the exact
// CURRENT Git blob, reconstruct the exact PREVIOUS blob in the HISTORICAL
// comparison AST only, and let the independent production cascade gate below
// verify that the generated CSS matches all actual, unchanged source order.
const cssGitBlobSha=source=>createHash('sha1').update('blob '+Buffer.byteLength(source)+String.fromCharCode(0)).update(source).digest('hex');
const historicalFourteenOldLabel="html[data-mid-design='next'] .cockpit-fourteen-weather-label{\n min-width:0!important;\n color:var(--muted)!important;\n font-size:11px!important;\n line-height:1.2!important;\n white-space:nowrap!important;\n overflow:hidden!important;\n text-overflow:ellipsis!important;\n}";
const historicalFourteenCurrentLabel="html[data-mid-design='next'] .cockpit-fourteen-weather-label{\n min-width:0!important;\n color:var(--muted)!important;\n font-size:11px!important;\n line-height:1.25!important;\n white-space:normal!important;\n overflow:visible!important;\n overflow-wrap:anywhere!important;\n text-overflow:clip!important;\n}";
const historicalFourteenMobileHeader="/* MID Design 1.4: narrow phones give the complete weather description a full row. */\n@media(max-width:430px){\n html[data-mid-design='next'] .cockpit-fourteen-card.mid-forecast-row>header{\n  grid-template-columns:minmax(0,1fr) auto!important;\n  grid-template-areas:\n   \"heading heading\"\n   \"temps confidence\"!important;\n  align-items:start!important;\n }\n html[data-mid-design='next'] .cockpit-fourteen-heading{\n  min-width:0!important;\n  align-items:start!important;\n }\n html[data-mid-design='next'] .cockpit-fourteen-temps{\n  justify-self:start!important;\n  align-self:center!important;\n }\n html[data-mid-design='next'] .cockpit-fourteen-card.mid-forecast-row .cockpit-consistency-pill,\n html[data-mid-design='next'] .cockpit-fourteen-card.mid-forecast-row .cockpit-fourteen-ensemble-badge{\n  justify-self:end!important;\n  align-self:center!important;\n }\n}\n\n";
const historicalFourteenFonts=[12.5,11,15,11,8.5,7.5,10,9.5,11.5,10.5,8.5,9.5,11.5,9.5,11.5,10.5,14,10.5,9.5,10,9.5,9];
let historicalFourteenRestored=0;
for(const entry of originalEntries){
 if(entry.file!=='src/midC18FourteenReplitFluidGrid.css')continue;
 assert.equal(cssGitBlobSha(entry.original),'6e6d969faf24af9da5104fe85eaa38707eeb250f','14d current CSS drifted from reviewed Design 1.4 source');
 assert.equal(entry.original.split(historicalFourteenCurrentLabel).length,2,'14d reviewed full-text weather label must occur exactly once');
 assert.equal(entry.original.split(historicalFourteenMobileHeader).length,2,'14d narrow-viewport header block must occur exactly once');
 let historicalCss=entry.original.replace(historicalFourteenMobileHeader,'').replace(historicalFourteenCurrentLabel,historicalFourteenOldLabel);
 let fontIndex=0;
 historicalCss=historicalCss.replace(/font-size:([0-9.]+)px!important/g,()=>{
  assert.ok(fontIndex<historicalFourteenFonts.length,'14d unexpected font-size declaration');
  return 'font-size:'+historicalFourteenFonts[fontIndex++]+'px!important';
 });
 assert.equal(fontIndex,historicalFourteenFonts.length,'14d historical font declaration count drifted');
 assert.equal(cssGitBlobSha(historicalCss),'4ec577beee5e4b6be59f913c57d810f3c5143ec9','14d reconstructed historical CSS must match original Stable Git blob');
 entry.tree=postcss.parse(historicalCss,{from:entry.file});
 historicalFourteenRestored++;
}
assert.equal(historicalFourteenRestored,1,'Exactly one 14d candidate may be reverted in historical comparison AST');
const originalRemoved=consolidateCssCascade(originalEntries);
assert.equal(originalRemoved.length,baseline.removedIdenticalCssDeclarations);
assert.equal(cssCascadeFingerprint(originalEntries),baseline.cssCascadeSha256,'Original canonical CSS cascade diverged from .169');
assert.ok(!read('src/ForecastCockpit.tsx').includes("import {ForecastWeatherPhases}"),'Weather phases must remain an async boundary');
const output=read('src/midPresentation.css');
assert.equal(output,renderConsolidatedCss(entries),'Generated CSS does not match canonical ordered sources');
assert.equal(cssCascadeFingerprint(parseCssOutput(output)),cssCascadeFingerprint(entries),'Published stylesheet changed canonical CSS semantics/order');
const main=read('src/main.tsx'),eager=[...main.matchAll(/^import '\.\/(.*\.css)';/gm)].map(m=>m[1]);
assert.deepEqual(eager,['midPresentation.css'],'Eager CSS must have one consolidated entry');
assert.ok(!read('src/v078.ts').includes("import './v078.css'"),'Legacy CSS must not load a second time');
// v0.9.85.248: prove that the tempting 25-extreme stylesheet is not
// independently movable without changing downstream rules or verifying
// computed styles. This is read-only: the canonical CSS cascade stays intact.
const publishedCss=read('src/midPresentation.css');
const extremeSource=read('src/styles-src/25-extreme-outlook.css');
const start=publishedCss.indexOf('/* MID v0.9.66.9 · probabilistic DACH extreme-weather outlook */');
const stop=publishedCss.indexOf('/* v0.9.15.0 · klassische Stundenübersicht */',start+1);
assert.ok(start>0&&stop>start,'CSS ownership audit cannot locate the established extreme-weather segment');
const isolatedBytes=Buffer.byteLength(publishedCss.slice(start,stop));
const laterCss=publishedCss.slice(stop);
const ownedClasses=[...new Set([...extremeSource.matchAll(/\.extreme-[\w-]+/g)].map(match=>match[0]))];
const crossReferenced=ownedClasses.filter(name=>laterCss.includes(name));
assert.ok(crossReferenced.length>0,'Lazy CSS must be reaudited; previously present later overrides changed');
assert.ok(isolatedBytes>0&&isolatedBytes<Buffer.byteLength(publishedCss),'Route CSS candidate must be a proper subsection');
console.log(`CSS split candidate: extreme-weather source ${Buffer.byteLength(extremeSource)} B, consolidated region ${isolatedBytes} B, later shared selectors ${crossReferenced.length}, total emitted source ${Buffer.byteLength(publishedCss)} B. Deferred until DOM/paint parity is proven.`);
console.log(`Module/CSS consolidation: ${baseline.declarations.length} approved extracted declarations, ${removed.length} covered CSS duplicates, order-sensitive .169 CSS cascade equality.`);
// v0.9.85.249: read-only actual HTML-linked initial stylesheet sizes.
// Do not confuse this with full render/paint parity or async module CSS bytes.
const distHtmlUrl=new URL('../dist/index.html',import.meta.url);
if(existsSync(distHtmlUrl)){
 const html=readFileSync(distHtmlUrl,'utf8');
 const distRoot=new URL('../dist/',import.meta.url);
 const tags=[...html.matchAll(/<link\b[^>]*>/g)].map(hit=>hit[0]);
 const urls=[...new Set(tags.filter(tag=>/\brel=["']stylesheet["']/.test(tag)).map(tag=>tag.match(/\bhref=["']([^"']+)["']/)?.[1]).filter(Boolean))];
 const measured=[];
 for(const href of urls){
  const asset=new URL(href,distHtmlUrl);
  assert.ok(asset.href.startsWith(distRoot.href),'Stylesheet URL escapes dist directory');
  assert.ok(existsSync(asset),'HTML references a nonexisting initial stylesheet');
  const bytes=readFileSync(asset);
  measured.push({asset:href,rawBytes:bytes.length,gzipBytes:gzipSync(bytes).length,brotliBytes:brotliCompressSync(bytes).length});
 }
 const raw=measured.reduce((a,b)=>a+b.rawBytes,0),gzip=measured.reduce((a,b)=>a+b.gzipBytes,0),brotli=measured.reduce((a,b)=>a+b.brotliBytes,0);
 console.log('MID initial CSS delivery (HTML stylesheet links only, not async route CSS or measured rendering): '+JSON.stringify({count:measured.length,rawBytes:raw,gzipBytes:gzip,brotliBytes:brotli,assets:measured}));
}else{
 console.log('MID initial CSS delivery not measured: production dist/index.html not present in this test environment');
}

// MID v0.9.85.250: source PR regression must catch every RUC Python syntax
// error *before* CI accepts a PR, independently of the RUC data pipeline.
if(process.env.GITHUB_ACTIONS==='true'){
 const code="import ast; from pathlib import Path; files=sorted(Path('tools/ruc').glob('*.py')); assert files, 'No RUC Python files'; [ast.parse(f.read_text(encoding='utf-8'),filename=str(f)) for f in files]; print(f'RUC-Python syntax gate: {len(files)} sources OK')";
 execFileSync('python3',['-c',code],{cwd:root,stdio:'inherit',timeout:20000});
}
if(process.env.GITHUB_ACTIONS==='true')execFileSync(process.execPath,['scripts/verify-module-css-browser-0985170.mjs'],{cwd:root,stdio:'inherit',timeout:360000});
else if(process.env.MID_BROWSER_QA==='1'){
 // The existing draft CSS preflight selects this aggregate gate, not the
 // standalone widget wrapper. Execute its actual geometry/paint QA here too,
 // without doubling the test in the full source/installer gate.
 execFileSync(process.execPath,['scripts/verify-widget-curve-spacing-browser-0985191.mjs'],{cwd:root,stdio:'inherit',timeout:300000});
 execFileSync(process.execPath,['scripts/verify-module-css-browser-0985170.mjs'],{cwd:root,stdio:'inherit',timeout:360000});
}
