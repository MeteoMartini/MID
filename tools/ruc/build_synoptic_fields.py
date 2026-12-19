#!/usr/bin/env python3
"""Five same-cycle native GRIB fields through the immutable DWD totals pipeline."""
import bz2,gzip,hashlib,json,re,tempfile,threading,time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime,timedelta,timezone
from pathlib import Path
import numpy as np
import requests
import contourpy
from scipy.ndimage import gaussian_filter
from eccodes import codes_grib_new_from_file,codes_get,codes_get_long,codes_get_array,codes_release,codes_set
from build_model_map_fields import theta_e
from pressure_centers import pressure_centers
from pressure_contour_spacing import pressure_spacing,line_spacing
CORE_HOURS=(0,3,6,9,12,18,24,36,48)
HOURS=(0,3,6,9,12,15,18,21,24,30,36,42,48)
EXTENDED_HOURS=(60,72)
MAX_HORIZON={'icon-d2':48,'icon-eu':120,'icon':180,'gfs':384,'ifs':360}
def extended_hours(model,stamp):
    end=120 if model=='icon' and stamp.hour in (6,18) else MAX_HORIZON[model]
    if model=='icon-d2':return ()
    # Endpoint first, then 24-hour context and +60/+72. Optional and same-cycle.
    return tuple(dict.fromkeys((end,*range(96,end,24),60,72)))
ALLOWED_HOURS=tuple(sorted(set((1,2,4,5)+HOURS+EXTENDED_HOURS+tuple(range(96,385,24))+(180,))))
MODELS={'icon':('DWD ICON Global','icon',28,'global_icosahedral'),'icon-d2':('DWD ICON-D2','icon-d2',2.2,'germany_regular-lat-lon'),'icon-eu':('DWD ICON-EU','icon-eu',14,'europe_regular-lat-lon')}
COMPONENTS=(('t',850),('relhum',850),('fi',500),('pmsl',None),('relhum',700),('u',300),('v',300))
GRID_CACHE={}
LOCK=threading.Lock();ALGORITHM='bolton-1980-lcl-v5-pressure-1hpa'

