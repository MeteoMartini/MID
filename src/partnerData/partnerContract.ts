export type PartnerPeriodQuery={kind:'period';latitude:number;longitude:number;start:string;end:string;timezone:string;elevation?:number};
type PartnerQuery=PartnerPeriodQuery|{kind:'legacy';latitude:number;longitude:number;date:string}|{kind:'capabilities'};
type Admission={ok:true;query:PartnerQuery}|{ok:false;code:string};
const decimal=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
function numeric(raw:string|null){const text=raw?.trim()??'';if(!decimal.test(text))return null;const value=Number(text);return Number.isFinite(value)?value:null}
function dateEpoch(value:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;const epoch=Date.parse(value+'T00:00:00Z');return Number.isFinite(epoch)&&new Date(epoch).toISOString().slice(0,10)===value?epoch:null}

/** Admission only: no provider, forecast, height correction or global clock change. */
export function parsePartnerRequest(url:URL):Admission{
 const q=url.searchParams,fail=(code:string):Admission=>({ok:false,code});
 for(const name of ['mode','api_version','lat','lon','date','start','end','timezone','elevation'])if(q.getAll(name).length>1)return fail('DUPLICATE_PARAMETER');
 const version=q.get('api_version'),legacy=q.has('date');
 if(version!==null&&version!=='1')return fail('UNSUPPORTED_API_VERSION');
 if(q.get('mode')==='partner-capabilities')return version==='1'?{ok:true,query:{kind:'capabilities'}}:fail('API_VERSION_REQUIRED');
 if(!legacy&&version!=='1')return fail('API_VERSION_REQUIRED');
 const latitude=numeric(q.get('lat')),longitude=numeric(q.get('lon'));
 if(latitude===null||longitude===null||Math.abs(latitude)>90||Math.abs(longitude)>180)return fail('INVALID_COORDINATES');
 if(legacy){
  if(['start','end','timezone','elevation'].some(name=>q.has(name)))return fail('AMBIGUOUS_LEGACY_REQUEST');
  const date=q.get('date')!;return dateEpoch(date)===null||date<'1900-01-01'||date>'2200-12-31'?fail('INVALID_DATE'):{ok:true,query:{kind:'legacy',latitude,longitude,date}};
 }
 const start=q.get('start')??'',end=q.get('end')??'',a=dateEpoch(start),b=dateEpoch(end);
 if(a===null||b===null||b<a||b-a>30*86400000)return fail('INVALID_PERIOD');
 const timezone=q.get('timezone')??'';
 try{if(!timezone||timezone.trim()!==timezone||/^[+-]/.test(timezone))return fail('INVALID_TIMEZONE');new Intl.DateTimeFormat('en',{timeZone:timezone}).format(0)}catch{return fail('INVALID_TIMEZONE')}
 const elevation=q.has('elevation')?numeric(q.get('elevation')):undefined;
 if(elevation===null)return fail('INVALID_ELEVATION');
 return{ok:true,query:{kind:'period',latitude,longitude,start,end,timezone,...(elevation===undefined?{}:{elevation})}};
}

/** Staging catalog: no period product is advertised as active before qualification. */
export function partnerCapabilities(){return{schema:'mid.partner.capabilities.v1',apiVersion:1,products:[{product:'event-weather',schema:'mid.event-weather.v1',apiVersion:1,status:'unavailable',maximumPeriodDays:31,interval:'inclusive-local-dates',requiredParameters:['lat','lon','start','end','timezone'],optionalParameters:['elevation'],legacyProfile:'date'}]}}
