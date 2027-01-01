"""Surface maps DWD publishes for ICON-EU and ICON Global as GRIB but not as WMS.

Shown on their own: ICON-EU wind and gusts, ICON Global gusts and the hourly
precipitation sum. The sum since the start of the run ('rainsum') is stored once per term; the app
subtracts two terms to get any rolling window while the DWD map service does not answer.
The remaining fields complete the winter/summer pairs. Total cloud cover of both models is already part of their cloud/weather
fields. Same run as the model's synoptic fields; optional, so a missing term
never affects the established products.
"""
import gzip,hashlib,json,time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime,timedelta
import numpy as np
import requests
from build_cloud_weather_fields import cloud_hours
from build_model_map_fields import read_field
from build_precipitation_totals import read_field as read_total
from dwd_icon_v1 import LOCK,available_hours,fetch,load_grid,remap
from synoptic_inventory import SURFACE

KINDS={'wind':('km/h',('u_10m','v_10m')),'gust':('km/h',('vmax_10m',)),'precipitation':('mm/1 h',('tot_prec',)),'rainsum':('mm',('tot_prec',)),'temperature':('°C',('t_2m',)),'snowdepth':('cm',('h_snow',)),'snowlimit':('m',('snowlmt',))}
# Share of map points that must carry a value. ICON-D2's domain does not fill its map; a
# missing snowfall limit is DWD's own statement and stays missing.
STEP={'rainsum':.05} # finer, because two of these sums are subtracted
COVERAGE={'snowlimit':.02};DOMAIN_COVERAGE={'icon-d2':.7}

def surface_hours(model,stamp):return tuple(sorted(hour for hour in cloud_hours(model,stamp) if hour))

def hourly_sum(start,end):
    """Difference of two sums since model start; missing cells stay missing."""
    finite=np.isfinite(start)
    if not np.array_equal(finite,np.isfinite(end)) or np.any((end-start)[finite]<-.05):raise ValueError('accumulation reset or changed coverage')
    return np.maximum(end-start,0)

def build_model(model,product,output,deadline):
    stamp=datetime.fromisoformat(product['run']);run=stamp.strftime('%Y%m%d%H');previous=product.get('surface',{});surface={}
    listings={}
    sums={} # the end of one hour is the start of the next: load every sum once
    def load(name,hour):
        if (name,hour) in sums:return sums[name,hour]
        content,_=fetch(model,name,stamp,hour)
        with LOCK:
            if name=='tot_prec':sums[name,hour]=(*read_total(content,run,hour,native,remap),0);return sums[name,hour]
            return read_field(content,run,hour,name,native,remap)
    for kind in SURFACE[model]:
        frames=[]
        for ref in previous.get(kind,{}).get('frames',[]):
            path=output/ref['file']
            if ref['hour'] in surface_hours(model,stamp) and path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest()==ref['sha256']:frames.append(ref)
        surface[kind]={'unit':KINDS[kind][0],'frames':frames}
    # A kind that is already complete needs no directory listing, a complete model no grid.
    open_kinds=[kind for kind in SURFACE[model] if {f['hour'] for f in surface[kind]['frames']}!=set(surface_hours(model,stamp))]
    for name in (name for kind in open_kinds for name in KINDS[kind][1]):
        try:listings[name]=available_hours(model,name,stamp)
        except requests.RequestException as error:listings[name]=set();print(f'::warning::{model} {name} listing unavailable: {error}',flush=True)
    native=load_grid(model,stamp)[0] if open_kinds else None
    with ThreadPoolExecutor(max_workers=3) as pool:
        for hour in surface_hours(model,stamp):
            if time.monotonic()>=deadline:break
            for kind in open_kinds:
                unit,names=KINDS[kind];jobs=[(name,step) for name in names for step in ((hour-1,hour) if kind=='precipitation' else (hour,))]
                if any(f['hour']==hour for f in surface[kind]['frames']) or any(step not in listings[name] for name,step in jobs):continue
                try:
                    loaded=list(pool.map(lambda job:load(*job),jobs));lats,lons=loaded[0][:2]
                    if kind=='wind':values=np.hypot(loaded[0][2],loaded[1][2])*3.6
                    elif kind=='gust':values=loaded[0][2]*3.6
                    elif kind=='temperature':values=loaded[0][2]-273.15
                    elif kind=='snowdepth':values=loaded[0][2]*100
                    elif kind=='snowlimit':values=np.rint(loaded[0][2])
                    elif kind=='rainsum':values=np.maximum(loaded[0][2],0)
                    else:
                        values=hourly_sum(loaded[0][2],loaded[1][2])
                        for key in [key for key in sums if key[1]<hour]:del sums[key]
                    interval=hour-loaded[0][3] if kind=='gust' else 1 if kind=='precipitation' else hour if kind=='rainsum' else 0;step=STEP.get(kind,.1)
                    if np.isfinite(values).mean()<COVERAGE.get(kind,DOMAIN_COVERAGE.get(model,.95)):raise ValueError('incomplete surface field')
                    payload={'schema':'mid.icon.surface-field.v1','modelId':model,'run':product['run'],'time':(stamp+timedelta(hours=hour)).isoformat(),'kind':kind,'unit':unit,'scale':step,'sampling':'nearest-native-cell','lats':lats.tolist(),'lons':lons.tolist(),'values':[int(round(v/step)) if np.isfinite(v) else None for v in values.ravel().tolist()],'isobars':[]}
                    raw=json.dumps(payload,separators=(',',':'),allow_nan=False).encode();data=gzip.compress(raw,mtime=0);name=f'{model}-{kind}-{hour:03d}.bin';(output/name).write_bytes(data)
                    surface[kind]['frames'].append({'hour':hour,'time':payload['time'],'file':name,'bytes':len(data),'decodedBytes':len(raw),'encoding':'gzip-json','sha256':hashlib.sha256(data).hexdigest(),'intervalHours':interval})
                except (requests.RequestException,ValueError,RuntimeError) as error:print(f'::notice::{model} {kind} +{hour}h: {error}',flush=True)
    for field in surface.values():field['frames'].sort(key=lambda frame:frame['hour'])
    product['surface']={kind:field for kind,field in surface.items() if field['frames']}
    print(f'{model}: surface terms '+', '.join(f'{kind} {len(field["frames"])}' for kind,field in surface.items()),flush=True)

def build(products,output,seconds=420):
    deadline=time.monotonic()+seconds
    def task(model):
        try:build_model(model,products[model],output,deadline)
        except (requests.RequestException,ValueError,RuntimeError) as error:print(f'::warning::{model} surface maps unavailable: {error}',flush=True)
    with ThreadPoolExecutor(max_workers=2) as pool:list(pool.map(task,[model for model in SURFACE if model in products]))
