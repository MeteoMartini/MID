"""Atomic Fast transport preserving the separate, immutable full-data snapshot.

Scientific GRIB selection/decoding/chunking and issuer signing are upstream
mandatory gates using pinned promoted MID source. This module cannot grant trust.
"""
import concurrent.futures
import datetime as dt
import gzip
import hashlib
import io
import json
from pathlib import Path
import re
import shutil
from data_plane import BASE, LIMIT, digest, packed, previous_pointer, read_public,instant


def fast_reference(ref):
    if not isinstance(ref,dict) or not re.fullmatch('[a-f0-9]{64}',str(ref.get('sha256',''))) or ref.get('key')!='snapshots/fast-'+ref['sha256']+'.json':
        raise ValueError('Fast immutable reference')
    return ref


def fast_objects(manifest):
    if manifest.get('schema')!='mid.ruc.fast-paged-shadow.v1' or manifest.get('epsAvailable') is not False:
        raise ValueError('Fast wire schema/ensemble semantics')
    run=manifest.get('run','')
    if not re.fullmatch(r'20\d\d-\d\d-\d\dT\d\d:00',run):raise ValueError('Fast UTC identity')
    prefix='fast/pages/'+run.replace('-','').replace(':','')+'/'
    objects=manifest.get('objects')
    if not isinstance(objects,dict) or set(objects)!={'lookup.bin','deterministic.bin','rapid-5m.bin','rapid-15m.bin'}:
        raise ValueError('Fast four-object inventory')
    if any(manifest.get(k) is not False for k in ('productionEnabled','publicationAuthorized','realtimeConsumerEnabled')) or manifest.get('nativePoints')!=542040 or manifest.get('chunkCells')!=512:
        raise ValueError('Fast native geometry/authority')
    if manifest.get('sourceSchema')!='mid.ruc.fast-shadow-pointer.v1' or manifest.get('sourceNativeBytes')!=253804736 or any(not re.fullmatch('[a-f0-9]{64}',str(manifest.get(k,''))) for k in ('sourceManifestSha256','sourceGribSha256')):
        raise ValueError('Fast native source provenance')
    grid=manifest.get('grid',{})
    if not isinstance(grid,dict) or any(grid.get(k)!=v for k,v in {'nx':964,'ny':596,'nativePointCount':542040}.items()):raise ValueError('Fast native grid')
    fields=(('temperature_2m','°C',.01,0),('dew_point_2m','°C',.01,0),('relative_humidity_2m','%',.1,0),('pressure_msl','hPa',.1,0),('wind_speed_10m','kn',.01,0),('wind_direction_10m','°',.1,0),('wind_gusts_10m','kn',.01,0),('precipitation','mm',.01,0),('cloud_cover','%',.1,0),('cloud_cover_low','%',.1,0),('cape','J/kg',.1,0),('convective_inhibition','J/kg',.1,0))
    actual=manifest.get('fields')
    if not isinstance(actual,list) or len(actual)!=12 or any(not isinstance(f,dict) or tuple(f.get(k) for k in ('name','unit','scale','offset'))!=spec for f,spec in zip(actual,fields)):raise ValueError('Fast native field units/scales')
    stamp=instant(run)
    if stamp.strftime('%Y-%m-%dT%H:%M')!=run:raise ValueError('Fast canonical UTC')
    axes=manifest.get('timeAxes',{})
    for key,minutes,count in (('hourly',60,7),('rapid5',5,73),('rapid15',15,25)):
        if axes.get(key)!=[(stamp+dt.timedelta(minutes=minutes*i)).strftime('%Y-%m-%dT%H:%M') for i in range(count)]:raise ValueError('Fast native UTC axes')
    if 'storageCodec' in manifest and manifest['storageCodec']!='gzip-or-raw-v1':raise ValueError('Fast unknown codec')
    rows=[];seen=set()
    for name,width in {'lookup.bin':4,'deterministic.bin':168,'rapid-5m.bin':146,'rapid-15m.bin':150}.items():
        obj=objects[name];cells=964*596 if name=='lookup.bin' else 542040
        if not isinstance(obj,dict) or obj.get('bytesPerCell')!=width or obj.get('cellCount')!=cells or not re.fullmatch('[a-f0-9]{64}',str(obj.get('sourceSha256',''))):raise ValueError('Fast native object geometry/source')
        parts=obj.get('parts')
        if not isinstance(parts,list) or len(parts)!=(cells+511)//512:raise ValueError('Fast part inventory')
        for index,part in enumerate(parts):
            if not isinstance(part,dict):raise ValueError('Fast part descriptor')
            count=min(512,cells-index*512);length=count*width
            if part.get('firstCell')!=index*512 or part.get('cells')!=count or part.get('bytes')!=length or not re.fullmatch('[a-f0-9]{64}',str(part.get('sha256',''))):raise ValueError('Fast native part geometry/hash')
            compressed=part.get('encoding')=='gzip'
            if compressed and manifest.get('storageCodec')!='gzip-or-raw-v1':raise ValueError('Fast gzip codec absent')
            if ('encoding' in part and not compressed) or (not compressed and any(k in part for k in ('storedBytes','storedSha256'))):raise ValueError('Fast unknown encoding')
            key=prefix+name.removesuffix('.bin')+'/'+f'{index:04d}'+('.gzip' if compressed else '')+'.bin'
            if part.get('key')!=key or key in seen:raise ValueError('Fast immutable key')
            seen.add(key)
            n=part.get('storedBytes') if compressed else length
            sha=part.get('storedSha256') if compressed else part['sha256']
            if type(n) is not int or not 0<n<=length or (compressed and n>=length) or not re.fullmatch('[a-f0-9]{64}',str(sha)):raise ValueError('Fast stored descriptor')
            rows.append({'key':key,'bytes':n,'sha256':sha})
    return rows


