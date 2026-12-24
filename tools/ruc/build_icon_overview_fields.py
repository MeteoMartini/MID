"""One atomic field set per ICON model and term for the summer and winter overview maps.

Precipitation phase is not guessed from temperature. DWD's own accumulations of one
interval are split: total minus snow (and ICON-D2 graupel) is the liquid part. Only
"freezing" and "thunderstorm" come from the model's weather code at the valid time.

ICON-D2 uses every second point of its map grid, exactly like its cloud/weather field,
so that one phone-sized file holds the whole map. Nothing is averaged; missing cells
stay missing.
"""
import gzip,hashlib,json,time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime,timedelta
import numpy as np
import requests
from build_cloud_weather_fields import cloud_hours
from build_model_map_fields import read_field
from build_precipitation_totals import read_field as read_total
from build_synoptic_fields import contours,decode
from dwd_icon_v1 import LOCK,available_hours,fetch,load_grid,remap
from precipitation_sleet import PURE,add_to_frame,sleet_cells
from pressure_centers import pressure_centers

MODELS=('icon-eu','icon','icon-d2')
FROZEN={'icon-d2':('snow_gsp','snow_con','grau_gsp')}
STRIDE={'icon-d2':2}
FREEZING=(56,57,66,67);THUNDER=(95,96,97,99)
RAIN,MIXED,SNOW,ICING=1,2,3,4;THUNDER_FLAG=8
THICKNESS_STEP=6 # dam

def frozen_fields(model):return FROZEN.get(model,('snow_gsp','snow_con'))

def classify(total,frozen,weather,hours):
    """Mean rate in mm/h and phase; the frozen part can never exceed the total."""
    if np.any((total<-.05)|(frozen<-.05)|(frozen>total+.1)):raise ValueError('precipitation parts do not add up')
    rate=np.round(np.maximum(total,0)/hours,1);share=np.divide(frozen,total,out=np.zeros_like(total),where=total>0)
    phase=np.where(share<PURE,RAIN,np.where(share>1-PURE,SNOW,MIXED))
    phase=np.where(np.isin(weather,FREEZING)&(share<=1-PURE),ICING,phase);phase=np.where(rate>0,phase,0)
    phase=phase+THUNDER_FLAG*np.isin(weather,THUNDER)
    missing=~(np.isfinite(total)&np.isfinite(frozen));rate[missing]=np.nan
    return rate,np.where(missing,np.nan,phase)

def _stored(output,frames,hour,key):
    """Values of a field this run has already built and checksummed, or None."""
    ref=next((frame for frame in frames or [] if frame['hour']==hour),None)
    if not ref:return None
    data=(output/ref['file']).read_bytes()
    if hashlib.sha256(data).hexdigest()!=ref['sha256']:raise ValueError('stored field digest')
    field=json.loads(gzip.decompress(data));shape=(len(field['lats']),len(field['lons']))
    return np.array([np.nan if v is None else v for v in field[key]],dtype=float).reshape(shape)

def _wire(values,scale=1):return [int(round(v*scale)) if np.isfinite(v) else None for v in values.ravel().tolist()]

