import {readFileSync as readModule} from 'node:fs';
const moduleCss=readModule(new URL('../src/design-recoding/Verification.module.css',import.meta.url),'utf8');
import {readFile} from 'node:fs/promises';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {separateSwiftHost} from './lib/native-widget-swift-runtime.mjs';
const [panel,app,nativeClient,widgetSettings,worker,styles,swift,readme]=await Promise.all([
 readFile(new URL('../src/ForecastVerificationPanel.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/nativeWidget.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/AppleWidgetSettings.tsx',import.meta.url),'utf8'),
 readFile(new URL('../worker/metar-proxy.js',import.meta.url),'utf8'),
 readFile(new URL('../src/styles.css',import.meta.url),'utf8'),
 readFile(new URL('../ios/App/MIDWidgets/MIDWidget.swift',import.meta.url),'utf8'),
 readFile(new URL('../native/apple/README.md',import.meta.url),'utf8')
]);
const failures=[];
// Test the runtime boundary here so every complete widget regression keeps
// these negative controls; no additional shard, workflow or test registration.
const abSwiftHost={GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'MeteoMartini/MID',GITHUB_EVENT_NAME:'pull_request',GITHUB_JOB:'ab_regression',GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/build-parity-qualification.yml@refs/pull/1513/merge',MID_BUILD_CONTAINER_IMAGE:'ghcr.io/meteomartini/mid-ab-system@sha256:1a95f0b6386920ce7704484cfc7e4cebd311cd05856091821f51208bf2127fe3',MID_REGRESSION_SHARD:'core-4/4',MID_AB_ARM:'a'};
for(const arm of ['a','b'])if(separateSwiftHost({...abSwiftHost,MID_AB_ARM:arm})!=='immutable-ab')failures.push('Exact A/B runtime lost its mandatory separate Swift host: '+arm);
for(const [key,value]of [
 ['GITHUB_ACTIONS','false'],['GITHUB_REPOSITORY','other/MID'],['GITHUB_EVENT_NAME','workflow_dispatch'],['GITHUB_JOB','verify_core_shards'],
 ['GITHUB_WORKFLOW_REF','MeteoMartini/MID/.github/workflows/other.yml@refs/pull/1513/merge'],
 ['GITHUB_WORKFLOW_REF','MeteoMartini/MID/.github/workflows/build-parity-qualification.yml@refs/heads/main'],
 ['GITHUB_WORKFLOW_REF',abSwiftHost.GITHUB_WORKFLOW_REF+'\n'],['GITHUB_WORKFLOW_REF',abSwiftHost.GITHUB_WORKFLOW_REF.replace('/1513/','/0/')],
 ['MID_BUILD_CONTAINER_IMAGE',abSwiftHost.MID_BUILD_CONTAINER_IMAGE.replace(/.$/,'0')],['MID_BUILD_CONTAINER_IMAGE','ghcr.io/meteomartini/mid-ab-system:latest'],
 ['MID_AB_ARM','c'],['MID_REGRESSION_SHARD','core-3/4'],['MID_REGRESSION_SHARD','heavy-browser-state']
])if(separateSwiftHost({...abSwiftHost,[key]:value})!==null)failures.push('Unknown A/B context can defer Swift: '+key);
for(const key of Object.keys(abSwiftHost)){const env={...abSwiftHost};delete env[key];if(separateSwiftHost(env)!==null)failures.push('Missing A/B binding can defer Swift: '+key);}
if(separateSwiftHost({})!==null)failures.push('Unidentified runtime can defer Swift.');
// Contract regression: required numeric PoP matches Swift Hour decoding;
// optional availability preserves legacy v1 compatibility. Static layout
// checks are structural, not a physical WidgetKit rendering claim.
const hourlyItem=JSON.parse(await readFile(new URL('../native/apple/widget-feed-v1.schema.json',import.meta.url),'utf8')).properties.hourly.items;
const popRule=hourlyItem.properties.precipitationProbability;
if(!hourlyItem.required?.includes('precipitationProbability')||hourlyItem.required.includes('probabilityAvailable')||popRule.type!=='number'||popRule.minimum!==0||popRule.maximum!==100||hourlyItem.properties.probabilityAvailable.type!=='boolean')failures.push('Hourly widget schema must require numeric PoP but keep the availability marker optional.');
const compactStart=swift.indexOf('private func compactSystemContent('),compactEnd=swift.indexOf('private func content(',compactStart);
const compactLayout=swift.slice(compactStart,compactEnd);
const compactCaseStart=swift.indexOf('case .systemSmall, .systemMedium:'),compactCaseEnd=swift.indexOf('default:',compactCaseStart);
const compactFamily=swift.slice(compactCaseStart,compactCaseEnd);
if(compactStart<0||compactEnd<=compactStart||compactCaseStart<0||compactCaseEnd<=compactCaseStart||!compactFamily.includes('ViewThatFits(in: .vertical)')||!compactFamily.includes('temperatureSize: 28, spacing: 1')||!compactFamily.includes('temperatureSize: family == .systemMedium ? 42 : 36, spacing: 3')||!compactLayout.includes('.fixedSize(horizontal: false, vertical: true)')||compactLayout.includes('Spacer('))failures.push('Compact system widgets must use height-fitting candidates without a Spacer.');
for(const field of ['snapshot.current.temperatureLabel','snapshot.current.condition','day.temperatureMinLabel','day.temperatureMaxLabel','day.precipitationProbabilityLabel','day.sunshineDurationSeconds'])if(!compactLayout.includes(field))failures.push('Compact widget loses '+field);
const need=(text,token,message)=>{if(!text.includes(token))failures.push(message)};
need(panel,'<details className={styles.group} open={profileOpen}','Standortprofil ist nicht einklappbar umgesetzt.');
need(panel,'<strong>Lokales Standortprofil</strong>','Neue Bezeichnung „Lokales Standortprofil“ fehlt.');
need(panel,'aria-label="Ausgewählte Werte des lokalen Standortprofils"','Ausgewählte Profilwerte fehlen in der eingeklappten Zusammenfassung.');
need(panel,"localStorage.setItem('mid:twin-site-profile-open'",'Öffnungszustand des Standortprofils wird nicht gespeichert.');
if(panel.includes('Lokaler Standortfingerabdruck'))failures.push('Alte Bezeichnung „Lokaler Standortfingerabdruck“ ist noch vorhanden.');
need(app,"const LazyAppleWidgetSettings=lazy(()=>import('./AppleWidgetSettings')",'Apple-Widget-Einstellungen sind nicht in App.tsx eingebunden.');
need(app,'<AppleWidgetSettings location={currentLocation} unit={unit}/>','Apple-Widget-Vorbereitung fehlt im Bereich Daten & Synchronisation.');
need(nativeClient,"NATIVE_WIDGET_SCHEMA='mid.native.widget.v1'",'Versionierter nativer Widget-Datenvertrag fehlt.');
need(nativeClient,"'accessoryInline','accessoryCircular','accessoryRectangular','accessoryCorner'",'watchOS-Komplikationsfamilien fehlen im Frontendvertrag.');
need(widgetSettings,'Widgets & Komplikationen','Widget-/Komplikationsstatus fehlt in den Einstellungen.');
need(worker,'async function nativeWidgetFeed(url,env)','Worker-Datenfeed für native Widgets fehlt.');
need(worker,'forecastFusionResponse(fusionUrl,env)','Native Widgets umgehen die kanonische RUC-/Mehrmodell-Fusion.');
need(worker,"if(mode==='native-widget-feed')return nativeWidgetFeed(u,env);",'Workerroute native-widget-feed fehlt.');
need(worker,"schema:'mid.native.widget.v1'",'Worker liefert nicht den erwarteten Widgetvertrag.');
need(moduleCss,'.values{','CSS für die Profilzusammenfassung fehlt.');
for(const family of ['.systemSmall','.systemMedium','.systemLarge','.accessoryInline','.accessoryCircular','.accessoryRectangular','.accessoryCorner'])need(swift,family,`Swift-Widgetfamilie ${family} fehlt.`);
need(readme,'App Group','Native App-Group-Vorbereitung fehlt in der Dokumentation.');

if(!swift.includes('snapshot.current.windGustLabel')||swift.includes('Int(snapshot.current.windGust.rounded())'))failures.push('Native current gust must use the availability-aware overflow-safe label.');
const helperSource=worker.slice(worker.indexOf('function nativeWidgetTemperatureValue('),worker.indexOf('function widgetWindUnit('));
const helpers=new Function(helperSource+';return {value:nativeWidgetWindValue,direction:nativeWidgetWindDirection,fields:nativeWidgetWindFields};')();
for(const invalid of [null,undefined,false,true,'',' ',[],[0],{},-1,NaN,Infinity,-Infinity,'0x10']){
 if(helpers.value(invalid)!==null||helpers.fields(invalid,invalid,invalid).windGustAvailable!==false)failures.push('Malformed wind accepted: '+String(invalid));
}
for(const [input,expected]of [[0,0],['0',0],[' 12.5 ',12.5],['1e2',100]])if(helpers.value(input)!==expected)failures.push('Valid numeric wind rejected');
if(helpers.direction(361,90)!==90||helpers.direction(-1,180)!==180||helpers.direction(360)!==0||helpers.value(null,8)!==8)failures.push('Qualified raw fallback or north direction lost');

// Execute the actual producer parser before the actual Widget adapter.
const producer=await import('data:text/javascript;base64,'+Buffer.from(worker+'\nexport{parseForecastFusionModelPayload,fetchForecastFusionModel,nativeWidgetWindFields,forecastFusionResponse};').toString('base64'));
for(const [input,available] of [[0,true],[12,true],[null,false],[false,false],[-1,false],['',false],[' ',false],[[],false],[{},false]]){
 const payload={timezone:'UTC',utc_offset_seconds:0,hourly:{time:['2026-07-28T10:00'],temperature_2m:[15],precipitation:[0],precipitation_probability:[0],rain:[0],showers:[0],snowfall:[0],weather_code:[1],cloud_cover:[20],is_day:[1],wind_speed_10m:[input],wind_gusts_10m:[input],wind_direction_10m:[input]},daily:{time:['2026-07-28'],temperature_2m_max:[15],temperature_2m_min:[5],weather_code:[1],precipitation_sum:[0],precipitation_probability_max:[0],rain_sum:[0],showers_sum:[0],snowfall_sum:[0],wind_speed_10m_max:[input],wind_gusts_10m_max:[input],wind_direction_10m_dominant:[input]}};
 const parsed=producer.parseForecastFusionModelPayload(payload,{id:'fixture'},'best_match');
 for(const row of [parsed.hours[0],parsed.days[0]]){
  if(!row)throw Error('Valid parser fixture unexpectedly rejected');
  const wire=producer.nativeWidgetWindFields(row.wind,row.gust,row.direction);
  if(wire.windSpeedAvailable!==available||wire.windGustAvailable!==available||wire.windDirectionAvailable!==available)failures.push('Actual parser->widget incorrectly confirms invalid wind: '+JSON.stringify(input));
  const cached=JSON.parse(JSON.stringify(row));
  if(producer.nativeWidgetWindFields(cached.wind,cached.gust,cached.direction).windGustAvailable!==available)failures.push('Parser JSON roundtrip loses wind availability');
 }
}
const snapshot=await readFile(new URL('../ios/App/MIDWidgets/MIDWidgetSnapshot.swift',import.meta.url),'utf8');
if(!snapshot.includes('available == true,')||snapshot.includes('available == true || value > 0'))failures.push('Maskless positive legacy gust can still be displayed as observed');
if(!swift.includes('snapshot.units.windLabel')||!snapshot.includes('case "kn": return "kt"')||!snapshot.includes('case "kmh": return "km/h"')||!snapshot.includes('case "ms": return "m/s"'))failures.push('Widget wind unit must be formatted for users, not API spellings');


// The first start loads the toolchain from a cold disk; it gets the same limit as the compiles below.
const swiftTool=spawnSync('swift',['--version'],{encoding:'utf8',timeout:120000});
if(swiftTool.error?.code==='ENOENT'){
 // The mandatory native Source/Installer Core4 host compiles Swift; both
 // immutable container lanes retain every JS/wire assertion. Draft is only
 // prequalification: exact-head host RED/GREEN evidence is required for Ready.
 const separateHost=separateSwiftHost(process.env);
 if(separateHost)console.log('MID_SWIFT_WIND_CODABLE_SEPARATE: '+separateHost+'; mandatory native host owns Swift compilation; this is not native acceptance.');
 else if(process.env.GITHUB_ACTIONS==='true'||/^\d+$/.test(process.env.GITHUB_RUN_ID||''))failures.push('Native Swift Codable qualification requires the existing runner Swift compiler.');
 else console.log('MID_SWIFT_WIND_CODABLE_PENDING: local Swift compiler absent; no native acceptance.');
}else if(swiftTool.status!==0)failures.push('Swift toolchain failed: '+(swiftTool.stderr||swiftTool.error?.message||swiftTool.status));
else{
 const swiftDir=mkdtempSync(join(tmpdir(),'mid-widget-swift-'));
 const driver="\nimport Foundation\nfunc run() throws {\nvar checks = 0\nvar failures = 0\nfunc check(_ value: Bool, _ label: String) {\n    checks += 1\n    if !value { failures += 1; print(\"FAILED: \\(label)\") }\n}\nstruct LegacyWindDecoder: Decodable { let windGust: Double }\nlet flags: [Bool?] = [nil, false, true]\nlet values: [(Double, String)] = [(0, \"0\"), (12, \"12\"), (12.5, \"13\")]\nfor (value, label) in values {\n    for flag in flags {\n        var wire: [String: Any] = [\n            \"time\": \"2026-07-28T10:00\", \"temperature\": 0.0,\n            \"apparentTemperature\": 0.0, \"precipitation\": 0.0,\n            \"weatherCode\": 1, \"condition\": \"Klar\", \"symbolName\": \"sun.max.fill\",\n            \"windSpeed\": 12.0, \"windGust\": value, \"windDirection\": 0.0, \"isDay\": true\n        ]\n        if let flag { wire[\"windGustAvailable\"] = flag }\n        let data = try JSONSerialization.data(withJSONObject: wire)\n        let current = try JSONDecoder().decode(MIDWidgetSnapshot.Current.self, from: data)\n        check(current.windGustAvailable == flag, \"optional availability decode\")\n        check(current.windGustLabel == (flag == true ? label : \"–\"), \"known and legacy gust label\")\n        let encoded = try JSONEncoder().encode(current)\n        let roundtrip = try JSONDecoder().decode(MIDWidgetSnapshot.Current.self, from: encoded)\n        check(roundtrip.windGustAvailable == flag && roundtrip.windGustLabel == current.windGustLabel, \"Codable roundtrip\")\n        check(try JSONDecoder().decode(LegacyWindDecoder.self, from: encoded).windGust == value, \"legacy numeric decoder unchanged\")\n        wire[\"windGustAvailable\"] = NSNull()\n        let nullData = try JSONSerialization.data(withJSONObject: wire)\n        let unknown = try JSONDecoder().decode(MIDWidgetSnapshot.Current.self, from: nullData)\n        check(unknown.windGustAvailable == nil && unknown.windGustLabel == \"–\", \"explicit null marker remains unknown\")\n    }\n}\nfor value in [-1.0, Double.nan, Double.infinity, -Double.infinity, Double.greatestFiniteMagnitude] {\n    check(MIDWidgetSnapshot.windLabel(value, available: true) == \"–\", \"invalid/overflow cannot crash or display\")\n}\nfor (wire, label) in [(\"kn\", \"kt\"), (\"kmh\", \"km/h\"), (\"ms\", \"m/s\"), (\"mph\", \"mph\"), (\"unknown\", \"–\")] {\n    let units = MIDWidgetSnapshot.Units(temperature: \"°C\", precipitation: \"mm\", wind: wire, sunshineDuration: \"s\")\n    check(units.windLabel == label, \"display wind unit\")\n    let decoded = try JSONDecoder().decode(MIDWidgetSnapshot.Units.self, from: JSONEncoder().encode(units))\n    check(decoded.wind == wire && decoded.windLabel == label, \"transport unit unchanged\")\n}\nprint(failures == 0 ? \"MID_SWIFT_WIND_CODABLE_PASS checks=\\(checks)\" : \"MID_SWIFT_WIND_CODABLE_FAIL checks=\\(checks) failures=\\(failures)\")\nif failures > 0 { exit(1) }\n\n}\ntry run()\n";
 try{
  console.log(swiftTool.stdout.trim());
  const currentPath=join(swiftDir,'Current.swift'),legacyPath=join(swiftDir,'Legacy.swift');
  const currentSource=snapshot+'\n'+driver;
  const legacySource=snapshot.replace('guard value.isFinite, value >= 0, available == true,','guard value.isFinite, value >= 0, available != false, available == true || value > 0,')+'\n'+driver;
  if(legacySource===currentSource)throw Error('Legacy negative control preimage drift');
  writeFileSync(legacyPath,legacySource);
  const red=spawnSync('swift',[legacyPath],{encoding:'utf8',timeout:120000,maxBuffer:1024*1024});
  if(red.status!==1||!red.stdout.includes('MID_SWIFT_WIND_CODABLE_FAIL'))failures.push('Swift legacy negative control must fail on assertions, not compiler/setup: '+red.stdout+red.stderr);
  writeFileSync(currentPath,currentSource);
  const green=spawnSync('swift',[currentPath],{encoding:'utf8',timeout:120000,maxBuffer:1024*1024});
  if(green.status!==0||!green.stdout.includes('MID_SWIFT_WIND_CODABLE_PASS'))failures.push('Actual Swift Codable/formatter checks failed: '+green.stdout+green.stderr);
  else console.log('MID Swift legacy RED -> current GREEN: '+green.stdout.trim());
 }finally{rmSync(swiftDir,{recursive:true,force:true})}
}

const originalFetch=globalThis.fetch;
let temperatureFixture=0,windFixture=null;
globalThis.fetch=async input=>{
 const url=new URL(typeof input==='string'?input:input.url);
 if(url.hostname==='api.open-meteo.com'&&String(url.searchParams.get('models')||'').includes(','))return new Response(JSON.stringify({error:true,reason:'fusion fixture unavailable'}),{status:500,headers:{'content-type':'application/json'}});
 if(url.hostname==='api.open-meteo.com'){
  const payload={
  latitude:50.8,longitude:7.0,elevation:60,timezone:'Europe/Berlin',
  current:{time:'2026-07-28T10:00',temperature_2m:23.4,apparent_temperature:23.0,precipitation:0,weather_code:1,wind_speed_10m:8,wind_gusts_10m:12,wind_direction_10m:245,is_day:1},
  hourly:{time:['2026-07-28T10:00','2026-07-28T11:00','2026-07-28T12:00','2026-07-28T13:00','2026-07-28T14:00'],temperature_2m:[23.4,24.1,23.0,23.0,23.0],precipitation:[0,0,0,5,0],precipitation_probability:[0,10,15,null,0],rain:[0,0,0,5,0],showers:[0,0,0,0,0],snowfall:[0,0,0,0,0],weather_code:[1,1,2,63,3],cloud_cover:[20,20,50,100,100],wind_speed_10m:[8,9,10,10,10],wind_gusts_10m:[12,12,14,15,15],wind_direction_10m:[245,250,250,250,250],is_day:[1,1,1,1,1]},
  daily:{time:['2026-07-28'],weather_code:[2],temperature_2m_max:[27],temperature_2m_min:[16],precipitation_sum:[0.2],precipitation_probability_max:[20],wind_gusts_10m_max:[18],sunrise:['2026-07-28T05:50'],sunset:['2026-07-28T21:20']}
  };
  if(temperatureFixture===1){
   payload.current.temperature_2m=false;payload.current.apparent_temperature=null;
   payload.hourly.temperature_2m=[-8,null,false,0,0];
   payload.daily.temperature_2m_max=[0];payload.daily.temperature_2m_min=[' '];
  }else if(temperatureFixture===2){
   payload.current.temperature_2m=0;payload.current.apparent_temperature=-3.5;
  }else if(temperatureFixture===3){
   payload.current.temperature_2m=2;payload.current.apparent_temperature=0;
  }
  if(windFixture!==null){
   payload.current.wind_speed_10m=windFixture.speed;payload.current.wind_gusts_10m=windFixture.gust;payload.current.wind_direction_10m=windFixture.direction;
   payload.hourly.wind_speed_10m=Array(5).fill(windFixture.speed);payload.hourly.wind_gusts_10m=Array(5).fill(windFixture.gust);payload.hourly.wind_direction_10m=Array(5).fill(windFixture.direction);
   payload.daily.wind_speed_10m_max=[windFixture.speed];payload.daily.wind_gusts_10m_max=[windFixture.gust];payload.daily.wind_direction_10m_dominant=[windFixture.direction];
  }
  return new Response(JSON.stringify(payload),{status:200,headers:{'content-type':'application/json'}});
 }
 throw new Error(`Unerwarteter Testabruf: ${url}`);
};
try{
 const module=await import('../worker/metar-proxy.js?native-widget-test='+Date.now());
 const response=await module.default.fetch(new Request('https://mid.test/?mode=native-widget-feed&lat=50.8&lon=7.0&name=Niederkassel&unit=kn'),{}),data=await response.json();
 if(!response.ok||data.schema!=='mid.native.widget.v1'||data.location?.name!=='Niederkassel'||data.hourly?.length!==4||data.daily?.length!==1||data.current?.symbolName!=='cloud.sun.fill')failures.push(`Funktionaler Widgetfeed ungültig: ${JSON.stringify(data)}`);
 if(!data.hourly?.every(hour=>hourlyItem.required.every(key=>Object.hasOwn(hour,key))&&Number.isFinite(hour.precipitationProbability)&&hour.precipitationProbability>=popRule.minimum&&hour.precipitationProbability<=popRule.maximum))failures.push('Produced hourly feed violates the required numeric PoP contract.');
 const missing=data.hourly?.[2],zero=data.hourly?.[3];
 if(missing?.probabilityAvailable!==false||missing?.precipitationProbability!==0||missing?.precipitationAvailable!==true||missing?.precipitation!==5||missing?.weatherCode!==63)failures.push('Native hourly missing PoP suppressed known wet evidence: '+JSON.stringify(missing));
 if(zero?.probabilityAvailable!==true||zero?.precipitationProbability!==0||zero?.precipitation!==0)failures.push('Native hourly explicit zero lost: '+JSON.stringify(zero));
 if(data.current?.temperature!==23.4||data.current?.temperatureAvailable!==true||data.current?.apparentTemperature!==23||data.current?.apparentTemperatureAvailable!==true||data.daily?.[0]?.temperatureMaxAvailable!==true||data.daily?.[0]?.temperatureMinAvailable!==true)failures.push('Known native temperatures lost: '+JSON.stringify(data.current));
 temperatureFixture=1;
 const missingResponse=await module.default.fetch(new Request('https://mid.test/?mode=native-widget-feed&lat=50.81&lon=7.0&name=Niederkassel&unit=kn'),{}),missingData=await missingResponse.json();
 const c=missingData.current,h=missingData.hourly,d=missingData.daily?.[0];
 if(!missingResponse.ok||c?.temperature!==0||c?.temperatureAvailable!==false||c?.apparentTemperatureAvailable!==false)failures.push('Missing current temperature not masked: '+JSON.stringify(c));
 if(JSON.stringify(h?.map(x=>[x.temperature,x.temperatureAvailable]))!==JSON.stringify([[-8,true],[0,false],[0,false],[0,true]]))failures.push('Hourly temperature mask/zero mismatch: '+JSON.stringify(h));
 if(d?.temperatureMax!==0||d?.temperatureMaxAvailable!==true||d?.temperatureMin!==0||d?.temperatureMinAvailable!==false)failures.push('Daily extrema mask mismatch: '+JSON.stringify(d));
 temperatureFixture=2;
 const zeroResponse=await module.default.fetch(new Request('https://mid.test/?mode=native-widget-feed&lat=50.82&lon=7.0&name=Niederkassel&unit=kn'),{}),zeroData=await zeroResponse.json();
 if(!zeroResponse.ok||zeroData.current?.temperature!==0||zeroData.current?.temperatureAvailable!==true||zeroData.current?.apparentTemperature!==-3.5||zeroData.current?.apparentTemperatureAvailable!==true)failures.push('Known freezing/apparent temperature lost: '+JSON.stringify(zeroData.current));
 temperatureFixture=3;
 const apparentZeroResponse=await module.default.fetch(new Request('https://mid.test/?mode=native-widget-feed&lat=50.83&lon=7.0&name=Niederkassel&unit=kn'),{}),apparentZeroData=await apparentZeroResponse.json();
 if(!apparentZeroResponse.ok||apparentZeroData.current?.temperature!==2||apparentZeroData.current?.temperatureAvailable!==true||apparentZeroData.current?.apparentTemperature!==0||apparentZeroData.current?.apparentTemperatureAvailable!==true)failures.push('Known zero apparent temperature lost: '+JSON.stringify(apparentZeroData.current));

 for(const input of [
  {speed:null,gust:null,direction:null,available:[false,false,false],expected:[0,0,0]},
  {speed:0,gust:0,direction:0,available:[true,true,true],expected:[0,0,0]},
  {speed:8,gust:null,direction:null,available:[true,false,false],expected:[8,0,0]},
  {speed:null,gust:12,direction:360,available:[false,true,true],expected:[0,12,0]},
  ...[false,true,' ',[],{},-1,Infinity].map(value=>({speed:value,gust:value,direction:value,available:[false,false,false],expected:[0,0,0]}))
 ]){
  windFixture=input;
  const response=await module.default.fetch(new Request('https://mid.test/?mode=native-widget-feed&lat=51.1&lon=7&unit=kn'),{}),wire=await response.json();
  if(!response.ok)failures.push('Wind fixture request failed');
  for(const row of [wire.current,...wire.hourly]){
   if(JSON.stringify([row.windSpeedAvailable,row.windGustAvailable,row.windDirectionAvailable])!==JSON.stringify(input.available))failures.push('Independent wind availability lost: '+JSON.stringify(input));
   if(JSON.stringify([row.windSpeed,row.windGust,row.windDirection])!==JSON.stringify(input.expected))failures.push('Wind values or missing placeholders differ: '+JSON.stringify(input));
  }
  const single=await producer.fetchForecastFusionModel({id:'fixture',apiIds:['best_match'],maxDays:1},51.1,7,60,{});
  if(!single.days[0])throw Error('Single-model fixture unexpectedly rejected');
  const singleFields=producer.nativeWidgetWindFields(single.days[0].wind,single.days[0].gust,single.days[0].direction);
  if(singleFields.windGustAvailable!==input.available[1]||singleFields.windDirectionAvailable!==input.available[2])failures.push('Single-model daily parser invents known wind');
  if(wire.daily[0].windGustMaxAvailable!==input.available[1]||wire.daily[0].windGustMax!==input.expected[1])failures.push('Daily independent gust missing/zero lost');
 }

 for(const [speed,gust,expectedWind,expectedGust]of [[-1,12,null,12],[null,12,null,12],[false,12,null,12],[null,0,null,0],[-1,0,null,0],[8,null,8,null],[0,0,0,0],[8,12,8,12],[12,0,12,12]]){
  windFixture={speed,gust,direction:0};
  const fusedResponse=await producer.forecastFusionResponse(new URL('https://mid.test/?lat=0&lon=0&country=BR'),{}),fusedWire=await fusedResponse.json();
  if(!fusedResponse.ok||!fusedWire.days?.[0])throw Error('Actual fusion fixture missing anchor');
  if(fusedWire.days[0].confidence<65||!fusedWire.days[0].applied)throw Error('Actual fusion fixture must exercise applied weighted consensus');
  for(const row of [fusedWire.modelDays[0],fusedWire.days[0]])if(row.wind!==expectedWind||row.gust!==expectedGust)failures.push('Actual weighted fusion loses independent gust: '+JSON.stringify({speed,gust,actualWind:row.wind,actualGust:row.gust,expectedWind,expectedGust}));
 }
}finally{globalThis.fetch=originalFetch}

if(failures.length){console.error('Standortprofil-/Apple-Widget-Prüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Lokales Standortprofil sowie iOS-/watchOS-Widget- und Komplikationsvorbereitung sind geprüft.');
