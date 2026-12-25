"""Native RUC same-cycle composites; optional sidecar, never changes core/EPS.

All pressure levels and WW are checked from GRIB headers, bitmap and native grid.
The existing verified lookup supplies one common nearest-cell display geometry.
"""
from __future__ import annotations
import gzip,hashlib,json,re,shutil
from datetime import timedelta
from pathlib import Path
import numpy as np
import requests
from eccodes import codes_grib_new_from_file,codes_get,codes_get_long,codes_release
from fetch_and_build_ruc import DET_BASE,session,stage_tree,crawl_files,index as directory_index,forecast_lead_minutes,select_requested_files
from grib_stream import open_grib_stream
from grib_metadata import inspect_grib_header,validate_time_window
from grib_bitmap import decode_bitmap_values
from ruc_map_candidate import checked_object,compact,utc_time
from build_synoptic_fields import write_fields
from augment_compressed_synoptic import within
from precipitation_sleet import sleet_cells
from admit_ruc_map_candidate import verify_snapshot,sha,SnapshotIntegrityError
from frame_pool import map_frames

# WMO GRIB2 discipline/category/number, native first surface, declared units.
COMPONENTS=(('T',850,'t',(0,0,0),('K',)),('RELHUM',850,'relhum',(0,1,1),('%',)),
 ('FI',500,'fi',(0,3,4),('m**2 s**-2',)),('PMSL',None,'pmsl',(0,3,1),('Pa',)),
 ('RELHUM',700,'relhum',(0,1,1),('%',)),('U',300,'u',(0,2,2),('m s**-1',)),
 ('V',300,'v',(0,2,3),('m s**-1',)),('CLCT',None,'clct',(0,6,1),('%',)),
 ('WW',None,'ww',(0,19,25),('Numeric','Code table (4.201)','~')))
QV_COMPONENTS={level:('QV',level,'q',(0,1,0),('kg kg**-1','kg kg-1')) for level in (850,700)}
T700=('T',700,'t',(0,0,0),('K',))
BOUNDS={'q':(0,.1),'t':(170,340),'relhum':(0,150),'fi':(350,650),'pmsl':(850,1100),'u':(-200,200),'v':(-200,200),'clct':(0,100.01),'ww':(0,99)}

def source_url(component,stamp):
 param,level,*_=component
 return f'{DET_BASE}/{param}'+(f'/lvt1/100/lv1/{level*100}' if level is not None else '')+f'/r/{stamp}/'

def source_plan(stamp,hours=27):
 """Discover complete native products BEFORE any full-core downloads.

 RH at 850 hPa is not published for every RUC cycle. When required, derive RH
 from specific humidity and temperature at exactly that pressure, as in IFS.
 No neighbouring level, different run or different model may substitute.
 """
 s=session();checked={}
 def available(component):
  if component in checked:return
  root=source_url(component,stamp)
  files=select_requested_files(crawl_files(s,root),hours,mode='hourly')
  leads=[forecast_lead_minutes(f) for f in files]
  expected={60*h for h in range(hours+1)}
  valid_axis=set(leads)==expected or component[2]=='ww' and set(leads)==expected-{0}
  if len(leads)!=len(set(leads)) or not valid_axis:raise ValueError(f'Incomplete native inventory: {root}; hourly leads={leads}; missing={sorted(expected-set(leads))}')
  checked[component]=True
 plan=[c for c in COMPONENTS if c[2]!='relhum']
 for c in plan:available(c)
 derived=[]
 for level in (850,700):
  rh=next(c for c in COMPONENTS if c[1]==level and c[2]=='relhum')
  try:available(rh);plan.append(rh)
  except (requests.RequestException,ValueError) as original:
   try:
    q=QV_COMPONENTS[level];available(q);plan.append(q)
    if level==700:available(T700);plan.append(T700)
    derived.append(level)
    print(f'RUC RH{level}: same-pressure QV/T derivation; direct RH unavailable: {original}',flush=True)
   except (requests.RequestException,ValueError) as fallback:
    discovery={}
    for param in ('RELHUM','QV'):
     for suffix in ('lvt1/','lvt1/100/lv1/'):
      try:discovery[param+'/'+suffix]=directory_index(s,f'{DET_BASE}/{param}/'+suffix)
      except requests.RequestException as error:discovery[param+'/'+suffix]=str(error)
    raise ValueError(f'RUC moisture {level}: {fallback}; direct: {original}; directory discovery: {json.dumps(discovery)}') from fallback
 return plan,derived

