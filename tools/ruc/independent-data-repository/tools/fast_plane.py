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


def fast_objects(manifest):
    if manifest.get('schema')!='mid.ruc.fast-paged-shadow.v1' or manifest.get('epsAvailable') is not False:
        raise ValueError('Fast wire schema/ensemble semantics')
    run=manifest.get('run','')
    if not re.fullmatch(r'20\d\d-\d\d-\d\dT\d\d:00',run):raise ValueError('Fast UTC identity')
    prefix='fast/pages/'+run.replace('-','').replace(':','')+'/'
    objects=manifest.get('objects')
    if not isinstance(objects,dict) or set(objects)!={'lookup.bin','deterministic.bin','rapid-5m.bin','rapid-15m.bin'}:
        raise ValueError('Fast four-object inventory')
    rows=[];seen=set()
    for name,obj in objects.items():
        parts=obj.get('parts')
        if not isinstance(parts,list) or not parts:raise ValueError('Fast part inventory')
        for part in parts:
            key=part.get('key','');compressed=part.get('encoding')=='gzip'
            if 'storageCodec' in manifest and manifest['storageCodec']!='gzip-or-raw-v1':raise ValueError('Fast unknown codec')
            if compressed and manifest.get('storageCodec')!='gzip-or-raw-v1':raise ValueError('Fast gzip codec absent')
            if ('encoding' in part and not compressed) or (not compressed and any(k in part for k in ('storedBytes','storedSha256'))):raise ValueError('Fast unknown encoding')
            if not re.fullmatch(re.escape(prefix+name.removesuffix('.bin')+'/')+r'\d{4}(?:\.gzip)?\.bin',key) or key in seen:
                raise ValueError('Fast immutable key')
            seen.add(key)
            if type(part.get('bytes')) is not int or not 0<part['bytes']<=1000000:raise ValueError('Fast raw part budget')
            n=part.get('storedBytes') if compressed else part.get('bytes')
            sha=part.get('storedSha256') if compressed else part.get('sha256')
            if type(n) is not int or n<1 or n>1000000 or not re.fullmatch('[a-f0-9]{64}',str(sha)):
                raise ValueError('Fast stored descriptor')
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
    (site/'latest.json').write_bytes(packed(pointer))
    size=sum(p.stat().st_size for p in site.rglob('*') if p.is_file())
    if size>=LIMIT:raise ValueError('Full/Fast union exceeds existing data-site budget')
    return {'fastRun':manifest['run'],'fastSha256':h,'fastObjects':len(rows),'siteBytes':size,'appBuild':False}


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
    if digest(desired)==expected_fast or stamp>instant(current['fastSnapshot']['run']):
        raise ValueError('Fast rollback must select a distinct previous original')
    return {'rollbackExpectedFull':expected_full,'rollbackExpectedFast':expected_fast,'desiredFastSha256':digest(desired)}