def verify_fast_bytes(root,manifest):
    root=Path(root)
    fast_objects(manifest)
    # Independent byte reassembly, including gzip/raw boundaries and NoData bytes.
    for obj in manifest['objects'].values():
        whole=hashlib.sha256();length=0
        for part in obj['parts']:
            file=root/part['key']
            if file.is_symlink():raise ValueError('Fast symlink')
            raw=file.read_bytes();compressed=part.get('encoding')=='gzip'
            expected=part['storedSha256'] if compressed else part['sha256']
            size=part['storedBytes'] if compressed else part['bytes']
            if len(raw)!=size or digest(raw)!=expected:raise ValueError('Fast stored bytes')
            if compressed:
                with gzip.GzipFile(fileobj=io.BytesIO(raw)) as stream:raw=stream.read(part['bytes']+1)
            if len(raw)!=part['bytes'] or digest(raw)!=part['sha256']:raise ValueError('Fast original bytes')
            whole.update(raw);length+=len(raw)
        if length!=obj['cellCount']*obj['bytesPerCell'] or whole.hexdigest()!=obj['sourceSha256']:
            raise ValueError('Fast original whole-object reassembly')
    return fast_objects(manifest)


def bind_fast(site,*,expected_full_pointer=None):
    """Called only after independent science and GitHub issuer verification."""
    site=Path(site);raw=(site/'fast/paged-shadow.json').read_bytes();manifest=json.loads(raw)
    rows=verify_fast_bytes(site,manifest)
    proof=(site/'fast/publisher-proof.v3.json').read_bytes()
    if not 0<len(proof)<16000:raise ValueError('Fast issuer proof size')
    pointer=json.loads((site/'latest.json').read_bytes())
    if expected_full_pointer is not None:
        old=json.loads(expected_full_pointer)
        if pointer.get('snapshot')!=old.get('snapshot'):raise ValueError('Full snapshot changed during Fast staging')
    h=digest(raw);key='snapshots/fast-'+h+'.json';(site/key).write_bytes(raw)
    pointer['fastSnapshot']={'key':key,'sha256':h,'bytes':len(raw),'run':manifest['run'],
        'proofSha256':digest(proof),'proofBytes':len(proof)}
    root=packed(pointer)
    (site/'latest.json').write_bytes(root)
    size=sum(p.stat().st_size for p in site.rglob('*') if p.is_file())
    if size>=LIMIT:raise ValueError('Full/Fast union exceeds existing data-site budget')
    return {'fastRun':manifest['run'],'fastSha256':h,'fastObjects':len(rows),'rootSha256':digest(root),
            'siteBytes':size,'appBuild':False}


def verify_public_fast(pointer,fetch=read_public):
    ref=pointer.get('fastSnapshot')
    if ref is None:return {'fastAvailable':False}
    h=ref.get('sha256','');key=ref.get('key')
    if not re.fullmatch('[a-f0-9]{64}',h) or key!='snapshots/fast-'+h+'.json':raise ValueError('Fast immutable reference')
    raw=fetch(key,3000000)
    if len(raw)!=ref.get('bytes') or digest(raw)!=h or fetch('fast/paged-shadow.json',3000000)!=raw:
        raise ValueError('Fast pointer/immutable identity')
    manifest=json.loads(raw)
    if manifest.get('run')!=ref.get('run'):raise ValueError('Fast run identity')
    proof=fetch('fast/publisher-proof.v3.json',16000)
    if len(proof)!=ref.get('proofBytes') or digest(proof)!=ref.get('proofSha256'):raise ValueError('Fast issuer receipt bytes')
    rows=fast_objects(manifest)
    def check(row):
        b=fetch(row['key'],row['bytes'])
        if len(b)!=row['bytes'] or digest(b)!=row['sha256']:raise ValueError('Fast public original stored bytes')
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(check,rows))
    return {'fastAvailable':True,'fastRun':manifest['run'],'fastObjects':len(rows),'fastVerifiedBytes':sum(r['bytes'] for r in rows)}


def rollback_identity(current,desired,expected_full,expected_fast,*,now=None):
    if not all(re.fullmatch('[a-f0-9]{64}',v or '') for v in (expected_full,expected_fast)):
        raise ValueError('explicit full/Fast rollback identity required')
    if current.get('snapshot',{}).get('sha256')!=expected_full or current.get('fastSnapshot',{}).get('sha256')!=expected_fast:
        raise ValueError('explicit full/Fast rollback active identity mismatch')
    stamp=instant(json.loads(desired)['run']);clock=now or dt.datetime.now(dt.timezone.utc)
    if clock.tzinfo is None or not dt.timedelta(0)<=clock-stamp<=dt.timedelta(hours=4):
        raise ValueError('Fast rollback native run expired or future')
    if digest(desired)==expected_fast or stamp>=instant(current['fastSnapshot']['run']):
        raise ValueError('Fast rollback must select a distinct previous original')
    return {'rollbackExpectedFull':expected_full,'rollbackExpectedFast':expected_fast,'desiredFastSha256':digest(desired)}