def relative_humidity_from_specific(q,t,level):
 """Specific humidity -> vapour pressure -> RH over water (Bolton 1980).

 q is moist-air mass fraction, e/p=q/(epsilon+(1-epsilon)q), epsilon=.622.
 No clipping or synthetic filling; caller validates native q/T first.
 """
 c=t-273.15;e=q*level/(.622+.378*q)
 rh=100*e/(6.112*np.exp(17.67*c/(c+243.5)))
 finite=rh[np.isfinite(rh)]
 if np.any(finite<0) or np.any(finite>150):raise ValueError('Derived native RH outside physical contract')
 return rh

def decode(path,run,hour,component):
 param,level,field,identity,units=component;found=[]
 with open_grib_stream(path) as stream:
  while (gid:=codes_grib_new_from_file(stream)) is not None:
   try:
    valid,sig=inspect_grib_header(gid,run)
    actual=tuple(int(codes_get_long(gid,k)) for k in ('discipline','parameterCategory','parameterNumber'))
    if actual!=identity or sig[-2]!='unstructured_grid' or sig[8] is None:raise ValueError(f'RUC {param}/{level}: parameter/native grid mismatch {actual}, {sig[8]}')
    first,second=sig[5],sig[6]
    # Real DWD WW is surface (code1), with inapplicable scale/value missing.
    # Do not extend this exception to pressure levels or numeric surface data.
    expected=(103,2) if param=='T_2M' else (100,level*100) if level is not None else (101,0) if field=='pmsl' else (1,None) if field=='ww' else (1,0)
    if first!=expected or second!=(255,None) or codes_get(gid,'stepType')!='instant':raise ValueError(f'RUC {param}/{level}: level/processing mismatch {first}/{second}')
    validate_time_window(run,valid,codes_get(gid,'startStep'),codes_get(gid,'endStep'),int(codes_get_long(gid,'stepUnits')),'instant')
    if valid!=run+timedelta(hours=hour) or str(codes_get(gid,'units')) not in units:raise ValueError(f'RUC {param}/{level}: valid time/unit mismatch {valid}/{codes_get(gid,"units")}')
    values=decode_bitmap_values(gid).astype(np.float64)
    if field=='fi':values/=98.0665
    if field=='pmsl':values/=100
    low,high=BOUNDS[field];finite=values[np.isfinite(values)]
    if not finite.size or np.any(finite<low) or np.any(finite>high) or field=='ww' and np.any(finite!=np.rint(finite)):raise ValueError('RUC physical/categorical values invalid')
    found.append(values)
   finally:codes_release(gid)
 if len(found)!=1:raise ValueError('RUC source must contain exactly one requested GRIB')
 return found[0]

# Sums since model start; the phase split belongs to the same run and native grid as WW.
PHASE_SUMS=(('RAIN_GSP',(0,1,77)),('SNOW_GSP',(0,1,56)),('GRAU_GSP',(0,1,75)))

def decode_sum(path,run,hour,identity):
 found=[]
 with open_grib_stream(path) as stream:
  while (gid:=codes_grib_new_from_file(stream)) is not None:
   try:
    valid,sig=inspect_grib_header(gid,run)
    if tuple(int(codes_get_long(gid,k)) for k in ('discipline','parameterCategory','parameterNumber'))!=identity or sig[-2]!='unstructured_grid':raise ValueError('RUC phase sum: parameter/native grid mismatch')
    # ecCodes names number 77 a rate even though the message is an accumulation (RAIN+SNOW+GRAU+HAIL = TOT_PREC).
    units=('kg m**-2','kg m-2','mm',*(('kg m**-2 s**-1',) if identity[2]==77 else ()))
    if valid!=run+timedelta(hours=hour) or str(codes_get(gid,'units')) not in units or codes_get(gid,'stepType')!='accum':raise ValueError('RUC phase sum: valid time/unit/processing mismatch')
    validate_time_window(run,valid,codes_get(gid,'startStep'),codes_get(gid,'endStep'),int(codes_get_long(gid,'stepUnits')),'accum')
    values=decode_bitmap_values(gid).astype(np.float64);finite=values[np.isfinite(values)]
    if not finite.size or np.any(finite<-.01) or np.any(finite>6500):raise ValueError('RUC phase sum outside physical bounds')
    found.append(values)
   finally:codes_release(gid)
 if len(found)!=1:raise ValueError('RUC source must contain exactly one requested GRIB')
 return found[0]

