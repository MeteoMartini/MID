#!/usr/bin/env python3
"""Immutable, same-run full ICON-D2 map fields from native cells, not point-API samples."""
import gzip,hashlib,json,tempfile
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime,timedelta,timezone
import numpy as np
from eccodes import codes_grib_new_from_file,codes_get,codes_release,codes_set
from build_precipitation_totals import read_field as read_total,difference
from dwd_icon_v1 import available_hours,fetch,load_grid,remap_germany
from pressure_centers import pressure_centers

HOURS=(1,2,3,4,5,6,12,24,48)
FIELDS=('t_2m','pmsl','u_10m','v_10m','vmax_10m','clct','ww','t','relhum','tot_prec')

def read_field(payload,run,hour,field,mapping,place=remap_germany):
    with tempfile.TemporaryFile() as file:
        file.write(payload);file.seek(0);gid=codes_grib_new_from_file(file)
        if gid is None:raise ValueError('empty GRIB')
        try:
            codes_set(gid,'stepUnits',1);get=lambda key:codes_get(gid,key)
            if f'{int(get("dataDate")):08d}{int(get("dataTime")):04d}'!=run+'00' or int(get('endStep'))!=hour:raise ValueError('wrong map run/step')
            expected=(datetime.strptime(run,'%Y%m%d%H')+timedelta(hours=hour)).strftime('%Y%m%d%H%M')
            if f'{int(get("validityDate")):08d}{int(get("validityTime")):04d}'!=expected:raise ValueError('wrong validity time')
            if field in ('t','relhum') and (str(get('typeOfLevel'))!='isobaricInhPa' or int(get('level'))!=850):raise ValueError('wrong pressure level')
            if field in ('t_2m','u_10m','v_10m','vmax_10m') and (get('typeOfLevel')!='heightAboveGround' or int(get('level'))!=(2 if field=='t_2m' else 10)):raise ValueError('wrong surface height')
            if field!='vmax_10m' and get('stepType')!='instant':raise ValueError('unexpected interval field')
            lats,lons,values=place(gid,mapping)
            if np.any(np.abs(values)>1e8):raise ValueError('invalid map field')
            unit=str(get('units'))
            if field in ('t','t_2m'):
                if unit!='K':raise ValueError('unexpected temperature units')
            elif field=='pmsl':
                if unit!='Pa':raise ValueError('unexpected pressure units')
            elif field in ('u_10m','v_10m','vmax_10m'):
                if unit not in ('m s**-1','m s-1'):raise ValueError('unexpected wind units')
            elif field in ('clct','relhum'):
                if unit=='1':values=values*100
                elif unit!='%':raise ValueError('unexpected fraction units')
                # Relative humidity may exceed saturation; cloud fraction cannot.
                upper=150 if field=='relhum' else 100.01
                if np.any(values<0) or np.any(values>upper):raise ValueError(f'invalid {field} percentage: {values.min()}..{values.max()}')
            elif field=='ww':
                if np.any(values<0) or np.any(values>99) or not np.allclose(values,np.rint(values)):raise ValueError('invalid weather code')
            elif field in ('h_snow','snowlmt'):
                if tuple(codes_get(gid,key,int) for key in ('discipline','parameterCategory','parameterNumber','typeOfFirstFixedSurface'))!=(0,1,*((11,1) if field=='h_snow' else (204,4))) or unit!='m':raise ValueError(f'unexpected {field} contract')
                low,high=(0,50) if field=='h_snow' else (-500,9000)
                if np.any(values<low) or np.any(values>high):raise ValueError(f'invalid {field} range')
            if field=='vmax_10m' and (get('stepType')!='max' or int(get('startStep'))>=hour or np.any(values<0)):raise ValueError('invalid gust interval')
            return lats,lons,values,int(get('startStep'))
        finally:codes_release(gid)

def theta_e(t,rh):
    c=t-273.15;e=np.clip(rh,0.01,150)/100*6.112*np.exp(17.67*c/(c+243.5));mix=.622*e/np.maximum(1,850-e)
    dew=243.5*np.log(e/6.112)/(17.67-np.log(e/6.112))+273.15
    tl=1/(1/(dew-56)+np.log(t/dew)/800)+56
    return t*(1000/(850-e))**(2/7)*(t/tl)**(.28*mix)*np.exp((3036/tl-1.78)*mix*(1+.448*mix))

