"""DWD open-data source for ICON-D2, ICON-EU and ICON Global maps.

Since December 2026 DWD publishes all three models only below weather/nwp/v1,
uncompressed and on the native triangular grid; the regular-grid deliveries used
before have ended. This module is the one place that knows those paths and maps
native cells to MID's unchanged display grids.

Each display point takes the value of its nearest native cell. Nothing is
averaged or extrapolated; points without a cell nearby stay missing.
"""
import hashlib,re,tempfile,threading,time
from urllib.parse import quote
import numpy as np
import requests
from scipy.spatial import cKDTree
from eccodes import codes_grib_new_from_file,codes_get,codes_get_array,codes_release

ROOT='https://opendata.dwd.de/weather/nwp/v1/m/'
MAX_BYTES=32_000_000
def _axis(first,last,step):return np.round(first+step*np.arange(int(round((last-first)/step))+1),6)
# axes, largest accepted distance to a native cell (km), required coverage.
# ICON-D2's rotated domain does not fill its bounding box.
GRIDS={
    'icon-d2':(_axis(43.18,58.08,.02),_axis(-3.94,20.34,.02),2.5,.7),
    'icon-eu':(_axis(29.5,70.5,.125),_axis(-23.5,62.5,.125),8,.95),
    'icon':(_axis(29.5,70.5,.25),_axis(-23.5,62.5,.25),30,.99),
}
_grids={}
LOCK=threading.Lock() # ecCodes contexts are shared between download threads.

_connections=threading.local()
def _session():
    """One kept-alive connection per download thread; a new TLS handshake per small file costs more than its data."""
    if not hasattr(_connections,'session'):_connections.session=requests.Session()
    return _connections.session

def _get(url,timeout):
    for attempt in range(2):
        try:response=_session().get(url,timeout=timeout);break
        except (requests.ConnectionError,requests.Timeout):
            if attempt:raise
            time.sleep(2)
    response.raise_for_status();return response

def directory(model,field,stamp,level=None,surface=100):
    """Level in hPa, a model layer number with surface type 150, or dBZ with 25. DWD files pressure levels by surface type 100 and Pa."""
    if model not in GRIDS or not re.fullmatch('[a-z0-9_]+',field) or surface not in (25,100,150):raise ValueError('unknown DWD ICON model or parameter')
    path=f'/lvt1/{surface}/lv1/{level*100 if surface==100 else level}' if level is not None else ''
    return f"{ROOT}{model}/p/{field.upper()}{path}/r/{quote(stamp.strftime('%Y-%m-%dT%H:00'),safe='-')}/s/"

def available_hours(model,field,stamp,level=None,surface=100):
    text=_get(directory(model,field,stamp,level,surface),25).text
    return {int(hour) for hour in re.findall(r'href="(?:[^"]*/)?PT(\d{3})H00M\.grib2"',text)}

def fetch(model,field,stamp,hour,level=None,surface=100):
    url=f'{directory(model,field,stamp,level,surface)}PT{hour:03d}H00M.grib2';content=_get(url,60).content
    if not content.startswith(b'GRIB') or len(content)>MAX_BYTES:raise ValueError('DWD input is not one bounded GRIB file')
    return content,{'url':url,'sha256':hashlib.sha256(content).hexdigest()}

def _sphere(lat,lon):
    lat,lon=np.radians(lat),np.radians(lon)
    return np.column_stack((np.cos(lat)*np.cos(lon),np.cos(lat)*np.sin(lon),np.sin(lat)))

def native_mapping(model,lat,lon,uuid):
    lats,lons,limit,coverage=GRIDS[model]
    if lat.shape!=lon.shape or lat.ndim!=1 or not uuid or not np.isfinite(lat).all() or not np.isfinite(lon).all() or np.any(abs(lat)>90) or np.any(abs(lon)>180):raise ValueError('invalid ICON coordinate grid')
    keep=np.where((lat>=lats[0]-1)&(lat<=lats[-1]+1)&(lon>=lons[0]-1)&(lon<=lons[-1]+1))[0]
    if len(keep)<10:raise ValueError('ICON grid outside Europe')
    x,y=np.meshgrid(lons,lats);distance,index=cKDTree(_sphere(lat[keep],lon[keep])).query(_sphere(y.ravel(),x.ravel()))
    valid=distance<=2*np.sin(limit/6371/2)
    if valid.mean()<coverage:raise ValueError('incomplete ICON coordinate coverage')
    return {'lats':lats,'lons':lons,'indices':keep[index],'valid':valid,'points':len(lat),'uuid':uuid}

def _coordinate(content,field):
    with LOCK,tempfile.TemporaryFile() as file:
        file.write(content);file.seek(0);gid=codes_grib_new_from_file(file)
        if gid is None:raise ValueError('empty ICON coordinate field')
        try:
            if codes_get(gid,'shortName').lower()!=('tlat' if field=='clat' else 'tlon') or codes_get(gid,'gridType')!='unstructured_grid':raise ValueError('ICON coordinate parameter/grid')
            unit=str(codes_get(gid,'units'));values=np.asarray(codes_get_array(gid,'values'))
            if unit in ('rad','radian','radians'):values=np.degrees(values)
            elif unit not in ('degree','degrees','deg','Degree N' if field=='clat' else 'Degree E'):raise ValueError('ICON coordinate unit')
            return values,str(codes_get(gid,'uuidOfHGrid'))
        finally:codes_release(gid)

def load_grid(model,stamp):
    """Coordinates of exactly this run; every field must carry the same grid identity."""
    if (model,stamp) not in _grids:
        parts=[(*_coordinate(content,field),origin) for field in ('clat','clon') for content,origin in (fetch(model,field,stamp,0),)]
        (lat,uuid,first),(lon,other,second)=parts
        if uuid!=other:raise ValueError('ICON coordinate grids differ')
        for key in [key for key in _grids if key[0]==model]:del _grids[key]
        _grids[(model,stamp)]=native_mapping(model,lat,lon,uuid),[first,second]
    return _grids[(model,stamp)]

def remap(gid,mapping):
    if codes_get(gid,'gridType')!='unstructured_grid' or str(codes_get(gid,'uuidOfHGrid'))!=mapping['uuid']:raise ValueError('ICON forecast grid identity mismatch')
    values=np.asarray(codes_get_array(gid,'values'))
    if len(values)!=mapping['points']:raise ValueError('ICON forecast grid point count mismatch')
    missing=codes_get(gid,'missingValue');values=values[mapping['indices']].copy();values[values==missing]=np.nan;values[~mapping['valid']]=np.nan
    return mapping['lats'],mapping['lons'],values.reshape(len(mapping['lats']),len(mapping['lons']))

def remap_germany(gid,mapping):
    """The established Germany section of the ICON-D2 map grid; it must be gap-free."""
    lats,lons,values=remap(gid,mapping);rows=(lats>=47)&(lats<=55.2);cols=(lons>=5.5)&(lons<=15.6)
    section=values[np.ix_(rows,cols)]
    if not section.size or not np.isfinite(section).all():raise ValueError('incomplete Germany section')
    return lats[rows],lons[cols],section
