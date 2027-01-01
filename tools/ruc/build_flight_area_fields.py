"""Flight-weather area maps from ICON-D2 originals: ceiling, fog, gusts, thunder and icing layers.

Every value is DWD model output or follows from it without a rule of thumb. DWD withdrew the
visibility field (VIS) on 30 November 2026; nothing here replaces it. Fog is DWD's weather code
45/48, which by definition means less than 1 km. Icing layers are the model's own supercooled
cloud water, not a humidity rule: against that water, "relative humidity of at least 80 %"
marked 55 % too much area on 24 December 2026. Turbulence is given as EDR (eddy dissipation rate,
m^(2/3)/s), the ICAO measure: up to about 16,000 ft above ground from the model's own turbulent energy, between
FL180 and FL390 from Ellrod's index mapped to EDR (Sharman and Pearson 2017). Optional: a missing term
never affects other maps.
"""
import gzip,hashlib,json,tempfile,time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime,timedelta
import numpy as np
import requests
from eccodes import CodesInternalError,codes_get,codes_get_long,codes_grib_new_from_file,codes_release,codes_set
from scipy.ndimage import uniform_filter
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
TURBULENT=tuple(range(30,64)) # layer boundaries that carry turbulent energy, about 300 to 16,000 ft above ground
SHEAR_LAYERS=tuple(range(55,65)) # layer centres, about 120 to 2,100 ft above ground
ALGORITHM='flight-levels-v2' # icing and turbulence maps of another calculation are never reused
LOWEST_M,SHEAR_TOP_M=150,610 # turbulence from 500 ft above ground, shear up to 2,000 ft
EDR_CLASSES=(.1,.2,.45) # ICAO: light, moderate, severe
UPPER={500:180,400:240,300:300,250:340,200:390} # hPa: flight level
# ln EDR = CAT_A + CAT_B ln TI1. See docs/implementation/MID_FLIGHT_AREA_MAPS_2026_12_24.md for both numbers.
CAT_A,CAT_B=5.536,.5289
# discipline, category, number, first surface type, unit, statistics
IDENTITY={'ceiling':(0,6,13,2,'m','instant'),'hsurf':(0,3,6,1,'m','instant'),'hhl':(0,3,6,150,'m','instant'),'ww':(0,19,25,1,'Numeric','instant'),
    'vmax_10m':(0,2,22,103,'m s**-1','max'),'qc':(0,1,22,150,'kg kg**-1','instant'),'t':(0,0,0,100,'K','instant'),'fi':(0,3,4,100,'m**2 s**-2','instant'),'hzerocl':(0,3,6,4,'m','instant'),
    'tke':(0,19,11,150,'J kg**-1','instant'),'u_layer':(0,2,2,150,'m s**-1','instant'),'v_layer':(0,2,3,150,'m s**-1','instant'),'u':(0,2,2,100,'m s**-1','instant'),'v':(0,2,3,100,'m s**-1','instant'),'echotop':(0,3,0,25,'Pa','min')}
RANGE={'ceiling':(-100,25_000),'hsurf':(-100,5000),'hhl':(-100,30_000),'ww':(0,99),'vmax_10m':(0,150),'qc':(-1e-6,.05),'t':(170,340),'fi':(-10_000,120_000),'hzerocl':(-1000,10_000),
    'tke':(0,300),'u_layer':(-150,150),'v_layer':(-150,150),'u':(-200,200),'v':(-200,200),'echotop':(-999,110_000)}
LAYERED={'qc','hhl','tke','u_layer','v_layer'}
ECHO_DBZ=18 # DWD publishes the echo top for this reflectivity only, over the 15 minutes before the term
FAILURES=(requests.RequestException,ValueError,RuntimeError,CodesInternalError)

