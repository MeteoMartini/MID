import {readFile} from 'node:fs/promises';

const [worker,radar,app,opera,weather,composite,styles]=await Promise.all([
 readFile(new URL('../worker/metar-proxy.js',import.meta.url),'utf8'),
 readFile(new URL('../src/RadarPanel.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/OperaRasterSource.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/weather.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/CompositeData.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/styles.css',import.meta.url),'utf8')
]);
const failures=[];
const requireTokens=(label,text,tokens)=>{for(const token of tokens)if(!text.includes(token))failures.push(`${label}: ${token}`)};

requireTokens('Saisonale Worker-Echoauswertung',worker,[
 'function seasonalEchoProfile(',"'winter-sensitive'","'summer-filter'",'wet_bulb_temperature_2m','siteThreshold','nearbyThreshold','motionThreshold','anchorThreshold','seasonalEchoLabel'
]);
requireTokens('Meteorologischer Zugvektor',worker,[
 'function radarMeteorologicalContext(','profileLevels=[950,925,900,850,800,700,600,500,400,300]','`wind_speed_${level}hPa`','`cloud_cover_${level}hPa`','`relative_humidity_${level}hPa`','function steeringMotionFromContext(','function hybridRadarMotion(','KONRAD3D+Schwerpunktströmung','motionDirectionConvention:\'towards\''
]);
requireTokens('Nowcast-Objekt-API',worker,["mode==='nowcastmix-points'",'dwdLightningPoints(lat,lon)',"'dwd-nowcastmix-lightning'"]);
requireTokens('Komposit-Option',radar,[
 'showNowcastObjects:boolean','label="Zellen"',"nowcastButtonDetail=(visibleNowcastMix.length||thunder?.nearbyCells?.length)?`K3D ${thunder?.nearbyCells?.length||0} · MIX ${visibleNowcastMix.length}`:'keine Zellen'",'function KonradNowcastObjects(','loadNowcastMixPoints(','visibleNowcastMix','<MemoKonradNowcastObjects data={thunder}'
]);
requireTokens('Einzelne Zugspur',radar,[
 'motionAvailable=showRadar&&Boolean(approachTrack)','showMotion=showMotionOverlay&&motionAvailable','showMotionField=showMotion','function resolveEchoApproachTrack','analysis.motionAnchors??[]','item.cross<=item.width','<MemoEchoApproachTrack track={approachTrack}'
]);
requireTokens('App-Schwellen',app,['function radarSiteThreshold(','function radarNearbyThreshold(','seasonalEchoLabel']);
requireTokens('OPERA-Saisonprofil',opera,['function operaSeasonalEchoProfile(','winter-sensitive','summer-filter','echoProfile.siteThreshold','echoProfile.anchorThreshold','seasonalEchoLabel:echoProfile.label']);
requireTokens('Radar-Typvertrag',weather,['seasonalEchoProfile?:','steeringDirectionDeg?:number','forecastLatitude?:number','motionDirectionDeg?:number']);
requireTokens('Frontend-Workerclient',composite,["loadNowcastMixPoints","'nowcastmix-points'"]);
requireTokens('Objekt-Styling',styles,['.konrad-track','.mid-konrad-marker{','.mid-nowcastmix-marker{','.mid-echo-approach-track']);

// Saisonale Schwellen müssen schwache Echos im Winter sensibler behandeln als im Sommer.
try{
 const start=worker.indexOf('function seasonalEchoProfile('),end=worker.indexOf('async function radarMeteorologicalContext',start),snippet=worker.slice(start,end);
 const {seasonalEchoProfile}=new Function(`${snippet};return{seasonalEchoProfile}`)();
 const winter=seasonalEchoProfile(50,Date.UTC(2026,0,15),{}),summer=seasonalEchoProfile(50,Date.UTC(2026,6,15),{}),snowySummer=seasonalEchoProfile(50,Date.UTC(2026,6,15),{wetBulb:0.5,snowfall:.2});
 if(winter.mode!=='winter-sensitive'||summer.mode!=='summer-filter')failures.push(`Saisonprofile falsch: ${JSON.stringify({winter,summer})}`);
 if(!(winter.siteThreshold<summer.siteThreshold&&winter.nearbyThreshold<summer.nearbyThreshold&&winter.anchorThreshold<summer.anchorThreshold))failures.push('Winterschwellen sind nicht empfindlicher als Sommerschwellen.');
 if(snowySummer.mode!=='winter-sensitive')failures.push('Explizites winterliches Hydrometeorsignal übersteuert das Kalenderprofil nicht.');
}catch(error){failures.push(`Funktionaler Saisonprofiltest nicht ausführbar: ${error instanceof Error?error.message:String(error)}`)}

