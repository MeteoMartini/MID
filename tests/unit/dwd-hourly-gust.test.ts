import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';

type Hour={time:string;gust:number}|null;
const source=readFileSync(new URL('../../worker/metar-proxy.js',import.meta.url),'utf8');
const line=(name:string)=>{const found=source.split('\n').find(row=>row.startsWith(`function ${name}(`));if(!found)throw new Error(`${name} fehlt`);return found};
const number="const number=value=>Number.isFinite(Number(value))?Number(value):undefined;";
const hourly=new Function('text',`${number}${['csvCells','localeNumber','csvObject','dwdCdcTimestamp','dwdCdcRecentRecords','dwdCdcHourlyGust'].map(line).join('\n')}\nreturn dwdCdcHourlyGust(dwdCdcRecentRecords(text));`) as (text:string)=>Hour;
const base=Math.floor(Date.now()/600000)*600000;
const stamp=(minutesAgo:number)=>new Date(base-minutesAgo*60000).toISOString().replace(/\D/g,'').slice(0,12);
const file=(rows:Array<[number,string]>)=>['STATIONS_ID;MESS_DATUM;  QN;FX_10;FNX_10;FMX_10;DX_10;eor',...rows.map(([ago,gust])=>`        603;${stamp(ago)};    2; ${gust};   4.7;   7.6; 230;eor`)].join('\r\n');

describe('DWD 10-minute gusts as hourly peak (#1045)',()=>{
 it('keeps a strong gust from earlier in the hour',()=>expect(hourly(file([[40,'24.6'],[30,'11'],[20,'9'],[10,'8.1'],[0,'7.4']]))?.gust).toBe(24.6));
 it('covers exactly six reports and drops the one ending 60 minutes ago',()=>expect(hourly(file([[60,'30'],[50,'12'],[10,'8'],[0,'7']]))?.gust).toBe(12));
 it('never reads the missing code -999 as a value',()=>{
  expect(hourly(file([[10,'-999'],[0,'5.2']]))?.gust).toBe(5.2);
  expect(hourly(file([[10,'-999'],[0,'-999']]))).toBeNull();
 });
 it('dates the peak period by the newest valid report',()=>expect(hourly(file([[20,'9'],[10,'6'],[0,'-999']]))?.time).toBe(new Date(base-600000).toISOString()));
 it('keeps an observed calm as zero',()=>expect(hourly(file([[10,'0'],[0,'0.0']]))?.gust).toBe(0));
});