def read(content,run,hour,field,level,mapping):
    """One GRIB message whose parameter, level, unit, run and valid time are exactly the requested ones."""
    with LOCK,tempfile.TemporaryFile() as file:
        file.write(content);file.seek(0);gid=codes_grib_new_from_file(file)
        if gid is None:raise ValueError('empty GRIB')
        try:
            minutes=field=='echotop';codes_set(gid,'stepUnits',0 if minutes else 1);*identity,unit,statistic=IDENTITY[field]
            if [codes_get_long(gid,key) for key in ('discipline','parameterCategory','parameterNumber','typeOfFirstFixedSurface')]!=identity or str(codes_get(gid,'units'))!=unit or codes_get(gid,'stepType')!=statistic:raise ValueError(f'{field}: wrong parameter, unit or statistics')
            if level is not None and codes_get_long(gid,'scaledValueOfFirstFixedSurface')*10.**-codes_get_long(gid,'scaleFactorOfFirstFixedSurface')!=(level if field in LAYERED or minutes else level*100):raise ValueError(f'{field}: wrong level')
            if f'{codes_get_long(gid,"dataDate"):08d}{codes_get_long(gid,"dataTime"):04d}'!=run.strftime('%Y%m%d%H%M') or codes_get_long(gid,'endStep')!=(hour*60 if minutes else hour) or minutes and codes_get_long(gid,'startStep')!=hour*60-15 or statistic=='max' and codes_get_long(gid,'startStep')!=hour-1:raise ValueError(f'{field}: wrong run or step')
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
    shape=water[0].shape;known=np.isfinite(edges[-1]);beyond=np.zeros(shape,bool);most=np.zeros(shape);base=np.full(shape,np.nan);top=np.full(shape,np.nan)
    logs=np.log(np.array(PRESSURE)*100.)
    for index in range(len(water)-1,-1,-1): # from the ground up
        middle=(edges[index]+edges[index+1])/2;t=np.where(middle<heights[0],temperature[0],np.nan);p=np.where(middle<heights[0],logs[0],np.nan)
        for low in range(len(PRESSURE)-1):
            inside=(middle>=heights[low])&(middle<=heights[low+1]);share=np.divide(middle-heights[low],heights[low+1]-heights[low],out=np.zeros(shape),where=inside)
            t=np.where(inside,temperature[low]+share*(temperature[low+1]-temperature[low]),t);p=np.where(inside,logs[low]+share*(logs[low+1]-logs[low]),p)
        # A layer is out of scope only once a known boundary lies above the limit; a missing or inverted one is a gap, not clear air.
        # A boundary back below the limit contradicts the order of the layers.
        beyond|=edges[index+1]>TOP_FT/FEET;relevant=~beyond;known&=~(beyond&(edges[index]<=TOP_FT/FEET))
        known&=beyond|(edges[index]>edges[index+1])&np.isfinite(water[index])&np.isfinite(t)
        amount=np.where(relevant&(t<273.15),water[index]*np.exp(p)/(287.05*t)*1000,0);wet=amount>=WATER
        most=np.where(wet,np.maximum(most,amount),most);base=np.where(wet&~np.isfinite(base),edges[index+1],base);top=np.where(wet,edges[index],top)
    return np.where(known,most,np.nan),base,top

def strongest(rates,bottoms,tops):
    """Greatest EDR of a column in hundredths, and lowest base and highest top of the layers in its class or a higher one."""
    most=np.max(rates,axis=0);reached=np.zeros(most.shape)
    for limit in EDR_CLASSES:reached=np.where(most>=limit,limit,reached)
    base=np.full(most.shape,np.nan);top=base.copy()
    for rate,low,high in zip(rates,bottoms,tops):
        inside=(reached>0)&(rate>=reached);base=np.where(inside,np.fmin(base,low),base);top=np.where(inside,np.fmax(top,high),top)
    return np.where(np.isfinite(most),np.floor(np.minimum(most,2)*100+1e-6),np.nan),base,top

def low_turbulence(energy,heights,ground):
    """EDR from turbulent kinetic energy, as the model's own closure dissipates it: EDR³ = q³/(16.6 l), q² = 2 TKE,
    with Blackadar's length l for a limit of 500 m. energy: layer boundaries (top to bottom); heights: the same with one more at either end."""
    rates=[];bottoms=[];tops=[]
    for index,amount in enumerate(energy):
        height=heights[index+1];above=height-ground;length=.4*np.maximum(above,1)/(1+.4*np.maximum(above,1)/500)
        rates.append(np.where(above>=LOWEST_M,np.sqrt(2*np.maximum(amount,0))/np.cbrt(16.6*length),np.where(np.isfinite(above),0,np.nan))+amount*0)
        bottoms.append((height+heights[index+2])/2);tops.append((height+heights[index])/2)
    return strongest(np.array(rates),bottoms,tops)

def layer_centres(edges,limit):
    """Middle of each layer; missing where a boundary is missing, and for the whole column where one at or below the
    limit lies under the layer it should cap: their mean would hide that."""
    pairs=list(zip(edges,edges[1:]));broken=np.any([(upper<=lower)&(upper<=limit) for upper,lower in pairs],axis=0)
    return [np.where((upper>lower)&~broken,(upper+lower)/2,np.nan) for upper,lower in pairs]

