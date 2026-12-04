#!/usr/bin/env python3
from __future__ import annotations
import importlib.util
import hashlib
import http.client
import json
import tempfile
import urllib.error
from email.message import Message
from pathlib import Path

HERE=Path(__file__).resolve().parent
SPEC=importlib.util.spec_from_file_location('restore_ruc_pages_snapshot',HERE/'restore_ruc_pages_snapshot.py')
module=importlib.util.module_from_spec(SPEC);SPEC.loader.exec_module(module)

class Response:
    def __init__(self,data=b'ok'):self.data=data
    def __enter__(self):return self
    def __exit__(self,*args):return False
    def read(self):return self.data

class InterruptedResponse(Response):
    def read(self):raise http.client.IncompleteRead(b'partial', 100)

def http_error(code:int):
    return urllib.error.HTTPError('https://midwx.app/ruc/x.bin',code,'test',Message(),None)

def run():
    sleeps=[];calls=[];original_open=module.urllib.request.urlopen;original_sleep=module.time.sleep
    try:
        sequence=[http_error(503),Response(b'ok')]
        def transient(req,timeout=0):calls.append((req.full_url,timeout));item=sequence.pop(0);(_ for _ in ()).throw(item) if isinstance(item,Exception) else None;return item
        module.urllib.request.urlopen=transient;module.time.sleep=lambda seconds:sleeps.append(seconds)
        assert module.fetch('https://midwx.app/ruc/x.bin',1,retries=2)==b'ok'
        assert len(calls)==2 and len(sleeps)==1 and sleeps[0]>=.5

        calls.clear();sleeps.clear()
        def missing(req,timeout=0):calls.append(req.full_url);raise http_error(404)
        module.urllib.request.urlopen=missing
        try:module.fetch('https://midwx.app/ruc/missing.bin',1,retries=4);raise AssertionError('404 must not retry')
        except urllib.error.HTTPError as exc:assert exc.code==404
        assert len(calls)==1 and not sleeps

        calls.clear();sleeps.clear()
        def unavailable(req,timeout=0):calls.append(req.full_url);raise http_error(503)
        module.urllib.request.urlopen=unavailable
        try:module.fetch('https://midwx.app/ruc/down.bin',1,retries=2);raise AssertionError('persistent 503 must remain fail-closed')
        except urllib.error.HTTPError as exc:assert exc.code==503
        assert len(calls)==3 and len(sleeps)==2

        calls.clear();sleeps.clear()
        sequence=[InterruptedResponse(),Response(b'complete')]
        def interrupted(req,timeout=0):calls.append(req.full_url);return sequence.pop(0)
        module.urllib.request.urlopen=interrupted
        assert module.fetch('https://midwx.app/ruc/x.bin',1,retries=2)==b'complete'
        assert len(calls)==2 and len(sleeps)==1

        calls.clear();sleeps.clear()
        def always_interrupted(req,timeout=0):calls.append(req.full_url);return InterruptedResponse()
        module.urllib.request.urlopen=always_interrupted
        try:module.fetch('https://midwx.app/ruc/x.bin',1,retries=2);raise AssertionError('partial bytes must never be accepted')
        except http.client.IncompleteRead:pass
        assert len(calls)==3 and len(sleeps)==2

        payload=b'complete-native-object'
        meta={'storageProfile':'pages-free-v1','run':'2026-10-09T17:00','pages':{'objects':[
            {'key':'runs/test/x.bin','bytes':len(payload),'sha256':hashlib.sha256(payload).hexdigest()}]}}
        metadata=json.dumps(meta).encode()
        with tempfile.TemporaryDirectory() as directory:
            target=Path(directory)/'ruc';target.mkdir();(target/'old').write_bytes(b'previous-good-snapshot')
            for mode in ('interrupted','wrong-size','wrong-hash','recovery'):
                calls.clear();sleeps.clear()
                def download(req,timeout=0):
                    if 'latest.json' in req.full_url:return Response(metadata)
                    calls.append(req.full_url)
                    if mode=='interrupted' or (mode=='recovery' and len(calls)==1):return InterruptedResponse()
                    return Response(b'x' if mode=='wrong-size' else b'x'*len(payload) if mode=='wrong-hash' else payload)
                module.urllib.request.urlopen=download
                if mode=='recovery':
                    assert module.restore('https://midwx.app/ruc/',target,True,1)
                    assert (target/'runs/test/x.bin').read_bytes()==payload
                    assert (target/'latest.json').read_bytes()==metadata
                    assert not (target/'old').exists()
                    assert len(calls)==2 and len(sleeps)==1
                else:
                    try:module.restore('https://midwx.app/ruc/',target,True,1);raise AssertionError('invalid snapshot must fail closed')
                    except (http.client.IncompleteRead,RuntimeError):pass
                    assert (target/'old').read_bytes()==b'previous-good-snapshot'
                    assert not (target/'latest.json').exists()
                    assert len(calls)==(module.DEFAULT_FETCH_RETRIES+1 if mode=='interrupted' else 1)
                assert not target.with_name('ruc.tmp').exists()
        # Concurrent writes cannot safely consume repeated or aliased paths.
        # Reject their manifest before any object download or target mutation.
        with tempfile.TemporaryDirectory() as directory:
            target=Path(directory)/'ruc';target.mkdir()
            (target/'old').write_bytes(b'previous-good-snapshot')
            payload=b'complete-native-object'
            valid={'key':'runs/test/x.bin','bytes':len(payload),
                   'sha256':hashlib.sha256(payload).hexdigest()}
            conflicting={**valid,'sha256':hashlib.sha256(b'other').hexdigest()}
            aliased={**valid,'key':'runs/test//x.bin'}
            unsafe_keys=[r'runs/test\a.bin','runs/test?q.bin','runs/test#f.bin',
                         'runs/test%2Fescape.bin','runs/test/../escape.bin','runs/test/\x00x.bin']
            # Deny pathological keys before building their quadratic ancestor inventory.
            unsafe_keys.extend(['runs/'+'/'.join(['nest']*32)+'/x.bin',
                                'runs/test/'+('x'*1025)])
            assert module.safe_object_key('runs/'+'/'.join(['a']*31))
            assert module.safe_object_key('runs/test/'+('x'*1014))
            assert not module.safe_object_key('runs/test/'+('x'*1015))
            invalid_inventories=[[valid,dict(valid)],[valid,conflicting],[aliased]]
            invalid_inventories.extend([[{**valid,'key':key}] for key in unsafe_keys])
            # Reject prefix, case-folded and Unicode NFC aliases on all host OSes.
            invalid_inventories.extend([
                [valid,{**valid,'key':'runs/test/X.BIN'}],
                [valid,{**valid,'key':'runs/test/x.bin/nested.bin'}],
                [{**valid,'key':'runs/test/x.bin/nested.bin'},valid],
                [{**valid,'key':'runs/test/é.bin'},
                 {**valid,'key':'runs/test/e\u0301.bin'}],
            ])
            for rows in invalid_inventories:
                bad_meta={'storageProfile':'pages-free-v1','run':'2026-10-09T17:00',
                          'pages':{'objects':rows}}
                object_calls=[]
                def bad_inventory(req,timeout=0):
                    if 'latest.json' in req.full_url:return Response(json.dumps(bad_meta).encode())
                    object_calls.append(req.full_url)
                    return Response(payload)
                module.urllib.request.urlopen=bad_inventory
                try:
                    module.restore('https://midwx.app/ruc/',target,True,2)
                    raise AssertionError('duplicate or noncanonical object key accepted')
                except RuntimeError as error:
                    assert ('duplicate RUC object key:' in str(error) or
                            'unsafe RUC object key:' in str(error)),f'unexpected RUC error: {error}'
                assert object_calls==[], 'manifest must fail before concurrent downloads'
                assert (target/'old').read_bytes()==b'previous-good-snapshot'
                assert not target.with_name('ruc.tmp').exists()
        assert module.MAX_RESTORE_WORKERS==8
    finally:
        module.urllib.request.urlopen=original_open;module.time.sleep=original_sleep
    print('RUC Pages snapshot restore retry/backoff + fail-closed contract OK')