// Ein einheitlicher Westwind (meteorologisch 270°) muss als Zug nach Osten (ca. 90°) erscheinen.
try{
 const start=worker.indexOf('function vectorFromTowards('),end=worker.indexOf('function radarMotionFromFrames(',start),snippet=worker.slice(start,end);
 const api=new Function(`const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));${snippet};return{steeringMotionFromContext,hybridRadarMotion}`)(),steering=api.steeringMotionFromContext({cape:80,weatherCode:3,levels:[{level:925,speed:30,directionFrom:270,cloud:90,humidity:95},{level:850,speed:40,directionFrom:270,cloud:90,humidity:95},{level:700,speed:45,directionFrom:270,cloud:80,humidity:90},{level:500,speed:50,directionFrom:270,cloud:60,humidity:85}]},1),resolved=api.hybridRadarMotion({},steering,null);
 if(!Number.isFinite(resolved.motionDirectionDeg)||Math.abs(resolved.motionDirectionDeg-90)>5)failures.push(`Schwerpunktströmung zeigt nicht nach Osten: ${JSON.stringify(resolved)}`);
 if(resolved.motionDirectionConvention!=='towards')failures.push('Schwerpunktströmung ist nicht als Zielrichtung gekennzeichnet.');
}catch(error){failures.push(`Funktionaler Schwerpunktströmungstest nicht ausführbar: ${error instanceof Error?error.message:String(error)}`)}

// Behaviour: the DWD layer keeps days of flash groups. Only recent ones, newest first, may be shown,
// and a flash identifier is never a flash count.
{
 const originalFetch=globalThis.fetch,now=Date.now(),iso=minutes=>new Date(now-minutes*60000).toISOString(),requests=[];
 const group=(id,minutes)=>({id:`Accumulated_Flash_Geometry.${id}`,geometry:{type:'MultiLineString',coordinates:[[[7,50.8],[7.02,50.8]]]},properties:{ID:id,FLASH_ID:119565262,...(minutes===null?{}:{GROUP_END_TIME:iso(minutes)}),NORMALIZED_GROUP_TIME:0.5}});
 let features=[group(1,5),group(2,60*36),group(3,null)];
 try{
  globalThis.fetch=async input=>{const url=new URL(String(input));requests.push(url);return Response.json({features})};
  const built=await import(`../worker/metar-proxy.js?lightning=${now}`);
  const load=async mode=>(await(await built.default.fetch(new Request(`https://mid.test/?mode=${mode}&lat=50.8&lon=7.04`),{})).json());
  for(const mode of['lightning-points','nowcastmix-points']){
   requests.length=0;const result=await load(mode);
   if(result.points?.length!==1||!result.points[0].id.endsWith('.1'))failures.push(`${mode}: alte oder zeitlose Blitze werden geliefert (${result.points?.length})`);
   if(result.points?.[0]?.count!==undefined)failures.push(`${mode}: Blitz-ID wird als Anzahl ausgegeben`);
   if(requests[0]?.searchParams.get('sortBy')!=='GROUP_END_TIME D')failures.push(`${mode}: Abfrage ist nicht nach neuesten Blitzen sortiert`);
  }
  features=[group(2,60*36)];requests.length=0;const quiet=await load('lightning-points');
  if(quiet.empty!==true||quiet.points?.length!==0||requests.length!==1)failures.push(`Ohne aktuelle Blitze: eine Abfrage und leeres Ergebnis erwartet (${requests.length}, ${quiet.points?.length})`);
 }finally{globalThis.fetch=originalFetch}
}

if(failures.length){console.error('Saisonale Radar-/Zugvektor-/Nowcastobjekt-Prüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Saisonale Radarbewertung, meteorologischer Hybrid-Zugvektor, echogebundene Standort-Zugspur sowie optionale KONRAD3D-/NowCastMIX-Objekte sind geprüft.');
