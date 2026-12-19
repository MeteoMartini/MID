import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const raw=await readFile(process.argv[2],'utf8'),p=JSON.parse(raw),d=p.daily;
assert.equal(p.timezone,'Europe/Berlin');assert.equal(p.utc_offset_seconds,3600);
assert.equal(p.daily_units.time,'iso8601');
const dates=[];for(let t=Date.UTC(1991,0,1);t<=Date.UTC(2020,11,31);t+=86400000)dates.push(new Date(t).toISOString().slice(0,10));
assert.deepEqual(d.time,dates);assert.equal(new Set(d.time).size,10958);
assert.equal(d.time.filter(x=>x.endsWith('-02-29')).length,8);
for(const f of ['temperature_2m_min','temperature_2m_mean','temperature_2m_max']){
assert.equal(p.daily_units[f],'°C');assert.equal(d[f].length,dates.length);assert.ok(d[f].every(Number.isFinite));
}
let count=0,total=0,max=0;
for(let i=0;i<dates.length;i++){
assert.ok(d.temperature_2m_min[i]<=d.temperature_2m_mean[i]&&d.temperature_2m_mean[i]<=d.temperature_2m_max[i],dates[i]);
let e=Math.abs(d.temperature_2m_mean[i]-(d.temperature_2m_min[i]+d.temperature_2m_max[i])/2);
if(e>1e-8)count++;total+=e;max=Math.max(max,e);
}
console.log(JSON.stringify({payloadSha256:createHash('sha256').update(raw).digest('hex'),days:dates.length,leapDays:8,differentDays:count,meanAbsoluteDifferenceC:total/dates.length,maxAbsoluteDifferenceC:max,scope:'single-coordinate temperature provider evidence only; no fusion or release authority'},null,2));
