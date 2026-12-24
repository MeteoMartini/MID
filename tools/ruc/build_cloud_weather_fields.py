"""Independent cloud/WW terms: hourly through +12, coarser thereafter."""
import gzip,hashlib,json,time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime,timedelta
import numpy as np
import requests
from build_synoptic_fields import decode,MODELS
from dwd_icon_v1 import available_hours,fetch,load_grid

CLOUD_HOURS=tuple(range(13))+(15,18,21,24,30,36,42,48)
# Only four new, optional D2 hours. They must not displace established
# forecast-map terms; the publication budget admission lives in prepare_ruc_pages.
OPTIONAL_D2_CLOUD_HOURS=(13,14,16,17)
def cloud_hours(model,stamp):
    if model=='icon-d2':
        # Always exhaust the established terms before any added downloads.
        # Missing or slow optional fields must never steal the shared deadline
        # from +15/+18/+21/+24/+30/+36/+42/+48.
        return CLOUD_HOURS+OPTIONAL_D2_CLOUD_HOURS
    end=120 if model=='icon-eu' or stamp.hour in (6,18) else 180
    return CLOUD_HOURS+tuple(range(60,end+1,12))

def build_model(model,product,output,deadline):
    stamp=datetime.fromisoformat(product['run']);run=stamp.strftime('%Y%m%d%H');_,resolution=MODELS[model];frames=[]
    for ref in product.get('cloudWeatherFrames',[]):
        path=output/ref['file']
        if ref['hour'] in cloud_hours(model,stamp) and path.is_file():
            content=path.read_bytes()
            if len(content)==ref['bytes'] and hashlib.sha256(content).hexdigest()==ref['sha256']:frames.append(ref)
    # A cycle that is already complete needs neither directory listings nor its grid.
    known={f['hour'] for f in frames};missing=[hour for hour in cloud_hours(model,stamp) if hour not in known]
    listings={name:available_hours(model,name,stamp) for name in ('clct','ww')} if missing else {}
    # ICON-D2 publishes its weather code from +1 h on.
    missing=[hour for hour in missing if hour or 0 in listings['ww']]
    native=load_grid(model,stamp)[0] if missing else None
    for hour in missing:
        if time.monotonic()>=deadline:break
        try:
            fields={};axes=None;origins=[]
            for name in ('clct','ww'):
                if hour not in listings[name]:raise ValueError('no matching cloud/weather term')
                content,origin=fetch(model,name,stamp,hour);lat,lon,v=decode(content,run,hour,name,None,native)
                # D2 overview keeps real every-other grid points, never averages categories.
                if model=='icon-d2':lat,lon,v=lat[::2],lon[::2],v[::2,::2]
                if axes is not None and (not np.array_equal(axes[0],lat) or not np.array_equal(axes[1],lon)):raise ValueError('cloud/weather grid mismatch')
                axes=(lat,lon);fields[name]=v;origins.append(origin)
            if np.mean(np.isfinite(fields['clct'])&np.isfinite(fields['ww']))<.4:raise ValueError('insufficient paired coverage')
            payload={'schema':'mid.cloud-weather.field.v1','model':model,'run':product['run'],'time':(stamp+timedelta(hours=hour)).isoformat(),'resolutionKm':resolution*2 if model=='icon-d2' else resolution,'lats':lat.tolist(),'lons':lon.tolist(),'cloudUnit':'%','weatherUnit':'WMO 4677','cloudScale':.1,'cloud':[int(round(v*10)) if np.isfinite(v) else None for v in fields['clct'].ravel()],'weather':[int(round(v)) if np.isfinite(v) else None for v in fields['ww'].ravel()],'origins':origins}
            raw=json.dumps(payload,separators=(',',':'),ensure_ascii=False,allow_nan=False).encode()
            if len(raw)>12_000_000:raise ValueError('cloud/weather decoded size')
            data=gzip.compress(raw,mtime=0);name=f'{model}-cw-{hour:03d}.bin';(output/name).write_bytes(data)
            frames.append({'hour':hour,'time':payload['time'],'file':name,'bytes':len(data),'decodedBytes':len(raw),'encoding':'gzip-json','sha256':hashlib.sha256(data).hexdigest()})
        except (requests.RequestException,ValueError,RuntimeError) as e:print(f'::notice::{model} cloud/weather +{hour}h: {e}',flush=True)
    product['cloudWeatherFrames']=sorted(frames,key=lambda f:f['hour'])
    print(f'{model}: {len(frames)} independent cloud/weather terms; hourly {sum(f["hour"]<=12 for f in frames)}/13',flush=True)

def build(products,output,seconds=600):
    deadline=time.monotonic()+seconds
    def task(item):
        model,product=item
        try:build_model(model,product,output,deadline)
        except (requests.RequestException,ValueError,RuntimeError) as e:print(f'::notice::{model} cloud/weather unavailable: {e}',flush=True)
    with ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(task,[(m,p) for m,p in products.items() if m in MODELS]))
