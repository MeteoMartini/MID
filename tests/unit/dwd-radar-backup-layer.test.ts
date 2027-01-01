import {afterEach,expect,it,vi} from 'vitest';

afterEach(()=>vi.unstubAllGlobals());

it('fragt den Ersatzserver nach der RV-Ebene, weil er den Alias Niederschlagsradar nicht kennt',async()=>{
 const requested:{host:string;layer:string}[]=[];
 vi.stubGlobal('fetch',async(input:RequestInfo|URL)=>{
  const url=new URL(String(input)),host=url.hostname,layer=String(url.searchParams.get('layers'));requested.push({host,layer});
  // Zustand vom 01.01.2027: Hauptserver überlastet, Ersatzserver schnell, aber ohne Alias.
  if(host==='maps.dwd.de')throw new Error('Zeitlimit');
  return /Radar_rv_product_1x1km_ger$/.test(layer)?new Response(new Uint8Array([137,80,78,71]),{headers:{'content-type':'image/png'}}):new Response('<ServiceExceptionReport/>',{headers:{'content-type':'application/vnd.ogc.se_xml'}});
 });
 // @ts-expect-error Der Worker ist reines JavaScript.
 const worker=(await import('../../worker.js')).default;
 const time=new Date(Math.floor(Date.now()/300000)*300000).toISOString();
 const response=await worker.fetch(new Request(`https://mid.test/?mode=composite-wms&provider=dwd&service=WMS&request=GetMap&version=1.1.1&layers=dwd:Niederschlagsradar&styles=&format=image/png&transparent=true&srs=EPSG:3857&bbox=1252344,6574807,1408887,6731350&width=256&height=256&time=${time}`),{},{waitUntil(){}});
 expect(response.status).toBe(200);
 // Am Hauptserver bleibt der vom DWD empfohlene Alias.
 expect(requested.filter(item=>item.host==='maps.dwd.de').every(item=>item.layer.endsWith('Niederschlagsradar'))).toBe(true);
});

it('lädt fremde Kartenbilder mit CORS, sonst verwirft WebGL Radar und Satellit in den nativen Apps',async()=>{
 const {readFileSync}=await import('node:fs'),core=readFileSync('src/MapLibreCore.tsx','utf8');
 expect(core).toMatch(/if\(\/\^https\?:\/i\.test\(url\)\)image\.crossOrigin='anonymous';\s+image\.onerror=fail;[^\n]*image\.src=url;/);
});

it('zeigt in Umfeldkarte und Wetterkarte dieselbe DWD-Niederschlagsart',async()=>{
 const {readFileSync}=await import('node:fs');
 for(const file of ['src/CurrentSurroundings.tsx','src/RadarPanel.tsx']){
  const source=readFileSync(file,'utf8');
  expect(source).toContain('<LazyDwdPrecipitationTypeOverlay targetMs=');
  expect(source).toContain('<LazyDwdPrecipitationTypeNote state={dwdPhaseState}');
 }
 // OPERA mit Regionalmodell nur außerhalb Deutschlands oder wenn die DWD-Messung fehlt.
 expect(readFileSync('src/CurrentSurroundings.tsx','utf8')).toContain("showPhase&&(!dwdArea||dwdPhaseState.status==='error')");
});