def build_model(model,product,output,deadline):
    stamp=datetime.fromisoformat(product['run']);run=stamp.strftime('%Y%m%d%H');native,_=load_grid(model,stamp);frozen=frozen_fields(model);clouds={frame['hour']:frame for frame in product.get('cloudWeatherFrames',[])}
    hours=[hour for hour in sorted(cloud_hours(model,stamp)) if hour];frames=[]
    for ref in product.get('overviewFrames',[]):
        path=output/ref['file']
        # The same amounts also mark the mixture in the cloud/weather field: keep a term only with both.
        if ref['hour'] in hours and 'sleet' in clouds.get(ref['hour'],{}) and path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest()==ref['sha256']:frames.append(ref)
    accumulated=('tot_prec',*frozen);listings={(name,None):available_hours(model,name,stamp) for name in (*accumulated,'t_2m','pmsl')}
    listings.update({('fi',level):available_hours(model,'fi',stamp,level) for level in (500,1000)})
    sums={};surface=product.get('surface',{});n=STRIDE.get(model,1)
    def load(job):
        name,hour,level=job
        if (name,hour) in sums:return sums[name,hour]
        content,_=fetch(model,name,stamp,hour,level)
        if name in ('pmsl','fi'):result=decode(content,run,hour,name,level,native) # takes the ecCodes lock itself
        else:
            with LOCK:result=read_total(content,run,hour,native,remap,name) if name in accumulated else read_field(content,run,hour,name,native,remap)
        lats,lons,values=result[0][::n],result[1][::n],result[2][::n,::n]
        if name in accumulated:sums[name,hour]=(lats,lons,values)
        return lats,lons,values
    with ThreadPoolExecutor(max_workers=5) as pool:
        for hour in hours:
            if time.monotonic()>=deadline:break
            if any(frame['hour']==hour for frame in frames):continue
            try:
                # Hourly while DWD publishes every hour, afterwards the mean rate of three hours.
                step=next((n for n in (1,3) if all(hour-n in listings[name,None] for name in accumulated)),None)
                if step is None or hour<step or any(hour not in listing for listing in listings.values()):raise ValueError('term not published yet')
                weather=_stored(output,product.get('cloudWeatherFrames'),hour,'weather');cloud=_stored(output,product.get('cloudWeatherFrames'),hour,'cloud')
                if weather is None:raise ValueError('no cloud/weather term of this run')
                gust,depth=(_stored(output,surface.get(kind,{}).get('frames'),hour,'values') for kind in ('gust','snowdepth'))
                jobs=[(name,h,None) for name in accumulated for h in (hour-step,hour)]+[('t_2m',hour,None),('pmsl',hour,None),('fi',hour,500),('fi',hour,1000)]
                jobs+=[('vmax_10m',hour,None)] if gust is None else [];jobs+=[('h_snow',hour,None)] if depth is None else []
                loaded=dict(zip(jobs,pool.map(load,jobs)));lats,lons=loaded['t_2m',hour,None][:2];value=lambda name,h=hour,level=None:loaded[name,h,level][2]
                part={name:value(name)-value(name,hour-step) for name in accumulated};solid=sum(part[name] for name in frozen)
                rate,phase=classify(part['tot_prec'],solid,weather,step);graupel=part.get('grau_gsp',np.zeros_like(solid))
                if 'sleet' not in clouds[hour]:add_to_frame(output,clouds[hour],sleet_cells(weather,part['tot_prec']-solid,solid-graupel,graupel,value('t_2m')-273.15,step))
                for key in [key for key in sums if key[1]<hour]:del sums[key]
                gust=value('vmax_10m')*3.6 if gust is None else gust[::n,::n]/10;depth=value('h_snow')*100 if depth is None else depth[::n,::n]/10
                fields={'temperature':(value('t_2m')-273.15,10),'cloud':(cloud/10,1),'gust':(gust,1),'snowDepth':(depth,10)}
                if min(np.isfinite(rate).mean(),*(np.isfinite(v).mean() for v,_ in fields.values()))<(.7 if model=='icon-d2' else .95):raise ValueError('incomplete overview field')
                # Smooth fields: contour them on about 0.25 degrees (ICON-D2 0.1).
                m=max(1,round((.1 if model=='icon-d2' else .25)/(lats[1]-lats[0])));pressure=value('pmsl')[::m,::m];thickness=(value('fi',level=500)-value('fi',level=1000))[::m,::m];y,x=lats[::m],lons[::m]
                payload={'schema':'mid.icon.overview.v1','model':model,'run':product['run'],'time':(stamp+timedelta(hours=hour)).isoformat(),'intervalHours':step,'sampling':'nearest-native-cell',
                    'units':{'rate':'mm/h','temperature':'°C','cloud':'%','gust':'km/h','snowDepth':'cm','pressure':'hPa','thickness':'dam'},'lats':lats.tolist(),'lons':lons.tolist(),
                    'rate':_wire(rate,10),'phase':_wire(phase),**{name:_wire(*pair) for name,pair in fields.items()},
                    'pressure':contours(pressure,y,x,1,pressure=True),'centers':pressure_centers(pressure,y,x),'thickness':contours(thickness,y,x,THICKNESS_STEP)}
                raw=json.dumps(payload,separators=(',',':'),ensure_ascii=False,allow_nan=False).encode()
                if len(raw)>12_000_000:raise ValueError('decoded field budget')
                data=gzip.compress(raw,mtime=0);name=f'{model}-ov-{hour:03d}.bin';(output/name).write_bytes(data)
                frames.append({'hour':hour,'time':payload['time'],'file':name,'bytes':len(data),'decodedBytes':len(raw),'encoding':'gzip-json','sha256':hashlib.sha256(data).hexdigest(),'intervalHours':step})
            except (requests.RequestException,ValueError,RuntimeError) as error:print(f'::notice::{model} overview +{hour}h: {error}',flush=True)
    if frames:product['overviewFrames']=sorted(frames,key=lambda frame:frame['hour'])
    print(f'{model}: overview terms {len(frames)}',flush=True)

def build(products,output,seconds=420):
    deadline=time.monotonic()+seconds
    def task(model):
        try:build_model(model,products[model],output,deadline)
        except (requests.RequestException,ValueError,RuntimeError) as error:print(f'::warning::{model} overview maps unavailable: {error}',flush=True)
    with ThreadPoolExecutor(max_workers=2) as pool:list(pool.map(task,[model for model in MODELS if model in products]))
