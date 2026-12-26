"""Flight-weather area maps from ICON-D2 originals: ceiling, fog, gusts, thunder and icing layers.

Every value is DWD model output or follows from it without a rule of thumb. DWD withdrew the
visibility field (VIS) on 30 November 2026; nothing here replaces it. Fog is DWD's weather code
45/48, which by definition means less than 1 km. Icing layers are the model's own supercooled
cloud water, not a humidity rule: against that water, "relative humidity of at least 80 %"
marked 55 % too much area on 24 December 2026. Optional: a missing term never affects other maps.
"""
import gzip,hashlib,json,tempfile,time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime,timedelta
import numpy as np
import requests
from eccodes import CodesInternalError,codes_get,codes_get_long,codes_grib_new_from_file,codes_release,codes_set
from dwd_icon_v1 import LOCK,available_hours,fetch,load_grid,remap

MODEL='icon-d2'
HOURS=tuple(range(1,28)) # 18 hours ahead of a run that is up to nine hours old
ICING_HOURS=tuple(range(3,28,3))
LAYERS=tuple(range(21,66)) # full model layers below about 24,500 ft; 65 lies at the ground
PRESSURE=(1000,975,950,850,700,600,500,400,300) # 400 hPa can lie below 24,500 ft in cold air
FEET=1/.3048
TOP_FT=24_500
NO_CEILING_M=15_900 # DWD writes terrain height + 16,000 m where no ceiling exists
WATER=.05 # g/m³, first class of supercooled cloud water
# discipline, category, number, first surface type, unit, statistics
IDENTITY={'ceiling':(0,6,13,2,'m','instant'),'hsurf':(0,3,6,1,'m','instant'),'hhl':(0,3,6,150,'m','instant'),'ww':(0,19,25,1,'Numeric','instant'),
    'vmax_10m':(0,2,22,103,'m s**-1','max'),'qc':(0,1,22,150,'kg kg**-1','instant'),'t':(0,0,0,100,'K','instant'),'fi':(0,3,4,100,'m**2 s**-2','instant'),'hzerocl':(0,3,6,4,'m','instant')}
RANGE={'ceiling':(-100,25_000),'hsurf':(-100,5000),'hhl':(-100,30_000),'ww':(0,99),'vmax_10m':(0,150),'qc':(-1e-6,.05),'t':(170,340),'fi':(-10_000,120_000),'hzerocl':(-1000,10_000)}
LAYERED={'qc','hhl'}
FAILURES=(requests.RequestException,ValueError,RuntimeError,CodesInternalError)

def read(content,run,hour,field,level,mapping):
    """One GRIB message whose parameter, level, unit, run and valid time are exactly the requested ones."""
    with LOCK,tempfile.TemporaryFile() as file:
        file.write(content);file.seek(0);gid=codes_grib_new_from_file(file)
        if gid is None:raise ValueError('empty GRIB')
        try:
            codes_set(gid,'stepUnits',1);*identity,unit,statistic=IDENTITY[field]
            if [codes_get_long(gid,key) for key in ('discipline','parameterCategory','parameterNumber','typeOfFirstFixedSurface')]!=identity or str(codes_get(gid,'units'))!=unit or codes_get(gid,'stepType')!=statistic:raise ValueError(f'{field}: wrong parameter, unit or statistics')
            if level is not None and codes_get_long(gid,'scaledValueOfFirstFixedSurface')*10.**-codes_get_long(gid,'scaleFactorOfFirstFixedSurface')!=(level if field in LAYERED else level*100):raise ValueError(f'{field}: wrong level')
            if f'{codes_get_long(gid,"dataDate"):08d}{codes_get_long(gid,"dataTime"):04d}'!=run.strftime('%Y%m%d%H%M') or codes_get_long(gid,'endStep')!=hour or statistic=='max' and codes_get_long(gid,'startStep')!=hour-1:raise ValueError(f'{field}: wrong run or step')
            lats,lons,values=remap(gid,mapping)
        finally:codes_release(gid)
    low,high=RANGE[field]
    if np.any(values<low) or np.any(values>high):raise ValueError(f'{field}: physical range')
    return lats,lons,values

def every_second(mapping):
    """Every second point of the display grid, never an average of neighbours."""
    shape=len(mapping['lats']),len(mapping['lons']);thin=lambda v:v.reshape(shape)[::2,::2].ravel()
    return {**mapping,'lats':mapping['lats'][::2],'lons':mapping['lons'][::2],'indices':thin(mapping['indices']),'valid':thin(mapping['valid'])}

def ceiling_hundreds_ft(ceiling,terrain):
    """Height above ground in 100 ft, rounded down like a METAR; 100 = 10,000 ft and more, 101 = no ceiling."""
    height=np.maximum(ceiling-terrain,0)
    return np.where(height>=NO_CEILING_M,101.,np.where(np.isfinite(height),np.minimum(np.floor(height*FEET/100+1e-6),100),np.nan))