if __name__=='__main__':run()

# The installer must keep a fully compressed active snapshot byte-for-byte.
with tempfile.TemporaryDirectory() as directory:
    root=Path(directory);source=b'compressed-valid-wire';name='runs/test/lossless-v2/valid.bin'
    meta={'schema':'mid.dwd.ruc.grid.v2','storageProfile':'pages-lossless-v1','run':'2026-10-09T17:00',
        'migration':{'schema':'mid.ruc.migration-active.v1','productionEnabled':True},
        'pages':{'profile':'pages-lossless-v1','losslessTransport':{'profile':'mid.ruc.compressed-pages.v1','mode':'replacement','rawRetained':False},
                 'objects':[{'key':name,'bytes':len(source),'sha256':hashlib.sha256(source).hexdigest()}]}}
    metadata=json.dumps(meta).encode()
    orig=module.urllib.request.urlopen
    try:
        def from_active(req,timeout=0):
            return Response(metadata if 'latest.json' in req.full_url else source)
        module.urllib.request.urlopen=from_active
        assert module.restore('https://midwx.app/ruc/',root/'active',True,1)
        assert (root/'active'/name).read_bytes()==source
        assert (root/'active/latest.json').read_bytes()==metadata
        candidate=json.loads(metadata);candidate['migration']['productionEnabled']=False
        module.urllib.request.urlopen=lambda req,timeout=0:Response(json.dumps(candidate).encode())
        try:module.restore('https://midwx.app/ruc/',root/'blocked',True,1);raise AssertionError('unapproved candidate accepted')
        except RuntimeError:pass
        assert not (root/'blocked').exists()
    finally:module.urllib.request.urlopen=orig