def wind_shear(u,v,centres,ground):
    """Greatest change of the wind vector between neighbouring layers up to 2,000 ft above ground, in tenths of kt per 100 ft."""
    worst=np.zeros(ground.shape);known=np.isfinite(ground);beyond=~known
    for low in range(len(u)-1,0,-1): # from the ground up
        high=low-1;depth=centres[high]-centres[low]
        # Out of scope only once a known height lies above the limit; a missing or inverted one is a gap, not calm air.
        # A height back below the limit contradicts the order of the layers.
        known&=np.where(beyond,~(centres[high]-ground<=SHEAR_TOP_M),depth>0);beyond|=centres[high]-ground>SHEAR_TOP_M
        value=np.divide(np.hypot(u[high]-u[low],v[high]-v[low]),depth,out=np.full(ground.shape,np.nan),where=depth>0)*30.48*3.6/1.852
        known&=beyond|np.isfinite(value);worst=np.where(~beyond&np.isfinite(value),np.maximum(worst,value),worst)
    return np.where(known,np.floor(worst*10+1e-6),np.nan)

def smooth(values,size):
    """Mean over the window from the known cells; missing where hardly any of them is known (corners of the model area)."""
    known=np.isfinite(values);share=uniform_filter(known.astype(float),size,mode='constant');total=uniform_filter(np.where(known,values,0.),size,mode='constant')
    return np.where(known&(share>=.2),total/np.maximum(share,1e-9),np.nan)

def slope(values,cells,axis,spacing):
    """Centred difference over ±cells, one-sided at the edge of the model area."""
    moved=[]
    for step in (cells,-cells):
        shifted=np.full(values.shape,np.nan);source=[slice(None)]*2;target=[slice(None)]*2
        source[axis],target[axis]=(slice(step,None),slice(None,-step)) if step>0 else (slice(None,step),slice(-step,None))
        shifted[tuple(target)]=values[tuple(source)];moved.append(shifted)
    ahead,behind=moved;span=(np.isfinite(ahead)*1.+np.isfinite(behind))*cells
    return np.divide(np.where(np.isfinite(ahead),ahead,values)-np.where(np.isfinite(behind),behind,values),span*spacing,out=np.full(values.shape,np.nan),where=span>0)

def ellrod(u,v,heights,lats,lons):
    """Ellrod and Knapp's TI1 per layer: vertical wind shear times deformation, on the scale the mapping to EDR was derived for."""
    dy,dx=lats[1]-lats[0],lons[1]-lons[0];window=[int(1.25/dy/2)*2+1,int(1.75/dx/2)*2+1];radius=6_371_000
    u,v,heights=([smooth(field,window) for field in fields] for fields in (u,v,heights));angle=np.radians(lats)[:,None];result=[]
    north,east=(lambda f:slope(f,round(1/dy),0,np.radians(dy)*radius)),(lambda f:slope(f,round(1.5/dx),1,np.radians(dx)*radius*np.cos(angle)))
    for low in range(len(u)-1):
        a,b=(u[low]+u[low+1])/2,(v[low]+v[low+1])/2;turn=np.tan(angle)/radius
        shear=np.hypot(u[low+1]-u[low],v[low+1]-v[low])/(heights[low+1]-heights[low])
        result.append(shear*np.hypot(east(a)-north(b)-b*turn,east(b)+north(a)+a*turn))
    return result

def clear_air_turbulence(u,v,heights,lats,lons):
    levels=list(UPPER.values());shape=u[0].shape
    rates=[np.exp(CAT_A+CAT_B*np.log(np.maximum(index,1e-12))) for index in ellrod(u,v,heights,lats,lons)]
    return strongest(np.array(rates),[np.full(shape,float(v)) for v in levels],[np.full(shape,float(v)) for v in levels[1:]])