def rain_snow_mixture(s,stamp,staging,run,hours,point_count,weather):
 """Native cells per hour, or nothing: the mixture never blocks the established composite."""
 try:
  files={}
  # The core of this run has already staged the 2 m temperature.
  temperature=('T_2M',None,'t',(0,0,0),('K',));core=staging/re.sub(r'[^0-9A-Za-z_-]','',stamp)/'deterministic'/'T_2M'
  for param in (*(name for name,_ in PHASE_SUMS),'T_2M'):
   root=source_url((param,None),stamp);folder=core if param=='T_2M' and core.is_dir() else staging/'ruc-synoptic'/param
   files[param]={forecast_lead_minutes(rel):folder/rel for rel in stage_tree(s,root,folder,hours,f'RUC mixture {param}',mode='hourly')}
   if set(files[param])!={60*h for h in range(hours+1)}:raise ValueError(f'{param}: incomplete hourly inventory')
  result={};previous=[np.zeros(point_count)]*len(PHASE_SUMS) # sums start at the initialization
  for hour in range(1,hours+1):
   sums=[decode_sum(files[param][60*hour],run,hour,identity) for param,identity in PHASE_SUMS]
   if any(v.size!=point_count for v in sums):raise ValueError('RUC phase sum grid dimension drift')
   if hour in weather:
    mask=np.zeros(point_count,bool);mask[sleet_cells(weather[hour],*(b-a for a,b in zip(previous,sums)),decode(files['T_2M'][60*hour],run,hour,temperature)-273.15,1)]=True;result[hour]=mask
   previous=sums
  return result
 except (requests.RequestException,ValueError,RuntimeError,OSError) as error:
  print(f'::notice::RUC rain/snow mixture unavailable: {error}',flush=True);return {}