def decode(payload,run,hour,field,level,native=None):
    with LOCK,tempfile.TemporaryFile() as file:
        file.write(bz2.decompress(payload) if payload[:3]==b'BZh' else payload);file.seek(0);gid=codes_grib_new_from_file(file)
        if gid is None:raise ValueError('empty GRIB')
        try:
            codes_set(gid,'stepUnits',1);get=lambda k:codes_get(gid,k)
            if f'{int(get("dataDate")):08d}{int(get("dataTime")):04d}'!=run+'00' or int(get('endStep'))!=hour or get('stepType')!='instant':raise ValueError('wrong run/step')
            expected=(datetime.strptime(run,'%Y%m%d%H')+timedelta(hours=hour)).strftime('%Y%m%d%H%M')
            if f'{int(get("validityDate")):08d}{int(get("validityTime")):04d}'!=expected:raise ValueError('wrong valid time')
            if level is not None and (get('typeOfLevel')!='isobaricInhPa' or int(get('level'))!=level):raise ValueError('wrong pressure level')
            if level is None and get('typeOfLevel') not in ('meanSea','surface'):raise ValueError('wrong MSL level')
            allowed={'t':('t',),'q':('q',),'relhum':('r','relhum'),'fi':('fi','z','gh'),'pmsl':('msl','prmsl','pmsl'),'u':('u',),'v':('v',),'clct':('clct','tcc'),'ww':('ww','w')}
            if str(get('shortName')).lower() not in allowed[field] or get('gridType') not in (('unstructured_grid',) if native else ('regular_ll',)):raise ValueError('wrong parameter/grid')
            if field in ('clct','ww'):
                raw=tuple(int(codes_get_long(gid,k)) for k in ('centre','discipline','parameterCategory','parameterNumber','typeOfFirstFixedSurface','scaledValueOfFirstFixedSurface','typeOfSecondFixedSurface'))
                if raw!=(78,0,6 if field=='clct' else 19,1 if field=='clct' else 25,1,0,255):raise ValueError('wrong cloud/weather raw product contract')
            if native:
                from icon_global_grid import remap_native
                out_lats,out_lons,values=remap_native(gid,native)
            else:
                ni,nj=int(get('Ni')),int(get('Nj'));lat=np.asarray(codes_get_array(gid,'latitudes')).reshape(nj,ni);lon=(np.asarray(codes_get_array(gid,'longitudes')).reshape(nj,ni)+180)%360-180
                if not np.allclose(lat,lat[:,0,None]) or not np.allclose(lon,lon[0,None,:]):raise ValueError('nonrectangular grid')
                rows=np.where((lat[:,0]>=29.5)&(lat[:,0]<=70.5))[0];cols=np.where((lon[0]>=-23.5)&(lon[0]<=62.5))[0];rows=rows[np.argsort(lat[rows,0])];cols=cols[np.argsort(lon[0,cols])]
                # ICON-EU overview samples the original grid at 0.125 degrees.
                # All seven inputs use exactly the same selection; no invented detail.
                step=abs(float(lat[1,0]-lat[0,0]))
                stride=2 if .06<step<.07 else 1
                rows=rows[::stride];cols=cols[::stride]
                values=np.asarray(codes_get_array(gid,'values')).reshape(nj,ni)[np.ix_(rows,cols)];values[values==get('missingValue')]=np.nan
                out_lats,out_lons=np.round(lat[rows,0],6),np.round(lon[0,cols],6)
            if not values.size or np.isfinite(values).mean()<.4:raise ValueError('incomplete field')
            unit=str(get('units'))
            if field=='t' and unit!='K':raise ValueError('temperature unit')
            if field=='q' and unit not in ('kg kg**-1','kg kg-1'):raise ValueError('specific humidity unit')
            if field=='pmsl':
                if unit!='Pa':raise ValueError('pressure unit')
                values=values/100
            if field=='fi':
                if unit in ('m**2 s**-2','m2 s-2'):values=values/9.80665/10
                elif unit in ('m','gpm'):values=values/10
                else:raise ValueError('geopotential unit')
            if field=='relhum':
                if unit=='1':values=values*100
                elif unit!='%':raise ValueError('humidity unit')
            if field in ('u','v') and unit not in ('m s**-1','m s-1'):raise ValueError('wind unit')
            if field=='clct':
                if unit=='1':values=values*100
                elif unit!='%':raise ValueError('cloud unit')
            if field=='ww' and (unit not in ('Numeric','Code table (4.201)','~') or not np.allclose(values[np.isfinite(values)],np.rint(values[np.isfinite(values)]))):raise ValueError('weather code unit/integrality')
            ranges={'t':(170,340),'q':(0,.1),'relhum':(0,150),'fi':(350,650),'pmsl':(850,1100),'u':(-200,200),'v':(-200,200),'clct':(0,100.01),'ww':(0,99)};low,high=ranges[field]
            if np.any(values<low) or np.any(values>high):raise ValueError('physical range')
            return out_lats,out_lons,values
        finally:codes_release(gid)

def simplify_line(line,tolerance):
    """Bound the plotted path error; preserve endpoints and meteorological levels."""
    keep={0,len(line)-1};pending=[(0,len(line)-1)]
    while pending:
        first,last=pending.pop()
        if last-first<2:continue
        segment=line[last]-line[first];length=np.dot(segment,segment)
        middle=line[first+1:last];t=np.clip(((middle-line[first])@segment)/length,0,1) if length else np.zeros(len(middle))
        distances=np.linalg.norm(middle-(line[first]+t[:,None]*segment),axis=1);index=int(np.argmax(distances))
        if distances[index]>tolerance:
            split=first+1+index;keep.add(split);pending.extend(((first,split),(split,last)))
    return line[sorted(keep)]