def echo_flight_level(pressure):
    """Greatest height of an 18 dBZ echo as flight level (ICAO standard atmosphere); 0 = no such echo."""
    height=np.where(pressure>22_632,44_330.77*(1-(np.maximum(pressure,1)/101_325)**.190263),11_000+6341.62*np.log(22_632/np.maximum(pressure,1)))
    return np.where(pressure<=0,0.,np.where(np.isfinite(pressure),np.maximum(np.rint(height*FEET/100),1),np.nan))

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
    if product.get('flightAlgorithm')!=ALGORITHM:product['flightIcingFrames']=product['flightTurbulenceFrames']=[]
    product['flightAlgorithm']=ALGORITHM;run=datetime.fromisoformat(product['run']);frames=stored(product,'flightFrames',HOURS,output);layers=stored(product,'flightIcingFrames',ICING_HOURS,output);rough=stored(product,'flightTurbulenceFrames',ICING_HOURS,output)
    wanted=[h for h in HOURS if h not in {f['hour'] for f in frames}];wanted_layers=[h for h in ICING_HOURS if h not in {f['hour'] for f in layers}];wanted_rough=[h for h in ICING_HOURS if h not in {f['hour'] for f in rough}]
    try:
        if not wanted and not wanted_layers and not wanted_rough:return
        mapping=every_second(load_grid(MODEL,run)[0]);axes=[]
        def load(job):
            field,hour,level=job;content,_=fetch(MODEL,field.removesuffix('_layer'),run,hour,level,**({'surface':25 if field=='echotop' else 150} if field in LAYERED or field=='echotop' else {}))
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
                    fields={'ceiling':ceiling_hundreds_ft(ceiling,terrain),'weather':weather,'gust':np.rint(gust*3.6/1.852)}
                    try:fields['echoTop']=echo_flight_level(load(('echotop',hour,ECHO_DBZ))) # an extra for thunderstorms: the map stands without it
                    except FAILURES as error:print(f'::notice::flight echo top +{hour}h: {error}',flush=True)
                    frames.append(write(output,'fa',run,hour,axes,fields))
                except FAILURES as error:print(f'::notice::flight area +{hour}h: {error}',flush=True)
            edges=None
            if (wanted_layers or wanted_rough) and time.monotonic()<deadline:
                edges=list(pool.map(load,(('hhl',0,level) for level in (*LAYERS,LAYERS[-1]+1))))
            if wanted_layers and edges:
                listed=available_hours(MODEL,'qc',run,LAYERS[-1],surface=150)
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
            if wanted_rough and edges:
                listed=available_hours(MODEL,'tke',run,TURBULENT[-1],surface=150);edge=lambda level:edges[level-LAYERS[0]];ground=edges[-1];several=lambda field,hour,levels:list(pool.map(load,((field,hour,level) for level in levels)))
                heights=[edge(level) for level in range(TURBULENT[0]-1,TURBULENT[-1]+2)];centres=layer_centres([edge(level) for level in (*SHEAR_LAYERS,SHEAR_LAYERS[-1]+1)],ground+SHEAR_TOP_M)
                for hour in wanted_rough:
                    if time.monotonic()>=deadline:break
                    if hour not in listed:continue
                    try:
                        turbulence,base,top=low_turbulence(several('tke',hour,TURBULENT),heights,ground)
                        shear=wind_shear(several('u_layer',hour,SHEAR_LAYERS),several('v_layer',hour,SHEAR_LAYERS),centres,ground)
                        cat,cat_base,cat_top=clear_air_turbulence(several('u',hour,UPPER),several('v',hour,UPPER),[v/9.80665 for v in several('fi',hour,UPPER)],*axes)
                        if min(np.isfinite(v).mean() for v in (turbulence,shear,cat))<.6:raise ValueError('insufficient coverage')
                        rough.append(write(output,'ft',run,hour,axes,{'turbulence':turbulence,'turbulenceBase':np.floor(np.maximum(base,0)*FEET/100),'turbulenceTop':np.ceil(top*FEET/100),'cat':cat,'catBase':cat_base,'catTop':cat_top,'shear':shear}))
                    except FAILURES as error:print(f'::notice::flight turbulence +{hour}h: {error}',flush=True)
    finally:
        product['flightFrames']=sorted(frames,key=lambda f:f['hour']);product['flightIcingFrames']=sorted(layers,key=lambda f:f['hour']);product['flightTurbulenceFrames']=sorted(rough,key=lambda f:f['hour'])
        print(f'flight area: {len(frames)}/{len(HOURS)} hourly terms, {len(layers)}/{len(ICING_HOURS)} icing terms, {len(rough)}/{len(ICING_HOURS)} turbulence terms',flush=True)

def build(products,output,seconds=300):
    if MODEL not in products:return
    try:build_model(products[MODEL],output,time.monotonic()+seconds)
    except FAILURES as error:print(f'::notice::flight area unavailable: {error}',flush=True)