# Bounded submission and completed-error handling through the real restore path.
def test_bounded_restore_queue():
    import concurrent.futures
    import gzip
    import threading
    from unittest.mock import patch

    wire=gzip.compress(b'complete-native-object',mtime=0)
    names=[f'runs/test/lossless-v2/{i:04d}.bin.gz' for i in range(3170)]
    meta={'schema':'mid.dwd.ruc.grid.v2','storageProfile':'pages-lossless-v1',
          'run':'2026-10-09T17:00',
          'migration':{'schema':'mid.ruc.migration-active.v1','productionEnabled':True},
          'pages':{'profile':'pages-lossless-v1','losslessTransport':{
              'profile':'mid.ruc.compressed-pages.v1','mode':'replacement','rawRetained':False},
              'objects':[{'key':name,'bytes':len(wire),
                          'sha256':hashlib.sha256(wire).hexdigest()} for name in names]}}
    metadata=json.dumps(meta).encode()
    original_executor=concurrent.futures.ThreadPoolExecutor
    for failure in (0,1,None):
        release=threading.Event()
        lock=threading.Lock()
        submissions=[]; fetched=[]
        active=0; peak=0
        class TrackingExecutor(original_executor):
            def submit(self,fn,*args,**kwargs):
                submissions.append(args[0]['key'])
                return super().submit(fn,*args,**kwargs)
            def __exit__(self,*args):
                # Started downloads must finish before restore removes its temp tree.
                release.set()
                return super().__exit__(*args)
        def from_snapshot(url,timeout=0):
            nonlocal active,peak
            if 'latest.json' in url:return metadata
            name=url.split('/ruc/',1)[1]
            with lock:
                fetched.append(name);active+=1;peak=max(peak,active)
            try:
                if failure is not None:
                    if name==names[failure]:return bytes(len(wire))
                    if not release.wait(5):raise AssertionError('completed failure was hidden behind an earlier row')
                return wire
            finally:
                with lock:active-=1
        with tempfile.TemporaryDirectory() as directory:
            target=Path(directory)/'ruc';target.mkdir()
            (target/'old').write_bytes(b'previous-good-snapshot')
            (target/'latest.json').write_bytes(b'previous-manifest')
            with patch.object(module,'fetch',side_effect=from_snapshot), \
                 patch.object(module.concurrent.futures,'ThreadPoolExecutor',TrackingExecutor):
                if failure is None:
                    assert module.restore('https://midwx.app/ruc/',target,True,16)
                    assert len(submissions)==len(names) and set(submissions)==set(names)
                    assert len(fetched)==len(names) and set(fetched)==set(names)
                    assert (target/'latest.json').read_bytes()==metadata
                    assert not (target/'old').exists()
                    assert all((target/name).read_bytes()==wire for name in names)
                else:
                    try:
                        module.restore('https://midwx.app/ruc/',target,True,16)
                        raise AssertionError('corrupt immutable chunk accepted')
                    except RuntimeError as error:
                        assert str(error)==f'RUC object verification failed: {names[failure]}'
                    assert len(submissions)==module.MAX_RESTORE_WORKERS
                    assert set(fetched).issubset(set(names[:module.MAX_RESTORE_WORKERS]))
                    assert (target/'old').read_bytes()==b'previous-good-snapshot'
                    assert (target/'latest.json').read_bytes()==b'previous-manifest'
            assert not target.with_name('ruc.tmp').exists()
            assert active==0 and 1<=peak<=module.MAX_RESTORE_WORKERS
    print('RUC bounded restore queue: early/late checksum failure and 3170-object lossless success OK')

if __name__=='__main__':test_bounded_restore_queue()
