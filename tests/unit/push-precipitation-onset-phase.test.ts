import {readFileSync} from 'node:fs';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';

const source=readFileSync('worker-src/30-push-events.js','utf8');
const between=(from:string,to:string)=>source.slice(source.indexOf(from),source.indexOf(to));
const number=(v:unknown)=>v===null||v===undefined||v===''?undefined:Number.isFinite(Number(v))?Number(v):undefined;
const NOW=Date.parse('2027-01-01T09:00:00Z');
const alert={leadMinutes:60,minimumAmountMm:0.1,minimumDurationMinutes:5};
// Open-Meteo quarter-hour sums are stamped at the END of their interval.
const model=(wet:Record<string,{mm:number;code:number;snow?:number}>)=>{
  const time=['09:00','09:15','09:30','09:45','10:00','10:15'].map(t=>`2027-01-01T${t}`),at=(i:number)=>wet[time[i]!.slice(11)];
  return{current:{precipitation:0,weather_code:3},minutely_15:{time,precipitation:time.map((_,i)=>at(i)?.mm??0),rain:time.map((_,i)=>at(i)?.snow?0:at(i)?.mm??0),showers:time.map(()=>0),snowfall:time.map((_,i)=>at(i)?.snow??0),weather_code:time.map((_,i)=>at(i)?.code??3),precipitation_probability:time.map((_,i)=>at(i)?90:0)}};
};
const radarFrames=(...ends:string[])=>({coverage:true,source:'dwd',currentRate:0,nowcastSeries:ends.map(t=>({time:`2027-01-01T${t}:00.000Z`,intervalStartAt:new Date(Date.parse(`2027-01-01T${t}:00Z`)-300000).toISOString(),intervalEndAt:`2027-01-01T${t}:00.000Z`,rate:2}))});

const evaluate=(data:unknown,radar:unknown)=>{
  const deps={number,FORECAST_SHOWER_CODES:new Set([80,81,82,85,86]),FORECAST_PRECIPITATION_CODES:new Set([51,53,55,61,63,65,66,67,71,73,75,80,81,82,85,86]),CORE_FORECAST_MINUTELY:'precipitation',validPushPrecipitationAlert:()=>alert,fetchJson:async()=>data,radarNowcastForPoint:async()=>radar,
    reconcileForecastPrecipitation:(precipitation:number,probability:number,code:number,_cloud:unknown,extra:{snowfall?:number}={})=>({precipitation:precipitation||0,probability:probability||0,code,rain:0,showers:0,snowfall:extra.snowfall||0})};
  const code=between('function pushPrecipitationKind','function pushThunderState');
  return new Function(...Object.keys(deps),code+';return pushWeatherState')(...Object.values(deps))({latitude:50,longitude:7,country:'DE'},alert) as Promise<{upcomingMinutes?:number;upcomingAt:string;kind:string;source:string}>;
};

describe('Niederschlags-Push: Beginn und Art',()=>{
  beforeEach(()=>{vi.useFakeTimers();vi.setSystemTime(NOW)});
  afterEach(()=>{vi.useRealTimers()});

  it('starts a model event at the beginning of its quarter hour',async()=>{
    const result=await evaluate(model({'09:45':{mm:0.6,code:61}}),null);
    expect([result.upcomingMinutes,result.upcomingAt]).toEqual([30,'2027-01-01T09:30:00.000Z']);
  });
  it('starts a radar event at the beginning of its five minutes',async()=>{
    const result=await evaluate(model({}),radarFrames('09:30','09:35'));
    expect([result.upcomingMinutes,result.upcomingAt]).toEqual([25,'2027-01-01T09:25:00.000Z']);
  });
  it('names radar precipitation as snow when the model expects snow then',async()=>{
    const result=await evaluate(model({'09:45':{mm:0.6,code:73,snow:0.6}}),radarFrames('09:30','09:35'));
    expect([result.source,result.kind]).toEqual(['radar','Schnee']);
  });
  it('keeps freezing rain by name when radar supplies the timing',async()=>{
    const result=await evaluate(model({'09:45':{mm:0.4,code:66}}),radarFrames('09:30','09:35'));
    expect(result.kind).toBe('Gefrierender Regen');
  });
  it('does not call radar echoes rain when the model gives no phase',async()=>{
    const result=await evaluate(model({}),radarFrames('09:30','09:35'));
    expect(result.kind).toBe('Niederschlag');
  });
});

describe('Prognoseänderungs-Push',()=>{
  const events=(previous:object,current:object)=>new Function('number',between('function pushForecastRounded','async function pushForecastState')+between('function pushForecastChangeEvents','function pushForecastEventText')+';return {pushForecastRounded,pushForecastChangeEvents}')(number) as {pushForecastRounded:(v:unknown)=>number|undefined;pushForecastChangeEvents:(a:object,b:object)=>{text:string}[]};
  const api=events({}, {}),day={date:'2027-01-02',max:4,min:-2,precipitation:0,probability:10,gust:30};

  it('never turns a missing value into zero',()=>{
    expect([api.pushForecastRounded(null),api.pushForecastRounded(undefined),api.pushForecastRounded(0)]).toEqual([undefined,undefined,0]);
    expect(api.pushForecastChangeEvents({rows:[day]},{rows:[{...day,max:undefined,gust:undefined,probability:undefined}]})).toEqual([]);
  });
  it('does not report a past onset as a shifted one',()=>{
    const checkedAt='2027-01-01T09:00:00.000Z';
    expect(api.pushForecastChangeEvents({rows:[day],onset:'2027-01-01T07:00',onsetEpoch:NOW-2*3600000},{rows:[day],onset:'2027-01-01T20:00',onsetEpoch:NOW+11*3600000,checkedAt})).toEqual([]);
    expect(api.pushForecastChangeEvents({rows:[day],onset:'2027-01-01T18:00',onsetEpoch:NOW+9*3600000},{rows:[day],onset:'2027-01-01T22:00',onsetEpoch:NOW+13*3600000,checkedAt}).map(e=>e.text)).toEqual(['Niederschlagsbeginn 4 h später']);
  });
  it('names the three-day window it actually searches',()=>{
    expect(api.pushForecastChangeEvents({rows:[day],onset:'2027-01-02T18:00'},{rows:[day],onset:''})[0]!.text).toBe('Niederschlag in den nächsten 3 Tagen nicht mehr erwartet');
  });
});
