/** Provider admission before the existing canonical weekly parser. No anomaly or blend calculation. */
export function assertEventEc46Payload(payload:any,url:string){
 const q=new URL(url).searchParams,times=payload?.weekly?.time,values=payload?.weekly?.temperature_2m_anomaly;
 if(!['GMT','UTC'].includes(payload?.timezone)||payload.utc_offset_seconds!==0||payload.weekly_units?.time!=='iso8601'||!['°C','K'].includes(payload.weekly_units?.temperature_2m_anomaly)||!Number.isFinite(payload.latitude)||!Number.isFinite(payload.longitude)||Math.abs(payload.latitude-Number(q.get('latitude')))>.6||Math.abs(payload.longitude-Number(q.get('longitude')))>.6||!Array.isArray(times)||!times.length||times.length>12||!Array.isArray(values)||times.length!==values.length)throw Error('EC46 product source contract');
 for(let i=0;i<times.length;i++){const t=times[i],epoch=Date.parse(t+'T00:00:00Z');if(typeof t!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(t)||!Number.isFinite(epoch)||new Date(epoch).toISOString().slice(0,10)!==t||new Date(epoch).getUTCDay()!==1||i&&epoch-Date.parse(times[i-1]+'T00:00:00Z')!==7*86400000)throw Error('EC46 product week axis');}
 return payload;
}