def contours(values,lats,lons,interval,pressure=False):
    mask=np.isfinite(values);weight=gaussian_filter(mask.astype(float),.65);smooth=gaussian_filter(np.where(mask,values,0),.65)/np.maximum(weight,1e-9);z=np.ma.array(smooth,mask=~mask)
    cg=contourpy.contour_generator(x=lons,y=lats,z=z,corner_mask=False);features=[]
    gradient=pressure_spacing(smooth,lats,lons) if pressure else None
    for level in np.arange(np.floor(np.nanmin(values)/interval)*interval,np.ceil(np.nanmax(values)/interval)*interval+1,interval):
        for line in cg.lines(level):
            if len(line)>=3:
                line=simplify_line(line,min(.01,abs(lats[1]-lats[0])*.08))
                if len(line)<3:line=np.vstack((line[0],(line[0]+line[-1])/2,line[-1]))
                features.append({'type':'Feature','properties':{'level':float(level),'label':str(int(level)),**({'spacingKm':line_spacing(gradient,lats,lons,line)} if pressure else {})},'geometry':{'type':'LineString','coordinates':np.round(line,5).tolist()}})
    return {'type':'FeatureCollection','features':features}

def write_fields(output,model,stamp,resolution,fields,lats,lons,hours=HOURS,*,gzip_level=9):
    if type(gzip_level) is not int or not 1<=gzip_level<=9:raise ValueError('invalid gzip compression level')
    output.mkdir(parents=True,exist_ok=True);frames=[]
    for hour in hours:
        stride_display=2 if hour>72 else 1
        axis_lats,axis_lons=lats[::stride_display],lons[::stride_display]
        display_resolution=resolution*stride_display
        get=lambda f,level=None:fields[(hour,f,level)][::stride_display,::stride_display];theta=theta_e(get('t',850),get('relhum',850))-273.15
        values=[int(round(v*10)) if np.isfinite(v) else None for v in theta.ravel()];stride=max(1,int(np.ceil(.65/(axis_lats[1]-axis_lats[0]))));wind=[]
        for y in range(0,len(axis_lats),stride):
            for x in range(0,len(axis_lons),stride):
                u,v=get('u',300)[y,x],get('v',300)[y,x]
                if np.isfinite(u) and np.isfinite(v):wind.append([float(axis_lons[x]),float(axis_lats[y]),round(float(u),2),round(float(v),2)])
        time=(stamp+timedelta(hours=hour)).isoformat();payload={'schema':'mid.synoptic.field.v1','model':model,'run':stamp.isoformat(),'time':time,'resolutionKm':display_resolution,'unit':'°C','scale':.1,'lats':axis_lats.tolist(),'lons':axis_lons.tolist(),'thetae':values,'height':contours(get('fi',500),axis_lats,axis_lons,4),'pressure':contours(get('pmsl'),axis_lats,axis_lons,1,pressure=True),'centers':pressure_centers(get('pmsl'),axis_lats,axis_lons),'humidity':{'type':'FeatureCollection','features':[f for f in contours(get('relhum',700),axis_lats,axis_lons,20)['features'] if f['properties']['level'] in (60,80)]},'thetaContours':contours(theta,axis_lats,axis_lons,6),'wind':wind}
        raw=json.dumps(payload,separators=(',',':'),ensure_ascii=False,allow_nan=False).encode();name=f'{model}-{hour:03d}.bin';data=gzip.compress(raw,compresslevel=gzip_level,mtime=0)
        if len(raw)>12_000_000:raise ValueError('decoded field budget')
        (output/name).write_bytes(data);frames.append({'hour':hour,'resolutionKm':display_resolution,'time':time,'file':name,'encoding':'gzip-json','decodedBytes':len(raw),'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()})
    return frames

def model_product(model,output,now=None,hours=HOURS,cached=None,strict_run=False):
    now=now or datetime.now(timezone.utc);latest=now.replace(hour=now.hour//6*6,minute=0,second=0,microsecond=0);label,folder,resolution,grid=MODELS[model];failures=[]
    for offset in range(1 if strict_run else 4):
        stamp=latest-timedelta(hours=6*offset);run=stamp.strftime('%Y%m%d%H');root=f'https://opendata.dwd.de/weather/nwp/{folder}/grib/{stamp:%H}/';jobs=[]
        try:
            if cached and cached['run']==stamp.isoformat():return cached
            native=None;grid_origins=[]
            if model=='icon':
                from icon_global_grid import load_icon_grid
                if run not in GRID_CACHE:
                    GRID_CACHE.clear();GRID_CACHE[run]=load_icon_grid(root,run)
                native,grid_origins=GRID_CACHE[run]
            for field in {f for f,_ in COMPONENTS}:
                r=requests.get(root+field+'/',timeout=25);r.raise_for_status();names=re.findall(r'href="([^"/]+\.grib2.bz2)"',r.text)
                for hour in hours:
                    for f,level in COMPONENTS:
                        if f!=field:continue
                        candidates=[n for n in names if grid in n and f'_{run}_{hour:03d}_' in n and (f'_{level}_{field}.' in n.lower() if level is not None else 'single-level' in n)]
                        if len(candidates)!=1:raise ValueError(f'incomplete {model} {field}/{level}/{hour}')
                        jobs.append((hour,field,level,root+field+'/'+candidates[0]))
            def load(job):
                hour,field,level,url=job;r=requests.get(url,timeout=60);r.raise_for_status();
                if len(r.content)>32_000_000:raise ValueError('DWD input field budget')
                return hour,field,level,decode(r.content,run,hour,field,level,native),{'url':url,'sha256':hashlib.sha256(r.content).hexdigest()}
            with ThreadPoolExecutor(max_workers=4) as pool:loaded=list(pool.map(load,jobs))
            fields={};origins=list(grid_origins);lats=lons=None
            for hour,field,level,(lat,lon,values),origin in loaded:
                if lats is not None and (not np.array_equal(lats,lat) or not np.array_equal(lons,lon)):raise ValueError('grid mismatch')
                lats,lons=lat,lon;fields[(hour,field,level)]=values;origins.append(origin)
            return {'label':label,'run':stamp.isoformat(),'resolutionKm':resolution,'license':'CC BY 4.0','frames':write_fields(output,model,stamp,resolution,fields,lats,lons,hours),'origins':origins}
        except (requests.RequestException,ValueError,RuntimeError) as error:failures.append(str(error))
    raise RuntimeError('; '.join(failures))

def select_message(payload,field,level):
    allowed={'t':('t',),'relhum':('r','relhum'),'fi':('gh','z','fi'),'pmsl':('prmsl','msl'),'u':('u',),'v':('v',)};found=[]
    from eccodes import codes_get_message
    with LOCK,tempfile.TemporaryFile() as file:
        file.write(payload);file.seek(0)
        while (gid:=codes_grib_new_from_file(file)) is not None:
            try:
                if codes_get(gid,'shortName') in allowed[field] and (codes_get(gid,'typeOfLevel') in ('meanSea','surface') if level is None else codes_get(gid,'typeOfLevel')=='isobaricInhPa' and codes_get(gid,'level')==level):found.append(codes_get_message(gid))
            finally:codes_release(gid)
    if len(found)!=1:raise ValueError('no unique GRIB message')
    return found[0]

def global_product(model,output,now=None,hours=HOURS,cached=None,strict_run=False):
    now=now or datetime.now(timezone.utc);cycle=12 if model=='ifs' else 6;latest=now.replace(hour=now.hour//cycle*cycle,minute=0,second=0,microsecond=0);failures=[]
    for offset in range(1 if strict_run else 3):
        stamp=latest-timedelta(hours=cycle*offset);
        if now-stamp>timedelta(hours=24):continue
        run=stamp.strftime('%Y%m%d%H');fields={};origins=[];lats=lons=None
        try:
            if cached and cached['run']==stamp.isoformat():return cached
            for hour in hours:
                if model=='gfs':
                    url='https://nomads.ncep.noaa.gov/cgi-bin/filter_gfs_0p25.pl';params={'file':f'gfs.t{stamp:%H}z.pgrb2.0p25.f{hour:03d}','dir':f'/gfs.{stamp:%Y%m%d}/{stamp:%H}/atmos','subregion':'','leftlon':-23.5,'rightlon':62.5,'toplat':70.5,'bottomlat':29.5}
                    params.update({'var_'+v:'on' for v in ('TMP','RH','HGT','UGRD','VGRD','PRMSL')});params.update({f'lev_{v}_mb':'on' for v in (850,700,500,300)});params['lev_mean_sea_level']='on';r=requests.get(url,params=params,timeout=60);r.raise_for_status()
                    if len(r.content)>16_000_000:raise ValueError('GFS subset budget')
                    bundles=[(f,l,select_message(r.content,f,l)) for f,l in COMPONENTS];origins.append({'url':r.url,'sha256':hashlib.sha256(r.content).hexdigest()})
                else:
                    base=f'https://data.ecmwf.int/forecasts/{stamp:%Y%m%d}/{stamp:%H}z/ifs/0p25/oper/{stamp:%Y%m%d%H}0000-{hour}h-oper-fc';r=requests.get(base+'.index',timeout=25);r.raise_for_status();index=[json.loads(line) for line in r.text.splitlines()]
                    def load_range(wanted):
                        param,level,field=wanted;matches=[e for e in index if e.get('param')==param and (e.get('levtype')=='sfc' if level is None else e.get('levtype')=='pl' and str(e.get('levelist'))==str(level))]
                        if len(matches)!=1:raise ValueError('IFS component not indexed')
                        e=matches[0];start,length=int(e['_offset']),int(e['_length']);end=start+length-1
                        if not 0<length<=16_000_000:raise ValueError('IFS range budget')
                        r=requests.get(base+'.grib2',headers={'Range':f'bytes={start}-{end}'},timeout=60);r.raise_for_status()
                        if r.status_code!=206 or len(r.content)!=length or not r.headers.get('Content-Range','').startswith(f'bytes {start}-{end}/'):raise ValueError('IFS range mismatch')
                        return (field,level,r.content),{'url':base+'.grib2','range':[start,end],'sha256':hashlib.sha256(r.content).hexdigest()}
                    wanted=(('t',850,'t'),('q',850,'q'),('gh',500,'fi'),('msl',None,'pmsl'),('t',700,'t'),('q',700,'q'),('u',300,'u'),('v',300,'v'))
                    with ThreadPoolExecutor(max_workers=4) as pool:ranges=list(pool.map(load_range,wanted))
                    bundles=[b for b,_ in ranges];origins.extend(o for _,o in ranges)
                for field,level,payload in bundles:
                    lat,lon,values=decode(payload,run,hour,field,level)
                    if lats is not None and (not np.array_equal(lats,lat) or not np.array_equal(lons,lon)):raise ValueError('global grid mismatch')
                    lats,lons=lat,lon;fields[(hour,field,level)]=values
                if model=='ifs':
                    for level in (850,700):
                        q,t=fields[(hour,'q',level)],fields[(hour,'t',level)];c=t-273.15;e=q*level/(.622+.378*q);fields[(hour,'relhum',level)]=100*e/(6.112*np.exp(17.67*c/(c+243.5)))
            return {'label':'NOAA GFS' if model=='gfs' else 'ECMWF IFS','run':stamp.isoformat(),'resolutionKm':28,'license':'Public Domain' if model=='gfs' else 'CC BY 4.0','frames':write_fields(output,model,stamp,28,fields,lats,lons,hours),'origins':origins}
        except (requests.RequestException,ValueError,RuntimeError) as error:failures.append(str(error))
    raise RuntimeError('; '.join(failures))

def restore_cache(output):
    """Reuse only complete SHA-bound products for an identical model cycle."""
    try:
        base='https://midwx.app/ruc/';r=requests.get(base+'latest.json',timeout=15);r.raise_for_status();key=r.json().get('synopticFields',{}).get('key','');match=re.fullmatch(r'runs/[a-zA-Z0-9_-]+__synoptic_(?:optional_d2_)?([a-f0-9]{16})/synoptic-fields/index.json',key)
        if not match:return {}
        r=requests.get(base+key,timeout=20);r.raise_for_status()
        if hashlib.sha256(r.content).hexdigest()[:16]!=match[1]:return {}
        index=r.json()
        if index.get('schema')!='mid.synoptic.fields.v1' or index.get('algorithm')!=ALGORITHM:return {}
        cached={}
        for model,p in index.get('models',{}).items():
            try:
                stamp=datetime.fromisoformat(p['run']);age=datetime.now(timezone.utc)-stamp
                if model not in (*MODELS,'gfs','ifs') or age<timedelta(hours=-1) or age>timedelta(hours=24) or not set(CORE_HOURS).issubset(f['hour'] for f in p['frames']) or any(f['hour'] not in ALLOWED_HOURS for f in p['frames']) or len({f['hour'] for f in p['frames']})!=len(p['frames']):continue
                pending=[]
                for f in p['frames']+p.get('cloudWeatherFrames',[]):
                    prefix='cw-' if f in p.get('cloudWeatherFrames',[]) else ''
                    if f['file']!=f"{model}-{prefix}{f['hour']:03d}.bin" or not re.fullmatch('[a-f0-9]{64}',f['sha256']) or not 0<f['bytes']<=12_000_000:raise ValueError('cached reference')
                    r=requests.get(base+key.rsplit('/',1)[0]+'/'+f['file'],timeout=25);r.raise_for_status()
                    if len(r.content)!=f['bytes'] or hashlib.sha256(r.content).hexdigest()!=f['sha256']:raise ValueError('cached digest')
                    pending.append((f['file'],r.content))
                output.mkdir(parents=True,exist_ok=True)
                for name,data in pending:(output/name).write_bytes(data)
                cached[model]=p
            except (requests.RequestException,ValueError,KeyError):continue
        return cached
    except (requests.RequestException,ValueError,KeyError):return {}

def enrich_cloud_weather(model,product,output,deadline):
    """Optional same-cycle fields; never make a synoptic core depend on SIGWX."""
    if model not in ('icon-eu','icon'):return
    stamp=datetime.fromisoformat(product['run']);run=stamp.strftime('%Y%m%d%H');_,folder,_,grid=MODELS[model]
    root=f'https://opendata.dwd.de/weather/nwp/{folder}/grib/{stamp:%H}/'
    pending=[f for f in product['frames'] if f['hour'] in (0,3,6,12,24,48) and not f.get('cloudWeather')]
    if not pending or time.monotonic()>=deadline:return
    listings={}
    for name in ('clct','ww'):
        r=requests.get(root+name+'/',timeout=15);r.raise_for_status();listings[name]=re.findall(r'href="([^"/]+\.grib2.bz2)"',r.text)
    native=None
    if model=='icon':
        from icon_global_grid import load_icon_grid
        if run not in GRID_CACHE:GRID_CACHE[run]=load_icon_grid(root,run)
        native=GRID_CACHE[run][0]
    for frame in pending:
        if time.monotonic()>=deadline:break
        try:
            fields={};origins=[];axes=None
            for name in ('clct','ww'):
                candidates=[n for n in listings[name] if grid in n and f'_{run}_{frame["hour"]:03d}_' in n and 'single-level' in n]
                if len(candidates)!=1:raise ValueError('no unique cloud/weather source')
                url=root+name+'/'+candidates[0];r=requests.get(url,timeout=20);r.raise_for_status()
                if len(r.content)>32_000_000:raise ValueError('cloud/weather input budget')
                lat,lon,values=decode(r.content,run,frame['hour'],name,None,native)
                if axes is not None and (not np.array_equal(lat,axes[0]) or not np.array_equal(lon,axes[1])):raise ValueError('cloud/weather grid mismatch')
                axes=(lat,lon);fields[name]=values;origins.append({'url':url,'sha256':hashlib.sha256(r.content).hexdigest()})
            file=output/frame['file'];payload=json.loads(gzip.decompress(file.read_bytes()))
            if not np.array_equal(axes[0],payload['lats']) or not np.array_equal(axes[1],payload['lons']):raise ValueError('cloud/weather and core grid mismatch')
            payload['cloudWeather']={'cloudUnit':'%','weatherUnit':'WMO 4677','cloud':[int(round(v*10)) if np.isfinite(v) else None for v in fields['clct'].ravel()],
                'weather':[int(round(v)) if np.isfinite(v) else None for v in fields['ww'].ravel()],'cloudScale':.1,'origins':origins}
            raw=json.dumps(payload,separators=(',',':'),ensure_ascii=False,allow_nan=False).encode()
            if len(raw)>12_000_000:raise ValueError('cloud/weather decoded budget')
            data=gzip.compress(raw,mtime=0);file.write_bytes(data)
            frame.update({'bytes':len(data),'decodedBytes':len(raw),'sha256':hashlib.sha256(data).hexdigest(),'cloudWeather':True});product['origins'].extend(origins)
        except (requests.RequestException,ValueError,RuntimeError) as e:print(f'::notice::{model} cloud/weather +{frame["hour"]}h unavailable: {e}',flush=True)

def build(output):
    products={};errors={};cached=restore_cache(output);optional_deadline=None
    builders={model:(model_product if model in MODELS else global_product) for model in ('icon-d2','icon-eu','gfs','ifs','icon')}
    # Established cores first. The new ICON product is optional and sparse.
    for model,builder in builders.items():
        try:
            if model=='icon':optional_deadline=time.monotonic()+360
            products[model]=builder(model,output,hours=CORE_HOURS if model=='icon' else HOURS,cached=cached.get(model))
        except (requests.RequestException,ValueError,RuntimeError) as e:errors[model]=str(e);print(f'::warning::{model} synoptic unavailable: {e}',flush=True)
    # Round robin: each model's endpoint gets a chance before extra density.
    optional={model:((1,2,4,5) if model=='icon-d2' else extended_hours(model,datetime.fromisoformat(p['run']))) for model,p in products.items()}
    for position in range(max((len(h) for h in optional.values()),default=0)):
        for model,product in products.items():
            if time.monotonic()>optional_deadline:break
            if position>=len(optional[model]):continue
            hour=optional[model][position]
            if any(f['hour']==hour for f in product['frames']):continue
            try:
                extra=builders[model](model,output,now=datetime.fromisoformat(product['run']),hours=(hour,),strict_run=True)
                if extra['run']!=product['run']:raise ValueError('optional horizon run mismatch')
                product['frames'].extend(extra['frames']);product['origins'].extend(extra['origins'])
            except (requests.RequestException,ValueError,RuntimeError) as error:print(f'::notice::{model} optional +{hour}h unavailable: {error}',flush=True)
    for model,product in products.items():
        product['frames'].sort(key=lambda f:f['hour']);print(f'{model}: {len(product["frames"])} complete terms',flush=True)
    from build_cloud_weather_fields import build as build_cloud_weather
    build_cloud_weather(products,output)
    if not products:raise RuntimeError('no complete synoptic model')
    payload={'schema':'mid.synoptic.fields.v1','generatedAt':datetime.now(timezone.utc).isoformat(),'algorithm':ALGORITHM,'models':products,'unavailable':errors};(output/'index.json').write_text(json.dumps(payload,separators=(',',':'),ensure_ascii=False)+'\n');return payload
if __name__=='__main__':
    import argparse
    p=argparse.ArgumentParser();p.add_argument('--output',type=Path,required=True);a=p.parse_args();build(a.output)
