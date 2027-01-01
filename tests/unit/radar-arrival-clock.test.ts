import {readFileSync} from 'node:fs';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {nextRadarRunDue,radarArrivalMinutes,radarLeadLabel} from '../../src/radarArrival';
import {alignRefreshChannel,subscribeRefreshChannel} from '../../src/refreshBroker';
import type {RadarNowcast} from '../../src/weather';

const MIN=60000,OBS=Date.parse('2027-01-01T09:20:00Z'),NOW=Date.parse('2027-01-01T09:28:00Z'),iso=(epoch:number)=>new Date(epoch).toISOString();
const radar=(extra:Partial<RadarNowcast>)=>({source:'dwd',provider:'DWD RV',quality:'high',coverage:true,radarProbability:80,...extra}) as RadarNowcast;

describe('radar arrival counts from now, not from the radar analysis',()=>{
  beforeEach(()=>{vi.useFakeTimers();vi.setSystemTime(NOW)});
  afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals()});

  it('uses the arrival clock time and never goes below zero',()=>{
    const r=radar({arrivalMinutes:70,arrivalStartAt:iso(OBS+70*MIN)});
    expect([radarArrivalMinutes(r,NOW),radarArrivalMinutes(r,NOW+20*MIN),radarArrivalMinutes(r,NOW+90*MIN)]).toEqual([62,42,0]);
  });
  it('keeps the plain count without a clock time and stays empty without evidence',()=>{
    expect(radarArrivalMinutes(radar({arrivalMinutes:12}),NOW)).toBe(12);
    expect([radarArrivalMinutes(radar({}),NOW),radarArrivalMinutes(null,NOW)]).toEqual([undefined,undefined]);
  });
  it('words the lead no finer than radar timing is accurate',()=>{
    expect([0,4,13,28,62,118].map(radarLeadLabel)).toEqual(['innerhalb der nächsten 5 Minuten','innerhalb der nächsten 5 Minuten','in etwa 15 Minuten','in etwa 30 Minuten','in etwa 60 Minuten','in etwa 120 Minuten']);
  });
  it('lets the worker count from now as well',()=>{
    const worker=readFileSync('worker.js','utf8'),slice=worker.slice(worker.indexOf('function radarFrameStart'),worker.indexOf('async function radarNowcastForPoint'));
    const from=new Function('validRadarRate','seasonalEchoProfile','clamp',`function coherentDisplayRate(f){const rate=Number(f?.center)||0;return{rate,raw:rate,uncertain:false}}function radarRateLabel(){return'leicht'}function radarMotionFromFrames(){return{}}${slice.slice(0,slice.indexOf('function radarMotionFromFrames')>0?slice.indexOf('function radarMotionFromFrames'):0)}${worker.slice(worker.indexOf('function radarSiteIntervals'),worker.indexOf('async function radarNowcastForPoint'))};return radarResultFromFrames`)((v:number)=>v,()=>({siteThreshold:.05,nearbyThreshold:.18}),(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v)));
    const frames=Array.from({length:37},(_,i)=>OBS+(i-12)*5*MIN).map(time=>({time,intervalStartAt:iso(time-5*MIN),intervalEndAt:iso(time),center:time>OBS+70*MIN&&time<=OBS+80*MIN?1:0,nearby:0,future:time>OBS,dataAvailable:true}));
    const result=from('dwd','DWD RV','high',frames,'');
    expect([result.arrivalStartAt,result.arrivalMinutes,result.endMinutes]).toEqual([iso(OBS+70*MIN),62,72]);
    expect(result.summary).toContain('in etwa 60 Minuten');
  });
});

describe('radar refresh follows the DWD run',()=>{
  it('asks right after the next run is available and skips a missed one without polling',()=>{
    expect(iso(nextRadarRunDue(iso(OBS),NOW)!)).toBe('2027-01-01T09:29:45.000Z');
    expect(iso(nextRadarRunDue(iso(OBS),NOW+2*MIN)!)).toBe('2027-01-01T09:34:45.000Z');
    expect(nextRadarRunDue(undefined,NOW)).toBeUndefined();
  });
  it('moves the next interval only within the channel limits',()=>{
    vi.useFakeTimers();vi.setSystemTime(NOW);
    vi.stubGlobal('window',Object.assign(new EventTarget(),{setInterval,clearInterval}));vi.stubGlobal('document',Object.assign(new EventTarget(),{visibilityState:'visible'}));vi.stubGlobal('navigator',{onLine:true});
    const run=vi.fn(),stop=subscribeRefreshChannel({key:'radar-test',intervalMs:5*MIN,minGapMs:45000,initialLastRunAt:NOW,run});
    alignRefreshChannel('radar-test',NOW+105000);vi.advanceTimersByTime(90000);expect(run).not.toHaveBeenCalled();
    vi.advanceTimersByTime(30000);expect(run).toHaveBeenCalledTimes(1);
    alignRefreshChannel('radar-test',NOW+99*MIN);vi.advanceTimersByTime(5*MIN);expect(run).toHaveBeenCalledTimes(2);
    stop();vi.useRealTimers();vi.unstubAllGlobals();
  });
});
