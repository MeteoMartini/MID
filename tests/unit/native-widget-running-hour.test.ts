import {afterEach,describe,expect,it,vi} from 'vitest';
import worker from '../../worker/metar-proxy.js';

// Open-Meteo stamps amounts, probability, sunshine and gusts at the END of their hour,
// temperature and mean wind at the instant. A widget row "08:00" must describe 08–09.
const payload={latitude:50.8,longitude:7,elevation:60,timezone:'Europe/Berlin',
 current:{time:'2027-01-01T08:15',temperature_2m:2,apparent_temperature:0,precipitation:0,weather_code:3,wind_speed_10m:5,wind_gusts_10m:9,wind_direction_10m:200,is_day:0},
 hourly:{time:['2027-01-01T08:00','2027-01-01T09:00','2027-01-01T10:00'],temperature_2m:[1,2,3],wind_speed_10m:[4,6,8],wind_direction_10m:[200,210,220],is_day:[0,1,1],cloud_cover:[100,100,100],
  precipitation:[0,1.4,0],precipitation_probability:[10,80,5],rain:[0,1.4,0],showers:[0,0,0],snowfall:[0,0,0],weather_code:[3,61,3],wind_gusts_10m:[7,19,11]},
 daily:{time:['2027-01-01'],weather_code:[61],temperature_2m_max:[4],temperature_2m_min:[0],precipitation_sum:[1.4],precipitation_probability_max:[80],wind_gusts_10m_max:[19],sunrise:['2027-01-01T08:28'],sunset:['2027-01-01T16:35']}};

afterEach(()=>vi.unstubAllGlobals());

describe('native widget feed: hourly rows describe the hour that starts at their time',()=>{
 it('takes interval values from the following timestamp and instant values from the own one',async()=>{
  const urls:URL[]=[];
  vi.stubGlobal('fetch',async(input:any)=>{const url=new URL(typeof input==='string'?input:input.url);urls.push(url);
   if(url.hostname!=='api.open-meteo.com'||String(url.searchParams.get('models')||'').includes(','))return new Response('{"error":true}',{status:500});
   return new Response(JSON.stringify(payload),{status:200,headers:{'content-type':'application/json'}})});
  const response=await (worker as any).fetch(new Request('https://mid.test/?mode=native-widget-feed&lat=50.8&lon=7&unit=kn'),{},{waitUntil(){}});
  const data:any=await response.json();
  expect(data.hourly.map((h:any)=>h.time)).toEqual(['2027-01-01T08:00','2027-01-01T09:00']);
  expect(data.hourly[0]).toMatchObject({temperature:1,windSpeed:4,windDirection:200,precipitationProbability:80,precipitation:1.4,windGust:19,weatherCode:61,isDay:false});
  expect(data.hourly[1]).toMatchObject({temperature:2,precipitationProbability:5,precipitation:0,windGust:11});
  expect(urls.find(u=>u.searchParams.get('models')==='best_match')?.searchParams.get('forecast_hours')).toBe('13');
 });
});