def build(source,staging,output,hours=27,plan=None):
 source=Path(source).resolve(strict=True);output=Path(output).resolve();staging=Path(staging).resolve()
 if output.exists() or output.is_relative_to(source) or source.is_relative_to(output):raise ValueError('new disjoint RUC sidecar required')
 original=(source/'latest.json').read_bytes();meta=json.loads(original);run=utc_time(meta['run'])
 lookup_raw=checked_object(source,meta,'lookup.bin');g=meta.get('lookup',{}).get('grid',meta.get('grid'))
 nx,ny=g['nx'],g['ny'];xs=g['lonMin']+np.arange(nx)*g['dx'];ys=g['latMin']+np.arange(ny)*g['dy']
 # Preserve all native lookup cells; masked values and extrema stay explicit.
 rows=np.arange(ny,dtype=np.intp);cols=np.arange(nx,dtype=np.intp)
 lookup=np.frombuffer(lookup_raw,dtype='<u4').reshape(ny,nx)[np.ix_(rows,cols)];known=lookup!=0xffffffff
 if rows.size<10 or cols.size<10 or np.any(lookup[known]>=meta['pointCount']) or not 0<g['maxNearestKm']<=5:raise ValueError('RUC lookup geometry invalid')
 fields={};weather={};origins=[];s=session();stamp=meta['run'];n=hours+1
 components,derived=plan or source_plan(stamp,hours)
 for component in components:
  param,level,field,_,_=component
  root=source_url(component,stamp)
  folder=staging/'ruc-synoptic'/param/str(level or 'surface')
  if level is None and param in ('PMSL','CLCT'):
   core_stage=staging/re.sub(r'[^0-9A-Za-z_-]','',stamp)/'deterministic'/param
   probe_stage=staging/'deterministic'/param
   if core_stage.is_dir():folder=core_stage
   elif probe_stage.is_dir():folder=probe_stage
  files=stage_tree(s,root,folder,hours,f'RUC composite {param}/{level}',mode='hourly')
  seen=set()
  for rel in files:
   path=folder/rel;lead=forecast_lead_minutes(path.as_posix())
   if lead is None or lead%60 or not 0<=lead//60<=hours or lead in seen:raise ValueError('RUC composite hourly inventory invalid')
   seen.add(lead);hour=lead//60;native=decode(path,run,hour,component)
   if native.size!=meta['pointCount']:raise ValueError('RUC grid dimension drift')
   if field=='ww':weather[hour]=native
   values=np.full(lookup.shape,np.nan);values[known]=native[lookup[known]]
   if np.isfinite(values).mean()<.4:raise ValueError('RUC insufficient displayed coverage')
   fields[(hour,field,level)]=values
   origins.append({'parameter':param,'levelHpa':level,'hour':hour,'url':root+rel,'bytes':path.stat().st_size,'sha256':sha(path.read_bytes())})
  expected={h*60 for h in range(n)}
  if seen!=expected and not(field=='ww' and seen==expected-{0}):raise ValueError('RUC composite incomplete hourly axis')
 for level in derived:
  for h in range(n):fields[(h,'relhum',level)]=relative_humidity_from_specific(fields[(h,'q',level)],fields[(h,'t',level)],level)
 mixture=rain_snow_mixture(s,stamp,staging,run,hours,meta['pointCount'],weather)
 output.mkdir(parents=True)
 try:
  def frame(hour):
   ref,=write_fields(output,'icon-d2-ruc',run,2.2,fields,ys[rows].round(6),xs[cols].round(6),(hour,),gzip_level=1)
   p=output/ref['file'];data=json.loads(gzip.decompress(p.read_bytes()));h=ref['hour']
   data['sampling']='nearest-native-cell'
   has_weather=(h,'ww',None) in fields
   if has_weather:
    if np.count_nonzero(np.isfinite(fields[(h,'clct',None)]) & np.isfinite(fields[(h,'ww',None)]))/lookup.size<.4:raise ValueError('RUC insufficient paired cloud/WW coverage')
    data['cloudWeather']={'cloudUnit':'%','weatherUnit':'WMO 4677','cloudScale':.1,
     'cloud':[int(round(v*10)) if np.isfinite(v) else None for v in fields[(h,'clct',None)].ravel()],
     'weather':[int(v) if np.isfinite(v) else None for v in fields[(h,'ww',None)].ravel()]}
    if h in mixture:
     cells=np.zeros(lookup.shape,bool);cells[known]=mixture[h][lookup[known]];data['cloudWeather']['sleet']=np.flatnonzero(cells).tolist()
   raw=compact(data)
   if len(raw)>12_000_000:raise ValueError('RUC composite decode budget')
   wire=gzip.compress(raw,compresslevel=1,mtime=0);p.write_bytes(wire);ref.update(bytes=len(wire),decodedBytes=len(raw),sha256=sha(wire),cloudWeather=has_weather)
   return ref
  frames=map_frames(frame,range(n))
  index={'schema':'mid.ruc.synoptic-fields.v1','modelId':'icon-d2-ruc','run':run.isoformat(),'sampling':'nearest-native-cell','maxNearestKm':g['maxNearestKm'],
   'sourceManifestSha256':sha(original),'sourceLookupSha256':sha(lookup_raw),'derivedHumidityLevelsHpa':derived,'humidityDerivation':'Bolton-1980-RH-over-water-from-native-specific-humidity-and-temperature','origins':origins,
   'model':{'label':'DWD ICON-D2-RUC','run':run.isoformat(),'resolutionKm':2.2,'license':'CC BY 4.0','frames':frames}}
  (output/'index.json').write_bytes(compact(index))
  if (source/'latest.json').read_bytes()!=original or checked_object(source,meta,'lookup.bin')!=lookup_raw:raise ValueError('RUC source drift')
  return index
 except BaseException:
  shutil.rmtree(output,ignore_errors=True);raise