def contours(values,lats,lons):
    import contourpy
    from pressure_contour_spacing import pressure_spacing,line_spacing
    # Use each available regular-grid cell for contour geometry: a 1:6 stride
    # loses isolated pressure extrema and draws scientifically incomplete lines.
    v=np.asarray(values,dtype=np.float64);lat=np.asarray(lats,dtype=np.float64);lon=np.asarray(lons,dtype=np.float64);result=[]
    if v.ndim!=2 or v.shape!=(len(lat),len(lon)):
        raise ValueError('pressure contour geometry differs from field grid')
    finite=np.isfinite(v)
    if len(lat)<2 or len(lon)<2 or not finite.any():return result
    cg=contourpy.contour_generator(x=lon,y=lat,z=np.ma.array(v,mask=~finite),corner_mask=False)
    gradient=pressure_spacing(v,lat,lon)
    for level in range(int(np.floor(np.nanmin(v))),int(np.ceil(np.nanmax(v)))+1):
        paths=[];spacing=[]
        for line in cg.lines(level):
            if len(line)<2:continue
            spacing.append(line_spacing(gradient,lat,lon,line))
            points=np.round(line[:,::-1],5).tolist()
            paths.extend([[a,b] for a,b in zip(points,points[1:])])
        if paths:result.append({'level':level,'paths':paths,'spacingKm':min(spacing)})
    return result

def build(output,totals):
    run_time=datetime.fromisoformat(totals['run']);run=run_time.strftime('%Y%m%d%H');level=lambda field:850 if field in ('t','relhum') else None
    jobs=[(hour,field,step) for hour in HOURS for field in FIELDS for step in ([hour,hour-1] if field=='tot_prec' else [hour])]
    for field in FIELDS:
        missing={step for _,name,step in jobs if name==field}-available_hours('icon-d2',field,run_time,level(field))
        if missing:raise RuntimeError(f'native {field} incomplete: T+{sorted(missing)}')
    mapping,grid_origins=load_grid('icon-d2',run_time)
    def load(job):
        hour,field,step=job;content,origin=fetch('icon-d2',field,run_time,step,level(field))
        data=(*read_total(content,run,step,mapping),0) if field=='tot_prec' else read_field(content,run,step,field,mapping)
        return hour,field,step,data,origin
    with ThreadPoolExecutor(max_workers=4) as pool:loaded=list(pool.map(load,jobs))
    data={};origins=list(grid_origins)
    for hour,field,step,(lat,lon,values,start),origin in loaded:
        if data and (not np.array_equal(lat,lats) or not np.array_equal(lon,lons)):raise ValueError('map grid mismatch')
        lats,lons=lat,lon;data[(hour,field,step)]=(values,start);origins.append(origin)
    output.mkdir(parents=True,exist_ok=True);products={key:{'unit':unit,'frames':[]} for key,unit in [('temperature','°C'),('pressure','hPa'),('wind','km/h'),('gust','km/h'),('cloud','%'),('thetae','K'),('sigwx','WMO'),('precipitation','mm/1 h')]}
    for hour in HOURS:
        get=lambda field,step=hour:data[(hour,field,step)][0]
        pressure=get('pmsl')/100;isobars=contours(pressure,lats,lons)
        fields={'temperature':get('t_2m')-273.15,'pressure':pressure,'wind':np.hypot(get('u_10m'),get('v_10m'))*3.6,'gust':get('vmax_10m')*3.6,'cloud':get('clct'),'thetae':theta_e(get('t'),get('relhum')),'sigwx':get('ww'),'precipitation':difference(get('tot_prec',hour-1),get('tot_prec'))/10}
        for key,values in fields.items():
            values=np.rint(values*10).astype(np.int32);name=f'{key}-{hour:03d}.bin';time=(run_time+timedelta(hours=hour)).isoformat()
            payload={'schema':'mid.icon-d2.field.v1','run':run_time.isoformat(),'time':time,'kind':key,'unit':products[key]['unit'],'scale':.1,'lats':lats.tolist(),'lons':lons.tolist(),'values':values.ravel().tolist(),'centers':pressure_centers(pressure,lats,lons) if key=='pressure' else [],'isobars':isobars if key=='pressure' else []}
            raw=(json.dumps(payload,separators=(',',':'),ensure_ascii=False)+'\n').encode('utf-8')
            file=output/name;file.write_bytes(gzip.compress(raw,compresslevel=6,mtime=0));digest=hashlib.sha256(file.read_bytes()).hexdigest()
            products[key]['frames'].append({'hour':hour,'time':time,'file':name,'encoding':'gzip-json','decodedBytes':len(raw),'sha256':digest,'bytes':file.stat().st_size,'intervalHours':hour-data[(hour,'vmax_10m',hour)][1] if key=='gust' else 1 if key=='precipitation' else 0})
    manifest={'schema':'mid.icon-d2.fields.v1','run':run_time.isoformat(),'generatedAt':datetime.now(timezone.utc).isoformat(),'source':'DWD ICON-D2 · direkte GRIB2-Raster','license':'CC BY 4.0','grid':'Nächste native ICON-D2-Zelle auf 0,02° · kein Punkt-API-Raster','products':products,'origins':origins}
    (output/'index.json').write_text(json.dumps(manifest,separators=(',',':'),ensure_ascii=False)+'\n')
    return manifest
