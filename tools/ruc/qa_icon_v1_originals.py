"""Read-only acceptance of the converted ICON builders on current DWD originals.

Run after run_ruc_native_sidecar.py has produced totals, model-fields and
synoptic-fields. It publishes nothing and accepts no missing product.
"""
import argparse,gzip,json
from datetime import datetime
from pathlib import Path
import numpy as np
from build_synoptic_fields import decode
from dwd_icon_v1 import _coordinate,fetch,load_grid
from synoptic_inventory import SURFACE

PLACES={'Hamburg':(53.55,9.99),'Köln':(50.94,6.96),'Zugspitze':(47.42,10.98),'Dresden':(51.05,13.74),'Freiburg':(48.0,7.85)}

def main(root):
    totals=json.loads((root/'precipitation-totals.json').read_text());maps=json.loads((root/'model-fields/index.json').read_text());synoptic=json.loads((root/'synoptic-fields/index.json').read_text())
    report={'totals':{'run':totals['run'],'maximumMm':{f['hours']:f['maximum'] for f in totals['frames']}},'maps':{'run':maps['run'],'frames':{k:len(v['frames']) for k,v in maps['products'].items()}},'synoptic':{}}
    assert set(maps['products'])=={'temperature','pressure','wind','gust','cloud','thetae','sigwx','precipitation'} and set(report['maps']['frames'].values())=={9}
    for model in ('icon-d2','icon-eu','icon'):
        product=synoptic['models'][model];hours=[f['hour'] for f in product['cloudWeatherFrames']]
        report['synoptic'][model]={'run':product['run'],'terms':len(product['frames']),'cloudWeather':len(hours),'bytes':sum(f['bytes'] for f in product['frames']+product['cloudWeatherFrames'])}
        assert set(range(1 if model=='icon-d2' else 0,13))<=set(hours),f'{model}: hourly cloud/weather incomplete {hours}'
        published={hour for hour in hours if hour} # DWD may still be uploading distant terms of a new run
        for kind in SURFACE[model]:
            frames=product['surface'][kind]['frames'];hours=[f['hour'] for f in frames];largest=0
            for f in frames:field=json.loads(gzip.decompress((root/'synoptic-fields'/f['file']).read_bytes()));largest=max(largest,max(v for v in field['values'] if v is not None)*field['scale'])
            report['synoptic'][model][kind]={'terms':len(hours),'maximum':largest,'intervals':sorted({f['intervalHours'] for f in frames}),'bytes':sum(f['bytes'] for f in frames)}
            assert ({hour for hour in published if hour<=48} if kind=='precipitation' else published)<=set(hours),f'{model}: {kind} incomplete {hours}'
            assert {'wind':20,'gust':30,'precipitation':.5,'rainsum':.5,'snowdepth':0,'snowlimit':500}[kind]<largest<{'wind':250,'gust':350,'precipitation':200,'rainsum':600,'snowdepth':5000,'snowlimit':7000}[kind],f'{model}: implausible {kind} {largest}'
    # DWD's snowfall limit never lies below the model ground; compare it with the terrain of the same run.
    from eccodes import codes_grib_new_from_file,codes_release
    import tempfile
    from dwd_icon_v1 import remap as place
    for model in ('icon-d2','icon-eu'):
        stamp=datetime.fromisoformat(synoptic['models'][model]['run']);native=load_grid(model,stamp)[0]
        with tempfile.TemporaryFile() as file:
            file.write(fetch(model,'hsurf',stamp,0)[0]);file.seek(0);gid=codes_grib_new_from_file(file)
            try:ground=place(gid,native)[2].ravel()
            finally:codes_release(gid)
        limit=np.array([np.nan if v is None else v for v in json.loads(gzip.decompress((root/'synoptic-fields'/f'{model}-snowlimit-012.bin').read_bytes()))['values']],dtype=float)/10
        report['synoptic'][model]['snowlimitAboveGround']={'share':round(float(np.isfinite(limit).mean()),3),'minimumM':round(float(np.nanmin(limit-ground)),1)}
        assert report['synoptic'][model]['snowlimitAboveGround']['minimumM']>-1
    # Hourly sums must add up to DWD's own cumulative field; a mean wind cannot exceed its gust.
    from build_precipitation_totals import read_field as read_total
    from dwd_icon_v1 import remap
    overview={}
    for model in ('icon-d2','icon-eu','icon'):
        product=synoptic['models'][model];frames=product['overviewFrames'];hours=[f['hour'] for f in frames]
        assert set(range(1,13))<=set(hours) and set(hours)=={f['hour'] for f in product['cloudWeatherFrames'] if f['hour']},f'{model}: overview incomplete {hours}'
        overview[model]=json.loads(gzip.decompress((root/'synoptic-fields'/f'{model}-ov-012.bin').read_bytes()));phase=np.array([-1 if v is None else v for v in overview[model]['phase']])
        report['synoptic'][model]['overview']={'terms':len(hours),'bytes':sum(f['bytes'] for f in frames),'cells':{name:int(((phase>=0)&((phase&7)==code)).sum()) for name,code in (('rain',1),('mixed',2),('snow',3),('freezing',4))},'thunder':int(((phase>=0)&(phase>=8)).sum())}
    # Independent check of the phase: DWD's own rain sums of the same hour, a field the builder never reads.
    # (ecCodes names their unit as a rate, the values are sums; read them without the builder's reader.)
    from eccodes import codes_new_from_message,codes_release
    def rain_sum(model,name,stamp,hour,native):
        handle=codes_new_from_message(fetch(model,name,stamp,hour)[0])
        try:return remap(handle,native)[2]
        finally:codes_release(handle)
    for model in ('icon-d2','icon-eu','icon'):
        d=overview[model];stamp=datetime.fromisoformat(d['run']);native=load_grid(model,stamp)[0];n=2 if model=='icon-d2' else 1
        rain=0
        for name in ('rain_gsp','rain_con'):
            end,start=(rain_sum(model,name,stamp,hour,native)[::n,::n].ravel() for hour in (12,11));rain=rain+end-start
        rate,phase=(np.array([np.nan if v is None else v for v in d[key]],dtype=float) for key in ('rate','phase'));wet=rate>=5;kind=phase%8;share=rain/np.where(wet,rate/10,np.nan)
        ok=np.where(kind==1,share>.8,np.where(kind==3,share<.25,np.where(kind==2,(share>.02)&(share<.98),share>.02)))[wet]
        report['synoptic'][model]['overview']['phaseAgreement']=round(float(ok.mean()),4);assert ok.mean()>.99,f'{model}: phase contradicts DWD rain sums {ok.mean()}'
    # Two resolutions of one model family must agree on temperature.
    pair=[overview['icon-eu'],overview['icon']];coarse=[np.array([np.nan if v is None else v for v in p['temperature']]).reshape(len(p['lats']),len(p['lons']))/10 for p in pair]
    grid=lambda name:np.array([np.nan if v is None else v for v in json.loads(gzip.decompress((root/'synoptic-fields'/name).read_bytes()))['values']])/10
    same_run=pair[0]['run']==pair[1]['run'];report['temperatureMeanDifferenceEuGlobalK']=round(float(np.nanmean(np.abs(coarse[0][::2,::2]-coarse[1]))),2) if same_run and np.allclose(pair[0]['lats'][::2],pair[1]['lats']) and np.allclose(pair[0]['lons'][::2],pair[1]['lons']) else None
    assert report['temperatureMeanDifferenceEuGlobalK'] is None or report['temperatureMeanDifferenceEuGlobalK']<2
    stamp=datetime.fromisoformat(synoptic['models']['icon']['run']);cumulative=read_total(fetch('icon','tot_prec',stamp,12)[0],stamp.strftime('%Y%m%d%H'),12,load_grid('icon',stamp)[0],remap)[2].ravel()
    total=sum(grid(f'icon-precipitation-{hour:03d}.bin') for hour in range(1,13));report['precipitationSum12hMaximumDifferenceMm']=round(float(np.nanmax(abs(total-cumulative))),2)
    assert report['precipitationSum12hMaximumDifferenceMm']<=.8
    report['windAboveGustShare']=round(float(np.nanmean(grid('icon-eu-wind-012.bin')>grid('icon-eu-gust-012.bin')+.2)),5);assert report['windAboveGustShare']<.01
    # A map value must be exactly the original value of the closest cell (independent search).
    stamp=datetime.fromisoformat(maps['run'])
    lat,lon=(_coordinate(fetch('icon-d2',field,stamp,0)[0],field)[0] for field in ('clat','clon'))
    from eccodes import codes_new_from_message,codes_get_array,codes_release
    handle=codes_new_from_message(fetch('icon-d2','t_2m',stamp,6)[0]);original=np.asarray(codes_get_array(handle,'values'));codes_release(handle)
    field=json.loads(gzip.decompress((root/'model-fields/temperature-006.bin').read_bytes()));values=np.array(field['values']).reshape(len(field['lats']),len(field['lons']))
    report['places']={}
    for name,(y,x) in PLACES.items():
        row,col=int(np.argmin(abs(np.array(field['lats'])-y))),int(np.argmin(abs(np.array(field['lons'])-x)));y,x=field['lats'][row],field['lons'][col]
        a,b=np.radians(lat),np.radians(lon);distance=2*6371*np.arcsin(np.sqrt(np.sin((a-np.radians(y))/2)**2+np.cos(np.radians(y))*np.cos(a)*np.sin((b-np.radians(x))/2)**2));cell=int(distance.argmin())
        report['places'][name]={'km':round(float(distance[cell]),2),'original':round(float(original[cell]-273.15),2),'map':values[row,col]/10}
        assert abs(original[cell]-273.15-values[row,col]/10)<=.0501 and distance[cell]<2
    # Three independent grids of the same run must describe the same weather.
    common=datetime.fromisoformat(synoptic['models']['icon']['run']);tag=common.strftime('%Y%m%d%H');fields={}
    for model in ('icon-d2','icon-eu','icon'):
        lats,lons,pressure=decode(fetch(model,'pmsl',common,12)[0],tag,12,'pmsl',None,load_grid(model,common)[0]);fields[model]=(lats,lons,pressure)
    points=[(y,x) for y in np.arange(48.5,54.6,.5) for x in np.arange(6.5,14.6,.5)]
    at=lambda model:np.array([fields[model][2][np.argmin(abs(fields[model][0]-y)),np.argmin(abs(fields[model][1]-x))] for y,x in points])
    reference=at('icon-eu');report['pressureMeanAbsoluteDifferenceHpa']={model:round(float(np.mean(abs(at(model)-reference))),2) for model in ('icon-d2','icon')}
    assert max(report['pressureMeanAbsoluteDifferenceHpa'].values())<1.5
    print('ICON_V1_ORIGINALS '+json.dumps(report,ensure_ascii=False))
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('root',type=Path);main(parser.parse_args().root)