def admit(snapshot,source,staging,candidate):
 snapshot=Path(snapshot).resolve(strict=True);meta,original=verify_snapshot(snapshot)
 old_objects=list(meta['pages']['objects'])
 source=Path(source).resolve(strict=True);source_meta=json.loads((source/'latest.json').read_bytes())
 if utc_time(meta['run'])!=utc_time(source_meta['run']):raise SnapshotIntegrityError('RUC sidecar run differs from published core')
 if source_meta['pointCount']!=meta['pointCount'] or source_meta.get('lookup',{}).get('grid',source_meta.get('grid'))!=meta.get('lookup',{}).get('grid',meta.get('grid')):raise ValueError('RUC sidecar lookup metadata differs from core')
 lookup=checked_object(source,source_meta,'lookup.bin');lp=meta['lookup']['pages'];digest=hashlib.sha256();size=0
 if lp['recordBytes']!=4 or not 1<=lp['chunkCount']<=8192:raise SnapshotIntegrityError('RUC lookup page geometry invalid')
 for i in range(lp['chunkCount']):
  data=within(snapshot,lp['prefix']+'/'+str(i).zfill(4)+'.bin').read_bytes();digest.update(data);size+=len(data)
 if digest.hexdigest()!=sha(lookup) or size!=len(lookup) or size!=lp['records']*4:raise ValueError('RUC sidecar lookup differs from published core')
 candidate=Path(candidate);index=build(source,staging,candidate)
 raw=(candidate/'index.json').read_bytes()
 for ref in index['model']['frames']:
  wire=(candidate/ref['file']).read_bytes()
  if len(wire)!=ref['bytes'] or sha(wire)!=ref['sha256']:raise ValueError('RUC candidate frame size/SHA drift')
 if {p.name for p in candidate.iterdir()}!={'index.json',*(r['file'] for r in index['model']['frames'])}:raise ValueError('undeclared RUC candidate file')
 _,rechecked=verify_snapshot(snapshot)
 if rechecked!=original:raise SnapshotIntegrityError('RUC snapshot drift during preparation')
 prefix='runs/'+meta['run'].replace(':','').replace('.','')+'__ruc_synoptic_'+sha(raw)[:16]+'/ruc-synoptic-fields'
 destination=within(snapshot,prefix)
 if destination.exists():raise ValueError('immutable RUC sidecar destination exists')
 objects=[{'key':prefix+'/'+p.name,'bytes':p.stat().st_size,'sha256':sha(p.read_bytes())} for p in sorted(candidate.iterdir())]
 meta['pages']['objects'].extend(objects);meta['pages']['publishedBytes']+=sum(o['bytes'] for o in objects)
 meta['rucSynopticFields']={'key':prefix+'/index.json','bytes':len(raw),'sha256':sha(raw)}
 encoded=compact(meta)
 if meta['pages']['publishedBytes']+len(encoded)>=900_000_000:raise ValueError('RUC snapshot budget exceeded')
 if (snapshot/'latest.json').read_bytes()!=original:raise SnapshotIntegrityError('RUC snapshot drift')
 temporary=snapshot/'latest.json.ruc-synoptic-tmp';created_temporary=False
 if temporary.exists():raise SnapshotIntegrityError('pending RUC snapshot transaction')
 try:
  shutil.copytree(candidate,destination)
  for o in objects:
   if sha(within(snapshot,o['key']).read_bytes())!=o['sha256']:raise ValueError('RUC copied asset checksum')
  from admit_ruc_map_candidate import verify_inventory
  verify_inventory(snapshot,old_objects)
  if (snapshot/'latest.json').read_bytes()!=original:raise SnapshotIntegrityError('RUC snapshot drift during copy')
  created_temporary=True;temporary.write_bytes(encoded);temporary.replace(snapshot/'latest.json')
 except BaseException:
  # A signal after atomic promotion must never remove its now-live objects.
  if (snapshot/'latest.json').read_bytes()==original:
   shutil.rmtree(destination,ignore_errors=True)
   try:destination.parent.rmdir()
   except OSError:pass
   if created_temporary:temporary.unlink(missing_ok=True)
  raise
 return {'admitted':True,'run':index['run'],'hours':27,'frames':len(index['model']['frames']),'origins':len(index['origins']),'finalPhysicalBytes':meta['pages']['publishedBytes']+len(encoded),'coreAndEpsUnchanged':True}

if __name__=='__main__':
 import argparse,signal,sys
 def interrupted(*_):raise TimeoutError('bounded RUC composite preparation interrupted')
 signal.signal(signal.SIGTERM,interrupted)
 p=argparse.ArgumentParser(description=__doc__)
 for key in ('snapshot','source','staging','candidate'):p.add_argument('--'+key,type=Path,required=True)
 p.add_argument('--report',type=Path)
 a=p.parse_args()
 try:
  proof=admit(a.snapshot,a.source,a.staging,a.candidate)
  if a.report:a.report.write_bytes(compact(proof))
  print(json.dumps(proof))
 except SnapshotIntegrityError as error:
  print('RUC snapshot integrity: '+str(error),file=sys.stderr);sys.exit(3)