def icing(water,temperature,heights,edges):
    """Supercooled cloud water per column: greatest amount (g/m³), lowest base and highest top (m AMSL).

    water: mixing ratio per layer (top to bottom); temperature, heights: pressure levels (bottom to top);
    edges: layer boundaries (top to bottom), one more than layers.
    """
    shape=water[0].shape;known=np.isfinite(edges[-1]);most=np.zeros(shape);base=np.full(shape,np.nan);top=np.full(shape,np.nan)
    logs=np.log(np.array(PRESSURE)*100.)
    for index in range(len(water)-1,-1,-1): # from the ground up
        middle=(edges[index]+edges[index+1])/2;t=np.where(middle<heights[0],temperature[0],np.nan);p=np.where(middle<heights[0],logs[0],np.nan)
        for low in range(len(PRESSURE)-1):
            inside=(middle>=heights[low])&(middle<=heights[low+1]);share=np.divide(middle-heights[low],heights[low+1]-heights[low],out=np.zeros(shape),where=inside)
            t=np.where(inside,temperature[low]+share*(temperature[low+1]-temperature[low]),t);p=np.where(inside,logs[low]+share*(logs[low+1]-logs[low]),p)
        relevant=edges[index+1]<=TOP_FT/FEET
        known&=~relevant|np.isfinite(water[index])&np.isfinite(t)
        amount=np.where(relevant&(t<273.15),water[index]*np.exp(p)/(287.05*t)*1000,0);wet=amount>=WATER
        most=np.where(wet,np.maximum(most,amount),most);base=np.where(wet&~np.isfinite(base),edges[index+1],base);top=np.where(wet,edges[index],top)
    return np.where(known,most,np.nan),base,top

def integers(values):return [None if not np.isfinite(v) else int(v) for v in values.ravel()]
def write(output,prefix,run,hour,axes,fields):
    lats,lons=axes;time_=(run+timedelta(hours=hour)).isoformat()
    payload={'schema':'mid.flight-area.field.v1','kind':prefix,'model':MODEL,'run':run.isoformat(),'time':time_,'resolutionKm':4.4,'lats':lats.tolist(),'lons':lons.tolist(),**{key:integers(value) for key,value in fields.items()}}
    raw=json.dumps(payload,separators=(',',':'),allow_nan=False).encode()
    if len(raw)>12_000_000:raise ValueError('flight area decoded size')
    data=gzip.compress(raw,mtime=0);name=f'{MODEL}-{prefix}-{hour:03d}.bin';(output/name).write_bytes(data)
    return {'hour':hour,'time':time_,'file':name,'bytes':len(data),'decodedBytes':len(raw),'encoding':'gzip-json','sha256':hashlib.sha256(data).hexdigest()}

def stored(product,key,hours,output):
    result=[]
    for ref in product.get(key,[]):
        path=output/ref['file']
        if ref['hour'] in hours and path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest()==ref['sha256']:result.append(ref)
    return result

def build_model(product,output,deadline):
    run=datetime.fromisoformat(product['run']);frames=stored(product,'flightFrames',HOURS,output);layers=stored(product,'flightIcingFrames',ICING_HOURS,output)
    wanted=[h for h in HOURS if h not in {f['hour'] for f in frames}];wanted_layers=[h for h in ICING_HOURS if h not in {f['hour'] for f in layers}]
    try:
        if not wanted and not wanted_layers:return
        mapping=every_second(load_grid(MODEL,run)[0]);axes=[]
        def load(job):
            field,hour,level=job;content,_=fetch(MODEL,field,run,hour,level,**({'surface':150} if field in LAYERED else {}))
            lats,lons,values=read(content,run,hour,field,level,mapping);axes[:]=[lats,lons];return values
        with ThreadPoolExecutor(max_workers=8) as pool:
            listed=set.intersection(*pool.map(lambda field:available_hours(MODEL,field,run),('ceiling','ww','vmax_10m')))
            terrain=load(('hsurf',0,None))
            for hour in wanted:
                if time.monotonic()>=deadline:break
                if hour not in listed:continue
                try:
                    ceiling,weather,gust=pool.map(load,((field,hour,None) for field in ('ceiling','ww','vmax_10m')))
                    if min(np.isfinite(v).mean() for v in (ceiling,weather,gust))<.6:raise ValueError('insufficient coverage')
                    frames.append(write(output,'fa',run,hour,axes,{'ceiling':ceiling_hundreds_ft(ceiling,terrain),'weather':weather,'gust':np.rint(gust*3.6/1.852)}))
                except FAILURES as error:print(f'::notice::flight area +{hour}h: {error}',flush=True)
            if wanted_layers and time.monotonic()<deadline:
                listed=available_hours(MODEL,'qc',run,LAYERS[-1],surface=150)
                edges=list(pool.map(load,(('hhl',0,level) for level in (*LAYERS,LAYERS[-1]+1))))
                for hour in wanted_layers:
                    if time.monotonic()>=deadline:break
                    if hour not in listed:continue
                    try:
                        water=list(pool.map(load,(('qc',hour,level) for level in LAYERS)));t=list(pool.map(load,(('t',hour,level) for level in PRESSURE)))
                        heights=[v/9.80665 for v in pool.map(load,(('fi',hour,level) for level in PRESSURE))];zero=load(('hzerocl',hour,None))
                        most,base,top=icing(water,t,heights,edges)
                        if np.isfinite(most).mean()<.6:raise ValueError('insufficient coverage')
                        layers.append(write(output,'fi',run,hour,axes,{'water':np.where(most>=WATER,np.maximum(np.floor(most*100+1e-6),1),most*0),'base':np.floor(np.maximum(base,0)*FEET/100),'top':np.ceil(top*FEET/100),'freezingLevel':np.rint(np.maximum(zero,0)*FEET/100)}))
                    except FAILURES as error:print(f'::notice::flight icing +{hour}h: {error}',flush=True)
    finally:
        product['flightFrames']=sorted(frames,key=lambda f:f['hour']);product['flightIcingFrames']=sorted(layers,key=lambda f:f['hour'])
        print(f'flight area: {len(frames)}/{len(HOURS)} hourly terms, {len(layers)}/{len(ICING_HOURS)} icing terms',flush=True)

def build(products,output,seconds=300):
    if MODEL not in products:return
    try:build_model(products[MODEL],output,time.monotonic()+seconds)
    except FAILURES as error:print(f'::notice::flight area unavailable: {error}',flush=True)
