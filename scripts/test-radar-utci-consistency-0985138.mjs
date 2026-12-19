import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const root=new URL('../',import.meta.url),read=path=>readFileSync(new URL(path,root),'utf8'),ts=createRequire(import.meta.url)('typescript-strada');
const load=async source=>import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText).toString('base64'));
const app=read('src/App.tsx'),css=read('src/midC18NowcastSkybarPolish.css'),precipitation=await load(read('src/precipitation.ts')),utci=await load(read('src/utci.ts')),fusion=read('src/forecastFusion.ts'),shortTerm=read('src/ShortTermForecast.tsx'),cockpit=read('src/ForecastCockpit.tsx'),mountain=read('src/mountainSports.ts'),eventPlanner=read('src/EventPlannerPanel.tsx'),waterSports=read('src/WaterSportsPanel.tsx'),weather=read('src/weather.ts');
assert.ok(app.includes('function radarChartAmount(rate:number,nearby=false){return nearby?0:radarIntervalAmount(rate,5)}'));
assert.ok(app.includes('scale=radarAmountScale(Math.max(...displaySegments.map(segment=>radarChartAmount(segment.rate,segment.nearby)),0))'));
assert.ok(app.includes('height:radarBarHeight(radarChartAmount(segment.rate,segment.nearby),scale,segment.nearby)'));
assert.ok(!app.includes('height:radarBarHeight(segment.amount,scale,segment.nearby)'));
assert.ok(app.includes('<div className="radar-nowcast-grid top"/>'));
assert.match(css,/radar-nowcast-yaxis b\{bottom:72px!important\}/);assert.match(css,/radar-nowcast-yaxis span\{bottom:48px!important\}/);assert.match(css,/radar-nowcast-yaxis i\{bottom:24px!important\}/);assert.match(css,/radar-nowcast-grid\.top\{\s*bottom:72px!important/);assert.match(css,/radar-nowcast-grid\.half\{\s*bottom:48px!important/);assert.match(css,/radar-nowcast-axis\{\s*bottom:24px!important/);
assert.equal(precipitation.precipitationIntensityDescriptor('rain',0.5,0,3600,61)?.label,'leicht');assert.equal(precipitation.precipitationIntensityDescriptor('rain',1.9,0,3600,61)?.label,'mäßig');assert.equal(precipitation.precipitationIntensityDescriptor('rain',4.01,0,3600,65)?.label,'stark');
assert.ok(app.includes("return precipitationIntensityDescriptor('rain',value,0,3600,61)?.label??''"));assert.ok(app.includes('currentPrecipIntensityLabel=currentPrecipIntensity?.label??currentObservedIntensityLabel'));assert.ok(!app.includes('currentPrecipIntensityLabel=currentObservedIntensityLabel??currentPrecipIntensity?.label'));
const neutral=utci.calculateUtci(25,25,1,50);assert.ok(Math.abs(neutral-24.6)<0.15,'UTCI neutral reference drifted: '+neutral);
const outdoor=utci.utciFromOutdoorState({temperatureC:25,windKnots:2,humidityPercent:50,cloudPercent:50,uvIndex:0,isDay:false,elevationM:0});assert.ok(outdoor&&Number.isFinite(outdoor.utci));assert.equal(utci.utciCategory(9).label,'Keine thermische Belastung');assert.equal(utci.utciCategory(32).label,'Starke Hitzebelastung');
assert.ok(fusion.includes("apparentKind:'utci'")&&fusion.includes('withCanonicalUtci')&&fusion.includes('utciFromOutdoorState'));assert.ok(shortTerm.includes('utciFromOutdoorState'));assert.ok(cockpit.includes('utciCategory')&&cockpit.includes('utciStressScore'));assert.ok(mountain.includes('utciFromOutdoorState'));assert.ok(eventPlanner.includes('UTCI'));assert.ok(waterSports.includes('UTCI'));assert.ok(weather.includes("apparentKind?:'utci'|'provider-fallback'"));
for(const [name,source] of [['EventPlannerPanel',eventPlanner],['WaterSportsPanel',waterSports]]){assert.ok(!/>Gefühlt</.test(source),name+': visible Gefühlt label remains');assert.ok(!/gefühlte Temperatur/.test(source),name+': old apparent-temperature wording remains');assert.ok(!/· gefühlt /.test(source),name+': old spotlight wording remains')}
// ShortTerm/Cockpit now distinguish actual UTCI from incoming apparent-temperature fallback.
// The dedicated shortterm-utci-provenance regression executes their real renderers.
assert.ok(shortTerm.includes("apparentKind?:Hour['apparentKind']"));
for(const source of [shortTerm,cockpit])assert.ok(source.includes('shortTermApparentLabel')&&source.includes('shortTermApparentDescription'));
assert.ok(cockpit.includes("point.apparentKind!=='utci'"));
assert.ok(!shortTerm.includes('uvIndex:Number(base.uvIndex)||0')&&!shortTerm.includes('uvIndex:Number(current.uvIndex)||0'));
console.log('Radar five-minute intensity scaling/y-axis, shared DWD precipitation labels and app-wide UTCI contract verified.');
