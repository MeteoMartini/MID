#!/usr/bin/env python3
"""Decode genuine ICON-D2 cumulative GRIBs, without point-API interpolation.

Native cells are placed on MID's display grid by dwd_icon_v1. Only four
same-run cumulative end fields plus T+0 are needed: TOT_PREC is accumulated
since initialization, so intervening hourly downloads are unnecessary.
"""
import argparse,json,tempfile
from datetime import datetime,timedelta,timezone
from pathlib import Path
import numpy as np
import requests
from eccodes import codes_grib_new_from_file,codes_get,codes_release,codes_set
from dwd_icon_v1 import available_hours,fetch,load_grid,remap_germany
HOURS=(0,6,12,24,48)

# Sums since model start that DWD splits by phase: discipline 0, category 1, this number.
ACCUMULATIONS={'tot_prec':52,'snow_gsp':56,'snow_con':55,'grau_gsp':75}

def read_field(payload,run,hour,mapping,place=remap_germany,field='tot_prec'):
    with tempfile.TemporaryFile() as file:
        file.write(payload);file.seek(0)
        gid=codes_grib_new_from_file(file)
        if gid is None:raise ValueError('empty GRIB')
        try:
            codes_set(gid,'stepUnits',1)
            get=lambda key:codes_get(gid,key)
            init=f'{int(get("dataDate")):08d}{int(get("dataTime")):04d}'
            if init!=run+'00' or int(get('endStep'))!=hour or int(get('startStep'))!=0:raise ValueError('wrong cumulative run/step')
            expected=(datetime.strptime(run,'%Y%m%d%H')+timedelta(hours=hour)).strftime('%Y%m%d%H%M')
            valid=f'{int(get("validityDate")):08d}{int(get("validityTime")):04d}'
            if valid!=expected:raise ValueError('wrong valid time')
            if get('stepType')!='accum':raise ValueError('wrong accumulation')
            if str(get('units')) not in ('kg m**-2','kg m-2','mm'):raise ValueError('unexpected water-equivalent units')
            if (int(get('discipline')),int(get('parameterCategory')),int(get('parameterNumber')))!=(0,1,ACCUMULATIONS[field]) or field=='tot_prec' and int(get('paramId'))!=228228:raise ValueError(f'not {field}')
            lats,lons,values=place(gid,mapping)
            if np.any(values<-.01) or np.any(values>6500):raise ValueError('invalid Germany field')
            return lats,lons,values
        finally:codes_release(gid)

def difference(start,end):
    delta=end-start
    if not np.isfinite(delta).all() or np.any(delta<-.05):raise ValueError('accumulation reset or invalid value')
    return np.rint(np.maximum(delta,0)*10).astype(np.uint16)

def build(output,now=None):
    now=now or datetime.now(timezone.utc);errors=[]
    # Newest complete cycle, never splice different cycles.
    latest=now.replace(hour=(now.hour//3)*3,minute=0,second=0,microsecond=0)
    for offset in range(8):
        stamp=latest-timedelta(hours=3*offset);run=stamp.strftime('%Y%m%d%H')
        try:
            if not set(HOURS)<=available_hours('icon-d2','tot_prec',stamp):continue
            mapping,origins=load_grid('icon-d2',stamp);origins=list(origins);fields={}
            for hour in HOURS:
                content,origin=fetch('icon-d2','tot_prec',stamp,hour)
                lats,lons,fields[hour]=read_field(content,run,hour,mapping);origins.append(origin)
            frames=[]
            for hour in HOURS[1:]:
                delta=difference(fields[0],fields[hour]);frames.append({'hours':hour,'validTo':(stamp+timedelta(hours=hour)).isoformat(),'maximum':float(delta.max())/10,'values':delta.ravel().tolist()})
            data={'schema':'mid.icon-d2.totals.v1','run':stamp.isoformat(),'generatedAt':now.isoformat(),'source':'DWD Open Data · ICON-D2 TOT_PREC','license':'CC BY 4.0','attribution':'Daten: Deutscher Wetterdienst (DWD), bearbeitet durch MID','grid':'Nächste native ICON-D2-Zelle auf 0,02°','scale':0.1,'lats':lats.tolist(),'lons':lons.tolist(),'frames':frames,'origins':origins}
            output.parent.mkdir(parents=True,exist_ok=True);output.write_text(json.dumps(data,separators=(',',':'),ensure_ascii=False)+'\n')
            print(f'ICON-D2 {run}: {len(lats)}×{len(lons)}, 6/12/24/48 h, {output.stat().st_size} bytes');return data
        except (requests.RequestException,ValueError,RuntimeError) as error:errors.append(f'{run}: {error}')
    raise RuntimeError('no complete ICON-D2 totals cycle: '+'; '.join(errors))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--output',type=Path,default=Path('.ruc-out/precipitation-totals.json'));build(p.parse_args().output)
